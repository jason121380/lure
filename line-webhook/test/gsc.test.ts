// Google 搜尋關鍵字：用服務帳號讀 Search Console；沒設定時後台教業務怎麼接；讀不到時說清楚原因，不讓頁面壞掉。
import { describe, expect, test } from "bun:test";
import crypto from "node:crypto";
import { createBackstage } from "../src/backstage";
import { createGsc, serviceJwt } from "../src/gsc";
import { memoryStore } from "../src/store";

const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
const CRED = JSON.stringify({ client_email: "reader@proj.iam.gserviceaccount.com", private_key: privateKey.export({ type: "pkcs8", format: "pem" }) });
const PASSWORD = "correct horse battery staple";
const NOW = Date.parse("2026-12-18T08:00:00Z");

function fakeGoogle(o: { fail?: boolean; failPairs?: boolean; pairs?: unknown[] } = {}) {
  const calls: { url: string; body: string; auth: string | null }[] = [];
  const f = (async (url: string, init: any) => {
    calls.push({ url, body: String(init.body), auth: init.headers?.authorization ?? null });
    if (url.includes("oauth2")) return Response.json({ access_token: "tok" });
    if (o.fail) return Response.json({ error: { status: "PERMISSION_DENIED" } }, { status: 403 });
    const [dim, page] = JSON.parse(String(init.body)).dimensions;
    if (page) {
      if (o.failPairs) return Response.json({ error: { status: "RESOURCE_EXHAUSTED" } }, { status: 429 });
      return Response.json({ rows: o.pairs ?? [] });
    }
    return Response.json({ rows: [{ keys: [dim === "query" ? "line 自動回覆" : "https://www.lure.com.tw/lurebot/"], clicks: 12, impressions: 340, ctr: 0.0353, position: 4.2 }] });
  }) as unknown as typeof fetch;
  return { f, calls };
}

async function trafficPage(gsc: ReturnType<typeof createGsc>) {
  const b = createBackstage({ password: PASSWORD, store: memoryStore(), notifier: { groups: async () => [], setTargets: async () => {}, test: async () => 0 }, gsc });
  const login = await b(new Request("http://x/backstage/login", { method: "POST", body: new URLSearchParams({ password: PASSWORD }), headers: { "content-type": "application/x-www-form-urlencoded" } }));
  return (await b(new Request("http://x/backstage/traffic", { headers: { cookie: login.headers.get("set-cookie")!.split(";")[0] } }))).text();
}

describe("Google 搜尋關鍵字", () => {
  test("服務帳號的 JWT 用私鑰簽名、只要唯讀權限，Google 驗得過", () => {
    const [h, b, sig] = serviceJwt(JSON.parse(CRED), NOW).split(".");
    const claims = JSON.parse(Buffer.from(b, "base64url").toString());
    expect(claims.scope).toBe("https://www.googleapis.com/auth/webmasters.readonly");
    expect(claims.exp - claims.iat).toBe(3600);
    expect(crypto.createVerify("RSA-SHA256").update(h + "." + b).verify(publicKey, sig, "base64url")).toBe(true);
  });

  test("接上後，流量頁列出關鍵字和頁面的點擊、曝光、點擊率、排名；一小時內不重複向 Google 要資料", async () => {
    const g = fakeGoogle();
    const gsc = createGsc({ credentials: CRED, fetchImpl: g.f, now: () => NOW });
    const page = await trafficPage(gsc);
    expect(page).toContain("line 自動回覆");
    expect(page).toContain("/lurebot/");
    expect(page).toContain("3.5%");
    expect(page).toContain("4.2");
    expect(g.calls.find((c) => c.url.includes("searchAnalytics"))!.url).toContain(encodeURIComponent("sc-domain:lure.com.tw"));
    expect(g.calls.find((c) => c.url.includes("searchAnalytics"))!.auth).toBe("Bearer tok");
    const n = g.calls.length;
    await gsc();
    expect(g.calls.length).toBe(n);
  });

  test("還沒設定時，流量頁照常顯示，並列出設定步驟", async () => {
    const page = await trafficPage(createGsc({}));
    expect(page).toContain("每日瀏覽");
    expect(page).toContain("GSC_CREDENTIALS");
  });

  test("報表只查詢官網和舊網域，優先列出排名 4 到 20、曝光多的非品牌關鍵字和對應頁面", async () => {
    const pair = (q: string, path: string, position: number, impressions: number) =>
      ({ keys: [q, path], impressions, clicks: 0, position, ctr: 0 });
    const salon = "https://www.lure.com.tw/beautyos/";
    const g = fakeGoogle({ pairs: [
      pair("沙龍薪資", salon, 4, 170),
      pair("預約管理", "https://lure.com.tw/systems/?utm_source=secret", 20, 280),
      pair("沙龍薪資", "https://www.lure.com.tw/systems/", 13.6, 40),
      pair("負評範例<script>", "https://www.lure.com.tw/lurebiz/", 10, 80),
      pair("美業 AI", salon, 3.9, 300),
      pair("髮型設計", salon, 20.1, 500),
      pair("lurechat 客服", salon, 5, 600),
      pair("MeiMate 薪資", salon, 6, 400),
      pair("吸引力科技", salon, 8, 390),
      pair("錯誤資料", "https://landing.lure.com.tw/other/", 5, 150),
    ] });
    const report = createGsc({ credentials: CRED, fetchImpl: g.f, now: () => NOW });
    const page = await trafficPage(report);
    const calls = g.calls.filter((c) => c.url.includes("searchAnalytics")).map((c) => JSON.parse(c.body));
    expect(calls.map((c) => c.dimensions)).toEqual([["query"], ["page"], ["query", "page"]]);
    expect(calls.map((c) => c.rowLimit)).toEqual([50, 50, 2000]);
    for (const call of calls) {
      const [filter] = call.dimensionFilterGroups[0].filters;
      expect(filter).toMatchObject({ dimension: "page", operator: "includingRegex" });
      const host = new RegExp(filter.expression);
      expect(host.test(salon)).toBe(true);
      expect(host.test("http://lure.com.tw/systems/")).toBe(true);
      expect(host.test("https://landing.lure.com.tw/")).toBe(false);
      expect(host.test("https://lure.com.tw.example.org/")).toBe(false);
    }
    expect(page).toContain("非品牌");
    expect(page).toContain('href="https://lure.com.tw/systems/"');
    expect(page).toContain("負評範例&lt;script&gt;");
    expect(page).not.toContain("secret");
    const result = await report();
    if (!result.ok) throw new Error("Report unavailable");
    expect(result.data.opportunities?.map((r) => [r.key, r.page, r.impressions])).toEqual([
      ["預約管理", "https://lure.com.tw/systems/", 280],
      ["沙龍薪資", salon, 170],
      ["負評範例<script>", "https://www.lure.com.tw/lurebiz/", 80],
      ["沙龍薪資", "https://www.lure.com.tw/systems/", 40],
    ]);
  });

  test("只列曝光最多的 20 組，網址前置字元資源沿用原設定", async () => {
    const site = "https://www.lure.com.tw/";
    const pairs = Array.from({ length: 25 }, (_, i) => ({
      keys: ["預約 " + i, site + "systems/"], impressions: i + 1, clicks: 0, position: 12, ctr: 0,
    }));
    const g = fakeGoogle({ pairs });
    const result = await createGsc({ site, credentials: CRED, fetchImpl: g.f, now: () => NOW })();
    if (!result.ok) throw new Error("Report unavailable");
    expect(g.calls.filter((c) => c.url.includes(encodeURIComponent(site)))).toHaveLength(3);
    expect(result.data.opportunities?.map((r) => r.impressions)).toEqual(Array.from({ length: 20 }, (_, i) => 25 - i));
  });

  test("關鍵字和頁面配對查詢失敗時，原本的兩個報表仍可用，5 分鐘後重試", async () => {
    const g = fakeGoogle({ failPairs: true });
    let now = NOW;
    const report = createGsc({ credentials: CRED, fetchImpl: g.f, now: () => now });
    const page = await trafficPage(report);
    expect(page).toContain("line 自動回覆");
    expect(page).toContain("/lurebot/");
    expect(page).toContain("暫時無法取得");
    const n = g.calls.length;
    await report();
    expect(g.calls.length).toBe(n);
    now += 300_000;
    await report();
    expect(g.calls.length).toBeGreaterThan(n);
  });

  test("Google 拒絕時，說出原因，流量頁其他部分照常顯示", async () => {
    const page = await trafficPage(createGsc({ credentials: CRED, fetchImpl: fakeGoogle({ fail: true }).f, now: () => NOW }));
    expect(page).toContain("讀不到 Search Console 的資料");
    expect(page).toContain("PERMISSION_DENIED");
    expect(page).toContain("每日瀏覽");
  });
});

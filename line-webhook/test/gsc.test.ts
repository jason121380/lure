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

function fakeGoogle(o: { fail?: boolean } = {}) {
  const calls: { url: string; body: string; auth: string | null }[] = [];
  const f = (async (url: string, init: any) => {
    calls.push({ url, body: String(init.body), auth: init.headers?.authorization ?? null });
    if (url.includes("oauth2")) return Response.json({ access_token: "tok" });
    if (o.fail) return Response.json({ error: { status: "PERMISSION_DENIED" } }, { status: 403 });
    const dim = JSON.parse(String(init.body)).dimensions[0];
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

  test("Google 拒絕時，說出原因，流量頁其他部分照常顯示", async () => {
    const page = await trafficPage(createGsc({ credentials: CRED, fetchImpl: fakeGoogle({ fail: true }).f, now: () => NOW }));
    expect(page).toContain("讀不到 Search Console 的資料");
    expect(page).toContain("PERMISSION_DENIED");
    expect(page).toContain("每日瀏覽");
  });
});

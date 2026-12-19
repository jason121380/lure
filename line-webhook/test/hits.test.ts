// 官網流量：只收官網送來、格式正確的瀏覽；不收機器人；不存 IP；只有登入後台的人看得到。
import { describe, expect, test } from "bun:test";
import { createBackstage } from "../src/backstage";
import { createHits, deviceOf, refHost } from "../src/hits";
import { memoryStore } from "../src/store";

const SITE = "https://www.lure.com.tw";
const PHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148 Safari/604.1";
const PASSWORD = "correct horse battery staple";
const VISITOR = "0b9c3f8e-1d2a-4c5b-9e7f-112233445566";

function setup() {
  const store = memoryStore();
  const hit = createHits({ add: (h) => store.addHit(h) });
  const send = (body: unknown, o: { origin?: string | null; ua?: string } = {}) => {
    const headers: Record<string, string> = { "content-type": "text/plain", "user-agent": o.ua ?? PHONE, "x-forwarded-for": "203.0.113.9" };
    if (o.origin !== null) headers.origin = o.origin ?? SITE;
    return hit(new Request("http://x/hit", { method: "POST", headers, body: typeof body === "string" ? body : JSON.stringify(body) }));
  };
  const backstage = createBackstage({ password: PASSWORD, store, notifier: { groups: async () => [], setTargets: async () => {}, test: async () => 0 } });
  return { store, send, backstage };
}

describe("官網流量", () => {
  test("官網送來的瀏覽存下來：頁面、來源網站、UTM、裝置；不存 IP", async () => {
    const c = setup();
    const res = await c.send({ visitor: VISITOR, page: "/pricing/", ref: "https://www.google.com/search?q=lure", utm_source: "facebook", utm_medium: "cpc", utm_campaign: "dec-sale" });
    expect(res.status).toBe(204);
    expect(res.headers.get("access-control-allow-origin")).toBe(SITE);
    expect(c.store.hits).toHaveLength(1);
    expect(c.store.hits[0]).toMatchObject({ visitor: VISITOR, page: "/pricing/", referrer: "www.google.com", utm_source: "facebook", utm_campaign: "dec-sale", device: "mobile" });
    expect(JSON.stringify(c.store.hits)).not.toContain("203.0.113.9");
  });

  test("別的網站、機器人、格式不對的資料都不收", async () => {
    const c = setup();
    expect((await c.send({ visitor: VISITOR, page: "/" }, { origin: "https://evil.example" })).status).toBe(403);
    expect((await c.send({ visitor: VISITOR, page: "/" }, { origin: null })).status).toBe(403);
    expect((await c.send({ visitor: VISITOR, page: "/" }, { ua: "Googlebot/2.1" })).status).toBe(204);
    expect((await c.send({ visitor: "x", page: "/" })).status).toBe(400);
    expect((await c.send({ visitor: VISITOR, page: "https://evil.example/" })).status).toBe(400);
    expect((await c.send("not json")).status).toBe(400);
    expect(c.store.hits).toHaveLength(0);
  });

  test("從自己網站換頁不算外部來源；UTM 不合格式就不存", () => {
    expect(refHost("https://www.lure.com.tw/lurebot/")).toBeNull();
    expect(refHost("not a url")).toBeNull();
    expect(deviceOf("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe("desktop");
  });

  test("後台「流量」：登入才看得到，顯示熱門頁面和來源", async () => {
    const c = setup();
    await c.send({ visitor: VISITOR, page: "/pricing/", utm_source: "facebook" });
    await c.send({ visitor: VISITOR, page: "/pricing/" });
    expect(await (await c.backstage(new Request("http://x/backstage/traffic"))).text()).not.toContain("/pricing/");
    const login = await c.backstage(new Request("http://x/backstage/login", { method: "POST", body: new URLSearchParams({ password: PASSWORD }), headers: { "content-type": "application/x-www-form-urlencoded" } }));
    const cookie = login.headers.get("set-cookie")!.split(";")[0];
    const page = await (await c.backstage(new Request("http://x/backstage/traffic", { headers: { cookie } }))).text();
    expect(page).toContain("/pricing/");
    expect(page).toContain("facebook");
    expect(page).toContain("直接進站");
  });

  test("搜尋入口只估計沒有 UTM、來源確實是搜尋引擎的瀏覽，排除站內換頁和有標記的廣告", async () => {
    const c = setup();
    const add = (page: string, ref: string, tags = {}) => c.send({ visitor: VISITOR, page, ref, ...tags });
    await add("/organic/", "https://www.google.com.tw/search?q=test");
    await add("/organic/", "https://www.bing.com/");
    await add("/paid/", "https://www.google.com/", { utm_medium: "cpc" });
    await add("/campaign/", "https://www.google.com/", { utm_campaign: "promo" });
    await add("/referral/", "https://www.google.com.example.org/");
    await add("/internal/", SITE + "/organic/");
    const login = await c.backstage(new Request("http://x/backstage/login", { method: "POST", body: new URLSearchParams({ password: PASSWORD }) }));
    const cookie = login.headers.get("set-cookie")!.split(";")[0];
    const page = await (await c.backstage(new Request("http://x/backstage/traffic", { headers: { cookie } }))).text();
    const table = page.split("<h2>自然搜尋入口")[1]?.split("</section>")[0];
    expect(table).toContain("搜尋引擎 2 次");
    expect(table).toContain("其他網站 1 次");
    expect(table).toContain("/organic/</td><td>2</td><td>1</td>");
    for (const path of ["/paid/", "/campaign/", "/internal/", "/referral/"]) expect(table).not.toContain(path);
  });
});

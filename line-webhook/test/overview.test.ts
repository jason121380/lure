import { describe, expect, test } from "bun:test";
import { overview, overviewReport, periods } from "../src/overview";
import type { Hit, Store } from "../src/store";
import type { Activity } from "../src/activity";

const DAY = 86_400_000;
const now = Date.parse("2026-12-18T18:09:23.000Z"); // 12/19 02:09 in Taipei
const iso = (ms: number) => new Date(ms).toISOString();
const line = "oa/f_01234567890123456789";
const native = "oa/f_a1234567890123456789";
const lulu = "lulu/web-0123456789";
const paid = (thread: string, amount: number, when = now) => ({ thread, amount, paid_at: iso(when), stage: "won" as const });
const begin = now - DAY;
const hit = (id: number, page: string, extra: Partial<Hit> = {}): Hit => ({
  id, page, visitor: "a", session: "one", created_at: iso(begin + id),
  utm_source: null, utm_campaign: null, utm_medium: null, referrer: null, device: "mobile", ...extra
});
const event = (id: number, event: string, extra: Partial<Activity> = {}): Activity => ({
  id, event, visitor: "a", session: "one", page: "/", created_at: iso(begin + id),
  source: null, product: null, plan: null, ticket: null, thread: null, ...extra
});
const empty = { hits: [], events: [], deals: [], inbox: [] };

describe("營收總覽", () => {
  test("用台北午夜切分，前期也只算到同一時間，排除超過截止時間的路徑及未來收款", () => {
    const span = periods(now, 7);
    expect(iso(span.start)).toBe("2026-12-12T16:00:00.000Z");
    expect(span.previousEnd).toBe(now - 7 * DAY);
    const r = overviewReport({
      ...empty,
      hits: [
        hit(1, "/before/", { created_at: iso(span.previous) }),
        hit(2, "/then/", { created_at: iso(span.previousEnd) }),
        hit(3, "/later/", { created_at: iso(span.previousEnd + 1) }),
        hit(4, "/now/", { created_at: iso(span.start), session: "two" }),
        hit(5, "/now/", { created_at: iso(now), session: null }),
        hit(6, "/future/", { created_at: iso(now + 1) })
      ],
      deals: [paid(line, 500, now + 1), paid(lulu, 600, span.previousEnd)]
    }, now, 7);
    expect(r.current).toMatchObject({ views: 2, visitors: 1, visits: 1, legacy: 1, revenue: 0 });
    expect(r.current.daily.length).toBe(7);
    expect(r.current.daily[0].day).toBe("2026-12-13");
    expect(r.current.daily[6].day).toBe("2026-12-19");
    expect(r.previous).toMatchObject({ views: 2, visitors: 1, revenue: 600 });
    expect(r.previous.paths).toEqual([["/before/ → /then/", 1]]);
    expect(r.previous.exits).toEqual([["/then/", 1]]);
    expect(periods(now, -5).days).toBe(30);
  });

  test("同一瀏覽器再訪不覆蓋第一次可串接的詢問，第二頁的 UTM 不取代入口", () => {
    const r = overviewReport({
      hits: [
        hit(4, "/next/", { session: "two", utm_source: "second" }),
        hit(2, "/offer/", { utm_source: "inside" }),
        hit(1, "/blog/", { utm_source: "spring", utm_medium: "social", utm_campaign: "salon", referrer: "www.google.com" }),
        hit(3, "/offer/"),
        hit(5, "/else/", { visitor: "b", referrer: "www.google.com" })
      ],
      events: [
        event(9, "inquiry_line", { thread: line, session: "two" }), event(7, "inquiry_line", { thread: line }),
        event(6, "click_line"), event(5, "draft_open"), event(8, "inquiry_web", { thread: lulu, visitor: "b" })
      ],
      inbox: [{ thread: line, created_at: iso(begin + 7) }, { thread: line, created_at: iso(now) }, { thread: native, created_at: iso(begin) }],
      deals: [paid(line, 500), paid(native, 200), { ...paid(lulu, 12), stage: "quoted" }]
    }, now, 30).current;
    expect(r).toMatchObject({ visits: 3, visitors: 2, inquiries: 3, customers: 2, revenue: 700,
      line: 2, lineLinked: 1, web: 1, webLinked: 1, unlinkedCustomers: 1, unlinkedRevenue: 200, converted: 2 });
    expect(r.breakdown.landing.get("hit:/blog/")).toMatchObject({ sessions: 1, leads: 1, customers: 1, revenue: 500 });
    expect(r.breakdown.source.get("hit:www.google.com")?.leads).toBe(1);
    expect(r.breakdown.source.get("hit:second")?.leads).toBe(0);
    expect(r.breakdown.source.has("hit:inside")).toBe(false);
    expect(r.breakdown.campaign.get("hit:spring / social / salon")?.revenue).toBe(500);
    expect(r.breakdown.source.get("unknown")?.revenue).toBe(200);
    expect(r.paths).toContainEqual(["/blog/ → /offer/", 1]);
    expect(r.linePath).toEqual({ reached: [3, 1, 1, 1, 1], bypass: 1 });
    expect(r.webPath).toEqual({ reached: [3, 0, 0, 0, 0], bypass: 1 });
    expect(r.daily.reduce((n, d) => n + d.inquiries, 0)).toBe(3);
  });

  test("同次造訪的收款只能接續有明確歸因的詢問，不能借用另一段對話的付款", () => {
    const data = {
      hits: [hit(1, "/")], inbox: [], deals: [paid(lulu, 1500)],
      events: [
        event(2, "click_lulu"), event(3, "ask_lulu"), event(4, "inquiry_web", { thread: lulu }),
        event(5, "draft_open"), event(6, "click_line"), event(7, "inquiry_line", { thread: line })
      ]
    };
    const r = overviewReport(data, now, 7).current;
    expect(r.webPath.reached).toEqual([1, 1, 1, 1, 1]);
    expect(r.linePath.reached).toEqual([1, 1, 1, 1, 0]);
    expect(r.received).toBe(1);
    expect(r.inquiries).toBe(2);
  });

  test("無收件紀錄時，重複點擊、捲動、停留和試用都不算詢問或收款", () => {
    const r = overviewReport({
      ...empty, hits: [hit(1, "/pricing/")],
      events: [
        event(2, "click_line"), event(3, "click_line"), event(4, "draft_open"),
        event(5, "request_trial"), event(6, "ask_lulu"), event(7, "click_lulu"),
        event(8, "scroll_depth", { source: "75" }), event(9, "scroll_depth", { source: "100" }),
        event(10, "engaged", { source: "30" }), event(11, "engaged", { source: "120" }),
        event(12, "inquiry_line")
      ]
    }, now, 7).current;
    expect(r.events).toContainEqual(["click_line", 2]);
    expect(r.misses).toEqual([["/ · 送出提問", 1]]);
    expect(r).toMatchObject({ inquiries: 0, customers: 0, revenue: 0, received: 0, engaged: 1, deep: 1 });
    expect(r.linePath.reached).toEqual([1, 1, 0, 0, 0]);
    expect(r.webPath.reached).toEqual([1, 1, 0, 0, 0]);
  });

  test("收款只歸給付款之前 90 天內的確認詢問，舊客、付款後詢問與沒有入口的收款另列", () => {
    const r = overviewReport({
      ...empty,
      hits: [hit(1, "/old/", { created_at: iso(now - 91 * DAY - 100) }), hit(2, "/new/", { session: "new" })],
      events: [
        event(3, "inquiry_line", { created_at: iso(now - 91 * DAY), thread: line }),
        event(4, "inquiry_web", { created_at: iso(now - 90 * DAY), thread: lulu }),
        event(5, "inquiry_line", { created_at: iso(now), session: "new", thread: native })
      ],
      deals: [paid(line, 80), paid(lulu, 90), paid(native, 30, now - 1000)]
    }, now, 7).current;
    expect(r).toMatchObject({ revenue: 200, unlinkedCustomers: 2, unlinkedRevenue: 110, inquiries: 1, converted: 0 });
    expect(r.breakdown.landing.get("hit:/old/")).toMatchObject({ sessions: 0, revenue: 90 });
  });

  test("收件匣的直接來訊與追蹤缺漏仍計入實際詢問，不以無法串接的網址推測來源", () => {
    const r = overviewReport({
      hits: [hit(1, "/native/", { session: null })],
      inbox: [{ thread: native, created_at: iso(now) }, { thread: lulu, created_at: iso(now) }],
      events: [event(3, "inquiry_line", { thread: native })],
      deals: [paid(native, 850)]
    }, now, 7).current;
    expect(r).toMatchObject({ inquiries: 2, line: 1, web: 1, lineLinked: 0, webLinked: 0, unlinkedRevenue: 850, visits: 0 });
    expect(r.breakdown.landing.get("unknown")?.leads).toBe(2);
  });

  test("總覽對外部來源和網址做跳脫，不揭露訪客、顧客識別碼或付款備註，空資料不出現 NaN", async () => {
    const fake = (hits: Hit[]) => ({
      listHits: async () => hits, activity: { list: async () => [] }, sales: { list: async () => [] },
      inboxSince: async () => [{ thread: native, created_at: iso(now) }]
    } as unknown as Store);
    const result = await overview(fake([hit(1, "/<script>", { visitor: "browser-secret", utm_campaign: "<img onerror=bad>" })]),
      now, new URLSearchParams("by=campaign&days=90"));
    expect(result).toContain("&lt;img onerror=bad&gt;");
    expect(result).toContain("/&lt;script&gt;");
    expect(result).toContain("90 天");
    for (const value of ["<script>", "<img", "browser-secret", native]) expect(result).not.toContain(value);
    const noHits = await overview(fake([]), now, new URLSearchParams("by=__proto__&days=-5"));
    expect(noHits).toContain("還沒有可串接的造訪");
    expect(noHits).not.toMatch(/NaN|Infinity|__proto__/);
  });
});

test("登入後才顯示營收與來源，官網點擊不會冒充 LINE 來訊", async () => {
  const { createBackstage } = await import("../src/backstage");
  const { memoryStore } = await import("../src/store");
  const store = memoryStore();
  await store.addHit({ visitor: "browser-id", session: "session-id", page: "/pricing/",
    referrer: null, utm_source: "newsletter", utm_medium: "email", utm_campaign: "winter", device: "mobile" });
  await store.activity.add({ visitor: "browser-id", session: "session-id", page: "/pricing/",
    event: "click_line", source: "footer", thread: null, ticket: null, product: null, plan: null });
  await store.addOaMessage({ friend_code: native.slice(3), direction: "in", text: "請問這款如何申請？", name: null });
  const timestamp = new Date().toISOString();
  await store.sales.save({ thread: native, stage: "won", amount: 5000, paid_at: timestamp, updated_at: timestamp,
    reason: "", owner: "", follow_up: null, note: "private-note", label: "", payment_ref: "", version: 0 });
  const password = "local test";
  const back = createBackstage({ password, store, notifier: {
    groups: async () => [], test: async () => 0, setTargets: async () => {}
  } });
  const url = "https://example.test/backstage/overview?days=7&by=source";
  expect(await (await back(new Request(url))).text()).not.toContain("newsletter");
  const login = await back(new Request("https://example.test/backstage/login", { method: "POST", body: new URLSearchParams({ password }) }));
  const cookie = login.headers.get("set-cookie")!.split(";")[0];
  const response = await back(new Request(url, { headers: { cookie } }));
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("no-store");
  const html = await response.text();
  expect(html).toContain("newsletter");
  expect(html).toContain("NT$5,000 無法歸因");
  expect(html).toContain("直接來訊或來源不明");
  expect(html).toContain("待跟進訊息");
  expect(html).not.toContain("private-note");
  expect(html).not.toContain("請問這款如何申請");
});

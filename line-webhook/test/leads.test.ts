// 客戶追蹤：詢問過的顧客自動列出；業務記下狀態、跟進日和備註；到期要跟進的排最前面；只有登入的人能改。
import { describe, expect, test } from "bun:test";
import { createBackstage } from "../src/backstage";
import { memoryStore } from "../src/store";

const PASSWORD = "correct horse battery staple";
const NOW = Date.parse("2026-12-18T04:00:00Z"); // 台北 12/18 12:00
const A = "f_" + "a".repeat(20), B = "f_" + "b".repeat(20);

async function setup() {
  const store = memoryStore();
  const ca = await store.createCase({ friend_code: A, intent: "human" });
  await store.setCaseName(ca.id, "王小美");
  const cb = await store.createCase({ friend_code: B, intent: "trial", plan: "lurebot" });
  await store.setCaseName(cb.id, "陳大明");
  const b = createBackstage({ password: PASSWORD, store, notifier: { groups: async () => [], setTargets: async () => {}, test: async () => 0 }, now: () => NOW });
  const login = await b(new Request("http://x/backstage/login", { method: "POST", body: new URLSearchParams({ password: PASSWORD }), headers: { "content-type": "application/x-www-form-urlencoded" } }));
  const cookie = login.headers.get("set-cookie")!.split(";")[0];
  const get = async () => (await b(new Request("http://x/backstage/leads", { headers: { cookie } }))).text();
  const save = (code: string, data: Record<string, string>, withCookie = true) =>
    b(new Request("http://x/backstage/leads/" + code, { method: "POST", body: new URLSearchParams(data), headers: { "content-type": "application/x-www-form-urlencoded", ...(withCookie ? { cookie } : {}) } }));
  return { store, get, save };
}

describe("客戶追蹤", () => {
  test("詢問過的顧客自動列出，預設是「新進」", async () => {
    const c = await setup();
    const page = await c.get();
    expect(page).toContain("王小美");
    expect(page).toContain("陳大明");
    expect(page).toMatch(/新進<\/span><b>2</);
  });

  test("業務改狀態、跟進日、備註後存下來；跟進日到了的排最前面並標出「今天要跟進」", async () => {
    const c = await setup();
    expect((await c.save(A, { status: "contacting", follow_up: "2026-12-18", note: "想看 lurebot 示範" })).status).toBe(303);
    expect(c.store.leads.get(A)).toMatchObject({ status: "contacting", follow_up: "2026-12-18", note: "想看 lurebot 示範" });
    const page = await c.get();
    expect(page).toContain("今天要跟進");
    expect(page).toContain("想看 lurebot 示範");
    expect(page.indexOf("王小美")).toBeLessThan(page.indexOf("陳大明"));
    expect(page).toMatch(/今天要跟進<\/span><b>1</);
  });

  test("成交或流失的客戶，跟進日到了也不再提醒", async () => {
    const c = await setup();
    await c.save(A, { status: "won", follow_up: "2026-12-01", note: "" });
    expect(await c.get()).toMatch(/今天要跟進<\/span><b>0</);
  });

  test("格式不對的狀態和日期不會存成怪資料；沒登入不能改", async () => {
    const c = await setup();
    await c.save(A, { status: "hacked", follow_up: "明天", note: "x" });
    expect(c.store.leads.get(A)).toMatchObject({ status: "new", follow_up: null });
    await c.save(B, { status: "won", follow_up: "", note: "" }, false);
    expect(c.store.leads.has(B)).toBe(false);
  });
});

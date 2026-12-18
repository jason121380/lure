// 新詢問通知與後台：業務要即時知道有人詢問、知道是誰從哪裡來，而且只有登入後台的人能決定通知送到哪裡。
import { describe, expect, test } from "bun:test";
import { createBackstage } from "../src/backstage";
import { createHandler } from "../src/handler";
import { createNotifier } from "../src/notify";
import { createScreens, DEFAULT_BASE } from "../src/screens";
import { memoryStore } from "../src/store";

const USER = "U" + "b".repeat(32);
const GROUP = "C" + "c".repeat(32);
const PASSWORD = "correct horse battery staple";

function setup(o: { failPush?: boolean } = {}) {
  let t = 1_000_000;
  const store = memoryStore();
  const replies: any[][] = [];
  const pushes: { to: string; text: string }[] = [];
  const line = {
    async reply(_t: string, m: any[]) { replies.push(m); },
    async loading() {},
    async push(to: string, m: any[]) { if (o.failPush) throw new Error("push 429"); pushes.push({ to, text: m[0].text }); },
    async displayName() { return "王小美"; },
  };
  const notifier = createNotifier({ store, line, now: () => t });
  const handle = createHandler({ store, line, salt: "s", screens: createScreens(DEFAULT_BASE), onCase: notifier.onCase, onGroup: notifier.onGroup });
  let n = 0;
  const ev = (source: any, text: string) => handle({ type: "message", webhookEventId: "e" + ++n, replyToken: "r" + n, mode: "active", source, message: { type: "text", text } });
  const customer = (text: string) => ev({ type: "user", userId: USER }, text);
  const group = (text: string) => ev({ type: "group", groupId: GROUP, userId: USER }, text);
  const backstage = createBackstage({ password: PASSWORD, store, notifier, now: () => t });
  return { store, replies, pushes, notifier, customer, group, backstage, tick: (ms: number) => { t += ms; } };
}

const AGENCY = "您好，我想了解代理商方案，請真人客服與我聯繫。（來源代碼：pricing/agency）";

describe("新詢問通知", () => {
  test("官網送來的詢問，會通知員工群組：顧客名稱、類型、來源頁", async () => {
    const c = setup();
    const code = await c.notifier.newBindCode();
    await c.group("綁定通知 " + code);
    await c.customer(AGENCY);
    expect(c.pushes.length).toBe(1);
    expect(c.pushes[0].to).toBe(GROUP);
    expect(c.pushes[0].text).toContain("官網詢問");
    expect(c.pushes[0].text).toContain("王小美");
    expect(c.pushes[0].text).toContain("pricing/agency");
    expect(c.store.cases[0].display_name).toBe("王小美");
    expect(c.replies.at(-1)!.length).toBeGreaterThan(0);
  });

  test("沒有綁定碼，任何人把官方帳號拉進群組都收不到顧客資料", async () => {
    const c = setup();
    await c.group("綁定通知 123456");
    const code = await c.notifier.newBindCode();
    c.tick(31 * 60_000);
    await c.group("綁定通知 " + code);
    expect(await c.store.getSetting("notify_group")).toBeNull();
    await c.customer(AGENCY);
    expect(c.pushes.length).toBe(0);
  });

  test("綁定碼只能用一次", async () => {
    const c = setup();
    const code = await c.notifier.newBindCode();
    await c.group("綁定通知 " + code);
    await c.store.setSetting("notify_group", null);
    await c.group("綁定通知 " + code);
    expect(await c.store.getSetting("notify_group")).toBeNull();
  });

  test("通知失敗時，顧客照常收到回覆，案件照常建立", async () => {
    const c = setup({ failPush: true });
    await c.store.setSetting("notify_group", GROUP);
    await c.customer(AGENCY);
    expect(c.store.cases.length).toBe(1);
    expect(c.replies.at(-1)!.length).toBeGreaterThan(0);
  });

  test("同一位顧客重複送出同一種詢問，只通知一次", async () => {
    const c = setup();
    await c.store.setSetting("notify_group", GROUP);
    await c.customer(AGENCY);
    await c.customer(AGENCY);
    expect(c.pushes.length).toBe(1);
  });
});

describe("後台", () => {
  const req = (path: string, init: RequestInit = {}) => new Request("http://x" + path, init);
  const form = (data: Record<string, string>) => ({ method: "POST", body: new URLSearchParams(data), headers: { "content-type": "application/x-www-form-urlencoded" } });
  async function login(c: ReturnType<typeof setup>) {
    const res = await c.backstage(req("/backstage/login", form({ password: PASSWORD })));
    expect(res.status).toBe(303);
    return { cookie: res.headers.get("set-cookie")!.split(";")[0] };
  }

  test("沒設定密碼時，後台不存在", async () => {
    const off = createBackstage({ store: memoryStore(), notifier: { newBindCode: async () => "", test: async () => false } });
    expect((await off(req("/backstage"))).status).toBe(404);
  });

  test("沒登入看不到詢問；密碼錯誤不能登入；試太多次會暫停", async () => {
    const c = setup();
    await c.customer(AGENCY);
    expect(await (await c.backstage(req("/backstage"))).text()).not.toContain("王小美");
    for (let i = 0; i < 10; i++) expect((await c.backstage(req("/backstage/login", form({ password: "x" })))).status).toBe(401);
    expect((await c.backstage(req("/backstage/login", form({ password: PASSWORD })))).status).toBe(429);
  });

  test("登入後看到待處理詢問，標記已處理後移到已處理", async () => {
    const c = setup();
    await c.customer(AGENCY);
    const { cookie } = await login(c);
    const page = await (await c.backstage(req("/backstage", { headers: { cookie } }))).text();
    expect(page).toContain("待處理 1 件");
    expect(page).toContain("王小美");
    expect(page).toContain("pricing/agency");
    await c.backstage(req("/backstage/cases/1", { ...form({ status: "done" }), headers: { ...form({}).headers, cookie } }));
    expect(c.store.cases[0].status).toBe("done");
    expect(await (await c.backstage(req("/backstage", { headers: { cookie } }))).text()).toContain("待處理 0 件");
  });

  test("顧客名稱會被跳脫，不能在後台執行程式", async () => {
    const c = setup();
    await c.customer(AGENCY);
    await c.store.setCaseName(1, "<script>alert(1)</script>");
    const { cookie } = await login(c);
    const page = await (await c.backstage(req("/backstage", { headers: { cookie } }))).text();
    expect(page).not.toContain("<script>alert");
    expect(page).toContain("&lt;script&gt;");
  });

  test("後台產生的綁定碼可以在群組裡綁定", async () => {
    const c = setup();
    const { cookie } = await login(c);
    const res = await c.backstage(req("/backstage/bind-code", { method: "POST", headers: { cookie } }));
    const code = /綁定碼：(\d{6})/.exec(decodeURIComponent(res.headers.get("location")!))![1];
    await c.group("綁定通知 " + code);
    expect(await c.store.getSetting("notify_group")).toBe(GROUP);
  });
});

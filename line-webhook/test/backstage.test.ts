// 新詢問通知與後台：業務要即時知道有人詢問、知道是誰從哪裡來，而且只有登入後台的人能決定通知送到哪裡。
import { describe, expect, test } from "bun:test";
import { createBackstage } from "../src/backstage";
import { createHandler } from "../src/handler";
import { createNotifier } from "../src/notify";
import { LULU_MODEL, luluModel } from "../src/lulu";
import { createScreens, DEFAULT_BASE } from "../src/screens";
import { memoryStore } from "../src/store";

const USER = "U" + "b".repeat(32);
const GROUP = "C" + "c".repeat(32);
const PASSWORD = "correct horse battery staple";

function setup(o: { failPush?: boolean; failRecord?: boolean } = {}) {
  let t = 1_000_000;
  const store = memoryStore();
  const replies: any[][] = [];
  const pushes: { to: string; text: string; msg: any }[] = [];
  const line = {
    async reply(_t: string, m: any[]) { replies.push(m); },
    async loading() {},
    async push(to: string, m: any[]) { if (o.failPush) throw new Error("push 429"); pushes.push({ to, text: JSON.stringify(m[0]), msg: m[0] }); },
    async displayName() { return "王小美"; },
    async groupName(id: string) { return id === GROUP ? "lure 業務群" : "陌生群組"; },
    async quota() { return { limit: 3000, used: 120 }; },
  };
  const notifier = createNotifier({ store, line, now: () => t });
  const handle = createHandler({ store, line, salt: "s", screens: createScreens(DEFAULT_BASE), onCase: notifier.onCase, onGroup: notifier.onGroup,
    record: async ({ userId: _u, groupId: _g, ...m }) => { if (o.failRecord) throw new Error("db down"); await store.addOaMessage({ ...m, name: await line.displayName() }); } });
  let n = 0;
  const ev = (source: any, text: string) => handle({ type: "message", webhookEventId: "e" + ++n, replyToken: "r" + n, mode: "active", source, message: { type: "text", text } });
  const customer = (text: string) => ev({ type: "user", userId: USER }, text);
  const group = (text: string, groupId = GROUP) => ev({ type: "group", groupId, userId: USER }, text);
  const join = (groupId = GROUP) => handle({ type: "join", webhookEventId: "j" + ++n, replyToken: "r" + n, mode: "active", source: { type: "group", groupId } });
  const leave = (groupId = GROUP) => handle({ type: "leave", webhookEventId: "l" + ++n, mode: "active", source: { type: "group", groupId } });
  const backstage = createBackstage({ password: PASSWORD, store, notifier, now: () => t, line });
  return { store, replies, pushes, notifier, customer, group, join, leave, backstage, tick: (ms: number) => { t += ms; } };
}

const AGENCY = "您好，我想了解代理商方案，請真人客服與我聯繫。（來源代碼：pricing/agency）";

describe("新詢問通知", () => {
  test("官網送來的詢問，會通知勾選的群組：顧客名稱、類型、來源頁", async () => {
    const c = setup();
    await c.join();
    await c.notifier.setTargets([GROUP]);
    await c.customer(AGENCY);
    expect(c.pushes.length).toBe(1);
    expect(c.pushes[0].to).toBe(GROUP);
    expect(c.pushes[0].text).toContain("官網詢問");
    expect(c.pushes[0].text).toContain("王小美");
    expect(c.pushes[0].text).toContain("pricing/agency");
    expect(c.pushes[0].msg.type).toBe("flex");
    expect(c.pushes[0].msg.altText).toContain("官網詢問");
    // 「回覆顧客」直接打開這位顧客在 OA Manager 的對話框，業務不用在收件夾裡找人。
    expect(c.pushes[0].text).toContain(`https://chat.line.biz/U5f4693af9b10f97be975a5df9e0d99ba/chat/${USER}`);
    expect(c.store.cases[0].display_name).toBe("王小美");
    expect(c.replies.at(-1)!.length).toBeGreaterThan(0);
  });

  test("任何人把官方帳號拉進群組，都收不到顧客資料，要後台勾選才會推播", async () => {
    const c = setup();
    await c.join("C" + "x".repeat(32));
    await c.customer(AGENCY);
    expect(c.pushes.length).toBe(0);
    expect((await c.notifier.groups())[0].notify).toBe(false);
  });

  test("加入的群組會列出名稱；早就在的群組，有人傳訊息後也會出現；離開後移除", async () => {
    const c = setup();
    await c.join();
    await c.group("早安", "C" + "y".repeat(32));
    expect((await c.notifier.groups()).map((g) => g.name)).toEqual(["lure 業務群", "陌生群組"]);
    await c.leave();
    expect((await c.notifier.groups()).map((g) => g.name)).toEqual(["陌生群組"]);
    expect(c.replies.length).toBe(0);
  });

  test("可以同時推播到多個群組；後台送來不在清單裡的群組 id 會被忽略", async () => {
    const c = setup();
    const OTHER = "C" + "y".repeat(32);
    await c.join(); await c.join(OTHER);
    await c.notifier.setTargets([GROUP, OTHER, "C" + "z".repeat(32)]);
    await c.customer(AGENCY);
    expect(c.pushes.map((p) => p.to).sort()).toEqual([GROUP, OTHER].sort());
  });

  test("通知失敗時，顧客照常收到回覆，案件照常建立", async () => {
    const c = setup({ failPush: true });
    await c.join(); await c.notifier.setTargets([GROUP]);
    await c.customer(AGENCY);
    expect(c.store.cases.length).toBe(1);
    expect(c.replies.at(-1)!.length).toBeGreaterThan(0);
  });

  test("同一位顧客重複送出同一種詢問，只通知一次", async () => {
    const c = setup();
    await c.join(); await c.notifier.setTargets([GROUP]);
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
    const off = createBackstage({ store: memoryStore(), notifier: { groups: async () => [], setTargets: async () => {}, test: async () => 0 } });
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
    const page = await (await c.backstage(req("/backstage/queue", { headers: { cookie } }))).text();
    expect(page).toContain("待處理 1 件");
    expect(page).toContain("王小美");
    expect(page).toContain("pricing/agency");
    const done = await c.backstage(req("/backstage/cases/1", { ...form({ status: "done" }), headers: { ...form({}).headers, cookie } }));
    expect(done.headers.get("location")).toBe("/backstage/queue");
    expect(c.store.cases[0].status).toBe("done");
    expect(await (await c.backstage(req("/backstage/queue", { headers: { cookie } }))).text()).toContain("待處理 0 件");
  });

  test("顧客名稱會被跳脫，不能在後台執行程式", async () => {
    const c = setup();
    await c.customer(AGENCY);
    await c.store.setCaseName(1, "<script>alert(1)</script>");
    const { cookie } = await login(c);
    const page = await (await c.backstage(req("/backstage/queue", { headers: { cookie } }))).text();
    expect(page).not.toContain("<script>alert");
    expect(page).toContain("&lt;script&gt;");
  });

  test("後台列出群組，勾選儲存後，新詢問推播到那個群組", async () => {
    const c = setup();
    await c.join();
    const { cookie } = await login(c);
    expect(await (await c.backstage(req("/backstage/settings", { headers: { cookie } }))).text()).toContain("lure 業務群");
    const body = new URLSearchParams([["notify", GROUP]]);
    await c.backstage(req("/backstage/groups", { method: "POST", body, headers: { "content-type": "application/x-www-form-urlencoded", cookie } }));
    await c.customer(AGENCY);
    expect(c.pushes.map((p) => p.to)).toEqual([GROUP]);
  });

  test("沒登入不能改推播群組", async () => {
    const c = setup();
    await c.join();
    await c.backstage(req("/backstage/groups", form({ notify: GROUP })));
    expect((await c.notifier.groups())[0].notify).toBe(false);
  });

  test("後台可以換 Lulu 的模型；只接受清單裡的模型；沒登入不能改", async () => {
    const c = setup();
    const post = (model: string, cookie = "") => c.backstage(req("/backstage/lulu-model", { method: "POST", body: new URLSearchParams({ model }), headers: { "content-type": "application/x-www-form-urlencoded", cookie } }));
    await post("claude-sonnet-5-5");
    expect(await c.store.getSetting("lulu_model")).toBeNull();
    const { cookie } = await login(c);
    await post("claude-sonnet-5-5", cookie);
    expect(luluModel(await c.store.getSetting("lulu_model"))).toBe("claude-sonnet-5-5");
    await post("gpt-4", cookie);
    expect(await c.store.getSetting("lulu_model")).toBe("claude-sonnet-5-5");
    expect(await (await c.backstage(req("/backstage/settings", { headers: { cookie } }))).text()).toContain('value="claude-sonnet-5-5" checked');
  });

  test("Lulu 沒設定模型、或設定值被改壞時，都用最便宜的 Haiku", () => {
    expect(luluModel(null)).toBe(LULU_MODEL);
    expect(luluModel("claude-opus-4-1")).toBe(LULU_MODEL);
    expect(LULU_MODEL).toBe("claude-haiku-5-5");
  });

  test("Lulu 對話：登入後看得到對話列表和完整內容；沒登入看不到；內容會被跳脫", async () => {
    const c = setup();
    const conv = "3f2a9c1e-5b7d-4e2a-9c1f-0a1b2c3d4e5f";
    await c.store.addLuluTurn({ conversation: conv, page: "/lurebot/", question: "lurebot 多少錢？", answer: "<b>NT$1,490</b>", result: "ok", model: "claude-haiku-5-5" });
    await c.store.addLuluTurn({ conversation: conv, page: "/lurebot/", question: "可以退費嗎？", answer: "請問真人客服", result: "refusal", model: "claude-haiku-5-5" });
    expect(await (await c.backstage(req("/backstage/lulu/" + conv))).text()).not.toContain("lurebot 多少錢");
    const { cookie } = await login(c);
    const list = await (await c.backstage(req("/backstage/lulu", { headers: { cookie } }))).text();
    expect(list).toContain("lurebot 多少錢？");
    expect(list).toContain("可以退費嗎？");
    const detail = await (await c.backstage(req("/backstage/lulu/" + conv, { headers: { cookie } }))).text();
    expect(detail).toContain("&lt;b&gt;NT$1,490&lt;/b&gt;");
    expect(detail.indexOf("lurebot 多少錢？")).toBeLessThan(detail.indexOf("可以退費嗎？"));
  });
});

describe("LINE 對話紀錄", () => {
  const req = (path: string, init: RequestInit = {}) => new Request("http://x" + path, init);
  async function cookie(c: ReturnType<typeof setup>) {
    const res = await c.backstage(req("/backstage/login", { method: "POST", body: new URLSearchParams({ password: PASSWORD }), headers: { "content-type": "application/x-www-form-urlencoded" } }));
    return { cookie: res.headers.get("set-cookie")!.split(";")[0] };
  }

  test("顧客說的話和官方帳號的自動回覆都存下來，業務在後台看得到整段對話", async () => {
    const c = setup();
    await c.customer(AGENCY);
    const ms = c.store.oa;
    expect(ms.map((m) => m.direction)).toEqual(["in", "out"]);
    expect(ms[0].text).toBe(AGENCY);
    expect(ms[1].text.length).toBeGreaterThan(0);
    expect(ms[0].friend_code).toMatch(/^f_[0-9a-f]{20}$/);
    expect(JSON.stringify(ms)).not.toContain(USER); // 不存原始 userId

    const headers = await cookie(c);
    const list = await (await c.backstage(req("/backstage/oa", { headers }))).text();
    expect(list).toContain("王小美");
    const thread = await (await c.backstage(req("/backstage/oa/" + ms[0].friend_code, { headers }))).text();
    expect(thread).toContain("代理商方案");
    expect(thread).toContain(ms[1].text.slice(0, 10));
  });

  test("沒登入看不到 LINE 對話", async () => {
    const c = setup();
    await c.customer(AGENCY);
    expect(await (await c.backstage(req("/backstage/oa"))).text()).not.toContain("代理商方案");
    expect(await (await c.backstage(req("/backstage/oa/" + c.store.oa[0].friend_code))).text()).not.toContain("代理商方案");
  });

  test("存紀錄失敗時，顧客照樣收到回覆", async () => {
    const c = setup({ failRecord: true });
    await c.customer(AGENCY);
    expect(c.replies.length).toBe(1);
    expect(c.store.oa.length).toBe(0);
  });

  test("群組訊息也列在收件夾，標成「群組」", async () => {
    const c = setup();
    await c.join();
    await c.group("大家好");
    expect(c.store.oa.map((m) => [m.friend_code, m.text])).toEqual([[GROUP, "大家好"]]);
    const headers = await cookie(c);
    const list = await (await c.backstage(req("/backstage/oa", { headers }))).text();
    expect(list).toContain("群組</span>");
    expect(await (await c.backstage(req("/backstage/oa/" + GROUP, { headers }))).text()).toContain("大家好");
  });
});

describe("重複送出", () => {
  const HUMAN = "真人";
  const req = (path: string, init: RequestInit = {}) => new Request("http://x" + path, init);

  test("30 分鐘內重複按「找真人」：擋下，不建新詢問、不再通知，只記次數（後台看得到）", async () => {
    const c = setup();
    await c.join();
    await c.notifier.setTargets([GROUP]);
    await c.customer(HUMAN);
    await c.customer(HUMAN);
    await c.customer(HUMAN);
    expect(c.store.cases).toHaveLength(1);
    expect(c.store.cases[0].pings).toBe(2);
    expect(c.pushes).toHaveLength(1);
    const login = await c.backstage(req("/backstage/login", { method: "POST", body: new URLSearchParams({ password: PASSWORD }), headers: { "content-type": "application/x-www-form-urlencoded" } }));
    const page = await (await c.backstage(req("/backstage/queue", { headers: { cookie: login.headers.get("set-cookie")!.split(";")[0] } }))).text();
    expect(page).toContain("重複送出 2 次");
  });

  test("隔了 30 分鐘以上再按：當成新的一次詢問，建立新詢問並通知群組", async () => {
    const c = setup();
    await c.join();
    await c.notifier.setTargets([GROUP]);
    await c.customer(HUMAN);
    c.store.cases[0].created_at = new Date(Date.now() - 2 * 3600_000).toISOString(); // 兩小時前按的
    await c.customer(HUMAN);
    expect(c.store.cases).toHaveLength(2);
    expect(c.pushes).toHaveLength(2);
    expect(c.pushes[1].text).toContain("新詢問 #2");
  });
});

describe("後台選單", () => {
  test("選單包含營運總覽與成交追蹤，收件夾兩個分頁都讓「收件夾」亮起", async () => {
    const c = setup();
    const login = await c.backstage(new Request("http://x/backstage/login", { method: "POST", body: new URLSearchParams({ password: PASSWORD }), headers: { "content-type": "application/x-www-form-urlencoded" } }));
    const cookie = login.headers.get("set-cookie")!.split(";")[0];
    const page = async (p: string) => (await c.backstage(new Request("http://x" + p, { headers: { cookie } }))).text();
    const home = await page("/backstage");
    expect([...home.matchAll(/class="nav-item[^"]*" href="[^"]*">([^<]+)/g)].map((m) => m[1])).toEqual(["官網流量", "營運總覽", "潛在客戶", "收件夾", "成交追蹤", "後台設定"]);
    for (const path of ["/backstage", "/backstage/traffic"]) {
      const html = await page(path);
      expect(html).toContain('class="nav-item on" href="/backstage/traffic">官網流量');
      expect(html).toContain('href="/backstage/queue#queue"');
      expect(html).toContain('class="card traffic-chart"');
      expect(html).not.toContain('id="queue"');
    }
    const inbox = await page("/backstage/queue");
    expect(inbox).toContain('class="nav-item on" href="/backstage/queue">潛在客戶');
    expect(inbox).toContain('id="queue"');
    for (const p of ["/backstage/oa", "/backstage/lulu"]) {
      const html = await page(p);
      expect(html).toContain('class="nav-item on" href="/backstage/oa">收件夾');
      expect(html).toContain('href="/backstage/oa">LINE</a>');
      expect(html).toContain('href="/backstage/lulu">官網對話</a>');
    }
    expect((await c.backstage(new Request("http://x/backstage/leads", { headers: { cookie } }))).status).toBe(404);
  });

  test("首頁的路徑 / 顯示成「首頁」，看的人不用猜", async () => {
    const c = setup();
    const login = await c.backstage(new Request("http://x/backstage/login", { method: "POST", body: new URLSearchParams({ password: PASSWORD }), headers: { "content-type": "application/x-www-form-urlencoded" } }));
    const cookie = login.headers.get("set-cookie")!.split(";")[0];
    await c.store.addLuluTurn({ conversation: "11111111-2222-4333-8444-555555555555", page: "/", question: "meimate 是什麼？", answer: "…", result: "ok", model: "m" });
    const html = await (await c.backstage(new Request("http://x/backstage/lulu/11111111-2222-4333-8444-555555555555", { headers: { cookie } }))).text();
    expect(html).toContain("首頁・1 個問題");
    expect(html).toContain("頁面：首頁");
    expect(html).not.toContain("頁面：/<");
  });
});

describe("後台回覆框", () => {
  // 真人在 OA Manager 回的訊息 LINE 不會送來；從後台回覆，才能留下完整對話。回覆用推播，會用掉訊息額度，所以畫面要顯示用量。
  const req = (path: string, init: RequestInit = {}) => new Request("http://x" + path, init);
  async function signIn(c: ReturnType<typeof setup>) {
    const l = await c.backstage(req("/backstage/login", { method: "POST", body: new URLSearchParams({ password: PASSWORD }), headers: { "content-type": "application/x-www-form-urlencoded" } }));
    return l.headers.get("set-cookie")!.split(";")[0];
  }
  const send = (c: ReturnType<typeof setup>, cookie: string, code: string, text: string) =>
    c.backstage(req(`/backstage/oa/${code}/reply`, { method: "POST", body: new URLSearchParams({ text }), headers: { cookie, "content-type": "application/x-www-form-urlencoded" } }));

  test("送出後：推播給這位顧客，對話紀錄多一則［真人］訊息，畫面顯示本月用量", async () => {
    const c = setup();
    await c.customer("請問價格");
    const code = (await c.store.listOaMessages(10))[0].friend_code;
    await c.store.saveContact(code, USER);
    const cookie = await signIn(c);
    const page = await (await c.backstage(req("/backstage/oa/" + code, { headers: { cookie } }))).text();
    expect(page).toContain(`action="/backstage/oa/${code}/reply"`);
    expect(page).toContain("本月訊息已用 120／3,000 則");
    const before = c.pushes.length;
    const r = await send(c, cookie, code, "您好，我是業務小林");
    expect(decodeURIComponent(r.headers.get("location")!)).toContain("已送出");
    expect(c.pushes.length).toBe(before + 1);
    expect(c.pushes.at(-1)!.to).toBe(USER);
    expect(c.pushes.at(-1)!.msg).toEqual({ type: "text", text: "您好，我是業務小林" });
    expect((await c.store.oaThread(code)).at(-1)).toMatchObject({ direction: "out", text: "［真人］您好，我是業務小林" });
  });

  test("沒有 userId 的顧客：不顯示回覆框，硬送也不推播", async () => {
    const c = setup();
    await c.customer("請問價格");
    const code = (await c.store.listOaMessages(10))[0].friend_code;
    const cookie = await signIn(c);
    const page = await (await c.backstage(req("/backstage/oa/" + code, { headers: { cookie } }))).text();
    expect(page).not.toContain("/reply\"");
    expect(page).toContain("還不能從後台回覆");
    const before = c.pushes.length;
    await send(c, cookie, code, "hi");
    expect(c.pushes.length).toBe(before);
  });

  test("推播失敗（例如額度用完）：告訴業務沒送出，不寫進紀錄", async () => {
    const c = setup({ failPush: true });
    await c.customer("請問價格");
    const code = (await c.store.listOaMessages(10))[0].friend_code;
    await c.store.saveContact(code, USER);
    const cookie = await signIn(c);
    const r = await send(c, cookie, code, "您好");
    expect(decodeURIComponent(r.headers.get("location")!)).toContain("LINE 沒有送出");
    expect((await c.store.oaThread(code)).some((m) => m.text.startsWith("［真人］"))).toBe(false);
  });

  test("沒登入不能送", async () => {
    const c = setup();
    await c.customer("請問價格");
    const code = (await c.store.listOaMessages(10))[0].friend_code;
    await c.store.saveContact(code, USER);
    const before = c.pushes.length;
    await c.backstage(req(`/backstage/oa/${code}/reply`, { method: "POST", body: new URLSearchParams({ text: "x" }), headers: { "content-type": "application/x-www-form-urlencoded" } }));
    expect(c.pushes.length).toBe(before);
  });
});

describe("潛在客戶的看對話按鈕", () => {
  // 業務從詢問列表一鍵打開這位顧客的完整對話，不用自己去收件夾找。
  test("每一筆詢問都連到收件夾裡同一位顧客的對話", async () => {
    const c = setup();
    await c.customer(AGENCY);
    const cs = await c.store.listCases(10);
    expect(cs.length).toBe(1);
    const l = await c.backstage(new Request("http://x/backstage/login", { method: "POST", body: new URLSearchParams({ password: PASSWORD }), headers: { "content-type": "application/x-www-form-urlencoded" } }));
    const cookie = l.headers.get("set-cookie")!.split(";")[0];
    const home = await (await c.backstage(new Request("http://x/backstage/queue", { headers: { cookie } }))).text();
    expect(home).toContain(`href="/backstage/oa/${cs[0].friend_code}">看對話</a>`);
    const thread = await (await c.backstage(new Request("http://x/backstage/oa/" + cs[0].friend_code, { headers: { cookie } }))).text();
    expect(thread).toContain("代理商方案");
  });
});

describe("通知卡片的打開後台", () => {
  // 業務在 LINE 群組按「打開後台」，要直接看到這位顧客的對話；網址要是服務現在的網址，不是舊網域。
  test("連到這位顧客的對話，用傳入的網址", async () => {
    const { notifyFlex } = await import("../src/notify");
    const card = notifyFlex({ id: 4, friend_code: "f_0123456789abcdef0123", intent: "trial", plan: "lurebot", created_at: new Date().toISOString(), summary: {} } as any, "Jason C", "https://lure-master.up.railway.app");
    const uris = JSON.stringify(card).match(/https:\/\/lure-master[^"]*/g);
    expect(uris).toContain("https://lure-master.up.railway.app/backstage/oa/f_0123456789abcdef0123");
  });

  test("沒登入時先登入，登入後回到原本要看的對話", async () => {
    const c = setup();
    const page = await (await c.backstage(new Request("http://x/backstage/oa/f_0123456789abcdef0123"))).text();
    expect(page).toContain('name="next" value="/backstage/oa/f_0123456789abcdef0123"');
    const ok = await c.backstage(new Request("http://x/backstage/login", { method: "POST", body: new URLSearchParams({ password: PASSWORD, next: "/backstage/oa/f_0123456789abcdef0123" }), headers: { "content-type": "application/x-www-form-urlencoded" } }));
    expect(ok.headers.get("location")).toBe("/backstage/oa/f_0123456789abcdef0123");
    const evil = await c.backstage(new Request("http://x/backstage/login", { method: "POST", body: new URLSearchParams({ password: PASSWORD, next: "//evil.example/x" }), headers: { "content-type": "application/x-www-form-urlencoded" } }));
    expect(evil.headers.get("location")).toBe("/backstage");
  });
});

describe("群組回覆的額度提示", () => {
  // 推播到群組，LINE 依群組人數計算則數；業務送出前要知道會用掉幾則。
  test("群組顯示人數和會用掉的則數", async () => {
    const store = memoryStore();
    await store.addOaMessage({ friend_code: GROUP, name: "lure 業務群", direction: "in", text: "Jason C：嗨" });
    const b = createBackstage({ password: PASSWORD, store, notifier: { groups: async () => [], setTargets: async () => {}, test: async () => 0 } as any,
      line: { push: async () => {}, quota: async () => ({ limit: 200, used: 4 }), groupMemberCount: async () => 3 } });
    const l = await b(new Request("http://x/backstage/login", { method: "POST", body: new URLSearchParams({ password: PASSWORD }), headers: { "content-type": "application/x-www-form-urlencoded" } }));
    const cookie = l.headers.get("set-cookie")!.split(";")[0];
    const html = await (await b(new Request("http://x/backstage/oa/" + GROUP, { headers: { cookie } }))).text();
    expect(html).toContain("群組有 3 人，每則會用掉 3 則本月訊息額度。");
  });
});

describe("後台安裝成 App", () => {
  // 後台可以加到主畫面，圖示和官網一樣是 lure.ai；manifest 不用登入也要拿得到，否則瀏覽器無法安裝。
  test("manifest 不用登入，範圍是 /backstage，圖示是 lure.ai", async () => {
    const c = setup();
    const r = await c.backstage(new Request("http://x/backstage/manifest.webmanifest"));
    expect(r.headers.get("content-type")).toContain("manifest+json");
    const m = await r.json();
    expect(m).toMatchObject({ start_url: "/backstage", scope: "/backstage", display: "standalone" });
    expect(m.icons.some((i: any) => i.purpose === "maskable" && i.src.startsWith("https://www.lure.com.tw/lure-maskable-512.png"))).toBe(true);
  });

  test("每一頁都有 lure.ai 的 favicon、主畫面圖示和 manifest 連結", async () => {
    const c = setup();
    const page = await (await c.backstage(new Request("http://x/backstage"))).text();
    expect(page).toContain('rel="apple-touch-icon" href="https://www.lure.com.tw/lure-touch.png');
    expect(page).toContain('rel="icon" href="https://www.lure.com.tw/lure-favicon.svg');
    expect(page).toContain('rel="manifest" href="/backstage/manifest.webmanifest"');
  });
});

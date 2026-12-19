import { describe, expect, test } from "bun:test";
import { chatId, createReplies, isHumanActive } from "../src/chat";
import { createLulu } from "../src/lulu";
import { memoryStore } from "../src/store";

const SITE = "https://www.lure.com.tw";
const secret = "af29".repeat(16);
const conversation = chatId(secret)!;
const other = "b346".repeat(16);

function setup() {
  const store = memoryStore();
  const handle = createReplies(store);
  function poll(body: unknown, origin = SITE, ip = "203.0.113.1") {
    return handle(new Request("https://example.test/lulu/replies", {
      method: "POST",
      headers: { "content-type": "application/json", origin, "x-forwarded-for": ip },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }));
  }
  return { store, handle, poll };
}

describe("官網真人回覆", () => {
  test("瀏覽器持有密鑰，對話編號不能充當密鑰", () => {
    expect(conversation).toMatch(/^web-[a-f0-9]{64}$/);
    expect(conversation).not.toContain(secret);
    expect(chatId(secret)).toBe(conversation);
    expect(chatId(other)).not.toBe(conversation);
    for (const invalid of [null, {}, [secret], "short", "x".repeat(64), conversation, secret + "0"]) {
      expect(chatId(invalid)).toBeNull();
    }
  });

  test("只回傳該訪客的新客服訊息，不洩漏問答、密鑰或對話編號", async () => {
    const { store, poll } = setup();
    await store.addLuluTurn({ conversation, question: "private", answer: "internal", page: "/", model: null, result: "ok" });
    await store.chat.send(conversation, "  第一則  ");
    await store.chat.send(chatId(other)!, "另一位訪客");
    await store.chat.send(conversation, "第二則");
    const res = await poll({ secret });
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(res.headers.get("access-control-allow-origin")).toBe(SITE);
    const data = await res.json();
    expect(data.replies.map((r: any) => r.text)).toEqual(["第一則", "第二則"]);
    expect(Object.keys(data.replies[0]).sort()).toEqual(["created_at", "id", "text"]);
    for (const hidden of [secret, conversation, "private", "internal", "另一位訪客"]) {
      expect(JSON.stringify(data)).not.toContain(hidden);
    }
    expect((await (await poll({ secret, after: data.replies[0].id })).json()).replies).toEqual(data.replies.slice(1));
    expect(await (await poll({ secret, after: data.replies[1].id })).json())
      .toEqual({ ok: true, replies: [], more: false, human: true });
    expect((await (await poll({ secret: other, conversation })).json()).replies.map((r: any) => r.text)).toEqual(["另一位訪客"]);
    expect((await poll({ conversation })).status).toBe(400);
    expect((await poll({ secret: conversation })).status).toBe(400);
  });

  test("接手以最後一則客服訊息為準，30 分鐘後恢復 AI", async () => {
    const { store } = setup();
    expect(isHumanActive([])).toBe(false);
    await store.chat.send(conversation, "您好");
    const list = await store.chat.list(conversation);
    const expiry = Date.parse(list[0].created_at) + 30 * 60_000;
    expect(isHumanActive(list, expiry - 1)).toBe(true);
    expect(isHumanActive(list, expiry)).toBe(false);
    expect(isHumanActive([...list, { ...list[0], created_at: new Date(expiry).toISOString() }], expiry)).toBe(true);
  });

  test("接手後訪客可以連續傳訊，訊息只存進後台。知道編號無法冒用這段對話", async () => {
    const { store } = setup();
    let modelCalls = 0;
    const lulu = createLulu({
      chat: store.chat,
      knowledge: async () => "site",
      ask: async () => { modelCalls++; return "AI"; },
      record: turn => store.addLuluTurn({ ...turn, model: null }),
    });
    function submit(content: string, key?: string) {
      return lulu(new Request("https://example.test/lulu", {
        method: "POST", headers: { origin: SITE },
        body: JSON.stringify({ conversation, secret: key, messages: [{ role: "user", content }] }),
      }));
    }
    expect((await (await submit("第一問", secret)).json()).answer).toBe("AI");
    await store.chat.send(conversation, "您好，我是顧問", 0);
    for (const text of ["顧問您好", "我想詢問方案"]) {
      expect(await (await submit(text, secret)).json()).toEqual({ ok: true, human: true });
    }
    expect(modelCalls).toBe(1);
    expect((await (await submit("別的訪客")).json()).answer).toBe("AI");
    const turns = await store.luluConversation(conversation);
    expect(turns.map(t => [t.question, t.result, t.answer])).toEqual([
      ["第一問", "ok", "AI"], ["顧問您好", "human", ""], ["我想詢問方案", "human", ""],
    ]);
    expect(JSON.stringify(turns)).not.toContain(secret);
  });

  test("同一張後台表單只能回覆一次，其他對話的回覆不影響游標", async () => {
    const { store } = setup();
    const sends = await Promise.allSettled([store.chat.send(conversation, "您好", 0), store.chat.send(conversation, "您好", 0)]);
    expect(sends.filter(s => s.status === "fulfilled")).toHaveLength(1);
    const last = (await store.chat.list(conversation))[0].id;
    await store.chat.send(chatId(other)!, "另一位訪客", 0);
    await expect(store.chat.send(conversation, "未來游標", last + 1)).rejects.toThrow();
    await store.chat.send(conversation, "補充", last);
    await expect(store.chat.send(conversation, "重送", last)).rejects.toThrow();
    await expect(store.chat.send(conversation, "無效游標", -1)).rejects.toThrow();
    expect((await store.chat.list(conversation)).map(r => r.text)).toEqual(["您好", "補充"]);
  });

  test("回覆分批讀取，不重複、不漏接；拒絕過長、空白或無法回覆的舊對話", async () => {
    const { store, poll } = setup();
    await expect(store.chat.send(conversation, "  ")).rejects.toThrow();
    await expect(store.chat.send(conversation, "x".repeat(2001))).rejects.toThrow();
    await expect(store.chat.send("anon-example", "您好")).rejects.toThrow();
    for (let n = 0; n < 32; n++) await store.chat.send(conversation, String(n));
    const first = await (await poll({ secret })).json();
    expect(first.replies).toHaveLength(30);
    expect(first.more).toBe(true);
    const rest = await (await poll({ secret, after: first.replies.at(-1).id })).json();
    expect(rest.more).toBe(false);
    expect(rest.replies.map((r: any) => r.text)).toEqual(["30", "31"]);
  });

  test("限制來源、方法、大小與游標，資料庫故障不回傳內部資訊", async () => {
    const { store, handle, poll } = setup();
    const options = await handle(new Request("https://example.test/lulu/replies", { method: "OPTIONS", headers: { origin: SITE } }));
    expect(options.status).toBe(204);
    expect(options.headers.get("access-control-allow-methods")).toContain("POST");
    expect((await handle(new Request("https://example.test/lulu/replies", { headers: { origin: SITE } }))).status).toBe(405);
    for (const origin of ["", "https://other.test"]) {
      const res = await poll({ secret }, origin);
      expect(res.status).toBe(403);
      expect(res.headers.get("access-control-allow-origin")).toBeNull();
    }
    expect((await poll("not json")).status).toBe(400);
    expect((await poll("x".repeat(513))).status).toBe(413);
    expect((await poll({ secret, extra: "字".repeat(160) })).status).toBe(413);
    for (const after of [-1, "1", null, 0.5, Number.MAX_SAFE_INTEGER + 1]) {
      expect((await poll({ secret, after })).status).toBe(400);
    }
    store.chat.list = async () => { throw new Error("private error"); };
    const fail = await poll({ secret });
    expect(fail.status).toBe(503);
    expect(await fail.json()).toEqual({ ok: false });
  });

  test("過度輪詢只限制同一來源 IP", async () => {
    const { poll } = setup();
    for (let n = 0; n < 120; n++) expect((await poll({ secret })).status).toBe(200);
    expect((await poll({ secret: other })).status).toBe(429);
    expect((await poll({ secret }, SITE, "203.0.113.2")).status).toBe(200);
  });
});

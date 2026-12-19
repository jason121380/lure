import { expect, test } from "bun:test";
import crypto from "node:crypto";
import postgres from "postgres";
import { createFetch } from "../src/app";
import { createHandler, friendCode } from "../src/handler";
import { createScreens, DEFAULT_BASE } from "../src/screens";
import { createBackstage } from "../src/backstage";
import { createLulu } from "../src/lulu";
import { chatId, createReplies } from "../src/chat";
import { createHits } from "../src/hits";
import { memoryStore, postgresStore, type Store } from "../src/store";
import { overviewReport } from "../src/overview";

const base = "https://dashboard.example.org";
const origin = "https://www.lure.com.tw";
const password = "fixture-only";
const secret = "test webhooks only";
const userId = "U" + "3".repeat(32);
const code = friendCode(userId, "salt");
const lineThread = "oa/" + code;

async function exercise(store: Store) {
  const pushes: string[] = [];
  const line = { async reply() {}, async loading() {}, async push(to: string) { pushes.push(to); } };
  const notifier = { async groups() { return []; }, async setTargets() {}, async test() { return 0; } };
  let calls = 0;
  const app = createFetch({
    store, secret,
    handleEvent: createHandler({
      store, line, salt: "salt", screens: createScreens(DEFAULT_BASE),
      record: async ({ userId, groupId, ...m }) => {
        await store.saveContact(m.friend_code, userId);
        await store.addOaMessage({ ...m, name: "小田" });
      }
    }),
    hits: createHits({ add: h => store.addHit(h), activity: a => store.activity.add(a) }),
    lulu: createLulu({
      chat: store.chat, activity: store.activity, knowledge: async () => "測試",
      ask: async () => { calls++; return "這是自動回覆"; },
      record: t => store.addLuluTurn({ ...t, model: null })
    }),
    replies: createReplies(store), backstage: createBackstage({ password, store, notifier, line })
  });
  const post = (path: string, payload: unknown) => app(new Request(base + path, {
    method: "POST", headers: { origin, "content-type": "application/json", "user-agent": "Mozilla/5.0" }, body: JSON.stringify(payload)
  }));
  let cookie = "";
  const staff = (path: string, body?: Record<string, string>, from = base) => app(new Request(base + "/backstage" + path, {
    method: body ? "POST" : "GET", headers: { cookie, origin: from }, body: body && new URLSearchParams(body)
  }));
  const page = async (path: string) => (await staff(path)).text();
  const report = async () => {
    const since = new Date(Date.now() - 86400_000).toISOString();
    return overviewReport({ hits: await store.listHits(since), events: await store.activity.list(since),
      inbox: await store.inboxSince(since), deals: await store.sales.list() }, Date.now() + 1000, 7).current;
  };
  const v = { visitor: crypto.randomUUID(), session: crypto.randomUUID(), page: "/pricing/" };
  const ticket = "d".repeat(24);
  for (const fields of [{ utm_source: "google", utm_campaign: "美髮冬季" }, { event: "draft_open", ticket }, { event: "click_line" }]) {
    expect((await post("/hit", { ...v, ...fields })).status).toBe(204);
  }
  expect(await report()).toMatchObject({ visits: 1, inquiries: 0, revenue: 0 });
  const webhook = JSON.stringify({ events: [{
    source: { type: "user", userId }, mode: "active", type: "message", replyToken: "test", webhookEventId: "test",
    message: { type: "text", text: "請問售價？（來源代碼：pricing）\n諮詢編號：" + ticket }
  }] });
  const sendLine = (signature: string) => app(new Request(base + "/webhook", {
    method: "POST", headers: { "x-line-signature": signature }, body: webhook
  }));
  expect((await sendLine("")).status).toBe(401);
  expect((await report()).inquiries).toBe(0);
  const signed = crypto.createHmac("sha256", secret).update(webhook).digest("base64");
  expect((await sendLine(signed)).status).toBe(200);
  await sendLine(signed);
  expect(await report()).toMatchObject({ inquiries: 1, lineLinked: 1, revenue: 0 });
  const sale = { stage: "won", version: "0", amount: "4800", payment_ref: "invoice-1" };
  for (const path of ["", "/queue", "/sales", "/overview", "/pulse", "/" + lineThread]) {
    const html = await page(path);
    expect(html).toContain('type="password"');
    expect(html).not.toContain("請問售價");
  }
  await staff("/sales/" + lineThread, sale);
  expect(await store.sales.list()).toHaveLength(0);
  cookie = (await staff("/login", { password })).headers.get("set-cookie")!.split(";")[0];
  expect((await staff("/sales/" + lineThread, sale, origin)).status).toBe(403);
  expect(await store.sales.list()).toHaveLength(0);
  expect(await page("/queue")).toContain("請問售價");
  expect(await page("/" + lineThread)).toContain("美髮冬季");
  expect(await store.intake.pending()).toHaveLength(1);
  const seen = String((await store.intake.pending())[0].id);
  await staff("/" + lineThread + "/reply", { text: "回覆", seen });
  expect(pushes).toEqual([userId]);
  expect(await store.intake.pending()).toHaveLength(0);
  expect((await report()).revenue).toBe(0);
  expect((await staff("/sales/" + lineThread, sale)).status).toBe(303);
  await staff("/sales/" + lineThread, sale);
  expect((await report()).linePath.reached).toEqual([1, 1, 1, 1, 1]);
  expect((await report()).breakdown.source.get("hit:google")).toMatchObject({ customers: 1, leads: 1, revenue: 4800 });
  expect(await page("/overview")).toContain("NT$4,800");
  expect(await page("/sales")).toContain("NT$4,800");

  const key = "1".repeat(64);
  const id = chatId(key)!;
  const thread = "/lulu/" + id;
  const inquiry = (content: string) => post("/lulu", { ...v, secret: key, messages: [{ role: "user", content }] });
  await inquiry("店長提問 <script>bad()</script>");
  expect(await page("/queue")).toContain("店長提問 &lt;script&gt;");
  expect(await page(thread)).not.toContain(key);
  const recent = String((await store.intake.pending())[0].id);
  const reply = { text: "顧問 <test>", last: "0", seen: recent };
  await Promise.all([staff(thread + "/reply", reply), staff(thread + "/reply", reply)]);
  expect(await store.chat.list(id)).toHaveLength(1);
  expect(await store.intake.pending()).toHaveLength(0);
  expect(await (await post("/lulu/replies", { secret: key })).json()).toMatchObject({ human: true, replies: [{ text: reply.text }] });
  expect(await (await post("/lulu/replies", { secret: "2".repeat(64) })).json()).toMatchObject({ human: false, replies: [] });
  const before = await (await staff("/pulse")).json();
  expect(await (await inquiry("可以試用嗎？")).json()).toEqual({ ok: true, human: true });
  expect(calls).toBe(1);
  expect((await (await staff("/pulse")).json()).version).not.toBe(before.version);
  expect((await staff("/ack" + thread, { id: recent })).headers.get("location")).toBe("/backstage/queue");
  expect(await store.intake.pending()).toHaveLength(1);
  expect(await page(thread)).toContain("顧問 &lt;test&gt;");
  await staff("/sales" + thread, sale);
  expect(await store.sales.list()).toHaveLength(1);
  expect(await report()).toMatchObject({ inquiries: 2, webLinked: 1, customers: 1, revenue: 4800 });
}

test("官網、LINE、真人跟進和收款經過同一組路由，未登入和重複請求都不會多記一筆", async () => {
  await exercise(memoryStore());
});

const url = process.env.TEST_DATABASE_URL;
test.skipIf(!url)("PostgreSQL 正式資料結構可重複初始化並跑完整詢問流程", async () => {
  const schema = "flow_" + crypto.randomUUID().replaceAll("-", "");
  const admin = postgres(url!, { onnotice() {} });
  const local = new URL(url!);
  local.searchParams.set("search_path", schema);
  const store = postgresStore(local.href);
  try {
    await admin`CREATE SCHEMA ${admin(schema)}`;
    await store.init();
    await store.init();
    await exercise(store);
  } finally {
    await store.close?.();
    await admin`DROP SCHEMA IF EXISTS ${admin(schema)} CASCADE`;
    await admin.end();
  }
});

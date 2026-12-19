import { expect, test } from "bun:test";
import { dealForm, isSalesThread, SALES_SCHEMA, salesPage, saveDeal } from "../src/sales";
import { memoryStore } from "../src/store";

const now = Date.parse("2026-12-18T16:30:44.205Z");
const code = "f_" + "a".repeat(20);
const oa = "oa/" + code;
const lulu = "lulu/example-123";
const form = (data: Record<string, string> = {}) => {
  const f = new FormData();
  for (const [key, value] of Object.entries({ version: "0", stage: "new", ...data })) f.set(key, value);
  return f;
};
async function fixture() {
  const store = memoryStore();
  await store.addOaMessage({ friend_code: code, direction: "in", text: "詢問", name: "測試店" });
  await store.addLuluTurn({ conversation: "example-123", question: "問題", answer: "回答", page: "/", result: "ok", model: null });
  return store;
}

test("Only an existing private inbox thread can be tracked, and the old inquiry is unchanged", async () => {
  const store = await fixture();
  const group = "C" + "a".repeat(32);
  await store.addOaMessage({ friend_code: group, direction: "in", name: "group", text: "hello" });
  for (const key of ["oa/" + group, "oa/"+code+"/reply", "lulu/a", "lulu/../settings", "oa/" + code + "\n"]) {
    expect(isSalesThread(key)).toBe(false);
    expect(dealForm(key, null)).toBe("");
    await saveDeal(store, key, form(), now);
  }
  await saveDeal(store, "lulu/unknown-id", form(), now);
  await saveDeal(store, "oa/f_" + "b".repeat(20), form(), now);
  expect(await store.sales.list()).toEqual([]);
  const inquiry = await store.createCase({ friend_code: code, intent: "trial" });
  await saveDeal(store, oa, form({ owner: "  Kai ", follow_up: "2026-12-19T01:00" }), now);
  expect(await store.sales.get(oa)).toMatchObject({ owner: "Kai", label: "測試店", version: 1, stage: "new",
    follow_up: "2026-12-18T17:00:00.000Z", paid_at: null, amount: 0 });
  expect(await store.listCases(1)).toEqual([inquiry]);
  expect(inquiry.status).toBe("open");
  expect(await store.oaThread(code)).toHaveLength(1);
});

test("Only positive integer TWD counts on paid deals, and a note edit keeps the original payment timestamp", async () => {
  const store = await fixture();
  for (const amount of ["", "0", "-100", "2.5", "2e2", "1,000", "Infinity", "9007199254740992"]) {
    await saveDeal(store, oa, form({ stage: "won", amount }), now);
  }
  for (const invalid of [
    { stage: "paid" }, { stage: "lost" }, { amount: "500" }, { stage: "quoted", payment_ref: "A-1" },
    { stage: "won", amount: "500", paid_at: "2026-12-19T01:00" }, { follow_up: "2026-02-31T12:00" },
    { follow_up: "2026-12-19T10:02Z" }, { owner: "a".repeat(200) }, { note: "ab\0" }, { version: "NaN" },
  ]) {
    await saveDeal(store, oa, form(invalid as Record<string, string>), now);
  }
  const missing = form();
  missing.delete("version");
  await saveDeal(store, oa, missing, now);
  const duplicate = form();
  duplicate.append("stage", "new");
  await saveDeal(store, oa, duplicate, now);
  expect(await store.sales.list()).toEqual([]);
  const payment = { stage: "won", amount: "1490", payment_ref: "case-100" };
  await saveDeal(store, oa, form(payment), now);
  await saveDeal(store, oa, form(payment), now + 60_000);
  await saveDeal(store, oa, form({ ...payment, version: "1", paid_at: "2026-12-19T00:30", note: "已聯繫" }), now + 86400_000);
  const deal = await store.sales.get(oa);
  expect(deal).toMatchObject({ stage: "won", version: 2, amount: 1490, paid_at: new Date(now).toISOString(), note: "已聯繫" });
  expect(dealForm(oa, deal)).toContain('value="2026-12-19T00:30"');
  expect(await saveDeal(store, lulu, form({ ...payment, payment_ref: "CASE-100" }), now)).toContain("重複");
  expect(await store.sales.list()).toHaveLength(1);
  await saveDeal(store, oa, form({ ...payment, version: "2", amount: "2500" }), now + 100);
  await saveDeal(store, oa, form({ version: "2" }), now + 100);
  expect(await store.sales.get(oa)).toEqual(deal);
  await saveDeal(store, oa, form({ version: "2", stage: "lost", reason: "已取消", confirm_change: "1" }), now + 200);
  expect(await store.sales.get(oa)).toMatchObject({ stage: "lost", amount: 0, paid_at: null, reason: "已取消", follow_up: null, version: 3 });
});

test("Two browser tabs cannot overwrite one another or book the same payment twice", async () => {
  const store = await fixture();
  const outcome = await Promise.all(["A", "B"].map(owner => saveDeal(store, oa, form({ owner }), now)));
  expect(outcome.filter(s => s.includes("重新整理"))).toHaveLength(1);
  const snapshot = await store.sales.get(oa);
  expect(snapshot!.version).toBe(1);
  const changed = await Promise.all(["contacted", "quoted"].map(stage =>
    saveDeal(store, oa, form({ version: "1", owner: snapshot!.owner, stage }), now + 10)));
  expect(changed.filter(s => s.includes("重新整理"))).toHaveLength(1);
  snapshot!.owner = "改動本地副本";
  expect((await store.sales.list())[0].owner).not.toBe(snapshot!.owner);
  const paid = { stage: "won", amount: "3200", payment_ref: "sample-27" };
  await Promise.all([saveDeal(store, oa, form({ ...paid, version: "2" }), now + 20), saveDeal(store, lulu, form(paid), now + 20)]);
  expect((await store.sales.list()).filter(d => d.stage === "won")).toHaveLength(1);
});

test("The sales list starts empty and filters follow-ups in Taipei time, assignments, stages and search safely", async () => {
  const store = await fixture();
  const page = (query = "") => salesPage(store, now, new URLSearchParams(query));
  expect(await page()).toContain("尚未建立");
  await saveDeal(store, oa, form({ stage: "contacted", owner: "Kai", follow_up: "2026-12-19T00:00",
    note: "</textarea><script>alert(1)</script>", label: "測試 Ａ <店>" }), now);
  await saveDeal(store, lulu, form({ stage: "won", amount: "3200", paid_at: "2026-12-17T18:30" }), now);
  expect((await store.sales.get(lulu))?.paid_at).toBe("2026-12-17T10:30:00.000Z");
  const open = await page("overdue=1");
  expect(open).toContain("/backstage/" + oa);
  expect(open).not.toContain("/backstage/" + lulu);
  expect(open).toContain("測試 Ａ &lt;店&gt;");
  expect(open).not.toContain("<script>alert");
  const formHtml = dealForm(oa, await store.sales.get(oa));
  expect(formHtml).not.toContain("</textarea><script>");
  expect(formHtml).toContain('action="/backstage/sales/' + oa + '"');
  expect(formHtml).toContain('name="version" value="1"');
  expect(formHtml).toContain('value="2026-12-19T00:00"');
  for (const query of ["stage=contacted", "owner=Kai", "stage=open", "q=kai"]) {
    expect(await page(query)).toContain("/backstage/" + oa);
    expect(await page(query)).not.toContain("/backstage/" + lulu);
  }
  const won = await page("stage=won");
  expect(won).toContain("NT$3,200");
  expect(won).toContain("/backstage/" + lulu);
  expect(won).not.toContain("/backstage/" + oa);
  expect(await page("stage=lost")).toContain("沒有符合");
  expect(await page("q=%22%3E%3Cscript%3E")).not.toContain('"><script>');
});

test("The board ranks earlier follow-ups first and retains filters while paging", async () => {
  const store = await fixture();
  for (let i = 40; i >= 0; i--) {
    const conversation = "example-" + i;
    await store.addLuluTurn({ conversation, question: "問題", answer: "回答", page: "/", result: "ok", model: null });
    const follow_up = "2026-12-18T18:" + String(i).padStart(2,"0");
    await saveDeal(store, "lulu/" + conversation, form({ stage: "quoted", label: "測試", owner: "A & B", follow_up }), now);
  }
  const filters = new URLSearchParams({stage:"open", q:"測試", owner:"A & B", overdue:"1"});
  const first = await salesPage(store, now, filters);
  expect(first.match(/class="row"/g)).toHaveLength(40);
  expect(first).toContain("41 筆商機");
  expect(first.indexOf("/backstage/lulu/example-0")).toBeLessThan(first.indexOf("/backstage/lulu/example-39"));
  expect(first).not.toContain("/backstage/lulu/example-40");
  const link = first.match(/href="([^"]+)">下一頁/)![1].replaceAll("&amp;","&");
  const params = new URL(link, "https://example.test").searchParams;
  for (const [k, value] of filters) expect(params.get(k)).toBe(value);
  const last = await salesPage(store, now, params);
  expect(last.match(/class="row"/g)).toHaveLength(1);
  expect(last).toContain("/backstage/lulu/example-40");
});

test("The migration adds a separate table and a uniqueness guard without changing existing records", () => {
  expect(SALES_SCHEMA.every(q => /^CREATE (TABLE|UNIQUE INDEX|INDEX) IF NOT EXISTS/.test(q.trim()))).toBe(true);
  expect(SALES_SCHEMA.join(" ")).toContain("PRIMARY KEY");
  expect(SALES_SCHEMA.join(" ")).toContain("UNIQUE INDEX");
});

test("商機按照目前進度統計，合併相同的未成交原因並跳脫輸入文字", async () => {
  const store = await fixture();
  for (const thread of [oa, lulu]) {
    await saveDeal(store, thread, form({ stage: "lost", reason: "預算 < 1000" }), now);
  }
  const html = await salesPage(store, now, new URLSearchParams("stage=lost"));
  expect(html).toContain("未成交 <b>2</b>");
  expect(html).toContain("預算 &lt; 1000 · 2 筆");
  await saveDeal(store, oa, form({ stage: "contacted", version: "1" }), now);
  const next = await salesPage(store, now, new URLSearchParams());
  expect(next).toContain("已聯絡 <b>1</b>");
  expect(next).toContain("預算 &lt; 1000 · 1 筆");
});

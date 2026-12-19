import { expect, test } from "bun:test";
import postgres from "postgres";
import { intakeStore, INTAKE_SCHEMA, latestInbound } from "../src/intake";
import type { OaMessage, LuluTurn } from "../src/store";

const friend = "f_" + "a".repeat(20);
const line = "oa/" + friend;
const conversation = "web-" + "b".repeat(64);
const web = "lulu/" + conversation;
const timestamp = (minute: number) => new Date(Date.UTC(2026, 0, 1, 0, minute)).toISOString();
const message = (id: number, text: string, overrides: Partial<OaMessage> = {}): OaMessage => ({
  id, friend_code: friend, direction: "in", text, name: "測試店", created_at: timestamp(id), ...overrides,
});
const turn = (id: number, result: string): LuluTurn => ({
  id, conversation, result, question: "問題 " + id, answer: "回答", page: null, model: null, created_at: timestamp(id + 20),
});

async function exercise(sql?: ReturnType<typeof postgres>) {
  const oa: OaMessage[] = [], lulu: LuluTurn[] = [];
  const addLine = async (...rows: OaMessage[]) => {
    for (const row of rows) {
      if (sql) await sql`INSERT INTO oa_messages ${sql({ ...row, is_button: row.is_button ?? false })}`;
      else oa.push(row);
    }
  };
  const addWeb = async (row: LuluTurn) => {
    if (sql) await sql`INSERT INTO oa_lulu ${sql(row)}`;
    else lulu.push(row);
  };
  const init = async () => {
    if (sql) for (const stmt of INTAKE_SCHEMA) await sql.unsafe(stmt);
  };

  await addLine(message(1, "第一次詢問"), message(2, "［真人］收到", { direction: "out" }));
  await init();
  const store = intakeStore(sql, oa, lulu);
  expect(await store.pending()).toEqual([]);
  expect(await store.pulse()).toBe("1-0");
  await addLine(message(3, "（加入好友）"), message(4, "（封鎖）"), message(5, "（解除封鎖）"),
    message(6, "［按鈕］下一題"), message(7, "找真人", { is_button: true }),
    message(8, "群組訊息", { friend_code: "C" + "3".repeat(32) }), message(9, "  "),
    message(10, "不是私人對話", { friend_code: "invalid" }));
  expect(await store.pulse()).toBe("1-0");
  expect(await store.pending()).toEqual([]);
  expect(await store.since(timestamp(2))).toEqual([]);

  await addLine(message(11, "找真人"), message(12, "機器人自動回覆", { direction: "out" }));
  await addWeb(turn(1, "ok"));
  expect(await store.pulse()).toBe("11-1");
  expect(await store.pending()).toEqual([
    { thread: web, id: 1, text: "問題 1", name: "官網訪客", created_at: timestamp(21), auto: true },
    { thread: line, id: 11, text: "找真人", name: "測試店", created_at: timestamp(11), auto: false },
  ]);
  expect(await store.since(timestamp(11))).toEqual([
    { thread: line, created_at: timestamp(11) }, { thread: web, created_at: timestamp(21) },
  ]);

  // A reply to 11 races a new inbound message. Neither sending nor re-running migrations clears 13.
  await addLine(message(13, "新的問題"), message(14, "［真人］回覆前一題", { direction: "out" }));
  await store.ack(line, 11);
  await init();
  await store.ack(line, 14);
  await store.ack(line, 99999);
  await store.ack(web, 13);
  expect((await store.pending()).map(p => p.id)).toEqual([1, 13]);
  await Promise.all([store.ack(line, 13), store.ack(line, 11), store.ack(line, 13)]);
  expect((await store.pending()).map(p => p.thread)).toEqual([web]);
  await store.ack(web, 1);
  expect(await store.pending()).toEqual([]);
  expect(await store.pulse()).toBe("13-1");

  await addLine(message(15, "［image］", { name: null }));
  await addWeb(turn(2, "refusal"));
  await addWeb(turn(3, "human"));
  await store.ack(web, 2);
  expect(await store.pulse()).toBe("15-3");
  expect(await store.pending()).toEqual([
    { thread: web, id: 3, name: "官網訪客", text: "問題 3", created_at: timestamp(23), auto: false },
    { thread: line, id: 15, name: "LINE 訪客", text: "［image］", created_at: timestamp(15), auto: false },
  ]);
  expect(await store.since(timestamp(0))).toHaveLength(7);

  const other = "f_" + "c".repeat(20);
  await addLine(message(16, "不同顧客", { friend_code: other }));
  await store.ack(line, 16);
  await store.ack("oa/" + other, 16);
  await store.ack(web, 3);
  expect((await store.pending()).map(p => p.thread)).toEqual([line]);
}

test("only the last visible incoming message is acknowledged when replying", () => {
  expect(latestInbound([message(3, "［按鈕］下一題")])).toBe(0);
  expect(latestInbound([message(7, "找真人", { is_button: true }), message(6, "機器人", { direction: "out" }),
    message(5, "詢問"), message(1, "前一題")])).toBe(5);
});

test("empty inbox, local private messages and staff review across both channels", async () => {
  expect(await intakeStore().pulse()).toBe("0-0");
  await exercise();
});

const pg = process.env.TEST_DATABASE_URL;
test.skipIf(!pg)("Postgres intake matches memory and preserves concurrent arrivals across startup", async () => {
  const schema = "intake_test_" + crypto.randomUUID().replaceAll("-", "");
  const sql = postgres(pg!, { connection: { search_path: schema }, onnotice() {} });
  let created = false;
  try {
    await sql`CREATE SCHEMA ${sql(schema)}`;
    created = true;
    await sql`CREATE TABLE oa_messages (id BIGSERIAL PRIMARY KEY, friend_code TEXT, name TEXT,
      direction TEXT, text TEXT, is_button BOOLEAN NOT NULL DEFAULT FALSE, created_at TIMESTAMPTZ)`;
    await sql`CREATE TABLE oa_lulu (id BIGSERIAL PRIMARY KEY, conversation TEXT, page TEXT,
      question TEXT, answer TEXT, result TEXT, model TEXT, created_at TIMESTAMPTZ)`;
    await exercise(sql);
  } finally {
    if (created) await sql`DROP SCHEMA ${sql(schema)} CASCADE`;
    await sql.end();
  }
});

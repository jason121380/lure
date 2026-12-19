import { describe, expect, setSystemTime, test } from "bun:test";
import postgres from "postgres";
import { ACTIVITY_SCHEMA, activityStore, journeyIdentity, type ActivityInput } from "../src/activity";
import { createHits } from "../src/hits";
import type { Hit } from "../src/store";

const visitor = crypto.randomUUID(), session = crypto.randomUUID();
const ticket = "cc551122aabb33dd44ee5566";
const line = "oa/f_" + "a".repeat(20), other = "oa/f_" + "b".repeat(20);
const web = "lulu/web-" + "a".repeat(64);
const base = { visitor, session, page: "/pricing/" };
const start = "1970-01-01T00:00:00.000Z";
const item = (fields: Partial<ActivityInput> = {}): ActivityInput => ({
  ...base, event: "view_pricing", product: "lurebiz", plan: "solo", source: "hero", ticket: null, thread: null, ...fields,
});
const draft = item({ event: "draft_open", ticket });

function setup() {
  const hits: Hit[] = [];
  const store = activityStore(undefined, hits);
  const post = createHits({
    add: async (hit) => { hits.push({ ...hit, id: hits.length + 1, created_at: new Date().toISOString() }); },
    activity: store.add,
  });
  const send = (data: unknown, headers: Record<string, string> = {}) => post(new Request("http://local/hit", {
    method: "POST", body: JSON.stringify(data), headers: { origin: "https://www.lure.com.tw", ...headers },
  }));
  return { hits, store, send };
}

describe("Browser activity", () => {
  test("Actions stay separate from pageviews, including pages without a session ID", async () => {
    const { hits, store, send } = setup();
    await send({ visitor, page: "/" });
    await send(base);
    expect((await send({ ...base, event: "draft_open", ticket, product: "lurebiz", plan: "solo" })).status).toBe(204);
    await send({ ...base, event: "scroll_depth", source: "50" });
    await send({ ...base, event: "tool_complete", page: "/tools/break-even/", source: null });
    expect(hits).toHaveLength(2);
    expect(hits[1].session).toBe(session);
    const actions = await store.list(start);
    expect(actions.map((a) => a.event)).toEqual(["draft_open", "scroll_depth", "tool_complete"]);
    expect(actions[0]).toMatchObject({ ...base, ticket, thread: null, source: null, product: "lurebiz", plan: "solo" });
    expect(journeyIdentity({ ...base, question: "private" })).toEqual({ visitor, session });
  });

  test("Clients cannot submit a confirmed conversion, a personal detail, or a thread ID", async () => {
    const { hits, store, send } = setup();
    for (const event of ["purchase", "sign_up", "generate_lead", "inquiry_line", "inquiry_web", "page_view", null, ""]) {
      expect((await send({ ...base, event })).status).toBe(400);
    }
    for (const invalid of [
      { event: "draft_open" }, { event: "draft_open", ticket: "hello" }, { ticket }, { thread: line },
      { visitor: "Visitor-123" }, { session: null }, { page: "/pricing/?email=a@example.org" }, { page: "/../" },
      { page: "/0912123123/" }, { page: "/%40contact" }, { product: "0912-345-678" }, { plan: ["solo"] },
      { source: "free form" }, { source: "customer@example.org" }, { question: "private" }, { created_at: start },
    ]) {
      expect((await send({ ...base, event: "click_line", ...invalid })).status).toBe(400);
    }
    expect(hits).toHaveLength(0);
    expect(await store.list(start)).toHaveLength(0);
  });

  test("The server skips privacy opt-outs and bots, denies other origins and bounds payload bytes", async () => {
    const { hits, store, send } = setup();
    const action = { ...base, event: "engaged", source: "30" };
    for (const header of ["dnt", "sec-gpc"]) {
      expect((await send(action, { [header]: "1" })).status).toBe(204);
      await send(base, { [header]: "1" });
    }
    expect((await send(action, { "user-agent": "Googlebot" })).status).toBe(204);
    expect((await send(action, { origin: "https://other.example" })).status).toBe(403);
    expect((await send(action, { "content-length": "2001" })).status).toBe(413);
    expect((await send({ ...action, text: "字".repeat(800) })).status).toBe(413);
    expect(hits).toHaveLength(0);
    expect(await store.list(start)).toHaveLength(0);
  });

  test("The rate limit is scoped to a visitor and rolls over without storing IP addresses", async () => {
    setSystemTime(new Date("2026-01-02T00:00:00Z"));
    try {
      const { send } = setup();
      const action = { ...base, event: "nav_click" };
      for (let i = 0; i < 180; i++) await send(action);
      expect((await send(action)).status).toBe(429);
      expect((await send({ ...action, visitor: crypto.randomUUID() })).status).toBe(204);
      setSystemTime(new Date("2026-01-02T00:01:00Z"));
      expect((await send(action)).status).toBe(204);
    } finally { setSystemTime(); }
  });
});

describe("Inquiry attribution", () => {
  test("A browser draft has one owner and can only be claimed once by a valid OA thread", async () => {
    const store = activityStore();
    await store.claimLine(ticket, line);
    await store.add({ ...draft, event: "inquiry_line", thread: line });
    expect(await store.list(start)).toHaveLength(0);
    await store.add(draft);
    await store.add({ ...draft, visitor: crypto.randomUUID() });
    await store.claimLine(ticket, web);
    await Promise.all([store.claimLine(ticket, line), store.claimLine(ticket, other)]);
    await store.claimLine(ticket, line);
    const rows = await store.list(start);
    expect(rows).toHaveLength(2);
    expect(rows[1]).toMatchObject({ ...draft, event: "inquiry_line", thread: line });
    expect(await store.forThread(other)).toEqual([]);
  });

  test("An expired draft stays unclaimed after seven days", async () => {
    const store = activityStore();
    setSystemTime(new Date("2026-01-02T00:00:00Z"));
    try {
      await store.add(draft);
      setSystemTime(new Date("2026-01-09T00:00:01Z"));
      await store.claimLine(ticket, line);
      expect(await store.forThread(line)).toEqual([]);
      expect(await store.list("2026-01-03T00:00:00.000Z")).toEqual([]);
    } finally { setSystemTime(); }
  });

  test("The thread shows its own pageviews and actions in order up to the first web inquiry", async () => {
    const { send, store } = setup();
    await send({ ...base, utm_source: "newsletter", utm_campaign: "salon", ref: "https://www.google.com/" });
    await send({ ...base, visitor: crypto.randomUUID() });
    await send({ ...base, session: crypto.randomUUID() });
    await store.add(item());
    await store.add(item({ session: crypto.randomUUID() }));
    await store.add(item({ visitor: crypto.randomUUID() }));
    await store.add(item({ event: "inquiry_web", thread: "lulu/different" }));
    await store.add(item({ event: "inquiry_web", thread: web }));
    await store.add(item({ event: "click_phone" }));
    await store.add(item({ event: "inquiry_web", thread: web }));
    const journey = await store.forThread(web);
    expect(journey[0]).toMatchObject({ source: "newsletter", plan: "salon" });
    expect(journey.map((a) => a.event)).toEqual(["page_view", "view_pricing", "inquiry_web"]);
    expect(journey.every((a) => a.session === session && a.visitor === visitor)).toBe(true);
    expect((await store.list(start)).filter((a) => a.thread === web)).toHaveLength(1);
  });

  const pg = process.env.TEST_DATABASE_URL;
  test.skipIf(!pg)("Postgres keeps simultaneous ticket claims atomic and isolates the journey", async () => {
    // Isolate our fixtures and indexes from every other suite in the test database.
    const schema = "activity_test_" + crypto.randomUUID().replaceAll("-", "");
    const sql = postgres(pg!, { connection: { search_path: schema }, onnotice() {} });
    let created = false;
    try {
      await sql`CREATE SCHEMA ${sql(schema)}`;
      created = true;
      await sql`CREATE TABLE oa_hits (id BIGSERIAL PRIMARY KEY, visitor TEXT, session TEXT, page TEXT,
        referrer TEXT, utm_source TEXT, utm_campaign TEXT, created_at TIMESTAMPTZ DEFAULT NOW())`;
      for (const stmt of ACTIVITY_SCHEMA) await sql.unsafe(stmt);
      const store = activityStore(sql);
      await sql`INSERT INTO oa_hits (visitor, session, page, referrer, utm_source, utm_campaign)
        VALUES (${visitor}, ${session}, '/', 'google.com', '', 'salon'), (${visitor}, ${crypto.randomUUID()}, '/audit/', NULL, NULL, NULL)`;
      await store.add(draft);
      await store.add({ ...draft, visitor: crypto.randomUUID() });
      await Promise.all([store.claimLine(ticket, line), store.claimLine(ticket, other)]);
      const claims = (await store.list(start)).filter((a) => a.event === "inquiry_line");
      expect(claims).toHaveLength(1);
      expect(claims[0].visitor).toEqual(visitor);
      const thread = claims[0].thread!;
      await store.add(item());
      const journey = await store.forThread(thread);
      expect(journey[0]).toMatchObject({ source: "google.com", plan: "salon" });
      expect(journey.map((a) => a.event)).toEqual(["page_view", "draft_open", "inquiry_line"]);
      expect(await store.forThread(thread === line ? other : line)).toEqual([]);
      await Promise.all([store.add(item({ event: "inquiry_web", thread: web })), store.add(item({ event: "inquiry_web", thread: web }))]);
      expect((await store.list(start)).filter((a) => a.thread === web)).toHaveLength(1);
      const expired = "f".repeat(24);
      await store.add({ ...draft, ticket: expired });
      await sql`UPDATE oa_activity SET created_at = NOW() - INTERVAL '8 days' WHERE ticket = ${expired}`;
      await store.claimLine(expired, line);
      expect((await store.list(start)).filter((a) => a.ticket === expired)).toHaveLength(1);
    } finally {
      if (created) await sql`DROP SCHEMA ${sql(schema)} CASCADE`;
      await sql.end();
    }
  });
});

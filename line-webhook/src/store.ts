// 狀態儲存：Postgres（DATABASE_URL）或記憶體（單元測試、未設定 DATABASE_URL）。
// 只存 friend_code（HMAC），不存原始 userId。
import postgres from "postgres";

export type State = {
  friend_code: string;
  segment: string | null;
  flow: string | null;
  step: number | null;
  answers: Record<string, any>;
  back_stack: any[];
  handed_off: boolean;
  asked_once: boolean;
};

export type CaseRow = {
  id: number;
  friend_code: string;
  intent: string;
  plan: string | null;
  category: string | null;
  summary: Record<string, any>;
  status: string;
  created_at: string;
  display_name?: string | null;
  /** 顧客對同一件事再按一次（催促）的最後時間和次數。 */
  pinged_at?: string | null;
  pings?: number;
};

/** 官網 Lulu 的一問一答。conversation 是瀏覽器產生的隨機 id，用來把同一段對話串起來。 */
export type LuluTurn = { id: number; conversation: string; page: string | null; question: string; answer: string; result: string; model: string | null; created_at: string };

/** 官方帳號的一則訊息。in＝顧客傳來，out＝官方帳號自動回覆。以 friend_code 識別，不存 userId。 */
export type OaMessage = { id: number; friend_code: string; name: string | null; direction: "in" | "out"; text: string; created_at: string };

/** 官網的一次瀏覽。visitor 是瀏覽器產生的隨機 id（存在訪客的 localStorage）。 */
export type Hit = { id: number; visitor: string; page: string; referrer: string | null; utm_source: string | null; utm_medium: string | null; utm_campaign: string | null; device: string; created_at: string };

/** 客戶追蹤：每位詢問過的顧客一筆（以 friend_code 識別）。 */
export type LeadStatus = "new" | "contacting" | "won" | "lost";
export type Lead = { friend_code: string; status: LeadStatus; note: string; follow_up: string | null; updated_at: string };

export interface Store {
  kind: "postgres" | "memory";
  init(): Promise<void>;
  ping(): Promise<boolean>;
  /** 第一次看到此 webhookEventId 回 true；重複回 false。 */
  markEvent(id: string): Promise<boolean>;
  getState(code: string): Promise<State>;
  saveState(s: State): Promise<void>;
  findOpenCase(code: string, intent: string, plan: string | null): Promise<CaseRow | null>;
  createCase(c: { friend_code: string; intent: string; plan?: string | null; category?: string | null; summary?: Record<string, any> }): Promise<CaseRow>;
  /** 後台：最新的案件在前。 */
  listCases(limit: number): Promise<CaseRow[]>;
  setCaseStatus(id: number, status: "open" | "done"): Promise<void>;
  setCaseName(id: number, name: string): Promise<void>;
  /** 顧客再次催促：記下時間、次數加 1，回傳更新後的案件。 */
  pingCase(id: number): Promise<CaseRow>;
  getSetting(key: string): Promise<string | null>;
  setSetting(key: string, value: string | null): Promise<void>;
  /** Lulu 對話紀錄：永久保留（使用者決定）。 */
  addLuluTurn(t: Omit<LuluTurn, "id" | "created_at">): Promise<void>;
  /** 最新的在前。 */
  listLuluTurns(limit: number): Promise<LuluTurn[]>;
  /** 一段對話的所有問答，舊的在前。 */
  luluConversation(conversation: string): Promise<LuluTurn[]>;
  /** LINE 官方帳號對話紀錄：永久保留。 */
  addOaMessage(m: Omit<OaMessage, "id" | "created_at">): Promise<void>;
  /** 最新的在前。 */
  listOaMessages(limit: number): Promise<OaMessage[]>;
  /** 一位顧客的所有訊息，舊的在前。 */
  oaThread(code: string): Promise<OaMessage[]>;
  /** 客戶追蹤。 */
  listLeads(): Promise<Lead[]>;
  saveLead(l: Omit<Lead, "updated_at">): Promise<void>;
  /** 官網流量：永久保留。 */
  addHit(h: Omit<Hit, "id" | "created_at">): Promise<void>;
  /** since 之後的瀏覽，舊的在前。 */
  listHits(since: string): Promise<Hit[]>;
  close?(): Promise<void>;
}

export const emptyState = (code: string): State => ({
  friend_code: code, segment: null, flow: null, step: null, answers: {}, back_stack: [], handed_off: false, asked_once: false,
});

export const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS oa_state (
    friend_code TEXT PRIMARY KEY,
    segment TEXT,
    flow TEXT,
    step INT,
    answers JSONB NOT NULL DEFAULT '{}'::jsonb,
    back_stack JSONB NOT NULL DEFAULT '[]'::jsonb,
    handed_off BOOLEAN NOT NULL DEFAULT FALSE,
    asked_once BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS oa_events (
    event_id TEXT PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS oa_cases (
    id BIGSERIAL PRIMARY KEY,
    friend_code TEXT NOT NULL,
    intent TEXT NOT NULL,
    plan TEXT,
    category TEXT,
    summary JSONB NOT NULL DEFAULT '{}'::jsonb,
    status TEXT NOT NULL DEFAULT 'open',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS oa_cases_open_idx ON oa_cases (friend_code, intent) WHERE status = 'open'`,
  `ALTER TABLE oa_cases ADD COLUMN IF NOT EXISTS display_name TEXT`,
  `ALTER TABLE oa_cases ADD COLUMN IF NOT EXISTS pinged_at TIMESTAMPTZ`,
  `ALTER TABLE oa_cases ADD COLUMN IF NOT EXISTS pings INT NOT NULL DEFAULT 0`,
  `CREATE TABLE IF NOT EXISTS oa_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS oa_lulu (
    id BIGSERIAL PRIMARY KEY,
    conversation TEXT NOT NULL,
    page TEXT,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    result TEXT NOT NULL,
    model TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS oa_lulu_conversation_idx ON oa_lulu (conversation, id)`,
  `CREATE TABLE IF NOT EXISTS oa_messages (
    id BIGSERIAL PRIMARY KEY,
    friend_code TEXT NOT NULL,
    name TEXT,
    direction TEXT NOT NULL,
    text TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS oa_messages_friend_idx ON oa_messages (friend_code, id)`,
  `CREATE TABLE IF NOT EXISTS oa_hits (
    id BIGSERIAL PRIMARY KEY,
    visitor TEXT NOT NULL,
    page TEXT NOT NULL,
    referrer TEXT,
    utm_source TEXT,
    utm_medium TEXT,
    utm_campaign TEXT,
    device TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS oa_hits_created_idx ON oa_hits (created_at)`,
  `CREATE TABLE IF NOT EXISTS oa_leads (
    friend_code TEXT PRIMARY KEY,
    status TEXT NOT NULL DEFAULT 'new',
    note TEXT NOT NULL DEFAULT '',
    follow_up DATE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
];

const caseRow = (r: any): CaseRow => ({ ...r, id: Number(r.id), created_at: new Date(r.created_at).toISOString(), pinged_at: r.pinged_at ? new Date(r.pinged_at).toISOString() : null, pings: Number(r.pings ?? 0) });
const luluRow = (r: any): LuluTurn => ({ ...r, id: Number(r.id), created_at: new Date(r.created_at).toISOString() });
const oaRow = (r: any): OaMessage => ({ ...r, id: Number(r.id), created_at: new Date(r.created_at).toISOString() });
const hitRow = (r: any): Hit => ({ ...r, id: Number(r.id), created_at: new Date(r.created_at).toISOString() });

export function memoryStore(): Store & { events: Map<string, number>; states: Map<string, State>; cases: CaseRow[]; settings: Map<string, string>; lulu: LuluTurn[]; oa: OaMessage[]; hits: Hit[]; leads: Map<string, Lead> } {
  const settings = new Map<string, string>();
  const lulu: LuluTurn[] = [];
  const oa: OaMessage[] = [];
  const hits: Hit[] = [];
  const leads = new Map<string, Lead>();
  const events = new Map<string, number>();
  const states = new Map<string, State>();
  const cases: CaseRow[] = [];
  return {
    kind: "memory",
    events, states, cases, settings, lulu, oa, hits, leads,
    async init() {},
    async ping() { return true; },
    async markEvent(id) {
      const now = Date.now();
      if (events.size > 20000) for (const [k, t] of events) if (now - t > 7 * 86400e3) events.delete(k);
      if (events.has(id)) return false;
      events.set(id, now);
      return true;
    },
    async getState(code) {
      const s = states.get(code);
      return s ? structuredClone(s) : emptyState(code);
    },
    async saveState(s) { states.set(s.friend_code, structuredClone(s)); },
    async findOpenCase(code, intent, plan) {
      return cases.find((c) => c.friend_code === code && c.intent === intent && c.plan === plan && c.status === "open") ?? null;
    },
    async createCase(c) {
      const row: CaseRow = {
        id: cases.length + 1, friend_code: c.friend_code, intent: c.intent, plan: c.plan ?? null, category: c.category ?? null,
        summary: structuredClone(c.summary ?? {}), status: "open", created_at: new Date().toISOString(),
      };
      cases.push(row);
      return row;
    },
    async listCases(limit) { return cases.slice().reverse().slice(0, limit); },
    async setCaseStatus(id, status) { const c = cases.find((x) => x.id === id); if (c) c.status = status; },
    async setCaseName(id, name) { const c = cases.find((x) => x.id === id); if (c) c.display_name = name; },
    async pingCase(id) {
      const c = cases.find((x) => x.id === id)!;
      c.pinged_at = new Date().toISOString(); c.pings = (c.pings ?? 0) + 1;
      return { ...c };
    },
    async getSetting(key) { return settings.get(key) ?? null; },
    async setSetting(key, value) { if (value === null) settings.delete(key); else settings.set(key, value); },
    async addLuluTurn(t) { lulu.push({ ...t, id: lulu.length + 1, created_at: new Date().toISOString() }); },
    async listLuluTurns(limit) { return lulu.slice().reverse().slice(0, limit); },
    async luluConversation(conversation) { return lulu.filter((t) => t.conversation === conversation); },
    async addOaMessage(m) { oa.push({ ...m, id: oa.length + 1, created_at: new Date().toISOString() }); },
    async listOaMessages(limit) { return oa.slice().reverse().slice(0, limit); },
    async oaThread(code) { return oa.filter((m) => m.friend_code === code); },
    async listLeads() { return [...leads.values()].map((l) => ({ ...l })); },
    async saveLead(l) { leads.set(l.friend_code, { ...l, updated_at: new Date().toISOString() }); },
    async addHit(h) { hits.push({ ...h, id: hits.length + 1, created_at: new Date().toISOString() }); },
    async listHits(since) { return hits.filter((h) => h.created_at >= since); },
  };
}

/** Railway 內部網址（*.railway.internal）與本機不使用 SSL；網址帶 sslmode 時依網址；其他公開網址優先 SSL。 */
export function sslFor(url: string): false | "require" | "prefer" | undefined {
  let u: URL;
  try { u = new URL(url); } catch { return undefined; }
  if (u.searchParams.has("sslmode")) return undefined; // 交給 postgres 套件解析
  const host = u.hostname;
  if (host.endsWith(".railway.internal") || host === "localhost" || host === "127.0.0.1" || host === "::1") return false;
  return "prefer";
}

export function postgresStore(url: string, opts: { max?: number } = {}): Store {
  const ssl = sslFor(url);
  const sql = postgres(url, {
    max: opts.max ?? Number(process.env.PG_POOL_MAX || 5),
    idle_timeout: 30,
    connect_timeout: 10,
    onnotice: () => {},
    ...(ssl === undefined ? {} : { ssl }),
  });
  let pruned = 0;
  const toState = (r: any): State => ({
    friend_code: r.friend_code, segment: r.segment, flow: r.flow, step: r.step,
    answers: r.answers ?? {}, back_stack: r.back_stack ?? [], handed_off: !!r.handed_off, asked_once: !!r.asked_once,
  });
  return {
    kind: "postgres",
    async init() { for (const q of SCHEMA) await sql.unsafe(q); },
    async ping() {
      try { await sql`SELECT 1`; return true; } catch { return false; }
    },
    async markEvent(id) {
      const rows = await sql`INSERT INTO oa_events (event_id) VALUES (${id}) ON CONFLICT DO NOTHING RETURNING event_id`;
      if (Date.now() - pruned > 3600e3) {
        pruned = Date.now();
        sql`DELETE FROM oa_events WHERE created_at < NOW() - INTERVAL '7 days'`.catch(() => {});
      }
      return rows.length === 1;
    },
    async getState(code) {
      const rows = await sql`SELECT * FROM oa_state WHERE friend_code = ${code}`;
      return rows.length ? toState(rows[0]) : emptyState(code);
    },
    async saveState(s) {
      await sql`
        INSERT INTO oa_state (friend_code, segment, flow, step, answers, back_stack, handed_off, asked_once, updated_at)
        VALUES (${s.friend_code}, ${s.segment}, ${s.flow}, ${s.step}, ${sql.json(s.answers)}, ${sql.json(s.back_stack)}, ${s.handed_off}, ${s.asked_once}, NOW())
        ON CONFLICT (friend_code) DO UPDATE SET
          segment = EXCLUDED.segment, flow = EXCLUDED.flow, step = EXCLUDED.step, answers = EXCLUDED.answers,
          back_stack = EXCLUDED.back_stack, handed_off = EXCLUDED.handed_off, asked_once = EXCLUDED.asked_once, updated_at = NOW()`;
    },
    async findOpenCase(code, intent, plan) {
      const rows = plan === null
        ? await sql`SELECT * FROM oa_cases WHERE friend_code = ${code} AND intent = ${intent} AND plan IS NULL AND status = 'open' LIMIT 1`
        : await sql`SELECT * FROM oa_cases WHERE friend_code = ${code} AND intent = ${intent} AND plan = ${plan} AND status = 'open' LIMIT 1`;
      return rows.length ? caseRow(rows[0]) : null;
    },
    async createCase(c) {
      const rows = await sql`
        INSERT INTO oa_cases (friend_code, intent, plan, category, summary)
        VALUES (${c.friend_code}, ${c.intent}, ${c.plan ?? null}, ${c.category ?? null}, ${sql.json(c.summary ?? {})})
        RETURNING *`;
      return caseRow(rows[0]);
    },
    async listCases(limit) {
      const rows = await sql`SELECT * FROM oa_cases ORDER BY id DESC LIMIT ${limit}`;
      return rows.map(caseRow);
    },
    async setCaseStatus(id, status) { await sql`UPDATE oa_cases SET status = ${status} WHERE id = ${id}`; },
    async setCaseName(id, name) { await sql`UPDATE oa_cases SET display_name = ${name} WHERE id = ${id}`; },
    async pingCase(id) {
      const rows = await sql`UPDATE oa_cases SET pinged_at = NOW(), pings = pings + 1 WHERE id = ${id} RETURNING *`;
      return caseRow(rows[0]);
    },
    async getSetting(key) {
      const rows = await sql`SELECT value FROM oa_settings WHERE key = ${key}`;
      return rows.length ? String(rows[0].value) : null;
    },
    async setSetting(key, value) {
      if (value === null) await sql`DELETE FROM oa_settings WHERE key = ${key}`;
      else await sql`INSERT INTO oa_settings (key, value) VALUES (${key}, ${value})
        ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`;
    },
    async addLuluTurn(t) {
      await sql`INSERT INTO oa_lulu (conversation, page, question, answer, result, model)
        VALUES (${t.conversation}, ${t.page}, ${t.question}, ${t.answer}, ${t.result}, ${t.model})`;
    },
    async listLuluTurns(limit) {
      const rows = await sql`SELECT * FROM oa_lulu ORDER BY id DESC LIMIT ${limit}`;
      return rows.map(luluRow);
    },
    async luluConversation(conversation) {
      const rows = await sql`SELECT * FROM oa_lulu WHERE conversation = ${conversation} ORDER BY id`;
      return rows.map(luluRow);
    },
    async addOaMessage(m) {
      await sql`INSERT INTO oa_messages (friend_code, name, direction, text) VALUES (${m.friend_code}, ${m.name}, ${m.direction}, ${m.text})`;
    },
    async listOaMessages(limit) {
      const rows = await sql`SELECT * FROM oa_messages ORDER BY id DESC LIMIT ${limit}`;
      return rows.map(oaRow);
    },
    async oaThread(code) {
      const rows = await sql`SELECT * FROM oa_messages WHERE friend_code = ${code} ORDER BY id`;
      return rows.map(oaRow);
    },
    async listLeads() {
      const rows = await sql`SELECT friend_code, status, note, to_char(follow_up, 'YYYY-MM-DD') AS follow_up, updated_at FROM oa_leads`;
      return rows.map((r: any) => ({ ...r, updated_at: new Date(r.updated_at).toISOString() }));
    },
    async saveLead(l) {
      await sql`INSERT INTO oa_leads (friend_code, status, note, follow_up) VALUES (${l.friend_code}, ${l.status}, ${l.note}, ${l.follow_up})
        ON CONFLICT (friend_code) DO UPDATE SET status = EXCLUDED.status, note = EXCLUDED.note, follow_up = EXCLUDED.follow_up, updated_at = NOW()`;
    },
    async addHit(h) {
      await sql`INSERT INTO oa_hits (visitor, page, referrer, utm_source, utm_medium, utm_campaign, device)
        VALUES (${h.visitor}, ${h.page}, ${h.referrer}, ${h.utm_source}, ${h.utm_medium}, ${h.utm_campaign}, ${h.device})`;
    },
    async listHits(since) {
      const rows = await sql`SELECT * FROM oa_hits WHERE created_at >= ${since} ORDER BY id LIMIT 200000`;
      return rows.map(hitRow);
    },
    async close() { await sql.end({ timeout: 5 }); },
  };
}

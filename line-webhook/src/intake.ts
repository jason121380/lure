import type postgres from "postgres";
import type { LuluTurn, OaMessage } from "./store";

type Sql = ReturnType<typeof postgres>;
type Receipt = { thread: string; created_at: string };
export type Pending = Receipt & { id: number; name: string; text: string; auto: boolean };

const personal = /^f_[a-f0-9]{20}$/;
const conversation = /^[A-Za-z0-9-]{8,80}$/;
const system = new Set(["（加入好友）", "（解除封鎖）", "（封鎖）"]);

// Seed only on first installation. A later reply must acknowledge the inbound ID the agent
// actually saw, even when another customer message arrived before the reply was sent.
export const INTAKE_SCHEMA: string[] = [
  `CREATE TABLE IF NOT EXISTS oa_intake_ack AS
    SELECT 'oa/' || friend_code AS thread, MAX(id) AS seen_id FROM oa_messages
    WHERE direction = 'out' AND friend_code ~ '^f_[a-f0-9]{20}$' AND text LIKE '［真人］%'
    GROUP BY friend_code`,
  `CREATE UNIQUE INDEX IF NOT EXISTS oa_intake_thread_idx ON oa_intake_ack (thread)`,
  `CREATE INDEX IF NOT EXISTS oa_inbound_id_idx ON oa_messages (id)
    WHERE direction = 'in' AND NOT is_button AND friend_code ~ '^f_[a-f0-9]{20}$'`,
  `CREATE INDEX IF NOT EXISTS oa_messages_created_idx ON oa_messages (created_at)`,
  `CREATE INDEX IF NOT EXISTS oa_lulu_created_idx ON oa_lulu (created_at)`,
];

// One definition for the reports, notification polling, queue, and acknowledgement checks.
// Keep the source column separate so PostgreSQL can use each table's own ID index for pulse().
const incoming = (sql: Sql) => sql`
  SELECT 'oa' AS source, 'oa/' || friend_code AS thread, id,
    COALESCE(NULLIF(name, ''), 'LINE 訪客') AS name, text, created_at, FALSE AS auto
  FROM oa_messages WHERE direction = 'in' AND NOT is_button AND friend_code ~ '^f_[a-f0-9]{20}$'
    AND text NOT IN ('（加入好友）', '（解除封鎖）', '（封鎖）')
    AND text NOT LIKE '［按鈕］%' AND text ~ '[^[:space:]]'
  UNION ALL
  SELECT 'lulu', 'lulu/' || conversation, id, '官網訪客', question, created_at, result = 'ok'
  FROM oa_lulu WHERE conversation ~ '^[A-Za-z0-9-]{8,80}$' AND question ~ '[^[:space:]]'`;

function* memoryRows(oa: OaMessage[], lulu: LuluTurn[]): Generator<Pending> {
  for (const m of oa) {
    if (m.direction !== "in" || !personal.test(m.friend_code) || m.is_button || !m.text.trim() ||
        system.has(m.text) || m.text.startsWith("［按鈕］")) continue;
    yield { thread: "oa/" + m.friend_code, id: m.id, name: m.name || "LINE 訪客",
      text: m.text, created_at: m.created_at, auto: false };
  }
  for (const t of lulu) {
    if (!conversation.test(t.conversation) || !t.question.trim()) continue;
    yield { thread: "lulu/" + t.conversation, id: t.id, name: "官網訪客",
      text: t.question, created_at: t.created_at, auto: t.result === "ok" };
  }
}

/** Only acknowledge the most recent customer message visible in this thread. */
export function latestInbound(oa: OaMessage[]): number {
  let id = 0;
  for (const m of memoryRows(oa, [])) id = Math.max(id, m.id);
  return id;
}

export function intakeStore(sql?: Sql, oa: OaMessage[] = [], lulu: LuluTurn[] = []) {
  const seen = new Map<string, number>();
  if (!sql) for (const m of oa) {
    if (m.direction === "out" && personal.test(m.friend_code) && m.text.startsWith("［真人］")) {
      const thread = "oa/" + m.friend_code;
      seen.set(thread, Math.max(m.id, seen.get(thread) ?? 0));
    }
  }

  return {
    async since(sinceISO: string): Promise<Receipt[]> {
      if (sql) {
        const rows = await sql`SELECT thread, created_at FROM (${incoming(sql)}) AS messages
          WHERE created_at >= ${sinceISO} ORDER BY created_at, thread`;
        return rows.map(r => ({ thread: r.thread, created_at: new Date(r.created_at).toISOString() }));
      }
      const cutoff = Date.parse(sinceISO);
      return [...memoryRows(oa, lulu)].filter(m => Date.parse(m.created_at) >= cutoff)
        .map(({thread, created_at}) => ({ thread, created_at }))
        .sort((a,b) => Date.parse(a.created_at) - Date.parse(b.created_at) || a.thread.localeCompare(b.thread));
    },

    async pulse(): Promise<string> {
      if (sql) {
        const [row] = await sql`SELECT
          COALESCE((SELECT id FROM (${incoming(sql)}) AS messages WHERE source = 'oa' ORDER BY id DESC LIMIT 1), 0) AS oa,
          COALESCE((SELECT id FROM (${incoming(sql)}) AS messages WHERE source = 'lulu' ORDER BY id DESC LIMIT 1), 0) AS lulu`;
        return row.oa + "-" + row.lulu;
      }
      let web = 0;
      for (const m of memoryRows([], lulu)) web = Math.max(web, m.id);
      return latestInbound(oa) + "-" + web;
    },

    async pending(): Promise<Pending[]> {
      if (sql) {
        const rows = await sql`WITH messages AS NOT MATERIALIZED (${incoming(sql)}),
          latest AS (SELECT thread, MAX(id) AS id FROM messages GROUP BY thread)
          SELECT thread, id, name, text, created_at, auto FROM latest
          JOIN messages USING (thread, id) LEFT JOIN oa_intake_ack USING (thread)
          WHERE id > COALESCE(seen_id, 0) ORDER BY created_at DESC, thread`;
        return rows.map(r => ({ thread: r.thread, id: Number(r.id), name: r.name,
          text: r.text, created_at: new Date(r.created_at).toISOString(), auto: r.auto }));
      }
      const latest = new Map<string, Pending>();
      for (const m of memoryRows(oa, lulu)) {
        if (m.id > (latest.get(m.thread)?.id ?? seen.get(m.thread) ?? 0)) latest.set(m.thread, m);
      }
      return [...latest.values()].sort((a,b) => Date.parse(b.created_at) - Date.parse(a.created_at) || a.thread.localeCompare(b.thread));
    },

    async ack(thread: string, id: number): Promise<void> {
      if (!Number.isSafeInteger(id) || id < 1 || !/^(oa\/f_[a-f0-9]{20}|lulu\/[A-Za-z0-9-]{8,80})$/.test(thread)) return;
      if (sql) {
        // Only advance to a real inbound message on this thread. Never trust a posted high-water mark.
        await sql`INSERT INTO oa_intake_ack (thread, seen_id)
          SELECT thread, id FROM (${incoming(sql)}) AS messages WHERE thread = ${thread} AND id = ${id}
          ON CONFLICT (thread) DO UPDATE SET seen_id = EXCLUDED.seen_id
          WHERE oa_intake_ack.seen_id < EXCLUDED.seen_id`;
      } else if (id > (seen.get(thread) ?? 0)) {
        for (const m of memoryRows(oa, lulu)) {
          if (m.thread === thread && m.id === id) { seen.set(thread, id); break; }
        }
      }
    },
  };
}

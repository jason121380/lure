import type postgres from "postgres";
import type { Hit } from "./store";

export type Activity = {
  id: number; visitor: string; session: string; page: string; event: string;
  source: string | null; product: string | null; plan: string | null;
  ticket: string | null; thread: string | null; created_at: string;
};
export type ActivityInput = Omit<Activity, "id" | "created_at">;

const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const TICKET = /^[a-f0-9]{24}$/;
const LINE = /^oa\/f_[a-f0-9]{20}$/;
const LULU = /^lulu\/[A-Za-z0-9-]{8,80}$/;
const WEEK = 7 * 86400_000;

// Canonical site paths never carry query strings, customer identifiers or encoded text.
export const publicPage = (v: unknown): v is string => typeof v === "string" && v.length <= 200 &&
  /^\/(?:[a-z0-9_-]+\/)*(?:[a-z0-9_-]+(?:\.html)?)?$/.test(v) && v.replace(/\D/g, "").length < 7;

export function journeyIdentity(body: any): { visitor: string; session: string } | null {
  const { visitor, session } = body ?? {};
  return typeof visitor === "string" && UUID.test(visitor) && typeof session === "string" && UUID.test(session)
    ? { visitor, session } : null;
}

// Keep telemetry separate from pageviews. Only a verified incoming message can redeem a ticket.
export const ACTIVITY_SCHEMA: string[] = [
  `CREATE TABLE IF NOT EXISTS oa_activity (
    id BIGSERIAL PRIMARY KEY,
    visitor TEXT NOT NULL,
    session TEXT NOT NULL,
    page TEXT NOT NULL,
    event TEXT NOT NULL,
    source TEXT,
    product TEXT,
    plan TEXT,
    ticket TEXT,
    thread TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK ((ticket IS NOT NULL) = (event IN ('draft_open','inquiry_line'))),
    CHECK ((thread IS NOT NULL) = (event IN ('inquiry_web','inquiry_line')))
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS oa_activity_ticket_idx ON oa_activity (event, ticket) WHERE ticket IS NOT NULL`,
  `CREATE UNIQUE INDEX IF NOT EXISTS oa_activity_web_idx ON oa_activity (thread) WHERE event = 'inquiry_web'`,
  `CREATE INDEX IF NOT EXISTS oa_activity_created_idx ON oa_activity (created_at)`,
  `CREATE INDEX IF NOT EXISTS oa_activity_thread_idx ON oa_activity (thread) WHERE thread IS NOT NULL`,
  `CREATE INDEX IF NOT EXISTS oa_activity_visit_idx ON oa_activity (visitor, session, created_at)`,
];

const row = (r: any): Activity => ({ ...r, id: Number(r.id), created_at: new Date(r.created_at).toISOString() });

export function activityStore(sql?: ReturnType<typeof postgres>, hits: Hit[] = []) {
  const memory: Activity[] = [];
  const append = (a: ActivityInput) => memory.push({ ...a, id: memory.length + 1, created_at: new Date().toISOString() });

  return {
    async add(a: ActivityInput): Promise<void> {
      if (!publicPage(a.page) || a.event === "inquiry_line") return;
      if (a.event === "inquiry_web" ? !LULU.test(a.thread ?? "") : a.thread != null) return;
      if (a.event === "draft_open" ? !TICKET.test(a.ticket ?? "") : a.ticket != null) return;
      if (sql) {
        await sql`INSERT INTO oa_activity (visitor, session, page, event, source, product, plan, ticket, thread)
          VALUES (${a.visitor}, ${a.session}, ${a.page}, ${a.event}, ${a.source}, ${a.product}, ${a.plan}, ${a.ticket}, ${a.thread})
          ON CONFLICT DO NOTHING`;
      } else {
        if (a.ticket && memory.some((r) => r.ticket === a.ticket)) return;
        if (a.thread && memory.some((r) => r.thread === a.thread)) return;
        append(a);
      }
    },

    async claimLine(ticket: string, thread: string): Promise<void> {
      if (!TICKET.test(ticket) || !LINE.test(thread)) return;
      if (sql) {
        // One statement plus the unique event/ticket index protects against concurrent webhook retries.
        await sql`INSERT INTO oa_activity (visitor, session, page, event, source, product, plan, ticket, thread)
          SELECT visitor, session, page, 'inquiry_line', source, product, plan, ticket, ${thread}
          FROM oa_activity WHERE event = 'draft_open' AND ticket = ${ticket}
            AND created_at BETWEEN NOW() - INTERVAL '168 hours' AND NOW()
          ON CONFLICT DO NOTHING`;
      } else {
        const draft = memory.find((a) => a.ticket === ticket && a.event === "draft_open");
        if (!draft || memory.some((a) => a.ticket === ticket && a.event === "inquiry_line")) return;
        const age = Date.now() - Date.parse(draft.created_at);
        if (age >= 0 && age <= WEEK) append({ ...draft, event: "inquiry_line", thread });
      }
    },

    async list(since: string): Promise<Activity[]> {
      if (!sql) return memory.filter((a) => a.created_at >= since).map(row);
      const rows = await sql`SELECT * FROM oa_activity WHERE created_at >= ${since}
        ORDER BY created_at DESC, id DESC LIMIT 200000`;
      return rows.reverse().map(row);
    },

    async forThread(thread: string): Promise<Activity[]> {
      if (!LINE.test(thread) && !LULU.test(thread)) return [];
      // Keep only the sessions that produced this thread, up to the last inquiry in each session.
      // Page views use negative IDs to keep their event keys distinct.
      if (sql) {
        const rows = await sql`WITH anchors AS (
          SELECT visitor, session, MAX(created_at) AS cutoff FROM oa_activity
          WHERE thread = ${thread} GROUP BY visitor, session
        ), journey AS (
          SELECT a.* FROM oa_activity a JOIN anchors b USING (visitor, session)
          WHERE a.created_at <= b.cutoff AND (a.thread IS NULL OR a.thread = ${thread})
          UNION ALL
          SELECT -h.id, h.visitor, h.session, h.page, 'page_view',
            COALESCE(NULLIF(h.utm_source, ''), NULLIF(h.referrer, '')), NULL, NULLIF(h.utm_campaign, ''), NULL, NULL, h.created_at
          FROM oa_hits h JOIN anchors b USING (visitor, session) WHERE h.created_at <= b.cutoff
        )
        SELECT * FROM journey ORDER BY created_at DESC, (id < 0), ABS(id) DESC LIMIT 250`;
        return rows.reverse().map(row);
      }

      const anchors = new Map<string, Activity>();
      for (const a of memory) if (a.thread === thread) anchors.set(a.visitor + "/" + a.session, a);
      const journey = memory.filter((a) => {
        const end = anchors.get(a.visitor + "/" + a.session);
        return end && a.id <= end.id && (!a.thread || a.thread === thread);
      });
      for (const h of hits) {
        const end = anchors.get(h.visitor + "/" + h.session);
        if (end && h.created_at <= end.created_at) {
          journey.push({ id: -h.id, visitor: h.visitor, session: end.session, page: h.page, event: "page_view",
            source: h.utm_source || h.referrer || null, product: null, plan: h.utm_campaign || null,
            ticket: null, thread: null, created_at: h.created_at });
        }
      }
      return journey.sort((a, b) => a.created_at.localeCompare(b.created_at) ||
        Math.sign(a.id) - Math.sign(b.id) || Math.abs(a.id) - Math.abs(b.id)).slice(-250).map(row);
    },
  };
}

// 官網訪客保留隨機密鑰。後台、資料庫和網址只用雜湊後的對話編號。
import crypto from "node:crypto";
import type postgres from "postgres";
import { ORIGINS } from "./lulu";
import type { Store } from "./store";

export type StaffReply = { id: number; conversation: string; text: string; created_at: string };

export function chatId(secret: unknown): string | null {
  if (typeof secret !== "string" || !/^[a-f0-9]{64}$/.test(secret)) return null;
  return "web-" + crypto.createHash("sha256").update(secret).digest("hex");
}

/** 每次真人回覆後 30 分鐘，由顧問接手這段對話。 */
export function isHumanActive(replies: StaffReply[], now = Date.now()): boolean {
  return replies.some(r => Date.parse(r.created_at) > now - 30 * 60_000);
}

export const CHAT_SCHEMA = [
  `CREATE TABLE IF NOT EXISTS oa_lulu_replies (
    id BIGSERIAL PRIMARY KEY,
    conversation TEXT NOT NULL,
    text TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `ALTER TABLE oa_lulu_replies ADD COLUMN IF NOT EXISTS previous_id BIGINT`,
  `CREATE INDEX IF NOT EXISTS oa_lulu_replies_thread_idx ON oa_lulu_replies (conversation, id)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS oa_lulu_replies_once_idx ON oa_lulu_replies (conversation, previous_id)
    WHERE previous_id IS NOT NULL`,
];

export function chatStore(sql?: ReturnType<typeof postgres>) {
  const memory: StaffReply[] = [];
  return {
    async list(conversation: string, after = 0, limit?: number): Promise<StaffReply[]> {
      if (!sql) return memory.filter(row => row.conversation === conversation && row.id > after).slice(0, limit);
      const rows = await sql`SELECT id, conversation, text, created_at FROM oa_lulu_replies
        WHERE conversation = ${conversation} AND id > ${after} ORDER BY id LIMIT ${limit ?? null}`;
      return rows.map(row => ({
        id: Number(row.id), conversation: row.conversation, text: row.text, created_at: new Date(row.created_at).toISOString(),
      }));
    },
    async send(conversation: string, text: string, lastId?: number): Promise<void> {
      text = text.trim();
      if (!/^web-[a-f0-9]{64}$/.test(conversation) || !text || text.length > 2000) throw new Error("Invalid staff reply");
      if (lastId !== undefined && (!Number.isSafeInteger(lastId) || lastId < 0)) throw new Error("Invalid reply cursor");
      if (!sql) {
        const latest = memory.findLast(row => row.conversation === conversation)?.id ?? 0;
        if (lastId !== undefined && latest !== lastId) throw new Error("Stale reply");
        memory.push({ id: memory.length + 1, conversation, text, created_at: new Date().toISOString() });
        return;
      }
      // 表單開啟後若已有新回覆就拒絕寫入。兩個同時送出的表單靠唯一索引擋下第二筆。
      const rows = await sql`INSERT INTO oa_lulu_replies (conversation, text, previous_id)
        SELECT ${conversation}, ${text}, ${lastId ?? null}::bigint
        WHERE ${lastId === undefined}::boolean OR
          COALESCE((SELECT MAX(id) FROM oa_lulu_replies WHERE conversation = ${conversation}), 0) = ${lastId ?? null}::bigint
        ON CONFLICT DO NOTHING RETURNING id`;
      if (!rows.length) throw new Error("Stale reply");
    },
  };
}

/** POST /lulu/replies：只傳回持有密鑰的訪客收到的客服回覆，不讀取問答紀錄。 */
export function createReplies(store: Store) {
  const requests = new Map<string, number>();
  let reset = Date.now() + 60_000;
  return async (req: Request): Promise<Response> => {
    const origin = req.headers.get("origin");
    const headers = new Headers({ "content-type": "application/json; charset=utf-8", "cache-control": "no-store", vary: "origin" });
    const respond = (status: number, body: unknown = { ok: false }) => new Response(JSON.stringify(body), { status, headers });
    if (!origin || !ORIGINS.includes(origin)) return respond(403);
    headers.set("access-control-allow-origin", origin);
    if (req.method === "OPTIONS") {
      headers.set("access-control-allow-methods", "POST, OPTIONS");
      headers.set("access-control-allow-headers", "content-type");
      headers.set("access-control-max-age", "86400");
      return new Response(null, { status: 204, headers });
    }
    if (req.method !== "POST") return respond(405);
    // 單一分頁每分鐘最多約 12 次，容許多位訪客共用 IP。每分鐘清空計數。
    if (Date.now() >= reset) { requests.clear(); reset = Date.now() + 60_000; }
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    const count = requests.get(ip) ?? 0;
    if (count >= 120 || (!count && requests.size >= 10_000)) return respond(429);
    requests.set(ip, count + 1);

    const maxBytes = 512;
    if (Number(req.headers.get("content-length")) > maxBytes) return respond(413);
    let body;
    try {
      // 串流請求可能沒有 Content-Length，讀取時也限制大小。
      const reader = req.body?.getReader();
      if (!reader) return respond(400);
      const bytes = new Uint8Array(maxBytes);
      let size = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (size + value.byteLength > maxBytes) { await reader.cancel(); return respond(413); }
        bytes.set(value, size);
        size += value.byteLength;
      }
      body = JSON.parse(new TextDecoder().decode(bytes.subarray(0, size)));
    } catch { return respond(400); }
    const conversation = chatId(body?.secret);
    const after = body?.after === undefined ? 0 : body.after;
    if (!conversation || !Number.isSafeInteger(after) || after < 0) return respond(400);
    try {
      // 包含上次收到的最後一則以判斷真人是否仍在接手，但只顯示新回覆。
      const rows = await store.chat.list(conversation, Math.max(0, after - 1), 32);
      const updates = rows.filter(row => row.id > after);
      const replies = updates.slice(0, 30).map(({ id, text, created_at }) => ({ id, text, created_at }));
      return respond(200, { ok: true, human: isHumanActive(rows), replies, more: updates.length > replies.length });
    } catch { return respond(503); }
  };
}

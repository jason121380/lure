// 官網流量：每次換頁，官網送一筆紀錄到 /hit（後台「流量」）。不存 IP、不存完整 User-Agent。
import type { Log } from "./handler";
import { ORIGINS } from "./lulu";
import type { Hit } from "./store";
import { journeyIdentity, publicPage, type ActivityInput } from "./activity";

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|curl|wget|python|monitor/i;
const SITE_HOSTS = ["www.lure.com.tw", "lure.com.tw"];

export function deviceOf(ua: string): string {
  if (/iPad|Tablet/i.test(ua)) return "tablet";
  return /Mobi|Android|iPhone/i.test(ua) ? "mobile" : "desktop";
}

/** 只留來源網站的主機名稱；自己網站、格式不對的都當成沒有來源。 */
export function refHost(ref: unknown): string | null {
  if (typeof ref !== "string" || !ref) return null;
  try {
    const h = new URL(ref).hostname.toLowerCase();
    return SITE_HOSTS.includes(h) ? null : h.slice(0, 100);
  } catch { return null; }
}

const tag = (v: unknown) => (typeof v === "string" && /^[\p{Script=Han}a-z0-9_.-]{1,60}$/iu.test(v) && v.replace(/\D/g, "").length < 7 ? v : null);

/** 瀏覽器送來的資料：格式不對就整筆不收（回 null）。 */
export function parseHit(body: any, ua: string): Omit<Hit, "id" | "created_at"> | null {
  const visitor = typeof body?.visitor === "string" && /^[A-Za-z0-9-]{8,64}$/.test(body.visitor) ? body.visitor : null;
  const page = typeof body?.page === "string" && /^\/[\w\-./%]{0,200}$/.test(body.page) ? body.page : null;
  if (!visitor || !page) return null;
  const identity = journeyIdentity(body);
  if (body.session != null && (!identity || !publicPage(page))) return null;
  return {
    visitor, page, ...(identity && { session: identity.session }), referrer: refHost(body.ref),
    utm_source: tag(body.utm_source), utm_medium: tag(body.utm_medium), utm_campaign: tag(body.utm_campaign),
    device: deviceOf(ua),
  };
}

// Client actions are evidence of intent only. Completed inquiries come from server callbacks.
const ACTIONS = new Set([
  "view_product", "view_pricing", "click_demo", "click_line", "click_lulu", "ask_lulu", "select_plan",
  "request_trial", "start_demo", "complete_demo", "download_report", "start_audit", "complete_audit",
  "draft_open", "menu_open", "nav_click", "section_view", "tool_start", "tool_complete", "scroll_depth",
  "engaged", "click_phone", "click_cta", "page_exit",
]);
const FIELDS = new Set(["visitor", "session", "page", "event", "source", "product", "plan", "ticket"]);
const label = (v: unknown) => v == null || (typeof v === "string" && /^[a-z0-9_-]{1,64}$/.test(v) && v.replace(/\D/g, "").length < 7);

function parseActivity(body: any): ActivityInput | null {
  const identity = journeyIdentity(body);
  if (!identity || !publicPage(body.page) || !ACTIONS.has(body.event)) return null;
  if (Object.keys(body).some((key) => !FIELDS.has(key))) return null;
  const { page, event, source = null, product = null, plan = null, ticket = null } = body;
  if (![source, product, plan].every(label)) return null;
  if (event === "draft_open" ? typeof ticket !== "string" || !/^[0-9a-f]{24}$/.test(ticket) : ticket != null) return null;
  return { ...identity, page, event, source, product, plan, ticket, thread: null };
}

// Bound the payload even if a beacon is streamed without a Content-Length header.
async function readBeacon(req: Request): Promise<string | null> {
  const limit = 2000;
  if (Number(req.headers.get("content-length")) > limit) return null;
  const reader = req.body?.getReader();
  if (!reader) return "";
  let bytes = 0, text = "";
  const decoder = new TextDecoder("utf-8", { fatal: true });
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) return text + decoder.decode();
      bytes += value.byteLength;
      if (bytes > limit) {
        void reader.cancel().catch(() => {});
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
  } finally { reader.releaseLock(); }
}

export function createHits(opts: {
  add: (h: Omit<Hit, "id" | "created_at">) => Promise<void>;
  activity?: (a: ActivityInput) => Promise<void>;
  log?: Log;
}) {
  const log: Log = opts.log ?? (() => {});
  // Per-browser and service caps bound both writes and rate-limit memory. Never keep IP addresses.
  const counts = new Map<string, number>();
  let minute = 0, total = 0;
  function allowed(visitor: string) {
    const now = Math.floor(Date.now() / 60_000);
    if (minute !== now) { minute = now; total = 0; counts.clear(); }
    const n = counts.get(visitor) ?? 0;
    if (n >= 180 || total >= 30000) return false;
    counts.set(visitor, n + 1);
    total++;
    return true;
  }
  const headers = (origin: string | null): Record<string, string> =>
    origin && ORIGINS.includes(origin) ? { "access-control-allow-origin": origin, vary: "origin" } : {};
  return async (req: Request): Promise<Response> => {
    const origin = req.headers.get("origin");
    if (!origin || !ORIGINS.includes(origin)) return new Response(null, { status: 403 });
    const reply = (status: number) => new Response(null, { status, headers: headers(origin) });
    const ua = req.headers.get("user-agent") ?? "";
    if (BOT.test(ua) || req.headers.get("sec-gpc") === "1" || req.headers.get("dnt") === "1") return reply(204);
    let body: unknown;
    try {
      const raw = await readBeacon(req);
      if (raw === null) return reply(413);
      body = JSON.parse(raw);
    } catch { return reply(400); }
    if (body && typeof body === "object" && "event" in body) {
      const action = parseActivity(body);
      if (!action || !opts.activity) return reply(400);
      if (!allowed(action.visitor)) return reply(429);
      try { await opts.activity(action); } catch { log("activity_error"); }
      return reply(204);
    }
    const hit = parseHit(body, ua);
    if (!hit) return reply(400);
    if (!allowed(hit.visitor)) return reply(429);
    try { await opts.add(hit); } catch { log("hit_error"); }
    return reply(204);
  };
}

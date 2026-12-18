// 官網流量：每次換頁，官網送一筆紀錄到 /hit（後台「流量」）。不存 IP、不存完整 User-Agent。
import type { Log } from "./handler";
import { ORIGINS } from "./lulu";
import type { Hit } from "./store";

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

const tag = (v: unknown) => (typeof v === "string" && /^[\w.\-+%]{1,60}$/.test(v) ? v : null);

/** 瀏覽器送來的資料：格式不對就整筆不收（回 null）。 */
export function parseHit(body: any, ua: string): Omit<Hit, "id" | "created_at"> | null {
  const visitor = typeof body?.visitor === "string" && /^[A-Za-z0-9-]{8,64}$/.test(body.visitor) ? body.visitor : null;
  const page = typeof body?.page === "string" && /^\/[\w\-./%]{0,200}$/.test(body.page) ? body.page : null;
  if (!visitor || !page) return null;
  return {
    visitor, page, referrer: refHost(body.ref),
    utm_source: tag(body.utm_source), utm_medium: tag(body.utm_medium), utm_campaign: tag(body.utm_campaign),
    device: deviceOf(ua),
  };
}

export function createHits(opts: { add: (h: Omit<Hit, "id" | "created_at">) => Promise<void>; log?: Log }) {
  const log: Log = opts.log ?? (() => {});
  const headers = (origin: string | null): Record<string, string> =>
    origin && ORIGINS.includes(origin) ? { "access-control-allow-origin": origin, vary: "origin" } : {};
  return async (req: Request): Promise<Response> => {
    const origin = req.headers.get("origin");
    if (!origin || !ORIGINS.includes(origin)) return new Response(null, { status: 403 });
    const ua = req.headers.get("user-agent") ?? "";
    if (BOT.test(ua)) return new Response(null, { status: 204, headers: headers(origin) });
    const raw = await req.text();
    if (raw.length > 2000) return new Response(null, { status: 413, headers: headers(origin) });
    let body: unknown;
    try { body = JSON.parse(raw); } catch { return new Response(null, { status: 400, headers: headers(origin) }); }
    const hit = parseHit(body, ua);
    if (!hit) return new Response(null, { status: 400, headers: headers(origin) });
    try { await opts.add(hit); } catch (e: any) { log("hit_error", { err: String(e?.message ?? e).slice(0, 120) }); }
    return new Response(null, { status: 204, headers: headers(origin) });
  };
}

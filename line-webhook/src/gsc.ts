// Google Search Console：後台「流量」頁的搜尋關鍵字。用服務帳號（GSC_CREDENTIALS）讀取，唯讀權限。
import crypto from "node:crypto";
import type { Log } from "./handler";

export type GscRow = { key: string; clicks: number; impressions: number; ctr: number; position: number };
export type GscData = { site: string; start: string; end: string; queries: GscRow[]; pages: GscRow[] };
export type GscResult = { ok: true; data: GscData } | { ok: false; reason: "not_configured" | "error"; detail?: string };

const SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
const b64 = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
const day = (t: number) => new Date(t).toISOString().slice(0, 10);

/** 服務帳號 JWT（RS256），換 Google access token 用。 */
export function serviceJwt(cred: { client_email: string; private_key: string; token_uri?: string }, nowMs: number): string {
  const iat = Math.floor(nowMs / 1000);
  const head = b64({ alg: "RS256", typ: "JWT" });
  const body = b64({ iss: cred.client_email, scope: SCOPE, aud: cred.token_uri ?? "https://oauth2.googleapis.com/token", iat, exp: iat + 3600 });
  const sig = crypto.createSign("RSA-SHA256").update(head + "." + body).sign(cred.private_key, "base64url");
  return head + "." + body + "." + sig;
}

export function createGsc(opts: { credentials?: string; site?: string; fetchImpl?: typeof fetch; now?: () => number; log?: Log }) {
  const f = opts.fetchImpl ?? fetch;
  const now = opts.now ?? Date.now;
  const log: Log = opts.log ?? (() => {});
  const site = opts.site || "sc-domain:lure.com.tw";
  let cred: { client_email: string; private_key: string; token_uri?: string } | null = null;
  try { cred = opts.credentials ? JSON.parse(opts.credentials) : null; } catch { log("gsc_bad_credentials"); }
  let cache: { at: number; value: GscResult } | null = null;

  async function token(): Promise<string> {
    const r = await f(cred!.token_uri ?? "https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: serviceJwt(cred!, now()) }),
    });
    const j: any = await r.json().catch(() => ({}));
    if (!r.ok || typeof j.access_token !== "string") throw new Error("token " + r.status + " " + String(j.error ?? ""));
    return j.access_token;
  }

  async function query(tok: string, dim: "query" | "page", start: string, end: string): Promise<GscRow[]> {
    const r = await f("https://searchconsole.googleapis.com/webmasters/v3/sites/" + encodeURIComponent(site) + "/searchAnalytics/query", {
      method: "POST",
      headers: { authorization: "Bearer " + tok, "content-type": "application/json" },
      body: JSON.stringify({ startDate: start, endDate: end, dimensions: [dim], rowLimit: 50 }),
    });
    const j: any = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error("query " + r.status + " " + String(j.error?.status ?? ""));
    return (Array.isArray(j.rows) ? j.rows : []).map((x: any) => ({
      key: String(x.keys?.[0] ?? ""), clicks: Number(x.clicks) || 0, impressions: Number(x.impressions) || 0, ctr: Number(x.ctr) || 0, position: Number(x.position) || 0,
    }));
  }

  /** 最近 28 天（Search Console 的資料大約晚 2 天）。結果記 1 小時。 */
  return async function report(): Promise<GscResult> {
    if (!cred?.client_email || !cred?.private_key) return { ok: false, reason: "not_configured" };
    // 成功記 1 小時；失敗只記 5 分鐘，設定改好後很快就看得到。
    if (cache && now() - cache.at < (cache.value.ok ? 3600_000 : 300_000)) return cache.value;
    const end = day(now() - 2 * 86400_000), start = day(now() - 29 * 86400_000);
    let value: GscResult;
    try {
      const tok = await token();
      const [queries, pages] = await Promise.all([query(tok, "query", start, end), query(tok, "page", start, end)]);
      value = { ok: true, data: { site, start, end, queries, pages } };
    } catch (e: any) {
      const detail = String(e?.message ?? e).slice(0, 120);
      log("gsc_error", { err: detail });
      value = { ok: false, reason: "error", detail };
    }
    cache = { at: now(), value };
    return value;
  };
}

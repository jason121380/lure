// A manual pipeline per private conversation. Inquiry status and message history stay independent.
import type postgres from "postgres";
import type { Store } from "./store";

const labels = { new: "待聯絡", contacted: "已聯絡", quoted: "已報價", won: "已收款", lost: "未成交" };
type Stage = keyof typeof labels;
const stages = Object.keys(labels) as Stage[];
export type Deal = {
  thread: string;
  label: string;
  stage: Stage;
  owner: string;
  follow_up: string | null;
  note: string;
  reason: string;
  amount: number;
  paid_at: string | null;
  payment_ref: string;
  updated_at: string;
  version: number;
};

const threadPattern = "^(oa/f_[a-f0-9]{20}|lulu/[A-Za-z0-9-]{8,80})$";
const threadRegex = new RegExp(threadPattern);
export const isSalesThread = (thread: string) => threadRegex.test(thread);
const active = (stage: Stage) => stage !== "won" && stage !== "lost";

export const SALES_SCHEMA = [
  `CREATE TABLE IF NOT EXISTS oa_sales_deals (
    thread TEXT PRIMARY KEY CHECK (thread ~ '${threadPattern}'),
    label TEXT NOT NULL,
    stage TEXT NOT NULL CHECK (stage IN ('new','contacted','quoted','won','lost')),
    owner TEXT NOT NULL,
    follow_up TIMESTAMPTZ,
    note TEXT NOT NULL,
    reason TEXT NOT NULL,
    amount BIGINT NOT NULL,
    paid_at TIMESTAMPTZ,
    payment_ref TEXT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    version INT NOT NULL CHECK (version > 0),
    CHECK ((stage = 'won' AND amount BETWEEN 1 AND 9007199254740991 AND paid_at IS NOT NULL)
        OR (stage <> 'won' AND amount = 0 AND paid_at IS NULL AND payment_ref = '')),
    CHECK (stage <> 'lost' OR length(trim(reason)) > 0),
    CHECK (stage NOT IN ('won','lost') OR follow_up IS NULL)
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS oa_sales_payment_ref ON oa_sales_deals (payment_ref) WHERE payment_ref <> ''`,
];

const toDeal = (row: postgres.Row): Deal => ({
  thread: row.thread, stage: row.stage, owner: row.owner, label: row.label, note: row.note, reason: row.reason,
  amount: Number(row.amount), payment_ref: row.payment_ref, version: row.version,
  follow_up: row.follow_up ? new Date(row.follow_up).toISOString() : null,
  paid_at: row.paid_at ? new Date(row.paid_at).toISOString() : null,
  updated_at: new Date(row.updated_at).toISOString(),
});

const limits = { label: 80, owner: 40, note: 1000, reason: 120, payment_ref: 64 };
const fields = Object.keys(limits) as (keyof typeof limits)[];
const clean = (s: string) => !/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(s);
function validate(d: Deal) {
  if (!isSalesThread(d.thread) || !stages.includes(d.stage) || !Number.isInteger(d.version) || d.version < 0 || d.version >= 2147483647)
    return "狀態或版本無效，請重新整理後再試。";
  for (const field of fields) {
    if (d[field].length > limits[field] || !clean(d[field]) || (field !== "note" && /[\r\n]/.test(d[field])))
      return "欄位過長或含有無法儲存的字元。";
  }
  if (d.payment_ref && !/^[A-Z0-9][A-Z0-9_.\/-]{0,63}$/.test(d.payment_ref)) return "收款編號請用英數字、點、斜線、底線或連字號。";
  if (!Number.isFinite(Date.parse(d.updated_at)) || (d.follow_up !== null && !Number.isFinite(Date.parse(d.follow_up))))
    return "請確認追蹤日期與時間。";
  if (!active(d.stage) && d.follow_up) return "已結案的商機無法安排追蹤。";
  if (d.stage === "lost" && !d.reason.trim()) return "請填寫未成交原因。";
  if (d.stage === "won") {
    if (!Number.isSafeInteger(d.amount) || d.amount <= 0) return "已收款請填寫大於零的新台幣整數金額。";
    if (!d.paid_at || !Number.isFinite(Date.parse(d.paid_at)) || Date.parse(d.paid_at) > Date.parse(d.updated_at))
      return "請確認實際收款時間，不能晚於現在。";
  } else if (d.amount !== 0 || d.paid_at !== null || d.payment_ref) {
    return "只有已收款的商機可以登記金額、時間與收款編號。";
  }
  return "";
}

type SaveResult = "saved" | "stale" | "duplicate";
export function salesStore(sql?: ReturnType<typeof postgres>) {
  const deals = new Map<string, Deal>();
  return {
    async get(thread: string): Promise<Deal | null> {
      if (!isSalesThread(thread)) return null;
      if (!sql) return structuredClone(deals.get(thread) ?? null);
      const rows = await sql`SELECT * FROM oa_sales_deals WHERE thread = ${thread}`;
      return rows.length ? toDeal(rows[0]) : null;
    },
    async list(): Promise<Deal[]> {
      if (!sql) return structuredClone([...deals.values()]).sort((a,b) => b.updated_at.localeCompare(a.updated_at) || a.thread.localeCompare(b.thread));
      return (await sql`SELECT * FROM oa_sales_deals ORDER BY updated_at DESC, thread`).map(toDeal);
    },
    // version 0 is an insert only. Both branches check the submitted version at write time.
    async save(deal: Deal): Promise<SaveResult> {
      const error = validate(deal);
      if (error) throw new TypeError(error);
      const {thread, version, ...data} = deal;
      const values = { ...data, version: version + 1 };
      if (!sql) {
        if ((deals.get(thread)?.version ?? 0) !== version) return "stale";
        if (deal.payment_ref && [...deals.values()].some(d => d.thread !== thread && d.payment_ref === deal.payment_ref)) return "duplicate";
        deals.set(thread, { thread, ...values });
        return "saved";
      }
      try {
        const result = version === 0
          ? await sql`INSERT INTO oa_sales_deals ${sql({ thread, ...values })} ON CONFLICT (thread) DO NOTHING RETURNING thread`
          : await sql`UPDATE oa_sales_deals SET ${sql(values)} WHERE thread = ${thread} AND version = ${version} RETURNING thread`;
        return result.length ? "saved" : "stale";
      } catch (e) {
        if ((e as postgres.PostgresError)?.code === "23505" && (e as postgres.PostgresError).constraint_name === "oa_sales_payment_ref")
          return "duplicate";
        throw e;
      }
    },
  };
}

// The inbox displays Taipei time. HTML datetime-local omits the offset and only has minute precision.
const local = (iso: string | null) => iso ? new Date(Date.parse(iso) + 8 * 3600_000).toISOString().slice(0, 16) : "";
function instant(value: string): string | null {
  if (!/^[1-9]\d{3}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const ms = Date.parse(value + ":00+08:00");
  if (!Number.isFinite(ms)) return null;
  const iso = new Date(ms).toISOString();
  return local(iso) === value ? iso : null;
}

const stale = "這筆商機已有更新，請重新整理後再編輯。";
export async function saveDeal(store: Store, thread: string, form: FormData, now: number): Promise<string> {
  if (!isSalesThread(thread)) return "只有一對一的顧客對話可以建立商機。";
  const params = new Map<string,string>();
  for (const [key, value] of form.entries()) {
    if (params.has(key) || typeof value !== "string" || value.length > 4096 || !clean(value)) return "請檢查商機欄位。";
    params.set(key, value.replace(/\r\n/g,"\n").trim());
  }
  const field = (key: string) => params.get(key) ?? "";
  const stage = field("stage") as Stage;
  if (!stages.includes(stage) || !/^(0|[1-9]\d{0,9})$/.test(field("version"))) return "狀態或版本無效，請重新整理後再試。";
  const version = Number(field("version"));
  const [channel, key] = thread.split("/");
  const messages = channel === "oa" ? await store.oaThread(key) : null;
  if (!(messages ?? await store.luluConversation(key)).length) return "找不到原始對話，未儲存商機。";
  const prev = await store.sales.get(thread);
  if ((prev?.version ?? 0) !== version) return stale;
  const name = messages?.slice().reverse().find(m => m.name)?.name?.replace(/[\x00-\x1F\x7F]/g," ").trim();
  const amount = field("amount");
  if (amount && !/^(0|[1-9]\d{0,15})$/.test(amount)) return "請填新台幣整數金額，不含逗號。";
  const when = field("paid_at");
  if (when && !instant(when)) return "請確認收款時間。";
  const next = active(stage) ? field("follow_up") : "";
  if (next && !instant(next)) return "請確認下次追蹤時間。";
  const current = new Date(now).toISOString();
  const oldPaid = prev?.paid_at ?? null;
  const paidAt = when && when !== local(oldPaid) ? instant(when) : oldPaid ?? current;
  const deal: Deal = {
    thread, stage, version, label: field("label") || name?.slice(0, limits.label) || "",
    owner: field("owner"), note: field("note"), reason: stage === "lost" ? field("reason") : "",
    follow_up: instant(next), updated_at: current, amount: Number(amount),
    payment_ref: field("payment_ref").toUpperCase(), paid_at: stage === "won" ? paidAt : null,
  };
  if (stage !== "won" && when) return "收款時間只適用於已收款的商機。";
  const error = validate(deal);
  if (error) return error;
  if (prev?.stage === "won" &&
      (deal.amount !== prev.amount || deal.paid_at !== prev.paid_at || deal.payment_ref !== prev.payment_ref) && field("confirm_change") !== "1")
    return "此變更會調整已登記的收款紀錄。請核對後勾選確認。";
  const result = await store.sales.save(deal);
  if (result === "stale") return stale;
  if (result === "duplicate") return "收款編號重複，請確認同一筆款項是否已在其他對話登記。";
  return "已儲存商機。";
}

const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const money = (n: number | bigint) => "NT$" + n.toLocaleString("en-US");
const date = (iso: string | null) => local(iso).replace("T", " ");
const options = (stage: string) => stages.map(s => `<option value="${s}"${s === stage ? " selected" : ""}>${labels[s]}</option>`).join("");

const fieldStyle = `
:is(.sale-entry,.sales-board) :is(input:not([type=checkbox],[type=hidden]),select,textarea){display:block;background:var(--card);border:1px solid var(--line-strong);border-radius:10px;color:var(--ink);padding:9px 10px;min-width:0;width:100%;max-width:100%;margin:5px 0 0;font-weight:400;line-height:1.45}
:is(.sale-entry,.sales-board) :is(label,select,input,textarea){font-family:inherit;font-size:13px}
:is(.sale-entry,.sales-board) :is(input,textarea,select):focus{outline:2px solid var(--ink);outline-offset:1px}
:is(.sale-entry,.sales-board) input[type=checkbox]{accent-color:var(--ink);width:16px;height:16px;flex:none;margin:0}
:is(.sale-entry,.sales-board) .sales-tick{display:flex;align-items:center;gap:7px;cursor:pointer}
:is(.sale-entry,.sales-board) .btn{min-height:38px;font-size:13px;font-weight:600;display:inline-flex;align-items:center;justify-content:center}
`;

export function dealForm(thread: string, deal: Deal | null): string {
  if (!isSalesThread(thread) || (deal && deal.thread !== thread)) return "";
  const stage = deal?.stage ?? "new";
  const details = deal ? [labels[stage], deal.owner, deal.amount ? money(deal.amount) : date(deal.follow_up)].filter(Boolean).join(" · ") : "新增追蹤";
  return `<style>${fieldStyle}
.sale-entry{background:var(--card);border-bottom:1px solid var(--line);flex:none;min-width:0}
.sale-entry summary{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 18px;list-style:none;min-height:44px;font-size:13px}
.sale-entry summary::-webkit-details-marker{display:none}
.sale-entry summary b{white-space:nowrap}.sale-entry summary span{margin-left:auto;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:500}
.sale-entry summary:after{content:"＋";font-size:16px}.sale-entry[open] summary{margin-bottom:0}.sale-entry[open] summary:after{content:"−"}
.sale-entry form{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(170px,100%),1fr));gap:12px;align-items:end;overflow-y:auto;max-height:clamp(210px,35vh,320px);padding:6px 18px 0;scroll-padding-bottom:64px;overscroll-behavior:contain}
.sale-entry .wide{grid-column:1/-1}.sale-entry textarea{resize:vertical}
.sale-entry .save{position:sticky;bottom:0;background:var(--card);border-top:1px solid var(--line);display:flex;gap:8px 12px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:8px 0}
.sale-entry .prompt{margin:0;font-size:12px;color:var(--muted)}
.sale-entry .sales-tick{padding:10px 12px;border-radius:10px;background:var(--orange-bg)}
.sale-entry label{min-width:0}.sale-entry .save a{font-size:13px;color:var(--ink);text-decoration:underline;text-underline-offset:4px}
@media(max-width:768px){.sale-entry form{max-height:clamp(210px,35dvh,300px)}}
</style>
<details class="sale-entry">
  <summary><b>商機追蹤</b><span>${esc(details)}</span></summary>
  <form method="post" action="/backstage/sales/${thread}" autocomplete="off">
    <input type="hidden" name="version" value="${deal?.version ?? 0}">
    <label>進度<select name="stage" required>${options(stage)}</select></label>
    <label data-field="active">下次追蹤（台北）<input type="datetime-local" name="follow_up" value="${local(deal?.follow_up ?? null)}"></label>
    <label data-field="lost">未成交原因<input name="reason" maxlength="${limits.reason}" value="${esc(deal?.reason)}" placeholder="例如預算不合"></label>
    <label data-field="won">實收金額（NT$）<input type="number" name="amount" min="1" step="1" inputmode="numeric" value="${deal?.amount || ""}" placeholder="只填實收整數"></label>
    <label data-field="won">收款時間（台北）<input type="datetime-local" name="paid_at" value="${local(deal?.paid_at ?? null)}"></label>
    <label data-field="won">收款編號（選填）<input name="payment_ref" maxlength="64" value="${esc(deal?.payment_ref)}" placeholder="訂單號碼，避免重複登記"></label>
    <label>商機名稱<input name="label" maxlength="${limits.label}" placeholder="店名或需求簡稱" value="${esc(deal?.label)}"></label>
    <label>負責人<input name="owner" maxlength="${limits.owner}" placeholder="尚未指派" value="${esc(deal?.owner)}"></label>
    <p class="wide prompt" data-field="won">未填時間將沿用原紀錄，初次登記則採現在時間。每段對話只計一筆實收，請勿在不同對話重複登記同一筆款項。</p>
    <label class="wide">內部備註<textarea rows="2" name="note" maxlength="${limits.note}" placeholder="下一步要做什麼？請勿填寫帳密或付款資料。">${esc(deal?.note)}</textarea></label>
    ${stage === "won" ? `<label class="wide sales-tick"><input type="checkbox" name="confirm_change" value="1">我已核對並確認更正收款資料或撤銷這筆收款</label>` : ""}
    <div class="wide save"><a href="/backstage/sales">查看所有商機</a><button class="btn primary" type="submit">儲存商機</button></div>
  </form>
  <script>(() => {
    const form = document.currentScript.previousElementSibling;
    const stage = form.elements.namedItem("stage");
    function sync() {
      for (const el of form.querySelectorAll("[data-field]")) {
        el.hidden = el.dataset.field !== (["won","lost"].includes(stage.value) ? stage.value : "active");
        const input = el.querySelector("input");
        if (input) {
          input.disabled = el.hidden;
          input.required = !el.hidden && ["amount","reason"].includes(input.name);
        }
      }
    }
    stage.addEventListener("change", sync);
    sync();
  })()</script>
</details>`;
}

const boardStyle = `<style>${fieldStyle}
.sales-board .metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:16px}
.sales-board .metric{display:grid;align-content:start;gap:5px;color:var(--ink);margin-bottom:0;min-width:0}
.sales-board .metric b{font-size:clamp(19px,2vw,28px);letter-spacing:-.03em;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.sales-board .metric span{color:var(--muted);font-size:13px}.sales-board .late b{color:#b6420b}
.sales-board .metric:hover,.sales-board .metric[aria-current]{box-shadow:0 0 0 1.5px var(--ink)}
.sales-board .metric.late[aria-current]{box-shadow:0 0 0 1.5px var(--orange)}
.sales-board form{display:flex;gap:12px 10px;flex-wrap:wrap;align-items:end}
.sales-board label{min-width:112px;flex:1}.sales-board .find{flex:2;min-width:min(100%,200px)}
.sales-board .sales-tick{flex:none;min-width:auto;min-height:40px}
.sales-board form :is(input:not([type=checkbox]),select){height:40px}
.sales-board .result{display:flex;align-items:center;flex-wrap:wrap;justify-content:space-between;gap:10px;margin:18px 0 8px}
.sales-board .result h2{margin:0}.sales-board .result span{color:var(--muted);font-size:13px}
.sales-board .row{display:grid;grid-template-columns:minmax(0,1.8fr) minmax(0,1fr) minmax(0,1.25fr) auto;gap:18px;color:inherit;align-items:center;padding:17px 6px;border-top:1px solid var(--line)}
.sales-board .row:hover{background:var(--soft)}.sales-board .row>span{min-width:0;overflow-wrap:anywhere}
.sales-board small{display:block;font-size:12px;color:var(--muted);margin-top:5px;font-variant-numeric:tabular-nums}
.sales-board .state{display:inline-block;padding:4px 10px;border-radius:9px;font-size:12px;font-weight:600;background:var(--fill)}
.sales-board .won{color:var(--card);background:var(--ink)}.sales-board .due{color:#ad3b08;background:var(--orange-bg)}
.sales-board .row strong{font-variant-numeric:tabular-nums}.sales-board .row em{font-style:normal;color:var(--gray);font-size:19px}
.sales-board .empty{padding:28px 0 14px;text-align:center}.sales-board .empty p{margin:8px auto 18px;max-width:32em}
.sales-board .progress{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:16px}
.sales-board .progress a{display:inline-flex;gap:8px;align-items:center;padding:7px 12px;background:var(--card);border:1px solid var(--line-strong);border-radius:24px;color:var(--muted);font-size:13px}
.sales-board .progress a[aria-current],.sales-board .progress a:hover{background:var(--ink);color:#fff}
.sales-board .losses{overflow-wrap:anywhere}.sales-board .losses li{margin-top:6px;color:var(--muted)}
.sales-board .pager{display:flex;gap:14px;align-items:center;justify-content:center;margin-top:16px}
@media(max-width:1060px){
 .sales-board .metrics{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
 .sales-board .card{padding:16px}
 .sales-board .row{grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:8px 14px}
 .sales-board .row>span:nth-child(2){text-align:right}.sales-board .row>span:nth-child(3){grid-column:1/-1;display:flex;gap:6px 12px;flex-wrap:wrap;align-items:baseline}
 .sales-board .row em{display:none}
}
</style>`;

const shorten = (s: string, n: number) => s.length > n ? s.slice(0, n) + "…" : s;
const overdue = (d: Deal, now: number) => active(d.stage) && d.follow_up !== null && Date.parse(d.follow_up) <= now;
const total = (deals: Deal[]) => money(deals.reduce((n,d) => n + (d.stage === "won" ? BigInt(d.amount) : 0n), 0n));

function row(d: Deal, now: number) {
  const late = overdue(d, now);
  const source = d.thread.startsWith("oa/") ? "LINE" : "官網對話";
  const caption = d.label || source + " · " + d.thread.slice(-8);
  const summary = d.stage === "lost" ? d.reason : d.note;
  const status = d.stage === "won" ? money(d.amount) : d.stage === "lost" ? "已結案" :
    late ? "追蹤逾期" : d.follow_up ? "下次追蹤" : "尚未排程";
  const when = d.stage === "won" ? d.paid_at : d.follow_up;
  return `<a class="row" href="/backstage/${d.thread}">
    <span><b>${esc(caption)}</b><small>${source}${summary ? " · " + esc(shorten(summary, 54)) : ""}</small></span>
    <span><span class="state ${d.stage}">${labels[d.stage]}</span><small>${esc(d.owner || "尚未指派")}</small></span>
    <span><strong class="${late ? "state due" : ""}">${status}</strong><small>${when ? date(when) : "更新 " + date(d.updated_at)}</small></span>
    <em aria-hidden="true">→</em>
  </a>`;
}

export async function salesPage(store: Store, now: number, params: URLSearchParams): Promise<string> {
  const all = await store.sales.list();
  const needle = (params.get("q") ?? "").trim().slice(0, 100);
  const stage = ["open", ...stages].find(key => key === params.get("stage")) ?? "";
  const late = params.get("overdue") === "1";
  const owner = (params.get("owner") ?? "").trim().slice(0, limits.owner);
  const counts = new Map<Stage, number>(), reasons = new Map<string, number>();
  for (const d of all) {
    counts.set(d.stage, (counts.get(d.stage) ?? 0) + 1);
    if (d.stage === "lost") reasons.set(d.reason, (reasons.get(d.reason) ?? 0) + 1);
  }
  const topReasons = [...reasons].sort((a,b) => b[1]-a[1]).slice(0,8);
  const owners = [...new Set(all.map(d => d.owner).filter(Boolean))].sort((a,b) => a.localeCompare(b,"zh-TW"));
  const norm = (s: string) => s.normalize("NFKC").toLowerCase();
  const q = norm(needle);
  const matches = all.filter(d => {
    if (stage && (stage === "open" ? !active(d.stage) : stage !== d.stage)) return false;
    if (late && !overdue(d, now)) return false;
    if (owner && norm(owner) !== norm(d.owner)) return false;
    return !q || [d.label,d.owner,d.note,d.reason,d.payment_ref,d.thread].some(s => norm(s).includes(q));
  });
  // Due work first, then unscheduled follow-ups, then closed deals by last update.
  const priority = (d: Deal) => active(d.stage) ? d.follow_up || "A" : "B";
  matches.sort((a,b) => priority(a).localeCompare(priority(b)) || b.updated_at.localeCompare(a.updated_at));
  const size = 40;
  const pages = Math.max(1,Math.ceil(matches.length / size));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(params.get("page"))) || 1));
  const slice = matches.slice((page-1)*size,page*size);
  const pageLink = (n: number) => {
    const query = new URLSearchParams({ q: needle, stage, owner, page: String(n) });
    if (late) query.set("overdue","1");
    return "/backstage/sales?" + esc(query.toString());
  };
  const metric = (name: string, value: string | number, query: string, selected: boolean) =>
    `<a class="metric card${query === "?overdue=1" && value ? " late" : ""}" href="/backstage/sales${query}"${selected && !owner && !q ? ' aria-current="page"' : ""}><span>${name}</span><b>${value}</b></a>`;
  return `${boardStyle}<div class="sales-board">
  <nav class="metrics" aria-label="全部商機概況">
    ${metric("全部商機",all.length,"",!late && !stage)}
    ${metric("追蹤中",all.filter(d=>active(d.stage)).length,"?stage=open",!late && stage === "open")}
    ${metric("追蹤逾期",all.filter(d=>overdue(d,now)).length,"?overdue=1",late && !stage)}
    ${metric("累計實收",total(all),"?stage=won",!late && stage === "won")}
  </nav>
  ${all.length ? `<nav class="progress" aria-label="所有商機目前進度">${stages.map(key =>
    `<a href="/backstage/sales?stage=${key}"${stage === key && !owner && !q && !late ? ' aria-current="page"' : ""}>${labels[key]} <b>${counts.get(key) || 0}</b></a>`).join("")}</nav>` : ""}
  ${topReasons.length ? `<details class="card losses"${stage === "lost" ? " open" : ""}><summary>常見未成交原因</summary><ol>
    ${topReasons.map(([reason,n]) => `<li>${esc(reason)} · ${n} 筆</li>`).join("")}</ol>
    <p class="note">依全部未成交商機統計，文字相同的原因合併計算，最多列出 8 項。</p></details>` : ""}
  <section class="card">
    <form method="get" action="/backstage/sales">
      <label class="find">搜尋商機<input type="search" name="q" placeholder="名稱、備註、編號或原因" maxlength="100" value="${esc(needle)}"></label>
      <label>進度<select name="stage"><option value="">全部</option><option value="open"${stage === "open" ? " selected" : ""}>追蹤中</option>${options(stage)}</select></label>
      <label>負責人<input type="search" name="owner" list="sales-owners" placeholder="全部" maxlength="${limits.owner}" value="${esc(owner)}"></label>
      <datalist id="sales-owners">${owners.map(s=>`<option value="${esc(s)}"></option>`).join("")}</datalist>
      <label class="sales-tick"><input type="checkbox" name="overdue" value="1"${late ? " checked" : ""}>只看逾期</label>
      <button type="submit" class="btn primary">篩選</button><a class="btn" href="/backstage/sales">清除</a>
    </form>
    <div class="result"><h2>${matches.length} 筆商機</h2><span>篩選後實收 ${total(matches)}</span></div>
    ${slice.map(d=>row(d,now)).join("") || (all.length
      ? `<div class="empty"><h2>沒有符合條件的商機</h2><a href="/backstage/sales">清除篩選</a></div>`
      : `<div class="empty"><h2>尚未建立商機</h2><p class="muted">打開一對一對話，展開「商機追蹤」並儲存進度。LINE 群組和一般詢問不會自動加入。</p><a class="btn primary" href="/backstage/oa">LINE 收件夾</a> <a class="btn" href="/backstage/lulu">官網 AI 收件夾</a></div>`)}
    ${pages > 1 ? `<nav class="pager" aria-label="商機分頁">${page>1?`<a class="btn" href="${pageLink(page-1)}">上一頁</a>`:""}第 ${page} / ${pages} 頁${page<pages?`<a class="btn" href="${pageLink(page+1)}">下一頁</a>`:""}</nav>` : ""}
    <p class="note">時間以台北為準。點商機回到原始對話更新進度。收款由團隊手動登記，每段對話計一次，與詢問處理狀態分開。</p>
  </section></div>`;
}

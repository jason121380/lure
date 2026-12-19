import type { Hit, Store } from "./store";
import type { Activity } from "./activity";
import type { Deal } from "./sales";

const DAY = 86_400_000;
const TAIPEI = 8 * 3_600_000;
const LOOKBACK = 90 * DAY;
const date = (t: number) => new Date(t + TAIPEI).toISOString().slice(0, 10);
const time = (t: number) => new Date(t + TAIPEI).toISOString().slice(11, 16);
const at = (row: { created_at: string }) => Date.parse(row.created_at);
const ordered = (a: Hit | Activity, b: Hit | Activity) =>
  at(a) - at(b) || a.id - b.id;
const key = (h: Hit | Activity) => h.session ? h.visitor + "\0" + h.session : "";
const issued = (a: Activity) => (a.event === "inquiry_line" && a.thread?.startsWith("oa/")) ||
  (a.event === "inquiry_web" && a.thread?.startsWith("lulu/"));
const daysAllowed = [7, 30, 90];

export function periods(now: number, days: number) {
  const n = daysAllowed.includes(days) ? days : 30;
  const start = Math.floor((now + TAIPEI) / DAY) * DAY - TAIPEI - (n - 1) * DAY;
  return { days: n, start, end: now, previous: start - n * DAY, previousEnd: now - n * DAY };
}

type Inbox = { thread: string; created_at: string };
type Data = {
  hits: Hit[];
  events: Activity[];
  inbox: Inbox[];
  deals: Pick<Deal, "thread" | "stage" | "amount" | "paid_at">[];
};
type Session = { first: Hit; trail: Hit[]; events: Activity[] };
type Group = { name: string; sessions: number; leads: number; customers: number; revenue: number };
const dimensions = { source: "來源", campaign: "UTM 活動", landing: "入口頁", device: "裝置" };
type Dimension = keyof typeof dimensions;
const dimensionKeys = Object.keys(dimensions) as Dimension[];
const channel = (hit: Hit) => hit.utm_source || hit.referrer || (hit.utm_medium || hit.utm_campaign ? "未填來源的 UTM" : "直接或未知");
const device = (d: string) => d === "mobile" ? "手機" : d === "tablet" ? "平板" : d === "desktop" ? "電腦" : "未知";
const campaign = (h: Hit) => h.utm_campaign || h.utm_source || h.utm_medium ?
  [h.utm_source || "—", h.utm_medium || "—", h.utm_campaign || "—"].join(" / ") : "未帶 UTM";
const count = (m: Map<string, number>, name: string) => m.set(name, (m.get(name) ?? 0) + 1);
const ranked = (m: Map<string, number>) => [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

// Keep one entry per visit. Never infer a session from a shared browser or from legacy page views.
function prepare(data: Data, now: number) {
  const hits = data.hits.filter(h => at(h) <= now).sort(ordered);
  const sessions = new Map<string, Session>();
  for (const h of hits) {
    const id = key(h);
    if (!id) continue;
    const visit = sessions.get(id);
    if (!visit) sessions.set(id, { first: h, trail: [h], events: [] });
    else if (visit.trail[visit.trail.length - 1].page !== h.page) visit.trail.push(h);
  }
  const events = data.events.filter(a => at(a) <= now).sort(ordered);
  const byThread = new Map<string, Activity[]>();
  const receipts = data.inbox.slice();
  for (const a of events) {
    if (a.event.startsWith("inquiry_") && !issued(a)) continue;
    const visit = sessions.get(key(a));
    if (issued(a) && a.thread) receipts.push({ thread: a.thread, created_at: a.created_at });
    if (!visit || at(visit.first) > at(a)) continue;
    visit.events.push(a);
    if (!issued(a) || !a.thread) continue;
    if (!byThread.has(a.thread)) byThread.set(a.thread, []);
    byThread.get(a.thread)!.push(a);
  }
  function origin(thread: string, start: number, end: number) {
    const event = byThread.get(thread)?.find(a => at(a) >= start && at(a) <= end);
    return { event, first: event && sessions.get(key(event))?.first };
  }
  return { hits, sessions, events, receipts, origin };
}

// A later inquiry without one of the intermediate events still counts in the totals.
function funnel(visits: Session[], steps: string[], until: number, paidReceipts: Set<Activity>) {
  const reached = [visits.length, ...steps.map(() => 0), 0];
  let bypass = 0;
  for (const visit of visits) {
    let step = 0, received = false, paid = false;
    for (const event of visit.events) {
      if (at(event) > until) break;
      if (event.event === steps[steps.length - 1]) {
        received = true;
        if (step >= steps.length - 1 && paidReceipts.has(event)) paid = true;
      }
      if (event.event === steps[step]) reached[++step]++;
    }
    if (received && step < steps.length) bypass++;
    if (paid) reached[steps.length + 1]++;
  }
  return { reached, bypass };
}

export function overviewReport(data: Data, now: number, days: number) {
  const span = periods(now, days);
  const { hits, sessions, events, receipts, origin } = prepare(data, now);
  function totals(start: number, end: number) {
    const inside = (t: number) => t >= start && t <= end;
    const bucket = (t: number) => Math.floor((t - start) / DAY);
    const daily = Array.from({ length: span.days }, (_, i) => ({
      day: date(start + i * DAY), visitors: new Set<string>(), inquiries: 0, revenue: 0, customers: 0
    }));
    const people = new Set<string>();
    let views = 0, legacy = 0;
    for (const h of hits) {
      const when = at(h);
      if (!inside(when)) continue;
      views++;
      if (!h.session) legacy++;
      people.add(h.visitor);
      daily[bucket(when)].visitors.add(h.visitor);
    }
    const visits = [...sessions.values()].filter(v => inside(at(v.first)));
    const breakdown: Record<Dimension, Map<string, Group>> = {
      source: new Map(), landing: new Map(), campaign: new Map(), device: new Map()
    };
    const accumulate = (h: Hit | undefined, kind: "sessions" | "leads" | "customers", amount = 0) => {
      const fields = h && { source: channel(h), campaign: campaign(h), landing: h.page, device: device(h.device) };
      for (const dim of dimensionKeys) {
        const groups = breakdown[dim];
        const name = fields ? fields[dim] : "無法歸因";
        const id = fields ? "hit:" + name : "unknown";
        const g = groups.get(id) ?? { name, sessions: 0, leads: 0, customers: 0, revenue: 0 };
        g[kind]++;
        g.revenue += amount;
        groups.set(id, g);
      }
    };

    const exits = new Map<string, number>(), paths = new Map<string, number>();
    const misses = new Map<string, number>();
    let engaged = 0, deep = 0, received = 0;
    for (const v of visits) {
      accumulate(v.first, "sessions");
      // The previous period must never see visits or conversions that happened after its cutoff.
      const trail = v.trail.filter(h => at(h) <= end).map(h => h.page);
      const last = trail[trail.length - 1];
      count(exits, last);
      count(paths, (trail.length > 5 ? [...trail.slice(0, 4), "…", last] : trail).join(" → "));
      const timeline = v.events.filter(a => at(a) <= end);
      if (timeline.some(a => a.event === "engaged" && Number(a.source) >= 30)) engaged++;
      if (timeline.some(a => a.event === "scroll_depth" && Number(a.source) >= 75)) deep++;
      if (timeline.some(issued)) received++;
      else {
        const lastAttempt = timeline.reverse().find(a => ["draft_open", "click_line", "ask_lulu"].includes(a.event));
        if (lastAttempt) count(misses, lastAttempt.page + " · " + labels[lastAttempt.event]);
      }
    }
    const eventCounts = new Map<string, number>();
    for (const a of events) {
      if (inside(at(a)) && (!a.event.startsWith("inquiry_") || issued(a))) count(eventCounts, a.event);
    }

    // Global inquiries include first-party inbox messages, even if a visitor blocked web tracking.
    const threads = new Map<string, number>();
    for (const r of receipts) {
      const t = at(r);
      if (inside(t)) threads.set(r.thread, Math.min(t, threads.get(r.thread) ?? Infinity));
    }
    let line = 0, lineLinked = 0, webLinked = 0;
    for (const [thread, t] of threads) {
      daily[bucket(t)].inquiries++;
      const { first } = origin(thread, start, end);
      accumulate(first, "leads");
      if (thread.startsWith("oa/")) { line++; if (first) lineLinked++; }
      else if (first) webLinked++;
    }
    let customers = 0, revenue = 0, unlinkedCustomers = 0, unlinkedRevenue = 0, converted = 0;
    const paidReceipts = new Set<Activity>();
    for (const deal of data.deals) {
      if (deal.stage !== "won" || !deal.paid_at || !Number.isSafeInteger(deal.amount) || deal.amount <= 0) continue;
      const paid = Date.parse(deal.paid_at);
      if (!inside(paid)) continue;
      customers++;
      revenue += deal.amount;
      daily[bucket(paid)].customers++;
      daily[bucket(paid)].revenue += deal.amount;
      if ((threads.get(deal.thread) ?? Infinity) <= paid) converted++;
      const { first, event } = origin(deal.thread, paid - LOOKBACK, paid);
      if (event) paidReceipts.add(event);
      accumulate(first, "customers", deal.amount);
      if (!first) { unlinkedCustomers++; unlinkedRevenue += deal.amount; }
    }
    return {
      views, legacy, visitors: people.size, visits: visits.length, engaged, deep, received,
      inquiries: threads.size, line, lineLinked, web: threads.size - line, webLinked,
      customers, revenue, unlinkedCustomers, unlinkedRevenue, converted,
      daily: daily.map(row => ({ ...row, visitors: row.visitors.size })),
      events: ranked(eventCounts), paths: ranked(paths), exits: ranked(exits), misses: ranked(misses), breakdown,
      linePath: funnel(visits, ["draft_open", "click_line", "inquiry_line"], end, paidReceipts),
      webPath: funnel(visits, ["click_lulu", "ask_lulu", "inquiry_web"], end, paidReceipts)
    };
  }
  return { span, current: totals(span.start, span.end), previous: totals(span.previous, span.previousEnd) };
}

const text = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const number = (n: number) => n.toLocaleString("zh-TW");
const money = (n: number) => "NT$" + number(n);
const rate = (a: number, b: number) => b ? (100 * a / b).toFixed(1) + "%" : "—";
const delta = (a: number, b: number) => !b ? (a ? "無比較基準" : "持平") : a === b ? "持平" : (a > b ? "+" : "−") + rate(Math.abs(a - b), b);
export const labels: Record<string, string> = {
  view_product: "瀏覽產品", view_pricing: "查看價格", click_demo: "點擊示範", start_demo: "開始示範", complete_demo: "完成示範",
  click_line: "點擊 LINE 連結", click_lulu: "開啟 Lulu", ask_lulu: "送出提問", request_trial: "點擊試用連結", select_plan: "選擇方案",
  start_audit: "開始健檢", complete_audit: "完成健檢", download_report: "下載報告", draft_open: "開啟 LINE 草稿",
  menu_open: "展開選單", nav_click: "點擊導覽", section_view: "瀏覽區塊", scroll_depth: "捲動達標", engaged: "停留達標",
  tool_start: "開始試算", tool_complete: "完成工具操作", click_phone: "點擊電話", click_cta: "點擊行動按鈕",
  page_exit: "頁面隱藏或離開", inquiry_line: "LINE 確認收件", inquiry_web: "官網確認收件"
};

type Report = ReturnType<typeof overviewReport>;
type Metric = "visitors" | "inquiries" | "customers" | "revenue";

function metric(report: Report, key: Metric, name: string) {
  const { current, previous } = report;
  const a = current[key], b = previous[key];
  const fmt = key === "revenue" ? money : number;
  const max = Math.max(...current.daily.map(d => d[key]), 1);
  const bars = current.daily.map(d =>
    `<i title="${d.day} · ${fmt(d[key])}" style="height:${d[key] * 100 / max}%"></i>`).join("");
  return `<div class="card ov-kpi"><span>${name}</span><strong${fmt(a).length > 12 ? ' class="ov-small"' : ""}>${fmt(a)}</strong>
    <div class="ov-compare"><b>${delta(a, b)}</b> 前期 ${fmt(b)}</div>
    <div class="ov-bars${current.daily.length > 30 ? ' ov-dense' : ''}" aria-label="${name}每日趨勢" role="img">${bars}</div></div>`;
}

const empty = (message: string) => `<p class="ov-empty">${message}</p>`;
function attribution(report: Report, by: Dimension) {
  const { current: c, span: { days } } = report;
  const groups = Array.from(c.breakdown[by].values())
    .sort((a, b) => b.revenue - a.revenue || b.leads - a.leads || b.sessions - a.sessions);
  const tabs = dimensionKeys.map(dim =>
    `<a href="?days=${days}&amp;by=${dim}#attribution"${dim === by ? ' aria-current="page"' : ""}>${dimensions[dim]}</a>`).join("");
  const row = (g: Group) => `<tr><td>${text(g.name)}</td><td>${number(g.sessions)}</td><td>${number(g.leads)}</td><td>${number(g.customers)}</td><td>${money(g.revenue)}</td></tr>`;
  const lead = by === "campaign" ? "來源 / 媒介 / 活動" : dimensions[by];
  const shown = groups.slice(0, 15);
  const rest = groups.slice(shown.length);
  // An explicit remainder keeps the visible table tied to the headline totals.
  if (rest.length) shown.push(rest.reduce((a, b) => ({
    name: a.name, sessions: a.sessions + b.sessions, leads: a.leads + b.leads,
    customers: a.customers + b.customers, revenue: a.revenue + b.revenue
  }), { name: `其餘 ${number(rest.length)} 項`, sessions: 0, leads: 0, customers: 0, revenue: 0 }));
  return `<section id="attribution" class="card"><div class="ov-head"><h2>哪些入口帶來詢問和收款？</h2><nav aria-label="來源分析">${tabs}</nav></div>
    <p>每次造訪採第一頁的來源與 UTM。詢問依收件日，客戶與金額依收款日，可能來自更早的造訪。依收款、詢問、造訪排序。</p>
    ${groups.length ? `<table><thead><tr><th>${lead}</th><th>造訪</th><th>詢問</th><th>付費客戶</th><th>收款</th></tr></thead>
    <tbody>${shown.map(row).join("")}</tbody></table>` : empty("這段時間還沒有可統計的造訪或對話。")}
    <p class="ov-note">本期有 ${number(c.unlinkedCustomers)} 位付費客戶、${money(c.unlinkedRevenue)} 無法歸因。可能是 LINE 直接來訊、舊客或缺少追蹤資料。</p></section>`;
}

function steps(title: string, names: string[], path: Report["current"]["linePath"], advice: string[]) {
  const { reached, bypass } = path;
  const drops = reached.slice(1).map((value, i) => reached[i] - value);
  // Prioritize people who actively entered the flow over everyone who simply browsed.
  const largest = Math.max(...drops.slice(1)) || drops[0];
  const top = drops.lastIndexOf(largest);
  const rows = reached.map((value, i) => `<li>
    <div class="ov-step"><span>${names[i]}</span><b>${number(value)}</b><span>${i ? rate(value, reached[i - 1]) : "起點"}</span></div>
    <div class="ov-track"><i style="width:${100 * value / (reached[0] || 1)}%"></i></div></li>`).join("");
  return `<section class="card"><h3>${title}</h3>
    ${reached[0] ? `<ol class="ov-steps">${rows}</ol>
    <p>另有 ${number(bypass)} 次造訪已收到詢問，但收件前的步驟沒有完整紀錄。</p>
    ${largest ? `<p class="ov-advice">「${names[top]}」後有 ${number(largest)} 次造訪尚未接續「${names[top + 1]}」。${advice[top]}</p>` : ""}` :
      empty("還沒有可串接的造訪。")}</section>`;
}

function ranking(title: string, note: string, rows: [string, number][], limit = 8) {
  const max = rows[0]?.[1] || 1;
  const items = rows.slice(0, limit).map(([label, count]) => `<li><div><span>${text(label)}</span><b>${number(count)}</b></div>
    <div class="ov-track"><i style="width:${count * 100 / max}%"></i></div></li>`).join("");
  return `<section class="card"><h3>${title}</h3><p>${note}</p>
    ${items ? `<ol class="ov-rank">${items}</ol>` : empty("尚無符合條件的紀錄。")}</section>`;
}

function details(report: Report) {
  const days = report.current.daily.slice().reverse().map(d => `<tr><td>${d.day.slice(5).replace("-", "/")}</td>
    <td>${number(d.visitors)}</td><td>${number(d.inquiries)}</td><td>${number(d.customers)}</td><td>${money(d.revenue)}</td></tr>`).join("");
  return `<details class="card"><summary>每日明細與統計方式</summary>
    <p>以台北時間計算，含今天到目前時間。前期取相同天數，最後一天也只算到相同時間。每日訪客按瀏覽器去重，同一訪客跨日會重複，整期只算一次。</p>
    <p>LINE 一對一來訊及官網提問，依對話識別碼在各期去重，計於當期首次收件日。包含回訪。跨平台、跨對話無法辨識為同一人。按鈕與試用點擊不代表收到訊息或付款。</p>
    <p>付費客戶按已登記收款的成交對話計算，採用目前的成交狀態、收款日及金額。官網詢問取本期首次可串接對話的造訪，收款取付款前 90 天內第一筆可串接的詢問。來源優先看 UTM，其次是外部來源網站。</p>
    <p>造訪以瀏覽器和工作階段編號配對，依第一頁時間列入各期。只有瀏覽紀錄的舊資料仍列入訪客與瀏覽數。未啟用追蹤、移除識別碼或資料延遲都可能低估轉換。</p>
    <table><thead><tr><th>日期</th><th>訪客</th><th>詢問</th><th>付費客戶</th><th>收款</th></tr></thead><tbody>${days}</tbody></table></details>`;
}


const style = `<style>
.ov{display:grid;gap:16px;min-width:0;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.ov>* , .ov .card, .ov .ov-head>*{min-width:0}
.ov .card{margin:0}
.ov h2,.ov h3,.ov p,.ov ol{margin:0}
.ov h2{font-size:17px;letter-spacing:-.02em}
.ov h3{font-size:15px}
.ov p{color:var(--muted);font-size:13px;line-height:1.68}
.ov .card>p{margin-top:8px}
.ov .ov-note{margin-top:16px;font-size:12px}
.ov .ov-head,.ov .ov-mini,.ov .ov-links,.ov .ov-rank li>div:first-child{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.ov nav{display:flex;gap:2px;padding:3px;border-radius:14px;background:var(--fill);width:fit-content;max-width:100%;flex-wrap:wrap}
.ov nav a{padding:7px 12px;border-radius:11px;font-size:13px;font-weight:600;color:var(--muted)}
.ov nav a:hover{background:var(--card)}
.ov nav [aria-current=page],.ov nav [aria-current=page]:hover{background:var(--ink);color:#fff}
.ov a:focus-visible,.ov summary:focus-visible{outline:2px solid var(--orange);outline-offset:3px}
.ov .ov-links{justify-content:flex-start;gap:10px 20px;font-weight:600}
.ov .ov-kpis,.ov .ov-pair,.ov .ov-activity{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.ov .ov-kpis,.ov .ov-activity{grid-template-columns:repeat(4,minmax(0,1fr))}
.ov .ov-kpi{display:flex;flex-direction:column;gap:6px}
.ov .ov-kpi>span,.ov .ov-activity>div{color:var(--muted);font-size:13px}
.ov .ov-kpi strong{font-size:clamp(21px,2.05vw,32px);line-height:1.3;letter-spacing:-.04em}
.ov .ov-kpi strong.ov-small{font-size:20px}
.ov .ov-compare{font-size:12px;color:var(--muted);margin-bottom:10px}
.ov .ov-compare b{color:var(--ink);margin-right:5px}
.ov .ov-bars{display:flex;align-items:end;gap:1px;height:38px;margin-top:auto;border-bottom:1px solid var(--line-strong)}
.ov .ov-bars.ov-dense{gap:0}
.ov .ov-bars i{flex:1;max-width:100%;border-radius:3px 3px 0 0;background:var(--ink)}
.ov .ov-kpi:last-child .ov-bars i,.ov .ov-steps li:last-child i{background:var(--orange)}
.ov .ov-activity{margin-top:16px}
.ov .ov-activity b{display:block;color:var(--ink);font-size:19px}
.ov .ov-mini b{font-size:20px}
.ov .ov-rank,.ov .ov-steps{list-style:none;padding:0;margin-top:18px}
.ov .ov-rank li+li,.ov .ov-steps li+li{margin-top:14px}
.ov .ov-rank li>div:first-child{flex-wrap:nowrap}
.ov .ov-rank span{min-width:0;font-size:13px}
.ov .ov-step{display:grid;grid-template-columns:1fr auto 66px;align-items:center;font-size:13px;gap:6px}
.ov .ov-step span:last-child{color:var(--muted);text-align:right}
.ov .ov-track{margin-top:6px;height:6px;background:var(--fill);border-radius:6px}
.ov .ov-track i{display:block;border-radius:6px;background:var(--ink);height:100%}
.ov .ov-empty{padding:16px 0 4px}
.ov .ov-advice{padding:12px 14px;border-radius:12px;background:var(--orange-bg);color:#85320e}
.ov table{margin-top:14px;table-layout:fixed;font-size:13px}
.ov th,.ov td{display:table-cell;text-align:right;padding:11px 6px;white-space:normal}
.ov th{color:var(--muted);font-size:12px}
.ov th:first-child,.ov td:first-child{text-align:left;width:40%;padding-left:0}
.ov th:last-child,.ov td:last-child{width:21%;padding-right:0}
.ov td:last-child{font-weight:600}
.ov tr:last-child td{padding-bottom:0}
.ov summary{font-size:14px}
.ov .ov-heading p{margin-top:5px}
@media(max-width:1120px){
  .ov .ov-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ov .ov-kpi strong{font-size:25px}
}
@media(max-width:880px){
  .ov .ov-pair{grid-template-columns:minmax(0,1fr)}
  .ov .ov-activity{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-width:590px){
  .ov,.ov .ov-pair,.ov .ov-kpis{gap:10px}
  .ov .card{padding:16px}
  .ov .ov-kpi{padding:14px}
  .ov .ov-kpi strong{font-size:21px}
  .ov .ov-kpi:last-child strong{font-size:clamp(16px,4.7vw,22px)}
  .ov .ov-kpi strong.ov-small{font-size:15px}
  .ov .ov-compare b{display:block}
  .ov nav a{font-size:12px;padding:7px 9px}
  .ov h2{font-size:16px}
  .ov .ov-heading{padding:10px 2px 2px}
  .ov table,.ov thead,.ov tbody{display:block}
  .ov tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr)) minmax(0,1.2fr) minmax(0,2.3fr);gap:4px;padding:10px 0}
  .ov tbody tr{border-top:1px solid var(--line)}
  .ov table tr>:is(th,td):nth-child(n){display:block;width:auto;border:none;padding:0}
  .ov table td{font-size:12px}
  .ov tr>*:first-child:is(th,td){grid-column:1/-1;font-weight:600;font-size:13px}
  .ov tr>*:nth-child(2){text-align:left}
}
</style>`;

export async function overview(store: Store, now: number, params: URLSearchParams): Promise<string> {
  const span = periods(now, Number(params.get("days")));
  const by = dimensionKeys.find(key => key === params.get("by")) ?? "source";
  const since = new Date(span.previous - LOOKBACK - DAY).toISOString();
  const [hits, events, deals, inbox] = await Promise.all([
    store.listHits(since), store.activity.list(since), store.sales.list(),
    store.inboxSince(new Date(span.previous).toISOString())
  ]);
  const report = overviewReport({ hits, events, inbox, deals }, now, span.days);
  const c = report.current;
  const tabs = daysAllowed.map(d => `<a href="?days=${d}&amp;by=${by}"${d === span.days ? ' aria-current="page"' : ""}>${d} 天</a>`).join("");
  const start = date(span.start).replaceAll("-", "/");
  const end = date(span.end).replaceAll("-", "/");
  return `${style}<div class="ov">
    <div class="ov-head"><div><b>${start} – ${end}　${time(now)}</b>
      <p>台北時間 · 對照 ${date(span.previous)} 至 ${date(span.previousEnd)} 同一時間</p></div>
      <nav aria-label="統計期間">${tabs}</nav></div>
    ${hits.length >= 200000 || events.length >= 200000 ? '<p class="ov-advice">已達資料讀取上限，部分流量或來源可能不完整。</p>' : ""}
    <div class="ov-kpis">${metric(report, "visitors", "官網訪客")}${metric(report, "inquiries", "實際詢問對話")}
      ${metric(report, "customers", "付費客戶")}${metric(report, "revenue", "登記收款")}</div>
    <div class="ov-pair">
      <section class="card"><div class="ov-mini"><h2>收到的詢問</h2><b>${number(c.inquiries)} 筆</b></div>
        <p><a href="/backstage/oa">LINE ${number(c.line)} 筆</a>，其中 ${number(c.lineLinked)} 筆可對回官網，${number(c.line - c.lineLinked)} 筆直接來訊或來源不明。</p>
        <p><a href="/backstage/lulu">官網對話 ${number(c.web)} 筆</a>，其中 ${number(c.webLinked)} 筆可對回造訪。</p>
        <p class="ov-note">每段對話每期算一次，含舊客回訊。開啟草稿或點擊連結不算詢問。舊版 LINE 按鈕曾以一般訊息儲存，無法與手動輸入區分，過去的詢問數可能偏高。</p>
      </section>
      <section class="card"><div class="ov-mini"><h2>本期詢問後已收款</h2><b>${rate(c.converted, c.inquiries)}</b></div>
        <p>本期 ${number(c.inquiries)} 段詢問中，有 ${number(c.converted)} 段於詢問後在本期收款。另有 ${number(c.customers - c.converted)} 筆收款未對應本期較早的詢問。</p>
        <div class="ov-links actions"><a href="/backstage/queue#queue">待跟進訊息 →</a><a href="/backstage/sales?stage=open">洽談中客戶 →</a><a href="/backstage/sales?stage=won">核對收款 →</a></div>
      </section>
    </div>
    ${attribution(report, by)}
    <section class="card"><div class="ov-head"><h2>官網互動</h2><a href="/backstage/traffic">流量與搜尋字詞 →</a></div>
      <div class="ov-activity"><div>本期開始的造訪<b>${number(c.visits)}</b></div>
        <div>單頁停留滿 30 秒<b>${rate(c.engaged, c.visits)}</b></div>
        <div>頁面捲動達 75%<b>${rate(c.deep, c.visits)}</b></div>
        <div>已收到詢問<b>${rate(c.received, c.visits)}</b></div></div>
      <p class="ov-note">共 ${number(c.views)} 次瀏覽，其中 ${number(c.legacy)} 次沒有工作階段編號。以上比例以有編號且本期開始的造訪為分母，各項每次造訪最多算一次。</p>
    </section>
    <div class="ov-heading"><h2>從進站到實際收款</h2><p>依同一次造訪的事件順序計算。數字是造訪次數，百分比是完成上一步後接續本步的比率。訪客可直接詢問，不一定逐步操作。收款只列本期進站、依序完成且已歸因的造訪。</p></div>
    <div class="ov-pair">
      ${steps("LINE", ["進站", "開啟草稿", "點擊 LINE 連結", "LINE 確認收件", "已登記收款"], c.linePath,
        ["檢查主要入口頁上的諮詢按鈕是否好找。", "用手機試填草稿，確認內容與按鈕位置。", "核對 LINE 實際收件和草稿中的來源代碼。", "到客戶列表查看待跟進的對話及報價進度。"])}
      ${steps("官網 Lulu", ["進站", "開啟 Lulu", "送出提問", "官網確認收件", "已登記收款"], c.webPath,
        ["檢查常見問題旁是否有聯絡入口。", "試著從手機找到提問欄。", "檢查官網連線與收件夾。", "檢查收件夾，確認需要真人協助的問題是否已回覆。"])}
    </div>
    ${c.misses.length ? ranking("嘗試聯絡但未追蹤到收件", "每次造訪只列最後一次聯絡操作。先檢查這些頁面的手機連結與草稿，再對照收件夾。訪客可能已從其他管道聯絡。", c.misses, 5) : ""}
    <div class="ov-pair">${ranking("常見瀏覽路徑", "前 8 條路徑，連續同頁合併。超過五頁時省略中段。", c.paths)}
      ${ranking("最後瀏覽頁", "前 8 頁，依造訪次數排列。包含仍在瀏覽的訪客，無法確認是否已離站。", c.exits)}</div>
    <details class="card"><summary>各項互動的發生次數</summary>
      <p>每筆事件算一次，包含重複操作。停留和捲動可能依序觸發不同門檻。確認收件只列可追蹤事件。</p>
      ${c.events.length ? `<ol class="ov-rank">${c.events.map(([name, n]) =>
        `<li><div><span>${text(Object.hasOwn(labels, name) ? labels[name] : name)}</span><b>${number(n)}</b></div></li>`).join("")}</ol>` : empty("本期沒有互動紀錄。")}</details>
    ${details(report)}
  </div>`;
}

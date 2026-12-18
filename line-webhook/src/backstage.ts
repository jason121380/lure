// 後台 /backstage：看新詢問、標記已處理、勾選要推播新詢問的 LINE 群組、選 Lulu 的模型。
// 登入密碼是 Railway 的 BACKSTAGE_PASSWORD；沒設定時後台關閉（404）。
// 外觀照 luredash 的 design2：黑白灰外殼，品牌橙只用在未讀與警示。
import crypto from "node:crypto";
import { LULU_MODELS, luluModel } from "./lulu";
import { caseLabel, OA_CHAT, type Group } from "./notify";
import type { GscResult, GscRow } from "./gsc";
import type { CaseRow, Hit, Lead, LeadStatus, LuluTurn, OaMessage, Store } from "./store";

const COOKIE = "lure_bs";
const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const taipei = (iso: string) => new Date(iso).toLocaleString("zh-TW", { timeZone: "Asia/Taipei", hour12: false, month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });

type Notifier = { groups(): Promise<Group[]>; setTargets(ids: string[]): Promise<void>; test(): Promise<number> };

/** 左側選單。之後的頁面（Lulu 對話、LINE 對話、流量、客戶追蹤）做好再加進來。 */
const NAV = [
  { path: "/backstage", label: "詢問" },
  { path: "/backstage/lulu", label: "官網 AI 對話" },
  { path: "/backstage/oa", label: "LINE 對話" },
  { path: "/backstage/traffic", label: "流量" },
  { path: "/backstage/leads", label: "客戶追蹤" },
  { path: "/backstage/settings", label: "設定" },
];

export function createBackstage(opts: { password?: string; store: Store; notifier: Notifier; now?: () => number; gsc?: () => Promise<GscResult> }) {
  const { password, store, notifier } = opts;
  const now = opts.now ?? (() => Date.now());
  const token = password ? crypto.createHmac("sha256", password).update("lure-backstage").digest("hex") : "";
  const tries = new Map<string, number[]>();

  const authed = (req: Request) => {
    const m = new RegExp(`(?:^|;\\s*)${COOKIE}=([a-f0-9]{64})`).exec(req.headers.get("cookie") ?? "");
    return !!m && crypto.timingSafeEqual(Buffer.from(m[1]), Buffer.from(token));
  };
  const html = (body: string, status = 200, headers: Record<string, string> = {}) =>
    new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-frame-options": "DENY", "referrer-policy": "no-referrer", ...headers } });
  const back = (to = "/backstage", msg = "", headers: Record<string, string> = {}) =>
    new Response(null, { status: 303, headers: { location: to + (msg ? "?msg=" + encodeURIComponent(msg) : ""), ...headers } });

  return async function backstage(req: Request): Promise<Response> {
    if (!password) return new Response("Not found", { status: 404 });
    const url = new URL(req.url);
    const p = url.pathname.replace(/\/+$/, "") || "/backstage";

    if (p === "/backstage/login" && req.method === "POST") {
      const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
      const recent = (tries.get(ip) ?? []).filter((t) => now() - t < 10 * 60_000);
      if (recent.length >= 10) return html(login("嘗試太多次，請 10 分鐘後再試。"), 429);
      const form = await req.formData();
      const given = Buffer.from(crypto.createHmac("sha256", String(form.get("password") ?? "")).update("lure-backstage").digest("hex"));
      if (!crypto.timingSafeEqual(given, Buffer.from(token))) {
        recent.push(now()); tries.set(ip, recent);
        return html(login("密碼不正確。"), 401);
      }
      return back("/backstage", "", { "set-cookie": `${COOKIE}=${token}; Path=/backstage; HttpOnly; Secure; SameSite=Strict; Max-Age=${30 * 86400}` });
    }
    if (!authed(req)) return html(login(), 200);

    if (req.method === "POST") {
      if (p === "/backstage/logout") return back("/backstage", "", { "set-cookie": `${COOKIE}=; Path=/backstage; HttpOnly; Secure; SameSite=Strict; Max-Age=0` });
      if (p === "/backstage/groups") {
        await notifier.setTargets((await req.formData()).getAll("notify").map(String));
        return back("/backstage/settings", "已儲存推播群組。");
      }
      if (p === "/backstage/lulu-model") {
        const want = String((await req.formData()).get("model") ?? "");
        if (luluModel(want) !== want) return back("/backstage/settings", "沒有這個模型。");
        await store.setSetting("lulu_model", want);
        return back("/backstage/settings", "Lulu 改用 " + LULU_MODELS.find((m) => m.id === want)!.name + "。");
      }
      if (p === "/backstage/test") {
        const sent = await notifier.test().catch(() => 0);
        return back("/backstage/settings", sent ? `已傳送測試通知到 ${sent} 個群組。` : "沒有傳出測試通知：請先勾選推播群組並儲存。");
      }
      const lead = /^\/backstage\/leads\/(f_[0-9a-f]{20})$/.exec(p);
      if (lead) {
        const f = await req.formData();
        const status = String(f.get("status") ?? "") as LeadStatus;
        const follow = String(f.get("follow_up") ?? "");
        await store.saveLead({
          friend_code: lead[1],
          status: status in LEAD_STATUS ? status : "new",
          note: String(f.get("note") ?? "").slice(0, 1000),
          follow_up: /^\d{4}-\d{2}-\d{2}$/.test(follow) ? follow : null,
        });
        return back("/backstage/leads", "已儲存。");
      }
      const m = /^\/backstage\/cases\/(\d+)$/.exec(p);
      if (m) {
        const status = String((await req.formData()).get("status")) === "done" ? "done" : "open";
        await store.setCaseStatus(Number(m[1]), status);
        return back();
      }
      return new Response("Not found", { status: 404 });
    }

    const msg = url.searchParams.get("msg") ?? "";
    const cases = await store.listCases(200);
    const open = cases.filter((c) => c.status === "open").length;
    if (p === "/backstage") return html(shell(p, open, "詢問", msg, inquiries(cases, now())));
    if (p === "/backstage/lulu") return html(shell(p, open, "官網 AI 對話", msg, luluPage(await store.listLuluTurns(3000), now())));
    const conv = /^\/backstage\/lulu\/([A-Za-z0-9-]{8,80})$/.exec(p);
    if (conv) {
      const turns = await store.luluConversation(conv[1]);
      if (!turns.length) return new Response("Not found", { status: 404 });
      return html(shell(p, open, "官網 AI 對話", msg, luluConversation(turns)));
    }
    if (p === "/backstage/leads") return html(shell(p, open, "客戶追蹤", msg, leadsPage(await store.listCases(2000), await store.listLeads(), now())));
    if (p === "/backstage/traffic") return html(shell(p, open, "流量", msg, trafficPage(await store.listHits(new Date(now() - 30 * 86400_000).toISOString()), now(), gscSection(opts.gsc ? await opts.gsc() : { ok: false, reason: "not_configured" }))));
    if (p === "/backstage/oa") return html(shell(p, open, "LINE 對話", msg, oaPage(await store.listOaMessages(5000), now())));
    const thread = /^\/backstage\/oa\/(f_[0-9a-f]{20}|C[0-9a-f]{32})$/.exec(p);
    if (thread) {
      const ms = await store.oaThread(thread[1]);
      if (!ms.length) return new Response("Not found", { status: 404 });
      return html(shell(p, open, "LINE 對話", msg, oaThread(ms)));
    }
    if (p === "/backstage/settings") {
      const [groups, model] = await Promise.all([notifier.groups(), store.getSetting("lulu_model")]);
      return html(shell(p, open, "設定", msg, settings(groups, luluModel(model))));
    }
    return new Response("Not found", { status: 404 });
  };
}

function login(error = "") {
  return doc("登入", `<main class="login"><div class="card"><div class="brand">${LOGO}</div>
  ${error ? `<p class="msg err">${esc(error)}</p>` : ""}
  <form method="post" action="/backstage/login"><label>密碼<input type="password" name="password" autocomplete="current-password" required autofocus></label><button class="btn primary">登入</button></form></div></main>`);
}

const LOGO = `<img src="https://www.lure.com.tw/assets/lure-ai.svg" alt="lure.ai" width="72" height="20"><span>後台</span>`;

/** 共用外殼：桌機左側欄，手機上方 ≡ 打開同一個側欄（不用 JavaScript）。 */
function shell(active: string, open: number, title: string, msg: string, body: string) {
  const nav = NAV.map((n) => `<a class="nav-item${n.path === active || (n.path !== "/backstage" && active.startsWith(n.path + "/")) ? " on" : ""}" href="${n.path}">${n.label}${n.path === "/backstage" && open ? `<span class="count"><i></i>${open}</span>` : ""}</a>`).join("");
  return doc(title, `<input type="checkbox" id="drawer" hidden>
<aside class="side"><div class="brand">${LOGO}</div><nav>${nav}</nav>
  <form method="post" action="/backstage/logout"><button class="nav-item">登出</button></form></aside>
<label for="drawer" class="scrim"></label>
<main class="content"><header class="top"><label for="drawer" class="menu" aria-label="選單">≡</label><h1 class="page-title">${esc(title)}</h1></header>
${msg ? `<p class="msg">${esc(msg)}</p>` : ""}${body}</main>`);
}

function inquiries(cases: CaseRow[], now: number) {
  const open = cases.filter((c) => c.status === "open");
  const week = cases.filter((c) => now - Date.parse(c.created_at) < 7 * 86400_000).length;
  const rows = (list: CaseRow[]) => list.map((c) => `<tr class="${c.status}">
      <td>#${c.id}</td><td>${esc(taipei(c.created_at))}</td><td>${esc(caseLabel(c))}${c.pinged_at ? ` <span class="tag warn">再次催促 ${esc(taipei(c.pinged_at))}${(c.pings ?? 0) > 1 ? `（${c.pings} 次）` : ""}</span>` : ""}</td>
      <td>${esc(c.display_name ?? "—")}</td><td>${esc(c.summary?.source ?? (c.summary?.category ? "健檢：" + c.summary.category : "LINE"))}</td>
      <td class="act"><form method="post" action="/backstage/cases/${c.id}"><input type="hidden" name="status" value="${c.status === "open" ? "done" : "open"}">
      <button class="btn sm${c.status === "open" ? " primary" : ""}">${c.status === "open" ? "標記已處理" : "重新打開"}</button></form></td></tr>`).join("");
  const table = (list: CaseRow[]) => `<div class="table"><table><thead><tr><th>編號</th><th>時間</th><th>類型</th><th>顧客</th><th>來源</th><th></th></tr></thead><tbody>${rows(list)}</tbody></table></div>`;
  return `<div class="stats">
    <div class="card stat"><span>待處理</span><b>${open.length}</b></div>
    <div class="card stat"><span>最近 7 天新詢問</span><b>${week}</b></div>
    <div class="card stat"><span>已處理</span><b>${cases.length - open.length}</b></div></div>
  <section class="card"><h2>待處理 ${open.length} 件</h2>${open.length ? table(open) : `<p class="muted">目前沒有待處理的詢問。</p>`}
    <p class="note">回覆顧客請到 <a href="${OA_CHAT}" target="_blank" rel="noopener">LINE 官方帳號聊天</a>。</p></section>
  <details class="card"><summary>已處理（最近 ${cases.length - open.length} 件）</summary>${table(cases.filter((c) => c.status !== "open"))}</details>`;
}

const RESULT: Record<string, string> = { ok: "已回答", refusal: "拒答", error: "連線錯誤", no_knowledge: "讀不到知識檔" };
const short = (s: string, n: number) => (s.length > n ? s.slice(0, n) + "…" : s);

/** Lulu 對話：統計、常見問題、答不出來的問題、最近的對話。 */
function luluPage(turns: LuluTurn[], now: number) {
  const week = turns.filter((t) => now - Date.parse(t.created_at) < 7 * 86400_000);
  const failed = turns.filter((t) => t.result !== "ok");
  const convs = new Map<string, LuluTurn[]>();
  for (const t of turns) (convs.get(t.conversation) ?? convs.set(t.conversation, []).get(t.conversation)!).push(t);
  const freq = new Map<string, number>();
  for (const t of turns) { const k = t.question.trim().replace(/[？?！!。.\s]+$/u, ""); freq.set(k, (freq.get(k) ?? 0) + 1); }
  const top = [...freq].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const list = [...convs.values()].slice(0, 100).map((ts) => {
    const first = ts[ts.length - 1], last = ts[0];
    return `<tr><td>${esc(taipei(last.created_at))}</td><td><a href="/backstage/lulu/${esc(first.conversation)}">${esc(short(first.question, 60))}</a></td>
      <td>${ts.length}</td><td>${esc(first.page ?? "—")}</td><td>${ts.some((t) => t.result !== "ok") ? `<span class="tag warn">有未回答</span>` : ""}</td></tr>`;
  }).join("");
  return `<div class="stats">
    <div class="card stat"><span>最近 7 天對話</span><b>${new Set(week.map((t) => t.conversation)).size}</b></div>
    <div class="card stat"><span>最近 7 天問題</span><b>${week.length}</b></div>
    <div class="card stat"><span>沒有正常回答</span><b>${failed.length}</b></div></div>
  ${turns.length ? "" : `<p class="msg">還沒有對話紀錄。訪客在官網右下角問 Lulu 之後，會出現在這裡。</p>`}
  ${top.length ? `<section class="card"><h2>常見問題</h2><div class="table"><table><thead><tr><th>問題</th><th>次數</th></tr></thead><tbody>
    ${top.map(([q, n]) => `<tr><td>${esc(short(q, 80))}</td><td>${n}</td></tr>`).join("")}</tbody></table></div></section>` : ""}
  ${failed.length ? `<section class="card"><h2>沒有正常回答的問題</h2><p class="muted">Lulu 拒答或連線錯誤的問題。常出現的話，可以補進官網內容（lulu.txt 會跟著更新）。</p><div class="table"><table><thead><tr><th>時間</th><th>問題</th><th>原因</th></tr></thead><tbody>
    ${failed.slice(0, 20).map((t) => `<tr><td>${esc(taipei(t.created_at))}</td><td><a href="/backstage/lulu/${esc(t.conversation)}">${esc(short(t.question, 80))}</a></td><td>${esc(RESULT[t.result] ?? t.result)}</td></tr>`).join("")}</tbody></table></div></section>` : ""}
  ${list ? `<section class="card"><h2>最近的對話</h2><div class="table"><table><thead><tr><th>最後時間</th><th>第一個問題</th><th>問題數</th><th>頁面</th><th></th></tr></thead><tbody>${list}</tbody></table></div></section>` : ""}`;
}

function luluConversation(turns: LuluTurn[]) {
  const first = turns[0];
  return `<p class="muted"><a href="/backstage/lulu">← 所有對話</a>　開始於 ${esc(taipei(first.created_at))}　頁面：${esc(first.page ?? "—")}</p>
  <section class="card chat">${turns.map((t) => `<div class="bubble user">${esc(t.question)}</div>
    <div class="bubble bot">${esc(t.answer)}<small>${esc(taipei(t.created_at))}・${esc(RESULT[t.result] ?? t.result)}${t.model ? "・" + esc(t.model) : ""}</small></div>`).join("")}</section>`;
}

const LEAD_STATUS: Record<LeadStatus, string> = { new: "新進", contacting: "聯繫中", won: "成交", lost: "流失" };

/** 客戶追蹤：每位詢問過的顧客一列。要跟進（跟進日已到、還沒成交或流失）的排最前面。 */
function leadsPage(cases: CaseRow[], leads: Lead[], now: number) {
  const today = dayOf(now);
  const byCode = new Map<string, CaseRow[]>();
  for (const c of cases) (byCode.get(c.friend_code) ?? byCode.set(c.friend_code, []).get(c.friend_code)!).push(c);
  const saved = new Map(leads.map((l) => [l.friend_code, l]));
  const rows = [...byCode].map(([code, cs]) => ({ code, cs, lead: saved.get(code) ?? { friend_code: code, status: "new" as LeadStatus, note: "", follow_up: null, updated_at: "" } }));
  const active = (r: (typeof rows)[number]) => r.lead.status === "new" || r.lead.status === "contacting";
  const due = (r: (typeof rows)[number]) => active(r) && !!r.lead.follow_up && r.lead.follow_up <= today;
  rows.sort((a, b) => Number(due(b)) - Number(due(a)) || Number(active(b)) - Number(active(a)) || Date.parse(b.cs[0].created_at) - Date.parse(a.cs[0].created_at));
  const count = (s: LeadStatus) => rows.filter((r) => r.lead.status === s).length;
  const row = (r: (typeof rows)[number]) => {
    const name = r.cs.find((c) => c.display_name)?.display_name ?? "（沒有名稱）";
    return `<tr${due(r) ? ` class="due"` : ""}><td><a href="/backstage/oa/${esc(r.code)}">${esc(name)}</a>${due(r) ? ` <span class="tag warn">今天要跟進</span>` : ""}</td>
      <td>${esc(caseLabel(r.cs[0]))}<small class="sub">${esc(taipei(r.cs[0].created_at))}${r.cs.length > 1 ? `・共 ${r.cs.length} 筆詢問` : ""}</small></td>
      <td colspan="3"><form method="post" action="/backstage/leads/${esc(r.code)}" class="lead">
        <select name="status">${(Object.keys(LEAD_STATUS) as LeadStatus[]).map((s) => `<option value="${s}"${s === r.lead.status ? " selected" : ""}>${LEAD_STATUS[s]}</option>`).join("")}</select>
        <input type="date" name="follow_up" value="${esc(r.lead.follow_up ?? "")}" aria-label="跟進日">
        <input name="note" value="${esc(r.lead.note)}" placeholder="備註" maxlength="1000" aria-label="備註">
        <button class="btn sm">儲存</button></form></td></tr>`;
  };
  return `<div class="stats">
    <div class="card stat"><span>今天要跟進</span><b>${rows.filter(due).length}</b></div>
    ${(Object.keys(LEAD_STATUS) as LeadStatus[]).map((s) => `<div class="card stat"><span>${LEAD_STATUS[s]}</span><b>${count(s)}</b></div>`).join("")}</div>
  ${rows.length ? `<section class="card"><h2>客戶</h2><div class="table"><table><thead><tr><th>顧客</th><th>最近的詢問</th><th>狀態・跟進日・備註</th></tr></thead><tbody>${rows.map(row).join("")}</tbody></table></div>
    <p class="note">在 LINE 詢問過的顧客都會列在這裡。點名字看 LINE 對話；改完按「儲存」。</p></section>`
  : `<p class="msg">還沒有客戶。顧客在 LINE 詢問之後，會出現在這裡。</p>`}`;
}

/** 台北時間的日期（YYYY-MM-DD）。 */
const dayOf = (t: number) => new Date(t + 8 * 3600_000).toISOString().slice(0, 10);
const DEVICE: Record<string, string> = { mobile: "手機", desktop: "電腦", tablet: "平板" };

/** 依 key 統計瀏覽數和訪客數，瀏覽多的在前。 */
function rank(hs: Hit[], key: (h: Hit) => string | null, n = 15): [string, number, number][] {
  const m = new Map<string, { views: number; people: Set<string> }>();
  for (const h of hs) {
    const k = key(h);
    if (k === null) continue;
    const e = m.get(k) ?? m.set(k, { views: 0, people: new Set() }).get(k)!;
    e.views++; e.people.add(h.visitor);
  }
  return [...m].map(([k, e]): [string, number, number] => [k, e.views, e.people.size]).sort((a, b) => b[1] - a[1]).slice(0, n);
}

function rankTable(title: string, head: string, rows: [string, number, number][], note = "") {
  return `<section class="card"><h2>${title}</h2>${note ? `<p class="muted">${note}</p>` : ""}${rows.length ? `<div class="table"><table><thead><tr><th>${head}</th><th>瀏覽</th><th>訪客</th></tr></thead><tbody>
    ${rows.map(([k, v, p]) => `<tr><td>${esc(k)}</td><td>${v}</td><td>${p}</td></tr>`).join("")}</tbody></table></div>` : `<p class="muted">還沒有資料。</p>`}</section>`;
}

function trafficPage(hs: Hit[], now: number, gsc = "") {
  const today = dayOf(now);
  const week = hs.filter((h) => now - Date.parse(h.created_at) < 7 * 86400_000);
  const days: [string, number][] = [];
  for (let i = 29; i >= 0; i--) days.push([dayOf(now - i * 86400_000), 0]);
  const idx = new Map(days.map(([d], i) => [d, i]));
  for (const h of hs) { const i = idx.get(dayOf(Date.parse(h.created_at))); if (i !== undefined) days[i][1]++; }
  const max = Math.max(1, ...days.map(([, n]) => n));
  const source = (h: Hit) => h.utm_source ?? h.referrer ?? "直接進站";
  return `<div class="stats">
    <div class="card stat"><span>今天瀏覽</span><b>${hs.filter((h) => dayOf(Date.parse(h.created_at)) === today).length}</b></div>
    <div class="card stat"><span>最近 7 天瀏覽</span><b>${week.length}</b></div>
    <div class="card stat"><span>最近 7 天訪客</span><b>${new Set(week.map((h) => h.visitor)).size}</b></div>
    <div class="card stat"><span>最近 30 天訪客</span><b>${new Set(hs.map((h) => h.visitor)).size}</b></div></div>
  <section class="card"><h2>每日瀏覽（最近 30 天）</h2><div class="bars">${days.map(([d, n]) => `<div class="bar" title="${d.slice(5).replace("-", "/")}：${n}"><i style="height:${Math.round((n / max) * 100)}%"></i></div>`).join("")}</div>
    <div class="bars-axis"><span>${days[0][0].slice(5).replace("-", "/")}</span><span>今天</span></div></section>
  ${rankTable("熱門頁面（最近 30 天）", "頁面", rank(hs, (h) => h.page))}
  ${rankTable("來源（最近 30 天）", "來源", rank(hs, source), "有 UTM 的用 utm_source，沒有的用來源網站，都沒有的算「直接進站」。")}
  ${rankTable("廣告活動（最近 30 天）", "utm_campaign", rank(hs, (h) => h.utm_campaign))}
  ${rankTable("裝置（最近 30 天）", "裝置", rank(hs, (h) => DEVICE[h.device] ?? h.device))}
  ${gsc}
  <p class="note">訪客＝同一個瀏覽器（存在訪客的瀏覽器，清除資料或換裝置會算成新訪客）。不記錄 IP。機器人不計。</p>`;
}

function gscTable(head: string, rows: GscRow[], label: (k: string) => string = (k) => k) {
  if (!rows.length) return `<p class="muted">這段期間沒有資料。</p>`;
  return `<div class="table"><table><thead><tr><th>${head}</th><th>點擊</th><th>曝光</th><th>點擊率</th><th>平均排名</th></tr></thead><tbody>
    ${rows.map((r) => `<tr><td>${esc(label(r.key))}</td><td>${r.clicks}</td><td>${r.impressions}</td><td>${(r.ctr * 100).toFixed(1)}%</td><td>${r.position.toFixed(1)}</td></tr>`).join("")}</tbody></table></div>`;
}

function gscSection(g: GscResult) {
  if (!g.ok && g.reason === "not_configured") return `<section class="card"><h2>Google 搜尋關鍵字</h2>
    <p class="msg warn">還沒接上 Google Search Console。</p>
    <ol class="steps"><li>在 Google Cloud Console 開一個專案，啟用「Google Search Console API」。</li>
    <li>建立服務帳號，新增 JSON 金鑰並下載。</li>
    <li>到 Search Console 的「設定 → 使用者和權限」，把服務帳號的 email 加成使用者（「受限」權限就夠）。</li>
    <li>在 Railway 的 backstage 服務新增變數 <code>GSC_CREDENTIALS</code>，值是整個 JSON 檔的內容。資源不是網域資源的話，再加 <code>GSC_SITE</code>（例如 <code>https://www.lure.com.tw/</code>）。</li></ol></section>`;
  if (!g.ok) return `<section class="card"><h2>Google 搜尋關鍵字</h2><p class="msg err">讀不到 Search Console 的資料：${esc(g.detail ?? "")}。請確認服務帳號已加進 Search Console，而且 API 已啟用。5 分鐘後會再試一次。</p></section>`;
  const d = g.data;
  const path = (u: string) => { try { return new URL(u).pathname; } catch { return u; } };
  return `<section class="card"><h2>Google 搜尋關鍵字（${esc(d.start.slice(5).replace("-", "/"))}–${esc(d.end.slice(5).replace("-", "/"))}）</h2>
    <p class="muted">來自 Google Search Console（${esc(d.site)}）。資料大約晚 2 天，每小時更新一次。</p>${gscTable("關鍵字", d.queries)}</section>
  <section class="card"><h2>從 Google 搜尋進來的頁面</h2>${gscTable("頁面", d.pages, path)}</section>`;
}

function oaPage(ms: OaMessage[], now: number) {
  const week = ms.filter((m) => now - Date.parse(m.created_at) < 7 * 86400_000);
  const isGroup = (m: OaMessage) => m.friend_code.startsWith("C");
  const byCode = new Map<string, OaMessage[]>();
  for (const m of ms) (byCode.get(m.friend_code) ?? byCode.set(m.friend_code, []).get(m.friend_code)!).push(m);
  const people = new Map([...byCode].filter(([, xs]) => !isGroup(xs[0])));
  const groupRows = [...byCode.values()].filter((xs) => isGroup(xs[0])).map((xs) =>
    `<tr><td>${esc(taipei(xs[0].created_at))}</td><td><a href="/backstage/oa/${esc(xs[0].friend_code)}">${esc(xs.find((m) => m.name)?.name ?? "（讀不到群組名稱）")}</a></td>
      <td>${esc(short(xs[0].text, 60))}</td><td>${xs.length}</td></tr>`).join("");
  week.splice(0, week.length, ...week.filter((m) => !isGroup(m)));
  const list = [...people.values()].slice(0, 200).map((xs) => {
    const last = xs[0], lastIn = xs.find((m) => m.direction === "in");
    return `<tr><td>${esc(taipei(last.created_at))}</td><td><a href="/backstage/oa/${esc(last.friend_code)}">${esc(xs.find((m) => m.name)?.name ?? "（沒有名稱）")}</a></td>
      <td>${esc(short(lastIn?.text ?? "", 60))}</td><td>${xs.filter((m) => m.direction === "in").length}</td></tr>`;
  }).join("");
  return `<div class="stats">
    <div class="card stat"><span>最近 7 天對話的顧客</span><b>${new Set(week.map((m) => m.friend_code)).size}</b></div>
    <div class="card stat"><span>最近 7 天顧客訊息</span><b>${week.filter((m) => m.direction === "in").length}</b></div>
    <div class="card stat"><span>所有顧客</span><b>${people.size}</b></div></div>
  ${list ? `<section class="card"><h2>最近的對話</h2><div class="table"><table><thead><tr><th>最後時間</th><th>顧客</th><th>顧客最後說</th><th>訊息數</th></tr></thead><tbody>${list}</tbody></table></div>
    <p class="note">這裡只有官方帳號自動回覆的對話。真人在 <a href="${OA_CHAT}" target="_blank" rel="noopener">LINE 官方帳號聊天</a> 回的訊息不會出現在這裡。</p></section>`
  : `<p class="msg">還沒有對話紀錄。顧客傳訊息給官方帳號（@622mpcjb）之後，會出現在這裡。</p>`}
  <section class="card"><h2>官方帳號加入的群組</h2>
  ${groupRows ? `<div class="table"><table><thead><tr><th>最後時間</th><th>群組</th><th>最後一則</th><th>訊息數</th></tr></thead><tbody>${groupRows}</tbody></table></div>`
    : `<p class="muted">還沒有群組訊息。官方帳號加入群組後，群組裡的文字訊息會出現在這裡。</p>`}</section>`;
}

function oaThread(ms: OaMessage[]) {
  return `<p class="muted"><a href="/backstage/oa">← 所有對話</a>　${esc(ms.find((m) => m.name)?.name ?? "（沒有名稱）")}　<a href="${OA_CHAT}" target="_blank" rel="noopener">到 LINE 官方帳號聊天回覆</a></p>
  <section class="card chat">${ms.map((m) => `<div class="bubble ${m.direction === "in" ? "user" : "bot"}">${esc(m.text)}<small>${esc(taipei(m.created_at))}</small></div>`).join("")}</section>`;
}

function settings(groups: Group[], model: string) {
  return `<section class="card"><h2>新詢問通知</h2>
    <p class="muted">勾選要收到新詢問的群組，再按「儲存」。官方帳號（@622mpcjb）加入的群組都會列在這裡。</p>
    ${groups.length ? `<form method="post" action="/backstage/groups"><ul class="choices">${groups.map((g) => `<li><label><input type="checkbox" name="notify" value="${esc(g.id)}"${g.notify ? " checked" : ""}>
      <span>${esc(g.name ?? "（讀不到群組名稱）")}</span><small>加入：${esc(taipei(g.joined))}</small></label></li>`).join("")}</ul>
    <div class="actions"><button class="btn primary">儲存</button></div></form>
    ${groups.some((g) => g.notify) ? `<form method="post" action="/backstage/test" class="actions"><button class="btn">傳測試通知</button></form>` : ""}`
    : `<p class="msg warn">還沒有群組。把官方帳號（@622mpcjb）邀進群組後，重新整理這一頁。</p>`}
    <p class="note">沒看到某個群組？官方帳號早就在群組裡的話，在那個群組傳一則訊息，再重新整理這一頁。<br>每則通知都會用掉官方帳號的每月訊息額度（依群組人數計算）。</p>
  </section>
  <section class="card"><h2>Lulu 模型</h2>
    <p class="muted">官網右下角 Lulu 回答訪客時用的 Claude 模型。改了之後，下一個問題就生效。</p>
    <form method="post" action="/backstage/lulu-model"><ul class="choices">${LULU_MODELS.map((m) => `<li><label><input type="radio" name="model" value="${esc(m.id)}"${m.id === model ? " checked" : ""}>
      <span>${esc(m.name)}</span><small>${esc(m.note)}</small></label></li>`).join("")}</ul>
    <div class="actions"><button class="btn primary">儲存</button></div></form>
  </section>`;
}

function doc(title: string, body: string) {
  return `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex">
<title>${esc(title)}｜lure 後台</title><style>
:root{--ink:#0d0d0d;--ink-hover:#303030;--muted:#5d5d5d;--gray:#6b6b6b;--faint:#a3a3a3;--page:#f7f7f7;--card:#fff;--line:#efefef;--line-strong:#e3e3e3;--fill:#f2f2f2;--soft:#f6f6f6;--active:#ececec;
  --orange:#ff6b2c;--orange-bg:#fff5f0;--orange-border:#ffe8d9;--ring:0 0 0 1px rgba(0,0,0,.035),0 1px 3px rgba(0,0,0,.03);--shadow-md:0 8px 32px rgba(0,0,0,.10)}
*{box-sizing:border-box}
body{margin:0;font:14px/1.5 -apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI","Noto Sans TC",sans-serif;-webkit-font-smoothing:antialiased;background:var(--page);color:var(--ink)}
a{color:#c2410c;text-decoration:none}
.side{position:fixed;inset:0 auto 0 0;width:200px;background:var(--card);border-right:1px solid var(--line);padding:20px 12px;display:flex;flex-direction:column;gap:2px;z-index:20}
.brand{display:flex;align-items:center;gap:8px;padding:4px 10px 16px}.brand img{height:20px;width:auto;display:block}.brand span{font-size:13px;color:#6b6b6b;font-weight:600}
.side nav{display:flex;flex-direction:column;gap:2px;flex:1}
.nav-item{display:flex;align-items:center;gap:8px;width:100%;padding:8px 10px;border-radius:10px;font:500 13px/1.4 inherit;color:var(--muted);text-decoration:none;background:none;border:0;cursor:pointer;text-align:left}
.nav-item:hover{background:var(--soft);color:var(--ink)}.nav-item.on{background:var(--active);color:var(--ink);font-weight:600}
.count{margin-left:auto;display:inline-flex;align-items:center;gap:5px;color:var(--gray);font-size:12px;font-variant-numeric:tabular-nums}
.count i{width:6px;height:6px;border-radius:50%;background:var(--orange)}
.content{margin-left:200px;padding:40px 48px;max-width:1400px}
.top{display:flex;align-items:center;gap:12px;margin-bottom:20px}
.menu{display:none;width:40px;height:40px;border-radius:9999px;background:var(--card);box-shadow:var(--ring);place-items:center;font-size:20px;cursor:pointer}
.page-title{font-size:24px;font-weight:700;line-height:1.2;letter-spacing:-.02em;margin:0}
.card{background:var(--card);border-radius:20px;box-shadow:var(--ring);padding:20px 22px;margin-bottom:16px}
h2{font-size:15px;font-weight:700;margin:0 0 10px}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:16px}.bars{display:flex;align-items:flex-end;gap:3px;height:140px;margin-top:12px}.bar{flex:1;height:100%;display:flex;align-items:flex-end}.bar i{display:block;width:100%;min-height:2px;background:#0d0d0d;border-radius:4px 4px 0 0}.lead{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.lead select,.lead input{font:inherit;font-size:13px;padding:6px 10px;border:1px solid var(--line);border-radius:10px;background:var(--card)}.lead input[name=note]{flex:1;min-width:140px}small.sub{display:block;color:#8a8a8a;font-size:12px}tr.due td{background:var(--orange-bg)}.steps{margin:8px 0 0;padding-left:20px;line-height:1.9;font-size:13px}code{font:12px ui-monospace,Menlo,monospace;background:#f2f2f2;padding:1px 5px;border-radius:6px}.bars-axis{display:flex;justify-content:space-between;font-size:12px;color:#8a8a8a;margin-top:6px}
.stat{margin:0;display:flex;flex-direction:column;gap:4px}.stat span{color:var(--gray);font-size:12px}.stat b{font-size:26px;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.btn{font:600 13px/1 inherit;padding:9px 16px;border-radius:9999px;border:0;background:var(--fill);color:var(--ink);cursor:pointer;transition:transform .1s}
.btn:active{transform:scale(.97)}.btn.sm{font-size:12px;padding:7px 12px}
.btn.primary{background:var(--ink);color:#fff}.btn.primary:hover{background:var(--ink-hover)}
.actions{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 0}
.msg{background:var(--card);box-shadow:var(--ring);border-radius:14px;padding:11px 14px;margin:0 0 16px}
.msg.err,.msg.warn{background:var(--orange-bg);box-shadow:0 0 0 1px var(--orange-border)}
.muted{color:var(--muted);margin:0 0 8px}.note{color:var(--gray);font-size:12px;margin:12px 0 0}
.choices{list-style:none;padding:0;margin:8px 0 0;display:grid;gap:6px}
.choices label{display:flex;align-items:center;gap:10px;padding:11px 14px;border-radius:14px;background:var(--soft);cursor:pointer}
.choices input{width:17px;height:17px;margin:0;accent-color:var(--ink);flex:none}.choices span{font-weight:600}.choices small{color:var(--faint);margin-left:auto;font-size:12px;text-align:right}
.table{overflow-x:auto}table{width:100%;border-collapse:collapse;font-size:12px}
th{font-size:11px;font-weight:600;color:var(--faint);text-align:left;padding:8px 8px;white-space:nowrap}
td{padding:10px 8px;border-top:1px solid var(--line);vertical-align:middle}tr:hover td{background:var(--soft)}
td.act,td:nth-child(4){white-space:nowrap}td.act{text-align:right}tr.done td{color:var(--gray)}
summary{cursor:pointer;font-weight:700;font-size:15px}details[open] summary{margin-bottom:10px}
.login{display:grid;place-items:center;min-height:100vh;padding:16px}.login .card{width:min(360px,100%)}.login form{display:grid;gap:14px;margin-top:16px}
label input:not([type=checkbox]):not([type=radio]){font:inherit;display:block;width:100%;margin-top:6px;padding:10px 12px;border:1px solid var(--line-strong);border-radius:10px;background:var(--card)}
.scrim{display:none}
.tag{display:inline-block;font-size:11px;font-weight:600;padding:2px 8px;border-radius:9999px;background:var(--fill);color:var(--muted)}.tag.warn{background:var(--orange-bg);color:#b07a50}
.chat{display:flex;flex-direction:column;gap:10px}
.bubble{max-width:80%;padding:10px 14px;border-radius:16px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px}
.bubble.user{align-self:flex-end;background:var(--ink);color:#fff;border-bottom-right-radius:5px}
.bubble.bot{align-self:flex-start;background:var(--fill);border-bottom-left-radius:5px}
.bubble small{display:block;margin-top:6px;color:var(--faint);font-size:11px}
@media(max-width:768px){
  .side{transform:translateX(-100%);transition:transform .2s;width:260px;box-shadow:var(--shadow-md)}
  #drawer:checked~.side{transform:none}#drawer:checked~.scrim{display:block;position:fixed;inset:0;background:rgba(0,0,0,.2);z-index:10}
  .content{margin-left:0;padding:calc(env(safe-area-inset-top) + .75rem) 16px 24px}
  .menu{display:grid}.page-title{font-size:28px}
  .stats{grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:8px}.stat{padding:14px}.stat b{font-size:20px}
  td:nth-child(1),th:nth-child(1),td:nth-child(5),th:nth-child(5){display:none}
}
</style></head><body>${body}</body></html>`;
}

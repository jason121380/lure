// 後台 /backstage：看新詢問、標記已處理、勾選要推播新詢問的 LINE 群組、選 Lulu 的模型。
// 登入密碼是 Railway 的 BACKSTAGE_PASSWORD；沒設定時後台關閉（404）。
// 外觀照 luredash 的 design2：黑白灰外殼，品牌橙只用在未讀與警示。
import crypto from "node:crypto";
import { LULU_MODELS, luluModel } from "./lulu";
import { caseLabel, OA_CHAT, type Group } from "./notify";
import type { GscResult, GscRow } from "./gsc";
import type { CaseRow, Hit, LuluTurn, OaMessage, Store } from "./store";
import type { LineApi } from "./handler";

const COOKIE = "lure_bs";
const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const taipei = (iso: string) => new Date(iso).toLocaleString("zh-TW", { timeZone: "Asia/Taipei", hour12: false, month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });

type Notifier = { groups(): Promise<Group[]>; setTargets(ids: string[]): Promise<void>; test(): Promise<number> };

/** 左側選單。also：同一個選單項目底下的其他頁面（收件夾的兩個分頁）。 */
const NAV: { path: string; label: string; also?: string[] }[] = [
  { path: "/backstage", label: "潛在客戶" },
  { path: "/backstage/oa", label: "收件夾", also: ["/backstage/lulu"] },
  { path: "/backstage/traffic", label: "官網流量" },
  { path: "/backstage/settings", label: "後台設定" },
];
/** 收件夾的分頁：LINE（官方帳號）和官網 AI（Lulu）。 */
const tabs = (on: "oa" | "lulu") => `<nav class="tabs" aria-label="收件夾分頁"><a class="tab${on === "oa" ? " on" : ""}" href="/backstage/oa">LINE</a><a class="tab${on === "lulu" ? " on" : ""}" href="/backstage/lulu">官網 AI</a></nav>`;

export function createBackstage(opts: { password?: string; store: Store; notifier: Notifier; now?: () => number; gsc?: () => Promise<GscResult>; line?: Pick<LineApi, "push" | "quota"> }) {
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
      const r = /^\/backstage\/oa\/(f_[0-9a-f]{20}|C[0-9a-f]{32})\/reply$/.exec(p);
      if (r) {
        const code = r[1];
        const to = `/backstage/oa/${code}`;
        const text = String((await req.formData()).get("text") ?? "").trim();
        if (!text) return back(to, "沒有輸入內容。");
        if (text.length > 2000) return back(to, "訊息太長，最多 2000 字。");
        const target = code.startsWith("C") ? code : await store.contactUserId(code);
        if (!target || !opts.line) return back(to, "這位顧客還不能從後台回覆，請到 LINE 官方帳號聊天回覆。");
        try { await opts.line.push(target, [{ type: "text", text }]); }
        catch { return back(to, "LINE 沒有送出（可能是本月訊息則數用完），請到 LINE 官方帳號聊天回覆。"); }
        const name = (await store.oaThread(code)).reverse().find((m) => m.name)?.name ?? null;
        await store.addOaMessage({ friend_code: code, name, direction: "out", text: "［真人］" + text });
        return back(to, "已送出。");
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
    if (p === "/backstage") return html(shell(p, open, "潛在客戶", msg, inquiries(cases, now())));
    const conv = p === "/backstage/lulu" ? null : /^\/backstage\/lulu\/([A-Za-z0-9-]{8,80})$/.exec(p);
    if (p === "/backstage/lulu" || conv) {
      const all = await store.listLuluTurns(3000);
      const id = conv?.[1] ?? all[0]?.conversation ?? null;
      const turns = id ? await store.luluConversation(id) : [];
      if (conv && !turns.length) return new Response("Not found", { status: 404 });
      return html(shell(p, open, "收件夾", msg, tabs("lulu") + luluInbox(all, id, turns, !!conv)));
    }
    if (p === "/backstage/traffic") return html(shell(p, open, "官網流量", msg, trafficPage(await store.listHits(new Date(now() - 30 * 86400_000).toISOString()), now(), gscSection(opts.gsc ? await opts.gsc() : { ok: false, reason: "not_configured" }))));
    const thread = p === "/backstage/oa" ? null : /^\/backstage\/oa\/(f_[0-9a-f]{20}|C[0-9a-f]{32})$/.exec(p);
    if (p === "/backstage/oa" || thread) {
      const all = await store.listOaMessages(5000);
      // 沒選對話時，桌機右邊打開最新的一段；手機只顯示列表。
      const code = thread?.[1] ?? all[0]?.friend_code ?? null;
      const ms = code ? await store.oaThread(code) : [];
      if (thread && !ms.length) return new Response("Not found", { status: 404 });
      const canReply = !!code && !!opts.line && (code.startsWith("C") || !!(await store.contactUserId(code)));
      const quota = canReply ? await opts.line!.quota?.().catch(() => null) ?? null : null;
      return html(shell(p, open, "收件夾", msg, tabs("oa") + oaInbox(all, code, ms, !!thread, { canReply, quota })));
    }
    if (p === "/backstage/settings") {
      const [groups, model] = await Promise.all([notifier.groups(), store.getSetting("lulu_model")]);
      return html(shell(p, open, "後台設定", msg, settings(groups, luluModel(model))));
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
  const nav = NAV.map((n) => `<a class="nav-item${[n.path, ...(n.also ?? [])].some((x) => x === active || (x !== "/backstage" && active.startsWith(x + "/"))) ? " on" : ""}" href="${n.path}">${n.label}${n.path === "/backstage" && open ? `<span class="count"><i></i>${open}</span>` : ""}</a>`).join("");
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
      <td>#${c.id}</td><td>${esc(taipei(c.created_at))}</td><td>${esc(caseLabel(c))}${c.pinged_at ? ` <span class="tag">重複送出 ${c.pings ?? 1} 次・最後 ${esc(taipei(c.pinged_at))}</span>` : ""}</td>
      <td>${esc(c.display_name ?? "—")}</td><td>${esc(c.summary?.source ?? (c.summary?.category ? "健檢：" + c.summary.category : "LINE"))}</td>
      <td class="act">${/^f_[0-9a-f]{20}$/.test(c.friend_code) ? `<a class="btn sm" href="/backstage/oa/${c.friend_code}">看對話</a>` : ""}<form method="post" action="/backstage/cases/${c.id}"><input type="hidden" name="status" value="${c.status === "open" ? "done" : "open"}">
      <button class="btn sm${c.status === "open" ? " primary" : ""}">${c.status === "open" ? "標記已處理" : "重新打開"}</button></form></td></tr>`).join("");
  const table = (list: CaseRow[]) => `<div class="table"><table><thead><tr><th>編號</th><th>時間</th><th>類型</th><th>顧客</th><th>來源</th><th></th></tr></thead><tbody>${rows(list)}</tbody></table></div>`;
  return `<div class="stats">
    <div class="card stat"><span>待處理</span><b>${open.length}</b></div>
    <div class="card stat"><span>最近 7 天新詢問</span><b>${week}</b></div>
    <div class="card stat"><span>已處理</span><b>${cases.length - open.length}</b></div></div>
  <section class="card"><h2>待處理 ${open.length} 件</h2>${open.length ? table(open) : `<p class="muted">目前沒有待處理的詢問。</p>`}
    <p class="note">按「看對話」可以在收件夾看完整對話並直接回覆；也可以到 <a href="${OA_CHAT}" target="_blank" rel="noopener">LINE 官方帳號聊天</a> 回覆。</p></section>
  <details class="card"><summary>已處理（最近 ${cases.length - open.length} 件）</summary>${table(cases.filter((c) => c.status !== "open"))}</details>`;
}

const RESULT: Record<string, string> = { ok: "已回答", refusal: "拒答", error: "連線錯誤", no_knowledge: "讀不到知識檔" };
const short = (s: string, n: number) => (s.length > n ? s.slice(0, n) + "…" : s);

/** 收件夾外殼：左邊列表、右邊對話。手機上沒選對話只看列表，選了只看對話（← 回列表）。 */
/** 頁面路徑給人看的名字："/" 是首頁。 */
const pageName = (p: string | null | undefined) => (!p ? "—" : p === "/" ? "首頁" : p);

function inbox(items: string, pane: string, picked: boolean) {
  return `<div class="inbox${picked ? " picked" : ""}"><nav class="card convs">${items}</nav><section class="card pane">${pane}</section></div>`;
}
const convItem = (href: string, on: boolean, title: string, time: string, last: string, tag = "") =>
  `<a class="conv${on ? " on" : ""}" href="${href}"><span class="conv-top"><b>${esc(title)}</b>${tag}<time>${esc(time)}</time></span><span class="conv-last">${esc(last)}</span></a>`;

/** 官網 AI 對話收件夾：左邊每段對話（第一個問題），右邊整段問答；下面是常見問題。 */
function luluInbox(all: LuluTurn[], selected: string | null, turns: LuluTurn[], picked: boolean) {
  if (!all.length) return `<p class="msg">還沒有對話紀錄。訪客在官網右下角問 Lulu 之後，會出現在這裡。</p>`;
  const convs = new Map<string, LuluTurn[]>();
  for (const t of all) (convs.get(t.conversation) ?? convs.set(t.conversation, []).get(t.conversation)!).push(t);
  const items = [...convs].slice(0, 300).map(([id, ts]) => convItem("/backstage/lulu/" + id, id === selected, short(ts[ts.length - 1].question, 30),
    taipei(ts[0].created_at), `${pageName(ts[0].page)}・${ts.length} 個問題`, ts.some((t) => t.result !== "ok") ? `<span class="tag warn">有未回答</span>` : "")).join("");
  const pane = turns.length ? `<header class="pane-head"><a class="back" href="/backstage/lulu">←</a><b>${esc(short(turns[0].question, 40))}</b><span class="muted">頁面：${esc(pageName(turns[0].page))}</span></header>
    <div class="chat">${turns.map((t) => `<div class="bubble user">${esc(t.question)}</div>
      <div class="bubble bot">${esc(t.answer)}<small>${esc(taipei(t.created_at))}・${esc(RESULT[t.result] ?? t.result)}${t.model ? "・" + esc(t.model) : ""}</small></div>`).join("")}</div>`
    : `<p class="muted">選一段對話。</p>`;
  const freq = new Map<string, number>();
  for (const t of all) { const k = t.question.trim().replace(/[？?！!。.\s]+$/u, ""); freq.set(k, (freq.get(k) ?? 0) + 1); }
  const top = [...freq].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 10);
  return inbox(items, pane, picked) + (top.length ? `<section class="card"><h2>常見問題</h2><div class="table"><table><thead><tr><th>問題</th><th>次數</th></tr></thead><tbody>
    ${top.map(([q, n]) => `<tr><td>${esc(short(q, 80))}</td><td>${n}</td></tr>`).join("")}</tbody></table></div><p class="note">標「有未回答」的對話，Lulu 拒答或連線錯誤。常出現的話，可以補進官網內容（lulu.txt 會跟著更新）。</p></section>` : "");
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

/** LINE 對話收件夾：左邊是顧客和群組（最新的在上），右邊是選到的對話。 */
function oaInbox(all: OaMessage[], selected: string | null, thread: OaMessage[], picked: boolean, r: { canReply: boolean; quota: { limit: number | null; used: number } | null } = { canReply: false, quota: null }) {
  const byCode = new Map<string, OaMessage[]>();
  for (const m of all) (byCode.get(m.friend_code) ?? byCode.set(m.friend_code, []).get(m.friend_code)!).push(m);
  const isGroup = (code: string) => code.startsWith("C");
  const nameOf = (xs: OaMessage[]) => xs.find((m) => m.name)?.name ?? (isGroup(xs[0].friend_code) ? "（讀不到群組名稱）" : "（沒有名稱）");
  const items = [...byCode].slice(0, 300).map(([code, xs]) => convItem("/backstage/oa/" + code, code === selected, nameOf(xs), taipei(xs[0].created_at),
    (xs[0].direction === "out" ? "官方帳號：" : "") + short(xs[0].text.replace(/\s+/g, " "), 40), isGroup(code) ? `<span class="tag">群組</span>` : "")).join("");
  const name = thread.length ? nameOf(thread.slice().reverse()) : "";
  const pane = thread.length ? `<header class="pane-head"><a class="back" href="/backstage/oa">←</a><b>${esc(name)}</b>
      ${isGroup(thread[0].friend_code) ? "" : `<a class="btn sm" href="${OA_CHAT}" target="_blank" rel="noopener">到 LINE 官方帳號聊天回覆</a>`}</header>
    <div class="chat">${thread.map((m) => `<div class="bubble ${m.direction === "in" ? "bot" : "user"}">${esc(m.text)}<small>${esc(taipei(m.created_at))}</small></div>`).join("")}</div>
    ${replyBox(thread[0].friend_code, r.canReply, r.quota)}`
    : `<p class="muted">選一段對話。</p>`;
  if (!items) return `<p class="msg">還沒有對話紀錄。顧客傳訊息給官方帳號（@622mpcjb）之後，會出現在這裡。</p>`;
  return inbox(items, pane, picked) + ``;
}

/** 後台回覆框：用 LINE 推播送出，每則都算進官方帳號本月的訊息則數。 */
function replyBox(code: string, canReply: boolean, quota: { limit: number | null; used: number } | null) {
  if (!canReply) return `<p class="note">這位顧客還不能從後台回覆：回覆框上線後，顧客再傳一次訊息就可以。現在請到 LINE 官方帳號聊天回覆。</p>`;
  const q = quota ? `本月訊息已用 ${quota.used.toLocaleString("en-US")}${quota.limit === null ? "（沒有上限）" : `／${quota.limit.toLocaleString("en-US")} 則`}。` : "";
  return `<form class="reply" method="post" action="/backstage/oa/${code}/reply">
    <textarea name="text" rows="3" maxlength="2000" required placeholder="輸入要回覆的訊息"></textarea>
    <div class="reply-foot"><small>從官方帳號推播送出，每則會用掉 1 則本月訊息額度。${q}</small><button class="btn primary">送出</button></div>
  </form>`;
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
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:16px}.bars{display:flex;align-items:flex-end;gap:3px;height:140px;margin-top:12px}.bar{flex:1;height:100%;display:flex;align-items:flex-end}.bar i{display:block;width:100%;min-height:2px;background:#0d0d0d;border-radius:4px 4px 0 0}.tabs{display:flex;gap:4px;margin-bottom:12px}.tab{padding:7px 16px;border-radius:9999px;font-size:13px;font-weight:600;color:var(--muted);background:var(--card);box-shadow:var(--ring)}.tab:hover{color:var(--ink)}.tab.on{background:var(--ink);color:#fff}.inbox{display:grid;grid-template-columns:300px 1fr;gap:12px;align-items:start}.convs{padding:14px 10px 10px;max-height:calc(100vh - 160px);overflow:auto}.conv{display:block;padding:10px 12px;border-radius:12px;color:var(--ink)}.conv:hover{background:var(--soft)}.conv.on{background:var(--active)}.conv-top{display:flex;gap:6px;align-items:center}.conv-top .tag{white-space:nowrap;flex-shrink:0}.conv-top b{font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.conv-top time{margin-left:auto;font-size:11px;color:#8a8a8a;white-space:nowrap}.conv-last{display:block;font-size:12px;color:#6b6b6b;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pane{min-height:60vh;max-height:calc(100vh - 160px);overflow:auto}.pane-head{display:flex;align-items:center;gap:10px;margin-bottom:14px}.pane-head .btn{margin-left:auto}.pane-head .muted{margin:0}.pane-head .back{display:none;color:var(--ink)}.steps{margin:8px 0 0;padding-left:20px;line-height:1.9;font-size:13px}code{font:12px ui-monospace,Menlo,monospace;background:#f2f2f2;padding:1px 5px;border-radius:6px}.bars-axis{display:flex;justify-content:space-between;font-size:12px;color:#8a8a8a;margin-top:6px}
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
td.act,td:nth-child(4){white-space:nowrap}td.act{text-align:right}td.act form{display:inline-block;margin-left:6px}tr.done td{color:var(--gray)}
summary{cursor:pointer;font-weight:700;font-size:15px}details[open] summary{margin-bottom:10px}
.login{display:grid;place-items:center;min-height:100vh;padding:16px}.login .card{width:min(360px,100%)}.login form{display:grid;gap:14px;margin-top:16px}
label input:not([type=checkbox]):not([type=radio]){font:inherit;display:block;width:100%;margin-top:6px;padding:10px 12px;border:1px solid var(--line-strong);border-radius:10px;background:var(--card)}
.scrim{display:none}
.tag{display:inline-block;font-size:11px;font-weight:600;padding:2px 8px;border-radius:9999px;background:var(--fill);color:var(--muted)}.tag.warn{background:var(--orange-bg);color:#b07a50}
.chat{display:flex;flex-direction:column;gap:10px}.reply{position:sticky;bottom:-20px;margin:16px 0 -20px;background:var(--card);border-top:1px solid var(--line,#eee);padding:14px 0 20px}.reply textarea{width:100%;box-sizing:border-box;font:inherit;font-size:14px;padding:10px 12px;border-radius:12px;border:1px solid #ddd;resize:vertical}.reply-foot{display:flex;align-items:center;gap:12px;margin-top:8px}.reply-foot small{color:#8a8a8a;font-size:12px}.reply-foot .btn{margin-left:auto;flex-shrink:0}
.bubble{max-width:80%;padding:10px 14px;border-radius:16px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px}
.bubble.user{align-self:flex-end;background:var(--ink);color:#fff;border-bottom-right-radius:5px}
.bubble.bot{align-self:flex-start;background:var(--fill);border-bottom-left-radius:5px}
.bubble small{display:block;margin-top:6px;color:var(--faint);font-size:11px}
@media(max-width:768px){
  .inbox{grid-template-columns:1fr}.inbox .pane{display:none}.inbox.picked .pane{display:block}.inbox.picked .convs{display:none}.pane-head .back{display:inline}.convs,.pane{max-height:none}
  .side{transform:translateX(-100%);transition:transform .2s;width:260px;box-shadow:var(--shadow-md)}
  #drawer:checked~.side{transform:none}#drawer:checked~.scrim{display:block;position:fixed;inset:0;background:rgba(0,0,0,.2);z-index:10}
  .content{margin-left:0;padding:calc(env(safe-area-inset-top) + .75rem) 16px 24px}
  .menu{display:grid}.page-title{font-size:28px}
  .stats{grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:8px}.stat{padding:14px}.stat b{font-size:20px}
  td:nth-child(1),th:nth-child(1),td:nth-child(5),th:nth-child(5){display:none}
}
</style></head><body>${body}</body></html>`;
}

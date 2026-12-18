// 後台 /backstage：看新詢問、標記已處理、勾選要推播新詢問的 LINE 群組。
// 登入密碼是 Railway 的 BACKSTAGE_PASSWORD；沒設定時後台關閉（404）。
import crypto from "node:crypto";
import { LULU_MODELS, luluModel } from "./lulu";
import { caseLabel, type Group } from "./notify";
import type { CaseRow, Store } from "./store";

const COOKIE = "lure_bs";
const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const taipei = (iso: string) => new Date(iso).toLocaleString("zh-TW", { timeZone: "Asia/Taipei", hour12: false, month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });

type Notifier = { groups(): Promise<Group[]>; setTargets(ids: string[]): Promise<void>; test(): Promise<number> };

export function createBackstage(opts: { password?: string; store: Store; notifier: Notifier; now?: () => number }) {
  const { password, store, notifier } = opts;
  const now = opts.now ?? (() => Date.now());
  const token = password ? crypto.createHmac("sha256", password).update("lure-backstage").digest("hex") : "";
  const tries = new Map<string, number[]>();

  const authed = (req: Request) => {
    const m = new RegExp(`(?:^|;\\s*)${COOKIE}=([a-f0-9]{64})`).exec(req.headers.get("cookie") ?? "");
    return !!m && crypto.timingSafeEqual(Buffer.from(m[1]), Buffer.from(token));
  };
  const html = (body: string, status = 200, headers: Record<string, string> = {}) =>
    new Response(page(body), { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-frame-options": "DENY", "referrer-policy": "no-referrer", ...headers } });
  const back = (msg = "", headers: Record<string, string> = {}) =>
    new Response(null, { status: 303, headers: { location: "/backstage" + (msg ? "?msg=" + encodeURIComponent(msg) : ""), ...headers } });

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
      return back("", { "set-cookie": `${COOKIE}=${token}; Path=/backstage; HttpOnly; Secure; SameSite=Strict; Max-Age=${30 * 86400}` });
    }
    if (!authed(req)) return html(login(), 200);

    if (req.method === "POST") {
      if (p === "/backstage/logout") return back("", { "set-cookie": `${COOKIE}=; Path=/backstage; HttpOnly; Secure; SameSite=Strict; Max-Age=0` });
      if (p === "/backstage/groups") {
        await notifier.setTargets((await req.formData()).getAll("notify").map(String));
        return back("已儲存推播群組。");
      }
      if (p === "/backstage/lulu-model") {
        const want = String((await req.formData()).get("model") ?? "");
        if (luluModel(want) !== want) return back("沒有這個模型。");
        await store.setSetting("lulu_model", want);
        return back("Lulu 改用 " + LULU_MODELS.find((m) => m.id === want)!.name + "。");
      }
      if (p === "/backstage/test") {
        const sent = await notifier.test().catch(() => 0);
        return back(sent ? `已傳送測試通知到 ${sent} 個群組。` : "沒有傳出測試通知：請先勾選推播群組並儲存。");
      }
      const m = /^\/backstage\/cases\/(\d+)$/.exec(p);
      if (m) {
        const status = String((await req.formData()).get("status")) === "done" ? "done" : "open";
        await store.setCaseStatus(Number(m[1]), status);
        return back();
      }
      return new Response("Not found", { status: 404 });
    }
    if (p !== "/backstage") return new Response("Not found", { status: 404 });
    const [cases, groups, model] = await Promise.all([store.listCases(200), notifier.groups(), store.getSetting("lulu_model")]);
    return html(dashboard(cases, groups, luluModel(model), url.searchParams.get("msg") ?? ""));
  };
}

function login(error = "") {
  return `<main class="login"><h1>lure 後台</h1>${error ? `<p class="msg err">${esc(error)}</p>` : ""}
  <form method="post" action="/backstage/login"><label>密碼<input type="password" name="password" autocomplete="current-password" required autofocus></label><button>登入</button></form></main>`;
}

function dashboard(cases: CaseRow[], groups: Group[], model: string, msg: string) {
  const open = cases.filter((c) => c.status === "open");
  const rows = (list: CaseRow[]) => list.map((c) => `<tr class="${c.status}">
      <td>#${c.id}</td><td>${esc(taipei(c.created_at))}</td><td>${esc(caseLabel(c))}</td>
      <td>${esc(c.display_name ?? "—")}</td><td>${esc(c.summary?.source ?? (c.summary?.category ? "健檢：" + c.summary.category : "LINE"))}</td>
      <td><form method="post" action="/backstage/cases/${c.id}"><input type="hidden" name="status" value="${c.status === "open" ? "done" : "open"}">
      <button class="${c.status === "open" ? "primary" : ""}">${c.status === "open" ? "標記已處理" : "重新打開"}</button></form></td></tr>`).join("");
  return `<header><h1>lure 後台</h1><form method="post" action="/backstage/logout"><button>登出</button></form></header>
  ${msg ? `<p class="msg">${esc(msg)}</p>` : ""}
  <section><h2>新詢問通知</h2>
    <p>勾選要收到新詢問的群組，再按「儲存」。官方帳號（@622mpcjb）加入的群組都會列在這裡。</p>
    ${groups.length ? `<form method="post" action="/backstage/groups"><ul class="groups">${groups.map((g) => `<li><label><input type="checkbox" name="notify" value="${esc(g.id)}"${g.notify ? " checked" : ""}>
      <span>${esc(g.name ?? "（讀不到群組名稱）")}</span><small>加入：${esc(taipei(g.joined))}</small></label></li>`).join("")}</ul>
    <div class="actions"><button class="primary">儲存</button></div></form>
    ${groups.some((g) => g.notify) ? `<form method="post" action="/backstage/test"><button>傳測試通知</button></form>` : ""}`
    : "<p>⚠️ 還沒有群組。把官方帳號（@622mpcjb）邀進群組後，重新整理這一頁。</p>"}
    <p class="note">沒看到某個群組？官方帳號早就在群組裡的話，在那個群組傳一則訊息，再重新整理這一頁。</p>
    <p class="note">每則通知都會用掉官方帳號的每月訊息額度（依群組人數計算）。回覆顧客請到 <a href="https://chat.line.biz/" target="_blank" rel="noopener">LINE 官方帳號聊天</a>。</p>
  </section>
  <section><h2>Lulu 模型</h2>
    <p>官網右下角 Lulu 回答訪客時用的 Claude 模型。改了之後，下一個問題就生效。</p>
    <form method="post" action="/backstage/lulu-model"><ul class="groups">${LULU_MODELS.map((m) => `<li><label><input type="radio" name="model" value="${esc(m.id)}"${m.id === model ? " checked" : ""}>
      <span>${esc(m.name)}</span><small>${esc(m.note)}</small></label></li>`).join("")}</ul>
    <div class="actions"><button class="primary">儲存</button></div></form>
  </section>
  <section><h2>待處理 ${open.length} 件</h2>
    ${open.length ? `<table><thead><tr><th>編號</th><th>時間</th><th>類型</th><th>顧客</th><th>來源</th><th></th></tr></thead><tbody>${rows(open)}</tbody></table>` : "<p>目前沒有待處理的詢問。</p>"}
  </section>
  <details><summary>已處理（最近 ${cases.length - open.length} 件）</summary><table><tbody>${rows(cases.filter((c) => c.status !== "open"))}</tbody></table></details>`;
}

function page(body: string) {
  return `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>lure 後台</title><style>
body{margin:0;font:15px/1.6 system-ui,-apple-system,"PingFang TC","Noto Sans TC",sans-serif;background:#fafaf9;color:#151515}
body>*{max-width:960px;margin-inline:auto;padding-inline:20px}
header{display:flex;justify-content:space-between;align-items:center;padding-block:18px}
h1{font-size:22px;margin:0}h2{font-size:17px;margin:0 0 8px}
section,details{background:#fff;border:1px solid #e8e8e6;border-radius:16px;padding:18px 20px;margin-bottom:16px}
button{font:inherit;padding:7px 14px;border-radius:20px;border:1px solid #d6d6d3;background:#fff;cursor:pointer}
button.primary{background:#151515;color:#fff;border-color:#151515}
.actions{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
.msg{background:#fff4eb;border:1px solid #ffc89c;border-radius:12px;padding:10px 14px}.msg.err{background:#fff0f0;border-color:#f5b5b5}
.note{color:#666;font-size:13px}
.groups{list-style:none;padding:0;margin:8px 0;display:grid;gap:6px}
.groups label{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid #e8e8e6;border-radius:12px;cursor:pointer}
.groups input{width:18px;height:18px;margin:0;padding:0;display:inline-block;flex:none}.groups span{font-weight:600}.groups small{color:#888;margin-left:auto}
table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:9px 6px;border-top:1px solid #eee;vertical-align:middle}th{font-size:13px;color:#666;border-top:0}
tr.done{color:#888}summary{cursor:pointer;font-weight:600}
.login{max-width:360px;padding-top:12vh}.login form{display:grid;gap:12px}
input{font:inherit;display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:10px 12px;border:1px solid #d6d6d3;border-radius:12px}
@media(max-width:640px){td:nth-child(1),th:nth-child(1),td:nth-child(5),th:nth-child(5){display:none}}
</style></head><body>${body}</body></html>`;
}

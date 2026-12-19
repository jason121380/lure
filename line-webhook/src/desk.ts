import type { Store } from "./store";
import type { Pending } from "./intake";
import { dealForm, isSalesThread } from "./sales";
import { labels } from "./overview";

const esc = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
const fmt = new Intl.DateTimeFormat("zh-TW", { timeZone: "Asia/Taipei", hour12: false, month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
const time = (ts: string) => fmt.format(new Date(ts));

/** The id is the latest incoming message visible at render time. New messages must remain pending. */
export function queue(pending: Pending[]) {
  const list = pending.filter(row => isSalesThread(row.thread)).sort((a, b) =>
    Number(a.auto) - Number(b.auto) || b.created_at.localeCompare(a.created_at));
  const count = list.filter(r => !r.auto).length;
  return `<section class="card queue" id="queue">
    <div class="queue-head"><h2>待跟進的對話 <span>${list.length}</span></h2><a href="/backstage/sales">成交追蹤 →</a></div>
    <p class="muted">${list.length ? `待人工確認 ${count} 段，Lulu 已回答 ${list.length - count} 段。回覆或標記看過後會移出，客人再留言會重新出現。` : "目前沒有需要跟進的新訊息。"}</p>
    <div class="queue-rows">${list.map(m => {
      const web = m.thread.startsWith("lulu/");
      const channel = web ? "官網" : "LINE";
      return `<div class="queue-row"><a href="/backstage/${m.thread}">
        <span class="tag${m.auto ? "" : " warn"}">${channel} · ${m.auto ? "AI 已回" : "待確認"}</span>
        <b>${esc(m.name || (web ? "訪客" : "顧客"))}</b><time>${time(m.created_at)}</time>
        <span class="queue-text">${esc(m.text.slice(0, 140))}</span></a>
        <form method="post" action="/backstage/ack/${m.thread}"><input type="hidden" name="id" value="${m.id}"><button class="btn sm">已看過</button></form></div>`;
    }).join("")}</div>
    <p class="note">只列個人對話。若已從 LINE 官方帳號管理介面回覆，請手動標記看過。下方 LINE 案件另行結案。</p>
  </section>`;
}

export async function threadPanel(store: Store, thread: string) {
  if (!isSalesThread(thread)) return "";
  const [deal, events] = await Promise.all([store.sales.get(thread), store.activity.forThread(thread)]);
  return dealForm(thread, deal) + `<details class="journey"><summary>諮詢前的瀏覽紀錄 <span>${events.length ? `${events.length} 筆` : "未連結"}</span></summary>
    ${events.length ? `<ol>${events.map(a => {
      const label = a.event === "page_view" ? "瀏覽" : Object.hasOwn(labels, a.event) ? labels[a.event] : a.event;
      const fields = [a.product, a.plan, a.source].filter(Boolean);
      return `<li><time>${time(a.created_at)}</time><div><b>${esc(label)}</b> ${esc(a.page)}${fields.length ? `<small>${esc(fields.join(" · "))}</small>` : ""}</div></li>`;
    }).join("")}</ol>` : "<p>尚無可對應的造訪。客人可能從其他管道聯繫，或沒有附上諮詢編號。</p>"}
  </details>`;
}

export const deskStyle = `
.queue-head,.queue-row,.journey summary{display:flex;align-items:center;gap:10px;justify-content:space-between}
.queue-head{margin-bottom:8px}.queue-head h2{margin:0}.queue-head h2 span{font-variant-numeric:tabular-nums;color:var(--muted);padding-left:4px}
.queue .muted,.queue-head a{font-size:13px}.queue-rows{max-height:min(360px,45dvh);overflow-y:auto}
.queue-row{border-top:1px solid var(--line)}.queue-row a{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:3px 8px;padding:12px 0;flex:1;color:var(--ink);min-width:0}
.queue-row a:hover b{text-decoration:underline}.queue-row b,.queue-text{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.queue-text{grid-column:1/-1;color:var(--muted);font-size:13px}
.queue-row time,.journey time,.journey small{font-size:12px;color:var(--muted)}.queue-row .tag.warn{color:#9b3a0b}
.journey{background:var(--card);border-bottom:1px solid var(--line);flex:none}
.journey summary{font-size:13px;padding:10px 18px;min-height:42px}.journey summary::-webkit-details-marker{display:none}
.journey summary span{font-weight:500;color:var(--muted);margin-left:auto}.journey summary:after{content:"＋";font-size:16px}.journey[open] summary:after{content:"−"}
.journey ol,.journey p{margin:0;list-style:none;padding:0 18px 12px;max-height:28vh;overflow:auto;font-size:13px}
.journey li{display:flex;gap:12px;align-items:baseline;overflow-wrap:anywhere;padding:7px 0;border-top:1px solid var(--line)}
.journey li time{white-space:nowrap}.journey small{display:block}
.ibx-head b,.ibx-head .muted{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.ibx-head .btn{flex:none}
.ibx-chat .ibx-foot textarea{min-width:0;width:100%}.ibx-chat .ibx-foot small{color:var(--muted)}.ibx-chat .day span{color:#454545}
.ibx-chat:has(.sale-entry[open],.journey[open]){overflow:auto}.ibx-chat:has(.sale-entry[open],.journey[open]) .ibx-body{min-height:100px}
.live-link{margin-left:auto;font-size:13px;font-weight:600;color:var(--muted)}.live-link.new{color:#9b3a0b;padding:7px 12px;border-radius:20px;background:var(--orange-bg)}
@media(max-width:768px){.ibx-chat .ibx-head{padding:12px}.ibx-chat .ibx-foot{padding:10px 12px}.ibx-chat .ibx-head .btn{max-width:45%;text-align:center}.queue-row .tag{font-size:10px}.queue-row time{font-size:11px}.queue.card{padding:16px}.content .top:has(.new) .page-title{font-size:21px}}
`;

// Poll only while visible. Never reload or replace the reply box or unsaved deal form.
// Only an explicit, pinned thread may receive an in-place transcript update.
export function liveInbox(pulse: string) {
  return `<script>(()=>{
    const signal=document.querySelector('.live-link'), menu=document.querySelector('.menu'), drawer=document.querySelector('#drawer');
    const setDrawer=()=>menu.setAttribute('aria-expanded',String(drawer.checked));
    drawer.addEventListener('change',setDrawer);
    menu.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();drawer.checked=!drawer.checked;setDrawer()}});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drawer.checked){drawer.checked=false;setDrawer();menu.focus()}});
    const title=document.title;
    let seen=${JSON.stringify(pulse).replaceAll("<","\\u003c")},busy=false;
    async function update(){
      if(document.hidden||busy)return;
      busy=true;
      try{
        const res=await fetch('/backstage/pulse',{cache:'no-store',signal:AbortSignal.timeout(8000)});
        if(!res.ok||!res.headers.get('content-type')?.includes('application/json'))throw Error();
        const {version}=await res.json();
        if(seen===version){if(!signal.classList.contains('new'))signal.textContent='查看待跟進';return}
        signal.textContent='有新訊息 · 查看';signal.classList.add('new');document.title='● '+title;
        const pinned=document.querySelector('.ibx.picked .ibx-body'), queue=document.querySelector('#queue');
        if(pinned||queue){
          const r=await fetch(location.pathname+location.search,{cache:'no-store',signal:AbortSignal.timeout(10000)});
          if(!r.ok)throw Error();
          const doc=new DOMParser().parseFromString(await r.text(),'text/html');
          const current=pinned||queue, fresh=doc.querySelector(pinned?'.ibx.picked .ibx-body':'#queue');
          if(!fresh)throw Error();
          const scroller=pinned||queue.querySelector('.queue-rows'), offset=scroller.scrollTop;
          if(queue&&queue.contains(document.activeElement))return;
          current.replaceChildren(...fresh.childNodes);
          (pinned||queue.querySelector('.queue-rows')).scrollTop=offset;
          if(pinned){
            const id=document.querySelector('.ibx-foot input[name="seen"]'), next=doc.querySelector('.ibx-foot input[name="seen"]');
            if(id&&next&&Math.abs(offset)<40)id.value=next.value;
          }
        }
        seen=version;
      }catch{signal.textContent='更新中斷 · 查看'}finally{busy=false}
    }
    setInterval(update,10000);document.addEventListener('visibilitychange',update);
  })()</script>`;
}

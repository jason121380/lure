import type { Hit } from "./store";
import { periods } from "./overview";

const DAY = 86_400_000;
const format = (n: number) => n.toLocaleString("en-US");

export function trafficSummary(hits: Hit[], now: number) {
  const { start, days } = periods(now, 30);
  const buckets = Array.from({ length: days }, (_, i) => {
    // Each bucket starts at Taipei midnight. Noon is safely within the same UTC date.
    const date = new Date(start + (i + 0.5) * DAY);
    return { date: date.toISOString().slice(0, 10), weekday: "日一二三四五六"[date.getUTCDay()], views: 0, visitors: new Set<string>() };
  });
  const month = new Set<string>(), week = new Set<string>();
  let weekViews = 0;
  for (const h of hits) {
    const when = Date.parse(h.created_at);
    const i = Math.floor((when - start) / DAY);
    if (!buckets[i] || when > now) continue;
    buckets[i].views++;
    buckets[i].visitors.add(h.visitor);
    month.add(h.visitor);
    if (i >= days - 7) { week.add(h.visitor); weekViews++; }
  }
  return {
    days: buckets.map(d => ({ ...d, visitors: d.visitors.size })),
    weekVisitors: week.size, weekViews, monthVisitors: month.size
  };
}

// Integer ticks, including when the busiest day has only one visitor.
export function trafficScale(peak: number) {
  const rough = Math.max(1, peak / 5);
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map(n => n * power).find(n => n >= rough && Number.isInteger(n))!;
  const steps = Math.max(3, Math.ceil(peak / step));
  return { max: step * steps, ticks: Array.from({ length: steps + 1 }, (_, i) => step * i) };
}

const chartStyle = `<style>
.traffic-chart{font-variant-numeric:tabular-nums;container-type:inline-size}
.traffic-chart .chart-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.traffic-chart h2{margin:0}.traffic-chart h2 span{color:var(--muted);font-weight:400;font-size:13px;margin-left:10px}
.chart-toggle{display:flex;gap:3px;background:var(--fill);padding:3px;border-radius:13px}
.chart-toggle button{font:inherit;font-weight:600;font-size:13px;color:var(--muted);border:none;background:none;padding:7px 13px;border-radius:10px;cursor:pointer}
.chart-toggle button[aria-pressed=true]{color:white;background:var(--ink)}
.chart-plot{position:relative;margin:28px 0 40px 52px;height:190px;isolation:isolate}
.chart-grid{position:absolute;inset:0;pointer-events:none}
.chart-grid div{position:absolute;inset-inline:0;border-top:1px dashed var(--line-strong)}
.chart-grid div:first-child{border-top-style:solid}
.chart-grid span{position:absolute;right:calc(100% + 10px);transform:translateY(-54%);font-size:12px;color:var(--muted);white-space:nowrap}
.chart-days{position:absolute;inset:0;display:flex;touch-action:pan-y pinch-zoom}
.chart-day{appearance:none;position:relative;flex:1;min-width:0;margin:0;border:0;background:none;padding:0;cursor:crosshair;border-radius:4px 4px 0 0;color:var(--muted);font:inherit}
.chart-day:focus-visible{outline:2px solid var(--orange);outline-offset:1px}
.chart-day i{position:absolute;bottom:0;inset-inline:10%;border-radius:4px 4px 0 0;background:var(--ink);height:var(--visitors)}
.traffic-chart[data-mode=views] .chart-day i{height:var(--views)}
.chart-day:not([data-views="0"]) i{min-height:1px}
.chart-empty{position:absolute;inset:0;display:grid;place-items:center;color:var(--muted);pointer-events:none}
.chart-empty span{background:var(--card);padding:6px 10px;font-size:13px}
.chart-day.current{background:var(--orange-bg)}.chart-day.current i{background:var(--orange)}
.chart-day time{position:absolute;top:calc(100% + 9px);left:50%;transform:translateX(-50%);white-space:nowrap;font-size:12px}
.chart-day:first-child time{left:0;transform:none}.chart-day:last-child time{left:auto;right:0;transform:none}
.chart-tip{position:absolute;pointer-events:none;z-index:2;top:4px;box-shadow:var(--shadow-md);background:#191919;color:white;border-radius:12px;padding:11px 14px;min-width:156px;font-size:13px}
.chart-tip strong{display:block;font-weight:500;color:#ddd;font-size:12px;margin-bottom:6px}
.chart-tip span{display:flex;align-items:baseline;justify-content:space-between;gap:15px;line-height:1.75}
.chart-tip b{font-size:14px}
.traffic-chart .note{margin-top:0}
@container(max-width:540px){
  .chart-day time.minor{display:none}
  .chart-plot{height:156px;margin-left:46px}
  .chart-day i{border-radius:2px 2px 0 0}
  .chart-day time,.chart-grid span{font-size:11px}
}
@container(max-width:370px){
  .chart-toggle{width:100%}.chart-toggle button{flex:1}
}
</style>`;

type Daily = ReturnType<typeof trafficSummary>["days"];
export function trafficChart(days: Daily) {
  const people = trafficScale(Math.max(...days.map(d => d.visitors)));
  const views = trafficScale(Math.max(...days.map(d => d.views)));
  const grid = (scale: ReturnType<typeof trafficScale>, unit: string, hidden: boolean) =>
    `<div class="chart-grid" aria-hidden="true"${hidden ? " hidden" : ""}>${scale.ticks.map(n =>
      `<div style="bottom:${100 * n / scale.max}%"><span>${format(n)}${n === scale.max ? unit : ""}</span></div>`).join("")}</div>`;
  const columns = days.map((d, i) => {
    const today = i === days.length - 1;
    const date = d.date.replaceAll("-", "/") + "（" + d.weekday + "）";
    const label = today ? "今天" : d.date.slice(5).replace("-", "/");
    const tick = today || i % 5 === 0 ? `<time datetime="${d.date}"${i % 10 && !today ? ' class="minor"' : ""}>${label}</time>` : "";
    return `<button type="button" class="chart-day" tabindex="${today ? 0 : -1}"
      data-date="${date}" data-visitors="${format(d.visitors)}" data-views="${format(d.views)}"
      aria-label="${date}，訪客 ${format(d.visitors)} 人，瀏覽 ${format(d.views)} 次">
      <i style="--visitors:${100 * d.visitors / people.max}%;--views:${100 * d.views / views.max}%"></i>${tick}</button>`;
  }).join("");
  return `${chartStyle}<section class="card traffic-chart" data-mode="visitors" aria-label="最近 30 天流量趨勢">
  <div class="chart-head">
    <h2>每日流量<span>最近 30 天 · 台北時間</span></h2>
    <div class="chart-toggle" role="group" aria-label="長條圖顯示項目">
      <button type="button" aria-pressed="true" data-mode="visitors">每日訪客</button>
      <button type="button" aria-pressed="false" data-mode="views">每日瀏覽</button>
    </div>
  </div>
  <div class="chart-plot">
    ${grid(people, " 人", false)}${grid(views, " 次", true)}
    ${days.every(day => day.views === 0) ? '<div class="chart-empty"><span>最近 30 天尚無瀏覽紀錄</span></div>' : ""}
    <div class="chart-days" role="group" aria-label="逐日數據，使用左右方向鍵切換日期">${columns}</div>
    <div class="chart-tip" hidden aria-hidden="true"><strong></strong><span>訪客<b></b></span><span>瀏覽<b></b></span></div>
  </div>
  <p class="note">移到日期上或點一下看明細。同一個瀏覽器一天只算 1 位訪客，每次開啟頁面都算 1 次瀏覽。</p>
  <script>(()=>{
    const chart=document.currentScript.parentElement, plot=chart.querySelector('.chart-plot');
    const grids=chart.querySelectorAll('.chart-grid'), modes=chart.querySelectorAll('.chart-toggle button');
    const days=[...chart.querySelectorAll('.chart-day')], tip=chart.querySelector('.chart-tip');
    const [visitors,views]=tip.querySelectorAll('b');
    let selected=null;
    function hide(){
      selected?.classList.remove('current');
      tip.hidden=true;
      selected=null;
    }
    function show(day){
      if(selected===day)return;
      hide();
      selected=day;
      day.classList.add('current');
      tip.querySelector('strong').textContent=day.dataset.date;
      visitors.textContent=day.dataset.visitors+' 人';
      views.textContent=day.dataset.views+' 次';
      tip.hidden=false;
      const x=day.offsetLeft, width=tip.offsetWidth, right=x+day.offsetWidth+8;
      tip.style.left=Math.max(0,Math.min(plot.clientWidth-width,right+width<=plot.clientWidth?right:x-width-8))+'px';
    }
    modes.forEach(mode=>mode.addEventListener('click',()=>{
      hide();
      chart.dataset.mode=mode.dataset.mode;
      modes.forEach((m,i)=>{
        m.setAttribute('aria-pressed',String(mode===m));
        grids[i].hidden=mode!==m;
      });
    }));
    days.forEach((day,i)=>{
      day.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')show(day)});
      day.addEventListener('focus',()=>show(day));
      day.addEventListener('click',()=>show(day));
      day.addEventListener('keydown',e=>{
        if(e.key==='Escape'){hide();return}
        const next={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:days.length-1}[e.key];
        if(typeof next!=='number')return;
        e.preventDefault();
        const target=days[Math.max(0,Math.min(days.length-1,next))];
        day.tabIndex=-1;target.tabIndex=0;target.focus();show(target);
      });
    });
    plot.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')hide()});
    plot.addEventListener('pointermove',e=>{
      if(e.pointerType!=='touch')return;
      const x=e.clientX-plot.getBoundingClientRect().left;
      const day=days[Math.floor(x*days.length/plot.clientWidth)];
      if(day)show(day);
    });
    plot.addEventListener('focusout',e=>{if(!plot.contains(e.relatedTarget))hide()});
    document.addEventListener('pointerdown',e=>{if(!plot.contains(e.target))hide()});
    window.addEventListener('resize',hide);
  })()</script>
</section>`;
}

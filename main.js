// Preserve existing deep links after splitting the home page into three sections.
function homeRoute(){
  const id = location.hash.slice(1);
  const destination = {
    tools:'ai/', story:'ai/#story', catalog:'ai/#catalog', marketing:'marketing/',
    systems:'systems/', meimate:'systems/#meimate', future:'systems/#future'
  }[id];
  let target = typeof destination === 'string' ? destination : '';
  if (['social','ads','content','web','web-cases','designer','revenue','calc','one-page'].includes(id)) target='marketing/#'+id;
  if (featured.some(entry=>entry.name===id)) target=id+'/';
  if (id==='solutions') document.getElementById(id).open=true;
  if (id==='login') document.querySelector('.login-trigger').click();
  if (target) {
    const url = new URL(target,siteBase);
    url.search = location.search;
    location.replace(url.href);
  }
}
addEventListener('hashchange',homeRoute);
homeRoute();
// Preserve the vector outlines and advance widths across platforms.
const logoWidths={"luredash":1678,"lurebot":1418,"lurechat":1604,"lurebiz":1319};
function wordmark(index) {
  const name=featured[index].name;
  return `<img class="product-wordmark" src="assets/${name}.svg" width="${logoWidths[name]}" height="324" alt="${name}">`;
}
const cases=[
  {job:'Meta 廣告',shortcut:'這週的私訊成本變高了',time:'09:30',
   lead:'店長早安！這週 Meta 廣告的每則私訊成本是 NT$86，比上週多了 NT$12。',
   request:'先不加預算，可以怎麼調整？',
   reply:'保留原本的預算，分成兩組。試試一張作品照、一張服務流程圖。',
   other:'怎麼知道該留哪一張？',answer:'先比較兩張圖各帶來多少有效私訊，再對照預約和到店紀錄。把預算留給到店成本較低的那一張。',
   label:'Meta 廣告成效',result:'每則私訊成本'},
  {job:'Google 評論',shortcut:'收到一則新的五星評論',time:'11:05',
   lead:'Google 商家有一則新評論。「第一次來就很安心，店員把每個步驟都講得好清楚！」',
   request:'想回得親切一點，可以怎麼寫？',
   reply:'客人特別提到說明清楚，可以從這個細節回覆。',
   other:'改成店長的口吻',answer:'「謝謝你第一次來就願意分享！我會把這段話帶給今天接待你的同事。」',
   label:'Google 評論回覆草稿',result:'很開心我們的說明讓你第一次來就覺得安心。還有想了解的細節，隨時都可以問我們！'},
  {job:'Messenger 私訊',shortcut:'客人想知道體驗費用',time:'13:45',
   lead:'廣告有新私訊。「請問第一次體驗多少錢？兩個人一起去可以嗎？」',
   request:'報價前，先問什麼好？',
   reply:'先確認想體驗的項目和門市，再提供對應的價目表。',
   other:'兩個人想同一時段',answer:'「你們希望哪一天、幾點到店呢？我先幫你確認有沒有兩個人一起體驗的時段。」',
   label:'Messenger 回覆建議',result:'你們想在哪間門市體驗哪個項目呢？我幫你確認兩人的費用和可預約時段。'},
  {job:'LINE 群組',shortcut:'群組裡有人想預約週六',time:'16:20',
   lead:'LINE 群組收到提問。「週六還有空嗎？想約兩個人。」',
   request:'可以先幫我問清楚時段嗎？',
   reply:'依照你設定的預約流程，先詢問時段，再由門市確認空檔。',
   other:'有多間分店怎麼問？',answer:'可以在流程裡多問一句「想預約哪一間分店呢？」再由門市核對班表，確認可預約的時間。',
   label:'LINE 群組自動回覆示例',result:'週六上午或下午，哪個時段比較方便呢？我們會幫你查看可預約的時間。'}
];
const chart=`<svg viewBox="0 0 210 42" class="cost-chart" preserveAspectRatio="none" aria-hidden="true">
  <path d="M1 36H210M1 20H210M1 4H210" stroke="#e4e4e3" stroke-dasharray="2 4"/>
  <path class="curve" pathLength="1" d="M1 34C13 35 17 21 32 22S50 33 65 29S87 9 103 14S119 26 132 23S147 12 160 15S177 19 192 9L206 4" stroke="#ff7919" stroke-linecap="round" stroke-width="2.4" fill="none"/>
  <circle cx="206" cy="4" r="3" fill="#ff7919"/></svg>`;
const showcase=$('#showcase');
const carouselDuration=6000;
const wrap=i=>(i+featured.length)%featured.length;
showcase.setAttribute('role','region');
showcase.setAttribute('aria-roledescription','輪播');
showcase.innerHTML=`
<div class="workspace">
  <aside class="sidebar">
    <div class="sidebar-top">
      <div class="lights" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="switchers">
        <button id="prev-demo" aria-label="上一項產品">${icon('M15 5l-7 7 7 7')}</button>
        <button id="next-demo" aria-label="下一項產品">${icon('M9 5l7 7-7 7')}</button>
      </div>
    </div>
    <div class="demo-tabs" role="group" aria-label="產品介紹">
      ${featured.map((f,i)=>`<a href="${introPage(f.name)}">${wordmark(i)}</a>`).join('')}
    </div>
    <div class="threads">${cases.map((c,i)=>`<button aria-controls="example-${i}"><span>${c.job}<small>${c.shortcut}</small></span></button>`).join('')}</div>
    <a class="browse" href="ai/#catalog">${icon('M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z')}其他工具</a>
  </aside>
  <div class="conversation">
    <div class="chat-head">
      <a class="who" href="luredash/"></a>
      <div class="control"><span>情境示範</span><button id="pause" aria-label="暫停輪播與動畫">${icon('M8 5v14M16 5v14')}</button></div>
    </div>
    <div id="demo">${cases.map((c,i)=>`
      <div class="demo-content" id="example-${i}" role="group" aria-roledescription="產品情境" aria-label="${featured[i].name}，第 ${i+1} 項，共 4 項">
        <div class="stamp">今天，${c.time}</div>
        <div class="statement lead">${c.lead}</div>
        <div class="statement outgoing">${c.request}</div>
        <div class="reply">
          <div class="thinking" aria-hidden="true"><i></i><i></i><i></i></div>
          <div class="response">
            <div class="statement suggestion">${c.reply}</div>
            <div class="receipt"><div>${c.label}</div>
              ${i===0?`<div class="cost"><span><b>NT$86</b>${c.result}</span>${chart}</div>`:`<p>${c.result}</p>`}
            </div>
          </div>
        </div>
      </div>`).join('')}
    </div>
    <div class="chat-actions">
      <button class="follow-up"><span></span>${icon('M12 19V5m-6 6 6-6 6 6')}</button>
      <a class="demo-more" href="luredash/"></a>
    </div>
  </div>
</div>
<div class="demo-time" aria-hidden="true"><span></span></div>
<span class="assistive" aria-live="polite" aria-atomic="true"></span>`;
const followUp=$('.follow-up');
function populateSlide(i,extra=false){
  const el=slides[i],item=cases[i];
  el.querySelector('.outgoing').textContent=extra?item.other:item.request;
  el.querySelector('.suggestion').textContent=extra?item.answer:item.reply;
  el.querySelector('.receipt').hidden=extra;
  followUp.setAttribute('aria-pressed',String(extra));
  followUp.querySelector('span').textContent=extra?'再看一次示範':item.other;
  // Restart the whole conversation in sequence, including completed animations.
  if(motion){
    el.classList.remove('staging');
    void el.offsetWidth;
    el.classList.add('staging');
  }
}
let extraOpen=false;
followUp.onclick=()=>{
  extraOpen=!extraOpen;
  populateSlide(current,extraOpen);
  reader.textContent=extraOpen?cases[current].answer:cases[current].reply;
  restartClock();
};
all('.threads button').forEach((el,i)=>el.onclick=()=>switchProduct(i));
const demo=$('#demo'),slides=all('.demo-content'),productLinks=all('.demo-tabs a');
let current=0,timer,shown=false,gesture=null,keyboardFocus=false;
const reader=$('.assistive');
const timeBar=$('.demo-time span');
function restartClock(){
  clearTimeout(timer);
  timeBar.getAnimations().forEach(anim=>anim.cancel());
  if(!motion||!shown||document.hidden||keyboardFocus||gesture||$('dialog[open]'))return;
  const duration=extraOpen?11500:carouselDuration;
  timeBar.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration,fill:'forwards'});
  timer=setTimeout(()=>switchProduct(current+1,1,false),duration);
}
function switchProduct(index,direction=0,manual=true){
  const next=wrap(index),before=current;
  const sign=direction||Math.sign(next-before);
  const offset=gesture?.horizontal ? gesture.dx : 0;
  gesture=null;
  current=next;
  slides.forEach((el,i)=>{
    el.getAnimations().forEach(animation=>animation.cancel());
    el.style.removeProperty('transform');
    el.style.removeProperty('visibility');
    el.classList.toggle('is-active',i===current);
    if(i!==current)el.classList.remove('staging');
    el.setAttribute('aria-hidden',String(i!==current));
    productLinks[i].dataset.active=String(i===current);
  });
  if(motion&&(before!==current||offset)){
    const width=demo.clientWidth;
    const duration=offset ? 360 : 560;
    const shift=(element,from,to,opacityFrom,opacityTo)=>{
      element.animate([
        {visibility:'visible',opacity:opacityFrom,transform:'translate3d('+from+'px,0,0)'},
        {visibility:'visible',opacity:opacityTo,transform:'translate3d('+to+'px,0,0)'}
      ],{duration,easing:'cubic-bezier(.2,.78,.22,1)'});
    };
    if(before!==current){
      shift(slides[before],offset,-sign*width,1,.18);
      shift(slides[current],sign*width+offset,0,offset?1:.38,1);
    }else{
      shift(slides[current],offset,0,1,1);
      const back=offset<0?1:-1;
      shift(slides[wrap(current+back)],back*width+offset,back*width,1,.5);
    }
  }
  const product=featured[current];
  showcase.closest(".work-area").dataset.product=product.name;
  $('.demo-more').href=introPage(product.name);
  $('.demo-more').textContent='了解 '+product.name;
  $('.who').href=introPage(product.name);
  $('.who').innerHTML=wordmark(current);
  all('.threads button').forEach((el,k)=>el.setAttribute('aria-pressed',String(k===current)));
  extraOpen=false;
  populateSlide(current);
  if(motion && before!==current) $('.who').animate([{opacity:.3,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:410});
  if(manual)reader.textContent=product.name+'，'+product.title+'，第 '+(current+1)+' 項，共 4 項';
  restartClock();
}
$('#prev-demo').onclick=()=>switchProduct(current-1,-1);
$('#next-demo').onclick=()=>switchProduct(current+1,1);
showcase.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();
  const delta=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
  switchProduct(delta?current+delta:e.key==='Home'?0:slides.length-1,delta);
  productLinks[current].focus({preventScroll:true});
});
showcase.addEventListener('focusin',e=>{
  keyboardFocus=e.target.matches(':focus-visible')&&e.target.id!=='pause';
  restartClock();
});
showcase.addEventListener('focusout',e=>{
  if(!showcase.contains(e.relatedTarget)){keyboardFocus=false;restartClock()}
});
function beginDrag(e){
  if(gesture||!e.isPrimary||e.button!==0)return;
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,start:e.timeStamp,horizontal:false};
  keyboardFocus=false;
  demo.setPointerCapture(e.pointerId);
  restartClock();
}
function followDrag(e){
  const g=gesture;
  if(!g||g.id!==e.pointerId)return;
  const dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(!g.horizontal){
    if(Math.max(Math.abs(dx),Math.abs(dy))<7)return;
    if(Math.abs(dy)>=Math.abs(dx)){gesture=null;restartClock();return}
    g.horizontal=true;
    slides.forEach(el=>el.getAnimations().forEach(a=>a.cancel()));
  }
  const width=demo.clientWidth;
  g.dx=bound(dx,-width,width);
  if(!motion)return;
  const direction=dx<0?1:-1;
  slides.forEach((el,i)=>{
    const adjacent=i===wrap(current+direction);
    el.style.visibility=i===current||adjacent?'visible':'hidden';
    if(i===current||adjacent)el.style.transform='translate3d('+(g.dx+(adjacent?direction*width:0))+'px,0,0)';
  });
}
function finishDrag(e){
  const g=gesture;
  if(!g||e.pointerId!==g.id)return;
  if(!g.horizontal){gesture=null;restartClock();return}
  const distance=Math.abs(g.dx);
  const threshold=Math.min(58,demo.clientWidth*.15);
  const swipe=e.type==='pointerup'&&g.horizontal&&(distance>=threshold||(distance>22&&distance/Math.max(1,e.timeStamp-g.start)>.45));
  const direction=swipe?(g.dx<0?1:-1):0;
  switchProduct(current+direction,direction,swipe);
}
demo.addEventListener('pointerdown',beginDrag);
demo.addEventListener('pointermove',followDrag);
['pointerup','pointercancel','lostpointercapture'].forEach(evt=>demo.addEventListener(evt,finishDrag));
document.addEventListener('visibilitychange',restartClock);
new IntersectionObserver(([entry])=>{
  shown=entry.isIntersecting&&entry.intersectionRatio>=.25;
  restartClock();
},{threshold:[0,.25]}).observe(showcase);
const root=document.documentElement,toggle=$('#pause');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(pointer:fine)'),narrow=matchMedia('(max-width:850px)');
let paused=false, motion=!reduced.matches, pending=0, mx=0, my=0, x=0, y=0;
const scenes=all('.light').map(art=>({art,items:[...art.children].map((el,k)=>({el,k,dy:+el.dataset.shift,dx:+el.dataset.side}))}));
const bound=(n,a,b)=>Math.max(a,Math.min(b,n));

function render(){
  pending=0;
  const h=innerHeight,st=scrollY;
  const rects=scenes.map(s=>s.art.getBoundingClientRect());
  if(!motion)return;
  const phase=bound(st/Math.max(h*.44,240),0,1);
  root.style.setProperty('--view-scale',String(1+.014*phase));
  x+=(mx-x)*.1; y+=(my-y)*.1;
  const factor=narrow.matches ? .44 : 1;
  scenes.forEach(({art,items},j)=>{
    let r=rects[j];
    if(r.bottom < -200||r.top>h+200)return;
    let p=j===0?bound(st/Math.max(h*.8,510),0,1.25):bound((h*.5-r.top-r.height*.5)/(h+r.height)*2,-1.1,1.1);
    items.forEach(({el,k,dy,dx})=>{
      const weight=j===0?(k%2?-1:1)*(17+k*4):0;
      el.style.setProperty('--dx',(dx*factor*p+weight*x).toFixed(2)+'px');
      el.style.setProperty('--dy',(dy*factor*p+weight*y).toFixed(2)+'px');
      el.style.setProperty('--scale',(1+p*(k%2?-.16:.17)).toFixed(4));
    });
  });
  if(Math.abs(mx-x)+Math.abs(my-y)>.008)requestRender();
}
function requestRender(){if(!pending)pending=requestAnimationFrame(render)}
window.addEventListener('scroll',requestRender,{passive:true});
window.addEventListener('resize',requestRender,{passive:true});
new ResizeObserver(requestRender).observe(document.body);
$('#hero').addEventListener('pointermove',e=>{
  if(!fine.matches||!motion)return;
  mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1;requestRender()
},{passive:true});
$('#hero').onpointerleave=()=>{mx=my=0;requestRender()};
function setMotion(){
  if(!motion&&!paused&&!reduced.matches)root.classList.add('resumed');
  motion=!(paused||reduced.matches);
  root.classList.toggle('still',!motion);
  toggle.hidden=reduced.matches;
  if(!motion)slides.forEach(el=>{el.classList.remove('staging');el.getAnimations().forEach(a=>a.cancel())});
  restartClock();
  toggle.setAttribute('aria-label',motion?'暫停輪播與動畫':'播放輪播與動畫');
  toggle.title=motion?'暫停輪播與動畫':'播放輪播與動畫';
  toggle.querySelector('path').setAttribute('d',motion?'M8 5v14M16 5v14':'M6 4l13 8-13 8Z');
  if(!motion)root.style.removeProperty('--view-scale');
  if(reduced.matches)all('.light > div').forEach(el=>el.removeAttribute('style'));
  requestRender();
}
toggle.onclick=()=>{paused=!paused;setMotion()};
switchProduct(0,0,false);
reduced.addEventListener('change',setMotion);setMotion();
// The desktop marquee repeats each row. Mobile uses only the original list.
for (const row of all('.client-logos')) {
  const copy = row.cloneNode(true);
  copy.removeAttribute('aria-label');
  copy.setAttribute('aria-hidden','true');
  row.after(copy);
  row.parentElement.classList.add('loop');
}
const wall = $('.client-wall');
const clientRows = all('.client-row');
const compactWall = matchMedia('(max-width:640px)');
let wallTimer, wallFade, nextRow = 0, browsingLogos = false;
function refreshWall() {
  clearInterval(wallTimer);
  wallFade?.cancel();
  if (!compactWall.matches || !motion || browsingLogos || document.hidden ||
      !wall.classList.contains('moving') || !wall.animate) return;
  // Change one row at a time. Snap to whole logos, including the short last page.
  wallTimer = setInterval(() => {
    const row = clientRows[nextRow++ % clientRows.length];
    const end = row.scrollWidth - row.clientWidth;
    const left = row.scrollLeft >= end - 1 ? 0 : Math.min(end, row.scrollLeft + row.clientWidth);
    wallFade = row.animate([{opacity:1},{opacity:0}], {duration:240, easing:'ease-in'});
    wallFade.onfinish = () => {
      row.scrollLeft = left;
      wallFade = row.animate([{opacity:0},{opacity:1}], {duration:320, easing:'ease-out'});
    };
  }, 1600);
}
new IntersectionObserver(([entry]) => {
  wall.classList.toggle('moving', entry.isIntersecting);
  if (!entry.isIntersecting) browsingLogos = false;
  refreshWall();
}).observe(wall);
function pauseWall() {
  if (!compactWall.matches) return;
  browsingLogos = true;
  refreshWall();
}
wall.addEventListener('pointerdown', pauseWall);
wall.addEventListener('focusin', pauseWall);
compactWall.addEventListener('change', () => {
  browsingLogos = false;
  clientRows.forEach(row => { row.scrollLeft = 0; });
  refreshWall();
});
document.addEventListener('visibilitychange', refreshWall);
toggle.addEventListener('click', refreshWall);
reduced.addEventListener('change', refreshWall);
all('dialog').forEach(el=>el.addEventListener('close',restartClock));
document.addEventListener('lure:dialog',restartClock);

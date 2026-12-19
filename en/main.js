// Built by scripts/i18n.cjs from main.js. Do not edit: change main.js or i18n/en/main.js.json.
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
  return `<img class="product-wordmark" src="/assets/${name}.svg" width="${logoWidths[name]}" height="324" alt="${name}">`;
}
const cases=[
  {title:'Color + treatment trial ad', detail:'Last 7 days', duration:10000,
   question:'How should I test ad creatives?', undo:'Back to performance analysis',
   reply:'Each message costs NT$12 (about US$1) more than last week. Test color portfolio photos and short videos first; no need to raise the budget yet.',
   answer:'Run two ads with the same audience and budget. Compare the bookings each one brings in, then move budget to the one with the lower cost per booking.'},
  {title:'New review for the Zhongshan salon', detail:'Google Business Profile', duration:8000,
   question:'Reply as the salon manager',undo:'Back to original draft',
   reply:'Thanks for sharing after your first visit! We\'re so glad our pre-color consultation put you at ease, and that you love your milk tea brown.',
   answer:'I\'m the manager of our Zhongshan salon. Thank you for the kind words! I\'ll pass them on to Mia, and we look forward to seeing you again.'},
  {title:'Color + treatment inquiry', detail:'Messenger', duration:8000,
   question:'Approve draft and send sample reply',undo:'View draft again',
   reply:'Long-hair color + treatment starts from NT$3,200 (about US$99). Whether milk tea brown needs bleach depends on your current base color. Could you send a photo of your hair in natural light?'},
  {title:'Saturday color booking for two', detail:'Private LINE group', duration:10000,
   question:'Mark client as replied',undo:'Restore to-dos'}
];
const trend="M0 82C45 82 55 60 100 60S157 74 200 74S260 47 300 47S360 54 400 54S455 30 500 30S556 8 600 8";
const chart=`<svg viewBox="0 0 600 94" preserveAspectRatio="none" class="wf-chart" aria-hidden="true">
  <defs><linearGradient id="cost-fill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".16"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient>
</defs>
  <path d="M0 6H600 M0 38H600 M0 70H600" stroke="#eeeeec" stroke-width="1" fill="none" vector-effect="non-scaling-stroke"/>
  <path class="wf-fill" d="${trend}V94H0Z" fill="url(#cost-fill)"/>
  <path class="wf-curve" pathLength="1" d="${trend}" stroke="currentColor" stroke-linecap="round" stroke-width="2.5" fill="none" vector-effect="non-scaling-stroke"/>
</svg>`;
const checkIcon=icon('M5 12l4 4 10-10');
const sparkIcon=icon('M11 3Q12 11 20 12Q12 13 11 21Q10 13 2 12Q10 11 11 3ZM19 2v6M16 5h6');
const stageViews=[
  `<div class="wf-metric">
    <div><span>Cost per message</span>
      <strong role="img" aria-label="NT$86 (about US$3)"><span aria-hidden="true">NT$</span><span class="wf-counter" aria-hidden="true"><span>${Array.from({length:13},(_,i)=>74+i).join('<br>')}</span></span></strong>
    </div>
    <span class="wf-alert">${icon('M5 16l5-5 3 3 7-8M14 6h6v6')}16.2% higher than last week</span>
   </div>
   <div class="wf-plot">${chart}<i></i></div>
   <div class="wf-days" aria-hidden="true">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day=>'<span>'+day+'</span>').join('')}</div>
   <div class="wf-totals"><span>Ad spend <b>NT$8,600 (about US$267)</b></span><span>Messages <b>100</b></span></div>`,
  `<div class="wf-review">
     <div class="wf-review-by"><span class="wf-avatar">L</span><strong>Ms. Lin</strong>
       <span class="wf-stars" role="img" aria-label="5 stars">${Array.from({length:5},(_,i)=>'<i style="--star:'+i+'">'+icon('M12 2l3 6.5 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5-5 7-1Z')+'</i>').join('')}</span>
     </div>
     <div class="wf-review-text">I was a bit nervous about my first color, but Mia patiently explained every step. The milk tea brown turned out so pretty!</div>
   </div>`,
  `<div class="wf-incoming"><div class="wf-message-by">Client · 13:45</div>
     <div class="wf-bubble">I have long hair and want milk tea brown. How much for color plus a treatment? Do I have to bleach?</div>
   </div>`,
  `<div class="wf-incoming"><div class="wf-message-by">Client · 16:20</div><div class="wf-bubble">My friend and I want to get our hair colored Saturday afternoon. Do you have two openings?</div></div>
   <div class="wf-incoming wf-staff"><div class="wf-message-by">Salon manager · 16:22</div><div class="wf-bubble">Mia and Yuki are both free at 2 PM. Front desk, please reply to her.</div></div>`
];
const notices=['AI optimization tip','AI reply draft','AI reply draft','To-dos sorted by AI'];
const actions=['Comparing ad costs','Reading the client review','Analyzing the color request','Sorting the group chat'];
const todoList=`<ul class="wf-tasks">
  <li><span>${checkIcon}</span>Confirm both stylists are free Saturday at 14:00</li>
  <li><span>${checkIcon}</span>Front desk: reply to the client to confirm the booking for two</li>
</ul>`;
const showcase=$('#showcase'),workArea=showcase.closest('.work-area');
const wrap=i=>(i+featured.length)%featured.length;
const bound=(n,a,b)=>Math.max(a,Math.min(b,n));
showcase.setAttribute('role','region');
showcase.setAttribute('aria-roledescription','carousel');
showcase.innerHTML=`
<div class="workspace">
  <aside class="sidebar">
    <div class="sidebar-top">
      <div class="lights" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="switchers">
        <button id="prev-demo" aria-label="Previous product">${icon('M15 5l-7 7 7 7')}</button>
        <button id="next-demo" aria-label="Next product">${icon('M9 5l7 7-7 7')}</button>
      </div>
    </div>
    <div class="demo-tabs" role="group" aria-label="Switch the product demo">
      ${featured.map((f,i)=>`<button aria-controls="example-${i}" aria-label="${f.name}, ${f.title}" data-track="click_demo" data-mark="${f.name}">${wordmark(i)}<span>${f.title}</span></button>`).join('')}
    </div>
    <a class="browse" href="ai/#catalog">${icon('M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z')}More tools</a>
  </aside>
  <div class="conversation">
    <div class="chat-head">
      <a class="who" href="luredash/"></a>
      <div class="control"><span>Sample scenarios</span><button id="pause" aria-label="Pause carousel and animation">${icon('M8 5v14M16 5v14')}</button></div>
    </div>
    <div id="demo">${cases.map((c,i)=>`
      <div class="demo-content" id="example-${i}" role="group" aria-roledescription="產品情境" aria-label="${featured[i].name}, item ${i+1} of 4">
        <div class="wf-title"><strong>${c.title}</strong><span>${c.detail}</span></div>
        ${stageViews[i]}
        <div class="wf-output">
          <div class="wf-pending" aria-hidden="true"><i></i><i></i><i></i>${actions[i]}</div>
          <div class="wf-result">
            <div class="wf-caption">${sparkIcon}<b>${notices[i]}</b></div>
            ${c.reply?`<p>${c.reply}</p>`:todoList}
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

const followUp=$('.follow-up'),reader=$('.assistive'),timeBar=$('.demo-time span');
const demo=$('#demo'),slides=all('.demo-content'),productLinks=all('.demo-tabs button');
const root=document.documentElement,toggle=$('#pause');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=false, motion=!reduced.matches, manualHold=false, hovered=false;
let current=0,clock,shown=false,gesture=null,keyboardFocus=false,extraOpen=false;

// Pause the current progress animation without starting the reading time over.
function restartClock(){
  const visible=shown&&!document.hidden&&!$('dialog[open]');
  workArea.classList.toggle('wf-visible',visible);
  workArea.classList.toggle('wf-hold',manualHold||hovered||keyboardFocus);
  if(!clock)return;
  if(!motion||!visible||manualHold||hovered||keyboardFocus||gesture)clock.pause();
  else if(clock.playState!=='running')clock.play();
}
function startClock(){
  clock?.cancel();
  clock=null;
  if(motion&&!manualHold){
    clock=timeBar.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:cases[current].duration,fill:'forwards'});
    clock.onfinish=()=>switchProduct(current+1,1,false);
  }
  restartClock();
}
function setPlayback(){
  const stopped=paused||manualHold;
  toggle.hidden=reduced.matches;
  toggle.title=stopped?'Play carousel':'Pause carousel and animation';
  toggle.setAttribute('aria-label',toggle.title);
  toggle.querySelector('path').setAttribute('d',stopped?'M8 5v14l11-7Z':'M8 5v14M16 5v14');
}
function populateSlide(extra=false){
  const el=slides[current],item=cases[current],result=el.querySelector('.wf-result');
  el.classList.remove('wf-stage');
  el.classList.toggle('wf-answered',extra);
  el.querySelector('.wf-caption b').textContent=extra&&current===2?'Replied to client (sample)':notices[current];
  if(item.answer)result.querySelector('p').textContent=extra?item.answer:item.reply;
  followUp.setAttribute('aria-pressed',String(extra));
  followUp.querySelector('span').textContent=extra?item.undo:item.question;
  if(motion&&extra)result.animate([{opacity:.35,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:350,easing:'cubic-bezier(.22,1,.36,1)'});
  else if(motion){
    void el.offsetWidth;
    el.classList.add('wf-stage');
  }
}
followUp.onclick=()=>{
  extraOpen=!extraOpen;
  manualHold=true;
  populateSlide(extraOpen);
  reader.textContent=extraOpen?(cases[current].answer||['','','Sample reply sent to client','Both to-dos are done'][current]):'Back to the original demo';
  setPlayback();
  startClock();
};
productLinks.forEach((el,i)=>el.onclick=()=>switchProduct(i));
function switchProduct(index,direction=0,manual=true){
  const next=wrap(index),before=current;
  const sign=direction||Math.sign(next-before);
  const offset=gesture?.horizontal ? gesture.dx : 0;
  gesture=null;
  if(manual)manualHold=true;
  current=next;
  slides.forEach((el,i)=>{
    el.getAnimations().forEach(animation=>animation.cancel());
    el.style.removeProperty('transform');
    el.style.removeProperty('visibility');
    el.classList.toggle('is-active',i===current);
    if(i!==current)el.classList.remove('wf-stage');
    el.setAttribute('aria-hidden',String(i!==current));
    productLinks[i].setAttribute('aria-pressed',String(i===current));
  });
  if(motion&&(before!==current||offset)){
    const width=demo.clientWidth;
    const duration=offset ? 350 : 600;
    const shift=(element,from,to,opacityFrom,opacityTo)=>{
      element.animate([
        {visibility:'visible',opacity:opacityFrom,transform:'translate3d('+from+'px,0,0)'},
        {visibility:'visible',opacity:opacityTo,transform:'translate3d('+to+'px,0,0)'}
      ],{duration,easing:'cubic-bezier(.22,1,.36,1)'});
    };
    if(before!==current){
      if(offset)shift(slides[before],offset,-sign*width,1,.15);
      shift(slides[current],offset?sign*width+offset:sign*12,0,offset?1:0,1);
    }else{
      shift(slides[current],offset,0,1,1);
      const back=offset<0?1:-1;
      shift(slides[wrap(current+back)],back*width+offset,back*width,1,.5);
    }
  }
  const product=featured[current];
  workArea.dataset.product=product.name;
  $('.demo-more').href=introPage(product.name);
  $('.demo-more').textContent='Learn about '+product.name;
  $('.who').href=introPage(product.name);
  $('.who').innerHTML=wordmark(current);
  extraOpen=false;
  populateSlide();
  if(motion&&before!==current)$('.who').animate([{opacity:.3,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:350});
  if(manual)reader.textContent=product.name+', '+product.title+', item '+(current+1)+' of 4';
  setPlayback();
  startClock();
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
showcase.addEventListener('pointerenter',e=>{
  if(e.pointerType==='mouse'){hovered=true;restartClock()}
});
showcase.addEventListener('pointerleave',()=>{hovered=false;restartClock()});
function setMotion(){
  motion=!(paused||reduced.matches);
  root.classList.toggle('still',!motion);
  updateWall();
  if(!motion)slides.forEach(el=>{
    el.classList.remove('wf-stage');
    el.getAnimations().forEach(a=>a.cancel());
  });
  setPlayback();
  if(motion&&!clock)startClock();
  else restartClock();
}
toggle.onclick=()=>{
  paused=manualHold?false:!paused;
  manualHold=false;
  keyboardFocus=false;
  setMotion();
};
// Desktop uses a CSS transform. On touch screens, move the native scroller
// so the user can take over at the current position, including during a fling.
function setupBrandWall(wall) {
  // Get every logo now. None may still be missing when its row moves it into view.
  for (const image of wall.querySelectorAll('img')) image.loading = 'eager';
  const desktop = matchMedia('(min-width:641px) and (hover:hover) and (pointer:fine)');
  const tracks = Array.from(wall.querySelectorAll('.client-row'), (row, index) => {
    const list = row.querySelector('.client-logos');
    const copy = list.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    const period = index ? -64000 : 60000;
    row.style.setProperty('--brands', list.children.length);
    row.style.setProperty('--period', Math.abs(period) + 'ms');
    list.after(copy);
    row.classList.add('loop');
    return {row, list, period};
  });
  let visible = false, touching = false, resumeTimer, frame, previous;

  function move(now) {
    const elapsed = Math.max(0, Math.min(now - previous, 64));
    previous = now;
    for (const track of tracks) {
      const {row, width, period} = track;
      // Wrap at equivalent positions halfway through each copy. This leaves
      // room for a swipe in either direction even at the start of the loop.
      track.x += elapsed * width / period;
      if (track.x < width / 2) track.x += width;
      if (track.x >= width * 1.5) track.x -= width;
      row.scrollLeft = track.x;
    }
    frame = requestAnimationFrame(move);
  }
  function update() {
    cancelAnimationFrame(frame);
    const running = visible && motion && !document.hidden && !touching && !resumeTimer;
    wall.classList.toggle('moving', running);
    if (desktop.matches || !running || wall.querySelector(':focus-visible')) return;
    for (const track of tracks) {
      track.width = track.list.getBoundingClientRect().width;
      track.x = track.row.scrollLeft;
    }
    previous = performance.now();
    frame = requestAnimationFrame(move);
  }
  function layout() {
    if (wall.classList.toggle('desktop', desktop.matches)) {
      for (const {row} of tracks) row.scrollLeft = 0;
    }
    update();
  }
  function resumeAfterScroll() {
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => { resumeTimer = null; update(); }, 2200);
  }
  wall.addEventListener('touchstart', () => { touching = true; update(); }, {passive:true});
  function release(event) {
    touching = event.touches.length > 0;
    if (!touching) resumeAfterScroll();
  }
  wall.addEventListener('touchend', release, {passive:true});
  wall.addEventListener('touchcancel', release, {passive:true});
  wall.addEventListener('wheel', event => {
    if (desktop.matches || !event.deltaX) return;
    resumeAfterScroll();
    update();
  }, {passive:true});
  wall.addEventListener('scroll', () => {
    if (resumeTimer) resumeAfterScroll();
  }, {capture:true, passive:true});
  wall.addEventListener('focusin', update);
  wall.addEventListener('focusout', update);
  document.addEventListener('visibilitychange', update);
  desktop.addEventListener('change', layout);
  window.addEventListener('resize', update);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(wall);
  layout();
  return update;
}
// The copies that make the rows loop download every logo. Build them when the wall is about one screen
// away, so that a visitor who never scrolls that far downloads none.
let updateWall = () => {};
new IntersectionObserver(([entry], watcher) => {
  if (!entry.isIntersecting) return;
  watcher.disconnect();
  updateWall = setupBrandWall(entry.target);
}, {rootMargin:'1000px 0px'}).observe($('.client-wall'));
switchProduct(0,0,false);
reduced.addEventListener('change',setMotion);setMotion();

// Leave the real values in the layout and accessibility tree during the one-off count.
const statObserver = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  statObserver.disconnect();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches || document.documentElement.classList.contains('still')) return;
  const figures = Array.from(all('.usage-stats strong span'), number => {
    const label = number.textContent;
    const value = Number(label.replaceAll(',',''));
    const decimals = label.split('.')[1]?.length || 0;
    const format = new Intl.NumberFormat('en-US', {minimumFractionDigits:decimals, maximumFractionDigits:decimals});
    const display = document.createElement('i');
    display.setAttribute('aria-hidden', 'true');
    number.append(display);
    return {display, value, format};
  });
  const start = performance.now();
  function count(time) {
    const elapsed = time - start;
    if (reduce.matches || document.documentElement.classList.contains('still') || elapsed >= 1200 + 80 * (figures.length - 1)) {
      figures.forEach(({display}) => display.remove());
      return;
    }
    figures.forEach(({display, value, format}, i) => {
      const t = Math.min(1, Math.max(0, (elapsed - 80 * i) / 1200));
      display.textContent = format.format(value * (1 - (1 - t) ** 3));
    });
    requestAnimationFrame(count);
  }
  count(start);
}, {threshold:0.15});
statObserver.observe($('.usage-stats'));

all('dialog').forEach(el=>el.addEventListener('close',restartClock));
document.addEventListener('lure:dialog',restartClock);

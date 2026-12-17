const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const products=[
[1,'BOS 3.0','BeautyOS+ 店家管理後台','bos.lure.com.tw/order/create'],
[1,'Meimate 3.0 - Designer','設計師端｜管理美業預約','designer.lure.com.tw/#/login'],
[1,'Meimate 3.0 - Customer','客戶端｜線上預約美業服務','customer.lure.com.tw/'],
[2,'lurechat','Messenger 廣告私訊與 AI 回覆建議','lurechat.zeabur.app/'],
[2,'lurebot','LINE 官方帳號群組管理與 AI 自動化','lurebot.lure.com.tw/'],
[2,'lureline','LINE 官方帳號選單更換','lureline.lure.com.tw/'],
[3,'luredash','Meta 廣告管理與 AI 投放建議','luredash.lure.com.tw/'],
[3,'lurebiz','Google 商家管理、即時查看評論與 AI 回覆','lurebiz.lure.com.tw/'],
[3,'designer_web','設計師一頁式網站前後台','landing.lure.com.tw/'],
[4,'lurevid','圖片與影片生成','lurevid.lure.com.tw/'],
[4,'luremusic','音樂與配樂創作','luremusic.lure.com.tw/'],
[5,'lurefin','外案回報管理','lurefin.lure.com.tw/'],
[5,'luresign','線上合約簽署','luresign.lure.com.tw/']];

const featured=[
  {name:'luredash',title:'Meta 廣告管理',question:'廣告自己投，成效不好該怎麼調？',
   desc:'自己管理 Meta 廣告後台。比較廣告成效，讓 AI 建議下一步該測試什麼。',
   interest:'我自己管理 Meta 廣告，想知道 AI 如何提供投放建議。'},
  {name:'lurebiz',title:'Google 商家管理',question:'新評論來了，怎麼回才有溫度？',
   desc:'管理 Google 商家，即時查看最新評論。讓 AI 根據客人提到的細節擬好回覆。',
   interest:'我想即時查看 Google 商家評論，並用 AI 回覆顧客。'},
  {name:'lurechat',title:'Messenger 廣告私訊',question:'客人問了價格，下一句怎麼接？',
   desc:'即時回覆從廣告進來的 Messenger 私訊。參考 AI 回覆建議，先問清楚需求，再接著談報價與預約。',
   interest:'我想參考 AI 建議，即時回覆 Messenger 廣告帶來的詢問。'},
  {name:'lurebot',title:'LINE 官方帳號',question:'LINE 群組一多，訊息就難管？',
   desc:'透過 LINE 官方帳號管理各個群組，把反覆處理的工作設成 AI 自動化流程。',
   interest:'我想管理多個 LINE 群組，了解如何設定 AI 自動化流程。'}
];
const icon=d=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
const arrow='<svg aria-hidden="true" class="ico arrow" viewBox="0 0 24 24"><path d="M5 19 19 5M5 5h14v14"/></svg>';
const getUrl=name=>'https://'+products.find(row=>row[1]===name)[3];
// Each silhouette shares the upright l and near-black ink of the lure.ai wordmark.
const lMarks = [
  // Dash — a swept quiff and a rising trend.
  `<path fill="#ff801e" d="M7 31C7 16 16 8 30 8c8 0 13-2 17-5 2-1 4 0 4 3 0 6-2 10-6 13 5 4 6 9 6 16v21q0 3 3 3h24c9 0 14 6 14 15S86 89 77 89H25C14 89 7 82 7 71Z"/>
   <path fill="#ffb347" d="M16 15C23 6 33 11 47 3c2-1 3-.4 4 1-7 10-20 14-35 11Z"/>
   <g class="l-trend">
     <path d="m60 44 10-10 6 5 12-15m-12 0h12v12" fill="none" stroke="#ff801e" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
   </g>`,
  // Biz — a salon flower and a review star.
  `<path fill="#28c3a2" d="M8 31C8 17 17 8 30 8s22 9 22 23v25q0 4 4 4c9 0 16-6 23-6 10 0 15 9 11 18-5 13-22 17-41 17H30C15 89 8 81 8 66Z"/>
   <g class="l-bloom" fill="#ffe699">
     <circle cx="14" cy="7" r="5.7"/><circle cx="20.7" cy="11.8" r="5.7"/><circle cx="18.1" cy="19.7" r="5.7"/><circle cx="9.9" cy="19.7" r="5.7"/><circle cx="7.3" cy="11.8" r="5.7"/>
     <circle cx="14" cy="14" r="4" fill="#ffa819"/>
   </g>
   <path class="l-star" fill="#ffb421" d="M74 15c2-4 5-3.5 6.5.5l2.5 7.7 7.6 2.2c4 1 4.5 4.5.9 7l-6.4 4.7.1 7.9c0 4-3.5 5.5-6.8 3.1L72 43.5 64.5 46c-4 1.3-6.3-1.5-5-5.3l2.5-7.1-4.9-6.7c-2.4-3.5-.5-6.8 3.6-6.7l8.1.2Z"/>`,
  // Chat — cat ears, a reply tail and typing dots.
  `<path fill="#996bfa" d="M7 33 8 11q.5-8 7-4l10 7q5-1 10 0l10-7q7-4 7 4v41q0 3 3 3h22c9 0 15 5 15 14S86 83 77 83H58L45 93c-3 2-6 1-6-3v-7H26C14 83 7 76 7 64Z"/>
   <path fill="#d3b8ff" d="M13 13.5 20 18l-7 4zm34 0L40 18l7 4Z"/>
   <circle class="l-dot" fill="#b192ff" cx="62" cy="39" r="5"/>
   <circle class="l-dot l-mid" fill="#a37cff" cx="75" cy="39" r="5"/>
   <circle class="l-dot l-late" fill="#8955f1" cx="88" cy="39" r="5"/>`,
  // Bot — a square headset, receiver and two status lights.
  `<g class="l-aerial">
     <path d="M32 23V8" stroke="#337ff3" stroke-width="5"/>
     <circle class="l-beacon" cx="32" cy="8" r="6.5" fill="#53ceff"/>
   </g>
   <rect x="1" y="31" width="62" height="17" rx="6" fill="#2363cc"/>
   <path fill="#438efe" d="M7 32q0-14 14-14h22q14 0 14 14v25q0 3 3 3h18q13 0 13 13v3q0 13-13 13H22Q7 89 7 74Z"/>
   <rect x="12" y="25" width="40" height="29" rx="11" fill="#e9fbff"/>
   <g fill="#a1f6ff"><rect x="62" y="72" width="6" height="6" rx="1.5"/><rect class="l-status" x="73" y="72" width="6" height="6" rx="1.5"/></g>`
];
const smiles=[
  '<path d="M-4.5 6Q0 13 4.5 6" stroke="#231f20" stroke-width="2.6" stroke-linecap="round" fill="none"/>',
  '<path d="M-4 6q4 4.6 8 0" stroke="#231f20" stroke-width="2.5" stroke-linecap="round" fill="none"/>',
  '<path d="M-6 6q3 5 6 .5 3 4.5 6-.5" stroke="#231f20" stroke-width="2.4" stroke-linecap="round" fill="none"/>',
  '<path d="M-4.5 6h9c0 6-9 6-9 0Z"/>'
];
function mascot(index){
  const eye='<circle r="5.2"/><circle fill="white" cx="-1.6" cy="-1.7" r="1.65"/>';
  const face=['29 35','30 35','30 35','32 37'][index];
  return `<svg class="mascot mascot-${index}" viewBox="0 0 96 96" aria-hidden="true">
    <g class="l-body">${lMarks[index]}
      <g transform="translate(${face})" fill="#231f20">
        <g fill="${['#ff5949','#ffacae','#ffb5e7','#ffafbf'][index]}">
          <ellipse cx="-14" cy="7.4" rx="4" ry="2.3"/><ellipse cx="14" cy="7.4" rx="4" ry="2.3"/>
        </g>
        <g class="l-eyes"><g transform="translate(-9.4 0)">${eye}</g><g transform="translate(9.4 0)">${eye}</g></g>
        <g transform="translate(0 1.4)">${smiles[index]}</g>
      </g>
    </g>
  </svg>`;
}
const cases=[
  {job:'Meta 廣告',shortcut:'這週的私訊成本變高了',time:'09:30',
   lead:'店長早安！這週霧棕染髮廣告的每則私訊成本是 NT$86，比上週多了 NT$12。',
   request:'先不加預算，可以怎麼調整？',
   reply:'先測試作品照。用一樣的預算，分別投放染後近照和染前染後對照圖。',
   other:'怎麼知道該留哪一張？',answer:'先比較兩張圖各帶來多少有效私訊，再對照預約和到店紀錄。把預算留給到店成本較低的那一張。',
   label:'Meta 廣告成效',result:'每則私訊成本'},
  {job:'Google 評論',shortcut:'收到一則新的五星評論',time:'11:05',
   lead:'Google 商家有一則新評論。「第一次染霧棕，顏色好自然！設計師還教我怎麼吹整。」',
   request:'想回得親切一點，可以怎麼寫？',
   reply:'提到客人喜歡的髮色和吹整細節，回覆會更像你。',
   other:'改成設計師的口吻',answer:'「好開心你喜歡這次的霧棕色！回家試試今天教你的吹法，有哪裡卡住，隨時傳訊息問我。」',
   label:'Google 評論回覆草稿',result:'謝謝你喜歡這次的霧棕色！回家試試今天的吹整方法，有問題歡迎再來問我們。'},
  {job:'Messenger 私訊',shortcut:'客人問霧棕色要不要漂',time:'13:45',
   lead:'染髮廣告有新私訊。「想染照片裡的霧棕色，要漂嗎？大概要多少錢？」',
   request:'還沒看到她的頭髮，先問什麼好？',
   reply:'先問髮長和染髮紀錄，才能估算費用。',
   other:'客人說上次染過黑色',answer:'「謝謝你先告訴我！之前染過黑色，會影響這次上色。可以先傳一張自然光下的髮色照嗎？是否要漂，我們看過現場髮況再確認。」',
   label:'Messenger 回覆建議',result:'方便傳一張自然光下的髮色照，告訴我上次染髮的時間嗎？我先幫你評估費用和適合的髮色。'},
  {job:'LINE 群組',shortcut:'群組裡有人想預約週六',time:'16:20',
   lead:'LINE 群組收到提問。「想約週六染髮，要怎麼預約？」',
   request:'可以先幫我問清楚時段嗎？',
   reply:'依照你設定的預約流程，先詢問時段，再由門市確認空檔。',
   other:'如果客人有指定設計師呢？',answer:'可以在流程裡多問一句「有指定的設計師嗎？」再由門市核對班表，確認可預約的時間。',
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
    <div class="demo-tabs" role="group" aria-label="切換產品情境">
      ${featured.map((f,i)=>`<button aria-controls="example-${i}" aria-pressed="false">${mascot(i)}<span>${f.name}</span></button>`).join('')}
    </div>
    <div class="threads">${cases.map((c,i)=>`<button aria-controls="example-${i}">${mascot(i)}<span>${c.job}<small>${c.shortcut}</small></span></button>`).join('')}</div>
    <a class="browse" href="#catalog">${icon('M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z')}全部 13 款工具</a>
  </aside>
  <div class="conversation">
    <div class="chat-head">
      <div class="who"></div>
      <div class="control"><span>情境示範</span><button id="pause" aria-label="暫停輪播與動畫">${icon('M8 5v14M16 5v14')}</button></div>
    </div>
    <div id="demo">${cases.map((c,i)=>`
      <div class="demo-content" id="example-${i}" role="group" aria-roledescription="產品情境" aria-label="${featured[i].name}，第 ${i+1} 項，共 4 項">
        <div class="stamp">今天　${c.time}</div>
        <div class="statement lead">${c.lead}</div>
        <div class="statement outgoing">${c.request}</div>
        <div class="reply">
          <div class="thinking" aria-hidden="true">${mascot(i)}<i></i><i></i><i></i></div>
          <div class="response">
            <div class="statement suggestion">${c.reply}</div>
            <div class="receipt"><div>${mascot(i)}${c.label}</div>
              ${i===0?`<div class="cost"><span><b>NT$86</b>${c.result}</span>${chart}</div>`:`<p>${c.result}</p>`}
            </div>
          </div>
        </div>
      </div>`).join('')}
    </div>
    <div class="chat-actions">
      <button class="follow-up"><span></span>${icon('M12 19V5m-6 6 6-6 6 6')}</button>
      <a class="demo-more" href="#luredash"></a>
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
$('.catalog').id='catalog';
$('.browse').onclick=()=>{$('.catalog').open=true};
const demo=$('#demo'),slides=all('.demo-content'),buttons=all('.demo-tabs button');
let current=0,timer,shown=false,gesture=null,keyboardFocus=false;
const reader=$('.assistive');
const timeBar=$('.demo-time span');
function restartClock(){
  clearTimeout(timer);
  timeBar.getAnimations().forEach(anim=>anim.cancel());
  if(!motion||!shown||document.hidden||keyboardFocus||gesture||$('dialog').open)return;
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
    buttons[i].setAttribute('aria-pressed',String(i===current));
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
  $('.demo-more').href='#'+product.name;
  $('.demo-more').textContent='了解 '+product.name;
  $('.who').innerHTML=mascot(current)+product.name;
  all('.threads button').forEach((el,k)=>el.setAttribute('aria-pressed',String(k===current)));
  extraOpen=false;
  populateSlide(current);
  if(motion && before!==current) $('.who').animate([{opacity:.3,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:410});
  if(manual)reader.textContent=product.name+'，'+product.title+'，第 '+(current+1)+' 項，共 4 項';
  restartClock();
}
buttons.forEach((button,i)=>button.addEventListener('click',()=>switchProduct(i)));
$('#prev-demo').onclick=()=>switchProduct(current-1,-1);
$('#next-demo').onclick=()=>switchProduct(current+1,1);
showcase.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();
  const delta=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
  switchProduct(delta?current+delta:e.key==='Home'?0:slides.length-1,delta);
  buttons[current].focus({preventScroll:true});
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
const previews=[
  `<div class="mini-report"><div>每則私訊成本 <span>近 7 天</span></div><div class="cost"><span><b>NT$86</b>比上週多 NT$12</span>${chart}</div></div>
    <div class="mini-note">${mascot(0)}<div><b>AI 投放建議</b><p>先保持預算，測試兩張不同的作品照。</p></div></div>`,
  `<div class="mini-report"><div>Google 商家 <span class="stars" aria-label="五星">★★★★★</span></div><p>霧棕色好自然，回家也很好整理！</p></div>
    <div class="mini-note">${mascot(1)}<div><b>AI 回覆草稿</b><p>謝謝你喜歡霧棕色！很開心你回家也能輕鬆整理。</p></div></div>`,
  `<div class="inbox"><div>Messenger · 染髮廣告</div><span>請問這個髮色需要漂嗎？</span></div>
    <div class="mini-note">${mascot(2)}<div><b>AI 建議先確認髮況</b><p>方便傳張現在的髮色照，讓我看看底色嗎？</p></div></div>`,
  `<div class="flow"><div>LINE 官方帳號 <span>預約流程</span></div>
    ${['收到群組提問','AI 辨識預約需求','依設定詢問時段'].map(s=>`<p>${icon('M4 12l5 5 11-11')}${s}</p>`).join('')}</div>`
];
$('.featured').innerHTML=featured.map((f,i)=>`<article id="${f.name}">
  <div class="product-title"><h3>${f.name}</h3>${mascot(i)}</div>
  <h4>${f.question}</h4><p>${f.desc}</p>
  <div class="product-actions"><button aria-label="詢問 ${f.name} 月費">詢問月費</button><a href="${getUrl(f.name)}" target="_blank" rel="noopener" aria-label="開啟 ${f.name}">開啟平台 ${arrow}</a></div>
  <div class="mini-app" aria-hidden="true">${previews[i]}</div>
</article>`).join('');
const featureOrder=featured.map(f=>f.name);
products.sort((a,b)=>{
  const priority=p=>featureOrder.includes(p[1])?featureOrder.indexOf(p[1]):featureOrder.length;
  return priority(a)-priority(b);
});
const categories=['全部 13','預約與店務','私訊與群組','廣告與商家','影音製作','回報與簽約'];
$('.list').innerHTML=products.map(([i,n,d,u])=>'<a target="_blank" rel="noopener" href="https://'+u+'" aria-label="開啟 '+n+' '+d+'"><div><b>'+n+'</b><span>'+d+'</span></div><i><svg class="ico arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg></i></a>').join('');
$('.filters').innerHTML=categories.map(n=>'<button>'+n+'</button>').join('');
function filter(i){all('.filters button').forEach((b,k)=>b.setAttribute('aria-pressed',i===k));let delay=0;$('select').innerHTML='<option value="">請幫我推薦工具</option>';all('.list a').forEach((a,k)=>{a.hidden=!!i&&products[k][0]!==i;if(!a.hidden){a.style.setProperty('--lag',Math.min(delay++*.035,.18)+'s');$('select').add(new Option(products[k][1]))}})}
all('.filters button').forEach((b,i)=>b.onclick=()=>filter(i));filter(0);
const lessons=[
  {topic:'社群貼文',
    prompt:'你是髮型設計師。請用第一人稱寫一則 80 字內的 IG 貼文。顧客想讓深色頭髮有變化，又不想太高調。這次選了霧棕色。語氣自然，最後邀請讀者傳照片諮詢。不要自行加入價格或保證效果。',
    draft:'想換個髮色，又怕太高調？這次我幫客人選了霧棕，保留深髮的沉穩，多一點柔和的棕色。想知道自己適合哪種棕？傳張現在的髮色照給我聊聊。',
    check:'比對作品實際髮色，確認文字符合設計師平常的口吻，也確認照片已取得顧客同意再發布。'},
  {topic:'私訊問價',
    prompt:'客人問「染照片裡的霧棕色要多少錢？」請用親切的繁體中文回覆，先問髮長與染髮紀錄。說明需看現場髮況才能確認是否要漂髮。不要自行報價或安排時段。',
    draft:'您好！方便告訴我頭髮現在多長、最近一次染髮是什麼時候嗎？我先幫您估費用。需不需要漂髮，還要看過現場髮況才能確認。',
    check:'對照店內收費標準，確認加價條件。客人回覆後再說明價格，並提供確實可約的時段。'},
  {topic:'評論回覆',
    prompt:'Google 商家收到評論「髮型很喜歡，但預約後還是等了半小時。」請用店長的口吻寫一段公開回覆。謝謝客人、為等候致歉，邀請對方私下聯絡，不揭露個資，也不承諾補償。',
    draft:'謝謝您喜歡這次的髮型。已經預約卻還要多等半小時，耽誤您的時間，真的很抱歉。方便的話，請私訊我們當天的預約時段，讓我了解是哪個環節讓您久等了。',
    check:'確認回覆有提到顧客在意的等候問題。勿在公開評論中提及顧客姓名、電話或預約資料。'}
];
const lessonButtons=all('.lesson-options button');
let lessonIndex=0;
function chooseLesson(i){
  lessonIndex=i;
  lessonButtons.forEach((button,k)=>button.setAttribute('aria-pressed',String(i===k)));
  const example=lessons[i];
  $('#prompt-example').textContent=example.prompt;
  $('#draft-example').textContent=example.draft;
  $('#check-example').textContent=example.check;
  $('.prompt-status').textContent='';
  if(motion){
    all('.practice-list li').forEach((el,k)=>el.animate(
      [{opacity:.25,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],
      {duration:340,delay:k*65,fill:'backwards',easing:'ease-out'}
    ));
  }
}
lessonButtons.forEach((button,i)=>button.onclick=()=>chooseLesson(i));
$('.copy-prompt').onclick=async()=>{
  try{await navigator.clipboard.writeText(lessons[lessonIndex].prompt);$('.prompt-status').textContent='已複製，可貼到 AI 工具使用。'}
  catch{$('.prompt-status').textContent='請長按上方指令，手動複製。'}
};

const inquiryTypes={
  tools:{title:'詢問訂閱月費',labels:featured.map(f=>f.name),message:choices=>{
    if(!choices.length)return '您好，我想找適合門市的美業 AI 工具。可以依照我的需求推薦工具，並說明月費和開通方式嗎？';
    const product=choices.length===1?featured.find(f=>f.name===choices[0]):null;
    return '您好，我想了解 '+choices.join('、')+' 的月費訂閱方案。'+(product?product.interest:'')+'請問每月費用、方案內容與開通方式是什麼？';
  }},
  ads:{title:'洽詢廣告代投',labels:['Meta','Google'],message:choices=>
    '您好，我想了解 '+(choices.length?choices.join(' 和 '):'Meta 和 Google')+' 廣告代投。請問如何評估門市商圈與廣告預算？代投服務費怎麼計算？'},
  course:{title:'洽詢美業 AI 應用課',labels:lessons.map(t=>t.topic),message:choices=>
    '您好，我想了解美業 AI 應用課。'+(choices.length?'我想練習用 AI 處理'+choices.join('、')+'。':'')+'請問課程內容、上課方式與費用如何安排？'}
};
function inquire(type,initial=[]){
  const cfg=inquiryTypes[type];
  const choices=[...new Set([...cfg.labels,...initial])];
  const selected=new Set(initial);
  const slots=$('#ask-options');
  $('#ask-title').textContent=cfg.title;
  slots.replaceChildren();
  slots.dataset.kind=type;
  const hint=document.createElement('p');
  hint.textContent={tools:'選擇想了解的工具，可複選。',ads:'想在哪個平台投放？可複選。',course:'想先學會哪些應用？可複選。'}[type];
  slots.append(hint);
  function refresh(){
    $('#brief').textContent=cfg.message([...selected]);
    $('#status').textContent='複製訊息後，請開啟 LINE 貼上並送出。';
  }
  choices.forEach(name=>{
    const button=document.createElement('button');
    button.textContent=name;
    button.setAttribute('aria-pressed',String(selected.has(name)));
    button.onclick=()=>{
      if(selected.has(name))selected.delete(name);else selected.add(name);
      button.setAttribute('aria-pressed',String(selected.has(name)));
      refresh();
    };
    slots.append(button);
  });
  refresh();
  $('dialog').showModal();
  restartClock();
}
$('dialog').addEventListener('close',()=>restartClock());
all('[data-intent]').forEach(b=>b.onclick=()=>inquire(b.dataset.intent,b.dataset.intent==='course'?[lessons[lessonIndex].topic]:[]));
all('.product-actions button').forEach((b,i)=>b.onclick=()=>inquire('tools',[featured[i].name]));
$('#inquiry').onclick=()=>inquire('tools',$('.catalog select').value?[$('.catalog select').value]:[]);
$('#close').onclick=()=>$('dialog').close();$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#brief').textContent);$('#status').textContent='已複製，請開啟 LINE 貼上並送出。'}catch{$('#status').textContent='請手動選取上方文字，複製到 LINE。'}};
const fields=[['每月有效私訊數',0,500,100,5,' 則'],['目前預約率',0,100,20,1,'%'],['目標預約率',20,100,30,1,'%'],['預約後到店率',0,100,80,1,'%'],['平均客單價',100,10000,2000,100,' 元']];
fields.forEach(([n,min,max,val,step])=>$('#inputs').insertAdjacentHTML('beforeend','<label>'+n+'<output></output><input type="range" aria-label="'+n+'" min="'+min+'" max="'+max+'" value="'+val+'" step="'+step+'"></label>'));
function update(){inputs[2].min=inputs[1].value;const [m,r,s,f,k]=inputs.map((x,i)=>{x.previousElementSibling.value=(+x.value).toLocaleString()+fields[i][5];return +x.value}),n=m*(s-r)*f/10000;
$('.money').textContent='NT$ '+Math.round(n*k).toLocaleString();$('#extra').textContent='每月預估多 '+(+n.toFixed(2))+' 人次到店';$('#formula').textContent=m+' 則 × '+(s-r)+' 個百分點 × '+f+'% × '+k+' 元';
}
const inputs=all('input');$('#inputs').oninput=update;update()


const root=document.documentElement, header=$('header'),menu=$('#menu'),nav=$('nav'),toggle=$('#pause');
function menuOpen(open) {
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label', open?'關閉選單':'開啟選單');
  nav.classList.toggle('open',open);
}
menu.onclick=()=>menuOpen(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))menuOpen(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menuOpen(false);menu.focus()}});

const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(pointer:fine)'),narrow=matchMedia('(max-width:850px)');
let paused=false, motion=!reduced.matches, pending=0, mx=0, my=0, x=0, y=0;
const progress=$('#progress');
const steps=all('nav a[href^="#"]')
  .map(link=>({link,section:document.getElementById(link.hash.slice(1))}))
  .filter(step=>step.section);
const scenes=all('.light').map(art=>({art,items:[...art.children].map((el,k)=>({el,k,dy:+el.dataset.shift,dx:+el.dataset.side}))}));
const bound=(n,a,b)=>Math.max(a,Math.min(b,n));
let active=-1;
function render(){
  pending=0;
  const h=innerHeight,st=scrollY,limit=Math.max(1,root.scrollHeight-h);
  const pos=steps.map(s=>s.section.getBoundingClientRect().top);
  const rects=scenes.map(s=>s.art.getBoundingClientRect());
  const now=pos.reduce((n,top,k)=>top<Math.min(245,h*.38)?k:n,-1);
  if(now!==active){
    active=now;
    steps.forEach(({link},i)=>{if(i===active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')});
  }
  header.classList.toggle('frost',st>6);
  progress.style.transform='scaleX('+bound(st/limit,0,1)+')';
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
switchProduct(0,0,false);chooseLesson(0);
reduced.addEventListener('change',setMotion);setMotion();
const reveal=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting,boundingClientRect:r} of entries){
    if(isIntersecting)target.classList.remove('waiting');
    else if(r.height && (r.top>innerHeight||r.bottom<0))target.classList.add('waiting');
  }
},{rootMargin:'0px 0px 0px 0px'});
function stage(selector,type,stagger=0,groups=3){
  all(selector).forEach((el,i)=>{
    el.dataset.motion=type;
    if(stagger)el.style.setProperty('--lag',(i%groups)*stagger+'s');
    el.classList.add('waiting');reveal.observe(el);
  });
}
stage('.footer-main>div','rise',.04);
stage('#film','zoom');
stage('.intro>small,.intro>h2,.intro>p,.intro>button','rise',.065,4);
stage('#marketing .services>div','side',.1);
stage('#education .services>div','left',.1);
stage('.featured article','rise',.085,2);
stage('.filters,.end','zoom');
stage('.list a','rise',.055,2);
stage('.catalog summary,#calc>div,.footer-end','rise',.05);
all('.filters button').forEach(button=>button.addEventListener('click',()=>{
  const visible=all('.list a:not([hidden])');
  visible.forEach((el,i)=>{
    if(motion)el.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:470,delay:Math.min(i,6)*32,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});
  });
  requestRender();
}));

const comparison=[
  {unit:'則私訊',count:[120,80],note:'只看私訊，A 每則少花 25 元。同樣的預算，多帶來 40 則詢問。'},
  {unit:'筆預約',count:[20,24],note:'看到預約，B 反而多了 4 筆。可以回頭檢查，客人是否在看到價格後才決定要不要詢問。'},
  {unit:'人到店',count:[12,20],note:'追到實際到店，B 多帶來 8 位客人，每位成本少了 200 元。若客單價和毛利相近，可以優先測試 B。'}
];
function selectMetric(i){
  const metric=comparison[i],costs=metric.count.map(n=>6000/n);
  all('.metric-choice button').forEach((el,k)=>el.setAttribute('aria-pressed',i===k));
  all('.compare-rows>div').forEach((row,k)=>{
    row.querySelector('.compare-top span').textContent=metric.count[k]+' '+metric.unit;
    row.querySelector('.meter i').style.transform='scaleX('+costs[k]/Math.max(...costs)+')';
    row.querySelector('.compare-cost').textContent='平均成本 NT$ '+costs[k];
    row.classList.toggle('lower',costs[k]<costs[1-k]);
  });
  $('.insight').textContent=metric.note;
}
all('.metric-choice button').forEach((el,i)=>el.onclick=()=>selectMetric(i));
selectMetric(0);
stage('.compare-view','zoom');
stage('.practice-list li','rise',.07);
stage('.lesson-options,#contact .actions','rise');
stage('.answers details','rise',.04);

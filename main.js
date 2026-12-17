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
const landingPages = new Set(featured.map(product => product.name));
const introPage = name => name + '/';
// Backlinks to the former homepage card now open the full product page.
if (location.hash === '#lurebiz') location.replace(introPage('lurebiz') + location.search);
const getUrl=name=>'https://'+products.find(row=>row[1]===name)[3];
// Portraits share a 96-unit canvas. Letter cues live in the silhouette and accessories.
const productMarks=[
  {
    color:'#f76210', face:[54,61],
    art:`<path d="M21.3 23.5C26.4 12.5 38.5 6.5 49.7 6.5C68.7 6.5 90 21.8 87.4 46.6C90 51.5 92.5 56.5 91.3 63.5C90.1 71.5 82 77.7 75 81.7C67.3 86.3 60.2 89.2 52.7 89.2C42 89.2 32.3 83.2 26.8 76.7C18.5 77.6 12.3 67.7 14.8 58.4C11 56.3 8.2 51.8 9 49.8Q9.4 47.8 11.7 48.3C21.5 50.4 22.8 35 51 36.4C36.4 34.3 25.6 34.7 17.1 42.6C10.7 48.7 1.2 42.8 3.1 35.8C6.2 22 33.5 23.4 64.2 33.4C66.5 19.8 58.2 8.7 48.5 9.6C38.2 10 29 15.4 25.4 23.4Z"/>
      <path fill="#fff" d="M25.4 23.4C29 15.4 38.2 10 48.5 9.6C58.2 8.7 66.5 19.8 64.2 33.4Q44 26 25.4 23.4Z"/>
      <path fill="#fff" d="M31.4 53.3Q37 54 44.6 50.2Q40.6 55.1 45.7 55.2C52 55.3 61.3 49.7 66.4 42.8Q75 45.3 75.6 61.4Q76 65.5 80.2 56.7C88.2 57.1 87.5 71 76.1 69.4C67.9 87.8 38.5 88.6 30.4 70.3C25.6 72.8 17.6 69 19.3 62.1Q23.7 63.4 26.9 61.5Q30.5 66.6 30.3 62.3Q30.3 57.3 31.4 53.3Z"/>
      <g transform="translate(47.3 19.8)"><path class="mark-trend" d="M-4.6 4.6 4.1-4.1M-4.2-4.1H4.1V4.2" fill="none" stroke="#f76210" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></g>`
  },
  {
    color:'#0a9e83',face:[52.3,56.7],
    art:`<path fill="#fff" d="M44 18L67 27Q83 40 82 57L62 78H41C18.2 74.9 8.8 64.6 15.2 49.6Z"/>
      <path d="M44.3 78.5C23 89.1 2.5 75.1 4.3 52.9C6.1 26.9 25.2 8 53.8 8C69 8 83.2 15 85 24.2C86.6 31.7 81.5 37.4 74.8 39.7C99.9 47.4 96 88.9 65 88.9C58 88.9 51.3 85.1 51.3 78.3C51.3 72.8 55.9 68.1 62.6 68.1C71.7 68.1 73.7 61.7 73.7 56.7C73.7 50.4 70.4 46.4 63.8 46.4C54.5 46.4 46.5 42.9 40.6 36Q38.9 44.4 29 47.4Q27.8 51.3 27.9 57Q27.9 60.2 24.3 56L23 52C15.1 52 14.7 67.6 27.3 65.4Q30.4 74.9 44.1 77.7Q45.1 78 44.3 78.5Z"/>
      <g transform="translate(28 31.5)"><path fill="#fff" class="mark-star" d="M-1-6.7Q0-9.2 1-6.7L2.5-2.6 6.5-1Q9 0 6.5 1L2.5 2.6 1 6.8Q0 9.3-1 6.8L-2.5 2.6-6.5 1Q-9 0-6.5-1L-2.5-2.6Z"/></g>`
  },
  {
    color:'#8254de',face:[48,59.3],
    art:`<g transform="translate(18.6 22.7)"><circle class="mark-bun" r="14.8"/></g>
      <g transform="translate(76.8 22.7)"><circle class="mark-bun mark-late" r="14.8"/></g>
      <path fill="#fff" d="M47 29C22 26 14 43 13 62C14 78 31 81 48 81C71 81 86 72 83 57C82 40 64 26 47 29Z"/>
      <path d="M39.6 81.5C19.8 92.8 2.9 81.9 5 61.5C7 43.8 21.6 18.3 41.8 18.3Q46 18.3 49.8 20.3Q53.7 18.3 57.9 18.9C75.8 20.5 90.6 45.1 90.3 64.8C90.1 73 86.4 79.3 79.4 82.4L80.9 89.3Q81.3 91 79.5 90.3L70 86.2Q60.2 87.8 50.8 82.3Q49.6 81.6 51 81.5Q66 80.1 71.3 67.8C83.5 70.5 84.7 54.9 76.2 55Q71.2 65.9 71.2 57.9L71 54.8C61.1 54.8 51.5 45 48 33.2C44.3 46.1 35.2 54.5 25 54.7L24.8 59.6Q24.6 64 20.2 55C12 55 12 70.2 24.1 67.8Q28 77.1 39.1 80.7Q40.1 81 39.6 81.5Z"/>`
  },
  {
    color:'#3168df',face:[50.8,60],
    art:`<path fill="#fff" d="M22.7 53Q31 28 66 36L79 42L82 59L81 70Q77 79 60 83Q28 83 23.4 68Z"/>
      <path d="M5.6 51.6C4.2 39.3 10.6 30.7 16.6 28.3C17.3 19.6 20.6 15.6 23.8 12.6Q25 11.8 26.2 13Q27.5 14.1 26.3 15.3Q21.7 20 21 27.1Q22.9 26.5 25.2 27C30.2 17.7 41.8 12.5 55.4 17.2Q60.8 19.1 58.3 13.9Q57.1 11 60.8 11.8C68 13.2 72.1 18 71.9 23.9Q79.6 28.2 84 22.8Q86.1 20.1 87.7 24C89.8 29.5 89.8 35.8 84.7 40.8Q87.2 42.3 89.3 41Q92 39.3 91.6 43Q90.1 51.1 83 54.7C92 60.8 88.3 73 78 74.3Q73.7 82.4 64 85.1C61.1 85.8 60.7 81.4 63.1 80.4Q71.4 77.5 74.5 68.8C84.5 72 86.5 59.5 78.7 56.8Q75.2 66.3 74.5 59.6C74.5 48.7 67.5 44.2 59.2 48.8Q48 51.4 35.2 42Q33.3 50.7 26.1 52.2L25.4 63L22.2 63Q21.8 52.1 13.8 50.8Q13.5 37.7 23.3 31.7Q10 35.9 10.2 50.7Z"/>
      <rect x="5.3" y="54.2" width="12.4" height="20.1" rx="6.2"/>
      <path d="M22.2 62.6H25.4Q26 76.7 41 77.5L41.2 81.9Q27.5 80.6 21.2 73.1Q22.4 70 22.4 63Z"/>
      <rect x="39.4" y="75.3" width="15.2" height="9.1" rx="4.55"/>
      <g transform="translate(32 8.3)"><circle class="mark-signal" r="4.9"/></g>`
  }
];
function mascot(index){
  const {color,art,face}=productMarks[index];
  return `<svg aria-hidden="true" class="mascot mascot-${index}" viewBox="0 0 96 96">
    <g fill="${color}">
      ${art}
      <g transform="translate(${face.join(' ')})">
        <g class="mark-look">
          <g class="mark-eyes"><circle cx="-11.4" r="4"/><circle cx="11.4" r="4"/></g>
          <path d="M-4.3 7.2C-2.2 10.1 2.2 10.1 4.3 7.2" fill="none" stroke="${color}" stroke-width="3.15" stroke-linecap="round"/>
        </g>
      </g>
    </g>
  </svg>`;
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
      ${featured.map((f,i)=>`<a href="${introPage(f.name)}">${mascot(i)}<span>${f.name}</span></a>`).join('')}
    </div>
    <div class="threads">${cases.map((c,i)=>`<button aria-controls="example-${i}">${mascot(i)}<span>${c.job}<small>${c.shortcut}</small></span></button>`).join('')}</div>
    <a class="browse" href="#catalog">${icon('M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z')}全部 13 款工具</a>
  </aside>
  <div class="conversation">
    <div class="chat-head">
      <a class="who" href="luredash/"></a>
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
$('.catalog').id='catalog';
$('.browse').onclick=()=>{$('.catalog').open=true};
const demo=$('#demo'),slides=all('.demo-content'),productLinks=all('.demo-tabs a');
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
  $('.demo-more').href=introPage(product.name);
  $('.demo-more').textContent='了解 '+product.name;
  $('.who').href=introPage(product.name);
  $('.who').innerHTML=mascot(current)+product.name;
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
const previews=[
  `<div class="mini-report"><div>每則私訊成本 <span>近 7 天</span></div><div class="cost"><span><b>NT$86</b>比上週多 NT$12</span>${chart}</div></div>
    <div class="mini-note">${mascot(0)}<div><b>AI 投放建議</b><p>維持預算，測試作品照和服務流程圖。</p></div></div>`,
  `<div class="mini-report"><div>Google 商家 <span class="stars" aria-label="五星">★★★★★</span></div><p>第一次來，店員說明得很清楚！</p></div>
    <div class="mini-note">${mascot(1)}<div><b>AI 回覆草稿</b><p>很開心我們的說明讓你第一次來就覺得安心！</p></div></div>`,
  `<div class="inbox"><div>Messenger · 體驗廣告</div><span>請問兩個人體驗多少錢？</span></div>
    <div class="mini-note">${mascot(2)}<div><b>AI 建議先確認需求</b><p>想在哪間門市體驗哪個項目呢？</p></div></div>`,
  `<div class="flow"><div>LINE 官方帳號 <span>預約流程</span></div>
    ${['收到群組提問','AI 辨識預約需求','依設定詢問時段'].map(s=>`<p>${icon('M4 12l5 5 11-11')}${s}</p>`).join('')}</div>`
];
$('.featured').innerHTML=featured.map((f,i)=>`<article id="${f.name}">
  <a class="product-title" href="${introPage(f.name)}"><h3>${f.name}</h3>${mascot(i)}</a>
  <h4>${f.question}</h4><p>${f.desc}</p>
  <div class="product-actions"><button aria-label="詢問 ${f.name} 月費">詢問月費</button><a class="card-link" href="${introPage(f.name)}" aria-label="了解 ${f.name} 功能">看功能</a><a href="${getUrl(f.name)}" target="_blank" rel="noopener" aria-label="開啟 ${f.name}">開啟平台 ${arrow}</a></div>
  <div class="mini-app" aria-hidden="true">${previews[i]}</div>
</article>`).join('');
const featureOrder=featured.map(f=>f.name);
products.sort((a,b)=>{
  const priority=p=>featureOrder.includes(p[1])?featureOrder.indexOf(p[1]):featureOrder.length;
  return priority(a)-priority(b);
});
const categories=['全部 13','預約與店務','私訊與群組','廣告與商家','影音製作','回報與簽約'];
$('.list').innerHTML=products.map(([,name,description,url])=>{
  const internal=landingPages.has(name);
  const href=internal ? introPage(name) : 'https://'+url;
  const attrs=internal ? '' : ' target="_blank" rel="noopener"';
  return '<a href="'+href+'"'+attrs+' aria-label="'+(internal?'了解 ':'開啟 ')+name+' '+description+'"><div><b>'+name+'</b><span>'+description+'</span></div><i>'+arrow+'</i></a>';
}).join('');
$('.filters').innerHTML=categories.map(n=>'<button>'+n+'</button>').join('');
function filter(i){all('.filters button').forEach((b,k)=>b.setAttribute('aria-pressed',i===k));let delay=0;$('select').innerHTML='<option value="">請幫我推薦工具</option>';all('.list a').forEach((a,k)=>{a.hidden=!!i&&products[k][0]!==i;if(!a.hidden){a.style.setProperty('--lag',Math.min(delay++*.035,.18)+'s');$('select').add(new Option(products[k][1]))}})}
all('.filters button').forEach((b,i)=>b.onclick=()=>filter(i));filter(0);
const lessons=[
  {topic:'社群貼文',
    prompt:'你是美甲師。請用第一人稱寫一則 80 字內的 IG 貼文。顧客想讓指尖有變化，又不想太高調。這次選了細線法式美甲。語氣自然，最後邀請讀者傳照片諮詢。不要自行加入價格或保證效果。',
    draft:'想讓指尖有點變化，又怕太高調？這次我用細細的白線勾勒指尖，搭配透粉底色。想試試看法式美甲嗎？傳張指甲照給我聊聊。',
    check:'核對作品的款式和顏色，確認文字符合美甲師平常的口吻，也確認照片已取得顧客同意再發布。'},
  {topic:'私訊問價',
    prompt:'客人問「做照片裡的法式美甲要多少錢？」請用親切的繁體中文回覆，先問是否需要卸甲與延甲。說明要確認款式和服務項目才能估價。不要自行報價或安排時段。',
    draft:'您好！請問您需要卸甲或延甲嗎？也想跟您確認，是要做照片裡的細線法式款嗎？確認款式和服務項目後，我再幫您估價。',
    check:'對照店內收費標準，確認加價條件。客人回覆後再說明價格，並提供確實可約的時段。'},
  {topic:'評論回覆',
    prompt:'Google 商家收到評論「很喜歡這次的美甲，但預約後還是等了半小時。」請用店長的口吻寫一段公開回覆。謝謝客人、為等候致歉，邀請對方私下聯絡，不揭露個資，也不承諾補償。',
    draft:'謝謝您喜歡這次的美甲。已經預約卻還要多等半小時，耽誤您的時間，真的很抱歉。方便的話，請私訊我們當天的預約時段，讓我了解是哪個環節讓您久等了。',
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

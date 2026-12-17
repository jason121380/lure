const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const products=[
[1,'lurechat','Messenger 廣告私訊與 AI 回覆建議','lurechat.zeabur.app/'],
[1,'lurebot','LINE 官方帳號群組管理與 AI 自動化','lurebot.lure.com.tw/'],
[1,'lureline','LINE 官方帳號選單更換','lureline.lure.com.tw/'],
[2,'luredash','Meta 廣告管理與 AI 投放建議','luredash.lure.com.tw/'],
[2,'lurebiz','Google 商家管理、即時查看評論與 AI 回覆','lurebiz.lure.com.tw/'],
[2,'designer_web','設計師一頁式網站','#one-page'],
[3,'lurevid','圖片與影片生成','lurevid.lure.com.tw/'],
[3,'luremusic','音樂與配樂創作','luremusic.lure.com.tw/'],
[4,'lurefin','外案回報管理','lurefin.lure.com.tw/'],
[4,'luresign','線上合約簽署','luresign.lure.com.tw/']];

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
const systemPages = {'BeautyOS':'beautyos','Meimate 設計師端':'meimate-b','Meimate 顧客端':'meimate-c'};
const landingPages = new Set([...featured.map(product => product.name), ...Object.keys(systemPages)]);
const introPage = name => (systemPages[name] || name) + '/';
// Backlinks to the former homepage card now open the full product page.
if (location.hash === '#lurebiz') location.replace(introPage('lurebiz') + location.search);
const getUrl=name=>'https://'+products.find(row=>row[1]===name)[3];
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
    <a class="browse" href="#catalog">${icon('M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z')}全部 ${products.length} 款工具</a>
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
const previews=[
  `<div class="mini-report"><div>每則私訊成本 <span>近 7 天</span></div><div class="cost"><span><b>NT$86</b>比上週多 NT$12</span>${chart}</div></div>
    <div class="mini-note"><div><b>AI 投放建議</b><p>維持預算，測試作品照和服務流程圖。</p></div></div>`,
  `<div class="mini-report"><div>Google 商家 <span class="stars" aria-label="五星">★★★★★</span></div><p>第一次來，店員說明得很清楚！</p></div>
    <div class="mini-note"><div><b>AI 回覆草稿</b><p>很開心我們的說明讓你第一次來就覺得安心！</p></div></div>`,
  `<div class="inbox"><div>Messenger · 體驗廣告</div><span>請問兩個人體驗多少錢？</span></div>
    <div class="mini-note"><div><b>AI 建議先確認需求</b><p>想在哪間門市體驗哪個項目呢？</p></div></div>`,
  `<div class="flow"><div>LINE 官方帳號 <span>預約流程</span></div>
    ${['收到群組提問','AI 辨識預約需求','依設定詢問時段'].map(s=>`<p>${icon('M4 12l5 5 11-11')}${s}</p>`).join('')}</div>`
];
$('.featured').innerHTML=featured.map((f,i)=>`<article id="${f.name}" data-product="${f.name}">
  <a class="product-title" href="${introPage(f.name)}"><h3>${wordmark(i)}</h3></a>
  <h4>${f.question}</h4><p>${f.desc}</p>
  <div class="product-actions"><button aria-label="詢問 ${f.name} 月費">詢問月費</button><a class="card-link" href="${introPage(f.name)}" aria-label="了解 ${f.name} 功能">看功能</a><a href="${getUrl(f.name)}" target="_blank" rel="noopener" aria-label="開啟 ${f.name}">開啟平台 ${arrow}</a></div>
  <div class="mini-app" aria-hidden="true">${previews[i]}</div>
</article>`).join('');
const featureOrder=featured.map(f=>f.name);
products.sort((a,b)=>{
  const priority=p=>featureOrder.includes(p[1])?featureOrder.indexOf(p[1]):featureOrder.length;
  return priority(a)-priority(b);
});
const categories=['全部 '+products.length,'私訊與群組','廣告與商家','影音製作','回報與簽約'];
$('.list').innerHTML=products.map(([,name,description,url])=>{
  const internal=landingPages.has(name) || url.startsWith("#");
  const href=url.startsWith('#') ? url : internal ? introPage(name) : 'https://'+url;
  const attrs=internal ? '' : ' target="_blank" rel="noopener"';
  return '<a href="'+href+'"'+attrs+' aria-label="'+(internal?'了解 ':'開啟 ')+name+' '+description+'"><div><b>'+name+'</b><span>'+description+'</span></div><i>'+arrow+'</i></a>';
}).join('');
$('.filters').innerHTML=categories.map(n=>'<button>'+n+'</button>').join('');
function filter(i){all('.filters button').forEach((b,k)=>b.setAttribute('aria-pressed',i===k));let delay=0;$('select').innerHTML='<option value="">請幫我推薦工具</option>';all('.list a').forEach((a,k)=>{a.hidden=!!i&&products[k][0]!==i;if(!a.hidden){a.style.setProperty('--lag',Math.min(delay++*.035,.18)+'s');$('select').add(new Option(products[k][1]))}})}
all('.filters button').forEach((b,i)=>b.onclick=()=>filter(i));filter(0);
const inquiryTypes={
  systems:{title:'洽詢店務及預約系統',labels:Object.keys(systemPages),message:choices=>
    '您好，我想了解'+(choices.length?' '+choices.join('、'):'店務及預約系統')+'。請問適合我們門市的使用方式、費用及導入流程？'},
  tools:{title:'詢問訂閱月費',labels:featured.map(f=>f.name),message:choices=>{
    if(!choices.length)return '您好，我想找適合門市的美業 AI 工具。可以依照我的需求推薦工具，並說明月費和開通方式嗎？';
    const product=choices.length===1?featured.find(f=>f.name===choices[0]):null;
    return '您好，我想了解 '+choices.join('、')+' 的月費訂閱方案。'+(product?product.interest:'')+'請問每月費用、方案內容與開通方式是什麼？';
  }},
  marketing:{title:'洽詢數位行銷',labels:['廣告代操','社群經營','網站內容與 SEO','網站製作與改版','設計師一對一陪跑'],message:choices=>
    '您好，我想了解'+(choices.length?choices.join('、'):'數位行銷服務')+'。可以依照我的需求，建議適合的服務和預算嗎？'},
  ads:{title:'洽詢廣告代操',labels:['Facebook','Instagram','Threads','Google','TikTok'],message:choices=>
    '您好，我想了解'+(choices.length?' '+choices.join('、')+' ':'')+'廣告代操。請問如何評估門市商圈、選擇投放平台與分配廣告預算？代操服務費怎麼計算？'},
  content:{title:'洽詢社群與 SEO',labels:['Facebook 社群經營','Instagram 社群經營','網站內容','SEO 優化'],message:choices=>
    '您好，我想了解'+(choices.length?choices.join('、'):'社群經營與網站內容優化')+'。請問服務項目、合作方式與報價？'},
  social:{title:'洽詢社群經營方案',labels:['潛力新星方案','進階 Plus 方案','全方位達人方案'],message:choices=>
    '您好，我想了解 Facebook 和 Instagram 社群經營的'+(choices.length?choices.join('、'):'方案')+'。請問目前月費、素材需求、廣告代操費和贈品條件？'},
  web:{title:'洽詢網站製作',labels:['品牌官網','一頁式網站','電商網站','網站拉皮改版','金流串接'],message:choices=>
    '您好，我想洽詢'+(choices.length?choices.join('、'):'網站製作與改版')+'。請問需要準備哪些資料？可以先評估製作時間和費用嗎？'},
  designer:{title:'洽詢設計師一對一陪跑',labels:['定位與版面','作品拍攝','私訊回覆','LINE 經營','廣告成效','到店輔導'],message:choices=>
    '您好，我想了解每月 NT$ 9,800 的設計師一對一陪跑。'+(choices.length?'我想先了解'+choices.join('、')+'。':'')+'請問兩項健檢和到店輔導如何安排？'}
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
  hint.textContent={systems:'選擇想了解的系統，可複選。',tools:'選擇想了解的工具，可複選。',marketing:'需要哪些服務？可複選。',ads:'想在哪個平台投放？可複選。',web:'想製作或調整哪些項目？可複選。',social:'想比較哪些方案？可複選。',content:'想把哪些工作交給我們？可複選。',designer:'想先改善哪些項目？可複選。'}[type];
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
all('[data-intent]').forEach(b=>b.onclick=()=>inquire(b.dataset.intent,b.dataset.plan?[b.dataset.plan]:[]));
all('.product-actions button').forEach((b,i)=>b.onclick=()=>inquire('tools',[featured[i].name]));
$('#inquiry').onclick=()=>{
  const name=$('.catalog select').value;
  inquire(systemPages[name]?'systems':'tools',name?[name]:[]);
};
$('#close').onclick=()=>$('dialog').close();$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#brief').textContent);$('#status').textContent='已複製，請開啟 LINE 貼上並送出。'}catch{$('#status').textContent='請手動選取上方文字，複製到 LINE。'}};
const fields=[['私訊數',0,500,100,1,' 則'],['到店率',0,100,20,1,'%'],['平均客單價',100,10000,2000,100,' 元']];
fields.forEach(([name,min,max,value,step])=>$('#inputs').insertAdjacentHTML('beforeend',
  `<label>${name}<output aria-hidden="true"></output><input type="range" aria-label="${name}" min="${min}" max="${max}" value="${value}" step="${step}"></label>`));
const inputs=all('#inputs input');
function update(){
  const [messages,rate,price]=inputs.map((input,i)=>{
    const value=Number(input.value);
    const label=value.toLocaleString('zh-TW')+fields[i][5];
    input.previousElementSibling.value=label;
    input.setAttribute('aria-valuetext',label);
    return value;
  });
  const visits=messages*rate/100;
  $('.money').textContent='NT$ '+Math.round(visits*price).toLocaleString('zh-TW');
  $('#extra').textContent='預估每月到店 '+visits.toLocaleString('zh-TW',{maximumFractionDigits:2})+' 人';
  $('#formula').textContent=inputs.map(input=>input.previousElementSibling.value).join(' × ');
}
$('#inputs').oninput=update;
update();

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
stage('#partners','rise');
stage('.system-card','rise',.075);
stage('.web-group','rise',.06);
stage('#systems .actions','rise');
function setupClients(){
  const list=$('.client-logos');
  const [prev,play,next]=all('.client-controls button');
  let direction=1, stopped=false, visible=false, hovering=false, frame, last, position;
  const limit=()=>list.scrollWidth-list.clientWidth;
  function tick(time){
    position+=direction*Math.min(time-last,64)*.022;
    last=time;
    const end=limit();
    if(position>=end || position<=0){
      position=Math.max(0,Math.min(end,position));
      direction=position===0?1:-1;
    }
    list.scrollLeft=position;
    frame=requestAnimationFrame(tick);
  }
  function update(){
    cancelAnimationFrame(frame);
    play.hidden=!motion;
    play.setAttribute('aria-label',stopped?'開始輪播':'暫停輪播');
    play.querySelector('path').setAttribute('d',stopped?'M6 4l13 8-13 8Z':'M8 5v14M16 5v14');
    if(visible && !hovering && !stopped && motion && !document.hidden){
      position=list.scrollLeft;
      last=performance.now();
      frame=requestAnimationFrame(tick);
    }
  }
  function stop(){stopped=true;update()}
  function move(step){
    stop();
    direction=step;
    let target=list.scrollLeft+step*list.firstElementChild.getBoundingClientRect().width;
    if(step<0 && list.scrollLeft<=1)target=limit();
    if(step>0 && list.scrollLeft>=limit()-1)target=0;
    list.scrollTo({left:target,behavior:reduced.matches?'instant':'smooth'});
  }
  prev.onclick=()=>move(-1);
  next.onclick=()=>move(1);
  play.onclick=()=>{stopped=!stopped;update()};
  list.onmouseenter=()=>{hovering=true;update()};
  list.onmouseleave=()=>{hovering=false;update()};
  list.ontouchstart=list.onfocus=stop;
  list.addEventListener('wheel',e=>{if(e.deltaX)stop()},{passive:true});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(list);
  new ResizeObserver(update).observe(list);
  document.addEventListener('visibilitychange',update);
  reduced.addEventListener('change',update);
  toggle.addEventListener('click',update);
  update();
}
setupClients();
stage('.intro>small,.intro>h2,.intro>p,.intro>button','rise',.065,4);
stage('#marketing .services>div','rise',.07);
stage('.social-plans article','rise',.08);
stage('.plan-common,.plan-gifts,.social-foot','rise');
stage('#marketing .actions,.case-heading,.case-foot,#designer .plan-quote','rise');
stage('#case-list','zoom');
stage('#designer dl>div','rise',.06,4);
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

stage('#contact .actions','rise');
stage('.answers details','rise',.04);

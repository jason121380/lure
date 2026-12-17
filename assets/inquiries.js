const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const siteBase = new URL('../',document.currentScript.src);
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
const systemPages = {'meimate 門市端':'beautyos','meimate 設計師端':'meimate-b','meimate 顧客端':'meimate-c'};
const introPage = name => new URL((systemPages[name] || name) + '/', siteBase).href;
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
    '您好，我想了解 Facebook 和 Instagram 社群經營的'+(choices.length?choices.join('、'):'方案')+'。月費為每個品牌 NT$12,000 起，請問各方案的費用、素材需求與贈品條件？'},
  web:{title:'洽詢網站製作',labels:['品牌官網','一頁式網站','電商網站','網站拉皮改版','金流串接'],message:choices=>
    '您好，我想洽詢'+(choices.length?choices.join('、'):'網站製作與改版')+'。請問製作時間、維護費和需要準備的資料？'},
  designer:{title:'洽詢設計師一對一陪跑',labels:['定位與版面','作品拍攝','私訊回覆','LINE 經營','廣告成效','到店輔導'],message:choices=>
    '您好，我想了解設計師一對一陪跑（每位設計師每月 NT$9,800）。'+(choices.length?'我想先了解'+choices.join('、')+'。':'')+'請問兩項健檢、Google 商家課程和到店輔導如何安排？'}
};
function inquire(type,initial=[],origin=document.activeElement){
  const cfg=inquiryTypes[type];
  if (!cfg) return;
  const choices=[...new Set([...cfg.labels,...initial])];
  const selected=new Set(initial);
  const slots=$('#ask-options');
  const dialog=slots?.closest('dialog');
  if (!dialog || typeof dialog.showModal !== 'function') {
    window.open(window.lureLine?.prefill(cfg.message(initial)) || 'https://lin.ee/DGhde7E','_blank','noopener,noreferrer');
    return;
  }
  const launch=dialog.querySelector('.dialog-actions a');
  const copy=dialog.querySelector('#copy');
  launch.className='pill';
  copy.className='link';
  launch.after(copy);
  let backup=dialog.querySelector('.consult-manual');
  if (!backup && window.lureLine) {
    backup=document.createElement('a');
    backup.className='consult-manual';
    backup.href=window.lureLine.fallback;
    backup.target='_blank';
    backup.textContent='未帶入訊息？複製後前往官方 LINE';
    dialog.append(backup);
  }
  $('#ask-title').textContent=cfg.title;
  slots.replaceChildren();
  slots.dataset.kind=type;
  const hint=document.createElement('p');
  hint.textContent=cfg.hint || {systems:'選擇想了解的系統，可複選。',tools:'選擇想了解的工具，可複選。',marketing:'需要哪些服務？可複選。',ads:'想在哪個平台投放？可複選。',web:'想製作或調整哪些項目？可複選。',social:'想比較哪些方案？可複選。',content:'想把哪些工作交給我們？可複選。',designer:'想先改善哪些項目？可複選。'}[type];
  slots.append(hint);
  function refresh(){
    $('#brief').textContent=cfg.message([...selected]);
    $('#status').textContent=window.lureLine ? '開啟 LINE 後確認訊息再送出' : '複製訊息後，請開啟 LINE 貼上並送出。';
    if (!window.lureLine) return;
    launch.href=window.lureLine.prefill($('#brief').textContent);
    const tools=['tools','otherTools','systems'].includes(type);
    const labels=[...selected].map(item => item === 'meimate 門市端' ? 'meimate-store' : systemPages[item] || item).join('+');
    const meta={
      product:tools && labels ? labels : type,
      plan:tools ? 'none' : labels,
      source:origin?.closest('[data-source]')?.dataset.source || origin?.closest('section[id]')?.id || 'inquiry'
    };
    [launch,backup].forEach(el=>window.lureLine.labelLink(el,meta));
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
  dialog.showModal();
  document.dispatchEvent(new Event('lure:dialog'));
}
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-intent]:not([data-trial]):not([data-consult])');
  if(!button || event.defaultPrevented) return;
  event.preventDefault();
  inquire(button.dataset.intent,button.dataset.plan?[button.dataset.plan]:[],button);
});
const askClose=$('#close'), askCopy=$('#copy');
if(askClose) askClose.onclick=()=>askClose.closest('dialog').close();
if(askCopy) askCopy.onclick=async()=>{
  try{
    await navigator.clipboard.writeText($('#brief').textContent);
    $('#status').textContent='已複製，請開啟 LINE 貼上並送出。';
  }catch{
    const range=document.createRange();
    range.selectNodeContents($('#brief'));
    document.getSelection()?.removeAllRanges();
    document.getSelection()?.addRange(range);
    $('#status').textContent='請手動複製上方訊息，再到 LINE 貼上';
  }
};

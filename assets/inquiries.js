const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const siteBase = new URL('../',document.currentScript.src);
const rates = window.lurePricing;
const featured=[
  {...rates.products.luredash, interest:'我想用 AI 分析廣告成效、追蹤異常並取得優化建議。'},
  {...rates.products.lurebiz, interest:'我想管理各店的 Google 商家，追蹤負評並用 AI 擬好回覆。'},
  {...rates.products.lurechat, interest:'我想讓 AI 依照我的價目表與說話風格，協助我回覆顧客私訊。'},
  {...rates.products.lurebot, interest:'我想讓 AI 在現有 LINE 私人群組整理客人需求和待辦事項。'}
];
const icon=d=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
const systemPages = {[rates.meimate.store.name]:'beautyos',[rates.meimate.mobile.name]:'meimate-b',[rates.meimate.customer.name]:'meimate-c'};
const introPage = name => new URL((systemPages[name] || name) + '/', siteBase).href;
const inquiryTypes={
  systems:{title:'洽詢店務及預約系統',labels:Object.keys(systemPages),message:choices=>{
    const selected = choices.map(name => Object.values(rates.meimate).find(p => p.name === name));
    const info = selected.map(p => p.name + '（' + p.unit + (p.monthly ? '每月 ' + rates.money(p.monthly) : '，顧客免費') + '）');
    return '您好，我想了解 ' + (info.join('、') || 'meimate 店務及預約系統') + '。請問適合我的使用方式及導入流程？';
  }},
  tools:{title:'詢問訂閱月費',labels:featured.map(f=>f.name),message:choices=>{
    if(!choices.length)return '您好，請依照我的需求推薦適合的 AI 工具，並說明單一產品與整合方案的月費。';
    const product=choices.length===1?featured.find(f=>f.name===choices[0]):null;
    const info = choices.map(name => name+'（月費 '+rates.money(rates.products[name].plans[0].monthly)+' 起）');
    return '您好，我想了解 '+info.join('、')+'。'+(product?product.interest:'')+'請問使用額度、試用條件與正式報價？';
  }},
  marketing:{title:'洽詢數位行銷',labels:['廣告代操','社群經營','網站內容與 SEO','網站製作與改版','設計師一對一陪跑'],message:choices=>
    '您好，我想了解'+(choices.length?choices.join('、'):'數位行銷服務')+'。可以依照我的需求，建議適合的服務和預算嗎？'},
  ads:{title:'洽詢廣告代操',labels:['Facebook','Instagram','Threads','Google','TikTok'],message:choices=>
    '您好，我想了解'+(choices.length?' '+choices.join('、')+' ':'')+'廣告代操。請問如何評估門市商圈、選擇投放平台與分配廣告預算？代操服務費怎麼計算？'},
  content:{title:'洽詢社群與 SEO',labels:['Facebook 社群經營','Instagram 社群經營','網站內容','SEO 優化'],message:choices=>
    '您好，我想了解'+(choices.length?choices.join('、'):'社群經營與網站內容優化')+'。請問服務項目、合作方式與報價？'},
  social:{title:'洽詢社群經營方案',labels:['潛力新星方案','進階 Plus 方案','全方位達人方案'],message:choices=>
    '您好，我想了解 Facebook 和 Instagram 社群經營的'+(choices.length?choices.join('、'):'方案')+'。月費為每個品牌 '+rates.money(rates.services.social[0])+' 起，請問各方案的費用、素材需求與贈品條件？'},
  web:{title:'洽詢網站製作',labels:['品牌官網','一頁式網站','電商網站','網站拉皮改版','金流串接'],message:choices=>
    '您好，我想洽詢'+(choices.length?choices.join('、'):'網站製作與改版')+'。請問製作時間、維護費和需要準備的資料？'},
  designer:{title:'洽詢設計師一對一陪跑',labels:['定位與版面','作品拍攝','私訊回覆','LINE 經營','廣告成效','到店輔導'],message:choices=>
    '您好，我想了解設計師一對一陪跑（每位設計師每月 '+rates.money(rates.services.designer)+'）。'+(choices.length?'我想先了解'+choices.join('、')+'。':'')+'請問兩項健檢、Google 商家課程和到店輔導如何安排？'}
};
function inquire(type,initial=[],origin=document.activeElement){
  const cfg=inquiryTypes[type];
  if (!cfg) return;
  const choices=[...new Set([...cfg.labels,...initial])];
  const selected=new Set(initial);
  const slots=$('#ask-options');
  const dialog=slots?.closest('dialog');
  const source=origin?.closest('[data-source]')?.dataset.source || origin?.closest('section[id]')?.id || 'inquiry';
  // consult.js adds the page, button and ad the inquiry came from. The visitor sees it in the draft.
  const compose=items=>cfg.message(items)+(window.lureLine?.reference(source) || '');
  if (!dialog || typeof dialog.showModal !== 'function') {
    window.open(window.lureLine?.prefill(compose(initial)) || 'https://lin.ee/DGhde7E','_blank','noopener,noreferrer');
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
  // This dialog uses a read-only preview. Let the visitor remove the reference here too.
  const ticket=window.lureLine?.openDraft?.({source,product:type}) || '';
  const include=document.createElement('input');
  if(ticket){
    include.type='checkbox';
    include.checked=true;
    const label=document.createElement('label');
    label.append(include,'附上諮詢編號');
    slots.append(label);
    include.onchange=refresh;
    // Keep the reference out of page links that other analytics scripts may read.
    launch.onclick=event=>{
      event.preventDefault();
      window.open(window.lureLine.prefill($('#brief').textContent),'_blank','noopener,noreferrer');
    };
  }else launch.onclick=null;
  function refresh(){
    $('#brief').textContent=compose([...selected])+(include.checked?ticket:'');
    $('#status').textContent=window.lureLine ? '開啟 LINE 後確認訊息再送出' : '複製訊息後，請開啟 LINE 貼上並送出。';
    if (!window.lureLine) return;
    launch.href=ticket?window.lureLine.fallback:window.lureLine.prefill($('#brief').textContent);
    const tools=['tools','otherTools','systems'].includes(type);
    const labels=[...selected].map(item => item === rates.meimate.store.name ? 'meimate-store' : systemPages[item] || item).join('+');
    const meta={
      product:tools && labels ? labels : type,
      plan:tools ? 'none' : labels,
      source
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

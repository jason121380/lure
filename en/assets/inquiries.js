// Built by scripts/i18n.cjs from assets/inquiries.js. Do not edit: change assets/inquiries.js or i18n/en/assets/inquiries.js.json.
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const siteBase = new URL('../',document.currentScript.src);
const rates = window.lurePricing;
const featured=[
  {...rates.products.luredash, interest:'I\'d like to use AI to analyze ad performance, catch anomalies, and get optimization tips. '},
  {...rates.products.lurebiz, interest:'I\'d like to manage each salon\'s Google Business Profile, track negative reviews, and have AI draft replies. '},
  {...rates.products.lurechat, interest:'I\'d like AI to help me reply to client messages, using my price list and my tone. '},
  {...rates.products.lurebot, interest:'I\'d like AI to organize client requests and to-dos in my existing private LINE groups. '}
];
const icon=d=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
const systemPages = {[rates.meimate.store.name]:'beautyos',[rates.meimate.mobile.name]:'meimate-b',[rates.meimate.customer.name]:'meimate-c'};
const introPage = name => new URL((systemPages[name] || name) + '/', siteBase).href;
const inquiryTypes={
  systems:{title:'Ask about salon management & booking',labels:Object.keys(systemPages),message:choices=>{
    const selected = choices.map(name => Object.values(rates.meimate).find(p => p.name === name));
    const info = selected.map(p => p.name + ' (' + p.unit + (p.monthly ? ', monthly fee: ' + rates.money(p.monthly) : ', free for clients') + ')');
    return 'Hi, I\'d like to know more about  ' + (info.join(', ') || 'the meimate salon management & booking system') + '. How should I use it, and what does setup involve?';
  }},
  tools:{title:'Ask about monthly pricing',labels:featured.map(f=>f.name),message:choices=>{
    if(!choices.length)return 'Hi, could you recommend AI tools for my needs and explain the monthly prices for single products and bundles?';
    const product=choices.length===1?featured.find(f=>f.name===choices[0]):null;
    const info = choices.map(name => name+' (from '+rates.money(rates.products[name].plans[0].monthly)+' per month)');
    return 'Hi, I\'d like to know more about  '+info.join(', ')+'. '+(product?product.interest:'')+'What are the usage limits, trial terms, and full pricing?';
  }},
  marketing:{title:'Ask about digital marketing',labels:['Managed ads','Social media management','Website content & SEO','Website design & redesign','1-on-1 stylist coaching'],message:choices=>
    'Hi, I\'d like to know more about '+(choices.length?choices.join(', '):'digital marketing services')+'. Could you suggest services and a budget that fit my needs?'},
  ads:{title:'Ask about managed ads',labels:['Facebook','Instagram','Threads','Google','TikTok'],message:choices=>
    'Hi, I\'d like to know more about '+(choices.length?' '+choices.join(', ')+' ':'')+'managed ads. How do you assess my salon\'s area, choose ad platforms, and split the ad budget? How is the management fee calculated?'},
  content:{title:'Ask about social media & SEO',labels:['Facebook management','Instagram management','Website content','SEO'],message:choices=>
    'Hi, I\'d like to know more about '+(choices.length?choices.join(', '):'social media management and website content')+'. What services do you offer, how do we work together, and what does it cost?'},
  social:{title:'Ask about social media plans',labels:['Rising Star plan','Advanced Plus plan','All-Round Pro plan'],message:choices=>
    'Hi, I\'d like to know more about the Facebook and Instagram social media management '+(choices.length?choices.join(', '):'plans')+'. Pricing starts at '+rates.money(rates.services.social[0])+' per brand per month. What does each plan cost, what content do you need from me, and what are the bonus terms?'},
  web:{title:'Ask about website design',labels:['Brand website','One-page website','E-commerce website','Website refresh','Payment integration'],message:choices=>
    'Hi, I\'d like to ask about '+(choices.length?choices.join(', '):'Website design & redesign')+'. What\'s the timeline and maintenance fee, and what do I need to prepare?'},
  designer:{title:'Ask about 1-on-1 stylist coaching',labels:['Positioning & profile layout','Portfolio photos','Message replies','LINE marketing','Ad performance','In-salon coaching'],message:choices=>
    'Hi, I\'d like to know more about 1-on-1 stylist coaching (per stylist, monthly fee: '+rates.money(rates.services.designer)+'). '+(choices.length?'First, I\'d like to work on '+choices.join(', ')+'. ':'')+'How are the two check-ups, the Google Business Profile course, and the in-salon coaching scheduled?'}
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
    backup.textContent='Message not filled in? Copy it and open our LINE (we reply in Chinese)';
    dialog.append(backup);
  }
  $('#ask-title').textContent=cfg.title;
  slots.replaceChildren();
  slots.dataset.kind=type;
  const hint=document.createElement('p');
  hint.textContent=cfg.hint || {systems:'Choose the systems you\'re interested in. You can pick more than one.',tools:'Choose the tools you\'re interested in. You can pick more than one.',marketing:'Which services do you need? You can pick more than one.',ads:'Where do you want to advertise? You can pick more than one.',web:'What do you want to build or update? You can pick more than one.',social:'Which plans do you want to compare? You can pick more than one.',content:'What would you like us to handle? You can pick more than one.',designer:'What do you want to improve first? You can pick more than one.'}[type];
  slots.append(hint);
  // This dialog uses a read-only preview. Let the visitor remove the reference here too.
  const ticket=window.lureLine?.openDraft?.({source,product:type}) || '';
  const include=document.createElement('input');
  if(ticket){
    include.type='checkbox';
    include.checked=true;
    const label=document.createElement('label');
    label.append(include,'Include inquiry ID');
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
    $('#status').textContent=window.lureLine ? 'Check the message in LINE before you send it.' : 'Copy the message, then open LINE, paste it, and send.';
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
    $('#status').textContent='Copied. Open LINE, paste it, and send.';
  }catch{
    const range=document.createRange();
    range.selectNodeContents($('#brief'));
    document.getSelection()?.removeAllRanges();
    document.getSelection()?.addRange(range);
    $('#status').textContent='Copy the message above by hand, then paste it in LINE.';
  }
};

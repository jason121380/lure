/* One shared LINE draft editor. Ordinary links still work with JavaScript disabled. */
(() => {
  'use strict';
  if (window.lureLine) return;
  const fallback = 'https://lin.ee/DGhde7E';
  // Official account ID returned by the existing short link.
  const prefill = text => 'https://line.me/R/oaMessage/%40622mpcjb/?' + encodeURIComponent(text.trim());
  const {products, bundles, meimate, money} = window.lurePricing;
  const packages = Object.values(bundles);
  const systems = {beautyos:meimate.store, 'meimate-store':meimate.store, 'meimate-b':meimate.mobile, 'meimate-c':meimate.customer};
  const names = {
    ...Object.fromEntries(Object.values(products).map(p => [p.name, p.name])),
    ...Object.fromEntries(Object.entries(systems).map(([id, system]) => [id, system.name])),
    bundle:'推薦方案', enterprise:'企業客製方案',
    marketing:'數位行銷', social:'社群經營', ads:'廣告代操', web:'網站製作', seo:'網站內容與 SEO',
    designer:'設計師一對一陪跑', audit:'美業健檢', systems:'店務及預約系統', security:'資料安全',
    lurevid:'lurevid', luremusic:'luremusic', lureline:'lureline', luresign:'luresign'
  };
  const route = location.pathname.replace(/\/index\.html$|\/$/, '').split('/').pop();
  const page = document.body.dataset.product || (Object.hasOwn(names,route) ? route : '');
  const trigger = 'a[data-trial],button[data-trial],a[data-consult],button[data-consult],a[href="' + fallback + '"]';
  // Sales reads this code in the chat to learn which page, button and ad a lead came from.
  // It is part of the visible draft, so the visitor can read it and remove it before sending.
  const base = new URL('../', document.currentScript.src).pathname;
  const here = (location.pathname.startsWith(base) ? location.pathname.slice(base.length) : '')
    .replace(/(?:index)?\.html$/, '').split('/').filter(Boolean).join('-') || 'home';
  const safe = value => typeof value === 'string' && /^[a-z0-9_.-]{1,64}$/i.test(value);
  function reference(source) {
    let ad = {};
    try { ad = JSON.parse(sessionStorage.getItem('lure:campaign')) || {}; } catch { /* private browsing */ }
    let search;
    try { search = JSON.parse(sessionStorage.getItem('lure:search')); } catch { /* private browsing */ }
    const engine = ['google','bing','duckduckgo'].includes(search) && !navigator.globalPrivacyControl && navigator.doNotTrack !== '1' ? search : '';
    const origin = [...new Set([here, source === route ? '' : source])].filter(safe).join('/');
    const campaign = [ad.source, ad.campaign].filter(safe).join('/');
    const ref = engine && !campaign ? 'via-' + engine + '/' + origin : origin;
    return '\n（來源代碼：' + ref + (campaign ? '，廣告：' + campaign : '') + '）';
  }
  function context(link) {
    const trial = link.hasAttribute('data-trial') || link.dataset.consult === 'trial' || /試用/.test(link.textContent);
    let product = link.closest('[data-product]')?.dataset.product || page;
    if (trial && !Object.hasOwn(names,product)) product = '';
    const plan = link.closest('[data-plan]')?.dataset.plan || link.closest('.plan')?.querySelector('h3')?.textContent.trim() ||
      (trial && products[product] ? 'solo' : '');
    const planLabel = link.closest('[data-plan-label]')?.dataset.planLabel || plan;
    const source = link.closest('[data-source]')?.dataset.source || link.closest('section[id]')?.id ||
      (link.closest('header') ? 'header' : link.closest('footer') ? 'footer' : route || 'home');
    return {product, plan, planLabel, source, trial};
  }
  function draft(link, {product, plan, planLabel, trial}) {
    if (link.dataset.message) return link.dataset.message;
    const request = trial ? '您好，我想申請試用 ' : '您好，我想了解 ';
    const bundle = product === 'bundle' && packages.find(p => p.id === plan);
    if (bundle) {
      const includes = bundle.products.map(id => products[id] ? id + ' Solo' : systems[id].name);
      return request + bundle.name + ' ' + bundle.title + '（月費 ' + money(bundle.monthly) +
        '），包含 ' + includes.join('、') + '。請問試用條件、使用額度與正式報價？';
    }
    const item = products[product];
    const tier = item?.plans.find(t => t.id === plan.toLowerCase());
    if (tier) {
      const unit = (/^[a-z]/i.test(item.unit) ? ' ' : '') + item.unit;
      const quantity = tier.limit == null ? item.unit + '不限' :
        (tier.provisional ? '暫定 ' : '') + tier.limit + ' ' + item.counter + (tier.minimum ? '以上的' : '') + unit;
      const rate = tier.monthly == null ? money(null) : '月費 ' + money(tier.monthly) + (tier.minimum ? ' 起' : '');
      return request + item.name + ' ' + tier.name + '（' + quantity + '，' + rate + '）。請協助確認使用額度與' +
        (trial ? '試用條件。' : '正式報價。');
    }
    if (product === 'enterprise') return '您好，我想了解企業客製方案。請協助評估多店管理、大量帳號與導入需求，並提供報價。';
    if (systems[product]) {
      const system = systems[product];
      const rate = system.monthly ? system.unit + '每月 ' + money(system.monthly) : system.unit + '，顧客免費';
      return request + system.name + '（' + rate + '）。請問如何申請使用？';
    }
    const feature = link.dataset.topic || link.closest('.feature,.panel,.duo article')?.querySelector('.kicker,.measure')?.textContent.trim();
    const name = names[product] || '';
    const subject = [name && !planLabel.includes(name) ? name : '', planLabel].filter(Boolean).join(' ');
    const topic = subject ? ' ' + subject : '';
    if (trial) return '您好，我想申請試用' + (topic || '美業 AI 工具') +
      (product === 'lurebiz' ? '，請問門市試用額度與人工開通流程？' : '，請問需要準備哪些資料？');
    if (link.dataset.consult === 'activate') return '您好，我想了解' + topic + ' 的開通方式，請問需要準備哪些資料？';
    if (feature) return '您好，我想了解' + topic + ' 的「' + feature + '」，請問這項功能怎麼使用？';
    if (planLabel) return '您好，我想了解' + topic + '，請協助確認費用與申請方式';
    if (!name) return '您好，請協助我依照顧客經營、門市管理或廣告投放需求選擇方案。';
    return '您好，我想了解' + topic + '，請問有哪些方案？可以如何導入？';
  }
  // Analytics reads only these fixed routing labels, never the LINE URL or draft.
  function labelLink(link, ctx) {
    link.dataset.lineOutbound = ctx.trial ? 'trial' : 'consult';
    link.dataset.product = ctx.product || 'all';
    link.dataset.plan = ctx.plan || 'none';
    link.dataset.source = ctx.source;
    link.rel = 'noopener noreferrer';
  }
  // The random reference joins a draft to a message only if the visitor chooses to send it.
  // No draft text goes to analytics. A blocked beacon leaves the draft unchanged.
  function openDraft({product, plan, source}) {
    if (!window.lureJourney) return '';
    const bytes = crypto.getRandomValues(new Uint8Array(12));
    const ticket = Array.from(bytes, byte => byte.toString(16).padStart(2,'0')).join('');
    return window.lureJourney.track('draft_open', {product, plan, source, ticket})
      ? '\n' + '諮詢編號：' + ticket : '';
  }
  window.lureLine = {fallback, prefill, labelLink, reference, openDraft};
  const dialog = document.createElement('dialog');
  if (typeof dialog.showModal !== 'function') {
    document.addEventListener('click', event => {
      const link = event.target.closest(trigger);
      if (!link || link.closest('dialog') || event.defaultPrevented) return;
      const ctx = context(link);
      labelLink(link, ctx);
      const url = prefill(draft(link, ctx) + reference(ctx.source));
      if (link.tagName === 'A') link.href = url;
      else window.open(url, '_blank', 'noopener,noreferrer');
    });
    return;
  }
  dialog.id = 'consult';
  dialog.className = 'site-dialog';
  dialog.setAttribute('aria-labelledby','consult-title');
  dialog.setAttribute('aria-describedby','consult-guide');
  dialog.innerHTML = `
    <button type="button" class="consult-close dialog-close" aria-label="關閉諮詢視窗" autofocus>×</button>
    <p class="consult-brand"></p>
    <h2 id="consult-title" class="dialog-title">用 LINE 諮詢</h2>
    <p id="consult-guide">開啟 LINE 後確認訊息再送出</p>
    <div class="consult-choice">
      <label for="consult-product">想試用的產品或方案<span>月費</span></label>
      <select id="consult-product"><option value="">請顧問推薦</option></select>
    </div>
    <label for="consult-message">諮詢訊息<span>可自行修改</span></label>
    <textarea id="consult-message" rows="3" maxlength="500" autocomplete="off"></textarea>
    <div class="dialog-actions">
      <a class="consult-open pill" href="${fallback}" target="_blank" rel="noopener noreferrer">開啟 LINE</a>
      <button type="button" class="consult-copy">複製訊息</button>
    </div>
    <p class="consult-status" role="status"></p>
    <p class="consult-manual">沒有帶入訊息？請先複製後到<a href="${fallback}" target="_blank" rel="noopener noreferrer">官方 LINE</a>貼上</p>`;
  document.body.append(dialog);
  const find = selector => dialog.querySelector(selector);
  const message = find('textarea');
  const copy = find('.consult-copy');
  const status = find('.consult-status');
  const launch = find('.consult-open');
  const choose = find('select');
  const offerChoices = [
    ...packages.map(p => ({product:'bundle', plan:p.id, name:p.name, monthly:p.monthly})),
    ...Object.values(products).map(p => ({product:p.name, plan:'solo', name:p.name + ' Solo', monthly:p.plans[0].monthly})),
    {product:'meimate-b', plan:'meimate-mobile', ...meimate.mobile},
    {product:'meimate-store', plan:'meimate-store', ...meimate.store}
  ];
  offerChoices.forEach(p => choose.add(new Option(p.name + ' · ' + money(p.monthly) + '／月', p.product === 'bundle' ? p.plan : p.product)));
  let opener, ctx, ticket = '';

  function refresh() {
    const empty = !message.value.trim();
    copy.disabled = empty;
    copy.textContent = '複製訊息';
    // Edited text, cost estimates and audit numbers stay out of outbound link measurement.
    launch.href = empty || ticket || opener?.matches('#budget-inquiry,#audit-inquiry') || message.value !== message.defaultValue
      ? fallback : prefill(message.value);
    status.textContent = '';
  }
  function render() {
    find('.consult-brand').textContent = ctx.product === 'bundle' ? ctx.planLabel : names[ctx.product] || 'lure.ai';
    find('#consult-title').textContent = ctx.trial ? '用 LINE 申請試用' : '用 LINE 諮詢';
    find('#consult-guide').textContent = ctx.trial && ctx.product === 'lurebiz'
      ? '帳號由管理員人工開通，請在 LINE 確認訊息再送出' : '開啟 LINE 後確認訊息再送出';
    dialog.querySelectorAll('a').forEach(link => labelLink(link,ctx));
    message.value = message.defaultValue = draft(opener,ctx) + reference(ctx.source) + ticket;
    refresh();
    fit();
  }
  // Show the whole draft. The visitor should not need to scroll inside the box to see what will be sent.
  function fit() {
    if (!dialog.open) return;
    message.style.height = 'auto';
    message.style.height = message.scrollHeight + 'px';
  }
  choose.onchange = () => {
    const selection = offerChoices[choose.selectedIndex - 1];
    ctx.product = selection?.product || '';
    ctx.plan = selection?.plan || '';
    ctx.planLabel = selection?.name || '';
    if (selection) window.dispatchEvent(new CustomEvent('lure:track', {detail:{
      event:'select_plan', product:ctx.product, plan:ctx.plan, source:ctx.source
    }}));
    render();
  };
  message.addEventListener('input', () => {
    // Do not reinsert a reference the visitor removed when they change plans.
    if (ticket && !message.value.includes(ticket)) ticket = '';
    refresh();
  });
  launch.addEventListener('click', event => {
    if (launch.href !== fallback || !message.value.trim()) return;
    // Only the intentional LINE handoff receives the user's edited message.
    event.preventDefault();
    window.open(prefill(message.value), '_blank', 'noopener,noreferrer');
  });
  copy.onclick = async () => {
    const text = message.value;
    try {
      await navigator.clipboard.writeText(text);
      if (!dialog.open || message.value !== text) return;
      copy.textContent = '已複製';
      status.textContent = '已複製訊息，請在 LINE 貼上並送出';
    } catch {
      if (!dialog.open || message.value !== text) return;
      message.focus();
      message.select();
      status.textContent = '請手動複製已選取的訊息，再到 LINE 貼上';
    }
  };
  document.querySelectorAll(trigger).forEach(link => {
    if (link.closest('dialog')) return;
    link.setAttribute('aria-haspopup','dialog');
    link.setAttribute('aria-controls',dialog.id);
  });
  document.addEventListener('click', event => {
    const link = event.target.closest(trigger);
    if (!link || link.closest('dialog') || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    opener = link;
    ctx = context(link);
    ticket = openDraft(ctx);
    const generic = ctx.trial && !ctx.plan && !link.dataset.message && !systems[ctx.product];
    find('.consult-choice').hidden = !generic;
    if (generic) ctx.product = choose.value = '';
    render();
    dialog.showModal();
    fit();
    dialog.scrollTop = 0;
    document.dispatchEvent(new Event('lure:dialog'));
  });
  find('.consult-close').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    message.value = message.defaultValue = '';
    launch.href = fallback;
    ticket = '';
    const restore = opener?.closest('.lulu-widget') ? document.getElementById('lulu-launcher') : opener;
    restore?.focus({preventScroll:true});
    document.dispatchEvent(new Event('lure:dialog'));
  });
})();

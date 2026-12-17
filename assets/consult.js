/* One shared LINE draft editor. Ordinary links still work with JavaScript disabled. */
(() => {
  'use strict';
  if (window.lureLine) return;
  const fallback = 'https://lin.ee/DGhde7E';
  // Official account ID returned by the existing short link.
  const prefill = text => 'https://line.me/R/oaMessage/%40622mpcjb/?' + encodeURIComponent(text.trim());
  const names = {
    luredash:'luredash', lurechat:'lurechat', lurebiz:'lurebiz', lurebot:'lurebot',
    beautyos:'BeautyOS', 'meimate-store':'meimate 門市端', 'meimate-b':'meimate 設計師端', 'meimate-c':'meimate 顧客端',
    marketing:'數位行銷', social:'社群經營', ads:'廣告代操', web:'網站製作', seo:'網站內容與 SEO',
    designer:'設計師一對一陪跑', audit:'美業健檢', systems:'店務及預約系統', security:'資料安全',
    lurevid:'lurevid', luremusic:'luremusic', lureline:'lureline', luresign:'luresign'
  };
  const plans = {essential:'Essential', growth:'Growth', business:'Business',
    starter:'Starter', pro:'Pro', enterprise:'Enterprise'};
  const route = location.pathname.replace(/\/index\.html$|\/$/, '').split('/').pop();
  const page = document.body.dataset.product || (Object.hasOwn(names,route) ? route : '');
  const trigger = 'a[data-trial],button[data-trial],a[data-consult],button[data-consult],a[href="' + fallback + '"]';
  const trialOptions = ['luredash','lurechat','lurebiz','lurebot'];
  function context(link) {
    const trial = link.hasAttribute('data-trial') || link.dataset.consult === 'trial' || /試用/.test(link.textContent);
    let product = link.closest('[data-product]')?.dataset.product || page;
    if (trial && !Object.hasOwn(names,product)) product = '';
    const plan = link.closest('[data-plan]')?.dataset.plan || link.closest('.plan')?.querySelector('h3')?.textContent.trim() || '';
    const planLabel = link.closest('[data-plan-label]')?.dataset.planLabel || plans[plan] || plan;
    const source = link.closest('[data-source]')?.dataset.source || link.closest('section[id]')?.id ||
      (link.closest('header') ? 'header' : link.closest('footer') ? 'footer' : route || 'home');
    return {product, plan, planLabel, source, trial};
  }
  function draft(link, {product, planLabel, trial}) {
    if (link.dataset.message) return link.dataset.message;
    const feature = link.dataset.topic || link.closest('.feature,.panel,.duo article')?.querySelector('.kicker,.measure')?.textContent.trim();
    const name = names[product] || '';
    const subject = [name && !planLabel.includes(name) ? name : '', planLabel].filter(Boolean).join(' ');
    const topic = subject ? ' ' + subject : '';
    if (trial) return '您好，我想申請試用' + (topic || '美業 AI 工具') +
      (product === 'lurebiz' ? '，請問門市試用額度與人工開通流程？' : '，請問需要準備哪些資料？');
    if (link.dataset.consult === 'activate') return '您好，我想了解' + topic + ' 的開通方式，請問需要準備哪些資料？';
    if (feature) return '您好，我想了解' + topic + ' 的「' + feature + '」，請問這項功能怎麼使用？';
    if (planLabel) return '您好，我想了解' + topic + '，請協助確認費用與申請方式';
    if (!name) return '您好，我想請顧問協助評估適合門市的產品與方案';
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
  window.lureLine = {fallback, prefill, labelLink};
  const dialog = document.createElement('dialog');
  if (typeof dialog.showModal !== 'function') {
    document.addEventListener('click', event => {
      const link = event.target.closest(trigger);
      if (!link || link.closest('dialog') || event.defaultPrevented) return;
      const ctx = context(link);
      labelLink(link, ctx);
      const url = prefill(draft(link, ctx));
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
      <label for="consult-product">想試用的產品</label>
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
  trialOptions.forEach(key => choose.add(new Option(names[key], key)));
  let opener, ctx;

  function refresh() {
    const empty = !message.value.trim();
    copy.disabled = empty;
    copy.textContent = '複製訊息';
    // Edited text and cost estimates stay out of outbound link measurement.
    launch.href = empty || opener?.id === 'budget-inquiry' || message.value !== message.defaultValue
      ? fallback : prefill(message.value);
    status.textContent = '';
  }
  function render() {
    find('.consult-brand').textContent = names[ctx.product] || 'lure.ai';
    find('#consult-title').textContent = ctx.trial ? '用 LINE 申請試用' : '用 LINE 諮詢';
    find('#consult-guide').textContent = ctx.trial && ctx.product === 'lurebiz'
      ? '帳號由管理員人工開通，請在 LINE 確認訊息再送出' : '開啟 LINE 後確認訊息再送出';
    dialog.querySelectorAll('a').forEach(link => labelLink(link,ctx));
    message.value = message.defaultValue = draft(opener,ctx);
    refresh();
  }
  choose.onchange = () => {
    ctx.product = choose.value;
    render();
  };
  message.addEventListener('input', refresh);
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
    const generic = ctx.trial && !ctx.plan && !link.dataset.message && !trialOptions.includes(ctx.product) && ctx.product !== 'beautyos' &&
      !ctx.product?.startsWith('meimate-');
    find('.consult-choice').hidden = !generic;
    if (generic) ctx.product = choose.value = '';
    render();
    dialog.showModal();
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
    message.value = message.defaultValue = '';
    launch.href = fallback;
    const restore = opener?.closest('.lulu-widget') ? document.getElementById('lulu-launcher') : opener;
    restore?.focus({preventScroll:true});
    document.dispatchEvent(new Event('lure:dialog'));
  });
})();

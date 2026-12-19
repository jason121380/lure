// Built by scripts/i18n.cjs from assets/consult.js. Do not edit: change assets/consult.js or i18n/en/assets/consult.js.json.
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
    bundle:'Recommended plans', enterprise:'Enterprise custom plan',
    marketing:'Digital marketing', social:'Social media management', ads:'Managed ads', web:'Website design', seo:'Website content & SEO',
    designer:'1-on-1 stylist coaching', audit:'Beauty business check-up', systems:'Salon management & booking', security:'Data security',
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
    return '\n(Ref code / 來源代碼: ' + ref + (campaign ? ', ad: ' + campaign : '') + ')';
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
    const request = trial ? 'Hi, I\'d like to try ' : 'Hi, I\'d like to know more about ';
    const bundle = product === 'bundle' && packages.find(p => p.id === plan);
    if (bundle) {
      const includes = bundle.products.map(id => products[id] ? id + ' Solo' : systems[id].name);
      return request + bundle.name + ' ' + bundle.title + ' (monthly fee: ' + money(bundle.monthly) +
        '), which includes ' + includes.join(', ') + '. What are the trial terms, usage limits, and full pricing?';
    }
    const item = products[product];
    const tier = item?.plans.find(t => t.id === plan.toLowerCase());
    if (tier) {
      const unit = (/^[a-z]/i.test(item.unit) ? ' ' : '') + item.unit;
      const quantity = tier.limit == null ? item.unit + ': unlimited' :
        (tier.provisional ? 'provisional ' : '') + tier.limit + ' ' + item.counter + (tier.minimum ? ' (or more)' : '') + unit;
      const rate = tier.monthly == null ? money(null) : 'monthly fee: ' + money(tier.monthly) + (tier.minimum ? ' and up' : '');
      return request + item.name + ' ' + tier.name + ' (' + quantity + ', ' + rate + '). Please confirm the usage limits and ' +
        (trial ? 'trial terms.' : 'full pricing.');
    }
    if (product === 'enterprise') return 'Hi, I\'d like to know more about the Enterprise custom plan. Please help assess our multi-salon management, account volume, and onboarding needs, and send a quote.';
    if (systems[product]) {
      const system = systems[product];
      const rate = system.monthly ? system.unit + ', monthly fee: ' + money(system.monthly) : system.unit + ', free for clients';
      return request + system.name + ' (' + rate + '). How do I sign up?';
    }
    const feature = link.dataset.topic || link.closest('.feature,.panel,.duo article')?.querySelector('.kicker,.measure')?.textContent.trim();
    const name = names[product] || '';
    const subject = [name && !planLabel.includes(name) ? name : '', planLabel].filter(Boolean).join(' ');
    const topic = subject ? ' ' + subject : '';
    if (trial) return 'Hi, I\'d like to try' + (topic || ' AI tools for my beauty business') +
      (product === 'lurebiz' ? '. What are the salon trial limits, and how does manual activation work?' : '. What information do I need to prepare?');
    if (link.dataset.consult === 'activate') return 'Hi, I\'d like to know more about' + topic + ' activation. What information do I need to prepare?';
    if (feature) return 'Hi, I\'d like to know more about' + topic + ' and its "' + feature + '" feature. How do I use it?';
    if (planLabel) return 'Hi, I\'d like to know more about' + topic + '. Could you confirm the pricing and how to sign up?';
    if (!name) return 'Hi, could you help me choose a plan for my needs: client management, salon management, or ads?';
    return 'Hi, I\'d like to know more about' + topic + '. What plans are available, and how do I get started?';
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
      ? '\n' + 'Inquiry ID: ' + ticket : '';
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
    <button type="button" class="consult-close dialog-close" aria-label="Close the inquiry window" autofocus>×</button>
    <p class="consult-brand"></p>
    <h2 id="consult-title" class="dialog-title">Ask on LINE</h2>
    <p id="consult-guide">Check the message in LINE before you send it.</p>
    <div class="consult-choice">
      <label for="consult-product">Product or plan to try<span>Monthly price</span></label>
      <select id="consult-product"><option value="">Let an advisor recommend one</option></select>
    </div>
    <label for="consult-message">Your message<span>You can edit it</span></label>
    <textarea id="consult-message" rows="3" maxlength="500" autocomplete="off"></textarea>
    <div class="dialog-actions">
      <a class="consult-open pill" href="${fallback}" target="_blank" rel="noopener noreferrer">Open LINE (we reply in Chinese)</a>
      <button type="button" class="consult-copy">Copy message</button>
    </div>
    <p class="consult-status" role="status"></p>
    <p class="consult-manual">Message not filled in? Copy it, then paste it in our <a href="${fallback}" target="_blank" rel="noopener noreferrer">LINE Official Account</a>.</p>`;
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
  offerChoices.forEach(p => choose.add(new Option(p.name + ' · ' + money(p.monthly) + '/month', p.product === 'bundle' ? p.plan : p.product)));
  let opener, ctx, ticket = '';

  function refresh() {
    const empty = !message.value.trim();
    copy.disabled = empty;
    copy.textContent = 'Copy message';
    // Edited text, cost estimates and audit numbers stay out of outbound link measurement.
    launch.href = empty || ticket || opener?.matches('#budget-inquiry,#audit-inquiry') || message.value !== message.defaultValue
      ? fallback : prefill(message.value);
    status.textContent = '';
  }
  function render() {
    find('.consult-brand').textContent = ctx.product === 'bundle' ? ctx.planLabel : names[ctx.product] || 'lure.ai';
    find('#consult-title').textContent = ctx.trial ? 'Request a trial on LINE' : 'Ask on LINE';
    find('#consult-guide').textContent = ctx.trial && ctx.product === 'lurebiz'
      ? 'An admin activates accounts by hand. Check the message in LINE before you send it.' : 'Check the message in LINE before you send it.';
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
      copy.textContent = 'Copied';
      status.textContent = 'Message copied. Paste it in LINE and send.';
    } catch {
      if (!dialog.open || message.value !== text) return;
      message.focus();
      message.select();
      status.textContent = 'Copy the selected message by hand, then paste it in LINE.';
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

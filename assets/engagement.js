/* Sitewide Lulu menu and conversion tracking. Load after the page's own controls. */
(() => {
  'use strict';
  if (document.getElementById('lulu-launcher')) return;
  const base = new URL('../', document.currentScript.src);
  const local = path => new URL(path, base).href;
  const line = 'https://lin.ee/DGhde7E';
  const svg = path => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + path + '"/></svg>';
  const animatedMark = local('assets/lu.svg');
  const mascot = '<img class="lulu-mark" width="56" height="56" alt="" src="' + animatedMark + '">';
  const next = svg('m9 5 7 7-7 7');
  const external = svg('M5 19 19 5M6 5h13v13');
  const close = svg('M6 6l12 12M18 6 6 18');
  const lulu = document.createElement('div');
  lulu.className = 'lulu-widget';
  lulu.innerHTML = `
    <button type="button" id="lulu-launcher" aria-expanded="false" aria-controls="lulu-panel" aria-label="開啟 Lulu 諮詢">
      ${mascot}${close}
    </button>
    <section id="lulu-panel" aria-label="Lulu 諮詢" hidden>
      <div class="lulu-head">
        ${mascot}
        <h2>嗨！我是 Lulu，<br>有什麼需要幫忙的嗎？</h2>
        <button type="button" class="lulu-close" aria-label="關閉諮詢選單">${close}</button>
      </div>
      <div class="lulu-list">
        <a href="${local('ai/')}">${svg('M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z')}我想了解 AI 產品${next}</a>
        <a href="${local('pricing/')}">${svg('M4 19V9m8 10V4m8 15v-7')}我想比較訂閱價格${next}</a>
        <a href="${local('services/ads/')}">${svg('M3 9h6l11-5v16L9 15H3zM9 9v6m-4 0 2 5h3l-1-5')}我想了解廣告代操${next}</a>
        <a href="${local('services/web/')}">${svg('M3 5h18v14H3zM3 9h18M6 7h.2m2.8 0h.2')}我想製作網站${next}</a>
        <button type="button" class="lulu-help">${svg('M3 15v-2a9 9 0 0 1 18 0v2M3 12h4v6H5a2 2 0 0 1-2-2zm18 0h-4v6h2a2 2 0 0 0 2-2zm-2 6q0 3-7 3')}我需要技術支援${next}</button>
      </div>
      <div class="lulu-support" hidden>
        <button type="button" class="lulu-back">${svg('m15 5-7 7 7 7')}返回選單</button>
        <h3>技術支援</h3>
        <p>請在 LINE 告訴顧問你使用的產品、操作步驟和遇到的問題。提供截圖前，請遮住顧客資料、密碼與驗證碼。</p>
        <a href="https://bos.lure.com.tw/manual/" target="_blank" rel="noopener noreferrer">查看店務與預約操作手冊${external}</a>
      </div>
      <a class="lulu-line" href="${line}" target="_blank" rel="noopener noreferrer">聯繫 LINE 真人顧問${external}</a>
    </section>`;
  document.body.append(lulu);
  // CSS cannot pause animations inside a separate SVG image. Use the matching static mark.
  if (document.getElementById('pause') || document.documentElement.classList.contains('still')) {
    const marks = document.querySelectorAll('#hero img.mascot, .lulu-widget .lulu-mark');
    const syncMotion = () => {
      const src = document.documentElement.classList.contains('still') ? local('lure-app.svg') : animatedMark;
      marks.forEach(mark => { if (mark.src !== src) mark.src = src; });
    };
    syncMotion();
    new MutationObserver(syncMotion).observe(document.documentElement, {attributes:true, attributeFilter:['class']});
  }
  const launcher = lulu.querySelector('#lulu-launcher');
  const panel = lulu.querySelector('#lulu-panel');
  const list = lulu.querySelector('.lulu-list');
  const support = lulu.querySelector('.lulu-support');
  const help = lulu.querySelector('.lulu-help');
  const back = lulu.querySelector('.lulu-back');
  const contact = lulu.querySelector('.lulu-line');
  function showSupport(open) {
    support.hidden = !open;
    list.hidden = open;
    contact.dataset.plan = open ? 'support' : 'consult';
    (open ? back : help).focus({preventScroll:true});
  }
  function dismiss(restoreFocus) {
    panel.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    launcher.setAttribute('aria-label', '開啟 Lulu 諮詢');
    if (restoreFocus) launcher.focus({preventScroll:true});
  }
  launcher.onclick = () => {
    if (!panel.hidden) return dismiss(true);
    list.hidden = false;
    support.hidden = true;
    contact.dataset.plan = 'consult';
    panel.hidden = false;
    panel.scrollTop = 0;
    launcher.setAttribute('aria-expanded','true');
    launcher.setAttribute('aria-label','關閉 Lulu 諮詢');
    list.querySelector('a').focus({preventScroll:true});
    track('click_lulu');
  };
  help.onclick = () => showSupport(true);
  back.onclick = () => showSupport(false);
  lulu.querySelector('.lulu-close').onclick = () => dismiss(true);
  panel.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (link) dismiss(link.target === '_blank');
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) dismiss(true);
  });
  function outside(event) {
    if (!panel.hidden && !lulu.contains(event.target)) dismiss(false);
  }
  document.addEventListener('pointerdown', outside);
  document.addEventListener('focusin', outside);
  window.addEventListener('pagehide', () => dismiss(false));

  // Keep preview analytics inspectable in memory. Never load a remote tag on preview hosts.
  const measurement = 'G-E85LBBXENY';
  const disabled = navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window['ga-disable-' + measurement];
  if (disabled) return;
  const live = location.protocol === 'https:' && ['lure.com.tw','www.lure.com.tw'].includes(location.hostname);
  const queue = (window.dataLayer = window.dataLayer || []);
  function tag() { queue.push(arguments); }
  const source = location.pathname.replace(/index\.html$/, '');
  const slug = source.slice(base.pathname.length).split('/')[0];
  const products = ['luredash', 'lurebot', 'lurechat', 'lurebiz', 'beautyos', 'meimate-store', 'meimate-b', 'meimate-c'];
  const pricingPage = slug === 'pricing';
  const product = document.body.dataset.product || (products.includes(slug) || slug === 'audit' ? slug : pricingPage ? 'all' : 'lure.ai');

  // Only send known fields. Do not forward query strings, form values or contact details.
  function label(value) {
    if (typeof value !== 'string') return '';
    const text = value.trim();
    return /^[\p{L}\p{N}_ .+\-/]{1,80}$/u.test(text) && !/\d{8}/.test(text) ? text : '';
  }
  function read(key) {
    try { return JSON.parse(sessionStorage.getItem('lure:' + key)); } catch { return null; }
  }
  function remember(key, value) {
    try { sessionStorage.setItem('lure:' + key, JSON.stringify(value)); } catch { /* private browsing */ }
  }
  const query = new URLSearchParams(location.search);
  const utm = ['source','medium','campaign','content','term','id'];
  const incoming = utm.some(key => query.has('utm_' + key));
  const cached = incoming ? null : read('campaign');
  const campaign = {};
  for (const key of utm) {
    const value = label(incoming ? query.get('utm_' + key) : cached?.[key]);
    if (value) campaign[key] = value;
  }
  if (incoming) remember('campaign', campaign);
  const context = {
    page_location: location.origin + source,
    page_referrer: document.referrer ? new URL(document.referrer).origin : '',
    source_page: source,
    product, plan:'none', campaign: campaign.campaign || 'none',
    ...Object.fromEntries(Object.entries(campaign).map(([key,value]) => ['campaign_' + (key === 'campaign' ? 'name' : key), value]))
  };
  if (live) {
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurement;
    tag('js', new Date());
    tag('config', measurement, {...context, send_page_view:false, allow_google_signals:false, allow_ad_personalization_signals:false});
    document.head.append(script);
  }

  // Funnel events must come from a confirmed application action, never from a CTA label.
  const events = new Set(['view_product','view_pricing','click_demo','click_line','click_lulu',
    'start_audit','complete_audit','sign_up','start_trial','begin_checkout','purchase','generate_lead']);
  const seen = new Set();
  function track(name, detail = {}) {
    if (disabled || !events.has(name)) return;
    const data = {
      ...context,
      product: label(detail.product) || product,
      plan: label(detail.plan) || 'none',
      send_to: measurement
    };
    for (const key of ['demo','billing','method']) {
      if (label(detail[key])) data[key] = label(detail[key]);
    }
    if (Number.isInteger(detail.step) && detail.step > 0 && detail.step <= 100) data.step = detail.step;
    let id = detail.event_id;
    if (name === 'purchase' || name === 'begin_checkout') {
      if (!Number.isFinite(detail.value) || detail.value < 0) return;
      if (name === 'purchase') {
        id = detail.transaction_id;
        if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(id)) return;
        data.transaction_id = id;
      }
      data.value = detail.value;
      data.currency = 'TWD';
      data.items = [{item_id:data.product, item_name:data.product, item_variant:data.plan, price:data.value, quantity:1}];
    }
    if (id && typeof id === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(id)) {
      const key = name + ':' + id;
      if (seen.has(key) || read(key)) return;
      seen.add(key);
      remember(key, true);
    }
    tag('event', name, data);
  }
  tag('event','page_view',{...context, send_to:measurement});
  if (products.includes(product)) track('view_product');
  if (pricingPage) track('view_pricing', {billing:'monthly'});
  const pricing = document.getElementById('pricing');
  if (pricing && !pricingPage && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        track('view_pricing');
        observer.disconnect();
      }
    });
    observer.observe(pricing);
  }
  window.addEventListener('lure:track', ({detail}) => {
    if (detail?.event) track(detail.event, detail);
  });
  function details(el) {
    return {
      product:el.closest('[data-product]')?.dataset.product || el.closest('[data-intent]')?.dataset.intent,
      plan:el.closest('[data-plan]')?.dataset.plan || el.closest('.plan')?.querySelector('h3')?.textContent || el.dataset.consult,
      method:el.closest('.lulu-widget') ? 'lulu' : undefined,
      demo:el.closest('[data-demo]')?.dataset.demo
    };
  }
  let consult;
  document.addEventListener('click', event => {
    const el = event.target.closest('a,button');
    if (!el) return;
    if (el.matches('#showcase .switchers button,#showcase .threads button,#showcase .follow-up,.walk-controls button,.zoom-link,[data-track="click_demo"]')) {
      track('click_demo',details(el));
    }
    if (!el.matches('a[href]') || !['lin.ee','line.me'].includes(el.hostname)) return;
    if (event.defaultPrevented) {
      // Product consultation links open a message editor first. Only the outbound link counts.
      if (el.getAttribute('aria-controls') === 'consult') consult = details(el);
      return;
    }
    const choices = el.closest('dialog')?.querySelector('#ask-options');
    if (choices) {
      const selected = [...choices.querySelectorAll('button[aria-pressed="true"]')].map(button => button.textContent);
      const tools = ['tools','systems'].includes(choices.dataset.kind);
      track('click_line',{
        product: tools && selected.length ? selected.join('+') : choices.dataset.kind,
        plan: tools ? '' : selected.join('+')
      });
    } else {
      track('click_line',el.closest('#consult') && consult ? consult : details(el));
    }
  });
})();

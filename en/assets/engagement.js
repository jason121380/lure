// Built by scripts/i18n.cjs from assets/engagement.js. Do not edit: change assets/engagement.js or i18n/en/assets/engagement.js.json.
/* Sitewide Lulu menu and conversion tracking. Load after the page's own controls. */
(() => {
  'use strict';
  if (document.getElementById('lulu-launcher')) return;
  const base = new URL('../', document.currentScript.src);
  const local = path => new URL(path, base).href;
  const line = 'https://lin.ee/DGhde7E';
  const catalog = window.lurePricing;
  const pricingPage = /\/pricing\/?(?:index\.html)?$/.test(location.pathname);
  function recommendedPlan() {
    if (!pricingPage) return null;
    const target = location.hash.slice(1);
    if (Object.hasOwn(catalog.products, target)) return {product:target, plan:'solo', name:target + ' Solo'};
    const role = document.body.dataset.role;
    if (role === 'enterprise') return {product:'enterprise', plan:'enterprise', name:'Enterprise custom plan'};
    if (!Object.hasOwn(catalog.bundles, role)) return null;
    const bundle = catalog.bundles[role];
    return {product:'bundle', plan:bundle.id, name:bundle.name};
  }
  const svg = path => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + path + '"/></svg>';
  const animatedMark = local('/assets/lu.svg');
  const stillMark = local('/lure-app.svg');
  const mascot = '<img class="lulu-mark" width="56" height="56" alt="" src="' + animatedMark + '">';
  const next = svg('m9 5 7 7-7 7');
  const external = svg('M5 19 19 5M6 5h13v13');
  const close = svg('M6 6l12 12M18 6 6 18');
  const lulu = document.createElement('div');
  lulu.className = 'lulu-widget';
  lulu.innerHTML = `
    <button type="button" id="lulu-launcher" aria-expanded="false" aria-controls="lulu-panel" aria-label="Open Lulu chat">
      ${mascot}${close}
      <span class="lulu-dots" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="lulu-unread" aria-hidden="true" hidden></span>
    </button>
    <section id="lulu-panel" aria-label="Ask Lulu" hidden>
      <div class="lulu-head">
        ${mascot}
        <h2>Hi! I'm Lulu.<br>What would you like to know today?</h2>
        <button type="button" class="lulu-close" aria-label="Close the help menu">${close}</button>
      </div>
      <form class="lulu-ask">
        <p class="lulu-human" role="status" hidden>A member of our team has joined. Keep this tab open for replies.</p>
        <div class="lulu-log" aria-live="polite" hidden></div>
        <div class="lulu-input">
          <textarea rows="1" maxlength="500" aria-label="Ask Lulu" placeholder="Ask Lulu anything"></textarea>
          <button type="submit" aria-label="Send the question">${svg('M5 12h14m-6-6 6 6-6 6')}</button>
        </div>
      </form>
      <div class="lulu-list" data-source="lulu">
        <a href="${local('ai/')}">${svg('M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z')}Meet the AI team${next}</a>
        <a href="${local('pricing/')}" data-pricing>${svg('M4 19V9m8 10V4m8 15v-7')}Compare product prices${next}</a>
        <a href="${line}" target="_blank" rel="noopener noreferrer" data-trial>${svg('m6 4 13 8-13 8Z')}<span>Request a product trial</span>${next}</a>
        <a href="${local('audit/')}">${svg('M3 12h5l3-8 3 16 3-8h4')}Free beauty business check-up${next}</a>
        <a href="${local('services/marketing/')}">${svg('M3 9h6l11-5v16L9 15H3zM9 9v6m-4 0 2 5h3l-1-5')}Digital marketing services${next}</a>
        <a href="${local('systems/')}">${svg('M4 6h16v14H4zM4 10h16M8 4v4m8-4v4')}Salon management & booking${next}</a>
      </div>
      <a class="lulu-line" data-source="lulu" data-consult href="${line}" target="_blank" rel="noopener noreferrer">Talk to a person (we reply in Chinese)${external}</a>
    </section>`;
  document.body.append(lulu);
  // CSS cannot pause animations inside a separate SVG image. When motion is paused, show the matching still mark.
  const marks = lulu.querySelectorAll('.lulu-mark');
  const syncMotion = () => {
    const src = document.documentElement.classList.contains('still') ? stillMark : animatedMark;
    marks.forEach(mark => { if (mark.src !== src) mark.src = src; });
  };
  syncMotion();
  new MutationObserver(syncMotion).observe(document.documentElement, {attributes:true, attributeFilter:['class']});
  lulu.querySelectorAll('[data-trial],[data-consult]').forEach(link => {
    link.setAttribute('aria-haspopup','dialog');
    link.setAttribute('aria-controls','consult');
  });
  const launcher = lulu.querySelector('#lulu-launcher');
  const panel = lulu.querySelector('#lulu-panel');
  const list = lulu.querySelector('.lulu-list');
  const trial = list.querySelector('[data-trial]');
  const compare = list.querySelector('[data-pricing]');
  const advisor = lulu.querySelector('.lulu-line');
  // Read the current selection when the panel opens. Never retain a previous visitor's choice.
  function bindOffer(offer) {
    const product = offer?.product || document.body.dataset.product || location.pathname.split('/').filter(Boolean)[0];
    const ai = Object.hasOwn(catalog.products, product) && product;
    const enterprise = offer?.product === 'enterprise';
    const target = ai ? '#' + ai : offer ? '?role=' + document.body.dataset.role + '#recommendations' : '';
    compare.href = local('pricing/' + target);
    for (const link of [trial, advisor]) {
      if (offer) {
        link.dataset.product = offer.product;
        link.dataset.plan = offer.plan;
        link.dataset.planLabel = offer.name;
      } else {
        delete link.dataset.product;
        delete link.dataset.plan;
        delete link.dataset.planLabel;
      }
    }
    trial.toggleAttribute('data-trial', !enterprise);
    trial.toggleAttribute('data-consult', enterprise);
    trial.querySelector('span').textContent = enterprise ? 'Ask about enterprise setup' :
      offer ? 'Request a trial of ' + offer.name : ai ? 'Request a trial of ' + ai + ' Solo' : 'Request a product trial';
  }
  function hop() {
    if (panel.hidden && !document.documentElement.classList.contains('still') &&
        !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      launcher.classList.add('lulu-hop');
    }
  }
  function rest() { launcher.classList.remove('lulu-hop'); }
  launcher.addEventListener('animationend', rest);
  launcher.addEventListener('animationcancel', rest);
  hop();
  window.addEventListener('lure:track', ({detail}) => {
    if (detail?.event === 'complete_audit') hop();
  });
  function dismiss(restoreFocus) {
    panel.inert = true;
    panel.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    updateBadge();
    if (restoreFocus) launcher.focus({preventScroll:true});
  }
  launcher.onclick = () => {
    if (!panel.hidden) return dismiss(true);
    const offer = recommendedPlan();
    bindOffer(offer);
    rest();
    panel.inert = false;
    panel.hidden = false;
    panel.scrollTop = log.hidden ? 0 : panel.scrollHeight;
    launcher.setAttribute('aria-expanded','true');
    launcher.setAttribute('aria-label','Close Lulu chat');
    markRead();
    schedulePoll();
    (log.hidden && !human ? list.querySelector('a') : field).focus({preventScroll:true});
    track('click_lulu',{...offer, source:'lulu'});
  };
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

  // Only the random key and read cursor survive same-tab navigation. Messages stay in memory.
  const endpoint = 'https://lure-master.up.railway.app/lulu';
  const form = lulu.querySelector('.lulu-ask');
  const log = form.querySelector('.lulu-log');
  const field = form.querySelector('textarea');
  const send = form.querySelector('button');
  const history = [];
  const badge = launcher.querySelector('.lulu-unread');
  const humanStatus = form.querySelector('.lulu-human');
  const placeholder = field.placeholder;
  const fieldLabel = field.getAttribute('aria-label');
  let chat, after = 0, unread = 0, human = false, polling = false, timer;
  function startChat() {
    if (chat || !window.crypto?.getRandomValues) return;
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    const secret = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
    chat = {secret, seen:0};
    remember('chat', chat);
  }
  function updateBadge() {
    badge.hidden = !unread;
    badge.textContent = unread > 99 ? '99+' : String(unread);
    if (panel.hidden) launcher.setAttribute('aria-label', unread ? 'New reply from our team. Open chat' : 'Open Lulu chat');
  }
  function markRead() {
    if (!chat || panel.hidden || document.hidden || !unread) return;
    chat.seen = after;
    remember('chat', chat);
    unread = 0;
    updateBadge();
  }
  function setHuman(active) {
    human = active;
    humanStatus.hidden = !active;
    field.placeholder = active ? 'Message our team' : placeholder;
    field.setAttribute('aria-label', active ? field.placeholder : fieldLabel);
  }
  function schedulePoll(delay = 0) {
    clearTimeout(timer);
    if (chat && !document.hidden && !polling) timer = setTimeout(poll, delay);
  }
  async function poll() {
    polling = true;
    let delay = 30000;
    try {
      const response = await fetch(endpoint + '/replies', {
        method:'POST', headers:{'content-type':'application/json'}, cache:'no-store', redirect:'error',
        body:JSON.stringify({secret:chat.secret, after}), signal:AbortSignal.timeout?.(12000)
      });
      if (!response.ok) return;
      const data = await response.json();
      if (!data.ok || !Array.isArray(data.replies)) return;
      setHuman(data.human === true);
      for (const reply of data.replies) {
        if (!Number.isSafeInteger(reply.id) || reply.id <= after || typeof reply.text !== 'string') continue;
        bubble('staff', reply.text);
        after = reply.id;
        unread++;
      }
      updateBadge();
      markRead();
      if (data.more) delay = 1000;
      else if (!panel.hidden) delay = 5000;
    } catch { /* Retry later. Leave the last confirmed cursor untouched. */ }
    finally { polling = false; schedulePoll(delay); }
  }
  function resumeChat() {
    const saved = read('chat');
    if (saved && /^[a-f0-9]{64}$/.test(saved.secret) && Number.isSafeInteger(saved.seen) && saved.seen >= 0) {
      chat = saved;
      if (chat.seen >= after) { after = chat.seen; unread = 0; updateBadge(); }
    }
    markRead();
    schedulePoll();
  }
  document.addEventListener('visibilitychange', () => document.hidden ? clearTimeout(timer) : resumeChat());
  window.addEventListener('pagehide', () => clearTimeout(timer));
  window.addEventListener('pageshow', event => { if (event.persisted) resumeChat(); });
  resumeChat();
  function bubble(role, text) {
    const item = document.createElement('p');
    item.className = 'lulu-msg ' + role;
    if (role === 'staff') {
      const label = document.createElement('strong');
      label.textContent = 'Our team';
      item.append(label);
    }
    // Lulu answers in Markdown: show list marks as bullets, drop heading marks, and make **text** bold.
    if (role === 'assistant') text = text.replace(/^[ \t]*[-*][ \t]+/gm, '• ').replace(/^#{1,6}[ \t]+/gm, '');
    for (const part of text.split(/(https:\/\/[^\s，。、）)」*]+)/)) {
      if (!/^https:\/\//.test(part)) {
        part.split(/\*\*([^*\n]+)\*\*/).forEach((bit, i) => {
          if (i % 2) { const b = document.createElement('strong'); b.textContent = bit; item.append(b); } else item.append(bit);
        });
        continue;
      }
      const link = document.createElement('a');
      link.href = part;
      link.textContent = part.replace(/^https:\/\/(www\.)?/, '');
      if (!/^https:\/\/(www\.)?lure\.com\.tw\//.test(part)) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
      item.append(link);
    }
    log.hidden = false;
    list.hidden = true;
    log.append(item);
    if (!panel.hidden && !document.hidden) item.scrollIntoView({block:'nearest'});
    return item;
  }
  field.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); form.requestSubmit(); }
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const question = field.value.trim();
    if (!question || send.disabled) return;
    startChat();
    field.value = '';
    bubble('user', question);
    if (human) history.length = 0;
    history.push({role:'user', content:question});
    while (history.length > 11) history.splice(0, 2);
    const waiting = bubble('assistant', human ? 'Sending…' : 'Thinking…');
    waiting.classList.add('waiting');
    send.disabled = true;
    track('ask_lulu', {source:'lulu'});
    let answer = 'Can\'t reach Lulu right now. You can ask our team on LINE (we reply in Chinese): ' + line;
    try {
      const {visitor, session} = window.lureJourney || {};
      const res = await fetch(endpoint, {method:'POST', headers:{'content-type':'application/json'}, keepalive:true, redirect:'error',
        body:JSON.stringify({messages:history, secret:chat?.secret, page:location.pathname, visitor, session})});
      const data = await res.json();
      if (res.ok && data.human) {
        setHuman(true);
        history.length = 0;
        answer = '';
      } else {
        if (data.answer) answer = data.answer;
        if (res.ok && data.answer) {
          setHuman(false);
          history.push({role:'assistant', content:answer});
        } else history.pop();
      }
    } catch {
      history.pop();
    }
    waiting.remove();
    if (answer) bubble('assistant', answer);
    send.disabled = false;
    if (!panel.hidden) field.focus({preventScroll:true});
    schedulePoll();
  });

  // Move above visible actions that would otherwise sit under the floating button.
  if ('IntersectionObserver' in window) {
    const actions = new Set();
    let frame = 0;
    let lifted = 0;
    function position() {
      frame = 0;
      if (!panel.hidden) return;
      const rect = lulu.getBoundingClientRect();
      const baseline = rect.bottom + lifted;
      let bottom = baseline;
      const visible = Array.from(actions, el => el.getBoundingClientRect())
        .filter(box => box.right > rect.left - 6 && box.left < rect.right + 6)
        .sort((a,b) => b.bottom - a.bottom);
      for (const box of visible) {
        if (box.bottom > bottom - rect.height - 8 && box.top < bottom + 8) {
          bottom = box.top - 10;
        }
      }
      // On short screens with stacked controls, yield until the menu has room.
      const crowded = bottom < Math.max(rect.height + 180, baseline * .6) && bottom < baseline;
      lulu.style.visibility = crowded ? 'hidden' : '';
      if (crowded) bottom = baseline;
      if (lifted === baseline - bottom) return;
      lifted = baseline - bottom;
      lulu.style.setProperty('--lulu-lift', lifted + 'px');
    }
    function queuePosition() {
      if (!frame) frame = requestAnimationFrame(position);
    }
    const monitor = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) actions.add(entry.target);
        else actions.delete(entry.target);
      }
      if (frame) cancelAnimationFrame(frame);
      position();
    }, {rootMargin:'180px 0px'});
    document.querySelectorAll('main .pill,main [data-trial],main [data-consult],.footer-end a,.dock .pill,' +
      '.visit-flow,.port-art,.casebook-tools a,.casebook-links a,.managed-list a,' +
      '.prices .rate-table td:nth-last-child(2),.prices .rate-options a,.role-options a,.offer-rate,.role-combo,' +
      '#tryout-hint,#showcase .control,#showcase .demo-tabs,.wf-title,.wf-alert,.wf-stars,.chat-actions,.tryout button,.tryout textarea,.tryout label,.entry input').forEach(el=>monitor.observe(el));
    // Also follow the horizontally scrollable plan comparison tables.
    document.addEventListener('scroll',queuePosition,{passive:true,capture:true});
    window.addEventListener('resize',queuePosition);
    new MutationObserver(queuePosition).observe(panel,{attributes:true,attributeFilter:['hidden']});
  }

  // Keep preview analytics inspectable in memory. Never load a remote tag on preview hosts.
  const measurement = 'G-E85LBBXENY';
  const disabled = navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window['ga-disable-' + measurement];
  if (disabled) return;
  const live = location.protocol === 'https:' && ['lure.com.tw','www.lure.com.tw'].includes(location.hostname);
  const queue = (window.dataLayer = window.dataLayer || []);
  function tag() { queue.push(arguments); }
  // Keep only public paths. The query string, fragment and referring path are never forwarded.
  const path = location.pathname.replace(/index\.html$/, '');
  const publicPath = /^\/[a-z0-9_/-]*$/i.test(path) || /^\/blog\/[a-z0-9-]+\.html$/i.test(path);
  const source = publicPath && !/\d{8}/.test(path) ? path : '/';
  const slug = source.slice(base.pathname.length).split('/')[0];
  const products = ['luredash', 'lurebot', 'lurechat', 'lurebiz', 'beautyos', 'meimate-store', 'meimate-b', 'meimate-c'];
  const product = label(document.body.dataset.product) || (products.includes(slug) || slug === 'audit' ? slug : pricingPage ? 'all' : 'lure.ai');

  // Only send known fields. Do not forward query strings, form values or contact details.
  function label(value) {
    if (typeof value !== 'string') return '';
    const text = value.trim();
    return /^[\p{L}\p{N}_ .+\-/]{1,80}$/u.test(text) && !/\d{8}/.test(text.replace(/\D/g,'')) ? text : '';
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
  // A new search visit supersedes a previous ad in the same tab. Never store a search term or full referrer.
  const ref = document.referrer && new URL(document.referrer);
  const search = ref && /^(?:www\.)?(google\.com(?:\.tw)?|bing\.com|duckduckgo\.com)$/.exec(ref.hostname);
  const clickId = ['gclid','gbraid','wbraid','msclkid','fbclid'].some(key => query.has(key));
  const newSource = incoming || clickId || (ref && ref.origin !== location.origin);
  if (newSource) remember('search', search && !incoming && !clickId ? search[1].split('.')[0] : null);
  const cached = newSource ? null : read('campaign');
  const campaign = {};
  for (const key of utm) {
    const value = label(incoming ? query.get('utm_' + key) : cached?.[key]);
    if (/^[a-z0-9_.-]{1,64}$/i.test(value)) campaign[key] = value;
  }
  if (newSource) remember('campaign', campaign);
  const context = {
    page_location: location.origin + source,
    page_referrer: /^https?:/.test(document.referrer) ? new URL(document.referrer).origin : '',
    source_page: source, page_slug: slug || 'home',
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
  const events = new Set(['view_product','view_pricing','click_demo','click_line','click_lulu','ask_lulu',
    'select_plan','start_demo','complete_demo','download_report','request_trial',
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
    // GA4 reserves "source" for the traffic source, so the button or section goes out as click_source.
    const clickSource = label(detail.source);
    if (clickSource) data.click_source = clickSource;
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
    // The site's own activity log keeps its source field.
    window.lureJourney?.track(name, {...data, source: clickSource || context.page_slug});
    tag('event', name, data);
  }
  tag('event','page_view',{...context, send_to:measurement});
  if (products.includes(product)) track('view_product');
  if (pricingPage) track('view_pricing', {...recommendedPlan(), billing:'monthly'});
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
  // Delegate for cards added after page load, including Lulu and the shared draft editor.
  function details(el) {
    return {
      product: el.closest('[data-product]')?.dataset.product || el.closest('[data-intent]')?.dataset.intent,
      plan: el.closest('[data-plan]')?.dataset.plan || el.closest('.plan')?.querySelector('h3')?.textContent.trim(),
      source: el.closest('[data-source]')?.dataset.source || el.closest('section[id]')?.id ||
        (el.closest('header') ? 'header' : el.closest('footer') ? 'footer' : undefined),
      demo: el.closest('[data-demo]')?.dataset.demo,
      method: el.closest('.lulu-widget') || el.dataset.source === 'lulu' ? 'lulu' : undefined
    };
  }
  document.addEventListener('click', event => {
    const el = event.target.closest('a,button');
    if (!el) return;
    const detail = details(el);
    const outbound = el.dataset.lineOutbound;
    if (outbound) {
      detail.method = el.hostname === 'lin.ee' && !el.matches('.consult-open') ? 'fallback' : 'prefill';
      track('click_line', detail);
      if (outbound === 'trial') track('request_trial', detail);
      return;
    }
    const official = el.matches('a[href]') && ['lin.ee','line.me'].includes(el.hostname);
    const action = el.dataset.track;
    if (detail.plan && !['none','trial','cancel'].includes(detail.plan) && (el.matches('[data-plan],[data-trial],[data-consult]') || official || action === 'select_plan')) {
      track('select_plan', detail);
    }
    if (action === 'start_demo' || action === 'complete_demo' || action === 'download_report') {
      track(action, detail);
    } else if (el.matches('#showcase .switchers button,#showcase .threads button,#showcase .follow-up,.walk-controls button,.zoom-link,[data-track="click_demo"]')) {
      track('click_demo', detail);
    }
    // A draft opened by consult.js is not a LINE click.
    if (official && !event.defaultPrevented) {
      track('click_line', detail);
      if (el.hasAttribute('data-trial')) track('request_trial', detail);
    }
  });
})();

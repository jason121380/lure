// Built by scripts/i18n.cjs from assets/components.js. Do not edit: change assets/components.js or i18n/en/assets/components.js.json.
/* Shared navigation, reading progress. */
// Installed app only: lock zoom like a native app. Browsers keep zoom for visitors who need larger text.
(() => {
  if (!window.matchMedia('(display-mode: standalone)').matches && navigator.standalone !== true) return;
  document.documentElement.classList.add('app');
  const viewport = document.querySelector('meta[name=viewport]');
  if (viewport) viewport.content = 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover';
  // iOS ignores user-scalable=no, so stop its pinch gestures directly.
  for (const type of ['gesturestart', 'gesturechange']) document.addEventListener(type, e => e.preventDefault(), {passive: false});
})();
(() => {
  const bar = document.querySelector('.site-header');
  const nav = bar.querySelector('#nav');
  const menu = bar.querySelector('#menu');
  const progress = bar.querySelector('#progress');
  const login = document.getElementById("products-login");
  if (login) {
    bar.querySelector(".login-trigger")?.addEventListener("click", () => login.showModal());
    login.addEventListener("click", e => { if (e.target === login) login.close(); });
  }
  const links = [...nav.querySelectorAll('a[href^="#"]')].map(link => ({
    link, section: document.getElementById(link.hash.slice(1))
  })).filter(item => item.section);
  const disclosures = [...bar.querySelectorAll('details')];
  function closeExcept(target) {
    for (const item of disclosures) {
      if (item.open && !item.contains(target)) item.open = false;
    }
  }
  function setOpen(state) {
    closeExcept(null);
    nav.classList.toggle('open', state);
    menu.setAttribute('aria-expanded', String(state));
    menu.setAttribute('aria-label', state ? 'Close menu' : 'Open menu');
    if (state) {
      nav.scrollTop = 0;
      nav.querySelector('summary, a').focus({preventScroll:true});
    }
  }
  const expanded = () => nav.classList.contains('open');
  menu.addEventListener('click', () => setOpen(!expanded()));
  // Keep the newly opened group in view, even when a previous panel collapsed above it.
  for (const group of nav.querySelectorAll('details')) {
    group.addEventListener('toggle', () => {
      if (!group.open || !expanded()) return;
      const panel = group.getBoundingClientRect();
      const frame = nav.getBoundingClientRect();
      if (panel.top < frame.top || panel.bottom > frame.bottom) {
        nav.scrollTop += panel.top - frame.top;
      }
    });
  }
  // Closing another accordion before the click lands can move the tapped row.
  document.addEventListener('click', event => {
    if (menu.contains(event.target)) return;
    const selectedLink = bar.contains(event.target) && event.target.closest('a');
    if ((expanded() && !nav.contains(event.target)) || selectedLink) {
      setOpen(false);
    } else {
      closeExcept(event.target);
    }
  });
  document.addEventListener('focusin', event => {
    if (menu.contains(event.target)) return;
    if (expanded() && !nav.contains(event.target)) setOpen(false);
    else if (!bar.contains(event.target) || event.target.matches(':focus-visible')) closeExcept(event.target);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const current = disclosures.find(item => item.open);
    if (current) {
      current.open = false;
      current.querySelector('summary').focus();
    } else if (expanded()) {
      setOpen(false);
      menu.focus();
    }
  });
  matchMedia('(max-width:1160px)').addEventListener('change', () => setOpen(false));
  let queued = false;
  function render() {
    queued = false;
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const threshold = Math.min(245, innerHeight * .38);
    const current = links.reduce((best, item) => {
      const y = item.section.getBoundingClientRect().top;
      return y < threshold && y > best.y ? {y, item} : best;
    }, { y: -Infinity });
    for (const item of links) {
      if (item === current.item) item.link.setAttribute('aria-current', 'location');
      else item.link.removeAttribute('aria-current');
    }
    bar.classList.toggle('frost', scrollY > 6);
    progress.style.transform = 'scaleX(' + Math.max(0, Math.min(1,scrollY / max)) + ')';
  }
  function queue() {
    if (!queued) requestAnimationFrame(render);
    queued = true;
  }
  addEventListener('scroll', queue, {passive:true});
  addEventListener('resize', queue);
  addEventListener('pageshow', () => { setOpen(false); queue(); });
  if (window.ResizeObserver) new ResizeObserver(queue).observe(document.body);
  queue();
})();
// First-party activity uses a public page path and fixed UI labels. It never reads user input.
(() => {
  'use strict';
  const privateMode = () => navigator.globalPrivacyControl || navigator.doNotTrack === '1';
  if (window.lureJourney || privateMode() || !navigator.sendBeacon || !window.crypto?.randomUUID ||
      !['https://www.lure.com.tw','https://lure.com.tw'].includes(location.origin) || document.querySelector('main.lost')) return;
  const canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) return;
  const page = new URL(canonical.href).pathname;
  const safeLength = text => text.replace(/\D/g,'').length < 7;
  if (page.length > 200 || !/^\/(?:[a-z0-9_-]+\/)*(?:[a-z0-9_-]+(?:\.html)?)?$/.test(page) || !safeLength(page)) return;

  const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
  const sessionKey = 'lure-session';
  const lifetime = 30 * 60 * 1000;
  let visitor, session, lastTouch = 0;
  try {
    visitor = localStorage.getItem('lure-visitor');
    if (!uuid.test(visitor)) localStorage.setItem('lure-visitor',visitor = crypto.randomUUID());
  } catch { return; }

  const query = new URLSearchParams(location.search);
  const ref = /^https?:/.test(document.referrer) ? new URL(document.referrer).origin : '';
  const fromOutside = ref && !['https://lure.com.tw','https://www.lure.com.tw'].includes(ref);
  const campaign = [...query.keys()].some(k => k.startsWith('utm_') || ['gclid','gbraid','wbraid','msclkid','fbclid'].includes(k));
  const fresh = !['reload','back_forward'].includes(performance.getEntriesByType('navigation')[0]?.type);
  function tag(name) {
    const value = query.get('utm_' + name);
    return value && /^[\p{Script=Han}a-z0-9_.-]{1,60}$/iu.test(value) && safeLength(value) ? value : null;
  }
  function send(fields) {
    if (privateMode()) return false;
    try {
      return navigator.sendBeacon('https://lure-master.up.railway.app/hit', JSON.stringify({visitor,session,page,...fields}));
    } catch { return false; }
  }
  // Tabs share recent activity. A new acquisition starts a session, but reloading its page does not.
  function activeSession(kind = 'activity') {
    if (privateMode()) return null;
    const now = Date.now();
    let saved;
    try { saved = JSON.parse(localStorage.getItem(sessionKey)); } catch { /* ignore stale entries */ }
    const valid = uuid.test(saved?.id) && Number.isFinite(saved.last) && now >= saved.last && now-saved.last < lifetime;
    const next = valid && !(kind === 'entry' && fresh && (fromOutside || campaign)) ? saved.id : crypto.randomUUID();
    const changed = next !== session;
    try {
      localStorage.setItem(sessionKey, JSON.stringify({id:next,last:now}));
    } catch { return null; }
    session = next;
    lastTouch = now;
    if (kind === 'entry') send({ref,utm_source:tag('source'),utm_medium:tag('medium'),utm_campaign:tag('campaign')});
    // Restores and the first action after inactivity start without the original acquisition tags.
    else if (changed || kind === 'restore') send({});
    return session;
  }
  if (!activeSession('entry')) return;

  const events = new Set([
    'view_product','view_pricing','click_demo','click_line','click_lulu','ask_lulu','select_plan','request_trial',
    'start_demo','complete_demo','download_report','start_audit','complete_audit','draft_open',
    'menu_open','nav_click','section_view','tool_start','tool_complete','scroll_depth','engaged','click_phone','click_cta','page_exit'
  ]);
  const slug = path => path.replace(/^\/(en\/)?/,'').replace(/(index)?\.html$|\/$/,'').replaceAll('/','-') || 'home';
  const known = new Set([
    'home','header','footer','menu','external','language','login','lulu','inquiry','demo','audit','audit-report',
    'all','none','bundle','solo','starter','pro','business','enterprise','meimate-mobile','meimate-store',
    'designer-pro','store-pro','marketing-solo','lurechat','lurebiz','lurebot','luredash','beautyos','meimate-b','meimate-c',
    'ai','systems','marketing','industries','resources','tools','ads','web','content','designer','social',
    '25','50','75','100','30','60','120',slug(page),page.split('/').filter(Boolean).at(-1)
  ]);
  // Snapshot template identifiers before any user-generated content appears.
  for (const el of document.querySelectorAll('section[id],[data-source],[data-product],[data-plan],[data-tool],[data-intent],a[href]')) {
    for (const key of ['source','product','plan','tool','intent']) if (el.dataset[key]) known.add(el.dataset[key]);
    if (el.matches('section[id]')) known.add(el.id);
    if (el.origin === location.origin && el.pathname) known.add(slug(el.pathname));
  }
  const code = value => typeof value === 'string' && known.has(value) && /^[a-z0-9_-]{1,64}$/.test(value) && safeLength(value) ? value : null;
  function track(event, detail = {}) {
    if (!events.has(event) || !detail || privateMode()) return false;
    const payload = {event,source:code(detail.source),product:code(detail.product),plan:code(detail.plan)};
    if (event === 'draft_open') {
      if (typeof detail.ticket !== 'string' || !/^[a-f0-9]{24}$/.test(detail.ticket)) return false;
      payload.ticket = detail.ticket;
    }
    // A backgrounded page discarded much later must not start another visit.
    if (event !== 'page_exit' && !activeSession()) return false;
    return send(payload);
  }
  window.lureJourney = {
    get visitor() { return privateMode() ? null : visitor; },
    get session() { return activeSession(); },
    track
  };
  function touch() {
    if (Date.now()-lastTouch > 60000) activeSession();
  }
  for (const action of ['pointerdown','keydown','input']) document.addEventListener(action,touch,{passive:true});

  document.addEventListener('click', event => {
    const el = event.target.closest('a,button,summary');
    if (!el) return;
    if (el.id === 'menu') {
      if (el.getAttribute('aria-expanded') === 'false') track('menu_open',{source:'menu'});
      return;
    }
    if (el.matches('.site-header summary') && !el.parentElement.open) {
      const panel = el.nextElementSibling;
      const source = ['ai','systems','marketing','industries','resources'].find(key => panel?.classList.contains('nav-'+key+'-links'));
      track('menu_open',{source:source || 'language'});
      return;
    }
    if (el.closest('dialog,form') || el.dataset.lineOutbound) return;
    const section = el.closest('section[id]')?.id;
    const source = el.closest('[data-source]')?.dataset.source || section ||
      (el.closest('header') ? 'header' : el.closest('footer') ? 'footer' : null);
    const product = el.closest('[data-product]')?.dataset.product || el.dataset.intent;
    const plan = el.closest('[data-plan]')?.dataset.plan;
    if (el.protocol === 'tel:') return track('click_phone',{source});
    if (el.matches('.pill,[data-consult],[data-trial],[data-intent],[data-source],.login-trigger') || el.hostname === 'lin.ee') {
      track('click_cta',{source:el.matches('.login-trigger') ? 'login' : source,product,plan});
    }
    if (el.matches('a[href]') && !['lin.ee','line.me'].includes(el.hostname)) {
      const destination = el.origin !== location.origin ? 'external' :
        el.pathname === location.pathname && el.hash ? el.hash.slice(1) : slug(el.pathname);
      track('nav_click',{source:destination,product,plan});
    }
  },true);

  for (const form of document.querySelectorAll('main form[data-tool]')) {
    const source = form.dataset.tool;
    let started = false;
    function start() {
      if (!started) track('tool_start',{source});
      started = true;
    }
    form.addEventListener('input',start,{once:true});
    // Read validation state after the tool's submit handler. No values leave the form.
    document.addEventListener('submit',event => {
      if (event.target !== form) return;
      start();
      if (!form.querySelector('[aria-invalid="true"]')) track('tool_complete',{source});
    });
  }

  let section = null;
  if ('IntersectionObserver' in window) {
    const seen = new Set();
    const monitor = new IntersectionObserver(entries => {
      for (const item of entries) {
        if (!item.isIntersecting || document.hidden) continue;
        section = item.target.id;
        if (!seen.has(section)) track('section_view',{source:section});
        seen.add(section);
      }
    });
    document.querySelectorAll('main section[id]').forEach(el => monitor.observe(el));
  }

  const depths = [25,50,75,100];
  window.addEventListener('scroll',() => {
    touch();
    if (!depths.length || document.hidden) return;
    const travel = document.documentElement.scrollHeight-innerHeight;
    if (travel <= 0) return;
    while (depths.length && (scrollY+1)*100 >= depths[0]*travel) track('scroll_depth',{source:String(depths.shift())});
  },{passive:true});

  // Count only visible reading time. The pagehide signal is best effort on mobile.
  const milestones = [30,60,120];
  let timer, since = null, elapsed = 0;
  function visibility() {
    clearTimeout(timer);
    const now = performance.now();
    if (since !== null) elapsed += now-since;
    since = document.hidden ? null : now;
    while (milestones.length && elapsed >= milestones[0]*1000) track('engaged',{source:String(milestones.shift())});
    if (!document.hidden && milestones.length) timer = setTimeout(visibility,milestones[0]*1000-elapsed);
  }
  visibility();
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pagehide',() => {
    clearTimeout(timer);
    since = null;
    track('page_exit',{source:section});
  });
  window.addEventListener('pageshow',event => {
    if (event.persisted) { activeSession('restore'); visibility(); }
  });
})();

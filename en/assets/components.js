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
  function setOpen(state) {
    nav.classList.toggle('open', state);
    menu.setAttribute('aria-expanded', String(state));
    menu.setAttribute('aria-label', state ? 'Close menu' : 'Open menu');
  }
  menu.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  document.addEventListener('click', event => {
    if (nav.classList.contains('open') && !menu.contains(event.target)) setOpen(false);
  });
  document.addEventListener('focusin', event => {
    if (!bar.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setOpen(false);
      menu.focus();
    }
  });
  matchMedia('(min-width:961px)').addEventListener('change', () => setOpen(false));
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
// Pageview for the backstage traffic page: page, referrer, UTM and a random browser id. No cookies, no IP stored.
(() => {
  if (!/(^|\.)lure\.com\.tw$/.test(location.hostname) || !navigator.sendBeacon) return;
  let visitor = '';
  try {
    visitor = localStorage.getItem('lure-visitor') || '';
    if (!visitor) localStorage.setItem('lure-visitor', visitor = crypto.randomUUID());
  } catch { return; }
  const q = new URLSearchParams(location.search);
  navigator.sendBeacon('https://lure-master.up.railway.app/hit', JSON.stringify({
    visitor, page: location.pathname, ref: document.referrer ? new URL(document.referrer).origin : '',
    utm_source: q.get('utm_source'), utm_medium: q.get('utm_medium'), utm_campaign: q.get('utm_campaign'),
  }));
})();

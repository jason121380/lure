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
// Pageview for the backstage traffic page: page, referrer, UTM and a random browser id. No cookies, no IP stored.
(() => {
  if (document.querySelector('main.lost')) return;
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

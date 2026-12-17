/* Shared navigation, reading progress, and section transitions. */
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
    menu.setAttribute('aria-label', state ? '關閉選單' : '開啟選單');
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
  render();
  if (document.getElementById('showcase') || matchMedia('(prefers-reduced-motion:reduce)').matches || !window.IntersectionObserver) return;
  const entered = new IntersectionObserver(changes => {
    for (const change of changes) {
      if (!change.isIntersecting) continue;
      change.target.animate([{opacity:0,translate:'0 18px'},{opacity:1,translate:'0 0'}],
        {duration:660, easing:'cubic-bezier(.22,.78,.21,1)'});
      entered.unobserve(change.target);
    }
  }, {rootMargin:'0px 0px -10px'});
  document.querySelectorAll('main > section:not(#hero), main > .paths, .plan, .post-list li, .prose section, .footer-main > div').forEach(el => entered.observe(el));
})();

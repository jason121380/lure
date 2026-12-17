// Enhance visible content only. Images and links stay available without JS.
(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!window.IntersectionObserver || !Element.prototype.animate) return;
  const active = new Set();
  const tokens = getComputedStyle(root);
  const revealTime = parseFloat(tokens.getPropertyValue('--reveal-time')) || 550;
  const easeOut = tokens.getPropertyValue('--ease-out').trim() || 'ease-out';
  const paused = () => reduced.matches || root.classList.contains('still');
  function enter(el, index = 0) {
    if (paused()) return;
    const bar = el.matches('.port-bars i');
    const step = el.matches('.visit-flow li, .port-reply p');
    const frames = bar
      ? [{scale:'0 1'}, {scale:'1 1'}]
      : [{opacity:.35, translate:step ? '0 8px' : '0 16px'}, {opacity:1, translate:'0 0'}];
    const delay = step || bar ? index * 160 : Math.min(index,3) * 52;
    const anim = el.animate(frames, {
      id:'lure-enter', duration:revealTime, delay, fill:'backwards', easing:easeOut
    });
    active.add(anim);
    anim.onfinish = anim.oncancel = () => active.delete(anim);
  }
  const observer = new IntersectionObserver(entries => {
    const counts = new Map();
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      const parent = target.parentElement;
      const n = counts.get(parent) || 0;
      if (target.matches('.port-bars')) {
        target.querySelectorAll('i').forEach((bar,i) => enter(bar,i));
      } else {
        enter(target,n);
      }
      counts.set(parent,n+1);
    }
  }, {rootMargin:'0px 0px -12px'});
  const parts = [
    '.site-header .brand', 'main h1:not(#hero h1:has(>span))', '.visit-flow li',
    '.port-bars', '.port-reply p', '.port-map a', '.port-rates dl>div', '.port-search>div+div',
    '.port-search>strong', '.port-search>p',
    'main section:not(#hero) > .intro', '.headline h2', '.wall-title',
    '.home-paths>a', '.managed-list a', '.system-card', '.casebook-heading',
    '.casebook-links a', '#solutions>summary', '.tryout', '.role-switch [role=tab]',
    '#catalog .list a', '.answers details', 'main .closing h2', '.division-end h2',
    '.feature>.lead', '.feature>figure', '.duo>article', '.paths>a','.plan',
    '.value-heading', '.value-flow>div', '.value-case', '.value-estimate',
    '.post-list li', '.prose section', '.related-link', '.site-map section',
    '.security-content>section', '.portfolio .port-steps>li', '.port-cases>a',
    '.port-web>div', '.coach-work>li', '.services>div', '.web-group',
    '.social-plans>article', '.price-cards article', '.price-heading',
    '.offer-card', '.role-options', '.rate-options', '.rate-panel', '.enterprise', '.price-scroll', '.service-list>div', '.social-estimate', '.store-grid>article',
    '.store-ledger', '.store-reports', '#results', '#advice>div', '.footer-main>div'
  ];
  document.querySelectorAll(parts.join(',')).forEach(el => observer.observe(el));
  // Avoid compositing glows and screenshot callouts outside the viewport.
  const visibility = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) {
      target.classList.toggle('motion-idle', !isIntersecting);
    }
  });
  document.querySelectorAll('.hero-art, .feature figure, .role-detail, .port-art').forEach(el => visibility.observe(el));
  function stop() {
    if (paused()) active.forEach(a => a.cancel());
  }
  reduced.addEventListener('change',stop);
  new MutationObserver(stop).observe(root,{attributes:true,attributeFilter:['class']});
})();

(() => {
  const progress = document.querySelector('#progress');
  let queued = false;
  function paintProgress() {
    const length = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = length > 0 ? Math.min(1, Math.max(0, window.scrollY / length)) : 0;
    progress.style.transform = 'scaleX(' + ratio + ')';
    queued = false;
  }
  function update() {
    if (!queued) requestAnimationFrame(paintProgress);
    queued = true;
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  update();
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const entered = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      target.classList.add('arrived');
      entered.unobserve(target);
    }
  }, {rootMargin:'0px 0px -14px'});
  document.querySelectorAll('main > :not(.hero), .plan').forEach(el => entered.observe(el));
})();

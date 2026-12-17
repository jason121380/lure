// The horizontal list is also readable and swipeable without JavaScript.
(() => {
  const list = document.getElementById('case-list');
  const controls = document.querySelector('.case-controls');
  const [prev, next] = controls.querySelectorAll('button');
  const status = document.getElementById('case-position');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const size = list.children.length;
  const pad = n => String(n).padStart(2,'0');
  let index, last;
  function stride() {
    return list.children[1].offsetLeft - list.children[0].offsetLeft;
  }
  function sync() {
    const step = stride();
    if (!step) return;
    const visible = Math.max(1, Math.round(list.clientWidth / step));
    last = Math.max(0, size - visible);
    index = Math.max(0, Math.min(last,Math.round(list.scrollLeft / step)));
    const label = pad(index + 1) + (visible > 1 ? '–' + pad(index + visible) : '') + ' / ' + pad(size);
    if (status.textContent !== label) status.textContent = label;
    prev.setAttribute('aria-disabled',String(index === 0));
    next.setAttribute('aria-disabled',String(index === last));
    controls.hidden = !last;
  }
  function move(to) {
    if (to < 0 || to > last) return;
    list.scrollTo({left: to === last ? list.scrollWidth - list.clientWidth : to * stride(), behavior: reduced.matches ? 'auto' : 'smooth'});
  }
  prev.addEventListener('click', () => move(index - 1));
  next.addEventListener('click', () => move(index + 1));
  list.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const targets = {ArrowRight:index + 1, ArrowLeft:index - 1, Home:0, End:last};
    if (!(event.key in targets)) return;
    event.preventDefault();
    move(targets[event.key]);
  });
  list.addEventListener('scroll', sync, {passive:true});
  window.addEventListener('resize', sync);
  if (window.ResizeObserver) new ResizeObserver(sync).observe(list);
  sync();
})();

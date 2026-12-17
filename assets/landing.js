(() => {
  const root=document.documentElement;
  const view = document.getElementById('preview');
  if (typeof view.showModal !== 'function') return;
  view.querySelector('button').addEventListener('click', () => view.close());
  view.addEventListener('click', e => {
    if (e.target === view) view.close();
  });
  document.querySelectorAll('.frame img').forEach(img => {
    const link = document.createElement('a');
    link.href = '#preview';
    link.className = 'zoom-link';
    link.setAttribute('aria-label', '放大檢視：' + img.alt);
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', e => {
      e.preventDefault();
      const copy = img.cloneNode();
      copy.loading = 'lazy';
      view.querySelector('.preview-shot').replaceChildren(copy);
      view.querySelector('#preview-title').textContent = img.alt;
      view.showModal();
    });
    img.after(link);
  });
  root.classList.add('with-zoom');
})();

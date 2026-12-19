// Built by scripts/i18n.cjs from assets/landing.js. Do not edit: change assets/landing.js or i18n/en/assets/landing.js.json.
(() => {
  const root=document.documentElement;
  const view = document.getElementById('preview');
  if (typeof view.showModal !== 'function') return;
  view.querySelector('button').addEventListener('click', () => view.close());
  view.addEventListener('click', e => {
    if (e.target === view) view.close();
  });
  view.addEventListener('close', () => view.querySelector('.preview-shot').replaceChildren());
  document.querySelectorAll('.frame img').forEach(img => {
    const link = document.createElement('a');
    link.href = '#preview';
    link.className = 'zoom-link';
    link.setAttribute('aria-label', 'Enlarge: ' + img.alt);
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', view.id);
    link.addEventListener('click', e => {
      e.preventDefault();
      // A product can retain the same crop when a screenshot is enlarged.
      const copy = (img.closest('[data-preview-crop]') || img).cloneNode(true);
      const picture = copy.matches('img') ? copy : copy.querySelector('img');
      picture.loading = 'eager';
      picture.removeAttribute('fetchpriority');
      view.querySelector('.preview-shot').replaceChildren(copy);
      view.querySelector('#preview-title').textContent = img.alt + (view.dataset.caption || '');
      view.showModal();
    });
    img.closest('.frame').append(link);
  });
  root.classList.add('with-zoom');
})();

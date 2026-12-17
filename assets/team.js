(() => {
  const tabs = Array.from(document.querySelectorAll('.role-switch [role="tab"]'));
  function select(current) {
    for (const tab of tabs) {
      const active = tab === current;
      tab.tabIndex = active ? 0 : -1;
      tab.setAttribute('aria-selected', String(active));
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
    }
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', event => {
      const key = event.key;
      const next = { ArrowLeft:index-1, ArrowRight:index+1, Home:0, End:tabs.length-1 }[key];
      if (next === undefined || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      const target = tabs[(next + tabs.length) % tabs.length];
      target.focus();
      target.click();
    });
  });
  function navigate() {
    const hash = location.hash.slice(1);
    if (hash === 'catalog') document.getElementById(hash).open = true;
    const tab = tabs.find(item => item.dataset.product === hash);
    if (tab) {
      select(tab);
      document.getElementById('tools').scrollIntoView();
    }
    if (hash === 'login') {
      const dialog = document.getElementById('products-login');
      if (!dialog.open) dialog.showModal();
      history.replaceState(null, '', location.pathname + location.search);
    }
  }
  addEventListener('hashchange', navigate);
  navigate();
})();

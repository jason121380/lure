// Built by scripts/i18n.cjs from assets/pricing.js. Do not edit: change assets/pricing.js or i18n/en/assets/pricing.js.json.
(() => {
  const page = document.querySelector('.prices');
  const {money, products, services} = window.lurePricing;
  const roles = [...page.querySelectorAll('[data-role-option]')];
  const cards = [...page.querySelectorAll('.offer-card')];
  const switches = [...page.querySelectorAll('[data-rate]')];
  const guides = page.querySelectorAll('[data-guide]');
  const panels = page.querySelectorAll('.rate-panel');
  const preferred = {designer:'lurechat',store:'lurebiz',ads:'luredash',enterprise:'lurebiz',agency:'lurechat'};
  const select = (el, active) => {
    if (active) el.setAttribute('aria-current','true');
    else el.removeAttribute('aria-current');
  };
  function showProduct(name) {
    switches.forEach(link => select(link,link.dataset.rate===name));
    panels.forEach(panel => panel.hidden = panel.id !== name);
  }
  function syncView() {
    const url = new URL(location.href);
    const key = url.searchParams.get('role');
    const role = Object.hasOwn(preferred,key) ? key : '';
    document.body.dataset.role = role;
    roles.forEach(link => select(link,link.dataset.roleOption===role));
    cards.forEach(card => card.classList.toggle('recommended', card.dataset.for===role));
    guides.forEach(guide => guide.hidden = guide.dataset.guide !== role);
    const target = url.hash.slice(1);
    showProduct(Object.hasOwn(products,target) ? target : preferred[role] || 'lurechat');
  }
  // All links remain standard deep links when opened in a new tab or without JS.
  page.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (link.dataset.roleOption) {
      event.preventDefault();
      const url = new URL(location.href);
      url.searchParams.set('role',link.dataset.roleOption);
      url.hash = 'recommendations';
      if (url.href !== location.href) history.pushState(null,'',url);
      syncView();
    } else if (link.dataset.rate) {
      event.preventDefault();
      if (link.hash !== location.hash) history.pushState(null,'',link.hash);
      showProduct(link.dataset.rate);
    }
  });
  // Reveal hidden anchors before the browser handles jumps, including footer links.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link && !event.defaultPrevented && Object.hasOwn(products,link.hash.slice(1))) showProduct(link.hash.slice(1));
  });
  window.addEventListener('popstate',syncView);
  window.addEventListener('hashchange',syncView);
  syncView();

  page.querySelectorAll('.meimate-rates article').forEach(card => {
    const rate = Number(card.querySelector('[data-monthly]').dataset.monthly);
    const input = card.querySelector('input');
    const output = card.querySelector('output');
    const inquiry = card.querySelector('[data-consult]');
    const unit = card.dataset.product === 'meimate-store' ? ' salon(s)' : ' stylist(s)';
    function estimate() {
      const count = input.valueAsNumber;
      const valid = Number.isSafeInteger(count * rate) && Number.isInteger(count) && count >= 1;
      input.setAttribute('aria-invalid', String(!valid));
      output.value = valid ? 'Monthly: ' + money(count * rate) : 'Enter a whole number of 1 or more';
      inquiry.dataset.message = valid
        ? 'Hi, I\'d like to learn about ' + inquiry.dataset.planLabel + '. ' + count + unit + ', estimated monthly fee ' + money(count * rate) + '. How do I get started?'
        : '';
    }
    card.querySelector('.rate-calc').hidden = false;
    input.addEventListener('input', estimate);
    estimate();
  });

  const tier = page.querySelector('#social-tier');
  const spend = page.querySelector('#ad-spend');
  const monthlyRates = page.querySelectorAll('#social table [data-monthly]');
  const estimateLink = page.querySelector('#budget-inquiry');
  const cost = page.querySelector('#social-cost');
  const invalid = page.querySelector('#cost-error');
  function calculateBudget() {
    const amount = spend.valueAsNumber;
    const valid = Number.isSafeInteger(amount) && amount >= 0 && Number.isSafeInteger(amount * 2 + Math.max(...services.social));
    const base = Number(monthlyRates[tier.selectedIndex].dataset.monthly);
    const fee = Math.round(amount * 0.2);
    invalid.hidden = valid;
    spend.setAttribute('aria-invalid', String(!valid));
    page.querySelector('#social-base').textContent = money(base);
    page.querySelector('#media-cost').textContent = valid ? money(amount) : '—';
    page.querySelector('#agent-cost').textContent = valid ? money(fee) : '—';
    cost.value = valid ? money(base + amount + fee) : '—';
    estimateLink.dataset.plan = tier.value;
    estimateLink.dataset.planLabel = tier.value;
    estimateLink.dataset.message = valid
      ? 'Hi, I\'d like to learn about the "' + tier.value + '" social media plan. For 1 brand, the monthly social media fee is ' + money(base) +
        ', the Facebook ad budget is ' + money(amount) + ', the management fee is ' + money(fee) +
        ', and the estimated monthly total is ' + cost.value + '. Please help me confirm the quote and next steps.'
      : '';
    estimateLink.hidden = !valid;
  }
  page.querySelector('.cost-controls').hidden = false;
  tier.addEventListener('change', calculateBudget);
  spend.addEventListener('input', calculateBudget);
  calculateBudget();
})();

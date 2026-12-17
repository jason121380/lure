(() => {
  const page = document.querySelector('.prices');
  const money = amount => 'NT$ ' + amount.toLocaleString('zh-TW');
  const periodNote = page.querySelector('#period-note');
  const monthlyNote = periodNote.textContent;
  let year = false;

  // Annual totals are budget projections until an annual tariff is available.
  page.querySelectorAll('.price-period').forEach(group => {
    group.hidden = false;
    group.addEventListener('click', event => {
      const button = event.target.closest('[data-cycle]');
      if (!button || button.getAttribute('aria-pressed') === 'true') return;
      year = button.dataset.cycle === 'yearly';
      page.querySelectorAll('[data-cycle]').forEach(item => {
        item.setAttribute('aria-pressed', String(item.dataset.cycle === button.dataset.cycle));
      });
      page.querySelectorAll('[data-monthly]').forEach(item => {
        item.textContent = money(Number(item.dataset.monthly) * (year ? 12 : 1));
      });
      page.querySelectorAll('[data-cost-label]').forEach(item => {
        item.textContent = year ? '12 個月試算' : '每月費用';
      });
      page.querySelectorAll('[data-period]').forEach(item => {
        item.textContent = year ? '／年' : '／月';
      });
      page.querySelectorAll('[data-year-only]').forEach(note => {note.hidden = !year});
      periodNote.textContent = year
        ? '年繳試算以月費乘以 12 估算全年預算。年繳方式與優惠請先向顧問確認。'
        : monthlyNote;
      window.dispatchEvent(new CustomEvent('lure:track', {detail: {
        event: 'view_pricing',
        product: group.closest('section').dataset.product || 'all',
        billing: year ? 'annual' : 'monthly'
      }}));
    });
  });

  const tier = page.querySelector('#social-tier');
  const spend = page.querySelector('#ad-spend');
  const monthlyRates = page.querySelectorAll('#social table [data-monthly]');
  const estimateLink = page.querySelector('#budget-inquiry');
  const cost = page.querySelector('#social-cost');
  const invalid = page.querySelector('#cost-error');
  function calculateBudget() {
    const amount = spend.valueAsNumber;
    const valid = Number.isSafeInteger(amount) && amount >= 0 && Number.isSafeInteger(amount * 2 + 20000);
    const base = Number(monthlyRates[tier.selectedIndex].dataset.monthly);
    const fee = Math.round(amount * 0.2);
    invalid.hidden = valid;
    spend.setAttribute('aria-invalid', String(!valid));
    page.querySelector('#social-base').textContent = money(base);
    page.querySelector('#media-cost').textContent = valid ? money(amount) : '—';
    page.querySelector('#agent-cost').textContent = valid ? money(fee) : '—';
    cost.value = valid ? money(base + amount + fee) : '—';
    estimateLink.dataset.plan = tier.value;
    estimateLink.hidden = !valid;
  }
  page.querySelector('.cost-controls').hidden = false;
  tier.addEventListener('change', calculateBudget);
  spend.addEventListener('input', calculateBudget);
  calculateBudget();

  const dialog = document.querySelector('#consult');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const message = dialog.querySelector('textarea');
  const copy = dialog.querySelector('.consult-copy');
  const status = dialog.querySelector('.consult-status');
  const launch = dialog.querySelector('a');
  const questions = {
    luredash: '我們有＿位成員、＿個廣告帳戶　想設定＿個 LINE 推播群組。',
    lurechat: '我們要管理＿個 Facebook 粉專。想確認 AI 回覆額度與試用資格。',
    lurebiz: '我們有＿間門市需要管理 Google 評論。想確認試用及正式開通方式。',
    lurebot: '我們有＿個 LINE 群組。想了解群組與 AI 摘要的用量限制。',
    beautyos: '我們有＿間店。想了解預約、結帳及報表功能的導入費用。',
    social: '想確認拍攝、修改次數及合約期限。',
    ads: '想了解投放平台、預算和代操費的計算方式。',
    web: '想了解建置費用、後續維護與交付時間。',
    seo: '想確認網站健檢、內容調整的費用與時程。',
    designer: '想了解陪跑方式、服務頻率與月費。'
  };
  function resetCopy() {
    status.textContent = '';
    copy.disabled = !message.value.trim();
    copy.textContent = '複製訊息';
  }
  page.querySelectorAll('a[data-plan]').forEach(link => {
    link.setAttribute('aria-haspopup','dialog');
    link.setAttribute('aria-controls', dialog.id);
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const productBlock = link.closest('[data-product]');
      const product = productBlock?.dataset.product || 'subscription';
      const plan = link.dataset.plan;
      const budget = link === estimateLink
        ? '每月 Facebook 投放預算 ' + money(spend.valueAsNumber) + '　每月合計試算為 ' + cost.value + '。請協助確認報價。'
        : '';
      const annual = year && productBlock?.querySelector('[data-monthly]') ? '另外想確認能否年繳。' : '';
      dialog.querySelector('#consult-title').textContent = plan;
      launch.dataset.plan = plan;
      launch.dataset.product = product;
      const question = link.closest('#other-tools') ? '請問方案內容、使用額度與開通方式？' : questions[product];
      message.value = '您好　我想了解「' + plan + '」。' + budget + (question || '請問要怎麼辦理？') + annual;
      resetCopy();
      dialog.showModal();
    });
  });
  dialog.querySelector('.consult-close').addEventListener('click', () => dialog.close());
  message.addEventListener('input', resetCopy);
  copy.addEventListener('click', async () => {
    const original = message.value;
    try {
      await navigator.clipboard.writeText(original);
      if (!dialog.open || original !== message.value) return;
      copy.textContent = '已複製';
      status.textContent = '已複製　請到 LINE 貼上並傳送。';
    } catch {
      message.focus();
      message.select();
      status.textContent = '請手動複製上方訊息　再到 LINE 貼上。';
    }
  });
})();

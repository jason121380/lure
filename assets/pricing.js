(() => {
  const page = document.querySelector('.prices');
  const money = amount => 'NT$' + amount.toLocaleString('zh-TW');
  page.querySelectorAll('.meimate-rates article').forEach(card => {
    const rate = Number(card.querySelector('[data-monthly]').dataset.monthly);
    const input = card.querySelector('input');
    const output = card.querySelector('output');
    const inquiry = card.querySelector('[data-consult]');
    const unit = card.dataset.product === 'meimate-store' ? ' 家門市' : ' 位設計師';
    function estimate() {
      const count = input.valueAsNumber;
      const valid = Number.isSafeInteger(count * rate) && Number.isInteger(count) && count >= 1;
      input.setAttribute('aria-invalid', String(!valid));
      output.value = valid ? '每月 ' + money(count * rate) : '請輸入正整數';
      inquiry.dataset.message = valid
        ? '您好，我想了解 ' + inquiry.dataset.planLabel + '。' + count + unit + '，試算月費為 ' + money(count * rate) + '，請問如何開通？'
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
    estimateLink.dataset.planLabel = tier.value;
    estimateLink.dataset.message = valid
      ? '您好，我想了解「' + tier.value + '」社群方案。以 1 個品牌計算，每月社群費用 ' + money(base) +
        '，Facebook 廣告預算 ' + money(amount) + '，代操費 ' + money(fee) +
        '，每月預估合計 ' + cost.value + '。請協助確認報價與合作安排。'
      : '';
    estimateLink.hidden = !valid;
  }
  page.querySelector('.cost-controls').hidden = false;
  tier.addEventListener('change', calculateBudget);
  spend.addEventListener('input', calculateBudget);
  calculateBudget();
})();

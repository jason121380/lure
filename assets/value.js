(() => {
  'use strict';
  const fields = document.querySelector('.value-fields');
  if (!fields) return;
  const report = document.querySelector('.value-report [role="status"]');
  const net = report.querySelector('[data-net]');
  const breakdown = report.querySelector('[data-breakdown]');
  const roi = report.querySelector('[data-return]');
  const inputs = [...fields.querySelectorAll('input')];
  const format = new Intl.NumberFormat('zh-TW', {maximumFractionDigits: 2});
  const money = amount => 'NT$' + format.format(amount);

  function update() {
    const invalid = inputs.find(input => !input.validity.valid);
    if (invalid) {
      net.textContent = roi.textContent = '';
      breakdown.textContent = invalid.name === 'volume'
        ? '請輸入 0 或正整數作為每月工作量。'
        : '請在每個欄位填入 0 或正數。';
      return;
    }
    const {volume, hourly, before, after, fee} =
      Object.fromEntries(inputs.map(input => [input.name, input.valueAsNumber]));
    const hours = volume * (before - after) / 60;
    const value = hours * hourly;
    const gain = value - fee;
    const rate = fee ? gain / fee * 100 : 0;
    if (![gain, rate].every(Number.isFinite)) {
      net.textContent = roi.textContent = '';
      breakdown.textContent = '數值超出可計算範圍，請調小後再試。';
      return;
    }
    net.textContent = money(gain);
    breakdown.textContent = (hours < 0 ? '多花 ' : '省下 ') +
      format.format(Math.abs(hours)) + ' 小時，折合人力成本 ' + money(Math.abs(value)) + '。';
    roi.textContent = fee ? '投資報酬率 ' + format.format(rate) + '%' : '月費為零，無法計算投資報酬率。';
  }

  document.querySelectorAll('.unit-plans .rate-roi').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      fields.querySelector('input[name="fee"]').value = link.dataset.fee;
      update();
    });
  });
  fields.addEventListener('input', update);
  fields.querySelector('button').addEventListener('click', () => {
    inputs.forEach(input => { input.value = input.defaultValue; });
    update();
  });
  update();
  fields.hidden = report.hidden = false;
})();

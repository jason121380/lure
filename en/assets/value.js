// Built by scripts/i18n.cjs from assets/value.js. Do not edit: change assets/value.js or i18n/en/assets/value.js.json.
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
        ? 'Enter 0 or a whole number for the monthly workload.'
        : 'Enter 0 or a positive number in each field.';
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
      breakdown.textContent = 'The numbers are too large to calculate. Try smaller ones.';
      return;
    }
    net.textContent = money(gain);
    breakdown.textContent = (hours < 0 ? 'Costs an extra ' : 'Saves ') +
      format.format(Math.abs(hours)) + ' hours, worth a labor cost of ' + money(Math.abs(value)) + '.';
    roi.textContent = fee ? 'ROI ' + format.format(rate) + '%' : 'The monthly fee is zero, so ROI cannot be calculated.';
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

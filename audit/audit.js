(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const form = byId('audit-form');
  const fields = Array.from(form.querySelectorAll('.entry input'));
  const slider = byId('extra');
  const amount = new Intl.NumberFormat('zh-TW', { maximumFractionDigits: 2 });
  const fmt = n => n > 0 && n < .01 ? '< 0.01' : amount.format(n);
  const money = n => 'NT$' + fmt(n);
  const people = n => fmt(n) + ' 人';
  const cost = (total, n) => n ? money(total / n) : '—';
  const percent = (n, total) => total ? fmt(n / total * 100) + '%' : '—';
  const multiple = (total, spend) => spend ? fmt(total / spend) + ' 倍' : '—';
  const text = (id, value) => { byId(id).textContent = value; };

  // Only emit lifecycle events. All amounts, counts and recommendations stay on this device.
  let started = false;
  let completed = false;
  function track(event) {
    window.dispatchEvent(new CustomEvent('lure:track', { detail: { event, product: 'audit', source: 'audit-report' } }));
  }
  function start() {
    if (!started) track('start_audit');
    started = true;
  }
  function complete() {
    start();
    if (!completed) track('complete_audit');
    completed = true;
  }

  function readInputs() {
    const values = {};
    const errors = {};
    for (const field of fields) {
      const value = field.value.normalize('NFKC').trim();
      const key = field.id;
      const max = key === 'budget' ? 999999999 : 9999999;
      if (!value) errors[key] = '請填入數字，沒有請填 0。';
      else if (!/^(?:[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+)$/.test(value)) errors[key] = '請填入 0 或正整數。';
      else {
        const n = Number(value.replaceAll(',', ''));
        if (n > max) errors[key] = '請填入不超過 ' + fmt(max) + ' 的數字。';
        else values[key] = n;
      }
    }
    if (values.bookings > values.messages) errors.bookings = '預約人數不能超過私訊人數。';
    if (values.visits > values.bookings) errors.visits = '到店人數不能超過預約人數。';
    return {values, errors};
  }

  function recommendation({ budget, messages, bookings, visits, ticket }) {
    if (!messages) return [
      '先確認廣告能不能帶來私訊',
      '這個月還沒有私訊。先確認廣告是否有投放、按鈕能否開啟對話，再比較不同作品照的私訊成本。',
      'luredash', '比較廣告成效'
    ];
    if (visits && !ticket) return [
      '先核對新客的消費紀錄',
      '已有 ' + people(visits) + '到店，但平均客單價是 0 元。先從帳單確認這些客人的實收金額，再回來試算。',
      'beautyos', '用 meimate 店家端核對帳單'
    ];
    if (bookings > visits && (bookings - visits) / bookings >= (messages - bookings) / messages) return [
      '先讓預約的客人如期到店',
      '已有 ' + people(bookings) + '預約，其中 ' + people(bookings - visits) + '沒有到店。預約時確認服務時間和地址，並提醒客人綁定 LINE 接收預約通知。',
      'meimate-c', '了解顧客端預約提醒'
    ];
    if (budget && visits && visits * ticket < budget) return [
      '先找出成本偏高的廣告',
      '目前平均取得一位新客需要 ' + cost(budget, visits) + '，已超過客單價 ' + money(ticket) + '。分別核對每組廣告的詢問成本和到店人數，再調整預算。',
      'luredash', '查看 luredash 廣告分析'
    ];
    if (messages > bookings) return [
      '提供兩個可約時段',
      '有 ' + people(messages - bookings) + '私訊後還沒預約。先整理最常被問的價格和服務時間，回覆時主動提供兩個可預約時段。',
      'lurechat', '查看 lurechat 回覆建議'
    ];
    return [
      '回顧服務，邀請顧客分享體驗',
      '這批私訊客人都已到店。結帳後可以邀請客人分享真實感受，再從 Google 評論整理常見建議。',
      'lurebiz', '用 lurebiz 管理商家評論'
    ];
  }

  function suggestPlan(route) {
    const {products, meimate, bundles, money} = window.lurePricing;
    const role = route === 'luredash' ? 'ads' :
      route === 'lurebiz' || route === 'beautyos' ? 'store' : 'designer';
    const bundle = bundles[role];
    const system = route === 'beautyos' ? meimate.store : meimate.mobile;
    const item = products[route];
    const rate = item ? item.name + ' Solo 測試月費 ' + money(item.plans[0].monthly) :
      system.name + '，' + system.unit + '每月 ' + money(system.monthly);
    const context = {
      designer:'也要管理私訊、LINE 群組和預約，可選 ',
      store:'也要管理店務、薪資和 Google 評論，可選 ',
      ads:'想掌握廣告成本和異常，可選 '
    };
    text('suggested-rate', rate);
    text('suggested-bundle', (route === 'meimate-c' ? '顧客搭配使用免費。' : '') + context[role] +
      bundle.name + (role === 'ads' ? '（含 luredash Solo）。' : '，測試月費 ' + money(bundle.monthly) + '。'));
    const compare = byId('suggested-plan');
    compare.textContent = '查看 ' + bundle.name + ' →';
    compare.href = '../pricing/?role=' + role + '#recommendations';
    compare.dataset.product = 'bundle';
    compare.dataset.plan = bundle.id;
    const inquiry = byId('audit-inquiry');
    inquiry.dataset.product = route === 'beautyos' ? 'meimate-store' : route === 'meimate-c' ? 'meimate-b' : route;
    inquiry.dataset.plan = item ? 'solo' : route === 'beautyos' ? 'meimate-store' : 'meimate-mobile';
  }

  let current;
  function project() {
    if (!current) return;
    const {budget, visits, ticket} = current;
    const extra = Number(slider.value);
    const projected = (visits + extra) * ticket;
    text('extra-count', people(extra));
    slider.setAttribute('aria-valuetext', people(extra));
    text('gain', '+' + money(extra * ticket));
    text('projection', '預估總營收 ' + money(projected) + ' · ROAS ' + multiple(projected, budget));
    byId('save-status').hidden = true;
  }

  function showResults(values) {
    const changed = !current || fields.some(field => current[field.id] !== values[field.id]);
    current = values;
    const {budget, messages, bookings, visits, ticket} = values;
    const revenue = visits * ticket;
    const sample = fields.every(f => values[f.id] === Number(f.defaultValue));
    text('mode', sample ? '範例數據' : '即時試算');
    text('revenue', money(revenue));
    text('roas', multiple(revenue, budget));
    text('cpm', cost(budget, messages));
    text('cac', cost(budget, visits));
    text('booking-rate', percent(bookings, messages));
    text('visit-rate', percent(visits, bookings));
    for (const [key,n] of [['msg',messages],['book',bookings],['visit',visits]]) {
      text(key + '-count', people(n));
      byId(key + '-bar').style.width = (messages ? n / messages * 100 : 0) + '%';
    }
    const zero = !budget || !bookings || !visits;
    text('estimate-note', (zero ? '分母為 0 的指標以「—」表示。' : '') + '營收未扣除廣告、人事、材料及其他成本。');
    const [title, reason, route, action] = recommendation(values);
    text('tip', title);
    text('reason', reason);
    const product = byId('suggested-product');
    product.textContent = action + ' →';
    product.href = '../' + route + '/';
    product.dataset.product = route;
    suggestPlan(route);
    // The visitor chooses whether to share. Their numbers enter the editable LINE draft only, never analytics
    // or a link address. The built-in sample is not theirs, so it keeps the plain product question.
    const inquiry = byId('audit-inquiry');
    const {store, customer} = window.lurePricing.meimate;
    const tool = {beautyos: store.name, 'meimate-c': customer.name}[route] || route;
    if (sample) delete inquiry.dataset.message;
    else inquiry.dataset.message = '您好，我做了免費美業健檢，想請顧問解讀。\n' +
      '本月數據：廣告預算 ' + money(budget) + '、私訊 ' + people(messages) + '、預約 ' + people(bookings) +
      '、到店 ' + people(visits) + '、平均客單價 ' + money(ticket) + '。\n' +
      '試算結果：預估廣告營收 ' + money(revenue) + '、ROAS ' + multiple(revenue, budget) +
      '、每位新客取得成本 ' + cost(budget, visits) + '。\n' +
      '健檢建議：' + title + '（' + tool + '）。';
    // The hypothetical number of additional visitors cannot exceed the remaining leads.
    const remaining = messages - visits;
    slider.max = remaining;
    slider.disabled = remaining === 0;
    if (changed) slider.value = Math.min(remaining, Math.max(1, Math.round(visits * .1)));
    text('scenario-note', remaining
      ? '廣告費和客單價不變。假設還沒到店的 ' + people(remaining) + '中，有部分客人完成預約並到店。拖曳下方滑桿試算。'
      : messages ? '這批私訊的客人都已到店，目前沒有其他人可以計入。' : '目前沒有私訊人數，填入後即可試算。');
    project();
  }

  const touched = new Set();
  function update(validateAll = false) {
    const {values, errors} = readInputs();
    const invalid = Object.keys(errors).length > 0;
    for (const field of fields) {
      const err = errors[field.id];
      const visible = Boolean(err && (validateAll || touched.has(field.id) || field.value.trim()));
      const label = byId(field.id + '-error');
      label.hidden = !visible;
      label.textContent = visible ? err : '';
      field.setAttribute('aria-invalid', String(visible));
    }
    byId('invalid').hidden = !invalid;
    byId('numbers').hidden = byId('advice').hidden = invalid;
    if (invalid) {
      current = null;
      text('mode', '等待填寫');
    } else showResults(values);
    return !invalid;
  }

  form.addEventListener('input', () => {
    start();
    completed = false;
    update();
  });
  for (const field of fields) {
    field.addEventListener('blur', () => {
      touched.add(field.id);
      update();
    });
    field.addEventListener('focus', () => field.select());
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    start();
    if (!update(true)) {
      const bad = fields.find(field => field.getAttribute('aria-invalid') === 'true');
      bad.focus();
      text('announcement', byId(bad.id + '-error').textContent);
      return;
    }
    complete();
    const results = byId('results');
    results.focus({preventScroll:true});
    results.scrollIntoView({block:'start'});
    text('announcement', '報告已更新。預估營收 ' + money(current.visits * current.ticket) + '，' + byId('tip').textContent + '');
  });

  function reset(sample) {
    touched.clear();
    current = null;
    started = completed = false;
    fields.forEach(field => { field.value = sample ? field.defaultValue : ''; });
    update();
    text('announcement', sample ? '已載入範例數據。' : '已清空數據。');
    if (!sample) fields[0].focus();
  }
  byId('clear').onclick = () => reset(false);
  byId('sample').onclick = () => reset(true);
  slider.oninput = project;
  byId('print').onclick = () => { complete(); window.print(); };

  // Build a self-contained offline report. Copy text, never input HTML or links.
  byId('download').onclick = () => {
    if (!current) return;
    complete();
    const report = document.implementation.createHTMLDocument('lure.ai 美業健檢報告');
    report.documentElement.lang = 'zh-Hant';
    function add(parent,tag,content) {
      const el = report.createElement(tag);
      if (content) el.textContent = content;
      parent.appendChild(el);
      return el;
    }
    add(report.head,'meta').setAttribute('charset','utf-8');
    const viewport = add(report.head,'meta');
    viewport.name = 'viewport';
    viewport.content = 'width=device-width,initial-scale=1';
    add(report.head,'style',`
      body{max-width:680px;margin:32px auto;padding:0 5%;font:16px/1.6 system-ui,sans-serif;color:#151515}
      h1{letter-spacing:-.04em;font-size:28px;margin:0}h2{font-size:19px;margin:26px 0 6px}
      small,p{color:#505050}p{margin:5px 0}dl{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:8px}
      dd{margin:0;font-weight:700}dt{font-size:13px;color:#505050}figure{margin:0}
      figure div{display:grid;grid-template-columns:44px 1fr auto;align-items:center;gap:10px;font-size:14px}
      i{height:9px;background:#de5600;border-radius:8px;print-color-adjust:exact}
      @media print{body{margin:0;padding:0;font-size:14px}}
    `);
    const body = report.body;
    add(body,'h1',report.title);
    add(body,'small',new Date().toLocaleDateString('zh-TW', {timeZone:'Asia/Taipei'}) + '（Asia/Taipei）' + ' ・ ' + byId('mode').textContent);
    add(body,'h2','輸入數據');
    add(body,'p','每月廣告預算 ' + money(current.budget) + '，平均客單價 ' + money(current.ticket));
    const fig = add(body,'figure');
    for (const bar of document.querySelectorAll('#numbers .bar-row')) {
      const row = add(fig,'div');
      add(row,'span',bar.firstElementChild.textContent);
      add(row,'i').style.width = bar.querySelector('.track div').style.width;
      add(row,'b',bar.lastElementChild.textContent);
    }
    add(body,'h2','廣告成效');
    const list = add(body,'dl');
    for (const el of document.querySelectorAll('#numbers dt')) {
      const part = add(list,'div');
      add(part,'dt',el.textContent);
      add(part,'dd',el.nextElementSibling.textContent);
    }
    add(body,'small',byId('estimate-note').textContent);
    add(body,'h2','改善試算');
    add(body,'p','假設廣告費和客單價不變，多 ' + byId('extra-count').textContent + '到店，營收 ' + byId('gain').textContent + '');
    add(body,'p',byId('projection').textContent);
    add(body,'h2',byId('tip').textContent);
    add(body,'p',byId('reason').textContent);
    add(body,'p',byId('suggested-rate').textContent);
    add(body,'p',byId('suggested-bundle').textContent);
    add(body,'small','此報告依輸入數字推算，實際結果依門市營運及投放狀況而異。');
    const blob = new Blob(['<!doctype html>',report.documentElement.outerHTML],{type:'text/html;charset=utf-8'});
    const link = add(document.body,'a');
    link.href = URL.createObjectURL(blob);
    link.download = 'lure-ai-美業健檢報告.html';
    link.click();
    track('download_report');
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href),60000);
    byId('save-status').hidden = false;
    text('save-status','報告是可離線閱讀的 HTML 檔案，可用瀏覽器開啟或列印。');
  };
  update();
})();

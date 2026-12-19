// Built by scripts/i18n.cjs from audit/audit.js. Do not edit: change audit/audit.js or i18n/en/audit/audit.js.json.
(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const form = byId('audit-form');
  const fields = Array.from(form.querySelectorAll('.entry input'));
  const slider = byId('extra');
  const amount = new Intl.NumberFormat('zh-TW', { maximumFractionDigits: 2 });
  const fmt = n => n > 0 && n < .01 ? '< 0.01' : amount.format(n);
  const money = n => 'NT$' + fmt(n);
  const people = n => fmt(n) + ' people';
  const cost = (total, n) => n ? money(total / n) : '—';
  const percent = (n, total) => total ? fmt(n / total * 100) + '%' : '—';
  const multiple = (total, spend) => spend ? fmt(total / spend) + ' x' : '—';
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
      if (!value) errors[key] = 'Enter a number. If none, enter 0.';
      else if (!/^(?:[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+)$/.test(value)) errors[key] = 'Enter 0 or a whole number.';
      else {
        const n = Number(value.replaceAll(',', ''));
        if (n > max) errors[key] = 'Enter a number of ' + fmt(max) + ' or less.';
        else values[key] = n;
      }
    }
    if (values.bookings > values.messages) errors.bookings = 'Bookings can\'t be more than messages.';
    if (values.visits > values.bookings) errors.visits = 'Visits can\'t be more than bookings.';
    return {values, errors};
  }

  function recommendation({ budget, messages, bookings, visits, ticket }) {
    if (!messages) return [
      'Check that your ads bring in messages',
      'No messages yet this month. Check that your ads are running and that the button opens a chat. Then compare the cost per message for different portfolio photos.',
      'luredash', 'Compare ad results'
    ];
    if (visits && !ticket) return [
      'Check new clients\' payment records',
      'So far ' + people(visits) + ' visited, but the average ticket is NT$0. Check your bills for what these clients actually paid, then come back and try again.',
      'beautyos', 'Check bills in the meimate salon app'
    ];
    if (bookings > visits && (bookings - visits) / bookings >= (messages - bookings) / messages) return [
      'Help booked clients show up',
      'So far ' + people(bookings) + ' booked, and ' + people(bookings - visits) + ' did not show up. When clients book, confirm the service time and address, and remind them to link LINE to get booking reminders.',
      'meimate-c', 'See client booking reminders'
    ];
    if (budget && visits && visits * ticket < budget) return [
      'Find the ads that cost too much',
      'Right now each new client costs you ' + cost(budget, visits) + ', more than your average ticket of ' + money(ticket) + '. Check the cost per inquiry and the visits for each ad, then adjust your budget.',
      'luredash', 'See luredash ad analytics'
    ];
    if (messages > bookings) return [
      'Offer two open time slots',
      'There are ' + people(messages - bookings) + ' who messaged but haven\'t booked yet. List the prices and service times people ask about most, and offer two open time slots when you reply.',
      'lurechat', 'See lurechat reply suggestions'
    ];
    return [
      'Follow up and invite reviews',
      'Everyone who messaged has visited. After checkout, invite clients to share their honest experience, then look for common suggestions in your Google reviews.',
      'lurebiz', 'Manage reviews with lurebiz'
    ];
  }

  function suggestPlan(route) {
    const {products, meimate, bundles, money} = window.lurePricing;
    const role = route === 'luredash' ? 'ads' :
      route === 'lurebiz' || route === 'beautyos' ? 'store' : 'designer';
    const bundle = bundles[role];
    const system = route === 'beautyos' ? meimate.store : meimate.mobile;
    const item = products[route];
    const rate = item ? item.name + ' Solo, per month: ' + money(item.plans[0].monthly) :
      system.name + ', ' + system.unit + ' per month: ' + money(system.monthly);
    const context = {
      designer:'To also manage messages, LINE groups, and bookings, choose ',
      store:'To also manage salon operations, payroll, and Google reviews, choose ',
      ads:'To keep track of ad costs and problems, choose '
    };
    text('suggested-rate', rate);
    text('suggested-bundle', (route === 'meimate-c' ? 'The client app is free with it. ' : '') + context[role] +
      bundle.name + (role === 'ads' ? ' (includes luredash Solo).' : ', per month: ' + money(bundle.monthly) + '.'));
    const compare = byId('suggested-plan');
    compare.textContent = 'See ' + bundle.name + ' →';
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
    text('projection', 'Estimated total revenue ' + money(projected) + ' · ROAS ' + multiple(projected, budget));
    byId('save-status').hidden = true;
  }

  function showResults(values) {
    const changed = !current || fields.some(field => current[field.id] !== values[field.id]);
    current = values;
    const {budget, messages, bookings, visits, ticket} = values;
    const revenue = visits * ticket;
    const sample = fields.every(f => values[f.id] === Number(f.defaultValue));
    text('mode', sample ? 'Sample data' : 'Live estimate');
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
    text('estimate-note', (zero ? 'Metrics with a zero divisor show "—". ' : '') + 'Revenue is before ad, staff, supply, and other costs.');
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
    else inquiry.dataset.message = 'Hello, I did the free beauty business check-up and would like a consultant to go over my results.\n' +
      'This month: ad budget ' + money(budget) + ', messages ' + people(messages) + ', bookings ' + people(bookings) +
      ', visits ' + people(visits) + ', average ticket ' + money(ticket) + '.\n' +
      'Results: estimated ad revenue ' + money(revenue) + ', ROAS ' + multiple(revenue, budget) +
      ', cost per new client ' + cost(budget, visits) + '.\n' +
      'Suggestion: ' + title + ' (' + tool + ').';
    // The hypothetical number of additional visitors cannot exceed the remaining leads.
    const remaining = messages - visits;
    slider.max = remaining;
    slider.disabled = remaining === 0;
    if (changed) slider.value = Math.min(remaining, Math.max(1, Math.round(visits * .1)));
    text('scenario-note', remaining
      ? 'Ad spend and average ticket stay the same. Suppose some of the ' + people(remaining) + ' who haven\'t visited yet book and visit. Drag the slider below to try it.'
      : messages ? 'Everyone who messaged has already visited, so there is no one else to add.' : 'There are no messages yet. Enter a number to try it.');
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
      text('mode', 'Waiting for input');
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
    text('announcement', 'Report updated. Estimated revenue ' + money(current.visits * current.ticket) + ', ' + byId('tip').textContent + '');
  });

  function reset(sample) {
    touched.clear();
    current = null;
    started = completed = false;
    fields.forEach(field => { field.value = sample ? field.defaultValue : ''; });
    update();
    text('announcement', sample ? 'Sample data loaded.' : 'Data cleared.');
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
    const report = document.implementation.createHTMLDocument('lure.ai beauty business check-up report');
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
    add(body,'small',new Date().toLocaleDateString('zh-TW', {timeZone:'Asia/Taipei'}) + ' (Asia/Taipei)' + ' ・ ' + byId('mode').textContent);
    add(body,'h2','Your numbers');
    add(body,'p','Monthly ad budget ' + money(current.budget) + ', average ticket ' + money(current.ticket));
    const fig = add(body,'figure');
    for (const bar of document.querySelectorAll('#numbers .bar-row')) {
      const row = add(fig,'div');
      add(row,'span',bar.firstElementChild.textContent);
      add(row,'i').style.width = bar.querySelector('.track div').style.width;
      add(row,'b',bar.lastElementChild.textContent);
    }
    add(body,'h2','Ad results');
    const list = add(body,'dl');
    for (const el of document.querySelectorAll('#numbers dt')) {
      const part = add(list,'div');
      add(part,'dt',el.textContent);
      add(part,'dd',el.nextElementSibling.textContent);
    }
    add(body,'small',byId('estimate-note').textContent);
    add(body,'h2','Projection');
    add(body,'p','If ad spend and average ticket stay the same, an extra ' + byId('extra-count').textContent + ' visiting would change revenue by ' + byId('gain').textContent + '');
    add(body,'p',byId('projection').textContent);
    add(body,'h2',byId('tip').textContent);
    add(body,'p',byId('reason').textContent);
    add(body,'p',byId('suggested-rate').textContent);
    add(body,'p',byId('suggested-bundle').textContent);
    add(body,'small','This report is an estimate based on the numbers you entered. Actual results depend on how your salon and ads are run.');
    const blob = new Blob(['<!doctype html>',report.documentElement.outerHTML],{type:'text/html;charset=utf-8'});
    const link = add(document.body,'a');
    link.href = URL.createObjectURL(blob);
    link.download = 'lure-ai-check-up-report.html';
    link.click();
    track('download_report');
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href),60000);
    byId('save-status').hidden = false;
    text('save-status','The report is an HTML file you can read offline. Open it in a browser or print it.');
  };
  update();
})();

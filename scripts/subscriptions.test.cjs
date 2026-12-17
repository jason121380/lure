const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const rates = require('../assets/subscriptions.js');
const sync = require('./sync-subscriptions.cjs');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const page = read('pricing/index.html');
const home = read('index.html');
const schema = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const offers = schema['@graph'].find(row => row['@type'] === 'ItemList').itemListElement;

function checkOffer(name, rate) {
  const entries = offers.filter(row => row.item.name === name);
  assert.equal(entries.length, 1, name);
  const spec = entries[0].item.priceSpecification;
  if (rate.monthly == null) return assert.equal(spec, undefined, name);
  assert.equal(spec.priceCurrency, 'TWD', name);
  assert.equal(spec[rate.minimum ? 'minPrice' : 'price'], rate.monthly, name);
}

test('All static pages match the current catalog', () => {
  for (const file of fs.readdirSync(root, {recursive:true})) {
    if (file.startsWith('.') || !file.endsWith('.html')) continue;
    const html = read(file);
    assert.ok(sync(file, html) === html, 'Regenerate ' + file);
  }
});

test('AI plan actions and indexed monthly prices agree on both pages', () => {
  for (const p of Object.values(rates.products)) {
    const detail = read(p.name + '/index.html');
    const detailData = JSON.parse(detail.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const productOffers = detailData['@graph'].find(row => row['@type'] === 'WebApplication').offers;
    assert.deepEqual(p.plans.map(t => t.id), ['solo','starter','pro','business','enterprise']);
    for (const t of p.plans) {
      const action = 'data-product="' + p.name + '" data-plan="' + t.id + '"';
      assert.ok(page.includes(action) && detail.includes(action), action);
      checkOffer(p.name + ' ' + t.name, t);
      const offer = productOffers.find(row => row.name === p.name + ' ' + t.name);
      assert.equal(offer.price, t.minimum ? undefined : String(t.monthly), offer.name);
      if (t.monthly == null) assert.equal(offer.priceSpecification, undefined, offer.name);
      else assert.equal(offer.priceSpecification[t.minimum ? 'minPrice' : 'price'], String(t.monthly), offer.name);
    }
  }
});

test('Role links, meimate, totals, discounts and structured prices agree', () => {
  const systems = {'meimate-b': rates.meimate.mobile, 'meimate-store': rates.meimate.store};
  for (const t of Object.values(rates.meimate)) checkOffer(t.name, t);
  for (const [role, plan] of Object.entries(rates.bundles)) {
    assert.ok(home.includes('pricing/?role=' + role + '#recommendations'));
    assert.ok(page.includes('data-role-option="' + role + '"'));
    const sum = plan.products.reduce((n, id) => n + (systems[id] || rates.products[id].plans[0]).monthly, 0);
    assert.equal(plan.original, sum);
    assert.equal(plan.savings, sum - plan.monthly);
    assert.ok(plan.savings >= 0);
    assert.equal(rates.daily(plan.monthly), Math.round(plan.monthly / 30));
    checkOffer(plan.name, plan);
  }
  assert.equal(rates.bundles.ads.savings, 0);
  assert.ok(page.includes('data-role-option="enterprise"'));
});

test('Each home role card leads with the price of the set it shows, and states what the set saves', () => {
  for (const [role, plan] of Object.entries(rates.bundles)) {
    const card = home.match(new RegExp('<a href="pricing/\\?role=' + role + '#recommendations"[\\s\\S]*?</a>'))[0];
    const text = card.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
    // The large figure is the one a visitor remembers. It must be the price of everything on the card,
    // not the cheapest single product.
    assert.equal(card.match(/<strong>(.*?)<\/strong>/)[1], rates.money(plan.monthly), role);
    if (plan.savings > 0) {
      assert.ok(text.includes(plan.products.length + ' 款一起用，每月 ' + rates.money(plan.monthly)), role + ': ' + text);
      assert.ok(text.includes('比分開買每月省 ' + rates.money(plan.savings)), role + ': ' + text);
    } else {
      assert.ok(text.includes('每月 ' + rates.money(plan.monthly) + ' 起'), role + ': ' + text);
      assert.ok(!text.includes('省'), role + ' has nothing to save, so the card must not claim a saving');
    }
  }
});

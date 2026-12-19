// Built by scripts/i18n.cjs from assets/subscriptions.js. Do not edit: change assets/subscriptions.js or i18n/en/assets/subscriptions.js.json.
// Monthly TWD. Run node scripts/sync-subscriptions.cjs after changing this catalog.
// Public proposals only. This file does not grant entitlements or charge customers.
(function (root) {
  'use strict';
  const tiers = ['Solo', 'Starter', 'Pro', 'Business', 'Enterprise'];
  const standard = [1, 3, 8, 25, 25];
  const individualRates = [1490, 3990, 9900, 29900, null];
  function product(name, title, audience, unit, counter, limits, rates) {
    const plans = tiers.map((tier, i) => ({
      id: tier.toLowerCase(), name: tier, monthly: rates[i], limit: limits[i],
      minimum: tier === 'Enterprise'
    }));
    return { name, title, audience, unit, counter, plans };
  }
  const products = {
    lurechat: product('lurechat', 'AI messaging assistant', 'Independent stylists', 'Facebook Page', 'x', standard, individualRates),
    lurebot: product('lurebot', 'AI LINE client management assistant', 'Independent stylists', 'LINE group', 'x',
      [3, 10, 30, 100, 100], individualRates),
    lurebiz: product('lurebiz', 'AI Google Business Profile management', 'Salon managers, salon operators, and headquarters', 'Google Business Profile', 'x',
      standard, [1990, 4990, 12900, 36900, null]),
    luredash: product('luredash', 'AI ad analytics and management', 'Advertisers, stylists, salon managers, and marketing agencies', 'ad account', 'x',
      [1, 3, 8, 25, null], [1990, 4990, 12900, 36900, 79900])
  };
  products.luredash.plans.slice(1).forEach((plan, i) => {
    plan.members = [3, 8, 25, null][i];
    plan.groups = [10, 30, 100, null][i];
  });
  const meimate = {
    mobile: { name: 'meimate stylist app', monthly: 680, unit: 'per stylist' },
    store: { name: 'meimate salon system', monthly: 1980, unit: 'per salon' },
    customer: { name: 'meimate client app', monthly: 0, unit: 'used with the stylist app' }
  };
  const systemRates = { 'meimate-b': meimate.mobile, 'meimate-store': meimate.store };
  function bundle(id, name, title, items, monthly) {
    const original = items.reduce((sum, key) => sum + (systemRates[key] || products[key].plans[0]).monthly, 0);
    monthly ??= original;
    return { id, name, title, monthly, original, savings: original - monthly, products: items };
  }
  const bundles = {
    designer: bundle('designer-pro', 'Designer Pro', 'stylist growth plan', ['lurechat', 'lurebot', 'meimate-b'], 2990),
    store: bundle('store-pro', 'Store Pro', 'salon operations plan', ['meimate-store', 'lurebiz'], 3290),
    ads: bundle('marketing-solo', 'Marketing Solo', 'ad management plan', ['luredash'])
  };
  const money = value => value == null ? 'Custom quote' : 'NT$' + value.toLocaleString('zh-TW');
  const daily = monthly => monthly == null ? null : Math.round(monthly / 30);
  const services = { social: [12000, 15000, 20000], designer: 9800, onePage: 9800, brand: 36000 };
  const tools = { lurevid: 2490, luremusic: 1990, luresign: 1490, lureline: 1290 };
  const catalog = { products, meimate, bundles, services, tools, money, daily };
  if (typeof module !== 'undefined' && module.exports) module.exports = catalog;
  else root.lurePricing = catalog;
})(globalThis);

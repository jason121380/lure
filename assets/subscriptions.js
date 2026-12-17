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
    lurechat: product('lurechat', 'AI 私訊客服助理', '個人設計師', 'Facebook 粉專', '個', standard, individualRates),
    lurebot: product('lurebot', 'AI LINE 顧客管理助理', '個人設計師', 'LINE 群組', '個',
      [3, 10, 30, 100, 100], individualRates),
    lurebiz: product('lurebiz', 'AI Google 商家管理', '店長、門市管理者、企業總部', 'Google 商家', '間',
      standard, [1990, 4990, 12900, 36900, null]),
    luredash: product('luredash', 'AI 廣告分析與管理', '廣告主、設計師、店長、行銷公司', '廣告帳戶', '個',
      [1, 3, 8, 25, null], [1990, 4990, 12900, 36900, 79900])
  };
  products.lurebot.plans[0].provisional = true;
  products.luredash.plans.slice(1).forEach((plan, i) => {
    plan.members = [3, 8, 25, null][i];
    plan.groups = [10, 30, 100, null][i];
  });
  const meimate = {
    mobile: { name: 'meimate 手機端', monthly: 680, unit: '每位設計師' },
    store: { name: 'meimate 店家端', monthly: 1980, unit: '每間門市' },
    customer: { name: 'meimate 顧客端', monthly: 0, unit: '搭配設計師端使用' }
  };
  const systemRates = { 'meimate-b': meimate.mobile, 'meimate-store': meimate.store };
  function bundle(id, name, title, items, monthly) {
    const original = items.reduce((sum, key) => sum + (systemRates[key] || products[key].plans[0]).monthly, 0);
    monthly ??= original;
    return { id, name, title, monthly, original, savings: original - monthly, products: items };
  }
  const bundles = {
    designer: bundle('designer-pro', 'Designer Pro', '設計師成長方案', ['lurechat', 'lurebot', 'meimate-b'], 2990),
    store: bundle('store-pro', 'Store Pro', '門市經營方案', ['meimate-store', 'lurebiz'], 3290),
    ads: bundle('marketing-solo', 'Marketing Solo', '廣告管理方案', ['luredash'])
  };
  const money = value => value == null ? '專人報價' : 'NT$' + value.toLocaleString('zh-TW');
  const daily = monthly => monthly == null ? null : Math.round(monthly / 30);
  const services = { social: [12000, 15000, 20000], designer: 9800, onePage: 9800, brand: 36000 };
  const tools = { lurevid: 2490, luremusic: 1990, luresign: 1490, lureline: 1290 };
  const catalog = { products, meimate, bundles, services, tools, money, daily };
  if (typeof module !== 'undefined' && module.exports) module.exports = catalog;
  else root.lurePricing = catalog;
})(globalThis);

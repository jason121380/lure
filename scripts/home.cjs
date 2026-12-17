// Generate static links, monthly examples and matching search snippets together.
function roles({products, meimate, bundles, money}) {
  const audiences = [
    ['designer', '我是設計師', '管好每一位顧客', '回覆私訊、管理 LINE 顧客，用 meimate 手機端開放個人預約。'],
    ['store', '我是店家管理者', '掌握每一間門市', '追蹤 Google 評論，用 meimate 店家端管理營運、薪資與抽成。'],
    ['ads', '我要管理廣告', '讓每一筆廣告費更有效', '用 AI 分析廣告成效、追蹤成本異常，看看下一步能怎麼調整。']
  ];
  const systems = {'meimate-b': meimate.mobile, 'meimate-store': meimate.store};
  return audiences.map(([role, label, headline, copy]) => {
    const plan = bundles[role];
    const start = Math.min(...plan.products.map(key => (systems[key] || products[key].plans[0]).monthly));
    const marks = plan.products.map(key => {
      const name = systems[key] ? 'meimate' : key;
      return `<img src="assets/${name}.svg" alt="${name}">`;
    });
    const comparison = role === 'ads'
      ? `${plan.name} 含 ${products.luredash.plans[0].limit} 個廣告帳戶`
      : `${plan.name} 每月 ${money(plan.monthly)}`;
    return `    <a href="pricing/?role=${role}#recommendations" data-mark="${plan.products.find(k => products[k])}" data-source="home-role" data-product="bundle" data-plan="${plan.id}">
      <span class="role-label">${label}<i aria-hidden="true">→</i></span>
      <h3>${headline}</h3>
      <div class="role-marks">${marks.join('')}</div>
      <p>${copy}</p>
      <span class="role-entry">單訂每月 <strong>${money(start)}</strong> 起</span>
      <span class="role-combo">${comparison}</span>
    </a>`;
  }).join('\n');
}

module.exports = function home(file, html, pricing) {
  const {products, bundles, meimate, daily, money} = pricing;
  const solo = name => products[name].plans[0];
  const price = name => money(solo(name).monthly);
  if (file === 'ai/index.html') {
    return html.replace(/(<article class="role-detail"[^>]*data-product="(\w+)"[^>]*>)[\s\S]*?<\/article>/g,
      (block, _, key) => {
        const product = products[key];
        const text = `每月 ${price(key)} 起，約 ${daily(solo(key).monthly)} 元／天`;
        return block
          .replace(/(class="role-logo">)(?:\s*<p class="role-market">.*?<\/p>)?/, (_, start) => `${start}\n        <p class="role-market">${product.title} · 適合${product.audience}</p>`)
          .replace(/<a class="plain-link" href="\.\.\/pricing\/#\w+"[^>]*>.*?<\/a>/,
            () => `<a class="plain-link" href="../pricing/#${key}" aria-label="查看 ${key} 方案，${text}">${text} <span aria-hidden="true">→</span></a>`);
      });
  }
  if (file !== 'index.html') return html;
  const systems = `店家端每間門市每月 ${money(meimate.store.monthly)}，手機端每位設計師每月 ${money(meimate.mobile.monthly)}。顧客端搭配設計師端免費使用。`;
  const faq = `目前測試月費為 lurechat ${price('lurechat')} 起、lurebot ${price('lurebot')} 起、lurebiz ${price('lurebiz')} 起、luredash ${price('luredash')} 起。Designer Pro 每月 ${money(bundles.designer.monthly)}，Store Pro 每月 ${money(bundles.store.monthly)}。廣告預算與專人代操費另計。`;
  return html
    .replace(/(<span class="chat-entry">).*?<\/span>/, (_, start) => `${start}lurechat <strong>每月 ${price('lurechat')} 起</strong></span>`)
    .replace(/(<nav class="paths" aria-label="依身分查看產品與價格">)[\s\S]*?<\/nav>/, (_, start) => `${start}\n${roles(pricing)}\n  </nav>`)
    .replace(/(id="system-preview-title".*?<\/h2>\s*<p>).*?<\/p>/, (_, start) => `${start}${systems}</p>`)
    .replace(/(<summary>每月要花多少錢？<\/summary><p>).*?<\/p>/, (_, start) => `${start}${faq}</p>`)
    .replace(/("name": "每月要花多少錢？"[\s\S]*?"text": )".*?"/, (_, start) => `${start}${JSON.stringify(faq)}`)
    .replace(/(<article id="need-[^"]+"[^>]*data-product="([\w-]+)">[\s\S]*?<p class="need-price">).*?<\/p>/g, (_, before, key) => {
      if (key === 'meimate-b') return `${before}<strong>每位設計師每月 ${money(meimate.mobile.monthly)}</strong>搭配顧客端免費使用</p>`;
      const {limit, provisional} = solo(key);
      const {unit, counter} = products[key];
      const usage = `Solo ${provisional ? '暫定' : '含'} ${limit} ${counter}${key === 'luredash' ? ' Meta ' : ' '}${unit}${key === 'luredash' ? '，廣告費另計' : ''}`;
      return `${before}<strong>每月 ${price(key)} 起</strong>${usage}</p>`;
    });
};

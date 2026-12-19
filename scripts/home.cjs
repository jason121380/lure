// Generate static links, monthly examples and matching search snippets together.
function roles({products, meimate, bundles, money}) {
  // A headline is a list of phrases. A line may end between phrases, never inside one.
  const widths = {lurechat:1604, lurebot:1418, lurebiz:1319, luredash:1678, meimate:1714};
  const audiences = [
    ['designer', '我是設計師', ['客人問了就回，', '回了就約'], 'AI 幫你擬好私訊回覆、整理 LINE 裡的顧客需求，客人可以直接線上預約。你專心服務眼前的客人。'],
    ['store', '我是店家管理者', ['每間門市的狀況，', '一眼看清楚'], 'AI 追蹤各店的 Google 評論並擬好回覆，薪資和抽成照店裡的規則算好。'],
    ['ads', '我要管理廣告', ['哪一組廣告成本偏高，', 'AI 先告訴你'], '成本一變高就提醒你，並告訴你下一步可以怎麼調整。']
  ];
  const systems = {'meimate-b': meimate.mobile, 'meimate-store': meimate.store};
  return audiences.map(([role, label, headline, copy]) => {
    const plan = bundles[role];
    const marks = plan.products.map(key => {
      const name = systems[key] ? 'meimate' : key;
      return `<img src="assets/${name}.svg" width="${widths[name]}" height="${name === 'meimate' ? 326 : 324}" alt="${name}">`;
    });
    // The large figure is the price of everything on the card. A saving is stated only where there is one.
    const [entry, note] = plan.savings > 0
      ? [`${plan.products.length} 款一起用，每月 <strong>${money(plan.monthly)}</strong>`, `比分開買每月省 ${money(plan.savings)}`]
      : [`每月 <strong>${money(plan.monthly)}</strong> 起`, `適合管理 ${products.luredash.plans[0].limit} 個廣告帳戶`];
    return `    <a href="pricing/?role=${role}#recommendations" data-mark="${plan.products.find(k => products[k])}" data-source="home-role" data-product="bundle" data-plan="${plan.id}">
      <span class="role-label">${label}<i aria-hidden="true">→</i></span>
      <h3>${headline.map(phrase => `<span>${phrase}</span>`).join('')}</h3>
      <div class="role-marks">${marks.join('')}</div>
      <p>${copy}</p>
      <span class="role-entry">${entry}</span>
      <span class="role-combo">${note}</span>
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
  const faq = `目前月費為 lurechat ${price('lurechat')} 起、lurebot ${price('lurebot')} 起、lurebiz ${price('lurebiz')} 起、luredash ${price('luredash')} 起。Designer Pro 每月 ${money(bundles.designer.monthly)}，Store Pro 每月 ${money(bundles.store.monthly)}。廣告預算與專人代操費另計。`;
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

'use strict';

// Render the public rate cards and derive the indexed FAQ from the same page.
const copy = {
  lurechat: {
    topic: 'Facebook 粉專私訊客服與 AI 回覆',
    role: 'designer',
    note: '一個粉專就能開始。你可以先試用 AI 回覆建議，確認語氣和價目表，再決定是否導入。',
    fit: ['自己經營粉專的設計師', '同時接客的小型工作室', '分店共同管理預約私訊', '跨區經營多個品牌', '大量粉專與跨品牌協作'],
    bundle: '想把私訊、LINE 顧客管理和預約一起處理？'
  },
  lurebot: {
    topic: 'LINE 群組機器人與 AI 顧客管理',
    role: 'designer',
    note: '依你平常聯繫客人的群組數選擇。用原本的 LINE 私人群組，客人不用另外加官方帳號。',
    fit: ['自己跟進顧客的設計師', '工作室整理多組客人需求', '多店團隊追蹤顧客待辦', '總部掌握各區群組動態', '大量群組與跨門市管理'],
    bundle: '也想管理粉專私訊和個人預約？'
  },
  lurebiz: {
    topic: 'Google 商家評論管理與 AI 回覆',
    role: 'store',
    note: '每一份 Google 商家檔案各計一間。即使用同一個帳號登入，仍按管理的商家數計費。',
    fit: ['店長掌握單店評論', '小型品牌比較分店評價', '區域主管追蹤負評處理', '連鎖品牌監控各店口碑', '總部整合多地門市管理'],
    bundle: '也需要預約收銀、薪資抽成和營運報表？'
  },
  luredash: {
    topic: 'Meta 廣告分析與 AI 成本警示',
    role: 'ads',
    note: 'Solo 適合自己投放廣告。若需要團隊協作、較高 AI 分析額度或自動報告，請比較 Starter 以上方案。廣告預算另計。',
    fit: ['團隊功能、AI 分析額度與自動報告有限制', '店長與夥伴一起追蹤成效', '多店或多品牌行銷團隊', '管理多位客戶的行銷公司', '多品牌、大量帳戶與企業導入'],
    bundle: '只管理自己的廣告帳戶？'
  }
};

function capacity(product, plan) {
  if (plan.limit == null) return '不限';
  return (plan.provisional ? '暫定 ' : '') + plan.limit + ' ' + product.counter + (plan.minimum ? '以上' : '');
}

function renderCard(P, product, plan, fit) {
  const solo = plan.id === 'solo';
  const enterprise = plan.id === 'enterprise';
  const price = plan.monthly == null
    ? '<strong class="quote">專人報價</strong>'
    : `NT$<strong>${plan.monthly.toLocaleString('zh-TW')}</strong><small>${plan.minimum ? ' 起' : ''}／月</small>`;
  const daily = plan.monthly == null ? '依導入需求評估' : `每天約 ${P.daily(plan.monthly).toLocaleString('zh-TW')} 元${plan.minimum ? '起' : ''}`;
  const specs = [[product.unit, capacity(product, plan)]];
  if (product.name === 'luredash') {
    specs.push(['團隊成員', solo ? '個人使用' : plan.members == null ? '不限' : plan.members + ' 人'],
      ['LINE 推播群組', solo ? '依開通設定' : plan.groups == null ? '不限' : plan.groups + ' 個']);
  }
  const label = product.name + ' ' + plan.name;
  const action = solo ? '申請試用' : '洽詢方案';
  return `        <article class="plan${solo ? ' featured' : enterprise ? ' company' : ''}" aria-labelledby="${plan.id}-title">
          <div class="plan-name"><h3 id="${plan.id}-title">${plan.name}</h3>${solo ? '<span class="popular">入門方案</span>' : ''}</div>
          <div class="plan-amount">
            <p class="price"${plan.monthly == null ? '' : ` data-monthly="${plan.monthly}"`}>${price}</p>
            <p class="plan-day">${daily}</p>
          </div>
          <p class="fit">${fit}</p>
          <dl>${specs.map(([key,value]) => `<div><dt>${key}</dt><dd>${value}</dd></div>`).join('')}</dl>
          <div class="plan-links">
            <a class="pill${solo ? '' : ' outline'}" href="https://lin.ee/DGhde7E" data-${solo ? 'trial' : 'consult'} data-product="${product.name}" data-plan="${plan.id}" data-plan-label="${label}" data-source="product-plans" target="_blank" rel="noopener noreferrer" aria-label="${action}，${label}">${action}</a>${plan.monthly == null ? '' : `
            <a class="text-link rate-roi" href="#roi" data-fee="${plan.monthly}" aria-label="用此月費試算效益 → ${label}">用此月費試算效益 →</a>`}
          </div>
        </article>`;
}

function renderSection(P, product) {
  const { role, note, fit, bundle } = copy[product.name];
  const offer = P.bundles[role];
  const saving = offer.savings ? `，比單訂每月省 ${P.money(offer.savings)}` : '，即 luredash Solo';
  return `<section class="pricing ruled" id="pricing" aria-labelledby="pricing-title">
      <div class="headline">
        <div>
          <p class="kicker">單一產品訂閱 · 月費</p>
          <h2 id="pricing-title">依${/^[A-Z]/.test(product.unit) ? ' ' : ''}${product.unit}數計費</h2>
        </div>
        <p>${note}</p>
      </div>
      <div class="plans unit-plans">
${product.plans.map((plan, i) => renderCard(P, product, plan, fit[i])).join('\n')}
      </div>
      <div class="plan-note">
        <p>每日費用按 30 天換算。正式價格、功能及 AI 額度以開通前確認的內容為準，既有客戶維持原訂閱條件。</p>
        <a class="text-link" href="../pricing/#${product.name}">比較完整方案 →</a>
      </div>
      <div class="plan-bundle">
        <div>
          <h3>${bundle}</h3>
          <p>${offer.name} 每月 ${P.money(offer.monthly)}${saving}。</p>
        </div>
        <a class="pill outline" href="../pricing/?role=${role}#recommendations" data-product="bundle" data-plan="${offer.id}" data-source="product-bundle">查看 ${offer.name}</a>
      </div>
    </section>`;
}

function schema(html, product, title, description) {
  const faq = html.match(/<section class="faq ruled"[\s\S]+?<\/section>/)[0];
  const plain = text => text.replace(/<[^>]*>/g, '').trim();
  return html.replace(/(<script type="application\/ld\+json">)([\s\S]+?)(<\/script>)/, (_, start, json, end) => {
    const data = JSON.parse(json);
    const entity = type => data['@graph'].find(node => node['@type'] === type);
    Object.assign(entity('WebPage'), {name:title, description});
    const app = entity('WebApplication');
    app.description = description;
    app.audience = {'@type':'Audience', audienceType:product.audience};
    app.offers = product.plans.map(plan => {
      const offer = {
        '@type':'Offer', name:product.name + ' ' + plan.name,
        url: app.url + '#pricing',
        description: [product.unit + ' ' + capacity(product, plan),
          plan.monthly == null ? '專人報價' : plan.minimum ? '月費起價，依導入需求報價' : '月費，開通前確認'].join('，')
      };
      if (plan.monthly != null) {
        offer.priceCurrency = 'TWD';
        if (!plan.minimum) offer.price = String(plan.monthly);
        offer.priceSpecification = {'@type':'UnitPriceSpecification', priceCurrency:offer.priceCurrency,
          [plan.minimum ? 'minPrice' : 'price']:String(plan.monthly), unitCode:'MON'};
      }
      return offer;
    });
    entity('FAQPage').name = product.name + ' 常見問題';
    entity('FAQPage').mainEntity = [...faq.matchAll(/<summary>(.*?)<\/summary>\s*<p>(.*?)<\/p>/gs)].map(([,q,a]) => ({
      '@type':'Question', name:plain(q), acceptedAnswer:{'@type':'Answer', text:plain(a)}
    }));
    return start + '\n' + JSON.stringify(data, null, 2) + '\n' + end;
  });
}

module.exports = function productPage(file, html, P) {
  const id = file.split('/')[0];
  const product = P.products[id];
  const solo = product.plans[0];
  const title = `${copy[id].topic}｜${id}｜lure.ai`;
  const starting = `每月 ${P.money(solo.monthly)} 起`;
  const daily = P.daily(solo.monthly);
  const intro = html.match(/<p class="hero-intro">([^<]+)<\/p>/)[1];
  // The first sentence describes the workflow. Keep the current entry price in the same snippet.
  const description = `${intro.match(/^[^。]+。/)[0]}${id} Solo ${starting}。`;
  const pricingFAQ = product.plans.map(plan =>
    `${plan.name}（${capacity(product, plan)}）${P.money(plan.monthly)}${plan.minimum && plan.monthly != null ? ' 起' : ''}`
  ).join('、');
  html = html.replace(/<title>.*?<\/title>/, () => `<title>${title}</title>`)
    .replace(/(<meta (?:property|name)="(?:og|twitter):(?:title|image:alt)" content=")[^"]*/g, (_, prefix) => prefix + title)
    .replace(/(<meta (?:property|name)="(?:(?:og|twitter):)?description" content=")[^"]*/g, (_, prefix) => prefix + description)
    .replace(/<span class="product-category">.*?<\/span>/, () => `<span class="product-category">${product.title}</span>`)
    .replace(/<p class="proof">.*?<\/p>/, () => `<p class="proof"><span><a class="starting-price" href="#pricing">${starting}</a>，每天約 ${daily} 元。<small>Solo 月費</small></span></p>`)
    .replace(/(<input name="fee" [^>]*value=")\d+"/, (_, prefix) => prefix + solo.monthly + '"')
    .replace(/<section class="pricing ruled"[\s\S]+?<\/section>/, () => renderSection(P, product))
    .replace(/(<summary>lure\w+ 的月費怎麼算？<\/summary>\s*<p>).*?<\/p>/, (_, prefix) =>
      `${prefix}依${/^[A-Z]/.test(product.unit) ? ' ' : ''}${product.unit}數計費。月費為 ${pricingFAQ}。</p>`);
  return schema(html, product, title, description);
};

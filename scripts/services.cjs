// Render service and accessory-tool prices in the existing static pages.
// Match a named service, never a dollar value: some unrelated items cost the same.
module.exports = function services(file, html, { money, services, tools }) {
  if (!/^(?:(?:marketing|pricing|services\/(?:designer|marketing|social|web))\/)?index\.html$/.test(file)) return html;
  const { social, designer, onePage, brand } = services;
  const websites = { '一頁式網站': onePage, '品牌官網': brand };
  const plans = ['潛力新星', '進階 Plus', '全方位達人'];
  const rate = (prefix, value) => {
    html = html.replace(new RegExp('(' + prefix + ')NT\\$[\\d,]+', 'g'), (_, label) => label + money(value));
  };

  // Match prose, social sharing descriptions, FAQ answers and LINE drafts.
  rate('每個品牌每月(?: |<br>)', social[0]);
  if (file === 'index.html') {
    rate('href="services/designer/">[^\\n]*?每位設計師每月 ', designer);
  } else if (file !== 'pricing/index.html') {
    rate('每位設計師每月(?: (?:<strong>)?|<br>)', designer);
  }
  for (const [name, price] of Object.entries(websites)) {
    rate(name + '(?:的一次性製作費為|。|</dt><dd>|</h3><p><strong>)?每式 ', price);
  }
  for (const [index, name] of plans.entries()) {
    rate(name + '(?: |</dt><dd>|」，每品牌每月 | ?方案</h3>\\s*<p class="monthly"><strong>)', social[index]);
  }
  if (file === 'services/marketing/index.html') {
    // The two rates may diverge; the question should not assume price parity.
    const question = designer === onePage
      ? '一頁式網站和設計師陪跑的 ' + money(designer) + ' 怎麼算？'
      : '一頁式網站和設計師陪跑分別怎麼計費？';
    html = html.replace(/一頁式網站和設計師陪跑(?:的 NT\$[\d,]+ 怎麼算|分別怎麼計費)？/g, () => question);
  }

  if (file === 'pricing/index.html') {
    const monthly = value => 'data-monthly="' + value + '">' + money(value);
    const prices = { ...tools, social: social[0], designer };
    html = html.replace(/<div [^>]*data-product="(\w+)"[^>]*>[\s\S]*?<\/div>/g, (block, id) =>
      Object.hasOwn(prices, id) ? block.replace(/data-monthly="\d+">NT\$[\d,]+/, () => monthly(prices[id])) : block);
    html = html.replace(/<dd>\s*<span>(一頁式網站|品牌官網)<small>[\s\S]*?<\/dd>/g,
      (block, name) => block.replace(/NT\$[\d,]+/g, () => money(websites[name])));
    html = html.replace(/<tr class="price-row"><th scope="row">每品牌月費<\/th>[\s\S]*?<\/tr>/, row => {
      let i = 0;
      return row.replace(/data-monthly="\d+">NT\$[\d,]+/g, () => monthly(social[i++]));
    });
    rate('每人每月 ', designer);
    rate('id="social-base">', social[0]);
    const spend = html.match(/id="ad-spend" value="(\d+)"/);
    if (spend) rate('id="social-cost">', social[0] + Math.round(Number(spend[1]) * 1.2));
  }

  // Update the structured offer and its unit price together.
  return html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)<\/script>/g, (block, tag, json) => {
    const schema = JSON.parse(json);
    let changed = false;
    for (const service of schema['@graph'] || []) {
      if (service['@type'] !== 'Service' || !service.offers) continue;
      for (const offer of [service.offers].flat()) {
        if (Object.hasOwn(websites, offer.name)) {
          const value = websites[offer.name];
          const description = offer.description.replace(/NT\$[\d,]+/, () => money(value));
          changed ||= offer.priceSpecification.minPrice !== value || offer.description !== description;
          offer.priceSpecification.minPrice = value;
          offer.description = description;
        } else {
          const index = plans.findIndex(name => offer.name?.startsWith(name));
          const amount = offer.url?.endsWith('/services/designer/') ? designer : social[index];
          if (amount == null) continue;
          changed ||= offer.price !== String(amount) || offer.priceSpecification.price !== String(amount);
          offer.price = offer.priceSpecification.price = String(amount);
        }
      }
    }
    return changed ? tag + '\n' + JSON.stringify(schema, null, 2) + '\n</script>' : block;
  });
};

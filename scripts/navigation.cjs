// Static links for every public page. Keep section jumps in the source page so they
// stay with the features they describe and use that page's translation dictionary.
const groups = [
  ['AI 員工', 'ai', [
    ['ai', '比較 AI 員工'],
    ['lurechat', '私訊客服', 'lurechat'],
    ['lurebot', 'LINE 顧客管理', 'lurebot'],
    ['lurebiz', 'Google 商家管理', 'lurebiz'],
    ['luredash', '廣告分析', 'luredash']
  ]],
  ['店務系統', 'systems', [
    ['systems', 'meimate 系統總覽'],
    ['meimate-c', '顧客線上預約'],
    ['meimate-b', '設計師排班與顧客管理'],
    ['beautyos', '門市營運與薪資抽成']
  ]],
  ['數位行銷', 'marketing', [
    ['marketing', '行銷服務總覽'],
    ['services/ads', '廣告投放'],
    ['services/seo', 'SEO 搜尋優化'],
    ['services/web', '網站設計'],
    ['services/social', '社群經營'],
    ['services/marketing', '整合行銷顧問'],
    ['services/designer', '設計師一對一陪跑']
  ]],
  ['產業方案', 'industries', [
    ['industries', '全部店型指南'],
    ['industries/hair-salon', '美髮沙龍'],
    ['industries/beauty', '美容工作室'],
    ['industries/nail', '美甲工作室'],
    ['industries/eyelash', '美睫工作室'],
    ['industries/spa', 'SPA 館'],
    ['industries/scalp', '頭皮護理中心'],
    ['industries/barber', '男士理髮店'],
    ['industries/chain', '連鎖美業總部']
  ]],
  ['免費資源', 'resources', [
    ['tools', '全部免費工具'],
    ['tools/commission-calculator', '薪資抽成計算機'],
    ['tools/salon-cost', '開店成本試算'],
    ['tools/break-even', '損益平衡試算'],
    ['tools/no-show-cost', '預約放鳥損失試算'],
    ['tools/roas-calculator', '廣告 ROAS 計算機'],
    ['tools/ad-budget', '廣告預算試算'],
    ['tools/ai-roi', 'AI 客服效益試算'],
    ['tools/review-reply', 'Google 評論回覆產生器'],
    ['blog', '美業知識庫'],
    ['audit', '免費美業健檢']
  ]]
];

const navPattern = /<nav id="nav"[^>]*>[\s\S]*?<\/nav>/;
const jumps = nav => nav.match(/<a href="#[^"]+"[^>]*>.*?<\/a>/g) || [];

// Only local links need translation alongside the page. Render the shared
// labels once from i18n/en/navigation.json and choose translated URLs at build time.
function forTranslation(html) {
  return html.replace(navPattern, nav => '<nav id="nav">' + jumps(nav).join('\n') + '</nav>');
}

function render(file, sections = [], {t = label => label, dir = '', translated = () => false} = {}) {
  function link([route, label, product]) {
    const destination = route + '/index.html';
    const locale = dir && translated(destination) ? dir : '';
    const current = file === destination ? ' aria-current="page"' : '';
    const fallback = dir && !locale;
    const language = fallback ? ' hreflang="zh-Hant"' : '';
    const badge = fallback ? ' <small title="Traditional Chinese">ZH</small>' : '';
    const brand = product ? '<b>' + product + '</b> ' : '';
    return `<a href="/${locale}${route}/"${language}${current}>${brand}${t(label)}${badge}</a>`;
  }
  const items = [];
  function dropdown(title, key, links, active) {
    const cls = key === 'local' ? 'nav-local' : 'nav-group';
    items.push(`<details class="${cls}" name="site-navigation"${active ? ' data-active' : ''}>
        <summary>${t(title)}</summary>
        <div class="nav-panel nav-${key}-links">
          ${links.join('\n          ')}
        </div>
      </details>`);
  }
  if (sections.length) dropdown('本頁導覽', 'local', sections);
  for (const [title, key, entries] of groups) {
    const active = entries.some(([route]) => file.startsWith(route + '/'));
    dropdown(title, key, entries.map(link), active);
  }
  items.push(link(['cases', '成功案例']), link(['pricing', '價格']));
  return `<nav id="nav" aria-label="${t('主選單')}">
      ${items.join('\n      ')}
    </nav>`;
}

function update(html, file, options) {
  return html.replace(navPattern, nav => render(file, jumps(nav), options));
}

module.exports = {render, update, forTranslation};

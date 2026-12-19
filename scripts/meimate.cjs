'use strict';

// Keep the static copy, LINE drafts and Google offers in sync without client JS.
module.exports = function meimate(file, html, {meimate, bundles, money, daily}) {
  const {mobile, store, customer} = meimate;
  const {designer, store: shop} = bundles;
  const page = file.split('/')[0];
  const app = {beautyos: store, 'meimate-b': mobile, 'meimate-c': customer}[page];
  if (!app && page !== 'systems') return html;

  const price = item => item.unit + '每月 ' + money(item.monthly);
  const perDay = item => '每天約 ' + money(daily(item.monthly));
  const bundle = plan => '每月 ' + money(plan.monthly) + '，比單訂省 ' + money(plan.savings);
  const free = '顧客端搭配設計師的手機端免費使用';
  const copy = {
    store: price(store),
    mobile: price(mobile),
    storeDay: perDay(store),
    mobileDay: perDay(mobile),
    storePro: bundle(shop),
    designerPro: bundle(designer),
    storeTerms: `店家端${price(store)}。設計師的手機端另計，${price(mobile)}。${free}，顧客人數不影響月費。`,
    mobileTerms: `手機端${price(mobile)}，3 位設計師每月共 ${money(mobile.monthly * 3)}。${free}，顧客人數不影響月費。店家端另計，${price(store)}。`,
    customerTerms: `${free}，顧客不需訂閱。手機端${price(mobile)}，3 位設計師每月共 ${money(mobile.monthly * 3)}。剪髮、染髮等服務費用由店家收取。`
  };
  const description = {
    systems: `meimate 美業預約系統與沙龍預約系統。設計師手機端${price(mobile)}。店長用店家端管理營運和薪資，${price(store)}。${free}。`,
    beautyos: `美髮沙龍用 meimate 管理全店預約、POS 結帳和薪資。店長能設定抽成級距、物料費與助理點數，查閱 44 張報表。${price(store)}。`,
    'meimate-b': `美髮設計師用 meimate 分享個人預約連結、安排排休、查看業績。客人回訪前，用手機核對髮況和上次的染髮配方。${price(mobile)}，顧客端免費。`,
    'meimate-c': `meimate ${free}。從髮廊的連結看作品、選服務、預約時段，綁定 LINE 接收預約提醒。回訪前還能查卡券與點數。`
  }[page];

  html = html.replace(/(data-mm="(\w+)">)[^<]*/g, (_, open, key) => {
    if (!Object.hasOwn(copy, key)) throw Error('Unknown meimate field: ' + key);
    return open + copy[key];
  });
  // Preserve each CTA's own question after the plan description.
  html = html.replace(/(data-plan="meimate-(?:mobile|store)" data-message=")您好，我想了解 meimate [^"。]+。/g, (_, open) => {
    const intro = app === store ? `meimate 店家端（${price(store)}）` :
      `meimate 手機端（${price(mobile)}，顧客端免費）`;
    return open + '您好，我想了解 ' + intro + '。';
  });
  html = html.replace(/(<meta (?:name|property)="(?:twitter:|og:)?description" content=")[^"]*/g, (_, open) => open + description);

  return html.replace(/(<script type="application\/ld\+json">\n)([\s\S]*?)(\n<\/script>)/, (_, open, json, close) => {
    const data = JSON.parse(json);
    const entity = type => data['@graph'].find(item => item['@type'] === type);
    const web = entity('WebPage');
    web.description = description;
    if (app) {
      const product = entity('WebApplication');
      product.name = app.name;
      product.description = description;
      const offer = product.offers;
      offer.name = app.name;
      offer.price = offer.priceSpecification.price = String(app.monthly);
      offer.priceSpecification.unitText = app.unit + (app === customer ? '' : '每月');
      offer.description = app === customer ? free + '。' : price(app) + (app === mobile ? '，顧客端免費。' : '。');
      const faq = entity('FAQPage');
      const [, question, answer] = html.match(/<summary>([^<]+)<\/summary>\s*<p data-mm="\w+Terms">([^<]+)<\/p>/);
      faq.mainEntity.find(item => item.name === question).acceptedAnswer.text = answer;
    }
    return open + JSON.stringify(data, null, 2) + close;
  });
};

// Render the new social previews locally with Playwright. The deployed site only needs the PNGs.
// Run node scripts/share-cards.cjs [blog/ad-management-fees ...] with Chromium installed.
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');

const root = path.join(__dirname, '..');
// The two headline lines are intentional. Long browser titles are hard to read in a small chat preview.
const cards = [
  ['blog/ad-management-fees', 'receipt', '美業廣告代操', '費用怎麼抓？', '兩份報價單，逐項算給你看'],
  ['blog/ai-customer-service-cost', 'chat', 'AI 客服費用', '怎麼算？', '從對話量、覆核工時到導入成本'],
  ['blog/google-local-ranking', 'pin', 'Google 商家', '排名怎麼提升？', '從門市資料開始做在地 SEO'],
  ['blog/google-review-replies', 'star', 'Google 商家負評', '怎麼回？', '20 則美業回覆範例'],
  ['blog/hair-commission', 'scissors', '美髮設計師抽成', '怎麼算？', '指定客、非指定客與業績級距'],
  ['blog/line-group-vs-oa', 'chat', 'LINE 官方帳號', '與群組怎麼選？', '從新客問價到熟客改期'],
  ['blog/one-page-vs-website', 'web', '一頁式網站', '還是品牌官網？', '美業網站規劃與選擇'],
  ['blog/reduce-no-shows', 'calendar', '美容工作室', '如何減少放鳥？', '預約提醒與候補範例'],
  ['blog/salon-booking-system', 'calendar', '美髮店預約系統', '怎麼選？', '比較功能、費用與試用清單'],
  ['blog/salon-facebook-ads', 'target', '美髮店 Facebook', '廣告怎麼投？', '讓客人從作品找到預約入口'],
  ['blog/salon-new-clients', 'clients', '美髮店如何', '增加新客？', '用空班安排兩週招客計畫'],
  ['blog/salon-pos', 'receipt', '美髮 POS 系統', '怎麼選？', '試用時，帶這五張帳單'],
  ['blog/salon-roas', 'chart', '美業廣告 ROAS', '多少才合理？', '從耗材、抽成與營運成本反推'],
  ['blog/salon-startup-cost', 'store', '美髮店開店成本', '怎麼算？', '從押金到周轉金，逐筆估算'],
  ['blog/stylist-brand', 'star', '美髮設計師', '個人品牌怎麼做？', '從作品集到指定預約'],

  ['tools', 'calculator', '免費美業', '經營工具', '從開店成本到廣告報酬，自己算一遍'],
  ['tools/ad-budget', 'target', '美業廣告預算', '計算機', '從到店目標推算投放費用'],
  ['tools/ai-roi', 'chat', 'AI 客服', '成本效益試算', '每月能省下多少工時？'],
  ['tools/break-even', 'chart', '美業損益平衡', '計算機', '每個月要服務幾人次才能打平？'],
  ['tools/commission-calculator', 'scissors', '美髮薪資抽成', '計算機', '指定客與非指定客分開算'],
  ['tools/no-show-cost', 'calendar', '預約放鳥損失', '計算機', '美容美髮空檔成本試算'],
  ['tools/review-reply', 'star', 'Google 評論', '回覆產生器', '好評與負評的回覆草稿'],
  ['tools/roas-calculator', 'chart', '廣告 ROAS', '計算機', '廣告投報率與回本門檻'],
  ['tools/salon-cost', 'store', '美髮開店成本', '計算機', '裝潢、押金與週轉金'],

  ['industries', 'store', '美業經營指南', '從店型開始', '8 種店型的預約、店務與行銷範例'],
  ['industries/barber', 'barber', '男士理髮店', '現場候位', '怎麼安排現場客與線上預約？'],
  ['industries/beauty', 'flower', '美容工作室', '新客與回訪', '從第一次體驗到下一次預約'],
  ['industries/chain', 'clients', '連鎖美業總部', '跨店比較', '對照各店的 Google 評論與廣告成效'],
  ['industries/eyelash', 'eyelash', '美睫工作室', '補睫預約', '補睫、卸除與重接怎麼排？'],
  ['industries/hair-salon', 'scissors', '美髮沙龍', '預約與抽成', '一張染髮工單，從排程到拆帳'],
  ['industries/nail', 'nail', '美甲工作室', '估時與報價', '卸甲、延甲與客製款怎麼算？'],
  ['industries/scalp', 'drop', '頭皮護理中心', '初次諮詢', '第一次詢問，怎麼回覆？'],
  ['industries/spa', 'spa', 'SPA 館', '雙人排程', '先看人力與空房，再規劃淡季廣告'],

  ['about', 'brand', '關於 lure.ai', '吸引力科技有限公司', '美業 AI 工具、店務系統與行銷服務']
];

// Original line drawings share a 100-unit grid. The second path supplies the accent.
const icons = {
  calculator: ['M28 11H72Q80 11 80 19V81Q80 89 72 89H28Q20 89 20 81V19Q20 11 28 11ZM33 27H67M34 46H35M50 46H51M65 46H66M34 61H35M50 61H51M34 76H35M50 76H51','M66 61V76'],
  receipt: ['M22 13H78V88L64 80L50 88L36 80L22 88ZM35 32H64M35 48H53','M35 64H65'],
  chat: ['M24 20H62Q81 20 81 39V52Q81 70 62 70H46L26 84V70Q11 70 11 54V35Q11 20 24 20ZM30 46H31M46 46H47M62 46H63','M76 13V26M69.5 19.5H82.5'],
  pin: ['M49 90Q18 58 18 40a31 31 0 1 1 62 0Q80 58 49 90Z','M49 29a11 11 0 1 0 .1 0Z'],
  star: ['M50 10L62 35 89 39 69 59 74 86 50 73 26 86 31 59 11 39 38 35Z','M41 51L48 58 60 45'],
  scissors: ['M25 14a14 14 0 1 0 .1 0ZM25 58a14 14 0 1 0 .1 0ZM36 37L88 80M36 63L88 20','M51 50H51.2'],
  web: ['M19 19H81Q89 19 89 27V73Q89 81 81 81H19Q11 81 11 73V27Q11 19 19 19ZM11 39H89M55 55H75M55 67H67','M26 55H40V67H26Z'],
  calendar: ['M20 20H80Q88 20 88 28V77Q88 85 80 85H20Q12 85 12 77V28Q12 20 20 20ZM12 39H88M32 11V28M68 11V28','M35 60L45 70 65 51'],
  target: ['M84 44A35 35 0 1 1 56 16M66 50A17 17 0 1 1 50 34','M49 51L78 22M70 30V19L81 8V19H92L81 30Z'],
  clients: ['M39 15a15 15 0 1 0 .1 0ZM10 79Q10 56 39 56T68 79Z','M66 17a14 14 0 0 1 0 27M76 57Q90 61 90 78'],
  chart: ['M13 19V84H88M32 64V54M54 64V43M76 64V28','M24 33L45 23 56 28 86 10'],
  store: ['M14 45V85H86V45M9 35L19 15H81L91 35a14 14 0 0 1-27 0 14.3 14.3 0 0 1-28 0 14 14 0 0 1-27 0Z','M39 85V63H61V85'],
  barber: ['M25 20H75M25 80H75M35 20V80M65 20V80M39 10H61M39 90H61','M36 48L64 27M36 73L64 52'],
  flower: ['M50 84Q15 84 11 34Q47 35 50 84ZM50 84Q85 84 89 34Q53 35 50 84Z','M35 26Q39 19 50 11Q61 19 65 26'],
  eyelash: ['M10 36Q50 75 90 36M23 47L14 61M40 55L37 70M60 55L63 70M77 47L86 61','M26 28Q50 49 74 28'],
  nail: ['M23 89V39a27 27 0 0 1 54 0V89M37 49V39a13 13 0 0 1 26 0V49Q63 61 50 61T37 49Z','M77 15V35M67 25H87'],
  drop: ['M50 10C46 23 20 45 20 59a30 30 0 0 0 60 0C80 45 54 23 50 10Z','M35 58Q36 72 50 73'],
  spa: ['M12 72a38 13 0 1 0 76 0 38 13 0 1 0-76 0ZM23 46a27 11 0 1 0 54 0 27 11 0 1 0-54 0Z','M50 32Q26 32 26 12Q50 12 50 32ZM50 32Q74 32 74 12Q50 12 50 32Z']
};

const categories = {blog:'美業經營知識庫', tools:'免費美業工具', industries:'店型指南', about:'公司介紹'};
function artwork(series, icon) {
  const inside = icon === 'brand'
    ? '<img src="/lure-symbol.svg" alt="">'
    : `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
        <path d="${icons[icon][0]}"/><path d="${icons[icon][1]}" stroke="var(--brand)"/></svg>`;
  return `<div class="art ${series}"><div class="tile">${inside}</div></div>`;
}

const layout = `<!doctype html><html lang="zh-Hant">
<head><meta charset="utf-8"><link rel="stylesheet" href="/assets/type/fonts.css">
<style>
:root { --brand:#ff640e; --ink:#121315; --line:#d6d6d2 }
body { width:1200px; height:630px; margin:0; color:var(--ink); background:#fafaf9; font:400 28px/1.35 "DM Sans","Noto Sans CJK TC",sans-serif }
header,footer { position:absolute; display:flex; align-items:center; left:76px; right:76px }
header { top:68px; gap:30px }
header img { width:185px }
header span { color:#626262; padding-left:30px; border-left:2px solid var(--line) }
main { position:absolute; left:75px; width:690px; top:342px; transform:translateY(-50%) }
h1,p { margin:0; white-space:nowrap; width:max-content }
h1 { font-size:81px; font-weight:700; line-height:1.29; letter-spacing:-.032em }
p { margin-top:28px; color:#51514e; font-size:31px }
footer { top:544px; padding-top:24px; border-top:1px solid var(--line); color:#626262; font-size:23px; justify-content:space-between }
footer::before { content:""; position:absolute; top:-2px; left:0; width:44px; height:3px; background:var(--brand) }
footer span { font-size:18px; text-transform:uppercase; letter-spacing:.12em }
.art { position:absolute; width:335px; height:335px; top:135px; right:83px; display:grid; place-content:center; border:2px dashed var(--line); border-radius:50% }
.art::after { position:absolute; top:30px; right:44px; width:22px; height:22px; border-radius:50%; content:""; background:var(--brand) }
.tile { width:275px; height:275px; display:grid; place-content:center; background:white; border:2px solid #e8e8e6; border-radius:50% }
.tile svg,.tile img { width:154px; height:154px }
.tools .tile { background:var(--ink); border-color:var(--ink); color:white; border-radius:68px }
.industries .tile { background:#fff3ea; border-color:#ffe4d1 }
.industries::after { top:265px; right:30px }
.about .tile img { width:178px; height:178px }
</style></head>
<body><header><img src="/lure-ai.svg" alt="lure.ai"><span></span></header>
<main><h1></h1><p></p></main><aside></aside>
<footer>lure.ai<span>Lure AI Martech</span></footer></body></html>`;

async function render() {
  const selected = process.argv.slice(2);
  const requested = cards.filter(([slug]) => !selected.length || selected.includes(slug));
  if (selected.some(slug => !requested.some(card => card[0] === slug))) throw new Error('Unknown card slug');
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined});
  try {
    const page = await browser.newPage({viewport:{width:1200,height:630}, deviceScaleFactor:1});
    const base = 'https://cards.test';
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin !== base) return route.abort();
      if (url.pathname === '/') return route.fulfill({contentType:'text/html',body:layout});
      return route.fulfill({path:path.join(root,url.pathname)});
    });
    await page.goto(base);
    for (const [slug,icon,line1,line2,description] of requested) {
      const file = slug.startsWith('blog/') ? slug+'.html' : slug+'/index.html';
      if (!fs.existsSync(path.join(root,file))) throw new Error('Missing page: '+file);
      const category = slug.split('/')[0];
      await page.evaluate(async ([label,art,line1,line2,description]) => {
        document.querySelector('header span').textContent = label;
        document.querySelector('aside').innerHTML = art;
        const title = document.querySelector('h1');
        title.replaceChildren(line1,document.createElement('br'),line2);
        document.querySelector('p').textContent = description;
        title.style.fontSize = '';
        void document.body.offsetWidth;
        await Promise.all([document.fonts.ready,...Array.from(document.images,img=>img.decode())]);
        if (Array.from(document.fonts).some(face=>face.status==='error')) throw new Error('Missing font');
        // Keep a common type scale across all previews while leaving room for long Latin labels.
        for (let size=80; title.offsetWidth>675 && size>=58; size--) title.style.fontSize=size+'px';
        if (title.offsetWidth>675 || document.querySelector('p').offsetWidth>675) throw new Error('Text overflows: '+line1);
      },[categories[category],artwork(category,icon),line1,line2,description]);
      await page.screenshot({path:path.join(root,'assets/og',slug.replaceAll('/','-')+'.png')});
    }
    console.log('Rendered',requested.length,'share cards');
  } finally { await browser.close(); }
}
render().catch(error => {console.error(error); process.exitCode=1;});

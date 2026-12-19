// Builds lulu.txt: what the Lulu assistant knows about the site.
// The LINE bot service (main, line-webhook) reads https://www.lure.com.tw/lulu.txt every hour.
// Run with: node scripts/lulu-knowledge.cjs   (--check: fail if lulu.txt is stale)
const fs = require('node:fs');
const path = require('node:path');
const catalog = require('../assets/subscriptions.js');

const root = path.join(__dirname, '..');
const skip = new Set(['404.html', 'directory/index.html', 'service-plans.html', 'sitemap/index.html']);
const decode = s => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const text = html => decode(html
  .replace(/<(script|style|svg|noscript|template)\b[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<br\s*\/?>/gi, '\n')
  .replace(/<\/(p|li|h[1-6]|dt|dd|tr|div|section|article|figcaption|summary)>/gi, '\n')
  .replace(/<[^>]+>/g, ' '))
  .split('\n').map(line => line.replace(/\s+/g, ' ').trim()).filter(Boolean)
  .filter((line, i, all) => all.indexOf(line) === i).join('\n');
const pick = (html, re) => decode((html.match(re) || [])[1] || '').trim();

function prices() {
  const { products, meimate, bundles, tools, money } = catalog;
  const lines = ['## 價格（月費，新台幣）'];
  for (const p of Object.values(products)) {
    lines.push(`${p.name}（${p.title}，適合${p.audience}），依${p.unit}數計費：` + p.plans.map(plan =>
      `${plan.name} ${money(plan.monthly)}${plan.limit ? `（${plan.limit} ${p.counter}${p.unit}${plan.minimum ? '起' : ''}）` : ''}`).join('、'));
  }
  for (const m of Object.values(meimate)) lines.push(`${m.name}：${m.monthly ? money(m.monthly) + '，' : '免費，'}${m.unit}`);
  for (const b of Object.values(bundles)) {
    lines.push(`${b.name}（${b.title}）：${money(b.monthly)}，包含 ${b.products.join('、')}` +
      (b.savings ? `，單訂 ${money(b.original)}，每月省 ${money(b.savings)}` : ''));
  }
  lines.push('其他工具：' + Object.entries(tools).map(([name, monthly]) => `${name} ${money(monthly)}`).join('、'));
  return lines.join('\n');
}

function build() {
  const pages = fs.readdirSync(root, { recursive: true }).map(String)
    .filter(f => f.endsWith('.html') && !/(^|[\\/])(\.git|node_modules)[\\/]/.test(f) && !/^en[\\/]/.test(f) && !skip.has(f.replace(/\\/g, '/')))
    .map(f => f.replace(/\\/g, '/')).sort();
  const parts = [
    '# lure.ai 網站知識',
    'lure.ai（吸引力科技）為美業提供 AI 工具、店務及預約系統和數位行銷代操。真人客服（LINE）：https://lin.ee/DGhde7E',
    prices(),
  ];
  for (const file of pages) {
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    const url = 'https://www.lure.com.tw/' + file.replace(/(^|\/)index\.html$/, '$1');
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>') + 7);
    parts.push([
      `## ${pick(html, /<title>([\s\S]*?)<\/title>/)}`,
      `網址：${url}`,
      `說明：${pick(html, /<meta name="description" content="([^"]*)"/)}`,
      // Keep hypothetical quotes and user-entered samples out of the assistant's pricing context.
      /^(?:blog|tools|industries)\//.test(file)
        ? text([...main.matchAll(/<h2\b[^>]*>[\s\S]*?<\/h2>/g)].map(m => m[0]).join(''))
        : text(main),
    ].join('\n'));
  }
  return parts.join('\n\n') + '\n';
}

module.exports = build;
if (require.main === module) {
  const file = path.join(root, 'lulu.txt');
  const next = build();
  const now = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  if (process.argv.includes('--check')) {
    if (now !== next) { console.error('Stale lulu.txt: run node scripts/lulu-knowledge.cjs'); process.exitCode = 1; }
  } else {
    fs.writeFileSync(file, next);
    console.log('Wrote lulu.txt,', next.length, 'characters');
  }
}

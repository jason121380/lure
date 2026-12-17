#!/usr/bin/env node
// Edit assets/subscriptions.js, then regenerate static pages with this command.
// --check detects stale HTML without changing files. No dependencies needed.
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const P = require('../assets/subscriptions.js');

function sync(file, html, catalog = P) {
  if (file === 'pricing/index.html') html = require('./pricing-page.cjs')(html, catalog);
  if (file === 'index.html' || file === 'ai/index.html') html = require('./home.cjs')(file, html, catalog);
  if (/^(beautyos|systems|meimate-[bc])\/index\.html$/.test(file))
    html = require('./meimate.cjs')(file, html, catalog);
  if (Object.hasOwn(catalog.products, file.split('/')[0]))
    html = require('./product-pages.cjs')(file, html, catalog);
  if (file === 'blog/ai-tools-monthly.html') {
    const { products, money, bundles } = catalog;
    const prices = Object.values(products).map(p =>
      `${p.name} 按 ${p.unit}數計費，每月 ${money(p.plans[0].monthly)} 起。`).join('');
    html = html.replace(/(<section id="monthly">\s*<h2>.*?<\/h2>\s*)<p>.*?<\/p>/, (_, before) =>
      `${before}<p>四款工具的測試月費依管理數量計算。${prices}若你同時需要回覆私訊、整理 LINE 群組與開放預約，可比較 Designer Pro，每月 ${money(bundles.designer.monthly)}。若要連同店務管理和 Google 評論一起處理，可看 Store Pro，每月 ${money(bundles.store.monthly)}。先<a href="../pricing/">比較各方案的內容</a>，再確認三件事。</p>`);
  }
  return require('./services.cjs')(file, html, catalog);
}
module.exports = sync;
if (require.main === module) {
  const files = fs.readdirSync(root, { recursive: true }).filter(f => !f.startsWith('.') && f.endsWith('.html'));
  const pending = new Map();
  for (const file of files) {
    const before = fs.readFileSync(path.join(root, file), 'utf8');
    const result = sync(file, before);
    if (result !== sync(file, result)) throw new Error('Unstable rendering: '+file);
    if (result !== before) pending.set(file, result);
  }
  if (process.argv.includes('--check') && pending.size) {
    console.error('Stale pricing:', [...pending.keys()]);
    process.exitCode=1;
  } else {
    for (const [file, html] of pending) fs.writeFileSync(path.join(root,file),html);
    console.log('Checked',files.length,'pages, updated',pending.size);
  }
}

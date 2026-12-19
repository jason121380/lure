// Browser checks for what a visitor does and sees: the paths to a LINE lead, lost addresses and what the
// home page downloads.
// Run: node scripts/funnel.test.cjs
// Needs Playwright with Chromium. It is not a site dependency: install it only where these checks run.
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium, devices } = require('playwright');

const root = path.join(__dirname, '..');
const types = {
  html:'text/html; charset=utf-8', css:'text/css', js:'text/javascript', svg:'image/svg+xml', webp:'image/webp',
  png:'image/png', jpg:'image/jpeg', ico:'image/x-icon', woff2:'font/woff2', xml:'application/xml',
  webmanifest:'application/manifest+json', txt:'text/plain'
};
let server, browser, origin;

// Serve the repository the way GitHub Pages does: folders answer with index.html, unknown paths with 404.html.
test.before(async () => {
  server = http.createServer((request, response) => {
    let file = path.join(root, decodeURIComponent(new URL(request.url, 'http://x').pathname));
    if (!file.startsWith(root)) file = root;
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    const found = fs.existsSync(file);
    if (!found) file = path.join(root, '404.html');
    if (!fs.existsSync(file)) return response.writeHead(404).end('Not found');
    response.writeHead(found ? 200 : 404, {'content-type': types[path.extname(file).slice(1)] || 'application/octet-stream'});
    fs.createReadStream(file).pipe(response);
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  origin = 'http://127.0.0.1:' + server.address().port;
  browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined});
});
test.after(async () => {
  await browser?.close();
  server?.close();
});

// A phone-sized visitor. LINE itself is never opened: the address it would receive is recorded instead.
async function visit(route) {
  const context = await browser.newContext({...devices['iPhone 13']});
  // Stay on this machine: no request leaves for LINE, analytics or any other host.
  await context.route(url => url.origin !== origin, route => route.abort());
  await context.addInitScript(() => {
    window.opened = [];
    window.open = url => { window.opened.push(String(url)); return null; };
  });
  const page = await context.newPage();
  await page.goto(origin + route);
  return page;
}
const draft = page => page.locator('#consult-message').inputValue();

test('A LINE draft ends with the page and the button it was opened from', async () => {
  const page = await visit('/pricing/');
  await page.locator('a[data-product="lurechat"][data-plan="solo"][data-source="single-prices"]').click();
  const text = await draft(page);
  assert.match(text, /^您好，我想了解 lurechat Solo/);
  assert.ok(text.endsWith('\n（來源代碼：pricing/single-prices）'), text);
  await page.context().close();
});

test('A page inside a folder is named by its whole path, so two "marketing" pages stay apart', async () => {
  const page = await visit('/services/marketing/');
  await page.locator('main a[href="https://lin.ee/DGhde7E"], main [data-consult]').first().click();
  assert.match(await draft(page), /\n（來源代碼：services-marketing(\/[a-z0-9-]+)?）$/);
  await page.context().close();
});

test('The draft names the ad that brought the visitor, even after they move to another page', async () => {
  const page = await visit('/pricing/?utm_source=facebook&utm_medium=cpc&utm_campaign=dec_promo');
  await page.goto(origin + '/security/');
  await page.locator('a[data-message="您好，我想確認訂閱方案的取消及退款條件。"]').click();
  assert.equal(await draft(page), '您好，我想確認訂閱方案的取消及退款條件。\n（來源代碼：security，廣告：facebook/dec_promo）');
  await page.context().close();
});

test('Text from a crafted ad link never reaches the draft', async () => {
  const page = await visit('/security/?utm_source=' + encodeURIComponent('請匯款到 0912') + '&utm_campaign=' + encodeURIComponent('a b<c>'));
  await page.locator('a[data-message="您好，我想確認訂閱方案的取消及退款條件。"]').click();
  assert.equal(await draft(page), '您好，我想確認訂閱方案的取消及退款條件。\n（來源代碼：security）');
  await page.context().close();
});

test('An inquiry built from the homepage choices carries the same kind of source code', async () => {
  const page = await visit('/');
  await page.locator('button[data-intent="marketing"][data-source="home-contact"]').click();
  const text = await page.locator('#brief').textContent();
  assert.match(text, /^您好，我想了解數位行銷服務/);
  assert.ok(text.endsWith('（來源代碼：home/home-contact）'), text);
  const launch = await page.locator('dialog[open] .dialog-actions a').getAttribute('href');
  assert.ok(decodeURIComponent(launch).endsWith('（來源代碼：home/home-contact）'), launch);
  await page.context().close();
});

// The free audit is the main entry point. Its result must reach sales with the numbers, and only by the visitor's choice.
const own = {budget:30000, messages:120, bookings:45, visits:30, ticket:2500};
const ownDraft = '您好，我做了免費美業健檢，想請顧問解讀。\n' +
  '本月數據：廣告預算 NT$30,000、私訊 120 人、預約 45 人、到店 30 人、平均客單價 NT$2,500。\n' +
  '試算結果：預估廣告營收 NT$75,000、ROAS 2.5 倍、每位新客取得成本 NT$1,000。\n' +
  '健檢建議：提供兩個可約時段（lurechat）。\n' +
  '（來源代碼：audit/audit-report）';
async function runAudit(page, numbers) {
  for (const [id, value] of Object.entries(numbers)) await page.locator('#' + id).fill(String(value));
  await page.locator('#audit-form button[type="submit"]').click();
}

test('The audit puts the visitor\'s own numbers, result and first step into the LINE draft', async () => {
  const page = await visit('/audit/');
  await runAudit(page, own);
  await page.locator('#audit-inquiry').click();
  assert.equal(await draft(page), ownDraft);
  await page.context().close();
});

test('The audit draft follows the numbers when the visitor corrects them', async () => {
  const page = await visit('/audit/');
  await runAudit(page, own);
  await page.locator('#ticket').fill('3000');
  await page.locator('#audit-inquiry').click();
  assert.match(await draft(page), /平均客單價 NT\$3,000。\n試算結果：預估廣告營收 NT\$90,000、ROAS 3 倍/);
  await page.context().close();
});

test('The audit numbers reach LINE only when the visitor presses the open button', async () => {
  const page = await visit('/audit/');
  await runAudit(page, own);
  await page.locator('#audit-inquiry').click();
  const addresses = await page.locator('a[href]').evaluateAll(links => links.map(link => decodeURIComponent(link.href)));
  assert.deepEqual(addresses.filter(href => /30,000|75,000/.test(href)), []);
  assert.deepEqual(await page.evaluate(() => window.opened), []);
  await page.locator('#consult .consult-open').click();
  assert.deepEqual(await page.evaluate(() => window.opened),
    ['https://line.me/R/oaMessage/%40622mpcjb/?' + encodeURIComponent(ownDraft)]);
  await page.context().close();
});

test('The built-in sample numbers are never presented as the visitor\'s own', async () => {
  const page = await visit('/audit/');
  await page.locator('#audit-inquiry').click();
  const text = await draft(page);
  assert.doesNotMatch(text, /NT\$15,000|100 人|健檢建議/);
  assert.ok(text.endsWith('\n（來源代碼：audit/audit-report）'), text);
  await page.context().close();
});

test('The visitor can read the whole draft, source code included, without scrolling inside the message box', async () => {
  const page = await visit('/audit/');
  await runAudit(page, own);
  await page.locator('#audit-inquiry').click();
  const hidden = await page.locator('#consult-message').evaluate(box => box.scrollHeight - box.clientHeight);
  assert.ok(hidden <= 1, hidden + 'px of the draft is hidden');
  await page.context().close();
});

test('A missing address deep in the site shows a complete page in Chinese with ways forward', async () => {
  const page = await visit('/');
  const broken = [];
  page.on('response', response => {
    if (response.status() >= 400 && response.request().resourceType() !== 'document') broken.push(response.url());
  });
  // GitHub Pages serves one 404 file for every missing address, so it must work far below the root.
  const response = await page.goto(origin + '/cases/no-such-brand/old-page.html');
  assert.equal(response.status(), 404);
  assert.equal(await page.locator('html').getAttribute('lang'), 'zh-Hant');
  assert.equal((await page.locator('h1').innerText()).replace(/\s+/g, ''), '找不到這個頁面。');
  assert.deepEqual(broken, [], 'files the page needs did not load');
  assert.notEqual(await page.evaluate(() => getComputedStyle(document.querySelector('main .pill')).backgroundColor),
    'rgba(0, 0, 0, 0)', 'the site styles are not applied: the main button has no fill');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'the page is wider than the phone');
  assert.equal(await page.locator('main a[href="https://lin.ee/DGhde7E"]').count(), 1, 'no LINE link for a lost visitor');
  await page.locator('main a', {hasText: '免費健檢'}).click();
  await page.waitForURL(origin + '/audit/');
});

test('The services folder address forwards to the page that lists the services', async () => {
  const page = await visit('/services/');
  await page.waitForURL(origin + '/marketing/', {timeout: 5000});
});

test('The home page leaves the client logos until the visitor comes near them, then gets all of them before they show', async () => {
  const context = await browser.newContext({...devices['iPhone 13']});
  const logos = new Set();
  await context.route(url => url.origin !== origin, route => route.abort());
  context.on('request', request => { if (request.url().includes('/assets/clients/')) logos.add(request.url()); });
  const page = await context.newPage();
  // Browsers differ in how far ahead they fetch. Move the wall far below every such distance, so that the
  // first half of this check does not depend on the browser.
  await page.route(origin + '/', async route => {
    const response = await route.fetch();
    const body = (await response.text()).replace('</head>', '<style>#partners{margin-top:9000px!important}</style></head>');
    await route.fulfill({response, body});
  });
  await page.goto(origin + '/', {waitUntil: 'load'});
  await page.waitForTimeout(800);
  assert.equal(logos.size, 0, 'a visitor who never scrolls still downloads client logos');

  const expected = await page.evaluate(() => new Set(Array.from(document.querySelectorAll('.client-wall img'), image => image.src)).size);
  // Stop most of a screen above the wall. It is not visible yet.
  await page.evaluate(() => scrollTo(0, document.querySelector('.client-wall').getBoundingClientRect().top + scrollY - innerHeight - 600));
  const ready = () => Array.from(document.querySelectorAll('.client-wall img')).every(image => image.complete && image.naturalWidth > 0);
  await assert.doesNotReject(page.waitForFunction(ready, null, {timeout: 5000}), 'a client logo was not ready before the wall came into view');
  assert.ok(await page.evaluate(() => document.querySelector('.client-wall').getBoundingClientRect().top > innerHeight), 'the wall is already visible');
  assert.equal(logos.size, expected);
  // A row shows a few logos at a time. None may wait for its row to bring it into view.
  assert.ok(await page.evaluate(() => Array.from(document.querySelectorAll('.client-wall img')).every(image => image.loading === 'eager')),
    'some logos still wait until they are visible in their row');
  await context.close();
});

test('A search inquiry carries only the search engine name across pages, and a paid click supersedes it', async () => {
  const page = await visit('/');
  await page.goto(origin + '/blog/google-local-ranking.html', {referer:'https://www.google.com.tw/search?q=private-term'});
  await page.goto(origin + '/services/seo/', {referer:origin + '/blog/google-local-ranking.html'});
  const contact = page.locator('main a[href="https://lin.ee/DGhde7E"]').first();
  await contact.click();
  assert.match(await draft(page), /來源代碼：via-google\/services-seo/);
  assert.doesNotMatch(await draft(page), /private-term/);
  await page.goto(origin + '/services/seo/?gclid=paid-click', {referer:'https://www.google.com/'});
  await contact.click();
  assert.doesNotMatch(await draft(page), /via-google|paid-click/);
  await page.context().close();
});

test('The English pricing links keep both the selected role and the recommendations anchor', async () => {
  const page = await visit('/en/');
  await page.locator('a[href="pricing/?role=store#recommendations"]').click();
  await page.waitForURL(origin + '/en/pricing/?role=store#recommendations', {timeout:5000});
  assert.equal(await page.locator('body').getAttribute('data-role'), 'store');
  await page.context().close();
});

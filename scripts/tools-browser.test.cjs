// Run with Playwright and Chromium. The browser talks only to local fixture files.
const test = require('node:test');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const path = require('node:path');
const {tools} = require('./tools.cjs');

test('The tools work on a phone, keep entries private, and offer a separate LINE consultation', async t => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined});
  t.after(() => browser.close());
  const page = await browser.newPage({viewport:{width:375,height:850},reducedMotion:'reduce'});
  const errors = [];
  page.on('pageerror',e => errors.push(e.message));
  const base = 'https://tools.test';
  await page.route('**/*',route => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin !== base || req.method() !== 'GET' || url.search) {
      errors.push(req.url());
      return route.abort();
    }
    const file = url.pathname.endsWith('/') ? url.pathname+'index.html' : url.pathname;
    return route.fulfill({path:path.join(__dirname,'..',file)});
  });
  await page.addInitScript(() => {
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async text => { window.copied = text; }}});
  });
  await page.goto(base+'/tools/');
  assert.equal(await page.locator('.tool-grid a').count(),8);
  for (const tool of tools) {
    await page.goto(base+'/tools/'+tool.slug+'/');
    await page.waitForSelector('.tool-panel');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), tool.slug);
    if (tool.fields) {
      const input = page.locator('.tool-field input').first();
      const output = page.locator('#numbers');
      assert.equal(await output.locator('dd').count(),3);
      assert.ok(!(await output.innerText()).match(/NaN|Infinity/));
      await input.fill('-2');
      assert.equal(await input.getAttribute('aria-invalid'),'true');
      assert.ok(await output.isHidden());
      await page.click('button[type=reset]');
      assert.ok(await output.isVisible());
      await page.click('#clear');
      assert.equal(await input.inputValue(),'');
      await page.click('button[type=reset]');
      await input.fill('77');
      await page.click('button[type=submit]');
      assert.equal(await page.locator('#mode').textContent(),'自訂數據');
      await page.click('#copy');
      assert.ok((await page.evaluate(() => window.copied)).includes(tool.name));
    } else {
      await page.selectOption('#scenario','price');
      await page.click('button[type=submit]');
      assert.match(await page.inputValue('#draft'),/收費/);
      await page.fill('#draft','手動修改的回覆');
      await page.click('#copy');
      assert.equal(await page.evaluate(() => window.copied),'手動修改的回覆');
      await page.selectOption('#scenario','thanks');
      assert.ok(await page.locator('#contact-choice').isHidden());
      assert.equal(await page.inputValue('#draft'),'手動修改的回覆');
      await page.click('button[type=submit]');
      assert.match(await page.inputValue('#draft'),/設計師/);
    }
    await page.click('main [data-consult]');
    const message = await page.inputValue('#consult-message');
    assert.ok(message.includes('tools-'+tool.slug));
    assert.doesNotMatch(message,/77|手動修改的回覆/);
  }
  assert.deepEqual(errors,[]);
});

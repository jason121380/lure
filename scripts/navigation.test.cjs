// Run with Playwright and Chromium: node scripts/navigation.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const path = require('node:path');
const fs = require('node:fs');

const site = 'https://navigation.test';
const group = '.site-header #nav > details.nav-group';
let browser;
test.before(async () => {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined});
});
test.after(() => browser?.close());

async function visit(t, route, width) {
  const page = await browser.newPage({viewport:{width,height:800},reducedMotion:'reduce'});
  t.after(() => page.context().close());
  page.setDefaultTimeout(5000);
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== site) return route.abort();
    let file = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
    const local = name => path.join(__dirname, '..', name);
    // Caddy serves the original when a shared asset has no English copy.
    if (file.startsWith('/en/') && !fs.existsSync(local(file))) file = file.slice(3);
    return route.fulfill({path:local(file)});
  });
  await page.goto(site + route);
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator(group + ' > summary').count(), 5, route);
  return page;
}

async function openGroup(page, index) {
  const current = page.locator(group).nth(index);
  await current.locator('summary').click();
  await current.locator('a').first().waitFor({state:'visible'});
  assert.equal(await page.locator(group + '[open]').count(), 1);
}

async function checkHeader(page, width) {
  await page.setViewportSize({width,height:800});
  const compact = width <= 1160;
  const label = page.url() + ' at ' + width + 'px';
  assert.equal(await page.locator('#menu').isVisible(), compact, label);
  assert.equal(await page.locator('#nav').isVisible(), !compact, label);
  const collisions = await page.locator('.site-header').evaluate(header => {
    const controls = header.querySelectorAll('.brand, #nav > a, #nav > details > summary, .bar-actions > *');
    const boxes = [...controls].map(el => el.getBoundingClientRect()).filter(b => b.width);
    return boxes.filter((b,i) => b.left < -1 || b.right > innerWidth + 1 ||
      (i && boxes[i-1].right > b.left + 1)).map(b => [b.left,b.right]);
  });
  assert.deepEqual(collisions, [], label);
  await page.locator('.lang-menu > summary').click();
  const options = await page.locator('.lang-menu > ul').boundingBox();
  assert.ok(options && options.x >= 0 && options.x + options.width <= width,
    label + ' language menu ' + JSON.stringify(options));
  await page.keyboard.press('Escape');
  return compact;
}

for (const home of ['/', '/en/']) {
  test(home + ' nested pages resolve both direct links and support keyboard navigation', async t => {
    const page = await visit(t, home + 'services/seo/', 1440);
    const paths = await page.locator('#nav > a').evaluateAll(links => links.map(a => a.pathname).sort());
    assert.deepEqual(paths, [home + 'cases/', home + 'pricing/']);
    const current = page.locator('#nav a[aria-current="page"]');
    assert.equal(await current.evaluate(a => a.pathname), home + 'services/seo/');
    const destinations = await page.locator(group).evaluateAll(items => items.map(item => item.querySelector('a').pathname));
    assert.deepEqual(destinations, [home + 'ai/', '/systems/', home + 'marketing/', '/industries/', '/tools/']);
    const summary = page.locator(group + ' > summary').first();
    await summary.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(group + '[open] a:focus').count(), 1);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator(group + '[open]').count(), 0);
    assert.ok(await summary.evaluate(el => el === document.activeElement));
    await openGroup(page, 0);
    await openGroup(page, 1);
    await page.mouse.click(2, 790);
    assert.equal(await page.locator(group + '[open]').count(), 0);
  });

  test(home + ' phone navigation, language selection, login and check-up work together', async t => {
    const page = await visit(t, home, 390);
    const menu = page.locator('#menu');
    const language = page.locator('.site-header .lang-menu');
    await menu.click();
    assert.equal(await menu.getAttribute('aria-expanded'), 'true');
    await page.locator('#nav > details:first-child > summary:focus').waitFor();
    await openGroup(page, 0);
    await openGroup(page, 1);
    assert.ok(await page.locator('#nav.open').isVisible());
    await language.locator('summary').click();
    assert.equal(await menu.getAttribute('aria-expanded'), 'false');
    assert.equal(await page.locator(group + '[open]').count(), 0);
    const other = language.locator('a:not([aria-current])');
    assert.ok(await other.isVisible());
    assert.equal(await other.evaluate(a => a.pathname), home === '/' ? '/en/' : '/');
    await menu.click();
    assert.ok(await other.isHidden());
    await openGroup(page, 0);
    await page.keyboard.press('Escape');
    assert.ok(await page.locator('#nav.open').isVisible());
    assert.equal(await page.locator(group + ' > summary:focus').count(), 1);
    await page.keyboard.press('Escape');
    assert.ok(await page.locator('#nav').isHidden());
    assert.ok(await menu.evaluate(el => el === document.activeElement));
    await page.locator('.site-header .login-trigger').click();
    await page.locator('#products-login[open]').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('#products-login').waitFor({state:'hidden'});
    await page.locator('.bar-actions > a.pill').click();
    assert.equal(new URL(page.url()).pathname, home + 'audit/');
    await menu.click();
    const local = page.locator('#nav > details.nav-local');
    await local.locator('summary').click();
    const sections = await local.locator('a').evaluateAll(links => links.map(a => a.hash));
    assert.deepEqual(sections, ['#calculator','#results','#advice','#faq']);
    await local.locator('a[href="#faq"]').click();
    await page.waitForURL(site + home + 'audit/#faq');
    assert.ok(await page.locator('#nav').isHidden());
    await checkHeader(page, 1161);
  });

  test(home + ' the header and all five menus fit phone, tablet and desktop widths', async t => {
    const page = await visit(t, home, 1440);
    for (const width of [1440,1280,1161,1160,1024,390,320]) {
      const compact = await checkHeader(page, width);
      const menu = page.locator('#menu');
      if (compact) await menu.click();
      for (let i=0; i<5; i++) {
        await openGroup(page, i);
        const fits = await page.locator(group + '[open] a').evaluateAll(links => links.every(link => {
          const box = link.getBoundingClientRect();
          return box.left >= -1 && box.right <= innerWidth + 1;
        }));
        assert.ok(fits, width + 'px group ' + (i+1));
      }
      if (compact) await menu.click();
      else await page.keyboard.press('Escape');
    }
  });
}

test('English product pages fit the extra section menu and trial button at the breakpoint', async t => {
  const page = await visit(t, '/en/luredash/', 1161);
  assert.ok(await page.locator('#nav > details.nav-local > summary').isVisible());
  for (const width of [1161,1280,1440,1160,390,320]) await checkHeader(page, width);
});

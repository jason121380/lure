// Playwright uses local files under a simulated production origin. Nothing goes to LINE, GA or /hit.
const {test,before,after} = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require('playwright');
const live = 'https://www.lure.com.tw';
const preview = 'https://preview.test';
let browser;
before(async () => { browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined}); });
after(async () => browser?.close());

async function visit(t, route, {mode='',origin=live,referer} = {}) {
  const context = await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block'});
  const errors = [];
  context.on('weberror',err => errors.push(err.error().message));
  t.after(async () => { await context.close(); assert.deepEqual(errors,[]); });
  await context.route('**/*', request => {
    const url = new URL(request.request().url());
    if (url.origin !== origin || request.request().method() !== 'GET') return request.abort();
    const file = url.pathname.endsWith('/') ? url.pathname+'index.html' : url.pathname;
    return request.fulfill({path:path.join(__dirname,'..',file)});
  });
  await context.addInitScript(mode => {
    window.hits = [];
    window.opened = [];
    window.open = url => { window.opened.push(decodeURIComponent(url)); return null; };
    navigator.sendBeacon = (url, body) => {
      if (url === 'https://lure-master.up.railway.app/hit') window.hits.push(JSON.parse(body));
      return mode !== 'blocked';
    };
    if (mode === 'dnt') Object.defineProperty(navigator,'doNotTrack',{value:'1'});
    if (mode === 'gpc') Object.defineProperty(navigator,'globalPrivacyControl',{value:true});
    if (mode === 'storage') Object.defineProperty(window,'localStorage',{get() { throw new Error('Disabled'); }});
  },mode);
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  await page.goto(origin+route,{referer});
  return page;
}
const hits = page => page.evaluate(() => window.hits);
const identity = page => page.evaluate(() => [window.lureJourney.visitor,window.lureJourney.session]);
const single = 'a[data-product="lurechat"][data-plan="solo"][data-source="single-prices"]';

test('Tabs share one journey until a new campaign, outside referral or 30 minutes of inactivity', async t => {
  const page = await visit(t,'/pricing/?utm_source=ig&utm_campaign=沙龍試用&utm_medium=person%40test.com&phone=0987654321',{
    referer:'https://www.google.com/search?q=private-question'
  });
  const [visitor,session] = await identity(page);
  assert.match(visitor,/^[a-f0-9-]{36}$/);
  assert.notEqual(session,visitor);
  const first = (await hits(page))[0];
  assert.deepEqual(first,{visitor,session,page:'/pricing/',ref:'https://www.google.com',
    utm_source:'ig',utm_medium:null,utm_campaign:'沙龍試用'});
  await page.reload();
  assert.deepEqual(await identity(page),[visitor,session]);
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));
  assert.deepEqual(await identity(page),[visitor,session]);
  const restored = (await hits(page)).filter(hit => !hit.event).at(-1);
  assert.equal(restored.utm_campaign,undefined);
  const second = await page.context().newPage();
  await second.goto(live+'/audit/',{referer:live+'/pricing/'});
  assert.deepEqual(await identity(second),[visitor,session]);
  await second.goto(live+'/audit/?utm_source=fb');
  const [same,ad] = await identity(second);
  assert.equal(same,visitor);
  assert.notEqual(ad,session);
  await second.goto(live+'/audit/',{referer:'https://example.org/landing'});
  const [,external] = await identity(second);
  assert.notEqual(external,ad);
  await second.evaluate(() => {
    const now = Date.now();
    Date.now = () => now + 30*60*1000;
    window.lureJourney.track('click_lulu',{source:'lulu'});
  });
  const [,renewed] = await identity(second);
  assert.notEqual(renewed,external);
  const head = (await hits(second)).slice(-2);
  assert.equal(head[0].session,renewed);
  assert.equal(head[0].event,undefined);
  assert.equal(head[1].event,'click_lulu');
  assert.equal(head[1].session,renewed);
});

test('The draft reference stays visible, editable, and separate from GA and the submitted message', async t => {
  const page = await visit(t,'/pricing/');
  await page.click(single);
  const draft = await page.inputValue('#consult-message');
  const ticket = draft.match(/\n諮詢編號：([0-9a-f]{24})$/)?.[1];
  assert.ok(ticket,draft);
  assert.match(draft,/來源代碼：pricing\/single-prices/);
  const actions = await hits(page);
  const opened = actions.find(h => h.event === 'draft_open');
  assert.equal(opened.ticket,ticket);
  assert.equal(opened.product,'lurechat');
  assert.equal(opened.plan,'solo');
  assert.equal(opened.source,'single-prices');
  assert.ok(!actions.some(h => h.event === 'click_line'));
  assert.deepEqual(await page.evaluate(() => window.opened),[]);
  assert.doesNotMatch(await page.getAttribute('#consult .consult-open','href'),new RegExp(ticket));
  await page.fill('#consult-message','private-message-0987654321');
  await page.click('#consult .consult-open');
  const urls = await page.evaluate(() => window.opened);
  assert.equal(urls.length,1);
  assert.ok(urls[0].endsWith('private-message-0987654321'));
  assert.ok(!urls[0].includes(ticket));
  await page.click('#consult .consult-close');
  await page.click(single);
  const all = await hits(page);
  const drafts = all.filter(h => h.event === 'draft_open');
  assert.equal(drafts.length,2);
  assert.notEqual(drafts[1].ticket,ticket);
  assert.ok(all.every(h => h.event === 'draft_open' || !h.ticket));
  assert.ok(all.some(h => h.event === 'click_line'));
  assert.ok(all.some(h => h.event === 'view_pricing'));
  assert.doesNotMatch(JSON.stringify(all),/private-message|您好/);
  const tags = await page.evaluate(() => JSON.stringify(window.dataLayer));
  assert.ok(!tags.includes(ticket));
  assert.doesNotMatch(tags,/private-message/);
});

test('Choosing more services preserves one reference and the visitor can opt out before handoff', async t => {
  const page = await visit(t,'/');
  await page.click('[data-intent="marketing"][data-source="home-contact"]');
  const ticket = (await hits(page)).find(h => h.event === 'draft_open').ticket;
  const brief = page.locator('dialog #brief');
  assert.ok((await brief.innerText()).includes(ticket));
  await page.locator('#ask-options button').first().click();
  assert.ok((await brief.innerText()).includes(ticket));
  await page.uncheck('#ask-options input');
  assert.ok(!(await brief.innerText()).includes(ticket));
  assert.equal((await hits(page)).filter(h => h.event === 'draft_open').length,1);
  assert.deepEqual(await page.evaluate(() => window.opened),[]);
  await page.click('dialog[open] .dialog-actions a');
  const launched = await page.evaluate(() => window.opened);
  assert.equal(launched.length,1);
  assert.ok(!launched[0].includes(ticket));
  assert.match(launched[0],/來源代碼：home\/home-contact/);
});

test('Preview hosts, blocked storage, GPC and DNT keep working drafts without identifiers', async t => {
  for (const mode of ['preview','storage','gpc','dnt','blocked']) {
    const page = await visit(t,'/pricing/',{mode,origin:mode === 'preview' ? preview : live});
    await page.click(single);
    const draft = await page.inputValue('#consult-message');
    assert.match(draft,/來源代碼/);
    assert.doesNotMatch(draft,/諮詢編號/);
    if (mode !== 'blocked') {
      assert.deepEqual(await hits(page),[]);
      assert.equal(await page.evaluate(() => !!window.lureJourney),false);
    }
  }
});

test('Tool events record only valid completion, never field contents or arbitrary labels', async t => {
  const page = await visit(t,'/tools/ad-budget/');
  const input = page.locator('main form input').first();
  await input.fill('-12345');
  await page.click('main form button[type=submit]');
  assert.ok(!(await hits(page)).some(h => h.event === 'tool_complete'));
  await input.fill('5432');
  await page.click('main form button[type=submit]');
  await page.evaluate(() => {
    window.lureJourney.track('select_plan',{source:'private-note',product:'visitor',plan:'0987654321',ticket:'b'.repeat(24)});
    for (const action of ['sign_up','purchase','inquiry_line','generate_lead']) window.lureJourney.track(action,{});
  });
  const events = (await hits(page)).filter(h => h.event);
  assert.equal(events.filter(h => h.event === 'tool_start').length,1);
  assert.equal(events.filter(h => h.event === 'tool_complete' && h.source === 'ad-budget').length,1);
  assert.ok(!events.some(h => ['sign_up','purchase','inquiry_line','generate_lead'].includes(h.event)));
  const action = events.find(h => h.event === 'select_plan');
  assert.ok(!action.source && !action.plan && !action.product && !action.ticket);
  assert.doesNotMatch(JSON.stringify(events.map(({visitor,session,...rest}) => rest)),/5432|12345|private-note/);
});

test('Menu, phone, CTA, section, depth, visible time and exit use fixed labels only', async t => {
  const page = await visit(t,'/pricing/');
  await page.click('#menu');
  await page.locator('#nav details summary').first().click();
  await page.evaluate(() => {
    document.addEventListener('click',e => e.preventDefault(),true);
    document.querySelector('#nav a[href="/lurechat/"]').click();
    document.querySelector('a[href^="tel:"]').click();
    document.querySelector('main .pill').click();
    window.scrollTo(0,document.documentElement.scrollHeight);
  });
  await page.waitForFunction(() => window.hits.some(h => h.event === 'scroll_depth' && h.source === '100'));
  await page.evaluate(() => {
    const now = performance.now();
    performance.now = () => now + 31000;
    document.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('pagehide'));
  });
  const events = await hits(page);
  for (const name of ['click_phone','section_view','click_cta','page_exit']) assert.ok(events.some(e => e.event === name),name);
  assert.ok(events.some(e => e.event === 'nav_click' && e.source === 'lurechat'));
  assert.ok(events.some(e => e.event === 'menu_open' && e.source === 'menu'));
  assert.ok(events.some(e => e.event === 'menu_open' && e.source === 'ai'));
  assert.ok(events.some(e => e.event === 'engaged' && e.source === '30'));
  assert.deepEqual(events.filter(e => e.event === 'scroll_depth').map(e => e.source),['25','50','75','100']);
  assert.doesNotMatch(JSON.stringify(events),/25223061/);
});

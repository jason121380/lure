// Rules for the whole site that the price generators do not own: where pages send their readers,
// which pages search engines are told about, and what each page says about itself.
// Run with: node scripts/site.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const main = html => html.slice(html.indexOf('<main'), html.indexOf('</main>'));
const links = html => [...html.matchAll(/<a\b[^>]*?\bhref="([^"]*)"/g)].map(match => match[1]);

test('each article sends its readers to the pages that sell what it explains', () => {
  const next = {
    'blog/meta-google-ads.html': ['../services/ads/', '../luredash/', '../audit/'],
    'blog/ai-reply-practice.html': ['../lurechat/', '../lurebiz/', '../lurebot/', '../pricing/'],
    'blog/ai-tools-monthly.html': ['../lurechat/', '../lurebot/', '../lurebiz/', '../luredash/'],
  };
  for (const [article, wanted] of Object.entries(next)) {
    const found = links(main(read(article)));
    for (const href of wanted) assert.ok(found.includes(href), `${article} does not link to ${href} in its content`);
  }
});

const pages = fs.readdirSync(root, {recursive: true}).map(String)
  .filter(file => file.endsWith('.html') && !/(^|[\\/])(\.git|node_modules)[\\/]/.test(file));
// Other sites, phone numbers and jumps inside the same page are not files on this site.
const local = url => url !== '' && !/^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(url);
function target(page, url) {
  const clean = url.split(/[?#]/)[0];
  const file = clean.startsWith('/') ? path.join(root, clean) : path.join(root, path.dirname(page), clean);
  return fs.existsSync(file) && fs.statSync(file).isDirectory() ? path.join(file, 'index.html') : file;
}

test('no page points at a file that is not on the site', () => {
  for (const page of pages) {
    for (const [, url] of read(page).matchAll(/\s(?:href|src)="([^"]*)"/g)) {
      if (local(url)) assert.ok(fs.existsSync(target(page, url)), `${page} points at ${url}, which does not exist`);
    }
  }
});

const { spawnSync } = require('node:child_process');
const site = 'https://lure.com.tw/';
const address = page => site + page.split(path.sep).join('/').replace(/(^|\/)index\.html$/, '$1');
const graph = html => {
  const block = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  const data = block ? JSON.parse(block[1]) : {};
  return data['@graph'] || [data];
};
// A page is offered to search engines when it names itself as the address to index and does not opt out.
const indexable = pages.filter(page => {
  const html = read(page);
  return html.includes(`<link rel="canonical" href="${address(page)}">`) && !/<meta name="robots" content="[^"]*noindex/.test(html);
});
const sitemap = new Map([...read('sitemap.xml').matchAll(/<loc>([^<]*)<\/loc>(?:\s*<lastmod>([^<]*)<\/lastmod>)?/g)]
  .map(match => [match[1], match[2]]));
// The business is in Taiwan, which stays at UTC+8 all year.
const today = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);

test('the sitemap lists exactly the pages a search engine may index', () => {
  assert.deepEqual([...sitemap.keys()].sort(), indexable.map(address).sort());
});

test('every sitemap entry carries a real day, not later than today, for when its page last changed', () => {
  for (const [url, day] of sitemap) {
    assert.match(day || '', /^\d{4}-\d{2}-\d{2}$/, url + ' has no day');
    assert.ok(new Date(day).toISOString().startsWith(day) && day <= today, url + ' has an impossible day: ' + day);
  }
});

test('no page changed after the sitemap was last written', () => {
  const check = spawnSync(process.execPath, [path.join(__dirname, 'sitemap.cjs'), '--check'], {encoding: 'utf8'});
  assert.equal(check.status, 0, check.stderr || check.stdout);
});

test('each article and case study shows its publication day, and search engines get the same day', () => {
  const stories = indexable.filter(page => graph(read(page)).some(node => ['BlogPosting', 'Article'].includes(node['@type'])));
  assert.equal(stories.length, 9, 'three articles and six case studies');
  for (const page of stories) {
    const html = read(page);
    const story = graph(html).find(node => ['BlogPosting', 'Article'].includes(node['@type']));
    const shown = main(html).match(/<time datetime="(\d{4}-\d{2}-\d{2})">/);
    assert.ok(shown, page + ' shows no publication day to its readers');
    assert.equal(story.datePublished, shown[1], page + ': the day in the page and the day for search engines differ');
    assert.equal(story.dateModified, sitemap.get(address(page)), page + ': dateModified must be the day in the sitemap');
    assert.ok(story.dateModified >= story.datePublished, page + ' was changed before it was published');
  }
});

// A Chinese character takes the room of two Latin letters in a search result.
const width = text => [...text].reduce((sum, char) => sum + (/[\u1100-\uffff]/.test(char) ? 2 : 1), 0);
const meta = (html, pattern) => (html.match(pattern) || [])[1];

test('search results can show every page title and description in full', () => {
  for (const page of indexable) {
    const html = read(page);
    const title = meta(html, /<title>([^<]*)<\/title>/);
    const description = meta(html, /<meta name="description" content="([^"]*)"/);
    assert.ok(width(title) <= 60, `${page}: the title is ${width(title)} wide and will be cut off: ${title}`);
    assert.ok(width(description) < 160, `${page}: the description is ${width(description)} wide and will be cut off`);
  }
});

test('a shared link shows the same title and description as the search result', () => {
  for (const page of indexable) {
    const html = read(page);
    const title = meta(html, /<title>([^<]*)<\/title>/);
    const description = meta(html, /<meta name="description" content="([^"]*)"/);
    assert.equal(meta(html, /<meta property="og:title" content="([^"]*)"/), title, page);
    assert.equal(meta(html, /<meta name="twitter:title" content="([^"]*)"/), title, page);
    assert.equal(meta(html, /<meta property="og:description" content="([^"]*)"/), description, page);
    assert.equal(meta(html, /<meta name="twitter:description" content="([^"]*)"/), description, page);
  }
});

test('every page describes the same organization and names its public profile', () => {
  const described = indexable.map(page => [page, graph(read(page)).find(node => node['@type'] === 'Organization')])
    .filter(([, organization]) => organization);
  const [, first] = described[0];
  assert.deepEqual(first.sameAs, ['https://www.instagram.com/lure_marketing/']);
  for (const [page, organization] of described) assert.deepEqual(organization, first, page + ' describes the organization differently');
});

test('breadcrumbs lead through real pages: the section first, then the page itself', () => {
  const sections = [[/^(lurechat|lurebot|lurebiz|luredash)\//, 'ai/'], [/^(beautyos|meimate-[bc])\//, 'systems/'],
    [/^cases\/[a-z]+\//, 'cases/'], [/^blog\/(?!index\.html$).+\.html$/, 'blog/']];
  for (const page of indexable) {
    const trail = graph(read(page)).find(node => node['@type'] === 'BreadcrumbList');
    if (!trail) continue;
    const stops = trail.itemListElement.map(stop => stop.item);
    for (const stop of stops) assert.ok(sitemap.has(stop), `${page}: the breadcrumb names ${stop}, which is not a page`);
    assert.equal(stops.at(-1), address(page), page);
    const section = sections.find(([pattern]) => pattern.test(page.split(path.sep).join('/')));
    if (section) assert.equal(stops.at(-2), site + section[1], page + ' is not placed under its section');
  }
});

test('each service says that it is offered in Taiwan', () => {
  const services = indexable.flatMap(page => graph(read(page)).filter(node => node['@type'] === 'Service').map(node => [page, node]));
  assert.ok(services.length >= 6);
  for (const [page, service] of services) assert.equal(service.areaServed, 'TW', page + ': ' + service.name);
});

test('the free audit is marked as free for search engines', () => {
  const tool = graph(read('audit/index.html')).find(node => node['@type'] === 'WebApplication');
  assert.deepEqual(tool.offers, {'@type': 'Offer', price: '0', priceCurrency: 'TWD'});
});

test('headings in each page go down one level at a time, and none is empty before scripts run', () => {
  for (const page of indexable) {
    let last = 0;
    for (const [, level, inner] of main(read(page)).matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)) {
      const text = inner.replace(/<img\b[^>]*\balt="([^"]*)"[^>]*>/g, '$1').replace(/<[^>]+>/g, '').trim();
      assert.ok(text, `${page} has an empty h${level}`);
      assert.ok(Number(level) <= last + 1, `${page} jumps from h${last} to h${level} at "${text.slice(0, 20)}"`);
      last = Number(level);
    }
  }
});

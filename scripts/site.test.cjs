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

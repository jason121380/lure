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

test('AI comparison links name the product in the visible text in both languages', () => {
  for (const page of ['ai/index.html', 'en/ai/index.html']) {
    const cards = main(read(page)).match(/<article\b[^>]*class="role-detail"[^>]*>[\s\S]*?<\/article>/g) || [];
    assert.equal(cards.length, 4, page);
    for (const card of cards) {
      const product = card.match(/data-product="([^"]+)"/)[1];
      const link = [...card.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
        .find(([, href]) => href === '../' + product + '/');
      assert.ok(link && link[2].replace(/<[^>]+>/g, '').includes(product), page + ' needs descriptive link text for ' + product);
    }
  }
});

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
const site = 'https://www.lure.com.tw/';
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

test('every menu exposes each tool, industry and service as a static link in the available language', () => {
  const destinations = [...sitemap.keys()].filter(url =>
    /^\/(?:industries|tools|services|ai|lurechat|lurebot|lurebiz|luredash|systems|meimate-[bc]|beautyos|marketing|cases|pricing|blog|audit)\//.test(new URL(url).pathname)
    && !/^\/(?:blog|cases)\/.+/.test(new URL(url).pathname));
  for (const page of [...indexable, '404.html']) {
    const html = read(page);
    const nav = html.match(/<nav id="nav"[^>]*>[\s\S]*?<\/nav>/)?.[0];
    assert.ok(nav, page + ' is missing the main menu');
    const expected = destinations.map(url => {
      const english = url.replace(site, site + 'en/');
      return page.startsWith('en/') && sitemap.has(english) ? english : url;
    });
    const actual = [];
    for (const href of links(nav)) {
      if (href.startsWith('#')) assert.ok(html.includes(' id="' + href.slice(1) + '"'), page + href);
      else actual.push(new URL(href, address(page)).href);
    }
    assert.deepEqual(actual.sort(), expected.sort(), page);
  }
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
  const editorial = indexable.filter(page => /^(blog\/(?!index\.html$).+\.html|cases\/[^/]+\/index\.html)$/.test(page.split(path.sep).join('/')));
  assert.ok(editorial.length >= 24, 'expected at least eighteen guides and six cases');
  for (const page of editorial) assert.ok(stories.includes(page), page + ' has no article markup');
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

// Translated pages live under a language folder (en/…); the Chinese pages have none.
const language = page => (page.split(path.sep).join('/').match(/^(en)\//) || [, 'zh-Hant'])[1];

test('every page in one language describes the same organization and names its public profile', () => {
  const described = indexable.map(page => [page, graph(read(page)).find(node => node['@type'] === 'Organization')])
    .filter(([, organization]) => organization);
  for (const lang of new Set(described.map(([page]) => language(page)))) {
    const same = described.filter(([page]) => language(page) === lang);
    const [, first] = same[0];
    assert.deepEqual(first.sameAs, ['https://www.instagram.com/lure_marketing/']);
    for (const [page, organization] of same) assert.deepEqual(organization, first, page + ' describes the organization differently');
  }
});

test('breadcrumbs lead through real pages: the section first, then the page itself', () => {
  const sections = [[/^(lurechat|lurebot|lurebiz|luredash)\//, 'ai/'], [/^(beautyos|meimate-[bc])\//, 'systems/'],
    [/^tools\/[^/]+\//, 'tools/'], [/^industries\/[^/]+\//, 'industries/'],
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

test('Public pages show a phone number and keep the office location private', () => {
  for (const page of indexable) {
    const html = read(page);
    const footer = html.slice(html.indexOf('<footer'), html.indexOf('</footer>'));
    assert.match(footer, /<address>\s*<a href="tel:[^"]+">[^<]+<\/a>\s*<\/address>/, page);
    assert.doesNotMatch(html, /"PostalAddress"|"streetAddress"/, page);
    const company = graph(html).find(row => row['@type'] === 'Organization');
    if (company) assert.equal(company.address, undefined, page);
    assert.ok(footer.includes('<a href="tel:+886225223061">02-2522-3061</a>'), page + ': the footer has no phone link');
  }
});

test('the sitemap script dates a page by the day its change was written, or today while the change is not committed', () => {
  const os = require('node:os');
  const { execFileSync } = require('node:child_process');
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'sitemap-'));
  const write = (file, text) => {
    fs.mkdirSync(path.dirname(path.join(repo, file)), {recursive: true});
    fs.writeFileSync(path.join(repo, file), text);
  };
  const html = (name, extra = '') => `<link rel="canonical" href="${site}${name}/">\n${extra}`;
  // Enough unchanged text for git to see a moved page as the same page.
  const body = '<p>The same text before and after the move.</p>\n'.repeat(20);
  const entry = (name, day) => `  <url>\n    <loc>${site}${name}/</loc>\n    <lastmod>${day}</lastmod>\n  </url>\n`;
  const git = (day, ...args) => execFileSync('git', ['-c', 'user.name=test', '-c', 'user.email=test@example.com', ...args],
    {cwd: repo, env: {...process.env, GIT_AUTHOR_DATE: day + 'T12:00:00+08:00', GIT_COMMITTER_DATE: day + 'T12:00:00+08:00'}});
  try {
    fs.mkdirSync(path.join(repo, 'scripts'));
    fs.copyFileSync(path.join(__dirname, 'sitemap.cjs'), path.join(repo, 'scripts', 'sitemap.cjs'));
    write('a/index.html', html('a', '"dateModified": "2026-01-05"'));
    write('b/index.html', html('b'));
    write('d/index.html', html('d'));
    write('f/index.html', html('f', body));
    write('sitemap.xml', '<urlset>\n' + ['a', 'b', 'd', 'f'].map(name => entry(name, '2026-01-05')).join('') + '</urlset>\n');
    git('2026-01-05', 'init', '-q');
    git('2026-01-05', 'add', '-A');
    git('2026-01-05', 'commit', '-q', '-m', 'first');
    write('b/index.html', html('b', 'changed and committed'));
    git('2026-02-10', 'commit', '-q', '-am', 'second');
    write('a/index.html', html('a', '"dateModified": "2026-01-05" changed, not committed'));
    write('c/index.html', html('c', 'new, not committed'));
    git('2026-02-10', 'mv', 'f', 'g');
    write('g/index.html', html('g', body));

    execFileSync(process.execPath, ['scripts/sitemap.cjs'], {cwd: repo});
    const days = [...fs.readFileSync(path.join(repo, 'sitemap.xml'), 'utf8').matchAll(/<loc>.*?\/(\w)\/<\/loc>\s*<lastmod>(.*?)<\/lastmod>/g)]
      .map(match => match.slice(1));
    assert.deepEqual(days, [['a', today], ['b', '2026-02-10'], ['d', '2026-01-05'], ['c', today], ['g', today]]);
    assert.ok(fs.readFileSync(path.join(repo, 'a/index.html'), 'utf8').includes(`"dateModified": "${today}"`),
      'the article does not carry its new day');
    assert.equal(spawnSync(process.execPath, ['scripts/sitemap.cjs', '--check'], {cwd: repo}).status, 0, 'a second run still finds work');
  } finally {
    fs.rmSync(repo, {recursive: true, force: true});
  }
});

test('Lulu answers from what the site says today: lulu.txt matches every page and the price catalog', () => {
  const build = require('./lulu-knowledge.cjs');
  assert.equal(read('lulu.txt'), build(), 'lulu.txt is stale: run node scripts/lulu-knowledge.cjs');
  for (const price of ['NT$1,490', 'NT$2,990', 'NT$680']) assert.ok(read('lulu.txt').includes(price), `lulu.txt does not know ${price}`);
});

test('each translated page and its Chinese original list each other, so search engines show the reader\'s language', () => {
  const alternates = html => [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map(m => m[1] + ' ' + m[2]);
  const groups = indexable.filter(page => alternates(read(page)).length > 2);
  assert.ok(groups.some(page => language(page) === 'en'), 'no English page is listed');
  for (const page of groups) {
    const own = alternates(read(page));
    assert.ok(own.includes('x-default ' + site + page.split(path.sep).join('/').replace(/^en\//, '').replace(/(^|\/)index\.html$/, '$1')),
      page + ': x-default is not the Chinese page');
    assert.ok(own.some(line => line.endsWith(' ' + address(page))), page + ' does not list itself');
    for (const line of own) {
      const url = line.split(' ')[1];
      assert.ok(sitemap.has(url), `${page} lists ${url}, which is not in the sitemap`);
      const other = indexable.find(p => address(p) === url);
      assert.deepEqual(alternates(read(other)), own, `${page} and ${other} list different languages`);
    }
  }
});

test('the translated pages are complete and were built from the current Chinese pages', () => {
  const check = spawnSync(process.execPath, [path.join(__dirname, 'i18n.cjs'), '--check'], {encoding: 'utf8'});
  assert.equal(check.status, 0, check.stderr || check.stdout);
});

test('Indexable URLs have one main heading, unique search snippets and a 1200 by 630 preview', () => {
  const titles = new Set(), descriptions = new Set(), previews = new Set();
  for (const page of indexable) {
    const html = read(page);
    assert.equal((main(html).match(/<h1\b/g) || []).length, 1, page);
    const title = meta(html, /<title>([^<]+)<\/title>/);
    const description = meta(html, /<meta name="description" content="([^"]+)"/);
    const url = meta(html, /<meta property="og:image" content="([^"]+)"/);
    assert.ok(title && !titles.has(title), page + ' duplicate title');
    assert.ok(description && !descriptions.has(description), page + ' duplicate description');
    assert.equal(meta(html, /<meta property="og:url" content="([^"]+)"/), address(page), page);
    assert.ok(url.startsWith(site + 'assets/og/'), url);
    const png = fs.readFileSync(path.join(root, url.slice(site.length)));
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)], [1200,630], page);
    if (language(page) === 'zh-Hant') {
      assert.ok(!previews.has(url), page + ' shares its preview with another page');
      previews.add(url);
    }
    titles.add(title);
    descriptions.add(description);
  }
});

test('Readers can reach every indexable page from the homepage by following static links', () => {
  const paths = new Map(indexable.map(page => [address(page), page]));
  const found = new Set([site]);
  for (const url of found) {
    for (const link of links(read(paths.get(url)))) {
      const next = new URL(link, url);
      next.hash = next.search = '';
      if (paths.has(next.href)) found.add(next.href);
    }
  }
  assert.deepEqual([...paths.keys()].filter(url => !found.has(url)), []);
});

test('Translated structured data uses local page IDs and translated breadcrumb destinations when available', () => {
  for (const page of indexable.filter(page => language(page) === 'en')) {
    const nodes = graph(read(page));
    const web = nodes.find(n => n['@type'] === 'WebPage' || n['@type'] === 'CollectionPage');
    assert.equal(web.url, address(page));
    assert.ok(web['@id'].startsWith(address(page) + '#'), page);
    const trail = nodes.find(n => n['@type'] === 'BreadcrumbList');
    for (const stop of trail?.itemListElement ?? []) {
      if (sitemap.has(stop.item.replace(site, site + 'en/'))) assert.fail('Untranslated breadcrumb on ' + page);
    }
  }
});

test('The Chinese site map includes every public guide, tool and service', () => {
  const all = new URL('sitemap/',site);
  const listed = new Set(links(read('sitemap/index.html')).map(href => new URL(href,all).href.split('#')[0]));
  for (const page of indexable.filter(file => language(file) === 'zh-Hant' && file !== 'sitemap/index.html')) {
    assert.ok(listed.has(address(page)), page);
  }
});

test('All discovery links name canonical public pages and the generated knowledge contains no street location', () => {
  const resources = [...read('llms.txt').matchAll(/\]\((https:\/\/[^)]+)\)/g)];
  assert.ok(resources.length > 0);
  for (const [,url] of resources) assert.ok(sitemap.has(url),url);
  for (const file of [...pages,'lulu.txt','llms.txt']) {
    // Reject a Taiwan street plus house number or a romanized numbered street.
    assert.doesNotMatch(read(file), /[市縣][^<>\n]{1,8}[區鄉鎮][^<>\n]{1,15}[路街][^<>\n]{0,12}\d+號|No\.\s*\d+,[^<>\n]{0,56}(?:Rd|St)\./i, file);
  }
});

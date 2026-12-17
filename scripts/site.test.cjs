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

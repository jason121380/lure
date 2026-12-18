#!/usr/bin/env node
// Run this after any change to a page: node scripts/sitemap.cjs
// It rewrites sitemap.xml with one entry for each page that search engines may index, and the day that page
// last changed. Articles and case studies get the same day as dateModified in their structured data.
// A day moves forward only when the page differs from the commit that last wrote the sitemap. The new day is
// today for a change that is not committed, otherwise the day the change was written. A merge on a later day
// therefore changes nothing.
// --check reports what is out of date without changing files. Needs git. No other dependencies.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const root = path.join(__dirname, '..');
const site = 'https://www.lure.com.tw/';
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
// Keep leading spaces: in git's status list, they are part of the first line.
const git = (...args) => execFileSync('git', args, {cwd: root, encoding: 'utf8'}).trimEnd();
const address = file => site + file.replace(/(^|\/)index\.html$/, '$1');
// A page is offered to search engines when it names itself as the address to index and does not opt out.
const indexable = file => {
  const html = read(file);
  return html.includes(`<link rel="canonical" href="${address(file)}">`) && !/<meta name="robots" content="[^"]*noindex/.test(html);
};
// The business is in Taiwan, which stays at UTC+8 all year.
const taipei = seconds => new Date((Number(seconds) + 8 * 3600) * 1000).toISOString().slice(0, 10);

const recorded = new Map([...read('sitemap.xml').matchAll(/<loc>([^<]*)<\/loc>(?:\s*<lastmod>([^<]*)<\/lastmod>)?/g)]
  .map(match => [match[1], match[2]]));
const written = git('log', '-1', '--format=%H', '--', 'sitemap.xml');
const changed = new Set(git('diff', '--name-only', written, '--', '*.html').split('\n'));
// --no-renames: a moved page is listed under its new name, on a line of its own.
const uncommitted = new Set(git('status', '--porcelain', '--no-renames', '--untracked-files=all', '--', '*.html').split('\n').map(line => line.slice(3)));
const touched = file => taipei(uncommitted.has(file) ? Date.now() / 1000 : git('log', '-1', '--format=%at', '--', file));
const later = (a, b) => a > b ? a : b;
const known = [...recorded.keys()];
const rank = url => known.includes(url) ? known.indexOf(url) : known.length;

// Known pages keep their place. New pages follow in alphabetical order.
const entries = fs.readdirSync(root, {recursive: true}).map(file => String(file).split(path.sep).join('/'))
  .filter(file => file.endsWith('.html') && !file.startsWith('.') && indexable(file))
  .map(file => ({file, url: address(file)}))
  .sort((a, b) => rank(a.url) - rank(b.url) || a.url.localeCompare(b.url))
  .map(({file, url}) => {
    const day = recorded.get(url);
    return {file, url, day: !day ? touched(file) : changed.has(file) ? later(day, touched(file)) : day};
  });

const pending = new Map();
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  entries.map(({url, day}) => `  <url>\n    <loc>${url}</loc>\n    <lastmod>${day}</lastmod>\n  </url>\n`).join('') + '</urlset>\n';
if (sitemap !== read('sitemap.xml')) pending.set('sitemap.xml', sitemap);
for (const {file, day} of entries) {
  const html = read(file);
  const dated = html.replace(/("dateModified": )"[^"]*"/, (_, key) => `${key}"${day}"`);
  if (dated !== html) pending.set(file, dated);
}

if (process.argv.includes('--check') && pending.size) {
  console.error('Out of date:', [...pending.keys()].join(', '), '\nRun: node scripts/sitemap.cjs');
  process.exitCode = 1;
} else {
  for (const [file, text] of pending) fs.writeFileSync(path.join(root, file), text);
  console.log('Listed', entries.length, 'pages, updated', pending.size, 'files');
}

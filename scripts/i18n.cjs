#!/usr/bin/env node
// Builds the translated site from the Chinese pages. Chinese (zh-Hant) is the original; nobody edits a page under en/.
//   node scripts/i18n.cjs           write en/…, and the language links in the Chinese pages that have a translation
//   node scripts/i18n.cjs --check   fail when a translation is missing or a written file is out of date
//   node scripts/i18n.cjs --missing write the missing passages to i18n/missing.<lang>.json, for the translator
// A page or script is translated when its dictionary exists: i18n/<lang>/<path>.json, for example
// i18n/en/index.html.json and i18n/en/assets/demo.js.json. A dictionary maps a Chinese passage to its translation.
// Passages: the text of the innermost blocks (a whole <p>, <h2>, <li>, with its <a>, <mark>, <br>), attribute values
// such as alt, aria-label and meta content, the strings in JSON-LD, and the string literals in scripts.
// NT$ amounts in a passage become {NT$1}, {NT$2}… so a price change does not void the translation; the built page
// shows the amount and an approximate amount in the reader's currency (rates in i18n/rates.json).
// No dependencies.
'use strict';
const fs = require('node:fs');
const navigation = require('./navigation.cjs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const site = 'https://www.lure.com.tw/';
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const exists = file => fs.existsSync(path.join(root, file));
// Chinese characters, and the full-width punctuation that only Chinese text uses (。，、：（）「」／).
const CJK = /[\u3400-\u9fff\uf900-\ufaff\u3000-\u303f\uff01-\uff0f\uff1a-\uff20\uff3b-\uff40\uff5b-\uff65]/;

const rates = JSON.parse(read('i18n/rates.json'));
// The languages, in menu order. zh-Hant is the original and keeps its addresses.
const LANGS = [
  {code: 'zh-Hant', dir: '', name: '繁體中文', short: '中文', locale: 'zh_TW'},
  {code: 'en', dir: 'en/', name: 'English', short: 'EN', locale: 'en_US',
    fx: {rate: rates.en.rate, round: rates.en.round, before: ' (about US$', after: ')'}}
];
const foreign = LANGS.filter(lang => lang.dir);
const approx = (fx, value) => fx.before + Math.max(fx.round, Math.round(value * fx.rate / fx.round) * fx.round).toLocaleString('en-US') + fx.after;

// ---------- HTML ----------
const VOID = new Set('area base br col embed hr img input link meta source track wbr'.split(' '));
const RAW = new Set(['script', 'style']);
const INLINE = new Set('a abbr b bdi bdo br cite code data dfn em i kbd mark q s samp small span strong sub sup time u var wbr img button label input select textarea output'.split(' '));

function parse(html) {
  const top = {name: '#root', children: [], attrs: []};
  const stack = [top];
  const tag = /<!--[\s\S]*?-->|<!doctype[^>]*>|<\/([a-zA-Z][\w-]*)\s*>|<([a-zA-Z][\w-]*)((?:\s+[^\s"'>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)\s*(\/?)>/gi;
  let at = 0, m;
  const text = (start, end) => { if (end > start) stack.at(-1).children.push({start, end}); };
  while ((m = tag.exec(html))) {
    text(at, m.index);
    at = tag.lastIndex;
    if (m[0].startsWith('<!')) continue;
    if (m[1]) {
      const name = m[1].toLowerCase();
      const open = stack.at(-1);
      if (open.name !== name) throw new Error(`</${name}> at ${line(html, m.index)} closes <${open.name}>`);
      open.closeStart = m.index; open.end = at; stack.pop();
      continue;
    }
    const name = m[2].toLowerCase();
    const attrs = [];
    const attr = /([^\s"'>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    const base = m.index + 1 + m[2].length;
    let a;
    while ((a = attr.exec(m[3]))) {
      const value = a[2] ?? a[3] ?? a[4];
      if (value === undefined) { attrs.push({name: a[1].toLowerCase()}); continue; }
      const offset = a[0].lastIndexOf(value, a[0].length - (a[2] !== undefined || a[3] !== undefined ? 1 : 0));
      const start = base + a.index + offset;
      attrs.push({name: a[1].toLowerCase(), value, start, end: start + value.length});
    }
    const el = {name, attrs, start: m.index, openEnd: at, children: []};
    stack.at(-1).children.push(el);
    if (RAW.has(name)) {
      const close = html.toLowerCase().indexOf(`</${name}`, at);
      el.children.push({start: at, end: close, raw: true});
      el.closeStart = close; el.end = html.indexOf('>', close) + 1;
      tag.lastIndex = at = el.end;
    } else if (m[4] || VOID.has(name)) el.end = at;
    else stack.push(el);
  }
  text(at, html.length);
  if (stack.length > 1) throw new Error(`<${stack.at(-1).name}> at ${line(html, stack.at(-1).start)} is not closed`);
  return top;
}
const line = (s, i) => 'line ' + (s.slice(0, i).split('\n').length);
const isText = node => !node.name;
const inlineOnly = node => isText(node) || (INLINE.has(node.name) && node.children.every(inlineOnly));

// Where each passage of a page is: {start, end, kind: 'text' | 'attr' | 'json' | 'script'}.
function passages(html) {
  const tree = parse(html);
  const found = [];
  const addText = (start, end) => {
    while (start < end && /\s/.test(html[start])) start++;
    while (end > start && /\s/.test(html[end - 1])) end--;
    if (CJK.test(html.slice(start, end).replace(/<[^>]*>/g, ''))) found.push({start, end, kind: 'text'});
  };
  const flush = run => {
    while (run.length && isText(run[0]) && !html.slice(run[0].start, run[0].end).trim()) run.shift();
    while (run.length && isText(run.at(-1)) && !html.slice(run.at(-1).start, run.at(-1).end).trim()) run.pop();
    if (!run.length) return;
    const bare = run.some(node => isText(node) && html.slice(node.start, node.end).trim());
    if (bare) return addText(run[0].start, run.at(-1).end);
    for (const node of run) if (node.name && !VOID.has(node.name)) flush([...node.children]);
  };
  const walk = el => {
    for (const a of el.attrs) {
      if (a.value && CJK.test(a.value) && !/^(href|src|srcset|action)$/.test(a.name)) found.push({start: a.start, end: a.end, kind: 'attr'});
    }
    if (RAW.has(el.name)) {
      const body = el.children[0];
      const type = (el.attrs.find(a => a.name === 'type') || {}).value || '';
      if (el.name === 'script' && CJK.test(html.slice(body.start, body.end))) {
        found.push({start: body.start, end: body.end, kind: type === 'application/ld+json' ? 'json' : 'script'});
      }
      return;
    }
    let run = [];
    for (const child of el.children) {
      if (inlineOnly(child)) { run.push(child); continue; }
      flush(run); run = [];
      walk(child);
    }
    flush(run);
  };
  for (const child of tree.children) if (child.name) walk(child);
  // Inline elements were not walked, so collect their attributes separately.
  const seen = new Set(found.filter(f => f.kind === 'attr').map(f => f.start));
  const inlineAttrs = [];
  const visit = el => { for (const c of el.children || []) if (c.name) { if (INLINE.has(c.name)) for (const a of c.attrs) if (a.value && CJK.test(a.value) && !/^(href|src|srcset|action)$/.test(a.name) && !seen.has(a.start)) { seen.add(a.start); inlineAttrs.push({start: a.start, end: a.end, kind: 'attr'}); } if (!RAW.has(c.name)) visit(c); } };
  visit(tree);
  // The language menu is written for each language by this script, not translated.
  const menuStart = html.indexOf('<!-- lang -->'), menuEnd = html.indexOf('<!-- /lang -->');
  const inMenu = p => menuStart >= 0 && p.start >= menuStart && p.end <= menuEnd;
  found.splice(0, found.length, ...found.filter(p => !inMenu(p)));
  inlineAttrs.splice(0, inlineAttrs.length, ...inlineAttrs.filter(p => !inMenu(p)));
  // An attribute inside a text passage is translated with that passage.
  const texts = found.filter(f => f.kind === 'text');
  const outside = p => p.kind !== 'attr' || !texts.some(t => p.start >= t.start && p.end <= t.end);
  return {tree, list: [...found, ...inlineAttrs].filter(outside).sort((a, b) => a.start - b.start)};
}

// ---------- keys and prices ----------
const collapse = s => s.replace(/\s+/g, ' ').trim();
function keyOf(text) {
  const amounts = [];
  const key = text.replace(/NT\$([\d,]+)/g, (_, n) => `{NT$${amounts.push(Number(n.replace(/,/g, '')))}}`);
  return {key, amounts};
}
function fill(translation, amounts, fx) {
  return translation.replace(/\{NT\$(\d+)\}/g, (_, i) => {
    const value = amounts[i - 1];
    return 'NT$' + value.toLocaleString('en-US') + (fx ? approx(fx, value) : '');
  });
}
// The translation keeps the original markup: the same tags and placeholders, maybe in another order.
// Compared: tag names, attribute names, and the values that are addresses or code (not the words).
const KEPT = /^(href|src|class|id|type|name|for|role|rel|target|aria-hidden|aria-controls|data-source|data-product)$/;
const tagsOf = s => (s.match(/<[^>]+>|\{(?:NT\$)?\d+\}/g) || []).map(tag => tag.replace(/([\w-]+)(?:="([^"]*)")?/g, (all, name, value) =>
  value === undefined || KEPT.test(name) ? all : name + '=…')).sort().join('\n');

// ---------- JavaScript ----------
const KEYWORDS = new Set('return typeof case do else in of new delete void throw yield await instanceof'.split(' '));
function lexJs(src, i = 0, untilBrace = false) {
  const nodes = [];
  let depth = 0, prev = '';
  const regexOk = () => prev === '' || prev === 'kw' || (prev.length === 1 && !')]'.includes(prev));
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    if (c === '/' && src[i + 1] === '/') { const n = src.indexOf('\n', i); i = n < 0 ? src.length : n; continue; }
    if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i + 2) + 2; continue; }
    if (c === "'" || c === '"') {
      const start = i++;
      while (src[i] !== c) { if (src[i] === '\\') i++; if (src[i] === '\n' || i >= src.length) throw new Error('unclosed string at ' + line(src, start)); i++; }
      nodes.push({type: 'str', start, end: ++i, quote: c}); prev = 'str'; continue;
    }
    if (c === '`') { const t = lexTemplate(src, i); nodes.push(t); i = t.end; prev = 'str'; continue; }
    if (c === '/' && regexOk()) {
      const start = i++;
      let cls = false;
      for (;;) {
        const d = src[i];
        if (d === undefined || d === '\n') throw new Error('unclosed regex at ' + line(src, start));
        if (d === '\\') { i += 2; continue; }
        if (d === '[') cls = true; else if (d === ']') cls = false; else if (d === '/' && !cls) break;
        i++;
      }
      i++; while (/[a-z]/i.test(src[i] || '')) i++;
      prev = 're'; continue;
    }
    if (/[A-Za-z_$\u00c0-\uffff]/.test(c)) {
      const start = i; while (i < src.length && /[\w$\u00c0-\uffff]/.test(src[i])) i++;
      prev = KEYWORDS.has(src.slice(start, i)) ? 'kw' : 'id'; continue;
    }
    if (/\d/.test(c)) { while (/[\w.]/.test(src[i] || '')) i++; prev = 'num'; continue; }
    if (c === '{') { depth++; prev = '{'; i++; continue; }
    if (c === '}') { if (untilBrace && depth === 0) return {end: i, nodes}; depth--; prev = '}'; i++; continue; }
    prev = c; i++;
  }
  if (untilBrace) throw new Error('unclosed ${ in a template');
  return {end: i, nodes};
}
function lexTemplate(src, i) {
  const start = i++;
  const quasis = [], exprs = [];
  let q = i;
  for (;;) {
    const c = src[i];
    if (c === undefined) throw new Error('unclosed template at ' + line(src, start));
    if (c === '\\') { i += 2; continue; }
    if (c === '`') { quasis.push({start: q, end: i}); return {type: 'tpl', start, end: i + 1, quasis, exprs}; }
    if (c === '$' && src[i + 1] === '{') {
      quasis.push({start: q, end: i});
      const r = lexJs(src, i + 2, true);
      exprs.push({start: i + 2, end: r.end, nodes: r.nodes});
      i = q = r.end + 1; continue;
    }
    i++;
  }
}
// Split a string's text at block tags; each piece with Chinese is one passage. Inline tags stay in the passage.
function pieces(flat) {
  const out = [];
  const re = /<\/?([a-zA-Z][\w-]*)[^>]*>/g;
  let at = 0, m;
  const push = (s, e) => {
    let a = s, b = e;
    while (a < b && /\s/.test(flat[a])) a++;
    while (b > a && /\s/.test(flat[b - 1])) b--;
    if (CJK.test(flat.slice(a, b).replace(/<[^>]*>/g, ''))) out.push({start: a, end: b});
  };
  while ((m = re.exec(flat))) {
    if (INLINE.has(m[1].toLowerCase()) && m[1].toLowerCase() !== 'button') continue;
    push(at, m.index); at = re.lastIndex;
  }
  push(at, flat.length);
  // Words in a tag's attributes (aria-label, placeholder, title, alt) are passages of their own,
  // unless the tag is inside a text passage, which is translated whole.
  const attr = /\s(?:aria-label|placeholder|title|alt)="([^"]*)"/g;
  const tags = /<[a-zA-Z][\w-]*[^>]*>/g;
  while ((m = tags.exec(flat))) {
    let a;
    attr.lastIndex = 0;
    while ((a = attr.exec(m[0]))) {
      const start = m.index + a.index + a[0].length - 1 - a[1].length;
      const inside = out.some(p => start >= p.start && start < p.end);
      if (!inside && CJK.test(a[1])) out.push({start, end: start + a[1].length});
    }
  }
  return out.sort((x, y) => x.start - y.start);
}
// Visit every string in a script. onPiece(key) returns the translation or undefined; returns the new source.
function mapJs(src, onPiece, from = 0, to = src.length, nodes = lexJs(src).nodes) {
  let out = '', at = from;
  for (const node of nodes) {
    out += src.slice(at, node.start);
    out += node.type === 'str' ? mapString(src, node, onPiece) : mapTemplate(src, node, onPiece);
    at = node.end;
  }
  return out + src.slice(at, to);
}
function mapString(src, node, onPiece) {
  const body = src.slice(node.start + 1, node.end - 1);
  if (!CJK.test(body)) return src.slice(node.start, node.end);
  return node.quote + replacePieces(body, onPiece, s => s.replace(/(^|[^\\])(?=[\n])/g, '$1').replace(new RegExp(`(?<!\\\\)${node.quote}`, 'g'), '\\' + node.quote)) + node.quote;
}
function mapTemplate(src, node, onPiece) {
  const exprs = node.exprs.map(e => mapJs(src, onPiece, e.start, e.end, e.nodes));
  let flat = '';
  node.quasis.forEach((q, i) => { flat += src.slice(q.start, q.end); if (i < exprs.length) flat += `{${i}}`; });
  const body = CJK.test(flat) ? replacePieces(flat, onPiece, s => s.replace(/(?<!\\)`/g, '\\`').replace(/(?<!\\)\$\{/g, '\\${')) : flat;
  return '`' + body.replace(/\{(\d+)\}/g, (_, i) => '${' + exprs[i] + '}') + '`';
}
function replacePieces(flat, onPiece, escape) {
  let out = '', at = 0;
  for (const p of pieces(flat)) {
    const t = onPiece(flat.slice(p.start, p.end));
    out += flat.slice(at, p.start) + (t === undefined ? flat.slice(p.start, p.end) : escape(t));
    at = p.end;
  }
  return out + flat.slice(at);
}

// ---------- dictionaries ----------
const dictFile = (lang, file) => `i18n/${lang.code}/${file}.json`;
const translated = (lang, file) => exists(dictFile(lang, file));
const loadDict = (lang, file) => JSON.parse(read(dictFile(lang, file)));
const missing = new Map();   // lang → file → [keys]
const used = new Map();      // dict file → Set(keys)
function translator(lang, file) {
  const dict = translated(lang, file) ? loadDict(lang, file) : {};
  const name = dictFile(lang, file);
  if (!used.has(name)) used.set(name, new Set());
  return (raw, opts = {}) => {
    const {key, amounts} = keyOf(opts.collapse ? collapse(raw) : raw);
    used.get(name).add(key);
    const value = dict[key];
    const fx = opts.plain ? null : lang.fx;
    if (value === undefined || value === '') {
      if (!missing.has(lang.code)) missing.set(lang.code, new Map());
      const m = missing.get(lang.code);
      if (!m.has(file)) m.set(file, []);
      if (!m.get(file).includes(key)) m.get(file).push(key);
      return undefined;
    }
    if (opts.markup && tagsOf(value) !== tagsOf(key)) throw new Error(`${name}: the translation of\n  ${key}\nhas other tags or placeholders:\n  ${value}`);
    return fill(value, amounts, fx);
  };
}

// ---------- pages ----------
const pageUrl = (lang, file) => site + lang.dir + file.replace(/(^|\/)index\.html$/, '$1');
const pages = () => fs.readdirSync(root, {recursive: true}).map(f => String(f).split(path.sep).join('/'))
  .filter(f => f.endsWith('.html') && !/^(\.|node_modules|line-webhook|en\/)/.test(f) && !f.includes('/.'));
const languagesOf = file => LANGS.filter(lang => !lang.dir || translated(lang, file));

function alternates(file, indent) {
  const langs = languagesOf(file);
  return langs.map(lang => `${indent}<link rel="alternate" hreflang="${lang.code}" href="${pageUrl(lang, file)}">`).join('\n') +
    `\n${indent}<link rel="alternate" hreflang="x-default" href="${pageUrl(LANGS[0], file)}">`;
}
// The language menu, in the header. Each language is named in itself.
function menu(file, current) {
  const here = path.posix.dirname(current.dir + file);
  const items = languagesOf(file).map(lang => {
    const target = path.posix.relative(here, path.posix.dirname(lang.dir + file)) || '.';
    const href = (target === '.' ? './' : target + '/') + (path.posix.basename(file) === 'index.html' ? '' : path.posix.basename(file));
    return lang === current
      ? `<li><a href="${href}" hreflang="${lang.code}" lang="${lang.code}" aria-current="true">${lang.name}</a></li>`
      : `<li><a href="${href}" hreflang="${lang.code}" lang="${lang.code}">${lang.name}</a></li>`;
  }).join('');
  const label = current.dir ? 'EN · Language' : '中文 · 語言';
  return `<!-- lang --><details class="lang-menu"><summary aria-label="${label}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg><span>${current.short}</span></summary><ul>${items}</ul></details><!-- /lang -->`;
}
// The Chinese page gets the same head links and menu as its translations.
function withLanguageLinks(html, file, lang) {
  const indent = (html.match(/\n([ \t]*)<link rel="canonical"/) || [, '  '])[1];
  html = html.replace(/(?:[ \t]*<link rel="alternate" hreflang="[^"]*" href="[^"]*">\n)+/, '');
  html = html.replace(/(<link rel="canonical" href="[^"]*">\n)/, `$1${alternates(file, indent)}\n`);
  html = html.replace(/<!-- lang -->[\s\S]*?<!-- \/lang -->\n?\s*/, '');
  return html.replace(/(<div class="bar-actions">\n?)(\s*)/, (_, open, space) => `${open}${space}${menu(file, lang)}${space}`);
}

// Rewrite a relative address in a page at lang.dir + file: a page that has a translation stays in the language,
// anything else (assets, untranslated pages) points back at the Chinese file.
function relink(value, file, lang) {
  if (!value || /^(#|[a-z][a-z0-9+.-]*:|\/|\{)/i.test(value)) return value;
  const [, address, rest] = value.match(/^([^?#]*)(.*)$/);
  const fromDir = path.posix.dirname(file);
  const target = path.posix.normalize(path.posix.join(fromDir, address));
  const isPage = address === '' || address.endsWith('/') || address.endsWith('.html');
  const pageFile = address.endsWith('/') || address === '' ? path.posix.join(target, 'index.html') : target;
  const script = /\.js$/.test(address) && translated(lang, target);
  const keep = (isPage && translated(lang, pageFile.replace(/^\.\//, ''))) || script;
  const destination = keep ? lang.dir + target : target;
  let rel = path.posix.relative(path.posix.dirname(lang.dir + file), destination) || '.';
  if (address.endsWith('/') || address === '') rel = rel === '.' ? './' : rel + '/';
  if (address === '' ) rel = rel === './' ? '' : rel;
  return rel + rest;
}

function buildPage(file, lang) {
  const source = navigation.forTranslation(read(file));
  const t = translator(lang, file);
  const {tree, list} = passages(source);
  let out = '', at = 0;
  for (const p of list) {
    out += source.slice(at, p.start);
    const raw = source.slice(p.start, p.end);
    if (p.kind === 'text') out += t(raw, {collapse: true, markup: true}) ?? raw;
    // Meta descriptions, labels and structured data keep the NT$ amount alone (the approximate amount is for readers).
    else if (p.kind === 'attr') out += (t(raw, {collapse: true, plain: true}) ?? raw).replace(/"/g, '&quot;');
    else if (p.kind === 'script') out += mapJs(raw, s => t(s));
    else out += translateJson(raw, t, file, lang);
    at = p.end;
  }
  out += source.slice(at);
  void tree;
  // Addresses, language and head.
  out = out.replace(/(\s(?:href|src|action|poster)=")([^"]*)(")/g, (_, a, v, b) => a + relink(v, file, lang) + b);
  out = out.replace(/(\ssrcset=")([^"]*)(")/g, (_, a, v, b) => a + v.split(',').map(part => part.replace(/^(\s*)(\S+)/, (__, s, u) => s + relink(u, file, lang))).join(',') + b);
  out = out.replace(/<html lang="[^"]*"/, `<html lang="${lang.code}"`);
  out = out.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${pageUrl(lang, file)}$2`);
  out = out.replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${pageUrl(lang, file)}$2`);
  out = out.replace(/(<meta property="og:locale" content=")[^"]*(")/, `$1${lang.locale}$2`);
  out = withLanguageLinks(out, file, lang);
  out = navigation.update(out, file, {
    t: translator(lang, 'navigation'), dir: lang.dir, translated: target => translated(lang, target)
  });
  // English pages fetch Chinese font subsets only when a glyph on the page needs them.
  if (lang.code === 'en') out = out.replace(/^[ \t]*<link rel="preload" href="[^"]*assets\/type\/tc-[^"]*\.woff2"[^>]*>\n/gm, '');
  // Big prices on plan cards (NT$<strong>1,490</strong><small>/month</small>) are not in a passage's text: add the
  // approximate amount after them.
  if (lang.fx) out = out.replace(/NT\$<strong>([\d,]+)<\/strong>(<small>[^<]*<\/small>)?/g, (all, n) =>
    `${all}<small class="fx">${approx(lang.fx, Number(n.replace(/,/g, ''))).trim()}</small>`);
  // Prices built by scripts get the same approximate amount.
  // Plan prices in <strong data-monthly> are big type: move the approximate amount to a small line under them.
  if (lang.fx) out = out.replace(/(<strong data-monthly="\d+">NT\$[\d,]+)( \([^)]*\))(<\/strong>[^<]*)/g, (all, price, fx, rest) =>
    `${price}${rest}<small class="fx">${fx.trim()}</small>`);
  out = out.replace(/(\n[ \t]*)(<script (?:defer )?src="[^"]*assets\/subscriptions\.js")/, `$1<script>window.lureFx=${JSON.stringify(lang.fx)}</script>$1$2`);
  return `<!-- Built by scripts/i18n.cjs from ${file}. Do not edit: change the Chinese page or ${dictFile(lang, file)}. -->\n` + out;
}
function translateJson(raw, t, file, lang) {
  const data = JSON.parse(raw);
  // Keep the site and publisher IDs stable. Each translated WebPage, breadcrumb,
  // FAQ and offer must refer to the URL where that version can actually be read.
  const localized = value => {
    if (!value.startsWith(site) || value === site + '#organization' || value === site + '#website') return value;
    const [, route, tail] = value.slice(site.length).match(/^([^?#]*)(.*)$/);
    const source = route === '' || route.endsWith('/') ? route + 'index.html' : route;
    if (!source.endsWith('.html') || !translated(lang, source)) return value;
    return pageUrl(lang, source) + tail;
  };
  const walk = v => {
    if (typeof v === 'string') return CJK.test(v) ? (t(v, {collapse: true, plain: true}) ?? v) : localized(v);
    if (Array.isArray(v)) return v.map(walk);
    // The organization is the same in every language: its address (url) stays the Chinese home page.
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) =>
      [k, k === 'inLanguage' ? lang.code : k === 'url' && ['Organization', 'WebSite'].includes(v['@type']) ? x : walk(x)]));
    return v;
  };
  return '\n' + JSON.stringify(walk(data), null, 2) + '\n  ';
}
function buildScript(file, lang) {
  const t = translator(lang, file);
  const out = mapJs(read(file), s => t(s));
  return `// Built by scripts/i18n.cjs from ${file}. Do not edit: change ${file} or ${dictFile(lang, file)}.\n` + out;
}
const scriptsOf = html => [...html.matchAll(/<script[^>]*\ssrc="([^"?#]+)/g)].map(m => m[1]).filter(s => !/^[a-z]+:|^\/\//i.test(s));

// ---------- run ----------
const pending = new Map();
const write = (file, text) => { if (!exists(file) || read(file) !== text) pending.set(file, text); };
const expected = new Set();
for (const file of pages()) {
  const langs = languagesOf(file);
  const chinese = navigation.update(read(file), file);
  write(file, langs.length > 1 ? withLanguageLinks(chinese, file, LANGS[0]) : chinese);
  if (langs.length < 2) continue;
  for (const lang of langs.filter(l => l.dir)) {
    const html = buildPage(file, lang);
    expected.add(lang.dir + file);
    write(lang.dir + file, html);
    for (const src of scriptsOf(read(file))) {
      const scriptFile = path.posix.normalize(path.posix.join(path.posix.dirname(file), src));
      if (!exists(scriptFile) || !CJK.test(read(scriptFile))) continue;
      if (!translated(lang, scriptFile)) { translator(lang, scriptFile)('（整個檔案還沒有翻譯）'); continue; }
      expected.add(lang.dir + scriptFile);
      write(lang.dir + scriptFile, buildScript(scriptFile, lang));
    }
  }
}
// Files under a language folder that no page needs any more.
for (const lang of foreign) {
  if (!exists(lang.dir)) continue;
  for (const f of fs.readdirSync(path.join(root, lang.dir), {recursive: true}).map(f => lang.dir + String(f).split(path.sep).join('/'))) {
    if (/\.(html|js)$/.test(f) && !expected.has(f)) pending.set(f, null);
  }
}
const stale = [];
for (const [name, keys] of used) {
  if (!exists(name)) continue;
  for (const key of Object.keys(JSON.parse(read(name)))) if (!keys.has(key)) stale.push(`${name}: ${key.slice(0, 60)}`);
}
const missingCount = [...missing.values()].reduce((n, files) => n + [...files.values()].reduce((m, keys) => m + keys.length, 0), 0);

if (process.argv.includes('--missing')) {
  for (const [code, files] of missing) {
    const out = Object.fromEntries([...files].map(([file, keys]) => [file, Object.fromEntries(keys.map(k => [k, '']))]));
    fs.writeFileSync(path.join(root, `i18n/missing.${code}.json`), JSON.stringify(out, null, 2) + '\n');
    console.log(`i18n/missing.${code}.json:`, [...files].map(([f, k]) => `${f} ${k.length}`).join(', '));
  }
  if (!missingCount) console.log('Nothing is missing.');
} else if (process.argv.includes('--check')) {
  const problems = [];
  if (missingCount) problems.push(`${missingCount} passages have no translation. Run: node scripts/i18n.cjs --missing`);
  if (pending.size) problems.push('Out of date: ' + [...pending.keys()].join(', ') + '\nRun: node scripts/i18n.cjs');
  if (stale.length) problems.push('Translations nothing uses (delete them):\n  ' + stale.join('\n  '));
  if (problems.length) { console.error(problems.join('\n')); process.exitCode = 1; }
  else console.log('Translations are complete and up to date.');
} else {
  for (const [file, text] of pending) {
    if (text === null) { fs.rmSync(path.join(root, file)); continue; }
    fs.mkdirSync(path.dirname(path.join(root, file)), {recursive: true});
    fs.writeFileSync(path.join(root, file), text);
  }
  console.log(`Wrote ${pending.size} files.` + (missingCount ? ` ${missingCount} passages are still in Chinese: node scripts/i18n.cjs --missing` : ''));
  if (stale.length) console.log(`${stale.length} translations are not used any more.`);
}

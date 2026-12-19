// The article hub and the long-form pages are hand-edited. Keep discovery and the reading experience in sync.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const dir = path.join(__dirname, '../blog');
const read = file => fs.readFileSync(path.join(dir, file), 'utf8');
const articles = fs.readdirSync(dir).filter(file => file.endsWith('.html') && file !== 'index.html');
const index = read('index.html');
const schema = (html, type) => JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
  ['@graph'].find(item => item['@type'] === type);
const text = html => html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

test('Readers and search engines find every guide once, in the same order and with the same headline', () => {
  const lists = [...index.matchAll(/<ol class="post-list">([\s\S]*?)<\/ol>/g)];
  const cards = lists.flatMap(list => [...list[1].matchAll(/<a href="([^"]+\.html)"[^>]*>[\s\S]*?<h3[^>]*>(.*?)<\/h3>/g)]);
  assert.deepEqual(cards.map(card => card[1]).sort(), articles);
  const entries = schema(index, 'ItemList');
  assert.equal(entries.numberOfItems, cards.length);
  const posts = cards.map(([, file, title]) => {
    const page = read(file);
    const post = schema(page, 'BlogPosting');
    assert.equal(post.headline, text(page.match(/<h1[^>]*>(.*?)<\/h1>/)[1]), file);
    assert.equal(text(title), post.headline, file);
    return post;
  });
  assert.deepEqual(entries.itemListElement, posts.map((post, i) => ({
    '@type':'ListItem', position:i + 1, name:post.headline, url:post.url
  })));
  assert.deepEqual(schema(index, 'Blog').blogPost, posts.map(post => ({'@id':post['@id']})));
});

test('The topic menu, article contents and recommended reading point to the intended sections and headlines', () => {
  for (const file of ['index.html', ...articles]) {
    const html = read(file);
    const menu = html.match(/<nav [^>]*class="(?:topic-jump|toc)"[^>]*>([\s\S]+?)<\/nav>/)[1];
    const links = [...menu.matchAll(/href="#([^"]+)"/g)];
    assert.ok(links.length, file);
    for (const [, id] of links) assert.equal(html.split(' id="' + id + '"').length, 2, file + '#' + id);
    const next = [...html.matchAll(/<a class="related-link" href="([^"]+)"><span>(.*?)<\/span>/g)];
    for (const [, target, name] of next) {
      assert.notEqual(target, file);
      assert.equal(text(name), schema(read(target), 'BlogPosting').headline, file + ' → ' + target);
    }
  }
});

test('Salons can find all twenty example responses to Google reviews', () => {
  const examples = [...read('google-review-replies.html').matchAll(/<dt>(\d{2})｜[^<]+<\/dt><dd>([^<]+)<\/dd>/g)];
  assert.deepEqual(examples.map(example => Number(example[1])), Array.from({length:20}, (_, i) => i + 1));
  assert.equal(new Set(examples.map(example => example[2])).size, 20);
});

test('Readers can distinguish sample messages from their headings', () => {
  for (const article of articles) {
    assert.doesNotMatch(read(article), /(?:<p>|\n)\s*&gt;\s/, article);
  }
  const templates = read('reduce-no-shows.html').match(/<section id="scripts">([\s\S]*?)<\/section>/)[1];
  assert.equal([...templates.matchAll(/<h3>[^<]+<\/h3>\s*<blockquote>[^<]+<\/blockquote>/g)].length, 3);
});

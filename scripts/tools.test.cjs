// node scripts/tools.test.cjs • Does not need a browser or network.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {tools,render,directory} = require('./tools.cjs');
const {calculators,parseNumber,reply} = require('../assets/tools.js');

const samples = {
  'commission-calculator':['NT$46,000','NT$32,000','NT$14,000'],
  'salon-cost':['NT$905,000','NT$620,000','NT$285,000'],
  'break-even':['120 人次','NT$216,000','5 人次'],
  'no-show-cost':['NT$5,000','5 次','NT$8,000'],
  'roas-calculator':['4 倍','2.5 倍','NT$9,000'],
  'ad-budget':['NT$8,000','100 人','25 人'],
  'ai-roi':['NT$1,000','12.5 小時','NT$3,000']
};

test('Visitors get eight free tools with crawlable instructions and working examples', () => {
  for (const tool of [directory,...tools]) {
    const file = path.join(__dirname,'../tools',tool.slug,'index.html');
    assert.ok(fs.readFileSync(file,'utf8') === render(tool),file+' is out of date. Run node scripts/tools.cjs');
  }
  assert.equal(new Set(tools.map(t => t.slug)).size,8);
  for (const tool of tools) {
    const html = render(tool);
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const app = schema['@graph'].find(node => node['@type'] === 'WebApplication');
    assert.equal(app.name,tool.name);
    assert.equal(app.offers.price,'0');
    assert.ok(html.includes(tool.example));
    if (tool.fields) {
      const values = Object.fromEntries(tool.fields.map(([key,,,value]) => [key,value]));
      assert.deepEqual(calculators[tool.slug](values).numbers,samples[tool.slug],tool.slug);
    }
  }
});

test('Taiwanese number formats work and bad inputs cannot silently become a zero', () => {
  const bounds = {min:0,max:100000,places:2};
  assert.equal(parseNumber('０８，０００．５０',bounds).value,8000.5);
  assert.equal(parseNumber('0',bounds).value,0);
  for (const invalid of ['',' ', '1.001','-3','1e3','3,3','100001','1,000.0.1','3元','Infinity']) {
    assert.ok(parseNumber(invalid,bounds).error,invalid);
  }
  assert.ok(parseNumber('3.5',{...bounds,places:0}).error);
  assert.ok(parseNumber('0',{...bounds,min:1}).error);
});

test('Overheads and ad budgets require enough whole appointments', () => {
  const visits = calculators['break-even']({fixed:120001,ticket:1800,unit:800,days:24});
  assert.deepEqual(visits.numbers,['121 人次','NT$217,800','5.04 人次']);
  assert.equal(calculators['break-even']({fixed:12,ticket:5,unit:5,days:3}).field,'unit');
  assert.deepEqual(calculators['ad-budget']({goal:11,lead:90,conversion:30,attendance:80}).numbers,
    ['NT$4,230','47 人','14 人']);
  assert.deepEqual(calculators['ad-budget']({goal:29,lead:50,conversion:50,attendance:29}).numbers,
    ['NT$10,000','200 人','100 人']);
});

test('A fully rebooked slot creates no loss, overbooking reports a validation error', () => {
  const noShow = calculators['no-show-cost'];
  const full = {missed:3,filled:3,ticket:1300,saved:400};
  assert.equal(noShow(full).numbers[0],'NT$0');
  assert.equal(noShow({...full,filled:4}).field,'filled');
  assert.equal(noShow({...full,saved:1400}).field,'saved');
});

test('The calculator distinguishes low ad revenue, unprofitable sales and negative time savings', () => {
  const roas = calculators['roas-calculator'];
  assert.deepEqual(roas({spend:100,sales:0,variable:100}).numbers,['0 倍','無法回本','−NT$100']);
  assert.deepEqual(roas({spend:100,sales:125,variable:20}).numbers,['1.25 倍','1.25 倍','NT$0']);
  assert.deepEqual(calculators['ai-roi']({count:60,hour:100,before:.9,after:1.1,cost:100}).numbers,
    ['−NT$120','−0.2 小時','−NT$20']);
});

test('Matching rounded ROAS figures do not hide a shortfall in sales', () => {
  const roas = calculators['roas-calculator'];
  const short = roas({spend:30000,sales:99900,variable:70});
  assert.deepEqual(short.numbers,['3.33 倍','約 3.33 倍','−NT$30']);
  assert.match(short.note,/NT\$100,000.*NT\$100。/);
  const even = roas({spend:30000,sales:100000,variable:70});
  assert.deepEqual(even.numbers,['約 3.33 倍','約 3.33 倍','NT$0']);
  assert.match(even.note,/剛好/);
});

test('The time saved by AI can cover its cost exactly even for fractional hours', () => {
  for (const [before,cost] of [[2.4,455],[3.6,845]]) {
    const ai = calculators['ai-roi']({count:100,hour:195,before,after:1,cost});
    assert.equal(ai.numbers[0],'NT$0');
    assert.match(ai.note,/100 筆對話/);
  }
});

test('The review draft invites private follow-up only for relevant scenarios', () => {
  for (const topic of ['wait','price','result','stars']) {
    assert.match(reply(topic,'warm','致電門市'),/致電門市/);
    assert.notEqual(reply(topic,'warm','私訊門市'),reply(topic,'formal','私訊門市'));
  }
  assert.doesNotMatch(reply('thanks','warm','致電門市'),/致電門市/);
});

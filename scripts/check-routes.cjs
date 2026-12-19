// Run against a local Caddy instance, or pass --live after deployment.
// The default check sends the apex Host header locally. --live also tests the registrar's forwarding.
const http = require('node:http');
const https = require('node:https');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const live = process.argv.includes('--live');
const port = Number(process.env.PORT || 4169);
const www = 'https://www.lure.com.tw';
const addresses = [...fs.readFileSync(path.join(__dirname,'../sitemap.xml'),'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
const jobs = [];
function check(route, status, target, apex = false) {
  jobs.push(async () => {
    const host = apex ? 'lure.com.tw' : 'www.lure.com.tw';
    const location = 'https://' + host + route;
    const res = await new Promise((resolve,reject) => {
      const req = (live ? https : http).get(live ? location : 'http://127.0.0.1:' + port + route,
        {headers:{host},timeout:12000},resolve);
      req.on('timeout',() => req.destroy(new Error('timeout'))).on('error',reject);
    });
    let body = '';
    res.setEncoding('utf8');
    for await (const chunk of res) body += chunk;
    assert.equal(res.statusCode,status,location + ' returned ' + res.statusCode);
    if (target) assert.equal(new URL(res.headers.location,location).href,new URL(target,www).href,location);
    if (status === 200) assert.ok(body.includes('<link rel="canonical" href="' + www + route + '">'), location);
  });
}
const query = '?utm_source=check&role=store';
for (const url of addresses) {
  const route = new URL(url).pathname;
  check(route,200);
  if (!route.startsWith('/en/')) check(route + query,301,www + route + query,true);
  if (live) continue;
  if (route.endsWith('/')) {
    if (route !== '/') check(route.slice(0,-1) + query,301,route + query);
    for (const name of ['index','index.html']) check(route + name + query,301,route + query);
  } else if (route.startsWith('/blog/')) check(route.slice(0,-5)+query,301,route+query);
}
for (const [from,to] of [['/services/','/marketing/'],['/service-plans.html','/pricing/'],['/index.html','/'],['/ai','/ai/'],['/blog/meta-google-ads','/blog/meta-google-ads.html']]) check(from+query,301,to+query);
for (const url of addresses.filter(url => !url.includes('/en/') && !addresses.includes(url.replace(www,www+'/en'))).slice(0,3)) {
  const route = new URL(url).pathname;
  check('/en'+route+query,302,route+query);
}
check('/no-such-page-example/',404);
if (!live) for (const route of ['/README.md','/Caddyfile','/scripts/home.cjs','/i18n/rates.json','/line-webhook/package.json']) check(route,404);

async function run() {
  let next = 0, failures = 0;
  async function worker() {
    while (next < jobs.length) {
      try { await jobs[next++](); }
      catch (e) { failures++; console.error(e.message); }
    }
  }
  await Promise.all(Array.from({length:4},worker));
  console.log(jobs.length - failures, 'of', jobs.length, 'route checks passed');
  if (failures) process.exitCode = 1;
}
run();

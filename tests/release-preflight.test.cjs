'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.join(__dirname, '..');
const pages = ["index.html","info.html","agb.html","datenschutz.html"];
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
for (const file of pages) {
  const html = read(file);
  const csp = html.match(/<meta\b[^>]*http-equiv="Content-Security-Policy"[^>]*content="([^"]*)"[^>]*>/i);
  assert.ok(csp, file + ': baseline browser policy missing');
  assert.match(csp[1], /base-uri 'none'/, file);
  assert.match(csp[1], /object-src 'none'/, file);
  assert.match(html, /<meta\s+name="referrer"\s+content="strict-origin-when-cross-origin">/i, file);
  assert.doesNotMatch(html, /<(?:base|object|embed)\b/i, file);
  assert.ok(csp.index < html.search(/<(?:script|link)\b/i) || html.search(/<(?:script|link)\b/i)<0, file + ': policy must precede dependencies');
}
const index = read('index.html');
const info = read('info.html');
for(const [file, html] of [['index.html', index],['info.html', info]]) {
  assert.match(html, /name="robots"\s+content="noindex,nofollow"/i, file + ': preview must remain noindex');
}
const dependencies = new Set([...index.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)].map(m=>m[1]).filter(x=>!/^https?:|^\/\//i.test(x)).map(x=>x.split(/[?#]/)[0]));
assert.ok(dependencies.size > 0);
for(const dependency of dependencies){
  const resolved=path.resolve(root,dependency);
  assert.ok(resolved.startsWith(root+path.sep), 'Dependency outside app tree');
  assert.ok(fs.existsSync(resolved) && fs.statSync(resolved).isFile(), 'Missing local dependency: '+dependency);
  assert.doesNotMatch(dependency,/^(?:review|tests|docs|supabase|operator-staging|account-stage|community-staging|reports-staging|invite-test)\//i,'Non-release directory directly linked');
}
const config = read('cloud-config.js');
assert.doesNotMatch(config,/sb_secret_[\w-]{15,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,'Non-public key shape in browser config');
assert.match(index,/registration-release-gate\.js/,'Preview release gate not included');
console.log('Preview preflight passed: ' + pages.length + ' HTML policies, ' + dependencies.size + ' direct local dependencies and static release safeguards.');

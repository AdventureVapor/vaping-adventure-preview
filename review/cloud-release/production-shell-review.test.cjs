/* NOT a production build. Smoke-test a proposed shell merge at a virtual production
 * URL. No network request is continued, no cloud login or real data is used. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),prod=fs.readFileSync(path.join(root,'production/index.html'),'utf8'),preview=fs.readFileSync(path.join(root,'index.html'),'utf8');
const gitBlob=s=>crypto.createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
assert.equal(gitBlob(prod),'2ad14566482a68113305d2e5f0665dc466722009','production shell must be pinned for the review');
const verification=prod.match(/<meta name="google-site-verification"[^>]+>/)?.[0];assert.ok(verification);
let shell=preview.replace('<head>','<head>\n  '+verification)
 .replace(/<link\b[^>]*href="app-overview-counter\.css[^"\n]*"[^>]*>/g,'')
 .replace(/<script\b[^>]*src="app-overview-counter\.js[^"\n]*"[^>]*><\/script>/g,'');
assert.ok(shell.includes(verification));assert.match(shell,/<meta name="robots" content="noindex,nofollow">/);
assert.ok(!/app-overview-counter\.(?:css|js)/.test(shell));assert.ok(shell.includes('registration-release-gate.js'));
const refs=[...shell.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"?#]+)(?:[^"\n]*)"/g)].map(m=>m[1]);
for(const r of refs)assert.ok(fs.existsSync(path.join(root,r)),'missing direct dependency '+r);
console.log('PASS shell invariants; '+refs.length+' direct dependencies exist (cloud and legal changes still required)');
(async()=>{
 const origin='https://adventurevapor.github.io/vaping-adventure/';
 const browser=await chromium.launch({executablePath:process.env.MVA_CHROMIUM||undefined});
 try{
 const page=await browser.newPage({viewport:{width:1365,height:900},serviceWorkers:'block'});const errors=[],attempts=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async r=>{
  const u=r.request().url();if(!u.startsWith(origin)){if(u.includes('supabase.co'))attempts.push('blocked cloud request');return r.abort()}
  const file=decodeURIComponent(new URL(u).pathname.slice(new URL(origin).pathname.length))||'index.html';if(file==='index.html')return r.fulfill({contentType:'text/html',body:shell});
  const target=path.resolve(root,file);if(!target.startsWith(root+path.sep))return r.abort();
  try{return await r.fulfill({path:target})}catch{return r.abort()}
 });
 await page.goto(origin);await page.waitForFunction(()=>typeof go==='function'&&document.querySelector('#view')?.children.length>0);
 assert.equal(await page.evaluate(()=>typeof window.MVAAppOverviewCounter), 'undefined');
 assert.equal(await page.evaluate(()=>MVA_COMMUNITY_LIVE_ENABLED),false,'production community must not be implicitly enabled');
 assert.equal(await page.evaluate(()=>isPreviewRuntimeAccount({app_metadata:{mva_preview_runtime:true,mva_legacy_writes_blocked:true}})),false,'known production gate blocker must remain visible');
 await page.locator('button.nav[data-page="controlledVaping"]').click();
 for(let n=1;n<=12;n++){await page.locator('#view [data-page="cvStep'+n+'"]').click();assert.ok(await page.locator('#cv-step-print').isVisible(),'missing step '+n+' print');await page.evaluate(()=>go('controlledVaping'))}
 await page.locator('button.nav[data-page="learn"]').click();assert.ok(await page.locator('#view img[src*="mva-education-logo"]').count()>0);
 await page.evaluate(()=>go('backup'));await page.locator('[data-action="cloud-signup"]').click();await page.locator('#modal-root .modal').waitFor({state:'visible'});assert.equal(await page.locator('#reg-preview-form').count(),0);
 assert.deepEqual(errors,[]);assert.deepEqual(attempts,[]);
 console.log('PASS virtual production shell: local boot, community disabled, group gate blocked, 12 print buttons, education logo and registration notice; zero cloud requests');
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});

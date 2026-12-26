const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.MVA_CHROMIUM||undefined});
 const page=await browser.newPage({viewport:{width:1365,height:900}});
 await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8080/')?r.continue():r.abort());
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  if(localStorage.getItem('__mva_cv10_seeded'))return;
  localStorage.setItem('__mva_cv10_seeded','1');
  localStorage.setItem('mva_alpha12',JSON.stringify({entries:[],devices:[{name:'Test device',category:'vaporizer'}],strains:[],photos:[],game:{xp:0,coins:0,quests:[],courses:{}},controlledVaping:{step9Stressors:{everyday:'Keep other step'},step11Social:{situations:'Keep another step'}}}));
 });
 const open=async()=>{await page.locator('button.nav[data-page="controlledVaping"]').click();await page.locator('#view [data-page="cvStep10"]').click();await page.waitForSelector('#cv10-step');};
 const field=k=>page.locator('[data-cv10-field="'+k+'"]');
 const choice=(k,v)=>page.locator('[data-cv10-choice="'+k+'"][value="'+v+'"]');
 const sample='Synthetic <script>alert(1)</script>\n<&> test only';
 try{
  await page.goto('http://127.0.0.1:8080/index.html');await open();
  assert.equal(await page.locator('[data-cv10-area]').count(),10);
  assert.equal(await page.locator('.cv10-plan tbody tr').count(),30);
  assert.equal(await page.locator('[data-cv10-field]').count(),104);
  assert.equal(await page.locator('[data-cv10-choice]:checked').count(),0);
  assert.match(await page.locator('#cv10-step').innerText(),/Tabelle folgt noch/);
  await field('ideas').fill(sample);await field('health-burden').fill('Synthetic burden');
  await choice('health','yes').check();await choice('health','no').check();
  assert.equal(await choice('health','yes').isChecked(),false);
  await choice('health','no').uncheck();
  assert.equal(await page.locator('[data-cv10-choice="health"]:checked').count(),0);
  await choice('health','yes').check();
  await field('health-row-0-action').fill('Action');await field('health-row-0-support').fill('Support');await field('health-row-0-firstStep').fill('First');
  await field('custom3-name').fill('Synthetic name');await field('custom3-row-2-firstStep').fill('Synthetic last step');await choice('custom3','no').check();
  await page.locator('#cv10-save').click();
  await page.waitForFunction(async()=>{
   const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('mva_local_store',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
   try{return await new Promise((resolve,reject)=>{const r=db.transaction('snapshots','readonly').objectStore('snapshots').get('current');r.onsuccess=()=>resolve(JSON.parse(r.result)?.controlledVaping?.step10StressReduction?.areas?.custom3?.change==='no');r.onerror=()=>reject(r.error)})}finally{db.close()}
  });
  const state=await page.evaluate(async()=>{
   const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('mva_local_store',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
   try{return await new Promise((resolve,reject)=>{const r=db.transaction('snapshots','readonly').objectStore('snapshots').get('current');r.onsuccess=()=>resolve(JSON.parse(r.result));r.onerror=()=>reject(r.error)})}finally{db.close()}
  });
  assert.equal(state.controlledVaping.step9Stressors.everyday,'Keep other step');
  assert.equal(state.controlledVaping.step11Social.situations,'Keep another step');
  assert.equal(state.controlledVaping.step10StressReduction.ideas,sample);
  assert.deepEqual(state.controlledVaping.step10StressReduction.areas.health.rows[0],{action:'Action',support:'Support',firstStep:'First'});
  await page.reload();await open();
  assert.equal(await field('ideas').inputValue(),sample);assert.equal(await field('custom3-name').inputValue(),'Synthetic name');assert.equal(await choice('custom3','no').isChecked(),true);
  assert.equal(await page.locator('#cv10-step script').count(),0);
  for(const [lang,title] of [['en','Ways to reduce stressors'],['fr','Moyens de réduire les sources de stress']]){
   await page.evaluate(l=>{window.MVA_LOCALES.setLanguage(l);render()},lang);
   assert.match(await page.locator('#cv10-step').innerText(),new RegExp(title));
   assert.equal(await field('ideas').inputValue(),sample);
   assert.equal(await choice('health','yes').isChecked(),true);
  }
  for(const w of [390,768,1365]){
   await page.setViewportSize({width:w,height:900});
   const layout=await page.locator('#cv10-step').evaluate(el=>({overflow:el.scrollWidth-el.clientWidth,equal:[...el.querySelectorAll('.cv10-plan')].every(t=>{const widths=[...t.querySelectorAll('th')].map(th=>th.getBoundingClientRect().width);return Math.max(...widths)-Math.min(...widths)<2&&t.scrollWidth<=t.clientWidth+1}),burden:[...el.querySelectorAll('.cv10-top')].every(t=>t.firstElementChild.clientWidth>t.lastElementChild.clientWidth)}));
   assert.ok(layout.overflow<=1&&layout.equal&&layout.burden,JSON.stringify({w,layout}));
  }
  await field('ideas').fill('Unsaved print text');
  await page.evaluate(()=>{window.print=()=>{}});
  await page.locator('#cv-step-print').click();
  assert.match(await page.locator('#mva-step-print').textContent(),/Unsaved print text/);
  assert.match(await page.locator('#mva-step-print').textContent(),/Synthetic last step/);
  assert.equal(await page.locator('#mva-step-print :is(input,textarea,button,script)').count(),0);
  assert.equal(await page.locator('#mva-step-print table').count(),10);
  await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
  assert.equal(await page.locator('#mva-step-print').count(),0);
  assert.deepEqual(errors,[]);
  console.log('Step 10: 10 areas, 30 equal-width action rows, exclusive optional choices, persistence, language switching, print, responsive layout passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});

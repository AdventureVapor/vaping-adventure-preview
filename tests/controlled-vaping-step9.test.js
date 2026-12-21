const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.MVA_CHROMIUM||undefined});
 const page=await browser.newPage({viewport:{width:1365,height:900}});
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 // Test data, never a real account or a connection to any live cloud service.
 await page.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:8080/')?route.continue():route.abort());
 await page.addInitScript(()=>{
  if(localStorage.getItem('__mva_cv9_seeded'))return;
  localStorage.setItem('__mva_cv9_seeded','1');
  localStorage.setItem('mva_alpha12',JSON.stringify({entries:[],devices:[{name:'Test device',category:'vaporizer'}],strains:[],photos:[],game:{xp:0,coins:0,quests:[],courses:{}},controlledVaping:{step8CustomActivities:['Keep earlier activity','','',''],step11Social:{situations:'Keep another step'}}}));
 });
 const snapshot=()=>page.evaluate(async()=>{
  const database=await new Promise((resolve,reject)=>{const request=indexedDB.open('mva_local_store',1);request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});
  try{return await new Promise((resolve,reject)=>{const tx=database.transaction('snapshots','readonly');const request=tx.objectStore('snapshots').get('current');request.onsuccess=()=>resolve(JSON.parse(request.result));request.onerror=()=>reject(request.error);});}finally{database.close();}
 });
 const openStep=async()=>{
  await page.locator('button.nav[data-page="controlledVaping"]').click();
  await page.locator('#view [data-page="cvStep9"]').click();
  await page.waitForSelector('#cv9-step');
 };
 try{
  await page.goto('http://127.0.0.1:8080/index.html');
  await openStep();
  assert.equal(await page.locator('[data-cv9-area]').count(),7);
  assert.equal(await page.locator('[data-cv9-rating]').count(),35);
  assert.equal(await page.locator('[data-cv9-rating]:checked').count(),0);
  assert.equal(await page.locator('[data-cv9-field]').count(),14);
  assert.equal(await page.locator('.cv9-tips li').count(),4);
  assert.match(await page.locator('#cv9-step').innerText(),/9\.1.*Alles, was mich im Alltag belastet/);
  // Input, exclusive radio groups, clearing a rating, and safe rendering.
  const sensitiveTest='Synthetic <script>alert(1)</script>\n<&> test only';
  await page.locator('[data-cv9-field="everyday"]').fill(sensitiveTest);
  await page.locator('[data-cv9-rating="health"][value="1"]').check();
  await page.locator('[data-cv9-rating="health"][value="5"]').check();
  assert.equal(await page.locator('[data-cv9-rating="health"]:checked').count(),1);
  await page.locator('[data-cv9-rating="housing"][value="2"]').check();
  await page.locator('[data-cv9-reset="housing"]').click();
  assert.equal(await page.locator('[data-cv9-rating="housing"]:checked').count(),0);
  await page.locator('[data-cv9-field="area-health"]').fill('Synthetic health note');
  await page.locator('[data-cv9-field="main"]').fill('Synthetic main concern');
  for(let i=0;i<5;i++)await page.locator('[data-cv9-field="cause-'+i+'"]').fill('Cause '+(i+1));
  await page.locator('#cv9-save').click();
  await page.waitForFunction(async()=>{
   const database=await new Promise((resolve,reject)=>{const request=indexedDB.open('mva_local_store',1);request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});
   try{return await new Promise((resolve,reject)=>{const tx=database.transaction('snapshots','readonly');const request=tx.objectStore('snapshots').get('current');request.onsuccess=()=>resolve(JSON.parse(request.result)?.controlledVaping?.step9Stressors?.areas?.health?.rating==='5');request.onerror=()=>reject(request.error);});}finally{database.close();}
  });
  const state=await snapshot(), saved=state.controlledVaping.step9Stressors;
  assert.equal(saved.everyday,sensitiveTest);
  assert.equal(saved.areas.health.notes,'Synthetic health note');
  assert.equal(saved.areas.housing.rating,'');
  assert.equal(saved.causes[4],'Cause 5');
  assert.equal(state.controlledVaping.step8CustomActivities[0],'Keep earlier activity');
  assert.equal(state.controlledVaping.step11Social.situations,'Keep another step');
  await page.reload();await openStep();
  assert.equal(await page.locator('[data-cv9-field="everyday"]').inputValue(),sensitiveTest);
  assert.equal(await page.locator('[data-cv9-rating="health"][value="5"]').isChecked(),true);
  assert.equal(await page.locator('#cv9-step script').count(),0);
  // Print captures current form data as text and removes its transient report afterward.
  await page.evaluate(()=>{window.print=()=>{};});
  await page.locator('#cv9-print').click();
  assert.equal(await page.locator('#mva-cv9-print-report script').count(),0);
  assert.equal(await page.locator('#mva-cv9-print-report .cv9-print-value').first().textContent(),sensitiveTest);
  await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
  assert.equal(await page.locator('#mva-cv9-print-report').count(),0);
  // Language changes keep the same language-independent saved keys and all content.
  for(const [language,heading] of [['en','Checklist: everyday stressors'],['fr','Liste de contrôle : sources de stress au quotidien']]){
   await page.evaluate(lang=>{window.MVA_LOCALES.setLanguage(lang);render();},language);
   assert.ok((await page.locator('#cv9-step').innerText()).includes(heading));
   assert.equal(await page.locator('[data-cv9-field="everyday"]').inputValue(),sensitiveTest);
   assert.equal(await page.locator('[data-cv9-rating="health"][value="5"]').isChecked(),true);
  }
  for(const width of [390,768,1365]){
   await page.setViewportSize({width,height:900});
   const layout=await page.locator('#cv9-step').evaluate(el=>({width:el.clientWidth,scroll:el.scrollWidth,scale:Array.from(el.querySelectorAll('.cv9-scale')).every(s=>s.scrollWidth<=s.clientWidth+1)}));
   assert.ok(layout.scroll<=layout.width+1&&layout.scale,`Layout overflow at ${width}px: ${JSON.stringify(layout)}`);
  }
  assert.deepEqual(errors,[]);
  console.log('Step 9: content, 7 optional scales, save/reload, other-step preservation, safe text, printing, DE/EN/FR and 390/768/1365 px passed.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});

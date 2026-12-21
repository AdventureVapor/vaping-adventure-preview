const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.MVA_CHROMIUM||undefined});
 const page=await browser.newPage({viewport:{width:1365,height:900}});
 const errors=[],external=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{if(r.request().url().startsWith('http://127.0.0.1:8080/'))return r.continue();external.push(r.request().url());return r.abort()});
 await page.addInitScript(()=>{
  if(localStorage.getItem('__pr_seed'))return;
  localStorage.setItem('__pr_seed','1');localStorage.setItem('mva_alpha12',JSON.stringify({entries:[],devices:[{name:'Test device',category:'vaporizer'}],strains:[],photos:[],game:{xp:7,coins:3,quests:[],courses:{}},settings:{vapingCategories:{vaporizer:true}}}));
 });
 const view=page.locator('.private-reports'), btn=name=>view.getByRole('button',{name,exact:true});
 const snapshot=()=>page.evaluate(async()=>{
  const d=await new Promise((ok,no)=>{const r=indexedDB.open('mva_local_store',1);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
  try{return await new Promise((ok,no)=>{const r=d.transaction('snapshots','readonly').objectStore('snapshots').get('current');r.onsuccess=()=>ok(JSON.parse(r.result));r.onerror=()=>no(r.error)})}finally{d.close()}
 });
 try{
  await page.goto('http://127.0.0.1:8080/index.html?page=privateReports');
  await view.getByRole('heading',{name:'Erfahrungsberichte',exact:true}).waitFor();
  assert.match(await view.innerText(),/Lokale Daten sind nicht verschlüsselt/);
  const title='Synthetic private title',body='Synthetic sensitive data: Datum Daten Geräte <script>alert(1)</script>\nOnly a test.';
  await btn('Neuer Bericht').click();
  await view.getByLabel('Titel',{exact:true}).fill(title);
  await view.getByLabel('Meine Erfahrung',{exact:true}).fill(body);
  await btn('Privat speichern').click();
  await view.getByText('Privat gespeichert.',{exact:true}).waitFor();
  const original=await snapshot(),report=original.settings.privateExperienceReports[0];
  assert.equal(report.body,body);assert.equal(original.game.xp,7);
  assert.equal(original.settings.vapingCategories.vaporizer,true);
  assert.equal(await view.locator('script').count(),0);
  await page.reload();await view.getByText(title,{exact:true}).waitFor();
  await btn('Veröffentlichung vorbereiten').click();
  assert.equal(await view.getByRole('checkbox').isChecked(),false);
  assert.match(await view.innerText(),/Veröffentliche keine Namen/);
  await view.getByLabel('Text der Kopie',{exact:true}).fill('Fictional publication copy only');
  await view.getByRole('checkbox').check();
  await view.getByText('Kopie geprüft; noch nicht veröffentlicht.',{exact:true}).waitFor();
  await view.getByLabel('Titel der Kopie',{exact:true}).fill('Edited copy');
  assert.equal(await view.getByRole('checkbox').isChecked(),false);
  assert.deepEqual((await snapshot()).settings.privateExperienceReports,[report]);
  assert.ok(!external.some(u=>u.includes('/rest/v1/rpc/mva_reports')));
  await btn('Abbrechen').click();
  assert.equal(await view.locator('.pr-body').textContent(),body);
  await btn('Bearbeiten').click();await view.getByLabel('Titel',{exact:true}).fill('Edited original');await btn('Privat speichern').click();
  await view.getByText('Privat gespeichert.',{exact:true}).waitFor();
  // Verify original data group reconstruction and real application encryption with ephemeral test key only.
  const verified=await page.evaluate(async()=>{
   const before=JSON.parse(JSON.stringify(db)),groups=window.MVACloudMigrationCodec.split(before);
   const rejoined=window.MVACloudMigrationCodec.join(groups);
   const priorKey=cloudKey,priorSalt=cloudSalt,priorEnvelope=cloudEnvelope,priorPassword=cloudPassword;
   try{
    cloudSalt=crypto.getRandomValues(new Uint8Array(16));cloudPassword='synthetic-test-secret';
    cloudKey=await deriveCloudKey(cloudPassword,cloudSalt);cloudEnvelope=null;
    const encrypted=await encryptCloud(rejoined);
    const plain=await decryptCloud(encrypted);
    return {match:plain.settings.privateExperienceReports[0].title==='Edited original',unexposed:!JSON.stringify(encrypted).includes('Edited original'),keys:Object.keys(groups).length,backup:validBackup(before),invalidBackup:validBackup({...before,settings:{privateExperienceReports:[{id:'bad'}]}})};
   }finally{cloudKey=priorKey;cloudSalt=priorSalt;cloudEnvelope=priorEnvelope;cloudPassword=priorPassword}
  });
  assert.deepEqual(verified,{match:true,unexposed:true,keys:7,backup:true,invalidBackup:false});
  // Simulate a different in-memory account and render, then restore original local context.
  await page.evaluate(()=>{window.__prTestOriginal=db;db=emptyDb();render()});
  await view.getByText('Du hast noch keine privaten Erfahrungsberichte.',{exact:true}).waitFor();
  assert.equal(await view.getByText('Edited original',{exact:true}).count(),0);
  await page.evaluate(()=>{db=window.__prTestOriginal;delete window.__prTestOriginal;render()});
  await view.getByText('Edited original',{exact:true}).waitFor();
  for(const [lang,heading] of [['en','Experience reports'],['fr','Témoignages'],['de','Erfahrungsberichte']]){
   await page.evaluate(l=>{window.MVA_LOCALES.setLanguage(l);render()},lang);
   await view.getByRole('heading',{name:heading,exact:true}).waitFor();
  }
  await page.setViewportSize({width:390,height:844});
  assert.ok(await view.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'mobile layout overflow');
  await btn('Veröffentlichung vorbereiten').click();
  assert.ok(await view.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'mobile preview overflow');
  await btn('Abbrechen').click();
  page.once('dialog',d=>d.accept());await btn('Löschen').click();
  await view.getByText('Bericht gelöscht.',{exact:true}).waitFor();
  assert.deepEqual((await snapshot()).settings.privateExperienceReports,[]);
  assert.deepEqual(errors,[]);
  console.log('Private reports CRUD, reload, local persistence, isolated encrypted snapshot, group codec, backup validation, account isolation simulation, consent reset, non-transmission, safe text, DE/EN/FR and mobile passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});

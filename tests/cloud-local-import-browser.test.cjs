/* Targeted browser rehearsal, in entirely disposable Playwright contexts on
 * localhost. Only synthetic packages from the test fixture; external HTTP is
 * blocked before navigation. Never point this test at a deployed user app. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {makePortableFixtures}=require('./cloud-offline-recovery.test.cjs');
const base='http://127.0.0.1:8080';
const asFile=(name,value)=>({name,mimeType:'application/json',buffer:Buffer.from(typeof value==='string'?value:JSON.stringify(value))});
const clone=x=>JSON.parse(JSON.stringify(x));
const initial={entries:[{id:'original',date:'2026-12-24',time:'09:00',category:'vaporizer'}],devices:[{name:'original',category:'vaporizer'}],strains:[],photos:[],game:{xp:2,coins:0,quests:[],courses:{}}};
function checkSnapshot(saved,expected){
 assert.deepEqual(saved.entries.map(e=>e.id),expected.entries.map(e=>e.id));
 assert.deepEqual(saved.photos,expected.photos||expected.Fotos);
 assert.equal(saved.devices[0].photo,expected.devices[0].photo);
 assert.equal(saved.devices[0].manualData,expected.devices[0].manualData);
 assert.equal(saved.game.xp,expected.game.xp);
 assert.ok(!Object.hasOwn(saved,'Fotos'));
}
(async()=>{
 const fixture=await makePortableFixtures();
 const browser=await chromium.launch({headless:true,executablePath:process.env.MVA_CHROMIUM||undefined});
 const isolated=async()=>{
  const context=await browser.newContext({acceptDownloads:true,viewport:{width:1365,height:900},serviceWorkers:'block'});
  const blockedCloud=[];
  await context.route('**/*',async route=>{
   const url=route.request().url();
   if(url.startsWith(base+'/')||url.startsWith('blob:')||url.startsWith('data:'))return route.continue();
   if(/supabase\.co|\/auth\/v1\/|\/rest\/v1\//i.test(url))blockedCloud.push(url);
   return route.abort();
  });
  return {context,blockedCloud};
 };
 try{
  // End-to-end test of the new review page with browser networking disabled.
  const review=await isolated(),p=await review.context.newPage();const reviewErrors=[];
  p.on('pageerror',e=>reviewErrors.push(e.message));
  await p.goto(base+'/review/cloud-release/recovery-check.html');
  await p.waitForFunction(()=>typeof window.MVADoubleExport?.verifyOfflineRecovery==='function');
  await review.context.setOffline(true);
  await p.locator('#legacy').setInputFiles(asFile('fixture-legacy.mva-backup',fixture.encryptedPackage));
  await p.locator('#groups').setInputFiles(asFile('fixture-groups.mva-backup',fixture.groupPackage));
  await p.locator('#pass').fill('synthetic-backup-passphrase-only');
  await p.locator('#original-password').fill('synthetic-original-password-only');
  await p.locator('#start').click();
  await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('Datengruppen: 7/7.'),{},{timeout:30000});
  assert.equal(await p.locator('#pass').inputValue(),'');
  assert.equal(await p.locator('#original-password').inputValue(),'');
  assert.match(await p.locator('#status').innerText(),/Medienwerte Legacy\/Gruppen: 3\/4/);
  assert.deepEqual(reviewErrors,[]);assert.deepEqual(review.blockedCloud,[]);
  await review.context.close();

  // Actual normal Preview app, local storage only. No account/session.
  const test=await isolated(),page=await test.context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(seed=>{
   if(!localStorage.getItem('mva_import_fixture_seed')){
    localStorage.setItem('mva_alpha12',JSON.stringify(seed));
    localStorage.setItem('mva_login_animation','false');
    localStorage.setItem('mva_import_fixture_seed','1');
   }
  },initial);
  let accepts=true,dialogs=0,downloads=0;
  page.on('dialog',async dialog=>{dialogs++;await (accepts?dialog.accept():dialog.dismiss())});
  page.on('download',()=>downloads++);
  const backupPage=async()=>{await page.locator('button.nav[data-page="backup"]').click();await page.waitForSelector('#json-file',{state:'attached'})};
  const getLocal=()=>page.evaluate(async()=>{await localSaveQueue;return await loadLocalSnapshot()});
  const getMode=()=>page.evaluate(()=>storageMode);
  const waitSaved=async expected=>{
   await page.waitForFunction(async ({ids,photos})=>{
    const v=await loadLocalSnapshot();
    return v&&JSON.stringify(v.entries.map(e=>e.id))===JSON.stringify(ids)&&v.photos.length===photos;
   },{ids:expected.entries.map(e=>e.id),photos:(expected.photos||expected.Fotos).length},{timeout:30000});
   checkSnapshot(await getLocal(),expected);
  };
  await page.goto(base+'/index.html');await page.waitForFunction(()=>typeof loadLocalSnapshot==='function'&&Boolean(document.querySelector('#view')?.firstElementChild));
  await page.evaluate(async()=>{await localSaveQueue});await backupPage();assert.equal(await getMode(),'local');
  const before=await getLocal();assert.deepEqual(before.entries.map(e=>e.id),['original']);
  async function importSuccess(expected){
   const event=page.waitForEvent('download');
   await page.locator('#json-file').setInputFiles(asFile('synthetic.json',expected));
   const file=await event;assert.equal(file.suggestedFilename(),'my-vaping-adventure-before-restore.json');
   const safety=JSON.parse(fs.readFileSync(await file.path(),'utf8'));
   await waitSaved(expected);assert.equal(await getMode(),'local');
   return safety;
  }
  let safety=await importSuccess(fixture.groups);assert.deepEqual(safety.entries.map(x=>x.id),['original']);
  safety=await importSuccess(fixture.legacy);checkSnapshot(safety,fixture.groups);
  // Persisted photos and PDF contents must survive a complete app reload.
  await page.reload();await page.waitForFunction(()=>typeof loadLocalSnapshot==='function'&&Boolean(document.querySelector('#view')?.firstElementChild));
  await page.evaluate(async()=>{await localSaveQueue});await backupPage();await waitSaved(fixture.legacy);
  const stable=await getLocal(),n=dialogs,d=downloads;
  const reject=async(value,message)=>{
   await page.locator('#json-file').setInputFiles(asFile('invalid.json',value));
   await page.waitForFunction(m=>document.querySelector('.toast-persistent .toast-message')?.textContent.includes(m),message);
   assert.deepEqual(await getLocal(),stable);assert.equal(dialogs,n);assert.equal(downloads,d);
   await page.locator('.toast-persistent .toast-close').click();
  };
  await reject({...fixture.legacy,photos:[]},'Fotogruppen');
  await reject(fixture.encryptedPackage,'Ungültige Backup-Struktur');
  accepts=false;
  await page.locator('#json-file').setInputFiles(asFile('cancel.json',fixture.groups));
  await page.waitForFunction(()=>document.querySelector('#json-file')?.value==='');
  assert.equal(dialogs,n+1);assert.equal(downloads,d);assert.deepEqual(await getLocal(),stable);
  assert.equal(await getMode(),'local');assert.deepEqual(test.blockedCloud,[]);assert.deepEqual(errors,[]);
  await test.context.close();
  console.log('PASS actual Chromium offline review and isolated app JSON import: safety download, grouped/legacy photo alias, IDB reload, conflict/envelope/cancel blocked; no cloud requests');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

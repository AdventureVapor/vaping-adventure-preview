'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const read=f=>fs.readFileSync(f,'utf8');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.MVA_CHROMIUM?{executablePath:process.env.MVA_CHROMIUM}:{})});
 try{
  const page=await browser.newPage();await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><div id="view"></div>'}));
  await page.goto('https://adventurevapor.github.io/vaping-adventure-preview/');
  await page.addScriptTag({content:read('publication-reports.js').replace(/const releaseReady=(?:true|false);/,'const releaseReady=true;')});
  await page.addScriptTag({content:read('private-reports.js')});await page.addScriptTag({content:read('published-reports.js')});
  await page.evaluate(()=>{
   window.MVA_CLOUD={url:'https://ujdygsdljidczyfkudox.supabase.co'};
   const session={userId:'synthetic',token:'fake',communityConfirmed:true},ctx={isCurrent:()=>window.valid,session,request:async(a,p)=>{
    window.calls.push({a,p});if(a==='status')return {role:'member',nickname:'QA-Author'};if(a==='submit_copy')return {id:p.id,status:'pending'};
    if(a==='list'){if(window.failList)throw Error('MVA_REPORTS_ACCESS_REQUIRED');return window.listRows||[];}if(a==='mine')return [];throw Error('unexpected');}};
   window.valid=true;window.calls=[];
   if(window.MVAReportPublication.connect({...ctx,mode:'local'}))throw Error('local gate');
   if(window.MVAReportPublication.connect({...ctx,mode:'cloud',session:{...session,communityConfirmed:false}}))throw Error('unconfirmed');
   window.original={id:'private-id',date:'2026-12-24',title:'Private original title',body:'PRIVATE ORIGINAL - only the edited copy may be transmitted.',category:'heater',createdAt:'2026-12-24',updatedAt:'2026-12-24'};
   window.MVAPrivateReports.mount(document.getElementById('view'),{lang:'de',mode:'cloud',isCurrent:()=>window.valid,read:()=>[JSON.parse(JSON.stringify(window.original))],commit:()=>{throw Error('private write')},publication:window.MVAReportPublication.connect({...ctx,mode:'cloud'})});
  });
  const button=n=>page.getByRole('button',{name:n,exact:true});
  await button('Veröffentlichung vorbereiten').click();
  await page.getByText('QA-Author',{exact:true}).waitFor();
  await page.getByLabel('Titel der Kopie',{exact:true}).fill('Public test copy');
  await page.getByLabel('Text der Kopie',{exact:true}).fill('This fictional example is an intentionally separate publication copy.');
  const ack=page.locator('input[type=checkbox]');
  await ack.check();await page.getByLabel('Titel der Kopie',{exact:true}).fill('Edited public test copy');assert.equal(await ack.isChecked(),false);
  assert.equal(await button('Zur Moderation einreichen').isDisabled(),true);
  assert.deepEqual(await page.evaluate(()=>window.calls.map(x=>x.a)),['status']);
  await ack.check();await button('Zur Moderation einreichen').click();
  await page.getByText('Kopie zur Moderation eingereicht.',{exact:true}).waitFor();
  const actual=await page.evaluate(()=>({calls:window.calls,original:window.original}));
  const p=actual.calls[1].p;
  assert.deepEqual(Object.keys(p).sort(),['body','category','consent','id','nickname','title'].sort());
  assert.equal(p.title,'Edited public test copy');assert.equal(p.category,'heated');assert.equal(p.nickname,'QA-Author');
  assert.equal(actual.original.title,'Private original title');assert(!JSON.stringify(actual.calls).includes('PRIVATE ORIGINAL'));assert(!JSON.stringify(actual.calls).includes('private-id'));
  await button('Veröffentlichte Berichte').click();
  await page.getByText('Keine passenden Erfahrungsberichte vorhanden.',{exact:true}).waitFor();
  assert.equal(await page.getByRole('button',{name:'Moderation',exact:true}).count(),0);
  assert.equal(await page.evaluate(()=>window.calls.at(-1).a),'list');
  await page.evaluate(()=>{window.listRows=[{id:'00000000-0000-4000-8000-000000000001',revision:1,category:'vaporizer',title:'Synthetic public copy',body:'Synthetic content only.',author:'QA-Other',status:'published',rating_count:0,mine:false}]});
  await button('Aktualisieren').click();
  await page.getByText('Synthetic public copy',{exact:true}).waitFor();
  await page.evaluate(()=>{window.failList=true});
  await button('Aktualisieren').click();
  await page.getByText('Änderung nicht bestätigt oder Bericht nicht mehr aktuell. Bitte aktualisieren.',{exact:true}).waitFor();
  assert.equal(await page.getByText('Synthetic public copy',{exact:true}).count(),0);
  console.log('Publication consent, exact copy, no private mutation, local/unconfirmed gate, listing and moderator visibility passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
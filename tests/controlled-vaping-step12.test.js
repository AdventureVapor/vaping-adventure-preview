const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.MVA_CHROMIUM||undefined,args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:1365,height:900}});
 const root=path.join(__dirname,'..');
 await page.setContent('<main id="view"></main>');
 await page.addStyleTag({content:fs.readFileSync(path.join(root,'controlled-vaping-step12.css'),'utf8')});
 await page.addScriptTag({content:fs.readFileSync(path.join(root,'controlled-vaping-step12.js'),'utf8')});
 const mount=async(lang,keys,saved={})=>page.evaluate(({lang,keys,saved})=>{
   const view=document.querySelector('#view'),m=window.MVAControlledVapingStep12;
   view.innerHTML=m.render(saved,lang,keys);window.result=null;
   m.bind(view,{lang,keys,previous:saved,onSave:r=>{window.result=r}});
 },{lang,keys,saved});
 await mount('de',['ecig','vaporizer'],{decisions:{heater:'6'}});
 assert.deepEqual(await page.locator('[data-cv12-group]').evaluateAll(x=>x.map(e=>e.dataset.cv12Group)),['satisfaction','ecig','vaporizer']);
 assert.equal(await page.locator('textarea').count(),11);
 assert.equal(await page.locator('[type=radio]').count(),30);
 await page.locator('[data-cv12-rating=satisfaction][value="8"]').check();
 await page.locator('[data-cv12-rating=ecig][value="1"]').check();
 await page.locator('[data-cv12-rating=vaporizer][value="10"]').check();
 for(let i=0;i<5;i++){await page.locator('[data-cv12-field=next-'+i+']').fill('Schritt '+i);await page.locator('[data-cv12-field=aid-'+i+']').fill('Hilfe '+i);}
 await page.locator('[data-cv12-field=notes]').fill('<script>private notes</script>');
 await page.locator('#cv12-save').click();
 const saved=await page.evaluate(()=>window.result);
 assert.equal(saved.satisfaction,'8');assert.deepEqual(saved.decisions,{heater:'6',ecig:'1',vaporizer:'10'});
 assert.deepEqual(saved.nextSteps,['Schritt 0','Schritt 1','Schritt 2','Schritt 3','Schritt 4']);
 assert.deepEqual(saved.aids,['Hilfe 0','Hilfe 1','Hilfe 2','Hilfe 3','Hilfe 4']);
 await mount('fr',['heater','ecig'],saved);
 assert.equal(await page.locator('[data-cv12-rating=heater][value="6"]').isChecked(),true);
 assert.equal(await page.locator('[data-cv12-field=notes]').inputValue(),'<script>private notes</script>');
 await page.locator('[data-cv12-reset=ecig]').click();await page.locator('#cv12-save').click();
 const edited=await page.evaluate(()=>window.result);
 assert.equal(edited.decisions.ecig,'');assert.equal(edited.decisions.vaporizer,'10');
 await mount('en',[],edited);assert.equal(await page.locator('[data-cv12-group]').count(),1);
 assert.match(await page.locator('#cv12-step').innerText(),/No consumption categories/);
 await mount('de',['bong','joint','cigarette','heater','ecig','vaporizer'],saved);
 for(const width of [390,768,1365]){await page.setViewportSize({width,height:820});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'no horizontal overflow at '+width);}
 assert.equal(await page.locator('[data-cv12-group]').count(),7);
 console.log('PASS: Step 12 scales, category order, text, round-trip, disabled category retention, reset, localization, and responsive layout');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});

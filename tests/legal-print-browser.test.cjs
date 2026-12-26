// Run with node --test tests/legal-print-browser.test.cjs (requires playwright + Chromium).
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const files=new Set(['style.css','locales.js','app-legal.js','legal-translations.js','datenschutz.html','datensicherheit.html','agb.html','impressum.html','Bilder/mva-legal-logo.png']);
const type={'.css':'text/css','.js':'text/javascript','.html':'text/html','.png':'image/png'};
test('Legal print: four documents, three languages, actual logo, print isolation and cleanup',async()=>{
 const app=await fs.readFile(path.join(root,'index.html'),'utf8');
 const appCode=await fs.readFile(path.join(root,'app.js'),'utf8');
 const missionFunction=appCode.match(/function missionPage\(v\)\{[\s\S]*?(?=\nfunction more\(v\))/)?.[0];
 assert.ok(missionFunction,'Actual mission renderer must be present');
 const inlineStyles=[...app.matchAll(/<style[^>]*>[\s\S]*?<\/style>/g)].map(m=>m[0]).join('');
 let rejectLogo=false;
 const server=http.createServer(async(req,res)=>{
  const p=new URL(req.url,'http://localhost').pathname.slice(1);
  if(!p){
   res.setHeader('content-type','text/html');
   res.end('<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="style.css">'+inlineStyles+'<header>PRIVATE APP CHROME</header><main id="view"></main><footer>APP FOOTER</footer><script src="locales.js"></script><script src="legal-translations.js"></script><script src="app-legal.js"></script><script src="mission-test.js"></script>');
   return;
  }
  if(p==='mission-test.js'){
   res.setHeader('content-type','text/javascript');
   res.end('function localeText(key){return MVA_LOCALES.t(key)} function esc(text){return String(text).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")} '+missionFunction);return;
  }
  if(!files.has(p)|| (rejectLogo&&p.endsWith('mva-legal-logo.png'))){res.writeHead(404);res.end();return}
  try{res.setHeader('content-type',type[path.extname(p)]);res.setHeader('cache-control','no-store');res.end(await fs.readFile(path.join(root,p)))}catch{res.writeHead(404);res.end()}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());
  await page.goto('http://127.0.0.1:'+server.address().port);
  const items={de:'Drucken / PDF',en:'Print / PDF',fr:'Imprimer / PDF'};
  for(const [lang,label] of Object.entries(items)){
   for(const key of ['datenschutz','datensicherheit','agb','mission']){
    await page.evaluate(async({key,lang})=>{
     window.MVA_LOCALES.setLanguage(lang);window.printCalls=0;window.print=()=>{window.printCalls++;window.logoAtPrint=document.querySelector('#mva-legal-print-report img')?.naturalWidth};
     if(key==='mission')missionPage(document.querySelector('#view'));
     else await MVAAppLegal.mount(document.querySelector('#view'),key);
    },{key,lang});
    const button=page.getByRole('button',{name:label,exact:true});
    await button.waitFor();
    await page.waitForFunction(()=>!document.querySelector('.app-legal-print-toolbar button').disabled);
    if(key==='mission'){
     assert.equal(await page.locator('.app-mission h1').textContent(),await page.evaluate(()=>MVA_LOCALES.t('mission.title')));
     assert.equal(await page.locator('.app-mission-principle').count(),7);
    }else if(lang!=='de'){
     const translatedTitle=await page.evaluate(({key,lang})=>window.MVA_LEGAL_TRANSLATIONS[lang][key][0][0],{key,lang});
     assert.equal(await page.locator('.app-legal h1').textContent(),translatedTitle);
    }
    const original=await page.locator('#view > .app-mission').evaluate(el=>{const c=el.cloneNode(true);c.querySelector('.app-legal-print-toolbar').remove();return c.textContent});
    await button.click();
    assert.equal(await page.evaluate(()=>window.printCalls),1);
    assert.equal(await page.evaluate(()=>window.logoAtPrint),768);
    const report=page.locator('#mva-legal-print-report');
    assert.equal(await report.getAttribute('lang'),lang);
    assert.equal(await report.locator(':scope > section').textContent(),original);
    assert.equal(await report.locator('button').count(),0);
    await page.waitForFunction(()=>document.querySelector('#mva-legal-print-report img')?.naturalWidth===768);
    await page.emulateMedia({media:'print'});
    assert.equal(await report.isVisible(),true);
    if(key==='mission'){
     assert.equal(await report.locator('.app-mission-principle').count(),7);
     assert.equal(await report.locator('.app-mission-principles').evaluate(el=>getComputedStyle(el).display),'block');
    }
    assert.equal(await page.locator('body > header').isVisible(),false);
    assert.equal(await page.locator('body > main').isVisible(),false);
    assert.equal(await page.locator('body > footer').isVisible(),false);
    if(process.env.LEGAL_PRINT_PDF_DIR){
     const pdf=await page.pdf({path:path.join(process.env.LEGAL_PRINT_PDF_DIR,key+'-'+lang+'.pdf'),preferCSSPageSize:true});
     assert.match(pdf.toString('latin1'),/\/Subtype\s*\/Image\b/);
    }
    await page.emulateMedia({media:'screen'});
    await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
    assert.equal(await report.count(),0);
    assert.equal(await page.locator('body > main').isVisible(),true);
   }
  }
  await page.evaluate(async()=>MVAAppLegal.mount(document.querySelector('#view'),'impressum'));
  assert.equal(await page.locator('.app-legal-print-toolbar').count(),0);
  const warmed=await page.evaluate(async()=> (await MVAAppLegal.preloadPublic()).map(x=>x.status));
  assert.equal(warmed.filter(x=>x==='fulfilled').length,4);
  await page.evaluate(async()=>{const keys=await caches.keys();if(!keys.some(k=>k.startsWith('mva-public-legal-v1:')))throw Error('Persistent public cache missing')});
  await page.context().setOffline(true);
  // Reinitialize the module so reading succeeds from persistent Cache Storage, not memory.
  await page.addScriptTag({content:await fs.readFile(path.join(root,'app-legal.js'),'utf8')});
  for(const [lang,label] of Object.entries(items)){
   for(const key of ['impressum','datenschutz','datensicherheit','agb']){
    await page.evaluate(async({lang,key})=>{MVA_LOCALES.setLanguage(lang);window.printCalls=0;window.print=()=>window.printCalls++;await MVAAppLegal.mount(document.querySelector('#view'),key)},{lang,key});
    const expected=lang==='de'?null:await page.evaluate(({lang,key})=>MVA_LEGAL_TRANSLATIONS[lang][key][0][0],{lang,key});
    if(expected)assert.equal(await page.locator('.app-legal h1').textContent(),expected);
    assert.ok(await page.locator('.app-legal h2').count()>0);
    if(key!=='impressum'){
     await page.getByRole('button',{name:label,exact:true}).waitFor();
     await page.waitForFunction(()=>!document.querySelector('.app-legal-print-toolbar button').disabled);
     await page.getByRole('button',{name:label,exact:true}).click();
     assert.equal(await page.evaluate(()=>window.printCalls),1);
     assert.ok(await page.locator('#mva-legal-print-report img').evaluate(i=>i.naturalWidth>0));
     await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
    }
   }
  }
  await page.evaluate(()=>{missionPage(document.querySelector('#view'))});
  await page.waitForFunction(()=>!document.querySelector('.app-legal-print-toolbar button').disabled);
  await page.getByRole('button',{name:items.fr,exact:true}).click();
  assert.ok(await page.locator('#mva-legal-print-report img').evaluate(i=>i.naturalWidth>0));
  await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
  await page.context().setOffline(false);
  // A missing standalone logo must not prevent branded printing.
  rejectLogo=true;
  const fresh=await browser.newPage();
  await fresh.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());
  await fresh.goto('http://127.0.0.1:'+server.address().port);
  await fresh.evaluate(async()=>{window.printCalls=0;window.print=()=>window.printCalls++;await MVAAppLegal.mount(document.querySelector('#view'),'agb')});
  await fresh.waitForFunction(()=>!document.querySelector('.app-legal-print-toolbar button').disabled);
  await fresh.getByRole('button',{name:items.de}).click();
  assert.equal(await fresh.evaluate(()=>window.printCalls),1);
  assert.equal(await fresh.locator('#mva-legal-print-report img').evaluate(i=>i.naturalWidth),768);
  assert.ok((await fresh.locator('#mva-legal-print-report img').getAttribute('src')).startsWith('data:image/webp;base64,'));
 }finally{await browser?.close();await new Promise(resolve=>server.close(resolve))}
});

const assert=require("node:assert/strict");const {chromium}=require("playwright");
const base="http://127.0.0.1:8080/", preview="https://adventurevapor.github.io/vaping-adventure-preview/", production="https://adventurevapor.github.io/vaping-adventure/", endpoint="https://gnnikcsnqhbuvfjowlmo.supabase.co/functions/v1/mva-preview-app-counter";
const themes=["classic","forest","ocean","sunset","midnight","sakura","graphite","lavender","desert","aurora"];
(async()=>{
 const browser=await chromium.launch({headless:true}); const page=await browser.newPage({viewport:{width:1365,height:900}});
 let calls=0,fail=false;const errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 await page.route("**/*",async route=>{
  const req=route.request(),url=req.url();
  if(url===endpoint){
   const headers={"access-control-allow-origin":"*","access-control-allow-headers":"apikey, authorization, content-type","access-control-allow-methods":"POST, OPTIONS","content-type":"application/json"};
   if(req.method()==="OPTIONS")return route.fulfill({status:204,headers});
   assert.equal(req.method(),"POST");assert.equal(req.postData(),"{}");
   assert.equal(req.headers().cookie,undefined);assert.equal(req.headers().referer,undefined);
   calls++;return route.fulfill({status:fail?503:200,headers,body:JSON.stringify(fail?{error:"Unavailable"}:{total:String(1233+calls)})});
  }
  // Serve the fixture from the local test server, preserving the simulated deployed origin/path.
  const virtualBase=[preview,production].find(prefix=>url.startsWith(prefix));
  if(virtualBase){const response=await route.fetch({url:base+url.slice(virtualBase.length)});return route.fulfill({response});}
  return url.startsWith(base)?route.continue():route.abort();
 });
 const counter=page.locator(".app-overview-counter");
 const input=()=>page.locator(".app-counter-value").textContent();
 const waitText=async(txt)=>{try{await page.waitForFunction(t=>document.querySelector(".app-counter-value")?.textContent===t,txt,{timeout:10000})}catch(e){throw Error("Expected "+txt+", observed "+await counter.textContent()+", calls="+calls+": "+e.message)}};
 try{
  await page.goto(preview+"index.html");await counter.waitFor();await waitText("Seitenaufrufe: 1.234");
  assert.equal(await page.locator(".app-counter-since").textContent(),"seit 21.12.2026");assert.equal(calls,1);
  // Counter is the final content of the legal footer, not part of the content above it.
  const footerPlacement=async()=>await counter.evaluate(el=>{
    const foot=el.closest(".legal-footer"), nav=foot?.querySelector("nav"), slot=el.closest("#app-overview-counter-footer");
    return !!(foot&&nav&&slot&&foot.lastElementChild===slot&&el.getBoundingClientRect().top>=nav.getBoundingClientRect().bottom)
  });
  assert.equal(await footerPlacement(),true);
  const colors=[];
  for(const theme of themes){
   await page.evaluate(t=>{localStorage.setItem("mva_theme",t);applyTheme();render()},theme);
   const appearance=await counter.evaluate(el=>{
    const css=getComputedStyle(el), date=getComputedStyle(el.querySelector(".app-counter-since")), r=el.getBoundingClientRect(),p=el.parentElement.getBoundingClientRect();
    const rgb=css.backgroundColor.match(/\d+/g).slice(0,3).map(Number);
    const luminance=rgb.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
    return {bg:css.backgroundColor,color:css.color,contrast:1.05/(luminance+.05),width:r.width,center:Math.abs(r.left+r.width/2-p.left-p.width/2),dateFont:parseFloat(date.fontSize),mainFont:parseFloat(css.fontSize),dateWeight:date.fontWeight}
   });
   colors.push(appearance.bg);
   assert.equal(appearance.color,"rgb(255, 255, 255)");assert.ok(appearance.contrast>=4.5,theme+" contrast "+appearance.contrast);
   assert.ok(appearance.width<=200.1&&appearance.center<1.1);assert.ok(appearance.dateFont<appearance.mainFont);assert.equal(appearance.dateWeight,"400");
  }
  assert.equal(new Set(colors).size,10);assert.equal(calls,1);
  await page.evaluate(()=>{window.MVA_LOCALES.setLanguage("en");render()});await waitText("Page views: 1,234");
  await page.evaluate(()=>{window.MVA_LOCALES.setLanguage("fr");render()});await waitText("Pages vues: 1\u202f234");
  await page.evaluate(()=>{window.MVA_LOCALES.setLanguage("de");render()});await waitText("Seitenaufrufe: 1.234");
  await page.locator('button.nav[data-page="diary"]').click();assert.equal(await counter.count(),0);
  await page.locator('button.nav[data-page="home"]').click();await waitText("Seitenaufrufe: 1.234");assert.equal(calls,1);
  await page.setViewportSize({width:390,height:844});assert.ok(await counter.evaluate(e=>e.getBoundingClientRect().width<=200&&e.scrollWidth<=e.clientWidth+1));assert.equal(await footerPlacement(),true);
  await page.locator("#home-vaping-prev").click();await waitText("Seitenaufrufe: 1.234");assert.equal(await footerPlacement(),true);assert.equal(calls,1);
  await page.reload();await waitText("Seitenaufrufe: 1.235");assert.equal(calls,2);
  fail=true;await page.reload();await waitText("Seitenaufrufe: zurzeit nicht verfügbar");assert.equal(calls,3);
  // The exact same Preview bundle MUST NOT mount or send a request on production or localhost.
  for(const target of [production+"index.html",base+"index.html"]){
   await page.goto(target);await page.locator("#view .hero").waitFor();
   assert.equal(await counter.count(),0);assert.equal(calls,3);
   assert.equal(await page.evaluate(()=>typeof window.MVAAppOverviewCounter),"undefined");
  }
  assert.deepEqual(errors,[]);
  console.log("App overview counter: ten distinct accessible theme colors, centered compact layout, DE/EN/FR, responsive, one request per document, no duplicate on redraw/navigation, increment on reload, no fabricated number on failure.");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});

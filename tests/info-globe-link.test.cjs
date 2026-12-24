/* Preview header regression: generated raster asset, actual CSS/design application, local mocked host. */
const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,".."),origin="https://adventurevapor.github.io/vaping-adventure-preview/",themes=["classic","forest","ocean","sunset","midnight","sakura","graphite","lavender","desert","aurora"];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.MVA_CHROMIUM||undefined});
 try{
  const context=await browser.newContext({viewport:{width:1366,height:850},serviceWorkers:"block"}),cloud=[];
  await context.route("**/*",async r=>{
   const u=r.request().url();
   if(!u.startsWith(origin)){if(u.includes("supabase.co"))cloud.push(u);return r.abort()}
   const file=decodeURIComponent(new URL(u).pathname.slice(new URL(origin).pathname.length))||"index.html";
   const target=path.resolve(root,file);if(!target.startsWith(root+path.sep)||!fs.existsSync(target)||!fs.statSync(target).isFile())return r.abort();
   return r.fulfill({path:target});
  });
  const page=await context.newPage();await page.goto(origin);await page.waitForFunction(()=>typeof applyTheme==="function"&&!!document.querySelector("#view")?.children.length);
  const a=page.locator(".info-globe-link"),mission=page.locator(".mission-trigger"),img=a.locator("img");
  assert.equal(await a.count(),1);assert.equal(await a.getAttribute("href"),"info.html");assert.equal(await a.getAttribute("target"),"_blank");
  assert.equal(await a.getAttribute("rel"),"noopener noreferrer");
  assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth===192));
  assert.equal(await a.evaluate(x=>x.nextElementSibling?.classList.contains("mission-trigger")),true);
  const count=await page.evaluate(()=>THEME_OPTIONS.length);assert.equal(count,10);
  const designCopy={de:`Wähle eines der ${count} App-Designs.`,en:`Choose one of the ${count} app themes.`,fr:`Choisissez l’un des ${count} thèmes de l’application.`};
  await page.evaluate(()=>go("settings"));
  for(const [lang,copy] of Object.entries(designCopy)){
   await page.evaluate(l=>{window.MVA_LOCALES.setLanguage(l);render()},lang);
   assert.equal(await page.locator("[data-theme-picker]").locator("..").locator(".settings-section-head p").innerText(),copy);
  }
  await page.locator("[data-theme-picker]").click();assert.equal(await page.locator("[data-theme-choice]").count(),count);
  await page.evaluate(()=>{document.querySelector("#theme-picker").classList.remove("open");go("home")});
  const colors=[];
  for(const theme of themes){await page.evaluate(t=>{localStorage.setItem("mva_theme",t);applyTheme()},theme);
   const v=await a.locator(".info-globe-tile").evaluate(x=>({color:getComputedStyle(x).backgroundColor,blend:getComputedStyle(x.querySelector("img")).mixBlendMode,theme:document.body.dataset.theme}));
   assert.equal(v.theme,theme);assert.equal(v.blend,"screen");assert.notEqual(v.color,"rgb(0, 0, 0)");colors.push(v.color);
  }
  assert.equal(new Set(colors).size,themes.length);
  const expected={de:"MVA-Infoseite öffnen",en:"Open MVA information page",fr:"Ouvrir la page d’information MVA"};
  for(const width of [1366,820,650,430,390,375,360,350,320]){
   await page.setViewportSize({width,height:850});
   for(const lang of ["de","en","fr"]){
    await page.evaluate(l=>window.MVA_LOCALES.setLanguage(l),lang);
    assert.equal(await a.getAttribute("aria-label"),expected[lang]);
    const b=await a.boundingBox(),m=await mission.boundingBox(),profile=await page.locator("#profile-trigger").boundingBox(),brand=await page.locator(".brand").boundingBox();
    assert.ok(b&&m&&profile&&brand,`${width} ${lang}: missing header elements`);
    assert.ok(b.x>=0&&b.x+b.width<=m.x+0.5&&profile.x+profile.width<=width+0.5,`${width} ${lang}: header overflow ${JSON.stringify({b,m,profile})}`);
    assert.ok(brand.x+brand.width<=b.x+0.5,`${width} ${lang}: brand overlaps icon`);
   }
  }
  await page.setViewportSize({width:390,height:850});await page.evaluate(()=>{window.MVA_LOCALES.setLanguage("de");localStorage.setItem("mva_theme","ocean");applyTheme()});
  if(process.env.MVA_INFO_SCREENSHOT)await page.locator(".topbar").screenshot({path:process.env.MVA_INFO_SCREENSHOT});
  const opened=context.waitForEvent("page");await a.click();const popup=await opened;await popup.waitForURL(origin+"info.html");assert.equal(await popup.evaluate(()=>window.opener),null);assert.equal(page.url(),origin);
  await popup.close();await mission.click();await page.waitForFunction(()=>!!document.querySelector("#leitbild-title"));
  assert.ok(cloud.every(u=>/^https:\/\/gnnikcsnqhbuvfjowlmo\.supabase\.co\/functions\/v1\/mva-preview-(app|info)-counter$/.test(u)), "unexpected cloud request");
  console.log("PASS: 10 themes, dynamic settings count in 3 languages, 9 viewport widths, icon immediately before mission, real info popup with noopener, mission navigation, only existing counter attempts blocked; no cloud data requests.");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

/* Browser offline comparison, exact synthetic export files, no DB/network calls. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),http=require("node:http"),os=require("node:os"),{chromium}=require("playwright");
const {pair,params}=require("./compare-backups.test.cjs");
const root=path.resolve(__dirname,"../..");
(async()=>{
 const {result}=await pair(),dir=fs.mkdtempSync(path.join(os.tmpdir(),"mva-compare-fixture-")),a=path.join(dir,"legacy.mva-backup"),b=path.join(dir,"groups.mva-backup");
 fs.writeFileSync(a,result.legacyFile,{mode:0o600});fs.writeFileSync(b,result.groupFile,{mode:0o600});
 const server=http.createServer((req,res)=>{const file=path.resolve(root,"."+new URL(req.url,"http://127.0.0.1").pathname);if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404);res.end();return}res.setHeader("Content-Type",file.endsWith(".js")?"application/javascript":"text/html; charset=utf-8");res.end(fs.readFileSync(file))});
 await new Promise(r=>server.listen(0,"127.0.0.1",r));const local="http://127.0.0.1:"+server.address().port;let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.MVA_CHROMIUM||undefined});const context=await browser.newContext(),requests=[];
  await context.route("**/*",route=>{const url=route.request().url();requests.push(url);return url.startsWith(local+"/")?route.continue():route.abort()});
  const page=await context.newPage();await page.goto(local+"/review/cloud-release/compare-backups.html");const loaded=requests.length;
  await context.setOffline(true);
  await page.locator("#legacy").setInputFiles(a);await page.locator("#groups").setInputFiles(b);await page.locator("#pass").fill(params.passphrase);await page.locator("#start").click();
  await page.locator("#results").waitFor({state:"visible",timeout:60000});
  const text=await page.locator("#summary").inputValue();assert.match(text,/3\/7/);assert.match(text,/Nur Gruppen: 1/);assert.match(text,/XP Legacy\/Gruppen: 5 \/ 8/);assert.ok(!text.includes("private"));
  assert.equal(await page.locator("#details").isVisible(),false);await page.locator("#detail-buttons button").first().click();assert.match(await page.locator("#details").innerText(),/private changed note/);assert.equal(await page.evaluate(()=>window.injected),undefined);
  assert.equal(await page.locator("#pass").inputValue(),"");assert.equal(requests.length,loaded);assert.deepEqual(await page.evaluate(async()=>[localStorage.length,sessionStorage.length,(await indexedDB.databases()).length]),[0,0,0]);
  await page.locator("#reset").click();assert.equal(await page.locator("#results").isVisible(),false);assert.equal(await page.locator("#details").textContent(),"");assert.equal(await page.locator("#legacy").inputValue(),"");
  console.log("PASS Chromium offline: real synthetic files selected after network disconnect, safe summary, opt-in text-only private details, clear/reset, no outbound requests or web storage.");
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

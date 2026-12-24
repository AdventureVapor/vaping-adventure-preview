/* Chromium test, fixture HTTP intercepted; no request reaches Supabase. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),http=require("node:http"),os=require("node:os");
const {chromium}=require("playwright"),{fixture,params,url}=require("./double-export.test.cjs");
const root=path.resolve(__dirname,"../..");
(async()=>{
 const f=await fixture(),dir=fs.mkdtempSync(path.join(os.tmpdir(),"mva-dual-browser-"));
 const server=http.createServer((req,res)=>{
  const p=path.join(root,new URL(req.url,"http://127.0.0.1").pathname);
  if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);res.end();return}
  res.setHeader("Content-Type",p.endsWith(".js")?"application/javascript":"text/html; charset=utf-8");res.end(fs.readFileSync(p));
 });
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));const local="http://127.0.0.1:"+server.address().port;
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.MVA_CHROMIUM||undefined,headless:true,args:["--no-sandbox"]});
  const context=await browser.newContext({acceptDownloads:true});
  await context.route("**/*",async route=>{
   const request=route.request(),u=new URL(request.url());
   if(u.origin===local)return route.continue();
   if(u.origin!==url)return route.abort();
   const cors={"access-control-allow-origin":local,"access-control-allow-methods":"GET, POST, OPTIONS","access-control-allow-headers":"apikey, authorization, content-type"};
   if(request.method()==="OPTIONS")return route.fulfill({status:204,headers:cors});
   try{
    const response=await f.fetcher(request.url(),{method:request.method(),headers:{Authorization:request.headers().authorization},body:request.postData()??undefined,cache:"no-store",redirect:"error"});
    await route.fulfill({status:response.status,headers:{...cors,"content-type":response.headers.get("content-type")||"application/octet-stream"},body:Buffer.from(await response.arrayBuffer())});
   }catch(e){await route.abort();throw e}
  });
  const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(String(e.message)));
  await page.goto(local+"/review/cloud-release/double-export.html");
  await page.locator("#email").fill(params.email);await page.locator("#password").fill(params.password);
  await page.locator("#secret").fill(params.passphrase);await page.locator("#repeat").fill(params.passphrase);await page.locator("#quiet").check();
  await page.locator("#start").click();await page.locator("#files").waitFor({state:"visible",timeout:60000});
  assert.match(await page.locator("#comparison").innerText(),/4\/7/);
  assert.match(await page.locator("#status").innerText(),/Noch kein Nachweis/);
  for(const id of ["password","secret","repeat"])assert.equal(await page.locator("#"+id).inputValue(),"");
  const files=[];
  for(const source of ["legacy","groups"]){
   const ready=page.waitForEvent("download");await page.locator("#save-"+source).click();const download=await ready;const file=path.join(dir,source+".mva-backup");await download.saveAs(file);files.push(file);
   assert.match(download.suggestedFilename(),new RegExp("^mva-"+source+"-"));assert.equal(JSON.parse(fs.readFileSync(file,"utf8")).source,source);
  }
  await page.locator("#legacy-file").setInputFiles(files[0]);await page.locator("#groups-file").setInputFiles(files[1]);
  await page.locator("#verify-secret").fill(params.passphrase);await page.locator("#verify-btn").click();
  await page.waitForFunction(()=>document.querySelector("#status").textContent.includes("authentifiziert zurückgelesen"),{},{timeout:60000});
  assert.match(await page.locator("#status").innerText(),/Keine Schreibfreigabe/);
  assert.equal(await page.locator("#verify-secret").inputValue(),"");
  const storage=await page.evaluate(async()=>({local:localStorage.length,session:sessionStorage.length,idb:(await indexedDB.databases()).length}));
  assert.deepEqual(storage,{local:0,session:0,idb:0});
  await page.locator("#close").click();assert.equal(await page.locator("#files").isVisible(),false);assert.equal(await page.locator("#legacy-file").inputValue(),"");
  assert.deepEqual(errors,[]);assert.equal(f.calls.filter(x=>x[0]==="POST").length,1);assert.ok(f.calls.every(x=>x[0]==="GET"||x[1]==="/auth/v1/token"));
  console.log("PASS Chromium: ephemeral login, prepared (not verified) state, both actual downloads, file-picker read-back, baseline recheck, no browser persistence, close; synthetic HTTP only.");
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

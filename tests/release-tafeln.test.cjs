const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.MVA_CHROMIUM||undefined});
 try{
  const page=await browser.newPage();
  const base=pathToFileURL(path.resolve(__dirname,'../websitecang/Start.html'));
  await page.route(/^https?:/,r=>r.abort());
  await page.goto(base.href);
  async function go(target){
   await page.locator('a[href="'+target+'"]').first().click({timeout:3000});
   await page.waitForURL(new URL(target,base).href,{timeout:3000});
  }
  for(let i=1;i<=18;i++)await go('Tafel'+i+'.html');
  assert.match(await page.locator('body').innerText(),/Ende der Ausstellung/);
  assert.equal(await page.locator('a[href="Fazit.html"]').count(),0);
  await go('Start.html');
  await go('Tafel18.html');
  for(let i=17;i>=1;i--)await go('Tafel'+i+'.html');
  await go('Start.html');
  console.log('PASS 18 panels forward and back, both overview links');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

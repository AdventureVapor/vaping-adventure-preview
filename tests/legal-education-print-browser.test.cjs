// Isolated browser test of the actual Preview print module; synthetic data only.
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const files=new Map([['mva-print.js','text/javascript'],['mva-print.css','text/css'],['Bilder/mva-education-logo.webp','image/webp'],['Bilder/mva-legal-logo.png','image/png'],['Bilder/mva-print-pdf.svg','image/svg+xml']]);
const fixture=`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="mva-print.css">
<header>PRIVATE SYNTHETIC APP CHROME</header><main id="view"></main><footer>APP FOOTER</footer><div id="modal-root"></div>
<script>
let currentLang='de';window.MVA_LOCALES={getLanguage:()=>currentLang};
const courses=[{id:'synthetic',version:'2',title:'Synthetic course',richLessons:[{title:'Synthetic chapter',html:'<p>COURSE CONTENT MARKER</p><form>DO NOT PRINT FORM</form>'}],questions:[['EXAM QUESTION MARKER',['Option A','Option B'],1]]},{id:'unbooked',version:'2',title:'Unbooked course',lessons:['OTHER COURSE'],questions:[]}];
const db={game:{education:{bookings:{},results:[{score:9,private:'PRIVATE RESULT MARKER'}]}}};
const educationBookings=()=>db.game.education.bookings;
const educationCourseVersion=c=>c.version;
const educationBookingKey=c=>c.id+'@'+c.version;
const courseTitle=c=>c.title;
const courseQuestions=c=>c.questions;
const courseLessons=c=>c.lessons;
function showCourse(){document.querySelector('#view').innerHTML='<article class="card course" id="bookable"><button data-course="synthetic">Open course</button></article><article class="card course" id="unbooked"><button data-course="unbooked">Other course</button></article>'}
function showModal(id){document.querySelector('[data-course="'+id+'"]').click();document.querySelector('#modal-root').innerHTML='<div class="course-intro"><p>ORIGINAL COURSE VIEW</p></div>'}
function hideModal(){document.querySelector('#modal-root').innerHTML=''}
function showWeek(){document.querySelector('#view').innerHTML='<div class="cv-week-picker"><label><span>WEEK MARKER</span></label></div><button data-cv-tab="a" aria-selected="true">CATEGORY MARKER</button><div class="cv-table-card"><table class="cv-table"><thead><tr><th>Selected week</th></tr></thead><tbody><tr><td><button>COUNT MARKER 3</button></td></tr><tr hidden><td>HIDDEN CATEGORY MARKER</td></tr></tbody></table></div><p class="cv-note">NOTE MARKER</p>'}
window.printCalls=0;window.print=()=>window.printCalls++;
window.alerts=[];window.alert=s=>window.alerts.push(s);
showCourse();
</script><script src="mva-print.js"></script>`;
test('Education and weekly PDF: version booking, separate blank exam, selected table and isolation',async()=>{
 const server=http.createServer(async(req,res)=>{
  const p=new URL(req.url,'http://localhost').pathname.slice(1);
  if(!p){res.setHeader('content-type','text/html');res.end(fixture);return}
  if(!files.has(p)){res.writeHead(404);res.end();return}
  try{res.setHeader('content-type',files.get(p));res.end(await fs.readFile(path.join(root,p)))}catch{res.writeHead(404);res.end()}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
  const base='http://127.0.0.1:'+server.address().port;
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
  await page.goto(base);
  const course=()=>page.locator('[data-mva-print-kind="course"]');
  const exam=()=>page.locator('[data-mva-print-kind="exam"]');
  await page.waitForFunction(()=>!!window.MVAPrint);
  await page.evaluate(()=>window.MVAPrint.refresh());
  const original=await page.locator('#bookable').innerHTML();
  assert.equal(original,'<button data-course="synthetic">Open course</button>');
  assert.equal(await course().count(),0);
  assert.equal(await exam().count(),0);
  await page.evaluate(()=>{db.game.education.bookings={'synthetic@2':{courseId:'synthetic',version:'1'}};showCourse();MVAPrint.refresh()});
  assert.equal(await page.locator('#bookable').innerHTML(),original);
  assert.equal(await course().count(),0);
  assert.equal(await exam().count(),0);
  await page.evaluate(()=>{db.game.education.bookings={'synthetic@2':{courseId:'synthetic',version:'2'}};showCourse()});
  await page.waitForFunction(()=>document.querySelector('[data-mva-print-kind="course"]')?.disabled===false);
  assert.equal(await exam().isDisabled(),false);
  assert.match(await course().getAttribute('title'),/PDF/);
  assert.equal(await course().locator('img.mva-print-icon').count(),1);
  await page.waitForFunction(()=>document.querySelector('img.mva-print-icon')?.naturalWidth>0);
  assert.match(await course().locator('img.mva-print-icon').getAttribute('src'),/^data:image\/svg\+xml/);
  assert.equal(await page.locator('#unbooked').innerHTML(),'<button data-course="unbooked">Other course</button>');
  await page.evaluate(()=>{showModal('unbooked');MVAPrint.refresh()});
  assert.equal(await page.locator('#modal-root .course-intro').innerHTML(),'<p>ORIGINAL COURSE VIEW</p>');
  await page.evaluate(()=>{hideModal();showModal('synthetic');MVAPrint.refresh()});
  assert.equal(await page.locator('#modal-root [data-mva-print-kind]').count(),2);
  await page.evaluate(()=>hideModal());
  // A stale enabled UI must not allow output after the booking disappears.
  await page.evaluate(()=>{const stale=document.querySelector('[data-mva-print-kind="course"]');db.game.education.bookings={};stale.click()});
  assert.equal(await page.evaluate(()=>printCalls),0);
  assert.equal(await page.evaluate(()=>alerts.length),1);
  assert.equal(await page.locator('#bookable').innerHTML(),original);
  assert.equal(await course().count(),0);
  await page.evaluate(()=>{db.game.education.bookings={'synthetic@2':{courseId:'synthetic',version:'2'}};showCourse()});
  await page.waitForFunction(()=>document.querySelector('[data-mva-print-kind="course"]')?.disabled===false);
  const report=page.locator('#mva-new-print-report');
  async function verifyReport(expected,absent,n,landscape=false){
   await page.waitForFunction(n=>window.printCalls===n,n);
   const text=await report.textContent();
   for(const marker of expected)assert.ok(text.includes(marker),marker);
   for(const marker of absent)assert.ok(!text.includes(marker),marker);
   assert.ok(await report.locator('img.mva-print-logo').evaluate(i=>i.naturalWidth>0));
   assert.match(await report.locator('style').textContent(),landscape?/A4 landscape/:/A4 portrait/);
   await page.emulateMedia({media:'print'});
   assert.equal(await report.isVisible(),true);
   for(const selector of ['body > header','body > main','body > footer'])assert.equal(await page.locator(selector).isVisible(),false);
   const pdf=await page.pdf({preferCSSPageSize:true});
   assert.match(pdf.toString('latin1'),/%PDF/);
   await page.emulateMedia({media:'screen'});
   await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
   assert.equal(await report.count(),0);
   assert.equal(await page.locator('body > main').isVisible(),true);
  }
  await course().click();
  await verifyReport(['COURSE CONTENT MARKER'],['EXAM QUESTION MARKER','PRIVATE RESULT MARKER','DO NOT PRINT FORM'],1);
  await exam().click();
  await verifyReport(['EXAM QUESTION MARKER','Option A','Option B','□'],['COURSE CONTENT MARKER','PRIVATE RESULT MARKER'],2);
  assert.equal(await page.evaluate(()=>db.game.education.results[0].score),9);
  await page.context().setOffline(true);
  await page.evaluate(()=>{currentLang='fr';showWeek()});
  const week=page.locator('[data-mva-print-kind="week"]');await week.waitFor();
  assert.match(await week.textContent(),/Imprimer/);
  await page.waitForFunction(()=>document.querySelector('[data-mva-print-kind="week"] img')?.naturalWidth>0);
  await page.context().setOffline(false);
  await week.click();
  await verifyReport(['WEEK MARKER','CATEGORY MARKER','COUNT MARKER 3','NOTE MARKER'],['HIDDEN CATEGORY MARKER','PRIVATE RESULT MARKER'],3,true);
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve))}
});

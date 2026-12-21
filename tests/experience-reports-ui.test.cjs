// Browser UI test with synthetic, entirely mocked Auth/RPC.
const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http'), fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const files={'/reports-staging/':'reports-staging/index.html','/reports-staging/reports.js':'reports-staging/reports.js','/reports-staging/staging.js':'reports-staging/staging.js','/reports-staging/reports.css':'reports-staging/reports.css','/community-staging/staging.css':'community-staging/staging.css'};
let story=null, rating=0, flag=false, signedOut=0;
const server=http.createServer((req,res)=>{const p=files[req.url];if(!p){res.writeHead(404);res.end();return}res.writeHead(200,{'Content-Type':p.endsWith('.html')?'text/html':p.endsWith('.css')?'text/css':'text/javascript'});res.end(fs.readFileSync(path.join(root,p)))});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/reports-staging/';
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 try{
  async function open(who,width){
   const ctx=await browser.newContext({viewport:{width,height:820}});
   await ctx.route('https://gnnikcsnqhbuvfjowlmo.supabase.co/**',async route=>{
    const req=route.request(),p=new URL(req.url()).pathname;const body=req.postDataJSON()||{};let data,status=200;
    if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'authorization, apikey, content-type'}});
    if(p.includes('/auth/v1/token'))data={access_token:who,refresh_token:'mock-refresh',user:{id:who}};
    else if(p.includes('/auth/v1/logout')){data={};signedOut++}
    else if(p.endsWith('/rest/v1/rpc/mva_reports')){
     const a=body.p_action,v=body.p_payload;
     if(a==='status')data={role:who==='operator'?'operator':'member',nickname:who==='operator'?null:who};
     else if(a==='list')data=story?.status==='published'?[{...story,mine:who==='A',my_rating:who==='B'&&rating?rating:null,rating_count:rating?1:0,rating_avg:rating||null,flagged:who==='B'&&flag}]:[];
     else if(a==='mine')data=who==='A'&&story?[{...story,mine:true,rating_count:rating?1:0,rating_avg:rating||null}]:[];
     else if(a==='queue')data=story&&story.status!=='draft'?[{...story,rating_count:rating?1:0,rating_avg:rating||null,open_flags:flag?{other:1}:{}}]:[];
     else if(a==='create'){story={id:'mock-id',author:'A',category:v.category,title:v.title,body:v.body,status:'draft',revision:1};data=story}
     else if(a==='submit'){assert.equal(v.consent,true);story.status='pending';story.revision++;data=story}
     else if(a==='moderate'){story.status=v.decision;story.revision++;data=story}
     else if(a==='rate'){rating=v.score;data=story}
     else if(a==='flag'){flag=true;data=story}
     else if(a==='close_flags'){flag=false;data=story}
     else if(a==='delete'){story=null;data={deleted:true}}
     else{status=400;data={message:'unexpected action '+a}}
    }else{status=404;data={}}
    await route.fulfill({status,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify(data)});
   });
   const page=await ctx.newPage();await page.goto(url);await page.locator('#email').fill(who+'@test.invalid');await page.locator('#password').fill('completely-fictional');await page.locator('#login-form button').click();await page.locator('.rep-toolbar').waitFor();
   return {page,ctx};
  }
  const a=await open('A',390);
  await a.page.getByRole('button',{name:'Bericht schreiben',exact:true}).click();
  await a.page.getByLabel('Titel',{exact:true}).fill('Test <img src=x onerror=alert(1)>');
  await a.page.getByLabel('Deine persönliche Geschichte',{exact:true}).fill('Dieser rein erfundene Testbericht prüft die sichere Anzeige von <script>alert(1)</script>.');
  await a.page.getByRole('button',{name:'Entwurf speichern'}).click();
  await a.page.getByText('Entwurf',{exact:true}).waitFor();assert.equal(await a.page.locator('.rep-story img,.rep-story script').count(),0);
  assert.equal(await a.page.getByRole('button',{name:'Zur Prüfung einreichen'}).isEnabled(),false);
  await a.page.locator('.rep-consent input').check();await a.page.getByRole('button',{name:'Zur Prüfung einreichen'}).click();await a.page.getByText('In Prüfung',{exact:true}).waitFor();
  assert.ok(await a.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  const o=await open('operator',1024);await o.page.getByText('In Prüfung',{exact:true}).waitFor();
  o.page.on('dialog',d=>d.accept());await o.page.getByRole('button',{name:'Veröffentlichen',exact:true}).click();await o.page.getByText('Veröffentlicht',{exact:true}).waitFor();
  const b=await open('B',390);await b.page.getByText('Test <img src=x onerror=alert(1)>',{exact:true}).waitFor();
  await b.page.getByLabel('Wie hilfreich ist der Bericht?').selectOption('5');await b.page.getByRole('button',{name:'Bewertung speichern'}).click();await b.page.getByText('★ 5 / 5 · 1 Bewertungen',{exact:true}).waitFor();
  await b.page.getByLabel('Grund der Meldung').selectOption('other');await b.page.getByRole('button',{name:'Bericht melden',exact:true}).click();await b.page.getByRole('button',{name:'Bereits gemeldet'}).waitFor();
  assert.ok(await b.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await b.page.locator('#language').selectOption('en');await b.page.getByText('Read experience reports',{exact:true}).waitFor();
  await b.page.locator('#language').selectOption('fr');await b.page.getByText('Lire les témoignages',{exact:true}).waitFor();
  await o.page.getByRole('button',{name:'Aktualisieren',exact:true}).click();await o.page.getByText('Offene Meldungen: Sonstiges (1)',{exact:true}).waitFor();await o.page.getByRole('button',{name:'Ausblenden',exact:true}).click();await o.page.getByText('Ausgeblendet',{exact:true}).waitFor();
  await b.page.getByRole('button',{name:'Actualiser',exact:true}).click();await b.page.getByText('Aucun témoignage correspondant.',{exact:true}).waitFor();
  for(const x of [a,b,o]){await x.page.locator('#logout').click();await x.page.locator('#login-panel').waitFor();await x.ctx.close()}assert.equal(signedOut,3);
  console.log('Experience reports browser scenarios passed: author, moderator, reader, text safety, category UI, DE/EN/FR, mobile layout, sign-out (mocked API).');
 }finally{await browser.close();server.close()}
})().catch(err=>{console.error(err);server.close();process.exitCode=1});

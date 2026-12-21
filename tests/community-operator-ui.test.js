// Intercept all external requests: browser checks never contact hosted Supabase.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const port=18762,base='https://gnnikcsnqhbuvfjowlmo.supabase.co';
(async()=>{
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1'],{stdio:'ignore'});let browser;
try{
 await new Promise(r=>setTimeout(r,700));
 browser=await chromium.launch({headless:true});
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 let calls=[],reviewStatus='pending',repliesStatus='pending';
 const targets=[{user_id:'a',nickname:'Test A'},{user_id:'b',nickname:'Test B'}];
 const cors={'access-control-allow-origin':'*','access-control-allow-headers':'apikey,authorization,content-type','access-control-allow-methods':'POST, OPTIONS'};
 await context.route('**/*',async route=>{
  const req=route.request(),u=new URL(req.url());
  if(u.origin==='http://127.0.0.1:'+port)return route.continue();
  assert.equal(u.origin,base);
  if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:cors});
  assert.equal(req.method(),'POST');
  const data=req.postDataJSON(),token=req.headers().authorization;
  const reply=(status,body)=>route.fulfill({status,headers:cors,contentType:'application/json',body:status===204?'':JSON.stringify(body)});
  if(u.pathname==='/auth/v1/token'){const a=data.email.split('@')[0];return reply(200,{access_token:'token-'+a,refresh_token:'refresh-'+a,user:{id:a}})}
  if(u.pathname==='/auth/v1/logout')return reply(204,null);
  assert.equal(u.pathname,'/rest/v1/rpc/mva_community_staging_operator');
  calls.push({a:data.p_action,p:data.p_payload,token});
  if(token!=='Bearer token-admin')return reply(403,{message:'MVA_OPERATOR_ACCESS_REQUIRED'});
  if(data.p_action==='status')return reply(200,{allowed:true});
  if(data.p_action==='recipients')return reply(200,targets);
  if(data.p_action==='prepare'){assert.equal(data.p_payload.mode,'all');return reply(200,{batch_id:'batch',recipients:targets,count:2})}
  if(data.p_action==='send'){assert.equal(data.p_payload.batch_id,'batch');assert.equal(data.p_payload.confirmed,true);assert.deepEqual(data.p_payload.recipient_ids,['a','b']);return reply(200,{batch_id:'batch',recipients:2})}
  if(data.p_action==='sent')return reply(200,[{id:'batch',mode:'all',area:'system',subject:'Test broadcast',sent_at:'2026-12-21T00:00:00Z',recipient_count:2}]);
  if(data.p_action==='replies')return reply(200,[{id:'reply',nickname:'Test A',subject:'<script>bad</script>',body:'<img src=x onerror=alert(1)>',created_at:'2026-12-21T00:00:00Z',status:repliesStatus}]);
  if(data.p_action==='reports')return reply(200,[{id:'report',reporter_nickname:'Test A',reported_nickname:'Test B',reason:'Synthetic',evidence:{subject:'Explicit evidence',body:'Report only'},created_at:'2026-12-21T00:00:00Z',status:reviewStatus}]);
  if(data.p_action==='review'){if(data.p_payload.type==='report')reviewStatus=data.p_payload.status;else repliesStatus=data.p_payload.status;return reply(200,{status:data.p_payload.status})}
  return reply(400,{});
 });
 const page=await context.newPage();await page.goto('http://127.0.0.1:'+port+'/operator-staging/');
 async function login(name){await page.locator('#email').fill(name+'@example.invalid');await page.locator('#password').fill('mock-password');await page.locator('#login-form button').click()}
 await login('normal');await page.getByText('Zugriff verweigert:',{exact:false}).waitFor();await page.locator('#login-form button:enabled').waitFor();assert.equal(await page.locator('#mailbox').isVisible(),false);
 await login('admin');await page.getByText('Test A',{exact:true}).waitFor();
 await page.getByLabel('Empfänger',{exact:true}).selectOption('all');await page.getByLabel('Betreff',{exact:true}).fill('Test broadcast');await page.getByLabel('Nachricht',{exact:true}).fill('Synthetic only');
 assert.equal(await page.getByLabel('Antwort erlauben',{exact:false}).isDisabled(),true);
 await page.getByRole('button',{name:'Empfängervorschau'}).click();await page.getByText('Empfängervorschau · 2 Empfänger').waitFor();
 assert.equal(await page.getByRole('button',{name:'Testmitteilung jetzt senden (2)'}).isDisabled(),true);
 assert.equal(calls.filter(x=>x.a==='send').length,0);
 await page.getByLabel('Ich bestätige den Versand an die gezeigten Testkonten.').check();
 await page.getByRole('button',{name:'Testmitteilung jetzt senden (2)'}).click();
 await page.getByText('Versand bestätigt.').waitFor();await page.getByText('Test broadcast',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Offizielle Antworten'}).click();await page.getByText('<script>bad</script>',{exact:true}).waitFor();
 assert.equal(await page.locator('#mailbox script,#mailbox img').count(),0);
 await page.getByRole('button',{name:'Als bearbeitet markieren'}).click();await page.getByText('Status: Bearbeitet').waitFor();
 await page.getByRole('button',{name:'Meldungen'}).click();await page.getByText('Explicit evidence').waitFor();await page.getByRole('button',{name:'Abschließen',exact:true}).click();await page.getByText('Status: Abgeschlossen').waitFor();
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.locator('#language').selectOption('en');await page.getByRole('button',{name:'Create notice'}).waitFor();
 await page.locator('#logout').click();await page.getByText('Server sign-out confirmed.').waitFor();assert.equal(await page.locator('#mailbox').isVisible(),false);
 assert.deepEqual(await page.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0]);
 console.log('PASS: isolated endpoint, rejected regular account, all preview/double confirmation, history, no HTML injection, reply and report status, mobile, English, logout, no persistent storage');
}finally{await browser?.close();server.kill()}
})().catch(err=>{console.error(err);process.exitCode=1});

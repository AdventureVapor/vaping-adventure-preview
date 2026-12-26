// Standalone staging page: intercepted network only; never touches hosted Supabase.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const base='https://gnnikcsnqhbuvfjowlmo.supabase.co';
const port=18761;
(async()=>{
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1'],{stdio:'ignore'});
let browser;
try{
 await new Promise(r=>setTimeout(r,700));
 browser=await chromium.launch({headless:true,...(process.env.MVA_CHROMIUM_PATH?{executablePath:process.env.MVA_CHROMIUM_PATH}:{})});
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 let requests=[],logoutFail=false,revoked=false;
 const cors={'access-control-allow-origin':'*','access-control-allow-headers':'apikey,authorization,content-type','access-control-allow-methods':'POST, OPTIONS'};
 await context.route('**/*',async route=>{
  const req=route.request(),u=new URL(req.url());
  if(u.origin==='http://127.0.0.1:'+port)return route.continue();
  assert.equal(u.origin,base,'No production or third-party requests');
  if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:cors});
  assert.equal(req.method(),'POST');
  const data=req.postDataJSON(),token=req.headers().authorization,account=String(token||'').replace('Bearer token-','');
  requests.push({path:u.pathname+u.search,data,account});
  const reply=(status,body)=>route.fulfill({status,headers:cors,contentType:'application/json',body:status===204?'':JSON.stringify(body)});
  if(u.pathname==='/auth/v1/token'&&u.searchParams.get('grant_type')==='password'){
   const a=data.email.split('@')[0];
   return reply(200,{access_token:'token-'+a,refresh_token:'refresh-'+a,user:{id:a}});
  }
  if(u.pathname==='/auth/v1/logout'){assert.equal(u.searchParams.get('scope'),'local');return logoutFail?reply(503,{message:'failure'}):reply(204,null)}
  if(u.pathname==='/rest/v1/rpc/mva_staging_avatar'){
   assert.equal(data.p_action,'own','Only the current account avatar may be read by this test');
   assert.ok(account&&account!=='undefined','Avatar read must carry the active session');
   if(account==='denied'||revoked)return reply(403,{message:'MVA_STAGING_ACCESS_REQUIRED'});
   return reply(200,{jpeg:null,visibility:'private'});
  }
  assert.equal(u.pathname,'/rest/v1/rpc/mva_community');
  if(account==='denied'||revoked)return reply(403,{message:'MVA_STAGING_ACCESS_REQUIRED'});
  if(data.p_action==='profile')return reply(200,{nickname:'Test '+account,accept_requests:true,read_receipts:false});
  if(data.p_action==='counts')return reply(200,{unread:1,incoming:0});
  if(data.p_action==='inbox')return reply(200,[{id:'mail-'+account,subject:'Mail '+account,sender_nickname:'Test sender',recipient_id:account,kind:'user',created_at:'2026-12-20T12:00:00Z'}]);
  return reply(200,[]);
 });
 const page=await context.newPage();
 await page.goto('http://127.0.0.1:'+port+'/community-staging/');
 await page.locator('#login-form').waitFor();
 assert.equal(requests.length,0);
 await page.evaluate(()=>{localStorage.setItem('mva-existing-sentinel','unchanged');sessionStorage.setItem('mva-existing-sentinel','unchanged')});
 async function login(account){await page.locator('#email').fill(account+'@example.invalid');await page.locator('#password').fill('mock-password');await page.locator('#login-form button').click()}
 await login('denied');await page.getByText('Zugriff verweigert:',{exact:false}).waitFor();await page.locator('#login-form button:enabled').waitFor();assert.equal(await page.locator('#mailbox').isVisible(),false);assert.equal(requests.filter(x=>x.account==='denied'&&x.path.includes('/rpc/')).length,1);
 await login('alpha');await page.getByRole('button',{name:'Mail alpha'}).waitFor();assert.equal(await page.locator('#mailbox').isVisible(),true);assert.equal(await page.locator('#password').inputValue(),'');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.locator('#language').selectOption('fr');await page.getByRole('button',{name:/Boîte de réception/}).waitFor();await page.getByRole('button',{name:'Mail alpha'}).waitFor();
 await page.locator('#logout').click();await page.getByText('Déconnexion du serveur confirmée.').waitFor();assert.equal(await page.getByRole('button',{name:'Mail alpha'}).count(),0);
 await page.locator('#language').selectOption('de');await login('beta');await page.getByRole('button',{name:'Mail beta'}).waitFor();assert.equal(await page.getByRole('button',{name:'Mail alpha'}).count(),0);
 revoked=true;await page.evaluate(()=>window.dispatchEvent(new Event('focus')));await page.getByText('Die Sitzung ist abgelaufen',{exact:false}).waitFor();assert.equal(await page.locator('#mailbox').isVisible(),false);
 logoutFail=true;await page.locator('#logout').click();await page.getByText('Server-Abmeldung nicht bestätigt.',{exact:false}).waitFor();assert.equal(await page.locator('#login-panel').isVisible(),false);assert.equal(await page.locator('#forget').isVisible(),true);
 logoutFail=false;await page.locator('#logout').click();await page.getByText('Server-Abmeldung bestätigt.').waitFor();
 assert.deepEqual(await page.evaluate(()=>({local:Object.keys(localStorage),session:Object.keys(sessionStorage),value:localStorage.getItem('mva-existing-sentinel')})),{local:['mva-existing-sentinel'],session:['mva-existing-sentinel'],value:'unchanged'});
 assert.equal(requests.filter(x=>x.path.includes('/rpc/')).every(x=>x.account&&x.data.p_action),true);
 assert.ok(requests.some(x=>x.path.includes('/rpc/mva_staging_avatar')&&x.account==='alpha'&&x.data.p_action==='own'),'Avatar read remains on the isolated endpoint and uses its own session');
 console.log('PASS: isolated endpoint, guest, denied invite, account separation, mobile, French, revocation, uncertain logout/retry, unchanged browser storage');
}finally{await browser?.close();server.kill()}
})().catch(err=>{console.error(err);process.exitCode=1});

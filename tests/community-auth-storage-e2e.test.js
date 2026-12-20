// Real browser + actual Supabase Auth/PostgREST/Postgres, only on the disposable CI stack.
// Test-only source interception: no connection to the deployed Preview or production.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {randomUUID,randomBytes}=require('node:crypto');
const api='http://127.0.0.1:54321',staticServer='http://127.0.0.1:8080';
const origin='https://adventurevapor.github.io/vaping-adventure-preview';
const anon=process.env.MVA_CI_ANON,service=process.env.MVA_CI_SERVICE;
assert.ok(process.env.CI==='true'&&anon&&service,'Only an isolated CI stack may run this test');
assert.ok(!/supabase\.co/i.test(api+staticServer));
const bridge=fs.readFileSync('community-app.js','utf8');
assert.match(bridge,/const MVA_COMMUNITY_LIVE_ENABLED=false;/,'Public live gate must remain off');
const marker='SYNTHETIC-E2E-'+randomUUID(),subject='Test message '+randomUUID(),official='Test MVA '+randomUUID();
let checks=0;
function ok(v,label){assert.ok(v,label);console.log('PASS '+(++checks)+': '+label)}
async function request(path,{token=service,method='GET',body}={}){
 const r=await fetch(api+path,{method,headers:{apikey:token===service?service:anon,Authorization:'Bearer '+token,'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})});
 const data=await r.json().catch(()=>null);
 return {status:r.status,ok:r.ok,data};
}
async function required(path,opts){const r=await request(path,opts);assert.ok(r.ok,'Local Supabase '+path.split('?')[0]+' status '+r.status);return r.data}
async function user(name){
 const password=randomBytes(24).toString('base64url')+'!aA1',email=name.toLowerCase()+'-'+randomUUID()+'@example.invalid';
 const data=await required('/auth/v1/admin/users',{method:'POST',body:{email,password,email_confirm:true,user_metadata:{mva_registration:{nickname:name,communityPreferences:{acceptRequests:false}}}}});
 assert.ok(data.id);return {id:data.id,email,password,name};
}
async function context(browser){
 const ctx=await browser.newContext({viewport:{width:1365,height:900},reducedMotion:'reduce',serviceWorkers:'block'});
 await ctx.route('**/*',async route=>{
  const req=route.request(),u=req.url();
  // Never continue a request to the network. The apparent Preview origin is fully virtual.
  if(!u.startsWith(origin+'/'))return route.abort();
  const path=u.slice(origin.length);
  try{
   if(path.startsWith('/cloud-config.js'))return route.fulfill({contentType:'application/javascript',body:'window.MVA_CLOUD='+JSON.stringify({url:origin,apiKey:anon})+';'});
   if(path.startsWith('/community-app.js'))return route.fulfill({contentType:'application/javascript',body:bridge.replace('const MVA_COMMUNITY_LIVE_ENABLED=false;','const MVA_COMMUNITY_LIVE_ENABLED=true;')});
   if(/^\/(auth|rest|storage)\/v1\//.test(path)){
    const headers={};for(const k of ['apikey','authorization','content-type','prefer','accept','range','range-unit']){const v=req.headers()[k];if(v)headers[k]=v}
    assert.notEqual(headers.apikey,service,'Service key must never be in the browser');
    const response=await fetch(api+path,{method:req.method(),headers,body:req.postDataBuffer()||undefined});
    return route.fulfill({status:response.status,headers:{'content-type':response.headers.get('content-type')||'application/json',...(response.headers.has('content-range')?{'content-range':response.headers.get('content-range')}:{})},body:Buffer.from(await response.arrayBuffer())});
   }
   const response=await fetch(staticServer+path);
   return route.fulfill({status:response.status,contentType:response.headers.get('content-type')||'application/octet-stream',body:Buffer.from(await response.arrayBuffer())});
  }catch(e){return route.abort()}
 });
 const page=await ctx.newPage();page.setDefaultTimeout(25000);
 page.on('dialog',d=>d.accept()); // only synthetic account's empty cloud confirmation
 return {ctx,page};
}
const root=p=>p.locator('#mva-community-root');
const tab=(p,t)=>root(p).locator('[data-community-action="tab"][data-value="'+t+'"]');
const act=(p,a)=>root(p).locator('[data-community-action="'+a+'"]');
async function settled(p){await root(p).locator('.mva-community-panel[aria-busy="false"]').waitFor();await p.waitForFunction(()=>!document.querySelector('#mva-community-root button:disabled'));assert.equal(await root(p).locator('[role="alert"]').count(),0,'Community displayed an error')}
async function go(p,t){await p.evaluate(t=>go(t),t)}
async function login(p,u,{fresh=false}={}){
 await go(p,'backup');await p.locator('#cloud-email').fill(u.email);await p.locator('#cloud-pass').fill(u.password);await p.locator('#cloud-connect').click();
 if(fresh){await p.locator('#recovery-code-value').waitFor({timeout:40000});await p.locator('#modal-save').click()}
 else{
  // Legacy accounts have a storage-choice modal; the grouped account must not.
  const choice=p.locator('[name="cloud-choice"][value="cloud"]');
  await p.waitForFunction(()=>storageMode==='cloud'||!!document.querySelector('[name="cloud-choice"]'),null,{timeout:40000});
  if(await choice.count()){await choice.check();await p.locator('#modal-save').click()}
 }
 await p.waitForFunction(()=>storageMode==='cloud'&&cloudSession!==null&&cloudSavedRevision===cloudSaveRevision,null,{timeout:40000});
}
async function logout(p){await p.locator('#profile-trigger').click();await p.locator('[data-profile-action="logout"]').click();await p.waitForFunction(()=>storageMode==='local'&&cloudSession===null,null,{timeout:40000})}
async function community(p){await go(p,'community');await settled(p)}
async function privacy(p,u,pref){
 await tab(p,'privacy').click();await settled(p);
 const f=root(p).locator('#mva-community-privacy');await f.locator('[name=nickname]').fill(u.name);await f.locator('[name=accept_requests]').selectOption(String(pref));
 await f.locator('button[type=submit]').click();await settled(p);
}
async function search(p,name){await tab(p,'search').click();await settled(p);const f=root(p).locator('#mva-community-search');await f.locator('input').fill(name);await f.locator('button[type=submit]').click();await settled(p)}
async function refresh(p){await act(p,'refresh').click();await settled(p)}
async function send(p,target,s,b){
 await tab(p,'contacts').click();await settled(p);await root(p).locator('[data-community-action="compose-to"][data-value="'+target+'"]').click();await settled(p);
 const f=root(p).locator('#mva-community-compose');await f.locator('[name=subject]').fill(s);await f.locator('[name=body]').fill(b);await f.locator('button[type=submit]').click();await settled(p)
}
async function addEntry(p,note){
 await go(p,'diary');await p.locator('#view [data-action="new"]').click();await p.locator('#f-notes').fill(note);await p.locator('#modal-save').click();
 await p.waitForFunction(note=>db.entries.some(x=>x.notes===note)&&cloudSavedRevision===cloudSaveRevision&&!cloudWritePromise&&!document.querySelector('#f-notes'),note,{timeout:40000});
}
async function rpc(token,action,payload={}){return request('/rest/v1/rpc/mva_community',{token,method:'POST',body:{p_action:action,p_payload:payload}})}
(async()=>{
 const A=await user('Browser-Test-A'),B=await user('Browser-Test-B');
 const browser=await chromium.launch({headless:true});const a=await context(browser),b=await context(browser),p=a.page,q=b.page;
 try{
  await Promise.all([p.goto(origin+'/index.html?page=backup'),q.goto(origin+'/index.html?page=backup')]);
  await Promise.all([p,q].map(x=>x.waitForFunction(()=>typeof go==='function'&&document.querySelector('#view').children.length>0)));
  await login(p,A,{fresh:true});await login(q,B,{fresh:true});
  ok(await p.evaluate(()=>storageMode==='cloud'&&!!cloudKey),'real Auth and encrypted new cloud account');
  await addEntry(p,marker);
  const legacyToken=await p.evaluate(()=>cloudSession.token);
  const rows=await required('/rest/v1/mva_saves?select=payload&user_id=eq.'+A.id,{token:legacyToken});
  ok(rows.length===1&&rows[0].payload.v===2&&!!rows[0].payload.ciphertext&&!JSON.stringify(rows).includes(marker),'legacy diary save is encrypted on real PostgREST');
  // Seed the seven encrypted groups using the real app adapter and a test-only administrative opt-in.
  await p.evaluate(async()=>{const groups=window.MVACloudMigrationCodec.split(db);await createCloudDataAccess().writeBatch(Object.keys(groups).map(type=>({type,value:groups[type],expectedRevision:0})))});
  await logout(p);
  await required('/auth/v1/admin/users/'+A.id,{method:'PUT',body:{app_metadata:{mva_preview_runtime:true,mva_legacy_writes_blocked:true}}});
  await login(p,A);
  ok(await p.evaluate(()=>cloudSession.previewRuntime&&!!cloudRuntime&&db.entries.length===1),'grouped Preview runtime loads seven real encrypted groups');
  const groupedToken=await p.evaluate(()=>cloudSession.token);
  await addEntry(p,marker+'-GROUPED');
  const groups=await required('/rest/v1/mva_data?select=data_type,payload,revision&order=data_type',{token:groupedToken});
  ok(groups.length===7&&groups.every(g=>g.payload.algorithm==='A256GCM'&&g.payload.ciphertext)&&groups.find(g=>g.data_type==='entries').revision===2&&!JSON.stringify(groups).includes(marker),'real grouped write, encrypted entries and revision read-back');
  const bToken=await q.evaluate(()=>cloudSession.token);
  const foreign=await required('/rest/v1/mva_data?select=data_type&user_id=eq.'+A.id,{token:bToken});
  const foreignLegacy=await required('/rest/v1/mva_saves?select=payload&user_id=eq.'+A.id,{token:bToken});
  ok(foreign.length===0&&foreignLegacy.length===0,'account B cannot read A diary via RLS');
  await community(p);await community(q);await privacy(p,A,false);await privacy(q,B,true);
  await search(q,A.name);
  ok(await act(q,'request').count()===0,'A opt-out prevents incoming contact request');
  await search(p,B.name);await act(p,'request').click();await settled(p);await tab(p,'outgoing').click();await settled(p);
  ok(await act(p,'withdraw').count()===1&&await act(p,'compose-to').count()===0,'opted-out A can send; pending contact cannot compose');
  const blocked=await rpc(groupedToken,'send',{client_id:randomUUID(),user_id:B.id,subject:'Not allowed yet',body:'synthetic'});
  ok(!blocked.ok,'real backend denies message before consent');
  await tab(q,'incoming').click();await settled(q);await act(q,'accept').click();await settled(q);
  await tab(q,'contacts').click();await settled(q);await tab(p,'contacts').click();await settled(p);
  ok(await act(q,'compose-to').count()===1&&await act(p,'compose-to').count()===1,'accepted contact visible to both users');
  await send(p,B.id,subject,'Synthetic browser body A to B');
  await tab(q,'inbox').click();await settled(q);await root(q).getByRole('button',{name:subject,exact:true}).click();await settled(q);
  ok((await root(q).locator('.mva-community-message-body').textContent()).includes('Synthetic browser body A to B'),'real message delivered and read in browser B');
  await send(q,A.id,subject+' reply','Synthetic browser body B to A');
  await tab(p,'inbox').click();await settled(p);await root(p).getByRole('button',{name:subject+' reply',exact:true}).waitFor();
  ok(true,'reply delivered to browser A');
  await required('/rest/v1/rpc/mva_community_official_send',{method:'POST',body:{p_batch:randomUUID(),p_recipients:[A.id],p_area:'system',p_subject:official,p_body:'Synthetic official message',p_allow_reply:false}});
  await refresh(p);await root(p).getByRole('button',{name:official,exact:true}).click();await settled(p);
  ok((await root(p).locator('.mva-community-message-body').textContent()).includes('Synthetic official message'),'official MVA message reaches opted-out account');
  const old=await p.evaluate(()=>cloudSession.token);
  await logout(p);
  ok(await p.evaluate(()=>db.entries.length===0)&&!(await root(p).textContent()).includes(official),'profile logout clears private diary view and mailbox');
  ok(!(await rpc(old,'counts')).ok,'server rejects the previous JWT after real logout');
  await login(p,B);
  await community(p);
  ok(!(await root(p).textContent()).includes(official)&&await p.evaluate(()=>db.entries.length===0),'same browser can log in as B without seeing A diary or official mail');
  await logout(p);await login(p,A);
  ok(await p.evaluate(note=>db.entries.some(x=>x.notes===note)&&db.entries.some(x=>x.notes===note+'-GROUPED'),marker),'A can reopen both encrypted diary entries');
  await community(p);await root(p).getByRole('button',{name:official,exact:true}).waitFor();
  ok(true,'A mailbox is restored after new authentication');
  const oldLocal=await p.evaluate(()=>cloudSession.token);await go(p,'backup');await p.locator('[data-action="switch-local"]').click();
  await p.waitForFunction(()=>storageMode==='local'&&cloudSession===null,null,{timeout:40000});
  ok(await p.evaluate(note=>db.entries.some(x=>x.notes===note),marker)&&!(await rpc(oldLocal,'counts')).ok,'switch to local preserves diary and revokes community session');
  // Reload tests actual persistence, not a fabricated storage adapter.
  await p.reload();await p.waitForFunction(note=>db.entries.some(x=>x.notes===note),marker,{timeout:20000});
  ok(true,'verified IndexedDB local copy survives reload');
  await logout(q);
  console.log('RESULT: '+checks+' true Auth / encrypted storage / Community browser checks passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exit(1)});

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
// The normal Preview now uses the account entitlement gate. This suite exercises
// the older isolated backend contract, not the live account entitlements.
// Fail closed if its integration or the real session checks change.
const isolatedDeclaration=/^const MVA_COMMUNITY_ISOLATED=.*;$/m;
assert.match(bridge,isolatedDeclaration,'Expected isolated runtime selector');
assert.match(bridge,/const MVA_COMMUNITY_LIVE_ENABLED=MVA_COMMUNITY_ISOLATED\|\|window\.MVACommunityAccount\?\.enabled===true;/,'Normal Preview must retain its entitlement gate');
assert.match(bridge,/function mvaCommunityEligible\(session\)\{return MVA_COMMUNITY_ISOLATED\|\|window\.MVACommunityAccount\?\.allowed\(session\)===true\}/,'Normal Preview must retain its per-session eligibility check');
assert.match(bridge,/function mvaCommunityLiveSigned\(\)\{return MVA_COMMUNITY_LIVE_ENABLED&&storageMode==='cloud'&&!!cloudSession\?\.userId&&!!cloudSession\?\.token&&mvaCommunityEligible\(cloudSession\)&&!mvaCommunityBlockedSessions\.has\(cloudSession\)\}/,'Cloud session and blocked-session guard must remain intact');
// Override only the isolated selector in the fully intercepted virtual browser.
// All application requests still route exclusively to disposable localhost.
const isolatedBridge=bridge.replace(isolatedDeclaration,'const MVA_COMMUNITY_ISOLATED=true;');
assert.notEqual(isolatedBridge,bridge);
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
async function context(browser,mobile=false){
 const network={offline:false,cutOnLogout:false,logoutChoice:'accept',logoutCalls:0,dialogs:[]};
 const ctx=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1365,height:900},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1,reducedMotion:'reduce',serviceWorkers:'block'});
 await ctx.route('**/*',async route=>{
  const req=route.request(),u=req.url();
  // Never continue a request to the network. The apparent Preview origin is fully virtual.
  if(!u.startsWith(origin+'/'))return route.abort();
  const path=u.slice(origin.length);
  try{
   if(path.startsWith('/cloud-config.js'))return route.fulfill({contentType:'application/javascript',body:'window.MVA_CLOUD='+JSON.stringify({url:origin,apiKey:anon})+';'});
   if(path.startsWith('/community-app.js'))return route.fulfill({contentType:'application/javascript',body:isolatedBridge});
   if(/^\/(auth|rest|storage)\/v1\//.test(path)){
    if(path.startsWith('/auth/v1/logout')){network.logoutCalls++;if(network.cutOnLogout){network.cutOnLogout=false;network.offline=true}}
    if(network.offline)return route.abort('internetdisconnected');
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
 page.on('dialog',d=>{
  const msg=d.message();network.dialogs.push(msg);
  if(msg.includes('Server hat die Abmeldung nicht bestätigt'))return network.logoutChoice==='cancel'?d.dismiss():d.accept();
  return d.accept(); // synthetic account's confirmations
 });
 return {ctx,page,network};
}
const root=p=>p.locator('#mva-community-root');
const tab=(p,t)=>root(p).locator('[data-community-action="tab"][data-value="'+t+'"]');
const act=(p,a)=>root(p).locator('[data-community-action="'+a+'"]');
async function settled(p){await root(p).locator('.mva-community-panel[aria-busy="false"]').waitFor();await p.waitForFunction(()=>!document.querySelector('#mva-community-root button:disabled'));assert.equal(await root(p).locator('[role="alert"]').count(),0,'Community displayed an error')}
async function go(p,t){await p.evaluate(t=>go(t),t)}
async function login(p,u,{fresh=false}={}){
 await go(p,'backup');await p.locator('#cloud-email').fill(u.email);await p.locator('#cloud-pass').fill(u.password);await p.locator('#cloud-connect').click();
 // The real app checks document acknowledgments before opening an encrypted save.
 // Confirm only in this synthetic, isolated browser; never skip or preseed the check.
 await p.waitForFunction(()=>!!document.querySelector('dialog.account-confirmations[open]')||!!document.querySelector('#recovery-code-value')||!!document.querySelector('[name="cloud-choice"]')||storageMode==='cloud',null,{timeout:40000});
 const legal=p.locator('dialog.account-confirmations[open]');
 if(fresh){
  await legal.waitFor({timeout:10000});
  assert.equal(await legal.locator('input[required][type="checkbox"]').count(),3,'Fresh account must acknowledge the three current documents');
  for(const name of ['terms','privacy','dataSecurity'])await legal.locator('input[name="'+name+'"]').check();
  await legal.locator('button[type="submit"]').click();await legal.waitFor({state:'detached'});

 }else{
  assert.equal(await legal.count(),0,'Previously confirmed account must not prompt again for unchanged documents');
 }
 if(fresh){
  const recovery=p.locator('dialog[open]').filter({has:p.locator('#recovery-code-value')});
  await recovery.waitFor({timeout:40000});
  const done=recovery.locator('button.primary');
  assert.equal(await done.isEnabled(),false,'Recovery dialog must require storage confirmation');
  await p.keyboard.press('Escape');
  assert.ok(await recovery.isVisible(),'Escape must not dismiss the only recovery-code display');
  await recovery.locator('input[type="checkbox"]').check();
  await done.click();
  await recovery.waitFor({state:'detached'});
 }
 else{
  // Legacy accounts have a storage-choice modal; the grouped account must not.
  const choice=p.locator('[name="cloud-choice"][value="cloud"]');
  await p.waitForFunction(()=>storageMode==='cloud'||!!document.querySelector('[name="cloud-choice"]'),null,{timeout:40000});
  if(await choice.count()){await choice.check();await p.locator('#modal-save').click()}
 }
 await p.waitForFunction(()=>storageMode==='cloud'&&cloudSession!==null&&cloudSavedRevision===cloudSaveRevision,null,{timeout:40000});
 if(fresh){
  // The dialog closes before Auth writes the acknowledgments. Verify after the
  // actual sign-in and encrypted save have completed, not while PUT is in flight.
  const forUser=await required('/auth/v1/admin/users/'+u.id);
  const acks=(forUser.user_metadata||forUser.user?.user_metadata)?.mva_legal_v1||{};
  const expected=await p.evaluate(()=>accountDocuments.map(([key,,version])=>({key,version})));
  ok(expected.length===3&&expected.every(({key,version})=>acks[key]?.accepted===true&&acks[key].version===version&&Number.isFinite(Date.parse(acks[key].acceptedAt))),'fresh synthetic account acknowledges current terms, privacy and security documents');
 }
}
async function logout(p){await p.locator('#profile-trigger').click();await p.locator('[data-profile-action="logout"]').click();await p.waitForFunction(()=>storageMode==='local'&&cloudSession===null,null,{timeout:40000})}
async function community(p){await go(p,'community');await settled(p)}
async function privacy(p,u,pref){
 // The current client binds the nickname to the account and must not edit it
 // in the mailbox. Only this disposable legacy backend has a profile_set
 // nickname operation; use the synthetic user's JWT to provision/change
 // the older fixture, never a service key or an interception of the UI guard.
 const token=await p.evaluate(()=>cloudSession.token);
 const existing=await rpc(token,'profile');
 assert.ok(existing.ok,'Isolated profile lookup failed');
 if(existing.data?.nickname!==u.name){
  const setup=await rpc(token,'profile_set',{nickname:u.name});
  assert.ok(setup.ok&&setup.data?.nickname===u.name,'Isolated legacy nickname fixture not confirmed');
 }
 await tab(p,'privacy').click();await settled(p);
 const f=root(p).locator('#mva-community-privacy'),nickname=f.locator('[name=nickname]');
 assert.equal(await nickname.getAttribute('readonly'),'', 'Live nickname must remain read-only in the mailbox');
 assert.equal(await nickname.inputValue(),u.name,'Mailbox must reflect the confirmed nickname');
 await f.locator('[name=accept_requests]').selectOption(String(pref));
 await f.locator('button[type=submit]').click();await settled(p);
 const saved=await rpc(token,'profile');
 assert.ok(saved.ok&&saved.data?.nickname===u.name&&saved.data.accept_requests===pref,'Privacy save must preserve nickname and persist requests preference');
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
async function forumList(p){
 await go(p,'forum');
 await p.waitForFunction(()=>!!document.querySelector('#forum-back')||!!document.querySelector('.forum-category-section'));
 if(await p.locator('#forum-back').count()){await p.locator('#forum-back').click();await p.locator('.forum-category-section').first().waitFor()}
}
async function openTopic(p,id){
 await forumList(p);await p.locator('[data-forum-topic="'+id+'"]').click();await p.locator('.forum-topic-detail').waitFor();
}
async function profileLogoutClick(p){await p.locator('#profile-trigger').click();await p.locator('[data-profile-action="logout"]').click()}
async function mobileLayout(p){
 return p.evaluate(()=>{
  const root=document.querySelector('#mva-community-root'),r=root.getBoundingClientRect(),width=document.documentElement.clientWidth;
  return width<=400&&r.left>=-1&&r.right<=width+1&&root.scrollWidth<=root.clientWidth+1&&document.documentElement.scrollWidth<=width+1&&
   [...root.querySelectorAll('.mva-community-tabs button')].every(b=>b.getBoundingClientRect().height>=44);
 });
}
async function rpc(token,action,payload={}){return request('/rest/v1/rpc/mva_community',{token,method:'POST',body:{p_action:action,p_payload:payload}})}
async function checkPublicNicknameUi(browser){
 let n=0;
 const app=fs.readFileSync('app.js','utf8'),community=fs.readFileSync('community-app.js','utf8');
 const start=app.indexOf('async function forumPage'),end=app.indexOf('\nfunction contact',start),helperStart=community.indexOf('async function mvaCommunityForumDisplayName'),helperEnd=community.indexOf('\ndocument.addEventListener',helperStart);
 assert.ok(start>=0&&end>start&&helperStart>=0&&helperEnd>helperStart);
 const fixtureSource="\nlet cloudSession={userId:\"synthetic-A\",token:\"fixture-token\"},storageMode='cloud',MVA_COMMUNITY_ISOLATED=false,diaryQA=false,page='forum',forumViewGeneration=0,selectedForumTopic=null;\nlet fixture={active:true,nickname:'FixtureNick',calls:[],go:null,profileError:false,statusError:false,live:true,switchDuringProfile:false};\nconst $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>\"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[x]));\nconst mvaCommunityLiveSigned=()=>fixture.live&&!!cloudSession&&storageMode==='cloud';\nconst mvaCommunityRpc=session=>async action=>{if(action==='status'){if(fixture.statusError)throw Error('offline');return{active:fixture.active,nickname:fixture.nickname}}if(action==='profile'){if(fixture.profileError)throw Error('offline');if(fixture.switchDuringProfile)cloudSession={userId:\"synthetic-B\",token:\"fixture-token-B\"};return{nickname:fixture.active?fixture.nickname:null}}throw Error('unexpected RPC')};\nconst cloudReady=()=>true,forumText=(de,en,fr)=>({de,en,fr}[fixture.lang||'de']||de),localeText=k=>k,header=()=>'',forumRulesHtml=()=>'',forumDate=()=>'',ensureSupportFooter=()=>{},mvaCommunityForumAuthorLabel=x=>esc(x.display_name);\nconst FORUM_CATEGORIES=[{id:'one',de:'Test',en:'Test',fr:'Test'}];\nconst cloudFetch=async(path,opt={})=>{fixture.calls.push({path,method:opt.method||'GET',body:opt.body?JSON.parse(opt.body):null});if(opt.method==='POST')return {};if(path.includes('mva_forum_topics'))return[{id:'t1',category:'one',title:'Fiktives Thema',body:'Test',display_name:'FixtureOther',created_at:'2026-12-26'}];if(path.includes('mva_forum_replies'))return [];if(path.includes('mva_guestbook'))return [{id:'g1',display_name:'FixtureOther',created_at:'2026-12-26',message:'Fiktiver Eintrag'}];throw Error('unexpected fetch')};\nconst go=p=>fixture.go=p;\nconst openModal=(title,body,label,fn)=>{$('#modal-root').innerHTML=body+'<button id=\"modal-confirm\" type=\"button\">Confirm</button>';$('#modal-confirm').onclick=()=>Promise.resolve(fn()).catch(e=>{fixture.error=e.message})};\nconst toast=()=>{};\nwindow.MVAVisibility={html:()=>'',text:()=>''};window.MVA_LOCALES={getLanguage:()=>fixture.lang||'de'};\nwindow.setup=async (route,config={})=>{Object.assign(fixture,config);page=route;if(config.guest)cloudSession=null;await (route==='forum'?forumPage:guestbook)($('#root'));};\ndocument.addEventListener('click',e=>{const el=e.target.closest('[data-page]');if(el)go(el.dataset.page)});\nwindow.fixture=fixture;\n"+'\n'+app.slice(start,end)+'\n'+community.slice(helperStart,helperEnd);
async function test(name,fn){const p=await browser.newPage();await p.route('**/*',r=>r.fulfill({status:200,contentType:'text/html',body:'<main id="root"></main><div id="modal-root"></div>'}));await p.goto('https://fixture.invalid');await p.addScriptTag({content:fixtureSource});try{await fn(p);console.log('PASS',name);n++}finally{await p.close()}}
const count=(p,s)=>p.locator(s).count(),calls=p=>p.evaluate(()=>fixture.calls.filter(x=>x.method==='POST')),setup=(p,route,cfg)=>p.evaluate(([r,c])=>setup(r,c),[route,cfg]);
await test('guest public forum reading, no writing',async p=>{await setup(p,'forum',{guest:true});assert.equal(await count(p,'[data-forum-topic]'),1);assert.equal(await count(p,'#forum-new-topic'),0);await p.locator('[data-forum-topic]').click();await p.waitForSelector('#forum-back');assert.equal(await count(p,'#forum-reply-form'),0)});
await test('registered without nickname: forum links to confirmation',async p=>{await setup(p,'forum',{active:false,nickname:''});assert.equal(await count(p,'[data-forum-topic]'),1);assert.equal(await count(p,'#forum-new-topic'),0);await p.locator('#forum-profile-setup').click();assert.equal(await p.evaluate(()=>fixture.go),'community');await p.locator('[data-forum-topic]').click();await p.waitForSelector('#forum-back');assert.equal(await count(p,'#forum-reply-form'),0)});
await test('confirmed forum topic uses current verified nickname',async p=>{await setup(p,'forum',{});await p.locator('#forum-new-topic').click();await p.locator('#forum-title').fill('Fiktives Thema');await p.locator('#forum-body').fill('Fiktiver Inhalt');await p.locator('#modal-confirm').click();await p.waitForFunction(()=>fixture.calls.some(x=>x.method==='POST'));let [req]=await calls(p);assert.equal(req.body.display_name,'FixtureNick');assert.equal(req.body.status,'pending');assert.equal(req.body.author_id,'synthetic-A')});
await test('confirmed forum reply uses verified nickname',async p=>{await setup(p,'forum',{});await p.locator('[data-forum-topic]').click();await p.locator('#forum-reply-body').fill('Fiktive Antwort');await p.locator('#forum-reply-form button').click();await p.waitForFunction(()=>fixture.calls.some(x=>x.method==='POST'));const [req]=await calls(p);assert.equal(req.body.display_name,'FixtureNick');assert.equal(req.body.topic_id,'t1');assert.equal(req.body.status,'pending')});
await test('guestbook guest reading, no writing',async p=>{await setup(p,'guestbook',{guest:true});assert.equal(await count(p,'.guestbook-entry'),1);assert.equal(await count(p,'#guestbook-form'),0)});
await test('guestbook inactive account gets confirmation button, no free-name input',async p=>{await setup(p,'guestbook',{active:false,nickname:''});assert.equal(await count(p,'.guestbook-entry'),1);assert.equal(await count(p,'#guestbook-message'),0);assert.equal(await count(p,'#guestbook-name'),0);await p.locator('#guestbook-form [data-page="community"]').click();assert.equal(await p.evaluate(()=>fixture.go),'community')});
await test('guestbook confirmed account posts verified nickname',async p=>{await setup(p,'guestbook',{});assert.equal(await p.locator('.guestbook-profile-nickname').innerText(),'FixtureNick');assert.equal(await count(p,'#guestbook-name'),0);await p.locator('#guestbook-message').fill('Fiktiver Eintrag');await p.locator('#guestbook-form button[type=submit]').click();await p.waitForFunction(()=>fixture.calls.some(x=>x.method==='POST'));const [req]=await calls(p);assert.equal(req.body.display_name,'FixtureNick');assert.equal(req.body.status,'pending')});
await test('forum profile lookup error does not send',async p=>{await setup(p,'forum',{profileError:true});await p.locator('#forum-new-topic').click();await p.locator('#forum-title').fill('Fiktiv');await p.locator('#forum-body').fill('Fiktiv');await p.locator('#modal-confirm').click();await p.waitForFunction(()=>fixture.error==='offline');assert.equal((await calls(p)).length,0)});
await test('guestbook account switch during lookup does not send',async p=>{await setup(p,'guestbook',{switchDuringProfile:true});await p.locator('#guestbook-message').fill('Fiktiv');await p.locator('#guestbook-form button[type=submit]').click();await p.waitForFunction(()=>document.querySelector('#guestbook-feedback').textContent==='guestbook.submitError');assert.equal((await calls(p)).length,0)});
await test('unavailable status leaves public content accessible but no posting',async p=>{await setup(p,'forum',{statusError:true});assert.equal(await count(p,'[data-forum-topic]'),1);assert.equal(await count(p,'#forum-new-topic'),0);await setup(p,'guestbook',{statusError:true});assert.equal(await count(p,'.guestbook-entry'),1);assert.equal(await count(p,'#guestbook-message'),0)});

 console.log('RESULT: '+n+' mock public nickname browser checks passed');
}

(async()=>{
 const A=await user('Browser-Test-A'),B=await user('Browser-Test-B'),C=await user('Browser-Test-C');
 const browser=await chromium.launch({headless:true});const a=await context(browser),b=await context(browser,true),guest=await context(browser,true),p=a.page,q=b.page,g=guest.page;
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
  await community(p);
  // Use real mobile navigation, not a programmatic go() for this check.
  await q.locator('.mobile-nav [data-page="more"]').click();await q.locator('#view [data-page="community"]').click();await settled(q);
  ok(await mobileLayout(q),'390px mobile navigation and mailbox fit; tab touch targets at least 44px');
  await privacy(p,A,false);await privacy(q,B,true);
  // Direct API clients cannot choose a false nick, reassign authorship or self-approve.
  const forgedTitle='Synthetic direct API '+randomUUID();
  await required('/rest/v1/mva_forum_topics',{token:bToken,method:'POST',body:{author_id:B.id,display_name:'MVA System',category:'general',title:forgedTitle,body:'Synthetic forged name test',status:'pending'}});
  const forgedRows=await required('/rest/v1/mva_forum_topics?select=id,author_id,status,display_name,body&author_id=eq.'+B.id,{token:bToken});
  const forged=forgedRows[0];
  ok(forgedRows.length===1&&forged.author_id===B.id&&forged.display_name===B.name&&forged.status==='pending','server replaces a forged direct-API topic nickname with the verified profile nickname');
  const foreignAuthor=await request('/rest/v1/mva_forum_topics',{token:bToken,method:'POST',body:{author_id:A.id,display_name:A.name,category:'general',title:'Synthetic foreign author',body:'Synthetic',status:'pending'}});
  ok(!foreignAuthor.ok,'direct API cannot submit a topic as another account');
  const forgedPatch=await request('/rest/v1/mva_forum_topics?id=eq.'+forged.id,{token:bToken,method:'PATCH',body:{display_name:A.name}});
  const reassignment=await request('/rest/v1/mva_forum_topics?id=eq.'+forged.id,{token:bToken,method:'PATCH',body:{author_id:A.id}});
  ok(!forgedPatch.ok&&!reassignment.ok,'direct API cannot overwrite a topic nickname or author_id');
  const selfApprove=await request('/rest/v1/mva_forum_topics?id=eq.'+forged.id,{token:bToken,method:'PATCH',body:{status:'approved'}});
  ok(!selfApprove.ok,'ordinary author cannot self-approve a pending forum topic');
  await required('/rest/v1/mva_forum_topics?id=eq.'+forged.id,{token:bToken,method:'PATCH',body:{body:'Updated pending synthetic content'}});
  const edited=await required('/rest/v1/mva_forum_topics?select=id,body,display_name,status&id=eq.'+forged.id,{token:bToken});
  ok(edited[0].body==='Updated pending synthetic content'&&edited[0].display_name===B.name&&edited[0].status==='pending','legitimate edit keeps original verified nickname and moderation state');
  // Real forum creation under the verified Community nickname; moderation stays separate.
  await forumList(p);await p.locator('#forum-new-topic').click();
  const forumTitle='Synthetic forum '+randomUUID();
  await p.locator('#forum-title').fill(forumTitle);await p.locator('#forum-body').fill('Synthetic topic for contact integration');
  await p.locator('#modal-save').click();await p.locator('#forum-title').waitFor({state:'detached'});
  const topics=await required('/rest/v1/mva_forum_topics?select=id,author_id,status,display_name&author_id=eq.'+A.id);
  const topic=topics[0];ok(topics.length===1&&topic.status==='pending'&&topic.display_name===A.name,'real forum topic stored pending with verified nickname');
  const unpublished=await rpc(bToken,'forum_author',{post_type:'topic',post_id:topic.id});
  ok(unpublished.ok&&unpublished.data.length===0,'unpublished topic cannot disclose contact through RPC');
  // Even an approved reply under a nonpublic parent is not a valid contact entry point.
  const hiddenReply=randomUUID();
  await required('/rest/v1/mva_forum_replies',{method:'POST',body:{id:hiddenReply,topic_id:topic.id,author_id:A.id,display_name:A.name,body:'Synthetic nonpublic parent',status:'approved'}});
  const hiddenParent=await rpc(bToken,'forum_author',{post_type:'reply',post_id:hiddenReply});
  ok(hiddenParent.ok&&hiddenParent.data.length===0,'approved reply under pending parent is not discoverable');
  await required('/rest/v1/mva_forum_replies?id=eq.'+hiddenReply,{method:'DELETE'});
  const malformed=await rpc(bToken,'forum_author',{post_type:'topic',post_id:'not-a-uuid'});
  const anonymous=await rpc(anon,'forum_author',{post_type:'topic',post_id:topic.id});
  ok(!malformed.ok&&!anonymous.ok,'malformed and anonymous direct lookups rejected');
  await required('/rest/v1/mva_forum_topics?id=eq.'+topic.id,{method:'PATCH',body:{status:'approved'}});
  const publicRead=await required('/rest/v1/mva_forum_topics?select=id,display_name,status&id=eq.'+topic.id,{token:anon});
  const privateCol=await request('/rest/v1/mva_forum_topics?select=id,author_id&id=eq.'+topic.id,{token:anon});
  const wildcard=await request('/rest/v1/mva_forum_topics?select=*&id=eq.'+topic.id,{token:anon});
  const authorFilter=await request('/rest/v1/mva_forum_topics?select=id&author_id=eq.'+A.id,{token:anon});
  ok(publicRead.length===1&&!Object.hasOwn(publicRead[0],'author_id')&&!privateCol.ok&&!wildcard.ok&&!authorFilter.ok,'public approved posts readable by explicit fields; guests cannot read or filter by Auth author UUID');
  await openTopic(q,topic.id);
  const topicLink=q.locator('.forum-topic-detail [data-community-forum-post]');
  ok(await topicLink.textContent()===A.name&&(await topicLink.getAttribute('data-community-forum-post'))===topic.id,'mobile forum links published post, not Auth user ID');
  await topicLink.click();await settled(q);
  ok(await root(q).locator('.mva-community-person strong').textContent()===A.name&&await act(q,'request').count()===0,'forum author opt-out disables incoming request');
  ok(await mobileLayout(q),'mobile contact view fits without horizontal overflow');
  await openTopic(q,topic.id);
  await required('/rest/v1/mva_forum_replies',{token:bToken,method:'POST',body:{author_id:B.id,display_name:'MVA System',topic_id:topic.id,body:'Synthetic direct reply nickname test',status:'pending'}});
  const forgedReplies=await required('/rest/v1/mva_forum_replies?select=id,display_name,author_id,status&topic_id=eq.'+topic.id,{token:bToken});
  const forgedReply=forgedReplies[0];
  ok(forgedReplies.length===1&&forgedReply.display_name===B.name&&forgedReply.author_id===B.id,'server replaces forged direct-API reply nickname');
  const replyPatch=await request('/rest/v1/mva_forum_replies?id=eq.'+forgedReply.id,{token:bToken,method:'PATCH',body:{display_name:A.name}});
  const replyAuthor=await request('/rest/v1/mva_forum_replies?id=eq.'+forgedReply.id,{token:bToken,method:'PATCH',body:{author_id:A.id}});
  ok(!replyPatch.ok&&!replyAuthor.ok,'reply authorship and display name cannot be changed through API');
  await required('/rest/v1/mva_forum_replies?id=eq.'+forgedReply.id,{method:'DELETE'});
  await q.locator('#forum-reply-body').fill('Synthetic reply for contact integration');await q.locator('#forum-reply-form button[type=submit]').click();
  await q.waitForFunction(()=>document.querySelector('#forum-reply-feedback')?.textContent.includes('Freigabe'));
  const replies=await required('/rest/v1/mva_forum_replies?select=id,author_id,status,display_name&topic_id=eq.'+topic.id);
  const reply=replies[0];ok(replies.length===1&&reply.status==='pending'&&reply.display_name===B.name,'real reply uses verified nickname and remains pending');
  const pendingReply=await rpc(groupedToken,'forum_author',{post_type:'reply',post_id:reply.id});
  ok(pendingReply.ok&&pendingReply.data.length===0,'pending reply cannot disclose contact');
  await required('/rest/v1/mva_forum_replies?id=eq.'+reply.id,{method:'PATCH',body:{status:'approved'}});
  // In the disposable legacy contract only: a published old nickname must still resolve to the original author after a fixture rename.
  const oldName=B.name;B.name='Browser-Renamed-B';await community(q);await privacy(q,B,true);
  await openTopic(p,topic.id);
  ok(await p.locator('.forum-topic-detail [data-community-forum-post]').count()===0,'own forum author is not a contact action');
  const replyLink=p.locator('.forum-reply [data-community-forum-post]');
  ok(await replyLink.textContent()===oldName,'approved reply retains its historical display name');
  await replyLink.click();await settled(p);
  ok(await root(p).locator('.mva-community-person strong').textContent()===B.name&&await act(p,'request').getAttribute('data-value')===B.id,'old nickname resolves only to the same current author');
  // Guests may read approved posts without private contact actions.
  await g.goto(origin+'/index.html?page=forum');await g.locator('.forum-category-section').first().waitFor();
  await openTopic(g,topic.id);
  ok(await g.locator('[data-community-forum-post]').count()===0,'guest has no Forum contact links');
  const publicReplies=await required('/rest/v1/mva_forum_replies?select=id,display_name,body&topic_id=eq.'+topic.id,{token:anon});
  const replyPrivate=await request('/rest/v1/mva_forum_replies?select=author_id&id=eq.'+reply.id,{token:anon});
  ok(publicReplies.length===1&&publicReplies[0].id===reply.id&&!replyPrivate.ok,'guest can read approved reply text but not its internal author UUID');
  // New registered users without a Community profile are guided to choose their nickname.
  await login(g,C,{fresh:true});const cToken=await g.evaluate(()=>cloudSession.token);await openTopic(g,topic.id);
  ok(await g.locator('#forum-profile-setup').isVisible()&&await g.locator('#forum-new-topic').count()===0&&await g.locator('#forum-reply-form').count()===0,'registered user without a profile sees nickname setup instead of posting forms');
  const missingProfile=await request('/rest/v1/mva_forum_topics',{token:cToken,method:'POST',body:{author_id:C.id,display_name:'Made up name',category:'general',title:'No profile',body:'Synthetic',status:'pending'}});
  ok(!missingProfile.ok&&String(missingProfile.data?.message||'').includes('MVA_PROFILE_REQUIRED'),'direct forum submission without verified profile is denied');
  await g.locator('#forum-profile-setup').click();await settled(g);
  ok(await root(g).locator('#mva-community-privacy').isVisible(),'isolated missing-profile setup opens Community privacy form (read-only account nickname)');
  await privacy(g,C,false);
  // A stale moderator JWT must not grant privileges after server-side role removal.
  await required('/auth/v1/admin/users/'+C.id,{method:'PUT',body:{app_metadata:{forum_role:'moderator'}}});
  const mod=await required('/auth/v1/token?grant_type=password',{token:anon,method:'POST',body:{email:C.email,password:C.password}});
  await required('/rest/v1/mva_forum_topics?id=eq.'+forged.id,{token:mod.access_token,method:'PATCH',body:{status:'approved'}});
  const moderated=await required('/rest/v1/mva_forum_topics?select=status,display_name&id=eq.'+forged.id,{token:mod.access_token});
  ok(moderated[0].status==='approved'&&moderated[0].display_name==='Browser-Test-B','current moderator can approve without changing the historical author nickname');
  await required('/auth/v1/admin/users/'+C.id,{method:'PUT',body:{app_metadata:{forum_role:null}}});
  const revokedMod=await request('/rest/v1/mva_forum_topics?id=eq.'+forged.id,{token:mod.access_token,method:'PATCH',body:{status:'rejected'}});
  ok(!revokedMod.ok&&String(revokedMod.data?.message||'').includes('MVA_FORUM_MODERATION_REQUIRED'),'stale moderator role in a valid JWT cannot moderate after server-side role removal');
  await required('/auth/v1/logout?scope=local',{token:mod.access_token,method:'POST',body:{}});
  await required('/rest/v1/mva_forum_topics?id=eq.'+forged.id,{method:'DELETE'});
  await logout(g);
  await act(p,'request').click();await settled(p);
  ok(await act(p,'withdraw').count()===1&&await act(p,'compose-to').count()===0,'forum view refresh keeps the exact pending contact after rename');
  await tab(p,'outgoing').click();await settled(p);
  ok(await act(p,'withdraw').count()===1&&await act(p,'compose-to').count()===0,'opted-out A can send; pending contact cannot compose');
  const blocked=await rpc(groupedToken,'send',{client_id:randomUUID(),user_id:B.id,subject:'Not allowed yet',body:'synthetic'});
  ok(!blocked.ok,'real backend denies message before consent');
  await tab(q,'incoming').click();await settled(q);await act(q,'accept').click();await settled(q);
  await tab(q,'contacts').click();await settled(q);await tab(p,'contacts').click();await settled(p);
  ok(await act(q,'compose-to').count()===1&&await act(p,'compose-to').count()===1,'accepted contact visible to both users');
  await send(p,B.id,subject,'Synthetic browser body A to B');
  await tab(q,'inbox').click();await settled(q);await root(q).getByRole('button',{name:subject,exact:true}).click();await settled(q);
  ok((await root(q).locator('.mva-community-message-body').textContent()).includes('Synthetic browser body A to B'),'real message delivered and read in mobile browser B');
  ok(await mobileLayout(q),'mobile message detail and touch targets fit');
  await act(q,'back').click();await settled(q);
  const mobileCard=await q.locator('.mva-community-table tbody tr').first().evaluate(el=>({display:getComputedStyle(el).display,width:el.getBoundingClientRect().width,button:el.querySelector('button').getBoundingClientRect().height}));
  ok(mobileCard.display==='block'&&mobileCard.width<=390&&mobileCard.button>=44&&await mobileLayout(q),'mobile inbox renders readable cards with 44px subject links');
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
  // Lose connectivity before server logout (the actual request is not delivered).
  // The already confirmed grouped save and portable local snapshot must be retained.
  const uncertain=await p.evaluate(()=>cloudSession.token);
  a.network.cutOnLogout=true;a.network.logoutChoice='cancel';
  await go(p,'backup');await p.locator('[data-action="switch-local"]').click();
  await p.waitForFunction(()=>storageMode==='cloud'&&mvaCommunityExit===null&&!!cloudSession&&mvaCommunityBlockedSessions.get(cloudSession)==='uncertain',null,{timeout:40000});
  ok(a.network.dialogs.some(x=>x.includes('Server hat die Abmeldung nicht bestätigt'))&&await p.evaluate(note=>db.entries.some(x=>x.notes===note),marker),'network lost at logout: cancel retains cloud diary, warns explicitly and locks session');
  const localCopy=await p.evaluate(async note=>(await loadLocalSnapshot()).entries.some(x=>x.notes===note),marker);
  ok(localCopy,'portable local copy remains verified after uncertain logout');
  await go(p,'community');await root(p).locator('.mva-community-locked').waitFor();
  ok(!(await root(p).textContent()).includes(official)&&await p.locator('#community-count').isHidden()&&(await rpc(uncertain,'counts')).ok,'uncertain old JWT exists on server but UI is locked and badge hidden');
  a.network.offline=false;
  await go(p,'backup');
  const oldLocal=await p.evaluate(()=>cloudSession.token);await p.locator('[data-action="switch-local"]').click();
  await p.waitForFunction(()=>storageMode==='local'&&cloudSession===null,null,{timeout:40000});
  ok(await p.evaluate(note=>db.entries.some(x=>x.notes===note),marker)&&!(await rpc(oldLocal,'counts')).ok,'switch to local preserves diary and revokes community session');
  // Reload tests actual persistence, not a fabricated storage adapter.
  await p.reload();await p.waitForFunction(note=>db.entries.some(x=>x.notes===note),marker,{timeout:20000});
  ok(true,'verified IndexedDB local copy survives reload');
  // Full outage BEFORE confirmation of diary save: real REST requests abort; logout must never be attempted.
  await community(q);await tab(q,'contacts').click();await settled(q);await act(q,'block').click();await settled(q);
  const oldB=await q.evaluate(()=>cloudSession.token);
  const blockedAuthor=await rpc(oldB,'forum_author',{post_type:'topic',post_id:topic.id});
  ok(blockedAuthor.ok&&blockedAuthor.data.length===0,'forum author lookup respects contact blocks');
  await openTopic(q,topic.id);await q.locator('.forum-topic-detail [data-community-forum-post]').click();await settled(q);
  ok(await root(q).locator('.mva-community-person').count()===0&&await act(q,'request').count()===0,'blocked forum author cannot be contacted through UI');
  await community(q);const before=b.network.logoutCalls;
  b.network.offline=true;
  await profileLogoutClick(q);
  await q.waitForFunction(()=>storageMode==='cloud'&&cloudSession!==null&&mvaCommunityExit===null&&document.querySelector('#storage-status')?.textContent.includes('fehlgeschlagen'),null,{timeout:40000});
  ok(b.network.logoutCalls===before&&(await rpc(oldB,'counts')).ok,'full offline outage aborts sign-out before any unconfirmed save can be discarded');
  b.network.offline=false;await community(q);
  // If operator explicitly chooses local-only when the server could not be contacted,
  // keep the warning honest and never display the old private mailbox locally.
  b.network.cutOnLogout=true;b.network.logoutChoice='accept';await profileLogoutClick(q);
  await q.waitForFunction(()=>storageMode==='local'&&cloudSession===null,null,{timeout:40000});
  ok(b.network.dialogs.some(x=>x.includes('Server hat die Abmeldung nicht bestätigt'))&&(await rpc(oldB,'counts')).ok&&await q.locator('#community-count').isHidden(),'explicit local-only logout clears UI but does not claim remote session revoked');
  b.network.offline=false;await required('/auth/v1/logout?scope=local',{token:oldB,method:'POST',body:{}});
  ok(!(await rpc(oldB,'counts')).ok,'synthetic unconfirmed session is actually revoked in cleanup');
  // Further negative direct lookups after an actual revoked session.
  ok(!(await rpc(oldB,'forum_author',{post_type:'topic',post_id:topic.id})).ok,'forum author RPC rejects revoked JWT');
  const revokedWrite=await request('/rest/v1/mva_forum_topics',{token:oldB,method:'POST',body:{author_id:B.id,display_name:B.name,category:'general',title:'Revoked',body:'Synthetic',status:'pending'}});
  ok(!revokedWrite.ok&&String(revokedWrite.data?.message||'').includes('MVA_AUTH_REQUIRED'),'revoked but not yet expired Auth JWT cannot write to Forum');
  console.log('RESULT: '+checks+' true Auth / encrypted storage / Community / Forum / offline browser checks passed');
  await checkPublicNicknameUi(browser);
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exit(1)});

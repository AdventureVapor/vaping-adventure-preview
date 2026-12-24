// Real MVA DOM and logout paths with isolated fake Auth/REST; no external traffic.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path');
// Virtual Preview and mock REST; every request is fulfilled locally or aborted.
const base='https://adventurevapor.github.io/vaping-adventure-preview';
const fake='https://ujdygsdljidczyfkudox.supabase.co';
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.MVA_CHROMIUM||undefined});
 const p=await browser.newPage({viewport:{width:1365,height:900},serviceWorkers:'block'});
 const errors=[],calls=[];let checks=0,revoked=new Set(),release,hold=null;
 const ok=(v,label)=>{assert.ok(v,label);console.log('PASS '+(++checks)+': '+label)};
 const root=p.locator('#mva-community-root');
 p.on('pageerror',e=>errors.push(e.message));
 p.on('dialog',d=>d.dismiss());
 await p.route('**/*',async r=>{
  const u=r.request().url();
  if(u.startsWith(base+'/')){
   const file=new URL(u).pathname.slice('/vaping-adventure-preview/'.length)||'index.html';
   if(file==='cloud-config.js')return r.fulfill({contentType:'application/javascript',body:'window.MVA_CLOUD='+JSON.stringify({url:fake,apiKey:'fake-public'})+';'});
   try{return await r.fulfill({path:path.resolve(__dirname,'..',decodeURIComponent(file))})}catch{return r.abort()}
  }
  if(!u.startsWith(fake+'/')){if(u.includes('supabase.co'))errors.push('unexpected real Supabase request');return r.abort()}
  const auth=r.request().headers().authorization||'',who=auth==='Bearer fake-a'?'A':auth==='Bearer fake-b'?'B':null;
  const json=(status,data)=>r.fulfill({status,contentType:'application/json',body:JSON.stringify(data),headers:{'access-control-allow-origin':'*','access-control-allow-headers':'apikey,authorization,content-type','access-control-allow-methods':'GET,POST,OPTIONS'}});
  if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'apikey,authorization,content-type','access-control-allow-methods':'GET,POST,OPTIONS'}});
  if(u.endsWith('/auth/v1/logout?scope=local')){
   calls.push('logout:'+who);if(hold)await hold;revoked.add(who);return r.fulfill({status:204,headers:{'access-control-allow-origin':'*'}})
  }
  if(!who||revoked.has(who))return json(403,{message:'MVA_AUTH_REQUIRED',code:'42501'});
  if(u.endsWith('/auth/v1/user'))return json(200,{id:who,user_metadata:{}});
  if(u.endsWith('/rest/v1/rpc/mva_preview_community')){
   const {p_action}=r.request().postDataJSON();calls.push(p_action+':'+who);
   if(p_action==='status')return json(200,{active:true,nickname:'Test-'+who});
   if(p_action==='counts')return json(200,{unread:1,incoming:0});
   if(p_action==='profile')return json(200,{nickname:'Test-'+who,accept_requests:false,read_receipts:false,email_notifications:false});
   const message={id:'message-'+who,kind:'official',recipient_id:who,subject:'Private '+who,body:'Private body '+who,official_area:'system',allow_reply:false,created_at:'2026-12-20T12:00:00Z',read_at:null};
   if(p_action==='inbox')return json(200,[message]);if(p_action==='message')return json(200,message);if(p_action==='contacts')return json(200,[]);return json(200,[]);
  }
  errors.push('unexpected mock path '+u);return json(404,{message:'mock only'})
 });
 const signIn=async (who,invited=true)=>p.evaluate(({who,fake,invited})=>{
  // All calls to the virtual Preview/backend are intercepted; only synthetic sessions are created.
  window.MVA_CLOUD={url:fake,apiKey:'fake-public'};cloudSession={userId:who,token:'fake-'+who.toLowerCase(),refreshToken:'fake-refresh',email:'synthetic@example.invalid',communityPreview:invited};
  cloudKey={};storageMode='cloud';cloudSavedRevision=cloudSaveRevision=1;db={...emptyDb(),entries:[]};flushCloudSave=async()=>true;
  go('community');
 },{who,fake,invited});
 try{
  await p.goto(base+'/index.html?page=community');
  await root.locator('.mva-community-locked').waitFor();
  await signIn('uninvited',false);await root.locator('.mva-community-locked').waitFor();
  ok(await p.evaluate(async()=>{try{await mvaCommunityRpc(cloudSession)('inbox');return false}catch{return !mvaCommunityLiveSigned()}})&&calls.length===0,'uninvited synthetic account cannot access mailbox and sends no RPC');
  await signIn('A');await root.getByRole('button',{name:'Private A',exact:true}).waitFor();
  ok(await root.getByRole('button',{name:'Private A',exact:true}).isVisible(),'actual live-mode inbox for mock A');
  await root.getByRole('button',{name:'Private A',exact:true}).click();await root.locator('.mva-community-message-body').waitFor();
  hold=new Promise(r=>release=r);
  await p.locator('#profile-trigger').click();await p.locator('[data-profile-action="logout"]').click();
  await p.waitForFunction(()=>document.querySelector('.mva-community-exit-overlay')&&document.querySelector('.shell').inert);
  await p.waitForFunction(()=>!document.querySelector('#mva-community-root').textContent.includes('Private body A'));
  ok(await p.locator('#community-count').isHidden(),'private body and badge cleared before logout response');
  ok(await p.locator('.mva-community-exit-overlay').isVisible(),'blocking progress UI while sign-out pending');
  release();hold=null;await p.waitForFunction(()=>storageMode==='local'&&cloudSession===null);
  ok(calls.includes('logout:A'),'app performed local-scope Auth logout');
  ok(await root.getByRole('button',{name:'Private A',exact:true}).count()===0,'no previous mailbox after logout');
  await signIn('B');await root.getByRole('button',{name:'Private B',exact:true}).waitFor();
  ok(await root.getByRole('button',{name:'Private A',exact:true}).count()===0,'new account shows no prior mailbox');
  revoked.add('B');await root.locator('[data-community-action="refresh"]').click();
  await root.locator('.mva-community-locked').waitFor();
  ok(!(await root.textContent()).includes('Private B'),'server rejection clears current private content');
  ok(await p.locator('#community-count').isHidden(),'server rejection clears badge');
  ok(!errors.length,'no browser errors or actual Supabase requests: '+errors.join('; '));
  console.log('RESULT: '+checks+' browser session checks passed');
 }finally{if(release)release();await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});

'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8');
const id='11111111-2222-3333-4444-555555555555';
function fixture({ready=false,invited=false,origin='https://adventurevapor.github.io',backend='https://ujdygsdljidczyfkudox.supabase.co',path='/vaping-adventure-preview/'}={}){
 const ctx={location:{origin,pathname:path,search:'?community=true'},
 MVA_CLOUD:{url:backend},
 storageMode:'cloud',cloudSession:{token:'test',userId:'A',communityPreview:invited,user_metadata:{mva_community_preview:true}},
 document:{addEventListener(){},createElement(){return {isConnected:true,remove(){this.isConnected=false}}},querySelector(){return null}},
 calls:[],page:'settings'};
 ctx.window=ctx;
 ctx.cloudFetch=async(path,{session,body})=>{
  assert.equal(session,ctx.cloudSession);
  const params=JSON.parse(body);
  ctx.calls.push({path,params});
  if(params.p_action==='status')return {active:true,nickname:'Alpha'};
  if(params.p_action==='get')return {};
  return [{sender_id:id,sender_avatar_jpeg:'stale'}];
 };
 vm.createContext(ctx);
 vm.runInContext(read('community.js'),ctx);
 const source=read('community-account.js');
 vm.runInContext(ready?source:source.replace('const backendReady=true;','const backendReady=false;'),ctx);
 vm.runInContext(read('community-app.js'),ctx);
 return ctx;
}
(async()=>{
 const enabled={ready:true,invited:true};
 for(const opts of [{},{invited:true},{ready:true},
  {...enabled,path:'/vaping-adventure/'},
  {...enabled,path:'/vaping-adventure/index.html'},
  {...enabled,path:'/vaping-adventure-preview/invite-test/'},
  {...enabled,path:'/vaping-adventure-preview/diary-invite-test.html'},
  {...enabled,origin:'https://example.invalid'},
  {...enabled,backend:'https://gnnikcsnqhbuvfjowlmo.supabase.co'}
 ]){
  const c=fixture(opts);
  assert(!c.mvaCommunityLiveSigned());
  await assert.rejects(c.mvaCommunityRpc(c.cloudSession)('inbox'));
  assert.equal(c.mvaCommunityBeginExit(c.cloudSession),null);
  assert.equal(c.calls.length,0);
 }
 const direct=fixture({...enabled,path:'/vaping-adventure-preview/index.html'});
 assert(direct.mvaCommunityLiveSigned());
 direct.forumAuthor=()=>'unchanged';
 assert.equal(await direct.mvaCommunityForumDisplayName(),'unchanged');
 assert.equal(direct.calls.length,0);
 direct.storageMode='local';
 assert(!direct.mvaCommunityLiveSigned());
 direct.storageMode='cloud';
 direct.cloudSession.communityPreview=false;
 assert(!direct.mvaCommunityLiveSigned());
 await assert.rejects(direct.mvaCommunityRpc(direct.cloudSession)('inbox'));
 assert.equal(direct.calls.length,0);
 const c=fixture({ready:true,invited:true}),s=c.cloudSession,rpc=c.mvaCommunityRpc(s);
 assert(c.mvaCommunityLiveSigned());
 await rpc('profile_set',{nickname:'cannot override',accept_requests:true,read_receipts:false,email:'private'});
 assert.equal(c.calls[0].path,'/rest/v1/rpc/mva_preview_community');
 assert.deepEqual(c.calls[0].params.p_payload,{accept_requests:true,read_receipts:false});
 assert.equal((await rpc('inbox'))[0].sender_avatar_jpeg,undefined);
 assert.equal(c.calls.at(-1).path,'/rest/v1/rpc/mva_preview_avatar');
 const secret={entries:['DIARY_PRIVATE'],email:'EMAIL_PRIVATE',password:'KEY_PRIVATE',payload:{photos:['PHOTO_PRIVATE']}};
 const msg={user_id:id,client_id:id,subject:'Test',body:'Hello'};
 await rpc('send',{...msg,...secret});
 assert.deepEqual(c.calls.at(-1).params.p_payload,msg);
 await rpc('counts',secret);assert.deepEqual(c.calls.at(-1).params.p_payload,{});
 await rpc('activate',{...secret,nickname:'Alpha',confirm:true});
 assert.deepEqual(c.calls.at(-1).params.p_payload,{nickname:'Alpha',confirm:true});
 const prior=c.calls.length;
 await assert.rejects(rpc('send',{...msg,body:secret}));
 assert.equal(c.calls.length,prior);
 const nodes=[],choice={value:'false'};
 c.document.createElement=()=>{const el={append(){},setAttribute(){},querySelector(){return choice},isConnected:true,remove(){this.isConnected=false}};nodes.push(el);return el};
 let clicks=0,loads=0;
 c.MVACommunityAccount.activation({replaceChildren(){}},'de',{nickname:'Alpha'},async(action,payload)=>{
  if(action==='profile')return {accept_requests:false,read_receipts:false};
  assert.equal(action,'activate');assert.equal(payload.confirm,true);assert.equal(payload.nickname,'Alpha');
  clicks++;return {active:true,nickname:'Alpha'};
 },()=>true,()=>loads++);
 assert.equal(clicks,0);
 const submit=nodes.find(el=>el.type==='button');
 await submit.onclick();await submit.onclick();
 assert.equal(clicks,1);assert.equal(loads,1);
 let editor,removed=false;
 c.MVAAccountAvatar={mount:(node,o)=>{editor=o;return {destroy(){removed=true}}}};
 await c.MVACommunityAccount.settings({isConnected:true,after(){}},s,'de');
 await editor.rpc('own',secret);
 assert.deepEqual(c.calls.at(-1).params.p_payload,{});
 await editor.rpc('set',{...secret,jpeg:'/9j/AAAA',visibility:'private'});
 assert.deepEqual(c.calls.at(-1).params.p_payload,{jpeg:'/9j/AAAA',visibility:'private'});
 assert(!JSON.stringify(c.calls).includes('_PRIVATE'));
 await assert.rejects(editor.rpc('get'));
 c.mvaCommunityReset();
 assert(removed);
 await assert.rejects(editor.rpc('set',{}));
 c.cloudFetch=async(path)=>{if(path.endsWith('avatar')){c.cloudSession={...s,userId:'B'};return {[id]:'jpeg'}}return [{sender_id:id}]};
 await assert.rejects(rpc('inbox'));
 assert(!read('index.html').includes('community-preview.js'));
 assert(!read('index.html').includes('community-staging/'));
 assert(read('app.js').includes('communityPreview:d.user.app_metadata?.mva_community_preview===true'));
 console.log('Normal Preview: closed gate, isolated session, privacy and avatar lifecycle passed');
})();
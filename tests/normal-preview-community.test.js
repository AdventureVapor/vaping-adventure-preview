'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8');
const id='11111111-2222-3333-4444-555555555555';
function fixture({ready=false,invited=false,path='/vaping-adventure-preview/'}={}){
 const ctx={location:{origin:'https://adventurevapor.github.io',pathname:path,search:'?community=true'},
 MVA_CLOUD:{url:'https://ujdygsdljidczyfkudox.supabase.co'},
 storageMode:'cloud',cloudSession:{token:'test',userId:'A',communityPreview:invited,user_metadata:{mva_community_preview:true}},
 document:{addEventListener(){},createElement(){return {isConnected:true,remove(){this.isConnected=false}}},querySelector(){return null}},
 calls:[],page:'settings'};
 ctx.window=ctx;
 ctx.cloudFetch=async(path,{session,body})=>{
  assert.equal(session,ctx.cloudSession);
  const params=JSON.parse(body);
  ctx.calls.push({path,params});
  if(params.p_action==='get')return {};
  return [{sender_id:id,sender_avatar_jpeg:'stale'}];
 };
 vm.createContext(ctx);
 const source=read('community-account.js');
 vm.runInContext(ready?source.replace('const backendReady=false;','const backendReady=true;'):source,ctx);
 vm.runInContext(read('community-app.js'),ctx);
 return ctx;
}
(async()=>{
 for(const opts of [{},{invited:true},{ready:true},{ready:true,invited:true,path:'/vaping-adventure/'}]){
  const c=fixture(opts);
  assert(!c.mvaCommunityLiveSigned());
  await assert.rejects(c.mvaCommunityRpc(c.cloudSession)('inbox'));
  assert.equal(c.mvaCommunityBeginExit(c.cloudSession),null);
  assert.equal(c.calls.length,0);
 }
 const c=fixture({ready:true,invited:true}),s=c.cloudSession,rpc=c.mvaCommunityRpc(s);
 assert(c.mvaCommunityLiveSigned());
 await rpc('profile_set',{nickname:'cannot override',accept_requests:true,read_receipts:false,email:'private'});
 assert.deepEqual(c.calls[0].params.p_payload,{accept_requests:true,read_receipts:false});
 assert.equal((await rpc('inbox'))[0].sender_avatar_jpeg,undefined);
 assert.equal(c.calls.at(-1).path,'/rest/v1/rpc/mva_account_avatar');
 let editor,removed=false;
 c.MVAAccountAvatar={mount:(node,o)=>{editor=o;return {destroy(){removed=true}}}};
 c.MVACommunityAccount.settings({isConnected:true,after(){}},s,'de');
 await editor.rpc('own');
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
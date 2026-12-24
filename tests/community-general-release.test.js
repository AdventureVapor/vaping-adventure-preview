'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8');
function fixture({general=false,invited=false,confirmed=true,mode='cloud',path='/vaping-adventure-preview/',backend='https://ujdygsdljidczyfkudox.supabase.co',active=false}={}){
 const calls=[], ctx={location:{origin:'https://adventurevapor.github.io',pathname:path},MVA_CLOUD:{url:backend},storageMode:mode,
 cloudSession:{userId:'A',token:'session',communityPreview:invited,communityConfirmed:confirmed},page:'overview',
 MVACommunity:{labels:()=>({title:'Messages'})},
 document:{addEventListener(){},querySelector(){return null},querySelectorAll(){return []}},
 cloudFetch:async(path,{body})=>{const action=JSON.parse(body).p_action;calls.push(action);if(action==='status')return {active,nickname:'Alpha'};if(action==='counts')return {unread:2};throw Error('unexpected action');}};
 ctx.window=ctx;vm.createContext(ctx);
 vm.runInContext(read('community-account.js').replace(/const generalReady=(?:true|false);/,'const generalReady='+general+';'),ctx);
 vm.runInContext(read('community-app.js'),ctx);return {ctx,calls};
}
(async()=>{
 for(const opts of [{},{general:true,confirmed:false},{general:true,mode:'local'},{general:true,path:'/vaping-adventure/'},{general:true,path:'/vaping-adventure-preview/invite-test/',backend:'https://gnnikcsnqhbuvfjowlmo.supabase.co'}]){
  const {ctx,calls}=fixture(opts);assert(!ctx.mvaCommunityLiveSigned());ctx.mvaCommunityNavigation();assert.deepEqual(calls,[]);
 }
 const pilot=fixture({invited:true});assert(pilot.ctx.mvaCommunityLiveSigned());
 const fresh=fixture({general:true});assert(fresh.ctx.mvaCommunityLiveSigned());fresh.ctx.mvaCommunityNavigation();await new Promise(r=>setImmediate(r));assert.deepEqual(fresh.calls,['status']);
 const active=fixture({general:true,active:true});active.ctx.mvaCommunityNavigation();await new Promise(r=>setImmediate(r));assert.deepEqual(active.calls,['status','counts']);
 assert(read('app.js').includes('communityConfirmed:!!d.user.email_confirmed_at&&d.user.is_anonymous!==true'));
 assert(!read('community-app.js').includes("link.href='community-preview.html'"));
 console.log('General mailbox gate, demo-only local access, initial activation and badge passed');
})().catch(err=>{console.error(err);process.exitCode=1;});

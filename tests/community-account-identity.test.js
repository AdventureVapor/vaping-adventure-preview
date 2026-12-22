'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {test}=require('node:test');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const src=read('community-app.js');
const make=(enabled,fetch)=>{
 const code=src.replace('const MVA_COMMUNITY_LIVE_ENABLED=false;','const MVA_COMMUNITY_LIVE_ENABLED='+enabled+';');
 return new Function('cloudFetch','document','window',`let cloudSession=null,storageMode='cloud',page='settings';${code};return {set:s=>cloudSession=s,rpc:mvaCommunityRpc,avatar:mvaCommunityAvatarRpc};`)(fetch,{addEventListener(){},querySelector(){return null}},{});
};
const A={userId:'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',token:'token-a'},B={userId:'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',token:'token-b'};
test('off by default and canonical RPC contract fails closed',async()=>{
 assert.ok(src.includes('const MVA_COMMUNITY_LIVE_ENABLED=false;'));
 let calls=[],reply={user_id:A.userId,identity_source:'account',nickname:'Test A',active:true};
 const fetch=async(p,o)=>{calls.push({p,o,body:JSON.parse(o.body)});return reply};
 const locked=make(false,fetch);locked.set(A);
 await assert.rejects(locked.rpc(A)('profile'));await assert.rejects(locked.avatar(A,'own'));assert.equal(calls.length,0);
 const h=make(true,fetch);h.set(A);await h.rpc(A)('profile');assert.equal(calls.at(-1).body.p_action,'account_profile');
 await h.rpc(A)('profile_set',{accept_requests:true,read_receipts:false});assert.equal(calls.at(-1).body.p_action,'account_profile_set');
 await assert.rejects(h.rpc(A)('profile_set',{nickname:'Other',accept_requests:true,read_receipts:false}));
 await assert.rejects(h.rpc(A)('profile_set',{accept_requests:'true',read_receipts:false}));
 reply={...reply,user_id:B.userId};await assert.rejects(h.rpc(A)('profile'));
 reply={...reply,user_id:A.userId,identity_source:'legacy'};await assert.rejects(h.rpc(A)('profile'));
 h.set(B);await assert.rejects(h.avatar(A,'own'));await assert.rejects(h.rpc(A)('profile'));
 h.set(A);reply={jpeg:null,visibility:'private'};await h.avatar(A,'own');assert.ok(calls.at(-1).p.endsWith('/mva_community_avatar'));
 let finish;const late=make(true,()=>new Promise(r=>finish=r));late.set(A);const p=late.avatar(A,'own');late.set(B);finish({jpeg:'x'});await assert.rejects(p);
});
test('canonical privacy view removes nickname editor and links to settings; staging remains compatible',async()=>{
 const ui={},requests=[],handlers={};
 const root={isConnected:true,innerHTML:'',addEventListener:(k,fn)=>handlers[k]=fn,removeEventListener(){},replaceChildren(){},querySelectorAll:()=>[],contains:()=>true};
 new Function('window','FormData',read('community.js'))(ui,class{constructor(f){this.f=f}get(k){return this.f[k]??null}has(k){return !!this.f[k]}});
 const rpc=async(a,p)=>{requests.push({a,p});return a==='counts'?{unread:0,incoming:0}:{nickname:'Test <A>',accept_requests:false,read_receipts:false}};
 let settings=false;const c=ui.MVACommunity.mount(root,{rpc,lang:'de',userId:A.userId,initialTab:'privacy',accountIdentity:true,onAccountSettings:()=>settings=true});await c.ready;
 assert.ok(root.innerHTML.includes('Test &lt;A&gt;'));assert.ok(!root.innerHTML.includes('name="nickname"'));assert.ok(root.innerHTML.includes('Kontodaten öffnen'));
 handlers.submit({target:{id:'mva-community-privacy',reportValidity:()=>true,nickname:'tampered',accept_requests:'true'},preventDefault(){}});
 await new Promise(r=>setImmediate(r));const req=requests.find(x=>x.a==='profile_set');assert.ok(req&&!('nickname' in req.p)&&req.p.accept_requests);
 handlers.click({target:{closest:()=>({dataset:{communityAction:'account-settings'}})},preventDefault(){}});await new Promise(r=>setImmediate(r));assert.ok(settings);c.destroy();
 const old=ui.MVACommunity.mount(root,{rpc,lang:'de',userId:A.userId,initialTab:'privacy'});await old.ready;assert.ok(root.innerHTML.includes('name="nickname"'));old.destroy();
});

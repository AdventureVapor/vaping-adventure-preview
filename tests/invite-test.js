'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const element=()=>({value:'',children:[],isConnected:true,append(el){this.children.push(el)},replaceChildren(...list){this.children=list},setAttribute(){},querySelector(){return root}});
const root=element(),els={},events={},calls=[];
const ctx={AbortController,setTimeout,clearTimeout,location:{origin:'https://adventurevapor.github.io',pathname:'/vaping-adventure-preview/invite-test/'},addEventListener:(k,fn)=>events[k]=fn,document:{addEventListener(){},getElementById:id=>els[id]??=element(),createElement:element}};
ctx.window=ctx;
let active=false,invited=false,mounted=false;
ctx.fetch=async (url,opt)=>{
 assert(url.startsWith('https://gnnikcsnqhbuvfjowlmo.supabase.co/'));
 const payload=JSON.parse(opt.body);calls.push(payload.p_action||'auth');
 let data={};
 if(url.includes('grant_type=password'))data={user:{id:'qa',app_metadata:{mva_community_preview:invited}},access_token:'test'};
 else if(url.endsWith('mva_preview_community')){
  if(payload.p_action==='activate'){assert.equal(payload.p_payload.confirm,true);active=true}
  data={active,nickname:'Test Alpha'};
 }else assert(url.endsWith('logout?scope=local'));
 return {ok:true,json:async()=>data};
};
vm.createContext(ctx);
for(const file of ['invite-test/test.js','community.js','account-avatar.js','community-account.js','community-app.js'])vm.runInContext(fs.readFileSync(file,'utf8'),ctx);
ctx.MVACommunity={...ctx.MVACommunity,mount:(root,opts)=>{mounted=opts.accountBound;return {destroy(){mounted=false}}}};
events.DOMContentLoaded();
const login=async()=>{await els.login.onsubmit({preventDefault(){}});await new Promise(r=>setImmediate(r))};
(async()=>{
 await login();assert.deepEqual(calls,['auth','auth']);assert(!active);
 invited=true;await login();assert(!active&&!mounted);assert.equal(calls.at(-1),'status');
 await root.children[0].children.find(el=>el.type==='button').onclick();
 assert(active&&mounted);await els.logout.onclick();assert(!mounted);await login();assert(mounted);
 assert.equal(calls.filter(x=>x==='activate').length,1);
 console.log('Invitation flow passed');
})();
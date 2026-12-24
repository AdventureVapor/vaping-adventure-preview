/* General reporting is independent of private storage. Enable only after approved backend rollout. */
(function(){
'use strict';
const releaseReady=true;
const actions={status:[],list:['category','search','offset'],mine:['category','search','offset'],queue:['category','search','offset'],
 submit_copy:['id','nickname','consent','category','title','body'],withdraw:['id','revision'],delete:['id','revision'],
 rate:['id','revision','score'],flag:['id','revision','reason'],moderate:['id','revision','decision'],close_flags:['id','revision']};
const categories=Object.freeze({general:'multiple',vaporizer:'vaporizer',ecig:'ecig',heater:'heated',cigarette:'cigarette',joint:'joint',bong:'bong',other:'multiple'});
function payload(action,p={}){
 if(!Object.prototype.hasOwnProperty.call(actions,action)||!p||typeof p!=='object'||Array.isArray(p))throw Error('MVA_REPORTS_INVALID');
 const result={};
 for(const k of actions[action]){
  if(!Object.prototype.hasOwnProperty.call(p,k))continue;
  const type=['offset','revision','score'].includes(k)?'number':k==='consent'?'boolean':'string';
  if(typeof p[k]!==type)throw Error('MVA_REPORTS_INVALID');
  result[k]=p[k];
 }
 return result;
}
function copyFields({id,nickname,consent,title,category,body}){
 const c=Object.prototype.hasOwnProperty.call(categories,category)?categories[category]:null;
 if(typeof title!=='string'||typeof body!=='string'||typeof nickname!=='string'||typeof id!=='string'||consent!==true||!c||
 title.trim().length<5||title.trim().length>100||body.trim().length<40||body.trim().length>6000)throw Error('MVA_REPORTS_INVALID');
 return payload('submit_copy',{id,nickname,consent:true,title:title.trim(),category:c,body:body.trim()});
}
function connect({mode,session,isCurrent,request}){
 const here=window.location;
 const allowed=()=>releaseReady&&here.origin==='https://adventurevapor.github.io'&&['/vaping-adventure-preview/','/vaping-adventure-preview/index.html'].includes(here.pathname)&&window.MVA_CLOUD?.url==='https://ujdygsdljidczyfkudox.supabase.co'&&
 mode==='cloud'&&session?.communityConfirmed!==false&&!!session?.token&&!!session?.userId&&!window.MVACombined&&isCurrent();
 if(!allowed())return null;
 // The server verifies confirmation, current session and role. Older session objects
 // may lack the client flag; a successful status is mandatory before any other RPC.
 let verified=false;
 const rpc=async(action,p={})=>{
  if(!allowed()||(action!=='status'&&!verified))throw Error('MVA_REPORTS_ACCESS_REQUIRED');
  if(action==='status')verified=false;
  const data=await request(action,payload(action,p));
  if(!allowed())throw Error('MVA_REPORTS_ACCESS_REQUIRED');
  if(action==='status'){
   if(!['member','operator'].includes(data?.role))throw Error('MVA_REPORTS_ACCESS_REQUIRED');
   verified=true;
  }
  return data;
 };
 return Object.freeze({rpc,copyFields});
}
window.MVAReportPublication=Object.freeze({connect,copyFields,payload});
})();
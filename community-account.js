/* Normal Preview only. Deployment requires both a reviewed backend and an invited account.
   UI gates do not replace authorization in the database. */
(function(){
'use strict';
const backendReady=false;
const here=window.location;
const enabled=backendReady&&here.origin==='https://adventurevapor.github.io'&&
 ['/vaping-adventure-preview/','/vaping-adventure-preview/index.html'].includes(here.pathname)&&
 window.MVA_CLOUD?.url==='https://ujdygsdljidczyfkudox.supabase.co'&&!window.MVACombined;
let editor=null,host=null,generation=0;
const allowed=s=>enabled&&s?.communityPreview===true;
const current=s=>allowed(s)&&s===cloudSession&&mvaCommunityLiveSigned();
function reset(){
 generation++;editor?.destroy();editor=null;host?.remove();host=null;
}
function assertCurrent(s){
 if(!current(s))throw Error('MVA_AUTH_REQUIRED');
}
async function pictures(s,action,payload={}){
 assertCurrent(s);
 if(!['own','set','remove','get'].includes(action))throw Error('MVA_INVALID_ACTION');
 try{
  const result=await cloudFetch('/rest/v1/rpc/mva_account_avatar',{session:s,method:'POST',
   headers:{Authorization:'Bearer '+s.token},body:JSON.stringify({p_action:action,p_payload:payload})});
  assertCurrent(s);
  return result;
 }catch(error){
  if(current(s)&&([401,403].includes(error.status)||String(error.message).includes('MVA_AUTH_REQUIRED')))mvaCommunityBlockSession(s,'auth');
  throw error;
 }
}
function settings(panel,s,lang){
 if(!current(s)||!panel.isConnected||!window.MVAAccountAvatar)return;
 reset();
 const ticket=generation;
 host=document.createElement('div');host.className='account-picture';panel.after(host);
 editor=window.MVAAccountAvatar.mount(host,{lang,rpc:async(action,payload)=>{
  if(ticket!==generation||!host?.isConnected||action==='get')throw Error('MVA_AUTH_REQUIRED');
  const data=await pictures(s,action,payload);
  if(ticket!==generation||!host?.isConnected)throw Error('MVA_AUTH_REQUIRED');
  return data;
 }});
}
async function enrichAvatars(s,action,data){
 assertCurrent(s);
 if(!['contacts','search','forum_author','inbox','sent','message'].includes(action))return data;
 const items=Array.isArray(data)?data:[data];
 const ids=[...new Set(items.flatMap(x=>[x?.user_id,x?.sender_id,x?.recipient_id]).filter(id=>typeof id==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)))];
 const images=new Map();
 for(let i=0;i<ids.length;i+=25){
  const batch=ids.slice(i,i+25);
  try{
   const result=await pictures(s,'get',{ids:batch});
   for(const id of batch)if(typeof result?.[id]==='string')images.set(id,result[id]);
  }catch{assertCurrent(s);break}
 }
 assertCurrent(s);
 const rows=items.map(x=>x&&({...x,avatar_enabled:true,avatar_jpeg:images.get(x.user_id),
  sender_avatar_jpeg:images.get(x.sender_id),recipient_avatar_jpeg:images.get(x.recipient_id)}));
 return Array.isArray(data)?rows:rows[0];
}
window.MVACommunityAccount=Object.freeze({enabled,allowed,reset,settings,enrichAvatars});
})();
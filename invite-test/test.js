'use strict';
let cloudSession=null,storageMode='local',page='login';
const $=id=>document.getElementById(id);
const header=()=>'',esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const base='https://gnnikcsnqhbuvfjowlmo.supabase.co',key="sb_publishable_PNp_q4S1GXi-MIGjq_fHKw_Rno_QhJl";
if(location.origin!=='https://adventurevapor.github.io'||location.pathname!=='/vaping-adventure-preview/invite-test/')throw Error('Wrong test URL');
window.MVA_CLOUD=Object.freeze({url:base,apiKey:key});
async function request(path,method,payload,token){
 const allowed=['/auth/v1/token?grant_type=password','/auth/v1/token?grant_type=refresh_token','/auth/v1/logout?scope=local','/rest/v1/rpc/mva_preview_community','/rest/v1/rpc/mva_preview_avatar'];
 if(!allowed.includes(path))throw Error('invalid path');
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),15000);
 try{
  const response=await fetch(base+path,{method,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:abort.signal,headers:{apikey:key,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(payload===undefined?{}:{body:JSON.stringify(payload)})});
  const data=await response.json().catch(()=>null);
  if(!response.ok){const e=new Error(String(data?.message||data?.msg||data?.code||'HTTP '+response.status));e.status=response.status;e.code=data?.code||data?.error_code;throw e}return data;
 }finally{clearTimeout(timer)}
}
const same=s=>s===cloudSession;
async function revoke(s){
 try{await request('/auth/v1/logout?scope=local','POST',{},s.token);return true}
 catch(e){
  if(e.code==='session_not_found')return true;
  if(e.status!==401||!s.refresh)return false;
  try{
   const r=await request('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:s.refresh});
   if(!same(s)||r?.user?.id!==s.userId||!r.access_token||!r.refresh_token)return false;
   s.token=r.access_token;s.refresh=r.refresh_token;await request('/auth/v1/logout?scope=local','POST',{},s.token);return true
  }catch(err){return err.code==='session_not_found'}
 }
}
let epoch=0,busy=false;
function status(text){$('status').textContent=text}
function clear(){
 epoch++;mvaCommunityReset();$('view').replaceChildren();$('view').hidden=true;$('session').hidden=true;
 $('password').value='';$('email').value='';cloudSession=null;storageMode='local';page='login';$('login').hidden=false;
}
async function cloudFetch(path,opt){
 const s=opt.session;
 if(!s||!same(s)||!mvaCommunityLiveSigned())throw Error('MVA_AUTH_REQUIRED');
 try{
  const result=await request(path,'POST',JSON.parse(opt.body),s.token);
  if(!same(s)||!mvaCommunityLiveSigned())throw Error('MVA_AUTH_REQUIRED');
  return result;
 }catch(error){
  if(same(s)&&(error.status===401||error.status===403||/MVA_AUTH_REQUIRED/.test(error.message))){
   clear();status('Zugriff beendet. Bitte erneut anmelden.');
  }
  throw error;
 }
}
function go(next){
 if(!mvaCommunityLiveSigned())return;
 mvaCommunityReset();page=next;
 const v=$('view');v.replaceChildren();v.hidden=false;
 if(next==='settings'){
  const title=document.createElement('h2');title.textContent='Profilbild';v.append(title);
  window.MVACommunityAccount.settings(title,cloudSession,'de');
 }else communityPage(v);
}
window.addEventListener('DOMContentLoaded',()=>{
 if(!window.MVACommunityAccount?.enabled||!window.MVACommunity||!window.MVAAccountAvatar||!MVA_COMMUNITY_LIVE_ENABLED){
  status('Testoberfläche nicht vollständig geladen.');return;
 }
 $('submit').disabled=false;
 $('login').onsubmit=async e=>{
  e.preventDefault();if(busy||cloudSession)return;
  const ticket=++epoch;
  busy=true;$('submit').disabled=true;status('Anmeldung wird geprüft …');
  const password=$('password').value;$('password').value='';
  try{
   const r=await request('/auth/v1/token?grant_type=password','POST',{email:$('email').value.trim(),password});
   if(!r?.access_token||!r.user?.id)throw Error();
   const s={userId:r.user.id,token:r.access_token,refresh:r.refresh_token,communityPreview:r.user.app_metadata?.mva_community_preview===true};
   if(ticket!==epoch||!s.communityPreview){
    await revoke(s);if(ticket===epoch)status('Für dieses Konto liegt keine Einladung vor.');return;
   }
   cloudSession=s;storageMode='cloud';$('login').hidden=true;$('session').hidden=false;status('');go('community');
  }catch{if(ticket===epoch){clear();status('Anmeldung nicht möglich. Prüfe Testkonto und Verbindung.')}}
  finally{busy=false;$('submit').disabled=false}
 };
 $('inbox').onclick=()=>go('community');$('settings').onclick=()=>go('settings');
 $('logout').onclick=async()=>{
  const s=cloudSession;if(!s||busy)return;
  busy=true;storageMode='local';mvaCommunityReset();$('view').replaceChildren();$('session').hidden=true;
  status('Abmeldung läuft …');
  const confirmed=await revoke(s);
  if(same(s)){clear();status(confirmed?'Abgemeldet.':'Lokal abgemeldet. Serverabmeldung nicht bestätigt.')}
  busy=false;
 };
 window.addEventListener('pagehide',()=>{clear();status('')});
});

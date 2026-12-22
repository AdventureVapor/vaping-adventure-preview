// Loaded by community-preview.html only. Never reuse the standard Preview credentials.
'use strict';
(()=>{
const base='https://gnnikcsnqhbuvfjowlmo.supabase.co',key="sb_publishable_PNp_q4S1GXi-MIGjq_fHKw_Rno_QhJl";
if(location.pathname!=='/vaping-adventure-preview/community-preview.html'||location.origin!=='https://adventurevapor.github.io'||window.MVA_CLOUD)throw Error('Invalid test environment');
window.MVA_CLOUD=Object.freeze({url:base,apiKey:key});
const same=s=>s===cloudSession&&mvaCommunityLiveSigned();
let controller=null,view=0;
function reset(){view++;controller?.destroy();controller=null}
async function avatarRpc(s,action,payload={}){
 if(!same(s)||!['own','set','remove','get'].includes(action))throw Error('MVA_AUTH_REQUIRED');
 try{
  const result=await cloudFetch('/rest/v1/rpc/mva_staging_avatar',{session:s,method:'POST',headers:{Authorization:'Bearer '+s.token},body:JSON.stringify({p_action:action,p_payload:payload})});
  if(!same(s))throw Error('MVA_AUTH_REQUIRED');
  return result;
 }catch(error){
  if(same(s)&&[401,403].includes(error.status))mvaCommunityBlockSession(s,'auth');
  throw error;
 }
}
async function enrichAvatars(s,action,data){
 if(!['contacts','search','forum_author','inbox','sent','message'].includes(action))return data;
 const list=Array.isArray(data)?data:[data];const ids=[...new Set(list.flatMap(p=>p?[p.user_id,p.sender_id,p.recipient_id]:[]).filter(x=>typeof x==='string'&&/^[0-9a-f-]{36}$/i.test(x)))];
 if(!ids.length)return data;const images={};
 try{for(let i=0;i<ids.length;i+=25)Object.assign(images,await avatarRpc(s,'get',{ids:ids.slice(i,i+25)}))}
 catch(e){if(!same(s))throw e;return data}
 for(const p of list){if(!p)continue;p.avatar_enabled=true;p.avatar_jpeg=images[p.user_id];p.sender_avatar_jpeg=images[p.sender_id];p.recipient_avatar_jpeg=images[p.recipient_id]}
 return data;
}

async function settings(panel,s,lang){
 if(!same(s))return;
 const generation=view,active=()=>generation===view&&same(s)&&panel.isConnected;
 const rpc=mvaCommunityRpc(s);
 const t=({
  de:['Community-Nickname','Speichern','Dieser Name erscheint in Nachrichten und Kontakten. Verwende nur einen Testnamen.','Gespeichert','Speichern fehlgeschlagen. Prüfe den Namen und deine Verbindung.','Profil konnte nicht geladen werden.'],
  en:['Community nickname','Save','Shown in messages and contacts. Use a test name only.','Saved','Could not save. Check the name and connection.','Could not load profile.'],
  fr:['Pseudo de la communauté','Enregistrer','Visible dans les messages et contacts. Utilisez un pseudo de test.','Enregistré','Vérifiez le pseudo et la connexion.','Profil indisponible.']
 })[lang]||null;
 if(!t)return;
 panel.innerHTML='<form class="combined-profile"><label>'+t[0]+'<input class="field" name="nickname" minlength="3" maxlength="40" required disabled></label><p class="settings-hint">'+t[2]+'</p><button class="btn primary" disabled>'+t[1]+'</button><p role="status"></p></form><div class="combined-avatar"></div>';
 const form=panel.querySelector('form'),input=form.querySelector('input'),save=form.querySelector('button'),status=form.querySelector('[role=status]');
 form.onsubmit=async e=>{
  e.preventDefault();if(!active()||save.disabled)return;
  input.disabled=save.disabled=true;status.textContent='';
  try{
   const updated=await rpc('profile_set',{nickname:input.value.trim()});
   if(!active())return;
   if(!updated?.nickname)throw Error('MVA_PROFILE_REQUIRED');
   input.value=updated.nickname;status.textContent=t[3];
  }catch{if(active())status.textContent=t[4]}
  finally{if(active())input.disabled=save.disabled=false}
 };
 try{
  const profile=await rpc('profile');
  if(!active())return;
  input.value=profile?.nickname||'';input.disabled=save.disabled=false;
  controller=window.MVAStagingAvatar.mount(panel.querySelector('.combined-avatar'),{lang,rpc:(a,p)=>{if(!active())throw Error('MVA_AUTH_REQUIRED');return avatarRpc(s,a,p)}});
 }catch{if(active())status.textContent=t[5]}
}
window.MVACombined=Object.freeze({reset,settings,enrichAvatars});
})();
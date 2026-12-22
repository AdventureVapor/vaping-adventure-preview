/* Dedicated isolated account-stage test harness; no app imports or persistence. */
(function(){
'use strict';
const base='https://gnnikcsnqhbuvfjowlmo.supabase.co',key="sb_publishable_PNp_q4S1GXi-MIGjq_fHKw_Rno_QhJl";

const $=id=>document.getElementById(id);
const words={
de:{language:'Sprache',title:'Kontodaten',intro:'Geschützter Testbereich · nur für gesondert eingeladene Account-Testkonten. Keine produktiven Zugangsdaten oder persönlichen Bilder verwenden.',login:'Testkonto anmelden',hint:'Nur Konten mit einer Account-Staging-Einladung können diese Seite verwenden. Keine öffentliche Registrierung.',email:'E-Mail des Testkontos',password:'Testpasswort',logout:'Abmelden',forget:'Nur lokal abmelden',profile:'Nickname',profileHint:'Der einzige Nickname stammt aus den Kontodaten. Die Änderung wird mit der Namensregistrierung abgeglichen.',nickname:'Nickname',save:'Speichern',privacy:'Community-Privatsphäre',accept:'Kontaktanfragen erlauben',receipts:'Lesebestätigungen erlauben',activate:'Profil bestätigen / speichern',footnote:'Keine Produktivdatenbank, kein Tagebuchzugriff, keine lokale Speicherung. Nur künstliche Testdaten. Nach dem Test bitte abmelden.',checking:'Anmeldung und Einladung werden geprüft …',signed:'Account-Testkonto angemeldet',denied:'Zugriff verweigert: keine gültige Account-Staging-Einladung.',failed:'Anmeldung fehlgeschlagen oder Verbindung unterbrochen.',expired:'Sitzung oder Einladung nicht mehr bestätigt. Kontodaten gesperrt.',network:'Verbindung nicht bestätigt. Kontodaten gesperrt.',signingOut:'Server-Abmeldung läuft …',ended:'Server-Abmeldung bestätigt.',uncertain:'Server-Abmeldung nicht bestätigt. Erneut versuchen oder ausdrücklich nur lokal abmelden.',local:'Nur lokal abgemeldet; Server-Abmeldung nicht bestätigt.',saving:'Speichere …',saved:'Nickname bestätigt gespeichert.',prefsSaved:'Profil und Einstellungen bestätigt gespeichert.',needsNick:'Bitte zuerst einen gültigen Nickname speichern.',inactive:'Bestätige dein Profil, um die Profilbildverwaltung freizuschalten.',badNick:'Nickname: 3–40 Zeichen (Buchstaben, Ziffern, Leerzeichen, . _ -); MVA ist reserviert.',taken:'Der Nickname ist nicht verfügbar.',error:'Speicherung nicht bestätigt. Bitte prüfen und erneut versuchen.',langChange:'Sprachwechsel verwirft nicht gespeicherte Eingaben. Fortfahren?'},
en:{language:'Language',title:'Account data',intro:'Protected test area · separately invited account test users only. Do not use production credentials or personal pictures.',login:'Sign in to test account',hint:'Only accounts with an account-staging invitation can use this page. No public registration.',email:'Test account email',password:'Test password',logout:'Sign out',forget:'Sign out locally only',profile:'Nickname',profileHint:'The single nickname comes from account data. Changes are checked against the nickname registry.',nickname:'Nickname',save:'Save',privacy:'Community privacy',accept:'Allow contact requests',receipts:'Allow read receipts',activate:'Confirm / save profile',footnote:'No production database, no diary access, no local persistence. Synthetic test data only. Sign out after testing.',checking:'Verifying sign-in and invitation…',signed:'Account test user signed in',denied:'Access denied: no valid account-staging invitation.',failed:'Sign-in failed or connection interrupted.',expired:'Session or invitation no longer confirmed. Account data locked.',network:'Connection not confirmed. Account data locked.',signingOut:'Signing out on server…',ended:'Server sign-out confirmed.',uncertain:'Server sign-out not confirmed. Retry or explicitly sign out locally.',local:'Signed out locally; server sign-out not confirmed.',saving:'Saving…',saved:'Nickname saved and confirmed.',prefsSaved:'Profile and settings saved and confirmed.',needsNick:'Save a valid nickname first.',inactive:'Confirm your profile to unlock the profile picture editor.',badNick:'Nickname: 3–40 characters (letters, numbers, spaces, . _ -); MVA is reserved.',taken:'This nickname is unavailable.',error:'Save not confirmed. Please check and retry.',langChange:'Changing language discards unsaved inputs. Continue?'},
fr:{language:'Langue',title:'Données du compte',intro:'Zone de test protégée · comptes de test invités séparément uniquement. N’utilisez ni identifiants de production ni photos personnelles.',login:'Connexion au compte de test',hint:'Seuls les comptes invités au test des données du compte ont accès. Pas d’inscription publique.',email:'E-mail du compte de test',password:'Mot de passe de test',logout:'Se déconnecter',forget:'Déconnexion locale uniquement',profile:'Pseudonyme',profileHint:'Le pseudonyme unique provient des données du compte. Les modifications sont vérifiées dans le registre.',nickname:'Pseudonyme',save:'Enregistrer',privacy:'Confidentialité Community',accept:'Autoriser les demandes de contact',receipts:'Autoriser les confirmations de lecture',activate:'Confirmer / enregistrer le profil',footnote:'Pas de base de production, pas d’accès au journal, pas de stockage local. Données fictives uniquement. Déconnectez-vous après le test.',checking:'Vérification de la connexion et de l’invitation…',signed:'Compte de test connecté',denied:'Accès refusé : invitation de test non valide.',failed:'Connexion échouée ou interrompue.',expired:'Session ou invitation non confirmée. Données verrouillées.',network:'Connexion non confirmée. Données verrouillées.',signingOut:'Déconnexion du serveur…',ended:'Déconnexion du serveur confirmée.',uncertain:'Déconnexion serveur non confirmée. Réessayez ou déconnectez-vous localement.',local:'Déconnexion locale ; déconnexion serveur non confirmée.',saving:'Enregistrement…',saved:'Pseudonyme enregistré et confirmé.',prefsSaved:'Profil et paramètres enregistrés et confirmés.',needsNick:'Enregistrez d’abord un pseudonyme valide.',inactive:'Confirmez votre profil pour activer la photo de profil.',badNick:'Pseudonyme : 3–40 caractères (lettres, chiffres, espaces, . _ -) ; MVA est réservé.',taken:'Ce pseudonyme est indisponible.',error:'Enregistrement non confirmé. Vérifiez et réessayez.',langChange:'Changer de langue efface les saisies non enregistrées. Continuer ?'}
};
let lang='de',session=null,epoch=0,locked=true,busy=false,checking=false,avatar=null,profile=null,avatarPending=0,statusKey='',statusError=false;
const t=k=>words[lang][k];
function status(k,error=false){statusKey=k;statusError=error;$('status').hidden=!k;$('status').dataset.error=String(error);$('status').textContent=k?t(k):''}
function updateLabels(){document.documentElement.lang=lang;document.querySelectorAll('[data-copy]').forEach(x=>x.textContent=t(x.dataset.copy));status(statusKey,statusError);$('account').textContent=session&&!locked?t('signed'):''}
function setBusy(next){busy=next;for(const id of ['login-form','nickname-form','privacy-form'])$(id).querySelectorAll('input,button').forEach(x=>x.disabled=next);$('logout').disabled=next;$('forget').disabled=next;$('language').disabled=next||avatarPending>0;}
function clearView(){avatar?.destroy();avatar=null;profile=null;$('profile-panel').hidden=true;$('avatar-panel').replaceChildren();$('avatar-panel').hidden=true;$('nickname').value='';$('accept-requests').checked=$('receipts').checked=false;$('nickname-status').textContent=$('privacy-status').textContent='';$('account').textContent=''}
function showLogin(){clearView();$('session-panel').hidden=true;$('login-panel').hidden=false;$('password').value='';$('forget').hidden=true}
function showSession(){ $('login-panel').hidden=true;$('session-panel').hidden=false;$('forget').hidden=true;$('account').textContent=locked?'':t('signed'); }
function lock(k){locked=true;clearView();showSession();status(k,true)}
function same(s){return session===s&&s.generation===epoch}
async function request(path,method,payload,token){
 const allowed=['/auth/v1/token?grant_type=password','/auth/v1/token?grant_type=refresh_token','/auth/v1/logout?scope=local','/auth/v1/user','/rest/v1/rpc/mva_account_stage_profile','/rest/v1/rpc/mva_account_stage_avatar'];
 if(!allowed.includes(path))throw Error('invalid path');
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),15000);
 try{
  const response=await fetch(base+path,{method,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:abort.signal,headers:{apikey:key,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(payload===undefined?{}:{body:JSON.stringify(payload)})});
  const data=await response.json().catch(()=>null);
  if(!response.ok){const e=new Error(String(data?.message||data?.msg||data?.code||'HTTP '+response.status));e.status=response.status;e.code=data?.code||data?.error_code;throw e}return data;
 }finally{clearTimeout(timer)}
}
function denied(e){return e?.status===401||e?.status===403||/MVA_(STAGING_ACCESS_REQUIRED|AUTH_REQUIRED)/.test(e?.message||'')}
async function accountRpc(s,action,payload={}){
 if(!same(s)||!['account_profile','account_profile_set'].includes(action))throw Error('MVA_AUTH_REQUIRED');
 const data=await request('/rest/v1/rpc/mva_account_stage_profile','POST',{p_action:action,p_payload:payload},s.token);
 if(!same(s)||data?.identity_source!=='account'||data?.user_id!==s.userId||typeof data?.nickname!=='string')throw Error('MVA_AUTH_REQUIRED');
 return data;
}
async function avatarRpc(s,action,payload={}){
 if(!same(s)||locked||!['own','set','remove'].includes(action))throw Error('MVA_AUTH_REQUIRED');
 avatarPending++;$('language').disabled=true;
 try{const data=await request('/rest/v1/rpc/mva_account_stage_avatar','POST',{p_action:action,p_payload:payload},s.token);if(!same(s)||locked)throw Error('MVA_AUTH_REQUIRED');return data}
 catch(e){if(same(s)&&denied(e))lock('expired');throw e}
 finally{avatarPending--;if(!busy&&avatarPending===0)$('language').disabled=false}
}
function mount(s,p){
 if(!same(s)||locked)return;
 avatar?.destroy();avatar=null;profile=p;$('profile-panel').hidden=false;$('nickname').value=p.nickname;$('accept-requests').checked=p.accept_requests===true;$('receipts').checked=p.read_receipts===true;
 $('nickname-status').textContent=p.nickname?'':t('needsNick');
 $('privacy-status').textContent=p.active?'':t('inactive');
 $('avatar-panel').hidden=true;
 if(p.active===true)avatar=window.MVAAccountAvatar.mount($('avatar-panel'),{lang,rpc:(a,v)=>avatarRpc(s,a,v)});
}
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
function terminate(k,error=false){epoch++;session=null;locked=true;showLogin();$('email').value='';status(k,error)}
$('login-form').addEventListener('submit',async e=>{
 e.preventDefault();if(busy||session)return;const generation=++epoch,email=$('email').value.trim(),password=$('password').value;$('password').value='';setBusy(true);status('checking');
 try{
  const r=await request('/auth/v1/token?grant_type=password','POST',{email,password});
  if(epoch!==generation)return;if(!r?.access_token||!r?.user?.id)throw Error('invalid auth');
  const s=session={token:r.access_token,refresh:r.refresh_token,userId:r.user.id,generation};locked=true;showSession();
  let p;try{p=await accountRpc(s,'account_profile')}
  catch(e){if(!same(s))return;const k=denied(e)?'denied':'network';lock(k);if(await revoke(s)){if(same(s))terminate(k,true)}else if(same(s)){$('forget').hidden=false;status('uncertain',true)}return}
  if(!same(s))return;locked=false;showSession();status('');mount(s,p);
 }catch(e){if(epoch===generation){if(session)lock('network');else status('failed',true)}}
 finally{if(epoch===generation||!session)setBusy(false)}
});
$('nickname-form').addEventListener('submit',async e=>{
 e.preventDefault();if(busy||avatarPending||locked||!session)return;
 const s=session,nickname=$('nickname').value.trim(),field=$('nickname-status');
 if(nickname.length<3||nickname.length>40||!(/^[\p{L}\p{N}_. -]+$/u.test(nickname))||/^mva/i.test(nickname)){field.textContent=t('badNick');return}
 setBusy(true);field.textContent=t('saving');
 try{
  // Recheck the invitation before updating metadata. Read and preserve the existing nested registration object.
  await accountRpc(s,'account_profile');if(!same(s)||locked)return;
  const u=await request('/auth/v1/user','GET',undefined,s.token);
  if(!same(s)||locked||u?.id!==s.userId)throw Error('MVA_AUTH_REQUIRED');
  const r=u.user_metadata?.mva_registration;
  const registration={...(r&&typeof r==='object'&&!Array.isArray(r)?r:{}),nickname};
  const changed=await request('/auth/v1/user','PUT',{data:{mva_registration:registration}},s.token);
  if(!same(s)||locked||changed?.id!==s.userId)throw Error('MVA_AUTH_REQUIRED');
  const p=await accountRpc(s,'account_profile');if(!same(s)||locked)return;
  if(p.nickname!==nickname)throw Error('unconfirmed nickname');mount(s,p);field.textContent=t('saved');
 }catch(e){if(same(s)&&!locked){if(denied(e))lock('expired');else field.textContent=t(/unique|duplicate|taken|23505/i.test(e.message+' '+e.code)?'taken':'error')}}
 finally{if(same(s))setBusy(false)}
});
$('privacy-form').addEventListener('submit',async e=>{
 e.preventDefault();if(busy||avatarPending||locked||!session)return;const s=session,field=$('privacy-status');
 if(!profile?.nickname){field.textContent=t('needsNick');return}
 const payload={accept_requests:$('accept-requests').checked,read_receipts:$('receipts').checked};
 setBusy(true);field.textContent=t('saving');
 try{const p=await accountRpc(s,'account_profile_set',payload);if(!same(s)||locked)return;if(!p.active||p.accept_requests!==payload.accept_requests||p.read_receipts!==payload.read_receipts)throw Error('unconfirmed profile');mount(s,p);field.textContent=t('prefsSaved')}
 catch(e){if(same(s)&&!locked){if(denied(e))lock('expired');else field.textContent=t('error')}}
 finally{if(same(s))setBusy(false)}
});
$('logout').addEventListener('click',async ()=>{
 if(busy||!session)return;const s=session;locked=true;clearView();setBusy(true);status('signingOut');
 try{const ok=await revoke(s);if(!same(s))return;if(ok)terminate('ended');else{$('forget').hidden=false;status('uncertain',true)}}finally{setBusy(false)}
});
$('forget').addEventListener('click',()=>{if(!busy&&session&&locked)terminate('local',true)});
$('language').addEventListener('change',async ()=>{
 if(busy||avatarPending||checking){$('language').value=lang;return}
 const next=$('language').value;if(session&&!locked&&!window.confirm(t('langChange'))){$('language').value=lang;return}
 lang=next;updateLabels();if(!session||locked)return;
 const s=session;clearView();setBusy(true);
 try{const p=await accountRpc(s,'account_profile');if(same(s)&&!locked)mount(s,p)}catch(e){if(same(s))lock(denied(e)?'expired':'network')}finally{if(same(s))setBusy(false)}
});
async function verify(){
 if(!session||locked||busy||checking||avatarPending||document.visibilityState==='hidden')return;
 const s=session;checking=true;
 try{const p=await accountRpc(s,'account_profile');if(same(s)&&!locked&&profile?.active&&!p.active)mount(s,p)}
 catch(e){if(same(s))lock(denied(e)?'expired':'network')}finally{checking=false}
}
document.addEventListener('visibilitychange',verify);window.addEventListener('focus',verify);setInterval(verify,30000);
window.addEventListener('pagehide',()=>{epoch++;locked=true;session=null;showLogin();$('email').value='';setBusy(false);status('')});
updateLabels();showLogin();
})();

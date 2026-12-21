/* Dedicated experience reports staging harness. Deliberately never import app.js, cloud-config.js or a diary adapter. */
(function(){
'use strict';
const base='https://gnnikcsnqhbuvfjowlmo.supabase.co',key="sb_publishable_PNp_q4S1GXi-MIGjq_fHKw_Rno_QhJl";
const allowed=new Set(['status','list','mine','queue','create','edit','submit','withdraw','delete','rate','flag','moderate','close_flags']);
const $=id=>document.getElementById(id);
const copy={
de:{language:'Sprache',title:'Persönliche Erfahrungsberichte',intro:'Geschützter Testbereich für Erfahrungsberichte und Moderation · nutze ausschließlich eingeladene Community- oder Betreiber-Testkonten und erfundene Inhalte.',login:'Testkonto anmelden',hint:'Nur eingeladene Community- oder Betreiber-Testkonten aus „MVA Migration Test“ erhalten Zugriff. Keine öffentliche Registrierung.',email:'E-Mail des Testkontos',password:'Testpasswort',logout:'Abmelden',forget:'Nur lokal abmelden',footnote:'Keine Produktivdatenbank, kein Tagebuchzugriff, keine lokale Speicherung. Testberichte bleiben in der isolierten Testdatenbank. Nach dem Test bitte abmelden.',checking:'Anmeldung und Einladung werden geprüft …',denied:'Zugriff verweigert: keine gültige Einladung oder Sitzung.',failed:'Anmeldung fehlgeschlagen oder Verbindung unterbrochen. Prüfe dein Testkonto.',signed:'Testkonto angemeldet',signingOut:'Server-Abmeldung läuft …',ended:'Server-Abmeldung bestätigt.',uncertain:'Server-Abmeldung nicht bestätigt. Bereich gesperrt. Versuche die Abmeldung erneut oder melde dich ausdrücklich nur lokal ab.',local:'Nur lokal abgemeldet; die Server-Sitzung wurde nicht bestätigt beendet.',expired:'Die Sitzung ist abgelaufen oder die Einladung wurde entzogen. Bitte melde dich ab.',network:'Verbindung nicht bestätigt. Das Bereich wurde vorsichtshalber gesperrt. Bitte melde dich ab.'},
en:{language:'Language',title:'Personal experience reports',intro:'Protected experience report and moderation test · use invited Community or operator test accounts and fictional content only.',login:'Sign in to test account',hint:'Only invited Community or operator accounts in “MVA Migration Test” may enter. No public registration.',email:'Test account email',password:'Test password',logout:'Sign out',forget:'Sign out locally only',footnote:'No production database, no diary access, no local persistence. Test reports remain in the isolated database. Sign out after testing.',checking:'Verifying sign-in and invitation…',denied:'Access denied: no valid invitation or session for this account.',failed:'Sign-in failed or connection interrupted. Check your test account.',signed:'Test account signed in',signingOut:'Signing out on server…',ended:'Server sign-out confirmed.',uncertain:'Server sign-out not confirmed. Reports locked. Retry sign-out or explicitly sign out locally only.',local:'Signed out locally only; server session termination has not been confirmed.',expired:'Session expired or invitation revoked. Please sign out.',network:'Connection not confirmed. Reports locked as a precaution. Please sign out.'},
fr:{language:'Langue',title:'Témoignages personnels',intro:'Zone de test protégée pour les témoignages et la modération · utilisez uniquement des comptes Community ou de gestion invités et des récits fictifs.',login:'Connexion au compte de test',hint:'Seuls les comptes Community ou de gestion invités de « MVA Migration Test » peuvent accéder. Pas d’inscription publique.',email:'E-mail du compte de test',password:'Mot de passe de test',logout:'Se déconnecter',forget:'Déconnexion locale uniquement',footnote:'Pas de base de production, pas d’accès au journal, pas de stockage local. Les témoignages de test restent dans la base isolée. Déconnectez-vous après le test.',checking:'Vérification de la connexion et de l’invitation…',denied:'Accès refusé : invitation ou session non valide.',failed:'Connexion échouée ou interrompue. Vérifiez le compte de test.',signed:'Compte de test connecté',signingOut:'Déconnexion du serveur…',ended:'Déconnexion du serveur confirmée.',uncertain:'Déconnexion du serveur non confirmée. Témoignages verrouillés. Réessayez ou choisissez explicitement la déconnexion locale.',local:'Déconnexion locale uniquement ; la fin de la session serveur n’a pas été confirmée.',expired:'Session expirée ou invitation retirée. Déconnectez-vous.',network:'Connexion non confirmée. Témoignages verrouillés par précaution. Déconnectez-vous.'}
};
let lang='de',session=null,controller=null,locked=true,busy=false,epoch=0,statusKey='',statusError=false,checking=false;
function status(k,error=false){statusKey=k;statusError=error;$('status').hidden=!k;$('status').dataset.error=String(error);$('status').textContent=k?copy[lang][k]:''}
function updateLabels(){document.documentElement.lang=lang;document.querySelectorAll('[data-copy]').forEach(x=>x.textContent=copy[lang][x.dataset.copy]);status(statusKey,statusError);$('account').textContent=session&&!locked?copy[lang].signed:''}
function clearView(){controller?.destroy();controller=null;$('mailbox').replaceChildren();$('mailbox').hidden=true;$('account').textContent=''}
function showLogin(){clearView();$('session-panel').hidden=true;$('login-panel').hidden=false;$('password').value='';$('forget').hidden=true}
function showSession(){ $('login-panel').hidden=true;$('session-panel').hidden=false;$('forget').hidden=true;$('account').textContent=locked?'':copy[lang].signed; }
function setBusy(next){busy=next;$('login-form').querySelectorAll('input,button').forEach(x=>x.disabled=next);$('logout').disabled=next;$('forget').disabled=next;$('language').disabled=next;}
function lock(k){locked=true;clearView();showSession();status(k,true)}
async function post(path,payload,token){
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),15000);
 try{
  const response=await fetch(base+path,{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:abort.signal,headers:{apikey:key,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(payload)});
  const data=await response.json().catch(()=>null);
  if(!response.ok){const e=new Error(String(data?.message||data?.msg||data?.code||'HTTP '+response.status));e.status=response.status;e.code=data?.code||data?.error_code;throw e}
  return data;
 }finally{clearTimeout(timer)}
}
function denied(e){return e?.status===401||/MVA_(REPORTS_ACCESS_REQUIRED|AUTH_REQUIRED)/.test(e?.message||'')}
function same(s){return session===s&&s.generation===epoch}
async function rpcRaw(s,action,payload={}){
 if(!same(s)||!allowed.has(action))throw Error('MVA_AUTH_REQUIRED');
 const data=await post('/rest/v1/rpc/mva_reports',{p_action:action,p_payload:payload},s.token);
 if(!same(s))throw Error('MVA_AUTH_REQUIRED');return data;
}
function mount(s,profile){
 if(!same(s)||locked)return;
 clearView();$('mailbox').hidden=false;$('account').textContent=copy[lang].signed;
 const rpc=async(action,payload)=>{
  if(locked||!same(s))throw Error('MVA_AUTH_REQUIRED');
  try{const data=await rpcRaw(s,action,payload);if(locked||!same(s))throw Error('MVA_AUTH_REQUIRED');return data}
  catch(e){if(same(s)&&denied(e))lock('expired');throw e}
 };
 if(!['member','operator'].includes(profile?.role)){lock('denied');return} s.role=profile.role;
 controller=window.MVAReports.mount($('mailbox'),{lang,rpc,role:profile.role,nickname:profile.nickname});
}
async function revoke(s){
 try{await post('/auth/v1/logout?scope=local',{},s.token);return true}
 catch(e){
  if(e.code==='session_not_found')return true;
  if(e.status!==401||!s.refresh)return false;
  try{
   const r=await post('/auth/v1/token?grant_type=refresh_token',{refresh_token:s.refresh});
   if(!same(s)||r?.user?.id!==s.userId||!r.access_token||!r.refresh_token)return false;
   s.token=r.access_token;s.refresh=r.refresh_token;await post('/auth/v1/logout?scope=local',{},s.token);return true
  }catch(err){return err.code==='session_not_found'}
 }
}
function terminate(k,error=false){epoch++;session=null;locked=true;clearView();showLogin();$('email').value='';status(k,error)}
$('login-form').addEventListener('submit',async e=>{
 e.preventDefault();if(busy||session)return;const generation=++epoch,email=$('email').value.trim(),password=$('password').value;$('password').value='';setBusy(true);status('checking');
 try{
  const r=await post('/auth/v1/token?grant_type=password',{email,password});
  if(epoch!==generation)return;
  if(!r?.access_token||!r?.user?.id)throw Error('invalid auth');
  const s=session={token:r.access_token,refresh:r.refresh_token,userId:r.user.id,generation};locked=true;showSession();
  let profile;
  try{profile=await rpcRaw(s,'status')}
  catch(e){if(!same(s))return;const wasDenied=denied(e)||e.status===403;lock(wasDenied?'denied':'network');if(await revoke(s)){if(same(s))terminate(wasDenied?'denied':'network',true)}else if(same(s)){$('forget').hidden=false;status('uncertain',true)}return}
  if(!same(s))return;
  locked=false;showSession();status('');mount(s,profile);
 }catch(e){if(epoch===generation){if(session)lock('network');else status('failed',true)}}
 finally{if(epoch===generation||!session)setBusy(false)}
});
$('logout').addEventListener('click',async ()=>{
 if(busy||!session)return;
 const s=session;locked=true;clearView();setBusy(true);status('signingOut');
 try{const ok=await revoke(s);if(!same(s))return;if(ok)terminate('ended');else{$('forget').hidden=false;status('uncertain',true)}}finally{setBusy(false)}
});
$('forget').addEventListener('click',()=>{if(!busy&&session&&locked)terminate('local',true)});
$('language').addEventListener('change',async ()=>{
 const next=$('language').value;
 if(session&&!locked&&$('mailbox').querySelector('#rep-compose')&&!window.confirm(({de:'Sprachwechsel verwirft nicht gespeicherte Eingaben. Fortfahren?',en:'Changing language discards unsaved inputs. Continue?',fr:'Changer de langue efface les saisies non enregistrées. Continuer ?'})[lang])){$('language').value=lang;return}
 lang=next;updateLabels();
 if(!session||locked)return;
 // Do not preserve private drafts across a language change; fresh server verification before mount.
 const s=session;clearView();setBusy(true);
 try{const p=await rpcRaw(s,'status');if(same(s)&&!locked)mount(s,p)}catch(e){if(same(s))lock(denied(e)?'expired':'network')}finally{setBusy(false)}
});
async function verify(){
 if(!session||locked||busy||checking||document.visibilityState==='hidden')return;
 const s=session;checking=true;
 try{const p=await rpcRaw(s,'status');if(same(s)&&p?.role!==s.role)lock('expired')}catch(e){if(same(s))lock(denied(e)?'expired':'network')}finally{checking=false}
}
document.addEventListener('visibilitychange',verify);window.addEventListener('focus',verify);setInterval(verify,30000);
// Do not leave private content/credentials in the back-forward cache. A reload requires a new sign-in.
window.addEventListener('pagehide',()=>{epoch++;locked=true;session=null;clearView();showLogin();$('email').value='';setBusy(false);status('')});
updateLabels();showLogin();
})();

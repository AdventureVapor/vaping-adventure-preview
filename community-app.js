/* Keep isolated test sessions and normal Preview sessions separate. */
'use strict';
const MVA_COMMUNITY_ISOLATED=!!window.MVACombined&&window.MVA_CLOUD?.url==='https://gnnikcsnqhbuvfjowlmo.supabase.co'&&window.location?.pathname==='/vaping-adventure-preview/community-preview.html';
const MVA_COMMUNITY_LIVE_ENABLED=MVA_COMMUNITY_ISOLATED||window.MVACommunityAccount?.enabled===true;
function mvaCommunityEligible(session){return MVA_COMMUNITY_ISOLATED||window.MVACommunityAccount?.allowed(session)===true}
const MVA_COMMUNITY_ACTIONS=new Set(['profile','profile_set','search','forum_author','request','accept','decline','withdraw','remove','block','unblock','send','contacts','blocks','counts','inbox','sent','message','flag','reply_official','report_message','report_user']);
let mvaCommunityController=null,mvaCommunityStartTab='inbox',mvaCommunityForumTarget=null,mvaCommunityViewGeneration=0,mvaCommunityBadgeSession=null,mvaCommunityBadgeAt=0;
// Session objects are not persisted; refusal/exit state is bound to the exact object.
const mvaCommunityBlockedSessions=new WeakMap();
let mvaCommunityExit=null;
function mvaCommunitySessionCopy(){
 const l=mvaCommunityLanguage();return ({
  de:{busy:'Sichere Abmeldung wird vorbereitet …',blocked:'Das Postfach ist gesperrt. Bitte melde dich erneut an, nachdem die aktuelle Sitzung beendet wurde.',uncertain:'Die Abmeldung beim Server konnte nicht bestätigt werden. Das Postfach bleibt gesperrt.',localConfirm:'Der Server hat die Abmeldung nicht bestätigt. Die alte Sitzung könnte noch gültig sein. Trotzdem nur auf diesem Gerät abmelden? Deine bestätigte Sicherung bleibt erhalten.',localOnly:'Du bist nur lokal abgemeldet. Die Server-Abmeldung wurde nicht bestätigt.',confirmed:'Du wurdest sicher abgemeldet.',saveChanged:'Abmeldung nicht abgeschlossen: Daten haben sich geändert. Bitte sichere deine aktuellen Daten als JSON-Backup, bevor du die Seite verlässt.'},
  en:{busy:'Preparing secure sign-out…',blocked:'Your mailbox is locked. Sign in again after ending the current session.',uncertain:'Server sign-out could not be confirmed. The mailbox remains locked.',localConfirm:'Server sign-out was not confirmed. The old session may still be valid. Sign out on this device only? Your confirmed backup remains intact.',localOnly:'Signed out locally only. Server sign-out was not confirmed.',confirmed:'You have securely signed out.',saveChanged:'Sign-out incomplete: data changed. Save a JSON backup before leaving this page.'},
  fr:{busy:'Préparation de la déconnexion sécurisée…',blocked:'La messagerie est verrouillée. Reconnectez-vous après avoir terminé la session actuelle.',uncertain:'La déconnexion du serveur n’a pas été confirmée. La messagerie reste verrouillée.',localConfirm:'La déconnexion du serveur n’a pas été confirmée. L’ancienne session peut encore être valide. Se déconnecter uniquement sur cet appareil ? La sauvegarde confirmée est conservée.',localOnly:'Déconnexion locale uniquement. La déconnexion du serveur n’a pas été confirmée.',confirmed:'Vous êtes déconnecté en toute sécurité.',saveChanged:'Déconnexion incomplète : les données ont changé. Enregistrez une sauvegarde JSON avant de quitter cette page.'}
 })[l]||({busy:'Sichere Abmeldung …',blocked:'Postfach gesperrt.',uncertain:'Server-Abmeldung nicht bestätigt.',localConfirm:'Trotzdem nur lokal abmelden?',localOnly:'Nur lokal abgemeldet.',confirmed:'Du wurdest sicher abgemeldet.',saveChanged:'Bitte JSON-Backup erstellen.'});
}
function mvaCommunityBlockSession(session,reason){
 if(!MVA_COMMUNITY_LIVE_ENABLED||!session||session!==cloudSession)return;
 mvaCommunityBlockedSessions.set(session,reason);
 mvaCommunityReset();mvaCommunityStartTab='inbox';mvaCommunityForumTarget=null;
 mvaCommunityBadgeSession=null;mvaCommunityBadgeAt=0;mvaCommunitySetBadge(null,null);
 if(page==='community'){const v=document.querySelector('#view');if(v)communityPage(v)}
}
// Freeze interactive app surfaces while the already-existing storage path drains.
// This is not a storage operation and does not discard the active diary on failure.
function mvaCommunityBeginExit(session){
 if(!MVA_COMMUNITY_LIVE_ENABLED||!session||!mvaCommunityEligible(session))return null;
 if(mvaCommunityExit)throw Error('MVA_EXIT_IN_PROGRESS');
 const previous=mvaCommunityBlockedSessions.get(session);
 const t=mvaCommunitySessionCopy(),nodes=[...document.querySelectorAll('.topbar,.shell,.mobile-nav,#modal-root')].map(el=>[el,el.inert]);
 const status=document.createElement('div');status.className='modal-backdrop mva-community-exit-overlay';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const panel=document.createElement('div');panel.className='modal';panel.textContent=t.busy;status.append(panel);document.body.append(status);
 nodes.forEach(([el])=>el.inert=true);
 const handle={session,previous,nodes,status,started:false,result:null};mvaCommunityExit=handle;
 mvaCommunityBlockSession(session,previous||'ending');return handle;
}
function mvaCommunityFinishExit(handle){
 if(!handle||mvaCommunityExit!==handle)return;
 mvaCommunityExit=null;handle.status.remove();handle.nodes.forEach(([el,was])=>el.inert=was);
 if(cloudSession!==handle.session)return;
 // A save failed before a remote logout was attempted. Keep previously blocked sessions blocked.
 if(!handle.started&&mvaCommunityBlockedSessions.get(handle.session)==='ending'){
  mvaCommunityBlockedSessions.delete(handle.session);mvaCommunityBadgeAt=0;
  window.MVACommunityAccount?.refreshHeader?.(handle.session);
  if(page==='community'){const v=document.querySelector('#view');if(v){mvaCommunityReset();communityPage(v)}}
 }
}
async function mvaCommunityRevokeAuthSession(session){
 if(!MVA_COMMUNITY_LIVE_ENABLED||!session||session!==cloudSession)throw Error('MVA_AUTH_REQUIRED');
 const current=()=>{if(session!==cloudSession)throw Error('MVA_AUTH_REQUIRED')};
 const c=cloudConfig(),base=c.url.replace(/\/$/,'');
 const request=async(path,body,token)=>{
  current();const response=await timedCloudFetch(base+path,{method:'POST',headers:{apikey:c.apiKey,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)});current();
  const data=await response.json().catch(()=>({}));current();return {status:response.status,ok:response.ok,data};
 };
 // Wait for a bound in-progress refresh rather than racing an older token.
 if(session.refreshPromise){try{await session.refreshPromise}catch{}current()}
 let result=await request('/auth/v1/logout?scope=local',{},session.token);
 const ended=r=>r.ok||((r.status===401||r.status===403)&&(r.data?.code==='session_not_found'||r.data?.error_code==='session_not_found'));
 if(ended(result))return true;
 // An expired access JWT can be refreshed once, but no arbitrary 403 is assumed to be a logout.
 if(result.status===401&&session.refreshToken){
  const refreshed=await request('/auth/v1/token?grant_type=refresh_token',{refresh_token:session.refreshToken},null);
  if(refreshed.ok&&refreshed.data?.access_token&&refreshed.data?.refresh_token&&refreshed.data?.user?.id===session.userId){
   session.token=refreshed.data.access_token;session.refreshToken=refreshed.data.refresh_token;
   result=await request('/auth/v1/logout?scope=local',{},session.token);if(ended(result))return true;
  }
 }
 throw Error('MVA_LOGOUT_UNCONFIRMED');
}
async function mvaCommunityConfirmExit(handle){
 if(!handle)return 'legacy';
 if(handle.session!==cloudSession)return 'cancel';
 handle.started=true;
 try{await mvaCommunityRevokeAuthSession(handle.session);handle.result='confirmed';mvaCommunityBlockSession(handle.session,'auth');return handle.result}
 catch{
  if(handle.session!==cloudSession)return 'cancel';
  mvaCommunityBlockSession(handle.session,'uncertain');
  handle.result=confirm(mvaCommunitySessionCopy().localConfirm)?'local':'cancel';return handle.result;
 }
}

function mvaCommunityLanguage(){return window.MVA_LOCALES?.getLanguage?.()||'de'}
function mvaCommunityWords(){return window.MVACommunity.labels(mvaCommunityLanguage())}
function mvaCommunityLiveSigned(){return MVA_COMMUNITY_LIVE_ENABLED&&storageMode==='cloud'&&!!cloudSession?.userId&&!!cloudSession?.token&&mvaCommunityEligible(cloudSession)&&!mvaCommunityBlockedSessions.has(cloudSession)}
function mvaCommunityReset(){window.MVACommunityAccount?.reset();window.MVACombined?.reset();mvaCommunityViewGeneration++;mvaCommunityController?.destroy();mvaCommunityController=null}
// Construct a fresh request for each mailbox operation. Never forward a form,
// account record, diary object or arbitrary nested properties to the RPC.
function mvaMailboxFields(action,payload){
 const fields={
  status:[],profile:[],counts:[],activate:['nickname','confirm'],
  profile_set:['accept_requests','read_receipts'],search:['nickname'],
  forum_author:['post_id','post_type'],contacts:['limit','offset'],blocks:['limit','offset'],
  inbox:['limit','offset'],sent:['limit','offset'],message:['id'],flag:['id','operation'],
  send:['client_id','user_id','subject','body'],reply_official:['client_id','id','subject','body'],
  report_message:['id','reason'],report_user:['user_id','reason'],
  request:['user_id'],accept:['user_id'],decline:['user_id'],withdraw:['user_id'],
  remove:['user_id'],block:['user_id'],unblock:['user_id']
 };
 if(!Object.prototype.hasOwnProperty.call(fields,action))throw Error('MVA_INVALID_ACTION');
 const result={};
 for(const key of fields[action]){
  if(!Object.prototype.hasOwnProperty.call(payload,key))continue;
  const value=payload[key];
  const type=['limit','offset'].includes(key)?'number':['confirm','read_receipts','accept_requests'].includes(key)?'boolean':'string';
  if(typeof value!==type)throw Error('MVA_INVALID_PAYLOAD');
  result[key]=value;
 }
 return result;
}
function mvaCommunityRpc(session){
 return async(action,payload={})=>{
  if(!MVA_COMMUNITY_LIVE_ENABLED||!mvaCommunityLiveSigned()||session!==cloudSession||(!MVA_COMMUNITY_ACTIONS.has(action)&&(MVA_COMMUNITY_ISOLATED||!['status','activate'].includes(action))))throw Error('MVA_AUTH_REQUIRED');
  if(!MVA_COMMUNITY_ISOLATED&&action==='profile_set'){
   payload={accept_requests:payload.accept_requests===true,read_receipts:payload.read_receipts===true};
  }
  if(!MVA_COMMUNITY_ISOLATED)payload=mvaMailboxFields(action,payload);
  let data;
  try{data=await cloudFetch(MVA_COMMUNITY_ISOLATED?'/rest/v1/rpc/mva_community':'/rest/v1/rpc/mva_preview_community',{session,method:'POST',headers:{Authorization:'Bearer '+session.token},body:JSON.stringify({p_action:action,p_payload:payload})})}
  catch(error){if((error?.status===401||error?.status===403||String(error?.message||'').includes('MVA_AUTH_REQUIRED'))&&session===cloudSession&&!mvaCommunityBlockedSessions.has(session))mvaCommunityBlockSession(session,'auth');throw error}

  if(!mvaCommunityLiveSigned()||cloudSession!==session)throw Error('MVA_AUTH_REQUIRED');
  const adapter=MVA_COMMUNITY_ISOLATED?window.MVACombined:window.MVACommunityAccount;
  if(adapter){
   data=await adapter.enrichAvatars(session,action,data);
   if(!mvaCommunityLiveSigned()||cloudSession!==session)throw Error('MVA_AUTH_REQUIRED');
  }
  return data;
 };
}
function mvaCommunitySetBadge(counts,session){
 const el=document.querySelector('#community-count');if(!el)return;
 if(!mvaCommunityLiveSigned()||session!==cloudSession||!counts){el.hidden=true;el.textContent='';return}
 const n=Math.max(0,Number(counts.unread)||0)+Math.max(0,Number(counts.incoming)||0);
 el.hidden=n===0;el.textContent=n>99?'99+':String(n);
}
function mvaCommunityNavigation(){
 const t=mvaCommunityWords();
 document.querySelectorAll('[data-community-nav-label]').forEach(x=>x.textContent=t.title);
 if(!mvaCommunityLiveSigned()){mvaCommunityBadgeSession=null;mvaCommunityBadgeAt=0;mvaCommunitySetBadge(null,null);return}
 const session=cloudSession;if(mvaCommunityBadgeSession!==session){mvaCommunityBadgeAt=0;mvaCommunitySetBadge(null,session);mvaCommunityBadgeSession=session}
 if(Date.now()-mvaCommunityBadgeAt<30000)return;mvaCommunityBadgeAt=Date.now();
 const rpc=mvaCommunityRpc(session);
 const counts=async()=>{
  // New members have no active mailbox yet. Do not query counts before confirmation.
  if(!MVA_COMMUNITY_ISOLATED){const status=await rpc('status');if(status?.active!==true)return null;}
  return rpc('counts');
 };
 counts().then(data=>{if(cloudSession===session)mvaCommunitySetBadge(data,session)}).catch(()=>{if(cloudSession===session)mvaCommunitySetBadge(null,session)});
}
function mvaCommunitySettingsCard(){
 const t=mvaCommunityWords();
 return '<section class="card settings-card"><div class="settings-section-head"><span class="settings-icon" aria-hidden="true">✉</span><div><h2>'+esc(t.privacyTitle)+'</h2><p>'+esc(mvaCommunityLiveSigned()?t.privacyHint:t.locked)+'</p></div></div><button class="btn soft" type="button" data-page="communityPrivacy">'+esc(t.privacy)+'</button></section>';
}
function mvaCommunityMoreCard(){
 const t=mvaCommunityWords();return '<button class="card more-link" type="button" data-page="community"><span class="more-icon" aria-hidden="true">✉</span><b>'+esc(t.title)+'</b><small>'+esc(t.subtitle)+'</small><span class="more-arrow">'+esc(localeText('more.open'))+'</span></button>';
}
function mvaCommunityRegistrationChoice(){return window.MVACommunity.registrationChoice(mvaCommunityLanguage(),MVA_COMMUNITY_ISOLATED)}
function mvaCommunityForumAuthorLabel(row,postType){
 if(!MVA_COMMUNITY_ISOLATED||!mvaCommunityLiveSigned()||!row?.id||!row.author_id||row.author_id===cloudSession.userId||!['topic','reply'].includes(postType))return esc(row?.display_name||'');
 return '<button class="mva-community-forum-user" type="button" data-community-forum-post="'+esc(row.id)+'" data-community-forum-type="'+postType+'" data-community-forum-name="'+esc(row.display_name||'')+'">'+esc(row.display_name||'')+'</button>';
}
async function mvaCommunityForumDisplayName(session=cloudSession){
 if(!session||session!==cloudSession||!mvaCommunityLiveSigned())throw Error('MVA_AUTH_REQUIRED');
 const p=await mvaCommunityRpc(session)('profile');
 if(session!==cloudSession||!mvaCommunityLiveSigned())throw Error('MVA_AUTH_REQUIRED');
 if(typeof p?.nickname!=='string'||!p.nickname.trim())throw Error('MVA_PROFILE_REQUIRED');
 return p.nickname;
}
document.addEventListener('click',event=>{
 const target=event.target.closest('[data-community-forum-post]');if(!target||!mvaCommunityLiveSigned())return;
 event.preventDefault();
 mvaCommunityForumTarget={post_id:target.dataset.communityForumPost,post_type:target.dataset.communityForumType,nickname:target.dataset.communityForumName};go('community');
});
function communityPage(v){
 const lang=mvaCommunityLanguage(),t=mvaCommunityWords(),startTab=mvaCommunityStartTab,target=mvaCommunityForumTarget;
 mvaCommunityStartTab='inbox';mvaCommunityForumTarget=null;
 v.innerHTML=header('COMMUNITY',t.title,t.subtitle,'')+'<div id="mva-community-root" class="mva-community-root"></div>';
 const root=v.querySelector('#mva-community-root'),generation=mvaCommunityViewGeneration;
 const current=()=>generation===mvaCommunityViewGeneration&&root.isConnected&&page==='community';
 const showLocked=()=>{
  if(!current())return;mvaCommunityController?.destroy();
  mvaCommunityController=window.MVACommunity.locked(root,{lang,signed:storageMode==='cloud'&&!!cloudSession,onSignIn:()=>go('backup'),onDemo:()=>{
    if(!current())return;mvaCommunityController?.destroy();
    mvaCommunityController=window.MVACommunity.mount(root,{lang,mode:'demo',rpc:window.MVACommunity.createDemoRpc(lang),initialTab:startTab,onExit:showLocked});
  }});
 };
 if(!mvaCommunityLiveSigned()){
  const reason=cloudSession&&mvaCommunityBlockedSessions.get(cloudSession);
  if(MVA_COMMUNITY_LIVE_ENABLED&&reason){const copy=mvaCommunitySessionCopy();root.innerHTML='<section class="card mva-community-locked" role="status"><p>'+esc(reason==='uncertain'?copy.uncertain:copy.blocked)+'</p></section>';return}
  if(MVA_COMMUNITY_ISOLATED){
   root.innerHTML='<section class="card"><p>Community-Test · Melde dich mit deinem eingeladenen Testkonto an.</p><button class="btn primary" data-page="backup">'+esc(t.signIn)+'</button></section>';return
  }
  showLocked();

  return
 }

 const session=cloudSession,rpc=mvaCommunityRpc(session);
 const stillHere=()=>current()&&mvaCommunityLiveSigned()&&cloudSession===session;
 // The separate host remains independent of activation, demo and the normal inbox.
 const officialHost=document.createElement('div');root.before(officialHost);
 const official=window.MVAOfficialMailbox?.connect({session,isCurrent:()=>stillHere()&&officialHost.isConnected,request:(name,payload)=>cloudFetch('/rest/v1/rpc/'+name,{session,method:'POST',headers:{Authorization:'Bearer '+session.token},body:JSON.stringify(payload)})});
 if(official)official.status().then(result=>{if(result?.operator===true&&stillHere()&&officialHost.isConnected)window.MVAOfficialMailbox.mount(officialHost,{lang,api:official,current:stillHere})}).catch(()=>{});

 const init=async()=>{
  let suggested=null;
  if(!MVA_COMMUNITY_ISOLATED){
   try{
    const status=await rpc('status');
    if(!stillHere())return;
    if(status?.active!==true){
     window.MVACommunityAccount.activation(root,lang,status,rpc,stillHere,init);
     return;
    }
    suggested={nickname:status.nickname};
   }catch{
    if(stillHere())root.textContent=lang==='fr'?'Profil indisponible.':lang==='en'?'Could not load profile.':'Profil konnte nicht geladen werden.';
    return;
   }
  }
  if(!stillHere())return;
  mvaCommunityController=window.MVACommunity.mount(root,{lang,mode:'live',rpc,userId:session.userId,initialTab:startTab,initialTarget:target,initialProfile:suggested,accountBound:true,onCounts:counts=>mvaCommunitySetBadge(counts,session)});
 };
 root.textContent=t.loading;init();
}

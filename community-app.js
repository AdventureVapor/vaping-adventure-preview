/* MVA Community app bridge. Intentionally disabled until the shared DB is approved.
   Neither a query string, the demo, nor localStorage can activate live messaging. */
'use strict';
const MVA_COMMUNITY_LIVE_ENABLED=false;
const MVA_COMMUNITY_ACTIONS=new Set(['profile','profile_set','search','forum_author','request','accept','decline','withdraw','remove','block','unblock','send','contacts','blocks','counts','inbox','sent','message','flag','reply_official','report_message','report_user']);
let mvaCommunityAvatarController=null,mvaCommunityController=null,mvaCommunityStartTab='inbox',mvaCommunityForumTarget=null,mvaCommunityViewGeneration=0,mvaCommunityBadgeSession=null,mvaCommunityBadgeAt=0;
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
 if(!MVA_COMMUNITY_LIVE_ENABLED||!session)return null;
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
function mvaCommunityLiveSigned(){return MVA_COMMUNITY_LIVE_ENABLED&&storageMode==='cloud'&&!!cloudSession?.userId&&!!cloudSession?.token&&!mvaCommunityBlockedSessions.has(cloudSession)}
function mvaCommunityReset(){mvaCommunityViewGeneration++;mvaCommunityController?.destroy();mvaCommunityController=null;mvaCommunityAvatarController?.destroy();mvaCommunityAvatarController=null}
function mvaCommunityRpc(session){
 return async(action,payload={})=>{
  if(!MVA_COMMUNITY_LIVE_ENABLED||!mvaCommunityLiveSigned()||session!==cloudSession||!MVA_COMMUNITY_ACTIONS.has(action))throw Error('MVA_AUTH_REQUIRED');
  // Account mode deliberately does not call the old staging nickname setter.
  const serverAction=action==='profile'?'account_profile':action==='profile_set'?'account_profile_set':action;
  if(action==='profile_set'){
   if(Object.keys(payload).some(k=>!['accept_requests','read_receipts'].includes(k))||typeof payload.accept_requests!=='boolean'||typeof payload.read_receipts!=='boolean')throw Error('MVA_INVALID_PAYLOAD');
  }
  let data;
  try{data=await cloudFetch('/rest/v1/rpc/mva_community',{session,method:'POST',headers:{Authorization:'Bearer '+session.token},body:JSON.stringify({p_action:serverAction,p_payload:payload})})}
  catch(error){if((error?.status===401||error?.status===403||String(error?.message||'').includes('MVA_AUTH_REQUIRED'))&&session===cloudSession&&!mvaCommunityBlockedSessions.has(session))mvaCommunityBlockSession(session,'auth');throw error}

  if(!mvaCommunityLiveSigned()||cloudSession!==session)throw Error('MVA_AUTH_REQUIRED');
  if(['profile','profile_set'].includes(action)&&(data?.user_id!==session.userId||data?.identity_source!=='account'||typeof data?.nickname!=='string'))throw Error('MVA_ACCOUNT_PROFILE_UNCONFIRMED');
  return mvaCommunityEnrichAccountAvatars(session,action,data);
 };
}
// This endpoint is a release contract; the staging avatar RPC is never used by the app.
async function mvaCommunityAvatarRpc(session,action,payload={}){
 if(!mvaCommunityLiveSigned()||session!==cloudSession||!['own','set','remove','get'].includes(action))throw Error('MVA_AUTH_REQUIRED');
 let data;
 try{data=await cloudFetch('/rest/v1/rpc/mva_community_avatar',{session,method:'POST',headers:{Authorization:'Bearer '+session.token},body:JSON.stringify({p_action:action,p_payload:payload})})}
 catch(error){if((error?.status===401||error?.status===403)&&session===cloudSession)mvaCommunityBlockSession(session,'auth');throw error}
 if(!mvaCommunityLiveSigned()||session!==cloudSession)throw Error('MVA_AUTH_REQUIRED');
 return data;
}
async function mvaCommunityEnrichAccountAvatars(session,action,data){
 if(!['contacts','search','forum_author','inbox','sent','message'].includes(action))return data;
 const list=Array.isArray(data)?data:[data],ids=[...new Set(list.flatMap(p=>p?[p.user_id,p.sender_id,p.recipient_id]:[]).filter(x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x)))];
 const images=Object.create(null);
 try{for(let i=0;i<ids.length;i+=25){const result=await mvaCommunityAvatarRpc(session,'get',{ids:ids.slice(i,i+25)});for(const id of ids.slice(i,i+25)){if(typeof result?.[id]==='string')images[id]=result[id]}}}
 catch(error){if(!mvaCommunityLiveSigned()||session!==cloudSession)throw error}
 if(!mvaCommunityLiveSigned()||session!==cloudSession)throw Error('MVA_AUTH_REQUIRED');
 return Array.isArray(data)?list.map(withAvatar):withAvatar(data);
 function withAvatar(p){return p&&typeof p==='object'?{...p,avatar_enabled:true,avatar_jpeg:images[p.user_id],sender_avatar_jpeg:images[p.sender_id],recipient_avatar_jpeg:images[p.recipient_id]}:p}
}
function mvaCommunityMountAccountAvatar(root){
 if(!root||!mvaCommunityLiveSigned()||!window.MVAAccountAvatar)return;
 const session=cloudSession;
 mvaCommunityAvatarController?.destroy();
 mvaCommunityAvatarController=window.MVAAccountAvatar.mount(root,{lang:mvaCommunityLanguage(),rpc:(action,payload)=>mvaCommunityAvatarRpc(session,action,payload)});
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
 mvaCommunityRpc(session)('counts').then(data=>{if(cloudSession===session)mvaCommunitySetBadge(data,session)}).catch(()=>{if(cloudSession===session)mvaCommunitySetBadge(null,session)});
}
function mvaCommunitySettingsCard(){
 const t=mvaCommunityWords();
 return '<section class="card settings-card"><div class="settings-section-head"><span class="settings-icon" aria-hidden="true">✉</span><div><h2>'+esc(t.privacyTitle)+'</h2><p>'+esc(MVA_COMMUNITY_LIVE_ENABLED?t.privacyHint:t.locked)+'</p></div></div><button class="btn soft" type="button" data-page="communityPrivacy">'+esc(t.privacy)+'</button></section>';
}
function mvaCommunityMoreCard(){
 const t=mvaCommunityWords();return '<button class="card more-link" type="button" data-page="community"><span class="more-icon" aria-hidden="true">✉</span><b>'+esc(t.title)+'</b><small>'+esc(t.subtitle)+'</small><span class="more-arrow">'+esc(localeText('more.open'))+'</span></button>';
}
function mvaCommunityRegistrationChoice(){return window.MVACommunity.registrationChoice(mvaCommunityLanguage(),MVA_COMMUNITY_LIVE_ENABLED)}
function mvaCommunityForumAuthorLabel(row,postType){
 if(!mvaCommunityLiveSigned()||!row?.id||!row.author_id||row.author_id===cloudSession.userId||!['topic','reply'].includes(postType))return esc(row?.display_name||'');
 return '<button class="mva-community-forum-user" type="button" data-community-forum-post="'+esc(row.id)+'" data-community-forum-type="'+postType+'" data-community-forum-name="'+esc(row.display_name||'')+'">'+esc(row.display_name||'')+'</button>';
}
async function mvaCommunityForumDisplayName(){
 if(!MVA_COMMUNITY_LIVE_ENABLED)return forumAuthor();
 if(!mvaCommunityLiveSigned())throw Error('MVA_AUTH_REQUIRED');
 const p=await mvaCommunityRpc(cloudSession)('profile');
 if(!p?.nickname||p.active!==true)throw Error('MVA_PROFILE_REQUIRED');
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
  showLocked();return
 }

 const session=cloudSession,rpc=mvaCommunityRpc(session);
 // The server must confirm the canonical account identity before the mailbox opens.
 const init=async()=>{
  let p;
  try{p=await rpc('profile')}catch{
   if(current()&&cloudSession===session){root.textContent=t.error}
   return
  }
  if(!current()||!mvaCommunityLiveSigned()||cloudSession!==session)return;
  mvaCommunityController=window.MVACommunity.mount(root,{lang,mode:'live',rpc,userId:session.userId,initialTab:p.active===true?startTab:'privacy',initialTarget:p.active===true?target:null,accountIdentity:true,onAccountSettings:()=>go('settings'),onCounts:counts=>mvaCommunitySetBadge(counts,session)});
 };
 root.textContent=t.loading;init();
}

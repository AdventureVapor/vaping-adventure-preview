/* MVA Community app bridge. Intentionally disabled until the shared DB is approved.
   Neither a query string, the demo, nor localStorage can activate live messaging. */
'use strict';
const MVA_COMMUNITY_LIVE_ENABLED=false;
const MVA_COMMUNITY_ACTIONS=new Set(['profile','profile_set','search','request','accept','decline','withdraw','remove','block','unblock','send','contacts','blocks','counts','inbox','sent','message','flag','reply_official','report_message','report_user']);
let mvaCommunityController=null,mvaCommunityStartTab='inbox',mvaCommunityForumTarget=null,mvaCommunityViewGeneration=0,mvaCommunityBadgeSession=null,mvaCommunityBadgeAt=0;
function mvaCommunityLanguage(){return window.MVA_LOCALES?.getLanguage?.()||'de'}
function mvaCommunityWords(){return window.MVACommunity.labels(mvaCommunityLanguage())}
function mvaCommunityLiveSigned(){return MVA_COMMUNITY_LIVE_ENABLED&&storageMode==='cloud'&&!!cloudSession?.userId&&!!cloudSession?.token}
function mvaCommunityReset(){mvaCommunityViewGeneration++;mvaCommunityController?.destroy();mvaCommunityController=null}
function mvaCommunityRpc(session){
 return async(action,payload={})=>{
  if(!MVA_COMMUNITY_LIVE_ENABLED||!mvaCommunityLiveSigned()||session!==cloudSession||!MVA_COMMUNITY_ACTIONS.has(action))throw Error('MVA_AUTH_REQUIRED');
  const data=await cloudFetch('/rest/v1/rpc/mva_community',{session,method:'POST',headers:{Authorization:'Bearer '+session.token},body:JSON.stringify({p_action:action,p_payload:payload})});
  if(!mvaCommunityLiveSigned()||cloudSession!==session)throw Error('MVA_AUTH_REQUIRED');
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
function mvaCommunityForumAuthorLabel(row){
 if(!mvaCommunityLiveSigned()||!row?.author_id||row.author_id===cloudSession.userId)return esc(row?.display_name||'');
 return '<button class="mva-community-forum-user" type="button" data-community-forum-id="'+esc(row.author_id)+'" data-community-forum-name="'+esc(row.display_name||'')+'">'+esc(row.display_name||'')+'</button>';
}
async function mvaCommunityForumDisplayName(){
 if(!mvaCommunityLiveSigned())return forumAuthor();
 const p=await mvaCommunityRpc(cloudSession)('profile');
 if(!p?.nickname)throw Error('MVA_PROFILE_REQUIRED');
 return p.nickname;
}
document.addEventListener('click',event=>{
 const target=event.target.closest('[data-community-forum-id]');if(!target||!mvaCommunityLiveSigned())return;
 event.preventDefault();
 mvaCommunityForumTarget={user_id:target.dataset.communityForumId,nickname:target.dataset.communityForumName};go('community');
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
 if(!mvaCommunityLiveSigned()){showLocked();return}
 const session=cloudSession,rpc=mvaCommunityRpc(session);
 // Registration data are only a suggestion for the user's explicit profile activation.
 // No automatic public profile creation and no fallback to email.
 const init=async()=>{
  let suggested=null;
  try{
   const user=await cloudFetch('/auth/v1/user',{session,headers:{Authorization:'Bearer '+session.token}});
   if(current()&&cloudSession===session){const r=user?.user_metadata?.mva_registration||{};suggested={nickname:r.nickname||'',accept_requests:r.communityPreferences?.acceptRequests===true}}
  }catch{}
  if(!current()||!mvaCommunityLiveSigned()||cloudSession!==session)return;
  mvaCommunityController=window.MVACommunity.mount(root,{lang,mode:'live',rpc,userId:session.userId,initialTab:startTab,initialTarget:target,initialProfile:suggested,onCounts:counts=>mvaCommunitySetBadge(counts,session)});
 };
 root.textContent=t.loading;init();
}

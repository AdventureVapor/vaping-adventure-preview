/* Normal Preview and dedicated invitation test. General rollout requires the reviewed server gate.
   UI gates do not replace authorization in the database. */
(function(){
'use strict';
const backendReady=true;
// Switch only after the shared-backend candidate and rollback have been approved.
const generalReady=true;
const here=window.location;
const invitedTest=here.origin==='https://adventurevapor.github.io'&&['/vaping-adventure-preview/invite-test/','/vaping-adventure-preview/diary-invite-test.html'].includes(here.pathname)&&window.MVA_CLOUD?.url==='https://gnnikcsnqhbuvfjowlmo.supabase.co'&&!window.MVACombined;
const normalPreview=backendReady&&here.origin==='https://adventurevapor.github.io'&&
 ['/vaping-adventure-preview/','/vaping-adventure-preview/index.html'].includes(here.pathname)&&
 window.MVA_CLOUD?.url==='https://ujdygsdljidczyfkudox.supabase.co'&&!window.MVACombined;
const enabled=invitedTest||normalPreview;
let editor=null,host=null,generation=0,headerState=null;
const allowed=s=>enabled&&(s?.communityPreview===true||normalPreview&&generalReady&&s?.communityConfirmed===true);
const current=s=>allowed(s)&&s===cloudSession&&mvaCommunityLiveSigned();
// Only ever render the authenticated user's own confirmed thumbnail. The cache
// is in memory and bound to the exact session object, not the user ID alone.
const validHeaderJpeg=jpeg=>typeof jpeg==='string'&&jpeg.length<=65536&&/^\/9j\/[A-Za-z0-9+/]*={0,2}$/.test(jpeg);
function showHeaderImage(jpeg){
 const image=document.getElementById?.('profile-avatar'),initial=document.getElementById?.('profile-initial');
 if(!image||!initial)return;
 if(!validHeaderJpeg(jpeg)){
  image.onerror=null;image.hidden=true;image.removeAttribute('src');initial.hidden=false;return;
 }
 const src='data:image/jpeg;base64,'+jpeg;
 if(image.getAttribute('src')!==src){
  image.onerror=()=>{if(image.getAttribute('src')===src){if(headerState?.jpeg===jpeg)headerState={session:headerState.session,jpeg:null};showHeaderImage(null)}};
  image.src=src;
 }
 image.hidden=false;initial.hidden=true;
}
function clearHeader(){headerState=null;showHeaderImage(null)}
function acceptHeaderData(s,data){
 if(!current(s)||!data||!['private','contacts','community'].includes(data.visibility)||!(validHeaderJpeg(data.jpeg)||(data.jpeg===null&&data.visibility==='private')))return false;
 headerState={session:s,jpeg:data.jpeg};showHeaderImage(data.jpeg);return true;
}
function refreshHeader(s){
 if(!document.getElementById?.('profile-avatar'))return;
 if(!current(s)){clearHeader();return}
 if(headerState?.session===s){showHeaderImage(headerState.jpeg);return}
 const request={session:s,jpeg:null};headerState=request;showHeaderImage(null);
 // Do not request avatar data for a member who has not activated their account.
 (async()=>{
  const status=await mvaCommunityRpc(s)('status');
  if(headerState!==request||!current(s)||status?.active!==true)return;
  const data=await pictures(s,'own');
  if(headerState===request&&current(s)&&!acceptHeaderData(s,data))clearHeader();
 })().catch(()=>{if(headerState===request)clearHeader()});
}
function reset(){
 generation++;editor?.destroy();editor=null;host?.remove();host=null;
 if(headerState&&!current(headerState.session))clearHeader();
}
function assertCurrent(s){
 if(!current(s))throw Error('MVA_AUTH_REQUIRED');
}
async function pictures(s,action,payload={}){
 assertCurrent(s);
 if(!['own','set','remove','get'].includes(action))throw Error('MVA_INVALID_ACTION');
 if(action==='set'){
  if(typeof payload.jpeg!=='string'||!['private','contacts','community'].includes(payload.visibility))throw Error('MVA_INVALID_PAYLOAD');
  payload={jpeg:payload.jpeg,visibility:payload.visibility};
 }else if(action==='get'){
  if(!Array.isArray(payload.ids)||payload.ids.length>25||payload.ids.some(id=>typeof id!=='string'))throw Error('MVA_INVALID_PAYLOAD');
  payload={ids:[...payload.ids]};
 }else payload={};
 try{
  const result=await cloudFetch('/rest/v1/rpc/mva_preview_avatar',{session:s,method:'POST',
   headers:{Authorization:'Bearer '+s.token},body:JSON.stringify({p_action:action,p_payload:payload})});
  assertCurrent(s);
  return result;
 }catch(error){
  if(current(s)&&([401,403].includes(error.status)||String(error.message).includes('MVA_AUTH_REQUIRED')))mvaCommunityBlockSession(s,'auth');
  throw error;
 }
}
function activation(root,lang,status,rpc,currentView,reload){
 const labels={
  de:['Postfach aktivieren','Dieser Nickname wird für andere Community-Mitglieder sichtbar. Deine E-Mail-Adresse und dein Tagebuch bleiben privat.','Mit diesem Namen aktivieren','Bitte wähle unter Einstellungen → Kontodaten einen Nickname mit 3 bis 40 Zeichen. Der Anfang „MVA“ ist reserviert.','Aktivierung fehlgeschlagen. Prüfe deinen Nickname und die Verbindung.'],
  en:['Activate inbox','Other community members will see this nickname. Your email and diary stay private.','Activate with this name','Check your nickname in Settings.','Activation failed. Check your nickname and connection.'],
  fr:['Activer la messagerie','Les autres membres verront ce pseudo. Votre adresse e-mail et votre journal restent privés.','Activer avec ce pseudo','Vérifiez votre pseudo dans les paramètres.','Échec de l’activation. Vérifiez le pseudo et la connexion.']
 };
 const t=labels[lang]||labels.de, nickname=status?.nickname;
 if(!currentView())return;
 if(typeof nickname!=='string'||nickname.length<3||nickname.length>40||/^mva/i.test(nickname)||nickname.includes('@')){
  root.textContent=t[3];return;
 }
 const card=document.createElement('section');card.className='card';
 const add=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;card.append(el);return el};
 add('h2',t[0]);add('strong',nickname);const visibility=window.MVAVisibility?.node('nickname',lang);if(visibility)card.querySelector('strong')?.append(visibility);add('p',t[1]);
 const options=add('div','');
 options.innerHTML=window.MVACommunity.registrationChoice(lang,true);
 const choice=options.querySelector('[name="accept_requests"]');
 const warning={
  de:'Postfach aktiv. Die Einstellung für Kontaktanfragen wurde nicht bestätigt. Bitte unter Nachrichten → Privatsphäre prüfen.',
  en:'Inbox active. Contact request preferences were not confirmed. Check Messages → Privacy.',
  fr:'Messagerie active. Le réglage des demandes de contact n’a pas été confirmé. Vérifiez Messages → Confidentialité.'
 };
 const button=add('button',t[2]),note=add('p','');
 button.type='button';button.className='btn primary';note.setAttribute('role','status');
 button.onclick=async()=>{
  if(button.disabled||!currentView())return;
  const accept=choice.value==='true';
  button.disabled=true;choice.disabled=true;
  try{
   const result=await rpc('activate',{nickname,confirm:true});
   if(result?.active!==true||result.nickname!==nickname)throw Error('MVA_PROFILE_REQUIRED');
  }catch{
   if(currentView()){button.disabled=false;choice.disabled=false;note.textContent=t[4]}
   return;
  }
  if(!currentView())return;
  try{
   const profile=await rpc('profile');
   if(!currentView())return;
   if(typeof profile?.read_receipts!=='boolean'||typeof profile.accept_requests!=='boolean')throw Error('MVA_PROFILE_REQUIRED');
   if(profile.accept_requests!==accept){
    const saved=await rpc('profile_set',{accept_requests:accept,read_receipts:profile.read_receipts});
    if(saved?.accept_requests!==accept||saved.read_receipts!==profile.read_receipts)throw Error('MVA_INVALID_SETTING');
   }
  }catch{
   if(!currentView())return;
   note.textContent=warning[lang]||warning.de;
   button.textContent=lang==='fr'?'Ouvrir la messagerie':lang==='en'?'Open inbox':'Postfach öffnen';
   button.disabled=false;
   button.onclick=()=>{if(currentView())return reload()};
   return;
  }
  if(currentView())await reload();
 };
 root.replaceChildren(card);
}
async function settings(panel,s,lang){
 if(!current(s)||!panel.isConnected||!window.MVAAccountAvatar)return;
 reset();
 const ticket=generation;
 let status;
 try{status=await mvaCommunityRpc(s)('status')}catch{return}
 if(ticket!==generation||!current(s)||!panel.isConnected)return;
 if(status?.active!==true){
  host=document.createElement('button');host.type='button';host.className='btn soft';
  host.textContent=lang==='en'?'Open inbox activation':lang==='fr'?'Activer la messagerie':'Zur Postfach-Aktivierung';
  host.onclick=()=>{if(current(s)&&ticket===generation)go('community')};panel.after(host);return;
 }
 host=document.createElement('div');host.className='account-picture';panel.after(host);
 editor=window.MVAAccountAvatar.mount(host,{lang,rpc:async(action,payload)=>{
  if(ticket!==generation||!host?.isConnected||action==='get')throw Error('MVA_AUTH_REQUIRED');
  const data=await pictures(s,action,payload);
  if(ticket!==generation||!host?.isConnected)throw Error('MVA_AUTH_REQUIRED');
  if(action==='own'||action==='set'&&data?.jpeg===payload?.jpeg&&data?.visibility===payload?.visibility||action==='remove'&&data?.jpeg===null&&data?.visibility==='private')acceptHeaderData(s,data);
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
window.MVACommunityAccount=Object.freeze({enabled,allowed,reset,activation,settings,enrichAvatars,refreshHeader});
})();
/* MVA Community UI 0.1. No persistence, network, secrets or diary access in this module.
   Live RPC is injected by the app only after an explicit release gate. */
(function(global){
'use strict';
const words={
de:{title:'Nachrichten',subtitle:'Dein persönliches Postfach und deine Kontakte.',privacyTitle:'Privatsphäre – Nachrichten',locked:'Für echte Nachrichten benötigst du ein berechtigtes, angemeldetes Cloud-Konto. Ohne Anmeldung steht dir das Demonstrationspostfach zur Verfügung.',demoOpen:'Demo ausprobieren',demoClose:'Demo beenden',demo:'DEMO · keine echten Benutzer oder Nachrichten',demoHint:'Alle Änderungen sind nur in dieser Demo sichtbar und werden beim Verlassen verworfen. Es wird nichts an die Cloud gesendet.',signIn:'Mit dem Cloud-Konto anmelden',inbox:'Posteingang',sent:'Postausgang',contacts:'Meine Kontakte',incoming:'Empfangene Anfragen',outgoing:'Gesendete Anfragen',blocks:'Blockierte Benutzer',search:'Benutzer suchen',privacy:'Privatsphäre',compose:'Neue Nachricht',refresh:'Aktualisieren',unread:'Ungelesen',read:'Gelesen',from:'Absender',to:'Empfänger',subject:'Betreff',date:'Datum / Uhrzeit',status:'Status',nickname:'Nickname',action:'Aktionen',empty:'Keine Einträge vorhanden.',loading:'Wird geladen …',error:'Die Aktion konnte nicht bestätigt werden. Bitte versuche es erneut.',unknown:'Unbekannt',official:'Offiziell',system:'MVA – System',education:'MVA Education',adventure:'MVA Adventure',back:'Zurück',reply:'Antworten',markRead:'Als gelesen markieren',markUnread:'Als ungelesen markieren',delete:'Löschen',deleteConfirm:'Nachricht aus deinem eigenen Postfach löschen? Die andere Kopie bleibt erhalten.',block:'Blockieren',blockConfirm:'Benutzer blockieren? Kontaktanfragen und neue Nachrichten zwischen euch sind dann nicht mehr möglich.',unblock:'Blockierung aufheben',remove:'Kontakt entfernen',removeConfirm:'Kontakt entfernen? Bisherige Nachrichten bleiben erhalten.',report:'Melden',reportWhy:'Grund für die Meldung',reportHint:'Eine Meldung wird vertraulich an die zuständige MVA-Moderation übermittelt. Nur der notwendige Nachweis ist enthalten.',reportDemo:'Die Meldung ist ausschließlich eine Simulation.',reportDone:'Meldung erfasst.',accept:'Annehmen',decline:'Ablehnen',withdraw:'Zurückziehen',request:'Kontaktanfrage senden',waiting:'Wartet auf Bestätigung',received:'Anfrage erhalten',confirmed:'Kontakt bestätigt',none:'Kein Kontakt',blocked:'Blockiert',declined:'Abgelehnt',withdrawn:'Zurückgezogen',removed:'Entfernt',disabled:'Kontaktanfragen deaktiviert',searchHint:'Mindestens 3 Zeichen des Nicknames eingeben.',searchAction:'Suchen',forum:'Forum-Nickname (Demo)',forumHint:'Beispiel: Tippe auf den Nickname, um die Kontaktaktionen zu sehen.',simulate:'Demo: Bestätigung simulieren',message:'Nachricht',send:'Nachricht senden',sentOk:'Nachricht gesendet.',cancel:'Abbrechen',save:'Speichern',saved:'Gespeichert.',choose:'Kontakt auswählen',noContacts:'Du brauchst einen bestätigten Kontakt, bevor du private Nachrichten schreiben kannst.',noReply:'Keine Antwort möglich.',officialNoReply:'Diese offizielle Mitteilung kann nicht beantwortet werden.',replySubject:'Re: ',offPref:'Andere Benutzer dürfen mir Kontaktanfragen senden.',readPref:'Andere dürfen sehen, ob ich ihre Nachrichten gelesen habe.',emailPref:'E-Mail-Benachrichtigungen',emailSoon:'Noch nicht eingerichtet.',privacyHint:'Du kannst selbst Kontaktanfragen senden, auch wenn du keine empfängst. Offizielle MVA-Nachrichten kommen unabhängig davon an.',profileHint:'Dein öffentlicher Community-Nickname; keine E-Mail-Adresse.',yes:'Ja',no:'Nein',next:'Weiter',prev:'Zurück',page:'Seite',receipt:'Lesestatus freigegeben',retryHint:'Falls die Übertragung unklar war, sende unverändert erneut. Eine geänderte Nachricht wird als neuer Versand behandelt.',changedConfirm:'Die Nachricht wurde nach einem unbestätigten Versand geändert. Wirklich als neue Nachricht versenden?',requestError:'Kontaktanfrage ist nicht möglich.',notContact:'Erst nach bestätigter Kontaktanfrage kannst du Nachrichten schreiben.',cooldown:'Eine erneute Anfrage ist erst nach der Wartefrist möglich.',rate:'Zu viele Aktionen. Bitte warte etwas.',nickTaken:'Dieser Nickname ist bereits vergeben.',nickInvalid:'Nickname: 3–40 Zeichen (Buchstaben, Ziffern, Leerzeichen, . _ -); MVA ist reserviert.',missing:'Die Nachricht ist nicht mehr verfügbar.',auth:'Deine Anmeldung ist nicht mehr gültig.',profileRequired:'Richte zuerst deinen Community-Nickname unter Privatsphäre ein.',officialHint:'Offizielle MVA-Mitteilungen können jederzeit empfangen werden.',regTitle:'Kontaktanfragen',regPending:'Wird mit der Nachrichtenfunktion freigeschaltet.',invalid:'Bitte prüfe deine Eingaben.',welcomeSubject:'Willkommen bei MVA',welcomeBody:'Dies ist eine offizielle MVA-Beispielnachricht. Du empfängst offizielle Mitteilungen auch dann, wenn du Kontaktanfragen ausgeschaltet hast.',eduSubject:'Deine Lernplanung',eduBody:'Dies ist eine Beispielmitteilung mit freigegebener Antwortmöglichkeit.',exampleSubject:'Hallo aus der Community!',exampleBody:'Hallo! Das ist eine fiktive Nachricht zum Ausprobieren des Postfachs.',sentSubject:'Danke für deine Nachricht',sentBody:'Auch diese Nachricht ist ein rein fiktives Beispiel.'},
en:{title:'Messages',subtitle:'Your personal mailbox and contacts.',privacyTitle:'Privacy – messages',locked:'Real messages require an eligible, signed-in cloud account. Without signing in, you can view the demo mailbox.',demoOpen:'Try the demo',demoClose:'Exit demo',demo:'DEMO · no real users or messages',demoHint:'Changes are visible only in this demo and are discarded when you leave. Nothing is sent to the cloud.',signIn:'Sign in to your cloud account',inbox:'Inbox',sent:'Sent',contacts:'My contacts',incoming:'Incoming requests',outgoing:'Sent requests',blocks:'Blocked users',search:'Find users',privacy:'Privacy',compose:'New message',refresh:'Refresh',unread:'Unread',read:'Read',from:'Sender',to:'Recipient',subject:'Subject',date:'Date / time',status:'Status',nickname:'Nickname',action:'Actions',empty:'No entries.',loading:'Loading…',error:'The action could not be confirmed. Please try again.',unknown:'Unknown',official:'Official',system:'MVA – System',education:'MVA Education',adventure:'MVA Adventure',back:'Back',reply:'Reply',markRead:'Mark as read',markUnread:'Mark as unread',delete:'Delete',deleteConfirm:'Delete this message from your own mailbox? The other copy remains.',block:'Block',blockConfirm:'Block this user? Contact requests and new messages between you will not be possible.',unblock:'Unblock',remove:'Remove contact',removeConfirm:'Remove this contact? Existing messages remain.',report:'Report',reportWhy:'Reason for the report',reportHint:'The report is sent confidentially to the appropriate MVA moderation team, including only necessary evidence.',reportDemo:'This report is only a simulation.',reportDone:'Report recorded.',accept:'Accept',decline:'Decline',withdraw:'Withdraw',request:'Send contact request',waiting:'Awaiting confirmation',received:'Request received',confirmed:'Contact confirmed',none:'No contact',blocked:'Blocked',declined:'Declined',withdrawn:'Withdrawn',removed:'Removed',disabled:'Contact requests disabled',searchHint:'Enter at least 3 characters of the nickname.',searchAction:'Search',forum:'Forum nickname (demo)',forumHint:'Example: tap the nickname to see contact actions.',simulate:'Demo: simulate acceptance',message:'Message',send:'Send message',sentOk:'Message sent.',cancel:'Cancel',save:'Save',saved:'Saved.',choose:'Select contact',noContacts:'You need a confirmed contact before writing a private message.',noReply:'A reply is not possible.',officialNoReply:'This official notice cannot be answered.',replySubject:'Re: ',offPref:'Other users may send me contact requests.',readPref:'Others may see whether I have read their messages.',emailPref:'Email notifications',emailSoon:'Not set up yet.',privacyHint:'You can send contact requests even if you do not receive them. Official MVA messages arrive regardless.',profileHint:'Your public community nickname, not your email address.',yes:'Yes',no:'No',next:'Next',prev:'Previous',page:'Page',receipt:'Read status shared',retryHint:'If delivery is uncertain, retry without changing the message. An edited message is treated as a new send.',changedConfirm:'The message changed after an unconfirmed send. Really send it as a new message?',requestError:'This contact request is not available.',notContact:'You can send messages only after the contact request is accepted.',cooldown:'You must wait before sending another request.',rate:'Too many actions. Please wait a while.',nickTaken:'This nickname is already taken.',nickInvalid:'Nickname: 3–40 characters (letters, digits, spaces, . _ -); MVA is reserved.',missing:'The message is no longer available.',auth:'Your sign-in is no longer valid.',profileRequired:'Set up your community nickname under Privacy first.',officialHint:'Official MVA messages can always be received.',regTitle:'Contact requests',regPending:'Available when messaging is released.',invalid:'Please check your entries.',welcomeSubject:'Welcome to MVA',welcomeBody:'This is an official sample MVA message. Official messages arrive even when you disable contact requests.',eduSubject:'Your learning plan',eduBody:'This is a sample notice with replies enabled.',exampleSubject:'Hello from the community!',exampleBody:'Hello! This is a fictional message for trying the mailbox.',sentSubject:'Thanks for your message',sentBody:'This is also a fictional example.'},
fr:{title:'Messages',subtitle:'Votre boîte personnelle et vos contacts.',privacyTitle:'Confidentialité – messages',locked:'Les vrais messages nécessitent un compte cloud autorisé et connecté. Sans connexion, vous pouvez consulter la messagerie de démonstration.',demoOpen:'Essayer la démo',demoClose:'Quitter la démo',demo:'DÉMO · aucun utilisateur ou message réel',demoHint:'Les modifications sont visibles uniquement dans cette démo et supprimées en la quittant. Rien n’est envoyé dans le cloud.',signIn:'Se connecter au compte cloud',inbox:'Boîte de réception',sent:'Messages envoyés',contacts:'Mes contacts',incoming:'Demandes reçues',outgoing:'Demandes envoyées',blocks:'Utilisateurs bloqués',search:'Rechercher des utilisateurs',privacy:'Confidentialité',compose:'Nouveau message',refresh:'Actualiser',unread:'Non lu',read:'Lu',from:'Expéditeur',to:'Destinataire',subject:'Objet',date:'Date / heure',status:'Statut',nickname:'Pseudonyme',action:'Actions',empty:'Aucune entrée.',loading:'Chargement…',error:'L’action n’a pas pu être confirmée. Réessayez.',unknown:'Inconnu',official:'Officiel',system:'MVA – Système',education:'MVA Education',adventure:'MVA Adventure',back:'Retour',reply:'Répondre',markRead:'Marquer comme lu',markUnread:'Marquer comme non lu',delete:'Supprimer',deleteConfirm:'Supprimer ce message de votre boîte ? L’autre copie est conservée.',block:'Bloquer',blockConfirm:'Bloquer cet utilisateur ? Les demandes et nouveaux messages entre vous seront impossibles.',unblock:'Débloquer',remove:'Supprimer le contact',removeConfirm:'Supprimer ce contact ? Les anciens messages sont conservés.',report:'Signaler',reportWhy:'Motif du signalement',reportHint:'Le signalement est transmis confidentiellement à la modération MVA, avec les preuves nécessaires uniquement.',reportDemo:'Ce signalement est uniquement une simulation.',reportDone:'Signalement enregistré.',accept:'Accepter',decline:'Refuser',withdraw:'Retirer',request:'Envoyer une demande de contact',waiting:'En attente de confirmation',received:'Demande reçue',confirmed:'Contact confirmé',none:'Aucun contact',blocked:'Bloqué',declined:'Refusé',withdrawn:'Retiré',removed:'Supprimé',disabled:'Demandes de contact désactivées',searchHint:'Saisissez au moins 3 caractères du pseudonyme.',searchAction:'Rechercher',forum:'Pseudonyme du forum (démo)',forumHint:'Exemple : touchez le pseudonyme pour voir les actions.',simulate:'Démo : simuler l’acceptation',message:'Message',send:'Envoyer le message',sentOk:'Message envoyé.',cancel:'Annuler',save:'Enregistrer',saved:'Enregistré.',choose:'Sélectionner un contact',noContacts:'Un contact confirmé est nécessaire pour envoyer un message privé.',noReply:'La réponse est impossible.',officialNoReply:'Il est impossible de répondre à cette communication officielle.',replySubject:'Re : ',offPref:'Les autres utilisateurs peuvent m’envoyer des demandes de contact.',readPref:'Les autres peuvent voir si j’ai lu leurs messages.',emailPref:'Notifications par e-mail',emailSoon:'Pas encore configurées.',privacyHint:'Vous pouvez envoyer des demandes même si vous refusez d’en recevoir. Les messages officiels MVA arrivent dans tous les cas.',profileHint:'Votre pseudonyme public, pas votre adresse e-mail.',yes:'Oui',no:'Non',next:'Suivant',prev:'Précédent',page:'Page',receipt:'Statut de lecture partagé',retryHint:'En cas d’envoi incertain, réessayez sans modifier le message. Un message modifié sera considéré comme un nouvel envoi.',changedConfirm:'Le message a été modifié après un envoi non confirmé. L’envoyer comme un nouveau message ?',requestError:'Cette demande de contact est impossible.',notContact:'Seuls les contacts confirmés peuvent échanger des messages.',cooldown:'Veuillez patienter avant de renvoyer une demande.',rate:'Trop d’actions. Veuillez patienter.',nickTaken:'Ce pseudonyme est déjà utilisé.',nickInvalid:'Pseudonyme : 3–40 caractères (lettres, chiffres, espaces, . _ -) ; MVA est réservé.',missing:'Le message n’est plus disponible.',auth:'Votre connexion n’est plus valide.',profileRequired:'Configurez votre pseudonyme dans Confidentialité.',officialHint:'Les messages officiels MVA sont toujours accessibles.',regTitle:'Demandes de contact',regPending:'Disponible lors du lancement de la messagerie.',invalid:'Vérifiez vos informations.',welcomeSubject:'Bienvenue sur MVA',welcomeBody:'Voici un exemple de message officiel MVA. Vous recevez les messages officiels même si les demandes sont désactivées.',eduSubject:'Votre planning d’apprentissage',eduBody:'Voici un exemple de message auquel vous pouvez répondre.',exampleSubject:'Bonjour de la communauté !',exampleBody:'Bonjour ! Ce message fictif permet de tester la boîte.',sentSubject:'Merci pour votre message',sentBody:'Ce message est aussi un exemple fictif.'}
};
const labels=lang=>words[lang]||words.de;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uuid=()=>global.crypto.randomUUID();
const stamp=()=>new Date().toISOString();
const clone=x=>JSON.parse(JSON.stringify(x));
const fail=code=>{throw Error(code)};
const tabs=['inbox','sent','contacts','incoming','outgoing','blocks','search','privacy'];
const contactState={accepted:'confirmed',incoming:'received',outgoing:'waiting',none:'none',blocked:'blocked',declined:'declined',withdrawn:'withdrawn',removed:'removed'};
const errors={MVA_AUTH_REQUIRED:'auth',MVA_CONTACT_UNAVAILABLE:'requestError',MVA_CONTACT_EXISTS:'requestError',MVA_NOT_CONTACT:'notContact',MVA_REQUEST_COOLDOWN:'cooldown',MVA_RATE_LIMIT:'rate',MVA_NICKNAME_TAKEN:'nickTaken',MVA_INVALID_NICKNAME:'nickInvalid',MVA_MESSAGE_NOT_FOUND:'missing',MVA_PROFILE_REQUIRED:'profileRequired',MVA_REPLY_NOT_ALLOWED:'officialNoReply',MVA_INVALID_PAYLOAD:'invalid',MVA_INVALID_MESSAGE:'invalid',MVA_INVALID_SETTING:'invalid',MVA_INVALID_SEARCH:'searchHint',MVA_INVALID_REPORT:'invalid'};
function errText(t,e){
 const message=String(e?.message||'');
 const match=/^MVA_REQUEST_COOLDOWN:([1-9]\d{0,4})$/.exec(message);
 if(match&&Number(match[1])<=86400){
  const seconds=Number(match[1]),minutes=Math.ceil(seconds/60);
  const h=Math.floor(minutes/60),m=minutes%60;
  const duration=seconds<60?seconds+' s':[h?h+' h':'',m?m+' min':''].filter(Boolean).join(' ');
  if(t===words.en)return 'You can send another request in '+duration+'.';
  if(t===words.fr)return 'Nouvelle demande possible dans '+duration+'.';
  return 'Eine erneute Anfrage ist in '+duration+' möglich.';
 }
 const key=Object.keys(errors).find(k=>message.includes(k));
 return key?t[errors[key]]:t.error;
}
function dateText(value,lang){const d=new Date(value);return Number.isFinite(d.getTime())?d.toLocaleString(lang==='fr'?'fr-FR':lang==='en'?'en-GB':'de-DE',{dateStyle:'short',timeStyle:'short'}):'—'}
function demoRpc(lang='de'){
 const t=labels(lang),me='demo-me';
 let profile={nickname:'Demo-Mitglied',accept_requests:false,read_receipts:false,email_notifications:false};
 const people=[
 {user_id:'demo-adventure',nickname:'Adventure-Test',accept_requests:true,status:'accepted'},
 {user_id:'demo-wald',nickname:'Waldpfad-Test',accept_requests:true,status:'incoming'},
 {user_id:'demo-berg',nickname:'Bergblick-Test',accept_requests:true,status:'outgoing'},
 {user_id:'demo-nord',nickname:'Nordlicht-Test',accept_requests:true,status:'none'},
 {user_id:'demo-private',nickname:'Privat-Test',accept_requests:false,status:'none'},
 {user_id:'demo-block',nickname:'Gesperrt-Test',accept_requests:true,status:'blocked'}
 ].map(p=>({...p,updated_at:stamp()}));
 const now=Date.now();
 const make=(fields,mins)=>({id:uuid(),kind:'user',sender_id:null,recipient_id:null,official_area:null,allow_reply:false,reply_to:null,created_at:new Date(now-mins*60000).toISOString(),read_at:null,subject:'',body:'',sender_deleted:false,recipient_deleted:false,...fields});
 let messages=[
 make({kind:'official',recipient_id:me,official_area:'system',subject:t.welcomeSubject,body:t.welcomeBody},5),
 make({kind:'official',recipient_id:me,official_area:'education',allow_reply:true,subject:t.eduSubject,body:t.eduBody},25),
 make({sender_id:'demo-adventure',recipient_id:me,subject:t.exampleSubject,body:t.exampleBody},60),
 make({sender_id:me,recipient_id:'demo-adventure',subject:t.sentSubject,body:t.sentBody},120)
 ];
 const person=id=>people.find(p=>p.user_id===id);
 const display=m=>{const out={...m,sender_nickname:m.sender_id===me?profile.nickname:person(m.sender_id)?.nickname,recipient_nickname:m.recipient_id===me?profile.nickname:person(m.recipient_id)?.nickname};if(m.sender_id===me)out.read_at=null;delete out.sender_deleted;delete out.recipient_deleted;delete out.client_id;return out};
 const visible=m=>(m.recipient_id===me&&!m.recipient_deleted)||(m.sender_id===me&&!m.sender_deleted);
 const sorted=xs=>xs.sort((a,b)=>b.created_at.localeCompare(a.created_at));
 const slice=(rows,p)=>rows.slice(p.offset||0,(p.offset||0)+(p.limit||25));
 return async(action,p={})=>{
   const other=person(p.user_id),m=messages.find(x=>x.id===p.id&&visible(x));
   if(action==='profile')return clone(profile);
   if(action==='profile_set'){
     const n=String(p.nickname??profile.nickname).trim();
     if(n.length<3||n.length>40||!(/^[\p{L}\p{N}_. -]+$/u.test(n))||/^mva/i.test(n))fail('MVA_INVALID_NICKNAME');
     if(people.some(x=>x.nickname.toLowerCase()===n.toLowerCase()))fail('MVA_NICKNAME_TAKEN');
     profile={...profile,nickname:n,accept_requests:p.accept_requests??profile.accept_requests,read_receipts:p.read_receipts??profile.read_receipts};return clone(profile);
   }
   if(action==='counts')return {unread:messages.filter(x=>x.recipient_id===me&&!x.recipient_deleted&&!x.read_at).length,incoming:people.filter(x=>x.status==='incoming').length};
   if(action==='contacts')return clone(slice(people.filter(x=>['accepted','incoming','outgoing'].includes(x.status)),p));
   if(action==='blocks')return clone(slice(people.filter(x=>x.status==='blocked'),p));
   if(action==='search'){
     const q=String(p.nickname||'').trim().toLowerCase();if(q.length<3)fail('MVA_INVALID_SEARCH');
     return clone(people.filter(x=>x.status!=='blocked'&&x.nickname.toLowerCase().startsWith(q)).map(x=>({...x,status:['accepted','incoming','outgoing'].includes(x.status)?x.status:'none'})));
   }
   if(['request','accept','decline','withdraw','remove','block','unblock','simulate_accept'].includes(action)){
     if(!other)fail('MVA_CONTACT_UNAVAILABLE');
     if(action==='request'){
       if(!other.accept_requests||other.status==='blocked')fail('MVA_CONTACT_UNAVAILABLE');
       if(['declined','withdrawn','removed'].includes(other.status))fail('MVA_REQUEST_COOLDOWN');
       if(other.status!=='none'&&other.status!=='outgoing')fail('MVA_CONTACT_EXISTS');other.status='outgoing';
     }else if(action==='accept'||action==='decline'){
       if(other.status!=='incoming')fail('MVA_NOT_INCOMING');other.status=action==='accept'?'accepted':'declined';
     }else if(action==='withdraw'){if(other.status!=='outgoing')fail('MVA_NOT_OUTGOING');other.status='withdrawn';
     }else if(action==='remove'){if(other.status!=='accepted')fail('MVA_NOT_CONTACT');other.status='removed';
     }else if(action==='block'){other.status='blocked';
     }else if(action==='unblock'){if(other.status==='blocked')other.status='removed';
     }else{if(other.status!=='outgoing')fail('MVA_NOT_OUTGOING');other.status='accepted'}
     other.updated_at=stamp();return {status:other.status};
   }
   if(action==='inbox'||action==='sent'){
     const rows=sorted(messages.filter(x=>action==='inbox'?x.recipient_id===me&&!x.recipient_deleted:x.sender_id===me&&!x.sender_deleted));
     return clone(slice(rows,p).map(x=>{const out=display(x);delete out.body;return out}));
   }
   if(action==='message'){if(!m)fail('MVA_MESSAGE_NOT_FOUND');if(m.recipient_id===me&&!m.read_at)m.read_at=stamp();return clone(display(m))}
   if(action==='flag'){
     if(!m)fail('MVA_MESSAGE_NOT_FOUND');
     if(p.operation==='delete'){if(m.recipient_id===me)m.recipient_deleted=true;if(m.sender_id===me)m.sender_deleted=true}
     else if(m.recipient_id===me&&p.operation==='read')m.read_at=stamp();
     else if(m.recipient_id===me&&p.operation==='unread')m.read_at=null;
     else fail('MVA_INVALID_MESSAGE_ACTION');return {ok:true};
   }
   if(action==='send'||action==='reply_official'){
     if(action==='send'&&other?.status!=='accepted')fail('MVA_NOT_CONTACT');
     if(action==='reply_official'&&(!m||m.kind!=='official'||!m.allow_reply||m.recipient_id!==me))fail('MVA_REPLY_NOT_ALLOWED');
     const subject=String(p.subject||'').trim(),body=String(p.body||'').trim();if(!p.client_id||!subject||subject.length>120||!body||body.length>5000)fail('MVA_INVALID_MESSAGE');
     const old=messages.find(x=>x.sender_id===me&&x.client_id===p.client_id);
     if(old){if(old.subject!==subject||old.body!==body||old.recipient_id!==(other?.user_id??null)||old.reply_to!==(m?.id??null))fail('MVA_IDEMPOTENCY_CONFLICT');return {id:old.id}}
     const obj=make({kind:action==='send'?'user':'official_reply',sender_id:me,recipient_id:other?.user_id??null,official_area:m?.official_area??null,reply_to:m?.id??null,subject,body,client_id:p.client_id},0);messages.push(obj);return {id:obj.id};
   }
   if(action==='report_user'||action==='report_message'){
     if((action==='report_user'&&!other)||(action==='report_message'&&!m))fail('MVA_MESSAGE_NOT_FOUND');
     if(!String(p.reason||'').trim())fail('MVA_INVALID_REPORT');return {id:uuid()};
   }
   fail('MVA_UNKNOWN_ACTION');
 };
}
function button(label,action,value='',style='soft',disabled=false){return '<button type="button" class="btn '+style+'" data-community-action="'+esc(action)+'" data-value="'+esc(value)+'"'+(disabled?' disabled':'')+'>'+esc(label)+'</button>'}
function privacyChoice(t,id,value,disabled){return '<label class="mva-community-field" for="'+esc(id)+'"><span>'+esc(t.offPref)+'</span><select class="field" id="'+esc(id)+'" name="accept_requests"'+(disabled?' disabled':'')+'><option value="false"'+(!value?' selected':'')+'>'+esc(t.no)+'</option><option value="true"'+(value?' selected':'')+'>'+esc(t.yes)+'</option></select></label>'}
function registrationChoice(lang,enabled){const t=labels(lang);return '<fieldset class="mva-community-reg"><legend>'+esc(t.regTitle)+'</legend>'+privacyChoice(t,'reg-community-requests',false,!enabled)+'<p class="tagline">'+esc(enabled?t.privacyHint:t.regPending)+'</p></fieldset>'}
function locked(root,{lang='de',onDemo,onSignIn,signed=false}={}){
 const t=labels(lang);root.innerHTML='<section class="card mva-community-locked"><p>'+esc(t.locked)+'</p><p class="subheading">'+esc(t.officialHint)+'</p><div class="mva-community-actions">'+button(t.demoOpen,'open-demo','','primary')+(!signed&&onSignIn?button(t.signIn,'sign-in'):'')+'</div></section>';
 const handler=event=>{const b=event.target.closest('[data-community-action]');if(!b||!root.contains(b))return;if(b.dataset.communityAction==='open-demo')onDemo?.();if(b.dataset.communityAction==='sign-in')onSignIn?.()};
 root.addEventListener('click',handler);return {destroy(){root.removeEventListener('click',handler);root.replaceChildren()}};
}
function mount(root,{lang='de',rpc,mode='live',userId,initialTab='inbox',initialTarget=null,initialProfile=null,accountBound=false,onCounts,onExit}={}){
 if(typeof rpc!=='function')throw Error('Missing community RPC');
 const t=labels(lang),demo=mode==='demo',me=demo?'demo-me':userId,limit=25;
 let active=true,seq=0,busy=false,loading=false,error='',notice='',tab=tabs.includes(initialTab)?initialTab:'inbox',offset=0,rows=[],counts={unread:0,incoming:0},profile=null,query='',searched=false,detail=null,draft=null,report=null,related=null,rawLength=0,contactOptions=[],forumTarget=null;
 const live=()=>active&&root.isConnected;
 const call=async(a,p={})=>{const data=await rpc(a,p);if(!live())throw Error('MVA_VIEW_CLOSED');return data};
 const setCounts=async()=>{try{counts=await call('counts');if(!demo)onCounts?.(counts)}catch(e){if(!live())return;/* primary operation status is shown independently */}};
 const name=(m,side)=>{if(side==='from'&&m.kind==='official'||side==='to'&&m.kind==='official_reply')return t[m.official_area]||t.system;return (side==='from'?m.sender_nickname:m.recipient_nickname)||t.unknown};
 const stateText=x=>t[contactState[x]||'none'];
 const status=(text,extra='')=>'<span class="mva-community-status '+extra+'">'+esc(text)+'</span>';
 function pager(){return (offset||rawLength===limit)?'<div class="mva-community-pager">'+button(t.prev,'prev','','soft',!offset)+'<span>'+esc(t.page)+' '+(1+offset/limit)+'</span>'+button(t.next,'next','','soft',rawLength<limit)+'</div>':''}
 function personActions(p){
   let a='';
   if(p.status==='accepted')a+=button(t.compose,'compose-to',p.user_id,'primary')+button(t.remove,'remove',p.user_id);
   else if(p.status==='incoming')a+=button(t.accept,'accept',p.user_id,'primary')+button(t.decline,'decline',p.user_id);
   else if(p.status==='outgoing')a+=button(t.withdraw,'withdraw',p.user_id)+(demo?button(t.simulate,'simulate_accept',p.user_id):'');
   else if(p.status==='blocked')return button(t.unblock,'unblock',p.user_id);
   else if(p.accept_requests===true)a+=button(t.request,'request',p.user_id,'primary');
   else a+=status(t.disabled);
   return a+button(t.block,'block',p.user_id)+button(t.report,'report-user',p.user_id);
 }
 function avatarMarkup(n,jpeg){return '<span class="mva-community-avatar" aria-hidden="true">'+(typeof jpeg==='string'&&jpeg.length<=65536&&/^\/9j\/[A-Za-z0-9+/]*={0,2}$/.test(jpeg)?'<img alt="" width="32" height="32" src="data:image/jpeg;base64,'+jpeg+'">':esc((n||'?').slice(0,1).toUpperCase()))+'</span>'}
 function personList(list){return list.length?'<div class="mva-community-person-list">'+list.map(p=>'<article class="mva-community-person"><div class="mva-community-person-info">'+avatarMarkup(p.nickname,p.avatar_jpeg)+'<div><strong>'+esc(p.nickname||t.unknown)+'</strong><div>'+status(stateText(p.status||'none'))+'</div></div></div><div class="mva-community-actions">'+personActions(p)+'</div></article>').join('')+'</div>':'<p class="mva-community-empty">'+esc(t.empty)+'</p>'}
 function mailTable(){
   const side=tab==='inbox'?'from':'to',labelsRow=[t.status,t[side],t.subject,t.date];
   if(!rows.length)return '<p class="mva-community-empty">'+esc(t.empty)+'</p>'+pager();
   return '<div class="mva-community-table-wrap"><table class="mva-community-table"><thead><tr>'+labelsRow.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(m=>{
      const official=m.kind==='official'||m.kind==='official_reply',unread=tab==='inbox'&&!m.read_at,first=tab==='inbox'?status(unread?t.unread:t.read,unread?'unread':''):m.read_at?status(t.read):'—';
      return '<tr class="'+(unread?'unread':'')+'"><td data-label="'+esc(t.status)+'">'+first+'</td><td data-label="'+esc(t[side])+'">'+(official||!m.avatar_enabled?'':avatarMarkup(name(m,side),side==='from'?m.sender_avatar_jpeg:m.recipient_avatar_jpeg))+esc(name(m,side))+(official?' '+status(t.official,'official'):'')+'</td><td data-label="'+esc(t.subject)+'"><button class="mva-community-subject" type="button" data-community-action="open-message" data-value="'+esc(m.id)+'">'+esc(m.subject)+'</button></td><td class="mva-community-date" data-label="'+esc(t.date)+'">'+esc(dateText(m.created_at,lang))+'</td></tr>';
    }).join('')+'</tbody></table></div>'+pager();
 }
 function privacyForm(){
   if(!profile)return '<p class="mva-community-empty">'+esc(t.loading)+'</p>';
   const nickname=(accountBound&&!window.MVACombined?initialProfile?.nickname:profile.nickname)||profile.nickname||initialProfile?.nickname||'',pref=profile.nickname?profile.accept_requests:initialProfile?.accept_requests===true;
   return '<form id="mva-community-privacy" class="mva-community-form"><label class="mva-community-field">'+esc(t.nickname)+(mode==='live'?(window.MVAVisibility?.html('nickname')||''):'')+'<input class="field" name="nickname" minlength="3" maxlength="40" required autocomplete="off" '+((accountBound||window.MVACombined)&&mode==='live'?'readonly ':'')+'value="'+esc(nickname)+'"></label><p class="subheading">'+esc(t.profileHint)+'</p>'+privacyChoice(t,'community-accept-requests',pref,false)+'<label class="mva-community-check"><input type="checkbox" name="read_receipts"'+(profile.read_receipts?' checked':'')+'><span>'+esc(t.readPref)+'</span></label><label class="mva-community-check"><input type="checkbox" disabled><span>'+esc(t.emailPref)+' · '+esc(t.emailSoon)+'</span></label><p class="subheading">'+esc(t.privacyHint)+'</p><button class="btn primary" type="submit">'+esc(t.save)+'</button></form>';
 }
 function composeForm(){
   return '<div class="mva-community-detail"><div class="mva-community-detail-top">'+button(t.cancel,'cancel')+'<h2>'+esc(t.compose)+'</h2></div>'+(!draft.official&&!contactOptions.length?'<p>'+esc(t.noContacts)+'</p>'+button(t.contacts,'tab','contacts','primary'):'<form id="mva-community-compose" class="mva-community-form">'+(draft.official?'<label class="mva-community-field">'+esc(t.to)+'<input class="field" readonly value="'+esc(t[draft.area]||t.system)+'"></label>':'<label class="mva-community-field">'+esc(t.to)+'<select class="field" name="user_id" required><option value="">'+esc(t.choose)+'</option>'+contactOptions.map(p=>'<option value="'+esc(p.user_id)+'"'+(p.user_id===draft.user_id?' selected':'')+'>'+esc(p.nickname||t.unknown)+'</option>').join('')+'</select></label>')+'<label class="mva-community-field">'+esc(t.subject)+'<input class="field" name="subject" required maxlength="120" value="'+esc(draft.subject)+'"></label><label class="mva-community-field">'+esc(t.message)+'<textarea class="field" name="body" required maxlength="5000" rows="7">'+esc(draft.body)+'</textarea></label>'+(draft.signature?'<p class="subheading">'+esc(t.retryHint)+'</p>':'')+'<div class="mva-community-actions"><button type="submit" class="btn primary">'+esc(t.send)+'</button>'+button(t.cancel,'cancel')+'</div></form>')+'</div>';
 }
 function detailView(){
   const m=detail,incoming=m.recipient_id===me,official=m.kind==='official'||m.kind==='official_reply',other=incoming?m.sender_id:m.recipient_id;
   const replyAllowed=incoming&&(m.kind==='official'?m.allow_reply:m.kind==='user'&&related?.status==='accepted');
   let a=replyAllowed?button(t.reply,'reply','','primary'):'';
   if(incoming)a+=button(m.read_at?t.markUnread:t.markRead,'flag',m.read_at?'unread':'read');
   a+=button(t.delete,'flag','delete')+button(t.report,'report-message');
   if(other&&!official)a+=button(t.block,'block',other);
   return '<article class="mva-community-detail"><div class="mva-community-detail-top">'+button(t.back,'back')+(official?status(t.official,'official'):'')+'</div><h2>'+esc(m.subject)+'</h2><dl class="mva-community-meta"><div><dt>'+esc(t.from)+'</dt><dd>'+(m.avatar_enabled&&m.sender_id?avatarMarkup(name(m,'from'),m.sender_avatar_jpeg):'')+esc(name(m,'from'))+'</dd></div><div><dt>'+esc(t.to)+'</dt><dd>'+(m.avatar_enabled&&m.recipient_id?avatarMarkup(name(m,'to'),m.recipient_avatar_jpeg):'')+esc(name(m,'to'))+'</dd></div><div><dt>'+esc(t.date)+'</dt><dd>'+esc(dateText(m.created_at,lang))+'</dd></div></dl><div class="mva-community-message-body">'+esc(m.body)+'</div>'+(incoming&&!replyAllowed?'<p class="subheading">'+esc(official?t.officialNoReply:t.noReply)+'</p>':'')+'<div class="mva-community-actions">'+a+'</div></article>';
 }
 function reportView(){return '<form id="mva-community-report" class="mva-community-form"><div class="mva-community-detail-top">'+button(t.cancel,'cancel-report')+'<h2>'+esc(t.report)+'</h2></div><p class="subheading">'+esc(demo?t.reportDemo:t.reportHint)+'</p><label class="mva-community-field">'+esc(t.reportWhy)+'<textarea class="field" name="reason" required maxlength="1000" rows="4">'+esc(report.reason||'')+'</textarea></label><button type="submit" class="btn primary">'+esc(t.report)+'</button></form>'}
 function mainContent(){
   if(loading)return '<p class="mva-community-empty" role="status">'+esc(t.loading)+'</p>';
   if(report)return reportView();if(draft)return composeForm();if(detail)return detailView();
   if(tab==='inbox'||tab==='sent')return mailTable();
   if(tab==='privacy')return privacyForm();
   if(tab==='search')return '<form id="mva-community-search" class="mva-community-search"><label class="mva-community-field">'+esc(t.nickname)+'<input class="field" name="nickname" minlength="3" maxlength="40" required autocomplete="off" placeholder="'+esc(t.searchHint)+'" value="'+esc(query)+'"></label><button class="btn primary" type="submit">'+esc(t.searchAction)+'</button></form>'+(demo?'<div class="mva-community-forum"><b>'+esc(t.forum)+'</b><p class="subheading">'+esc(t.forumHint)+'</p>'+button('Nordlicht-Test','forum-demo','demo-nord')+'</div>':'')+(searched?personList(rows):'<p class="subheading">'+esc(t.searchHint)+'</p>');
   return personList(rows)+pager();
 }
 function render(){
   if(!live())return;
   const header='<div class="mva-community-toolbar"><div><span class="mva-community-total"><b>'+Math.max(0,Number(counts.unread)||0)+'</b> '+esc(t.unread)+'</span><span class="mva-community-total"><b>'+Math.max(0,Number(counts.incoming)||0)+'</b> '+esc(t.incoming)+'</span></div><div class="mva-community-actions">'+button(t.refresh,'refresh')+button(t.compose,'compose','','primary')+'</div></div>';
   const tabMarkup='<nav class="mva-community-tabs" aria-label="'+esc(t.title)+'">'+tabs.map(k=>'<button type="button" class="btn '+(tab===k?'primary':'soft')+'" data-community-action="tab" data-value="'+k+'" '+(tab===k?'aria-current="page"':'')+'>'+esc(t[k])+(k==='inbox'&&counts.unread?' <span class="mva-community-count">'+Number(counts.unread)+'</span>':k==='incoming'&&counts.incoming?' <span class="mva-community-count">'+Number(counts.incoming)+'</span>':'')+'</button>').join('')+'</nav>';
   root.innerHTML=(demo?'<aside class="mva-community-demo"><div><strong>'+esc(t.demo)+'</strong><p>'+esc(t.demoHint)+'</p></div>'+button(t.demoClose,'exit')+'</aside>':'')+header+tabMarkup+'<section class="card mva-community-panel" aria-label="'+esc(t[tab])+'" aria-busy="'+(loading||busy)+'">'+(!detail&&!draft&&!report?'<h2>'+esc(t[tab])+'</h2>':'')+'<p class="mva-community-feedback" role="'+(error?'alert':'status')+'"'+(!error&&!notice?' hidden':'')+'>'+esc(error||notice)+'</p>'+mainContent()+'</section>';
   if(busy)root.querySelectorAll('button,input,textarea,select').forEach(el=>{el.disabled=true});
 }
 async function load(next=tab,newOffset=offset,{keepNotice=false}={}){
   if(!live())return;const ticket=++seq;tab=next;offset=newOffset;detail=draft=report=related=null;error='';if(!keepNotice)notice='';loading=true;rows=[];rawLength=0;render();
   try{
     if(tab==='privacy')profile=await call('profile');
     else if(tab==='search'){
       if(forumTarget){rows=await call('forum_author',forumTarget);if(rows[0]?.nickname)query=rows[0].nickname}
       else if(searched&&query)rows=await call('search',{nickname:query})
     }
     else if(tab==='inbox'||tab==='sent'||tab==='blocks'){const res=await call(tab,{limit,offset});rows=Array.isArray(res)?res:[];rawLength=rows.length;if(tab==='blocks')rows=rows.map(p=>({...p,status:'blocked'}))}
     else{const res=await call('contacts',{limit,offset});rawLength=res.length;rows=res.filter(x=>x.status===(tab==='contacts'?'accepted':tab))}
     await setCounts();
   }catch(e){if(live()&&ticket===seq)error=errText(t,e)}
   if(live()&&ticket===seq){loading=false;render()}
 }
 async function relatedContact(id){
   if(!id)return null;
   // Server returns one mixed, paginated relationship list. Limit scanning; server is the authority on sends.
   for(let pos=0;pos<500;pos+=50){const res=await call('contacts',{limit:50,offset:pos});const found=res.find(x=>x.user_id===id);if(found)return found;if(res.length<50)break}return null;
 }
 async function openCompose(target='',source=null){
   contactOptions=[];
   if(!source||source.kind!=='official'){
     for(let pos=0;pos<500;pos+=50){const list=await call('contacts',{limit:50,offset:pos});contactOptions.push(...list.filter(x=>x.status==='accepted'));if(list.length<50)break}
     if(target&&!contactOptions.some(p=>p.user_id===target)){const p=await relatedContact(target);if(p?.status==='accepted')contactOptions.push(p)}
   }
   draft={official:source?.kind==='official',official_id:source?.kind==='official'?source.id:null,area:source?.official_area,user_id:target,subject:source?t.replySubject+source.subject:'',body:'',client_id:uuid(),signature:null};
   report=null;detail=null;notice='';error='';
 }
 const confirmAction=key=>global.confirm(t[key]);
 async function doAction(a,id){
   if(a==='exit'){onExit?.();return}
   if(a==='tab'){if(tabs.includes(id)){searched=false;query='';forumTarget=null;await load(id,0)}return}
   if(a==='next'||a==='prev'){await load(tab,Math.max(0,offset+(a==='next'?limit:-limit)));return}
   if(a==='refresh'||a==='back'||a==='cancel'){await load(tab,offset);return}
   if(a==='cancel-report'){report=null;render();return}
   if(a==='open-message'){detail=await call('message',{id});related=detail.kind==='user'&&detail.recipient_id===me?await relatedContact(detail.sender_id):null;await setCounts();return}
   if(a==='compose'||a==='compose-to'){await openCompose(a==='compose-to'?id:'');return}
   if(a==='reply'&&detail){const msg=detail;if(msg.kind==='official'&&msg.allow_reply){await openCompose('',msg);return}if(msg.kind==='user'&&related?.status==='accepted'){await openCompose(msg.sender_id,msg);return}fail('MVA_NOT_CONTACT')}
   if(a==='flag'&&detail){if(id==='delete'&&!confirmAction('deleteConfirm'))return;await call('flag',{id:detail.id,operation:id});if(id==='delete'){notice=t.saved;await load(tab,offset,{keepNotice:true})}else{detail={...detail,read_at:id==='read'?stamp():null};await setCounts()}return}
   if(a==='report-user'||a==='report-message'){report={type:a==='report-user'?'report_user':'report_message',id:a==='report-user'?id:detail?.id,reason:''};return}
   if(a==='forum-demo'&&demo){query='Nordlicht-Test';searched=true;rows=(await call('search',{nickname:query})).filter(p=>p.user_id===id);return}
   if(['request','accept','decline','withdraw','remove','block','unblock','simulate_accept'].includes(a)){
     if(a==='simulate_accept'&&!demo)return;
     if(a==='block'&&!confirmAction('blockConfirm')||a==='remove'&&!confirmAction('removeConfirm'))return;
     await call(a,{user_id:id});notice=t.saved;await load(tab,offset,{keepNotice:true});return
   }
 }
 async function run(task){
   if(busy||loading||!live())return;
   busy=true;error='';notice='';
   // Do not rebuild active forms before reading them. Suppress double submits while awaiting server.
   root.querySelectorAll('button,input,textarea,select').forEach(el=>{el.disabled=true});
   try{await task()}catch(e){if(live())error=errText(t,e)}
   finally{busy=false;if(live())render()}
 }
 function click(event){const b=event.target.closest('[data-community-action]');if(!b||!root.contains(b))return;event.preventDefault();run(()=>doAction(b.dataset.communityAction,b.dataset.value||''))}
 function submit(event){
   const f=event.target;if(!['mva-community-search','mva-community-privacy','mva-community-compose','mva-community-report'].includes(f.id))return;
   event.preventDefault();if(busy||loading||!f.reportValidity())return;
   const data=new FormData(f);
   if(f.id==='mva-community-search'){forumTarget=null;query=String(data.get('nickname')||'').trim();searched=true;run(()=>load('search',0));return}
   if(f.id==='mva-community-privacy'){
     const p={...((accountBound||window.MVACombined)&&mode==='live'?{}:{nickname:String(data.get('nickname')||'').trim()}),accept_requests:data.get('accept_requests')==='true',read_receipts:data.has('read_receipts')};
     // Keep the last confirmed settings visible if a save fails.
     run(async()=>{
       const saved=await call('profile_set',p);
       if(saved?.accept_requests!==p.accept_requests||saved.read_receipts!==p.read_receipts)throw Error('MVA_INVALID_SETTING');
       if(!accountBound)initialProfile=null;
       profile=saved;notice=t.saved;
     });return
   }
   if(f.id==='mva-community-report'&&report){report.reason=String(data.get('reason')||'').trim();run(async()=>{await call(report.type,{[report.type==='report_user'?'user_id':'id']:report.id,reason:report.reason});report=null;notice=t.reportDone});return}
   if(f.id==='mva-community-compose'&&draft){
     const n={user_id:draft.official?null:String(data.get('user_id')||''),subject:String(data.get('subject')||'').trim(),body:String(data.get('body')||'').trim()};
     const signature=JSON.stringify(n);if(draft.signature&&draft.signature!==signature){if(!confirmAction('changedConfirm'))return;draft.client_id=uuid()}
     Object.assign(draft,n,{signature});
     run(async()=>{const p={client_id:draft.client_id,subject:draft.subject,body:draft.body};if(draft.official){await call('reply_official',{...p,id:draft.official_id})}else{await call('send',{...p,user_id:draft.user_id})}draft=null;notice=t.sentOk;await load('sent',0,{keepNotice:true})});return
   }
 }
 root.addEventListener('click',click);root.addEventListener('submit',submit);
 render();
 const ready=(async()=>{
   if(!demo&&initialTarget?.post_id&&['topic','reply'].includes(initialTarget.post_type)){
     // The server resolves the published post to its current eligible author.
     forumTarget={post_id:initialTarget.post_id,post_type:initialTarget.post_type};
     query=initialTarget.nickname||'';searched=true;await load('search',0);
   }else await load(tab,0);
 })();
 return {ready,destroy(){active=false;seq++;root.removeEventListener('click',click);root.removeEventListener('submit',submit);root.replaceChildren();rows=[];detail=draft=report=profile=related=null;contactOptions=[]}};
}
global.MVACommunity=Object.freeze({labels,registrationChoice,locked,mount,createDemoRpc:demoRpc});
})(window);

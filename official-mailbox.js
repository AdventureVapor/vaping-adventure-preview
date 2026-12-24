/* Official single-recipient messages. No local or demo access. */
(function(){
'use strict';
const releaseReady=false;
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const areas=['system','education','adventure'];
function connect({session,isCurrent,request}){
 const here=window.location;
 const allowed=()=>releaseReady&&here.origin==='https://adventurevapor.github.io'&&['/vaping-adventure-preview/','/vaping-adventure-preview/index.html'].includes(here.pathname)&&window.MVA_CLOUD?.url==='https://ujdygsdljidczyfkudox.supabase.co'&&session?.communityConfirmed===true&&!!session.token&&!!session.userId&&isCurrent();
 if(!allowed())return null;
 const call=async(name,payload)=>{if(!allowed())throw Error('MVA_AUTH_REQUIRED');const result=await request(name,payload);if(!allowed())throw Error('MVA_AUTH_REQUIRED');return result};
 return Object.freeze({
  status:()=>call('mva_preview_official_lookup',{p_nickname:null}),
  lookup:name=>{if(typeof name!=='string'||name.trim().length<3||name.trim().length>40)throw Error('MVA_INVALID_PAYLOAD');return call('mva_preview_official_lookup',{p_nickname:name.trim()})},
  send:p=>{if(!p||!uuid.test(p.recipient)||!uuid.test(p.id)||!areas.includes(p.area)||typeof p.subject!=='string'||typeof p.body!=='string'||p.subject.trim().length<1||p.subject.trim().length>120||p.body.trim().length<1||p.body.trim().length>5000)throw Error('MVA_INVALID_PAYLOAD');return call('mva_preview_send_official',{p_recipient:p.recipient,p_client_id:p.id,p_area:p.area,p_subject:p.subject.trim(),p_body:p.body.trim()})}
 });
}
const words={
 de:['Offizielle MVA-Nachricht','Nur Einzelversand an ein eindeutig gefundenes bestätigtes Konto. Keine Rundsendung.','Empfänger-Nickname (genau)','Empfänger prüfen','Absenderbereich','MVA System','MVA Education','MVA Adventure','Betreff','Nachricht','Offizielle Nachricht senden','Keine eindeutige berechtigte Person gefunden.','Empfänger: ','Versand bestätigt.','Versand nicht bestätigt. Nur denselben Versuch wiederholen, um eine doppelte Zustellung zu vermeiden.','Diese offizielle Nachricht an den angezeigten Empfänger senden?','Empfänger konnte nicht geprüft werden.','Denselben Versand erneut prüfen'],
 en:['Official MVA message','Single recipient only, matched to a confirmed account. No broadcast.','Exact recipient nickname','Check recipient','Sender area','MVA System','MVA Education','MVA Adventure','Subject','Message','Send official message','No unique eligible account found.','Recipient: ','Delivery confirmed.','Delivery not confirmed. Retry only the same attempt to avoid duplicates.','Send this official message to the selected recipient?','Could not check recipient.','Retry the same delivery'],
 fr:['Message officiel MVA','Un seul destinataire, compte confirmé et identifié. Pas d’envoi groupé.','Pseudo exact du destinataire','Vérifier','Service expéditeur','MVA Système','MVA Education','MVA Adventure','Objet','Message','Envoyer le message officiel','Aucun compte éligible unique trouvé.','Destinataire : ','Envoi confirmé.','Envoi non confirmé. Réessayez uniquement le même envoi pour éviter un doublon.','Envoyer ce message officiel au destinataire affiché ?','Impossible de vérifier le destinataire.','Réessayer le même envoi']
};
function mount(root,{lang='de',api,current}){
 const t=words[lang]||words.de;
 const el=(tag,txt)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;return n};
 const card=el('section');card.className='card mva-official-composer';card.append(el('h2',t[0]),el('p',t[1]));
 const note=el('p');note.setAttribute('role','status');
 const field=(title,tag,max)=>{const label=el('label',title),n=el(tag);label.className='mva-official-field';n.className='field';if(max)n.maxLength=max;label.append(n);card.append(label);return n};
 const button=(title)=>{const b=el('button',title);b.type='button';b.className='btn soft';card.append(b);return b};
 const nick=field(t[2],'input',40),find=button(t[3]),chosen=el('p');chosen.setAttribute('aria-live','polite');chosen.className='mva-official-recipient';card.append(chosen);
 const area=field(t[4],'select');areas.forEach((value,i)=>{const option=el('option',t[5+i]);option.value=value;area.append(option)});
 const subject=field(t[8],'input',120),body=field(t[9],'textarea',5000),send=button(t[10]);send.className='btn primary';body.rows=5;card.append(note);
 let target=null,attempt=null,busy=false;
 const active=()=>current()&&card.isConnected;
 const update=()=>{nick.disabled=area.disabled=subject.disabled=body.disabled=busy||!!attempt;find.disabled=busy||!!attempt||nick.value.trim().length<3;send.disabled=busy||(!attempt&&(!target||!subject.value.trim()||!body.value.trim()));send.textContent=attempt?t[17]:t[10]};
 nick.addEventListener('input',()=>{target=null;chosen.textContent='';note.textContent='';update()});
 [subject,body].forEach(n=>n.addEventListener('input',update));
 find.onclick=async()=>{if(!active()||busy||attempt)return;target=null;chosen.textContent='';note.textContent='';busy=true;update();try{const r=await api.lookup(nick.value);if(!active())return;if(r?.operator!==true||!uuid.test(r?.recipient_id)||typeof r.nickname!=='string'){note.textContent=t[11];return}target={id:r.recipient_id,nickname:r.nickname};chosen.textContent=t[12]+target.nickname}catch{if(active())note.textContent=t[16]}finally{busy=false;if(active())update()}};
 send.onclick=async()=>{if(!active()||busy||send.disabled)return;
  if(!attempt){if(!target||!window.confirm(t[15]+'\n'+t[12]+target.nickname+'\n'+t[4]+': '+t[5+areas.indexOf(area.value)]+'\n'+t[8]+': '+subject.value.trim()))return;attempt={recipient:target.id,id:window.crypto.randomUUID(),area:area.value,subject:subject.value,body:body.value}}
  busy=true;update();
  try{const r=await api.send(attempt);if(!active())return;if(!uuid.test(r?.id))throw Error('MVA_UNCONFIRMED');attempt=null;target=null;nick.value=subject.value=body.value='';chosen.textContent='';note.textContent=t[13]}
  catch{if(active())note.textContent=t[14]}finally{busy=false;if(active())update()}
 };
 root.append(card);update();
}
window.MVAOfficialMailbox=Object.freeze({connect,mount});
})();

(function(global){
'use strict';
const words={
de:{compose:'Mitteilung erstellen',sent:'Versandhistorie',replies:'Offizielle Antworten',reports:'Meldungen',mode:'Empfänger',single:'Einzelner Benutzer',selected:'Ausgewählte Benutzer',all:'Alle eingeladenen Testbenutzer',choose:'Testkonten auswählen',area:'Absender',system:'MVA – System',education:'MVA Education',adventure:'MVA Adventure',subject:'Betreff',body:'Nachricht',allow:'Antwort erlauben (nur Einzelmitteilung)',preview:'Empfängervorschau',confirm:'Ich bestätige den Versand an die gezeigten Testkonten.',send:'Testmitteilung jetzt senden',cancel:'Vorschau verlassen',refresh:'Aktualisieren',scope:'Nur eingeladene Testkonten. Keine echten Rundsendungen. Keine Werbung.',count:'Empfänger',empty:'Keine Einträge.',loading:'Wird geladen …',sentOk:'Versand bestätigt.',retry:'Falls der Versand unklar ist, dieselbe Vorschau erneut bestätigen. Es wird keine zweite Kopie erstellt.',expired:'Die Vorschau ist abgelaufen. Bitte neue Vorschau erstellen.',changed:'Empfängerliste hat sich geändert. Bitte neu laden.',invalid:'Bitte prüfe Empfängerauswahl und Eingaben.',failed:'Aktion nicht bestätigt. Bitte versuche es erneut.',closeConfirm:'Die Versandantwort könnte fehlen. Vor einem neuen Versand bitte die Versandhistorie prüfen. Vorschau trotzdem verlassen?',status:'Status',pending:'Offen',reviewed:'Bearbeitet',closed:'Abgeschlossen',review:'Als bearbeitet markieren',close:'Abschließen',reviewOk:'Status gespeichert.',reporter:'Gemeldet von',reported:'Gemeldeter Benutzer',reason:'Meldegrund',evidence:'Ausdrücklich gemeldeter Nachrichteninhalt',unknown:'Nicht verfügbar',date:'Datum',sender:'Von',replyHint:'Nur Antworten auf offizielle Mitteilungen; keine privaten Postfächer.',reportHint:'Nur ausdrücklich gemeldete Inhalte. Der Statuswechsel löscht keine Daten und sperrt keine Konten.',prev:'Zurück',next:'Weiter',page:'Seite',noRecipient:'Keine eingeladenen Testkonten vorhanden.'},
en:{compose:'Create notice',sent:'Sent history',replies:'Official replies',reports:'Reports',mode:'Recipients',single:'Single user',selected:'Selected users',all:'All invited test users',choose:'Select test accounts',area:'Sender',system:'MVA – System',education:'MVA Education',adventure:'MVA Adventure',subject:'Subject',body:'Message',allow:'Allow reply (single notice only)',preview:'Recipient preview',confirm:'I confirm sending to the displayed test accounts.',send:'Send test notice now',cancel:'Leave preview',refresh:'Refresh',scope:'Invited test accounts only. No real broadcasts or advertising.',count:'Recipients',empty:'No entries.',loading:'Loading…',sentOk:'Delivery confirmed.',retry:'If delivery is uncertain, confirm the same preview again. No duplicate is created.',expired:'Preview expired. Create a new preview.',changed:'Recipient list changed. Refresh first.',invalid:'Check recipients and inputs.',failed:'Action not confirmed. Try again.',closeConfirm:'The delivery response may be missing. Check sent history before another send. Leave preview anyway?',status:'Status',pending:'Pending',reviewed:'Reviewed',closed:'Closed',review:'Mark reviewed',close:'Close',reviewOk:'Status saved.',reporter:'Reported by',reported:'Reported user',reason:'Reason',evidence:'Explicitly reported message content',unknown:'Unavailable',date:'Date',sender:'From',replyHint:'Only replies to official notices; no private mailboxes.',reportHint:'Only explicitly reported content. Status changes neither delete data nor suspend accounts.',prev:'Previous',next:'Next',page:'Page',noRecipient:'No invited test accounts.'},
fr:{compose:'Créer une communication',sent:'Historique des envois',replies:'Réponses officielles',reports:'Signalements',mode:'Destinataires',single:'Utilisateur individuel',selected:'Utilisateurs sélectionnés',all:'Tous les utilisateurs de test invités',choose:'Choisir les comptes de test',area:'Expéditeur',system:'MVA – Système',education:'MVA Education',adventure:'MVA Adventure',subject:'Objet',body:'Message',allow:'Autoriser une réponse (envoi individuel uniquement)',preview:'Aperçu des destinataires',confirm:'Je confirme l’envoi aux comptes de test affichés.',send:'Envoyer la communication de test',cancel:'Quitter l’aperçu',refresh:'Actualiser',scope:'Comptes de test invités uniquement. Aucun envoi réel en masse ni publicité.',count:'Destinataires',empty:'Aucun élément.',loading:'Chargement…',sentOk:'Envoi confirmé.',retry:'Si l’envoi est incertain, confirmez à nouveau le même aperçu. Aucun doublon ne sera créé.',expired:'Aperçu expiré. Créez un nouvel aperçu.',changed:'Liste des destinataires modifiée. Actualisez.',invalid:'Vérifiez les destinataires et les saisies.',failed:'Action non confirmée. Réessayez.',closeConfirm:'La réponse du serveur peut manquer. Vérifiez l’historique avant un nouvel envoi. Quitter tout de même ?',status:'Statut',pending:'En attente',reviewed:'Examiné',closed:'Clôturé',review:'Marquer comme examiné',close:'Clôturer',reviewOk:'Statut enregistré.',reporter:'Signalé par',reported:'Utilisateur signalé',reason:'Motif',evidence:'Contenu explicitement signalé',unknown:'Indisponible',date:'Date',sender:'De',replyHint:'Uniquement les réponses aux communications officielles, pas les messageries privées.',reportHint:'Uniquement le contenu signalé. Changer le statut ne supprime pas de données et ne suspend pas de comptes.',prev:'Précédent',next:'Suivant',page:'Page',noRecipient:'Aucun compte de test invité.'}
};
const el=(tag,attrs={},children=[])=>{const x=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(k==='class')x.className=v;else if(k==='text')x.textContent=v;else if(k==='on')Object.entries(v).forEach(([ev,fn])=>x.addEventListener(ev,fn));else if(k in x)x[k]=v;else x.setAttribute(k,v)}for(const c of children)x.append(c);return x};
const btn=(text,action,primary=false,disabled=false)=>el('button',{type:'button',class:'btn '+(primary?'primary':'soft'),text,disabled,on:{click:action}});
const field=(label,control)=>{control.setAttribute('aria-label',label);return el('label',{},[el('span',{text:label}),control])};
const text=(tag,value,cls)=>el(tag,{text:String(value??''),...(cls?{class:cls}:{})});
function mount(root,{lang='de',rpc}){
 const t=words[lang]||words.de,limit=25;
 let active=true,busy=false,tab='compose',recipients=[],rows=[],offset=0,feedback='',error=false,preview=null,checked=false,attempted=false;
 const fresh=()=>({mode:'single',recipient_ids:[],area:'system',subject:'',body:'',allow_reply:false});
 let draft=fresh();
 const live=()=>active&&root.isConnected;
 const call=async(a,p={})=>{const r=await rpc(a,p);if(!live())throw Error('MVA_VIEW_CLOSED');return r};
 const say=(s,isError=false)=>{feedback=s;error=isError};
 const knownError=e=>{const m=String(e?.message||'');if(m.includes('MVA_PREVIEW_EXPIRED'))return t.expired;if(m.includes('MVA_RECIPIENTS_CHANGED'))return t.changed;if(/MVA_(INVALID|CONFIRM_REQUIRED|PREVIEW_REQUIRED)/.test(m))return t.invalid;return t.failed};
 const date=x=>{const d=new Date(x);return Number.isFinite(d.getTime())?d.toLocaleString(lang):'—'};
 async function run(fn){if(!live()||busy)return;busy=true;say('');render();try{await fn()}catch(e){if(live())say(knownError(e),true)}finally{busy=false;if(live())render()}}
 async function load(){if(tab==='compose'){recipients=await call('recipients');if(draft.mode==='all')draft.recipient_ids=recipients.map(x=>x.user_id);else draft.recipient_ids=draft.recipient_ids.filter(id=>recipients.some(x=>x.user_id===id))}else rows=await call(tab,{offset,limit})}
 function selectControl(value,options,change){const s=el('select',{class:'field',on:{change:e=>change(e.target.value)}});options.forEach(k=>s.append(el('option',{value:k,text:t[k]||k})));s.value=value;return s}
 function setMode(v){draft.mode=v;draft.recipient_ids=v==='all'?recipients.map(x=>x.user_id):[];if(v!=='single')draft.allow_reply=false;render()}
 function payload(){return {...draft,recipient_ids:[...draft.recipient_ids],subject:draft.subject.trim(),body:draft.body.trim()}}
 function compose(){
  if(preview)return previewView();
  const mode=selectControl(draft.mode,['single','selected','all'],setMode);
  const area=selectControl(draft.area,['system','education','adventure'],v=>{draft.area=v});
  const f=el('form',{id:'mva-operator-compose',class:'operator-form',on:{submit:e=>{e.preventDefault();if(!f.reportValidity())return;run(async()=>{const p=payload();const r=await call('prepare',p);if(!r?.batch_id||!Array.isArray(r.recipients)||r.count!==p.recipient_ids.length)throw Error('preview');preview={...r,payload:p};checked=false;attempted=false})}}});
  f.append(text('p',t.scope,'subheading'),el('div',{class:'operator-field-row'},[field(t.mode,mode),field(t.area,area)]),text('strong',t.choose));
  const box=el('div',{class:'operator-selector'});
  if(!recipients.length)box.append(text('p',t.noRecipient));
  for(const person of recipients){
   const input=el('input',{type:draft.mode==='single'?'radio':'checkbox',name:'recipient',value:person.user_id,checked:draft.recipient_ids.includes(person.user_id),disabled:draft.mode==='all',on:{change:e=>{if(draft.mode==='single')draft.recipient_ids=[person.user_id];else if(e.target.checked)draft.recipient_ids.push(person.user_id);else draft.recipient_ids=draft.recipient_ids.filter(id=>id!==person.user_id)}}});
   box.append(el('label',{},[input,text('span',person.nickname)]));
  }
  f.append(box,field(t.subject,el('input',{class:'field',required:true,maxLength:120,value:draft.subject,on:{input:e=>draft.subject=e.target.value}})),field(t.body,el('textarea',{class:'field',required:true,maxLength:5000,rows:6,value:draft.body,on:{input:e=>draft.body=e.target.value}})));
  f.append(el('label',{class:'operator-toggle'},[el('input',{type:'checkbox',checked:draft.allow_reply,disabled:draft.mode!=='single',on:{change:e=>draft.allow_reply=e.target.checked}}),text('span',t.allow)]));
  f.append(el('div',{class:'operator-actions'},[el('button',{type:'submit',class:'btn primary',text:t.preview,disabled:!recipients.length}),btn(t.refresh,()=>run(load))]));
  return f;
 }
 function previewView(){
  const p=preview,panel=el('section',{id:'mva-operator-preview',class:'operator-preview'});
  panel.append(text('h3',t.preview+' · '+p.count+' '+t.count),text('p',t[p.payload.mode]+' · '+t[p.payload.area]),el('ul',{},p.recipients.map(r=>text('li',r.nickname))),text('strong',p.payload.subject),text('div',p.payload.body,'operator-message'));
  if(p.payload.allow_reply)panel.append(text('p',t.allow,'subheading'));
  if(attempted)panel.append(text('p',t.retry,'subheading'));
  const check=el('input',{type:'checkbox',checked,on:{change:e=>{checked=e.target.checked;sendButton.disabled=!checked||busy}}});
  const sendButton=btn(t.send+' ('+p.count+')',()=>run(async()=>{
   if(!checked)throw Error('MVA_CONFIRM_REQUIRED');
   attempted=true;
   const result=await call('send',{...p.payload,batch_id:p.batch_id,confirmed:true});
   if(result?.batch_id!==p.batch_id||result.recipients!==p.count)throw Error('delivery');
   preview=null;checked=false;attempted=false;draft=fresh();tab='sent';offset=0;rows=[];say(t.sentOk);await load();
  }),true,!checked);
  panel.append(el('label',{class:'operator-toggle'},[check,text('span',t.confirm)]),el('div',{class:'operator-actions'},[sendButton,btn(t.cancel,()=>{if(attempted&&!global.confirm(t.closeConfirm))return;preview=null;checked=false;attempted=false;say('');render()})]));
  return panel;
 }
 function renderList(){
  const panel=el('div',{class:'operator-list'});
  if(tab==='replies'||tab==='reports')panel.append(text('p',tab==='replies'?t.replyHint:t.reportHint,'subheading'));
  if(!rows.length)panel.append(text('p',t.empty,'operator-empty'));
  for(const row of rows){
   const item=el('article',{class:'operator-item'});
   if(tab==='sent'){
    item.append(text('h3',row.subject||t.unknown),text('p',t[row.area]+' · '+t[row.mode]+' · '+row.recipient_count+' '+t.count),text('p',t.date+': '+date(row.sent_at),'subheading'));
   }else if(tab==='replies'){
    item.append(text('h3',row.subject),text('p',t.sender+': '+row.nickname+' · '+date(row.created_at)),text('div',row.body,'operator-message'));
   }else{
    item.append(text('h3',t.reporter+': '+row.reporter_nickname),text('p',t.reported+': '+(row.reported_nickname||t.unknown)),text('p',t.date+': '+date(row.created_at),'subheading'),text('strong',t.reason),text('div',row.reason,'operator-message'));
    if(row.evidence&&typeof row.evidence==='object'){item.append(text('strong',t.evidence),text('p',row.evidence.subject||''),text('div',row.evidence.body||'','operator-message'))}
   }
   if(tab!=='sent'){
    item.append(text('p',t.status+': '+(t[row.status]||t.unknown),'subheading'));
    const controls=el('div',{class:'operator-actions'});
    const review=status=>run(async()=>{await call('review',{type:tab==='replies'?'reply':'report',id:row.id,status});await load();say(t.reviewOk)});
    if(row.status==='pending')controls.append(btn(t.review,()=>review('reviewed')));
    if(row.status!=='closed')controls.append(btn(t.close,()=>review('closed')));
    item.append(controls);
   }
   panel.append(item);
  }
  if(offset||rows.length===limit)panel.append(el('div',{class:'operator-pager'},[btn(t.prev,()=>run(async()=>{offset=Math.max(0,offset-limit);await load()}),false,!offset),text('span',t.page+' '+(offset/limit+1)),btn(t.next,()=>run(async()=>{offset+=limit;await load()}),false,rows.length<limit)]));
  return panel;
 }
 function render(){
  if(!live())return;
  const tabs=el('nav',{class:'mva-community-tabs','aria-label':t.compose});
  for(const name of ['compose','sent','replies','reports'])tabs.append(btn(t[name],()=>{if(name===tab)return;if(preview&&attempted&&!global.confirm(t.closeConfirm))return;preview=null;attempted=false;checked=false;tab=name;offset=0;rows=[];run(load)},name===tab));
  const panel=el('section',{class:'card operator-panel','aria-busy':String(busy)},[text('h2',t[tab])]);
  if(feedback)panel.append(el('p',{class:'operator-feedback'+(error?' error':''),role:error?'alert':'status',text:feedback}));
  if(tab==='compose')panel.append(compose());else{panel.append(el('div',{class:'operator-actions'},[btn(t.refresh,()=>run(load))]),renderList())}
  root.replaceChildren(tabs,panel);
  if(busy)root.querySelectorAll('button,input,textarea,select').forEach(x=>x.disabled=true);
 }
 render();const ready=run(load);
 return {ready,destroy(){active=false;root.replaceChildren();rows=[];recipients=[];preview=null;draft=fresh()}};
}
global.MVACommunityOperator=Object.freeze({mount});
})(window);
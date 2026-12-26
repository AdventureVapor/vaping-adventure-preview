/* Private reports: no networking, no public API, no persistent publication drafts. */
(function(){
"use strict";
const categories=["general","vaporizer","ecig","heater","cigarette","joint","bong","other"];
const copy={
 de:{title:"Erfahrungsberichte",sub:"Deine persönlichen Erfahrungen – privat festhalten und reflektieren.",private:"Meine privaten Berichte",add:"Neuer Bericht",empty:"Du hast noch keine privaten Erfahrungsberichte.",search:"Berichte suchen",edit:"Bearbeiten",remove:"Löschen",publish:"Veröffentlichung vorbereiten",save:"Privat speichern",cancel:"Abbrechen",name:"Titel",date:"Datum",category:"Kategorie",body:"Meine Erfahrung",cloud:"Privat · clientseitig verschlüsselte Cloud. Deine Berichte werden nicht an die Community gesendet.",local:"Privat · nur in diesem Browserprofil. Lokale Daten sind nicht verschlüsselt; Personen mit Zugriff auf das Profil können sie lesen. Für sensible Inhalte nutze die verschlüsselte Cloud.",backup:"Ein JSON-Backup enthält auch deine privaten Texte. Bewahre es geschützt auf.",saving:"Speicherung wird geprüft …",saved:"Privat gespeichert.",failed:"Speicherung nicht bestätigt. Bitte Seite geöffnet lassen und erneut speichern.",deleted:"Bericht gelöscht.",confirmDelete:"Diesen privaten Bericht wirklich löschen? Bereits gespeicherte Backups bleiben unverändert.",publication:"Veröffentlichungskopie",explain:"Nur diese separate Kopie wäre später für die Moderation bestimmt. Änderungen hier verändern dein privates Original nicht.",warning:"Veröffentliche keine Namen, Adressen, Kontaktdaten, Zugangsdaten, identifizierenden Fotos oder sensiblen Gesundheitsdaten von dir oder anderen. Öffentliche Inhalte können weitergegeben werden; fremde Kopien lassen sich nicht zurückholen.",ack:"Ich habe die Kopie vollständig geprüft und keine privaten, identifizierenden oder sensiblen Daten aufgenommen.",locked:"Die Übermittlung an die Moderation ist in dieser App noch gesperrt. Es wird nichts veröffentlicht oder übertragen.",test:"Geschützter Testbereich (nur erfundene Texte)",testInfo:"Die Veröffentlichungsfunktion kann getrennt mit eingeladenen Testkonten und ausschließlich fiktiven Texten geprüft werden.",publicTitle:"Titel der Kopie",publicText:"Text der Kopie",ready:"Kopie geprüft; noch nicht veröffentlicht.",invalid:"Bitte Titel, Datum und Text ausfüllen.",corrupt:"Die gespeicherten Berichtsdaten sind ungültig. Es wird nichts überschrieben. Bitte sichere deinen Spielstand.",cats:["Allgemein","Vaporizer","E-Zigarette","Tabakheater","Zigarette","Joint","Bong","Sonstiges"]},
 en:{title:"Experience reports",sub:"Record and reflect on your own experiences privately.",private:"My private reports",add:"New report",empty:"You have no private experience reports yet.",search:"Search reports",edit:"Edit",remove:"Delete",publish:"Prepare publication",save:"Save privately",cancel:"Cancel",name:"Title",date:"Date",category:"Category",body:"My experience",cloud:"Private · client-side encrypted cloud. Your reports are not sent to the community.",local:"Private · this browser profile only. Local data is not encrypted; someone with access to this profile can read it. Use the encrypted cloud for sensitive content.",backup:"JSON backups include your private text. Keep them secure.",saving:"Checking save …",saved:"Saved privately.",failed:"Save not confirmed. Keep this page open and retry.",deleted:"Report deleted.",confirmDelete:"Delete this private report? Existing backups remain unchanged.",publication:"Publication copy",explain:"Only this separate copy could later be sent for moderation. Changes here do not change your private original.",warning:"Do not publish names, addresses, contact details, credentials, identifying photos or sensitive health information about yourself or others. Public content may be shared; copies made by others cannot be recalled.",ack:"I have reviewed the entire copy and removed private, identifying or sensitive information.",locked:"Submission for moderation is still disabled in this app. Nothing is published or transmitted.",test:"Protected test area (fictional text only)",testInfo:"Publication can be tested separately using invited test accounts and fictional content only.",publicTitle:"Copy title",publicText:"Copy text",ready:"Copy reviewed; not published.",invalid:"Please complete title, date and text.",corrupt:"Stored report data is invalid. Nothing will be overwritten. Back up your data.",cats:["General","Vaporizer","E-cigarette","Heated tobacco","Cigarette","Joint","Bong","Other"]},
 fr:{title:"Témoignages",sub:"Note et analyse tes expériences en privé.",private:"Mes témoignages privés",add:"Nouveau témoignage",empty:"Tu n’as pas encore de témoignages privés.",search:"Rechercher",edit:"Modifier",remove:"Supprimer",publish:"Préparer la publication",save:"Enregistrer en privé",cancel:"Annuler",name:"Titre",date:"Date",category:"Catégorie",body:"Mon expérience",cloud:"Privé · cloud chiffré côté client. Tes témoignages ne sont pas envoyés à la communauté.",local:"Privé · uniquement dans ce profil de navigateur. Les données locales ne sont pas chiffrées ; toute personne ayant accès au profil peut les lire. Utilise le cloud chiffré pour les contenus sensibles.",backup:"Les sauvegardes JSON contiennent aussi tes textes privés. Garde-les en sécurité.",saving:"Vérification de l’enregistrement …",saved:"Enregistré en privé.",failed:"Enregistrement non confirmé. Laisse la page ouverte et réessaie.",deleted:"Témoignage supprimé.",confirmDelete:"Supprimer ce témoignage privé ? Les sauvegardes existantes restent inchangées.",publication:"Copie destinée à la publication",explain:"Seule cette copie séparée pourrait être envoyée à la modération. Les modifications ne changent pas ton original privé.",warning:"Ne publie ni noms, adresses, coordonnées, identifiants, photos permettant une identification ou données de santé sensibles te concernant ou concernant autrui. Les contenus publics peuvent être partagés ; les copies des autres ne peuvent pas être récupérées.",ack:"J’ai vérifié toute la copie et retiré les données privées, identifiantes ou sensibles.",locked:"L’envoi à la modération est encore désactivé dans cette application. Rien n’est publié ni transmis.",test:"Espace de test protégé (textes fictifs uniquement)",testInfo:"La publication peut être testée séparément avec des comptes invités et des textes fictifs uniquement.",publicTitle:"Titre de la copie",publicText:"Texte de la copie",ready:"Copie vérifiée ; non publiée.",invalid:"Complète le titre, la date et le texte.",corrupt:"Données de témoignages invalides. Rien ne sera écrasé. Sauvegarde tes données.",cats:["Général","Vaporisateur","Cigarette électronique","Tabac chauffé","Cigarette","Joint","Bang","Autre"]}
};
const validDate=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
const validReport=r=>r&&typeof r==="object"&&!Array.isArray(r)&&typeof r.id==="string"&&r.id.length>0&&r.id.length<=100&&typeof r.title==="string"&&r.title.trim().length>0&&r.title.length<=160&&validDate(r.date)&&categories.includes(r.category)&&typeof r.body==="string"&&r.body.trim().length>0&&r.body.length<=20000&&typeof r.createdAt==="string"&&typeof r.updatedAt==="string";
function validReports(value){return Array.isArray(value)&&value.every(validReport)&&new Set(value.map(r=>r.id)).size===value.length}
function publicationCopy(report){return {title:report.title,category:report.category,body:report.body}}
function mount(root,ctx){
 const t=copy[ctx.lang]||copy.de;
 const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
 const btn=(txt,fn,primary=false)=>{const b=el("button",primary?"btn primary":"btn",txt);b.type="button";b.addEventListener("click",fn);return b};
 const field=(parent,label,tag,value,options={},visibility)=>{
  const wrap=el("label","pr-field");const caption=el("span","",label);const icon=visibility&&window.MVAVisibility?.node(visibility,ctx.lang);if(icon)caption.append(icon);wrap.append(caption);
  const n=el(tag,"field");if(tag==="select"){categories.forEach((v,i)=>{const o=el("option","",t.cats[i]);o.value=v;n.append(o)})}
  Object.assign(n,options);n.value=value;wrap.append(n);parent.append(wrap);return n;
 };
 const host=el("section","private-reports");host.dataset.userContent="";root.replaceChildren(host);
 const title=el("h1","heading",t.title);host.append(title,el("p","subheading",t.sub));
 const overview=ctx.overview===true,latest=el("section","pr-overview-section"),own=el("section","pr-overview-section");
 const headings=ctx.lang==="fr"?["Derniers témoignages publics","Mes témoignages","Mes témoignages publiés","Connecte-toi avec un compte cloud confirmé pour accéder aux publications."]:ctx.lang==="en"?["Latest public reports","My experience reports","My published reports","Sign in with a confirmed cloud account to access publications."]:["Neueste öffentliche Erfahrungsberichte","Meine Erfahrungsberichte","Meine veröffentlichten Berichte","Melde dich mit einem bestätigten Cloud-Konto an, um Veröffentlichungen aufzurufen."];
 if(overview){host.append(latest,el("h2","pr-own-heading",headings[1]));}
 const notice=el("div","card pr-notice");notice.append(el("strong","",ctx.mode==="cloud"?t.cloud:t.local),el("p","",t.backup));host.append(notice);
 const toolbar=el("div","pr-toolbar");toolbar.append(el("h2","",t.private));host.append(toolbar);
 const status=el("p","pr-status");status.setAttribute("role","status");host.append(status);
 const content=el("div","pr-content");host.append(content);if(overview)host.append(own);
 let busy=false,publicController=null,viewGeneration=0;
 const pub=ctx.publication;
 const lang=ctx.lang;
 const publicWords=lang==='fr'?{browse:'Témoignages publiés',back:'Mes témoignages privés',preview:'Aperçu de la copie',sent:'Copie soumise à la modération.',submit:'Soumettre à la modération',loading:'Chargement…',error:'Envoi non confirmé. Réessaie sans modifier la copie ou vérifie tes publications.',missing:'Vérifie ton pseudonyme dans les paramètres.',invalid:'Titre : 5–100 caractères. Texte : 40–6000 caractères.',multiple:'Plusieurs catégories',consent:'Je confirme cette copie et sa publication sous le pseudonyme affiché après modération.'}:lang==='en'?{browse:'Published reports',back:'My private reports',preview:'Preview publication copy',sent:'Copy submitted for review.',submit:'Submit for review',loading:'Loading…',error:'Submission not confirmed. Retry without changing the copy, or check your publications.',missing:'Check your nickname in Settings.',invalid:'Title: 5–100 characters. Text: 40–6000 characters.',multiple:'Multiple categories',consent:'I confirm this copy and its publication under the displayed nickname after review.'}:{browse:'Veröffentlichte Berichte',back:'Meine privaten Berichte',preview:'Vorschau der Veröffentlichungskopie',sent:'Kopie zur Moderation eingereicht.',submit:'Zur Moderation einreichen',loading:'Wird geladen …',error:'Übermittlung nicht bestätigt. Bitte unverändert erneut versuchen oder deine Veröffentlichungen prüfen.',missing:'Bitte prüfe deinen Nickname unter Einstellungen.',invalid:'Titel: 5–100 Zeichen. Text: 40–6000 Zeichen.',multiple:'Mehrere Kategorien',consent:'Ich bestätige diese Kopie und ihre Veröffentlichung unter dem angezeigten Nickname nach Freigabe.'};
 const accessError=lang==='fr'?'Impossible de vérifier l’accès à la publication. Vérifie ta session et ta connexion.':lang==='en'?'Publication access could not be verified. Check your session and connection.':'Der Veröffentlichungszugriff konnte nicht bestätigt werden. Prüfe deine Sitzung und Internetverbindung.';
 const active=()=>root.contains(host)&&ctx.isCurrent();
 let search="";
 function list(){
  viewGeneration++;publicController?.destroy();publicController=null;
  content.replaceChildren();toolbar.replaceChildren(el("h2","",t.private));
  let reports;try{reports=ctx.read();if(!validReports(reports))throw Error()}catch{status.textContent=t.corrupt;return}
  toolbar.append(btn(t.add,()=>editor(null),true));if(pub&&!overview)toolbar.append(btn(publicWords.browse,browse));if(overview)refreshOverview();
  const searchInput=el("input","field");searchInput.type="search";searchInput.placeholder=t.search;searchInput.setAttribute("aria-label",t.search);searchInput.value=search;content.append(searchInput);
  const items=el("div","pr-list");content.append(items);
  function show(){
   items.replaceChildren();
   const q=search.toLocaleLowerCase();
   const filtered=reports.filter(r=>[r.title,r.body,t.cats[categories.indexOf(r.category)]].some(v=>v.toLocaleLowerCase().includes(q))).sort((a,b)=>b.date.localeCompare(a.date)||b.updatedAt.localeCompare(a.updatedAt));
   if(!filtered.length){items.append(el("p","pr-empty",t.empty));return}
   for(const r of filtered){
    const card=el("article","card pr-report");card.append(el("span","pr-meta",r.date+" · "+t.cats[categories.indexOf(r.category)]),el("h3","",r.title),el("p","pr-body",r.body));
    const actions=el("div","pr-actions");actions.append(btn(t.edit,()=>editor(r)),btn(t.publish,()=>publication(r)),btn(t.remove,async()=>{
     if(busy||!active()||!window.confirm(t.confirmDelete))return;
     await mutate(all=>all.filter(x=>x.id!==r.id),t.deleted);
    }));card.append(actions);items.append(card);
   }
  }
  searchInput.addEventListener("input",()=>{search=searchInput.value;show()});show();
 }
 async function mutate(fn,message,form=null){
  if(busy||!active())return;
  busy=true;status.textContent=t.saving;
  const buttons=[...toolbar.querySelectorAll("button,input,textarea,select"),...content.querySelectorAll("button,input,textarea,select")];const disabled=buttons.map(b=>b.disabled);buttons.forEach(b=>b.disabled=true);
  try{
   const current=ctx.read();if(!validReports(current))throw Error();
   const next=fn(current);if(!validReports(next))throw Error();
   await ctx.commit(next);
   if(active()){status.textContent=message;list()}
  }catch{if(active()){status.textContent=t.failed;buttons.forEach((b,i)=>b.disabled=disabled[i])}}
  finally{busy=false}
 }
 function editor(report){
  if(busy||!active())return;
  status.textContent="";toolbar.replaceChildren(el("h2","",report?t.edit:t.add));
  content.replaceChildren();
  const original=report||{id:ctx.id(),date:ctx.today(),title:"",body:"",category:"general",createdAt:new Date().toISOString()};
  const form=el("form","card pr-editor");const name=field(form,t.name,"input",original.title,{maxLength:160,required:true});
  const date=field(form,t.date,"input",original.date,{type:"date",required:true});
  const category=field(form,t.category,"select",original.category);
  const body=field(form,t.body,"textarea",original.body,{maxLength:20000,required:true,rows:10});
  const actions=el("div","pr-actions");const save=el("button","btn primary",t.save);save.type="submit";actions.append(save,btn(t.cancel,()=>{if(!busy){status.textContent="";list()}}));form.append(actions);content.append(form);name.focus();
  form.addEventListener("submit",e=>{
   e.preventDefault();
   const record={id:original.id,title:name.value.trim(),date:date.value,category:category.value,body:body.value,createdAt:original.createdAt,updatedAt:new Date().toISOString()};
   if(!validReport(record)){status.textContent=t.invalid;return}
   mutate(all=>[...all.filter(x=>x.id!==record.id),record],t.saved,form);
  });
 }
 let overviewGeneration=0,overviewControllers=[];
 async function refreshOverview(){
  const g=++overviewGeneration;overviewControllers.forEach(c=>c.destroy());overviewControllers=[];
  latest.replaceChildren(el('h2','',headings[0]));own.replaceChildren(el('h2','',headings[2]));
  const top=el('div',''),bottom=el('div','');latest.append(top);own.append(el('p','subheading',lang==='fr'?'Les copies en attente, refusées ou retirées restent visibles ici avec leur statut.':lang==='en'?'Submitted, rejected or withdrawn copies also appear here with their status.':'Auch eingereichte, abgelehnte oder zurückgezogene Kopien erscheinen hier mit ihrem Status.'),bottom);
  const current=()=>active()&&g===overviewGeneration;
  if(!pub){top.append(el('p','subheading',headings[3]));bottom.append(el('p','subheading',headings[3]));return;}
  top.textContent=bottom.textContent=publicWords.loading;
  try{
   const identity=await pub.rpc('status');if(!current())return;
   const guardedRpc=async(a,p)=>{if(!current())throw Error('MVA_REPORTS_ACCESS_REQUIRED');const result=await pub.rpc(a,p);if(!current())throw Error('MVA_REPORTS_ACCESS_REQUIRED');return result;};
   for(const [target,section] of [[top,'recent'],[bottom,'mine']])overviewControllers.push(window.MVAPublishedReports.mount(target,{lang,role:identity.role,nickname:identity.nickname,section,rpc:guardedRpc,onMutation:()=>{if(current())overviewControllers[section==='recent'?1:0]?.refresh()}}));
  }catch{if(current())top.textContent=bottom.textContent=accessError;}
 }
 async function browse(){
  if(!pub||busy||!active())return;
  const g=++viewGeneration;publicController?.destroy();publicController=null;status.textContent=publicWords.loading;
  toolbar.replaceChildren(el('h2','',publicWords.browse),btn(publicWords.back,()=>{status.textContent='';list()}));content.replaceChildren();
  const target=el('div','');content.append(target);
  const current=()=>active()&&g===viewGeneration&&content.contains(target);
  try{
   const identity=await pub.rpc('status');
   if(!current())return;
   status.textContent='';
   publicController=window.MVAPublishedReports.mount(target,{lang,role:identity.role,nickname:identity.nickname,rpc:async(a,p)=>{if(!current())throw Error('MVA_REPORTS_ACCESS_REQUIRED');const result=await pub.rpc(a,p);if(!current())throw Error('MVA_REPORTS_ACCESS_REQUIRED');return result;}});
  }catch{if(current())status.textContent=accessError}
 }
 function publication(report){
  if(busy||!active())return;
  status.textContent="";toolbar.replaceChildren(el("h2","",t.publication));content.replaceChildren();
  const panel=el("div","card pr-editor");panel.append(el("p","",t.explain),el("p","pr-warning",t.warning));
  const scope=pub?"membersPending":null,note=scope&&window.MVAVisibility?.note(scope,lang);if(note)panel.append(note);
  const draft=publicationCopy(report);
  const title=field(panel,t.publicTitle,"input",draft.title,{maxLength:160},scope);
  const category=field(panel,t.category,"select",draft.category,{},scope);
  const body=field(panel,t.publicText,"textarea",draft.body,{rows:10,maxLength:20000},scope);
  const label=el("label","pr-check");const ack=el("input");ack.type="checkbox";label.append(ack,el("span","",t.ack));panel.append(label);
  const reviewed=el("p","pr-status");reviewed.setAttribute("role","status");
  function reset(){ack.checked=false;reviewed.textContent=""}
  [title,category,body].forEach(n=>n.addEventListener("input",reset));
  ack.addEventListener("change",()=>{reviewed.textContent=ack.checked?t.ready:""});
  if(pub){
   const g=++viewGeneration,copyId=crypto.randomUUID();
   let nickname=null,attempt=null,transmitting=false;
   const nameLine=el('p','',publicWords.loading),preview=el('div','card pr-report'),previewHeading=el('h3'),previewLabel=el('p','pr-meta'),previewBody=el('p','pr-body');
   preview.append(el('strong','',publicWords.preview),previewLabel,previewHeading,previewBody);
   const send=btn(publicWords.submit,async()=>{
    if(transmitting||!active()||!content.contains(panel)||g!==viewGeneration||!ack.checked||!nickname)return;
    try{if(!attempt)attempt=pub.copyFields({id:copyId,nickname,consent:true,title:title.value,category:category.value,body:body.value});}
    catch{reviewed.textContent=publicWords.invalid;return}
    transmitting=true;busy=true;send.disabled=true;cancel.disabled=true;
    for(const n of [title,category,body,ack])n.disabled=true;
    reviewed.textContent=publicWords.loading;
    try{
     const result=await pub.rpc('submit_copy',attempt);
     if(!active()||g!==viewGeneration||!content.contains(panel))return;
     if(result?.id!==attempt.id||!['pending','published','rejected','hidden','draft'].includes(result?.status))throw Error('MVA_REPORTS_UNCONFIRMED');
     reviewed.textContent=publicWords.sent;status.textContent=publicWords.sent;
     transmitting=false;busy=false;list();
    }catch{if(active()&&g===viewGeneration&&content.contains(panel)){reviewed.textContent=publicWords.error;send.disabled=false;cancel.disabled=false}}
    finally{transmitting=false;busy=false}
   },true);
   const cancel=btn(t.cancel,()=>{if(!transmitting){status.textContent='';list()}});
   const update=()=>{previewHeading.textContent=title.value.trim();previewBody.textContent=body.value.trim();
    previewLabel.textContent=(nickname||'')+' · '+(['general','other'].includes(category.value)?publicWords.multiple:t.cats[categories.indexOf(category.value)]);
    send.disabled=!nickname||!ack.checked||transmitting;};
   send.disabled=true;label.append(el('span','',publicWords.consent));panel.insertBefore(nameLine,label);panel.insertBefore(preview,label);
   [title,category,body,ack].forEach(n=>n.addEventListener(n===ack?'change':'input',update));
   panel.append(reviewed);const actions=el('div','pr-actions');actions.append(cancel,send);panel.append(actions);content.append(panel);update();
   pub.rpc('status').then(identity=>{if(active()&&g===viewGeneration&&content.contains(panel)){nickname=typeof identity?.nickname==='string'?identity.nickname:null;nameLine.textContent=nickname||publicWords.missing;update()}}).catch(()=>{if(active()&&g===viewGeneration&&content.contains(panel))nameLine.textContent=accessError});
   return;
  }
  const unavailable=ctx.mode==='cloud'
    ? (lang==='fr'?'Publication indisponible pour cette session. Vérifie que le compte est confirmé et que tu utilises la Preview normale.':lang==='en'?'Publication is unavailable for this session. Check that the account is confirmed and that you are using the normal Preview.':'Für diese Sitzung ist die Veröffentlichung nicht verfügbar. Prüfe, ob dein Konto bestätigt ist und du die normale Preview verwendest.')
    : (lang==='fr'?'En mode local, le témoignage reste privé. Pour publier, connecte-toi avec un compte cloud confirmé.':lang==='en'?'In local mode the report stays private. Sign in with a confirmed cloud account to publish.':'Im lokalen Modus bleibt der Bericht privat. Melde dich mit einem bestätigten Cloud-Konto an, um ihn zu veröffentlichen.');
  panel.append(reviewed,el("p","pr-warning",unavailable));
  const actions=el("div","pr-actions");actions.append(btn(t.cancel,()=>{status.textContent="";list()}));panel.append(actions);content.append(panel);
 }
 list();
}
window.MVAPrivateReports=Object.freeze({mount,validReports,publicationCopy});
})();
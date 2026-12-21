/* MVA experience reports, isolated staging UI. All user-supplied values use textContent. */
(function(){
'use strict';
const categories=['vaporizer','ecig','heated','cigarette','joint','bong','multiple'];
const reasons=['privacy','advertising','abuse','misinformation','other'];
const copy={
de:{browse:'Erfahrungsberichte lesen',mine:'Meine Erfahrungsberichte',new:'Bericht schreiben',queue:'Moderation',all:'Alle Kategorien',search:'Titel oder Nickname suchen',filter:'Filtern',refresh:'Aktualisieren',prev:'Zurück',next:'Weiter',empty:'Keine passenden Erfahrungsberichte vorhanden.',category:'Kategorie',title:'Titel',body:'Deine persönliche Geschichte',prompt:'Beschreibe deine Erfahrungen, Veränderungen, Erkenntnisse und auch mögliche Nachteile. Keine Konsumanleitungen, Produktwerbung oder identifizierenden Angaben.',save:'Entwurf speichern',cancel:'Abbrechen',edit:'Bearbeiten',submit:'Zur Prüfung einreichen',consent:'Ich möchte den Bericht nach Freigabe unter meinem Community-Nickname veröffentlichen. Er enthält keine identifizierenden Angaben über andere Personen.',withdraw:'Zurückziehen',remove:'Löschen',own:'Dein Bericht',helpful:'Wie hilfreich ist der Bericht?',rate:'Bewertung speichern',choose:'Auswählen',rated:'Bewertung',ratings:'Bewertungen',none:'Noch keine Bewertungen',report:'Bericht melden',flagged:'Bereits gemeldet',reason:'Grund der Meldung',read:'Ganzen Bericht lesen',status:'Status',approve:'Veröffentlichen',reject:'Ablehnen',hide:'Ausblenden',close:'Meldungen abschließen',flags:'Offene Meldungen',loading:'Wird geladen …',saved:'Änderung bestätigt.',error:'Änderung nicht bestätigt oder Bericht nicht mehr aktuell. Bitte aktualisieren.',confirmDelete:'Diesen eigenen Bericht einschließlich seiner Bewertungen und Meldungen unwiderruflich löschen?',confirmWithdraw:'Bericht zurückziehen? Er ist danach nicht sichtbar und bisherige Bewertungen und Meldungen werden entfernt.',confirmReview:'Diese Moderationsentscheidung bestätigen?',noNickname:'Zum Schreiben brauchst du einen eingerichteten Community-Nickname. Richte ihn zunächst im Community-Testpostfach ein.',note:'Persönliche, subjektive Erfahrungen – keine Empfehlungen oder medizinische Beratung. Berichte werden vor Veröffentlichung geprüft. Bitte ausschließlich erfundene Testberichte ohne echte Gesundheits- oder Kontaktdaten verwenden.',opNote:'Betreiber-Testkonto: nur eingereichte und veröffentlichte Berichte, keine privaten Entwürfe. Prüfe Inhalte vor Freigabe auf Datenschutz, Werbung, schädliche Anleitungen und respektvollen Umgang.',cats:['Vaporizer','E-Zigarette','Tabakheater','Zigarette','Joint','Bong','Mehrere Kategorien'],states:{draft:'Entwurf',pending:'In Prüfung',published:'Veröffentlicht',rejected:'Abgelehnt',hidden:'Ausgeblendet'},reasons:['Persönliche Daten','Werbung','Belästigung / Beleidigung','Irreführende Angaben','Sonstiges']},
en:{browse:'Read experience reports',mine:'My experience reports',new:'Write a report',queue:'Moderation',all:'All categories',search:'Search title or nickname',filter:'Filter',refresh:'Refresh',prev:'Previous',next:'Next',empty:'No matching experience reports.',category:'Category',title:'Title',body:'Your personal story',prompt:'Describe experiences, changes, insights and possible downsides. No use instructions, product advertising or identifying information.',save:'Save draft',cancel:'Cancel',edit:'Edit',submit:'Submit for review',consent:'I want this report to be published under my Community nickname after approval. It contains no identifying details about others.',withdraw:'Withdraw',remove:'Delete',own:'Your report',helpful:'How helpful is this report?',rate:'Save rating',choose:'Select',rated:'Rating',ratings:'ratings',none:'No ratings yet',report:'Report this story',flagged:'Already reported',reason:'Reason for report',read:'Read full report',status:'Status',approve:'Publish',reject:'Reject',hide:'Hide',close:'Close reports',flags:'Open reports',loading:'Loading…',saved:'Change confirmed.',error:'Change not confirmed or report outdated. Please refresh.',confirmDelete:'Permanently delete your report and its ratings and flags?',confirmWithdraw:'Withdraw this report? It will be hidden and its existing ratings and flags removed.',confirmReview:'Confirm this moderation decision?',noNickname:'You need a Community nickname to write. Set one in the Community test mailbox first.',note:'Personal, subjective experiences – no recommendations or medical advice. Reports are reviewed before publication. Use fictional test stories only, without real health or contact details.',opNote:'Operator test account: only submitted and published reports, no private drafts. Review privacy, advertising, harmful instructions and respectful language before approval.',cats:['Vaporizer','E-cigarette','Heated tobacco','Cigarette','Joint','Bong','Multiple categories'],states:{draft:'Draft',pending:'Under review',published:'Published',rejected:'Rejected',hidden:'Hidden'},reasons:['Personal data','Advertising','Harassment / abuse','Misleading information','Other']},
fr:{browse:'Lire les témoignages',mine:'Mes témoignages',new:'Écrire un témoignage',queue:'Modération',all:'Toutes les catégories',search:'Rechercher par titre ou pseudonyme',filter:'Filtrer',refresh:'Actualiser',prev:'Précédent',next:'Suivant',empty:'Aucun témoignage correspondant.',category:'Catégorie',title:'Titre',body:'Votre histoire personnelle',prompt:'Décrivez vos expériences, changements, constats et inconvénients possibles. Pas de mode d’emploi, de publicité ni de données identifiantes.',save:'Enregistrer le brouillon',cancel:'Annuler',edit:'Modifier',submit:'Soumettre à la modération',consent:'Je souhaite publier ce témoignage sous mon pseudonyme Community après validation. Il ne contient pas de données identifiantes sur autrui.',withdraw:'Retirer',remove:'Supprimer',own:'Votre témoignage',helpful:'Ce témoignage est-il utile ?',rate:'Enregistrer la note',choose:'Choisir',rated:'Note',ratings:'notes',none:'Pas encore de notes',report:'Signaler',flagged:'Déjà signalé',reason:'Motif du signalement',read:'Lire le témoignage entier',status:'Statut',approve:'Publier',reject:'Refuser',hide:'Masquer',close:'Clôturer les signalements',flags:'Signalements ouverts',loading:'Chargement…',saved:'Modification confirmée.',error:'Modification non confirmée ou témoignage obsolète. Actualisez.',confirmDelete:'Supprimer définitivement votre témoignage, ses notes et ses signalements ?',confirmWithdraw:'Retirer ce témoignage ? Il sera masqué et ses notes et signalements seront supprimés.',confirmReview:'Confirmer cette décision de modération ?',noNickname:'Un pseudonyme Community est nécessaire pour écrire. Configurez-le d’abord dans la messagerie de test.',note:'Expériences personnelles et subjectives – ni recommandation ni conseil médical. Les témoignages sont vérifiés avant publication. Utilisez uniquement des récits fictifs, sans données réelles de santé ou de contact.',opNote:'Compte de gestion de test : témoignages soumis et publiés uniquement, pas de brouillons privés. Vérifiez la confidentialité, la publicité, les instructions nuisibles et le respect avant validation.',cats:['Vaporisateur','Cigarette électronique','Tabac chauffé','Cigarette','Joint','Bang','Plusieurs catégories'],states:{draft:'Brouillon',pending:'En cours de validation',published:'Publié',rejected:'Refusé',hidden:'Masqué'},reasons:['Données personnelles','Publicité','Harcèlement / insultes','Informations trompeuses','Autre']}
};
function node(tag,cls,txt){const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=String(txt);return el}
function mount(root,opts){
 const t=copy[opts.lang]||copy.de,op=opts.role==='operator',rpc=opts.rpc;
 let tab=op?'queue':'list',category='all',search='',offset=0,busy=false,dead=false,rows=[],editItem=null;
 let content,message,editor,toolbar;
 const setMessage=(txt,err=false)=>{if(!dead){message.textContent=txt;message.dataset.error=String(err);message.hidden=!txt}};
 function button(txt,handler,primary=false){const b=node('button','btn '+(primary?'primary':'soft'),txt);b.type='button';b.addEventListener('click',handler);return b}
 function select(values,labels,selected){const s=node('select','field');values.forEach((v,i)=>{const a=node('option','',labels[i]);a.value=v;s.append(a)});s.value=selected;return s}
 function label(text,control){const l=node('label','rep-field');l.append(node('span','',text),control);return l}
 function toggleBusy(next){busy=next;root.querySelectorAll('button,input,textarea,select').forEach(e=>{if(next){e.dataset.wasDisabled=e.disabled?'1':'0';e.disabled=true}else if('wasDisabled' in e.dataset){e.disabled=e.dataset.wasDisabled==='1';delete e.dataset.wasDisabled}})}
 function changeTab(next){if(busy)return;if(editor&&!editor.hidden&&!window.confirm(t.cancel+'?'))return;tab=next;offset=0;search='';category='all';editor.hidden=true;editor.replaceChildren();content.replaceChildren();load()}
 function drawToolbar(){
  toolbar.replaceChildren();const nav=node('div','rep-nav');
  if(op)nav.append(node('h2','',t.queue));else{
   const a=button(t.browse,()=>changeTab('list'),tab==='list'),b=button(t.mine,()=>changeTab('mine'),tab==='mine');a.setAttribute('aria-pressed',String(tab==='list'));b.setAttribute('aria-pressed',String(tab==='mine'));nav.append(a,b);
   if(opts.nickname)nav.append(button(t.new,()=>showEditor(null),true));
  }toolbar.append(nav);
  const filters=node('form','rep-filters');const cat=select(['all',...categories],[t.all,...t.cats],category);const q=node('input','field');q.type='search';q.maxLength=100;q.value=search;q.placeholder=t.search;
  const filter=node('button','btn soft',t.filter);filter.type='submit';filters.append(label(t.category,cat),label(t.search,q),filter,button(t.refresh,()=>{if(!busy)load()}));
  filters.addEventListener('submit',e=>{e.preventDefault();if(busy)return;category=cat.value;search=q.value.trim();offset=0;load()});toolbar.append(filters);
 }
 async function load(){
  if(dead||busy)return;toggleBusy(true);setMessage(t.loading);
  try{const data=await rpc(tab,{category,search,offset});if(dead)return;if(!Array.isArray(data))throw Error('response');rows=data;renderRows();setMessage('')}
  catch(e){if(!dead)setMessage(t.error,true)}
  finally{if(!dead){toggleBusy(false);drawToolbar()}}
 }
 async function mutate(action,payload,success){
  if(dead||busy)return;toggleBusy(true);setMessage(t.loading);
  try{await rpc(action,payload);if(dead)return;success?.();setMessage(t.saved)}
  catch(e){if(!dead)setMessage(t.error,true);toggleBusy(false);return}
  if(!dead){toggleBusy(false);await load();if(!dead&&message.hidden)setMessage(t.saved)}
 }
 function showEditor(item){
  if(busy||op||!opts.nickname)return;if(!editor.hidden&&!window.confirm(t.cancel+'?'))return;editItem=item;editor.hidden=false;editor.replaceChildren(node('h2','',item?t.edit:t.new),node('p','subheading',t.prompt));
  const form=node('form','rep-editor');form.id='rep-compose';const cat=select(categories,t.cats,item?.category||categories[0]);const heading=node('input','field');heading.required=true;heading.minLength=5;heading.maxLength=100;heading.value=item?.title||'';const story=node('textarea','field');story.required=true;story.minLength=40;story.maxLength=6000;story.rows=8;story.value=item?.body||'';
  const actions=node('div','rep-actions');const save=node('button','btn primary',t.save);save.type='submit';actions.append(save,button(t.cancel,()=>{editor.hidden=true;editor.replaceChildren()}));
  form.append(label(t.category,cat),label(t.title,heading),label(t.body,story),actions);editor.append(form);
  form.addEventListener('submit',e=>{e.preventDefault();const p={category:cat.value,title:heading.value,body:story.value};if(editItem)Object.assign(p,{id:editItem.id,revision:editItem.revision});mutate(editItem?'edit':'create',p,()=>{editor.hidden=true;editor.replaceChildren();tab='mine';offset=0;category='all';search=''})});
  heading.focus();
 }
 function renderRows(){
  content.replaceChildren();if(!rows.length)content.append(node('p','rep-empty',t.empty));
  rows.forEach(item=>{
   const card=node('article','card rep-story');const header=node('div','rep-story-head');const caption=node('div');caption.append(node('p','rep-category',t.cats[categories.indexOf(item.category)]||item.category),node('h2','',item.title),node('p','subheading',item.author+(item.mine?' · '+t.own:'')));
   const badge=node('span','rep-status',t.states[item.status]||item.status);header.append(caption,badge);card.append(header);
   const detail=node('details','rep-detail');detail.append(node('summary','',t.read),node('p','rep-body',item.body));if(tab!=='list')detail.open=true;card.append(detail);
   const rating=node('p','rep-rating',item.rating_count?('★ '+Number(item.rating_avg).toLocaleString(opts.lang,{maximumFractionDigits:1})+' / 5 · '+item.rating_count+' '+t.ratings):t.none);card.append(rating);
   const p={id:item.id,revision:item.revision}, actions=node('div','rep-actions');
   if(tab==='mine'){
    if(['draft','rejected','hidden'].includes(item.status))actions.append(button(t.edit,()=>showEditor(item)));
    if(item.status==='draft'){
     const agreed=node('input');agreed.type='checkbox';const consent=node('label','rep-consent');consent.append(agreed,node('span','',t.consent));card.append(consent);
     const submit=button(t.submit,()=>{if(agreed.checked)mutate('submit',{...p,consent:true})},true);submit.disabled=true;agreed.addEventListener('change',()=>{submit.disabled=!agreed.checked});actions.append(submit);
    }else actions.append(button(t.withdraw,()=>{if(window.confirm(t.confirmWithdraw))mutate('withdraw',p)}));
    actions.append(button(t.remove,()=>{if(window.confirm(t.confirmDelete))mutate('delete',p)}));
   }
   if(tab==='list'&&!item.mine){
    const ratingSelect=select(['','1','2','3','4','5'],[t.choose,'1 ★','2 ★★','3 ★★★','4 ★★★★','5 ★★★★★'],item.my_rating?String(item.my_rating):'');
    const rate=button(t.rate,()=>{if(ratingSelect.value)mutate('rate',{...p,score:Number(ratingSelect.value)})});rate.disabled=!ratingSelect.value;ratingSelect.addEventListener('change',()=>rate.disabled=!ratingSelect.value);
    actions.append(label(t.helpful,ratingSelect),rate);
    const reason=select(['',...reasons],[t.choose,...t.reasons],'');const flag=button(item.flagged?t.flagged:t.report,()=>{if(reason.value)mutate('flag',{...p,reason:reason.value})});flag.disabled=true;reason.disabled=!!item.flagged;reason.addEventListener('change',()=>flag.disabled=!reason.value||!!item.flagged);
    actions.append(label(t.reason,reason),flag);
   }
   if(tab==='queue'){
    const flags=Object.entries(item.open_flags||{});if(flags.length){
     card.append(node('p','rep-flags',t.flags+': '+flags.map(([reason,n])=>(t.reasons[reasons.indexOf(reason)]||reason)+' ('+n+')').join(' · ')));
     actions.append(button(t.close,()=>{if(window.confirm(t.confirmReview))mutate('close_flags',p)}));
    }
    function review(decision){if(window.confirm(t.confirmReview))mutate('moderate',{...p,decision})}
    if(item.status==='pending')actions.append(button(t.approve,()=>review('published'),true),button(t.reject,()=>review('rejected')));
    if(item.status==='published')actions.append(button(t.hide,()=>review('hidden')));
   }
   if(actions.childElementCount)card.append(actions);content.append(card);
  });
  const pager=node('div','rep-actions rep-pager');const back=button(t.prev,()=>{offset=Math.max(0,offset-25);load()}),forward=button(t.next,()=>{offset+=25;load()});back.disabled=offset===0;forward.disabled=rows.length<25;pager.append(back,forward);content.append(pager);
 }
 root.replaceChildren(node('p','rep-notice',op?t.opNote:t.note));if(!op&&!opts.nickname){const n=node('p','rep-notice',t.noNickname+' ');const a=node('a','','Community');a.href='../community-staging/';n.append(a);root.append(n)}
 toolbar=node('div','rep-toolbar');message=node('p','rep-message');message.setAttribute('role','status');message.hidden=true;editor=node('section','card rep-editor-box');editor.hidden=true;content=node('section','rep-list');
 root.append(toolbar,message,editor,content);drawToolbar();load();
 return {destroy(){dead=true;root.replaceChildren()}};
}
window.MVAReports={mount};
})();

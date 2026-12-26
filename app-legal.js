/* Render the existing legal documents in the app shell; standalone pages remain authoritative. */
(function(){
'use strict';
const pages=Object.freeze({impressum:['impressum.html','Impressum'],datenschutz:['datenschutz.html','Datenschutzerklärung'],datensicherheit:['datensicherheit.html','Datensicherheitsblatt'],agb:['agb.html','Allgemeine Geschäftsbedingungen']});
// Cache only fixed public documents and the public print logo, scoped to this app path.
// No account, diary, API response or authenticated request enters this cache.
const publicCacheName='mva-public-legal-v1:'+new URL('./',document.baseURI).pathname;
const publicLogoPath='Bilder/mva-legal-logo.png';
const publicMemory=new Map(),publicPending=new Map();
const publicFiles=new Map([...Object.values(pages).map(([file])=>[new URL(file,document.baseURI).href,'html']),[new URL(publicLogoPath,document.baseURI).href,'logo']]);
const savedNotice={de:'Gespeicherte Fassung (offline). Die Aktualität kann erst bei erneuter Internetverbindung geprüft werden.',en:'Saved version (offline). Its currency can be checked when online again.',fr:'Version enregistrée (hors ligne). Son actualité pourra être vérifiée après reconnexion.'};
async function publicCache(){try{return await window.caches?.open(publicCacheName)}catch{return null}}
async function validPublic(response,kind){
 if(!response?.ok)return false;
 const mime=(response.headers.get('content-type')||'').split(';')[0].trim();
 if(kind==='logo'){if(mime!=='image/png')return false;const b=await response.blob();return b.size>0&&b.size<=4*1024*1024}
 if(mime!=='text/html')return false;
 const raw=await response.text();
 return raw.length<=512*1024&&!!new DOMParser().parseFromString(raw,'text/html').querySelector('main#main h1');
}
async function publicAsset(url){
 const href=String(url),kind=publicFiles.get(href);
 if(!kind)throw Error('Not a public legal asset');
 if(publicPending.has(href)){const x=await publicPending.get(href);return {response:x.response.clone(),cached:x.cached}}
 const pending=(async()=>{
  if(navigator.onLine!==false){
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6000);
   try{
    const res=await fetch(href,{cache:'no-cache',credentials:'omit',redirect:'error',signal:controller.signal});
    if(res.url!==href||!await validPublic(res.clone(),kind))throw Error('Invalid public asset');
    publicMemory.set(href,res.clone());
    try{const cache=await publicCache();if(cache)await cache.put(href,res.clone())}catch{}
    return {response:res,cached:false};
   }catch{}finally{clearTimeout(timer)}
  }
  let saved=publicMemory.get(href)?.clone();
  if(!saved)try{const cache=await publicCache();saved=await cache?.match(href)}catch{}
  if(saved&&await validPublic(saved.clone(),kind))return {response:saved,cached:true};
  throw Error('Public asset unavailable');
 })();
 publicPending.set(href,pending);
 try{const x=await pending;return {response:x.response.clone(),cached:x.cached}}finally{publicPending.delete(href)}
}
function preloadPublic(){return Promise.allSettled([...publicFiles.keys()].map(publicAsset))}
async function publicLogo(){
 const {response}=await publicAsset(new URL(publicLogoPath,document.baseURI).href);
 const blob=await response.blob();
 return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob)});
}
const ui={
 de:{loading:'Rechtstext wird geladen …',error:'Der Rechtstext konnte nicht geladen werden.',separate:'Rechtstext separat öffnen (Deutsch)',notice:'Deutsche Arbeitsfassung',draft:'Preview · Arbeitsentwurf',original:'Deutsches Original öffnen',stale:'Die Übersetzung ist für diese Fassung noch nicht verfügbar. Das deutsche Original wird angezeigt.'},
 en:{loading:'Loading legal document …',error:'The legal document could not be loaded.',separate:'Open the German document separately',notice:'English translation for orientation only. The German working draft is the reference; this translation has not been legally reviewed.',draft:'Preview · Working draft',original:'Open the German original',stale:'A translation of this revision is not yet available. The German original is displayed.'},
 fr:{loading:'Chargement du document juridique…',error:'Le document juridique n’a pas pu être chargé.',separate:'Ouvrir séparément le document allemand',notice:'Traduction française à titre informatif. La version de travail allemande sert de référence ; cette traduction n’a pas été vérifiée juridiquement.',draft:'Preview · Version de travail',original:'Ouvrir l’original allemand',stale:'La traduction de cette version n’est pas encore disponible. L’original allemand est affiché.'}
};
// Only the requested legal documents and the mission statement get a print/PDF action.
const printable=new Set(['datenschutz','datensicherheit','agb','mission']);
const printLabels={
 de:{button:'Drucken / PDF',loading:'Logo wird geladen …',error:'Das MVA-Logo konnte nicht geladen werden. Bitte erneut versuchen.',unavailable:'Drucken ist in diesem Browser nicht verfügbar.'},
 en:{button:'Print / PDF',loading:'Loading logo …',error:'The MVA logo could not be loaded. Please try again.',unavailable:'Printing is unavailable in this browser.'},
 fr:{button:'Imprimer / PDF',loading:'Chargement du logo…',error:'Le logo MVA n’a pas pu être chargé. Veuillez réessayer.',unavailable:'L’impression n’est pas disponible dans ce navigateur.'}
};
const linkLabels={
 'Impressum':['Legal notice','Mentions légales'],
 'Kontaktformular':['Contact form','Formulaire de contact'],
 'Zur MVA-Infoseite':['MVA information site','Site d’information MVA'],
 'Datenschutzhinweise von GitHub':['GitHub privacy statement','Confidentialité GitHub'],
 'Datenschutzhinweise Supabase':['Supabase privacy information','Confidentialité Supabase'],
 'Haupt-Repository':['Main repository','Dépôt principal'],
 'Auftragsverarbeitungsbedingungen von Supabase':['Supabase data processing terms','Conditions de sous-traitance Supabase'],
 'Turnstile-Datenschutznachtrag':['Turnstile Privacy Addendum','Avenant de confidentialité Turnstile'],
 'PayPal-Datenschutz':['PayPal privacy policy','Confidentialité PayPal'],
 'Zum Datensicherheitsblatt':['Data security information','Fiche de sécurité des données'],
 'DSGVO':['GDPR','RGPD'],
 'Zur Datenschutzerklärung':['Privacy policy','Politique de confidentialité'],
 'Zur Tagebuch-App':['Return to diary app','Retour au journal']
};
function fingerprint(value){let h=2166136261;for(let i=0;i<value.length;i++)h=Math.imul(h^value.charCodeAt(i),16777619);return (h>>>0).toString(16)}
function translated(main,entries,lang,key,url){
 const sections=Array.from(main.querySelectorAll(':scope > section'));
 if(sections.length!==entries.length)throw Error('Translation section mismatch');
 const fragment=document.createDocumentFragment(),copyText=ui[lang];
 const date=key==='agb'?(lang==='en'?' · Version 0.2 · 23 December 2026':' · Version 0.2 · 23 décembre 2026'):key==='impressum'?'':key==='datensicherheit'?' · 25.12.2026':' · 23.12.2026';
 fragment.append(node('p','app-legal-status',copyText.draft+date));
 const warning=node('p','app-legal-status',copyText.notice);
 const original=node('a','btn',copyText.original);original.href=url.href;original.target='_blank';original.rel='noopener noreferrer';
 const notice=node('div','card app-legal-card app-legal-alert');notice.append(warning,original);
 for(let i=0;i<entries.length;i++){
  const [heading,body]=entries[i],src=sections[i];
  const headingClass=i===0?'app-legal-heading':classes[src.className]||'card app-legal-card';
  const card=node('section',headingClass);
  card.append(node(i===0?'h1':'h2',i===0?'heading':'',heading));
  for(const para of (body||'').split('\n'))if(para)card.append(node('p','',para));
  const links=Array.from(src.querySelectorAll('a[href]'));
  if(links.length){
   const linksPara=node('p','app-legal-sources');
   for(const source of links){
    const link=copy(source,url);if(!link)continue;
    const label=source.textContent.trim(),labels=linkLabels[label];
    link.textContent=labels?labels[lang==='en'?0:1]:label;
    if(linksPara.childNodes.length)linksPara.append(document.createTextNode(' · '));
    linksPara.append(link);
   }
   card.append(linksPara);
  }
  fragment.append(card);if(i===0)fragment.append(notice);
 }
 return fragment;
}
const allowed=new Set('SECTION DIV P H1 H2 H3 H4 ADDRESS BR UL OL LI STRONG B EM I A SPAN TABLE THEAD TBODY TR TH TD DL DT DD SMALL'.split(' '));
const classes={'imprint-heading':'app-legal-heading','imprint-card':'card app-legal-card','imprint-draft-alert':'card app-legal-card app-legal-alert','imprint-next':'app-legal-next','imprint-placeholder':'app-legal-placeholder','imprint-conditional':'app-legal-conditional','preview-strip':'app-legal-status','eyebrow':'eyebrow','legal-icon':'app-legal-icon','button button-green':'btn'};
function node(tag,cls,txt){const el=document.createElement(tag);if(cls)el.className=cls;if(txt)el.textContent=txt;return el}
function copy(src,base){
 if(src.nodeType===3)return document.createTextNode(src.textContent);
 if(src.nodeType!==1||!allowed.has(src.tagName))return null;
 const el=node(src.tagName.toLowerCase(),classes[src.className]||'');
 if(src.tagName==='H1')el.className='heading';
 if(src.tagName==='A'){
  try{
   const url=new URL(src.getAttribute('href')||'',base);
   if(['https:','http:','mailto:'].includes(url.protocol)){
    el.href=url.href;
    const legal=Object.keys(pages).find(key=>url.origin===base.origin&&url.pathname===new URL(pages[key][0],base).pathname);
    if(legal){el.href='?page='+legal;el.dataset.page=legal}
    else if(url.origin===base.origin&&url.pathname===new URL('./',base).pathname&&url.searchParams.get('page')==='contact'){el.href='?page=contact';el.dataset.page='contact'}
    else if(url.origin!==base.origin&&url.protocol!=='mailto:'){el.target='_blank';el.rel='noopener noreferrer'}
   }
  }catch{}
 }
 for(const child of src.childNodes){const item=copy(child,base);if(item)el.append(item)}
 return el;
}
function addPrintAction(host,key,lang){
 if(!host||!printable.has(key)||host.querySelector('.app-legal-print-toolbar'))return;
 const labels=printLabels[lang]||printLabels.de;
 const toolbar=node('div','app-legal-print-toolbar');
 const button=node('button','btn soft',labels.button);button.type='button';
 const status=node('span','app-legal-print-status');status.setAttribute('role','status');
 toolbar.append(button,status);host.prepend(toolbar);
 const logo=new Image();
 logo.alt='My Vaping Adventure';
 const ready=()=>logo.complete&&logo.naturalWidth>0;
 async function loadLogo(){
  button.disabled=true;status.textContent=labels.loading;
  try{logo.src=await publicLogo();if(ready()){button.disabled=false;status.textContent=''}}catch{button.disabled=false;status.textContent=labels.error}
 }
 logo.addEventListener('load',()=>{button.disabled=false;status.textContent=''});
 logo.addEventListener('error',()=>{button.disabled=false;status.textContent=labels.error});
 button.addEventListener('click',()=>{
  if(!ready()){loadLogo();return}
  // Print a snapshot of only the currently rendered (and translated) document.
  if(document.getElementById('mva-legal-print-report'))return;
  const report=node('article','');report.id='mva-legal-print-report';report.lang=lang;
  const brand=node('header','mva-legal-print-brand');
  brand.append(logo);report.append(brand);
  const content=host.cloneNode(true);
  content.querySelector('.app-legal-print-toolbar')?.remove();
  content.removeAttribute('class');content.removeAttribute('data-user-content');content.removeAttribute('aria-labelledby');
  content.querySelectorAll('[id],[data-i18n-key],[data-i18n-attr]').forEach(el=>{
   el.removeAttribute('id');el.removeAttribute('data-i18n-key');el.removeAttribute('data-i18n-attr');
  });
  report.append(content);
  const style=node('style','');
  style.textContent=`
   #mva-legal-print-report{display:none}
   @media print{
    @page{size:A4;margin:16mm}
    html,body{display:block!important;height:auto!important;max-height:none!important;overflow:visible!important;background:#fff!important;color:#111!important}
    body>*:not(#mva-legal-print-report){display:none!important}
    #mva-legal-print-report{display:block!important;position:static!important;width:auto!important;font:11pt/1.5 Arial,sans-serif;overflow-wrap:anywhere}
    #mva-legal-print-report,#mva-legal-print-report *{color:#111!important;background:transparent!important;box-shadow:none!important;text-shadow:none!important;max-width:100%;min-width:0}
    #mva-legal-print-report .mva-legal-print-brand{display:block;border-bottom:1pt solid #777;padding-bottom:8pt;margin-bottom:12pt;break-after:avoid}
    #mva-legal-print-report img{display:block;width:auto;height:auto;max-width:55mm;max-height:28mm;object-fit:contain}
    #mva-legal-print-report :is(section,.card,.app-legal-card,.app-legal-alert){display:block!important;border:0!important;border-radius:0!important;padding:0!important;margin:0 0 12pt!important;break-inside:auto!important}
    #mva-legal-print-report .app-mission-heading{margin:0 0 12pt!important}
    #mva-legal-print-report .app-mission-principles{display:block!important;margin:0!important}
    #mva-legal-print-report .app-mission-principle{break-inside:avoid!important}
    #mva-legal-print-report h1{font-size:20pt;line-height:1.2;margin:0 0 10pt}
    #mva-legal-print-report h2{font-size:13pt;line-height:1.35;margin:12pt 0 5pt}
    #mva-legal-print-report :is(h1,h2,h3,h4){break-after:avoid}
    #mva-legal-print-report p{margin:0 0 7pt;widows:3;orphans:3}
    #mva-legal-print-report .app-legal-status{font-size:10pt;opacity:1}
    #mva-legal-print-report :is(ul,ol){padding-left:20pt}
    #mva-legal-print-report a,#mva-legal-print-report a.btn{display:inline!important;white-space:normal!important;border:0!important;padding:0!important;text-decoration:underline!important;font:inherit!important}
    #mva-legal-print-report button{display:none!important}
   }`;
  report.append(style);document.body.append(report);
  const cleanup=()=>{report.remove();window.removeEventListener('afterprint',cleanup)};
  window.addEventListener('afterprint',cleanup);
  try{window.print()}catch{cleanup();status.textContent=labels.unavailable}
 });
 loadLogo();
}
async function mount(view,key){
 if(!Object.prototype.hasOwnProperty.call(pages,key))return;
 const [file,germanTitle]=pages[key],host=node('section','app-legal app-mission');
 const lang=window.MVA_LOCALES?.getLanguage?.()||'de',copyText=ui[lang]||ui.de;
 const data=window.MVA_LEGAL_TRANSLATIONS,entries=data?.[lang]?.[key];
 host.setAttribute('lang',lang);host.setAttribute('data-user-content','');
 const loading=node('p','app-legal-status',copyText.loading);loading.setAttribute('role','status');
 host.append(node('h1','heading',entries?.[0]?.[0]||germanTitle),loading);view.replaceChildren(host);
 const url=new URL(file,document.baseURI);
 try{
  const {response,cached}=await publicAsset(url.href);
  const raw=await response.text(),mainMarkup=raw.match(/<main\b[\s\S]*?<\/main>/)?.[0];
  const doc=new DOMParser().parseFromString(raw,'text/html'),main=doc.querySelector('main#main');
  if(!main||!main.querySelector('h1'))throw Error('Document missing');
  if(!host.isConnected||!view.contains(host))return;
  if(lang!=='de'&&entries&&mainMarkup&&fingerprint(mainMarkup)===data.hashes[key]){
   host.replaceChildren(translated(main,entries,lang,key,url));if(cached)host.append(node('p','app-legal-status',savedNotice[lang]||savedNotice.de));addPrintAction(host,key,lang);return;
  }
  const fragment=document.createDocumentFragment();
  for(const child of main.childNodes){const item=copy(child,url);if(item)fragment.append(item)}
  if(lang!=='de'){
   const message=node('p','card app-legal-card app-legal-alert',copyText.stale);
   const original=node('div','');original.lang='de';original.append(fragment);host.replaceChildren(message,original);
  }else{host.replaceChildren(fragment)}
  if(cached)host.append(node('p','app-legal-status',savedNotice[lang]||savedNotice.de));
  addPrintAction(host,key,lang);
 }catch{
  if(!host.isConnected||!view.contains(host))return;
  loading.textContent=copyText.error;
  const link=node('a','btn',copyText.separate);link.href=url.href;host.append(link);
 }
}
window.MVAAppLegal=Object.freeze({mount,preloadPublic,attachMission(host){addPrintAction(host,'mission',window.MVA_LOCALES?.getLanguage?.()||'de')}});
void preloadPublic();window.addEventListener('online',()=>{void preloadPublic()});
})();

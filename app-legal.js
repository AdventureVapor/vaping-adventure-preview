/* Render the existing legal documents in the app shell; standalone pages remain authoritative. */
(function(){
'use strict';
const pages=Object.freeze({impressum:['impressum.html','Impressum'],datenschutz:['datenschutz.html','Datenschutzerklärung'],datensicherheit:['datensicherheit.html','Datensicherheitsblatt'],agb:['agb.html','Allgemeine Geschäftsbedingungen']});
const ui={
 de:{loading:'Rechtstext wird geladen …',error:'Der Rechtstext konnte nicht geladen werden.',separate:'Rechtstext separat öffnen (Deutsch)',notice:'Deutsche Arbeitsfassung',draft:'Preview · Arbeitsentwurf',original:'Deutsches Original öffnen',stale:'Die Übersetzung ist für diese Fassung noch nicht verfügbar. Das deutsche Original wird angezeigt.'},
 en:{loading:'Loading legal document …',error:'The legal document could not be loaded.',separate:'Open the German document separately',notice:'English translation for orientation only. The German working draft is the reference; this translation has not been legally reviewed.',draft:'Preview · Working draft',original:'Open the German original',stale:'A translation of this revision is not yet available. The German original is displayed.'},
 fr:{loading:'Chargement du document juridique…',error:'Le document juridique n’a pas pu être chargé.',separate:'Ouvrir séparément le document allemand',notice:'Traduction française à titre informatif. La version de travail allemande sert de référence ; cette traduction n’a pas été vérifiée juridiquement.',draft:'Preview · Version de travail',original:'Ouvrir l’original allemand',stale:'La traduction de cette version n’est pas encore disponible. L’original allemand est affiché.'}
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
 const date=key==='agb'?(lang==='en'?' · Version 0.2 · 23 December 2026':' · Version 0.2 · 23 décembre 2026'):key==='impressum'?'':' · 23.12.2026';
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
  const response=await fetch(url.href,{cache:'no-cache',credentials:'same-origin'});
  if(!response.ok||new URL(response.url).origin!==url.origin)throw Error('Document unavailable');
  const raw=await response.text(),mainMarkup=raw.match(/<main\b[\s\S]*?<\/main>/)?.[0];
  const doc=new DOMParser().parseFromString(raw,'text/html'),main=doc.querySelector('main#main');
  if(!main||!main.querySelector('h1'))throw Error('Document missing');
  if(!host.isConnected||!view.contains(host))return;
  if(lang!=='de'&&entries&&mainMarkup&&fingerprint(mainMarkup)===data.hashes[key]){
   host.replaceChildren(translated(main,entries,lang,key,url));return;
  }
  const fragment=document.createDocumentFragment();
  for(const child of main.childNodes){const item=copy(child,url);if(item)fragment.append(item)}
  if(lang!=='de'){
   const message=node('p','card app-legal-card app-legal-alert',copyText.stale);
   const original=node('div','');original.lang='de';original.append(fragment);host.replaceChildren(message,original);
  }else{host.replaceChildren(fragment)}
 }catch{
  if(!host.isConnected||!view.contains(host))return;
  loading.textContent=copyText.error;
  const link=node('a','btn',copyText.separate);link.href=url.href;host.append(link);
 }
}
window.MVAAppLegal=Object.freeze({mount});
})();

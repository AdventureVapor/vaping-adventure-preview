/* Render the existing legal documents in the app shell; standalone pages remain authoritative. */
(function(){
'use strict';
const pages=Object.freeze({impressum:['impressum.html','Impressum'],datenschutz:['datenschutz.html','Datenschutzerklärung'],datensicherheit:['datensicherheit.html','Datensicherheitsblatt'],agb:['agb.html','Allgemeine Geschäftsbedingungen']});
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
 const [file,title]=pages[key],host=node('section','app-legal app-mission');
 host.setAttribute('lang','de');
 const loading=node('p','app-legal-status','Rechtstext wird geladen …');loading.setAttribute('role','status');
 host.append(node('h1','heading',title),loading);view.replaceChildren(host);
 const url=new URL(file,document.baseURI);
 try{
  const response=await fetch(url.href,{cache:'no-cache',credentials:'same-origin'});
  if(!response.ok||new URL(response.url).origin!==url.origin)throw Error('Document unavailable');
  const doc=new DOMParser().parseFromString(await response.text(),'text/html'),main=doc.querySelector('main#main');
  if(!main||!main.querySelector('h1'))throw Error('Document missing');
  const fragment=document.createDocumentFragment();
  for(const child of main.childNodes){const item=copy(child,url);if(item)fragment.append(item)}
  if(!host.isConnected||!view.contains(host))return;
  host.replaceChildren(fragment);
  host.append(node('p','app-legal-language','Rechtstext auf Deutsch · Legal text in German · Texte juridique en allemand'));
 }catch{
  if(!host.isConnected||!view.contains(host))return;
  loading.textContent='Der Rechtstext konnte nicht geladen werden.';
  const link=node('a','btn','Rechtstext separat öffnen');link.href=url.href;host.append(link);
 }
}
window.MVAAppLegal=Object.freeze({mount});
})();

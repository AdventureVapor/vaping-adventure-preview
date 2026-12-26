/* MVA Preview – separate, booking-gated course and examination documents. */
(() => {
'use strict';
const copy={
 de:{course:'Kursinhalt',exam:'Prüfung (ohne Ergebnisse)',week:'Wochentabelle',print:'Drucken / PDF',hint:'Druckdialog öffnen: ausdrucken oder als PDF speichern.',locked:'Bitte buche zuerst diesen Kurs in der aktuellen Version.',blank:'Nicht ausgefüllter Prüfungsbogen – keine Ergebnisse oder Lösungshinweise.',name:'Name',date:'Datum',version:'Kursversion',failed:'Das Dokument konnte nicht vollständig erstellt werden. Bitte erneut versuchen.',loading:'Dokument wird vorbereitet …'},
 en:{course:'Course material',exam:'Exam (without results)',week:'Weekly table',print:'Print / PDF',hint:'Open the print dialog to print or save as PDF.',locked:'Please book this course in its current version first.',blank:'Blank examination paper – no results or answer key.',name:'Name',date:'Date',version:'Course version',failed:'The complete document could not be prepared. Please try again.',loading:'Preparing document …'},
 fr:{course:'Contenu du cours',exam:'Examen (sans résultats)',week:'Tableau hebdomadaire',print:'Imprimer / PDF',hint:'Ouvrir la boîte de dialogue pour imprimer ou enregistrer en PDF.',locked:'Réserve d’abord ce cours dans sa version actuelle.',blank:'Sujet d’examen vierge – sans résultats ni corrigé.',name:'Nom',date:'Date',version:'Version du cours',failed:'Le document complet n’a pas pu être préparé. Réessaie.',loading:'Préparation du document…'}
};
const lang=()=>window.MVA_LOCALES?.getLanguage?.()||'de';
const t=()=>copy[lang()]||copy.de;
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n};
const booking=(c,records,key,version)=>{const r=records[key];return !!r&&r.courseId===c.id&&r.version===version};
const booked=c=>booking(c,educationBookings(),educationBookingKey(c),educationCourseVersion(c));
const getCourse=id=>courses.find(c=>c.id===id);
const questionsOnly=qs=>qs.map(q=>({question:String(q[0]),options:q[1].map(String)}));
const escapeContent=(html,base)=>{
 const parsed=new DOMParser().parseFromString(html,'text/html');
 const out=document.createDocumentFragment();
 const allowed=new Set('P DIV SPAN SECTION ARTICLE H1 H2 H3 H4 H5 H6 UL OL LI STRONG B EM I U BR HR BLOCKQUOTE TABLE THEAD TBODY TFOOT TR TH TD CAPTION FIGURE FIGCAPTION IMG A DL DT DD SUP SUB PRE CODE'.split(' '));
 const excluded='script,style,iframe,form,button,input,textarea,select,nav,footer,.tafel-navigation,[hidden]';
 parsed.body.querySelectorAll(excluded).forEach(n=>n.remove());
 function append(parent,node){
  if(node.nodeType===3){parent.append(document.createTextNode(node.textContent));return}
  if(node.nodeType!==1)return;
  if(!allowed.has(node.tagName)){node.childNodes.forEach(n=>append(parent,n));return}
  const n=el(node.tagName.toLowerCase());
  if(node.tagName==='IMG'){try{const u=new URL(node.getAttribute('src'),base);if(u.origin!==location.origin||!/^https?:$/.test(u.protocol))return;n.src=u.href;n.alt=node.getAttribute('alt')||'';}catch{return}}
  if(node.tagName==='TD'||node.tagName==='TH'){for(const k of ['rowspan','colspan']){const v=node.getAttribute(k);if(/^\d{1,2}$/.test(v||''))n.setAttribute(k,v)}}
  parent.append(n);node.childNodes.forEach(child=>append(n,child));
 }
 parsed.body.childNodes.forEach(n=>append(out,n));return out;
};
let busy=false,activeReport=null;
const printIconSource='data:image/svg+xml;charset=utf-8,'+encodeURIComponent("<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"64\" height=\"64\" viewBox=\"0 0 64 64\"><defs><linearGradient id=\"body\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#a7d59e\"/><stop offset=\".52\" stop-color=\"#69a66f\"/><stop offset=\"1\" stop-color=\"#3c7851\"/></linearGradient><linearGradient id=\"paper\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff\"/><stop offset=\"1\" stop-color=\"#e4f0e2\"/></linearGradient></defs><path d=\"M17 5h30v19H17z\" fill=\"url(#paper)\" stroke=\"#234a35\" stroke-width=\"2.4\" stroke-linejoin=\"round\"/><path d=\"M22 11h20m-20 5h15\" stroke=\"#70967a\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><rect x=\"4\" y=\"21\" width=\"56\" height=\"28\" rx=\"7\" fill=\"#28563c\"/><rect x=\"4\" y=\"18\" width=\"56\" height=\"28\" rx=\"7\" fill=\"url(#body)\" stroke=\"#234a35\" stroke-width=\"2.4\"/><path d=\"M11 23h42\" stroke=\"#d8efd1\" stroke-width=\"2.5\" stroke-linecap=\"round\"/><circle cx=\"51\" cy=\"30\" r=\"2.7\" fill=\"#f3fbdc\" stroke=\"#31593d\" stroke-width=\"1.5\"/><rect x=\"10\" y=\"35\" width=\"44\" height=\"6\" rx=\"2.4\" fill=\"#173e2a\"/><path d=\"M13 38h38v22H13z\" fill=\"url(#paper)\" stroke=\"#234a35\" stroke-width=\"2.3\" stroke-linejoin=\"round\"/><path d=\"M19 54V43h5a3.1 3.1 0 0 1 0 6.2h-5M31 43v11h3.5a5 5 0 0 0 0-11H31M42 54V43h7m-7 5.2h5.7\" fill=\"none\" stroke=\"#204b34\" stroke-width=\"2.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></svg>");
function decorate(b,description){
 if(!b.querySelector('.mva-print-icon')){const i=el('img',null,'mva-print-icon');i.src=printIconSource;i.alt='';i.setAttribute('aria-hidden','true');b.prepend(i)}
 b.classList.add('mva-print-button');b.title=description||t().hint;
}
function makeButton(kind,label,action,locked=false){
 const b=el('button',label,'btn soft');b.type='button';b.dataset.mvaPrintKind=kind;b.disabled=locked;decorate(b,locked?t().locked:label+' – '+t().hint);b.onclick=action;return b;
}
function courseControls(host,c){
 const existing=host.querySelector(':scope > .mva-course-print-actions');
 // Unbooked courses must keep their original layout: no controls, hint or empty space.
 if(!booked(c)){existing?.remove();return}
 const key=educationBookingKey(c);
 if(existing?.dataset.mvaCourseKey===key&&existing.dataset.mvaCourseLang===lang())return;
 existing?.remove();
 const box=el('div',null,'mva-course-print-actions');
 box.dataset.mvaCourseKey=key;box.dataset.mvaCourseLang=lang();
 for(const kind of ['course','exam'])box.append(makeButton(kind,t()[kind]+' · '+t().print,()=>printCourse(c,kind)));
 host.append(box);
}
function report(title,subtitle,education){
 const r=el('section',null,'mva-print-report');r.id='mva-new-print-report';r.lang=lang();r.setAttribute('data-user-content','');
 const logo=el('img',null,'mva-print-logo');logo.src=education?'Bilder/mva-education-logo.webp':'Bilder/mva-legal-logo.png';logo.alt=education?'MVA Education':'My Vaping Adventure';r.append(logo,el('h1',title));if(subtitle)r.append(el('p',subtitle,'mva-print-subtitle'));return r;
}
async function printDocument(r,valid,landscape=false){
 if(!valid())throw Error('booking');
 const style=el('style');style.textContent='@media print{@page{size:A4 '+(landscape?'landscape':'portrait')+';margin:13mm}}';r.append(style);
 activeReport=r;document.body.append(r);
 const images=[...r.querySelectorAll('img')];
 await Promise.all(images.map(i=>new Promise((resolve,reject)=>{
  if(i.complete){i.naturalWidth?resolve():reject(Error('image'));return}
  const timer=setTimeout(()=>reject(Error('image timeout')),8000);
  i.addEventListener('load',()=>{clearTimeout(timer);resolve()},{once:true});
  i.addEventListener('error',()=>{clearTimeout(timer);reject(Error('image'))},{once:true});
 })));
 if(!valid())throw Error('booking');
 const clean=()=>{r.remove();if(activeReport===r)activeReport=null;busy=false;window.removeEventListener('afterprint',clean)};
 window.addEventListener('afterprint',clean,{once:true});
 try{window.print()}catch(e){clean();throw e}
}
async function printCourse(c,kind){
 if(busy)return;if(!booked(c)){refresh();alert(t().locked);return}
 const game=db.game,valid=()=>db.game===game&&booked(c);busy=true;
 try{
  const labels=t(),r=report(labels[kind]+' – '+courseTitle(c),labels.version+' '+educationCourseVersion(c),true);
  if(kind==='exam'){
   r.append(el('p',labels.blank),el('p',labels.name+': ______________________   '+labels.date+': ______________'));
   questionsOnly(courseQuestions(c)).forEach((q,i)=>{const s=el('section',null,'mva-print-question');s.append(el('h2',(i+1)+'. '+q.question));q.options.forEach(o=>s.append(el('p','□  '+o)));r.append(s)});
  }else if(c.id==='cannabis-teillegalisierung'){
   const panels=await Promise.all(Array.from({length:18},async(_,i)=>{const u=new URL('websitecang/Tafel'+(i+1)+'.html',location.href);const res=await fetch(u);if(!res.ok)throw Error('panel');const doc=new DOMParser().parseFromString(await res.text(),'text/html');const article=doc.querySelector('article.tafel, section.tafel');if(!article)throw Error('panel');return escapeContent(article.innerHTML,u.href)}));
   panels.forEach((p,i)=>{const s=el('section',null,'mva-print-lesson');s.append(el('h2',String(i+1)),p);r.append(s)});
  }else if(c.printLessons?.length){
   c.printLessons.forEach((l,i)=>{const s=el('section',null,'mva-print-lesson');s.append(el('h2',l[0]),el('p',l[1]),el('p',l[2]));r.append(s)});
  }else if(c.richLessons?.length){
   c.richLessons.forEach((l,i)=>{const s=el('section',null,'mva-print-lesson');s.append(el('h2',l.title||String(i+1)),escapeContent(l.html||'',location.href));r.append(s)});
  }else{
   courseLessons(c).forEach((l,i)=>{const s=el('section',null,'mva-print-lesson');s.append(el('h2',String(i+1)),el('p',l));r.append(s)});
  }
  if(kind==='course'&&c.disclaimer)r.append(el('p',c.disclaimer));
  await printDocument(r,valid);
 }catch(e){activeReport?.remove();activeReport=null;busy=false;alert(valid()?t().failed:t().locked)}
}
async function printWeek(card){
 if(busy)return;busy=true;
 try{
  const source=card.querySelector('table.cv-table'),week=document.querySelector('.cv-week-picker label span')?.textContent||'',category=document.querySelector('[data-cv-tab][aria-selected="true"]')?.textContent||'';
  if(!source)throw Error('table');
  const r=report(t().week,[week,category].filter(Boolean).join(' · '),false),table=source.cloneNode(true);
  table.querySelectorAll('tr[hidden]').forEach(n=>n.remove());
  table.querySelectorAll('button').forEach(n=>n.replaceWith(document.createTextNode(n.textContent)));
  table.querySelectorAll('[id],[style],[aria-label],[data-cv-category]').forEach(n=>{for(const a of ['id','style','aria-label','data-cv-category'])n.removeAttribute(a)});
  r.append(table);const note=document.querySelector('.cv-note');if(note)r.append(el('p',note.textContent));
  await printDocument(r,()=>card.isConnected,true);
 }catch(e){activeReport?.remove();activeReport=null;busy=false;alert(t().failed)}
}
let selectedCourse=null;
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-course]');if(b)selectedCourse=b.dataset.course},true);
function refresh(){
 if(typeof courses==='undefined'||typeof educationBookings==='undefined')return;
 document.querySelectorAll('#view article.course,#view tr[data-edu-row]').forEach(host=>{const b=host.querySelector('[data-course]'),c=b&&getCourse(b.dataset.course);if(c)courseControls(host.matches('tr')?host.querySelector('th'):host,c)});
 const modal=document.querySelector('#modal-root .course-intro');if(modal&&selectedCourse){const c=getCourse(selectedCourse);if(c)courseControls(modal,c)}
 const toolbar=document.querySelector('#view .cang-course-toolbar');if(toolbar){const id=toolbar.querySelector('#cang-overview')?'cannabis-teillegalisierung':toolbar.querySelector('#mva-howto-overview')?'mva-first-steps':toolbar.querySelector('#nicotine-overview')?'nicotine-knowledge':toolbar.matches('.liquid-toolbar')?'liquid-calculator':null;const c=id&&getCourse(id);if(c)courseControls(toolbar,c)}
 const card=document.querySelector('#view .cv-table-card');
 if(card&&!card.querySelector('.mva-week-print-actions')){const box=el('div',null,'mva-week-print-actions');box.append(makeButton('week',t().week+' · '+t().print,()=>printWeek(card)));card.prepend(box)}
 document.querySelectorAll('button').forEach(b=>{if(b.dataset.mvaPrintKind)return;if(b.matches('#cv-step-print,[data-edu-print],.app-legal-print-toolbar button')||/(?:drucken|print|imprimer)\s*\/\s*(?:[^/]*?\s)?pdf|pdf\s*\/\s*(?:drucken|print|imprimer)/i.test(b.textContent)){if(!b.classList.contains('mva-print-button'))decorate(b)}});
}
let queued=false;const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;refresh()})}};
window.MVAPrint=Object.freeze({refresh});
new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});schedule();
})();

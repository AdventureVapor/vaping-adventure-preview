/* Public visibility cues only — never an access-control decision. No external icon assets. */
(function(){
'use strict';
const texts={
 de:{nickname:'Nickname: für andere Mitglieder sichtbar; bei öffentlichen Beiträgen auch für Gäste.',public:'Öffentlich sichtbar – auch für Gäste.',publicPending:'Nach Freigabe öffentlich sichtbar – auch für Gäste.',members:'Sichtbar für berechtigte angemeldete Community-Mitglieder.',membersPending:'Nach Freigabe für berechtigte angemeldete Community-Mitglieder sichtbar.',contacts:'Sichtbar für deine bestätigten Kontakte.',avatarMembers:'Sichtbar für angemeldete Community-Mitglieder.'},
 en:{nickname:'Nickname: visible to other members; also to guests on public posts.',public:'Publicly visible – including guests.',publicPending:'Publicly visible after approval – including guests.',members:'Visible to eligible signed-in community members.',membersPending:'Visible to eligible signed-in community members after approval.',contacts:'Visible to your confirmed contacts.',avatarMembers:'Visible to signed-in community members.'},
 fr:{nickname:'Pseudonyme : visible par les autres membres ; aussi par les visiteurs sur les publications publiques.',public:'Visible publiquement, y compris par les visiteurs.',publicPending:'Visible publiquement après validation, y compris par les visiteurs.',members:'Visible par les membres connectés autorisés.',membersPending:'Visible par les membres connectés autorisés après validation.',contacts:'Visible par vos contacts confirmés.',avatarMembers:'Visible par les membres connectés.'}
};
const text=(scope,lang)=>{const l=lang||window.MVA_LOCALES?.getLanguage?.()||'de';const words=Object.hasOwn(texts,l)?texts[l]:texts.de;return Object.hasOwn(words,scope)?words[scope]:''};
const escape=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const svg='<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M1.5 12C4.6 6.7 8.6 4.5 12 4.5S19.4 6.7 22.5 12C19.4 17.3 15.4 19.5 12 19.5S4.6 17.3 1.5 12Z" fill="#24a45c" stroke="#07582e" stroke-width="1.5"/><path d="M4.2 10.1C7 6.9 9.5 6 12 6s5 1 7.7 4.1" fill="none" stroke="#a9f3ba" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="12" r="5" fill="#d9f9e3" stroke="#07582e" stroke-width="1.3"/><circle cx="12" cy="12" r="2.9" fill="#146c3d"/><circle cx="10.9" cy="10.8" r="1" fill="#fff"/></svg>';
function html(scope,lang){const label=text(scope,lang);if(!label)return '';return '<span class="mva-visibility-eye" role="img" aria-label="'+escape(label)+'" title="'+escape(label)+'" data-visibility="'+scope+'">'+svg+'</span>'}
function node(scope,lang){const template=document.createElement('template');template.innerHTML=html(scope,lang);return template.content.firstElementChild}
function note(scope,lang){const label=text(scope,lang);if(!label)return null;const p=document.createElement('p');p.className='mva-visibility-note';p.append(node(scope,lang),document.createTextNode(label));return p}
window.MVAVisibility=Object.freeze({html,node,note,text});
})();

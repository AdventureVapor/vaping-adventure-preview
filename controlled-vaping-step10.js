(function(root){
'use strict';
const keys=['health','housing','work','finances','legal','mental','social','custom1','custom2','custom3'];
const columns=['action','support','firstStep'];
const copies={
 de:{
  intro:['Die Vorstellung, allein durch kontrolliertes Vapen mit dem Leben besser zurechtzukommen, ist unrealistisch. Das Umgekehrte ist der Fall:','Je länger deine Belastungen anhalten und dir auch nach dem Herunterschrauben deines Konsums zu schaffen machen, desto größer ist die Gefahr, wieder verstärkt zu vapen, um die vertraute Wirkung zu erleben.','Eine angemessene Lösung für Belastungen zu finden, braucht oftmals Zeit – nicht zuletzt für das Eingeständnis, dass es so nicht mehr weitergehen kann. Einfache Lösungen liegen insbesondere dann nicht auf der Hand, wenn sich Belastungen oder Probleme verfestigt haben.','Die Tatsache, dass du die Veränderung deines Vapingkonsums in Angriff genommen hast, zeigt, dass du Energien für eine Verbesserung deiner Lebenssituation mobilisiert hast. Nutze diesen günstigen Zeitpunkt für die Änderungen, die anstehen!'],
  ideas:'Lösungsideen zum Umgang mit Belastungen',main:'Wie ich mit meiner größten Belastung umgehen will',pending:'Tabelle folgt noch',ways:'Wege zur Reduzierung der Belastungen',
  areas:['Gesundheit','Wohnsituation','Arbeitssituation','Finanzielle Situation','Rechtliche Situation','Psychische Situation','Soziale Situation'],custom:'Eigener Lebensbereich',name:'Bezeichnung des Lebensbereichs',burden:'Was belastet?',change:'Veränderung erwünscht?',yes:'Ja',no:'Nein',columns:['Was tun?','Wer kann helfen?','Der erste Schritt'],
  privacy:'Deine Angaben sind freiwillig und werden nur in deinem privaten MVA-Spielstand gespeichert.',save:'Antworten speichern',saved:'Antworten übernommen. Beachte den Speicherstatus der App.'
 },
 en:{
  intro:['Expecting controlled vaping alone to help you cope better with life is unrealistic. The opposite is true:','The longer your stressors persist and continue to affect you even after reducing your consumption, the greater the risk of returning to more frequent vaping to experience its familiar effects.','Finding an appropriate solution to stressors often takes time, not least to acknowledge that things cannot continue as they are. Simple solutions are especially hard to find when stressors or problems have become entrenched.','Starting to change your vaping habits shows that you have mobilised energy to improve your life situation. Take this opportunity to make the changes that are needed!'],
  ideas:'Ideas for dealing with stressors',main:'How I want to deal with my biggest stressor',pending:'Table to follow',ways:'Ways to reduce stressors',
  areas:['Health','Housing','Work','Financial situation','Legal situation','Mental wellbeing','Social situation'],custom:'My own area of life',name:'Name of area of life',burden:'What causes stress?',change:'Want a change?',yes:'Yes',no:'No',columns:['What to do?','Who can help?','The first step'],
  privacy:'Your answers are optional and are saved only in your private MVA save.',save:'Save answers',saved:'Answers recorded. Check the app’s save status.'
 },
 fr:{
  intro:['Il est irréaliste de penser que le vapotage contrôlé suffira à mieux faire face à la vie. C’est même l’inverse :','Plus tes difficultés persistent malgré la réduction de ta consommation, plus tu risques de vapoter davantage pour retrouver les effets qui te sont familiers.','Trouver une solution adaptée aux difficultés prend souvent du temps, notamment pour reconnaître que la situation ne peut plus continuer ainsi. Les solutions simples sont particulièrement difficiles à trouver lorsque les problèmes se sont installés durablement.','Le fait d’avoir entrepris de modifier ta consommation montre que tu as mobilisé de l’énergie pour améliorer ta situation de vie. Profite de cette occasion pour apporter les changements nécessaires !'],
  ideas:'Idées pour faire face aux difficultés',main:'Comment je souhaite faire face à ma plus grande difficulté',pending:'Tableau à venir',ways:'Moyens de réduire les sources de stress',
  areas:['Santé','Logement','Travail','Situation financière','Situation juridique','Bien-être psychique','Situation sociale'],custom:'Mon propre domaine de vie',name:'Nom du domaine de vie',burden:'Qu’est-ce qui me pèse ?',change:'Changement souhaité ?',yes:'Oui',no:'Non',columns:['Que faire ?','Qui peut aider ?','La première étape'],
  privacy:'Tes réponses sont facultatives et enregistrées uniquement dans ta sauvegarde MVA privée.',save:'Enregistrer les réponses',saved:'Réponses prises en compte. Vérifie le statut de sauvegarde de l’application.'
 }
};
const copy=lang=>copies[lang]||copies.de;
const value=v=>typeof v==='string'?v:'';
const esc=v=>value(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const choice=v=>v==='yes'||v==='no'?v:'';
function render(saved={},lang='de'){
 const c=copy(lang);
 const field=(key,v,rows,label)=>'<textarea class="field" rows="'+rows+'" maxlength="10000" data-cv10-field="'+key+'" aria-label="'+esc(label)+'">'+esc(v)+'</textarea>';
 const areas=keys.map((key,i)=>{
  const area=saved?.areas?.[key],custom=i>=c.areas.length,title=custom?c.custom+' '+(i-c.areas.length+1):c.areas[i];
  const options=['yes','no'].map(k=>'<label class="cv10-choice"><input type="checkbox" data-cv10-choice="'+key+'" value="'+k+'"'+(choice(area?.change)===k?' checked':'')+'><span>'+esc(c[k])+'</span></label>').join('');
  const table='<table class="cv10-plan"><thead><tr>'+c.columns.map(label=>'<th scope="col">'+esc(label)+'</th>').join('')+'</tr></thead><tbody>'+Array.from({length:3},(_,r)=>'<tr>'+columns.map((col,j)=>'<td>'+field(key+'-row-'+r+'-'+col,area?.rows?.[r]?.[col],3,title+' – '+c.columns[j]+' ('+(r+1)+')')+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  return '<section class="cv10-area" data-cv10-area="'+key+'"><h3>'+esc(title)+'</h3>'+(custom?'<label class="cv10-field"><span>'+esc(c.name)+'</span><input type="text" class="field" maxlength="160" data-cv10-field="'+key+'-name" value="'+esc(area?.name)+'"></label>':'')+'<div class="cv10-top"><label class="cv10-field"><span>'+esc(c.burden)+'</span>'+field(key+'-burden',area?.burden,4,title+' – '+c.burden)+'</label><fieldset class="cv10-change"><legend>'+esc(c.change)+'</legend>'+options+'</fieldset></div>'+table+'</section>';
 }).join('');
 return '<section id="cv10-step" class="card cv-step-card cv10-step"><div>'+c.intro.map(p=>'<p>'+esc(p)+'</p>').join('')+'</div><p class="muted cv10-privacy">'+esc(c.privacy)+'</p><section class="cv10-section"><h2>'+esc(c.ideas)+'</h2>'+field('ideas',saved?.ideas,12,c.ideas)+'</section><section class="cv10-section"><h2>'+esc(c.main)+'</h2><p class="muted">'+esc(c.pending)+'</p></section><section class="cv10-section"><h2>'+esc(c.ways)+'</h2>'+areas+'</section><div class="row cv10-actions"><button type="button" class="btn primary" id="cv10-save">'+esc(c.save)+'</button></div></section>';
}
function collect(section){
 const field=key=>value(section.querySelector('[data-cv10-field="'+key+'"]')?.value);
 return {ideas:field('ideas'),areas:Object.fromEntries(keys.map((key,i)=>[key,{...(i>=7?{name:field(key+'-name')}:{}),burden:field(key+'-burden'),change:choice(section.querySelector('[data-cv10-choice="'+key+'"]:checked')?.value),rows:Array.from({length:3},(_,r)=>Object.fromEntries(columns.map(col=>[col,field(key+'-row-'+r+'-'+col)])))}]))};
}
function bind(container,{lang='de',onSave,notify=()=>{}}={}){
 const section=container.querySelector('#cv10-step');if(!section)return;
 section.querySelectorAll('[data-cv10-choice]').forEach(box=>box.addEventListener('change',()=>{
  if(box.checked)section.querySelectorAll('[data-cv10-choice="'+box.dataset.cv10Choice+'"]').forEach(other=>{if(other!==box)other.checked=false;});
 }));
 section.querySelector('#cv10-save').addEventListener('click',()=>{onSave(collect(section));notify(copy(lang).saved);});
}
root.MVAControlledVapingStep10=Object.freeze({render,collect,bind});
})(window);

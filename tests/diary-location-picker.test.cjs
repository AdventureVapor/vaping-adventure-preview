const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(__dirname+'/../app.js','utf8');
const form=source.slice(source.indexOf('function previousDiaryLocations('),source.indexOf('\nfunction strains(v)'));
const esc=source.split('\n').find(l=>l.startsWith('const $=s=>document.querySelector(s), esc='));
const run=new Function(esc+'\n'+`
let db={entries:[{id:'one',location:'Daheim'},{id:'two',location:'  DAHEIM  '},{location:'Arbeit'},{location:'Zug'},{location:'Café'},{location:'Cafe\\u0301'},{location:'  '},{location:'<img src=x onerror=alert(1)>'},{location:null}],devices:[],strains:[],game:{xp:0}};
let storageMode='local',diaryCurrentPage=1,save,markup='',fields={};
const window={MVA_LOCALES:{getLanguage:()=> 'de'}};
const names={vaporizer:'Vaporizer'},localeText=x=>x,selectDevice=()=>'',id=()=>String(Math.random()),now=()=> '2026-12-25',orderedCategoryEntries=x=>x,isCategoryEnabled=()=>true,strainLabel=(x)=>x,strainMatches=()=>false,put=()=>{},render=()=>{},toast=()=>{};
const document={querySelector:s=>fields[s]||null};
function openModal(title,content,label,fn){
 markup=content;save=fn;fields={};
 for(const m of content.matchAll(/id="([^"]+)"/g))fields['#'+m[1]]={value:'',checked:false,style:{},handlers:{},addEventListener(e,fn){this.handlers[e]=fn}};
 fields['#modal-root']={querySelectorAll:()=>[]};
 for(const m of content.matchAll(/<input[^>]*id="([^"]+)"[^>]*>/g))fields['#'+m[1]].value=m[0].match(/value="([^"]*)"/)?.[1]||'';
 fields['#f-cat'].value='vaporizer';
}
`+form+`
return {places:(...args)=>previousDiaryLocations(...args),picker:(...args)=>diaryLocationPicker(...args),open:entryForm,get fields(){return fields},get markup(){return markup},get db(){return db},set db(value){db=value},lang(value){window.MVA_LOCALES.getLanguage=()=>value},save:()=>save()}
`)();
(async()=>{
 const items=run.db.entries,old=JSON.stringify(items);
 assert.deepEqual(run.places(items),['<img src=x onerror=alert(1)>','Arbeit','Café','Daheim','Zug']);
 assert.equal(JSON.stringify(items),old);
 assert.ok(run.picker(items,'de').includes('&lt;img src=x onerror=alert(1)&gt;'));
 assert.ok(!run.picker(items,'de').includes('<img'));
 run.open();
 assert.equal(run.fields['#f-location'].value,'');
 const select=run.fields['#f-location-history'];
 select.value='Daheim';select.handlers.change();
 assert.equal(run.fields['#f-location'].value,'Daheim');
 assert.equal(select.value,'');
 run.fields['#f-location'].value='Neuer Ort';
 await run.save();
 run.open();
 assert.ok(run.markup.includes('<option value="Neuer Ort">Neuer Ort</option>'));
 run.open(run.db.entries.find(e=>e.location==='Daheim'));
 assert.equal(run.fields['#f-location'].value,'Daheim');
 run.db={entries:[{location:'Nur Cloud'}],devices:[],strains:[],game:{xp:0}};
 run.lang('en');run.open();
 assert.ok(run.markup.includes('Choose a previous location'));assert.ok(run.markup.includes('Nur Cloud'));assert.ok(!run.markup.includes('Daheim'));
 run.lang('fr');run.open();assert.ok(run.markup.includes('Choisir un lieu précédent'));
 run.db.entries=[];run.open();assert.equal(run.fields['#f-location-history'],undefined);assert.ok(run.fields['#f-location']);
 console.log('PASS: actual entryForm model: deduplication, whitespace, Unicode, escaping, selection, free entry, save/reopen, edit, separate active saves, languages, empty history');
})().catch(err=>{console.error(err);process.exit(1)});

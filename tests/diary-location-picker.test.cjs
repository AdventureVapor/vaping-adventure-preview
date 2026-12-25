const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(__dirname+'/../app.js','utf8');
const form=source.slice(source.indexOf('function diaryLocationKey('),source.indexOf('\nfunction strains(v)'));
const esc=source.split('\n').find(l=>l.startsWith('const $=s=>document.querySelector(s), esc='));
const run=new Function(esc+'\n'+`
let db={entries:[{id:'one',location:'Daheim'},{id:'two',location:'  DAHEIM  '},{location:'Arbeit'},{location:'Arbeitszimmer'},{location:'Zug'},{location:'Café'},{location:'Cafe\\u0301'},{location:'  '},{location:'<img src=x onerror=alert(1)>'},{location:null}],devices:[],strains:[],game:{xp:0}};
let storageMode='local',diaryCurrentPage=1,save,markup='',fields={};
const window={MVA_LOCALES:{getLanguage:()=> 'de'}};
const names={vaporizer:'Vaporizer'},localeText=x=>x,selectDevice=()=>'',id=()=>String(Math.random()),now=()=> '2026-12-25',orderedCategoryEntries=x=>x,isCategoryEnabled=()=>true,strainLabel=(x)=>x,strainMatches=()=>false,put=()=>{},render=()=>{},toast=()=>{};
const document={querySelector:s=>fields[s]||null,activeElement:null};
function element(){return {value:'',checked:false,hidden:false,style:{},handlers:{},attrs:{},options:[],addEventListener(e,fn){this.handlers[e]=fn},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},contains(n){return n===this||this.options.includes(n)},querySelectorAll(){return this.options},querySelector(s){return this.options.find(o=>'#'+o.id===s)},set innerHTML(html){this.html=html;this.options=[...html.matchAll(/data-location-index="(\\d+)"[^>]*>([^<]*)<\\/button>/g)].map(m=>({id:'f-location-option-'+m[1],dataset:{locationIndex:m[1]},text:m[2],attrs:{},setAttribute(k,v){this.attrs[k]=v},closest(){return this}}))},get innerHTML(){return this.html||''}}}
function openModal(title,content,label,fn){
 markup=content;save=fn;fields={};
 for(const m of content.matchAll(/id="([^"]+)"/g))fields['#'+m[1]]=element();
 fields['#modal-root']={querySelectorAll:()=>[]};
 for(const m of content.matchAll(/<input[^>]*id="([^"]+)"[^>]*>/g))fields['#'+m[1]].value=m[0].match(/value="([^"]*)"/)?.[1]||'';
 fields['#f-cat'].value='vaporizer';fields['#f-location-history'].hidden=true;fields['#f-location'].attrs['aria-expanded']='false';
}
`+form+`
return {places:(...args)=>previousDiaryLocations(...args),open:entryForm,get fields(){return fields},get markup(){return markup},get db(){return db},set db(value){db=value},lang(value){window.MVA_LOCALES.getLanguage=()=>value},save:()=>save(),document}
`)();
(async()=>{
 const items=run.db.entries,old=JSON.stringify(items);
 assert.deepEqual(run.places(items),['<img src=x onerror=alert(1)>','Arbeit','Arbeitszimmer','Café','Daheim','Zug']);
 assert.equal(JSON.stringify(items),old);
 run.open();
 let input=run.fields['#f-location'],list=run.fields['#f-location-history'];
 assert.equal(input.value,'');assert.equal(list.hidden,true);
 assert.match(run.markup,/id="f-location" autocomplete="off" role="combobox"/);
 assert.ok(!run.markup.includes('<select class="field" id="f-location-history"'));
 input.handlers.focus();assert.equal(list.hidden,false);assert.equal(list.options.length,6);
 assert.ok(list.innerHTML.includes('&lt;img src=x onerror=alert(1)&gt;'));assert.ok(!list.innerHTML.includes('<img'));
 input.value='arb';input.handlers.input();assert.deepEqual(list.options.map(x=>x.text),['Arbeit','Arbeitszimmer']);
 input.value='ARBEITS';input.handlers.input();assert.deepEqual(list.options.map(x=>x.text),['Arbeitszimmer']);
 input.value='Arb';input.handlers.input();
 input.handlers.keydown({key:'ArrowDown',preventDefault(){}});assert.equal(input.attrs['aria-activedescendant'],'f-location-option-0');
 input.handlers.keydown({key:'ArrowDown',preventDefault(){}});input.handlers.keydown({key:'Enter',preventDefault(){}});
 assert.equal(input.value,'Arbeitszimmer');assert.equal(list.hidden,true);
 input.value='';input.handlers.click();assert.equal(list.options.length,6);
 const daheim=list.options.find(x=>x.text==='Daheim');
 list.handlers.pointerdown({pointerType:'touch'});
 input.handlers.blur({relatedTarget:null});assert.equal(list.hidden,false);
 list.handlers.click({target:daheim});assert.equal(input.value,'Daheim');assert.equal(list.hidden,true);
 input.value='Neuer Ort';input.handlers.input();assert.equal(list.hidden,true);
 await run.save();run.open();
 input=run.fields['#f-location'];list=run.fields['#f-location-history'];input.handlers.click();
 assert.ok(list.options.some(x=>x.text==='Neuer Ort'));
 input.handlers.blur({relatedTarget:null});assert.equal(list.hidden,true);
 run.open(run.db.entries.find(e=>e.id==='one'));
 input=run.fields['#f-location'];list=run.fields['#f-location-history'];assert.equal(input.value,'Daheim');
 input.handlers.focus();assert.deepEqual(list.options.map(x=>x.text),['Daheim']);
 input.handlers.keydown({key:'Escape',preventDefault(){}});assert.equal(list.hidden,true);
 run.db={entries:[{location:'Nur Cloud'}],devices:[],strains:[],game:{xp:0}};
 input.handlers.click();assert.equal(list.hidden,true);
 run.lang('en');run.open();assert.ok(run.markup.includes('Previous locations'));
 input=run.fields['#f-location'];list=run.fields['#f-location-history'];input.handlers.focus();assert.deepEqual(list.options.map(x=>x.text),['Nur Cloud']);
 run.lang('fr');run.open();assert.ok(run.markup.includes('Lieux précédents'));
 run.db.entries=[];run.open();input=run.fields['#f-location'];list=run.fields['#f-location-history'];input.handlers.focus();assert.equal(list.hidden,true);
 assert.ok(run.fields['#f-location']);
 assert.ok(!source.includes('<p class="plant-credit">'));
 console.log('PASS: diary autocomplete: single input, deduplication, prefix, escaping, tap, keyboard, free input, save/reopen, edit, separate saves, DE/EN/FR, empty history; plant credit not rendered');
})().catch(err=>{console.error(err);process.exit(1)});

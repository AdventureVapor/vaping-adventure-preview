'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8'),app=read('app.js');
const order=['home','diary','learn','controlledVaping','community','forum','privateReports','strains','devices','quests','gallery','plantCatalog','guestbook','settings','backup','links','contact'];
class Element{
 constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.style={};this.attributes={};this.events={};this._text='';this.value='';}
 append(...nodes){for(const node of nodes)this.children.push(node)}
 replaceChildren(...nodes){this.children=[];this._text='';this.append(...nodes)}
 set textContent(value){this._text=String(value);this.children=[]}
 get textContent(){return this._text+this.children.map(x=>typeof x==='string'?x:x.textContent).join('')}
 setAttribute(k,v){this.attributes[k]=String(v)}
 addEventListener(k,fn){this.events[k]=fn}
 get childElementCount(){return this.children.length}
 contains(e){return this===e||this.children.some(c=>c.contains?.(e))}
 querySelectorAll(){return this.children.flatMap(c=>[c,...(c.querySelectorAll?.()||[])])}
 insertBefore(n,b){this.children.splice(this.children.indexOf(b),0,n)}
 focus(){}
}
const lang={getLanguage:()=> 'de'},document={createElement:tag=>new Element(tag)},ctx={document,window:{MVA_LOCALES:lang},console,Date,JSON};
vm.createContext(ctx);
const more=app.match(/function more\(v\)\{[^\n]+/)[0];
Object.assign(ctx,{localeText:k=>k,header:()=>'',bindGlobal(){},mvaCommunityMoreCard:()=>'<button class="more-link" data-page="community"></button>'});
vm.runInContext(more,ctx);const view={};ctx.more(view);
assert.deepEqual([...view.innerHTML.matchAll(/data-page="([^"]+)"/g)].map(m=>m[1]),order);
const linkSource=app.slice(app.indexOf('function linksPage(v)'),app.indexOf('function missionPage(v)'));
ctx.esc=x=>String(x);vm.runInContext(linkSource,ctx);ctx.linksPage(view);assert.ok(view.innerHTML.indexOf('vaping-adventure/info.html')<view.innerHTML.indexOf('hanfverband.de'));
const fields=new Map(),field=id=>{if(!fields.has(id))fields.set(id,{value:'',checked:false,style:{},addEventListener(){},querySelectorAll:()=>[]});return fields.get(id)};
Object.assign(ctx,{$:field,db:{entries:[],devices:[],strains:[],game:{xp:0}},id:()=>String(Math.random()),now:()=> '2026-12-26',names:{vaporizer:'Vaporizer',ecig:'E-cigarette'},orderedCategoryEntries:x=>x,isCategoryEnabled:()=>true,selectDevice:()=>'',strainLabel:(de)=>de,diaryLocationPicker:()=>'',bindDiaryLocationPicker(){},strainMatches:()=>true,storageMode:'local',put(){},render(){},toast(){},openModal(title,html,label,save){ctx.markup=html;ctx.save=save}});
vm.runInContext(app.match(/function entryForm\(e=\{\}\)\{[^\n]+/)[0],ctx);
(async()=>{
 for(const category of ['vaporizer','ecig'])for(const fill of ['medical','herbs']){
  fields.clear();field('#f-cat').value=category;field('#f-vaporizer-fill').value=fill;field('#f-date').value='2026-12-26';field('#f-water-filter').checked=true;
  ctx.entryForm({category,vaporizerFill:fill,waterFilter:true});
  assert.equal(field('#f-water-filter-row').style.display,category==='vaporizer'?'':'none');
  assert.equal(field('#f-water-filter').disabled,category!=='vaporizer');
  assert.equal(/id="f-water-filter"[^>]+checked/.test(ctx.markup),category==='vaporizer');
  await ctx.save();
  assert.equal(ctx.db.entries[0].waterFilter,category==='vaporizer'?true:undefined);
 }
 fields.clear();field('#f-cat').value='vaporizer';field('#f-date').value='2026-12-26';field('#f-vaporizer-fill').value='herbs';
 ctx.entryForm();await ctx.save();assert.equal(ctx.db.entries[0].waterFilter,false);
 ctx.Blob=Blob;ctx.download=(b)=>ctx.csv=b;vm.runInContext(app.match(/function csvExport\(\)\{[^\n]+/)[0],ctx);ctx.csvExport();const csv=await ctx.csv.text();assert.ok(csv.includes('Mit Wasserfilter'));assert.ok(csv.includes(';"1"'));
 for(const f of ['published-reports.js','private-reports.js'])vm.runInContext(read(f),ctx);
 const publicRows=Array.from({length:12},(_,i)=>({id:String(i),revision:1,category:'vaporizer',title:'Public '+i,body:'Fictional content',author:'QA',status:'published',published_at:'2026-12-'+String(i+1).padStart(2,'0'),mine:true}));
 const pending={...publicRows[0],id:'pending',title:'Pending only',status:'pending'};
 const privateRow={id:'private',date:'2026-12-26',title:'Private original',body:'Private only',category:'general',createdAt:'2026-12-26',updatedAt:'2026-12-26'};
 let actions=[];const root=new Element('div');
 const publication={rpc:async(action)=>{actions.push(action);return action==='status'?{role:'member',nickname:'QA'}:action==='list'?[...publicRows,pending]:action==='mine'?[pending]:[];}};
 ctx.window.MVAPrivateReports.mount(root,{lang:'de',mode:'cloud',overview:true,read:()=>[privateRow],publication,isCurrent:()=>true});
 await new Promise(resolve=>setImmediate(resolve));
 const host=root.children[0],latest=host.children[2],own=host.children.at(-1),texts=latest.textContent;
 assert.equal(latest.children[0].textContent,'Neueste öffentliche Erfahrungsberichte');
 assert.equal(own.children[0].textContent,'Meine veröffentlichten Berichte');
 assert.ok(host.textContent.includes('Meine privaten Berichte')&&host.textContent.includes('Private original'));
 assert.ok(own.textContent.includes('Pending only'));assert.ok(!texts.includes('Pending only')&&!texts.includes('Private original'));
 const table=latest.querySelectorAll().find(x=>x.tagName==='table');assert.ok(table);
 const [thead,tbody]=table.children;assert.equal(thead.children[0].children.length,4);assert.equal(tbody.children.length,10);
 assert.equal(tbody.children[0].children[0].children[0].children[0].textContent,'Public 11');
 assert.deepEqual(tbody.children.map(tr=>tr.children[0].children[0].children[0].textContent),Array.from({length:10},(_,i)=>'Public '+(11-i)));
 assert.deepEqual(actions,['status','list','mine']);
 const guest=new Element('div');ctx.window.MVAPrivateReports.mount(guest,{lang:'de',mode:'local',overview:true,read:()=>[],isCurrent:()=>true});assert.ok(guest.textContent.includes('Melde dich mit einem bestätigten Cloud-Konto an'));
 console.log('PASS: More order, Info link, category-specific water filter, edit checkbox, save, CSV, latest 10 approved reports, own pending list, local privacy gate.');
})().catch(err=>{console.error(err);process.exit(1)});

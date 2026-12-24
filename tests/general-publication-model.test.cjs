'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8');
class Node{
 constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.events={};this.disabled=false;this.checked=false;this.value='';this._text='';}
 set textContent(t){this._text=String(t);this.children=[];}
 get textContent(){return this._text+this.children.map(c=>c.textContent).join('');}
 get childElementCount(){return this.children.length}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this._text='';this.children=nodes}
 insertBefore(node,ref){this.children.splice(this.children.indexOf(ref),0,node)}
 contains(n){return this===n||this.children.some(c=>c.contains(n))}
 setAttribute(){}
 focus(){}
 addEventListener(name,fn){(this.events[name]||=[]).push(fn)}
 async fire(name){for(const fn of this.events[name]||[])await fn({preventDefault(){}})}
 querySelectorAll(q){return walk(this).filter(e=>q.split(',').includes(e.tagName))}
}
function walk(n){return [n,...n.children.flatMap(walk)]}
(async()=>{
 const root=new Node('div'),calls=[],original={id:'private-id',date:'2026-12-24',title:'Private original title',body:'PRIVATE ORIGINAL - only the edited copy may be transmitted.',category:'heater',createdAt:'2026-12-24',updatedAt:'2026-12-24'};
 let valid=true,listRows=[],failList=false;const c={location:{origin:'https://adventurevapor.github.io',pathname:'/vaping-adventure-preview/'},MVA_CLOUD:{url:'https://ujdygsdljidczyfkudox.supabase.co'},document:{createElement:t=>new Node(t)},crypto:{randomUUID:()=> 'synthetic-id'},confirm:()=>true};c.window=c;vm.createContext(c);
 vm.runInContext(read('publication-reports.js').replace(/const releaseReady=(?:true|false);/,'const releaseReady=true;'),c);
 vm.runInContext(read('private-reports.js'),c);vm.runInContext(read('published-reports.js'),c);
 const session={userId:'synthetic',token:'fake',communityConfirmed:true},ctx={isCurrent:()=>valid,session,request:async(a,p)=>{
  calls.push({a,p});if(a==='status')return {role:'member',nickname:'QA-Author'};if(a==='submit_copy')return {id:p.id,status:'pending'};
  if(a==='list'){if(failList)throw Error('MVA_REPORTS_ACCESS_REQUIRED');return listRows;}if(a==='mine')return [];throw Error('unexpected');}};
 assert.equal(c.MVAReportPublication.connect({...ctx,mode:'local'}),null);assert.equal(c.MVAReportPublication.connect({...ctx,mode:'cloud',session:{...session,communityConfirmed:false}}),null);
 // A restored/older session object without the client confirmation flag is never
 // allowed to send data before the server has positively verified status.
 const unknown={userId:'synthetic',token:'fake'};
 let gateCalls=[],serverAllows=false;
 const restored=c.MVAReportPublication.connect({mode:'cloud',session:unknown,isCurrent:()=>valid,request:async(a,p)=>{gateCalls.push(a);if(!serverAllows)throw Error('MVA_REPORTS_ACCESS_REQUIRED');return a==='status'?{role:'member',nickname:'QA-Author'}:[];}});
 assert(restored);await assert.rejects(restored.rpc('mine'));assert.deepEqual(gateCalls,[]);
 await assert.rejects(restored.rpc('status'));await assert.rejects(restored.rpc('mine'));assert.deepEqual(gateCalls,['status']);
 serverAllows=true;await restored.rpc('status');await restored.rpc('mine');assert.deepEqual(gateCalls,['status','status','mine']);
 c.location.pathname='/vaping-adventure/';assert.equal(c.MVAReportPublication.connect({...ctx,mode:'cloud'}),null);c.location.pathname='/vaping-adventure-preview/';
 const publication=c.MVAReportPublication.connect({...ctx,mode:'cloud'});
 await assert.rejects(publication.rpc('mine'));assert.deepEqual(calls,[]);
 const fallback=new Node('div');
 c.MVAPrivateReports.mount(fallback,{lang:'de',mode:'local',isCurrent:()=>valid,read:()=>[JSON.parse(JSON.stringify(original))],commit:()=>{throw Error('private write')}});
 await walk(fallback).find(e=>e.tagName==='button'&&e.textContent==='Veröffentlichung vorbereiten').fire('click');
 assert(fallback.textContent.includes('Im lokalen Modus bleibt der Bericht privat.'));
 assert(!fallback.textContent.includes('Geschützter Testbereich'));
 assert(!walk(fallback).some(e=>e.href==='reports-staging/'));
 assert.deepEqual(calls,[]);
 c.MVAPrivateReports.mount(root,{lang:'de',mode:'cloud',isCurrent:()=>valid,read:()=>[JSON.parse(JSON.stringify(original))],commit:()=>{throw Error('private write')},publication});
 const find=(tag,txt)=>walk(root).find(e=>e.tagName===tag&&e.textContent===txt);
 const button=txt=>find('button',txt);
 const field=txt=>walk(root).find(e=>e.tagName==='label'&&e.children[0]?.textContent===txt).children[1];
 await button('Veröffentlichung vorbereiten').fire('click');await Promise.resolve();await Promise.resolve();
 const title=field('Titel der Kopie'),body=field('Text der Kopie'),ack=walk(root).find(e=>e.tagName==='input'&&e.type==='checkbox');
 title.value='Public test copy';await title.fire('input');body.value='This fictional example is an intentionally separate publication copy.';await body.fire('input');
 ack.checked=true;await ack.fire('change');title.value='Edited public test copy';await title.fire('input');assert.equal(ack.checked,false);
 assert.equal(button('Zur Moderation einreichen').disabled,true);assert.deepEqual(calls.map(x=>x.a),['status']);
 ack.checked=true;await ack.fire('change');await button('Zur Moderation einreichen').fire('click');
 assert(root.textContent.includes('Kopie zur Moderation eingereicht.'));
 const p=calls[1].p;assert.deepEqual(Object.keys(p).sort(),['body','category','consent','id','nickname','title'].sort());
 assert.equal(p.title,'Edited public test copy');assert.equal(p.category,'heated');assert.equal(p.nickname,'QA-Author');
 assert.equal(original.title,'Private original title');assert(!JSON.stringify(calls).includes('PRIVATE ORIGINAL'));assert(!JSON.stringify(calls).includes('private-id'));
 await button('Veröffentlichte Berichte').fire('click');await new Promise(r=>setImmediate(r));
 assert(root.textContent.includes('Keine passenden Erfahrungsberichte vorhanden.'));assert.equal(button('Moderation'),undefined);assert.equal(calls.at(-1).a,'list');
 listRows=[{id:'00000000-0000-4000-8000-000000000001',revision:1,category:'vaporizer',title:'Synthetic public copy',body:'Synthetic content only.',author:'QA-Other',status:'published',rating_count:0,mine:false}];
 await button('Aktualisieren').fire('click');await new Promise(r=>setImmediate(r));
 assert(root.textContent.includes('Synthetic public copy'));
 failList=true;await button('Aktualisieren').fire('click');await new Promise(r=>setImmediate(r));
 assert(root.textContent.includes('Änderung nicht bestätigt oder Bericht nicht mehr aktuell. Bitte aktualisieren.'));
 assert(!root.textContent.includes('Synthetic public copy'));
 valid=false;await assert.rejects(publication.rpc('mine'));
 // Exercise the real app page adapter, not only an independently mounted component.
 const app=read('app.js'),start=app.indexOf('function privateReportsPage(v){'),end=app.indexOf('\nfunction legalPage(v)',start);
 assert(start>=0&&end>start);
 const actualSession={userId:'synthetic',token:'fake'},blocked=new WeakMap(),appCtx={window:{MVAPrivateReports:{mount:(_v,opts)=>appCtx.mounted=opts},MVAReportPublication:c.MVAReportPublication},db:{settings:{}},storageMode:'cloud',cloudSession:actualSession,cloudKey:{},page:'privateReports',mvaCommunityExit:null,cloudLoginPending:false,mvaCommunityBlockedSessions:blocked,cloudFetch:async()=>({role:'member',nickname:'QA-Author'}),now:()=> '2026-12-24',id:()=> 'test'};
 vm.createContext(appCtx);vm.runInContext(app.slice(start,end),appCtx);appCtx.privateReportsPage({});
 assert(appCtx.mounted.publication);await appCtx.mounted.publication.rpc('status');
 blocked.set(actualSession,true);await assert.rejects(appCtx.mounted.publication.rpc('status'));
 appCtx.privateReportsPage({});assert.equal(appCtx.mounted.publication,null);
 blocked.delete(actualSession);appCtx.cloudLoginPending=true;appCtx.privateReportsPage({});assert.equal(appCtx.mounted.publication,null);
 appCtx.cloudLoginPending=false;appCtx.privateReportsPage({});assert(appCtx.mounted.publication);
 console.log('Simulated DOM: consent reset, exact copy, private original unchanged, local/unconfirmed gate, listing, moderator visibility and stale list clearing, server status handshake and local fallback passed');
})().catch(e=>{console.error(e);process.exit(1)});
/* Exercise the actual Preview JSON import functions with synthetic portable
 * snapshots decrypted from a genuine double-export test pair. Simulated file
 * and storage adapters only: no browser/database/cloud writes. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {makePortableFixtures}=require('./cloud-offline-recovery.test.cjs');
const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'app.js'),'utf8');
const range=(start,end)=>{const a=source.indexOf(start),b=source.indexOf(end,a);assert.ok(a>=0&&b>a);return source.slice(a,b)};
const clone=x=>JSON.parse(JSON.stringify(x));
const initial={entries:[{id:'original',date:'2026-12-24',time:'09:00',category:'vaporizer'}],devices:[{name:'original',category:'vaporizer'}],strains:[],photos:[],game:{xp:2,coins:0,quests:[],courses:{}}};
function harness(){
 let stored=clone(initial),pending,confirmations=0,failSave=false,accept=true,downloads=[],messages=[],cloudCalls=0,saveCalls=0;
 const cloud=()=>{cloudCalls++;throw Error('No cloud access permitted')};
 class Reader{readAsText(file){this.result=file.text;pending=this.onload()}}
 const c={window:{},Blob,FileReader:Reader,db:clone(initial),localDb:clone(initial),storageMode:'local',names:{vaporizer:'Vaporizer'},
  emptyDb:()=>({entries:[],devices:[],strains:[],photos:[],game:{xp:0,coins:0,quests:[],courses:{}}}),localeText:k=>k,
  confirm:()=>{confirmations++;return accept},download:(b,n)=>downloads.push({b,n}),
  saveLocalSnapshot:async x=>{saveCalls++;if(failSave)throw Error('fixture commit failed');stored=clone(x)},
  cloudWrite:cloud,flushCloudSave:cloud,mediaToPortableDataUrl:cloud,render:()=>{},toast:m=>messages.push(m),
  console:{error:()=>{}}
 };
 vm.runInNewContext(fs.readFileSync(path.join(root,'private-reports.js'),'utf8'),c);
 vm.runInNewContext([source.match(/function isCloudMediaReference.*$/m)[0],
  range('async function createPortableBackupSnapshot','async function cloudAuth'),
  range('function canonicalCloudValue','async function openPreviewCloudRuntime'),
  range('function normalizeBackupDeviceNames','function parseCsv(')].join('\n'),c);
 return {c,initial:clone(initial),get:()=>({stored:clone(stored),db:clone(c.db),confirmations,downloads,messages,cloudCalls,saveCalls}),
  accept:v=>accept=v,fail:v=>failSave=v,
  async import(input){const event={target:{files:[{text:typeof input==='string'?input:JSON.stringify(input)}],value:'fixture'}};c.importJson(event);await pending;assert.equal(event.target.value,'');return this.get()}
 };
}
function equalSnapshot(actual,expected){
 const p=expected.photos||expected.Fotos;
 assert.deepEqual(actual.entries,expected.entries);assert.deepEqual(actual.devices,expected.devices);
 assert.deepEqual(actual.strains,expected.strains);assert.deepEqual(actual.photos,p);assert.deepEqual(actual.game,expected.game);
 assert.ok(!Object.hasOwn(actual,'Fotos'));
 if(expected.settings)assert.deepEqual(actual.settings,expected.settings);
 if(expected.controlledVaping)assert.deepEqual(actual.controlledVaping,expected.controlledVaping);
}
(async()=>{
 const f=await makePortableFixtures();
 const h=harness();
 let r=await h.import(f.groups);equalSnapshot(r.stored,f.groups);assert.deepEqual(r.db,r.stored);
 assert.equal(r.saveCalls,1);assert.equal(r.downloads[0].n,'my-vaping-adventure-before-restore.json');assert.deepEqual(JSON.parse(await r.downloads[0].b.text()),initial);
 r=await h.import(f.legacy);equalSnapshot(r.stored,f.legacy);assert.deepEqual(r.db,r.stored);
 assert.deepEqual(JSON.parse(await r.downloads[1].b.text()),f.groups);
 // Both alias fields may coexist only if they mean exactly the same photo list.
 const both={...f.legacy,photos:clone(f.legacy.Fotos)};r=await h.import(both);equalSnapshot(r.stored,f.legacy);
 const before=clone(r.stored),saveCalls=r.saveCalls,confirms=r.confirmations,downloadCount=r.downloads.length;
 r=await h.import({...both,photos:[]});assert.deepEqual(r.stored,before);assert.equal(r.saveCalls,saveCalls);assert.equal(r.confirmations,confirms);assert.equal(r.downloads.length,downloadCount);
 r=await h.import({...f.legacy,Fotos:'invalid'});assert.deepEqual(r.stored,before);assert.equal(r.saveCalls,saveCalls);
 r=await h.import(f.encryptedPackage);assert.deepEqual(r.stored,before);assert.equal(r.saveCalls,saveCalls);
 h.accept(false);r=await h.import(f.groups);assert.deepEqual(r.stored,before);assert.equal(r.saveCalls,saveCalls);assert.equal(r.downloads.length,downloadCount);
 h.accept(true);h.fail(true);r=await h.import(f.groups);assert.deepEqual(r.stored,before);assert.deepEqual(r.db,before);
 assert.equal(r.cloudCalls,0);
 // A current backup with the legacy alias must materialize it rather than lose it.
 const portable=clone(await h.c.createPortableBackupSnapshot(JSON.stringify(f.legacy)));equalSnapshot(portable,f.legacy);
 await assert.rejects(h.c.createPortableBackupSnapshot(JSON.stringify({...both,photos:[]})));
 console.log('PASS actual import functions in isolated model: grouped/legacy/identical aliases, conflict and malformed alias, encrypted envelope rejection, cancel, storage failure, safety backup, 0 cloud calls');
})().catch(err=>{console.error(err);process.exitCode=1});

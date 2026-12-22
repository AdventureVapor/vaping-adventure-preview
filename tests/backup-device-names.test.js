const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const source=fs.readFileSync('app.js','utf8');
const ctx={window:{}};
vm.runInNewContext(fs.readFileSync('private-reports.js','utf8'),ctx);
vm.runInNewContext([source.match(/function isCloudMediaReference.*$/m)[0],
 source.slice(source.indexOf('async function createPortableBackupSnapshot'),source.indexOf('async function cloudAuth')),
 source.slice(source.indexOf('function normalizeBackupDeviceNames'),source.indexOf('function importJson('))].join('\n'),ctx);
async function run(original){
 const input=JSON.stringify(original);
 const copy=JSON.parse(input);
 assert.equal(ctx.validBackup(copy),false);
 assert.ok(ctx.normalizeBackupDeviceNames(copy)>0);
 assert.equal(ctx.normalizeBackupDeviceNames(copy),0);
 assert.ok(ctx.validBackup(copy));
 const restored=await ctx.materializeBackupMedia(copy);
 assert.ok(ctx.validBackup(restored));
 assert.equal(JSON.stringify(restored),JSON.stringify(await ctx.createPortableBackupSnapshot(input)));
 assert.equal(JSON.stringify(original),input);
 return JSON.parse(JSON.stringify(restored));
}
(async()=>{
 const sample={entries:[{device:''}],devices:[{name:' ',photo:'photo',manualData:'pdf'},'unbenanntes gerät 1','']};
 const out=await run(sample);
 assert.deepEqual(out,{entries:sample.entries,devices:[{name:'Unbenanntes Gerät 1 (2)',photo:'photo',manualData:'pdf'},sample.devices[1],'Unbenanntes Gerät 3']});
 for(const bad of [{},{name:42},{name:'',photo:42},null,JSON.parse('{"name":"","__proto__":{}}')]){
  const data={entries:[],devices:[bad]};
  ctx.normalizeBackupDeviceNames(data);
  assert.equal(ctx.validBackup(data),false);
 }
 console.log('Backup regression passed');
})();
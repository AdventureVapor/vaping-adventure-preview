/* Regression for explicit transition refusals; fake HTTP and synthetic encrypted groups only. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=process.argv[2]||path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'cloud-data.js'),'utf8');
const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
global.window={};
vm.runInThisContext(source);
const {create,types,transitionStop}=window.MVAEncryptedData;
const busy=()=>Object.assign(Error('MVA_CLOUD_TRANSITION_BUSY'),{code:'55P03'});
async function run(){
 for(const value of [busy(),Error('MVA_LEGACY_WRITE_BLOCKED'),Error('MVA_PREVIEW_RUNTIME_DISABLED'),Error('wrapped',{cause:busy()})])assert.ok(transitionStop(value)?.mvaTransitionStop);
 assert.equal(transitionStop(TypeError('Load failed')),null);
 const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 const rows=new Map();let writes=0,reads=0,mode='ok',retry=0,recovery=[];
 const request=async(url,options)=>{
   if(!options){reads++;const t=new URL('https://fixture.invalid'+url).searchParams.get('data_type').slice(3);return rows.has(t)?[rows.get(t)]:[];}
   writes++;
   if(mode==='busy')throw busy();
   if(mode==='network'){mode='ok';throw TypeError('Load failed');}
   const data=JSON.parse(options.body),items=data.p_groups||[data];
   for(const item of items)rows.set(item.p_data_type,{data_type:item.p_data_type,payload:item.p_payload,revision:item.p_expected_revision+1});
   return data.p_groups?items.map(item=>({data_type:item.p_data_type,revision:item.p_expected_revision+1})):items[0].p_expected_revision+1;
 };
 const access=create({request,userId:'synthetic',key});
 for(const t of types)await access.write(t,[],0);
 window.MVACloudMigrationCodec={split:v=>v,join:records=>Object.fromEntries(types.map(t=>[t,records[t].data]))};
 const runtime=await access.openRuntime({saveRecovery:async(value)=>recovery.push(value),validateLegacy:async()=>{},onRetry:()=>retry++,retryDelays:[0,0]});
 const snapshot=Object.fromEntries(types.map(t=>[t,t==='entries'?[{id:'synthetic'}]:[]]));
 mode='busy';let before=writes;
 await assert.rejects(runtime.save(snapshot),e=>e.code==='MVA_CLOUD_TRANSITION_BUSY');
 assert.equal(writes,before+1);assert.equal(retry,0);assert.deepEqual(recovery,[snapshot]);assert.equal(rows.get('entries').revision,1);
 before=reads;await assert.rejects(runtime.save(snapshot),e=>e.code==='MVA_CLOUD_TRANSITION_BUSY');assert.equal(reads,before);
 await assert.rejects(runtime.assertCurrent(),e=>e.code==='MVA_CLOUD_TRANSITION_BUSY');
 before=reads;await assert.rejects(access.write('entries',snapshot.entries,1),e=>e.code==='MVA_CLOUD_TRANSITION_BUSY');assert.equal(reads,before);
 const recovered=await access.openRuntime({saveRecovery:async()=>{},onRetry:()=>retry++,retryDelays:[0]});
 mode='network';const result=await recovered.save(snapshot);assert.deepEqual(result.changed,['entries']);assert.equal(retry,1);assert.equal(rows.get('entries').revision,2);
 // Evaluate actual cloudWrite function with isolated app-state stubs.
 const fn=app.slice(app.indexOf('async function cloudWrite(){'),app.indexOf('function scheduleCloudSave(){'));
 for(const previewRuntime of [false,true]){
   let attempts=0,copies=0,status=[];
   const harness=Function('window','busy','onWrite','onCopy','onStatus','previewRuntime',`
     let diaryQA=false,qaRotationPending=false,cloudSession={previewRuntime,token:'fake',userId:'fixture'},cloudKey={},cloudSaveRevision=0,cloudSavedRevision=0,cloudWritePromise=null,cloudRecoveryWarningShown=false,db={entries:[1]},diaryTable='fixture';
     const cloudTransitionStops=new WeakMap(),cloudRuntime={save:async()=>{onWrite();throw busy()}};
     const setCloudStatus=onStatus,cloudRead=async()=>null,encryptCloud=async()=>({fixture:true}),saveCloudRecoveryCopy=async()=>onCopy(),cloudFetch=async()=>{onWrite();throw busy()};
     ${fn}
     return {save:cloudWrite,saved:()=>cloudSavedRevision,db:()=>db};
   `)(window,busy,()=>attempts++,()=>copies++,s=>status.push(s),previewRuntime);
   await assert.rejects(harness.save(),e=>e.code==='MVA_CLOUD_TRANSITION_BUSY');
   await assert.rejects(harness.save(),e=>e.code==='MVA_CLOUD_TRANSITION_BUSY');
   assert.equal(attempts,1);assert.equal(harness.saved(),0);assert.deepEqual(harness.db(),{entries:[1]});assert.ok(status.at(-1).includes('nicht bestätigt'));
   if(!previewRuntime)assert.equal(copies,1);
 }
 console.log('PASS: typed/wrapped errors, explicit busy without read-back/retry, recovery retained, blocked session, network retry preserved, both app save modes');
}
run().catch(e=>{console.error(e);process.exitCode=1;});

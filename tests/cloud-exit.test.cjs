const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync(require.resolve('../app.js'),'utf8');
function setup(save) {
  const ctx = {
    storageMode:'cloud', cloudSession:{previewRuntime:true}, cloudKey:{},
    cloudRuntime:{save}, cloudTransitionStops:new WeakMap(), diaryQA:false,
    cloudWritePromise:null, cloudSavedRevision:0, cloudSaveRevision:0,
    db:{entries:[1]}, localDb:{entries:[]}, cloudTimer:null, clearTimeout,
    window:{}, console:{error(){}}, messages:[], toast:m=>ctx.messages.push(m),
    setCloudStatus(){}, mvaCommunityExit:false, mvaCommunityBeginExit:()=>null,
    mvaCommunityFinishExit(){}, clearCloudMediaAccess(){}, $:()=>({setAttribute(){}}), render(){}
  };
  for (const name of ['cloudWrite','flushCloudSave','logoutProfile']) {
    const start=source.indexOf('async function '+name+'(');
    assert.ok(start>=0);
    vm.runInNewContext(source.slice(start,source.indexOf('\n}',start)+2),ctx);
  }
  return ctx;
}
for (const reason of ['Failed to fetch','Versionskonflikt']) test(reason,async()=>{
  const c=setup(async()=>{throw Error(reason)});
  await c.logoutProfile();
  assert.equal(c.storageMode,'cloud');
  assert.deepEqual(c.db.entries,[1]);
  assert.ok(c.messages[0].includes(reason));
});
for (const field of ['cloudKey','cloudSession']) test('missing '+field,async()=>{
  const c=setup(async()=>{});
  c[field]=null;
  await c.logoutProfile();
  assert.equal(c.storageMode,'cloud');
  assert.deepEqual(c.db.entries,[1]);
});
test('edit before debounce survives logout and is included on retry',async()=>{
  const writes=[];
  const c=setup(async snapshot=>{
    writes.push(snapshot.entries.join(','));
    if(writes.length===1)c.db.entries.push(2);
  });
  await c.logoutProfile();
  assert.equal(c.storageMode,'cloud');
  assert.deepEqual(c.db.entries,[1,2]);
  await c.logoutProfile();
  assert.deepEqual(writes,['1','1,2']);
  assert.equal(c.storageMode,'local');
  assert.equal(c.cloudSession,null);
  assert.deepEqual(c.db.entries,[]);
});

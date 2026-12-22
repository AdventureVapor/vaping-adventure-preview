const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('app.js','utf8');
const code=source.slice(source.indexOf('// Preview only. Keep acknowledgments'),source.indexOf('async function cloudLogin(signup)'));
assert.match(source,/await confirmAccountDocuments\(cloudSession\);\s*cloudPassword=password/);
let accept=false,fail=false,asked=[],writes=0;
const session={userId:'test'},metadata={mva_registration:{nickname:'test'}};
const ctx={window:{},cloudSession:session,cloudFetch:async(path,opts)=>{
 assert.equal(path,'/auth/v1/user');
 assert.equal(opts.session,session);
 if(opts.body){
  const {data}=JSON.parse(opts.body);
  assert.deepEqual(Object.keys(data),['mva_legal_v1']);
  writes++;
  if(!fail)Object.assign(metadata,data);
 }
 return {id:'test',user_metadata:metadata};
}};
vm.runInNewContext(code,ctx);
ctx.requestAccountConfirmations=async missing=>{asked=Array.from(missing,d=>d[0]);return accept};
const login=()=>ctx.confirmAccountDocuments(session);
(async()=>{
 await assert.rejects(login());
 assert.deepEqual(asked,['terms','privacy','dataSecurity']);
 assert.equal(writes,0);
 const terms={version:vm.runInNewContext('accountDocuments[0][2]',ctx),accepted:true,acceptedAt:'2026-12-20T00:00:00Z'};
 metadata.mva_registration.acknowledgments={terms};
 accept=true;
 await login();
 assert.deepEqual(asked,['privacy','dataSecurity']);
 assert.deepEqual(metadata.mva_legal_v1.terms,terms);
 asked=[];
 await login();
 assert.equal(writes,1);
 assert.deepEqual(asked,[]);
 metadata.mva_legal_v1.privacy.version='old';
 fail=true;
 await assert.rejects(login());
 assert.deepEqual(asked,['privacy']);
 ctx.requestAccountConfirmations=async()=>{ctx.cloudSession=null;return true};
 await assert.rejects(login());
 assert.equal(writes,2);
 console.log('Account confirmation checks passed');
})();
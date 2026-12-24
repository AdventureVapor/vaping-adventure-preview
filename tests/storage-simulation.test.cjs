// Offline only. Run each scenario in a fresh process with a mock Storage API.
const assert=require('node:assert/strict');
const scenario=process.argv[2];
if(!process.env.MVA_MOCK_CHILD){
 const test=require('node:test');
 const {spawnSync}=require('node:child_process');
 for(const [name,error] of Object.entries({
   normal:null, expired:/Foreign account/, malformed:/Foreign account/,
   unavailable:/Inconclusive foreign DELETE/, cleanup:/Cleanup not confirmed/,
   blockedB:/Medien-Cloud/, loginB:/Test login B rejected/
 }))test('Storage simulation: '+name,()=>{
   const r=spawnSync(process.execPath,[__filename,name],{encoding:'utf8',env:{MVA_MOCK_CHILD:'1'}});
   assert.equal(r.status,error?1:0,r.stderr);
   if(error)assert.match(r.stderr,error);
   assert.match(r.stdout,/mock empty/,r.stderr);
 });
 return;
}
const objects=new Map(),sessions=new Set();
Object.assign(process.env,{MVA_STORAGE_TEST:'1',MVA_TEST_API_KEY:'fake',MVA_TEST_A_EMAIL:'A',MVA_TEST_B_EMAIL:'B',MVA_TEST_A_PASSWORD:'fake',MVA_TEST_B_PASSWORD:'fake'});
global.fetch=async(url,o)=>{
 const path=new URL(url).pathname;
 if(path==='/auth/v1/token'){
   if(scenario==='loginB'&&sessions.size)return new Response(null,{status:401});
   const id=crypto.randomUUID();
   sessions.add(id);
   return Response.json({user:{id,app_metadata:{mva_community_staging:true}},access_token:id});
 }
 const id=o.headers.Authorization?.slice(7);
 if(path==='/auth/v1/logout'){sessions.delete(id);return new Response()}
 const second=[...sessions][1];
 const own=path.startsWith('/storage/v1/object/mva-private-media/'+id+'/');
 if(id===second&&own&&scenario==='blockedB'&&o.method==='POST')return new Response(null,{status:403});
 if(id===second&&!own){
   if(scenario==='expired')return new Response(null,{status:401});
   if(scenario==='malformed')return new Response(null,{status:400});
   if(scenario==='unavailable'&&o.method==='DELETE')return new Response(null,{status:503});
 }
 if(scenario==='cleanup'&&own&&o.method==='GET'&&!objects.has(path))return new Response(null,{status:403});
 if(!sessions.has(id)||!path.startsWith('/storage/v1/object/mva-private-media/'+id+'/'))return new Response(null,{status:403});
 if(o.method==='POST')objects.set(path,o.body);
 if(o.method==='DELETE')objects.delete(path);
 if(o.method==='GET')return objects.has(path)?new Response(objects.get(path)):new Response(null,{status:404});
 return new Response();
};
process.on('beforeExit',()=>{assert.equal(objects.size,0);assert.equal(sessions.size,0);console.log('mock empty')});
require('../review/cloud-release/storage-live-test.cjs');

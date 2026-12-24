/* Explicit opt-in real Storage integration test. Isolated MVA Migration Test ONLY.
 * Run from repo: MVA_STORAGE_TEST=1 MVA_TEST_API_KEY=... MVA_TEST_A_EMAIL=... MVA_TEST_A_PASSWORD=...
 * MVA_TEST_B_EMAIL=... MVA_TEST_B_PASSWORD=... node review/cloud-release/storage-live-test.cjs
 * Use two disposable invited QA accounts, never a personal or production account.
 * Credentials/tokens are never printed or persisted. Only randomized synthetic objects are touched.
 */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const BASE='https://gnnikcsnqhbuvfjowlmo.supabase.co',BUCKET='mva-private-media';
if(process.env.MVA_STORAGE_TEST!=='1')throw Error('Explicit MVA_STORAGE_TEST=1 required');
const apiKey=process.env.MVA_TEST_API_KEY;
if(!apiKey||apiKey.startsWith('sb_secret_'))throw Error('Supply only a test-project publishable or legacy anon key');
if(apiKey.includes('.')){let p;try{p=JSON.parse(Buffer.from(apiKey.split('.')[1],'base64url').toString())}catch{}if(p?.role!=='anon')throw Error('Legacy key must have anon role')}
global.window={};
vm.runInThisContext(fs.readFileSync(path.resolve(__dirname,'../../cloud-media.js'),'utf8'));
async function login(which){
 const email=process.env['MVA_TEST_'+which+'_EMAIL'],password=process.env['MVA_TEST_'+which+'_PASSWORD'];
 if(!email||!password)throw Error('Missing disposable test credentials '+which);
 const res=await fetch(BASE+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:apiKey,'Content-Type':'application/json'},body:JSON.stringify({email,password}),signal:AbortSignal.timeout(20000)});
 if(!res.ok)throw Error('Test login '+which+' rejected ('+res.status+')');
 const d=await res.json();
 if(d.user?.app_metadata?.mva_community_staging!==true||!d.user?.id||!d.access_token)throw Error('Test login '+which+' is not invited');
 return {id:d.user.id,token:d.access_token};
}
function raw(session,objectPath,options={}){
 const safe=objectPath.split('/').map(encodeURIComponent).join('/');
 return fetch(BASE+'/storage/v1/object/'+safe,{...options,signal:options.signal||AbortSignal.timeout(30000),headers:{apikey:apiKey,...(session?{Authorization:'Bearer '+session.token}:{}),...(options.headers||{})}});
}
const allowedDenial=res=>[400,401,403,404].includes(res.status);
const items=[['photo','image/png',Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aA1cAAAAASUVORK5CYII=','base64')],['device-photo','image/jpeg',Buffer.from([255,216,255,224,0,4,65,66,255,217])],['pdf','application/pdf',Buffer.from('%PDF-1.4\n%%EOF\n')]];
async function run(){
 const sessions=[];
 try{
 const A=await login('A');sessions.push(A);
 const B=await login('B');sessions.push(B);
 assert.notEqual(A.id,B.id);
 const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 const attempted=new Set();
 const media=window.MVAEncryptedMedia.create({url:BASE,apiKey,userId:A.id,key,request:(p,o)=>{if(o.method==='POST')attempted.add(p);return raw(A,p,o)}});
 try{
   for(const [kind,mime,bytes] of items){
     const ref=await media.uploadVerified(new Blob([bytes],{type:mime}),{kind,mime,name:'synthetic-'+kind});
     const p=ref.bucket+'/'+ref.path;
     const ownerRaw=await raw(A,p,{method:'GET'});assert.ok(ownerRaw.ok,'Owner cannot read encrypted object');
     const encrypted=Buffer.from(await ownerRaw.arrayBuffer());assert.equal(encrypted.length,bytes.length+16);assert.notDeepEqual(encrypted,bytes);
     assert.deepEqual(Buffer.from(await (await media.download(ref)).arrayBuffer()),bytes);
     assert.ok(allowedDenial(await raw(B,p,{method:'GET'})),'Foreign account could read ciphertext');
     assert.ok(allowedDenial(await raw(null,p,{method:'GET'})),'No-session request did not fail');
     // A foreign DELETE may return empty success depending on Storage API; read-back is decisive.
     await raw(B,p,{method:'DELETE'});assert.deepEqual(Buffer.from(await (await media.download(ref)).arrayBuffer()),bytes,'Foreign DELETE changed object');
     console.log('PASS '+kind+': owner byte equality, encrypted wire, foreign/no-session read denied, foreign delete harmless');
   }
   const foreignPath=BUCKET+'/'+A.id+'/'+crypto.randomUUID()+'.bin';
   attempted.add(foreignPath);
   const denied=await raw(B,foreignPath,{method:'POST',headers:{'Content-Type':'application/octet-stream','x-upsert':'false'},body:new Uint8Array([0,1,2])});
   assert.ok(allowedDenial(denied),'Foreign account could upload into another owner folder');
   console.log('PASS foreign owner-path upload denied');
 }finally{
   let cleanupErrors=0;
   for(const p of attempted){
     try{
       const del=await raw(A,p,{method:'DELETE'});
       if(!del.ok&&!allowedDenial(del))throw Error('delete failed');
       const check=await raw(A,p,{method:'GET'});
       if(!allowedDenial(check))throw Error('object may remain');
     }catch{cleanupErrors++;}
   }
   if(cleanupErrors)throw Error('Cleanup not confirmed for '+cleanupErrors+' synthetic object(s); check isolated bucket as operator');
   console.log('PASS cleanup: all attempted synthetic paths unreadable after deletion');
 }
 }finally{
   const results=await Promise.allSettled(sessions.map(session=>fetch(BASE+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:apiKey,Authorization:'Bearer '+session.token},signal:AbortSignal.timeout(15000)})));
   if(results.some(r=>r.status==='rejected'||!r.value.ok)){
     console.error('Test session logout not confirmed');
     process.exitCode=1;
   }
 }
}
run().catch(e=>{console.error(e.message);process.exitCode=1;});

/* Explicit opt-in; MVA Migration Test only, use fresh disposable accounts.
 * Credentials from environment; no credential output or persistence. Operator must
 * delete the disposable accounts and independently check all rows after the run. */
'use strict';
const assert=require('node:assert/strict');
const BASE='https://gnnikcsnqhbuvfjowlmo.supabase.co';
const key=process.env.MVA_TEST_API_KEY;
if(process.env.MVA_STORAGE_TEST!=='1'||!key||!key.startsWith('sb_publishable_'))throw Error('Explicit isolated test mode and publishable key required');
const sessions=[];
async function request(path,session,method='GET',body){
 const r=await fetch(BASE+path,{method,signal:AbortSignal.timeout(20000),headers:{apikey:key,...(session?{Authorization:'Bearer '+session.token}:{}),...(body===undefined?{}:{'Content-Type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)})});
 return {ok:r.ok,status:r.status,data:await r.json().catch(()=>null)};
}
async function login(actor){
 const email=process.env['MVA_TEST_'+actor+'_EMAIL'],password=process.env['MVA_TEST_'+actor+'_PASSWORD'];
 assert.match(email||'',/^mva-release-storage-[a-f0-9-]{36}@example\.invalid$/);assert.ok(password);
 const r=await request('/auth/v1/token?grant_type=password',null,'POST',{email,password});
 assert.ok(r.ok,'synthetic login rejected: '+r.status);assert.equal(r.data.user.email,email);assert.equal(r.data.user.app_metadata.mva_community_staging,true);assert.equal(r.data.user.user_metadata.mva_release_ephemeral,true);
 const s={id:r.data.user.id,token:r.data.access_token};sessions.push(s);return s;
}
const rows=(s,id)=>request('/rest/v1/mva_data?select=data_type,revision,payload&user_id=eq.'+encodeURIComponent(id)+'&data_type=eq.entries',s);
const batch=(s,p,expected)=>request('/rest/v1/rpc/mva_write_data_batch',s,'POST',{p_groups:[{p_data_type:'entries',p_payload:p,p_expected_revision:expected}]});
(async()=>{
 const [A1,A2,B]=await Promise.all([login('A'),login('A'),login('B')]);assert.equal(A1.id,A2.id);assert.notEqual(A1.id,B.id);assert.notEqual(A1.token,A2.token);
 const k=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 const make=async(revision,text)=>{const iv=crypto.getRandomValues(new Uint8Array(12));const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(text));return {v:1,algorithm:'A256GCM',revision,iv:Buffer.from(iv).toString('base64'),ciphertext:Buffer.from(ciphertext).toString('base64')}};
 const decode=async p=>new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:Buffer.from(p.iv,'base64')},k,Buffer.from(p.ciphertext,'base64')));
 for(const a of [A1,B]){const r=await rows(a,a.id);assert.ok(r.ok&&r.data.length===0,'disposable account not empty')}
 const start=await make(1,'synthetic baseline');const first=await batch(A1,start,0);assert.ok(first.ok,'initial A write rejected: HTTP '+first.status+' '+String(first.data?.code||'')+' '+String(first.data?.message||''));const second=await batch(B,await make(1,'synthetic B'),0);assert.ok(second.ok,'initial B write rejected: HTTP '+second.status+' '+String(second.data?.code||'')+' '+String(second.data?.message||''));
 const r=await rows(A2,A1.id);assert.ok(r.ok&&r.data[0]?.revision===1);assert.equal(await decode(r.data[0].payload),'synthetic baseline');
 const p=[await make(2,'synthetic writer A1'),await make(2,'synthetic writer A2')];
 const writes=await Promise.all([batch(A1,p[0],1),batch(A2,p[1],1)]);const winning=writes.findIndex(x=>x.ok);assert.ok(winning>=0&&writes.filter(x=>x.ok).length===1);assert.match(String(writes[1-winning].data?.message),/MVA_REVISION_CONFLICT/);
 const read=await rows(A1,A1.id);assert.ok(read.ok&&read.data.length===1&&read.data[0].revision===2);assert.equal(await decode(read.data[0].payload),'synthetic writer A'+(winning+1));
 console.log('PASS real parallel Auth sessions: one winning revision, one conflict, encrypted read-back');
 const forbidden=await rows(B,A1.id);assert.ok(forbidden.ok&&forbidden.data.length===0);const other=await rows(A1,B.id);assert.ok(other.ok&&other.data.length===0);
 const own=await rows(B,B.id);assert.ok(own.ok&&own.data.length===1);assert.equal(await decode(own.data[0].payload),'synthetic B');console.log('PASS real REST: isolated identities and own positive controls');
 const out=await request('/auth/v1/logout?scope=local',A1,'POST',{});assert.ok(out.ok);A1.ended=true;
 const denied=await rows(A1,A1.id);assert.ok((denied.ok&&denied.data.length===0)||[401,403].includes(denied.status));
 const retained=await rows(A2,A2.id);assert.ok(retained.ok&&retained.data.length===1&&retained.data[0].revision===2);console.log('PASS actual Auth logout locks only the ended session');
})().catch(err=>{console.error(err.message);process.exitCode=1}).finally(async()=>{for(const s of sessions.filter(s=>!s.ended)){try{const r=await request('/auth/v1/logout?scope=local',s,'POST',{});if(!r.ok)throw Error('logout rejected')}catch{console.error('Synthetic session logout unconfirmed');process.exitCode=1}}});

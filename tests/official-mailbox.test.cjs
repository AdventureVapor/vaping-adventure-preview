'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('official-mailbox.js','utf8');
const uuid='00000000-0000-4000-8000-000000000001';
function fixture({enabled=true,path='/vaping-adventure-preview/',confirmed=true,backend='https://ujdygsdljidczyfkudox.supabase.co'}={}){
 const calls=[];let current=true;
 const ctx={location:{origin:'https://adventurevapor.github.io',pathname:path},MVA_CLOUD:{url:backend}};ctx.window=ctx;vm.createContext(ctx);
 vm.runInContext(source.replace('const releaseReady=false;','const releaseReady='+enabled+';'),ctx);
 const api=ctx.MVAOfficialMailbox.connect({session:{userId:uuid,token:'example',communityConfirmed:confirmed},isCurrent:()=>current,request:async(name,p)=>{calls.push(JSON.parse(JSON.stringify({name,p})));return {operator:true,recipient_id:uuid,nickname:'Test',id:uuid}}});
 return {api,calls,stop:()=>current=false};
}
(async()=>{
 for(const opts of [{enabled:false},{path:'/vaping-adventure/'},{path:'/vaping-adventure-preview/invite-test/'},{confirmed:false},{backend:'https://example.invalid'}])assert.equal(fixture(opts).api,null);
 const f=fixture();assert.equal((await f.api.status()).operator,true);
 await f.api.lookup(' Test ');
 await f.api.send({recipient:uuid,id:uuid,area:'system',subject:' Test ',body:' Example ',diary:'NEVER'});
 assert.deepEqual(f.calls,[{name:'mva_preview_official_lookup',p:{p_nickname:null}},{name:'mva_preview_official_lookup',p:{p_nickname:'Test'}},{name:'mva_preview_send_official',p:{p_recipient:uuid,p_client_id:uuid,p_area:'system',p_subject:'Test',p_body:'Example'}}]);
 assert.throws(()=>f.api.lookup('a'));assert.throws(()=>f.api.send({recipient:uuid,id:uuid,area:'fake',subject:'x',body:'x'}));
 f.stop();await assert.rejects(f.api.status(),/MVA_AUTH_REQUIRED/);assert.equal(f.calls.length,3);
 console.log('Official operator release guard, request payload, and session expiry passed');
})().catch(err=>{console.error(err);process.exitCode=1});

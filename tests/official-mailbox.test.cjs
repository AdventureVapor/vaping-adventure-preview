'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('official-mailbox.js','utf8');
const uuid='00000000-0000-4000-8000-000000000001';
function fixture({enabled=true,path='/vaping-adventure-preview/',confirmed=true,backend='https://ujdygsdljidczyfkudox.supabase.co'}={}){
 const calls=[];let current=true;
 const ctx={location:{origin:'https://adventurevapor.github.io',pathname:path},MVA_CLOUD:{url:backend}};ctx.window=ctx;vm.createContext(ctx);
 vm.runInContext(source.replace(/const releaseReady=(?:true|false);/,'const releaseReady='+enabled+';'),ctx);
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
 // Exercise confirmation and stable retry ID without calling a real backend.
 class N{constructor(tag){this.tag=tag;this.children=[];this.value='';this.textContent='';this.handlers={};this.isConnected=true;}append(...xs){this.children.push(...xs);if(this.tag==='select'&&!this.value)this.value=xs[0]?.value||''}setAttribute(){}addEventListener(k,f){this.handlers[k]=f}fire(k){return this.handlers[k]?.()}}
 const c={location:{},document:{createElement:t=>new N(t)},crypto:{randomUUID:()=>uuid},confirm:()=>true};c.window=c;vm.createContext(c);vm.runInContext(source,c);
 const root=new N('root'),sent=[];let allow=true;
 c.MVAOfficialMailbox.mount(root,{current:()=>allow,api:{lookup:async()=>({operator:true,recipient_id:uuid,nickname:'QA'}),send:async p=>{sent.push(JSON.parse(JSON.stringify(p)));if(sent.length===1)throw Error('uncertain');return {id:uuid}}}});
 const nodes=n=>[n,...n.children.flatMap(nodes)],all=nodes(root),nick=all.find(n=>n.tag==='input'),subject=all.filter(n=>n.tag==='input')[1],body=all.find(n=>n.tag==='textarea'),find=all.find(n=>n.textContent==='Empfänger prüfen'),send=all.find(n=>n.textContent==='Offizielle Nachricht senden');
 assert(find.disabled&&send.disabled);
 nick.value='QA-Test';nick.fire('input');await find.onclick();subject.value='Test';subject.fire('input');body.value='Test message';body.fire('input');
 assert(!send.disabled);await send.onclick();assert.equal(send.textContent,'Denselben Versand erneut prüfen');assert(nick.disabled&&subject.disabled&&body.disabled);
 await send.onclick();assert.deepEqual(sent[0],sent[1]);assert(send.disabled);assert(!nick.disabled);assert.equal(subject.value,'');
 allow=false;await find.onclick();assert.equal(sent.length,2);
 console.log('Official operator release guard, request payload, session expiry, confirmation and idempotent retry passed');
})().catch(err=>{console.error(err);process.exitCode=1});

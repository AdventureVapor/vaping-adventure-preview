'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const app=fs.readFileSync('app.js','utf8');
const part=(start,end)=>app.slice(app.indexOf(start),app.indexOf(end,app.indexOf(start)));
const session={userId:'qa',communityPreview:true};
const ctx={crypto,TextEncoder,TextDecoder,atob,btoa,diaryQA:true,cloudSession:session,storageMode:'cloud',cloudWritePromise:null,confirm:()=>true,$:()=>({value:'synthetic-pass'}),saveCloudRecoveryCopy:async()=>{}};
vm.createContext(ctx);
vm.runInContext('let cloudKey,cloudEnvelope;'+part('function b64(','async function timedCloudFetch')+part('function canonicalCloudValue','async function openPreviewCloudRuntime')+part('let qaRotationPending','function handleRecoveryCodeRotation'),ctx);
(async()=>{
 const old=await ctx.createCloudEnvelope('synthetic-pass');
 const before=await ctx.encryptCloud({entries:['QA'],devices:[{manual:'test'}]});
 let after,newCode;
 ctx.cloudRead=async()=>before;
 ctx.cloudFetch=async(path,opt)=>{
  assert(path.startsWith('/rest/v1/mva_qa_saves?user_id=eq.qa&payload->>iv=eq.'));
  assert.equal(opt.method,'PATCH');
  after=JSON.parse(opt.body).payload;
  return [{payload:after}];
 };
 ctx.showRecoveryCode=code=>{newCode=code};
 ctx.$=()=>({value:'wrong'});
 await assert.rejects(ctx.rotatePreviewRecoveryCode(),/Passwort/);
 assert(!after);
 ctx.$=()=>({value:'synthetic-pass'});
 await ctx.rotatePreviewRecoveryCode();
 assert(newCode&&newCode!==old);
 assert.equal(before.iv,after.iv);
 assert.equal(before.ciphertext,after.ciphertext);
 assert.equal(JSON.stringify(before.envelope.password),JSON.stringify(after.envelope.password));
 const wrap=after.envelope.recovery;
 const unwrap=async code=>ctx.aesUnwrap(await ctx.deriveCloudKey(code,ctx.unb64(wrap.salt)),wrap);
 await assert.rejects(unwrap(old));
 const key=await crypto.subtle.importKey('raw',await unwrap(newCode),'AES-GCM',false,['decrypt']);
 const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:ctx.unb64(after.iv)},key,ctx.unb64(after.ciphertext));
 assert.deepEqual(JSON.parse(new TextDecoder().decode(plain)),{entries:['QA'],devices:[{manual:'test'}]});
 ctx.cloudRead=async()=>after;
 ctx.cloudFetch=async()=>[];
 await assert.rejects(ctx.rotatePreviewRecoveryCode(),/nicht bestätigt/);
 console.log('QA recovery replacement, password rejection, content preservation and conflict passed');
})();

{
 const elements={},dialog={style:{},setAttribute(){},querySelector:k=>elements[k]??={},showModal(){this.open=true},close(){this.open=false},remove(){}};
 const ui={diaryQA:true,localeText:k=>k,document:{createElement:()=>dialog,body:{append(){}}},window:{addEventListener(){},removeEventListener(){}},render(){}};
 vm.runInNewContext(part('function showQaRecovery','function showRecoveryCode'),ui);
 ui.showQaRecovery('dummy',true);
 let prevented=false;
 dialog.oncancel({preventDefault(){prevented=true}});
 assert(prevented);
 elements['.primary'].onclick();
 assert(dialog.open);
 const check=elements['[type=checkbox]'];
 check.checked=true;check.onchange();
 elements['.primary'].onclick();
 assert(!dialog.open);
 assert.equal(elements.input.value,'');
 console.log('QA recovery dialog confirmation passed');
}

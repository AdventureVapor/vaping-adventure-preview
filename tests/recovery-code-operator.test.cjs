'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8');
const section=src.slice(src.indexOf('function legacyRecoveryEligible('),src.indexOf('async function replaceQaRecovery('));
const cas=src.slice(src.indexOf('async function replaceLegacyOperatorRecovery('),src.indexOf('async function rotatePreviewRecoveryCode('));
assert(section.includes('messageOperator===true'));assert(cas.includes('payload->>iv=eq.'));
assert(src.includes('dialog.oncancel=e=>e.preventDefault()'));assert(src.includes('done.disabled=!check.checked'));assert(src.includes("input.value='';dialog.close();dialog.remove()"));
assert(src.indexOf("render();toast('Lokaler Spielstand sicher in die Cloud übertragen');\n   showRecoveryCode(recovery);")>=0);
const build=new Function('options',`
 const location={origin:'https://adventurevapor.github.io',pathname:'/vaping-adventure-preview/'};
 const diaryQA=false,combinedPreview=false;
 const session={userId:'fixture',token:'fake',communityConfirmed:true,messageOperator:true,previewRuntime:false,legacyWritesBlocked:false};
 const original={v:2,iv:'diary-iv',ciphertext:'original-cipher',envelope:{v:1,password:{iv:'pw-iv',salt:'p',ciphertext:'p'},recovery:{iv:'old-iv',salt:'r',ciphertext:'r'}}};
 const next={iv:'new-iv',salt:'s',ciphertext:'r2'};
 let cloudSession=session,storageMode='cloud',cloudEnvelope=original.envelope,legacyRecoveryRotationPending=true,cloudWritePromise=null,cloudSavedRevision=1,cloudSaveRevision=1,cloudTimer=null,db={entries:[]},state=JSON.parse(JSON.stringify(original)),writes=0,localCopy=null;
 const cloudSnapshotsEqual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);const toast=()=>{};
 const cloudFetch=async(path,opts)=>{writes++;if(!path.includes('user_id=eq.fixture')||!path.includes('payload->>iv=eq.diary-iv')||!path.includes('recovery->>iv=eq.old-iv')||!path.includes('password->>iv=eq.pw-iv'))throw Error('missing CAS');if(!options.conflict)state=JSON.parse(opts.body).payload;if(options.lostReply)throw Error('timeout');};
 const cloudRead=async()=>state;
 const saveCloudRecoveryCopy=async(payload)=>{localCopy=payload};
 ${section}
 ${cas}
 return {session,original,next,eligible:legacyRecoveryEligible,rotate:()=>replaceLegacyOperatorRecovery(session,original,next,options.changed?{entries:[1]}:db),result:()=>({writes,state,cloudEnvelope,localCopy})};
 `);
(async()=>{
 const good=build({});assert.equal(good.eligible(),true);assert.equal(good.eligible({...good.session,messageOperator:false}),false);assert.equal(good.eligible({...good.session,previewRuntime:true}),false);assert.equal(good.eligible({...good.session,legacyWritesBlocked:true}),false);
 await good.rotate();assert.equal(good.result().writes,1);assert.equal(good.result().state.ciphertext,good.original.ciphertext);assert.deepEqual(good.result().cloudEnvelope.recovery,good.next);assert.deepEqual(good.result().localCopy,good.result().state);
 const stale=build({conflict:true});await assert.rejects(stale.rotate(),/nicht bestätigt/);assert.deepEqual(stale.result().state,stale.original);
 const modified=build({changed:true});await assert.rejects(modified.rotate(),/nichts geändert/);assert.equal(modified.result().writes,0);
 const lost=build({lostReply:true});await lost.rotate();assert.deepEqual(lost.result().state.envelope.recovery,lost.next);
 console.log('Recovery dialog and scoped legacy rotation: 4 scenarios passed.');
})().catch(err=>{console.error(err);process.exitCode=1});

// Disposable CI only. No hosted project requests or real user records.
const assert=require('node:assert/strict');
const {randomUUID,randomBytes}=require('node:crypto');
const api='http://127.0.0.1:54321',anon=process.env.MVA_CI_ANON,service=process.env.MVA_CI_SERVICE;
assert.ok(process.env.CI==='true'&&anon&&service,'Disposable CI only');
let checks=0;
const ok=(v,s)=>{assert.ok(v,s);console.log('PASS '+(++checks)+': '+s)};
async function req(path,{token=service,method='GET',body}={}){
 const r=await fetch(api+path,{method,headers:{apikey:token===service?service:anon,Authorization:'Bearer '+token,'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})});
 return {ok:r.ok,status:r.status,data:await r.json().catch(()=>null)};
}
async function need(path,opts){const r=await req(path,opts);assert.ok(r.ok,path.split('?')[0]+' HTTP '+r.status+' '+(r.data?.message||''));return r.data}
async function create(app_metadata={}){
 const email='op-test-'+randomUUID()+'@example.invalid',password=randomBytes(24).toString('base64url')+'!aA1';
 const user=await need('/auth/v1/admin/users',{method:'POST',body:{email,password,email_confirm:true,app_metadata}});
 const session=await need('/auth/v1/token?grant_type=password',{token:anon,method:'POST',body:{email,password}});
 return {id:user.id,token:session.access_token,name:'Test-'+randomUUID().slice(0,8),email,password};
}
const rpc=(u,action,payload={},op=false)=>req('/rest/v1/rpc/'+(op?'mva_community_staging_operator':'mva_community'),{token:u.token,method:'POST',body:{p_action:action,p_payload:payload}});
const operator=(u,a,p)=>rpc(u,a,p,true);
async function accepted(p){const r=await p;assert.ok(r.ok,'RPC HTTP '+r.status+' '+(r.data?.message||''));return r.data}
const denied=r=>!r.ok;
(async()=>{
 const A=await create({mva_community_staging:true}),B=await create({mva_community_staging:true}),C=await create(),O=await create({mva_community_staging_operator:true}),D=await create({mva_community_staging_operator:true,mva_community_staging:true});
 for(const u of [A,B])await accepted(rpc(u,'profile_set',{nickname:u.name,accept_requests:true}));
 ok(denied(await operator({token:anon},'status'))&&denied(await operator(A,'status'))&&denied(await operator(C,'status'))&&denied(await operator(D,'status')),'guest, normal invited user, uninvited user, dual-role account cannot access operator RPC');
 await need('/auth/v1/user',{token:A.token,method:'PUT',body:{data:{mva_community_staging_operator:true}}});
 ok(denied(await operator(A,'status')),'user-editable metadata cannot grant operator privileges');
 ok((await accepted(operator(O,'status'))).allowed===true&&denied(await rpc(O,'counts')),'dedicated operator can enter operator surface but not personal Community');
 const people=await accepted(operator(O,'recipients'));const ids=people.map(x=>x.user_id);
 ok(ids.includes(A.id)&&ids.includes(B.id)&&!ids.includes(C.id)&&!ids.includes(O.id)&&!ids.includes(D.id)&&people.every(x=>Object.keys(x).sort().join(',')==='nickname,user_id'),'recipient list contains only invited nonoperator accounts, no email');
 const base={mode:'single',recipient_ids:[A.id],area:'system',subject:'Synthetic official notice',body:'Synthetic only',allow_reply:true};
 ok(denied(await operator(A,'prepare',base))&&denied(await operator(O,'prepare',{...base,recipient_ids:[C.id]})),'normal user and non-invited target cannot send');
 ok(denied(await operator(O,'send',{...base,batch_id:randomUUID(),confirmed:true})),'unprepared send rejected');
 ok(denied(await operator(O,'prepare',{...base,mode:'selected',recipient_ids:[A.id,B.id]})),'multi-recipient reply flag rejected');
 const pre=await accepted(operator(O,'prepare',base));
 ok(pre.count===1&&pre.recipients[0].user_id===A.id,'server preview resolves exact recipient');
 ok(denied(await operator(O,'send',{...base,batch_id:pre.batch_id}))&&denied(await operator(O,'send',{...base,body:'Changed',batch_id:pre.batch_id,confirmed:true})),'send requires confirmation and unchanged preview payload');
 await accepted(rpc(A,'profile_set',{nickname:A.name,accept_requests:false}));
 const sent=await accepted(operator(O,'send',{...base,batch_id:pre.batch_id,confirmed:true}));
 ok(sent.recipients===1&&!sent.already_sent,'single official delivery works despite opt-out');
 const again=await accepted(operator(O,'send',{...base,batch_id:pre.batch_id,confirmed:true}));
 ok(again.already_sent&&(await accepted(rpc(A,'inbox'))).filter(x=>x.subject===base.subject).length===1,'retry same batch is idempotent');
 const inboxB=await accepted(rpc(B,'inbox'));ok(!inboxB.some(x=>x.subject===base.subject),'not delivered to another account');
 const message=(await accepted(rpc(A,'inbox'))).find(x=>x.subject===base.subject);
 await accepted(rpc(A,'reply_official',{id:message.id,client_id:randomUUID(),subject:'Synthetic reply',body:'Synthetic reply text'}));
 const replies=await accepted(operator(O,'replies'));const reply=replies.find(x=>x.reply_to===message.id);
 ok(reply?.subject==='Synthetic reply'&&reply.status==='pending','official reply visible in operator view');
 await accepted(operator(O,'review',{id:reply.id,type:'reply',status:'reviewed'}));
 ok((await accepted(operator(O,'replies'))).find(x=>x.id===reply.id)?.status==='reviewed','official reply status persisted');
 const all={...base,mode:'all',recipient_ids:ids,allow_reply:false,subject:'Synthetic all'};
 const allPreview=await accepted(operator(O,'prepare',all));
 await need('/auth/v1/admin/users/'+B.id,{method:'PUT',body:{app_metadata:{mva_community_staging:false}}});
 ok(denied(await operator(O,'send',{...all,batch_id:allPreview.batch_id,confirmed:true})),'withdrawn invitation rejects stale all-recipient preview');
 await need('/auth/v1/admin/users/'+B.id,{method:'PUT',body:{app_metadata:{mva_community_staging:true}}});
 const all2=await accepted(operator(O,'prepare',all));
 ok((await accepted(operator(O,'send',{...all,batch_id:all2.batch_id,confirmed:true}))).recipients===ids.length,'all sends exact confirmed test snapshot only');
 const group={...base,mode:'selected',recipient_ids:[A.id,B.id],allow_reply:false,subject:'Synthetic group'};
 const g=await accepted(operator(O,'prepare',group));
 ok((await accepted(operator(O,'send',{...group,batch_id:g.batch_id,confirmed:true}))).recipients===2,'selected group send works');
 await accepted(rpc(A,'profile_set',{nickname:A.name,accept_requests:true}));
 await accepted(rpc(A,'request',{user_id:B.id}));await accepted(rpc(B,'accept',{user_id:A.id}));
 const s1=await accepted(rpc(A,'send',{user_id:B.id,client_id:randomUUID(),subject:'Private evidence fixture',body:'Explicit report fixture'}));
 const s2=await accepted(rpc(A,'send',{user_id:B.id,client_id:randomUUID(),subject:'Unreported private fixture',body:'Must not leak'}));
 await accepted(rpc(B,'report_message',{id:s1.id,reason:'Synthetic report'}));
 const reports=await accepted(operator(O,'reports'));const report=reports.find(x=>x.reason==='Synthetic report');
 ok(report?.evidence?.subject==='Private evidence fixture'&&!JSON.stringify(reports).includes('Unreported private fixture')&&!JSON.stringify(await accepted(operator(O,'replies'))).includes('Unreported private fixture'),'operator sees explicit report evidence and only official replies, not unreported private message');
 ok(denied(await operator(O,'review',{id:s2.id,type:'reply',status:'reviewed'})),'cannot review arbitrary private message as official reply');
 await accepted(operator(O,'review',{id:report.id,type:'report',status:'closed'}));
 ok((await accepted(operator(O,'reports'))).find(x=>x.id===report.id)?.status==='closed'&&denied(await operator(O,'review',{id:report.id,type:'report',status:'reviewed'})),'report close persisted and cannot silently reopen');
 ok((await accepted(operator(O,'sent'))).some(x=>x.id===g.batch_id),'confirmed batch appears in history');
 await need('/auth/v1/admin/users/'+O.id,{method:'PUT',body:{app_metadata:{mva_community_staging_operator:false}}});
 ok(denied(await operator(O,'status'))&&denied(await operator(O,'reports')),'current revoked operator flag denies old JWT');
 await need('/auth/v1/admin/users/'+O.id,{method:'PUT',body:{app_metadata:{mva_community_staging_operator:true}}});
 await need('/auth/v1/logout?scope=local',{token:O.token,method:'POST',body:{}});
 ok(denied(await operator(O,'status')),'operator logout denies old token immediately');
 console.log('RESULT: '+checks+' operator checks passed');
})().catch(err=>{console.error(err.message);process.exit(1)});

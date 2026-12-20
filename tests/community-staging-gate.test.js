// Test the staging-only access gate on the disposable localhost Supabase stack.
// No remote project IDs, real test accounts, production data or secrets.
const assert=require('node:assert/strict');
const {randomUUID,randomBytes,createCipheriv}=require('node:crypto');
const api='http://127.0.0.1:54321',anon=process.env.MVA_CI_ANON,service=process.env.MVA_CI_SERVICE;
assert.ok(process.env.CI==='true'&&anon&&service,'Disposable CI only');
let checks=0;
function ok(v,s){assert.ok(v,s);console.log('PASS '+(++checks)+': '+s)}
async function req(path,{token=service,method='GET',body}={}){
 const response=await fetch(api+path,{method,headers:{apikey:token===service?service:anon,Authorization:'Bearer '+token,'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})});
 return {ok:response.ok,status:response.status,data:await response.json().catch(()=>null)};
}
async function need(path,opts){const r=await req(path,opts);assert.ok(r.ok,path.split('?')[0]+' HTTP '+r.status);return r.data}
async function createUser(invited){
 const email='staging-'+randomUUID()+'@example.invalid',password=randomBytes(24).toString('base64url')+'!aA1';
 const user=await need('/auth/v1/admin/users',{method:'POST',body:{email,password,email_confirm:true,app_metadata:{mva_community_staging:invited}}});
 const session=await need('/auth/v1/token?grant_type=password',{token:anon,method:'POST',body:{email,password}});
 return {id:user.id,token:session.access_token,name:'Stage-'+randomUUID().slice(0,8)};
}
const rpc=(u,action,payload={})=>req('/rest/v1/rpc/mva_community',{token:u.token,method:'POST',body:{p_action:action,p_payload:payload}});
const deny=(r)=>!r.ok&&String(r.data?.message||'').includes('MVA_STAGING_ACCESS_REQUIRED');
const data=(u)=>({user_id:u.id,payload:encrypted()});
function encrypted(){
 const key=randomBytes(32),iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv);
 const ciphertext=Buffer.concat([cipher.update('synthetic staging access-control fixture','utf8'),cipher.final(),cipher.getAuthTag()]).toString('base64');
 return {v:1,algorithm:'A256GCM',revision:1,iv:iv.toString('base64'),ciphertext};
}
(async()=>{
 const A=await createUser(true),B=await createUser(false);
 ok((await rpc(A,'profile_set',{nickname:A.name,accept_requests:false})).ok,'server-invited account can activate Community profile');
 ok(deny(await rpc(B,'counts'))&&deny(await rpc(B,'profile_set',{nickname:B.name,accept_requests:true})),'registered but uninvited account cannot access Community or activate profile');
 await need('/auth/v1/user',{token:B.token,method:'PUT',body:{data:{mva_community_staging:true,forum_role:'admin'}}});
 ok(deny(await rpc(B,'counts')),'self-edited user_metadata cannot grant staging access');
 await need('/rest/v1/mva_saves',{token:A.token,method:'POST',body:data(A)});
 const deniedSave=await req('/rest/v1/mva_saves',{token:B.token,method:'POST',body:data(B)});
 ok(!deniedSave.ok&&(await need('/rest/v1/mva_saves?select=user_id',{token:A.token})).length===1,'invited legacy diary write works; uninvited write is blocked');
 const batch={p_groups:[{p_data_type:'entries',p_expected_revision:0,p_payload:encrypted()}]};
 await need('/rest/v1/rpc/mva_write_data_batch',{token:A.token,method:'POST',body:batch});
 const deniedBatch=await req('/rest/v1/rpc/mva_write_data_batch',{token:B.token,method:'POST',body:batch});
 ok(!deniedBatch.ok&&(await need('/rest/v1/mva_data?select=data_type',{token:A.token})).length===1,'invited grouped save works; uninvited RPC write is blocked by RLS');
 const deniedDirect=await req('/rest/v1/mva_data',{token:B.token,method:'POST',body:{user_id:B.id,data_type:'entries',revision:1,payload:encrypted()}});
 ok(!deniedDirect.ok,'uninvited direct grouped write is also denied');
 const title='Staging fixture '+randomUUID();
 await need('/rest/v1/mva_forum_topics',{token:A.token,method:'POST',body:{author_id:A.id,display_name:'False nickname',category:'general',title,body:'Synthetic only',status:'pending'}});
 const topics=await need('/rest/v1/mva_forum_topics?select=id,display_name&author_id=eq.'+A.id,{token:A.token});
 const topic=topics[0];assert.ok(topic&&topic.display_name===A.name);
 await need('/rest/v1/mva_forum_topics?id=eq.'+topic.id,{method:'PATCH',body:{status:'approved'}});
 const [allowed,uninvited,guest]=await Promise.all([A.token,B.token,anon].map(token=>need('/rest/v1/mva_forum_topics?select=id,display_name&id=eq.'+topic.id,{token})));
 ok(allowed.length===1&&uninvited.length===0&&guest.length===0,'staging forum visible only to invited users, not other registered users or guests');
 ok(deny(await rpc(B,'forum_author',{post_type:'topic',post_id:topic.id})),'uninvited user cannot resolve forum author by RPC');
 const noPost=await req('/rest/v1/mva_forum_topics',{token:B.token,method:'POST',body:{author_id:B.id,display_name:B.name,category:'general',title:'Denied',body:'Synthetic',status:'pending'}});
 ok(!noPost.ok,'uninvited forum write fails');
 await need('/rest/v1/rpc/mva_community_official_send',{method:'POST',body:{p_batch:randomUUID(),p_recipients:[A.id],p_area:'system',p_subject:'Synthetic official staging message',p_body:'Synthetic test',p_allow_reply:false}});
 const mail=await rpc(A,'inbox');
 ok(mail.ok&&mail.data.some(x=>x.subject==='Synthetic official staging message'),'invited account receives official MVA mail despite opt-out');
 await need('/auth/v1/admin/users/'+A.id,{method:'PUT',body:{app_metadata:{mva_community_staging:false}}});
 const [afterSave,afterGroup,afterForum]=await Promise.all([
  need('/rest/v1/mva_saves?select=user_id',{token:A.token}),
  need('/rest/v1/mva_data?select=data_type',{token:A.token}),
  need('/rest/v1/mva_forum_topics?select=id&id=eq.'+topic.id,{token:A.token})
 ]);
 ok(deny(await rpc(A,'counts'))&&afterSave.length===0&&afterGroup.length===0&&afterForum.length===0,'server revokes invitation immediately even with an otherwise valid old JWT');
 await need('/auth/v1/admin/users/'+A.id,{method:'PUT',body:{app_metadata:{mva_community_staging:true}}});
 ok((await rpc(A,'counts')).ok&&(await need('/rest/v1/mva_saves?select=user_id',{token:A.token})).length===1,'explicit re-invitation restores access without loss of saved data');
 await need('/auth/v1/logout?scope=local',{token:A.token,method:'POST',body:{}});
 ok(deny(await rpc(A,'counts'))&&(await need('/rest/v1/mva_data?select=data_type',{token:A.token})).length===0,'invitation alone cannot authorize a revoked Auth session');
 await need('/auth/v1/logout?scope=local',{token:B.token,method:'POST',body:{}});
 console.log('RESULT: '+checks+' staging-only access checks passed');
})().catch(e=>{console.error(e.message);process.exit(1)});

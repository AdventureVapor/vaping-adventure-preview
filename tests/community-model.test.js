// Isolated demo adapter tests: no browser/login/network/storage.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{webcrypto}=require('node:crypto'),path=require('node:path');
const ctx={window:{crypto:webcrypto}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','community.js'),'utf8'),ctx);
const M=ctx.window.MVACommunity;
async function main(){
 let passed=0;
 const ok=(x,label)=>{assert.ok(x,label);passed++};
 const rejects=async(p,code)=>{await assert.rejects(p,new RegExp(code));passed++};
 const r=M.createDemoRpc('de');
 ok((await r('counts')).unread===3,'initial unread count');
 ok((await r('counts')).incoming===1,'initial incoming count');
 ok(!(await r('profile')).accept_requests,'contact requests off default');
 let inbox=await r('inbox'),system=inbox.find(x=>x.official_area==='system'),edu=inbox.find(x=>x.official_area==='education');
 ok(inbox.length===3&&!!system&&!system.allow_reply,'official inbox fixture');
 await rejects(r('send',{user_id:'demo-wald',client_id:'test-1',subject:'test',body:'test'}),'MVA_NOT_CONTACT');
 await rejects(r('request',{user_id:'demo-private'}),'MVA_CONTACT_UNAVAILABLE');
 ok((await r('request',{user_id:'demo-nord'})).status==='outgoing','opted-out demo user can send');
 await rejects(r('accept',{user_id:'demo-nord'}),'MVA_NOT_INCOMING');
 ok((await r('simulate_accept',{user_id:'demo-nord'})).status==='accepted','simulated acceptance');
 ok((await r('accept',{user_id:'demo-wald'})).status==='accepted','incoming acceptance');
 ok((await r('counts')).incoming===0,'incoming count changes');
 const payload={user_id:'demo-wald',client_id:'test-2',subject:'Test message',body:'<script>test</script>'};
 const sent=await r('send',payload);
 ok((await r('send',payload)).id===sent.id,'idempotent send');
 await rejects(r('send',{...payload,body:'modified'}),'MVA_IDEMPOTENCY_CONFLICT');
 ok((await r('message',{id:sent.id})).body===payload.body,'plain text preserved');
 ok((await r('message',{id:system.id})).kind==='official','official message read');
 ok((await r('counts')).unread===2,'reading changes count');
 ok((await r('flag',{id:system.id,operation:'unread'})).ok,'mark unread');
 ok((await r('counts')).unread===3,'unread restored');
 await rejects(r('reply_official',{id:system.id,client_id:'test-3',subject:'test',body:'test'}),'MVA_REPLY_NOT_ALLOWED');
 const reply=await r('reply_official',{id:edu.id,client_id:'test-4',subject:'reply',body:'test'});
 ok((await r('sent')).some(x=>x.id===reply.id&&x.kind==='official_reply'),'official permitted reply');
 ok((await r('block',{user_id:'demo-wald'})).status==='blocked','block contact');
 await rejects(r('send',{...payload,client_id:'test-5'}),'MVA_NOT_CONTACT');
 ok((await r('unblock',{user_id:'demo-wald'})).status==='removed','unblock does not restore');
 await rejects(r('send',{...payload,client_id:'test-6'}),'MVA_NOT_CONTACT');
 ok((await r('report_message',{id:sent.id,reason:'demo'})).id,'report own message');
 ok((await r('flag',{id:sent.id,operation:'delete'})).ok,'delete own sent message');
 await rejects(r('message',{id:sent.id}),'MVA_MESSAGE_NOT_FOUND');
 ok((await r('profile_set',{nickname:'Demo-User',accept_requests:true,read_receipts:true})).read_receipts,'settings save');
 await rejects(r('profile_set',{nickname:'MVA System'}),'MVA_INVALID_NICKNAME');
 const reset=M.createDemoRpc('de');
 ok(!(await reset('profile')).accept_requests&&(await reset('counts')).unread===3,'fresh demo resets data');
 for(const lang of ['de','en','fr']){
   const keys=Object.keys(M.labels('de'));
   ok(keys.every(k=>typeof M.labels(lang)[k]==='string'&&M.labels(lang)[k]),'all translation keys '+lang);
   ok(M.registrationChoice(lang,false).includes('disabled'),'registration feature gate '+lang);
   ok((await M.createDemoRpc(lang)('inbox'))[0].subject===M.labels(lang).welcomeSubject,'translated sample '+lang);
 }
 console.log('Community demo model: '+passed+'/'+passed+' checks passed.');
}
main().catch(e=>{console.error(e);process.exit(1)});

/* Isolated app lifecycle regression: no network or private storage credentials. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const bridge=fs.readFileSync('community-app.js','utf8'),app=fs.readFileSync('app.js','utf8');
// Exercise real dynamic gate logic with test-only account adapter; normal Preview origin checks are separately tested.
assert.match(bridge,/const MVA_COMMUNITY_LIVE_ENABLED=MVA_COMMUNITY_ISOLATED\|\|window.MVACommunityAccount\?\.enabled===true;/);
const snippet=(from,to)=>app.slice(app.indexOf(from),app.indexOf(to,app.indexOf(from)));
const lifecycle=snippet('async function switchLocal(){','function updateNav(){')+'\n'+snippet('async function logoutProfile(){','function go(p){');
assert.ok(lifecycle.includes('mvaCommunityConfirmExit'));
let n=0;const check=(condition,label)=>{assert.ok(condition,label);console.log('PASS '+(++n)+': '+label)};
function setup({enabled=true,flush=true,reply=204,confirmLocal=false,storageFail=false}={}){
 const log=[],elements=new Map(),nodes=['.topbar','.shell','.mobile-nav','#modal-root'].map(x=>({inert:false,textContent:'',hidden:false,innerHTML:'',setAttribute(){}}));
 elements.set('#modal-root',nodes[3]);for(const x of ['#community-count','#profile-menu','#profile-trigger','#view'])elements.set(x,{hidden:false,textContent:'3',innerHTML:'',setAttribute(){}});
 const make=()=>({setAttribute(){},append(){},remove(){log.push('overlay removed')}});
 const $=s=>elements.get(s)||null;
 const ctx={$,console:{error(){},warn(){},log(){}},window:{MVACommunityAccount:{enabled,allowed:s=>enabled&&!!s?.userId,reset(){},enrichAvatars:async(s,a,d)=>d},MVA_LOCALES:{getLanguage:()=> 'de'},MVACommunity:{labels:()=>({title:'Nachrichten'})}},
  document:{querySelector:s=>elements.get(s)||null,querySelectorAll:s=>s==='.topbar,.shell,.mobile-nav,#modal-root'?nodes:[],createElement:make,body:{append(){log.push('overlay shown')}},addEventListener(){}},
  cloudSession:{userId:'A',token:'fake-a',refreshToken:'fake-refresh'},cloudKey:{},cloudSalt:'salt',cloudEnvelope:{},cloudPassword:'secret',cloudRuntime:null,
  storageMode:'cloud',db:{entries:[{id:'cloud-new'}]},localDb:{entries:[{id:'prior-local'}]},cloudSavedRevision:1,cloudSaveRevision:1,cloudTimer:null,page:'home',
  clearTimeout(){},cloudConfig:()=>({url:'https://test.example.invalid',apiKey:'fake-public'}),esc:String,localeText:x=>x,
  flushCloudSave:async()=>{log.push('flush');return flush},createPortableBackupSnapshot:async x=>JSON.parse(x),
  saveLocalSnapshot:async(x,{validateBeforeCommit})=>{validateBeforeCommit();log.push('local snapshot');if(storageFail)throw Error('quota');},
  timedCloudFetch:async(url,options)=>{log.push({url,options});if(reply instanceof Error)throw reply;return {status:reply,ok:reply>=200&&reply<300,json:async()=>({})}},
  cloudFetch:async()=>({unread:2,incoming:1}),clearCloudMediaAccess(){log.push('clear media')},setCloudStatus(){},render(){log.push('render')},toast(x){log.push({toast:x})},confirm(){log.push('confirm local');return confirmLocal},Blob,Date,JSON
 };
 vm.createContext(ctx);vm.runInContext(bridge+'\n'+lifecycle,ctx);
 // Stub only page rendering in this model; real DOM assertions run in Playwright.
 ctx.communityPage=()=>{log.push('mailbox locked')};
 return {ctx,log,nodes,elements,run:s=>vm.runInContext(s,ctx),requests:()=>log.filter(x=>x.url),toasts:()=>log.filter(x=>x.toast).map(x=>x.toast)};
}
(async()=>{
 let t=setup({enabled:false});
 await t.run('logoutProfile()');check(t.requests().length===0&&t.ctx.storageMode==='local','disabled gate retains existing local logout; no Auth traffic');
 t=setup();await t.run('logoutProfile()');
 check(t.log.indexOf('flush')<t.log.indexOf(t.requests()[0]),'confirmed diary flush precedes server logout');
 check(t.requests()[0].url.endsWith('/auth/v1/logout?scope=local')&&t.requests()[0].options.headers.Authorization==='Bearer fake-a','logout bound to current device/session only');
 check(t.ctx.cloudSession===null&&t.ctx.cloudKey===null&&t.ctx.db.entries[0].id==='prior-local','confirmed logout clears auth and returns to pre-existing local diary');
 check(t.toasts().some(x=>x.includes('sicher abgemeldet'))&&!t.nodes.some(x=>x.inert),'confirmed feedback and overlay released');
 t=setup({flush:false});await t.run('logoutProfile()');
 check(!t.requests().length&&t.ctx.db.entries[0].id==='cloud-new'&&t.ctx.cloudSession.userId==='A','failed save aborts logout, retains active diary and session');
 check(t.run('mvaCommunityLiveSigned()')&&!t.nodes.some(x=>x.inert),'failed preflight restores mailbox and UI');
 t=setup({reply:new Error('offline')});await t.run('logoutProfile()');
 check(t.ctx.cloudSession.userId==='A'&&!t.run('mvaCommunityLiveSigned()'),'unconfirmed logout declined: diary stays, mailbox locked');
 check(t.toasts().some(x=>x.includes('nicht bestätigt'))&&!t.nodes.some(x=>x.inert),'offline feedback not falsely successful');
 t=setup({reply:new Error('timeout'),confirmLocal:true});await t.run('logoutProfile()');
 check(t.ctx.cloudSession===null&&t.toasts().some(x=>x.includes('nur lokal')),'explicit local-only fallback clears credentials, warns unconfirmed');
 t=setup({storageFail:true});check(await t.run('switchLocal()')===false&&t.requests().length===0&&t.ctx.cloudSession.userId==='A','failed local copy never revokes session');
 t=setup();check(await t.run('switchLocal()')===true&&t.ctx.db.entries[0].id==='cloud-new','switch local keeps verified latest diary');
 check(t.log.indexOf('local snapshot')<t.log.indexOf(t.requests()[0])&&t.ctx.cloudSession===null,'verified local copy before server logout');
 t=setup({reply:new Error('timeout')});check(await t.run('switchLocal()')===false&&t.ctx.localDb.entries[0].id==='cloud-new'&&t.ctx.storageMode==='cloud','unconfirmed switch retains both verified local copy and active cloud diary');
 t=setup();let release;const req=new Promise(r=>release=r);t.ctx.cloudFetch=()=>req;
 t.run('var prior=mvaCommunityRpc(cloudSession)("inbox")');const oldPromise=t.run('prior');t.run('mvaCommunityBlockSession(cloudSession,"ending")');release([{body:'old private'}]);
 await assert.rejects(oldPromise,/MVA_AUTH_REQUIRED/);check(t.elements.get('#community-count').hidden&&t.elements.get('#community-count').textContent==='','late old result denied, badge cleared');
 t.run('cloudSession={userId:"B",token:"fake-b"}');check(t.run('mvaCommunityLiveSigned()'),'fresh account object can open its own mailbox');
 t=setup();t.ctx.cloudFetch=async()=>{throw Object.assign(Error('MVA_AUTH_REQUIRED'),{status:403})};
 await assert.rejects(t.run('mvaCommunityRpc(cloudSession)("inbox")'),/MVA_AUTH_REQUIRED/);check(!t.run('mvaCommunityLiveSigned()'),'server denial locks mailbox for exact session');
 t=setup();let finish;t.ctx.timedCloudFetch=async()=>new Promise(r=>finish=r);const pending=t.run('logoutProfile()');await new Promise(r=>setImmediate(r));check(t.nodes.every(x=>x.inert),'logout freezes editing during network request');
 t.run('db.entries.push({id:"late"})');finish({ok:true,status:204,json:async()=>({})});await pending;
 check(t.ctx.storageMode==='cloud'&&t.ctx.db.entries.length===2&&t.toasts().some(x=>x.includes('JSON-Backup')),'unexpected late diary change not discarded after revoke');
 t=setup();let finish2;t.ctx.timedCloudFetch=async()=>new Promise(r=>finish2=r);const p=t.run('logoutProfile()');await new Promise(r=>setImmediate(r));await t.run('logoutProfile()');t.run('cloudSession={userId:"B",token:"fake-b"}');finish2({ok:true,status:204,json:async()=>({})});await p;
 check(t.ctx.cloudSession.userId==='B'&&!t.nodes.some(x=>x.inert),'late logout cannot clear newer account, duplicate action blocked');
 t=setup();let steps=0;const refreshedRequests=[];t.ctx.timedCloudFetch=async(url,options)=>{refreshedRequests.push({url,options});steps++;return steps===1?{status:401,ok:false,json:async()=>({code:'bad_jwt'})}:steps===2?{status:200,ok:true,json:async()=>({access_token:'fresh-a',refresh_token:'fresh-refresh',user:{id:'A'}})}:{status:204,ok:true,json:async()=>({})}};
 await t.run('logoutProfile()');check(refreshedRequests.length===3&&refreshedRequests[2].options.headers.Authorization==='Bearer fresh-a'&&t.ctx.cloudSession===null,'expired access token refreshed once and same session revoked');
 t=setup();t.ctx.timedCloudFetch=async()=>({status:403,ok:false,json:async()=>({code:'session_not_found'})});
 await t.run('logoutProfile()');check(t.ctx.cloudSession===null&&t.toasts().some(x=>x.includes('sicher abgemeldet')),'explicit missing session treated as already revoked');
 t=setup({reply:403});await t.run('logoutProfile()');check(t.ctx.cloudSession!==null&&!t.run('mvaCommunityLiveSigned()'),'generic forbidden is not treated as confirmed revocation');
 console.log('RESULT: '+n+' app session lifecycle checks passed');
})().catch(err=>{console.error(err);process.exit(1)});

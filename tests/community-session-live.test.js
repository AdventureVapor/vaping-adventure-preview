/* Opt-in only: exercise actual application bridge and logout functions with real isolated Auth.
   Only synthetic credentials in an external JSON fixture; diary saves and DOM are simulated.
   Never invoke with production keys or personal accounts. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const cfg=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const base='https://gnnikcsnqhbuvfjowlmo.supabase.co';
if(cfg.url!==base)throw Error('Refusing to target any other project');
for(const actor of ['A','B'])if(!cfg.accounts[actor]?.email.endsWith('@example.invalid'))throw Error('Synthetic accounts required');
if(cfg.accounts.A.id===cfg.accounts.B.id)throw Error('Distinct test accounts required');
const bridge=fs.readFileSync('community-app.js','utf8'),app=fs.readFileSync('app.js','utf8');
assert.match(bridge,/const MVA_COMMUNITY_LIVE_ENABLED=false;/);
const lifecycle=app.slice(app.indexOf('async function logoutProfile(){'),app.indexOf('function go(p){'));
let n=0;const check=(v,label)=>{assert.ok(v,label);console.log('PASS '+(++n)+': '+label)};
async function request(path,payload,token){
 const r=await fetch(base+path,{method:'POST',headers:{apikey:cfg.apikey,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(payload)});
 return {status:r.status,data:await r.json().catch(()=>({}))}
}
async function login(actor){const a=cfg.accounts[actor];const r=await request('/auth/v1/token?grant_type=password',{email:a.email,password:a.password});assert.equal(r.status,200);assert.equal(r.data.user.id,a.id);return {userId:a.id,token:r.data.access_token,refreshToken:r.data.refresh_token}}
const rpc=(session,action,payload={})=>request('/rest/v1/rpc/mva_community',{p_action:action,p_payload:payload},session.token);
(async()=>{
 const A=await login('A'),B=await login('B'),log=[];
 const element={inert:false,hidden:false,textContent:'',innerHTML:'',setAttribute(){},append(){},remove(){}};
 const ctx={console,window:{MVA_LOCALES:{getLanguage:()=> 'de'},MVACommunity:{labels:()=>({title:'Messages'})}},document:{querySelector:()=>element,querySelectorAll:()=>[],createElement:()=>({...element}),body:{append(){}},addEventListener(){}},
  $:()=>element,cloudSession:A,cloudKey:{},cloudSalt:'synthetic',cloudEnvelope:{},cloudPassword:'synthetic',cloudRuntime:null,
  storageMode:'cloud',db:{entries:[{id:'synthetic-new'}]},localDb:{entries:[{id:'synthetic-local'}]},cloudSavedRevision:1,cloudSaveRevision:1,cloudTimer:null,page:'home',
  clearTimeout(){},cloudConfig:()=>({url:base,apiKey:cfg.apikey}),esc:String,localeText:x=>x,
  flushCloudSave:async()=>{log.push('simulated confirmed save');return true},
  timedCloudFetch:async(url,options)=>{if(!url.startsWith(base+'/auth/v1/'))throw Error('Unexpected destination');log.push('auth request');return fetch(url,options)},
  cloudFetch:async(path,options)=>{if(path!=='/rest/v1/rpc/mva_community')throw Error('Unexpected request');const r=await request(path,JSON.parse(options.body),options.session.token);if(r.status!==200)throw Object.assign(Error(r.data.message||'RPC rejected'),{status:r.status});return r.data},
  clearCloudMediaAccess(){},render(){},toast(x){log.push(x)},confirm(){return false},Date,JSON
 };
 vm.createContext(ctx);vm.runInContext(bridge.replace('const MVA_COMMUNITY_LIVE_ENABLED=false;','const MVA_COMMUNITY_LIVE_ENABLED=true;')+'\n'+lifecycle,ctx);
 const run=s=>vm.runInContext(s,ctx);
 try{
  const aRows=await run('mvaCommunityRpc(cloudSession)("inbox")');
  check(aRows.length===1&&aRows[0].recipient_id===A.userId,'application bridge reads own real test inbox A');
  const aId=aRows[0].id;
  await run('logoutProfile()');
  check(log.indexOf('simulated confirmed save')<log.indexOf('auth request')&&ctx.cloudSession===null&&ctx.storageMode==='local','actual app logout calls real Auth after simulated confirmed save');
  let r=await rpc(A,'counts');check(r.status===403&&r.data.message==='MVA_AUTH_REQUIRED','old token rejected at real server');
  ctx.cloudSession=B;ctx.cloudKey={};ctx.storageMode='cloud';
  const bRows=await run('mvaCommunityRpc(cloudSession)("inbox")');
  check(bRows.length===1&&bRows[0].recipient_id===B.userId&&bRows[0].id!==aId,'new real test account reads only own inbox');
  r=await rpc(B,'message',{id:aId});check(r.status>=400&&r.data.message==='MVA_MESSAGE_NOT_FOUND','new account cannot read prior account message');
  await run('logoutProfile()');r=await rpc(B,'counts');check(r.status===403,'second real session revoked by app logout');
  console.log('RESULT: '+n+' real isolated app bridge checks passed');
 }finally{
  for(const session of [A,B])try{await request('/auth/v1/logout?scope=local',{},session.token)}catch{}
 }
})().catch(err=>{console.error(err.message);process.exit(1)});

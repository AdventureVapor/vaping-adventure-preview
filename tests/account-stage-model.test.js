const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync(require('node:path').join(__dirname,'..','account-stage','stage.js'),'utf8');
const ids=["status","account","login-form","nickname-form","privacy-form","logout","forget","language","profile-panel","avatar-panel","nickname","accept-requests","receipts","nickname-status","privacy-status","session-panel","login-panel","password","email"];
const els=Object.fromEntries(ids.map(id=>[id,{id,value:"",checked:false,hidden:false,textContent:"",dataset:{},callbacks:{},addEventListener(k,f){this.callbacks[k]=f},querySelectorAll(){return[]},replaceChildren(){this.textContent=""}}]));
els.language.value="de";
const doc={visibilityState:"visible",documentElement:{},getElementById:id=>els[id],querySelectorAll:()=>[],addEventListener(){}};
const users={a:{id:"a",nickname:"QA Alpha",active:false,accept_requests:false,read_receipts:false,jpeg:null,visibility:"private"},b:{id:"b",nickname:"QA Beta",active:false,accept_requests:false,read_receipts:false}};
let mounts=0,destroys=0,avatarCall=null,calls=[],delayAvatar=false,finishAvatar=null;
const win={addEventListener(){},confirm:()=>true,MVAAccountAvatar:{mount(root,{rpc}){mounts++;root.hidden=false;avatarCall=rpc;return{destroy(){destroys++;root.hidden=true}}}}};
const fetch=async(url,opt)=>{
 const path=url.split(".supabase.co")[1],p=opt.body?JSON.parse(opt.body):{},user=users[(opt.headers.Authorization||"").replace("Bearer ","")];
 calls.push({path,method:opt.method,p,token:opt.headers.Authorization});
 function res(data,status=200){return{ok:status<300,status,json:async()=>data}}
 if(path.startsWith("/auth/v1/token?grant_type=password")){const k=p.email.split("@")[0];return res({access_token:k,refresh_token:"r",user:{id:k}})}
 if(path.startsWith("/auth/v1/logout"))return res({});
 if(!user)return res({message:"MVA_STAGING_ACCESS_REQUIRED"},403);
 if(path==="/auth/v1/user"){if(opt.method==="PUT"){if(p.data.mva_registration.nickname==="QA Beta")return res({message:"duplicate nickname",code:"23505"},400);if(p.data.mva_registration.keep!=="yes")throw Error("metadata lost");user.nickname=p.data.mva_registration.nickname}return res({id:user.id,user_metadata:{mva_registration:{nickname:user.nickname,keep:"yes"}}})}
 if(path.endsWith("stage_profile")){if(p.p_action==="account_profile_set"){Object.assign(user,p.p_payload);user.active=true}return res({user_id:user.id,identity_source:"account",nickname:user.nickname,active:user.active,accept_requests:user.accept_requests,read_receipts:user.read_receipts})}
 if(path.endsWith("stage_avatar")){if(delayAvatar){delayAvatar=false;return new Promise(resolve=>{finishAvatar=()=>resolve(res({jpeg:"/9j/AAAA",visibility:"private"}))})}return res({jpeg:null,visibility:"private"})}
 throw Error("unexpected request "+path);
};
new Function("document","window","fetch","AbortController","setTimeout","clearTimeout","setInterval",src)(doc,win,fetch,AbortController,setTimeout,clearTimeout,()=>{});
let count=0;const ck=(b,m)=>{assert.ok(b,m);count++};const event=()=>({preventDefault(){}});
async function login(k){els.email.value=k+"@example.invalid";els.password.value="synthetic";await els["login-form"].callbacks.submit(event())}
async function main(){
ck(els["profile-panel"].hidden,"initial locked");await login("denied");ck(els["profile-panel"].hidden&&els.status.textContent.includes("Zugriff verweigert"),"denied invite");
await login("a");ck(els.nickname.value==="QA Alpha"&&!els["profile-panel"].hidden&&els["avatar-panel"].hidden,"login profile");ck(els.password.value==="","password cleared");
els.nickname.value="QA Beta";await els["nickname-form"].callbacks.submit(event());ck(els["nickname-status"].textContent.includes("nicht verfügbar"),"duplicate");
els.nickname.value="QA Renamed";await els["nickname-form"].callbacks.submit(event());ck(users.a.nickname==="QA Renamed"&&els["nickname-status"].textContent.includes("bestätigt"),"rename confirmed");
els["accept-requests"].checked=true;await els["privacy-form"].callbacks.submit(event());ck(users.a.active&&mounts===1&&!els["avatar-panel"].hidden,"confirmed profile");await avatarCall("own");ck(calls.at(-1).path.endsWith("stage_avatar"),"avatar test RPC only");
const previous=avatarCall;delayAvatar=true;const inflight=previous("own").then(()=>false,()=>true);ck(typeof finishAvatar==="function","old avatar request in flight");await els.logout.callbacks.click(event());ck(els["profile-panel"].hidden&&els.nickname.value===""&&destroys===1,"logout clears");
await login("b");ck(els.nickname.value==="QA Beta"&&els["avatar-panel"].hidden,"account separation");let rejected=false;try{await previous("own")}catch{rejected=true}ck(rejected,"old session rejected");finishAvatar();ck(await inflight,"delayed old avatar response rejected after account switch");ck(els.nickname.value==="QA Beta"&&els["avatar-panel"].hidden,"late avatar response cannot change new account");
await els.logout.callbacks.click(event());await login("a");ck(els.nickname.value==="QA Renamed"&&!els["avatar-panel"].hidden,"relogin");
els.language.value="en";await els.language.callbacks.change(event());ck(doc.documentElement.lang==="en"&&!els["avatar-panel"].hidden,"language refreshed");
await els.logout.callbacks.click(event());ck(els["profile-panel"].hidden&&els["avatar-panel"].hidden,"signed out");
ck(calls.every(c=>!c.path.includes("mva_community")&&!c.path.includes("mva_staging_avatar")),"no legacy calls");
console.log('PASS',count,'simulated checks');
}
main().catch(e=>{console.error(e);process.exitCode=1});

const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(__dirname+'/../community-account.js','utf8');
const jpegA='/9j/AAA=',jpegB='/9j/BBB=',jpegC='/9j/CCC=';
const a={userId:'a',token:'A',communityConfirmed:true},b={userId:'b',token:'B',communityConfirmed:true},c={userId:'c',token:'C',communityConfirmed:true};
const images=new Map([[a,{jpeg:jpegA,visibility:'private'}],[b,{jpeg:jpegB,visibility:'contacts'}],[c,{jpeg:null,visibility:'private'}]]);
const requests=[],deferred=new Map(),active=new Map([[a,true],[b,true],[c,true]]);
const image={hidden:true,attrs:{},set src(v){this.attrs.src=v},get src(){return this.attrs.src},getAttribute(k){return this.attrs[k]||null},removeAttribute(k){delete this.attrs[k]}},initial={hidden:false,textContent:'A'};
let editorRPC;
const window={location:{origin:'https://adventurevapor.github.io',pathname:'/vaping-adventure-preview/'},MVA_CLOUD:{url:'https://ujdygsdljidczyfkudox.supabase.co'},MVAAccountAvatar:{mount(host,{rpc}){editorRPC=rpc;return{destroy(){}}}}};
const context=vm.createContext({window,document:{getElementById:x=>x==='profile-avatar'?image:x==='profile-initial'?initial:null,createElement:()=>({remove(){this.isConnected=false}})},cloudSession:a,storageMode:'cloud',signed:true,
 mvaCommunityLiveSigned:()=>context.signed&&context.storageMode==='cloud',
 mvaCommunityBlockSession:()=>{context.signed=false;window.MVACommunityAccount.reset()},
 mvaCommunityRpc:s=>async action=>{assert.equal(action,'status');requests.push([s,'status']);return{active:active.get(s)}},
 cloudFetch:async(path,{session,body})=>{assert.equal(path,'/rest/v1/rpc/mva_preview_avatar');const {p_action:action,p_payload:payload}=JSON.parse(body);requests.push([session,action]);
  if(action==='own'&&deferred.has(session))return deferred.get(session);
  if(action==='set'){images.set(session,payload);return payload}
  if(action==='remove'){const empty={jpeg:null,visibility:'private'};images.set(session,empty);return empty}
  assert.equal(action,'own');return images.get(session)
 }});
vm.runInContext(source,context);
const api=window.MVACommunityAccount;
const tick=()=>new Promise(r=>setImmediate(r));
const visible=jpeg=>{assert.equal(image.hidden,false);assert.equal(initial.hidden,true);assert.equal(image.src,'data:image/jpeg;base64,'+jpeg)};
const fallback=()=>{assert.equal(image.hidden,true);assert.equal(initial.hidden,false);assert.equal(image.src,undefined)};
const settingsPanel={isConnected:true,after(node){node.isConnected=true}};
(async()=>{
 api.refreshHeader(a);fallback();await tick();visible(jpegA);
 api.refreshHeader(a);api.refreshHeader(a);api.reset();await tick();visible(jpegA);
 assert.equal(requests.filter(([s,k])=>s===a&&k==='own').length,1);
 await api.settings(settingsPanel,a,'de');
 await editorRPC('own');visible(jpegA);
 await editorRPC('set',{jpeg:jpegC,visibility:'private'});visible(jpegC);
 await editorRPC('remove');fallback();
 await editorRPC('set',{jpeg:jpegA,visibility:'private'});visible(jpegA);
 context.storageMode='local';api.reset();fallback();api.refreshHeader(null);fallback();
 context.storageMode='cloud';context.cloudSession=b;let resolve;
 deferred.set(b,new Promise(r=>{resolve=r}));api.refreshHeader(b);await tick();fallback();
 context.cloudSession=c;api.reset();api.refreshHeader(c);await tick();fallback();
 resolve({jpeg:jpegB,visibility:'contacts'});await tick();fallback();
 context.cloudSession=b;deferred.delete(b);api.reset();api.refreshHeader(b);await tick();visible(jpegB);
 image.onerror();fallback();api.refreshHeader(b);fallback();
 context.signed=false;api.reset();fallback();
 context.signed=true;context.cloudSession=c;active.set(c,false);api.refreshHeader(c);await tick();fallback();
 assert.equal(requests.filter(([s,k])=>s===c&&k==='own').length,1);
 console.log('PASS: header avatar: private own image, session cache, editor save/remove, local/logout, stale response, decode failure, blocked session and inactive profile');
})().catch(err=>{console.error(err);process.exit(1)});

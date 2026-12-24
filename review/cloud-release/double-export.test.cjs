/* Real WebCrypto plus synthetic HTTP fixtures. No network or real contacts. */
const assert=require("node:assert/strict"),fs=require("node:fs"),os=require("node:os"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(__dirname,"../..");
global.window={};
for(const name of ["cloud-migration-codec.js","review/cloud-release/double-export.js"])vm.runInThisContext(fs.readFileSync(path.join(root,name),"utf8"));
const types=window.MVACloudMigrationCodec.types;
const url="https://ujdygsdljidczyfkudox.supabase.co",apiKey="sb_publishable_synthetic",password="test-login-password",passphrase="separate synthetic backup phrase with length";
const uid="a0000000-0000-4000-8000-000000000001",other="a0000000-0000-4000-8000-000000000002";
const enc=new TextEncoder(),dec=new TextDecoder(),b64=x=>Buffer.from(x).toString("base64"),bytes=s=>Buffer.from(s,"base64"),random=n=>crypto.getRandomValues(new Uint8Array(n));
async function keyFor(pass,salt){const m=await crypto.subtle.importKey("raw",enc.encode(pass),"PBKDF2",false,["deriveKey"]);return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:600000,hash:"SHA-256"},m,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}
async function seal(key,data,aad){const iv=random(12);const result=await crypto.subtle.encrypt({name:"AES-GCM",iv,...(aad?{additionalData:enc.encode(aad)}:{})},key,data);return {iv:b64(iv),ciphertext:b64(result)}}
async function wrap(pass,raw){const salt=random(16);return {salt:b64(salt),...await seal(await keyFor(pass,salt),raw)}}
const copy=x=>JSON.parse(JSON.stringify(x));
const now="2026-12-24T09:00:00Z";
const inline=(mime,b)=>"data:"+mime+";base64,"+b64(b);
async function fixture(version=2){
 const objects=new Map(),calls=[];let salt=random(16),raw=random(32);
 const key=version===1?await keyFor(password,salt):await crypto.subtle.importKey("raw",raw,{name:"AES-GCM"},false,["encrypt","decrypt"]);
 const currentWrap=version===2?await wrap(password,raw):null;
 const recovery=version===2?await wrap("fixture-recovery-secret",raw):null;
 const old=version===2?await wrap("previous-password",raw):null;
 const user={id:uid,app_metadata:{mva_preview_runtime:true,mva_community_preview:true,mva_legacy_writes_blocked:false},user_metadata:version===2?{mva_preview_password_wrap:currentWrap,mva_preview_recovery_wrap:recovery}:{}};
 const pic=Buffer.from([1,2,3,4]),pdf=Buffer.from("%PDF-1.4 fixture"),pic2=Buffer.from([7,6,5]);
 const legacy={entries:[{id:"old",notes:"private-old-test"}],devices:[{id:"d",photo:inline("image/jpeg",pic2),manualData:inline("application/pdf",pdf)}],strains:[],photos:[{id:"p",caption:"old caption",src:inline("image/png",pic)}],game:{xp:5},controlledVaping:{},settings:{language:"de"}};
 async function media(kind,mime,data){
  const mediaPath=uid+"/"+crypto.randomUUID()+".bin";
  const box=await seal(key,data,"MVA-MEDIA-v1|"+mediaPath+"|"+kind+"|"+mime);
  const ref={v:1,storage:"supabase",bucket:"mva-private-media",path:mediaPath,kind,mime,iv:box.iv,size:data.length};
  objects.set(mediaPath,bytes(box.ciphertext));return ref;
 }
 const current=copy(legacy);current.entries=[{id:"new",notes:"private-new-test"}];current.photos[0].caption="new caption";
 current.photos[0].src=await media("photo","image/png",pic);
 current.devices.push({id:"new-device",photo:await media("device-photo","image/jpeg",pic2)});
 current.devices[0].photo=await media("device-photo","image/jpeg",pic2);current.devices[0].manualData=await media("pdf","application/pdf",pdf);
 // One shared remote media in Legacy, independent from other inline media.
 legacy.devices[0].manualData=current.devices[0].manualData;
 const legacyPayload={v:version,...(version===1?{salt:b64(salt)}:{envelope:{v:1,password:old,recovery}}),...await seal(key,enc.encode(JSON.stringify(legacy)))};
 const state={user,legacy:[{user_id:uid,payload:legacyPayload,updated_at:now}],groups:[],objects,failAuth:false,wrongSignIn:false,hook:null};
 for(const [i,t] of types.entries()){
  const revision=i+1;
  state.groups.push({user_id:uid,data_type:t,revision,updated_at:now,payload:{v:1,algorithm:"A256GCM",revision,...await seal(key,enc.encode(JSON.stringify(current[t])),"MVA-DATA-v1|"+uid+"|"+t+"|"+revision)}});
 }
 function json(x){return new Response(JSON.stringify(x),{headers:{"Content-Type":"application/json"}})}
 const fetcher=async(raw,o)=>{
  const u=new URL(raw);assert.equal(u.origin,url);assert.equal(o.redirect,"error");assert.equal(o.cache,"no-store");calls.push([o.method,u.pathname]);state.hook?.(u,o);
  if(u.pathname==="/auth/v1/token"){
   assert.equal(o.method,"POST");assert.equal(u.searchParams.get("grant_type"),"password");assert.equal(JSON.parse(o.body).password,password);return json({access_token:"synthetic-token",user:{id:state.wrongSignIn?other:uid}});
  }
  assert.equal(o.method,"GET");assert.equal(o.headers.Authorization,"Bearer synthetic-token");assert.equal(o.body,undefined);
  if(u.pathname==="/auth/v1/user")return state.failAuth?new Response("",{status:401}):json(state.user);
  if(u.pathname==="/rest/v1/mva_saves"||u.pathname==="/rest/v1/mva_data"){assert.equal(u.searchParams.get("user_id"),"eq."+uid);return json(u.pathname.endsWith("saves")?state.legacy:state.groups)}
  const p=u.pathname.replace("/storage/v1/object/authenticated/mva-private-media/","");
  assert.ok(p.startsWith(uid+"/"));return objects.has(p)?new Response(objects.get(p)):new Response("",{status:404});
 };
 async function replaceGroup(type,data){const row=state.groups.find(r=>r.data_type===type);Object.assign(row.payload,await seal(key,enc.encode(JSON.stringify(data)),"MVA-DATA-v1|"+uid+"|"+type+"|"+row.revision))}
 return {state,fetcher,calls,legacy,current,replaceGroup};
}
function session(f){return window.MVADoubleExport.create({url,apiKey,fetcher:f.fetcher})}
const params={email:"fixture@example.invalid",password,passphrase};
async function openFile(text){const box=JSON.parse(text);const {ciphertext,...h}=box;const key=await keyFor(passphrase,bytes(h.salt));return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:bytes(h.iv),additionalData:enc.encode(JSON.stringify(h))},key,bytes(ciphertext))))}
async function run(){
 const f=await fixture();const s=session(f);const out=await s.prepare(params);
 assert.deepEqual(out.report.different,["entries","devices","photos"]);assert.equal(out.report.legacyMedia,3);assert.equal(out.report.groupMedia,4);
 assert.ok(!out.legacyFile.includes("private-old-test"));assert.ok(!out.groupFile.includes("private-new-test"));assert.ok(!out.legacyFile.includes(uid));assert.ok(!out.legacyFile.includes(password));
 assert.notEqual(JSON.parse(out.legacyFile).salt,JSON.parse(out.groupFile).salt);assert.notEqual(JSON.parse(out.legacyFile).iv,JSON.parse(out.groupFile).iv);
 const l=await openFile(out.legacyFile),g=await openFile(out.groupFile);
 assert.deepEqual(l.original,f.state.legacy[0]);assert.deepEqual(g.original,f.state.groups);assert.equal(l.account.id,uid);assert.deepEqual(l.account.passwordWrap,f.state.user.user_metadata.mva_preview_password_wrap);assert.equal(l.media.length,1);assert.equal(g.media.length,4);assert.equal(l.portable.photos[0].caption,"old caption");assert.equal(g.portable.photos[0].caption,"new caption");assert.ok(g.portable.devices[0].manualData.startsWith("data:application/pdf;base64,"));
 for(const p of [...l.media,...g.media])assert.deepEqual(bytes(p.ciphertext),f.state.objects.get(p.path));
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),"mva-dual-synthetic-"));
 try{
  const a=path.join(dir,"legacy.mva-backup"),b=path.join(dir,"groups.mva-backup");fs.writeFileSync(a,out.legacyFile,{mode:0o600});fs.writeFileSync(b,out.groupFile,{mode:0o600});
  const args={legacyFile:fs.readFileSync(a,"utf8"),groupFile:fs.readFileSync(b,"utf8"),passphrase};
  assert.equal((await s.verifyFiles(args)).verified,true);
  await assert.rejects(s.verifyFiles({...args,legacyFile:args.groupFile,groupFile:args.legacyFile}));
  await assert.rejects(s.verifyFiles({...args,passphrase:"incorrect backup passphrase"}));
  const box=JSON.parse(args.groupFile),c=bytes(box.ciphertext);c[0]^=1;box.ciphertext=b64(c);
  await assert.rejects(s.verifyFiles({...args,groupFile:JSON.stringify(box)}));
  f.state.groups[0].revision++;f.state.groups[0].payload.revision++;await assert.rejects(s.verifyFiles(args),/Sicherheitsstopp/);f.state.groups[0].revision--;f.state.groups[0].payload.revision--;
  const mediaPath=f.state.objects.keys().next().value,wire=f.state.objects.get(mediaPath);f.state.objects.set(mediaPath,Buffer.from(wire).fill(0));
  await assert.rejects(s.verifyFiles(args),/Medienobjekt/);f.state.objects.set(mediaPath,wire);
  f.state.user.id=other;await assert.rejects(s.verifyFiles(args),/Kontobindung/);f.state.user.id=uid;
  f.state.user.user_metadata.mva_preview_password_wrap={};await assert.rejects(s.verifyFiles(args),/Kontobindung/);f.state.user.user_metadata.mva_preview_password_wrap=l.account.passwordWrap;
  f.state.failAuth=true;await assert.rejects(s.verifyFiles(args),/HTTP 401/);f.state.failAuth=false;
  s.close();await assert.rejects(s.verifyFiles(args),/beendet/);
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
 assert.equal(f.calls.filter(x=>x[0]==="POST").length,1);assert.ok(f.calls.every(x=>x[0]==="GET"||x[1]==="/auth/v1/token"));
 console.log("PASS v2 current wrap, two independent encrypted files, real disk read-back, divergent metadata/media, wrong passphrase/swapped/tampered files, stale revision, media mutation, identity/wrap change, revoked session, close; only auth POST and GET.");
 const v1=await fixture(1),a=session(v1),v=await a.prepare(params);assert.equal((await a.verifyFiles({...v,passphrase})).verified,true);a.close();
 console.log("PASS v1 legacy-derived key, complete portable paired export and read-back.");
 for(const [name,change] of [
  ["missing group",x=>x.groups.pop()],["duplicate group",x=>x.groups[1]=x.groups[0]],["foreign group",x=>x.groups[0].user_id=other],
  ["foreign legacy",x=>x.legacy[0].user_id=other],["wrong auth identity",x=>x.wrongSignIn=true],["not double-write",x=>x.user.app_metadata.mva_legacy_writes_blocked=true],
  ["malformed marker",x=>x.user.app_metadata.mva_legacy_writes_blocked="false"],["no pilot invitation",x=>x.user.app_metadata.mva_community_preview=false],["missing media",x=>x.objects.delete(x.objects.keys().next().value)],
  ["tampered media",x=>x.objects.get(x.objects.keys().next().value)[0]^=1],["wrong active wrap",x=>x.user.user_metadata.mva_preview_password_wrap=x.legacy[0].payload.envelope.password],
  ["ciphertext mutation",x=>{const box=x.groups[0].payload,c=bytes(box.ciphertext);c[0]^=1;box.ciphertext=b64(c)}],
  ["concurrent change during prepare",x=>{let count=0;x.hook=u=>{if(u.pathname==="/rest/v1/mva_data"&&++count===2)x.groups[0].revision++}}]
 ]){
  const f=await fixture();change(f.state);await assert.rejects(session(f).prepare(params),undefined,name);
  assert.ok(f.calls.every(x=>x[0]==="GET"||x[1]==="/auth/v1/token"));
 }
 console.log("PASS 13 preparation stop scenarios (no exported pair, no data writes).");
 for(const [name,mutate] of [
  ["foreign media path",d=>d[0].src.path=other+"/"+crypto.randomUUID()+".bin"],
  ["malformed inline media",d=>d[0].src="data:image/png;base64,%%%"],
  ["unexpected media type",d=>d[0].src="https://fixture.invalid/private-image"]
 ]){
  const f=await fixture();mutate(f.current.photos);await f.replaceGroup("photos",f.current.photos);
  await assert.rejects(session(f).prepare(params),undefined,name);
  assert.ok(f.calls.every(x=>x[0]==="GET"||x[1]==="/auth/v1/token"));
 }
 console.log("PASS foreign media, malformed embedded media, and unrecognized URL rejected; no external request.");
 const wrong=await fixture();assert.throws(()=>window.MVADoubleExport.create({url:"https://other.invalid",apiKey,fetcher:wrong.fetcher}));
 await assert.rejects(session(wrong).prepare({...params,passphrase:password}));assert.equal(wrong.calls.length,0);
 console.log("PASS wrong project and insecure backup passphrase fail before any request.");
}
module.exports={fixture,params,url,apiKey,uid};
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1});

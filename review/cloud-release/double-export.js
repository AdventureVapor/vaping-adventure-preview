/* Release review only. Auth POST establishes one ephemeral session; all data requests are GET.
 * No normal app runtime, writes, RPC, uploads, token refresh or browser persistence. */
(function(){
"use strict";
const TYPES=["entries","devices","strains","photos","game","controlledVaping","settings"];
const FORMAT="mva-double-export-v1", ITER=600000, enc=new TextEncoder(), dec=new TextDecoder("utf-8",{fatal:true});
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const clone=x=>JSON.parse(JSON.stringify(x));
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==="object"?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
const same=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
const fail=m=>{throw Error(m)};
const b64=x=>{let s="";const a=new Uint8Array(x);for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)};
function bytes(s){
 if(typeof s!=="string"||!s.length||!/^[A-Za-z0-9+/]+={0,2}$/.test(s)||s.length%4!==0)fail("Ungültiges Base64-Feld.");
 const x=Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 if(b64(x)!==s)fail("Ungültiges Base64-Feld.");
 return x;
}
const random=n=>crypto.getRandomValues(new Uint8Array(n));
async function keyFor(pass,salt){
 const material=await crypto.subtle.importKey("raw",enc.encode(pass),"PBKDF2",false,["deriveKey"]);
 return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:ITER,hash:"SHA-256"},material,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
}
async function decrypt(key,box,aad){
 const iv=bytes(box.iv);if(iv.length!==12)fail("Ungültiger IV.");
 return new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv,...(aad?{additionalData:enc.encode(aad)}:{})},key,bytes(box.ciphertext)));
}
const passOK=p=>typeof p==="string"&&p.length>=16&&p.length<=1024;
function identity(user){
 if(!uuid.test(user?.id||"")||user.app_metadata?.mva_preview_runtime!==true||user.app_metadata?.mva_community_preview!==true||(Object.hasOwn(user.app_metadata,"mva_legacy_writes_blocked")&&user.app_metadata.mva_legacy_writes_blocked!==false))fail("Konto nicht für diesen Doppel-Schreibweg-Abgleich geeignet.");
 const meta=user.user_metadata||{};
 return {id:user.id,previewRuntime:true,previewCommunity:true,legacyBlocked:user.app_metadata?.mva_legacy_writes_blocked??null,
   passwordWrap:meta.mva_preview_password_wrap??null,recoveryWrap:meta.mva_preview_recovery_wrap??null};
}
async function unlocked(original,auth,pass){
 const box=original.payload;
 let key;
 if(box?.v===2&&box.envelope?.v===1){
  const wrap=auth.passwordWrap??box.envelope.password;
  if(!wrap||bytes(wrap.salt).length!==16)fail("Passwortumschlag ungültig.");
  const raw=await decrypt(await keyFor(pass,bytes(wrap.salt)),wrap);
  if(raw.length!==32)fail("Datenschlüssel ungültig.");
  try{key=await crypto.subtle.importKey("raw",raw,{name:"AES-GCM"},false,["decrypt"])}finally{raw.fill(0)}
 }else if(box?.v===1){
  if(auth.passwordWrap!==null||auth.recoveryWrap!==null||bytes(box.salt).length!==16)fail("Unvereinbarer Legacy-Schlüsselumschlag.");
  key=await keyFor(pass,bytes(box.salt));
 }else fail("Unbekanntes Legacy-Format.");
 return {key,snapshot:JSON.parse(dec.decode(await decrypt(key,box)))};
}
function originalRows(legacy,rows,id){
 if(!Array.isArray(legacy)||legacy.length!==1||legacy[0].user_id!==id||!legacy[0].payload||typeof legacy[0].updated_at!=="string")fail("Genau ein eigener Legacy-Spielstand erforderlich.");
 if(!Array.isArray(rows)||rows.length!==7)fail("Genau sieben Datengruppen erforderlich.");
 const map=new Map();
 for(const row of rows){
  if(row.user_id!==id||!TYPES.includes(row.data_type)||map.has(row.data_type)||typeof row.updated_at!=="string"||
     !Number.isSafeInteger(row.revision)||row.revision<1||row.payload?.v!==1||row.payload?.algorithm!=="A256GCM"||row.payload?.revision!==row.revision)fail("Ungültige, fremde oder doppelte Gruppe.");
  map.set(row.data_type,row);
 }
 return clone({legacy:legacy[0],groups:TYPES.map(t=>map.get(t))});
}
async function groupSnapshot(rows,id,key){
 const records={};
 for(const row of rows){
  const type=row.data_type;
  const data=JSON.parse(dec.decode(await decrypt(key,row.payload,"MVA-DATA-v1|"+id+"|"+type+"|"+row.revision)));
  records[type]={data,revision:row.revision,exists:true};
 }
 return window.MVACloudMigrationCodec.prepareLegacySnapshot(records).snapshot;
}
const mimeOK=m=>typeof m==="string"&&/^(image\/[a-z0-9.+-]+|application\/pdf)$/.test(m);
function refOK(ref,id){
 const parts=typeof ref.path==="string"?ref.path.split("/"):[];
 return ref.v===1&&ref.storage==="supabase"&&ref.bucket==="mva-private-media"&&parts.length===2&&parts[0]===id&&
  /^[0-9a-f-]{36}\.bin$/i.test(parts[1])&&uuid.test(parts[1].slice(0,-4))&&
  ["photo","device-photo","pdf"].includes(ref.kind)&&mimeOK(ref.mime)&&(ref.kind==="pdf")===(ref.mime==="application/pdf")&&
  Number.isSafeInteger(ref.size)&&ref.size>0&&ref.size<=4194304;
}
async function materialize(snapshot,id,key,readMedia,cache){
 const media=new Map();let total=0;
 async function visit(v){
  if(typeof v==="string"&&v.startsWith("data:")){
   const m=/^data:([^;,]+);base64,([\s\S]+)$/.exec(v);
   if(!m||!mimeOK(m[1]))fail("Unbekannte eingebettete Mediendatei.");
   const raw=bytes(m[2]); total++;return "data:"+m[1]+";base64,"+b64(raw);
  }
  if(Array.isArray(v)){const a=[];for(const x of v)a.push(await visit(x));return a}
  if(v&&typeof v==="object"){
   if(v.storage==="supabase"){
    if(!refOK(v,id))fail("Ungültige oder fremde Medienreferenz.");
    let wire=cache.get(v.path);
    if(!wire){wire=await readMedia(v.path);cache.set(v.path,wire)}
    if(wire.length!==v.size+16)fail("Mediengröße weicht ab.");
    const raw=await decrypt(key,{iv:v.iv,ciphertext:b64(wire)},"MVA-MEDIA-v1|"+v.path+"|"+v.kind+"|"+v.mime);
    if(raw.length!==v.size)fail("Mediengröße weicht ab.");
    media.set(v.path,{path:v.path,ciphertext:b64(wire)});
    total++;
    return "data:"+v.mime+";base64,"+b64(raw);
   }
   const pairs=[];for(const k of Object.keys(v))pairs.push([k,await visit(v[k])]);
   return Object.fromEntries(pairs);
  }
  return v;
 }
 // Validate known media slots, including malformed non-data strings. Unknown root fields stop via codec.
 const s=window.MVACloudMigrationCodec.split(snapshot);
 for(const [items,fields] of [[s.photos,["src"]],[s.devices,["photo","manualData"]]])
  for(const item of items)for(const field of fields){const v=item?.[field];if(v!=null&&v!==""&&!(typeof v==="string"&&v.startsWith("data:"))&&!(v&&typeof v==="object"&&v.storage==="supabase"))fail("Unbekanntes Medienformat im Spielstand.")}
 const portable=await visit(snapshot);
 return {portable,media:[...media.values()].sort((a,b)=>a.path.localeCompare(b.path)),mediaCount:total};
}
function header(source,pairId,salt,iv){return {format:FORMAT,source,pairId,kdf:"PBKDF2-SHA256",iterations:ITER,salt:b64(salt),iv:b64(iv)}}
async function seal(data,pass){
 if(!passOK(pass))fail("Sicherungspassphrase muss mindestens 16 Zeichen haben.");
 const salt=random(16),iv=random(12),h=header(data.source,data.pairId,salt,iv);
 const cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:enc.encode(JSON.stringify(h))},await keyFor(pass,salt),enc.encode(JSON.stringify(data)));
 return JSON.stringify({...h,ciphertext:b64(cipher)});
}
async function open(text,pass){
 if(!passOK(pass))fail("Sicherungspassphrase ungültig.");
 const box=JSON.parse(text);
 if(box.format!==FORMAT||!["legacy","groups"].includes(box.source)||!uuid.test(box.pairId)||box.kdf!=="PBKDF2-SHA256"||box.iterations!==ITER||
    bytes(box.salt).length!==16||bytes(box.iv).length!==12)fail("Unbekanntes Sicherungsformat.");
 const h=header(box.source,box.pairId,bytes(box.salt),bytes(box.iv));
 const data=JSON.parse(dec.decode(await decrypt(await keyFor(pass,bytes(box.salt)),box,JSON.stringify(h))));
 if(data.format!==FORMAT||data.source!==box.source||data.pairId!==box.pairId||!uuid.test(data.account?.id||""))fail("Sicherungsbindung ungültig.");
 return data;
}
// Restore the exported snapshot from its original ciphertext and bundled media
// without a server session. Do not trust the outer package's portable copy alone.
// This is an in-memory recovery rehearsal; it deliberately returns no private data.
async function verifyOfflineRecovery({legacyFile,groupFile,passphrase,originalPassword}){
 if([legacyFile,groupFile].some(t=>typeof t!=="string"||t.length>256*1024*1024)||
    typeof originalPassword!=="string"||!originalPassword.length||originalPassword.length>1024)fail("Ungültige Wiederherstellungsdaten.");
 const [l,g]=await Promise.all([open(legacyFile,passphrase),open(groupFile,passphrase)]);
 const auth=l.account;
 if(l.source!=="legacy"||g.source!=="groups"||l.pairId!==g.pairId||
    typeof l.createdAt!=="string"||!Number.isFinite(Date.parse(l.createdAt))||l.createdAt!==g.createdAt||
    !same(auth,g.account)||auth.previewRuntime!==true||auth.previewCommunity!==true||
    ![null,false].includes(auth.legacyBlocked)||!Object.hasOwn(auth,"passwordWrap")||!Object.hasOwn(auth,"recoveryWrap"))
  fail("Sicherungspaar oder Kontobindung ungültig.");
 const original=originalRows([l.original],g.original,auth.id);
 const {key,snapshot}=await unlocked(original.legacy,auth,originalPassword);
 const groupData=await groupSnapshot(original.groups,auth.id,key);
 async function restore(packageData,source){
  if(!Array.isArray(packageData.media)||!Number.isSafeInteger(packageData.mediaCount)||packageData.mediaCount<0||
     !packageData.portable||typeof packageData.portable!=="object"||Array.isArray(packageData.portable))
   fail("Sicherungsmedien ungültig.");
  const objects=new Map();
  for(const entry of packageData.media){
   if(!entry||typeof entry.path!=="string"||objects.has(entry.path))fail("Doppelte oder ungültige Medienobjekte.");
   objects.set(entry.path,bytes(entry.ciphertext));
  }
  const recovered=await materialize(source,auth.id,key,async path=>{
   if(!objects.has(path))fail("Medienobjekt fehlt im Sicherungspaket.");
   return objects.get(path);
  },new Map());
  if(!same(recovered.portable,packageData.portable)||!same(recovered.media,packageData.media)||
     recovered.mediaCount!==packageData.mediaCount||recovered.media.length!==objects.size)
   fail("Wiederhergestellte Daten stimmen nicht mit der gespeicherten Kopie überein.");
  return {mediaValues:recovered.mediaCount,encryptedObjects:recovered.media.length};
 }
 const legacy=await restore(l,snapshot),groups=await restore(g,groupData);
 return {verified:true,legacyFormat:original.legacy.payload.v,groupsVerified:original.groups.length,legacy,groups};
}
function create({url,apiKey,fetcher=globalThis.fetch}={}){
 if(url!=="https://ujdygsdljidczyfkudox.supabase.co"||typeof apiKey!=="string"||!apiKey.startsWith("sb_publishable_"))fail("Falsches Cloud-Projekt.");
 let token=null,auth=null,prepared=null,controller=new AbortController(),closed=false,busy=false;
 const alive=()=>{if(closed||controller.signal.aborted)fail("Prüfsitzung beendet.")};
 async function request(path,{login=null,media=false}={}){
  alive();
  const authOnly=path==="/auth/v1/token?grant_type=password";
  if(authOnly!==!!login||(!authOnly&&!token))fail("Unerlaubte Anfrage.");
  const allowed=path==="/auth/v1/user"||/^\/rest\/v1\/mva_(saves|data)\?/.test(path)||/^\/storage\/v1\/object\/authenticated\/mva-private-media\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.bin$/i.test(path);
  if(!authOnly&&!allowed)fail("Nur Lesezugriffe erlaubt.");
  const response=await fetcher(url+path,{method:authOnly?"POST":"GET",headers:{apikey:apiKey,...(authOnly?{"Content-Type":"application/json"}:{Authorization:"Bearer "+token})},
    ...(authOnly?{body:JSON.stringify(login)}:{}),signal:controller.signal,cache:"no-store",credentials:"omit",redirect:"error",referrerPolicy:"no-referrer"});
  alive();if(!response.ok)fail("Cloud-Lesezugriff fehlgeschlagen (HTTP "+response.status+").");
  const result=media?new Uint8Array(await response.arrayBuffer()):await response.json();alive();return result;
 }
 async function confirmed(){const a=identity(await request("/auth/v1/user"));if(!same(a,auth))fail("Kontobindung oder Schlüsselumschlag geändert.");return a}
 async function readOriginal(){
  await confirmed();const q="&user_id=eq."+encodeURIComponent(auth.id);
  const [l,g]=await Promise.all([request("/rest/v1/mva_saves?select=user_id,payload,updated_at"+q),request("/rest/v1/mva_data?select=user_id,data_type,payload,revision,updated_at"+q)]);
  await confirmed();return originalRows(l,g,auth.id);
 }
 const readMedia=path=>request("/storage/v1/object/authenticated/mva-private-media/"+path,{media:true});
 async function recheck(original,cache){
  if(!same(original,await readOriginal()))fail("Cloud-Daten während der Prüfung geändert. Sicherheitsstopp.");
  for(const [path,wire] of cache)if(b64(await readMedia(path))!==b64(wire))fail("Medienobjekt während der Prüfung geändert.");
  if(!same(original,await readOriginal()))fail("Cloud-Daten während der Prüfung geändert. Sicherheitsstopp.");
 }
 function close(){closed=true;controller.abort();token=null;auth=null;prepared=null}
 async function prepare({email,password,passphrase}){
  if(busy||token||prepared)fail("Nur eine Prüfung je Sitzung.");alive();busy=true;
  try{
   if(!passOK(passphrase)||passphrase===password)fail("Separate Sicherungspassphrase erforderlich (mindestens 16 Zeichen).");
   const signed=await request("/auth/v1/token?grant_type=password",{login:{email,password}});
   if(typeof signed?.access_token!=="string"||!signed.access_token||!uuid.test(signed.user?.id||""))fail("Anmeldung fehlgeschlagen.");
   token=signed.access_token;auth=identity(await request("/auth/v1/user"));
   if(auth.id!==signed.user.id)fail("Auth-ID stimmt nicht überein.");
   const original=await readOriginal(),{key,snapshot}=await unlocked(original.legacy,auth,password);
   password=null;
   const groups=await groupSnapshot(original.groups,auth.id,key),cache=new Map();
   const l=await materialize(snapshot,auth.id,key,readMedia,cache),g=await materialize(groups,auth.id,key,readMedia,cache);
   const pairId=crypto.randomUUID(),common={format:FORMAT,pairId,account:clone(auth),createdAt:new Date().toISOString()};
   const legacy={...common,source:"legacy",original:original.legacy,...l},group={...common,source:"groups",original:original.groups,...g};
   // Compare full fields; only normalize media representation and legacy alias, not metadata.
   const ls=window.MVACloudMigrationCodec.split(l.portable),gs=window.MVACloudMigrationCodec.split(g.portable);
   const matches=t=>(Object.hasOwn(l.portable,t)||(t==="photos"&&Object.hasOwn(l.portable,"Fotos")))&&same(ls[t],gs[t]);
   const report={matching:TYPES.filter(matches),different:TYPES.filter(t=>!matches(t)),legacyMedia:l.mediaCount,groupMedia:g.mediaCount};
   const legacyFile=await seal(legacy,passphrase),groupFile=await seal(group,passphrase);
   if(!same(await open(legacyFile,passphrase),legacy)||!same(await open(groupFile,passphrase),group))fail("Interner Verschlüsselungs-Rücklesefehler.");
   await recheck(original,cache);alive();
   // Only encrypted payloads and original encrypted baseline retained after preparation.
   prepared={pairId,legacyFile,groupFile,original,cache,report};
   return {pairId,legacyFile,groupFile,report:clone(report)};
  }catch(e){close();throw e}finally{busy=false}
 }
 async function verifyFiles({legacyFile,groupFile,passphrase}){
  alive();if(busy||!prepared)fail("Keine vorbereitete Sicherung.");busy=true;
  try{
   const p=prepared;
   const [l,g,expectedL,expectedG]=await Promise.all([open(legacyFile,passphrase),open(groupFile,passphrase),open(p.legacyFile,passphrase),open(p.groupFile,passphrase)]);
   if(l.source!=="legacy"||g.source!=="groups"||l.pairId!==p.pairId||g.pairId!==p.pairId||!same(l.account,auth)||!same(g.account,auth)||!same(l,expectedL)||!same(g,expectedG))fail("Dateien, Konto oder Sicherungspaar stimmen nicht überein.");
   await recheck(p.original,p.cache);alive();
   return {verified:true,report:clone(p.report)};
  }finally{busy=false}
 }
 return Object.freeze({prepare,verifyFiles,close});
}
window.MVADoubleExport=Object.freeze({create,verifyOfflineRecovery});
})();

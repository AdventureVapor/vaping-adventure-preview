/* Offline comparison of previously verified MVA double-export files. No fetch,
 * cloud credentials, persistence, uploads, writes, imports or merge operation. */
(function(){
"use strict";
const FORMAT="mva-double-export-v1",ITER=600000,TYPES=["entries","devices","strains","photos","game","controlledVaping","settings"];
const FOCUS=["entries","game","controlledVaping","settings"];
const enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true}),uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const object=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
const has=(x,k)=>Object.hasOwn(x,k);
const canonical=v=>Array.isArray(v)?v.map(canonical):object(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
const same=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
const fail=()=>{throw Error("Sicherungspaar oder Format konnte nicht bestätigt werden.")};
function bytes(s){
 if(typeof s!=="string"||!s.length||s.length%4!==0||!/^[A-Za-z0-9+/]+={0,2}$/.test(s))fail();
 const a=Uint8Array.from(atob(s),x=>x.charCodeAt(0));
 let str="";for(let i=0;i<a.length;i+=8192)str+=String.fromCharCode(...a.subarray(i,i+8192));
 if(btoa(str)!==s)fail();return a;
}
async function open(text,pass,expected){
 if(typeof pass!=="string"||pass.length<16||pass.length>1024||typeof text!=="string"||text.length>256*1024*1024)fail();
 const b=JSON.parse(text);
 if(b.format!==FORMAT||b.source!==expected||!uuid.test(b.pairId)||b.kdf!=="PBKDF2-SHA256"||b.iterations!==ITER)fail();
 const salt=bytes(b.salt),iv=bytes(b.iv);if(salt.length!==16||iv.length!==12)fail();
 const header={format:FORMAT,source:b.source,pairId:b.pairId,kdf:b.kdf,iterations:b.iterations,salt:b.salt,iv:b.iv};
 const material=await crypto.subtle.importKey("raw",enc.encode(pass),"PBKDF2",false,["deriveKey"]);
 const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:ITER,hash:"SHA-256"},material,{name:"AES-GCM",length:256},false,["decrypt"]);
 const p=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv,additionalData:enc.encode(JSON.stringify(header))},key,bytes(b.ciphertext))));
 if(p.format!==FORMAT||p.source!==expected||p.pairId!==b.pairId||!object(p.account)||!uuid.test(p.account.id)||typeof p.createdAt!=="string"||!object(p.portable)||!Array.isArray(p.media)||!Number.isSafeInteger(p.mediaCount)||p.mediaCount<0)fail();
 return p;
}
function groups(snapshot,requireAll){
 if(Object.keys(snapshot).some(k=>!TYPES.includes(k)&&k!=="Fotos"))fail();
 if(has(snapshot,"Fotos")&&has(snapshot,"photos")&&!same(snapshot.Fotos,snapshot.photos))fail();
 const result={};
 for(const t of TYPES){
  const present=has(snapshot,t)||(t==="photos"&&has(snapshot,"Fotos"));
  if(requireAll&&!present)fail();
  if(!present){result[t]={present:false,data:undefined};continue}
  const data=has(snapshot,t)?snapshot[t]:snapshot.Fotos;
  if((["entries","devices","strains","photos"].includes(t)?!Array.isArray(data):!object(data)))fail();
  result[t]={present:true,data};
 }
 return result;
}
function verifyBinding(l,g){
 if(l.pairId!==g.pairId||l.createdAt!==g.createdAt||!same(l.account,g.account)||l.original?.user_id!==l.account.id||!object(l.original.payload)||![1,2].includes(l.original.payload.v))fail();
 if(!Array.isArray(g.original)||g.original.length!==7)fail();
 const seen=new Set();
 for(const r of g.original){
  if(r.user_id!==g.account.id||!TYPES.includes(r.data_type)||seen.has(r.data_type)||!Number.isSafeInteger(r.revision)||r.revision<1||r.payload?.v!==1||r.payload?.algorithm!=="A256GCM"||r.payload?.revision!==r.revision)fail();
  seen.add(r.data_type);
 }
}
function fields(a,b){
 const aa=a.present?a.data:{},bb=b.present?b.data:{};
 const left=[],right=[],changed=[],equal=[];
 for(const k of new Set([...Object.keys(aa),...Object.keys(bb)])){
  if(!has(bb,k))left.push(k);else if(!has(aa,k))right.push(k);else if(same(aa[k],bb[k]))equal.push(k);else changed.push(k);
 }
 const col=(k)=>({field:k,legacyPresent:has(aa,k),groupsPresent:has(bb,k),legacy:has(aa,k)?aa[k]:undefined,groups:has(bb,k)?bb[k]:undefined});
 return {summary:{legacyPresent:a.present,groupsPresent:b.present,legacyOnly:left.length,groupsOnly:right.length,changed:changed.length,equal:equal.length},details:[...left,...right,...changed].map(col)};
}
function entries(a,b){
 const aa=a.present?a.data:[],bb=b.present?b.data:[];
 const map=rows=>{const m=new Map();for(const e of rows){const id=e?.id;if(!object(e)||!(typeof id==="string"&&id.length>0||Number.isSafeInteger(id))||m.has(id))return null;m.set(id,e)}return m};
 const l=map(aa),g=map(bb);
 if(!l||!g)return {summary:{legacyPresent:a.present,groupsPresent:b.present,legacyTotal:aa.length,groupsTotal:bb.length,identityAmbiguous:true},details:{reason:"Fehlende oder doppelte Eintrags-ID. Kein automatischer ID-Abgleich.",legacy:aa,groups:bb}};
 const left=[],right=[],changed=[],equal=[];
 for(const [id,item] of l){if(!g.has(id))left.push(item);else if(same(item,g.get(id)))equal.push(id);else changed.push({legacy:item,groups:g.get(id)})}
 for(const [id,item] of g)if(!l.has(id))right.push(item);
 const sharedL=[...l.keys()].filter(k=>g.has(k)),sharedG=[...g.keys()].filter(k=>l.has(k));
 return {summary:{legacyPresent:a.present,groupsPresent:b.present,legacyTotal:aa.length,groupsTotal:bb.length,legacyOnly:left.length,groupsOnly:right.length,changed:changed.length,equal:equal.length,commonOrderChanged:!same(sharedL,sharedG),identityAmbiguous:false},details:{legacyOnly:left,groupsOnly:right,changed}};
}
const metric=(r,k)=>r.present&&typeof r.data[k]==="number"&&Number.isFinite(r.data[k])?r.data[k]:null;
const count=(r,k)=>r.present?(Array.isArray(r.data[k])?r.data[k].length:object(r.data[k])?Object.keys(r.data[k]).length:null):null;
async function compare({legacyFile,groupFile,passphrase}){
 const [l,g]=await Promise.all([open(legacyFile,passphrase,"legacy"),open(groupFile,passphrase,"groups")]);verifyBinding(l,g);
 const a=groups(l.portable,false),b=groups(g.portable,true);
 const matching=TYPES.filter(t=>a[t].present&&same(a[t].data,b[t].data)),different=TYPES.filter(t=>!matching.includes(t));
 const details={},summary={matching,different,media:{legacy:l.mediaCount,groups:g.mediaCount},focus:{}};
 for(const t of FOCUS){const r=t==="entries"?entries(a[t],b[t]):fields(a[t],b[t]);summary.focus[t]=r.summary;details[t]=r.details;}
 Object.assign(summary.focus.game,{xp:[metric(a.game,"xp"),metric(b.game,"xp")],coins:[metric(a.game,"coins"),metric(b.game,"coins")],quests:[count(a.game,"quests"),count(b.game,"quests")],courses:[count(a.game,"courses"),count(b.game,"courses")]});
 return {summary,details};
}
window.MVABackupComparison=Object.freeze({compare});
})();

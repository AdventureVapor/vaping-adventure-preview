/* Reine Umwandlung zwischen dem bisherigen Gesamt-Spielstand und sieben Cloud-Datengruppen.
 * Keine Netzwerkzugriffe, keine Speicherung und keine Änderung am übergebenen Objekt.
 */
(function(){
"use strict";
const TYPES=Object.freeze(["entries","devices","strains","photos","game","controlledVaping","settings"]);
const clone=value=>value===undefined?undefined:JSON.parse(JSON.stringify(value));
function split(db){
 if(!db||typeof db!=="object"||Array.isArray(db))throw Error("Ungültiger Spielstand für die Cloud-Aufteilung.");
 const unknown=Object.keys(db).filter(key=>!TYPES.includes(key)&&key!=="Fotos");
 if(unknown.length)throw Error("Unbekannte Spielstand-Felder werden noch nicht migriert: "+unknown.join(", ")+". Die Migration wurde sicherheitshalber abgebrochen.");
 if(Object.prototype.hasOwnProperty.call(db,"Fotos")&&Object.prototype.hasOwnProperty.call(db,"photos")&&JSON.stringify(canonical(db.Fotos))!==JSON.stringify(canonical(db.photos)))throw Error("Das ältere Feld „Fotos“ und das aktuelle Feld „photos“ enthalten unterschiedliche Daten. Sicherheitsstopp.");

 const result={};
 for(const type of TYPES){
  const value=type==="photos"?(db.photos??db.Fotos):db[type];
  if(type==="entries"||type==="devices"||type==="strains"||type==="photos"){
   if(value!==undefined&&!Array.isArray(value))throw Error("Ungültige Datengruppe: "+type);
   result[type]=clone(value===undefined?[]:value);
  }else if(type==="game"){
   if(value!==undefined&&(!value||typeof value!=="object"||Array.isArray(value)))throw Error("Ungültige Datengruppe: game");
   result.game=clone(value===undefined?{xp:0,coins:0,quests:[],courses:{}}:value);
  }else if(type==="controlledVaping"||type==="settings"){
   if(value!==undefined&&(!value||typeof value!=="object"||Array.isArray(value)))throw Error("Ungültige Datengruppe: "+type);
   result[type]=clone(value===undefined?{}:value);
  }
 }
 return result;
}
function join(groups){
 if(!groups||typeof groups!=="object"||Array.isArray(groups))throw Error("Ungültige Cloud-Datengruppen.");
 const result={};
 for(const type of TYPES){
  const record=groups[type];
  const value=record&&typeof record==="object"&&!Array.isArray(record)&&Object.prototype.hasOwnProperty.call(record,"data")?record.data:record;
  if(value===null||value===undefined){
   if(type==="entries"||type==="devices"||type==="strains"||type==="photos")result[type]=[];
   else if(type==="game")result.game={xp:0,coins:0,quests:[],courses:{}};
   else result[type]={};
   continue;
  }
  if(type==="entries"||type==="devices"||type==="strains"||type==="photos"){
   if(!Array.isArray(value))throw Error("Ungültige Cloud-Datengruppe: "+type);
  }else if(!value||typeof value!=="object"||Array.isArray(value))throw Error("Ungültige Cloud-Datengruppe: "+type);
  result[type]=clone(value);
 }
 return result;
}
function canonical(value){
 if(Array.isArray(value))return value.map(canonical);
 if(value&&typeof value==="object"){
  const result={};
  for(const key of Object.keys(value).sort())result[key]=canonical(value[key]);
  return result;
 }
 return value;
}
function mergeEntriesById(legacyEntries,separateEntries){
 if(!Array.isArray(legacyEntries)||!Array.isArray(separateEntries))throw Error("Beide Tagebuchbestände müssen gültige Listen sein.");
 const idOf=entry=>entry&&entry.id!==undefined&&entry.id!==null&&String(entry.id)!==""?String(entry.id):null;
 const legacyIds=legacyEntries.map(idOf),separateIds=separateEntries.map(idOf);
 if(legacyIds.some(id=>id===null)||separateIds.some(id=>id===null))throw Error("Mindestens ein Tagebucheintrag besitzt keine eindeutige ID. Sicherheitsstopp.");
 if(new Set(legacyIds).size!==legacyIds.length||new Set(separateIds).size!==separateIds.length)throw Error("Doppelte Tagebuch-IDs gefunden. Sicherheitsstopp.");
 const legacyMap=new Map(legacyEntries.map(entry=>[idOf(entry),entry]));
 const separateMap=new Map(separateEntries.map(entry=>[idOf(entry),entry]));
 for(const [id,entry] of separateMap){
  if(!legacyMap.has(id))throw Error("Die getrennte Tagebuchgruppe enthält einen zusätzlichen Eintrag. Es wird nichts überschrieben.");
  if(JSON.stringify(canonical(legacyMap.get(id)))!==JSON.stringify(canonical(entry)))throw Error("Ein vorhandener Tagebucheintrag weicht inhaltlich ab. Es wird nichts überschrieben.");
 }
 const missingCount=legacyEntries.length-separateEntries.length;
 const merged=legacyEntries.map(entry=>separateMap.get(idOf(entry))||clone(entry));
 return Object.freeze({merged,missingCount,existingCount:separateEntries.length,totalCount:legacyEntries.length});
}
function compare(legacySnapshot,records){
 const expected=split(legacySnapshot);
 const status=TYPES.map(type=>{
  const record=records&&records[type];
  const exists=!!record&&record.exists===true;
  return {type,exists,matches:exists&&JSON.stringify(canonical(expected[type]))===JSON.stringify(canonical(record.data))};
 });
 const existingCount=status.filter(item=>item.exists).length;
 const matchingCount=status.filter(item=>item.matches).length;
 const missing=status.filter(item=>!item.exists).map(item=>item.type);
 const mismatched=status.filter(item=>item.exists&&!item.matches).map(item=>item.type);
 return {readOnly:true,total:TYPES.length,existingCount,matchingCount,missing,mismatched,complete:existingCount===TYPES.length&&matchingCount===TYPES.length};
}
// Strict reconstruction for rollback preparation only. Never default missing data.
function prepareLegacySnapshot(records){
 if(!records||typeof records!=="object"||Array.isArray(records))throw Error("Ungültige Rückführungsdaten.");
 if(Object.keys(records).some(key=>!TYPES.includes(key)))throw Error("Unbekannte Datengruppe. Sicherheitsstopp.");
 const groups={};
 for(const type of TYPES){
  const record=records[type];
  if(!record||record.exists!==true||!Number.isSafeInteger(record.revision)||record.revision<1||!Object.prototype.hasOwnProperty.call(record,"data")||record.data==null)throw Error("Unvollständige Datengruppe: "+type);
  groups[type]=record.data;
 }
 const snapshot=split(groups);
 for(const type of TYPES){
  if(JSON.stringify(canonical(snapshot[type]))!==JSON.stringify(canonical(groups[type])))throw Error("Rückführungsabweichung: "+type);
 }
 return {snapshot,revisions:Object.fromEntries(TYPES.map(type=>[type,records[type].revision]))};
}
// Read-only media materialization; download must use the authenticated AES-GCM adapter.
async function preparePortableLegacySnapshot(records,{download,assertSession}={}){
 if(typeof download!=="function"||typeof assertSession!=="function")throw Error("Rückführungsadapter fehlt.");
 assertSession();
 const {snapshot,revisions}=prepareLegacySnapshot(records);
 let mediaCount=0;
 async function visit(value){
  assertSession();
  if(Array.isArray(value)){const result=[];for(const item of value)result.push(await visit(item));return result;}
  if(value&&typeof value==="object"){
   if(value.storage==="supabase"){
    if(value.v!==1||typeof value.path!=="string"||!value.path||typeof value.mime!=="string"||!/^(image\/[a-z0-9.+-]+|application\/pdf)$/i.test(value.mime)||!Number.isSafeInteger(value.size)||value.size<1)throw Error("Ungültige Medienreferenz bei Rückführung.");
    const blob=await download(value);assertSession();
    if(!(blob instanceof Blob)||blob.size!==value.size||blob.type!==value.mime)throw Error("Mediengröße oder Dateityp weicht ab.");
    const bytes=new Uint8Array(await blob.arrayBuffer());assertSession();
    let binary="";for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
    const encoded=btoa(binary),decoded=atob(encoded);
    if(decoded.length!==bytes.length||bytes.some((b,i)=>b!==decoded.charCodeAt(i)))throw Error("Medien-Rückleseprüfung fehlgeschlagen.");
    mediaCount++;return "data:"+value.mime+";base64,"+encoded;
   }
   const result={};for(const key of Object.keys(value))Object.defineProperty(result,key,{value:await visit(value[key]),enumerable:true,writable:true,configurable:true});return result;
  }
  return value;
 }
 const portable=await visit(snapshot);assertSession();
 return {snapshot:portable,revisions,mediaCount};
}
// Prepare and verify an encrypted legacy payload without writing it anywhere.
// The caller must supply the actual legacy-format encryption/decryption adapters
// and read the authoritative group revisions again after encryption.
async function prepareEncryptedLegacySnapshot(records,{download,assertSession,encrypt,decrypt,readRecords}={}){
 if(typeof encrypt!=="function"||typeof decrypt!=="function"||typeof readRecords!=="function")throw Error("Verschlüsselungs- oder Revisionsadapter fehlt.");
 const portable=await preparePortableLegacySnapshot(records,{download,assertSession});
 const expected=JSON.stringify(canonical(portable.snapshot));
 assertSession();
 const payload=await encrypt(clone(portable.snapshot));assertSession();
 if(!payload||![1,2].includes(payload.v)||typeof payload.iv!=="string"||!payload.iv||typeof payload.ciphertext!=="string"||!payload.ciphertext||(payload.v===1&&(typeof payload.salt!=="string"||!payload.salt))||(payload.v===2&&payload.envelope?.v!==1))throw Error("Ungültiges verschlüsseltes Altformat.");
 const decoded=await decrypt(clone(payload));assertSession();
 if(JSON.stringify(canonical(decoded))!==expected)throw Error("Entschlüsselungsprüfung fehlgeschlagen.");
 const current=prepareLegacySnapshot(await readRecords());assertSession();
 const original=prepareLegacySnapshot(records);
 if(JSON.stringify(canonical(current.revisions))!==JSON.stringify(canonical(portable.revisions))||JSON.stringify(canonical(current.snapshot))!==JSON.stringify(canonical(original.snapshot)))throw Error("Cloud-Daten während der Vorbereitung geändert. Sicherheitsstopp.");
 return {payload:clone(payload),revisions:portable.revisions,mediaCount:portable.mediaCount,verified:true};
}
window.MVACloudMigrationCodec=Object.freeze({types:TYPES,split,join,compare,mergeEntriesById,prepareLegacySnapshot,preparePortableLegacySnapshot,prepareEncryptedLegacySnapshot});
})();

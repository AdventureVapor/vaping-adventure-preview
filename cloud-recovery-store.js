/* Dauerhafte lokale Recovery-Kopien für die spätere kontrollierte Cloud-Synchronisierung.
 * Speicherung ausschließlich im Browser (IndexedDB), getrennt nach Auth-User-ID.
 * Jeder neue Stand erhält eine eigene ID; bestehende Kopien werden nicht überschrieben/gelöscht.
 */
(function(){
"use strict";
const SCHEMA_VERSION=1;
const STORE_NAME="recoveryCopies";
const clone=value=>JSON.parse(JSON.stringify(value));
function canonical(value){
 if(Array.isArray(value))return value.map(canonical);
 if(value&&typeof value==="object"){const out={};for(const key of Object.keys(value).sort())out[key]=canonical(value[key]);return out}
 return value;
}
function stableStringify(value){return JSON.stringify(canonical(value))}
function hex(bytes){return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("")}
async function digest(text){
 if(!globalThis.crypto?.subtle)throw Error("SHA-256 ist in diesem Browser nicht verfügbar.");
 return hex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text)));
}
function create({indexedDB=globalThis.indexedDB,databaseName="mva-cloud-recovery",now=()=>new Date().toISOString(),idFactory=()=>globalThis.crypto?.randomUUID?.()||("mva-"+Date.now()+"-"+Math.random().toString(16).slice(2))}={}){
 if(!indexedDB||typeof indexedDB.open!=="function")throw Error("IndexedDB ist in diesem Browser nicht verfügbar. Cloud-Schreiben bleibt gesperrt.");
 let dbPromise=null,closed=false;
 function open(){
  if(closed)throw Error("Recovery-Speicher wurde geschlossen.");
  if(dbPromise)return dbPromise;
  dbPromise=new Promise((resolve,reject)=>{
   let request;
   try{request=indexedDB.open(databaseName,1)}catch(e){reject(e);return}
   request.onupgradeneeded=()=>{
    const db=request.result;
    if(!db.objectStoreNames.contains(STORE_NAME)){
     const store=db.createObjectStore(STORE_NAME,{keyPath:"id"});
     store.createIndex("byUserId","userId",{unique:false});
     store.createIndex("byCreatedAt","createdAt",{unique:false});
    }
   };
   request.onsuccess=()=>{const db=request.result;db.onversionchange=()=>db.close();resolve(db)};
   request.onerror=()=>reject(request.error||Error("IndexedDB konnte nicht geöffnet werden."));
   request.onblocked=()=>reject(Error("IndexedDB-Öffnung wird durch einen anderen Tab blockiert."));
  }).catch(error=>{dbPromise=null;throw error});
  return dbPromise;
 }
 async function transaction(mode,work){
  const db=await open();
  return new Promise((resolve,reject)=>{
   let tx,result;
   try{tx=db.transaction(STORE_NAME,mode);result=work(tx.objectStore(STORE_NAME),tx)}catch(e){reject(e);return}
   tx.oncomplete=()=>resolve(result);
   tx.onabort=()=>reject(tx.error||Error("IndexedDB-Transaktion wurde abgebrochen."));
   tx.onerror=()=>reject(tx.error||Error("IndexedDB-Transaktion fehlgeschlagen."));
  });
 }
 async function verifyRecord(record,expectedUserId){
  if(!record||record.schemaVersion!==SCHEMA_VERSION||typeof record.payload!=="string"||typeof record.checksum!=="string")throw Error("Recovery-Kopie fehlt oder besitzt ein unbekanntes Format.");
  if(record.userId!==expectedUserId)throw Error("Recovery-Kopie gehört zu einem anderen Benutzerkonto.");
  const actual=await digest(record.payload);
  if(actual!==record.checksum)throw Error("Recovery-Kopie ist beschädigt: SHA-256-Prüfung fehlgeschlagen.");
  let payload;try{payload=JSON.parse(record.payload)}catch(e){throw Error("Recovery-Kopie enthält ungültige Daten.")}
  if(payload.userId!==expectedUserId||payload.schemaVersion!==SCHEMA_VERSION)throw Error("Recovery-Kopie und Benutzer-/Versionsbindung stimmen nicht überein.");
  return payload;
 }
 async function save({userId,legacySnapshot,targetSnapshot,baselineAudit=null,expectedRevisions=[]}={}){
  if(typeof userId!=="string"||!userId.trim())throw Error("Für die Recovery-Kopie fehlt die angemeldete Auth-Benutzer-ID.");
  if(!legacySnapshot||typeof legacySnapshot!=="object"||!targetSnapshot||typeof targetSnapshot!=="object")throw Error("Vollständiger Legacy- und Ziel-Spielstand sind für die Recovery-Kopie erforderlich.");
  const payload={schemaVersion:SCHEMA_VERSION,userId,createdAt:now(),legacySnapshot:clone(legacySnapshot),targetSnapshot:clone(targetSnapshot),baselineAudit:baselineAudit===null?null:clone(baselineAudit),expectedRevisions:clone(expectedRevisions)};
  const serialized=stableStringify(payload),checksum=await digest(serialized);
  const record={id:idFactory(),userId,createdAt:payload.createdAt,schemaVersion:SCHEMA_VERSION,checksum,payload:serialized};
  if(typeof record.id!=="string"||!record.id)throw Error("Recovery-Kopie konnte keine eindeutige ID erhalten.");
  await transaction("readwrite",store=>store.add(record));
  // Erst nach bestätigtem Transaktions-Commit erneut lesen und kryptografisch/strukturell prüfen.
  const stored=await getRecord(record.id);
  const verified=await verifyRecord(stored,userId);
  if(stableStringify(verified)!==serialized)throw Error("Recovery-Kopie stimmt nach dem Zurücklesen nicht mit dem gespeicherten Stand überein.");
  return Object.freeze({id:record.id,userId,createdAt:record.createdAt,schemaVersion:SCHEMA_VERSION,checksum,verified:true});
 }
 async function getRecord(id){
  const db=await open();
  return new Promise((resolve,reject)=>{
   let tx,request;try{tx=db.transaction(STORE_NAME,"readonly");request=tx.objectStore(STORE_NAME).get(id)}catch(e){reject(e);return}
   request.onsuccess=()=>resolve(request.result||null);
   request.onerror=()=>reject(request.error||Error("Recovery-Kopie konnte nicht gelesen werden."));
   tx.onabort=()=>reject(tx.error||Error("Lesevorgang wurde abgebrochen."));
  });
 }
 async function getById({id,userId}={}){
  if(typeof userId!=="string"||!userId.trim())throw Error("Benutzer-ID fehlt.");
  const record=await getRecord(id);
  const payload=await verifyRecord(record,userId);
  return Object.freeze({metadata:Object.freeze({id:record.id,userId:record.userId,createdAt:record.createdAt,checksum:record.checksum,schemaVersion:record.schemaVersion}),payload});
 }
 async function listForUser(userId){
  if(typeof userId!=="string"||!userId.trim())throw Error("Benutzer-ID fehlt.");
  const db=await open();
  const records=await new Promise((resolve,reject)=>{
   let tx,request;try{tx=db.transaction(STORE_NAME,"readonly");request=tx.objectStore(STORE_NAME).index("byUserId").getAll(userId)}catch(e){reject(e);return}
   request.onsuccess=()=>resolve(request.result||[]);
   request.onerror=()=>reject(request.error||Error("Recovery-Liste konnte nicht gelesen werden."));
   tx.onabort=()=>reject(tx.error||Error("Recovery-Liste konnte nicht gelesen werden."));
  });
  return records.sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt))).map(r=>Object.freeze({id:r.id,userId:r.userId,createdAt:r.createdAt,checksum:r.checksum,schemaVersion:r.schemaVersion}));
 }
 function createSaveCallback(userId){
  if(typeof userId!=="string"||!userId.trim())throw Error("Für den Recovery-Callback fehlt die Auth-Benutzer-ID.");
  return async function(info){
   await save({userId,legacySnapshot:info?.legacySnapshot,targetSnapshot:info?.targetSnapshot,baselineAudit:info?.baselineAudit??null,expectedRevisions:info?.expectedRevisions??[]});
   return true; // ausschließlich nach Commit + Read-back + SHA-256-Prüfung
  };
 }
 async function close(){if(dbPromise){try{const db=await dbPromise;db.close()}catch(e){}dbPromise=null}closed=true}
 return Object.freeze({save,getById,listForUser,createSaveCallback,close});
}
globalThis.MVACloudRecoveryStore=Object.freeze({create,SCHEMA_VERSION});
})();
/* Isolierter, streng bewachter Erst-Migrationsablauf für Legacy-Konten mit 0/7 Gruppen.
 * Nicht mit app.js verbunden. Benötigt explizit injizierte Adapter; keine eigenen Netzwerkzugriffe.
 */
(function(){
"use strict";
function canonical(value){
 if(Array.isArray(value))return value.map(canonical);
 if(value&&typeof value==="object"){const out={};for(const k of Object.keys(value).sort())out[k]=canonical(value[k]);return out}
 return value;
}
function same(a,b){return JSON.stringify(canonical(a))===JSON.stringify(canonical(b))}
function create({authClient,readLegacySnapshot,access,media,mediaMigration=globalThis.MVACloudMediaMigration,recoveryStore,codec=globalThis.MVACloudMigrationCodec,migrationAudit=globalThis.MVACloudMigration}={}){
 if(!authClient?.auth||typeof authClient.auth.getUser!=="function")throw Error("Erstmigration: Supabase-Auth-Prüfung fehlt.");
 if(typeof readLegacySnapshot!=="function")throw Error("Erstmigration: Legacy-Leseadapter fehlt.");
 if(!access||typeof access.readAll!=="function"||typeof access.writeBatch!=="function")throw Error("Erstmigration: Datengruppen-Zugriff fehlt.");
 if(!media||typeof media.uploadVerified!=="function"||typeof media.download!=="function")throw Error("Erstmigration: verschlüsselter Medienadapter fehlt.");
 if(!mediaMigration?.migrate||!mediaMigration?.verifyExistingReferences)throw Error("Erstmigration: Medienmigrationsmodul fehlt.");
 if(!recoveryStore||typeof recoveryStore.save!=="function"||typeof recoveryStore.getById!=="function")throw Error("Erstmigration: verifizierbarer Recovery-Speicher fehlt.");
 if(!codec?.types||typeof codec.split!=="function"||!migrationAudit?.audit)throw Error("Erstmigration: Codec oder Medienprüfung fehlt.");

 async function userId(){
  let result;
  try{result=await authClient.auth.getUser()}catch(e){throw Error("Auth konnte nicht bestätigt werden: "+String(e?.message||e))}
  if(result?.error)throw Error("Auth-Fehler: "+String(result.error.message||"Benutzer konnte nicht bestätigt werden."));
  const id=result?.data?.user?.id;
  if(typeof id!=="string"||!id.trim())throw Error("Kein bestätigtes Benutzerkonto angemeldet.");
  return id;
 }
 async function requireSameUser(expected){
  const actual=await userId();
  if(actual!==expected)throw Error("Kontowechsel erkannt. Erstmigration sicher gestoppt.");
 }
 async function legacy(){
  const value=await readLegacySnapshot();
  if(!value||typeof value!=="object"||Array.isArray(value))throw Error("Legacy-Spielstand fehlt oder ist ungültig.");
  return JSON.parse(JSON.stringify(value));
 }
 async function emptyGroups(){
  const records=await access.readAll();
  for(const type of codec.types){
   const row=records?.[type];
   if(!row||row.exists!==false||row.revision!==0)throw Error("Sicherheitsstopp: Datengruppe „"+type+"“ ist bereits vorhanden oder besitzt keine bestätigte Revision 0.");
  }
  return records;
 }
 async function saveRecovery(owner,legacySnapshot,targetSnapshot,phase){
  await requireSameUser(owner);
  const saved=await recoveryStore.save({
   userId:owner,legacySnapshot,targetSnapshot,
   baselineAudit:{kind:"legacy-first-migration",phase,verifiedEmptyGroups:codec.types.slice()},
   expectedRevisions:codec.types.map(type=>({type,expectedRevision:0}))
  });
  if(!saved?.id||saved.userId!==owner||saved.verified!==true)throw Error("Recovery-Speicherung wurde nicht eindeutig bestätigt.");
  const readback=await recoveryStore.getById({id:saved.id,userId:owner});
  if(!readback?.payload||readback.metadata?.userId!==owner||
     !same(readback.payload.legacySnapshot,legacySnapshot)||
     !same(readback.payload.targetSnapshot,targetSnapshot))throw Error("Recovery-Read-back stimmt nicht vollständig überein.");
  return saved.id;
 }
 async function verifyMedia(legacySnapshot,records){
  const result=await mediaMigration.verifyExistingReferences(legacySnapshot,records,media.download);
  if(result.total!==result.verified||result.missing||result.different||result.unavailable)
   throw Error("Medien-Read-back nicht vollständig bytegenau bestätigt.");
  return result;
 }
 function validateRows(records,target){
  const expected=codec.split(target);
  const bad=codec.types.filter(type=>{
   const row=records?.[type];
   return !row||row.exists!==true||row.revision!==1||!same(row.data,expected[type]);
  });
  if(bad.length)throw Error("Erstmigration nicht vollständig bestätigt. Abweichende Gruppen: "+bad.join(", "));
  return expected;
 }
 async function migrate(){
  const owner=await userId();
  const legacyBefore=await legacy();
  const groups=codec.split(legacyBefore);
  const audit=await migrationAudit.audit(legacyBefore);
  if(audit.invalidMediaCount!==0)throw Error("Ungültige eingebettete Medien gefunden. Vor jedem Upload wurde gestoppt.");
  const before=await emptyGroups();
  // Erste Recovery-Kopie schützt den vollständigen Legacy-Stand bereits vor Medien-Uploads.
  const recoveryBefore=await saveRecovery(owner,legacyBefore,legacyBefore,"vor-medien-upload");
  const mediaResult=await mediaMigration.migrate(legacyBefore,media.uploadVerified);
  const target=mediaResult.snapshot;
  codec.split(target); // Unbekannte Felder/ungültige Gruppen bleiben ein harter Stopp.
  // Zweite Recovery-Kopie enthält den finalen Zielstand inklusive geprüfter Medienreferenzen.
  const recoveryFinal=await saveRecovery(owner,legacyBefore,target,"nach-medienprüfung-vor-datenbank");
  // Unmittelbar vor dem einzigen Datenbank-Schreibvorgang Auth, Legacy-Baseline und 0/7 erneut prüfen.
  await requireSameUser(owner);
  const legacyNow=await legacy();
  if(!same(legacyBefore,legacyNow))throw Error("Legacy-Spielstand hat sich während der Vorbereitung verändert. Keine Datengruppe geschrieben.");
  await emptyGroups();
  const changes=codec.types.map(type=>({type,value:groupsValue(target,type),expectedRevision:0}));
  let writeError=null;
  try{await access.writeBatch(changes)}catch(error){writeError=error}
  let records;
  try{records=await access.readAll()}catch(readError){
   if(writeError)throw Error("Schreibantwort und anschließender Read-back sind fehlgeschlagen. Keine automatische Wiederholung. "+String(writeError.message||writeError));
   throw readError;
  }
  // Ein Timeout nach Commit darf nur durch vollständigen Read-back aller sieben Gruppen bestätigt werden.
  try{validateRows(records,target)}catch(readbackError){
   if(writeError)throw Error("Schreibvorgang nicht bestätigt; kein vollständiger Commit-Read-back. Keine automatische Wiederholung. "+String(writeError.message||writeError));
   throw readbackError;
  }
  const mediaCheck=await verifyMedia(legacyBefore,records);
  const legacyAfter=await legacy();
  if(!same(legacyBefore,legacyAfter))throw Error("Legacy-Spielstand hat sich unerwartet verändert. Getrennte Gruppen bleiben erhalten; manuelle Prüfung erforderlich.");
  await requireSameUser(owner);
  return Object.freeze({
   status:"migrated",verified:true,userId:owner,groups:codec.types.length,
   revisions:Object.freeze(codec.types.map(type=>({type,revision:records[type].revision}))),
   media:mediaCheck,mediaStats:mediaResult.stats,
   recoveryIds:Object.freeze([recoveryBefore,recoveryFinal]),
   writeResponseLost:!!writeError,legacyUnchanged:true
  });
 }
 function groupsValue(snapshot,type){return codec.split(snapshot)[type]}
 return Object.freeze({migrate});
}
globalThis.MVACloudLegacyFirstMigration=Object.freeze({create});
})();
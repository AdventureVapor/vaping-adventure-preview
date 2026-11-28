/* Read-only-Vorbereitung für die spätere Synchronisierung des regulären App-Spielstands.
 * Dieses Modul schreibt selbst nichts. Es erlaubt eine Vorbereitung nur, wenn
 * alle sieben getrennten Gruppen exakt dem zuvor bestätigten Legacy-Stand entsprechen.
 */
(function(){
 "use strict";
 function create({access,codec=window.MVACloudMigrationCodec}={}){
  if(!access||typeof access.readAll!=="function"||!codec?.split||!codec?.compare)throw Error("Cloud-Sync-Vorprüfung: Zugriff oder Migrations-Codec fehlt.");
  async function inspect(legacySnapshot){
   const records=await access.readAll();
   const audit=codec.compare(legacySnapshot,records);
   return Object.freeze({readOnly:true,writesPerformed:false,safeToPrepare:audit.complete===true,audit,records});
  }
  async function prepare(legacySnapshot,targetSnapshot){
   const checked=await inspect(legacySnapshot);
   if(!checked.safeToPrepare){
    const error=Error("Die getrennten Cloud-Datengruppen stimmen nicht vollständig mit dem bestätigten Legacy-Spielstand überein. Es wurde nichts geschrieben. Bitte zuerst die Abweichungen gezielt prüfen.");
    error.code="MVA_GROUP_BASELINE_MISMATCH";
    error.audit=checked.audit;
    throw error;
   }
   const target=codec.split(targetSnapshot);
   const changes=[];
   for(const type of codec.types){
    const current=checked.records[type];
    const same=JSON.stringify(canonical(current.data))===JSON.stringify(canonical(target[type]));
    if(!same)changes.push({type,value:target[type],expectedRevision:current.revision});
   }
   return Object.freeze({
    readOnly:true,
    writesPerformed:false,
    baselineAudit:checked.audit,
    changes:Object.freeze(changes),
    target
   });
  }
  return Object.freeze({inspect,prepare});
 }
 function canonical(value){
  if(Array.isArray(value))return value.map(canonical);
  if(value&&typeof value==="object"){
   const result={};for(const key of Object.keys(value).sort())result[key]=canonical(value[key]);return result;
  }
  return value;
 }
 window.MVACloudSyncPreflight=Object.freeze({create});
})();

/* Kontrollierter Schreibkoordinator für die spätere Aktivierung der getrennten Cloud-Datengruppen.
 * Absichtlich nicht mit app.js verbunden. Kein automatischer Rückschreib-Fallback auf Legacy.
 */
(function(){
 "use strict";
 function create({preflight,access,codec=window.MVACloudMigrationCodec}={}){
  if(!preflight||typeof preflight.prepare!=="function"||!access||typeof access.writeBatch!=="function"||typeof access.readAll!=="function"||!codec?.split||!codec?.types)throw Error("Cloud-Schreibkoordination: Vorprüfung, Zugriff oder Codec fehlt.");
  async function save({legacySnapshot,targetSnapshot,saveRecoveryCopy}={}){
   if(typeof saveRecoveryCopy!=="function")throw Error("Vor dem Cloud-Schreiben ist eine bestätigte lokale Notfallkopie erforderlich.");
   // Erst die vollständige Legacy-Baseline prüfen und den Schreibplan erstellen.
   const plan=await preflight.prepare(legacySnapshot,targetSnapshot);
   if(!plan.changes.length)return Object.freeze({status:"unchanged",writesPerformed:false,verified:true,changes:0});
   // Recovery-Callback muss erst nach dauerhaftem Speichern und Read-back auflösen.
   const recovery=await saveRecoveryCopy(Object.freeze({
    legacySnapshot,
    targetSnapshot,
    baselineAudit:plan.baselineAudit,
    expectedRevisions:Object.freeze(plan.changes.map(({type,expectedRevision})=>({type,expectedRevision})))
   }));
   if(recovery!==true)throw Error("Die lokale Notfallkopie wurde nicht ausdrücklich bestätigt. Es wurde nichts in die Cloud geschrieben.");
   // writeBatch ist atomar. Bei Konflikt/Timeout wird NICHT auf Legacy zurückgeschrieben.
   const writeResult=await access.writeBatch(plan.changes);
   // Vollständiger entschlüsselter Read-back aller sieben Gruppen, nicht nur der geänderten.
   const records=await access.readAll();
   const expected=codec.split(targetSnapshot);
   const mismatches=codec.types.filter(type=>{
    const row=records?.[type];
    return !row||row.exists!==true||JSON.stringify(canonical(row.data))!==JSON.stringify(canonical(expected[type]));
   });
   if(mismatches.length){
    const error=Error("Cloud-Schreiben wurde nicht vollständig bestätigt. Abweichende Datengruppen: "+mismatches.join(", ")+". Keine automatische Rückschreibung; Notfallkopie und Legacy-Bestand bleiben erhalten.");
    error.code="MVA_POST_WRITE_READBACK_MISMATCH";
    error.mismatches=mismatches;
    throw error;
   }
   return Object.freeze({status:"saved",writesPerformed:true,verified:true,changes:plan.changes.length,writeResult,records});
  }
  return Object.freeze({save});
 }
 function canonical(value){
  if(Array.isArray(value))return value.map(canonical);
  if(value&&typeof value==="object"){const result={};for(const key of Object.keys(value).sort())result[key]=canonical(value[key]);return result}
  return value;
 }
 window.MVACloudSaveCoordinator=Object.freeze({create});
})();
/* Isolierte Zusammensetzung aus Auth-Prüfung, dauerhafter lokaler Recovery und Cloud-Koordinator.
 * Kein app.js-Hook und keine eigenen Netzwerk-/Datenbankzugriffe.
 */
(function(){
"use strict";
function create({supabaseClient,recoveryStore,preflight,access,codec=window.MVACloudMigrationCodec}={}){
 if(!window.MVAAuthBoundRecovery?.create)throw Error("Auth-gebundener Recovery-Adapter fehlt.");
 if(!window.MVACloudSaveCoordinator?.create)throw Error("Cloud-Schreibkoordinator fehlt.");
 const authRecovery=window.MVAAuthBoundRecovery.create({authClient:supabaseClient,recoveryStore});
 const coordinator=window.MVACloudSaveCoordinator.create({preflight,access,codec});
 async function save({legacySnapshot,targetSnapshot}={}){
  return coordinator.save({
   legacySnapshot,
   targetSnapshot,
   saveRecoveryCopy:authRecovery.createSaveCallback()
  });
 }
 return Object.freeze({save});
}
globalThis.MVACloudSavePipeline=Object.freeze({create});
})();

/* Auth-gebundener Adapter für lokale Recovery-Kopien.
 * Die Benutzer-ID wird bei jedem Speichern serverseitig über Supabase auth.getUser()
 * ermittelt. Aufrufer können keine Benutzer-ID für eine Sicherung vorgeben.
 */
(function(){
"use strict";
function create({authClient,recoveryStore}={}){
 if(!authClient?.auth||typeof authClient.auth.getUser!=="function")throw Error("Supabase-Auth-Client mit auth.getUser() fehlt.");
 if(!recoveryStore||typeof recoveryStore.save!=="function")throw Error("Lokaler Recovery-Store fehlt.");
 async function authenticatedUserId(){
  let result;
  try{result=await authClient.auth.getUser()}catch(error){throw Error("Angemeldeter Benutzer konnte nicht sicher bestätigt werden: "+(error?.message||error))}
  if(result?.error)throw Error("Supabase konnte den angemeldeten Benutzer nicht bestätigen: "+(result.error.message||"Unbekannter Auth-Fehler"));
  const id=result?.data?.user?.id;
  if(typeof id!=="string"||!id.trim())throw Error("Es ist kein gültig bestätigtes Benutzerkonto angemeldet.");
  return id;
 }
 function createSaveCallback(){
  return async function(info){
   const userId=await authenticatedUserId();
   await recoveryStore.save({
    userId,
    legacySnapshot:info?.legacySnapshot,
    targetSnapshot:info?.targetSnapshot,
    baselineAudit:info?.baselineAudit??null,
    expectedRevisions:info?.expectedRevisions??[]
   });
   return true; // nur nach bestätigter Auth + erfolgreichem Commit/Read-back des Stores
  };
 }
 return Object.freeze({createSaveCallback});
}
globalThis.MVAAuthBoundRecovery=Object.freeze({create});
})();

/* Read-only adapter for real Supabase auth sessions and encrypted mva_data groups.
 * Intentionally exposes only read/readAll. No write, RPC, upload, update or delete API.
 */
(function(){
"use strict";
function create({request,userId,key}={}){
 if(typeof request!=="function"||typeof userId!=="string"||!userId.trim()||!key)throw Error("Read-only Cloud-Zugriff: Request, bestätigte Benutzer-ID oder AES-Schlüssel fehlt.");
 if(!window.MVAEncryptedData?.create)throw Error("MVAEncryptedData fehlt.");
 const guardedRequest=async(path,options={})=>{
  const method=String(options.method||"GET").toUpperCase();
  if(method!=="GET")throw Error("Read-only-Sicherheitsstopp: Nur GET ist erlaubt.");
  if(typeof path!=="string"||!/^\/rest\/v1\/mva_data\?/.test(path))throw Error("Read-only-Sicherheitsstopp: Nur SELECT auf mva_data ist erlaubt.");
  return request(path,{...options,method:"GET"});
 };
 const encrypted=window.MVAEncryptedData.create({request:guardedRequest,userId,key});
 return Object.freeze({
  read(type){return encrypted.read(type)},
  readAll(){return encrypted.readAll()},
  types:encrypted.types
 });
}
window.MVAReadOnlyCloudAccess=Object.freeze({create});
})();

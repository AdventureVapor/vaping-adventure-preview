(function(){
"use strict";
const $=id=>document.getElementById(id);
let generation=0;
const secrets=()=>{$("pass").value="";$("original-password").value=""};
function reset(){
 generation++;secrets();$("legacy").value="";$("groups").value="";
 $("start").disabled=false;$("status").textContent="Prüfung geschlossen. Keine Dateien oder Spielstände verändert.";
}
$("reset").onclick=reset;window.addEventListener("pagehide",reset);
$("check").onsubmit=async ev=>{
 ev.preventDefault();if($("start").disabled)return;
 const l=$("legacy").files[0],g=$("groups").files[0],passphrase=$("pass").value,originalPassword=$("original-password").value;
 secrets();const id=++generation;
 if(!l||!g||Math.max(l.size,g.size)>256*1024*1024){
  $("status").textContent="Bitte zwei eigene Dateien von jeweils höchstens 256 MiB auswählen.";return;
 }
 $("start").disabled=true;$("status").textContent="Sicherungspaar und ursprüngliche verschlüsselte Daten werden lokal wiederhergestellt und verglichen …";
 try{
  const result=await window.MVADoubleExport.verifyOfflineRecovery({legacyFile:await l.text(),groupFile:await g.text(),passphrase,originalPassword});
  if(id!==generation)return;
  if(!result.verified||result.groupsVerified!==7)throw Error("Prüfung nicht bestätigt.");
  $("status").textContent="Offline-Wiederherstellung im Arbeitsspeicher erfolgreich.\nLegacy und Gruppen aus dem ursprünglichen Ciphertext rekonstruiert.\nDatengruppen: "+result.groupsVerified+"/7.\nMedienwerte Legacy/Gruppen: "+result.legacy.mediaValues+"/"+result.groups.mediaValues+".\nVerschlüsselte Medienobjekte Legacy/Gruppen: "+result.legacy.encryptedObjects+"/"+result.groups.encryptedObjects+".\nBeide portable Kopien stimmen exakt überein mit ihrer jeweiligen rekonstruierten Fassung.\nKeine Verbindung zur Cloud, kein Import, keine Schreibfreigabe.";
 }catch{
  if(id===generation)$("status").textContent="Wiederherstellung nicht bestätigt. Bitte Dateipaar, Sicherungspassphrase und ursprüngliches Cloud-Passwort prüfen. Nichts wurde importiert oder verändert.";
 }finally{if(id===generation)$("start").disabled=false}
};
})();

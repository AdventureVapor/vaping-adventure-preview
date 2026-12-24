(function(){
"use strict";
const $=id=>document.getElementById(id);
let session=null,files=null,generation=0;
const say=v=>$("status").textContent=v;
const secrets=()=>{for(const id of ["password","secret","repeat","verify-secret"])$(id).value=""};
const safeError=e=>{
 // Never render JSON parse excerpts, server payloads, identifiers, media paths or decrypted text.
 const m=String(e?.message||"");
 return /^(Cloud-Lesezugriff fehlgeschlagen \(HTTP \d{3}\)\.|Kontobindung oder Schlüsselumschlag geändert\.|Cloud-Daten während der Prüfung geändert\. Sicherheitsstopp\.|Medienobjekt während der Prüfung geändert\.|Dateien, Konto oder Sicherungspaar stimmen nicht überein\.|Konto nicht für diesen Doppel-Schreibweg-Abgleich geeignet\.|Separate Sicherungspassphrase erforderlich \(mindestens 16 Zeichen\)\.)$/.test(m)?m:"Lesen, Entschlüsselung oder Dateiprüfung nicht bestätigt. Bitte Daten und Passphrase prüfen.";
};
function close(){
 generation++;session?.close();session=null;files=null;secrets();
 for(const id of ["email","legacy-file","groups-file"])$(id).value="";
 $("quiet").checked=false;$("prepare").hidden=false;$("files").hidden=true;$("start").disabled=false;$("verify-btn").disabled=false;
 say("Prüfsitzung beendet. Keine Cloud-Spielstände verändert.");
}
$("close").onclick=close;
window.addEventListener("pagehide",close);
$("prepare").onsubmit=async e=>{
 e.preventDefault();const password=$("password").value,passphrase=$("secret").value,email=$("email").value.trim();
 if(passphrase!==$("repeat").value){secrets();say("Die Sicherungspassphrasen stimmen nicht überein.");return}
 secrets();$("start").disabled=true;
 const id=++generation;
 try{
  session=window.MVADoubleExport.create(window.MVA_CLOUD);
  say("Authentifizierung, Leseprüfung, Medien und Verschlüsselung laufen. Bitte warten …");
  const result=await session.prepare({email,password,passphrase});
  if(id!==generation)return;
  files=result;$("prepare").hidden=true;$("files").hidden=false;
  $("comparison").textContent=result.report.matching.length+"/7 Gruppen stimmen nach Medienmaterialisierung überein. Abweichend: "+(result.report.different.join(", ")||"keine")+". Medienwerte: Legacy "+result.report.legacyMedia+", Gruppen "+result.report.groupMedia+". Keine automatische Auswahl.";
  say("Zwei verschlüsselte Dateien vorbereitet. Noch kein Nachweis der auf dem Gerät gespeicherten Dateien.");
 }catch(error){if(id===generation){session?.close();session=null;files=null;say(safeError(error)+" Keine Cloud-Spielstände verändert.");$("start").disabled=false}}
};
function download(source,content){
 if(!files)return;
 const url=URL.createObjectURL(new Blob([content],{type:"application/json"})),a=document.createElement("a");
 a.href=url;a.download="mva-"+source+"-"+files.pairId+".mva-backup";document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),30000);
}
$("save-legacy").onclick=()=>download("legacy",files?.legacyFile);
$("save-groups").onclick=()=>download("groups",files?.groupFile);
$("verify").onsubmit=async e=>{
 e.preventDefault();const p=$("verify-secret").value;$("verify-secret").value="";
 const a=$("legacy-file").files[0],b=$("groups-file").files[0];if(!session||!a||!b)return;
 const id=generation;$("verify-btn").disabled=true;say("Gespeicherte Dateien werden entschlüsselt und mit den vorbereiteten Originalen verglichen. Anschließend erneuter Cloud-Read-back …");
 try{
  const result=await session.verifyFiles({legacyFile:await a.text(),groupFile:await b.text(),passphrase:p});
  if(id!==generation)return;
  if(!result.verified)throw Error("Prüfung nicht bestätigt.");
  say("Beide lokalen Dateien authentifiziert zurückgelesen; Konto, Paar, Originale, portable Kopien und aktueller Cloud-Stand bestätigt. Keine Schreibfreigabe. Unterschiede: "+(result.report.different.join(", ")||"keine")+".");
 }catch(error){if(id===generation)say(safeError(error)+" Keine Freigabe; beide Originale unverändert lassen.")}
 finally{if(id===generation)$("verify-btn").disabled=false}
};
})();

(function(){
"use strict";
const $=id=>document.getElementById(id);
let comparison=null,generation=0;
const labels={entries:"Tagebucheinträge",game:"Spielfortschritt",controlledVaping:"Kontrolliertes Vapen",settings:"Einstellungen",devices:"Geräte",strains:"Sorten",photos:"Fotos"};
const val=v=>v===null?"nicht vorhanden":v;
function format(s){
 const e=s.focus.entries,g=s.focus.game,rows=[
  "Lokales Sicherungspaar authentifiziert. Kein aktueller Cloud-Abgleich.",
  "Übereinstimmend: "+s.matching.length+"/7; abweichend: "+s.different.map(k=>labels[k]).join(", "),
  "Medienwerte Legacy/Gruppen: "+s.media.legacy+"/"+s.media.groups,
  "Tagebucheinträge Legacy/Gruppen: "+e.legacyTotal+"/"+e.groupsTotal
 ];
 if(e.identityAmbiguous)rows.push("Eintrags-ID-Abgleich nicht eindeutig; private Details prüfen.");
 else rows.push("Nur Legacy: "+e.legacyOnly+" | Nur Gruppen: "+e.groupsOnly+" | Mit gleicher ID geändert: "+e.changed+" | Identisch: "+e.equal+" | Reihenfolge gemeinsamer Einträge verändert: "+(e.commonOrderChanged?"ja":"nein"));
 for(const k of ["game","controlledVaping","settings"]){
  const x=s.focus[k];rows.push(labels[k]+": nur Legacy "+x.legacyOnly+" | nur Gruppen "+x.groupsOnly+" | geändert "+x.changed+" | identisch "+x.equal+(x.legacyPresent?"":" | Legacy-Gruppe fehlt"));
  if(k==="game")for(const [name,title] of [["xp","XP"],["coins","Coins"],["quests","Quest-Anzahl"],["courses","Kurs-Anzahl"]])rows.push(title+" Legacy/Gruppen: "+x[name].map(val).join(" / "));
 }
 rows.push("Keine automatische Auswahl oder Schreibfreigabe.");
 return rows.join("\n");
}
function clear(){
 generation++;comparison=null;$("pass").value="";$("legacy").value="";$("groups").value="";$("summary").value="";$("details").textContent="";$("details").hidden=true;$("detail-buttons").replaceChildren();$("results").hidden=true;$("start").disabled=false;$("status").textContent="Vergleich geschlossen. Keine Dateien oder Daten verändert.";
}
$("reset").onclick=clear;window.addEventListener("pagehide",clear);
$("compare").onsubmit=async ev=>{
 ev.preventDefault();comparison=null;$("results").hidden=true;$("summary").value="";$("details").textContent="";$("details").hidden=true;$("detail-buttons").replaceChildren();
 const l=$("legacy").files[0],g=$("groups").files[0],passphrase=$("pass").value;$("pass").value="";
 if(!l||!g||Math.max(l.size,g.size)>256*1024*1024){$("status").textContent="Bitte zwei Dateien von jeweils höchstens 256 MiB auswählen.";return}
 const id=++generation;$("start").disabled=true;$("status").textContent="Dateien werden ausschließlich lokal entschlüsselt und verglichen …";
 try{
  const c=await window.MVABackupComparison.compare({legacyFile:await l.text(),groupFile:await g.text(),passphrase});
  if(id!==generation)return;
  comparison=c;$("summary").value=format(c.summary);$("results").hidden=false;
  for(const key of ["entries","game","controlledVaping","settings"]){
   const b=document.createElement("button");b.type="button";b.textContent=labels[key]+" – private Details";b.onclick=()=>{
    if(!comparison)return;
    const value=JSON.stringify(comparison.details[key],null,2);
    $("details").textContent=value.length>1000000?"Detailansicht ist für diese Gruppe zu groß. Keine Werte wurden verworfen oder automatisch ausgewählt.":value;$("details").hidden=false;
   };$("detail-buttons").append(b);
  }
  $("status").textContent="Beide Dateien lokal authentifiziert und verglichen. Kein Zugriff auf die Cloud.";
 }catch{if(generation===id)$("status").textContent="Vergleich nicht bestätigt. Bitte Dateipaar, Reihenfolge und Sicherungspassphrase prüfen. Keine Dateien verändert."}
 finally{if(generation===id)$("start").disabled=false}
};
})();

"use strict";
// Isolated test project only. No persistent session storage.
const cfg={enabled:true,url:"https://gnnikcsnqhbuvfjowlmo.supabase.co",apiKey:"sb_publishable_PNp_q4S1GXi-MIGjq_fHKw_Rno_QhJl"};
const el=id=>document.getElementById(id);
let token="",generation=0,busy=false;
const status=s=>{el("status").textContent=s;};
function clear(){generation++;token="";el("messages").replaceChildren();el("summary").textContent="";el("inbox").hidden=true;el("login").hidden=false;el("password").value="";}
async function api(action,id){
 if(!cfg.enabled||!token)throw Error("disabled");
 const response=await fetch(cfg.url+"/functions/v1/mva-contact-admin",{method:"POST",headers:{apikey:cfg.apiKey,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({action,id}),cache:"no-store",signal:AbortSignal.timeout(15000)});
 if(response.status===401||response.status===403){clear();throw Error("access");}
 if(!response.ok)throw Error("request");
 return response.json();
}
function node(tag,value){const n=document.createElement(tag);n.textContent=value;return n;}
function render(rows){
 const parent=el("messages");parent.replaceChildren();el("summary").textContent=rows.length+" Nachrichten auf dieser Seite · "+rows.filter(r=>!r.read_at).length+" ungelesen";
 for(const r of rows){
  const card=node("article","");card.className="imprint-card";card.append(node("h2",(r.read_at?"":"● ")+r.subject),node("p",new Date(r.created_at).toLocaleString("de-DE")),node("p",r.name+" · "+r.email));
  const body=node("p",r.message);body.style.whiteSpace="pre-wrap";card.append(body);
  const mark=node("button",r.read_at?"Als ungelesen markieren":"Als gelesen markieren");mark.onclick=()=>mutate(r.read_at?"unread":"read",r.id);
  const del=node("button","Löschen");del.onclick=()=>{if(confirm("Nachricht endgültig löschen?"))mutate("delete",r.id);};
  const reply=node("a","Per E-Mail antworten");if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email))reply.href="mailto:"+encodeURIComponent(r.email)+"?subject="+encodeURIComponent("Re: "+r.subject);
  card.append(mark,document.createTextNode(" "),del,document.createTextNode(" "),reply);parent.append(card);
 }
}
async function load(){const g=generation;try{const data=await api("list");if(g!==generation)return;if(!Array.isArray(data.messages))throw Error("invalid");render(data.messages);el("login").hidden=true;el("inbox").hidden=false;status("Postfach geladen.");}catch{if(g===generation)status("Postfach konnte nicht geladen werden.");}}
async function mutate(action,id){if(busy)return;busy=true;const g=generation;try{await api(action,id);if(g===generation)await load();}catch{if(g===generation)status("Änderung nicht bestätigt.");}finally{busy=false;}}
el("login").onsubmit=async e=>{e.preventDefault();if(!cfg.enabled||busy)return;busy=true;const g=++generation;try{const response=await fetch(cfg.url+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:cfg.apiKey,"Content-Type":"application/json"},body:JSON.stringify({email:el("email").value,password:el("password").value}),cache:"no-store",signal:AbortSignal.timeout(15000)});if(!response.ok)throw Error("login");const data=await response.json();if(g!==generation)return;if(typeof data.access_token!=="string")throw Error("token");token=data.access_token;await load();}catch{if(g===generation){clear();status("Anmeldung fehlgeschlagen.");}}finally{el("password").value="";busy=false;}};
el("refresh").onclick=load;el("logout").onclick=async()=>{const old=token;clear();status("Lokale Sitzung beendet.");if(old)try{await fetch(cfg.url+"/auth/v1/logout?scope=local",{method:"POST",headers:{apikey:cfg.apiKey,Authorization:"Bearer "+old},signal:AbortSignal.timeout(5000)});}catch{status("Lokale Sitzung beendet; serverseitige Abmeldung nicht bestätigt.");}};el("signIn").disabled=!cfg.enabled;if(cfg.enabled)status("Isoliertes Testprojekt – keine Produktionsdaten.");

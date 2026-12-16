"use strict";
// Isolated test project only. Use official Supabase Auth SDK; no persistent session.
const cfg={enabled:true,url:"https://gnnikcsnqhbuvfjowlmo.supabase.co",apiKey:"sb_publishable_PNp_q4S1GXi-MIGjq_fHKw_Rno_QhJl"};
const el=id=>document.getElementById(id);
const status=s=>{el("status").textContent=s;};
let token="",generation=0,busy=false,recovering=false,client;
const redirectTo="https://adventurevapor.github.io/vaping-adventure-preview/contact-admin.html";
function clear(){generation++;token="";recovering=false;el("messages").replaceChildren();el("summary").textContent="";el("inbox").hidden=true;el("recovery").hidden=true;el("login").hidden=false;el("password").value="";el("newPassword").value="";el("repeatPassword").value="";}
async function api(action,id){
 if(!cfg.enabled||!token||recovering)throw Error("disabled");
 const response=await fetch(cfg.url+"/functions/v1/mva-contact-admin",{method:"POST",headers:{apikey:cfg.apiKey,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({action,id}),cache:"no-store",signal:AbortSignal.timeout(15000)});
 if(response.status===401||response.status===403){clear();status("Kein Zugriff auf das Kontaktpostfach. Bitte mit dem Betreiberkonto anmelden.");void client.auth.signOut({scope:"local"});throw Error("access");}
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
  const complete=node("button",r.completed_at?"Bearbeitung erneut öffnen":"Bearbeitung abschließen");complete.onclick=()=>mutate(r.completed_at?"reopen":"complete",r.id);
  const hold=node("button",r.retention_hold?"Löschsperre aufheben":"Löschsperre setzen");hold.onclick=()=>{if(confirm(r.retention_hold?"Löschsperre aufheben?":"Nur bei erforderlicher weiterer Aufbewahrung eine Löschsperre setzen."))mutate(r.retention_hold?"release_hold":"hold",r.id);};
  card.append(node("p",r.completed_at?"Abgeschlossen am "+new Date(r.completed_at).toLocaleDateString("de-DE")+" · "+(r.retention_hold?"Löschsperre aktiv":"Reguläre Löschfrist: 90 Tage nach Abschluss"):"Bearbeitung offen"+(r.retention_hold?" · Löschsperre aktiv":"")));
  const del=node("button","Löschen");del.disabled=Boolean(r.retention_hold);del.onclick=()=>{if(confirm("Nachricht endgültig löschen?"))mutate("delete",r.id);};
  const reply=node("a","Per E-Mail antworten");if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email))reply.href="mailto:"+encodeURIComponent(r.email)+"?subject="+encodeURIComponent("Re: "+r.subject);
  card.append(mark,document.createTextNode(" "),complete,document.createTextNode(" "),hold,document.createTextNode(" "),del,document.createTextNode(" "),reply);parent.append(card);
 }
}
async function load(){const g=generation;try{const data=await api("list");if(g!==generation)return;if(!Array.isArray(data.messages))throw Error("invalid");render(data.messages);el("login").hidden=true;el("inbox").hidden=false;status(data.messages.length?"Postfach geladen.":"Anmeldung erfolgreich. Das Testpostfach ist leer.");}catch{if(g===generation)status("Postfach konnte nicht geladen werden.");}}
async function mutate(action,id){if(busy)return;busy=true;const g=generation;try{await api(action,id);if(g===generation)await load();}catch{if(g===generation)status("Änderung nicht bestätigt.");}finally{busy=false;}}

function toggle(disabled){for(const id of ["signIn","magic","forgot","savePassword"])el(id).disabled=disabled;}
async function requestLink(recovery){
 if(busy||!client||!el("email").reportValidity())return;
 busy=true;toggle(true);
 try{
  const email=el("email").value.trim();
  const result=recovery?await client.auth.resetPasswordForEmail(email,{redirectTo}):await client.auth.signInWithOtp({email,options:{shouldCreateUser:false,emailRedirectTo:redirectTo}});
  if(result.error)throw result.error;
  status("Wenn das Konto berechtigt ist, wurde ein Link versandt. Bitte die neueste E-Mail öffnen.");
 }catch(error){if(error?.status===429||error?.code==="over_email_send_rate_limit"){status("Supabase hat das E-Mail-Versandlimit erreicht. Es wurde kein neuer Link versandt. Bitte keine weiteren Links anfordern, bis das Limit wieder frei ist.");}else{status("Link konnte nicht angefordert werden. Bitte E-Mail-Adresse prüfen oder später erneut versuchen.");}}
 finally{busy=false;toggle(false);}
}
el("login").onsubmit=async e=>{
 e.preventDefault();if(busy||!client)return;busy=true;toggle(true);
 try{const {error}=await client.auth.signInWithPassword({email:el("email").value.trim(),password:el("password").value});if(error)throw error;}
 catch{status("Anmeldung fehlgeschlagen. Bitte Magic Link oder Passwort vergessen verwenden.");}
 finally{el("password").value="";busy=false;toggle(false);}
};
el("magic").onclick=()=>requestLink(false);
el("forgot").onclick=()=>requestLink(true);
el("recovery").onsubmit=async e=>{
 e.preventDefault();if(!recovering||!client||busy)return;
 const password=el("newPassword").value;
 if(password!==el("repeatPassword").value){status("Die neuen Passwörter stimmen nicht überein.");return;}
 if(password.length<12){status("Bitte mindestens 12 Zeichen verwenden.");return;}
 busy=true;toggle(true);
 try{
  const {error}=await client.auth.updateUser({password});
  if(error)throw error;
  const {error:outError}=await client.auth.signOut({scope:"local"});
  clear();status(outError?"Passwort geändert. Bitte Seite neu laden und anmelden.":"Passwort erfolgreich geändert. Bitte neu anmelden.");
 }catch{status("Passwort konnte nicht geändert werden. Bitte einen neuen Wiederherstellungslink anfordern oder ein anderes Passwort wählen.");}
 finally{el("newPassword").value="";el("repeatPassword").value="";busy=false;toggle(false);}
};
el("refresh").onclick=load;
el("logout").onclick=el("cancelRecovery").onclick=async()=>{
 clear();status("Lokale Sitzung beendet.");
 if(client){const {error}=await client.auth.signOut({scope:"local"});if(error)status("Lokale Sitzung beendet; serverseitige Abmeldung nicht bestätigt.");}
};
toggle(true);
if(!window.supabase?.createClient){status("Anmeldung konnte nicht geladen werden. Bitte Seite neu laden.");}
else{
 const callbackError=new URLSearchParams(location.hash.slice(1)).has("error")||new URLSearchParams(location.search).has("error");
 const recoveryHint=new URLSearchParams(location.hash.slice(1)).get("type")==="recovery";
 client=window.supabase.createClient(cfg.url,cfg.apiKey,{auth:{persistSession:false,autoRefreshToken:true,detectSessionInUrl:true,flowType:"implicit"}});
 client.auth.onAuthStateChange((event,session)=>{
  if(event==="SIGNED_OUT"){clear();return;}
  if(event==="PASSWORD_RECOVERY"||(session&&recoveryHint&&event==="INITIAL_SESSION")){
   generation++;token="";recovering=true;el("messages").replaceChildren();el("inbox").hidden=true;el("login").hidden=true;el("recovery").hidden=false;status("Bitte ein neues Passwort festlegen.");toggle(false);return;
  }
  if(recovering)return;
  if(session&&(event==="SIGNED_IN"||event==="INITIAL_SESSION"||event==="TOKEN_REFRESHED")){
   token=session.access_token;
   if(event!=="TOKEN_REFRESHED"){const g=generation;setTimeout(()=>{if(g===generation&&!recovering)void load();},0);}
  }else if(event==="INITIAL_SESSION"&&!session){
   status(callbackError?"Der Link ist ungültig oder abgelaufen. Bitte einen neuen Link anfordern.":"Isoliertes Testprojekt – keine Produktionsdaten.");
   if(callbackError)history.replaceState(null,"",location.pathname);
  }
  toggle(false);
 });
}

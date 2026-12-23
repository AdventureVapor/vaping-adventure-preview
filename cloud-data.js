/* My Vaping Adventure – getrennte, clientseitig verschlüsselte Datengruppen.
 * Voraussetzung: SQL-RPC mva_write_data aus cloud-setup.md ist eingerichtet.
 */
(function(){
  "use strict";
  const TYPES=Object.freeze(["entries","devices","strains","photos","game","controlledVaping","settings"]);
  const enc=new TextEncoder(), dec=new TextDecoder();
  const b64=bytes=>{let s="";const a=new Uint8Array(bytes);for(let i=0;i<a.length;i+=0x8000)s+=String.fromCharCode(...a.subarray(i,i+0x8000));return btoa(s)};
  const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const aad=(userId,type,revision)=>enc.encode("MVA-DATA-v1|"+userId+"|"+type+"|"+revision);
  function assertType(type){if(!TYPES.includes(type))throw Error("Unbekannte Datengruppe: "+type)}
  function canonical(value){
    if(Array.isArray(value))return value.map(canonical);
    if(value&&typeof value==="object"){
      const result={};
      for(const key of Object.keys(value).sort())result[key]=canonical(value[key]);
      return result;
    }
    return value;
  }
  function sameData(a,b){return JSON.stringify(canonical(a))===JSON.stringify(canonical(b))}
  // Safari reports failed fetches as "Load failed". A wrapped read error
  // must retain the original cause so runtime retries can recognise it.
  // Server-declared mode/lock refusals are not ambiguous network failures.
  function transitionStop(error){
    let current=error;
    for(let depth=0;current&&depth<5;depth++,current=current.cause){
      if(current.mvaTransitionStop===true)return current;
      const code=String(current.code||""),message=String(current.message||current);
      const busy=code==="55P03"||code==="MVA_CLOUD_TRANSITION_BUSY"||/\bMVA_CLOUD_TRANSITION_BUSY\b/.test(message);
      const mode=/\b(MVA_CLOUD_WRITE_MODE_BLOCKED|MVA_PREVIEW_RUNTIME_DISABLED|MVA_LEGACY_WRITE_BLOCKED|MVA_TRANSITION_WRONG_MODE|MVA_CLOUD_ACCOUNT_MISSING)\b/.test(code+" "+message);
      if(!busy&&!mode)continue;
      const lang=window.MVA_LOCALES?.getLanguage?.()||"de";
      const texts={
        de:["Cloud-Umschaltung läuft. Speicherung nicht bestätigt.","Cloud-Speichermodus geändert oder gesperrt. Speicherung nicht bestätigt."," Änderungen nicht verwerfen. Bitte ein JSON-Backup sichern und den Cloud-Stand anschließend neu prüfen."],
        en:["Cloud transition in progress. Save not confirmed.","Cloud save mode changed or blocked. Save not confirmed."," Do not discard changes. Save a JSON backup and then check the cloud state again."],
        fr:["Transition cloud en cours. Enregistrement non confirmé.","Mode cloud modifié ou bloqué. Enregistrement non confirmé."," Ne supprimez pas les modifications. Sauvegardez un fichier JSON, puis vérifiez de nouveau le cloud."]
      };
      const t=texts[lang]||texts.de;
      const stop=Error(t[busy?0:1]+t[2],{cause:error});
      stop.code=busy?"MVA_CLOUD_TRANSITION_BUSY":"MVA_CLOUD_WRITE_MODE_BLOCKED";
      stop.mvaTransitionStop=true;
      return stop;
    }
    return null;
  }
  function retryableNetworkError(error){
    if(transitionStop(error))return false;
    const message=String(error?.message||error);
    return error?.name==="TypeError"||error?.name==="NetworkError"||
      error?.cause?.name==="TypeError"||error?.cause?.name==="NetworkError"||
      /(load failed|failed to fetch|network|connection|verbindung|offline|timeout|timed out|abgebrochen|temporär|temporar|HTTP\s*5\d\d|\b50[0234]\b)/i.test(message);
  }
  function make({request,userId,key}){
    if(typeof request!=="function"||!userId||typeof CryptoKey==="undefined"||!(key instanceof CryptoKey))throw Error("Datengruppen-Cloud: Request-Funktion, Nutzer oder AES-Schlüssel fehlt.");
    async function seal(type,value,revision){
      const iv=crypto.getRandomValues(new Uint8Array(12));
      const plain=enc.encode(JSON.stringify(value));
      const cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:aad(userId,type,revision)},key,plain);
      return {v:1,algorithm:"A256GCM",revision,iv:b64(iv),ciphertext:b64(cipher)};
    }
    async function open(type,box,revision){
      if(!box||box.v!==1||box.algorithm!=="A256GCM"||box.revision!==revision)throw Error("Ungültiges oder nicht unterstütztes Format für "+type+".");
      const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(box.iv),additionalData:aad(userId,type,revision)},key,unb64(box.ciphertext));
      return JSON.parse(dec.decode(plain));
    }
    async function read(type){
      assertType(type);
      let rows;
      try{
        rows=await request("/rest/v1/mva_data?select=data_type,payload,revision&user_id=eq."+encodeURIComponent(userId)+"&data_type=eq."+encodeURIComponent(type)+"&limit=1");
      }catch(error){
        throw Error("Lesefehler bei Datengruppe „"+type+"“: "+String(error?.message||error),{cause:error});
      }
      const row=rows?.[0];
      if(!row)return {type,revision:0,data:null,exists:false};
      const revision=Number(row.revision);
      if(!Number.isSafeInteger(revision)||revision<1)throw Error("Ungültige Versionsnummer für Datengruppe „"+type+"“.");
      let data;
      try{
        data=await open(type,row.payload,revision);
      }catch(error){
        throw Error("Entschlüsselungsfehler bei Datengruppe „"+type+"“ (Version "+revision+"): "+String(error?.message||error));
      }
      return {type,revision,data,exists:true};
    }
    async function readAll(){
      const records=await Promise.all(TYPES.map(type=>read(type)));
      return Object.fromEntries(records.map(record=>[record.type,record]));
    }
    // Prüft zuerst den entschlüsselten Ist-Stand. Unveränderte Gruppen
    // erzeugen weder eine neue Revision noch einen unnötigen Cloud-Schreibvorgang.
    // Geänderte Gruppen werden mit der gerade gelesenen Revision geschrieben;
    // ein paralleler Schreibvorgang wird durch die RPC-Revisionserwartung abgefangen.
    async function sync(type,value){
      assertType(type);
      const current=await read(type);
      if(current.exists&&sameData(current.data,value)){
        return {...current,unchanged:true};
      }
      const saved=await write(type,value,current.revision);
      return {...saved,unchanged:false};
    }
    async function write(type,value,expectedRevision){
      assertType(type);
      if(!Number.isSafeInteger(expectedRevision)||expectedRevision<0)throw Error("Für "+type+" fehlt eine gültige erwartete Version.");
      const nextRevision=expectedRevision+1;
      const payload=await seal(type,value,nextRevision);
      try{
        const result=await request("/rest/v1/rpc/mva_write_data",{method:"POST",body:JSON.stringify({p_data_type:type,p_payload:payload,p_expected_revision:expectedRevision})});
        const actual=Array.isArray(result)?Number(result[0]):Number(result);
        if(actual!==nextRevision)throw Error("Die Cloud hat keine bestätigte neue Version zurückgegeben.");
        return {type,revision:actual,data:value,exists:true};
      }catch(error){
        const stop=transitionStop(error);
        if(stop)throw stop;
        // Bei einem Verbindungsabbruch kann die Datenbank den Schreibvorgang
        // bereits bestätigt haben. Nur ein entschlüsselter Read-back derselben
        // Version und desselben Inhalts gilt dann als sichere Bestätigung.
        const latest=await read(type).catch(()=>null);
        if(latest&&latest.revision===nextRevision&&sameData(latest.data,value))return latest;
        const message=String(error?.message||error);
        if(/MVA_REVISION_CONFLICT|revision conflict|versionskonflikt/i.test(message)){
          const conflict=Error("Versionskonflikt bei „"+type+"“: Auf einem anderen Gerät wurden zwischenzeitlich Änderungen gespeichert. Es wurde nichts überschrieben.");
          conflict.code="MVA_REVISION_CONFLICT";
          throw conflict;
        }
        throw error;
      }
    }
    async function writeBatch(changes){
      if(!Array.isArray(changes)||changes.length<1||changes.length>TYPES.length)throw Error("Für den atomaren Gruppenschreibvorgang wird eine gültige Änderungsliste benötigt.");
      const seen=new Set();
      const prepared=await Promise.all(changes.map(async change=>{
        const type=change?.type,expectedRevision=change?.expectedRevision;
        assertType(type);
        if(seen.has(type))throw Error("Datengruppe doppelt im Schreibpaket: "+type);
        seen.add(type);
        if(!Number.isSafeInteger(expectedRevision)||expectedRevision<0)throw Error("Für "+type+" fehlt eine gültige erwartete Version.");
        return {p_data_type:type,p_expected_revision:expectedRevision,p_payload:await seal(type,change.value,expectedRevision+1),value:change.value};
      }));
      const body={p_groups:prepared.map(({p_data_type,p_expected_revision,p_payload})=>({p_data_type,p_expected_revision,p_payload}))};
      try{
        const result=await request("/rest/v1/rpc/mva_write_data_batch",{method:"POST",body:JSON.stringify(body)});
        const rows=Array.isArray(result)?result:[];
        const byType=new Map(rows.map(row=>[row.data_type,Number(row.revision)]));
        for(const item of prepared)if(byType.get(item.p_data_type)!==item.p_expected_revision+1)throw Error("Die atomare Cloud-Bestätigung für „"+item.p_data_type+"“ fehlt.");
        return prepared.map(item=>({type:item.p_data_type,revision:item.p_expected_revision+1,data:item.value,exists:true}));
      }catch(error){
        const stop=transitionStop(error);
        if(stop)throw stop;
        const latest=await readAll().catch(()=>null);
        const confirmed=latest&&prepared.every(item=>{
          const row=latest[item.p_data_type];
          return row?.exists===true&&row.revision===item.p_expected_revision+1&&sameData(row.data,item.value);
        });
        if(confirmed)return prepared.map(item=>latest[item.p_data_type]);
        const message=String(error?.message||error);
        if(/MVA_REVISION_CONFLICT|revision conflict|versionskonflikt/i.test(message)){
          const conflict=Error("Versionskonflikt im atomaren Datengruppenpaket. Es wurde kein Teilpaket übernommen.");
          conflict.code="MVA_REVISION_CONFLICT";
          throw conflict;
        }
        throw error;
      }
    }
    // Isolated runtime adapter: baseline is captured at load, never refreshed
    // silently before a write. No legacy fallback and no implicit activation.
    async function openRuntime({assertSession=()=>{},prepareSnapshot=async value=>value,saveRecovery,validateLegacy=null,onRetry=()=>{},retryDelays=[1000,3000,8000]}={}){
      if(typeof saveRecovery!=="function")throw Error("Recovery callback required.");
      const codec=window.MVACloudMigrationCodec;
      if(!codec)throw Error("Migration codec missing.");
      assertSession();
      let baseline=await readAll(),busy=false,blocked=false,transitionBlocked=null;
      assertSession();
      function validate(records){
        for(const type of TYPES)if(!records[type]?.exists||!Number.isSafeInteger(records[type].revision)||records[type].revision<1)throw Error("Unvollständige Cloud-Gruppen: "+type);
        return codec.join(records);
      }
      const initial=validate(baseline);
      async function save(snapshot){
        if(transitionBlocked)throw transitionBlocked;
        if(busy||blocked)throw Error("Speicheradapter beschäftigt oder gesperrt; erneutes Laden erforderlich.");
        const desired=JSON.parse(JSON.stringify(snapshot));
        const rawGroups=codec.split(desired);
        let groups=null,recoverySaved=false;
        busy=true;
        const matches=(records,values)=>TYPES.every(type=>records[type]?.exists===true&&sameData(records[type].data,values[type]));
        const matchesBaseline=records=>TYPES.every(type=>records[type]?.revision===baseline[type].revision&&sameData(records[type].data,baseline[type].data));
        try{
          // In the offline-capable app the recovery callback is local-only.
          // Persist changed data before the first network request; legacy validation remains mandatory before a write.
          if(validateLegacy && !matches(baseline,rawGroups)){
            assertSession();
            await saveRecovery(desired,codec.join(baseline));
            assertSession();
            recoverySaved=true;
          }
          for(let attempt=0;attempt<=retryDelays.length;attempt++){
            try{
              assertSession();
              const current=await readAll();
              assertSession();
              validate(current);
              if(matches(current,rawGroups)||(groups&&matches(current,groups))){
                baseline=current;
                return {changed:[],snapshot:codec.join(baseline),recovered:true};
              }
              if(!matchesBaseline(current)){
                const conflict=Error("Versionskonflikt: Der Preview-Cloud-Spielstand wurde auf einem anderen Gerät geändert. Bitte neu laden.");
                conflict.code="MVA_REVISION_CONFLICT";
                throw conflict;
              }
              if(TYPES.every(type=>sameData(rawGroups[type],baseline[type].data)))return {changed:[],snapshot:codec.join(baseline)};
              if(!recoverySaved){
                await saveRecovery(desired,codec.join(baseline));
                recoverySaved=true;
              }
              assertSession();
              if(validateLegacy){await validateLegacy();assertSession();}
              if(!groups){
                const prepared=await prepareSnapshot(desired);
                assertSession();
                groups=codec.split(prepared);
              }
              if(matches(current,groups)){
                baseline=current;
                return {changed:[],snapshot:codec.join(baseline),recovered:true};
              }
              if(!matchesBaseline(current)){
                const conflict=Error("Versionskonflikt: Der Preview-Cloud-Spielstand wurde auf einem anderen Gerät geändert. Bitte neu laden.");
                conflict.code="MVA_REVISION_CONFLICT";
                throw conflict;
              }
              const changes=TYPES.filter(type=>!sameData(groups[type],baseline[type].data)).map(type=>({type,value:groups[type],expectedRevision:baseline[type].revision}));
              if(!changes.length)return {changed:[],snapshot:codec.join(baseline)};
              await writeBatch(changes);
              assertSession();
              const confirmed=await readAll();
              assertSession();
              validate(confirmed);
              const mismatches=TYPES.filter(type=>{
                const changed=changes.some(change=>change.type===type);
                return confirmed[type].revision!==baseline[type].revision+(changed?1:0)||!sameData(confirmed[type].data,groups[type]);
              });
              if(mismatches.length){
                const error=Error("Read-back nicht eindeutig: "+mismatches.join(", "));
                error.code="MVA_POST_WRITE_READBACK_MISMATCH";
                throw error;
              }
              baseline=confirmed;
              return {changed:changes.map(change=>change.type),snapshot:codec.join(baseline)};
            }catch(error){
              const stop=transitionStop(error);
              if(stop){blocked=true;transitionBlocked=stop;throw stop;}
              const message=String(error?.message||error);
              if(error?.code==="MVA_REVISION_CONFLICT"||error?.code==="MVA_POST_WRITE_READBACK_MISMATCH"){
                blocked=true;
                throw error;
              }
              if(/versionskonflikt|andere app geändert/i.test(message)){
                blocked=true;
                error.code="MVA_REVISION_CONFLICT";
                throw error;
              }
              if(!retryableNetworkError(error))throw error;
              if(attempt===retryDelays.length)throw Error("Cloud-Verbindung unterbrochen oder nicht erreichbar. Speicherung nicht bestätigt. Bitte Internetverbindung prüfen und erneut speichern.",{cause:error});
              assertSession();
              onRetry({attempt:attempt+1,delay:retryDelays[attempt]});
              await new Promise(resolve=>setTimeout(resolve,retryDelays[attempt]));
              assertSession();
            }
          }
        }finally{busy=false}
      }
      async function assertCurrent(snapshot){
        if(transitionBlocked)throw transitionBlocked;
        if(busy||blocked)throw Error("Speicheradapter beschäftigt oder gesperrt; erneut anmelden und den Spielstand prüfen.");
        assertSession();
        const current=await readAll();
        assertSession();
        validate(current);
        const remoteSnapshot=codec.join(current);
        const changed=TYPES.some(type=>current[type].revision!==baseline[type].revision||!sameData(current[type].data,baseline[type].data));
        if(changed||(snapshot!==undefined&&!sameData(remoteSnapshot,typeof snapshot==="string"?JSON.parse(snapshot):snapshot))){
          blocked=true;
          throw Error("Der Cloud-Spielstand wurde während der lokalen Sicherung auf einem anderen Gerät geändert. Die lokale Sicherung wurde nicht ersetzt; bitte erneut laden.");
        }
        return true;
      }
      return Object.freeze({initial,save,assertCurrent});
    }
    return Object.freeze({types:TYPES,read,readAll,write,sync,writeBatch,openRuntime});
  }
  window.MVAEncryptedData={create:make,types:TYPES,transitionStop};
})();

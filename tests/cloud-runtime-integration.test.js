"use strict";

const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require("playwright");

(async () => {
 const browser = await chromium.launch({executablePath:process.env.MVA_CHROMIUM || undefined});
 const origin = "https://adventurevapor.github.io/vaping-adventure-preview/";
 let watchdog;
 try {
  const page = await browser.newPage();
  page.on("console",message=>{if(message.text().startsWith("[runtime fixture]"))console.log(message.text());});
  await page.route("**/*", async route => {
   const url = route.request().url();
   if (!url.startsWith(origin)) return route.abort();
   const file = new URL(url).pathname.slice(new URL(origin).pathname.length) || "index.html";
   try {
    await route.fulfill({path:path.resolve(__dirname, "..", decodeURIComponent(file))});
   } catch {
    await route.abort();
   }
  });
  await page.goto(origin);

  const result = await Promise.race([page.evaluate(async () => {
   const password = "local-mock-password";
   // This is an intercepted synthetic fixture, not a real account.
   // The separate registration tests exercise the actual confirmation dialog.
   const acknowledgments = Object.fromEntries(accountDocuments.map(([key,,version])=>[key,{accepted:true,version,acceptedAt:"2026-01-01T00:00:00.000Z"}]));
   const user = {id:"test-account",email:"test@example.invalid",app_metadata:{mva_preview_runtime:true},user_metadata:{mva_legal_v1:acknowledgments}};
   const rows = {};
   const writes = [];
   let legacyWrites = 0;
   let legacyReads = 0;
   let authUpdates = 0;
   let groupReads = 0;
   let mediaUnavailable = false;
   let onMediaDownload;
   const mediaObjects = new Map();
   let authPassword = password;
   let passwordUpdateMode = "normal";
   const initial = MVACloudMigrationCodec.split({entries:[{id:"old"}]});
   const recoveryCode = await createCloudEnvelope(password);
   const payload = await encryptCloud(initial);

   window.fetch = async (input, options) => {
    const url = new URL(input);
    const json = (body,status=200) => Response.json(body,{status});
    if (url.pathname === "/auth/v1/token") {
     if (JSON.parse(options.body).password !== authPassword) return json({message:"Invalid credentials"},400);
     return json({user,access_token:"test-token",refresh_token:"test-refresh"});
    }
    if (url.pathname === "/auth/v1/user" && !options.method) return json(user);
    if (url.pathname === "/auth/v1/user" && options.method === "PUT") {
     authUpdates++;
     const change = JSON.parse(options.body);
     const recoverySession = options.headers?.Authorization === "Bearer recovery-token";
     const metadataOnly = change.data && !change.password;
     if ((!recoverySession && !metadataOnly && change.current_password !== authPassword) || passwordUpdateMode === "reject") return json({message:"Password update rejected"},400);
     if (change.password) authPassword = change.password;
     user.user_metadata = {...user.user_metadata,...change.data};
     if (passwordUpdateMode === "lost-response") throw Error("Connection lost after commit");
     return json(user);
    }
    if (url.pathname === "/rest/v1/mva_saves"){
     if (options.method === "POST") {
      legacyWrites++;
      if (user.app_metadata.mva_legacy_writes_blocked) return json({message:"MVA_LEGACY_WRITE_BLOCKED"},400);
     } else {
      legacyReads++;
     }
     return json([{payload}]);
    }
    if (url.pathname === "/rest/v1/mva_data"){
     groupReads++;
     const type = url.searchParams.get("data_type").slice(3);
     return json(rows[type] ? [rows[type]] : []);
    }
    if (url.pathname.startsWith("/storage/v1/object/")) {
     if (options.method === "POST") {
      mediaObjects.set(url.pathname, options.body);
      return json({Key: url.pathname});
     }
     if (options.method === "GET") {
      onMediaDownload?.();
      const file = mediaObjects.get(url.pathname);
      return file&&!mediaUnavailable ? new Response(file) : json({message:"Test media unavailable"},404);
     }
    }
    if (url.pathname === "/rest/v1/rpc/mva_write_data_batch"){
     const batch = JSON.parse(options.body).p_groups;
     if (batch.some(g => (rows[g.p_data_type]?.revision || 0) !== g.p_expected_revision)) return json({message:"MVA_REVISION_CONFLICT"},400);
     writes.push(batch.map(g => g.p_data_type));
     return json(batch.map(g => rows[g.p_data_type] = {data_type:g.p_data_type,revision:g.p_expected_revision+1,payload:g.p_payload}));
    }
    throw Error("Unexpected request "+url.pathname);
   };
   cloudSession = {userId:user.id,token:"test-token"};
   const access = createCloudDataAccess();
   await access.writeBatch(MVAEncryptedData.types.map(type => ({type,value:initial[type],expectedRevision:0})));
   writes.length = 0;
   cloudSession = cloudKey = cloudEnvelope = null;
   localStorage.setItem("mva_login_animation","false");

   const login = async (credential=password) => {
    if (!document.querySelector("#cloud-email")) go("backup");
    document.querySelector("#cloud-email").value = user.email;
    document.querySelector("#cloud-pass").value = credential;
    await cloudLogin(false);
   };
   console.log("[runtime fixture] initial login and compatibility gates");
    const {settings:missingGroup} = rows;
   delete rows.settings;
   await login();
   const partialBlocked = storageMode === "local" && !cloudRuntime && !writes.length;
   rows.settings = missingGroup;
   user.app_metadata = {mva_preview_runtime:false};
   user.user_metadata = {...user.user_metadata,mva_preview_runtime:true};
   groupReads = 0;
   await login();
   const unmarkedUsesLegacy = groupReads === 0 && !cloudRuntime && storageMode === "local";
   user.app_metadata.mva_legacy_writes_blocked = true;
   const beforeGuardLogin = {legacyReads,groupReads,authUpdates};
   await login();
   const guardOnlyLoginStopped = storageMode === "local" && !cloudSession && !cloudRuntime &&
    !document.querySelector('[name="cloud-choice"]') && legacyReads === beforeGuardLogin.legacyReads && groupReads === beforeGuardLogin.groupReads;
   let guardOnlyRecoveryStopped = false;
   try {
    await completePasswordRecovery({token:"recovery-token",recoveryCode,newPassword:"must-not-change"});
   } catch (error) {
    guardOnlyRecoveryStopped = error.message === localeText("recovery.previewGuardRequired") &&
     authPassword === password && authUpdates === beforeGuardLogin.authUpdates && legacyReads === beforeGuardLogin.legacyReads;
   }
   user.app_metadata.mva_preview_runtime = true;
   await login();
   const loaded = db.entries[0]?.id === "old" && !!cloudRuntime;
   const confirmationRemoved = !Array.from(document.querySelectorAll(".toast")).some(el=>el.textContent.includes("Preview-Cloud geladen"));
   console.log("[runtime fixture] login and local snapshot");
    const guestBeforeLogout=JSON.stringify(localDb);
   const diskBeforeLogout=await loadLocalSnapshot();
   await logoutProfile();
   const logoutPreservesLocal=storageMode==="local"&&!cloudSession&&!cloudRuntime&&!cloudKey&&!cloudEnvelope&&
    db===localDb&&JSON.stringify(db)===guestBeforeLogout&&cloudSnapshotsEqual(await loadLocalSnapshot(),diskBeforeLogout);
   await login();
   const logoutReloadsCloud=storageMode==="cloud"&&!!cloudRuntime&&db.entries.some(e=>e.id==="old");
   db.entries.push({id:"new"});
   const photoBytes = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j5L8AAAAASUVORK5CYII=";
   const photoDataUrl = "data:image/png;base64," + photoBytes;
   const photoRef = await createCloudMediaResolver().media.uploadVerified(new Blob([unb64(photoBytes)],{type:"image/png"}),{name:"new-test.png"});
   db.photos.push({id:"new-photo",src:photoRef,title:"Synthetic photo"});
   await cloudWrite();
   const encryptedRowsBeforeAuth = JSON.stringify(rows);
   const store = MVACloudRecoveryStore.create();
   const [copy] = await store.listForUser(user.id);
   const recovery = await store.getById({id:copy.id,userId:user.id});
   await store.close();
   const recovered = (await decryptCloud(recovery.payload.targetSnapshot)).entries.some(e => e.id === "new");
   console.log("[runtime fixture] encrypted write and password checks");
    const setPassword = async (current,next) => {
    go("backup");
    document.querySelector("#cloud-current-password").value = current;
    document.querySelector("#cloud-new-password").value = next;
    document.querySelector("#cloud-confirm-password").value = next;
    await changeCloudPassword();
   };
   const secondPassword = "second-mock-password";
   const finalPassword = "final-mock-password";
   const beforeStalePassword = authUpdates;
   cloudSession.previewRuntime = false;
   await setPassword(password,"stale-password");
   const staleSessionPasswordStopped = authPassword === password && authUpdates === beforeStalePassword &&
    document.body.textContent.includes(localeText("recovery.previewGuardRequired"));
   cloudSession.previewRuntime = true;
   passwordUpdateMode = "reject";
   await setPassword(password,secondPassword);
   const rejectedPasswordPreserved = authPassword === password && !cloudSession.previewPasswordWrap;
   passwordUpdateMode = "normal";
   await setPassword(password,secondPassword);
   const updated = authPassword === secondPassword && !!cloudSession.previewPasswordWrap;
   passwordUpdateMode = "lost-response";
   await setPassword(secondPassword,finalPassword);
   const recoveredAfterTimeout = authPassword === finalPassword
    && cloudSnapshotsEqual(cloudSession.previewPasswordWrap,user.user_metadata[previewPasswordWrapField]);
   await switchLocal();
   await login(password);
   const oldPasswordRejected = storageMode === "local";
   await login(finalPassword);
   const reloaded = db.entries.some(e => e.id === "new") && !!cloudRuntime;
   const earlierRecoveryReadable = (await decryptCloud(recovery.payload.targetSnapshot)).entries.some(e => e.id === "new");
   console.log("[runtime fixture] password recovery checks");
    history.replaceState(null,"",location.pathname+"#type=recovery&access_token=recovery-token");
   handlePasswordRecovery();
   const recoveryFormVisible=!!document.querySelector("#password-recovery-form")&&!!document.querySelector("#password-recovery-code");
   go("backup");
   document.querySelector("#cloud-current-password").value="final-mock-password";
   await rotatePreviewRecoveryCode();
   const rotatedCode=document.querySelector("#recovery-code-value")?.value;
   const recoveryRotated=!!rotatedCode&&rotatedCode!==recoveryCode&&!!user.user_metadata[previewRecoveryWrapField]&&legacyWrites===0;
   document.querySelector("#modal-root").innerHTML="";
   showPasswordRecoveryForm("recovery-token");
   const submitRecovery=async code=>{
    document.querySelector("#password-recovery-code").value=code;
    document.querySelector("#password-recovery-new").value="recovered-mock-password";
    document.querySelector("#password-recovery-confirm").value="recovered-mock-password";
    document.querySelector("#password-recovery-form").dispatchEvent(new Event("submit",{bubbles:true,cancelable:true}));
    const button=document.querySelector("#password-recovery-submit");
    for(let i=0;i<200&&button?.disabled;i++)await new Promise(resolve=>setTimeout(resolve,25));
   };
   await submitRecovery("0".repeat(48));
   const recoveryFormPersistsOnError=!!document.querySelector("#password-recovery-form")&&document.querySelector("#password-recovery-feedback")?.textContent===localeText("recovery.codeRejected");
   await submitRecovery(recoveryCode);
   const rotatedCodeRejectsOldCode=!!document.querySelector("#password-recovery-form")&&document.querySelector("#password-recovery-feedback")?.textContent===localeText("recovery.codeRejected");
   await submitRecovery(rotatedCode);
   const recoveryCompleted=authPassword==="recovered-mock-password"&&!document.querySelector("#password-recovery-form")&&legacyWrites===0;
   await switchLocal();
   await login("recovered-mock-password");
   const recoveryLoginPreservesGroups=storageMode==="cloud"&&!!cloudRuntime&&db.entries.some(e=>e.id==="new") &&
    db.photos.some(p=>p.id==="new-photo"&&p.src.path===photoRef.path) && JSON.stringify(rows)===encryptedRowsBeforeAuth;
   // Exercise the real application encryption and media adapters without live writes.
   const rollbackSession=cloudSession;
   const rollbackAccess=createCloudDataAccess();
   const rollbackRecords=await rollbackAccess.readAll();
   const rollbackBefore=JSON.stringify(rows);
   const rollbackLegacyWrites=legacyWrites;
   const rollbackGroupWrites=writes.length;
   const rollback=await MVACloudMigrationCodec.prepareEncryptedLegacySnapshot(rollbackRecords,{
    download:ref=>createCloudMediaResolver().media.download(ref),
    assertSession:()=>{if(cloudSession!==rollbackSession)throw Error("session changed")},
    encrypt:encryptCloud,decrypt:decryptCloud,readRecords:()=>rollbackAccess.readAll()
   });
   const rollbackDecoded=await decryptCloud(rollback.payload);
   const actualRollbackVerified=rollback.verified&&rollback.payload.v===2&&rollback.mediaCount===1&&
    rollbackDecoded.entries.some(e=>e.id==="new")&&
    rollbackDecoded.photos.some(p=>p.id==="new-photo"&&p.src===photoDataUrl)&&
    JSON.stringify(rows)===rollbackBefore&&legacyWrites===rollbackLegacyWrites&&writes.length===rollbackGroupWrites;
   const previousLocalSnapshot=await loadLocalSnapshot();
   mediaUnavailable=true;
   const incompleteBackupStopped=!(await switchLocal())&&storageMode==="cloud"&&!!cloudRuntime&&
    db.entries.some(e=>e.id==="new")&&cloudSnapshotsEqual(await loadLocalSnapshot(),previousLocalSnapshot);
   mediaUnavailable=false;
   onMediaDownload=()=>{
    onMediaDownload=null;
    db.entries.push({id:"edit-during-backup"});
   };
   const staleBackupStopped=!(await switchLocal())&&storageMode==="cloud"&&!!cloudRuntime&&
    db.entries.some(e=>e.id==="edit-during-backup")&&cloudSnapshotsEqual(await loadLocalSnapshot(),previousLocalSnapshot);
   db.entries=db.entries.filter(e=>e.id!=="edit-during-backup");
   const switched=await switchLocal();
   const localSnapshot=await loadLocalSnapshot();
   const portableBackupVerified=switched&&storageMode==="local"&&localSnapshot.entries.some(e=>e.id==="new")&&
    localSnapshot.photos.some(p=>p.id==="new-photo"&&p.src===photoDataUrl)&&JSON.stringify(rows)===encryptedRowsBeforeAuth;
   await login("recovered-mock-password");
   await createCloudDataAccess().writeBatch([{type:"entries",value:[{id:"other-device"}],expectedRevision:rows.entries.revision}]);
   db.entries.push({id:"conflict"});
   let conflictBlocked = false;
   try {await cloudWrite()} catch (error) {conflictBlocked = error.message.includes("Versionskonflikt")}
   return {actualRollbackVerified,guardOnlyLoginStopped,guardOnlyRecoveryStopped,staleSessionPasswordStopped,incompleteBackupStopped,staleBackupStopped,portableBackupVerified,partialBlocked,unmarkedUsesLegacy,loaded,confirmationRemoved,logoutPreservesLocal,logoutReloadsCloud,recovered,rejectedPasswordPreserved,updated,recoveredAfterTimeout,oldPasswordRejected,earlierRecoveryReadable,reloaded,conflictBlocked,legacyWrites,writes,recoveryFormVisible,recoveryFormPersistsOnError,recoveryCompleted,recoveryLoginPreservesGroups,recoveryRotated,rotatedCodeRejectsOldCode};

  }),new Promise((_,reject)=>{watchdog=setTimeout(()=>reject(new Error('Cloud runtime test exceeded 240 seconds; see last fixture stage')),240000);})]);
  assert.equal(result.actualRollbackVerified,true,"real application v2 encryption and media adapters must preserve newest data without writes");
  assert.equal(result.guardOnlyLoginStopped,true,"guard-only account must not load a stale legacy save");
  assert.equal(result.guardOnlyRecoveryStopped,true,"guard-only account must not change its Auth password");
  assert.equal(result.staleSessionPasswordStopped,true,"stale legacy session must not change Auth");
  assert.equal(result.incompleteBackupStopped,true,"unavailable media must stop the local switch without replacing the previous backup");
  assert.equal(result.staleBackupStopped,true,"an edit during media download must preserve the active Cloud session and previous local backup");
  assert.equal(result.portableBackupVerified,true,"new entry and photo bytes must survive local read-back under the guard");
  assert.equal(result.partialBlocked,true);
  assert.equal(result.unmarkedUsesLegacy,true);
  assert.equal(result.loaded,true);
  assert.equal(result.confirmationRemoved,true);
  assert.equal(result.logoutPreservesLocal,true,"logout must not copy cloud data to local storage");
  assert.equal(result.logoutReloadsCloud,true,"cloud data must remain available after login");
  assert.equal(result.recovered,true);
  assert.equal(result.rejectedPasswordPreserved,true);
  assert.equal(result.updated,true);
  assert.equal(result.recoveredAfterTimeout,true);
  assert.equal(result.oldPasswordRejected,true);
  assert.equal(result.earlierRecoveryReadable,true);
  assert.equal(result.reloaded,true);
  assert.equal(result.conflictBlocked,true);
  assert.equal(result.recoveryFormVisible,true);
  assert.equal(result.recoveryFormPersistsOnError,true);
  assert.equal(result.recoveryCompleted,true);
  assert.equal(result.recoveryLoginPreservesGroups,true);
  assert.equal(result.recoveryRotated,true);
  assert.equal(result.rotatedCodeRejectsOldCode,true);
  assert.equal(result.legacyWrites,0);
  assert.deepEqual(result.writes,[["entries","photos"],["entries"]]);
  console.log("Preview-Integration bestanden: Passwortwechsel, Recovery sowie lokaler Eintrags- und Medien-Readback unter simulierter Legacy-Schreibsperre.");
 } finally {
  clearTimeout(watchdog);
  await browser.close();
 }
})().catch(error => {
 console.error(error);
 process.exitCode = 1;
});

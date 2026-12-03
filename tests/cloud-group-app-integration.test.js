/* End-to-end mock of the Preview app's regular put()/cloudWrite() path.
 * No external Supabase credentials, network writes or production changes.
 */
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage();
  const exceptions=[];
  page.on('pageerror',e=>exceptions.push(e.message));
  await page.goto('http://127.0.0.1:8080/');
  await page.waitForFunction(()=>document.querySelector('#view')?.children.length>0,{timeout:20000});
  const result=await page.evaluate(async()=>{
   const userId='preview-integration-test-user',rows=new Map();
   let legacyPayload=null,legacyWrites=0,batchWrites=0;
   const fail=message=>{throw Error('INTEGRATION: '+message)};
   const check=(condition,message)=>{if(!condition)fail(message)};
   const response=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json'}});
   const originalFetch=window.fetch.bind(window);
   window.fetch=async (url,options={})=>{
    const locationUrl=new URL(url,location.href);
    if(!locationUrl.hostname.endsWith('.supabase.co'))return originalFetch(url,options);
    const path=locationUrl.pathname,method=(options.method||'GET').toUpperCase();
    if(path==='/auth/v1/user')return response({id:userId});
    if(path==='/rest/v1/mva_saves'){
     if(method!=='GET'){legacyWrites++;return response({message:'Legacy writes prohibited'},409)}
     return response(legacyPayload?[{payload:legacyPayload}]:[]);
    }
    if(path==='/rest/v1/mva_data'&&method==='GET'){
     const type=String(locationUrl.searchParams.get('data_type')||'').replace(/^eq\./,'');
     return response(rows.has(type)?[rows.get(type)]:[]);
    }
    if(path==='/rest/v1/rpc/mva_write_data'&&method==='POST'){
     const item=JSON.parse(options.body),type=item.p_data_type,expected=item.p_expected_revision;
     if((rows.get(type)?.revision||0)!==expected)return response({message:'MVA_REVISION_CONFLICT'},400);
     rows.set(type,{data_type:type,payload:item.p_payload,revision:expected+1});
     return response(expected+1);
    }
    if(path==='/rest/v1/rpc/mva_write_data_batch'&&method==='POST'){
     const input=JSON.parse(options.body),items=input.p_groups;
     if(!Array.isArray(items))return response({message:'Invalid batch'},400);
     for(const item of items)if((rows.get(item.p_data_type)?.revision||0)!==item.p_expected_revision)
      return response({message:'MVA_REVISION_CONFLICT'},400);
     batchWrites++;
     for(const item of items)rows.set(item.p_data_type,{
      data_type:item.p_data_type,payload:item.p_payload,revision:item.p_expected_revision+1
     });
     return response(items.map(item=>({data_type:item.p_data_type,revision:item.p_expected_revision+1})));
    }
    return response({message:'Unexpected mock route: '+method+' '+path},404);
   };
   cloudSession={userId,token:'test-token',refreshToken:null,email:'preview-test@example.invalid'};
   cloudKey=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
   cloudEnvelope={v:1,password:{salt:'test',iv:'test',ciphertext:'test'},recovery:{}};
   cloudSalt=null;
   const starting={
    entries:[],devices:[{name:'Test Vaporizer',category:'vaporizer'}],
    strains:[],photos:[],game:{xp:0,coins:0,quests:[],courses:{}},
    controlledVaping:{},settings:{}
   };
   legacyPayload=await encryptCloud(starting);
   storageMode='cloud';db=structuredClone(starting);
   sessionStorage.setItem(TEST_GROUP_FLAG,'yes');
   const access=createCloudDataAccess();
   await access.writeBatch(window.MVACloudMigrationCodec.types.map(type=>({
    type,value:window.MVACloudMigrationCodec.split(starting)[type],expectedRevision:0
   })));
   check(rows.size===7,'Seven groups were not initialized');
   const legacyOriginal=JSON.stringify(legacyPayload);
   const loaded=await optIntoGroupTestRuntime();
   check(cloudGroupTestMode&&loaded.entries.length===0,'Normal group load not activated');
   db.entries.push({id:'test-entry',date:'2026-12-03',time:'19:30',category:'vaporizer',notes:'PRIVATE_DIARY_MARKER_43'});
   put();
   await new Promise(resolve=>setTimeout(resolve,1500));
   if(cloudWritePromise)await cloudWritePromise;
   const saved=await access.readAll();
   check(saved.entries.revision===2&&saved.entries.data[0]?.id==='test-entry','Normal put() did not write the diary group');
   check(saved.devices.revision===1&&saved.settings.revision===1,'Unchanged groups gained revisions');
   check(batchWrites===2,'Unexpected extra group writes');
   check(legacyWrites===0&&JSON.stringify(legacyPayload)===legacyOriginal,'Legacy save was changed');
   const recoveryDb=await new Promise((resolve,reject)=>{
    const req=indexedDB.open('mva-cloud-recovery',1);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
   });
   const backups=await new Promise((resolve,reject)=>{
    const tx=recoveryDb.transaction('recoveryCopies','readonly'),req=tx.objectStore('recoveryCopies').getAll();
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
   });
   recoveryDb.close();
   check(backups.length>=2,'Two recovery copies missing');
   check(!JSON.stringify(backups).includes('PRIVATE_DIARY_MARKER_43'),'Plaintext diary data leaked into IndexedDB recovery');
   // Re-login on the same browser loads the newer groups rather than the frozen legacy.
   resetGroupRuntime();
   db=structuredClone(starting);
   const restored=await optIntoGroupTestRuntime();
   check(restored.entries[0]?.id==='test-entry','Group save was lost on re-login');
   db=restored;
   const outside=await access.read('entries');
   await access.write('entries',[...outside.data,{id:'other-device'}],outside.revision);
   db.entries.push({id:'local-conflict'});
   let blocked=false;
   try{await cloudWrite()}catch(e){blocked=true}
   check(blocked&&cloudGroupRuntime===null,'Two-device revision conflict was not blocked');
   check(legacyWrites===0,'Conflict unexpectedly fell back to legacy storage');
   return {sevenGroups:true,regularPut:true,unchangedGroupsUntouched:true,encryptedRecoveryCopies:backups.length,readAfterRelogin:true,revisionConflictBlocked:true,legacyWrites};
  });
  if(exceptions.length)throw Error('Browser errors: '+exceptions.join('; '));
  console.log('PREVIEW GROUP RUNTIME INTEGRATION: PASS '+JSON.stringify(result));
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});

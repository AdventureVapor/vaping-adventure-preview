/* Genuine WebCrypto rehearsal of the MVA double-export file pair. No network,
 * accounts, real data or writes. Run: node tests/cloud-offline-recovery.test.cjs */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
global.window={};
let network=0;
global.fetch=()=>{network++;throw Error('Unexpected real network access')};
for(const name of ['cloud-migration-codec.js','review/cloud-release/double-export.js'])vm.runInThisContext(fs.readFileSync(path.join(root,name),'utf8'),{filename:name});
const {create,verifyOfflineRecovery}=window.MVADoubleExport,types=window.MVACloudMigrationCodec.types;
const app=fs.readFileSync(path.join(root,'app.js'),'utf8'),start=app.indexOf('function b64(bytes)'),end=app.indexOf("let cloudPassword='';",start);
assert.ok(start>=0&&end>start,'Actual app cryptography source required');
const originalPassword='synthetic-original-password-only',passphrase='synthetic-backup-passphrase-only';
const makeLegacy=Function('password',`
let cloudKey=null,cloudSalt=null,cloudEnvelope=null,cloudSession=null,diaryQA=false,cloudPassword=password;
const cloudSnapshotsEqual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
${app.slice(start,end)}
return {encrypt:encryptCloud,createEnvelope:createCloudEnvelope,
 async initV1(){cloudSalt=crypto.getRandomValues(new Uint8Array(16));cloudKey=await deriveCloudKey(password,cloudSalt);cloudEnvelope=null},
 key:()=>cloudKey};
`);
const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
const b64=b=>Buffer.from(b).toString('base64'),raw=s=>new Uint8Array(Buffer.from(s,'base64'));
const flip=s=>{const b=raw(s);b[0]^=1;return b64(b)};
const json=x=>new Response(JSON.stringify(x),{status:200,headers:{'content-type':'application/json'}});
const dataUrl=(mime,b)=>'data:'+mime+';base64,'+b64(b);
const random=n=>crypto.getRandomValues(new Uint8Array(n));
async function encrypt(key,data,aad){
 const iv=random(12);
 return {iv:b64(iv),ciphertext:b64(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(aad)},key,data))};
}
async function keyFor(salt,pass=passphrase){
 const m=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
const head=box=>({format:box.format,source:box.source,pairId:box.pairId,kdf:box.kdf,iterations:box.iterations,salt:box.salt,iv:box.iv});
async function changePackage(text,mutate){
 const box=JSON.parse(text),key=await keyFor(raw(box.salt));
 const p=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:raw(box.iv),additionalData:enc.encode(JSON.stringify(head(box)))},key,raw(box.ciphertext))));
 mutate(p);
 const h=head({...box,salt:b64(random(16)),iv:b64(random(12))});
 const newKey=await keyFor(raw(h.salt));
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv:raw(h.iv),additionalData:enc.encode(JSON.stringify(h))},newKey,enc.encode(JSON.stringify(p)));
 return JSON.stringify({...h,ciphertext:b64(cipher)});
}
async function exportFixture(version){
 const id=crypto.randomUUID(),appCrypto=makeLegacy(originalPassword),media=new Map(),calls=[];
 if(version===1)await appCrypto.initV1();else await appCrypto.createEnvelope(originalPassword);
 const key=appCrypto.key();
 async function ref(kind,mime,data){
  const mediaPath=id+'/'+crypto.randomUUID()+'.bin';
  const c=await encrypt(key,data,'MVA-MEDIA-v1|'+mediaPath+'|'+kind+'|'+mime);
  media.set(mediaPath,raw(c.ciphertext));
  return {v:1,storage:'supabase',bucket:'mva-private-media',path:mediaPath,kind,mime,size:data.length,iv:c.iv};
 }
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aA1cAAAAASUVORK5CYII=','base64');
 const pdf=Buffer.from('%PDF-1.4\nSynthetic fixture\n%%EOF');
 const photo=await ref('photo','image/png',png),manual=await ref('pdf','application/pdf',pdf);
 const legacy={entries:[{id:'one',date:'2026-12-24',time:'10:00',category:'vaporizer',device:'fixture',notes:'synthetic only'}],devices:[{name:'fixture',category:'vaporizer',photo:dataUrl('image/png',png),manualName:'fixture.pdf',manualData:manual}],strains:[],Fotos:[{id:'one-photo',title:'fixture',date:'2026-12-24',src:photo}],game:{xp:5,coins:2,quests:[],courses:{}}};
 const grouped={entries:[...legacy.entries,{id:'two',date:'2026-12-24',time:'11:00',category:'vaporizer',device:'fixture',notes:'different synthetic entry'}],devices:legacy.devices,strains:[],photos:[{id:'one-photo',title:'fixture',date:'2026-12-24',src:photo},{id:'repeat-photo',title:'fixture repeated',date:'2026-12-24',src:photo}],game:{xp:8,coins:2,quests:[],courses:{}},controlledVaping:{},settings:{language:'de'}};
 const legacyPayload=await appCrypto.encrypt(legacy),now='2026-12-24T00:00:00Z';
 const auth={id,app_metadata:{mva_preview_runtime:true,mva_community_preview:true,mva_legacy_writes_blocked:false},user_metadata:{}};
 if(version===2)auth.user_metadata.mva_preview_password_wrap=legacyPayload.envelope.password;
 const rows=[];
 for(const [index,type] of types.entries()){
  const revision=index+1,c=await encrypt(key,enc.encode(JSON.stringify(grouped[type])),'MVA-DATA-v1|'+id+'|'+type+'|'+revision);
  rows.push({user_id:id,data_type:type,revision,updated_at:now,payload:{v:1,algorithm:'A256GCM',revision,...c}});
 }
 async function fetcher(url,opts){
  const u=new URL(url);assert.equal(u.origin,'https://ujdygsdljidczyfkudox.supabase.co');calls.push(opts.method+' '+u.pathname);
  if(u.pathname==='/auth/v1/token'){assert.equal(opts.method,'POST');assert.equal(JSON.parse(opts.body).password,originalPassword);return json({access_token:'fixture-token',user:{id}})}
  assert.equal(opts.method,'GET');assert.equal(opts.headers.Authorization,'Bearer fixture-token');
  if(u.pathname==='/auth/v1/user')return json(auth);
  if(u.pathname==='/rest/v1/mva_saves')return json([{user_id:id,updated_at:now,payload:legacyPayload}]);
  if(u.pathname==='/rest/v1/mva_data')return json(rows);
  const prefix='/storage/v1/object/authenticated/mva-private-media/';
  if(u.pathname.startsWith(prefix)){const data=media.get(u.pathname.slice(prefix.length));assert.ok(data);return new Response(data)}
  throw Error('Unexpected fixture request');
 }
 const session=create({url:'https://ujdygsdljidczyfkudox.supabase.co',apiKey:'sb_publishable_fixture',fetcher});
 const result=await session.prepare({email:'synthetic@example.invalid',password:originalPassword,passphrase});
 assert.equal((await session.verifyFiles({...result,passphrase})).verified,true);
 session.close();
 const savedCalls=calls.length;
 const args={legacyFile:result.legacyFile,groupFile:result.groupFile,passphrase,originalPassword};
 const recovered=await verifyOfflineRecovery(args);
 assert.deepEqual(recovered,{verified:true,legacyFormat:version,groupsVerified:7,legacy:{mediaValues:3,encryptedObjects:2},groups:{mediaValues:4,encryptedObjects:2}});
 assert.equal(calls.length,savedCalls);assert.equal(network,0);
 console.log('PASS v'+version+': actual export pair, original encrypted legacy and 7 groups, byte-exact inline/referenced media incl. repeated reference, verified portable copies, no network');
 return args;
}
// Only synthetic fixtures may leave this test module. The live verifier returns
// aggregate counts and never exports a plaintext snapshot.
async function makePortableFixtures(){
 const args=await exportFixture(2);
 async function readSynthetic(text){
  const box=JSON.parse(text),key=await keyFor(raw(box.salt));
  const pkg=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:raw(box.iv),additionalData:enc.encode(JSON.stringify(head(box)))},key,raw(box.ciphertext))));
  return pkg.portable;
 }
 return {legacy:await readSynthetic(args.legacyFile),groups:await readSynthetic(args.groupFile),encryptedPackage:args.legacyFile,groupPackage:args.groupFile};
}
module.exports={makePortableFixtures};
if(require.main===module)(async()=>{
 const a=await exportFixture(1),b=await exportFixture(2);
 let negative=0;
 async function reject(overrides){await assert.rejects(verifyOfflineRecovery({...a,...overrides}));negative++}
 await reject({passphrase:'wrong-backup-passphrase'});
 await reject({originalPassword:'wrong-original-password'});
 await reject({legacyFile:a.groupFile,groupFile:a.legacyFile});
 await reject({groupFile:b.groupFile});
 const corrupted=JSON.parse(a.groupFile);corrupted.ciphertext=flip(corrupted.ciphertext);
 await reject({groupFile:JSON.stringify(corrupted)});
 for(const mutate of [
  p=>p.portable.entries[0].notes='forged portable content',
  p=>p.media.pop(),
  p=>p.media[0].ciphertext=flip(p.media[0].ciphertext),
  p=>p.media.push({...p.media[0]}),
  p=>p.media.push({path:'unused-object',ciphertext:p.media[0].ciphertext}),
  p=>p.mediaCount++,
  p=>p.original.pop(),
  p=>p.original[0].payload.ciphertext=flip(p.original[0].payload.ciphertext),
  p=>p.original[0].revision++,
  p=>p.original[0].user_id=crypto.randomUUID(),
  p=>p.createdAt='other-time'
 ])await reject({groupFile:await changePackage(a.groupFile,mutate)});
 await reject({legacyFile:await changePackage(a.legacyFile,p=>p.original.payload.ciphertext=flip(p.original.payload.ciphertext))});
 await reject({legacyFile:await changePackage(a.legacyFile,p=>p.portable.game.xp=999)});
 assert.equal(network,0);
 const html=fs.readFileSync(path.join(root,'review/cloud-release/recovery-check.html'),'utf8'),ui=fs.readFileSync(path.join(root,'review/cloud-release/recovery-check-ui.js'),'utf8');
 assert.match(html,/connect-src 'none'/);assert.match(html,/form-action 'none'/);assert.doesNotMatch(html,/<script[^>]+src="https?:/);
 assert.doesNotMatch(ui,/\b(fetch|localStorage|sessionStorage|indexedDB|XMLHttpRequest)\b/);
 assert.match(ui,/secrets\(\)/);
 // Model the actual UI events; this is not a real browser rendering test.
 const elements=Object.fromEntries(['legacy','groups','pass','original-password','start','status','reset','check'].map(id=>[id,{value:'',files:[],disabled:false,textContent:''}]));
 let run,handler;
 const screen={window:{MVADoubleExport:{verifyOfflineRecovery:args=>run(args)},addEventListener:(name,fn)=>{if(name==='pagehide')handler=fn}},document:{getElementById:id=>elements[id]}};
 vm.runInNewContext(ui,screen);
 const fill=()=>{elements.legacy.files=[{size:10,text:async()=>a.legacyFile}];elements.groups.files=[{size:10,text:async()=>a.groupFile}];elements.pass.value=passphrase;elements['original-password'].value=originalPassword};
 const positive={verified:true,legacyFormat:1,groupsVerified:7,legacy:{mediaValues:3,encryptedObjects:2},groups:{mediaValues:4,encryptedObjects:2}};
 run=async args=>{assert.equal(elements.pass.value,'');assert.equal(elements['original-password'].value,'');assert.equal(args.passphrase,passphrase);return positive};
 fill();await elements.check.onsubmit({preventDefault(){}});
 assert.match(elements.status.textContent,/Datengruppen: 7\/7/);assert.doesNotMatch(elements.status.textContent,/synthetic-/);
 let resolve;const pending=new Promise(r=>resolve=r);run=()=>pending;fill();
 const action=elements.check.onsubmit({preventDefault(){}});await Promise.resolve();await Promise.resolve();
 elements.reset.onclick();resolve(positive);await action;
 assert.match(elements.status.textContent,/Prüfung geschlossen/);assert.equal(elements.start.disabled,false);
 run=async()=>{throw Error('private fixture detail')};fill();await elements.check.onsubmit({preventDefault(){}});
 assert.match(elements.status.textContent,/nicht bestätigt/);assert.doesNotMatch(elements.status.textContent,/private fixture detail/);
 handler();assert.equal(elements.pass.value,'');assert.equal(elements['original-password'].value,'');
 console.log('PASS UI model: password fields cleared, aggregate result, generic failure, stale response rejected after reset');
 console.log('PASS '+negative+' fail-closed cases, local-only UI/CSP source checks; 0 network calls overall');
})().catch(err=>{console.error(err);process.exitCode=1});

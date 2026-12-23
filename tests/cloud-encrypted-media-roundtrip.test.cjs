/* Real WebCrypto round trip using Preview code, synthetic media, in-memory HTTP/storage.
 * No accounts, real files, network or Supabase writes. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=process.argv[2]||path.resolve(__dirname,'..');
global.window={};
for(const name of ['cloud-media.js','cloud-media-migration.js','cloud-migration-codec.js','cloud-data.js','cloud-media-resolver.js','cloud-migration.js'])vm.runInThisContext(fs.readFileSync(path.join(root,name),'utf8'));
const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
const actual=app.slice(app.indexOf('function b64(bytes)'),app.indexOf("let cloudPassword='';"));
const makeLegacy=Function(`
let cloudKey=null,cloudSalt=null,cloudEnvelope=null,cloudSession=null,diaryQA=false,cloudPassword='fixture-only-password';
const cloudSnapshotsEqual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
${actual}
return {encrypt:encryptCloud,decrypt:decryptCloud,createEnvelope:createCloudEnvelope,
 async initV1(){cloudSalt=crypto.getRandomValues(new Uint8Array(16));cloudKey=await deriveCloudKey(cloudPassword,cloudSalt);cloudEnvelope=null},
 key:()=>cloudKey, reset(){cloudKey=null;cloudSalt=null;cloudEnvelope=null},
 async recover(box,code){const env=box.envelope;const kek=await deriveCloudKey(code,unb64(env.recovery.salt));const raw=await aesUnwrap(kek,env.recovery);const key=await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['decrypt']);return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(box.iv)},key,unb64(box.ciphertext))))}
};`);
const mediaFactory=window.MVAEncryptedMedia, migration=window.MVACloudMediaMigration, codec=window.MVACloudMigrationCodec, encrypted=window.MVAEncryptedData;
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aA1cAAAAASUVORK5CYII=','base64');
const jpeg=Buffer.from([0xff,0xd8,0xff,0xe0,0x00,0x04,0x41,0x42,0xff,0xd9]); // synthetic media bytes, not a render test
const pdf=Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n');
const dataURL=(mime,bytes)=>'data:'+mime+';base64,'+bytes.toString('base64');
const original={entries:[{id:'synthetic-entry',notes:'Test'}],devices:[{id:'d',photo:dataURL('image/jpeg',jpeg),manualData:dataURL('application/pdf',pdf)}],strains:[],photos:[{id:'p1',src:dataURL('image/png',png)},{id:'p2',src:dataURL('image/png',png)}],game:{xp:5,coins:2,quests:[],courses:{}},controlledVaping:{test:true},settings:{language:'de'}};
const flip=b=>{const c=Uint8Array.from(b);c[0]^=1;return c};
async function runVersion(version){
 const legacy=makeLegacy();let recoveryCode;
 if(version===1)await legacy.initV1();else recoveryCode=await legacy.createEnvelope('fixture-only-password');
 const initial=await legacy.encrypt(original);assert.equal(initial.v,version);
 legacy.reset();assert.deepEqual(await legacy.decrypt(initial),original);
 const key=legacy.key(), objects=new Map(), rows=new Map();let uploads=0,deletes=0,groupWrites=0,downloads=0;
 const storage=async(p,o)=>{
   if(o.method==='POST'){assert.equal(o.headers['x-upsert'],'false');assert.ok(!objects.has(p));objects.set(p,new Uint8Array(o.body));uploads++;return new Response('',{status:200});}
   if(o.method==='GET'){downloads++;return objects.has(p)?new Response(objects.get(p),{status:200}):new Response('missing',{status:404});}
   if(o.method==='DELETE'){deletes++;objects.delete(p);return new Response('',{status:200});}
   throw Error('unexpected storage operation');
 };
 const media=mediaFactory.create({url:'https://fixture.invalid',apiKey:'synthetic',userId:'fixture-account',key,request:storage});
 const migrated=await migration.migrate(original,(blob,opts)=>media.uploadVerified(blob,opts));
 assert.equal(migrated.stats.inlineCount,4);assert.equal(migrated.stats.uploadedCount,3);assert.equal(migrated.stats.reusedCount,1);assert.equal(uploads,3);
 assert.deepEqual(migrated.snapshot.photos[0].src,migrated.snapshot.photos[1].src);
 for(const [ref,bytes] of [[migrated.snapshot.photos[0].src,png],[migrated.snapshot.devices[0].photo,jpeg],[migrated.snapshot.devices[0].manualData,pdf]]){
   const wire=objects.get(ref.bucket+'/'+ref.path);assert.equal(wire.length,bytes.length+16);assert.notDeepEqual(Buffer.from(wire),bytes);
   assert.deepEqual(Buffer.from(await (await media.download(ref)).arrayBuffer()),bytes);
 }
 const request=async(url,o)=>{
   if(!o){const type=new URL('https://fixture.invalid'+url).searchParams.get('data_type').slice(3);return rows.has(type)?[rows.get(type)]:[];}
   const q=JSON.parse(o.body),items=q.p_groups||[q];groupWrites++;
   for(const p of items)rows.set(p.p_data_type,{data_type:p.p_data_type,revision:p.p_expected_revision+1,payload:p.p_payload});
   return q.p_groups?items.map(p=>({data_type:p.p_data_type,revision:p.p_expected_revision+1})):items[0].p_expected_revision+1;
 };
 const access=encrypted.create({request,userId:'fixture-account',key});
 const split=codec.split(migrated.snapshot);
 await access.writeBatch(codec.types.map(type=>({type,value:split[type],expectedRevision:0})));
 const records=await access.readAll();assert.equal(codec.compare(migrated.snapshot,records).matchingCount,7);
 const audit=await migration.verifyExistingReferences(original,records,media.download);assert.equal(audit.total,4);assert.equal(audit.verified,4);
 const reused=await migration.reuseVerifiedReferences(original,records,media.download);assert.deepEqual(reused.snapshot,migrated.snapshot);assert.equal(uploads,3);
 const counts=[uploads,deletes,groupWrites];
 const portable=await codec.preparePortableLegacySnapshot(records,{download:media.download,assertSession:()=>{}});
 assert.equal(portable.mediaCount,4);assert.deepEqual(portable.snapshot,original);
 const prepared=await codec.prepareEncryptedLegacySnapshot(records,{download:media.download,assertSession:()=>{},encrypt:legacy.encrypt,decrypt:legacy.decrypt,readRecords:access.readAll});
 assert.equal(prepared.verified,true);assert.equal(prepared.mediaCount,4);assert.deepEqual(Object.values(prepared.revisions),Array(7).fill(1));assert.equal(prepared.payload.v,version);
 assert.deepEqual([uploads,deletes,groupWrites],counts); // return preparation is strictly read-only
 legacy.reset();assert.deepEqual(await legacy.decrypt(prepared.payload),original);
 if(version===2)assert.deepEqual(await legacy.recover(prepared.payload,recoveryCode),original);
 const blobRef=migrated.snapshot.devices[0].manualData,p=blobRef.bucket+'/'+blobRef.path,wire=objects.get(p);
 objects.set(p,flip(wire));await assert.rejects(codec.preparePortableLegacySnapshot(records,{download:media.download,assertSession:()=>{}}));objects.set(p,wire);
 objects.delete(p);await assert.rejects(codec.preparePortableLegacySnapshot(records,{download:media.download,assertSession:()=>{}}));objects.set(p,wire);
 const otherKey=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 const wrongMedia=mediaFactory.create({url:'https://fixture.invalid',apiKey:'synthetic',userId:'fixture-account',key:otherKey,request:storage});
 await assert.rejects(wrongMedia.download(blobRef));await assert.rejects(media.download({...blobRef,path:'other-account/x.bin'}));
 await assert.rejects(media.download({...blobRef,mime:'image/png'}));await assert.rejects(media.download({...blobRef,size:blobRef.size+1}));
 const wrongAccess=encrypted.create({request,userId:'wrong-account',key});await assert.rejects(wrongAccess.read('entries'));
 const partial={...records};delete partial.photos;await assert.rejects(codec.preparePortableLegacySnapshot(partial,{download:media.download,assertSession:()=>{}}));
 let valid=true;await assert.rejects(codec.preparePortableLegacySnapshot(records,{download:async ref=>{valid=false;return media.download(ref)},assertSession:()=>{if(!valid)throw Error('session changed')}}),/session changed/);
 for(const change of [{...records,entries:{...records.entries,revision:2}},{...records,entries:{...records.entries,data:[{id:'changed'}]}}]){
   await assert.rejects(codec.prepareEncryptedLegacySnapshot(records,{download:media.download,assertSession:()=>{},encrypt:legacy.encrypt,decrypt:legacy.decrypt,readRecords:async()=>change}),/Sicherheitsstopp/);
 }
 assert.deepEqual([uploads,deletes,groupWrites],counts);
 console.log('PASS v'+version+': 7 encrypted groups, 4 media references/3 distinct objects, byte-exact portable legacy, fresh key read-back'+(version===2?', recovery-code read-back':'')+', negative checks, no return-path writes');
}
(async()=>{await runVersion(1);await runVersion(2);})().catch(error=>{console.error(error);process.exitCode=1;});

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {webcrypto} = require('node:crypto');

const appSource=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');
const cryptoBlock=appSource.slice(appSource.indexOf('function b64(bytes){'),appSource.indexOf('async function timedCloudFetch('));
const compareBlock=appSource.slice(appSource.indexOf('function canonicalCloudValue(value){'),appSource.indexOf('async function openPreviewCloudRuntime('));
if(!cryptoBlock||!compareBlock)throw Error('Could not extract MVA production crypto functions');

const cryptoApi=new Function('crypto',
 'const diaryQA=false; let cloudKey=null,cloudSalt=null,cloudEnvelope=null,cloudSession=null;\n'+
 cryptoBlock+'\n'+compareBlock+'\n'+
 'return {deriveCloudKey,encryptCloud,decryptCloud,createCloudEnvelope,'+
 'setContext({password="",key=null,salt=null,envelope=null,session=null}={}){cloudPassword=password;cloudKey=key;cloudSalt=salt;cloudEnvelope=envelope;cloudSession=session;},'+
 'getKey(){return cloudKey;},getEnvelope(){return cloudEnvelope;}};'
)(webcrypto);

const window={};
new Function('window',fs.readFileSync(path.join(__dirname,'../cloud-migration-codec.js'),'utf8'))(window);
const codec=window.MVACloudMigrationCodec;
const productionPath=path.join(__dirname,'../production/app.js');
const productionSource=fs.readFileSync(productionPath,'utf8');
const productionStart=productionSource.indexOf('function b64(bytes){');
const productionEnd=productionSource.indexOf("let cloudPassword='';",productionStart);
if(productionStart<0||productionEnd<0)throw Error('Could not locate current production crypto functions');
const productionCryptoBlock=productionSource.slice(productionStart,productionEnd)+"let cloudPassword='';";
const productionCrypto=new Function('crypto',
 'let cloudKey=null,cloudSalt=null,cloudEnvelope=null;\n'+productionCryptoBlock+'\n'+
 'return {decryptCloud,setPassword(password){cloudPassword=password;}};'
)(webcrypto);
const b64=bytes=>Buffer.from(bytes).toString('base64');

function memoryResponse(bytes){
 const copy=Uint8Array.from(bytes);
 return {ok:true,arrayBuffer:async()=>copy.buffer,text:async()=>''};
}

(async()=>{
 const password='mva-test-password-never-used-outside-this-process';
 const userId='synthetic-user';
 const objects=new Map();
 const requests=[];
 cryptoApi.setContext({password});
 await cryptoApi.createCloudEnvelope(password);
 const key=cryptoApi.getKey();
 new Function('window','crypto','CryptoKey',fs.readFileSync(path.join(__dirname,'../cloud-media.js'),'utf8'))(window,webcrypto,key.constructor);
 const envelope=cryptoApi.getEnvelope();
 assert.equal(envelope.v,1,'MVA envelope version');

 // Exercise MVA's actual encrypted media module with an in-memory Storage backend.
 const media=window.MVAEncryptedMedia.create({
  url:'https://synthetic.invalid',apiKey:'synthetic-key',userId,key,
  request:async(pathname,options)=>{
   requests.push(options.method);
   if(options.method==='POST'){objects.set(pathname,Uint8Array.from(new Uint8Array(options.body)));return memoryResponse([]);}
   if(options.method==='GET'){
    const stored=objects.get(pathname);
    if(!stored)throw Error('synthetic object missing');
    return memoryResponse(stored);
   }
   if(options.method==='DELETE'){objects.delete(pathname);return memoryResponse([]);}
   throw Error('unexpected method: '+options.method);
  }
 });
 const photoBytes=Buffer.from('MVA actual AES-GCM media adapter fixture');
 const photoBlob=new Blob([photoBytes],{type:'image/png'});
 const photoRef=await media.uploadVerified(photoBlob,{kind:'photo',name:'synthetic photo'});
 const downloaded=await media.download(photoRef);
 assert.deepEqual(Buffer.from(await downloaded.arrayBuffer()),photoBytes);
 assert.deepEqual(requests,['POST','GET','GET'],'only in-memory upload/readback occurred');
 assert.equal(objects.size,1);

 // Use exact encryptCloud/decryptCloud functions from app.js for a real
 // MVA v2 encrypted legacy snapshot, including the MVA media reference.
 const snapshot={
  entries:[{id:'entry-1',date:'2026-12-08',note:'synthetic roundtrip'}],
  devices:[],strains:[],photos:[{id:'photo-1',src:photoRef}],
  game:{xp:12,coins:3,quests:[],courses:{}},
  controlledVaping:{step5Strategies:{selected:['A','M'],M1:'synthetic plan'}},
  settings:{theme:'dark'}
 };
 const groups=codec.split(snapshot);
 const records=Object.fromEntries(codec.types.map(type=>[type,{type,exists:true,revision:1,data:groups[type]}]));
 const prepared=await codec.prepareEncryptedLegacySnapshot(records,{
  download:ref=>media.download(ref),
  assertSession:()=>{},
  encrypt:cryptoApi.encryptCloud,
  decrypt:cryptoApi.decryptCloud,
  readRecords:async()=>structuredClone(records)
 });
 assert.equal(prepared.verified,true);
 assert.equal(prepared.mediaCount,1);
 assert.equal(prepared.payload.v,2);
 assert.equal(prepared.payload.envelope.v,1);
 assert.deepEqual(requests,['POST','GET','GET','GET'],'rollback preparation only downloaded media from the memory adapter');
 const decodedV2=await cryptoApi.decryptCloud(prepared.payload);
 const expected=structuredClone(snapshot);
 expected.photos[0].src='data:image/png;base64,'+b64(photoBytes);
 assert.deepEqual(decodedV2,expected,'MVA v2 snapshot and media roundtrip');
 productionCrypto.setPassword(password);
 const productionDecodedV2=await productionCrypto.decryptCloud(prepared.payload);
 assert.deepEqual(productionDecodedV2,expected,'current production app decrypts the Preview v2 snapshot');
 assert.deepEqual(requests,['POST','GET','GET','GET'],'no database or live storage calls');

 // Exercise the same preview-runtime password-wrap branch used by marked accounts.
 cryptoApi.setContext({password,session:{previewRuntime:true,previewPasswordWrap:envelope.password}});
 const wrappedRoundtrip=await cryptoApi.decryptCloud(prepared.payload);
 assert.deepEqual(wrappedRoundtrip,expected,'preview password-wrap decryption');

 // Verify failure behavior for tampering and wrong credentials.
 const corrupted={...prepared.payload,ciphertext:prepared.payload.ciphertext.slice(0,-2)+'AA'};
 await assert.rejects(()=>cryptoApi.decryptCloud(corrupted),'corrupted AES-GCM payload must fail');
 cryptoApi.setContext({password:'incorrect synthetic password'});
 await assert.rejects(()=>cryptoApi.decryptCloud(prepared.payload),'wrong password must fail');

 // Verify compatibility with MVA's v1 password-derived legacy envelope as well.
 const legacySalt=webcrypto.getRandomValues(new Uint8Array(16));
 const legacyKey=await cryptoApi.deriveCloudKey(password,legacySalt);
 cryptoApi.setContext({password,key:legacyKey,salt:legacySalt});
 const legacyPayload=await cryptoApi.encryptCloud({entries:snapshot.entries,settings:snapshot.settings});
 assert.equal(legacyPayload.v,1);
 cryptoApi.setContext({password});
 const legacyDecoded=await cryptoApi.decryptCloud(legacyPayload);
 assert.deepEqual(legacyDecoded,{entries:snapshot.entries,settings:snapshot.settings},'MVA v1 legacy roundtrip');
 productionCrypto.setPassword(password);
 const productionDecodedV1=await productionCrypto.decryptCloud(legacyPayload);
 assert.deepEqual(productionDecodedV1,{entries:snapshot.entries,settings:snapshot.settings},'current production app decrypts the Preview v1 snapshot');

 assert.deepEqual(requests,['POST','GET','GET','GET'],'all network-shaped operations stayed in memory');
 assert.equal(objects.size,1);
 console.log('MVA crypto adapters: v1/v2 data, preview password wrap, media AES-GCM, encrypted legacy snapshot and tamper checks passed; no live cloud writes.');
})().catch(error=>{console.error(error);process.exitCode=1});

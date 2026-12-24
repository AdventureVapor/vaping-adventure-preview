const test = require('node:test');
const assert = require('node:assert/strict');
global.window = {};
require('../cloud-media.js');

async function setup() {
  const files = new Map();
  const calls = [];
  let failRead = false;
  const key = await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  const media = window.MVAEncryptedMedia.create({
    url:'https://example.invalid', apiKey:'offline', userId:crypto.randomUUID(), key,
    request:async (path,{method,body})=>{
      calls.push(method);
      if(method==='POST') files.set(path,body);
      if(method==='DELETE') files.delete(path);
      if(method==='GET'){
        if(failRead){failRead=false;throw Error('offline');}
        return files.has(path)?new Response(files.get(path)):new Response(null,{status:404});
      }
      return new Response();
    }
  });
  const photo = value=>new Blob([value],{type:'image/png'});
  const original = await media.uploadVerified(photo('one'));
  calls.length=0;
  return {media,original,photo,files,calls,interrupt:()=>{failRead=true;}};
}

test('unchanged photo reuses reference without writing',async()=>{
  const {media,original,photo,calls}=await setup();
  assert.equal(await media.sync(photo('one'),original),original);
  assert.deepEqual(calls,['GET']);
});
test('same size replacement preserves original until migration is confirmed',async()=>{
  const {media,original,photo}=await setup();
  const next=await media.sync(photo('two'),original);
  assert.notEqual(next.path,original.path);
  assert.equal(await (await media.download(next)).text(),'two');
  assert.equal(await (await media.download(original)).text(),'one');
});
test('failed comparison stops before upload',async()=>{
  const {media,original,photo,calls,interrupt}=await setup();
  interrupt();
  await assert.rejects(media.sync(photo('two'),original),/offline/);
  assert.deepEqual(calls,['GET']);
  assert.equal(await (await media.download(original)).text(),'one');
});
test('interrupted verification removes only the new object',async()=>{
  const {media,original,photo,files,calls,interrupt}=await setup();
  interrupt();
  await assert.rejects(media.uploadVerified(photo('two')),/offline/);
  assert.deepEqual(calls,['POST','GET','DELETE']);
  assert.equal(files.size,1);
  assert.equal(await (await media.download(original)).text(),'one');
});
test('3 MiB manual fits test bucket after encryption and round-trips',async()=>{
  const {media,files}=await setup();
  const bytes=Buffer.alloc(3*1024*1024,65);
  bytes.write('%PDF-1.4');
  const ref=await media.uploadVerified(new Blob([bytes],{type:'application/pdf'}),{kind:'pdf'});
  assert.ok(files.get(ref.bucket+'/'+ref.path).byteLength<=4*1024*1024);
  assert.deepEqual(Buffer.from(await (await media.download(ref)).arrayBuffer()),bytes);
});

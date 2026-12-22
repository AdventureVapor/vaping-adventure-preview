'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {test}=require('node:test');
const src=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8');
const between=(start,end)=>{
 const a=src.indexOf(start),b=src.indexOf(end,a);
 assert.ok(a>=0&&b>a,'account functions exist');
 return src.slice(a,b);
};
const source=between('function requireAccountProfileSession','function renderAccountDataPanel')+between('async function saveAccountRegistrationData(form)','\nfunction settings(v)');
const factory=new Function('cloudFetch','FormData',`let cloudSession=null,storageMode='cloud';${source};return {set:(s,m='cloud')=>{cloudSession=s;storageMode=m},fetchAccountRegistrationData,saveGuestbookNickname,saveAccountRegistrationData};`);
const session=id=>({userId:id,token:'token-'+id,email:id+'@example.invalid',registrationData:{nickname:id},userMetadata:{}});
const response=(id,nickname)=>({id,email:id+'@example.invalid',user_metadata:{mva_registration:{nickname}}});
const form={email:'a@example.invalid',dateOfBirth:'1986-12-19',nickname:'NewNick',firstName:'Test',lastName:'User'};
for(const method of ['fetchAccountRegistrationData','saveGuestbookNickname','saveAccountRegistrationData']){
 for(const mode of ['success','switch','logout','wrongIdentity','localMode']){
  test(method+' / '+mode,async()=>{
   const a=session('a'),b=session('b');let resolve,opts,reqPath;
   const h=factory((path,o)=>{opts=o;reqPath=path;return new Promise(r=>resolve=r)},class{constructor(f){this.f=f}get(k){return this.f[k]??null}});
   h.set(a);
   const p=h[method](method==='saveAccountRegistrationData'?form:'NewNick');
   assert.equal(opts.session,a);assert.equal(opts.headers.Authorization,'Bearer token-a');assert.equal(reqPath,'/auth/v1/user');
   if(mode==='switch')h.set(b);
   if(mode==='logout')h.set(null);
   if(mode==='localMode')h.set(a,'local');
   resolve(response(mode==='wrongIdentity'?'b':'a','Updated'));
   if(mode==='success')await p;else await assert.rejects(p);
   assert.equal(b.registrationData.nickname,'b');
   assert.equal(a.registrationData.nickname,mode==='success'?'Updated':'a');
  });
 }
}

'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {test}=require('node:test');
const jpeg='/9j/AAAA',other='/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD5/ooooA//2Q=='; // Canvas fixture: 1x1 JPEG with scan and end markers.
const tick=()=>new Promise(resolve=>setImmediate(resolve));
class El{
 constructor(tag){this.tag=tag;this.children=[];this.handlers={};this.hidden=false;this.disabled=false;this.value='';this.files=[];this.textContent='';}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 setAttribute(k,v){this[k]=v}
 removeAttribute(k){delete this[k]}
 addEventListener(k,f){this.handlers[k]=f}
 getContext(){return {fillRect(){},drawImage(){}}}
 toDataURL(){return 'data:image/jpeg;base64,'+other}
}
function fixture(src,rpc){
 const root=new El('root'),window={},document={createElement:t=>new El(t)};
 new Function('window','document','createImageBitmap',src)(window,document,async()=>({width:128,height:128,close(){}}));
 const control=window.MVAAccountAvatar.mount(root,{lang:'de',rpc});
 const section=root.children[0],image=section.children[2].children[0],form=section.children[3];
 const [file,label,save,remove,reload]=form.children,select=label.children[0],status=section.children[4];
 return {root,control,image,form,file,select,save,remove,reload,status,
  submit:async()=>{form.handlers.submit({preventDefault(){}});await tick()}};
}
const sources=['account-avatar.js','account-stage/avatar.js'].filter(f=>fs.existsSync(path.join(__dirname,'..',f)));
assert.ok(sources.length,'avatar implementation exists');
for(const f of sources){
 const src=fs.readFileSync(path.join(__dirname,'..',f),'utf8');
 test(f+' / malformed own locks controls; confirmed reload unlocks',async()=>{
  let reply={},calls=[];
  const h=fixture(src,async(a,p)=>{calls.push(a);return reply});await tick();
  assert.ok(h.file.disabled&&h.select.disabled&&h.save.disabled&&h.remove.disabled&&!h.reload.hidden);
  await h.submit();assert.deepEqual(calls,['own']);
  assert.match(h.status.textContent,/konnte nicht geladen/);
  reply={jpeg:null,visibility:'private'};await h.reload.handlers.click();await tick();
  assert.ok(!h.file.disabled&&!h.select.disabled&&h.save.disabled&&h.reload.hidden);assert.equal(h.status.textContent,'');
 });
 test(f+' / upload and visibility require exact confirmation',async()=>{
  let response={jpeg,visibility:'private'},requests=[];
  const h=fixture(src,async(a,p)=>{requests.push({a,p});return response});await tick();
  h.file.files=[{type:'image/png',size:10}];await h.file.handlers.change();await tick();
  h.select.value='contacts';response={jpeg:other,visibility:'private'};await h.submit();
  assert.deepEqual(requests.at(-1),{a:'set',p:{jpeg:other,visibility:'contacts'}});
  assert.match(h.status.textContent,f==="account-avatar.js"?/Speichern wurde nicht bestätigt/:/konnte nicht/);assert.equal(h.image.src,'data:image/jpeg;base64,'+other);
  response={jpeg,visibility:'contacts'};await h.submit();assert.match(h.status.textContent,f==="account-avatar.js"?/Speichern wurde nicht bestätigt/:/konnte nicht/);
  response={jpeg:other,visibility:'contacts'};await h.submit();assert.equal(h.status.textContent,'Profilbild gespeichert.');assert.equal(h.select.value,'contacts');
 });
 test(f+' / failed delete preserves image; confirmed deletion removes it',async()=>{
  let response={jpeg,visibility:'community'},reject=false;
  const h=fixture(src,async()=>{if(reject)throw Error('offline');return response});await tick();
  reject=true;await h.remove.handlers.click();await tick();assert.match(h.status.textContent,/konnte nicht/);assert.equal(h.image.src,'data:image/jpeg;base64,'+jpeg);
  reject=false;response={};await h.remove.handlers.click();await tick();assert.match(h.status.textContent,/konnte nicht/);assert.equal(h.image.src,'data:image/jpeg;base64,'+jpeg);
  response={jpeg:null,visibility:'private'};await h.remove.handlers.click();await tick();assert.equal(h.status.textContent,'Profilbild entfernt.');assert.equal(h.image.src,undefined);assert.ok(h.remove.disabled);
 });
 test(f+' / late response after destroy cannot repopulate image',async()=>{
  let finish;
  const h=fixture(src,(a)=>a==='own'?Promise.resolve({jpeg,visibility:'private'}):new Promise(r=>finish=r));await tick();
  h.select.value='contacts';const submit=h.submit();await tick();h.control.destroy();assert.equal(h.image.src,undefined);assert.equal(h.root.children.length,0);
  finish({jpeg,visibility:'contacts'});await submit;assert.equal(h.image.src,undefined);assert.equal(h.root.children.length,0);assert.ok(h.root.hidden);
 });
}

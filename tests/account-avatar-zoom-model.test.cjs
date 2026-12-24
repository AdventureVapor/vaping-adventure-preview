'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');
const source=fs.readFileSync(path.resolve(__dirname,'../account-avatar.js'),'utf8');
const jpeg=seed=>Buffer.from([255,216,255,218,0,2,seed,255,217]).toString('base64');
const calls=[],draws=[],bitmaps=[];
class Node{
 constructor(tag){this.tagName=tag;this.children=[];this.handlers={};this.hidden=false;this.value='';this.files=[];this.textContent='';}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 setAttribute(k,v){this[k]=v}
 removeAttribute(k){delete this[k]}
 addEventListener(name,fn){this.handlers[name]=fn}
 fire(name){return this.handlers[name]?.({preventDefault(){}})}
 getContext(){return {fillRect(){},drawImage:(bmp,...args)=>draws.push([bmp.width,bmp.height,...args])}}
 toDataURL(){return 'data:image/jpeg;base64,'+jpeg(draws.length)}
}
const ctx={document:{createElement:t=>new Node(t)},Blob,Uint8Array,atob,btoa,createImageBitmap:async file=>{
 const bmp={width:file.width||128,height:file.height||128,closed:false,close(){this.closed=true}};
 bitmaps.push(bmp);return bmp;
}};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(source,ctx);
const root=new Node('root');let stored=null;
const controller=ctx.MVAAccountAvatar.mount(root,{lang:'de',rpc:async(action,p)=>{calls.push([action,p]);if(action==='set'){stored=p;return p}return stored||{jpeg:null,visibility:'private'}}});
const all=n=>[n,...n.children.flatMap(all)],find=f=>all(root).find(f),tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
 await tick();const file=find(n=>n.type==='file'),slider=find(n=>n.type==='range'),panel=find(n=>n.className==='avatar-zoom'),img=find(n=>n.tagName==='img'),form=find(n=>n.tagName==='form');
 assert(panel.hidden);assert(!file.disabled);
 file.files=[{type:'image/png',size:10,width:400,height:200}];await file.fire('change');
 assert.equal(slider.value,'100');assert(!panel.hidden);assert(Number(slider.min)<50);
 assert.deepEqual(draws.at(-1),[400,200,-64,0,256,128]);
 slider.value=slider.min;slider.fire('input');
 const d=draws.at(-1);assert(d[2]>0&&d[3]>0);assert(Math.hypot(d[4],d[5])<128);assert.equal(d[2]+d[4]/2,64);assert.equal(d[3]+d[5]/2,64);
 slider.value='200';slider.fire('input');assert.deepEqual(draws.at(-1),[400,200,-192,-64,512,256]);
 slider.value='60';slider.fire('input');
 const chosen=img.src.split(',')[1];assert.equal(calls.length,1);
 form.fire('submit');await tick();assert.equal(stored.jpeg,chosen);assert.equal(stored.visibility,'private');assert(panel.hidden);assert(bitmaps[0].closed);
 const adjust=find(n=>n.textContent==='Vorhandenes Bild anpassen');await adjust.fire('click');assert(!panel.hidden);
 slider.value='40';slider.fire('input');assert.notEqual(img.src.split(',')[1],chosen);slider.value='100';slider.fire('input');assert.equal(img.src.split(',')[1],chosen);
 controller.destroy();assert(bitmaps[1].closed);assert(root.hidden);assert.equal(root.children.length,0);
 console.log('Avatar zoom model passed: centered crop at min/100/200%, exact save, privacy, re-edit, cleanup');
})().catch(e=>{console.error(e);process.exitCode=1});

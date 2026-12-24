'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mva-avatar-zoom-'));
try{
 fs.copyFileSync(path.resolve(__dirname,'../account-avatar.js'),path.join(dir,'account-avatar.js'));
 fs.copyFileSync(path.resolve(__dirname,'../account-avatar.css'),path.join(dir,'account-avatar.css'));
 fs.writeFileSync(path.join(dir,'test.html'),`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="account-avatar.css"><div id="root"></div><pre id="result">RUNNING</pre><script src="account-avatar.js"></script><script>
 const check=(v,m)=>{if(!v)throw Error(m)};
 const wait=async(fn)=>{for(let i=0;i<100;i++){if(fn())return;await new Promise(r=>setTimeout(r,20))}throw Error('timeout')};
 const root=document.querySelector('#root'),calls=[];let saved=null;
 const editor=MVAAccountAvatar.mount(root,{lang:'de',rpc:async(action,payload)=>{calls.push(action);if(action==='set'){saved=payload;return payload}if(action==='remove'){saved=null;return {jpeg:null,visibility:'private'}}return saved||{jpeg:null,visibility:'private'}}});
 const file=root.querySelector('input[type=file]'),zoom=root.querySelector('input[type=range]'),img=root.querySelector('img'),form=root.querySelector('form'),panel=root.querySelector('.avatar-zoom');
 const pixel=async(x,y)=>{await img.decode();const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');ctx.drawImage(img,0,0);return [...ctx.getImageData(x,y,1,1).data]};
 const isWhite=p=>p[0]>225&&p[1]>225&&p[2]>225;
 const isRed=p=>p[0]>200&&p[1]<40&&p[2]<40;
 const setZoom=v=>{zoom.value=String(v);zoom.dispatchEvent(new Event('input',{bubbles:true}))};
 (async()=>{
 await wait(()=>!file.disabled);check(panel.hidden,'zoom must be hidden until source selected');
 const c=document.createElement('canvas');c.width=400;c.height=200;const ctx=c.getContext('2d');ctx.fillStyle='#ff0000';ctx.fillRect(0,0,400,200);
 const blob=await new Promise(r=>c.toBlob(r,'image/png'));const dt=new DataTransfer();dt.items.add(new File([blob],'synthetic.png',{type:'image/png'}));file.files=dt.files;file.dispatchEvent(new Event('change'));
 await wait(()=>!panel.hidden&&!zoom.disabled);
 check(Number(zoom.min)<50&&zoom.value==='100','initial zoom and aspect-dependent minimum');check(isRed(await pixel(3,3)),'default crop fills preview');
 setZoom(zoom.min);check(isWhite(await pixel(3,3))&&isRed(await pixel(64,64)),'zoom out adds space and retains centered image');
 setZoom(200);check(isRed(await pixel(3,3)),'zoom in fills preview');setZoom(60);await img.decode();check(img.naturalWidth===128&&img.naturalHeight===128,'thumbnail size');
 check(getComputedStyle(img).borderRadius==='50%','circle preview');check(calls.join(',')==='own','no network while zooming');
 const chosen=img.src.split(',')[1];form.requestSubmit();await wait(()=>saved&&panel.hidden);check(saved.jpeg===chosen&&saved.visibility==='private','save exact preview and keep privacy');
 const adjust=[...root.querySelectorAll('button')].find(x=>x.textContent==='Vorhandenes Bild anpassen');adjust.click();await wait(()=>!panel.hidden&&!zoom.disabled);setZoom(40);check(isWhite(await pixel(3,3)),'stored picture adjustable');setZoom(100);check(img.src.split(',')[1]===chosen,'reset to original saved JPEG without recompression');
 editor.destroy();check(root.childElementCount===0&&root.hidden,'destroy clears editor');
 document.querySelector('#result').textContent='PASS';
 })().catch(e=>document.querySelector('#result').textContent='FAIL: '+e.message);
 </script>`);
 const run=cp.spawnSync(process.env.CHROMIUM||'chromium',['--headless','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--virtual-time-budget=10000','--dump-dom','file://'+path.join(dir,'test.html')],{encoding:'utf8',timeout:30000,maxBuffer:2*1024*1024});
 if(run.error)throw run.error;
 assert.equal(run.status,0,run.stderr);
 assert.match(run.stdout,/<pre id="result">PASS<\/pre>/,run.stdout.match(/<pre id="result">[^<]*/)?.[0]||run.stdout);
 console.log('Avatar zoom browser checks passed: circle, preview, fit, zoom, exact save, privacy, existing image, cleanup');
}finally{fs.rmSync(dir,{recursive:true,force:true})}

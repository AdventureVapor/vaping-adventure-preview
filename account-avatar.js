/* Account editor: thumbnails only; access and visibility enforced by the authenticated RPC. */
(function(){
'use strict';
const strings={
de:['Profilbild','Freiwillig. Verwende hier nur ein künstliches Testbild ohne persönliche Daten. JPEG, PNG oder WebP bis 5 MB; das Bild wird auf 128 × 128 px verkleinert.','Sichtbarkeit','Nur ich','Meine bestätigten Kontakte','Angemeldete Community-Mitglieder','Bild speichern','Bild entfernen','Kein Profilbild','Profilbild gespeichert.','Profilbild entfernt.','Bild konnte nicht geladen oder gespeichert werden. Bitte erneut versuchen.','Bild ausgewählt. Zum Übernehmen speichern.','Speichere …','Erneut laden'],
en:['Profile picture','Optional. Use only a synthetic test image with no personal information. JPEG, PNG or WebP up to 5 MB; resized to 128 × 128 px.','Visibility','Only me','My confirmed contacts','Signed-in community members','Save picture','Remove picture','No profile picture','Profile picture saved.','Profile picture removed.','Could not load or save picture. Please try again.','Picture selected. Save to apply.','Saving…','Reload'],
fr:['Photo de profil','Facultatif. Utilisez uniquement une image de test fictive sans données personnelles. JPEG, PNG ou WebP, 5 Mo maximum ; redimensionnée à 128 × 128 px.','Visibilité','Moi uniquement','Mes contacts confirmés','Membres connectés','Enregistrer la photo','Supprimer la photo','Aucune photo de profil','Photo enregistrée.','Photo supprimée.','Échec du chargement ou de l’enregistrement. Veuillez réessayer.','Image sélectionnée. Enregistrez pour appliquer.','Enregistrement…','Recharger']};
const zoomStrings={
 de:['Bildgröße','Vorhandenes Bild anpassen','Original erneut auswählen, um einen größeren Bildbereich wiederherzustellen.'],
 en:['Picture size','Adjust current picture','Choose the original again to recover areas previously cropped out.'],
 fr:['Taille de la photo','Ajuster la photo actuelle','Sélectionnez de nouveau l’original pour récupérer les zones déjà recadrées.']
};
const visibilityValues=['private','contacts','community'];
const valid=x=>typeof x==='string'&&x.length<=65536&&/^\/9j\/[A-Za-z0-9+/]*={0,2}$/.test(x);
// Only process the new canvas JPEG. Skip optional metadata before the first scan.
// Preserve frame, quantization and scan bytes exactly, including escaped FF bytes.
function cleanCanvasJpeg(encoded){
 const bytes=atob(encoded);
 if(bytes.slice(0,2)!=='\xff\xd8'||bytes.slice(-2)!=='\xff\xd9')throw Error('invalid thumbnail');
 let out=bytes.slice(0,2),i=2;
 while(i<bytes.length-2){
  const start=i;
  if(bytes.charCodeAt(i)!==255)throw Error('invalid thumbnail');
  while(bytes.charCodeAt(i)===255)i++;
  const marker=bytes.charCodeAt(i++);
  if(i+2>bytes.length-2)throw Error('invalid thumbnail');
  const length=bytes.charCodeAt(i)*256+bytes.charCodeAt(i+1);
  if(length<2||i+length>bytes.length-2)throw Error('invalid thumbnail');
  if(marker===218)return btoa(out+bytes.slice(start));
  i+=length;
  if(marker===254||(marker>=225&&marker<=239&&marker!==238))continue;
  out+=bytes.slice(start,i);
 }
 throw Error('invalid thumbnail');
}
async function openBitmap(file){
 if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024)throw Error('invalid image');
 const bmp=await createImageBitmap(file);
 if(!bmp.width||!bmp.height||bmp.width*bmp.height>36000000){bmp.close();throw Error('invalid dimensions')}
 return bmp;
}
// 100% fills the square as before; zooming out can fit even a wide original inside the circle.
function minZoom(bmp){return Math.max(1,Math.floor(70*Math.min(bmp.width,bmp.height)/Math.hypot(bmp.width,bmp.height)))}
function thumbnail(bmp,zoom){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#ffffff';ctx.fillRect(0,0,128,128);
 const scale=128/Math.min(bmp.width,bmp.height)*zoom/100,w=bmp.width*scale,h=bmp.height*scale;
 ctx.drawImage(bmp,(128-w)/2,(128-h)/2,w,h);
 const jpeg=cleanCanvasJpeg(canvas.toDataURL('image/jpeg',.80).split(',')[1]);
 if(!valid(jpeg))throw Error('invalid thumbnail');return jpeg;
}
function mount(root,{lang,rpc}){
 const t=strings[lang]||strings.de,z=zoomStrings[lang]||zoomStrings.de;let active=true,busy=false,ready=false,current=null,pending=null,source=null,sourceIsCurrent=false,lastZoom=100;
 const make=(tag,txt)=>{const n=document.createElement(tag);if(txt)n.textContent=txt;return n};
 const section=make('section');section.className='avatar-editor';
 const heading=make('h2',t[0]),hint=make('p',t[1]),preview=make('div'),image=make('img'),empty=make('span',t[8]),form=make('form'),file=make('input'),label=make('label',t[2]),select=make('select'),save=make('button',t[6]),remove=make('button',t[7]),reload=make('button',t[14]),status=make('p');
 preview.className='avatar-preview';image.alt=t[0];image.width=image.height=128;preview.append(image,empty);
 const adjust=make('button',z[1]),zoomPanel=make('div'),zoomLabel=make('label'),zoomTitle=make('span',z[0]),zoom=make('input'),zoomValue=make('output'),zoomHint=make('p',z[2]);
 adjust.type='button';adjust.className='btn soft';zoomPanel.className='avatar-zoom';zoom.type='range';zoom.min='1';zoom.max='250';zoom.step='1';zoom.value='100';zoom.setAttribute('aria-label',z[0]);
 zoomLabel.append(zoomTitle,zoom,zoomValue);zoomPanel.append(zoomLabel,zoomHint);
 function clearSource(){if(source){source.close();source=null}sourceIsCurrent=false;lastZoom=100;zoom.value='100'}
 function useSource(bmp,fromCurrent){
  if(!active){bmp.close();return}
  clearSource();source=bmp;sourceIsCurrent=fromCurrent;zoom.min=String(minZoom(bmp));zoom.value='100';lastZoom=100;
  pending=fromCurrent?null:thumbnail(source,100);
 }
 file.type='file';file.accept='image/jpeg,image/png,image/webp';file.setAttribute('aria-label',t[0]);select.className='field';
 const visibilityNote=make('div');visibilityNote.className='avatar-visibility-note';
 function renderVisibility(){visibilityNote.replaceChildren();const scope=select.value==='community'?'avatarMembers':select.value==='contacts'?'contacts':null;const note=scope&&window.MVAVisibility?.note(scope,lang);if(note){visibilityNote.append(note);visibilityNote.hidden=false}else visibilityNote.hidden=true}
 select.addEventListener('change',renderVisibility);
 visibilityValues.forEach((value,i)=>{const opt=make('option',t[3+i]);opt.value=value;select.append(opt)});label.append(select);
 save.type='submit';save.className='btn primary';remove.type='button';remove.className='btn soft';reload.type='button';reload.className='btn soft';status.setAttribute('role','status');
 form.append(file,adjust,zoomPanel,label,visibilityNote,save,remove,reload);section.append(heading,hint,preview,form,status);root.replaceChildren(section);root.hidden=false;
 function render(){if(!active)return;renderVisibility();const x=pending||current;image.hidden=!valid(x);empty.hidden=valid(x);if(valid(x))image.src='data:image/jpeg;base64,'+x;else image.removeAttribute('src');file.disabled=select.disabled=busy||!ready;save.disabled=busy||!ready||!valid(x);remove.disabled=busy||!ready||!current;reload.hidden=ready;reload.disabled=busy;adjust.hidden=!current||!!source;adjust.disabled=busy||!ready;zoomPanel.hidden=!source;zoomHint.hidden=!sourceIsCurrent;zoom.disabled=busy||!ready;zoomValue.textContent=zoom.value+'%'}
 function result(data){
  if(!data||!visibilityValues.includes(data.visibility)||!(valid(data.jpeg)||(data.jpeg===null&&data.visibility==='private')))throw Error('unconfirmed avatar');
  clearSource();current=data.jpeg;pending=null;select.value=data.visibility;file.value='';ready=true;render();
 }
 async function run(fn){if(!active||busy)return;busy=true;render();try{await fn()}catch(e){if(active){
   const code=e?.message;
   const messages={
    de:['Bild abgelehnt. Bitte ein anderes JPEG, PNG oder WebP bis 5 MB wählen.','Zu viele Änderungen. Bitte später erneut versuchen.','Speichern wurde nicht bestätigt. Bitte erneut laden.'],
    en:['Image rejected. Choose another JPEG, PNG or WebP up to 5 MB.','Too many changes. Try again later.','Save not confirmed. Please reload.'],
    fr:['Image refusée. Choisissez un autre JPEG, PNG ou WebP de 5 Mo maximum.','Trop de modifications. Réessayez plus tard.','Enregistrement non confirmé. Veuillez recharger.']
   };
   const idx=code==='MVA_RATE_LIMIT'?1:code==='save not confirmed'?2:['MVA_INVALID_PAYLOAD','invalid thumbnail','invalid image','invalid dimensions'].includes(code)||e?.name==='InvalidStateError'?0:-1;
   status.textContent=(messages[lang]||messages.de)[idx]||t[11];
  }}finally{busy=false;render()}}
 file.addEventListener('change',()=>run(async()=>{if(!ready||!file.files[0])return;pending=null;clearSource();const bmp=await openBitmap(file.files[0]);try{useSource(bmp,false)}catch(e){clearSource();throw e}if(active)status.textContent=t[12]}));
 adjust.addEventListener('click',()=>run(async()=>{if(!ready||!current)return;const bytes=Uint8Array.from(atob(current),c=>c.charCodeAt(0)),blob=new Blob([bytes],{type:'image/jpeg'});useSource(await openBitmap(blob),true)}));
 zoom.addEventListener('input',()=>{
  if(!active||busy||!ready||!source)return;
  try{const value=Number(zoom.value);pending=sourceIsCurrent&&value===100?null:thumbnail(source,value);lastZoom=value;status.textContent=t[12]}
  catch{zoom.value=String(lastZoom);status.textContent=t[11]}
  render();
 });
 form.addEventListener('submit',e=>{e.preventDefault();run(async()=>{if(!ready)return;const jpeg=pending||current,visibility=select.value;if(!valid(jpeg)||!visibilityValues.includes(visibility))throw Error('invalid avatar');status.textContent=t[13];const data=await rpc('set',{jpeg,visibility});if(active){if(data?.jpeg!==jpeg||data?.visibility!==visibility)throw Error('save not confirmed');result(data);status.textContent=t[9]}})});
 remove.addEventListener('click',()=>run(async()=>{if(!ready||!current)return;const data=await rpc('remove');if(active){if(data?.jpeg!==null||data?.visibility!=='private')throw Error('remove not confirmed');result(data);status.textContent=t[10]}}));
 function load(){return run(async()=>{const data=await rpc('own');if(active){result(data);status.textContent=''}})}
 reload.addEventListener('click',load);render();load();
 return {destroy(){active=false;ready=false;clearSource();current=pending=null;image.removeAttribute('src');file.value='';root.replaceChildren();root.hidden=true}};
}
window.MVAAccountAvatar={mount};
})();

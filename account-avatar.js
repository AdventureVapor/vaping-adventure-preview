/* Account editor: thumbnails only; access and visibility enforced by the authenticated RPC. */
(function(){
'use strict';
const strings={
de:['Profilbild','Freiwillig. Wähle ein Bild, das du entsprechend deiner Sichtbarkeit teilen möchtest. JPEG, PNG oder WebP bis 5 MB; das Bild wird auf 128 × 128 px verkleinert.','Sichtbarkeit','Nur ich','Meine bestätigten Kontakte','Angemeldete Community-Mitglieder','Bild speichern','Bild entfernen','Kein Profilbild','Profilbild gespeichert.','Profilbild entfernt.','Bild konnte nicht geladen oder gespeichert werden. Prüfe, ob dein Nickname gespeichert ist.','Bild ausgewählt. Zum Übernehmen speichern.','Speichere …'],
en:['Profile picture','Optional. Choose a picture you are comfortable sharing with your selected audience. JPEG, PNG or WebP up to 5 MB; resized to 128 × 128 px.','Visibility','Only me','My confirmed contacts','Signed-in community members','Save picture','Remove picture','No profile picture','Profile picture saved.','Profile picture removed.','Could not load or save picture. Check that your nickname is saved.','Picture selected. Save to apply.','Saving…'],
fr:['Photo de profil','Facultatif. Choisissez une image adaptée à la visibilité sélectionnée. JPEG, PNG ou WebP, 5 Mo maximum ; redimensionnée à 128 × 128 px.','Visibilité','Moi uniquement','Mes contacts confirmés','Membres connectés','Enregistrer la photo','Supprimer la photo','Aucune photo de profil','Photo enregistrée.','Photo supprimée.','Échec du chargement ou de l’enregistrement. Vérifiez que votre pseudonyme est enregistré.','Image sélectionnée. Enregistrez pour appliquer.','Enregistrement…']};
const valid=x=>typeof x==='string'&&x.length<=65536&&/^\/9j\/[A-Za-z0-9+/]*={0,2}$/.test(x);
async function thumbnail(file){
 if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024)throw Error('invalid image');
 const bmp=await createImageBitmap(file);
 try{
  if(!bmp.width||!bmp.height||bmp.width*bmp.height>36000000)throw Error('invalid dimensions');
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#ffffff';ctx.fillRect(0,0,128,128);
  const s=Math.min(bmp.width,bmp.height);ctx.drawImage(bmp,(bmp.width-s)/2,(bmp.height-s)/2,s,s,0,0,128,128);
  const jpeg=canvas.toDataURL('image/jpeg',.80).split(',')[1];
  if(!valid(jpeg))throw Error('invalid thumbnail');return jpeg;
 }finally{bmp.close()}
}
function mount(root,{lang,rpc}){
 const t=strings[lang]||strings.de;let active=true,busy=false,current=null,pending=null;
 const make=(tag,txt)=>{const n=document.createElement(tag);if(txt)n.textContent=txt;return n};
 const section=make('section');section.className='avatar-editor';
 const heading=make('h2',t[0]),hint=make('p',t[1]),preview=make('div'),image=make('img'),empty=make('span',t[8]),form=make('form'),file=make('input'),label=make('label',t[2]),select=make('select'),save=make('button',t[6]),remove=make('button',t[7]),status=make('p');
 preview.className='avatar-preview';image.alt=t[0];image.width=image.height=96;preview.append(image,empty);
 file.type='file';file.accept='image/jpeg,image/png,image/webp';file.setAttribute('aria-label',t[0]);select.className='field';
 ['private','contacts','community'].forEach((value,i)=>{const opt=make('option',t[3+i]);opt.value=value;select.append(opt)});label.append(select);
 save.type='submit';save.className='btn primary';remove.type='button';remove.className='btn soft';status.setAttribute('role','status');
 form.append(file,label,save,remove);section.append(heading,hint,preview,form,status);root.replaceChildren(section);root.hidden=false;
 function render(){if(!active)return;const x=pending||current;image.hidden=!valid(x);empty.hidden=valid(x);if(valid(x))image.src='data:image/jpeg;base64,'+x;else image.removeAttribute('src');file.disabled=select.disabled=busy;save.disabled=busy||!valid(x);remove.disabled=busy||!current}
 function result(data){current=valid(data?.jpeg)?data.jpeg:null;pending=null;select.value=['private','contacts','community'].includes(data?.visibility)?data.visibility:'private';file.value='';render()}
 async function run(fn){if(!active||busy)return;busy=true;render();try{await fn()}catch(e){if(active)status.textContent=t[11]}finally{busy=false;render()}}
 file.addEventListener('change',()=>run(async()=>{pending=null;const candidate=await thumbnail(file.files[0]);if(active){pending=candidate;status.textContent=t[12]}}));
 form.addEventListener('submit',e=>{e.preventDefault();run(async()=>{status.textContent=t[13];const data=await rpc('set',{jpeg:pending||current,visibility:select.value});if(active){result(data);status.textContent=t[9]}})});
 remove.addEventListener('click',()=>run(async()=>{const data=await rpc('remove');if(active){result(data);status.textContent=t[10]}}));
 render();run(async()=>{const data=await rpc('own');if(active)result(data)});
 return {destroy(){active=false;current=pending=null;root.replaceChildren();root.hidden=true}};
}
window.MVAAccountAvatar={mount};
})();

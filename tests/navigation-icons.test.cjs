'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const index=read('index.html'),css=read('navigation-icons.css'),app=read('app.js'),locales=read('locales.js');
const keys=['home','diary','privateReports','strains','devices','gallery','forum','community','guestbook','links','contact','quests','learn','controlledVaping','plantCatalog','settings','backup','about'];
const aside=index.match(/<aside class="sidebar">[\s\S]*?<\/aside>/)[0];
assert.deepEqual([...aside.matchAll(/data-nav-icon="([^"]+)"/g)].map(m=>m[1]),keys);
assert(!aside.includes('data-nav-art'));assert(!index.includes('mobile-navigation-art'));
assert(index.includes('navigation-icons.css?v=20261224-3d-color-2'));
assert(index.includes('id="diary-count"')&&index.includes('id="community-count" hidden'));
for(let i=0;i<keys.length;i++){
 const key=keys[i],position='--mva-nav-x:'+(i%3)*50+'%;--mva-nav-y:'+Math.floor(i/3)*20+'%';
 assert(css.includes('[data-nav-icon="'+key+'"],.mobile-nav [data-page="'+key+'"],.more-link[data-page="'+key+'"]{'+position+'}'));
}
assert(css.includes('transparent url("Bilder/mva-nav-icons.webp")')&&css.includes('/300% 600%'));
const image=fs.readFileSync(path.join(root,'Bilder/mva-nav-icons.webp'));
assert.equal(image.toString('ascii',0,4),'RIFF');assert.equal(image.toString('ascii',8,12),'WEBP');
assert.equal(image.toString('ascii',12,16),'VP8X');assert(image[20]&0x10,'alpha flag must be present');
assert.equal(image.readUIntLE(24,3)+1,768);assert.equal(image.readUIntLE(27,3)+1,1152);
const ctx={localStorage:{getItem:()=>null,setItem(){}},document:{nodeType:9,querySelectorAll:()=>[],addEventListener(){},documentElement:{}},MutationObserver:class{observe(){}}};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(locales,ctx);
const textKeys=[...aside.matchAll(/data-i18n-key="([^"]+)"/g)].map(m=>m[1]).concat(['mobile.plants','more.forum','more.controlledVaping','more.externalLinks']);
const more=app.slice(app.indexOf('function more(v)'),app.indexOf('\n',app.indexOf('function more(v)')));
assert(!more.includes('more-mountain'));assert(more.includes('mvaCommunityMoreCard()'));
ctx.localeText=(k)=>ctx.MVA_LOCALES.t(k);ctx.header=()=>'';ctx.bindGlobal=()=>{};ctx.mvaCommunityMoreCard=()=>'<button class="more-link" data-page="community"><span class="more-icon" aria-hidden="true"></span></button>';
vm.runInContext(more,ctx);
for(const [lang,expected] of Object.entries({de:['Erfahrungsberichte','Pflanzen & Kräuter','Links'],en:['Experience reports','Plants & herbs','Links'],fr:['Témoignages','Plantes et herbes','Liens']})){
 ctx.MVA_LOCALES.setLanguage(lang);
 const missing=ctx.MVA_LOCALES.audit()[lang]?.missing||[];for(const k of textKeys){assert(!missing.includes(k),lang+': '+k);assert.notEqual(ctx.MVA_LOCALES.t(k),k)}
 const t=ctx.MVA_LOCALES.t;assert.deepEqual([t('nav.privateReports'),t('nav.plantCatalog'),t('nav.links')],expected);
 const view={};ctx.more(view);assert(view.innerHTML.includes(expected[0])&&view.innerHTML.includes(expected[2])&&view.innerHTML.includes(t('nav.controlledVaping')));
}
console.log('18 icon mappings, alpha WebP, sidebar/mobile/More links, and DE/EN/FR labels passed');

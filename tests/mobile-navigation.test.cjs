'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const source=read('mobile-navigation.js');
const html=read('index.html');
const nav=html.match(/<nav class="mobile-nav"[\s\S]*?<\/nav>/)[0];
const pages=[...nav.matchAll(/data-page="([^"]+)"/g)].map(m=>m[1]);
assert.equal(pages.length,18);
assert.equal(new Set(pages).size,pages.length);
assert.deepEqual(pages,["home","diary","learn","controlledVaping","community","forum","privateReports","strains","devices","quests","gallery","plantCatalog","guestbook","settings","backup","links","contact","more"]);
assert.match(html,/<script src="mobile-navigation\.js\?v=/);
const css=read('style.css');
assert.match(css,/body>nav\.mobile-nav\[data-mobile-navigation\]\s*\{\s*position:fixed!important;z-index:20!important/);
assert.match(css,/\.mobile-nav\{display:none\}/);
assert.match(css,/overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory/);
assert.match(css,/safe-area-inset-bottom/);
const locales=read('locales.js');
const keys=new Set([...nav.matchAll(/data-i18n-key="([^"]+)"/g),...nav.matchAll(/(?:aria-label|title):([\w.]+)/g)].map(m=>m[1]));
for(const key of keys)assert.equal((locales.match(new RegExp('"'+key.replaceAll('.','\\.')+'"\\s*:', 'g'))||[]).length,3,key+' in DE/EN/FR');
const icons=read('navigation-icons.css');
for(const [,icon] of nav.matchAll(/data-nav-icon="([^"]+)"/g))assert.ok(icons.includes('[data-nav-icon="'+icon+'"]'),icon);
function setup(count=5,reduced=false,hidden=false){
 const handlers=new Map();
 function eventTarget(obj){return Object.assign(obj,{addEventListener(name,fn){handlers.set(this===track?'track:'+name:this===next?'next:'+name:this===prev?'prev:'+name:'window:'+name,fn)}})}
 let observeClass,observeSize;
 const track={clientWidth:hidden?0:count*64,scrollWidth:hidden?0:pages.length*64,scrollLeft:0,lastBehavior:null,getBoundingClientRect(){return {left:32,right:32+this.clientWidth}},scrollTo({left,behavior}){this.scrollLeft=left;this.lastBehavior=behavior;handlers.get('track:scroll')?.()},contains(el){return items.includes(el)},querySelectorAll(){return items}};
 const items=pages.map((page,i)=>({page,active:i===0,attrs:{},classList:{contains(name){return name==='active'&&items[i].active}},getBoundingClientRect(){return {width:64,left:32+i*64-track.scrollLeft,right:32+(i+1)*64-track.scrollLeft}},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},closest(){return this}}));
 const prev={disabled:false},next={disabled:false};
 eventTarget(track);eventTarget(prev);eventTarget(next);
 const window=eventTarget({matchMedia(){return {matches:reduced}}});
 const nav={querySelector(q){return q==='.mobile-nav-track'?track:q==='[data-mobile-nav-prev]'?prev:next}};
 const context={window,document:{querySelector(){return nav}},ResizeObserver:class{constructor(fn){observeSize=fn}observe(){}},MutationObserver:class{constructor(fn){observeClass=fn}observe(){}}};
 vm.runInNewContext(source,context);
 return {track,items,prev,next,click(which){const button=which==='next'?next:prev;if(!button.disabled)handlers.get(which+':click')()},swipe(left){track.scrollLeft=left;handlers.get('track:scroll')()},activate(idx){items.forEach((v,i)=>v.active=i===idx);observeClass()},focus(idx){handlers.get('track:focusin')({target:items[idx]})},resize(width){track.clientWidth=width;track.scrollWidth=width?pages.length*64:0;observeSize()}};
}
for(const visible of [4,5,6]){
 const m=setup(visible);
 assert.equal(m.prev.disabled,true);assert.equal(m.next.disabled,false);
 assert.equal(m.items[0].attrs['aria-current'],'page');
 m.click('next');assert.equal(m.track.scrollLeft,(visible-1)*64);
 assert.equal(m.prev.disabled,false);assert.equal(m.track.lastBehavior,'smooth');
 while(!m.next.disabled)m.click('next');
 assert.equal(m.track.scrollLeft,(pages.length-visible)*64);
 assert.equal(m.next.disabled,true);assert.equal(m.prev.disabled,false);
 while(!m.prev.disabled)m.click('prev');
 assert.equal(m.track.scrollLeft,0);
 m.swipe(64);assert.equal(m.prev.disabled,false);
 m.activate(pages.length-1);assert.equal(m.track.scrollLeft,(pages.length-visible)*64);
 assert.equal(m.items.at(-1).attrs['aria-current'],'page');assert.equal(m.items[0].attrs['aria-current'],undefined);
 m.swipe(0);m.activate(pages.length-1);assert.equal(m.track.scrollLeft,0,'unchanged active item must not reset user scroll');
 m.focus(pages.length-1);assert.equal(m.track.scrollLeft,(pages.length-visible)*64);
 m.activate(0);assert.equal(m.track.scrollLeft,0);
}
const m=setup(5,true);m.click('next');assert.equal(m.track.lastBehavior,'auto');
const desktop=setup(5,false,true);assert.equal(desktop.next.disabled,true);desktop.activate(12);desktop.resize(320);assert.equal(desktop.next.disabled,false);assert.ok(desktop.track.scrollLeft>=8*64);
console.log('PASS: navigation markup, 18 unique destinations, sprite keys, DE/EN/FR, fixed CSS, arrow bounds, swipe, active items, focus, reduced motion and responsive model.');

// Run the focused release UI model in the existing navigation CI job.
require('./release-ui-model.test.cjs');

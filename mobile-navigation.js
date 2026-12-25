/* Normal Preview: fixed mobile navigation with native horizontal scrolling. */
(function(){
 'use strict';
 const nav=document.querySelector('[data-mobile-navigation]');
 if(!nav)return;
 const track=nav.querySelector('.mobile-nav-track'),previous=nav.querySelector('[data-mobile-nav-prev]'),next=nav.querySelector('[data-mobile-nav-next]');
 if(!track||!previous||!next)return;
 const items=[...track.querySelectorAll('button[data-page]')];
 if(!items.length)return;
 let lastActive=null,lastTrackWidth=0;
 const maximum=()=>Math.max(0,track.scrollWidth-track.clientWidth);
 const position=()=>Math.min(maximum(),Math.max(0,track.scrollLeft));
 const motion=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
 function refresh(){
  const max=maximum(),left=position(),visible=track.clientWidth>0;
  previous.disabled=!visible||left<=1.5;
  next.disabled=!visible||left>=max-1.5;
 }
 function scrollTo(left,behavior='auto'){
  const target=Math.min(maximum(),Math.max(0,left));
  if(typeof track.scrollTo==='function')track.scrollTo({left:target,behavior});
  else track.scrollLeft=target;
  refresh();
 }
 function step(direction){
  const itemWidth=items[0].getBoundingClientRect().width;
  if(!track.clientWidth||!itemWidth)return;
  // Move almost a full set, leaving one icon as visual orientation.
  const visible=Math.max(1,Math.round(track.clientWidth/itemWidth));
  const first=Math.round(position()/itemWidth);
  scrollTo((first+direction*Math.max(1,visible-1))*itemWidth,motion());
 }
 function reveal(item){
  if(!item||!track.clientWidth)return;
  const itemRect=item.getBoundingClientRect(),trackRect=track.getBoundingClientRect(),left=position();
  if(itemRect.left<trackRect.left-1.5)scrollTo(left+itemRect.left-trackRect.left);
  else if(itemRect.right>trackRect.right+1.5)scrollTo(left+itemRect.right-trackRect.right);
 }
 function syncActive(){
  const selected=items.find(item=>item.classList.contains('active'))||null;
  if(selected===lastActive)return;
  lastActive=selected;
  for(const item of items){if(item===selected)item.setAttribute('aria-current','page');else item.removeAttribute('aria-current')}
  reveal(selected);
  refresh();
 }
 function layout(){
  const width=track.clientWidth;
  if(!lastTrackWidth&&width)reveal(lastActive);
  lastTrackWidth=width;refresh();
 }
 previous.addEventListener('click',()=>step(-1));
 next.addEventListener('click',()=>step(1));
 track.addEventListener('scroll',refresh,{passive:true});
 track.addEventListener('focusin',event=>{const item=event.target.closest('button[data-page]');if(item&&track.contains(item))reveal(item)});
 window.addEventListener('resize',layout,{passive:true});
 if(typeof ResizeObserver==='function')new ResizeObserver(layout).observe(track);
 if(typeof MutationObserver==='function')new MutationObserver(syncActive).observe(track,{subtree:true,attributes:true,attributeFilter:['class']});
 syncActive();layout();
})();

'use strict';
for(const stack of document.querySelectorAll('[data-desk-stack]')){
 const deck=stack.querySelector('.desk-deck'),cards=[...deck.children],controls=stack.querySelector('.desk-stack-controls'),prev=stack.querySelector('[data-desk-prev]'),next=stack.querySelector('[data-desk-next]'),count=stack.querySelector('[data-desk-count]'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let index=0,drag=null,animation=null,clickLockUntil=0;
 function select(n,direction=0){
   animation?.cancel();index=(n+cards.length)%cards.length;
   cards.forEach((card,i)=>{const active=i===index;card.classList.toggle('is-active',active);card.inert=!active;card.setAttribute('aria-hidden',String(!active));card.style.removeProperty('--desk-shift');card.style.removeProperty('--desk-tilt');});
   count.textContent=' · '+(index+1)+' of '+cards.length;
   if(direction&&!reduce.matches&&cards[index].animate)animation=cards[index].animate([{transform:'translateX('+(direction*19)+'px) rotate('+(direction*1.5)+'deg)',opacity:.55},{transform:'none',opacity:1}],{duration:320,easing:'cubic-bezier(.2,.65,.24,1)'});
 }
 function advance(dir){select(index+dir,dir);}
 prev.onclick=()=>advance(-1);next.onclick=()=>advance(1);
 deck.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();advance(e.key==='ArrowLeft'?-1:1);deck.focus({preventScroll:true});}});
 deck.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0||e.target.closest('a,button'))return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,card:cards[index]};deck.setPointerCapture(e.pointerId);});
 deck.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;const dx=e.clientX-drag.x;if(Math.abs(dx)<6||Math.abs(dx)<Math.abs(e.clientY-drag.y))return;animation?.cancel();drag.card.style.setProperty('--desk-shift',Math.max(-75,Math.min(75,dx*.48))+'px');drag.card.style.setProperty('--desk-tilt',Math.max(-4,Math.min(4,dx*.035))+'deg');});
 function end(e,cancel){if(drag?.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.card.style.removeProperty('--desk-shift');drag.card.style.removeProperty('--desk-tilt');drag=null;if(!cancel&&Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.3){clickLockUntil=performance.now()+100;advance(dx<0?1:-1);}}
 deck.addEventListener('pointerup',e=>end(e,false));for(const type of ['pointercancel','lostpointercapture'])deck.addEventListener(type,e=>end(e,true));
 deck.addEventListener('click',e=>{if(performance.now()<clickLockUntil){e.preventDefault();e.stopPropagation();}},true);
 stack.classList.add('is-ready');controls.hidden=false;deck.tabIndex=0;deck.setAttribute('aria-label','Work samples. Use the left or right arrow to change files.');select(0);
}

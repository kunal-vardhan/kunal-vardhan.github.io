import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';

export const samples=[
 {n:'01',kind:'Technical article',title:'API Rate Limit Exceeded',hint:'An error, a fix, and how to prevent it next time.',url:'/work.html#featured-1',image:'/work-previews/digitalapi-rate-limit-01.webp'},
 {n:'02',kind:'Comparison page',title:'DigitalAPI vs MuleSoft',hint:'A product comparison built around the buyer’s decision.',url:'/work.html#featured-2',image:'/work-previews/digitalapi-vs-mulesoft-01.webp'},
 {n:'03',kind:'SEO case study',title:'How DigitalAPI grew organic search',hint:'The research, briefs, and decisions behind the work.',url:'/case-studies/api-organic-growth.html',image:'/work-previews/digitalapi-home-01.webp'}
];

function WorkShelf(){
 const rail=useRef(null),drag=useRef(null),frame=useRef(0),suppress=useRef(false);
 const [progress,setProgress]=useState(0),[moving,setMoving]=useState(false);
 function measure(){
  if(frame.current)return;
  frame.current=requestAnimationFrame(()=>{frame.current=0;const el=rail.current;if(el)setProgress(el.scrollLeft/Math.max(1,el.scrollWidth-el.clientWidth));});
 }
 useEffect(()=>{const ro=new ResizeObserver(measure);ro.observe(rail.current);return()=>{ro.disconnect();cancelAnimationFrame(frame.current)}},[]);
 function down(e){if(e.pointerType!=='mouse'||e.button!==0)return;drag.current={id:e.pointerId,start:e.clientX,scroll:e.currentTarget.scrollLeft,moved:false};}
 function move(e){
  const el=e.currentTarget, d=drag.current;
  if(d?.id===e.pointerId){
   const shift=e.clientX-d.start;
   if(Math.abs(shift)>7&&!d.moved){d.moved=true;suppress.current=true;setMoving(true);el.setPointerCapture(e.pointerId)}
   if(d.moved){el.scrollLeft=d.scroll-shift;return}
  }
  if(e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const tile=e.target.closest('.modern-work-tile');if(!tile)return;
  const b=tile.getBoundingClientRect();
  tile.style.setProperty('--pitch',((.5-(e.clientY-b.top)/b.height)*8)+'deg');
  tile.style.setProperty('--yaw',(((e.clientX-b.left)/b.width-.5)*10)+'deg');
 }
 function finish(){if(drag.current?.moved)window.setTimeout(()=>{suppress.current=false},80);drag.current=null;setMoving(false);}
 return <><div className={'modern-rail'+(moving?' is-dragging':'')} ref={rail} onScroll={measure} onPointerDown={down} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish} onPointerLeave={()=>{if(!drag.current?.moved)finish()}} onLostPointerCapture={finish} onClickCapture={e=>{if(suppress.current){e.preventDefault();e.stopPropagation()}}}>
  {samples.map(s=><a className="modern-work-tile" href={s.url} key={s.n} draggable="false" onPointerLeave={e=>{e.currentTarget.style.removeProperty('--yaw');e.currentTarget.style.removeProperty('--pitch')}}>
   <div className="modern-tile-media"><img src={s.image} alt="" loading="lazy" decoding="async" draggable="false"/></div>
   <div className="modern-tile-caption"><span className="modern-index">{s.n} / {s.kind}</span><h3>{s.title}</h3><p>{s.hint}</p></div>
  </a>)}
 </div><div className="modern-rail-footer"><span><span className="modern-drag-word">Drag</span><span className="modern-swipe-word">Swipe</span> to browse</span><span className="modern-meter" aria-hidden="true"><i style={{left:(progress*57)+'%'}} /></span></div></>;
}
const mount=document.querySelector('[data-react-work]');
if(mount){
 const io=new IntersectionObserver(e=>{if(e.some(o=>o.isIntersecting)){io.disconnect();createRoot(mount).render(<WorkShelf/>) }},{rootMargin:'360px'});
 io.observe(mount);
}

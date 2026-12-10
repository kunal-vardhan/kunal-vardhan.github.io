(() => {
 const strip=document.querySelector('#brand-window'),track=strip?.querySelector('.brand-track'),group=track?.querySelector('.brand-row');
 if(!group)return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
 const gap=12;
 let width=0,offset=0,velocity=-28,impulse=0,last=0,lastY=scrollY,raf=0,visible=true,hovering=false,focused=false;
 const stop=()=>{if(raf)cancelAnimationFrame(raf);raf=0;last=0;};
 const widthOfGroup=()=>group.getBoundingClientRect().width+gap;
 const wrap=()=>{if(width>0){offset%=width;if(offset>0)offset-=width;}};
 const paint=()=>{track.style.transform='translate3d('+offset.toFixed(2)+'px,0,0)';};
 function layout(){
   width=widthOfGroup();
   const needed=motion.matches||width<=gap?0:Math.max(1,Math.ceil(strip.clientWidth/width));
   while(track.children.length>needed+1)track.lastElementChild.remove();
   while(track.children.length<needed+1){
     const clone=group.cloneNode(true);
     clone.setAttribute('aria-hidden','true');
     clone.querySelectorAll('img').forEach(img=>{img.alt='';});
     track.appendChild(clone);
   }
   wrap(); if(!motion.matches)paint();
 }
 function start(){if(!raf&&visible&&!focused&&!motion.matches)raf=requestAnimationFrame(frame);}
 function frame(now){
   raf=0;
   if(!visible||focused||motion.matches)return;
   const dt=last?Math.min(.05,(now-last)/1000):0;
   last=now;impulse*=Math.exp(-4.2*dt);
   const target=(hovering?-1.5:-28)+impulse;
   velocity+=(target-velocity)*Math.min(1,6*dt);
   offset+=velocity*dt;wrap();paint();start();
 }
 function setMotion(){
   strip.classList.toggle('is-moving',!motion.matches);
   stop();impulse=0;velocity=-28;track.style.transform='';layout();start();
 }
 addEventListener('scroll',()=>{
   const y=scrollY,delta=y-lastY;lastY=y;
   if(visible&&!focused&&!motion.matches)impulse=Math.max(-150,Math.min(150,impulse-delta*1.7));
 },{passive:true});
 addEventListener('resize',layout,{passive:true});
 if(fine.matches){
   strip.addEventListener('pointerenter',()=>{hovering=true;});
   strip.addEventListener('pointerleave',()=>{hovering=false;});
 }
 strip.addEventListener('focus',()=>{focused=true;impulse=0;stop();});
 strip.addEventListener('blur',()=>{focused=false;start();});
 strip.addEventListener('keydown',e=>{
   if(motion.matches||!['ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();
   offset+=e.key==='ArrowLeft'?154:-154;wrap();paint();
 });
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;lastY=scrollY;
   if(visible)start();else{stop();impulse=0;velocity=-28;}
 }).observe(strip);
 motion.addEventListener('change',setMotion);
 setMotion();
})();
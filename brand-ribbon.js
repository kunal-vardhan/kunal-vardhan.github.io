(() => {
 const area=document.querySelector('#brand-window'), button=document.querySelector('#brand-motion');
 if(!area||!button)return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let running=true;
 const apply=()=>{
   area.classList.toggle('is-moving',!motion.matches);
   area.classList.toggle('is-paused',!running);
   button.hidden=motion.matches;
   button.textContent=running?'Pause logo strip':'Play logo strip';
 };
 button.addEventListener('click',()=>{running=!running;apply();});
 motion.addEventListener('change',apply);
 apply();
})();
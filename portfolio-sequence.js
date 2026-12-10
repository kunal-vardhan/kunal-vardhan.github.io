(() => {
 if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const observer=new IntersectionObserver(entries=>{entries.forEach((e,i)=>{if(!e.isIntersecting)return;e.target.style.animationDelay=Math.min(i*70,140)+'ms';e.target.classList.add('entered');observer.unobserve(e.target);});},{threshold:.18});
   document.querySelectorAll('[data-seq-step]').forEach(e=>observer.observe(e));
 }
 for(const widget of document.querySelectorAll('[data-seq-tabs]')){
   const list=widget.querySelector('[data-tablist]'), tabs=[...list.querySelectorAll('[data-tab]')], panels=[...widget.querySelectorAll('[data-panel]')];
   list.setAttribute('role','tablist');
   function select(index,focus){
     tabs.forEach((t,i)=>{t.setAttribute('aria-selected',String(i===index));t.tabIndex=i===index?0:-1;panels[i].hidden=i!==index;});
     if(focus)tabs[index].focus({preventScroll:true});
   }
   tabs.forEach((tab,i)=>{
     tab.id='tab-'+tab.dataset.tab;tab.setAttribute('role','tab');tab.setAttribute('aria-controls',panels[i].id);
     panels[i].setAttribute('role','tabpanel');panels[i].setAttribute('aria-labelledby',tab.id);
     tab.addEventListener('click',()=>select(i,false));
     tab.addEventListener('keydown',e=>{
       const n=e.key==='ArrowRight'?(i+1)%tabs.length:e.key==='ArrowLeft'?(i+tabs.length-1)%tabs.length:e.key==='Home'?0:e.key==='End'?tabs.length-1:null;
       if(n===null)return;e.preventDefault();select(n,true);
     });
   });
   list.hidden=false;select(0,false);
 }
})();
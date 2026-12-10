(() => {
 const list=document.querySelector('[role="tablist"]'), wrap=document.querySelector('.sheet-wrap');
 if(!list||!wrap)return;
 const tabs=[...list.querySelectorAll('[role="tab"]')],panels=tabs.map(t=>document.getElementById(t.getAttribute('aria-controls')));
 const positions=new Map();let active=0;
 function select(index,focus){
   if(index!==active)positions.set(active,[wrap.scrollLeft,wrap.scrollTop]);
   tabs.forEach((tab,i)=>{const on=index===i;tab.classList.toggle('active',on);tab.setAttribute('aria-selected',String(on));tab.tabIndex=on?0:-1;panels[i].classList.toggle('active',on);panels[i].hidden=!on;});
   if(index!==active){const next=positions.get(index)||[0,0];wrap.scrollLeft=next[0];wrap.scrollTop=next[1];active=index;}
   if(focus)tabs[index].focus({preventScroll:true});
 }
 tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>select(i,false));tab.addEventListener('keydown',e=>{
   const n=e.key==='ArrowRight'?(i+1)%tabs.length:e.key==='ArrowLeft'?(i+tabs.length-1)%tabs.length:e.key==='Home'?0:e.key==='End'?tabs.length-1:null;
   if(n===null)return;e.preventDefault();select(n,true);
 });});
})();
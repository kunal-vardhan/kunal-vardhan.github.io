import '/modern-roadmap.js?v=1';
import '/modern-feedback.js?v=1';
import '/modern-hero.js?v=1';

const selected=document.querySelector('[data-react-work]');
if(selected){
 const loader=new IntersectionObserver((entries)=>{
  if(entries.some(e=>e.isIntersecting)){loader.disconnect();import('/modern-shelf.js?v=1').catch(()=>{});}
 },{rootMargin:'500px'});
 loader.observe(selected);
}

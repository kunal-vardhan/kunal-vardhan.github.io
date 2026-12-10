'use strict';
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const ease=x=>x*x*(3-2*x);

for (const book of document.querySelectorAll('.desk-ebooks .book')) {
  const leaf=book.querySelector('.leaf'), img=leaf.querySelector('img'), cv=leaf.querySelector('canvas'), ctx=cv.getContext('2d',{alpha:false});
  const status=book.querySelector('output');
  const title=book.getAttribute('aria-label'), total=Number(book.dataset.pages), stem=book.dataset.slug;
  let page=1,pointer=null,paintFrame=0,settleFrame=0,settling=false,epoch=0,dragProgress=0,dragDir=0;
  const assets=new Map();
  const url=n=>'/ebook-previews/'+stem+'-page-'+String(n).padStart(2,'0')+'.webp';
  function asset(n){
    if(n<1||n>total)return null;
    if(!assets.has(n)){const image=new Image();image.decoding='async';image.src=url(n);image.decode().catch(()=>{});assets.set(n,image);}
    return assets.get(n);
  }
  const ready=im=>im?.complete&&im.naturalWidth>0;
  function done(n){
    page=n;
    img.src=url(n);img.alt=n===1?title+' cover':title+', page '+n;
    status.textContent=n===1?'Cover · '+total+' pages':n+' / '+total;
    leaf.classList.toggle('has-turned',n!==1);
    asset(n-1);asset(n+1);
    for(const k of assets.keys())if(Math.abs(n-k)>2)assets.delete(k);
  }
  // Bend the paper around a moving cylinder. Map narrow strips of the original
  // page to the front of the curve, then draw the lit paper back over it.
  function render(dir,p,bias=0){
    const current=asset(page),incoming=asset(page+dir);
    if(!ctx||motion.matches||!ready(current)||!ready(incoming))return false;
    const dpr=Math.min(devicePixelRatio||1,1.8),w=Math.round(leaf.clientWidth*dpr),h=Math.round(leaf.clientHeight*dpr);
    if(!w||!h)return false;
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
    cv.hidden=false;
    ctx.drawImage(incoming,0,0,w,h);
    const r=.111*w, fold=w-(w+Math.PI*r+6)*p;
    if(p>=.998)return true;
    const local=x=>dir===1?x:w-x;
    const shadow=Math.min(1,p*7)*Math.min(1,(1-p)*4);
    let x0=local(fold-r*.18),x1=local(fold+r*2.1);
    if(x0!==x1){
      const glow=ctx.createLinearGradient(x0,0,x1,0);
      glow.addColorStop(0,'rgba(33,22,13,0)');glow.addColorStop(.24,'rgba(33,22,13,'+(.34*shadow)+')');glow.addColorStop(1,'rgba(33,22,13,0)');
      ctx.fillStyle=glow;ctx.fillRect(Math.min(x0,x1),0,Math.abs(x0-x1),h);
    }
    const sw=current.naturalWidth,sh=current.naturalHeight;
    const flat=clamp(fold,0,w);
    if(flat>0){const start=dir===1?0:w-flat;ctx.drawImage(current,start*sw/w,0,flat*sw/w,sh,start,0,flat,h);}
    // A curved boundary and soft edge shadows follow the vertical drag offset.
    const bend=(u)=>{
      const t=(u-fold)/r,a=clamp(t,0,Math.PI);
      const z=r*(1-Math.cos(a));
      const x=t<=Math.PI?fold+r*Math.sin(a):fold-(t-Math.PI)*r;
      const lift=z*.12,offset=lift*bias;
      return {x:local(x), y:-lift+offset, h:h+2*lift, a, z};
    };
    const first=clamp(fold,0,w);
    const slices=52, step=(w-first)/slices;
    for(let i=0;step>.013&&i<slices;i++){
      const u=first+i*step,v=Math.min(w,u+step);
      const a=bend(u),b=bend(v),theta=(a.a+b.a)/2;
      const left=Math.min(a.x,b.x),width=Math.abs(a.x-b.x)+.73;
      if(left+width<0||left>w)continue;
      const y=(a.y+b.y)/2, height=(a.h+b.h)/2;
      if(theta<Math.PI*.5){
        const sx=(dir===1?u:w-v)*sw/w, slice=Math.min(sw-sx,(v-u)*sw/w);
        if(slice>0)ctx.drawImage(current,sx,0,slice,sh,left,y,width,height);
        ctx.fillStyle='rgba(55,37,22,'+(.34*Math.sin(theta))+')';
      }else{
        const lit=Math.round(220+30*Math.sin(theta)-12*Math.max(0,(u-fold)/w));
        ctx.fillStyle='rgb('+lit+','+(lit-8)+','+(lit-23)+')';
      }
      ctx.fillRect(left,y,width,height);
    }
    const edge=bend(w);
    if(p>.015&&edge.x>=0&&edge.x<w){
      ctx.fillStyle='rgba(255,247,218,.76)';
      ctx.fillRect(edge.x,edge.y,Math.max(1,dpr*.9),edge.h);
    }
    return true;
  }
  function resetCanvas(){
    cancelAnimationFrame(paintFrame);paintFrame=0;cv.hidden=true;
    dragProgress=0;dragDir=0;leaf.classList.remove('is-grabbing');
  }
  async function settle(dir,commit,start=0,bias=0){
    if(settling)return;
    const target=page+dir;
    if(!dir||target<1||target>total){resetCanvas();return;}
    settling=true;
    const id=++epoch;
    const back=asset(target);
    if(commit&&!ready(back)){
      try{await back.decode();}catch{}
      if(!ready(back)){status.textContent='Page couldn’t load';settling=false;resetCanvas();return;}
    }
    if(id!==epoch)return;
    const dest=commit?1:0;
    if(!render(dir,start,bias)||Math.abs(dest-start)<.003){
      if(commit)done(target);
      settling=false;resetCanvas();return;
    }
    const startTime=performance.now(),duration=commit?335+220*(1-start):235+115*start;
    function tick(t){
      if(id!==epoch)return;
      const q=clamp((t-startTime)/duration,0,1),ratio=start+(dest-start)*ease(q);
      render(dir,ratio,bias*(1-q*.4));
      if(q<1){settleFrame=requestAnimationFrame(tick);return;}
      if(commit)done(target);
      resetCanvas();settling=false;settleFrame=0;
    }
    settleFrame=requestAnimationFrame(tick);
  }
  function activate(dir){if(pointer||settling)return;settle(dir,true);}
  book.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();activate(e.key==='ArrowLeft'?-1:1);}});
  leaf.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||settling||pointer)return;
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,w:leaf.clientWidth,h:leaf.clientHeight,left:leaf.getBoundingClientRect().left};
    leaf.setPointerCapture(e.pointerId);
    if(e.pointerType==='mouse')e.preventDefault();
  });
  function updateDrag(){
    paintFrame=0;
    if(!pointer)return;
    const {dx,dy,w,h}=pointer,dir=dx<0?1:-1;
    if(Math.abs(dx)<5||Math.abs(dx)<Math.abs(dy)*1.05||page+dir<1||page+dir>total){resetCanvas();return;}
    leaf.classList.add('is-grabbing');dragDir=dir;dragProgress=clamp(Math.abs(dx)/(w*.88),0,.96);
    render(dir,dragProgress,clamp(dy/(h*.3),-1,1));
  }
  leaf.addEventListener('pointermove',e=>{
    if(pointer?.id!==e.pointerId)return;
    pointer.dx=e.clientX-pointer.x;pointer.dy=e.clientY-pointer.y;
    if(!paintFrame)paintFrame=requestAnimationFrame(updateDrag);
  });
  function release(e,cancelled){
    if(pointer?.id!==e.pointerId)return;
    const {x,y,w,h,left}=pointer,dx=cancelled?pointer.dx:e.clientX-x,dy=cancelled?pointer.dy:e.clientY-y;
    pointer=null;cancelAnimationFrame(paintFrame);paintFrame=0;leaf.classList.remove('is-grabbing');
    const dir=dx<0?1:-1, commit=!cancelled&&Math.abs(dx)>=Math.max(28,w*.19)&&Math.abs(dx)>Math.abs(dy)*1.22;
    const bias=clamp(dy/(h*.3),-1,1);
    if(commit)settle(dir,true,dragDir===dir?dragProgress:0,bias);
    else if(!cancelled&&Math.hypot(dx,dy)<7){const at=(x-left)/w; if(at>=.72)settle(1,true);else if(at<=.28)settle(-1,true);else resetCanvas();}
    else if(dragDir)settle(dragDir,false,dragProgress,bias);
    else resetCanvas();
  }
  leaf.addEventListener('pointerup',e=>release(e,false));
  for(const event of ['lostpointercapture','pointercancel'])leaf.addEventListener(event,e=>release(e,true));
  asset(1);asset(2);
}

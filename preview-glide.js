/* Shared hover motion for portfolio previews. Case-study cards are intentionally excluded. */
document.addEventListener('DOMContentLoaded',()=>{
  const selector='.page-work .visual-work-card .page-scroll-frame.page-scroll-tiles,.page-work .ebook-scroll-frame,.page-home .visual-teaser-shot';
  const previews=[...document.querySelectorAll(selector)];
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointer=window.matchMedia('(hover: hover) and (pointer: fine)');
  const items=[];

  const commit=state=>{
    const {frame,track,animation}=state;
    if(!animation)return;
    const matrix=getComputedStyle(track).transform;
    const y=matrix==='none'?0:new DOMMatrixReadOnly(matrix).m42;
    const current=state.origin-y;
    state.animation=null;
    animation.cancel();
    frame.scrollTop=current;
    frame.classList.remove('is-auto-touring');
    state.shell.classList.remove('is-touring');
  };

  const stopPrefetch=state=>{
    state.prefetch?.disconnect();
    state.prefetch=null;
  };

  const prefetchNearby=state=>{
    stopPrefetch(state);
    if(!('IntersectionObserver' in window))return;
    state.prefetch=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        entry.target.loading='eager';
        state.prefetch?.unobserve(entry.target);
      }
    },{root:state.frame,rootMargin:'450px 0px'});
    state.track.querySelectorAll('img[loading="lazy"]').forEach(img=>state.prefetch.observe(img));
  };

  const play=(state,target,duration,easing,type)=>{
    const {frame,track}=state;
    const origin=frame.scrollTop;
    if(Math.abs(target-origin)<1){frame.scrollTop=target;return;}
    state.origin=origin;
    state.phase=type;
    if(type==='forward'){
      frame.classList.add('is-auto-touring');
      state.shell.classList.add('is-touring');
    }
    const animation=track.animate(
      [{transform:'translate3d(0,0,0)'},{transform:'translate3d(0,'+(origin-target)+'px,0)'}],
      {duration,easing,fill:'forwards'}
    );
    state.animation=animation;
    animation.onfinish=()=>{
      if(state.animation!==animation)return;
      commit(state);
      frame.scrollTop=target;
      if(type==='forward'){
        if(hover(state))forward(state);
        else stopPrefetch(state);
      }
    };
  };
  const hover=state=>!document.documentElement.classList.contains('calm')&&state.hovering&&!state.manual&&!document.hidden&&!motion.matches&&pointer.matches;

  const forward=state=>{
    if(!hover(state)||state.animation)return;
    const frame=state.frame;
    const end=Math.max(0,frame.scrollHeight-frame.clientHeight);
    if(end-frame.scrollTop<1)return;
    if(!state.prefetch)prefetchNearby(state);
    play(state,end,25000*(end-frame.scrollTop)/end,'cubic-bezier(.08,.035,.89,.97)','forward');
  };

  const rewind=state=>{
    if(document.documentElement.classList.contains("calm")||motion.matches||!pointer.matches||document.hidden)return;
    const n=state.frame.scrollTop;
    if(n<1)return;
    const duration=Math.min(1550,Math.max(570,450+Math.sqrt(n)*20));
    play(state,0,duration,'cubic-bezier(.4,0,.2,1)','return');
  };

  const mount=frame=>{
    if(!frame.hasAttribute('tabindex')&&!frame.closest('a'))frame.tabIndex=0;
    if(typeof frame.animate!=='function')return;
    const home=frame.classList.contains('visual-teaser-shot');
    let shell=frame;
    if(!home){
      shell=document.createElement('div');
      shell.className='work-preview-shell';
      frame.before(shell);
      shell.append(frame);
      const hint=document.createElement('span');
      hint.className='work-preview-hint';
      hint.setAttribute('aria-hidden','true');
      hint.textContent='Hover to scroll';
      shell.append(hint);
    }
    const track=document.createElement('div');
    track.className='portfolio-preview-track';
    track.append(...frame.childNodes);
    frame.append(track);
    frame.style.overflowAnchor='none';
    const state={frame,track,shell,animation:null,prefetch:null,hovering:false,manual:false,origin:0,phase:null};
    items.push(state);

    const manual=()=>{
      if(!state.animation&&!state.hovering)return;
      state.manual=true;
      commit(state);
      stopPrefetch(state);
      shell.classList.add('is-manual');
    };
    frame.addEventListener('pointerenter',event=>{
      if(event.pointerType==='touch'||motion.matches||!pointer.matches)return;
      commit(state);
      state.hovering=true;
      state.manual=false;
      shell.classList.remove('is-manual');
      forward(state);
    });
    frame.addEventListener('pointerleave',()=>{
      if(!state.hovering)return;
      state.hovering=false;
      state.manual=false;
      commit(state);
      stopPrefetch(state);
      shell.classList.remove('is-manual');
      rewind(state);
    });
    frame.addEventListener('wheel',manual,{passive:false});
    frame.addEventListener('pointerdown',manual,{passive:true});
    frame.addEventListener('keydown',manual);
    frame.addEventListener('load',()=>forward(state),true);
  };
  if ('IntersectionObserver' in window) {
    const nearby=new IntersectionObserver(entries=>{
      for (const entry of entries) if(entry.isIntersecting){
        nearby.unobserve(entry.target);
        mount(entry.target);
      }
    },{rootMargin:'720px 0px'});
    previews.forEach(frame=>nearby.observe(frame));
  } else previews.forEach(mount);

  const suspend=()=>items.forEach(state=>{
    commit(state);
    stopPrefetch(state);
    state.hovering=false;
    state.shell.classList.remove('is-manual');
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();});
  window.addEventListener('resize',suspend,{passive:true});
  window.addEventListener('studio-motion',suspend);
  motion.addEventListener?.('change',suspend);
  pointer.addEventListener?.('change',suspend);
});

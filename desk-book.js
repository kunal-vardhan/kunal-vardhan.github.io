const toggle=document.querySelector('#desk-book-toggle'),mount=document.querySelector('#desk-book-scene');
if(toggle&&mount){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');let dispose=null,serial=0;
 toggle.hidden=false;
 const hide=()=>{serial++;dispose?.();dispose=null;mount.hidden=true;mount.replaceChildren();toggle.textContent='Open 3D book';toggle.setAttribute('aria-expanded','false');};
 const fail=()=>{
  dispose?.();dispose=null;
  const controller=new AbortController(),on=(el,key,fn)=>el.addEventListener(key,fn,{signal:controller.signal});
  const style=document.createElement('style');style.textContent=`
  .desk-css-view{height:260px;display:grid;place-items:center;perspective:850px;touch-action:pan-y pinch-zoom;cursor:grab}
  .desk-css-view:active{cursor:grabbing}
  .desk-css-book{--rx:13deg;--ry:-24deg;--hinge:0deg;position:relative;width:136px;height:181px;transform:rotateX(var(--rx)) rotateY(var(--ry));transform-style:preserve-3d;will-change:transform}
  .desk-css-paper,.desk-css-back,.desk-css-hinge,.desk-css-printed{position:absolute;inset:0;border-radius:2px 4px 4px 2px}
  .desk-css-back{background:#142633;transform:translateZ(-10px);box-shadow:0 14px 30px #0009}
  .desk-css-paper{transform:translateZ(10px);background:#e8d9b6;box-shadow:0 0 0 2px #172a36}
  .desk-css-paper img,.desk-css-printed img{width:100%;height:100%;object-fit:cover;display:block;border-radius:inherit;pointer-events:none}
  .desk-css-edges{position:absolute;top:3px;bottom:3px;left:calc(100% - 10px);width:20px;background:repeating-linear-gradient(90deg,#f2e5c1 0px,#f2e5c1 2px,#b29e75 3px,#f2e5c1 4px);transform:rotateY(90deg);border-radius:2px}
  .desk-css-spine{position:absolute;top:0;bottom:0;left:-10px;width:20px;background:#1a3040;transform:rotateY(-90deg);border-radius:3px}
  .desk-css-hinge{transform-origin:left center;transform:translateZ(12px) rotateY(var(--hinge));transform-style:preserve-3d;transition:transform .36s cubic-bezier(.25,.72,.24,1)}
  .desk-css-printed{overflow:hidden;backface-visibility:hidden;border:1px solid #b49e6d;background:#f3e9d1}
  .desk-css-printed.back{transform:rotateY(180deg);background:linear-gradient(90deg,#d4c19a,#f1e7d1 17%,#e2d3b0)}
  @media(prefers-reduced-motion:reduce){.desk-css-hinge{transition:none}}`;
  const view=document.createElement('div');view.className='desk-css-view';view.tabIndex=0;view.setAttribute('aria-label','Interactive eBook. Drag or use the arrow keys to rotate.');
  const object=document.createElement('div');object.className='desk-css-book';object.setAttribute('aria-hidden','true');
  object.innerHTML='<div class="desk-css-back"></div><div class="desk-css-spine"></div><div class="desk-css-edges"></div><div class="desk-css-paper"></div><div class="desk-css-hinge"><div class="desk-css-printed"><img src="/ebook-previews/meal-plan-page-01.webp" alt="" draggable="false"></div><div class="desk-css-printed back"></div></div>';
  view.append(object);
  const tools=document.createElement('div');tools.className='desk-book-tools';tools.style.cssText='display:flex;gap:8px;flex-wrap:wrap';
  const make=(label,fn)=>{const b=document.createElement('button');b.type='button';b.className='desk-book-control';b.textContent=label;on(b,'click',fn);tools.append(b);return b;};
  const note=document.createElement('p');note.className='desk-book-status';note.textContent='Drag to rotate, or open the cover to see the first inside page.';
  let rx=13,ry=-24,isOpen=false,drag=null;
  const pose=()=>{object.style.setProperty('--rx',rx+'deg');object.style.setProperty('--ry',ry+'deg');};
  make('Rotate book',()=>{ry+=24;pose();});
  const cover=make('Open cover',()=>{isOpen=!isOpen;cover.textContent=isOpen?'Close cover':'Open cover';cover.setAttribute('aria-pressed',String(isOpen));object.style.setProperty('--hinge',isOpen?'-126deg':'0deg');const paper=object.querySelector('.desk-css-paper');if(isOpen&&!paper.firstChild){const im=new Image();im.src='/ebook-previews/meal-plan-page-02.webp';im.alt='';paper.append(im);}});cover.setAttribute('aria-pressed','false');
  on(view,'pointerdown',e=>{if(e.button!==0||drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,rx,ry};view.setPointerCapture(e.pointerId);});
  on(view,'pointermove',e=>{if(drag?.id!==e.pointerId)return;ry=drag.ry+(e.clientX-drag.x)*.64;rx=Math.max(-38,Math.min(39,drag.rx-(e.clientY-drag.y)*.44));pose();});
  for(const key of ['pointerup','pointercancel','lostpointercapture'])on(view,key,e=>{if(drag?.id===e.pointerId)drag=null;});
  on(view,'keydown',e=>{const d={ArrowLeft:[0,-12],ArrowRight:[0,12],ArrowUp:[-7,0],ArrowDown:[7,0]}[e.key];if(!d)return;e.preventDefault();rx=Math.max(-38,Math.min(39,rx+d[0]));ry+=d[1];pose();});
  mount.replaceChildren(style,view,tools,note);dispose=()=>controller.abort();
 };
 toggle.onclick=async()=>{
  if(!mount.hidden){hide();return;}
  const id=++serial;mount.hidden=false;mount.textContent='Loading the 3D book…';toggle.textContent='Close 3D view';toggle.setAttribute('aria-expanded','true');
  const canvas=document.createElement('canvas'),opts={alpha:true,antialias:true,powerPreference:'low-power'};let gl;
  try{gl=canvas.getContext('webgl2',opts);}catch{}
  if(!gl){fail();return;}
  try{
   const T=await import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js');
   if(id!==serial){gl.getExtension('WEBGL_lose_context')?.loseContext();return;}
   dispose=init(T,canvas,gl,opts);
  }catch{gl.getExtension('WEBGL_lose_context')?.loseContext();if(id===serial)fail();}
 };
 function init(T,canvas,context,opts){
  const controller=new AbortController(),on=(el,key,fn)=>el.addEventListener(key,fn,{signal:controller.signal});
  const renderer=new T.WebGLRenderer({canvas,context,...opts});renderer.setClearColor(0,0);renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.45));
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.05,40),book=new T.Group(),hinge=new T.Group();
  scene.add(book);book.rotation.set(-.14,-.45,-.05);scene.add(new T.HemisphereLight(0xfffcf6,0xa08b6e,2.0));
  const light=new T.DirectionalLight(0xfff5e2,1.3);light.position.set(-4,5,6);scene.add(light);
  const gs=[],ms=[],ts=[];
  const mat=(color,printed=false)=>{const m=printed?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color});ms.push(m);return m;};
  const box=(group,w,h,d,x,y,z,m)=>{const geo=new T.BoxGeometry(w,h,d),mesh=new T.Mesh(geo,m);gs.push(geo);mesh.position.set(x,y,z);group.add(mesh);};
  const cover=mat(0x22313a),page=mat(0xe9d9b8),inside=mat(0xf3e9d1),coverFace=mat(0x53636c,true),paperFace=mat(0xfffcf6,true),edge=mat(0x9a8b72);
  const W=2.25,H=3.0,D=.35;
  box(book,W+.08,H+.08,.055,0,0,-D/2-.03,cover);
  box(book,W-.07,H-.09,D,0,0,0,[page,page,page,page,paperFace,page]);
  box(book,.08,H+.06,D+.12,-W/2,0,0,cover);
  for(let i=1;i<12;i++){const z=-D/2+i*D/12;box(book,.004,H-.12,.002,W/2-.034,0,z,edge);box(book,W-.11,.004,.002,0,H/2-.044,z,edge);}
  hinge.position.set(-W/2-.025,0,D/2+.03);book.add(hinge);
  box(hinge,W+.08,H+.08,.055,W/2+.025,0,0,[cover,cover,cover,cover,coverFace,inside]);
  const view=document.createElement('div');view.style.cssText='position:relative;aspect-ratio:3 / 2;min-height:240px;background:radial-gradient(ellipse at center,#dfc49b22,transparent 72%);';
  canvas.tabIndex=0;canvas.setAttribute('aria-label','Three-dimensional eBook. Drag or use arrow keys to rotate.');canvas.style.cssText='display:block;position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y pinch-zoom;cursor:grab';view.append(canvas);
  const controls=document.createElement('div');controls.className='desk-book-tools';controls.style.cssText='display:flex;gap:8px;flex-wrap:wrap';
  const button=(name,fn)=>{const el=document.createElement('button');el.type='button';el.className='desk-book-control';el.textContent=name;on(el,'click',fn);controls.append(el);return el;};
  button('Rotate book',()=>{book.rotation.y+=.38;schedule();});
  const open=button('Open cover',()=>{opened=!opened;open.textContent=opened?'Close cover':'Open cover';open.setAttribute('aria-pressed',String(opened));if(opened&&!loaded){loaded=true;texture('02',paperFace);}const target=opened?-2.43:0,shift=opened?.64:0;if(reduce.matches){hinge.rotation.y=target;book.position.x=shift;motion=null;}else motion={start:performance.now(),angle:hinge.rotation.y,x:book.position.x,target,shift};schedule();});open.setAttribute('aria-pressed','false');
  const note=document.createElement('p');note.className='desk-book-status';note.textContent='Drag to rotate, or open the hinged cover to see the first inside page.';mount.replaceChildren(view,controls,note);
  let frame=0,alive=true,motion=null,opened=false,loaded=false,grab=null;
  function draw(t){frame=0;if(!alive)return;if(motion){const q=Math.min(1,(t-motion.start)/330),e=1-(1-q)**3;hinge.rotation.y=motion.angle+(motion.target-motion.angle)*e;book.position.x=motion.x+(motion.shift-motion.x)*e;if(q===1)motion=null;}renderer.render(scene,camera);if(motion)schedule();}
  function schedule(){if(alive&&!frame)frame=requestAnimationFrame(draw);}
  function size(){const {width,height}=view.getBoundingClientRect();if(!alive||width<1||height<1)return;camera.aspect=width/height;camera.position.z=Math.max(6.8,7.1/camera.aspect);camera.updateProjectionMatrix();renderer.setSize(width,height,false);schedule();}
  function texture(n,material){ts.push(new T.TextureLoader().load('/ebook-previews/meal-plan-page-'+n+'.webp',t=>{if(!alive)return;t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());material.map=t;material.color.set(0xffffff);material.needsUpdate=true;schedule();},undefined,()=>{}));}
  texture('01',coverFace);
  const ro=new ResizeObserver(size);ro.observe(view);size();
  on(canvas,'pointerdown',e=>{if(e.button!==0||grab)return;grab={id:e.pointerId,x:e.clientX,y:e.clientY,rx:book.rotation.x,ry:book.rotation.y};canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';});
  on(canvas,'pointermove',e=>{if(grab?.id!==e.pointerId)return;book.rotation.y=grab.ry+(e.clientX-grab.x)*.012;book.rotation.x=Math.max(-.68,Math.min(.65,grab.rx+(e.clientY-grab.y)*.009));schedule();});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])on(canvas,name,e=>{if(grab?.id===e.pointerId){grab=null;canvas.style.cursor='grab';}});
  on(canvas,'keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft'||e.key==='ArrowRight')book.rotation.y+=e.key==='ArrowLeft'?-.22:.22;else book.rotation.x=Math.max(-.68,Math.min(.65,book.rotation.x+(e.key==='ArrowUp'?-.14:.14)));schedule();});
  on(canvas,'webglcontextlost',e=>{e.preventDefault();fail();});
  on(window,'pagehide',()=>{if(frame)cancelAnimationFrame(frame);frame=0;grab=null;});on(window,'pageshow',size);
  return()=>{alive=false;if(frame)cancelAnimationFrame(frame);controller.abort();ro.disconnect();gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());renderer.dispose();renderer.forceContextLoss();};
 }
}

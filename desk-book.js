const toggle=document.querySelector('#desk-book-toggle'),mount=document.querySelector('#desk-book-scene');
if(toggle&&mount){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');let dispose=null,serial=0;
 toggle.hidden=false;
 const hide=()=>{serial++;dispose?.();dispose=null;mount.hidden=true;mount.replaceChildren();toggle.textContent='Open 3D book';toggle.setAttribute('aria-expanded','false');};
 const fail=()=>{dispose?.();dispose=null;const p=document.createElement('p'),a=document.createElement('a');p.setAttribute('role','status');p.textContent='The 3D view isn’t available here. ';a.href='/work.html#ebooks';a.textContent='Read the original pages';p.append(a);mount.replaceChildren(p);};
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

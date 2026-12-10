const gallery=document.querySelector('#spatial-gallery');
const stage=gallery.querySelector('.spatial-stage');
const stops=[
 ['Start','I help B2B SaaS teams show buyers what sets them apart.','I look at what buyers are searching for, how you explain the product, and where the content falls short. Then I help you fix it.','Explore the work','#gallery-work','Talk about your project','/about.html#contact','ORIENTATION'],
 ['Work','Look through the work.','Open the library for landing pages, articles, and eBooks. The featured shelf starts with technical writing and a product comparison.','Open the work library','/work.html','Browse the eBooks','/work.html#ebooks','WORK LIBRARY'],
 ['Services','Fix the pages buyers rely on.','Find the right starting point, from positioning and SEO content strategy to a full technical audit.','Explore services','/services/','See a sample audit','/sample-seo-audit.html','SERVICES'],
 ['Strategy','See how the work gets planned.','Follow the path from buyer questions and search intent to briefs, internal links, and real, anonymized editorial calendars.','Open strategy','/strategy.html','Browse the calendars','/strategy.html#planning-samples','STRATEGY'],
 ['Results','Look at what changed.','See the DigitalAPI case study and the original, anonymized Search Console evidence. Each tells you what the numbers cover.','Open the case studies','/case-studies/','See search evidence','/results/#search-console','RESULTS'],
 ['About','Meet Kunal Vardhan.','I’m a content marketing specialist and SEO strategist. If you have a B2B SaaS project in mind, tell me where you’re stuck.','About me','/about.html','Talk about your project','/about.html#contact','ABOUT & CONTACT']
];
const ids=stops.map(s=>s[0].toLowerCase());
const $=s=>gallery.querySelector(s);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function getIndex(){return Math.max(0,ids.indexOf(location.hash.slice(9)))}
function allowed(){
 return new URLSearchParams(location.search).get('view')!=='reading' && (!location.hash||location.hash.startsWith('#gallery-')) && (!reduce.matches||location.hash.startsWith('#gallery-'));
}
if(allowed())load().catch(()=>{});
async function load(){
 const canvas=document.createElement('canvas');
 const context=canvas.getContext('webgl2',{alpha:false,antialias:true,failIfMajorPerformanceCaveat:false});
 if(!context)return;
 const T=await import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js').catch(()=>import('https://unpkg.com/three@0.180.0/build/three.module.min.js'));
 if(!allowed())return;
 const renderer=new T.WebGLRenderer({canvas,context,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.55));
 renderer.setClearColor(0x223033);
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;
 const scene=new T.Scene();scene.fog=new T.FogExp2(0x253237,.038);
 scene.add(new T.HemisphereLight(0xffefd0,0x57656d,2.18));
 const key=new T.DirectionalLight(0xffd5ae,2.2);key.position.set(-3,10,8);scene.add(key);
 const fill=new T.DirectionalLight(0xaccbd3,1);fill.position.set(5,2,-3);scene.add(fill);
 const cam=new T.PerspectiveCamera(42,1,.1,66);
 const colors=[0x716858,0x354e53,0x6a4339,0x5d604e,0x3c5059,0x605249],accent=0xcaa170,paper=0xf9e6c9;
 const step=8, len=step*stops.length, mid=(len-step)/2;
 const unit=new T.BoxGeometry();
 const mats=new Map();
 const material=(c,m=0)=>{const k=c+':'+m;if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,roughness:m?.42:.88,metalness:m}));return mats.get(k)};
 function box(g,x,y,z,w,h,d,c,m=0){const o=new T.Mesh(unit,material(c,m));o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o}
 function cyl(g,x,y,z,r,h,c){const o=new T.Mesh(new T.CylinderGeometry(r,r,h,24),material(c,.16));o.position.set(x,y,z);g.add(o);return o}
 const ring=new T.TorusGeometry(1,.028,9,54);
 function rings(g,x,y,z,r,n=3){for(let j=0;j<n;j++){const o=new T.Mesh(ring,material(accent,.45));o.position.set(x,y,z);o.scale.setScalar(r*(1-j*.17));o.rotation.set(j*.86,.25+j*.9,j*.07);g.add(o)}}
 function plane(g,x,y,z,w,h,tex,rx=0){
  const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,toneMapped:false}));o.position.set(x,y,z);o.rotation.x=rx;g.add(o);return o
 }
 function texture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;return t}
 const wood=texture(384,384,(p,w,h)=>{p.fillStyle='#343735';p.fillRect(0,0,w,h);let seed=19;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);for(let i=0;i<4100;i++){p.fillStyle=rnd()>.48?'#beb19718':'#00000016';p.fillRect(rnd()*w,rnd()*h,3+rnd()*65,.5+rnd()*1.1)}for(let i=0;i<6;i++){p.fillStyle='#292e2b';p.fillRect(0,i*64,w,2)}});
 wood.wrapS=wood.wrapT=T.RepeatWrapping;wood.repeat.set(17,6);
 const floor=new T.Mesh(new T.PlaneGeometry(len+8,16),new T.MeshStandardMaterial({map:wood,roughness:.82,color:0xb4ada0}));floor.rotation.x=-Math.PI/2;floor.position.set(mid,0,1.2);scene.add(floor);
 box(scene,mid,5.8,-5, len+7,.37,2.7,0x2c3636);
 box(scene,mid,.08,-1.65,len+4,.06,.033,accent,.6);
 box(scene,mid,.08,2.48,len+4,.06,.025,0xc2996d,.6);
 box(scene,mid,5.65,-2.8,len+7,.045,.055,0x946f50,.5);
 const shadow=texture(128,128,(p,w,h)=>{const grad=p.createRadialGradient(64,64,3,64,64,63);grad.addColorStop(0,'rgba(8,10,10,.78)');grad.addColorStop(.55,'rgba(8,10,10,.43)');grad.addColorStop(1,'rgba(8,10,10,0)');p.fillStyle=grad;p.fillRect(0,0,w,h)});
 const board=(g,x,y,z,w,h,d,c)=>{box(g,x,y,z,w,h,d,0x272c2b);box(g,x,y,z+d*.51,w-.115,h-.115,.02,c)};
 function label(g,x,y,z,w,h,title,sub){
  const tex=texture(896,208,(p,W,H)=>{p.fillStyle='#262f2e';p.fillRect(0,0,W,H);p.strokeStyle='#be9e76';p.lineWidth=3;p.strokeRect(5,5,W-10,H-10);p.fillStyle='#ecc89b';p.font='27px monospace';p.letterSpacing='4px';p.fillText(sub,39,62);p.fillStyle='#fff0d9';p.font='54px Georgia';p.letterSpacing='0px';p.fillText(title,37,145)});
  plane(g,x,y,z,w,h,tex)
 }
 function litho(g,i){
  const bg=['#d7c0a0','#e9d7bb','#eee2cc','#dacfaf','#e9dac3','#e1c9aa'][i];
  const tex=texture(740,490,(p,W,H)=>{p.fillStyle=bg;p.fillRect(0,0,W,H);p.strokeStyle='#4e5348';p.lineWidth=1;
   for(let r=28;r<H;r+=25){p.globalAlpha=.22;p.beginPath();p.moveTo(18,r);p.lineTo(W-18,r);p.stroke()}
   p.globalAlpha=1;p.fillStyle='#384947';p.font='18px monospace';p.fillText('KUNAL VARDHAN     /     FIELD NOTES',37,44);
   p.fillStyle='#875144';p.fillRect(37,69,64,3);p.fillStyle='#263b3c';p.font='52px Georgia';
   const lines=[['The content','& search desk'],['The work','library'],['Positioning','Search · Content'],['From question','to working brief'],['DigitalAPI','Organic search'],['Kunal','Vardhan']][i];lines.forEach((line,j)=>p.fillText(line,36,149+j*54));
   p.strokeStyle='#875144';p.lineWidth=3;
   if(i===4){p.beginPath();p.moveTo(40,383);p.lineTo(700,383);p.stroke();p.font='24px monospace';p.fillStyle='#263b3c';p.fillText('29  →  3,842 SESSIONS',39,342);p.font='17px monospace';p.fillText('GA4 / Jan–Sep 2025',40,417)}
   else{for(let j=0;j<4;j++){p.strokeRect(39,284+j*32,15,15);p.beginPath();p.moveTo(69,291+j*32);p.lineTo(210+j*21,291+j*32);p.stroke()}
   for(let j=0;j<4;j++){p.beginPath();p.ellipse(543,311,105+j*9,42+j*12,(j-2)*.65,0,Math.PI*2);p.stroke()}}
   p.strokeStyle='#263b3c';p.strokeRect(22,21,W-44,H-42);
  });
  board(g,.45,3.25,-4.72,4.62,3.15,.15,paper);plane(g,.45,3.25,-4.63,4.46,2.96,tex);
 }
 const bays=[],exhibits=[],loaded=new Set();
 const preview={
  1:['/work-previews/digitalapi-vs-mulesoft-01.webp',1.91,1.06],
  4:['/performance/snapshot-a.webp',1.95,1.04],
  5:['/profile.webp',1.23,1.23]
 };
 const ray=new T.Raycaster(),ndc=new T.Vector2();
 function previewFor(i){
  if(loaded.has(i)||!preview[i])return;loaded.add(i);
  const [path,w,h]=preview[i];
  new T.TextureLoader().load(path,t=>{
   t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;
   const ratio=t.image.width/t.image.height, canvasRatio=w/h;
   if(ratio<canvasRatio){t.repeat.y=ratio/canvasRatio;t.offset.y=i===1?1-t.repeat.y:(1-t.repeat.y)/2}
   else{t.repeat.x=canvasRatio/ratio;t.offset.x=(1-t.repeat.x)/2}
   plane(exhibits[i].frame,0,0,.068,w,h,t);wake()
  },undefined,()=>{});
 }
 function findExhibit(e){
  const bounds=stage.getBoundingClientRect();
  ndc.set((e.clientX-bounds.left)/bounds.width*2-1,-(e.clientY-bounds.top)/bounds.height*2+1);
  ray.setFromCamera(ndc,cam);
  const chosen=exhibits[index];
  return ray.intersectObject(chosen.object,true).length>0;
 }
 
 for(let i=0;i<stops.length;i++){
  const g=new T.Group();g.position.x=i*step;scene.add(g);bays.push(g);
  box(g,0,2.82,-5.06,7.96,5.64,.31,colors[i]);
  box(g,-3.91,2.82,-3.97,.16,5.64,2.12,0x424642);
  box(g,-3.9,2.82,-2.89,.025,5.63,.03,accent,.45);
  box(g,0,.10,-4.84,8,.2,.1,0x2b302e);
  box(g,.45,4.96,-4.25,4.92,.08,.29,0x272d2b);
  box(g,.45,4.91,-4.24,4.66,.025,.12,0xfbc68e);
  litho(g,i);
  label(g,1.46,1.15,-4.72,2.85,.66,stops[i][7],'ROOM  /  0'+(i+1));
  const p=new T.Group();p.position.set(1.52,0,-.86);g.add(p);
  const sculpture=new T.Group();p.add(sculpture);exhibits.push({object:sculpture});
  plane(p,0,.014,0,4.8,4,shadow,-Math.PI/2);
  box(p,0,.09,0,3.06,.18,2.18,0x4b3931);
  box(p,0,.57,0,2.88,.81,1.99,0x494a41);
  box(p,0,1,0,3.12,.16,2.17,0x77604b);
  box(p,0,.63,1.006,2.38,.017,.016,accent,.58);
  if(i===0){
   cyl(p,0,1.19,-.12,1.18,.22,0x272f2e);
   cyl(p,0,1.33,-.12,.74,.07,0x8e644d);
   rings(sculpture,0,2.0,-.11,.76,4);
   const o=new T.Mesh(new T.IcosahedronGeometry(.29,1),material(0x9c5c4a,.28));o.position.set(0,2,-.11);sculpture.add(o);
  }else if(i===1){
   for(let j=0;j<6;j++){const x=-.93+j*.34, h=1.03+(j%3)*.19;const b=box(p,x,1.08+h/2,-.06,.28,h,1.12,[0x784637,0x656c57,0xd5b58b,0x4c625f][j%4]);b.rotation.z=(j===5?-.13:0);box(p,x,1.32,.509,.18,.026,.02,accent,.3);box(p,x,1.39,.509,.18,.026,.02,accent,.3)}
   const frame=new T.Group();sculpture.add(frame);frame.position.set(-.05,1.7,.71);frame.rotation.set(-.13,-.13,.035);board(frame,0,0,0,2.01,1.16,.11,0xc2ab86);exhibits[i].frame=frame;
  }else if(i===2){
   for(let j=0;j<3;j++){box(sculpture,-.75+j*.75,1.35+j*.15,-.18,.55,.51+j*.30,.95,[0x6d7a68,0xc2a47d,0x9f5442][j]);box(sculpture,-.75+j*.75,1.54+j*.3,-.18,.62,.08,1,0xd0ae83,.2)}
   rings(sculpture,.77,2.22,-.17,.24,2);
  }else if(i===3){
   for(let j=0;j<4;j++){const q=new T.Group();sculpture.add(q);q.position.set(-.42+j*.27,1.15+j*.16,-.05);q.rotation.y=.17*j-.35;box(q,0,0,0,1.95,.11,1.04,[0x7d5845,0xb89565,0x586952,0xcdba96][j]);box(q,0,.005,.539,1.42,.04,.035,0xe4d4b7);box(q,.54,.07,-.04,.26,.01,.35,accent)}
  }else if(i===4){
   for(let j=0;j<3;j++){const h=[.5,1,.75][j];box(p,-.8+j*.8,1.074+h/2,-.04,.36,h,.39,[0xa78863,0x8c5143,0x56665f][j],.2)}
   box(p,0,1.13,.56,1.83,.08,.09,accent,.4);
   const frame=new T.Group();sculpture.add(frame);frame.position.set(-.03,1.68,.71);frame.rotation.set(-.13,-.12,-.02);board(frame,0,0,0,2.05,1.14,.11,0xc2ab86);exhibits[i].frame=frame;
   const note=texture(256,96,(p,w,h)=>{p.fillStyle='#293331';p.fillRect(0,0,w,h);p.fillStyle='#e8caa3';p.font='16px monospace';p.fillText('THE EVIDENCE DESK',33,54)});
   plane(p,0,.57,1.023,1.6,.6,note);
  }else{
   const frame=new T.Group();sculpture.add(frame);frame.position.set(0,1.78,-.1);frame.rotation.x=-.13;board(frame,0,0,0,1.38,1.40,.11,0xb1906c);exhibits[i].frame=frame;
   box(p,-1.02,1.19,.21,.37,.22,.46,0x4d6255);box(p,1.04,1.19,.16,.36,.22,.42,0x815746)
  }
 }
 const front=Array.from(document.body.children).filter(node=>node!==gallery&&/^(A|HEADER|MAIN|FOOTER)$/.test(node.tagName));
 let index=getIndex(),pos=index*step,look=0,targetLook=0,frame=0,last=0,drag=null,wheel=0,wheelAt=0,active=false,lit=false;
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 function resize(){cam.aspect=stage.clientWidth/stage.clientHeight||1;cam.updateProjectionMatrix();renderer.setSize(stage.clientWidth,stage.clientHeight,false);wake()}
 function draw(){
  const mobile=cam.aspect<.92;
  cam.fov=mobile?49:42;cam.updateProjectionMatrix();
  cam.position.set(pos+(mobile?.46:.25),mobile?2.34:2.9,mobile?6.8:6.1);
  cam.lookAt(pos+(mobile?.8:-2.1)+look,mobile?1.40:2.54,-2.55);
  bays.forEach((b,i)=>{b.visible=Math.abs(i*step-pos)<step*2.45});
  renderer.render(scene,cam);
 }
 function wake(){if(!active||frame)return;frame=requestAnimationFrame(tick)}
 function tick(now){
  frame=0;const dt=Math.min(40,now-(last||now));last=now;
  const desired=drag?drag.pos:index*step;
  const ease=reduce.matches||!lit?1:1-Math.exp(-Math.max(dt,10)/118);
  pos+=(desired-pos)*ease;look+=(targetLook-look)*ease;
  if(Math.abs(pos-desired)<.018)pos=desired;
  if(Math.abs(look-targetLook)<.006)look=targetLook;
  try{draw()}catch{disable();return}
  if(pos!==desired||look!==targetLook)wake();else last=0;
 }
 function disable(){
  active=false;if(frame)cancelAnimationFrame(frame);gallery.hidden=true;document.body.classList.remove('spatial-open');front.forEach(n=>n.classList.remove('spatial-document-hidden'));if(location.hash.startsWith('#gallery-'))history.replaceState(history.state,'',location.pathname+location.search);
 }
 function select(n,record=true){
  index=clamp(n,0,stops.length-1);
  const [name,title,summary,p,href,s,url]=stops[index];
  $('#spatial-kicker').textContent='Room 0'+(index+1)+' / '+name;
  $('#spatial-title').textContent=title;$('#spatial-summary').textContent=summary;
  Object.assign($('#spatial-primary'),{textContent:p,href});Object.assign($('#spatial-secondary'),{textContent:s,href:url});
  $('.spatial-count').textContent='0'+(index+1)+' / 06';
  gallery.querySelectorAll('.spatial-stops button').forEach((el,i)=>i===index?el.setAttribute('aria-current','true'):el.removeAttribute('aria-current'));
  $('[data-step="-1"]').disabled=index===0;$('[data-step="1"]').disabled=index===5;
  $('#spatial-status').textContent='Room '+(index+1)+' of 6: '+name;
  if(record){const hash=index?'#gallery-'+ids[index]:'';history.replaceState(history.state,'',location.pathname+location.search+hash)}
  previewFor(index);wake();
 }
 stage.append(canvas);
 gallery.hidden=false;
 try {resize();draw()} catch(e){gallery.hidden=true;throw e}
 document.body.classList.add('spatial-open');front.forEach(n=>n.classList.add('spatial-document-hidden'));active=true;lit=true;
 select(index,false);
 addEventListener('resize',resize,{passive:true});
 addEventListener('hashchange',()=>{if(active&&(!location.hash||location.hash.startsWith('#gallery-')))select(getIndex(),false)});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();disable()});
 gallery.addEventListener('click',e=>{
  const btn=e.target.closest('[data-stop],[data-step]');
  if(btn){select(btn.hasAttribute('data-stop')?+btn.dataset.stop:index+Number(btn.dataset.step));return}
  const link=e.target.closest('a');
  if(link?.getAttribute('href')?.startsWith('#gallery-')){e.preventDefault();select(ids.indexOf(link.hash.slice(9)))}
 });
 addEventListener('keydown',e=>{
  if(!active||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!['ArrowLeft','ArrowRight','PageDown','PageUp'].includes(e.key))return;
  e.preventDefault();select(index+(['ArrowRight','PageDown'].includes(e.key)?1:-1));
 });
 gallery.addEventListener('wheel',e=>{
  if(!active||e.ctrlKey)return;e.preventDefault();if(drag)return;
  const now=performance.now(),d=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX;
  if(now-wheelAt>140)wheel=0;
  wheelAt=now;wheel+=d*(e.deltaMode===1?16:1);
  if(Math.abs(wheel)>44&&Math.abs(pos-index*step)<.35){select(index+Math.sign(wheel));wheel=0}
 },{passive:false});
 let keyboardHints=matchMedia('(pointer:coarse)').matches?'Swipe to explore':'Drag or scroll to explore';$('.spatial-hint').textContent=keyboardHints;
 stage.addEventListener('pointerdown',e=>{
  if(!active||e.button!==0||!e.isPrimary)return;stage.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,start:pos,pos,dx:0};stage.classList.add('spatial-held');targetLook=0;wake();
 });
 stage.addEventListener('pointermove',e=>{
  if(drag&&drag.id===e.pointerId){drag.dx=drag.x-e.clientX;drag.pos=clamp(drag.start+drag.dx*step/Math.min(innerWidth*.42,370),0,step*5);wake()}
  else if(e.pointerType==='mouse'&&!reduce.matches){stage.classList.toggle('spatial-hit',findExhibit(e));targetLook=clamp((e.clientX/innerWidth-.6)*.92,-.45,.44);wake()}
 });
 function release(e){if(drag?.id!==e.pointerId)return;const d=drag;drag=null;stage.classList.remove('spatial-held');if(e.type==='pointercancel')wake();else if(Math.abs(d.dx)>28)select(Math.max(0,Math.min(5,Math.round(d.pos/step)===index?index+Math.sign(d.dx):Math.round(d.pos/step))));else if(findExhibit(e)){if(index===0)select(1);else location.assign(index===4?stops[index][6]:stops[index][4])}else wake()}
 stage.addEventListener('pointerup',release);stage.addEventListener('pointercancel',release);stage.addEventListener('lostpointercapture',release);
 stage.addEventListener('pointerleave',()=>{targetLook=0;wake()});
 addEventListener('pagehide',()=>{if(frame)cancelAnimationFrame(frame);frame=0;last=0;drag=null;stage.classList.remove('spatial-held')});
 addEventListener('pageshow',()=>{if(active){select(getIndex(),false);resize()}});
}

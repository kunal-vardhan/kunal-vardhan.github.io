// Scene lighting adapted from ThreeUI Community Liquid Form (MIT). See licenses/threeui.txt.
const host=document.querySelector('[data-light-study]');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
if(host&&!reduced.matches&&!navigator.connection?.saveData){
 const io=new IntersectionObserver(items=>{if(items.some(x=>x.isIntersecting)){io.disconnect();requestAnimationFrame(()=>{try{start()}catch{}})}});
 io.observe(host);
}
function start(){
 const canvas=document.createElement('canvas');
 const gl=canvas.getContext('webgl',{alpha:true,antialias:false,powerPreference:'low-power',premultipliedAlpha:false});
 if(!gl)return;
 const make=(kind,source)=>{const o=gl.createShader(kind);gl.shaderSource(o,source);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 const vertex=make(gl.VERTEX_SHADER,`attribute vec2 a_pos;void main(){gl_Position=vec4(a_pos,0.,1.);}`);
 const fragment=make(gl.FRAGMENT_SHADER,`
 precision highp float;
 uniform vec2 u_res,u_mouse;
 mat2 spin(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
 // The band has a real rounded cross section, not a sprite.
 float form(vec3 q){
   q.xz=spin(-.41+u_mouse.x*.78)*q.xz;
   q.yz=spin(.43+u_mouse.y*.65)*q.yz;
   q.xy=spin(-.54)*q.xy;
   float a=atan(q.y,q.x);
   vec2 p=vec2(length(q.xy)-(1.05+.14*cos(3.*a)),q.z-.18*sin(2.*a));
   p=spin(.5+3.*a)*p;
   vec2 s=abs(p)-vec2(.29,.047);
   return length(max(s,0.))+min(max(s.x,s.y),0.)-.038;
 }
 vec3 envLighting(vec3 rd, vec2 mouse){
  vec3 col=vec3(.035,.038,.030);
  vec3 keyDir=normalize(vec3(.5+mouse.x,1.+mouse.y*.5,1.2));
  float key=pow(max(dot(rd,keyDir),0.),12.);
  col+=vec3(.95,.97,.91)*key*1.75;
  vec3 rimDir=normalize(vec3(-.8,-.2,-1.));
  float rim=pow(max(dot(rd,rimDir),0.),6.);
  col+=vec3(.72,.88,.13)*rim*1.55;
  vec3 fillDir=normalize(vec3(-1.,.5,.5));
  float fill=pow(max(dot(rd,fillDir),0.),3.);
  col+=vec3(.20,.24,.21)*fill*.7;
  float panel=exp(-pow((rd.y-.2)*4.,2.))*smoothstep(-.5,.5,rd.z);
  col+=vec3(.23)*panel;
  return col;
 }
 void main(){
   vec2 uv=(gl_FragCoord.xy-u_res*.5)/min(u_res.x,u_res.y);
   vec3 ro=vec3(0.,0.,4.65),rd=normalize(vec3(uv*1.05,-1.));
   float d=0.; bool hit=false;
   for(int i=0;i<68;i++){float s=form(ro+rd*d);if(s<.0018){hit=true;break;}d+=s*.72;if(d>9.)break;}
   if(!hit){gl_FragColor=vec4(0.);return;}
   vec3 p=ro+rd*d;vec2 e=vec2(.002,0.);
   vec3 n=normalize(vec3(form(p+e.xyy)-form(p-e.xyy),form(p+e.yxy)-form(p-e.yxy),form(p+e.yyx)-form(p-e.yyx)));
   vec3 refl=reflect(rd,n);
   float fres=pow(1.-max(dot(n,-rd),0.),3.);
   vec3 c=envLighting(refl,u_mouse)*(1.+fres*.55);
   float light=pow(max(dot(n,normalize(vec3(-.3,1.,.8))),0.),1.7);
   c+=vec3(.21,.28,.065)*light;
   float grain=.96+.04*sin(p.x*290.+p.y*110.+p.z*48.);
   c=pow((c/(c+.45))*grain,vec3(.48));
   gl_FragColor=vec4(c,1.);
 }
 `);
 const prog=gl.createProgram();gl.attachShader(prog,vertex);gl.attachShader(prog,fragment);gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return;
 gl.useProgram(prog);
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const pos=gl.getAttribLocation(prog,'a_pos');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
 const life=new AbortController(), opt={signal:life.signal};
 const res=gl.getUniformLocation(prog,'u_res'),mouse=gl.getUniformLocation(prog,'u_mouse');
 let tx=-.24,ty=.14,x=-.5,y=.3,visible=true,frame=0;
 function draw(){
  frame=0;if(gl.isContextLost()||!visible||document.hidden)return;
  x+=(tx-x)*.13;y+=(ty-y)*.13;
  gl.uniform2f(res,canvas.width,canvas.height);gl.uniform2f(mouse,x,y);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  if(Math.abs(tx-x)+Math.abs(ty-y)>.006)wake();
 }
 function wake(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw)}
 function size(){const {width:w,height:h}=host.getBoundingClientRect();const r=Math.min(1,560/Math.max(w,h,1));canvas.width=Math.max(1,Math.round(w*r));canvas.height=Math.max(1,Math.round(h*r));gl.viewport(0,0,canvas.width,canvas.height);wake()}
 canvas.setAttribute('aria-hidden','true');
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();host.classList.remove('has-light-study');canvas.hidden=true;life.abort();resize.disconnect();vis.disconnect();if(frame)cancelAnimationFrame(frame)});
 canvas.addEventListener('webglcontextrestored',()=>{canvas.remove();start()},{once:true});
 host.append(canvas);size();draw();host.classList.add('has-light-study');
 const resize=new ResizeObserver(size),vis=new IntersectionObserver(([o])=>{visible=o.isIntersecting;wake()});
 resize.observe(host);vis.observe(host);
 document.addEventListener('visibilitychange',wake,opt);
 const move=e=>{const rect=host.getBoundingClientRect();tx=(e.clientX-rect.left)/Math.max(1,rect.width)*2-1;ty=(e.clientY-rect.top)/Math.max(1,rect.height)*2-1;wake()};
 host.addEventListener('pointermove',move,{passive:true,...opt});host.addEventListener('pointerdown',move,{passive:true,...opt});
 host.addEventListener('pointerleave',()=>{tx=0;ty=0;wake()},{passive:true,...opt});
 reduced.addEventListener('change',()=>{host.classList.toggle('has-light-study',!reduced.matches);canvas.hidden=reduced.matches;wake()},opt);
}

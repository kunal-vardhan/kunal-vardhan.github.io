import bpy, math,sys,os
from mathutils import Vector
from math import pi,sin,cos
args=sys.argv[sys.argv.index('--')+1:]
kind=args[0];size=int(args[1]);samples=int(args[2])
bpy.ops.wm.read_factory_settings(use_empty=True)
C=bpy.context; S=C.scene; S.render.engine='CYCLES'
S.cycles.samples=samples;S.cycles.use_denoising=False
S.cycles.max_bounces=13;S.cycles.transmission_bounces=11; S.cycles.glossy_bounces=7
S.cycles.sample_clamp_indirect=7
S.render.resolution_x=size;S.render.resolution_y=size;S.render.resolution_percentage=100
S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA'
S.render.film_transparent=True
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
S.world=bpy.data.worlds.new("Studio")
S.world.use_nodes=True
S.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.74,.81,1,1)
S.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.87
def mat(name,c,metal=0,trans=0,rough=.1,ior=1.5):
 m=bpy.data.materials.new(name);m.use_nodes=True
 n=m.node_tree.nodes.get('Principled BSDF')
 for k,val in [('Base Color',(*c,1)),('Metallic',metal),('Transmission Weight',trans),('Roughness',rough),('IOR',ior),('Coat Weight',.26),('Coat Roughness',.055)]:n.inputs[k].default_value=val
 return m
blue=mat('Cobalt',(.001,.032,.85),.27,.55,.06)
dark=mat('Ink',(.009,.026,.42),.52,.42,.097)
thin=mat('Azure',(.05,.32,1),.14,.84,.075)
ice=mat('Clear',(.68,.87,1),.08,.95,.023)
pale=mat('Periwinkle',(.26,.46,1),.3,.46,.12)
chrome=mat('Alloy',(.72,.83,.99),1,0,.104)
white=mat('Frosted',(.81,.90,1),.31,.22,.18)
def bevel(ob,r):
 b=ob.modifiers.new('Round','BEVEL');b.width=r;b.segments=5;b.harden_normals=True
 w=ob.modifiers.new('Normal','WEIGHTED_NORMAL');w.keep_sharp=True
 return ob
def aim(obj,pt):obj.rotation_euler=(Vector(pt)-obj.location).to_track_quat('-Z','Y').to_euler()
def box(pos,dims,m,r=.05,ang=(0,0,0)):
 bpy.ops.mesh.primitive_cube_add(location=pos)
 ob=C.object;ob.dimensions=dims;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 ob.data.materials.append(m);bevel(ob,r);ob.rotation_euler=ang;return ob
def page(side,num,angle,m,thick=.048):
 nx=72;ny=8;verts=[];faces=[]
 a=angle*pi/180;length=2.34 if num else 2.46
 def pos(u,v):
  d=length*u
  lift=(.2+.18*sin(a*2))*sin(u*pi) if num else 0
  x=cos(a)*d-lift*sin(a); z=sin(a)*d+lift*cos(a)
  return (side*(x+.026),v*(1.45 if num else 1.53),z+num*.046)
 for j in range(ny+1):
  for i in range(nx+1):
   verts.append(pos(i/nx,j*2/ny-1))
   k=j*(nx+1)+i
   if i*j:
    f=(k-nx-2,k-nx-1,k,k-1);faces.append(f if side>0 else f[::-1])
 me=bpy.data.meshes.new('Leaf');me.from_pydata(verts,[],faces);me.update();ob=bpy.data.objects.new('leaf',me);S.collection.objects.link(ob);ob.data.materials.append(m)
 for f in me.polygons:f.use_smooth=True
 sol=ob.modifiers.new('Page','SOLIDIFY');sol.thickness=thick;sol.offset=0
 bevel(ob,thick*.40)
def book():
 for side in [-1,1]:
  for i,(a,m) in enumerate([(12,blue),(14,dark),(16,ice),(18,thin),(21,chrome),(25,ice),(31,thin),(40,ice),(52,blue),(66,ice)]):
   page(side,i,a+(0 if i<4 else (i-4)*side*.84),m,.136 if not i else .054)
 box((0,0,.068),(.29,3.07,.28),blue,.132)
def bead(pos,r,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=24,radius=r,location=pos)
 ob=C.object;ob.data.materials.append(m)
 for face in ob.data.polygons:face.use_smooth=True
 return ob
def bar(p,q,r,m):
 v=Vector(q)-Vector(p)
 bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=r,depth=v.length,location=(Vector(p)+Vector(q))/2)
 ob=C.object;ob.data.materials.append(m);bevel(ob,r*.28);aim(ob,q)
 return ob
def hobby():
 if kind=='reel':
  for y,m in [(-.46,chrome),(.46,thin)]:
   ob=bar((0,y-.085,0),(0,y+.085,0),1.92,m)
   ob.modifiers.clear()
   for i in range(6):
    a=i*math.tau/6
    x,z=sin(a)*1.18,cos(a)*1.18
    bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=.474,depth=.44,location=(x,y,z),rotation=(pi/2,0,0))
    cut=C.object
    mod=ob.modifiers.new('Punch','BOOLEAN');mod.operation='DIFFERENCE';mod.object=cut
    C.view_layer.objects.active=ob
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.data.objects.remove(cut,do_unlink=True)
   bevel(ob,.049)
  bar((0,-.38,0),(0,.38,0),1.69,blue)
  bar((0,-.62,0),(0,.62,0),.45,dark)
  bar((0,-.66,0),(0,-.61,0),.22,white)
  return (5,-9,3),(0,0,0),4.64,-.32
 if kind=='dna':
  for i in range(15):
   a=i*.407;v=Vector((cos(a)*.79,sin(a)*.79,0));p=Vector((0,0,i*.265-1.86))
   bead(p+v,.162,thin);bead(p-v,.17,blue)
   bar(p+v,p-v,.067,white if i%2 else chrome)
   if i>0:
    bar(last[0],p+v,.104,pale);bar(last[1],p-v,.1,blue)
   last=[p+v,p-v]
  return (2,-10,2.5),(0,0,0),5.04,.45
 if kind=='gamepad':
  box((0,.03,.13),(3.7,1,1.74),blue,.49)
  for side in [-1,1]:
   box((side*1.45,0,-.29),(1.17,1.13,2.49),blue,.55,(.12,-side*.28,0))
   box((side*1.18,0,.89),(1,.72,.46),chrome,.19)
   x=side*.54
   bar((x,-.4,-.32),(x,-.67,-.32),.276,dark)
   bar((x,-.67,-.32),(x,-.82,-.32),.228,chrome)
  for i in range(4):
   x=1.26+.303*cos(i*pi/2);z=.25+.303*sin(i*pi/2)
   bar((x,-.455,z),(x,-.684,z),.129,[chrome,white,thin,white][i])
  for i in [0,1]:box((-1.26,-.57-.012*i,.23),(.86 if i else .29,.26,.29 if i else .86),white,.063)
  box((0,-.49,.4),(.32,.13,.12),ice,.06)
  return (4,-10,5),(0,0,-.06),5.16,-.26
 if kind=='dash':
  box((0,0,0),(4,.52,.49),chrome,.092)
  return (3,-10,4),(0,0,0),4.52,-.12

def setup():
 if kind in ['reel','dna','gamepad','dash']:return hobby()
 if kind=='book':
  book();return (5.7,-10,6.6),(0,0,1.12),6.42,-.58
 if kind in ['amp','hash','quote','a']:
  bpy.ops.object.text_add()
  ob=C.object;ob.rotation_euler=(pi/2,0,0)
  text=ob.data;text.body={'amp':'&','hash':'#','quote':'”','a':'A'}[kind]
  text.font=bpy.data.fonts.load('/usr/share/fonts/truetype/liberation/LiberationSerif-BoldItalic.ttf' if kind!='hash' else '/usr/share/fonts/truetype/artifacts/dm-sans/DMSans_700Bold.ttf')
  text.align_x='CENTER';text.align_y='CENTER';text.size=5;text.extrude=.38;text.bevel_depth=.065;text.bevel_resolution=6;text.resolution_u=36;text.materials.append(chrome if kind in ['amp','quote'] else thin)
  C.view_layer.update()
  center=ob.matrix_world @ (sum([Vector(p) for p in ob.bound_box],Vector())/8)
  return (4 if kind!='hash' else -4,-10,2),center,4.9,.25 if kind!='hash' else -.34
 if kind=='stack':
  for i,m in enumerate([dark,blue,ice,pale,ice,thin]):
   box((0,0,i*.45),(3.25,3.25,.19),m,.086,(0,0,.14*i))
  return (5,-8,6.9),(0,0,1.13),5.6,-.16
 if kind=='results':
  for i,m in enumerate([ice,thin,blue]):
   box(((i-1)*1.24,0,(i-1)*.72),(1.06,1.36,1.52+i*1.35),m,.12)
  return (-5,-9,5),(0,0,.72),6.15,.015
 if kind=='services':
  for i,m in enumerate([blue,ice,thin]):
   bpy.ops.mesh.primitive_torus_add(major_radius=1.82-i*.435,minor_radius=.28-i*.037,major_segments=120,minor_segments=36,location=(0,0,1.16-i*1.2))
   ob=C.object;ob.data.materials.append(m)
   for f in ob.data.polygons:f.use_smooth=True
  return (2,-9,5),(0,0,.34),5.15,.34
 if kind=='spark':
  for i in range(6):
   box((0,0,0),(.54,.58,4.1),blue,.105,(0,i*pi/6,0))
  return (6,-10,5),(0,0,0),4.9,.2
 if kind=='audit':
  for y,r,m in [(0,.187,blue),(-.18,.064,chrome),(.18,.064,thin)]:
   bpy.ops.mesh.primitive_torus_add(major_radius=1.26,minor_radius=r,major_segments=128,minor_segments=40,location=(0,y,.9),rotation=(pi/2,0,0))
   ob=C.object;ob.data.materials.append(m)
   for f in ob.data.polygons:f.use_smooth=True
  bpy.ops.mesh.primitive_cylinder_add(vertices=128,radius=1.16,depth=.105,location=(0,0,.9),rotation=(pi/2,0,0))
  ob=C.object;ob.data.materials.append(ice);bevel(ob,.05)
  for z,r,h,m in [(-.71,.136,.64,chrome),(-1.67,.211,1.46,blue),(-2.35,.214,.092,chrome)]:
   bpy.ops.mesh.primitive_cylinder_add(vertices=88,radius=r,depth=h,location=(0,0,z))
   ob=C.object;ob.data.materials.append(m);bevel(ob,.045)
  return (6,-10,2),(0,0,.12),5.4,-.68
 if kind=='links':
  for i in [-1,1]:
   bpy.ops.mesh.primitive_torus_add(major_radius=1.14,minor_radius=.286,major_segments=120,minor_segments=42,location=(i*.93,0,0),rotation=(pi/2+i*.73,0,0))
   ob=C.object;ob.data.materials.append(blue if i>0 else thin)
   for f in ob.data.polygons:f.use_smooth=True
  return (2,-10,2),(0,0,0),5.3,-.62
 if kind=='column':
  for i,m in enumerate([thin,ice,blue]):
   ob=box((0,.58*i,1.1-i*.5),(3.05,.12,3.7),m,.058,(0,0,0))
   if not i:
    for j in range(6):box((0 if j<5 else -.42,-.095,2.32-j*.35),(2.1 if j<5 else 1.26,.06,.19 if j==0 else .08),blue if j==0 else chrome,.03)
  return (6,-10,3),(0,.42,.65),5.94,.26
 if kind=='strategy':
  for i in range(9):
   a=i*2*pi/9
   box((1.35*sin(a),0,1.35*cos(a)),(.32,2.26,1.38),ice if i%3==0 else blue if i%3==1 else thin,.08,(0,a,0))
  return (6,-10,5),(0,0,0),5.6,.15
eye,center,scale,roll=setup()
bpy.ops.object.camera_add(location=eye);cam=C.object;S.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=scale;aim(cam,center);cam.rotation_euler.rotate_axis('Z',roll)
for i,(p,w,h,power,tint) in enumerate([((-3,-4,6),5,1.5,540,(1,1,1)),((5,2,4),1.2,6,650,(.84,.91,1)),((-4,3,2),3,4,340,(.6,.82,1)),((1,-3,-3),5,.42,130,(.53,.73,1))]):
 bpy.ops.object.light_add(type='AREA',location=p);ob=C.object;ob.data.shape='RECTANGLE';ob.data.size=w;ob.data.size_y=h;ob.data.energy=power;ob.data.color=tint;aim(ob,center)
for p,d,m in [((0,7,1),(5,.2,15),dark),((6,-2,0),(.1,2,12),dark),((-6,-2,1),(.1,2,10),blue),((0,0,-4),(16,6,.18),pale)]:
 o=box(p,d,m,0.01);o.visible_camera=False
if kind in ['reel','dna','gamepad','dash']:
 S.render.image_settings.file_format='WEBP'
 S.render.image_settings.color_mode='RGBA'
 S.render.image_settings.quality=96
 S.render.filepath=os.path.abspath('studio/'+kind+'.webp')
 bpy.ops.render.render(write_still=True)
else:
 S.render.filepath='/tmp/'+kind+'.png';bpy.ops.render.render(write_still=True)

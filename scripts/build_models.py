"""Create original illustrative product meshes using the approved reference pack photos.
Blender 4.x: blender -b -t 6 --python scripts/build_models.py
"""
import bpy, math, os
from mathutils import Vector
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/assets/3d';OUT.mkdir(exist_ok=True,parents=True)
SPEC=[
 ('aloe-gel',3.12,.66,(.84,.53,.019),(0.25,.045,.016),[
 (.405,.028),(.445,.027),(.568,.027),(.609,.031),(.613,.09),(.607,.103),(.643,.143),(.705,.175),(.753,.213),(.775,.254),(.782,.31),(.787,.76),(.783,.857),(.766,.906),(.744,.927),(.696,.943),(.31,.947),(.264,.935),(.235,.906),(.221,.867),(.218,.777),(.218,.31),(.226,.257),(.246,.214),(.293,.181),(.359,.146),(.398,.106)]),
 ('ever-shield',2.60,.49,(.89,.91,.85),(.91,.93,.88),[
 (.31,.133),(.314,.096),(.329,.067),(.355,.049),(.389,.04),(.5,.037),(.613,.038),(.649,.047),(.671,.066),(.688,.096),(.693,.134),(.694,.291),(.693,.75),(.691,.937),(.686,.955),(.674,.963),(.626,.966),(.374,.966),(.328,.962),(.315,.952),(.312,.934),(.31,.61)]),
 ('propolis',2.62,.42,(.89,.89,.84),(.92,.92,.87),[
 (.336,.019),(.664,.019),(.66,.083),(.647,.189),(.636,.285),(.622,.407),(.61,.52),(.603,.626),(.602,.79),(.603,.884),(.601,.954),(.595,.977),(.58,.985),(.424,.987),(.406,.977),(.398,.959),(.397,.875),(.397,.80),(.39,.624),(.378,.473),(.365,.345),(.351,.207),(.338,.09)]),
 ('bee-honey',2.75,.58,(.105,.021,.012),(.94,.92,.86),[
 (.402,.022),(.58,.019),(.581,.105),(.579,.12),(.585,.137),(.584,.157),(.582,.22),(.59,.298),(.615,.361),(.652,.411),(.686,.466),(.698,.528),(.703,.625),(.697,.746),(.682,.872),(.669,.948),(.641,.965),(.575,.978),(.43,.978),(.355,.966),(.312,.947),(.293,.873),(.272,.758),(.266,.647),(.268,.54),(.289,.475),(.32,.417),(.363,.359),(.387,.292),(.396,.216),(.399,.157),(.391,.142),(.394,.116)])
]

def material(name,color,rough=.44):
 m=bpy.data.materials.new(name);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough;p.inputs['Specular IOR Level'].default_value=.34
 return m

def round_polygon(points,steps=3):
 # corner-rounding interpolates the actual silhouette rather than a crude rectangle
 out=[];n=len(points)
 for i,b in enumerate(points):
  a=points[(i-1)%n];c=points[(i+1)%n]
  u=(b[0]*.78+a[0]*.22,b[1]*.78+a[1]*.22)
  v=(b[0]*.78+c[0]*.22,b[1]*.78+c[1]*.22)
  for k in range(steps+1):
   t=k/steps
   out.append(((1-t)**2*u[0]+2*t*(1-t)*b[0]+t*t*v[0],(1-t)**2*u[1]+2*t*(1-t)*b[1]+t*t*v[1]))
 return out

models={}
for id,h,depth,body,cap,poly in SPEC:
 pts=round_polygon(poly);n=len(pts)
 x0=min(p[0] for p in pts);x1=max(p[0] for p in pts)
 y0=min(p[1] for p in pts);y1=max(p[1] for p in pts)
 cx=(x0+x1)/2;cy=(y0+y1)/2;scl=h/(y1-y0)
 # Front and rear layers plus smoothly rounded shoulders in depth.
 rings=[(-depth/2,.984),(-depth*.44,1.006),(-depth*.30,1.025),(depth*.22,1.025),(depth*.43,1.008),(depth/2,.97)]
 verts=[]
 for dep,f in rings:
  for x,y in pts:verts.append(((x-cx)*scl*f,dep,(y1-y)*scl*h/h if f==1 else ((cy-y)*scl*f+h/2)))
 faces=[];mat=[]
 # Front cap faces camera at -Y, back is unprinted illustrative material.
 faces.append(tuple(reversed(range(n))));mat.append(0)
 for r in range(len(rings)-1):
  for i in range(n):
   j=(i+1)%n;faces.append((r*n+i,r*n+j,(r+1)*n+j,(r+1)*n+i))
   yy=(pts[i][1]+pts[j][1])/2
   # lid bands get separate material tone
   if id=='aloe-gel' and yy<.105:mi=2
   elif id=='ever-shield' and yy<.30:mi=2
   elif id=='propolis' and yy>.82:mi=2
   elif id=='bee-honey' and yy<.12:mi=2
   else:mi=1
   mat.append(mi)
 faces.append(tuple((len(rings)-1)*n+i for i in range(n)));mat.append(1)
 mesh=bpy.data.meshes.new(id+'-rounded-shell');mesh.from_pydata(verts,[],faces);mesh.update()
 obj=bpy.data.objects.new(id,mesh);bpy.context.collection.objects.link(obj)
 # Make normals consistent and orient every face correctly.
 bpy.context.view_layer.objects.active=obj;obj.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');obj.select_set(False)
 # Exact photo projection onto front-cap geometry
 bodymat=material(id+' molded package',body,.42);capmat=material(id+' lid',cap,.35)
 photomat=material(id+' reference front',(1,1,1),.47)
 nodes=photomat.node_tree.nodes;tex=nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(ROOT/'public/assets/products'/f'{id}.png'),check_existing=True);tex.interpolation='Linear'
 bs=nodes.get('Principled BSDF');photomat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
 # A small emission preserves printed label contrast under filmic lighting
 photomat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Emission Color']);bs.inputs['Emission Strength'].default_value=.20
 for m in [photomat,bodymat,capmat]:mesh.materials.append(m)
 uv=mesh.uv_layers.new(name='Photo projection')
 for j,p in enumerate(mesh.polygons):
  p.material_index=mat[j]
  p.use_smooth=(j!=0 and j!=len(mesh.polygons)-1)
  for loop in p.loop_indices:
   idx=mesh.loops[loop].vertex_index%n
   ux,uy=pts[idx]
   uv.data[loop].uv=(ux,1-uy)
 # bevel topology makes package side highlights natural; front image is not a fabricated label
 obj['reference_packaging']=True
 models[id]=obj

# Delete Blender's default objects
for o in list(bpy.data.objects):
 if o.name not in models:bpy.data.objects.remove(o,do_unlink=True)

for id,obj in models.items():
 bpy.ops.object.select_all(action='DESELECT');obj.select_set(True);bpy.context.view_layer.objects.active=obj
 bpy.ops.export_scene.gltf(filepath=str(OUT/(id+'.glb')),export_format='GLB',use_selection=True,export_materials='EXPORT',export_image_format='AUTO',export_yup=True)

# Make ray-traced, transparent product renders for devices without GPU support.
scene=bpy.context.scene
scene.render.engine='CYCLES';scene.cycles.samples=32;scene.cycles.use_denoising=False
scene.cycles.max_bounces=5;scene.cycles.diffuse_bounces=2;scene.cycles.glossy_bounces=3;scene.render.threads_mode='FIXED';scene.render.threads=6
scene.render.resolution_x=560;scene.render.resolution_y=560;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA';scene.render.film_transparent=True
scene.world=bpy.data.worlds.new('soft botanical studio');scene.world.use_nodes=True
scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.72,.76,.65,1);scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.65
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast';scene.view_settings.exposure=.35
def aim(obj,point):obj.rotation_euler=(Vector(point)-obj.location).to_track_quat('-Z','Y').to_euler()
def area(name,loc,energy,color,size,tar=(0,0,1.35)):
 data=bpy.data.lights.new(name,'AREA');data.energy=energy;data.color=color;data.shape='DISK';data.size=size
 light=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(light);light.location=loc;aim(light,tar)
area('key',(-3.3,-4.3,5.5),480,(1,.92,.78),4)
area('fill',(3,-4,3.2),210,(.83,.94,1),3.2)
area('edge',(2.7,3,4.8),600,(.89,1,.85),3.5)
camdata=bpy.data.cameras.new('photo camera');cam=bpy.data.objects.new('photo camera',camdata);bpy.context.collection.objects.link(cam);scene.camera=cam;camdata.type='ORTHO';camdata.ortho_scale=3.9
for id,obj in models.items():
 for m in models.values():m.hide_render=(m!=obj)
 height=next(v[1] for v in SPEC if v[0]==id)
 # Keep labels prominent, with modest 3D depth and a camera angle that shows top and side.
 for angle,key in [(13,'front'),(-21,'turn')]:
  a=math.radians(angle);cam.location=(math.sin(a)*7,-math.cos(a)*7,height/2+.65)
  aim(cam,(0,0,height/2));camdata.ortho_scale=height*1.20
  scene.render.filepath=str(OUT/f'{id}-{key}.png')
  bpy.ops.render.render(write_still=True)
print('Completed product GLBs and render cards')

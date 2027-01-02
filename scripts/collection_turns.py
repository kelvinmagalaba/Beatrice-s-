"""Render the storefront's product turntables with Blender 4.3, then tile as WebP.
Run blender -b -t 6 -P scripts/collection_turns.py. ffmpeg with libwebp required.
"""
from pathlib import Path
from mathutils import Vector
import bpy, math, os, shutil, subprocess, tempfile
root=Path(__file__).resolve().parents[1]/"public"/"assets"
out=root/"turns"
out.mkdir(exist_ok=True)
def aim(obj,z):
 obj.rotation_euler=(Vector((0,0,z))-obj.location).to_track_quat('-Z','Y').to_euler()
def light(name,location,energy,color,w,h):
 data=bpy.data.lights.new(name,'AREA')
 data.energy=energy
 data.shape='RECTANGLE'
 data.size=w
 data.size_y=h
 data.color=color
 o=bpy.data.objects.new(name,data)
 bpy.context.collection.objects.link(o)
 o.location=location
 aim(o,1.3)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
s=bpy.context.scene
s.render.engine='CYCLES'
s.cycles.samples=20
s.cycles.use_denoising=False
s.cycles.max_bounces=3
s.cycles.diffuse_bounces=1
s.cycles.glossy_bounces=1
s.render.resolution_x=400
s.render.resolution_y=600
s.render.resolution_percentage=100
s.render.film_transparent=True
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGBA'
s.world.use_nodes=True
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.35,.4,.31,1)
s.world.node_tree.nodes['Background'].inputs[1].default_value=.32
s.view_settings.view_transform='Khronos PBR Neutral'
s.view_settings.exposure=-.35
light('Sky softbox',(3.7,-4.3,5.2),405,(1,.995,.95),3,4.2)
light('Soft reflection',(-3.4,-4.8,2.7),155,(.88,.93,1),2,3.8)
light('Warm backlight',(2.1,2.8,4.5),630,(1,.9,.62),2.4,1.8)
light('Edge',(-3,1,2.3),85,(.85,1,.78),1.1,3.6)
camd=bpy.data.cameras.new('Product orbit')
cam=bpy.data.objects.new('Product orbit',camd)
bpy.context.collection.objects.link(cam)
s.camera=cam
camd.type='ORTHO'
for slug,height in [('ever-shield',2.60),('aloe-gel',3.12),('propolis',2.62)]:
 bpy.ops.import_scene.gltf(filepath=str(root/'3d'/(slug+'.glb')))
 meshes=list(bpy.context.selected_objects)
 camd.ortho_scale=height*1.16
 with tempfile.TemporaryDirectory() as tmp:
  stills={11:"front",24:"turn"}
  for idx in (stills if os.getenv("STILLS_ONLY") else range(25)):
   t=idx/24
   a=math.radians(-26+56*t)
   cam.location=(math.sin(a)*7,-math.cos(a)*7,height/2+(.85-1.25*t))
   aim(cam,height/2)
   s.render.filepath=str(Path(tmp)/f'{idx:02}.png')
   bpy.ops.render.render(write_still=True)
   if idx in stills:
    shutil.copyfile(s.render.filepath,root/"3d"/f"{slug}-{stills[idx]}.png")
   if idx==5:
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',s.render.filepath,'-c:v','libwebp','-quality','89',str(out/(slug+'-cover.webp'))],check=True)
  if not os.getenv('STILLS_ONLY'):
   subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','25','-i',str(Path(tmp)/'%02d.png'),'-vf','tile=5x5','-frames:v','1','-c:v','libwebp','-quality','81',str(out/(slug+'.webp'))],check=True)
 for o in meshes:bpy.data.objects.remove(o,do_unlink=True)

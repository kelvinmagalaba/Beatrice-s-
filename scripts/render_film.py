"""Render a small, genuine 3D product turn sequence from the illustrative GLB.
The browser scrubs these compact WebP frames rather than needing a mobile GPU.
"""
import bpy, math, sys
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[1]; OUT=Path('/tmp/beatrice-film'); OUT.mkdir(exist_ok=True)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(ROOT/'public/assets/3d/ever-shield.glb'))
scene=bpy.context.scene; scene.render.engine='CYCLES'; scene.cycles.samples=24; scene.cycles.use_denoising=False
scene.cycles.max_bounces=4; scene.cycles.diffuse_bounces=1;scene.cycles.glossy_bounces=2
scene.render.threads_mode='FIXED';scene.render.threads=6
scene.render.resolution_x=600;scene.render.resolution_y=760;scene.render.resolution_percentage=100
scene.render.film_transparent=True;scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.13,.17,.12,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.35
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast';scene.view_settings.exposure=-.35
def aim(o,point):o.rotation_euler=(Vector(point)-o.location).to_track_quat('-Z','Y').to_euler()
def light(name,pos,energy,color,size):
 d=bpy.data.lights.new(name,'AREA');d.energy=energy;d.color=color;d.shape='DISK';d.size=size
 o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);o.location=pos;aim(o,(0,0,1.35))
light('large softbox',(-3.4,-4.0,4.5),350,(1,.96,.86),3.8)
light('soft fill',(3,-4,2.6),85,(.96,.98,1),3.8)
light('rim',(2.2,2.8,4.5),420,(1,.99,.84),2.4)
camd=bpy.data.cameras.new('cinema');cam=bpy.data.objects.new('cinema',camd);bpy.context.collection.objects.link(cam);scene.camera=cam
camd.type='ORTHO';camd.ortho_scale=3.45
# Keep every angle legible; generous top and bottom composition for mobile.
for idx in range(15):
 t=idx/14; ang=math.radians(-16+37*t);cam.location=(math.sin(ang)*7,-math.cos(ang)*7,1.3+.47+.14*math.sin(t*math.pi));aim(cam,(0,0,1.31))
 scene.render.filepath=str(OUT/f'{idx:02}.png');bpy.ops.render.render(write_still=True)

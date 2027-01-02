"""Blender 4.3: blender -b -t 6 -P scripts/sculpt.py
Rebuild the three featured models from measured pack profiles and the local
front artwork. Section coordinates are in units relative to the pack height.
Run collection_turns.py next to bake the mobile cameras.
"""
import bpy
import math
from pathlib import Path

assets = Path(__file__).resolve().parents[1]/'public/assets'
bpy.ops.wm.read_factory_settings(use_empty=True)

def material(name, color, roughness, image=None):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    shader = nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*color, 1)
    shader.inputs['Roughness'].default_value = roughness
    if image:
        tex = nodes.new('ShaderNodeTexImage')
        tex.image = bpy.data.images.load(str(assets/'products'/(image+'.png')))
        mat.node_tree.links.new(tex.outputs['Color'], shader.inputs['Base Color'])
    return mat

ivory = material('Satin polymer', (.86,.86,.84), .38)
seam = material('Recess', (.48,.45,.39), .52)
gold = material('Amber HDPE', (.76,.51,.009), .32)
lid = material('Burgundy seal', (.32,.041,.018), .32)
trim = material('Cap shadow', (.15,.016,.006), .46)

def start(slug, height, y0, y1):
    global art, scale, top, bottom, name
    name,scale,top,bottom = slug,height,y0,y1
    art = material(slug+' print',(1,1,1), .43, slug)

# Rings from bottom to top. Vary the superellipse from a flattened tube or
# rounded rectangle to a cylindrical neck. Photo UVs stop at the side seams.
def lathe(label, profile, mat, power=1, print_width=0, knurl=0):
    n = knurl*4 if knurl else 80
    verts, faces, uvs, printed = [], [], [], []
    def signed(x,p):
        return math.copysign(abs(x)**p, x)
    for row,(z,x,y,*rest) in enumerate(profile):
        for i in range(n):
            t = 2*math.pi*i/n
            e = rest[0] if rest else power
            radius = 1.014 if knurl and i%4 in (1,2) and 0<row<len(profile)-1 else 1
            vx = x*signed(math.sin(t),e)*radius
            vy = -y*signed(math.cos(t),e)*radius
            verts.append((scale*vx,scale*vy,scale*z))
            uvs.append((.5+vx*(bottom-top),1-bottom+z*(bottom-top)))
            if row:
                a = (row-1)*n+i
                b = (row-1)*n+(i+1)%n
                faces.append((a,b,b+n,a+n))
                face_front = math.cos(t+math.pi/n) > 0 and max(abs(vx),abs(verts[b][0]/scale)) < print_width
                printed.append(face_front and (name != 'aloe-gel' or .085 <= z <= .702))
    faces += [tuple(reversed(range(n))),tuple(range(len(verts)-n,len(verts)))]
    mesh = bpy.data.meshes.new(label)
    mesh.from_pydata(verts,[],faces)
    mesh.materials.append(mat)
    if print_width: mesh.materials.append(art)
    uv = mesh.uv_layers.new(name='Front artwork')
    for face, ink in zip(mesh.polygons, printed+[False,False]):
        face.use_smooth = face.loop_total==4
        face.material_index = int(ink)
        for j in face.loop_indices:
            uv.data[j].uv = uvs[mesh.loops[j].vertex_index]
    obj = bpy.data.objects.new(label, mesh)
    bpy.context.collection.objects.link(obj)
    mesh.update()

def drum(label, z, height, r, mat, teeth=0):
    d = min(height*.18, .004)
    lathe(label,[(z,r-d,r-d),(z+d,r,r),(z+height-d,r,r),(z+height,r-d,r-d)],mat,knurl=teeth)

def export():
    bpy.ops.export_scene.gltf(filepath=str(assets/'3d'/(name+'.glb')),export_format='GLB',
                              export_yup=True,export_materials='EXPORT')
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)

start('aloe-gel',3.12,.027,.947)
lathe('Rounded shoulders',[
    (0,.248,.108),(.006,.279,.128),(.018,.296,.139),(.04,.305,.144),
    (.085,.309,.147),(.16,.31,.148),(.65,.31,.148),(.702,.308,.147),
    (.736,.304,.145),(.755,.299,.143),(.78,.288,.139),(.8,.274,.135,.57),
    (.826,.248,.132,.63),(.865,.192,.12,.74),(.894,.139,.111,.91),
    (.911,.112,.108,1),(.927,.106,.106,1)], gold,.48,.192)
drum('Neck',.92,.018,.108,gold)
drum('Tamper ring',.927,.012,.115,lid)
drum('Thread',.937,.006,.112,trim)
drum('Ribbed cap',.942,.058,.117,lid,88)
export()
start('ever-shield',2.60,.037,.966)
lathe('Oval base',[(0,.181,.089),(.006,.196,.102),(.019,.202,.108),
      (.06,.203,.11),(.665,.204,.115),(.717,.203,.114),(.721,.201,.112)],ivory,.62,.161)
lathe('Lid joint',[(.72,.2,.11),(.725,.2,.11)],seam,.62)
lathe('Domed cap',[(.724,.202,.114),(.727,.207,.117),(.746,.207,.118),(.892,.207,.118),
    (.923,.205,.117),(.954,.196,.112),(.976,.177,.1),(.99,.149,.085),
    (.997,.125,.07),(1,.077,.045)],ivory,.62)
export()
start('propolis',2.62,.019,.985)
drum('Flip top',0,.146,.106,ivory)
drum('Joint',.145,.005,.102,seam)
lathe('Tapered tube',[(.149,.107,.106),(.16,.109,.107),(.237,.11,.107),
    (.36,.116,.104),(.51,.128,.094),(.65,.14,.078),(.8,.155,.056),
    (.902,.165,.027),(.94,.169,.008)],ivory,.93,.168)
lathe('Crimped seal',[(.939,.169,.009),(.948,.171,.009),(.994,.171,.009),(1,.168,.006)],ivory,.3)
export()

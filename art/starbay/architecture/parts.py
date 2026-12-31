"""Run in Blender background with factory defaults. Rebuilds sibling assets."""
import bpy as b, math, pathlib, json
from math import pi, sin, cos, radians
from mathutils import Vector
out=pathlib.Path(__file__).resolve().parent
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=24
s.cycles.use_denoising=True
s.render.resolution_x=1800
s.render.resolution_y=760
s.render.resolution_percentage=100
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.world=b.data.worlds.new('Day')
s.world.color=(.66,.76,.92)
paint=b.data.materials.new('Paint')
paint.use_nodes=True
nodes=paint.node_tree.nodes
v=nodes.new('ShaderNodeVertexColor')
v.layer_name='Paint'
paint.node_tree.links.new(v.outputs[0],nodes.get('Principled BSDF').inputs[0])
cream='ffe8be'; dark='633628'; wood='ab5731'; gold='ffaf23'; teal='19817c'; mint='42b3a4'
red='df492e'; ivory='fff8df'; glass='ffba48'; stone='d49f78'; green='468044'
def finish(c,x,y,z,rot,bevel=0):
    o=b.context.object
    o.location=(x,y,z)
    o.rotation_euler=rot
    if bevel:
        m=o.modifiers.new('Soft edges','BEVEL')
        m.width=bevel
        m.segments=1
        b.ops.object.modifier_apply(modifier=m.name)
    o.data.materials.append(paint)
    a=o.data.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='CORNER')
    rgba=[k/255 for k in bytes.fromhex(c)]+[1]
    for p in a.data:p.color_srgb=rgba
    parts.append(o)
    return o
def box(c,x,y,z,w,d,h,angle=0,r=0,tilt=0):
    b.ops.mesh.primitive_cube_add(size=1)
    for p in b.context.object.data.vertices:
        p.co=Vector((p.co.x*w,p.co.y*d,p.co.z*h))
    return finish(c,x,y,z,(tilt,angle,0),r)
def cone(c,x,y,z,a,t,h,n=16,front=False):
    b.ops.mesh.primitive_cone_add(vertices=n,radius1=a,radius2=t,depth=h)
    return finish(c,x,y,z,(pi/2 if front else 0,0,pi/4 if n==4 else 0))
def dot(c,x,y,z,w,d,h,n=8):
    b.ops.mesh.primitive_uv_sphere_add(segments=n,ring_count=4,radius=1)
    o=finish(c,x,y,z,(0,0,0))
    o.scale=w,d,h
    for p in o.data.polygons:p.use_smooth=True
    return o
def star(x,y,z,r):
    vs=[(x,y-.025,z),(x,y+.01,z)]
    for i in range(10):
        a=i*pi/5
        u=r if i%2==0 else r*.48
        vs.append((x+u*sin(a),y,z+u*cos(a)))
    mesh=b.data.meshes.new('Star')
    mesh.from_pydata(vs,[],[(k,*([2+(i+1)%10,2+i] if k==0 else [2+i,2+(i+1)%10])) for k in range(2) for i in range(10)])
    o=b.data.objects.new('Star',mesh)
    s.collection.objects.link(o)
    b.context.view_layer.objects.active=o
    finish(gold,x,y,z,(0,0,0))
    o.location=(0,0,0)
def arch(x,y,z,w,h,door=False,flowers=False):
    for i,c in enumerate([wood,dark if door else glass]):
        a=w/2-i*.016
        box(c,x,y-i*.012,z+(h-w/2)/2,2*a,.03,h-w/2)
        cone(c,x,y-i*.012-.002,z+h-w/2,a,a,.03,12,True)
    box(wood,x,y-.032,z+h*.48,.012,.012,h*.94)
    if door:dot(gold,x+.024,y-.05,z+.107,.014,.014,.014)
    else:box(wood,x,y-.032,z+h*.56,w,.012,.014)
    if flowers:
        box(wood,x,y-.042,z,w+.024,.075,.052,0,.007)
        dot(green,x,y-.049,z+.034,w*.61,.049,.039)
        for j,col in enumerate(['ff6670',ivory,'ff8061']):
            dot(col,x+(j-1)*.047,y-.077,z+.05+.013*(j%2),.024,.024,.024,6)
def sides(y):
    for j in [-1,1]:
        first=len(parts)
        arch(0,-y,.13,.18,.24,False,True)
        for o in parts[first:]:
            o.location=(j*(-o.location.y),j*o.location.x,o.location.z)

            from mathutils import Matrix
            o.rotation_euler=(Matrix.Rotation(j*pi/2,3,'Z')@o.rotation_euler.to_matrix()).to_euler()
def awning(x,y,z,w,c):
    for i in range(9):
        a=x+(i-4)*w/9
        color=ivory if i%2 else c
        box(color,a,y,z,w/9,.18,.029,0,.004,.44)
        cone(color,a,y-.076,z-.045,w/18,w/18,.025,10,True)
def base(w,d):
    box(cream,0,0,.262,w,d,.49,0,.014)
    box(stone,0,0,.055,w+.038,d+.038,.11,0,.012)
    box(wood,0,0,.472,w+.06,d+.06,.05,0,.008)
    for j in [-1,1]:
        for k in [-1,1]:
            box(wood,j*w*.48,k*d*.48,.27,.054,.056,.38)
            box(stone,j*w*.48,k*d*.48,.076,.074,.076,.15,0,.009)
    sides(w/2)
    for j in [-1,1]:
        start=len(parts)
        arch(j*.17,-d/2,.16,.16,.21)
        for o in parts[start:]:
            o.location.y*=-1

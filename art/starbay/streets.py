"""Run in Blender with this file's path in __file__. No scene mutations."""
import bmesh, json, math
from mathutils import Matrix, Vector
from pathlib import Path

models = {}
def start(name):
    global mesh, palette, key
    mesh, palette, key = bmesh.new(), [], name

def finish():
    bmesh.ops.triangulate(mesh, faces=list(mesh.faces))
    mesh.verts.index_update()
    models[key] = [[round(q*10000) for v in mesh.verts for q in v.co],
                   [q for f in mesh.faces for q in (*[v.index for v in f.verts],palette[f.material_index])]]
    mesh.free()

def part(color, pos, size, bevel=0, taper=None, angle=0):
    b = bmesh.new()
    if taper is None:
        bmesh.ops.create_cube(b,size=1)
    else:
        bmesh.ops.create_cone(b,cap_ends=True,segments=10,radius1=.5,radius2=.5*taper,depth=1,
                              matrix=Matrix.Rotation(-math.pi/2,4,'X'))
    for v in b.verts:
        v.co = Vector([a*s for a,s in zip(v.co,size)])
    if bevel:
        bmesh.ops.bevel(b,geom=list(b.edges),offset=bevel,segments=1,affect='EDGES')
    verts = {v:mesh.verts.new(Matrix.Rotation(angle,3,'X') @ v.co + Vector(pos)) for v in b.verts}
    if color not in palette:
        palette.append(color)
    for face in b.faces:
        mesh.faces.new([verts[v] for v in face.verts]).material_index=palette.index(color)
    b.free()

iron, brass, timber = 0x294254,0xd9a352,0x924f30
start('Lantern')
for y,w,h,t,c in [(.024,.105,.048,.85,iron),(.064,.064,.043,.6,brass),(.21,.038,.28,.7,iron),
                  (.342,.074,.027,1.4,brass),(.474,.158,.064,.19,iron),(.517,.032,.035,.55,brass)]:
    part(c,(0,y,0),(w,h,w),taper=t)
for x in [-.034,.034]:
    for z in [-.034,.034]:
        part(iron,(x,.40,z),(.009,.098,.009))
finish()

start('Balcony')
part(timber,(0,0,0),(.36,.027,.105),.005)
for y in [.022,.091]:
    part(brass if y>.05 else iron,(0,y,.046),(.36,.014,.016),.003)
for i in range(-4,5):
    part(iron,(i*.042,.053,.046),(.009,.082,.009))
for d in [-1,1]:
    part(iron,(d*.169,.092,0),(.012,.013,.099))
    part(brass,(d*.169,.107,.046),(.024,.024,.024),.006)
finish()

start('Bench')
for z in [-.049,0,.049]:
    part(0xc8783f,(0,.10,z),(.39,.024,.044),.004)
for y in [.158,.215]:
    part(0xd68a4e,(0,y,-.066),(.39,.049,.019),.004)
for x in [-.145,.145]:
    for z in [-.05,.05]:
        part(iron,(x,.05,z),(.022,.10,.022))
    part(iron,(x,.157,-.08),(.021,.16,.02))
finish()

# Overlapping courses on a hipped roof, tinted per building at runtime.
start('Shingles')
for side in [-1,1]:
    for j in range(6):
        n=11-j
        for i in range(n):
            shade=[0xffffff,0xe6dbce,0xcac5c0,0xffeed4][(i*7+j*j+j*i)%4]
            if shade not in palette:
                palette.append(shade)
            corners=[]
            for row in [j,j+1]:
                r=.448-.235*row/6
                y=.071+.285*row/6
                for col in [i,i+1]:
                    u=2*(col+(.009 if col==i else -.009))/n-1
                    corners.append(mesh.verts.new((u*r,y,side*r)))
            face=mesh.faces.new([corners[k] for k in ([0,1,3,2] if side>0 else [1,0,2,3])])
            face.material_index=palette.index(shade)
            a,b=corners[:2]
            lip=mesh.faces.new([b,a,mesh.verts.new(a.co-Vector((0,.009,0))),mesh.verts.new(b.co-Vector((0,.009,0)))])
            lip.material_index=face.material_index
finish()

dest=Path(__file__).resolve().parents[2]/'city-streets.js'
dest.write_text('// Generated in Blender by art/starbay/streets.py. Coordinates in 1/10000 lot.\nwindow.StarbayStreets='+json.dumps(models,separators=(',',':'))+';\n')
print(dest, dest.stat().st_size)

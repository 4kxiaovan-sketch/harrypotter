"""Run in Blender with this file's path in __file__. No scene mutations."""
import bmesh, json, math
from mathutils import Matrix, Vector
from pathlib import Path

models = {}
def start(name):
    global mesh, palette, model_name
    mesh, palette, model_name = bmesh.new(), [], name

def finish():
    bmesh.ops.triangulate(mesh, faces=list(mesh.faces))
    mesh.verts.index_update()
    models[model_name] = [[round(q*10000) for v in mesh.verts for q in v.co],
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

# Each entry uses the same local coordinates as its existing building.
# Leave the central doorway clear, including at the ride gates.
import re
catalog=(Path(__file__).resolve().parents[2]/'city-rules.js').read_text()
for key,group,style,hexcolor in re.findall(r" add\('([a-z]+)','[^']+','[^']+',(\d+),\d+,\d+,'([a-z]+)',(0x[\da-f]+)",catalog):
    if key=='road':
        continue
    start('Front_'+key)
    color=int(hexcolor,16)
    ivory,glass,oak=0xffe7b1,0x5199ae,0x764734
    def cube(c,x,y,z,w,h,d,b=0):
        part(c,(x,y,z),(w,h,d),b)
    def drum(c,x,y,z,r,h,t=1):
        part(c,(x,y,z),(r,h,r),taper=t)
    if style=='shop':
        # Rooftop marquees and individual shop emblems.
        cube(oak,0,.738,.055,.41,.05,.22,.008)
        if key=='baker':
            for j in [-1,0,1]:
                part(0xe89842,(j*.091,.84,.06),(.084,.24,.09),.033,angle=.23)
                for y in [.83,.89]:
                    cube(ivory,j*.091,y,.112,.06,.012,.012)
        elif key=='cafe':
            drum(ivory,0,.77,0,.35,.034)
            drum(ivory,0,.862,0,.21,.158,1.21)
            drum(0x502f25,0,.944,0,.215,.008)
            for y in [.825,.908]:
                cube(ivory,.14,y,0,.098,.024,.034)
            cube(ivory,.181,.862,0,.024,.107,.034)
        elif key=='potion':
            drum(color,0,.835,0,.19,.156,1.3)
            drum(0x96ffbd,0,.96,0,.25,.10,.29)
            drum(glass,0,1.035,0,.079,.081)
            drum(brass,0,1.082,0,.107,.035)
        elif key=='cloth':
            drum(0xff8db4,0,.883,0,.209,.22)
            for y in [.77,1.004]:
                drum(timber,0,y,0,.274,.041)
            for i in range(5):
                drum(ivory,0,.8+.041*i,0,.215,.009)
        else:
            for j in range(-2,3):
                drum(0xf1ad45,j*.075,.84-.015*abs(j),0,.073,.162-.03*abs(j),.52)
        for a in [-1,1]:
            cube(brass,a*.334,.20,.435,.019,.34,.019)
            cube(oak,a*.225,.129,.39,.17,.081,.102,.008)
    elif style in ['home','hall','school','clinic','castle','port']:
        for a in [-1,1]:
            x=a*.119
            drum(ivory,x,.213,.377,.039,.31)
            for y in [.095,.348]:
                drum(brass,x,y,.377,.059,.039)
            cube(oak,x,.382,.388,.031,.034,.154)
        cube(color,0,.404,.39,.331,.046,.174,.008)
        cube(ivory,0,.428,.39,.333,.014,.18)
        for j in range(3):
            cube(0xf5d395,0,.054+.016*j,.471-.044*j,.32-.026*j,.026,.043)
        if key in ['college','library','school','castle','clock','hall','hospital']:
            for a in [-1,1]:
                x=a*.335
                cube(oak,x,.576,.31,.048,.317,.058)
                cube(brass,x,.718,.31,.068,.042,.068)
                if key in ['college','castle','clock']:
                    drum(color,x,.884,.1,.155,.36,.09)
                    drum(brass,x,1.074,.1,.034,.056)
        if key in ['library','school','college']:
            for i in range(5):
                cube([color,ivory,brass][i%3],(i-2)*.037,.598,.343,.034,.14-.017*(i%3),.044)
        if key in ['station','port']:
            for j in range(3):
                cube(timber,.21+j*.055,.143,.432,.049,.165,.063)
                cube(brass,.21+j*.055,.163,.432,.054,.021,.071)
    elif group=='5':
        for a in [-1,1]:
            drum(iron,.28*a,.27,.397,.067,.486)
            for y in [.088,.421,.539]:
                drum(brass,.28*a,y,.397,.114,.047)
            drum(color,.28*a,.622,.397,.144,.159,.035)
        cube(color,0,.479,.397,.58,.104,.06,.013)
        for j in range(-3,4):
            cube(ivory,j*.069,.48,.431,.031,.031,.023,.006)
    elif style in ['tower','water','watch','wind']:
        for i in range(10):
            x,z=.269*math.sin(i*.6283),.269*math.cos(i*.6283)
            drum(brass,x,.742 if style!='wind' else .22,z,.021,.118)
        if style!='wind':
            drum(brass,0,.795,0,.565,.022)
        cube(oak,0,.256,.268,.124,.196,.048,.01)
        cube(brass,.036,.233,.305,.02,.02,.025)
    elif style in ['grove','park','fountain','tram','farm','glass']:
        for a in [-1,1]:
            for i in range(3):
                x=a*(.18+i*.124)
                cube(iron,x,.141,.455,.021,.195,.024)
                drum(brass,x,.249,.455,.045,.052,.13)
            for y in [.098,.191]:
                cube(color,.304*a,y,.455,.292,.025,.028)
    else:
        for i in range(3):
            x=.173+i*.104
            drum(timber,x,.139,.412,.093,.169)
            for y in [.09,.18]:
                drum(iron,x,y,.412,.098,.019)
        if key=='mine':
            for a in [-1,1]:
                cube(oak,a*.135,.196,.354,.062,.32,.082)
            cube(timber,0,.347,.354,.381,.077,.092,.008)
            cube(iron,0,.181,.313,.226,.25,.012)
    finish()

dest=Path(__file__).resolve().parents[2]/'city-streets.js'
dest.write_text('// Generated in Blender by art/starbay/streets.py. Coordinates in 1/10000 lot.\nwindow.StarbayStreets='+json.dumps(models,separators=(',',':'))+';\n')
print(dest, dest.stat().st_size)

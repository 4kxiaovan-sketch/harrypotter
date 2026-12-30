"""Run in Blender. Bake the Starbay quay kit without modifying the open scene."""
import bmesh, json
from mathutils import Vector, Matrix
from pathlib import Path
from math import pi, sin, cos
out = {}
def start():
    global mesh, colors
    mesh=bmesh.new()
    colors=[]
def shape(rgb,center,scale,rotation=0,n=0,top=None):
    mat=Matrix.Translation(Vector(center)) @ Matrix.Rotation(rotation,4,'Z') @ Matrix.Diagonal((*scale,1))
    if n:
        result=bmesh.ops.create_cone(mesh,cap_ends=True,segments=n,radius1=1,radius2=top if top is not None else 1,depth=1,matrix=mat)
    else:
        result=bmesh.ops.create_cube(mesh,size=1,matrix=mat)
    for v in result['verts']:
        for f in v.link_faces:f.material_index=len(colors)
    colors.append(rgb)
def save(key):
    bmesh.ops.triangulate(mesh,faces=list(mesh.faces))
    mesh.verts.index_update()
    mesh.normal_update()
    points=[round(x*10000) for v in mesh.verts for x in v.co]
    faces=[]
    for f in mesh.faces:
        # Small under-eave and footing tint, in addition to real-time shadows.
        shade=.84 if f.normal.y<-.5 or f.calc_center_median().y<.062 else 1
        c=colors[f.material_index]
        faces.extend([v.index for v in f.verts]+[sum(round(((c>>k)&255)*shade)<<k for k in (16,8,0))])
    out[key]=[points,faces]
    mesh.free()
ink,oak,brass,ivory,teal,red=0x382b34,0x70402c,0xdbaa55,0xffe6b2,0x23676b,0xa54832
def tower(color,height,r,base,ratio=1,n=12):
    # Transform the cone's Z axis onto Three's up axis.
    count=len(mesh.verts)
    shape(color,(0,0,0),(r,r,height),0,n,ratio)
    for v in list(mesh.verts)[count:]:
        a,b,c=v.co
        v.co=(a,c+base+height/2,-b)
start()
tower(ink,.045,.232,0,n=8)
tower(ivory,.39,.197,.045,.89,8)
for i in range(8):
    t=pi*i/4
    shape(oak,(.18*cos(t),.24,.18*sin(t)),(.025,.4,.025))
for y in [.08,.4,.45]:tower(brass,.024,.21,y,n=8)
for a in range(4):
    rot=Matrix.Rotation(pi*a/2,3,'Y')
    count=len(mesh.verts)
    for r,z,c in [(.142,.18,ink),(.129,.19,brass),(.116,.20,ivory)]:
        shape(c,(0,.24,z),(r,r,.014),0,20)
    for k in range(12):
        t=pi*k/6
        shape(ink,(sin(t)*.097,.24+cos(t)*.097,.211),(.009,.02,.009),-t)
    for v in list(mesh.verts)[count:]:v.co=rot@v.co
tower(teal,.09,.259,.46,.66)
tower(ink,.028,.178,.55)
for i in range(6):
    t=pi*i/3
    shape(oak,(.124*cos(t),.65,.124*sin(t)),(.022,.17,.022))
tower(brass,.09,.074,.584,.48)
tower(teal,.16,.19,.72,.16)
tower(brass,.095,.025,.88,0)
for j in range(12):
    a=j*pi/6
    shape(ink,(.159*cos(a),.59,.159*sin(a)),(.014,.099,.014))

save('Belfry')
start()
tower(0x786655,.115,.39,0,.94)
tower(0xecd2a1,.75,.354,.115,.72)
for i in range(12):
    t=i*pi/6
    for j in [0,1]:
        radius=.338-.052*j
        shape(ink,(cos(t)*radius,.25+j*.4,radius*sin(t)),(.078,.121,.078))
        shape(0x99b6aa,(cos(t)*(radius+.006),.25+j*.4,(radius+.006)*sin(t)),(.079,.087,.079))
for y in [.38,.414,.82]:tower(oak,.024,.394 if y<.8 else .326,y)
tower(red,.29,.368,.858,.28)
tower(brass,.07,.084,1.15,.2)
shape(oak,(0,.188,.347),(.15,.28,.055))
save('HarborMill')
start()
shape(ink,(0,0,0),(.091,.091,.11),0,14)
shape(brass,(0,0,.064),(.057,.057,.039),0,12)
for k in range(4):
    a=k*pi/2+.26
    for x,y,w,h,c in [(0,.32,.031,.657,oak),(.078,.412,.14,.43,ivory),(.151,.418,.018,.458,oak)]+[(.077,.21+j*.082,.168,.012,oak) for j in range(6)]:
        shape(c,(x*cos(a)-y*sin(a),y*cos(a)+x*sin(a),.018 if c==oak else 0),(w,h,.022),a)
save('MillSails')
start()
for d in [-1,1]:
    for z in [-.31,.31]:
        shape(oak,(.338*d,.225,z),(.032,.33,.055))
        shape(ink,(.338*d,.092,z),(.055,.071,.067))
    for t in [-1,1]:
        shape(oak,(d*.355,.235,.162*t),(.039,.021,.367),t*.72)
    shape(oak,(d*.355,.38,0),(.049,.036,.692))
    shape(ink,(d*.36,.081,0),(.045,.043,.69))
    for j in range(5):shape(0x937e6b if j%2 else 0xac9581,(d*.366,.048,.134*(j-2)),(.053,.057,.129))
for j in range(3):shape(oak,(0,.022*j+.017,.478-j*.044),(.26-.02*j,.023,.082))
save('GableFrame')
start()
for k in range(9):
    w=.12*(1-(k-4)**2/21)
    shape(oak,(k*.085-.34,0,0),(.087,.045,2*w))
    for d in [-1,1]:
        shape(teal,(k*.085-.34,.042,d*w),(.098,.09,.023))
        shape(brass,(k*.085-.34,.092,d*w),(.099,.014,.027))
    if k in [2,4,6]:shape(0xcd8a4c,(k*.085-.34,.065,0),(.058,.018,w*2))
save('Skiff')
# Architectural modules use +Z for the street front and Y for height.
def beam(c,a,b,w,d=None):
    a,b=Vector(a),Vector(b)
    count=len(mesh.verts)
    shape(c,(0,0,0),(w,(a-b).length,d or w))
    turn=Vector((0,1,0)).rotation_difference(b-a)
    for v in list(mesh.verts)[count:]:v.co=turn@v.co+(a+b)*.5

def stone(c,p,s):
    result=bmesh.ops.create_icosphere(mesh,subdivisions=1,radius=1,matrix=Matrix.Translation(Vector(p)) @ Matrix.Diagonal((*s,1)))
    for v in result['verts']:
        for f in v.link_faces:f.material_index=len(colors)
    colors.append(c)

# Timber lintels, inset panes, brass shutter catches and a window box.
start()
shape(ink,(0,0,0),(.155,.18,.027))
shape(0x416073,(0,0,.014),(.134,.153,.006))
for d in (-1,1):
    shape(oak,(d*.091,0,.01),(.034,.175,.021))
    for i in range(7):shape(teal,(d*.091,.069-i*.023,.025),(.03,.017,.011),-.02*d)
    shape(brass,(d*.103,-.008,.034),(.009,.022,.008))
    shape(ivory,(d*.068,0,.02),(.009,.159,.01))
    shape(ivory,(0,d*.079,.02),(.147,.01,.01))
shape(ivory,(0,0,.02),(.006,.157,.009))
shape(ivory,(0,.018,.02),(.14,.006,.009))
shape(oak,(0,.099,0),(.201,.018,.07))
shape(oak,(0,-.096,.03),(.185,.034,.056))
for k in range(7):
    stone(0x426635 if k%2 else 0x679343,((k-3)*.024,-.067,.049),(.025,.026,.025))
    stone([0xffda87,0xf59686,0xfff3e4][k%3],((k-3)*.024,-.051+.012*cos(k*4),.058),(.013,.013,.013))
save('FlowerBay')
start()
for j in range(4):
    shape(0x998371,(0,.008+j*.016,.1-j*.03),(.285-j*.022,.016,.063))
shape(ink,(0,.183,0),(.192,.263,.038))
for j in range(7):
    shape([0x24555b,0x26646a,0x1d4a53][j%3],((j-3)*.022,.175,.023),(.021,.243,.012))
for d in [-1,1]:
    shape(oak,(d*.092,.182,.02),(.019,.265,.04))
    shape(brass,(d*.092,.077,.021),(.027,.053,.046))
    beam(oak,(0,.393,.055),(d*.138,.297,.055),.024,.125)
    beam(teal,(0,.41,.055),(d*.15,.309,.055),.017,.146)
    shape(ink,(d*.126,.234,.053),(.034,.067,.036))
    shape(brass,(d*.126,.275,.053),(.045,.015,.047))
shape(brass,(0,.168,.034),(.089,.016,.011))
shape(ink,(0,.168,.04),(.072,.008,.005))
stone(brass,(.055,.133,.044),(.013,.013,.013))
for j in range(13):
    a=j*pi/12
    shape(oak,(.093*cos(a),.276+.079*sin(a),.028),(.017,.026,.036),a)
shape(brass,(0,.269,.031),(.034,.034,.008),0,12)
save('Portico')
# Half roof, laid in staggered courses with a flared lower rim.
start()
for j in range(8):
    x=.029+j*.058
    y=.347-.83*x+.188*x*x
    slope=-.83+.376*x
    shape(0x6b392c,(x,y-.012,0),(.083,.034,.839),slope)
    for k in range(11):
        z=(k-5)*.074+.013*(-1)**j
        c=[0xe4c4a6,0xffebd6,0xeed1b7,0xffdac4][(j*7+k*13+j*k)%4]
        shape(c,(x,y+.008,z),(.084,.016,.072),slope+.092)
    for d in [-1,1]:
        shape(0x76422c,(x,y-.013,.43*d),(.082,.039,.03),slope)
shape(0x985238,(0,.348,0),(.028,.028,.884),0,10)
save('Ridge')
start()
for i in range(16):
    a=i*pi/8
    def ringpt(r,h):return (r*cos(a),h,r*sin(a))
    shape(0x965936,ringpt(.364,.388),(.19,.032,.18),0)
    beam(oak,ringpt(.29,.194),ringpt(.416,.38),.025)
    beam(ink,ringpt(.424,.403),ringpt(.424,.536),.021)
    b=a+pi/8
    for h in [.448,.533]:
        beam(oak,ringpt(.424,h),(.424*cos(b),h,.424*sin(b)),.016)
    stone(brass,ringpt(.424,.552),(.016,.017,.016))
save('MillGallery')
start()
for j in range(4):
    beam(0x55392b,(.045*cos(j*1.7),.19,.043*sin(j*1.7)),(.17*cos(j*1.7),.012,.16*sin(j*1.7)),.049)
for j in range(3):
    beam(0x62402c,(.026*sin(j*3),j*.17,0),(.026*sin((j+1)*3),(j+1)*.17,0),.107-j*.018)
for j in range(9):
    t=j*2.4
    a=(.17*sin(t),.53+.064*sin(3*t),.17*cos(t))
    beam(oak,(0,.34,0),a,.042)
    for d in [-1,1]:
        beam(oak,a,(.32*sin(t+.33*d),.718+.087*d+.06*cos(t),.32*cos(t+.33*d)),.024)
save('OldTrunk')
start()
for d in [-1,1]:
    for j in range(6):
        shape([0x8a7768,0x918476,0xb4a18b][j%3],((j-2.5)*.131,.046,d*.324),(.128,.081,.045))
        shape([0x8a7768,0x918476,0xb4a18b][j%3],(d*.374,.046,(j-2.5)*.102),(.046,.081,.1))
    for k in [-1,1]:
        shape(oak,(d*.354,.218,k*.3),(.038,.318,.044))
        beam(oak,(d*.352,.356,k*.268),(d*.352,.137,k*.019),.022)
    shape(oak,(d*.355,.376,0),(.049,.035,.676))
    shape(oak,(0,.376,d*.316),(.773,.035,.045))
save('Masonry')
Path(__file__).resolve().parents[1].joinpath('city-harbor.js').write_text('// Generated with tools/bake-bay.py\nwindow.BayHarbor='+json.dumps(out,separators=(',',':'))+';\n')
print({k:len(a[1])//4 for k,a in out.items()})

"""Blender 4/5. Bake radial sections, local Y up. Leaves the open scene untouched."""
import bpy, json
from math import pi, sin, cos, sqrt
from mathutils import Matrix, Vector
from pathlib import Path
out={}
verts=[]; faces=[]; colors=[]
def solid(points,polys,c):
    base=len(verts)
    verts.extend(points)
    for f in polys:
        faces.append([base+i for i in f]);colors.append(c)
def save(name):
    m=bpy.data.meshes.new('Starbay bake')
    try:
        m.from_pydata(verts,[],faces)
        m.update()
        m.calc_loop_triangles()
        tris=[]
        for t in m.loop_triangles:
            c=colors[t.polygon_index]
            shade=.75 if t.normal.y<-.45 else 1
            tris.extend([*t.vertices,sum(round((c>>k&255)*shade)<<k for k in (16,8,0))])
        out[name]=[[round(v*10000) for p in m.vertices for v in p.co],tris]
    finally:
        bpy.data.meshes.remove(m)
        verts.clear();faces.clear();colors.clear()
def loft(c,a,b):
    n=len(a)
    solid(a+b,[list(reversed(range(n))),list(range(n,2*n))]+[[j,(j+1)%n,(j+1)%n+n,j+n] for j in range(n)],c)
def rect(x,y,z,w,d):
    return [(x+i*w/2,y,z+j*d/2) for i,j in [(-1,1),(1,1),(1,-1),(-1,-1)]]
def block(c,x,y,z,w,h,d,ratio=1):
    loft(c,rect(x,y-h/2,z,w,d),rect(x,y+h/2,z,w*ratio,d*ratio))
def rod(c,a,b,w,d=None):
    p,q=Vector(a),Vector(b)
    rot=Vector((0,1,0)).rotation_difference(q-p)
    side=[rot@Vector(v) for v in rect(0,0,0,w,d or w)]
    loft(c,[p+v for v in side],[q+v for v in side])
def ring(c,y,r,h,top=None,n=32,x=0,z=0):
    def pts(u,v):
        return [(x+v*sin(i*2*pi/n),u,z+v*cos(i*2*pi/n)) for i in range(n)]
    loft(c,pts(y,r),pts(y+h,r if top is None else top))
def arch(c,x,y,z,r,w,d,n=16):
    for j in range(n):
        def section(t):
            return [(x+u*cos(t),y+u*sin(t),z+v) for u,v in [(r,-d/2),(r+w,-d/2),(r+w,d/2),(r,d/2)]]
        loft(c,section(pi*j/n),section(pi*(j+1)/n))
def band(c,y,z,w,h,d):block(c,0,y,z,w,h,d)
bronze=0x90552f; gold=0xe7ac51; cream=0xffebc4; stone=0xd6b593; dark=0x253d48
jade=0x247270; copper=0x338481; ink=0x422d36; red=0xb7402e; blue=0x27538a
# A quarter of the tower: one box truss and a face of each viewing platform.
def leg(y):
    return .105+1.27*(1-y/4.85)**3.13,.048+.34*(1-y/4.85)**2.8
def corner(y,i,j):
    a,w=leg(y);return a+i*w,y,a+j*w
ys=[0,.27,.54,.81,1.08,1.35,1.63,1.91,2.19,2.47,2.77,3.07,3.39,3.71,4.04,4.37,4.7]
for k,(l,h) in enumerate(zip(ys,ys[1:])):
    a,w=leg(l)
    for i in [-1,1]:
        for j in [-1,1]:
            rod(jade if j*i<0 else dark,corner(l,i,j),corner(h,i,j),.026+.072*w)
        for fn in [lambda t,s:corner(t,s,1),lambda t,s:corner(t,1,s)]:
            rod(bronze if k%3 else gold,fn(l,i),fn(h,-i),.015+.028*w)
    block(0x285356,a,l,a,2*w+.04,.038,2*w+.04)
    if k>=8:
        for i in [-1,1]:
            rod(jade,corner(l,i,1),(-corner(h,i,1)[0],h,leg(h)[0]+leg(h)[1]),.019)
        band(dark,l,a+w,2*a,.028,.022)
block(stone,1.36,.11,1.36,.96,.21,.96,.83)
block(cream,1.36,.23,1.36,.84,.06,.84)
# Curved lattice portals merge into the sloping legs.
def arc(t,y):
    return t,.49+.76*(1-(t/1.12)**2)**.68,leg(.49+.76*(1-(t/1.12)**2)**.68)[0]+leg(.49+.76*(1-(t/1.12)**2)**.68)[1]+y
for j in range(24):
    l=(j-12)*.09;h=l+.09
    rod(dark,arc(l,0),arc(h,0),.067)
    rod(gold,arc(l,.045),arc(h,.045),.019)
    rod(jade,arc(l,0),(l*.76,1.35,.79),.021)
for y,r in [(1.35,.86),(2.47,.395),(4.7,.235)]:
    band(dark,y,r,2*r,.114,.116)
    band(gold,y-.045,r+.06,2*r+.09,.022,.019)
    band(copper,y+.069,r,2*r+.08,.038,.14)
    band(cream,y+.167,r,2*r,.022,.023)
    for j in range(-6,7):
        block(bronze,r*j/6,y+.129,r,.015,.105,.022)
band(jade,4.87,.15,.32,.165,.055)
band(gold,4.96,.17,.35,.035,.055)
rod(dark,(.16,4.97,.16),(.023,5.2,.023),.041)
# Riveted fascia and repeated cross-braces below each gallery.
for y,r,n in [(1.35,.86,16),(2.47,.395,10)]:
    for i in range(n):
        a=-r+i*2*r/n;b=a+2*r/n
        rod(gold,(a,y-.039,r+.066),(b,y+.042,r+.066),.013)
        rod(bronze,(b,y-.039,r+.066),(a,y+.042,r+.066),.013)
        block(cream,a,y+.063,r+.076,.019,.021,.02)
for i in range(4):
    y=.05+i*.055
    block(0xc5996c,1.36,y,1.36,.955-.032*i,.012,.955-.032*i)
for y in [1.55,1.81,2.08]:
    a,w=leg(y)
    band(jade,y,a+w,a*2,.031,.032)
    for i in [-1,1]:
        rod(bronze,(i*a,y,a+w),(0,y+.26,leg(y+.26)[0]+leg(y+.26)[1]),.019)
save('iron')
for y,r in [(1.35,.86),(2.47,.395),(4.7,.235)]:
    band(dark,y,0,r*2,.075,r*2)
ring(gold,5.17,.036,.47,.009,10)
ring(cream,5.3,.082,.105,.003,8)
ring(gold,5.2,.005,.10,.082,8)
save('spire')
# Pisa: stacked marble arcades around an inset drum.
ring(stone,0,.788,.095,.764)
for i in range(9):
    ring(cream if i%2 else stone,.1+i*.04,.681,.04)
ring(stone,.46,.704,.045)
for j in range(6):
    y=.505+j*.293
    ring(0xab8769,y,.488,.293)
    ring(cream,y,.674,.032)
    ring(stone,y+.03,.651,.023)
    ring(cream,y+.25,.666,.045)
ring(cream,2.26,.405,.298)
ring(stone,2.55,.46,.051)
ring(cream,2.6,.45,.033)
ring(copper,2.63,.395,.094,.19)
ring(gold,2.72,.028,.14)
save('pisa')
for j in range(8):
    y=.505+(j-1)*.293 if j else .11
    r=.595 if 0<j<7 else .68 if j==0 else .397
    h=.158 if j else .214
    w=r*.176
    block(0x624844 if j else dark,0,y+h*.59,r-.016,w*.95,h*1.31,.03)
    block(cream,-w,y+h*.5,r,.042,h,.044)
    block(cream,-w,y+h,r,.069,.037,.07)
    arch(cream,0,y+h,r,w-.024,.034,.061,8)
    if j==0:block(bronze,0,y+.10,r+.01,.067,.067,.019)
save('arcade')
# Westminster clock: layered stonework, lancets, copper spire.
for y,r,h,t,c in [(0,.55,.15,.86,stone),(.15,.45,2.12,1,0xcf975c),(2.27,.51,.13,1,bronze),(2.4,.47,.98,1,stone),(3.38,.54,.096,1,bronze),(3.48,.49,.59,.48,jade),(4.07,.261,.294,1,dark),(4.36,.312,.70,.04,copper)]:
    block(c,0,y+h/2,0,2*r,h,2*r,t)
ring(gold,5.02,.028,.24,.004,8)
save('ben')
for j in range(3):
    y=.22+j*.68
    for x in [-.238,-.08,.08,.238]:
        block(dark,x,y+.289,.454,.097,.449,.03)
        block(cream,x,y+.29,.478,.016,.452,.025)
        arch(cream,x,y+.515,.47,.049,.022,.054,6)
    band(stone,y,.464,.84,.055,.064)
for i in [-1,1]:
    x=i*.408
    block(cream,x,1.78,.419,.113,3.36,.121)
    block(gold,x,3.49,.419,.142,.098,.144)
    block(jade,x,3.77,.419,.127,.476,.13,.06)
    rod(gold,(i*.49,3.48,.49),(i*.23,4.07,.23),.027)
for i in range(-2,3):block(gold,i*.099,4.214,.26,.023,.29,.026)
for i in range(32):
    def pt(t,r):return (sin(t)*r,2.89+cos(t)*r,.503)
    a=i*pi/16;b=a+pi/16
    for r,w,c in [(.386,.062,dark),(.425,.023,gold),(.334,.021,bronze)]:
        rod(c,pt(a,r),pt(b,r),w,.04)
for i in range(12):
    a=i*pi/6
    rod(ink,pt(a,.255),pt(a,.33),.026,.044)
for j in range(-5,6):block(gold,j*.085,3.43,.546,.037,.056,.039)
# Folded copper roof seams, dormers and buttress capitals.
for y,h,r,u in [(3.48,.59,.49,.236),(4.36,.70,.312,.015)]:
    for j in range(1,7):
        t=j/7
        band(0x1f5757,y+h*t,r+(u-r)*t,2*(r+(u-r)*t),.014,.019)
    for k in [-1,-.5,0,.5,1]:
        rod(0x529789,(k*r,y,r),(k*u,y+h,u),.016)
for j in range(-1,2):
    x=j*.195
    block(bronze,x,3.65,.435,.143,.167,.094)
    block(dark,x,3.65,.49,.082,.127,.013)
    block(gold,x,3.779,.443,.169,.108,.138,.025)
for i in [-1,1]:
    for y in [.236,.868,1.55,2.26,2.4,3.354]:
        block(bronze,i*.408,y,.434,.149,.04,.157)
save('dial')
# Paris: masonry voussoirs, sculpted medallions and an open barrel vault.
for s in [-1,1]:
    x=s*.92
    block(stone,x,.968,0,.70,1.89,1.184)
    block(cream,x,.123,0,.826,.211,1.29)
    block(cream,x,1.072,0,.798,.101,1.28)
    for d in [-1,1]:
        for j in range(9):
            block(0xe6c7a0 if j%2 else 0xefd3ad,x,.265+j*.089,d*.599,.647,.082,.041)
        for i in [-1,1]:
            block(cream,x+i*.282,.622,d*.63,.064,.79,.075)
            block(cream,x+i*.282,1.46,d*.63,.064,.66,.075)
        block(bronze,x,.344,d*.657,.416,.137,.149)
        for j in [-1,0,1]:
            h=.42 if j==0 else .279
            block(cream,x+j*.112,.42+h/2,d*.68,.151,h,.132,.49)
            block(0xffdfaa,x+j*.112,.47+h,d*.68,.081,.1,.09)
            rod(stone,(x,.623,d*.691),(x+j*.209,.849,d*.691),.068)
        for j in range(4):
            block(cream,x,1.224+j*.148,d*.636,.331,.045,.058)
arch(stone,0,1.093,0,.57,.18,1.193,24)
for j in range(-12,13):
    x=j*.047
    low=1.093+sqrt(.67**2-x*x)
    block(stone,x,(low+1.91)/2,0,.049,1.91-low,1.19)
for d in [-1,1]:
    arch(cream,0,1.093,d*.607,.565,.091,.094,24)
    block(gold,0,1.741,d*.652,.137,.221,.116,.72)
    for j in range(-14,15):block(cream,j*.084,1.914,d*.637,.051,.106,.064)
    for j in range(-9,10):block(0xebc594,j*.129,2.128,d*.631,.11,.127,.051)
for y,w,h,c in [(1.84,2.63,.082,bronze),(1.994,2.737,.094,cream),(2.13,2.581,.183,stone),(2.25,2.694,.061,cream)]:
    block(c,0,y,0,w,h,1.33 if c==cream else 1.238)
# Side portals and cut-stone courses. Rotate the relief into each narrow face.
for side in [-1,1]:
    start=len(verts)
    for k in range(13):
        block(0xead0ac if k%2 else 0xdfc099,0,.274+k*.118,1.273,1.167,.109,.022)
    block(0x987357,0,.566,1.292,.618,.692,.018)
    for j in range(-10,11):
        z=j*.029
        block(0x987357,z,.908,1.293,.034,2*sqrt(.31**2-z*z),.02)
    arch(cream,0,.91,1.324,.306,.082,.089,18)
    for i in [-1,1]:
        block(cream,i*.347,.574,1.318,.084,.713,.093)
        block(cream,i*.347,.937,1.328,.126,.062,.122)
        block(cream,i*.522,.97,1.311,.052,1.544,.059)
    for j in range(-3,4):
        block(bronze,j*.079,.536,1.313,.014,.617,.035)
    block(cream,0,1.549,1.301,.688,.219,.053)
    for i in range(3):block(0xab8364,0,1.49+i*.062,1.337,.42,.014,.014)
    for j in range(start,len(verts)):
        a,b,c=verts[j];verts[j]=(side*c,b,-side*a)
for j in range(-8,9):
    for d in [-1,1]:
        block(0xc9a27a,j*.15,2.113,d*.65,.131,.136,.028)
        block(cream,j*.15,2.113,d*.669,.083,.087,.018)
for i in [-1,1]:
    for j in range(-5,6):
        block(bronze,j*.21,2.326,i*.555,.022,.101,.022)
    band(bronze,2.378,i*.555,2.127,.021,.023)
    block(bronze,i*1.05,2.378,0,.023,.021,1.115)
save('arc')
# Hall of Prayer: concentric terraces, vermilion hall and three glazed roofs.
for j in range(3):
    y=j*.159;r=1.63-.184*j
    ring(0xdecdb5,y,r,.117,r-.022,48)
    ring(cream,y+.117,r,.042,n=48)
ring(red,.478,.91,1.073,n=32)
for y,r,h in [(1.37,1.247,.59),(1.986,.926,.49),(2.493,.696,.588)]:
    ring(red,y-.17,r*.72,.28,n=32)
    for i in range(7):
        t=i/7
        ring(blue if i%2 else 0x285e89,y+h*t,r*(1-.77*t**.68),h/7,r*(1-.77*((i+1)/7)**.68),48)
    ring(0x163e60,y-.047,r,.055,n=48)
    ring(gold,y-.069,r*.99,.024,n=48)
    ring(jade,y-.119,r*.903,.052,n=48)
ring(bronze,3.068,.185,.069,.65*.185)
ring(gold,3.137,.077,.109,.145)
ring(gold,3.246,.145,.138,.008)
save('heaven')
for j in range(3):
    y=j*.159+.159;r=1.57-.184*j
    block(cream,0,y+.076,r,.046,.182,.054)
    rod(cream,(0,y+.12,r),(sin(pi/16)*r,y+.12,cos(pi/16)*r),.029)
    block(cream,0,y+.184,r,.055,.063,.055,.45)
block(red,.091,.912,.905,.069,.864,.071)
block(0x583133,0,.913,.916,.116,.684,.025)
for j in range(5):block(gold,0,.741+.096*j,.94,.123,.015,.025)
block(copper,0,1.216,.955,.183,.095,.107)
for y,r,h in [(1.37,1.247,.59),(1.986,.926,.49),(2.493,.696,.588)]:
    block(red,0,y-.117,r*.775,.084,.141,r*.236)
    block(gold,0,y-.132,r*.881,.064,.037,.049)
    for j in range(4):
        def roof(t):return (0,y+t*h+.012,r*(1-.77*t**.68))
        rod(0x4987ac,roof(j/4),roof((j+1)/4),.026)
save('tiles')
path=Path(__file__).resolve().parents[1]/'city-wonders.js'
path.write_text('// Generated by tools/bake-wonders.py\nwindow.BayWonders='+json.dumps(out,separators=(',',':'))+';\n')
print({k:len(v[1])//4 for k,v in out.items()})

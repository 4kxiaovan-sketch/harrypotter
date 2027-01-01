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
    return result["verts"]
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
    vertices=shape(color,(0,0,0),(r,r,height),0,n,ratio)
    for v in vertices:
        a,b,c=v.co
        v.co=(a,c+base+height/2,-b)
    return vertices
start()
tower(ink,.045,.232,0,n=8)
tower(ivory,.39,.197,.045,.89,8)
for i in range(8):
    t=pi*i/4
    shape(oak,(.18*cos(t),.24,.18*sin(t)),(.025,.4,.025))
for y in [.08,.4,.45]:tower(brass,.024,.21,y,n=8)
for a in range(4):
    rot=Matrix.Rotation(pi*a/2,3,'Y')
    vertices=[]
    for r,z,c in [(.142,.18,ink),(.129,.19,brass),(.116,.20,ivory)]:
        vertices.extend(shape(c,(0,.24,z),(r,r,.014),0,20))
    for k in range(12):
        t=pi*k/6
        vertices.extend(shape(ink,(sin(t)*.097,.24+cos(t)*.097,.211),(.009,.02,.009),-t))
    for v in vertices:v.co=rot@v.co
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
    vertices=shape(c,(0,0,0),(w,(a-b).length,d or w))
    turn=Vector((0,1,0)).rotation_difference(b-a)
    for v in vertices:v.co=turn@v.co+(a+b)*.5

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
# Starbay 2.0. Local up is Y and the facade faces positive Z.
def ring(c,y,r,width,n=20):
    for j in range(n):
        a,b=j*2*pi/n,(j+1)*2*pi/n
        beam(c,(r*sin(a),y,r*cos(a)),(r*sin(b),y,r*cos(b)),width)
def pipe(c,x,z,y,h,r):
    vertices=tower(c,h,r,y,n=8)
    for v in vertices:v.co+=Vector((x,0,z))
start()
for y,r,c in [(0,.348,0x927565),(.05,.33,ivory),(.675,.343,teal),(.712,.34,brass)]:
    tower(c,.05,r,y,n=20)
for i in range(6):
    a=i*pi/3
    def leg(k,y):
        r=.318-.088*y
        return r*sin(k),y,r*cos(k)
    beam(teal,leg(a,.09),leg(a,.7),.037)
    for y in [.095,.38]:
        beam(0x4a7879,leg(a,y),leg(a+pi/3,y+.29),.016)
        beam(0x4a7879,leg(a+pi/3,y),leg(a,y+.29),.016)
    pipe(brass,.322*sin(a),.322*cos(a),.75,.116,.009)
ring(teal,.38,.288,.025,6)
ring(brass,.866,.323,.013)
pipe(0x925534,0,0,.084,.65,.067)
for y in [.13,.57]:tower(brass,.026,.078,y)
tower(0x64b6b0,.403,.273,.75,n=24)
for y in [.757,.858,1.05,1.147]:tower(0x285968,.021,.282,y,n=24)
for i in range(16):
    a=i*pi/8
    pipe(0x88c6bb,.272*sin(a),.272*cos(a),.88,.16,.006)
for x in [-.048,.048]:pipe(ink,x,.356,.061,.94,.01)
for j in range(12):shape(brass,(0,.104+j*.077,.356),(.107,.011,.015))
for y in [.22,.612,.94]:beam(teal,(0,y,.354),(0,y,.243),.018)
tower(teal,.164,.327,1.157,.16,24)
tower(brass,.019,.328,1.16,n=24)
tower(brass,.216,.012,1.32,n=8)
shape(brass,(0,1.463,0),(.22,.012,.012))
shape(red,(.093,1.465,0),(.063,.075,.019),pi/4)
save('Cistern')
start()
for y,r,h,c in [(0,.361,.09,0x977763),(.08,.337,.073,ivory),(.145,.314,.047,teal),(.604,.265,.073,teal),(.67,.29,.049,brass)]:
    tower(c,h,r,y,n=12)
tower(0x44849a,.439,.24,.17,.83,12)
for j in range(8):
    a=j*pi/4
    x,z=.259*sin(a),.259*cos(a)
    beam(ivory,(x,.19,z),(.83*x,.611,.83*z),.049)
    pipe(brass,x,z,.71,.135,.013)
    stone(0x7ddded,(x,.858,z),(.028,.051,.028))
ring(brass,.788,.262,.013,16)
save('Orrery')
start()
ring(brass,0,.335,.017,32)
for i in range(12):
    a=i*pi/6
    shape(ivory,(.335*sin(a),0,.335*cos(a)),(.044,.044,.023),pi/4)
save('Orbit')
start()
# Ribbed station arcade. Glazing uses a separate transparent batch.
for side in [-1,1]:
    for z in [-.31,.26]:
        x=side*.391
        pipe(teal,x,z,.10,.48,.021)
        pipe(brass,x,z,.125,.092,.032)
        beam(teal,(x,.399,z),(side*.265,.642,z),.019)
        beam(brass,(x,.39,z),(x,.562,z*.46),.015)
    for i in range(16):
        def roof(k):return .392*cos(pi*k/16),.559+.212*sin(pi*k/16),.313*side-.025
        beam(teal,roof(i),roof(i+1),.027)
        if i%4==0:
            x,y,z=roof(i)
            shape(brass,(x,y,-.025),(.021,.022,.691))
for j in range(5):shape(oak,(0,.215,-.25+.033*j),(.52,.027,.03))
for x in [-.205,.205]:shape(teal,(x,.151,-.18),(.04,.13,.096))
for j in range(3):shape(oak,(0,.26+j*.041,-.25),(.52,.034,.019))
shape(teal,(0,.598,.302),(.68,.05,.039))
for c,r,z in [(brass,.108,.33),(ink,.092,.342),(ivory,.081,.354)]:
    shape(c,(0,.634,z),(r,r,.017),0,24)
for i in range(12):
    a=pi*i/6
    shape(ink,(.066*sin(a),.634+.066*cos(a),.365),(.009,.015,.008),-a)
shape(teal,(-.265,.488,.25),(.19,.101,.037))
for j in range(3):shape(ivory,(-.277,.463+.024*j,.271),(.132-.026*j,.008,.007))
save('Arcade')
start()
for j in range(10):
    shape([0xc48c55,0xac7146,0xc38854][j%3],(0,.032,.051+j*.097),(.81,.05,.093))
for side in [-1,1]:
    x=side*.364
    for z in [.097,.477,.92]:
        pipe(oak,x,z,-.41,.602,.039)
        pipe(ink,x,z,.153,.026,.044)
        pipe(brass,x,z,.18,.016,.042)
    for j in range(2):
        def knot(k):return x,.147-.05*sin(pi*k/6),.097+j*.388+(.388 if j==0 else .435)*k/6
        for k in range(6):beam(0xe2b379,knot(k),knot(k+1),.012)
for x,z in [(-.21,.265),(-.09,.46),(.195,.636)]:
    shape(0xb07444,(x,.145,z),(.163,.17,.164))
    for d in [-1,1]:
        shape(oak,(x+d*.069,.145,z),(.015,.184,.177))
        beam(ivory,(x-.076,.07,z+.087*d),(x+.076,.217,z+.087*d),.012)
for j in range(16):
    def buoy(k):return (.361,.099+.09*sin(k*pi/8),.694+.09*cos(k*pi/8))
    beam(0xe56943 if j%4<3 else ivory,buoy(j),buoy(j+1),.034)
save('Jetty')
start()
for x in [-.076,.076]:
    shape(teal,(x,.002,0),(.027,.164,.022))
    for j in range(5):shape(0x4c8880,(x,-.054+.026*j,.013),(.028,.013,.012),.04)
shape(0x514135,(0,0,0),(.127,.169,.027))
shape(0x508190,(0,0,.016),(.104,.143,.014))
for w,h in [(.009,.157),(.113,.009)]:shape(ivory,(0,0,.03),(w,h,.011))
shape(0xc17a48,(0,-.085,.034),(.176,.035,.067))
for j in range(5):
    stone(0x508044,((j-2)*.035,-.063,.053),(.031,.029,.031))
    stone(0xff9263 if j%2 else ivory,((j-2)*.035,-.043,.063),(.016,.018,.016))
save('SeaWindow')
start()
# Double-ended coastal railcar, local forward +Z.
for c,y,w,h,d in [(ink,.066,.202,.05,.49),(0xb73729,.126,.224,.098,.514),(ivory,.182,.228,.021,.518),(teal,.307,.251,.034,.542),(brass,.33,.224,.012,.511)]:
    shape(c,(0,y,0),(w,h,d))
for side in [-1,1]:
    for z in [-.166,.166]:
        shape(ink,(side*.082,.046,z),(.036,.077,.074))
    for j in range(6):
        z=j*.094-.235
        shape(brass,(side*.106,.245,z),(.017,.112,.015))
        if j<5 and j!=2:shape(0x446879,(side*.104,.244,z+.047),(.013,.098,.079))
    shape(0x75a6b0,(0,.244,side*.239),(.193,.098,.014))
    shape(ivory,(0,.244,side*.252),(.011,.101,.012))
    shape(brass,(0,.132,side*.261),(.037,.037,.011),0,12)
    shape(0xfff1a0,(0,.132,side*.269),(.028,.028,.01),0,12)
    beam(ink,(0,.341,side*.076),(0,.415,0),.009)
shape(ink,(0,.418,0),(.163,.013,.013))
save('BayCar')
start()
def trunk(j):return (.09*sin(j*.39),.117*j,0)
for j in range(8):beam([oak,0x9f6a49,0xb78d60][j%3],trunk(j),trunk(j+1),.074-.004*j)
for k in range(11):
    a=k*2.4
    def leaf(t,side):
        r=(.47+.1*cos(k*4))*t
        span=sin(pi*t)*.087*side
        return (.09*sin(3.12)+r*cos(a)-span*sin(a),.932+(.081+.17*sin(k))*t+.131*sin(t*pi)-.037*abs(side)*sin(t*pi),r*sin(a)+span*cos(a))
    for j in range(5):
        for side in [-1,1]:
            color=[0x4f8a56,0x7eaa4e,0x427a50,0x92bc59][(k+side)%4]
            coordinates=[leaf(j/5,0),leaf((j+1)/5,0),leaf((j+.95)/5,side),leaf((j+.035)/5,side)]
            face=mesh.faces.new([mesh.verts.new(p) for p in coordinates[::side]])
            face.material_index=len(colors);colors.append(color)
    if k<3:stone(oak,(.067*cos(a),.889,.067*sin(a)),(.052,.066,.046))
save('Palm')
start()
for j in range(5):
    a=j*2*pi/5
    beam(0xeb8557,(0,0,0),(.078*cos(a),.013,.078*sin(a)),.029)
stone(0xffaa68,(0,.007,0),(.043,.026,.043))
save('SeaStar')
start()
stone(ivory,(0,0,0),(.047,.042,.15))
stone(0xffffff,(0,.04,.116),(.046,.043,.052))
beam(brass,(0,.036,.132),(0,.036,.206),.022)
for q in [-1,1]:
    beam(0xfff6de,(0,0,0),(.165*q,.072,0),.023,.097)
    beam(0xe0ebed,(.165*q,.072,0),(.305*q,.015,-.042),.018,.074)
    beam(0x414758,(.305*q,.015,-.042),(.39*q,0,-.076),.015,.046)
save('Gull')
start()
for j in range(8):
    t=(j-3.5)/4
    shape(0x854c31,(0,.042,t*.52),(.37*(1-t*t*.71),.136,.136))
    shape(0xfff0cc,(0,.116,t*.52),(.398*(1-t*t*.71),.044,.134))
pipe(oak,0,0,.09,1.29,.018)
for j in range(13):
    t=j/13
    for side in [-1,1]:
        length=(.444 if side>0 else .334)*(1-t)
        shape((0xe5653b if j in (1,2,8) else 0xfff1ce) if side>0 else teal,(.066*sin(pi*t),.304+t*(1 if side>0 else .77),side*(.032+length/2)),(.025,.081 if side>0 else .061,length))
save('Sloop')
# A wind-shaped coastal cedar, layered whorls with an uneven skirt.
start()
for j in range(7):
    a=j*2.4
    beam(oak,(0,.24+j*.032,0),(.126*cos(a),.316+j*.032,.126*sin(a)),.018)
for j in range(5):
    base=.206+j*.091
    r=.224-.032*j
    tip=mesh.verts.new((0,base+.239-.017*j,0))
    root=mesh.verts.new((0,base+.024,0))
    rim=[]
    for n in range(22):
        a=pi*n/11+.52*j
        rad=r*(.89+.11*cos(n*pi)+.084*sin(a*4+j))
        rim.append(mesh.verts.new((rad*cos(a),base+.014*sin(n*2+j)+.016*(n%2),rad*sin(a))))
    for n in range(22):
        for vertex,d in [(tip,1),(root,-1)]:
            f=mesh.faces.new([rim[n-1],vertex,rim[n]][::d])
            f.material_index=len(colors)
            colors.append([0x225948,0x286746,0x387b4d,0x5b9355,0x80a953][j] if d==1 else 0x234b38)
save('Cedar')
# Railing and a pergola structural grid for seafront roof gardens.
start()
shape(0xf4d9aa,(0,.015,0),(.795,.051,.704))
for j in range(13):shape([0xbc8453,0xce9260,0xd49f68][j%3],(0,.05,(j-6)*.049),(.729,.018,.046))
for side in [-1,1]:
    for x in range(-4,5):shape(ivory,(.09*x,.106,.311*side),(.018,.116,.022))
    for z in range(-3,4):shape(ivory,(.36*side,.106,.078*z),(.019,.116,.021))
    shape(teal,(0,.17,.313*side),(.763,.023,.029))
    shape(teal,(.36*side,.17,0),(.03,.023,.642))
    for z in [-.202,.101]:
        pipe(oak,-.19+side*.146,z,.052,.264,.012)
    shape(oak,(-.19+side*.146,.308,-.05),(.035,.026,.414))
for j in range(8):
    shape([ivory,0x418c86][j%2],(-.19,.337,-.225+j*.05),(.388,.031,.049))
for x in [.11,.197,.284]:
    shape(0xae5a39,(x,.096,.226),(.081,.083,.099))
    stone(0x438146,(x,.165,.226),(.056,.07,.057))
    stone(0xff9364,(x,.22,.242),(.027,.025,.024))
save('Terrace')
start()
# A timber jib and hand winch. Keep boom and hook inside the quay boundary.
pipe(oak,-.308,.197,.059,.541,.027)
pipe(brass,-.308,.197,.54,.045,.039)
beam(oak,(-.31,.565,.195),(-.31,.675,.736),.034)
beam(oak,(-.31,.294,.197),(-.31,.63,.52),.021)
beam(ink,(-.31,.66,.678),(-.31,.351,.678),.007)
beam(ink,(-.31,.35,.678),(-.31,.35,.644),.012)
beam(ink,(-.31,.35,.644),(-.31,.381,.644),.012)
pipe(0x995d3b,.228,.198,.052,.165,.077)
for h in [.075,.186]:pipe(ink,.228,.198,h,.016,.079)
for k in range(7):
    beam(0xe4c99c,(.352,.175,.226+k*.033),(.352,.081,.248+k*.033),.005)
    beam(0xdabb89,(.352,.081+k*.015,.215),(.352,.081+k*.015,.437),.005)
save('Winch')
# A lateen day boat, bow along +X. Separate faces for the two sides of the canvas.
start()
def panel(c,points,both=False):
    face=mesh.faces.new([mesh.verts.new(p) for p in points])
    face.material_index=len(colors)
    if both:
        other=mesh.faces.new([mesh.verts.new(p) for p in reversed(points)])
        other.material_index=len(colors)
    colors.append(c)
def hull(j,k,side):
    u=j/16
    y,w=[(-.065,.58),(.045,.97),(.097,1),(.114,1.04)][k]
    return (u-.5,y+.064*(2*u-1)**4,side*w*(.016+.149*sin(pi*u)**.78))
for j in range(16):
    for side in [-1,1]:
        for k,c in enumerate([teal,0xfff3d4,brass]):
            pts=[hull(j,k,side),hull(j+1,k,side),hull(j+1,k+1,side),hull(j,k+1,side)]
            panel(c,pts[::side])
    panel(0xb77548,[hull(j,3,-1),hull(j,3,1),hull(j+1,3,1),hull(j+1,3,-1)])
for j in [0,16]:
    panel(teal,[hull(j,0,-1),hull(j,0,1),hull(j,3,1),hull(j,3,-1)],True)
beam(oak,(.065,.11,0),(.065,1.17,0),.023)
beam(oak,(-.433,.213,0),(.065,.213,0),.016)
for sign in [-1,1]:
    beam(ivory,(.065,1.12,0),(.48*sign,.164,0),.005)
    def cloth(i,j):
        u,v=i/10,j/12
        return (.065+sign*(.02+u*(1-.98*v)*(.46 if sign<0 else .361)),.235+v*(.85 if sign<0 else .699)+.045*u*(1-v),.112*sin(pi*u)*(1-v))
    for i in range(10):
        for j in range(12):
            c=(0xe24e32 if sign<0 else 0x18898e) if j in [1,2,9] else 0xffedc3
            panel(c,[cloth(i,j),cloth(i+1,j),cloth(i+1,j+1),cloth(i,j+1)],True)
panel(0xf34f28,[(.065,1.17,0),(-.19,1.131,.045),(.065,1.067,0)],True)
save('DaySail')

Path(__file__).resolve().parents[1].joinpath('city-harbor.js').write_text('// Generated with tools/bake-bay.py\nwindow.BayHarbor='+json.dumps(out,separators=(',',':'))+';\n')
print({k:len(a[1])//4 for k,a in out.items()})

"""Run with Blender in background. Axes are X right, -Y front, Z up."""
from pathlib import Path
exec((Path(__file__).resolve().parents[1]/'architecture/parts.py').read_text())
from mathutils import Matrix
navy='17355c'; plum='543583'; lilac='ac79ef'; coral='c9304a'; pink='ff809c'; sky='438ecc'; brass='d78628'
root=b.data.objects.new('Festival',None)
s.collection.objects.link(root)
parts=[]
def group(name):
    b.ops.object.select_all(action='DESELECT')
    for o in parts:o.select_set(True)
    o=parts[0]
    b.context.view_layer.objects.active=o
    b.ops.object.join()
    b.ops.object.transform_apply(location=True,rotation=True,scale=True)
    o.name='Fair_'+name
    o.parent=root
    parts.clear()
def ring(c,x,y,z,r,t=.018,front=False,n=32):
    b.ops.mesh.primitive_torus_add(major_segments=n,minor_segments=5,major_radius=r,minor_radius=t)
    return finish(c,x,y,z,(pi/2 if front else 0,0,0))
def rod(c,start,end,r=.017):
    a,bp=Vector(start),Vector(end)
    p=cone(c,*((a+bp)*.5),r,r,(bp-a).length,7)
    p.rotation_euler=(bp-a).to_track_quat('Z','Y').to_euler()
def radial(n,fn):
    for i in range(n):
        k=len(parts)
        fn(i)
        m=Matrix.Rotation(i*2*pi/n,3,'Z')
        for o in parts[k:]:
            o.location=m@o.location
            o.rotation_euler=(m@o.rotation_euler.to_matrix()).to_euler()
def plinth(r,c):
    for z,a,h,col in [(.049,r,.098,brass),(.124,r-.018,.09,c),(.18,r-.01,.024,gold),(.201,r-.04,.025,stone)]:
        cone(col,0,0,z,a,a,h,40)
# A carousel with a fluted two-tone canopy and gilded scallops
plinth(.916,coral)
cone(teal,0,0,.73,.144,.144,1.14)
for z in [.26,.34,1.08,1.19]:cone(gold,0,0,z,.185,.185,.057)
cone(coral,0,0,1.308,.89,.89,.163,40)
for z in [1.22,1.382]:ring(gold,0,0,z,.89,.028,n=40)
def panel(i):
    c=cream if i%2 else 'eb4358'
    for r1,r2,z1,z2 in [(.912,.423,1.378,1.555),(.423,.055,1.555,1.843)]:
        o=cone(c,0,0,(z1+z2)/2,1,1,z2-z1,4)
        o.rotation_euler.z=0
        for p in o.data.vertices:
            r=r1 if p.co.z<0 else r2
            p.co.x=(1 if p.co.x>0 else -1)*.159*r
            p.co.y=-r+(.028 if p.co.y>0 else 0)
    dot(teal if i%2 else coral,0,-.88,1.272,.146,.044,.105)
    dot(gold,0,-.927,1.269,.033,.025,.033,6)
    dot(gold,0,-.89,.129,.046,.024,.041,6)
radial(20,panel)
cone(gold,0,0,1.934,.02,.02,.238,8)
dot(gold,0,0,1.85,.073,.073,.075)
box(coral,.116,0,1.99,.219,.024,.105,0,.009)
group('carousel')
# Leaping stag, facing +X, with a brass saddle pole
dot(ivory,0,0,0,.175,.074,.094,12)
dot(cream,.124,0,.085,.06,.055,.118).rotation_euler.y=.39
dot(ivory,.167,0,.172,.086,.054,.055)
dot(dark,.247,0,.166,.018,.032,.02)
dot(wood,-.175,0,.014,.038,.045,.086).rotation_euler.y=-.61
dot(coral,-.023,0,.045,.088,.086,.073)
for j in [-1,1]:
    y=.046*j
    dot(dark,.184,y,.191,.012,.009,.012)
    dot(cream,.13,y,.209,.021,.022,.052).rotation_euler.y=-.68
    rod(gold,(.15,y,.203),(.1,y*1.66,.326),.011)
    rod(gold,(.12,y*1.38,.272),(.168,y*1.64,.313),.009)
    for k in [-1,1]:
        knee=(.146*k+j*.036,y,-.097)
        ankle=(.179*k+j*.044,y,-.177+.033*j*k)
        rod(cream,(.097*k,y,0),knee,.03)
        rod(cream,knee,ankle,.022)
        dot(dark,*ankle,.029,.028,.025,6)
    star(-.02,y*1.86,.05,.036)
group('deer')
plinth(.886,plum)
for j in [-1,1]:
    for k in [-1,1]:
        box(plum,j*.269,k*.196,1.826,.085,.084,3.217)
        box(gold,j*.269,k*.239,1.827,.021,.019,3.217)
    for i in range(7):
        z=.475+i*.424
        rod(lilac,(-.263,.194*j,z-.21),(.263,.194*j,z+.21),.034)
        rod(lilac,(.263,.194*j,z-.21),(-.263,.194*j,z+.21),.034)
        rod(brass,(.267*j,-.19,z-.21),(.267*j,.19,z+.21),.025)
        if j==1:star(0,-.235,z,.109)
for z in [.32,3.36,3.46]:cone(gold if z!=3.36 else plum,0,0,z,.447,.447,.081,12)
def crown(i):
    cone(gold,0,-.369,3.588,.119,.014,.271,6)
    dot(gold,0,-.369,3.737,.044,.044,.045)
    dot(lilac,0,-.461,3.501,.056,.03,.066)
radial(12,crown)
cone(plum,0,0,3.659,.298,.015,.369,12)
star(0,-.042,3.902,.147)
group('drop')
box(plum,0,0,0,1.032,.343,.105,0,.025)
for j in range(4):
    x=(j-1.5)*.242
    box(lilac,x,.087,.147,.218,.121,.29,0,.023)
    box(navy,x,-.048,.066,.197,.227,.068,0,.017)
    for k in [-1,1]:
        rod(gold,(x+k*.085,.046,.236),(x+k*.085,-.141,.13))
    box(gold,x,-.142,.134,.214,.03,.03)
    star(x,-.18,.003,.049)
group('seats')
# Crescent gate, mushroom lamps and trail crystals
for i in range(21):
    a=(i-10)*.208
    r=.634
    box(gold,-r*cos(a),0,.775+r*sin(a),.068+.179*cos(a*.74),.162,.17,a,.014)
    if i%3==1:dot(ivory,-r*cos(a),-.09,.775+r*sin(a),.031,.026,.03,6)
rod(brass,(.153,0,1.39),(.153,0,1.079),.009)
star(.153,0,1.001,.152)
for i in [-1,1]:
    for j in range(3):
        x=i*(.578+.08*j)
        y=.36*j-.162
        h=.273+.081*j
        cone(cream,x,y,h/2,.058,.037,h,8)
        dot(coral if j!=1 else lilac,x,y,h,.146,.139,.112,10)
        for k in [-1,1]:dot(cream,x+.064*k,y-.087,h+.057,.026,.026,.026,6)
group('lantern')
# Painted zeppelin over the existing boarding dock
dot(sky,0,0,0,.474,.933,.465,24)
dot(cream,0,0,0,.481,.941,.224,24)
for j in range(12):
    a=j*pi/6
    for i in range(8):
        def pt(u):
            return (.48*sin(a)*sin(u),.943*cos(u),.475*cos(a)*sin(u))
        rod(gold,pt(pi*i/8),pt(pi*(i+1)/8),.012)
for i in [-1,0,1]:
    ring(brass,0,i*.36,0,.481 if not i else .435,.023,True)
    if i:
        box(teal,i*.288,.729,0,.392,.357,.052,0,.023)
        rod(gold,(i*.471,.6,0),(i*.471,.889,0))
        box(navy,0,.761,.224*i,.058,.303,.33,0,.02)
        cone(navy,.46*i,0,0,.139,.139,.035,20).rotation_euler.y=pi/2
        ring(gold,.48*i,0,0,.134,.016).rotation_euler.y=pi/2
dot(gold,0,-.94,0,.078,.081,.078)
box(navy,0,0,-.603,.384,.708,.193,0,.031)
for i in [-1,1]:
    for j in [-1,1]:rod(gold,(i*.324,j*.37,-.281),(i*.174,j*.293,-.541))
    for j in range(4):box(glass,i*.192,(j-1.5)*.156,-.59,.014,.111,.094)
box(gold,0,0,-.511,.412,.753,.038,0,.009)
group('airship')
# Raised timber dock and boarding stair below the gondola
for j in range(8):
    box(wood,.567,.016+j*.11,.167+j*.087,.43,.135,.087,0,.009)
    box(gold,.567,-.044+j*.11,.205+j*.087,.433,.014,.019)
for side in [-1,1]:
    x=.57+side*.238
    rod(teal,(x,-.041,.401),(x,.847,1.105),.023)
    for j in range(4):
        cone(teal,x,.241*j,.259+.086*j,.022,.022,.322+.176*j,8)
    for j in [-1,1]:
        cone(wood,x,1.312+j*.39,.465,.061,.061,.767,8)
        cone(gold,x,1.312+j*.39,.753,.072,.072,.061,8)
box(teal,.57,1.293,.827,.678,1.071,.093,0,.023)
box(gold,.57,1.293,.887,.684,1.076,.032)
cone(cream,-.17,1.013,.667,.182,.157,1.146)
for z in [.159,.907,1.24]:cone(teal,-.17,1.013,z,.222,.222,.094)
for j in range(6):
    a=j*pi/3
    cone(gold,-.17+.151*sin(a),1.013+.151*cos(a),1.396,.019,.019,.273,8)
dot(glass,-.17,1.013,1.416,.084,.084,.097)
cone(navy,-.17,1.013,1.623,.233,.017,.224)
dot(gold,-.17,1.013,1.761,.048,.048,.048)
group('dock')
ring(gold,0,0,0,.24,.034,True)
ring(teal,0,0,0,.197,.011,True)
for i in [-1,1]:
    for j in range(3):
        dot(cream,i*(.312+.021*j),0,.011+j*.06,.114,.033,.039).rotation_euler.y=-i*.44
    dot(gold,i*.232,-.034,0,.038,.033,.045)
group('hoop')
rod(wood,(-.255,0,0),(.37,0,.094),.019)
cone(brass,-.253,0,0,.105,.032,.232,12).rotation_euler.y=pi/2
for j in range(7):
    a=j*2*pi/7
    rod(gold,(-.373,.092*sin(a),.092*cos(a)),(-.131,0,0),.014)
for x in [-.164,-.123]:cone(coral,x,0,0,.055,.055,.031,10).rotation_euler.y=pi/2
group('broom')
# Front axle cap, outside the stationary A-frame
for i in range(20):
    a=i*pi/10
    cone(gold,.309*sin(a),0,.309*cos(a),.052,.002,.246,6).rotation_euler.y=a
dot(brass,0,0,0,.246,.078,.246,16)
ring(gold,0,-.044,0,.211,.026,True)
star(0,-.089,0,.176)
group('ferris')
for i in range(3):
    x=(i-1)*.26
    cone(teal,x,0,.028,.183,.169,.055)
    dot('28bcd0',x,0,.115,.164,.116,.177+i*.062,10).rotation_euler.y=.41
    for j in range(3):dot(ivory,x+.077-j*.053,-.026,.259+.052*i-.019*j,.068,.076,.061)
group('coaster')
# Car origin lies on the rail centerline. Wheel center = .023 rail + .036 wheel.
box(coral,0,0,.135,.252,.203,.101,0,.022)
box(navy,0,.058,.191,.192,.062,.126,0,.014)
box(gold,0,-.102,.137,.226,.012,.024)
for j in [-1,1]:
    cone(dark,.115*j,0,.059,.036,.036,.045,12).rotation_euler.y=pi/2
    cone(gold,.14*j,0,.059,.019,.019,.008,10).rotation_euler.y=pi/2
    box(gold,.115*j,0,.184,.023,.18,.018)
    box(brass,.115*j,0,.084,.019,.023,.055)
group('car')
# Landmark kits use the existing local frames; the leaning bell roof inherits the tilt.
for z in [.523,.819,1.112,1.405,1.698,1.991,2.284]:ring(brass,0,0,z,.678,.012,n=40)
cone(stone,0,0,2.536,.48,.48,.087,32)
def drum(i):
    cone(cream,0,-.367,2.731,.038,.032,.342,8)
    cone(gold,0,-.367,2.877,.054,.054,.055,8)
radial(10,drum)
cone(teal,0,0,2.974,.488,.123,.209,32)
ring(gold,0,0,2.879,.48,.026)
dot(gold,0,0,3.109,.082,.082,.082)
cone(gold,0,-.247,2.748,.109,.063,.141,12)
cone(brass,0,-.247,2.672,.134,.122,.033,12)
group('pisaTower')
def clockside(i):
    ring(gold,0,-.516,2.89,.373,.024,True)
    for j in [-1,1]:
        box(gold,j*.429,-.458,2.887,.044,.071,.961)
        cone(teal,j*.424,-.424,3.648,.088,.007,.389,4)
        dot(gold,j*.424,-.424,3.866,.044,.044,.05)
        rod(brass,(j*.445,-.454,3.48),(j*.231,-.242,4.124),.022)
    for j in range(12):
        a=j*pi/6
        box(navy,.312*sin(a),-.513,2.89+.312*cos(a),.023,.017,.057,a)
    for j in range(5):
        box(brass,(j-2)*.157,-.466,1.278,.021,.04,2.02)
    box(gold,0,-.52,3.407,1.078,.049,.059)
radial(4,clockside)
for z,r in [(4.117,.392),(4.4,.438)]:cone(gold,0,0,z,r,r,.058,4)
cone(teal,0,0,4.708,.433,.048,.603,4)
dot(gold,0,0,5.241,.069,.069,.096)
group('bigBen')
def front(i):
    for j in [-1,1]:
        x=j*.872
        box(cream,x,-.685,1.098,.414,.089,1.077,0,.027)
        rod(brass,(x,-.747,.653),(x,-.747,1.511),.021)
        for k in range(5):
            for side in [-1,1]:
                dot(gold,x+.081*side,-.754,.787+k*.15,.054,.029,.119).rotation_euler.y=side*.69
        box(coral,1.233*j,-.713,1.237,.228,.048,.866)
        box(gold,1.233*j,-.732,1.669,.311,.072,.055)
        box(gold,1.233*j,-.741,.836,.227,.014,.034)
        star(1.233*j,-.746,1.279,.094)
        for k in range(6):
            dot(gold,j*(.133+k*.081),-.699,2.004+.007*k*k,.087,.029,.039).rotation_euler.y=-j*(.11+k*.111)
    star(0,-.733,2.081,.144)
    box(brass,0,-.691,1.846,2.687,.049,.035)
radial(2,front)
group('triumph')
for z,r in [(1.371,.964),(2.475,.479),(4.736,.285)]:
    for j in [-1,1]:
        box(gold,0,j*r,z,r*2,.039,.061)
        box(gold,j*r,0,z,.039,r*2,.061)
        for i in range(-4,5):dot(cream,i*r/4,j*r,z+.056,.027,.027,.027,6)
for k in [-1,1]:
    x=k*1.168
    cone(cream,x,-1.502,.129,.291,.278,.145,24)
    cone('43b8d8',x,-1.502,.209,.247,.247,.028,24)
    ring(gold,x,-1.502,.232,.269,.016)
    cone(mint,x,-1.502,.332,.054,.018,.268,8)
    dot(cream,x,-1.502,.479,.049,.049,.067)
cone(brass,0,0,5.455,.101,.066,.283,12)
star(0,-.088,5.68,.23)
group('eiffel')
for z,r in [(1.394,1.238),(1.972,.924),(2.487,.691)]:
    ring(gold,0,0,z,r,.022,n=48)
    for j in range(24):
        a=j*pi/12
        dot(gold,r*sin(a),r*cos(a),z-.033,.034,.034,.034,6)
for j in range(12):
    a=j*pi/6
    rod(gold,(.691*sin(a),.691*cos(a),2.489),(.112*sin(a),.112*cos(a),3.172),.016)
cone(gold,0,0,3.205,.142,.074,.193)
dot(gold,0,0,3.366,.126,.126,.119,12)
group('temple')
cone(wood,0,0,.334,.061,.043,.663,8)
for j in range(7):
    a=j*2*pi/7
    rod(wood,(0,0,.316),(.207*sin(a),.207*cos(a),.591))
    dot([pink,'ef5795','ffb4ce'][j%3],.195*sin(a),.195*cos(a),.693+.083*sin(a*3),.215,.195,.183)
dot('ffd3dd',0,0,.871,.258,.226,.211)
group('cherry')
for i in range(3):cone(['165856','247362','468449'][i],0,0,.309+i*.185,.155-.023*i,.026,.481,10)
cone(stone,0,0,.096,.116,.142,.166,10)
group('cypress')
b.ops.export_scene.gltf(filepath=str(out/'festival.glb'),export_animations=False,export_texcoords=False)
for i,o in enumerate(sorted(root.children,key=lambda m:m.name)):
    o.location=(5*(i%5),5*(i//5),0)
for a in b.context.screen.areas:
    if a.type=='VIEW_3D':
        a.spaces.active.shading.color_type='VERTEX'
        a.spaces.active.region_3d.view_location=(10,7,1)
        a.spaces.active.region_3d.view_distance=27
b.context.preferences.filepaths.save_version=0
b.ops.wm.save_as_mainfile(filepath=str(out/'Festival.blend'))

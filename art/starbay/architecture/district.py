"""Build the painted modular ornaments. Local origin is the mounting point."""
from pathlib import Path
exec(Path(__file__).with_name('parts.py').read_text())
blue='305690'; pink='ea6289'; violet='9550cf'
root=b.data.objects.new('District',None)
s.collection.objects.link(root)
def ring(c,x,y,z,r,t=.014,angle=pi/2):
    b.ops.mesh.primitive_torus_add(major_segments=20,minor_segments=5,major_radius=r,minor_radius=t)
    return finish(c,x,y,z,(angle,0,0))
def finish_part(name):
    b.ops.object.select_all(action='DESELECT')
    for o in parts:o.select_set(True)
    o=parts[0]
    b.context.view_layer.objects.active=o
    b.ops.object.join()
    b.ops.object.transform_apply(location=True,rotation=True,scale=True)
    o.name='Trim_'+name
    o.parent=root
    parts.clear()
def bell(x,z):
    cone(gold,x,0,z+.115,.083,.049,.142)
    cone('dc7922',x,0,z+.046,.105,.08,.036)
    dot(gold,x,0,z+.191,.05,.05,.032)
    dot(wood,x,0,z+.025,.025,.025,.025)
def lamp(x,z):
    cone(dark,x,0,z+.025,.062,.049,.05,8)
    cone(glass,x,0,z+.101,.044,.065,.112,8)
    cone(teal,x,0,z+.186,.082,.015,.063,8)
    dot(gold,x,0,z+.215,.02,.02,.02)
parts=[]
for j in range(-4,5):
    a=j*.29
    for y,c,r in [(0,gold,.188),(-.021,'ffacc1' if j%2 else 'ffd5c5',.174)]:
        dot(c,sin(a)*.143,y,.04+cos(a)*.143,.064,.044,r,10).rotation_euler.y=a
dot(ivory,0,-.088,.075,.079,.071,.078,12)
finish_part('market')
dot(violet,0,0,.153,.163,.143,.157,16)
cone('b989ff',0,0,.284,.083,.062,.119)
cone(gold,0,0,.344,.086,.086,.037)
cone(wood,0,0,.385,.054,.06,.055)
dot(ivory,-.073,-.113,.209,.027,.018,.035)
star(.025,-.148,.138,.056)
finish_part('potion')
for z in [.023,.273]:cone(wood,-.047,0,z,.149,.149,.044)
for i in range(7):cone(pink if i%2 else 'ff94ae',-.047,0,.052+i*.034,.124,.124,.034)
dot('dc456b',.135,-.035,.098,.115,.113,.108,12)
for x in [.09,.153]:
    box(gold,x,0,.237,.012,.012,.276,.38)
    dot(gold,x+.05,0,.369,.024,.024,.024)
finish_part('cloth')
for i in [-1,1]:
    for j in range(3):box([wood,cream,ivory][j],i*.114,0,.038+j*.022,.235,.204,.028,-i*.24,.006)
box(gold,.144,0,.181,.023,.024,.32,.47)
dot(ivory,.182,0,.264,.049,.034,.136).rotation_euler.y=.47
finish_part('school')
for i,c in enumerate([red,teal,blue]):
    x=(i-1)*.132
    h=.294+i*.055
    box(c,x,0,h/2,.125,.199,h,0,.011)
    for z in [.035,h-.035]:box(gold,x,-.102,z,.119,.015,.014)
    star(x,-.111,h/2,.049)
finish_part('library')
dot(blue,0,0,.021,.223,.223,.223,16)
for z,r in [(.029,.227),(.102,.209),(.173,.165)]:ring(gold,0,0,z,r,.009,0)
for i in range(3):ring(gold,0,0,.015,.224,.007).rotation_euler.z=i*pi/3
star(0,0,.285,.062)
finish_part('college')
for i in [-1,1]:
    for j in range(3):
        dot(ivory,i*(.141+j*.038),0,.089+.061*j,.149,.04,.043,12).rotation_euler.y=-i*.43
cone(blue,0,0,.14,.115,.115,.086,20,True)
ring(gold,0,-.04,.14,.11)
star(0,-.051,.14,.092)
finish_part('station')
box(wood,0,0,.21,.022,.022,.433)
for i in range(6):
    w=.34-.039*i
    box(ivory if i%2 else cream,.012*i,-.018,.086+i*.052,w,.027,.054)
star(.031,-.039,.185,.086)
box(red,.066,0,.419,.128,.014,.054)
finish_part('port')
for j in [-1,1]:box(teal,j*.136,0,.122,.046,.084,.244)
box(teal,0,0,.26,.349,.117,.048,0,.01)
bell(0,.032)
finish_part('clinic')
for i in [-1,1]:
    cone(cream,.137*i,0,.101,.066,.066,.202)
    cone(teal,.137*i,0,.25,.088,.009,.118)
cone(ivory,0,-.055,.14,.124,.124,.064,20,True)
ring(gold,0,-.093,.14,.118)
for a in [0,pi/2]:box('1c947d',0,-.097,.14,.062,.018,.176,a)
finish_part('hospital')
for j in range(12):
    a=j*pi/6
    box(gold,.195*sin(a),0,.12+.195*cos(a),.055,.06,.064,a)
cone('8f9ba8',0,0,.12,.18,.18,.049,24,True)
cone(wood,0,-.03,.12,.053,.053,.041,12,True)
finish_part('mill')
for j in [-1,0,1]:
    x=j*.113
    box(wood,x,0,.079,.036,.036,.158)
    for k in range(3):cone(green if j else teal,x,0,.135+.067*k,.108-.014*k,.003,.148,8)
finish_part('wood')
for j in [-1,0,1]:
    x=j*.112
    h=.185 if j else .302
    cone(violet if j else 'c686ff',x,0,h/2,.047,.076,h,6)
    cone('e0afff',x,0,h+.055,.076,0,.11,6)
ring(gold,0,0,.139,.205,.012,0)
finish_part('forge')
for name,c in [('farm',red),('pasture',teal)]:
    box(c,0,0,.165,.58,.329,.33,0,.009)
    box(wood,0,-.171,.117,.225,.019,.234)
    for j in [-1,1]:
        box(cream,0,-.19,.112,.022,.018,.282,j*.77)
        box(cream,j*.131,-.181,.118,.025,.027,.236)
        box(cream,j*.273,-.168,.155,.021,.021,.31)
        arch(j*.201,-.17,.104,.093,.139)
        box(teal if name=='farm' else blue,j*.157,0,.386,.377,.407,.048,j*.488,.007)
    for j in range(5):box(c,0,0,.341+j*.025,.526-.093*j,.33,.026)
    box(cream,0,-.182,.259,.317,.025,.023)
    if name=='farm':
        for j in range(3):
            for k in [-1,1]:dot(gold,k*.029,-.211,.31+j*.044,.022,.022,.047).rotation_euler.y=k*.68
    else:
        dot(ivory,0,-.207,.365,.106,.058,.093,12)
        dot(stone,0,-.249,.351,.066,.039,.066)
        for k in [-1,1]:dot(dark,k*.024,-.284,.358,.009,.009,.013)
    finish_part(name)
for i in [-1,1]:
    box(wood,i*.177,0,.149,.046,.103,.298)
    lamp(i*.243,.093)
    box(wood,i*.089,-.06,.37,.03,.026,.208,i*.76)
    box(gold,i*.148,-.066,.426,.123,.035,.035,-i*.75)
box(dark,0,.03,.142,.326,.05,.285)
box(wood,0,0,.296,.456,.128,.05,0,.008)
finish_part('mine')
for j in [-1,1]:
    dot(green,.047*j,0,.082,.044,.026,.096).rotation_euler.y=.61*j
ring(gold,0,0,.112,.135)
finish_part('garden')
for j in range(12):
    a=j*pi/6
    cone(gold,.231*sin(a),0,.231*cos(a),.041,.001,.124,6).rotation_euler.y=a
ring(gold,0,0,0,.178,.022)
dot('ffb32c',0,0,0,.143,.061,.143,16)
finish_part('sun')
for j in range(12):
    a=j*pi/6
    box(gold,.3*sin(a),.3*cos(a),0,.035,.035,.035)
ring(gold,0,0,0,.298,.014,0)
finish_part('power')
dot('479fe2',0,0,0,.093,.036,.105,12)
cone('479fe2',0,0,.102,.081,0,.146)
dot(ivory,-.035,-.035,.026,.018,.013,.031)
finish_part('water')
for j in range(9):
    a=(j-4)*.349
    dot(gold,-.173*cos(a),0,.173*sin(a),.076-abs(j-4)*.012,.047,.065)
star(.026,0,.015,.061)
finish_part('pond')
star(0,0,0,.18)
ring(gold,0,0,0,.141,.009)
finish_part('park')
for side in [-1,1]:
    dot('97eada',side*.088,0,.079,.049,.041,.121).rotation_euler.y=side*.76
dot(cream,0,-.032,.047,.049,.049,.09)
star(0,0,.166,.062)
finish_part('spring')
bell(0,0)
finish_part('clock')
lamp(0,0)
finish_part('grove')
for j in range(-4,5):
    a=j*.32
    for x,c,w in [(0,teal,.744),(-.36,gold,.025),(.36,gold,.025)]:
        box(c,x,.232*sin(a),.205*cos(a),w,.085,.032,0,.004,-a)
finish_part('tram')
for i in [-1,1]:
    cone(wood,.16*i,0,.11,.023,.023,.22,8)
    dot(gold,.16*i,0,.226,.035,.035,.035)
box(teal,0,0,.137,.371,.066,.146,0,.013)
box(gold,0,-.034,.08,.347,.016,.018)
star(0,-.048,.149,.061)
finish_part('plaque')
for j in [-1,1]:
    dot(ivory,.096*j,0,0,.117,.093,.09)
dot(cream,0,0,.033,.112,.119,.12)
finish_part('cloud')
for j in range(8):
    a=j*pi/4
    box(gold,.112*sin(a),0,.112*cos(a),.03,.03,.078,a)
ring(teal,0,0,0,.096,.019)
star(0,-.028,0,.075)
finish_part('rose')
for j in range(2):
    for i in [-1,1]:box(wood,i*.164,0,.048+j*.101,.045,.097,.086,0,.006)
box(teal,0,0,.161,.392,.156,.057,0,.008)
for j in range(5):
    dot(green,(j-2)*.076,0,.211,.061,.068,.073)
    dot([pink,cream,gold][j%3],(j-2)*.076,-.033,.266,.039,.042,.036)
finish_part('planter')
b.ops.export_scene.gltf(filepath=str(out/'district.glb'),export_animations=False,export_texcoords=False)

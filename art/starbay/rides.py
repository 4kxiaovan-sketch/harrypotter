"""Rebuild the two rides from sampled game frames. See README.md."""
from pathlib import Path
import sys
exec((Path(__file__).parent/'architecture/parts.py').read_text())
data=json.loads(Path(sys.argv[-1]).read_text())
navy='143854'; aqua='07888f'; brass='db8430'; coral='e63644'
parts=[]
def rod(c,a,bp,r,n=8):
    u,v=Vector(a),Vector(bp)
    o=cone(c,*((u+v)/2),r,r,(v-u).length,n)
    o.rotation_euler=(v-u).to_track_quat('Z','Y').to_euler()
def hoop(c,y,r,t):
    b.ops.mesh.primitive_torus_add(major_segments=80,minor_segments=6,major_radius=r,minor_radius=t)
    finish(c,0,y,0,(pi/2,0,0))
def merge(name):
    b.ops.object.select_all(action='DESELECT')
    for o in parts:o.select_set(True)
    o=parts[0]
    b.context.view_layer.objects.active=o
    b.ops.object.join()
    b.ops.object.transform_apply(location=True,rotation=True,scale=True)
    o.name=name
    parts.clear()
    return o
def export(name,base,children):
    b.ops.object.select_all(action='DESELECT')
    base.select_set(True)
    for o in children:
        o.parent=base
        o.select_set(True)
    b.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),use_selection=True,export_animations=False,export_texcoords=False)
    base.name=name
axis=data['axis']
x,y,h,r,n=axis['x'],-axis['z'],axis['y'],axis['radius'],axis['count']
# A-frames stand fully outside the rotating envelope.
for j in [-1,1]:
    v=y+j*.383
    for k in [-1,1]:
        u=x+k*.794
        box(cream,u,v,.213,.34,.284,.172,0,.023)
        box(brass,u,v,.302,.292,.244,.033)
        rod(navy,(u,v,.283),(x,v,h),.069,12)
        rod(mint,(u,v+j*.062,.283),(x,v+j*.062,h),.018)
    if j>0:box(teal,x,v,.355,1.484,.074,.061)
rod(brass,(x,y-.524,h),(x,y+.486,h),.106,20)
for j in [-1,1]:
    cone(gold,x,y+j*.445,h,.16,.16,.078,24,True)
box(wood,x,y,.182,.85,1.04,.094,0,.024)
for i in range(4):box(cream,x,y-.548-i*.088,.23-i*.027,.72,.115,.044,0,.007)
for j in [-1,1]:
    for i in range(4):cone(gold,x+j*.393,y-.44-i*.115,.306-i*.028,.019,.019,.184,8)
    rod(teal,(x+j*.393,y-.44,.412),(x+j*.393,y-.805,.327),.027)
base=merge('Attraction')
# Two full circular rims, transverse hanger pins and braced spokes.
for side in [-1,1]:
    v=side*.244
    hoop(aqua,v,r,.047)
    hoop(gold,v+side*.033,r+.026,.014)
    hoop(teal,v,r-.158,.025)
    hoop(gold,v,.253,.029)
    for i in range(n):
        a=i*2*pi/n
        def polar(a,r):return (r*sin(a),v,-r*cos(a))
        rod(cream,polar(a,.068),polar(a,r),.019)
        for sign in [-1,1]:
            rod(brass,polar(a,.216),polar(a+sign*pi/n,r-.158),.012,6)
            rod(mint,polar(a,r),polar(a+sign*pi/n,r-.158),.015,6)
        dot(gold,*polar(a,r),.067,.062,.067)
        dot(ivory,*polar(a+pi/n,r),.036,.061,.036)
for i in range(n):
    a=i*2*pi/n
    rod(brass,(r*sin(a),-.247,-r*cos(a)),(r*sin(a),.247,-r*cos(a)),.021)
wheel=merge('FerrisWheel')
# A cabin hangs from the pin, with clear space on both sides.
cabins=[]
for i,c in enumerate([coral,'347cbe','d98716','9b51b3',teal]):
    cone(brass,0,0,-.035,.018,.018,.087,8)
    cone(c,0,0,-.097,.167,.046,.072,12)
    cone(gold,0,0,-.136,.17,.17,.022,12)
    cone(c,0,0,-.294,.118,.155,.099,12)
    cone(gold,0,0,-.245,.156,.156,.019,12)
    cone(navy,0,0,-.239,.124,.124,.018,12)
    for j in range(6):
        a=j*pi/3
        cone(brass,.129*sin(a),.129*cos(a),-.19,.011,.011,.118,6)
    star(0,-.146,-.294,.037)
    cabins.append(merge('FerrisCabin'+str(i)))
export('ferris',base,[wheel,*cabins])
wheel.location=(x,y,h)
for i in range(n):
    o=cabins[i%5]
    if i>=5:
        o=o.copy()
        s.collection.objects.link(o)
    o.location=(x+r*sin(2*pi*i/n),y,h-r*cos(2*pi*i/n))
# Sweep continuous double rails and a load-bearing spine on the same banked frame.
def game(v):return Vector((v[0],-v[2],v[1]))
frames=[tuple(game(f[k]) for k in ('center','right','up')) for f in data['track']]
def tube(c,side,offset,radius):
    verts=[];faces=[]
    for i,(center,right,up) in enumerate(frames):
        for k in range(8):
            a=2*pi*k/8
            verts.append(center+right*(side+radius*cos(a))+up*(offset+radius*sin(a)))
            j=(i+1)%len(frames)
            faces.append((8*i+k,8*i+(k+1)%8,8*j+(k+1)%8,8*j+k))
    m=b.data.meshes.new('Rail')
    m.from_pydata(verts,[],faces)
    o=b.data.objects.new('Rail',m)
    s.collection.objects.link(o)
    b.context.view_layer.objects.active=o
    finish(c,0,0,0,(0,0,0))
    for p in m.polygons:p.use_smooth=True
for side in [-.115,.115]:tube('12a5a9',side,0,.023)
tube(navy,0,-.088,.038)
last=None
for j,(p,right,up) in enumerate(frames):
    if last is None or (p-last).length>.123:
        last=p
        middle=p-.035*up
        rod(gold,middle-.137*right,middle+.137*right,.018,6)
        rod(teal,middle,p-.088*up,.024,6)
for j in [0,17,31,41,51,60,69,79,89,99,111,124,138,150,161,172,185,198,211,225,241]:
    p,right,up=frames[j]
    head=p-.088*up
    foot=Vector((head.x,head.y,.18))
    rod('236278',foot,head,.037)
    cone(cream,foot.x,foot.y,.19,.088,.074,.086,8)
    cone(brass,foot.x,foot.y,.241,.069,.069,.032,8)
    if head.z>.66:
        for side in [-1,1]:
            target=head+side*.107*right
            rod(brass,head-Vector((0,0,.223)),target,.017,6)
            rod(aqua,target,target+up*.088,.021,6)
        cone(gold,head.x,head.y,head.z-.225,.052,.052,.05,8)
# Cross braces follow the outside lift hill only.
for a,bidx in [(31,41),(41,51),(51,60),(60,69),(69,79),(79,89)]:
    p,q=[frames[i][0]-.088*frames[i][2] for i in (a,bidx)]
    z=min(p.z,q.z)-.31
    for u,v in [(p,q),(q,p)]:
        rod('35879a',(u.x,u.y,.34),(v.x,v.y,z),.014,6)
# Boarding platform outside the left rail and a small covered queue.
box(teal,-.286,.754,.269,.334,1.32,.251,0,.012)
for i in range(12):box(wood if i%2 else stone,-.286,.158+i*.108,.407,.338,.105,.026)
for i in [-1,1]:
    u=.756+i*.483
    cone(navy,-.414,u,.709,.027,.027,.612)
    cone(gold,-.414,u,.453,.044,.044,.071)
    rod(brass,(-.414,u,.814),(-.208,u,1.003),.015)
for j in range(11):
    box(coral if j%2 else ivory,-.277,.186+j*.113,1.039,.363,.113,.045,.145,.007)
box(gold,-.104,.751,1.011,.027,1.238,.041)
for i in range(5):box(cream,-.277,.052-i*.096,.386-.05*i,.327,.1,.053)
# Brass-edged wave breaks around the lagoon
for k in [-1,1]:
    for j in range(3):
        x=1+k*(1.181+.084*j)
        y=2.972-.138*j
        dot('246678',x,y,.235,.11,.126,.133+.087*j,7)
        dot(mint,x,y,.367+.087*j,.066,.071,.082,6)
# The second cue is the crystal gate. Bolt the open arch to the cross ties.
p,right,up=frames[112]
def gate(a):
    return p+.286*math.cos(a)*right+.445*math.sin(a)*up
for j in range(20):
    rod(aqua,gate(j*pi/20),gate((j+1)*pi/20),.029)
    if j%2==0:dot('abf9ff',*gate(j*pi/20),.047,.047,.055,6)
for side in [-1,1]:
    rod(gold,p+.116*side*right-.03*up,p+.286*side*right,.022)
    rod(navy,p+.286*side*right,p+.286*side*right-.082*up,.033)
    v=p+.286*side*right-.082*up
    rod(teal,v,(v.x,v.y,.155),.022)
coaster=merge('Attraction')
export('coaster',coaster,[])
coaster.location.x=3.42
for area in b.context.screen.areas:
    if area.type=='VIEW_3D':
        a=area.spaces.active
        a.shading.color_type='VERTEX'
        a.region_3d.view_location=(2.63,1.2,1.33)
        a.region_3d.view_distance=7
b.context.preferences.filepaths.save_version=0
b.ops.wm.save_as_mainfile(filepath=str(out/'ThrillRides-v2.blend'))

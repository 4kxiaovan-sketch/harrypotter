from pathlib import Path
exec(Path(__file__).with_name('parts.py').read_text())
def hall():
    base(.83,.56)
    for j in [-1,1]:
        arch(j*.287,-.285,.159,.144,.24,False,True)
    for i in range(3):
        box(stone if i==0 else cream,0,-.39+i*.034,.017+i*.032,.33,.19-i*.041,.034,0,.005)
    arch(0,-.296,.097,.19,.293,True)
    for j in [-1,1]:
        cone(cream,j*.145,-.366,.27,.029,.024,.35,10)
        for z in [.113,.416]:
            box(gold,j*.145,-.366,z,.072,.073,.032,0,.005)
    box(cream,0,-.34,.45,.404,.178,.045,0,.008)
    for i in range(4):
        # Rectangular hipped roof courses
        o=cone(teal if i%2 else '218f85',0,0,.528+i*.055,.66-i*.075,.598-i*.075,.07,4)
        o.scale.y=.73
        o.scale.x=1+i*.055
    box(gold,0,0,.734,.552,.335,.028,0,.006)
    box(cream,0,-.2,.663,.256,.275,.44,0,.009)
    for z in [.623,.875]:box(gold,0,-.2,z,.293,.304,.029,0,.005)
    for c,y,r in [(gold,-.35,.109),(ivory,-.362,.092)]:
        cone(c,0,y,.75,r,r,.024,24,True)
    for i in range(12):
        a=i*pi/6
        box(dark,.078*sin(a),-.377,.75+.078*cos(a),.008,.01,.018,a)
    dot(gold,0,-.398,.75,.015,.012,.015)
    # Patinated copper cupola, standing seams, lantern and a stellar finial.
    for z,r,c in [(.902,.198,wood),(.928,.209,gold),(.959,.181,teal)]:
        cone(c,0,-.2,z,r,r,.032,24)
    profile=[(.967,.192),(.997,.195),(1.06,.181),(1.126,.139),(1.18,.074)]
    for j,((z,r),(h,t)) in enumerate(zip(profile,profile[1:])):
        cone(['227878','298e87','3e9d90','62ab91'][j],0,-.2,(z+h)/2,r,t,h-z,24)
        for i in range(8):
            a=i*pi/4
            u=box('c99b51',(r+t)*.5*sin(a),-.2-(r+t)*.5*cos(a),(h+z)*.5,.012,.012,math.hypot(h-z,t-r)+.004,0,0,math.atan2(t-r,h-z))
            u.rotation_euler.z=a
    cone(gold,0,-.2,1.193,.079,.067,.038,16)
    cone('ffe19a',0,-.2,1.25,.048,.048,.09,8)
    for i in range(4):
        cone(wood,.049*sin(i*pi/2),-.2+.049*cos(i*pi/2),1.25,.007,.007,.09,6)
    cone(teal,0,-.2,1.323,.087,.006,.093,12)
    star(0,-.2,1.414,.078)
    for side in [-1,1]:
        for i in range(3):
            box(ivory,side*.397,-.287,.164+i*.089,.06,.041,.076,0,.004)
        for i in range(4):
            box('196460',side*.299,-.015+i*.066,.666-.024*i,.135,.052,.018,0,.003,-.37)
        start=len(parts)
        arch(side*.29,.26,.14,.14,.244,False,True)
        for o in parts[start:]:o.location.y=.56-o.location.y
    for i in range(7):
        box(gold,(i-3)*.049,-.424,.457,.025,.023,.033,0,.003)
    for j in [-1,1]:
        box(wood,j*.092,-.37,.517,.218,.126,.056,j*.5,.008)
        box(cream,j*.092,-.435,.529,.224,.026,.03,j*.5,.004)
        box(cream,j*.26,-.204,.588,.112,.131,.136)
        arch(j*.26,-.27,.544,.086,.111)
        box(mint,j*.26,-.205,.66,.138,.169,.044,0,.008)
    star(0,-.451,.51,.042)
def baker():
    base(.73,.586)
    arch(.202,-.301,.045,.17,.314,True)
    box(stone,.202,-.374,.023,.204,.161,.046,0,.006)
    arch(-.113,-.30,.123,.342,.266,False,True)
    for z in [.151,.233]:
        box(wood,-.114,-.35,z,.326,.07,.018)
        for j in range(3):dot('ee9120',-.213+j*.1,-.355,z+.032,.047,.035,.029)
    awning(-.056,-.367,.427,.619,red)
    o=cone(cream,0,0,.668,.505,.001,.36,4)
    o.rotation_euler.z=0
    for p in o.data.vertices:
        p.co.x=.368 if p.co.x>0 else -.368
        if p.co.z>0:p.co.x*=.001
        p.co.y=.294 if p.co.y>0 else -.294
    for j in [-1,1]:
        box(wood,j*.208,0,.669,.606,.724,.069,j*.76,.011)
        for i in range(5):
            for k in range(6):
                box([red,'ef6138','d64527'][(k+2*i)%3],j*(.39-i*.082),(k-2.5)*.119,.55+i*.078,.16,.119,.043,j*.76,.006)
    box(wood,0,0,.911,.095,.782,.087,0,.014)
    for i in range(5):box(stone if i%2 else cream,.245,.128,.706+i*.049,.122,.13,.049,0,.004)
    box(wood,.245,.128,.945,.154,.16,.053,0,.009)
    dot('f59021',0,-.341,.647,.149,.055,.082,16).rotation_euler.y=-.24
    for j in [-1,0,1]:box(cream,j*.052,-.394,.663+j*.012,.015,.009,.049,-.39,.004)
    for j in [-1,1]:
        for k in range(3):dot(gold,j*(.155+.021*k),-.321,.536+.014*k,.016,.016,.028,6).rotation_euler.y=j*.62
def cafe():
    for c,z,a,t,h in [(cream,.359,.385,.38,.714),(wood,.04,.407,.407,.077),('a2d4bf',.585,.387,.386,.247),(teal,.464,.411,.411,.03),(teal,.745,.45,.29,.105),(mint,.824,.355,.164,.105),(gold,.888,.183,.183,.03),(ivory,.959,.115,.164,.132),(wood,1.027,.14,.14,.008)]:
        cone(c,0,0,z,a,t,h,32)
    b.ops.mesh.primitive_torus_add(major_segments=16,minor_segments=6,major_radius=.058,minor_radius=.017)
    finish(ivory,.166,0,.971,(pi/2,0,0))
    for i in range(8):
        first=len(parts)
        arch(0,-.38,.07,.21,.306,i==1)
        if i%2:arch(0,-.387,.518,.114,.156,False,True)
        for o in parts[first:]:
            from mathutils import Matrix
            m=Matrix.Rotation(i*pi/4,3,'Z')
            o.location=m@o.location
            o.rotation_euler=(m@o.rotation_euler.to_matrix()).to_euler()
    for i in range(24):
        a=i*pi/12
        c=gold if i%2 else ivory
        o=box(c,.417*sin(a),-.417*cos(a),.407,.114,.119,.029,0,.004,.69)
        o.rotation_euler.z=a
        o=cone(c,.458*sin(a),-.458*cos(a),.372,.058,.058,.024,12,True)
        o.rotation_euler.z=a
    for j in [-1,0,1]:dot(ivory,j*.077,-.394,.572 if j else .602,.083,.045,.067 if j else .092,12)
    star(0,-.445,.59,.05)
stats={}
for idx,fn in enumerate([hall,baker,cafe]):
    parts=[]
    fn()
    b.ops.object.select_all(action='DESELECT')
    for o in parts:o.select_set(True)
    o=parts[0]
    b.context.view_layer.objects.active=o
    b.ops.object.join()
    b.ops.object.transform_apply(location=True,rotation=True,scale=True)
    extent=max(max(abs(v.co.x),abs(v.co.y)) for v in o.data.vertices)
    scale=min(1,.487/extent)
    bottom=min(v.co.z for v in o.data.vertices)
    for v in o.data.vertices:
        v.co.z-=bottom
        v.co*=scale
    o.data.update()
    b.context.view_layer.update()
    o.name=fn.__name__
    path=out/(o.name+'.glb')
    b.ops.export_scene.gltf(filepath=str(path),use_selection=True,export_animations=False,export_texcoords=False)
    stats[o.name]=[len(o.data.loop_triangles),path.stat().st_size,list(o.dimensions)]
    o.rotation_euler.z=-.36
    o.location.x=1.35*(idx-1)
print(stats)
(out/'stats.json').write_text(json.dumps(stats,indent=2))
b.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.002))
floor=b.data.materials.new('Sand')
floor.diffuse_color=(.82,.72,.56,1)
b.context.object.data.materials.append(floor)
b.ops.object.light_add(type='AREA',location=(-3,-4,6))
light=b.context.object
light.rotation_euler=(-light.location).to_track_quat('-Z','Y').to_euler()
light.data.energy=620
light.data.shape='DISK'
light.data.size=4
b.ops.object.camera_add(location=(0,-6,3.35))
cam=s.camera=b.context.object
cam.rotation_euler=(Vector((0,0,.53))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO'
cam.data.ortho_scale=4.25
s.render.filepath=str(out/'preview.png')
for area in b.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.region_3d.view_perspective='CAMERA'
        area.spaces.active.shading.color_type='VERTEX'
        area.spaces.active.overlay.show_overlays=False
b.context.preferences.filepaths.save_version=0
b.ops.wm.save_as_mainfile(filepath=str(out/'Starbay.blend'))
b.ops.render.render(write_still=True)

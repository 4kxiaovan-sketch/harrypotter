/* Mistbell Island residents. All meshes are authored here in local model space. */
(function (T) {
  'use strict';
  const geom = new Map(), mats = new Map(), PI = Math.PI, TAU = PI * 2;
  const V = (x,y,z) => new T.Vector3(x,y,z);
  const memo = (key, create) => {
    if (!geom.has(key)) geom.set(key, create());
    return geom.get(key);
  };
  const dark = 0x422523, ink = 0x321d20, pearl = 0xfff9e9, cream = 0xffedc6;
  const gold = 0xffbf3b, brass = 0xae6421, leather = 0x98512e, boot = 0x643731;
  const teal = 0x18857e, pine = 0x124d50, pink = 0xff8c79;
  function group(parent,x=0,y=0,z=0) {
    const g = new T.Group(); g.position.set(x,y,z); parent.add(g); return g;
  }
  function mesh(p,shape,c,x,y,z,a=1,b=1,d=1) {
    if (!mats.has(c)) {
      const metallic = c===gold || c===brass;
      mats.set(c,new T.MeshStandardMaterial({color:c,roughness:metallic?.48:c===ink?.36:.82,metalness:metallic?.2:0}));
    }
    const m=new T.Mesh(shape,mats.get(c));
    m.position.set(x,y,z); m.scale.set(a,b,d);
    m.castShadow = Math.max(a,b,d)>.09; m.receiveShadow=false; p.add(m); return m;
  }
  function ball(p,c,x,y,z,a,b=a,d=a) {
    const n = a>.32 ? 36 : Math.max(a,b,d)>.145 ? 20 : 12;
    return mesh(p,memo('s'+n,()=>new T.SphereGeometry(1,n,n*.65|0)),c,x,y,z,a,b,d);
  }
  function block(p,c,x,y,z,w,h,d,r=.015) {
    const shape=memo(['b',w,h,d,r].join(),()=>{
      const g=new T.BoxGeometry(w,h,d,6,6,6); g.clearGroups();
      const v=g.attributes.position, n=g.attributes.normal;
      const limit=V(w/2-r,h/2-r,d/2-r), min=limit.clone().negate();
      for(let i=0;i<v.count;i++){
        const v0=V().fromBufferAttribute(v,i), base=v0.clone().clamp(min,limit);
        const norm=v0.sub(base).normalize();
        n.setXYZ(i,norm.x,norm.y,norm.z);
        base.addScaledVector(norm,r); v.setXYZ(i,base.x,base.y,base.z);
      }
      return g;
    });
    return mesh(p,shape,c,x,y,z);
  }
  function ring(p,c,x,y,z,r,t) {
    return mesh(p,memo(['o',r,t].join(),()=>new T.TorusGeometry(r,t,7,32)),c,x,y,z);
  }
  function surface(vertices,indices) {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setIndex(indices); g.computeVertexNormals(); return g;
  }
  // A curved, tapering spindle. Each knot stores x, y, z and the local radius.
  function sweep(p,c,knots,detail=15,sides=9) {
    const shape=memo(['t',detail,sides,...knots].join(),()=>{
      const points=knots.map(k=>V(k[0],k[1],k[2]));
      const curve=new T.CatmullRomCurve3(points,false,'catmullrom',.5);
      const frames=curve.computeFrenetFrames(detail,false), verts=[], idx=[];
      for(let i=0;i<=detail;i++){
        const t=i/detail, pt=curve.getPointAt(t), u=curve.getUtoTmapping(t)*(knots.length-1);
        const k=Math.min(knots.length-2,Math.floor(u));
        const r=Math.max(.0001,knots[k][3]*(1-u+k)+knots[k+1][3]*(u-k));
        for(let j=0;j<sides;j++){
          const rad=TAU*j/sides;
          const v=pt.clone().addScaledVector(frames.normals[i],Math.cos(rad)*r).addScaledVector(frames.binormals[i],Math.sin(rad)*r);
          verts.push(v.x,v.y,v.z);
          if(i<detail) {
            const a=i*sides+j,b=i*sides+(j+1)%sides;
            idx.push(a,b,a+sides,b,b+sides,a+sides);
          }
        }
      }
      return surface(verts,idx);
    });
    return mesh(p,shape,c,0,0,0);
  }
  const cord=(p,c,points,r=.009)=>sweep(p,c,points.map(v=>[...v,r]),Math.max(6,points.length*3),7);
  // Patches follow the face curvature so the markings hold up in profile.
  function marking(p,c,tag,lo,hi,bottom,top,lift=1.007) {
    const g=memo(tag,()=>{
      const verts=[], idx=[], cols=40, rows=10;
      for(let j=0;j<=rows;j++) for(let i=0;i<=cols;i++){
        const a=lo+(hi-lo)*i/cols, b=bottom(a)+(top(a)-bottom(a))*j/rows;
        verts.push(.468*Math.sin(a)*Math.cos(b)*lift,.396*Math.sin(b)*lift,.397*Math.cos(a)*Math.cos(b)*lift);
        const v=j*(cols+1)+i;
        if(j<rows&&i<cols)idx.push(v,v+1,v+cols+1,v+1,v+cols+2,v+cols+1);
      }
      return surface(verts,idx);
    });
    return mesh(p,g,c,0,0,0);
  }
  function letter(p,x,y,z,size,seal=true) {
    const g=group(p,x,y,z); g.scale.setScalar(size);
    block(g,0xffebbc,0,0,0,.28,.18,.034,.015);
    cord(g,0xc58245,[[-.127,.078,.018],[0,-.008,.02],[.127,.078,.018]],.006);
    if(seal)ball(g,0xd7472c,0,-.015,.023,.032,.031,.012);
    return g;
  }
  function daisy(p,x,y,z,size) {
    const g=group(p,x,y,z); g.scale.setScalar(size);
    for(let i=0;i<5;i++) {
      const a=TAU*i/5;
      ball(g,pearl,-Math.sin(a)*.038,Math.cos(a)*.038,0,.025,.036,.014).rotation.z=a;
    }
    ball(g,gold,0,0,.017,.031,.031,.016);return g;
  }
  function mailbag(body) {
    cord(body,leather,[[-.269,.385,.08],[-.18,.464,.196],[0,.58,.234],[.16,.676,.157],[.199,.696,.013],[.135,.649,-.182],[-.085,.505,-.231],[-.255,.382,-.062]],.028);
    const bag=group(body,-.251,.33,.159);bag.rotation.set(-.08,-.47,-.11);
    block(bag,0x733727,0,0,0,.286,.218,.126,.045);
    block(bag,0xb96334,0,.038,.041,.301,.143,.083,.034);
    block(bag,leather,0,-.018,.082,.06,.102,.022,.01);
    ball(bag,gold,0,-.043,.099,.017,.017,.009);
    letter(bag,0,.043,.089,.44,false);
  }
  function cap(p) {
    const g=group(p,0,.32,.015);g.rotation.x=-.17;g.rotation.z=.045;
    ball(g,pine,0,.006,0,.297,.085,.285);
    ball(g,teal,0,.062,-.02,.337,.118,.306);
    ball(g,0x123f4c,0,-.017,.218,.267,.034,.159);
    ball(g,0xf5ad32,0,.013,.243,.244,.019,.064);
    ball(g,brass,0,.073,.281,.078,.076,.023);
    ball(g,gold,0,.075,.298,.067,.067,.02);
    letter(g,0,.076,.318,.32,false);
    ball(g,pine,0,.181,-.017,.032,.021,.032);
  }
  function strawHat(p) {
    const g=group(p,0,.334,-.019); g.rotation.x=-.21;g.rotation.z=-.04;
    ball(g,0xd79036,0,0,0,.562,.038,.512);
    ball(g,0xffd06a,0,.022,0,.548,.032,.502);
    ball(g,0xedac46,0,.069,-.015,.367,.152,.334);
    ball(g,0xb35a29,0,.081,-.009,.374,.066,.346);
    ball(g,0xffc45f,0,.112,-.015,.359,.116,.339);
    ball(g,0x548b3b,.215,.128,.27,.084,.035,.021).rotation.z=.67;
    daisy(g,.156,.112,.316,1.04);
  }
  function cloak(p,c) {
    const g=group(p,0,.654,-.09);
    ball(g,c,0,-.16,-.115,.353,.263,.113).rotation.x=.45;
    const hem=ball(g,gold,0,-.334,-.21,.36,.057,.126);hem.rotation.x=.18;
    ball(g,c,0,-.312,-.21,.373,.061,.134);
    for(const s of [-1,1]){
      ball(g,c,.222*s,-.058,.101,.207,.131,.214).rotation.z=-.44*s;
      cord(g,gold,[[s*.02,-.015,.321],[s*.18,-.09,.323],[s*.328,-.147,.26],[s*.401,-.149,.127]],.011);
    }
    ball(g,brass,0,-.018,.336,.068,.068,.026);
    ball(g,gold,0,-.018,.349,.054,.054,.022);
    ball(g,pearl,0,-.015,.369,.019);
    return g;
  }

  window.makeVillager=function(name) {
    const bunny=name==='咕噜', lion=name==='木子', eagle=name==='淼大爷';
    const badger=name==='小谷子', snake=name==='白白';
    const fox=!(bunny||lion||eagle||badger||snake), post=fox||bunny;
    const fur=fox?0xef672b:bunny?0xc48658:lion?0xffab3f:eagle?0xfff2d9:badger?0xffe9c8:0x8ece64;
    const uniform=post?teal:lion?0xb52632:eagle?0x344b97:badger?0xffb829:0x177962;
    const root=new T.Group(), body=group(root), skull=group(body,0,snake?1.066:1.037,.023);
    root.name=name||'绵绵'; skull.name='head'; body.name='rig';
    const eyes=[],ears=[],arms=[],legs=[];
    let tail, cape, carried, tuft;
    const sides=[-1,1];
    ball(skull,fur,0,0,0,.468,.396,.397);
    if (!eagle) {
      const top = a=>-.066-.139*Math.sin(Math.abs(a)*2.7)+.062*Math.abs(a);
      marking(skull,snake?0xffedab:badger?0xfff2d9:cream,'cheeks',-1.94,1.94,()=>-1.49,top);
    }
    if (snake) {
      marking(skull,0x529a51,'capmark',-1.95,1.95,a=>.72-.25*Math.cos(4*a),()=>1.54);
      for(const s of sides){
        ball(skull,0x64a853,s*.36,.084,.236,.037,.034,.021).rotation.y=s*.73;
        ball(skull,0xa9d875,s*.313,.174,.228,.029,.027,.027);
      }
    }
    for(const s of sides){
      if (badger) {
        marking(skull,0x554138,'stripe'+s,s<0?-1.69:.112,s<0?-.112:1.69,
          a=>-.243+.44*Math.pow(Math.abs(a)-.54,2),
          a=>Math.min(1.48,.1+3.4*(Math.abs(a)-.105)),1.013);
      }
      // Articulated eye socket, paired catchlights and a chestnut lower iris.
      const socket=group(skull,.187*s,.023,eagle?.372:.368);
      socket.rotation.y=.355*s;
      const eye=group(socket); eyes.push(eye);
      if (badger) ball(eye,0xffe8c8,0,.002,-.006,.069,.087,.025);
      ball(eye,ink,0,0,.005,.061,.08,.032);
      ball(eye,0x824425,.001,-.04,.025,.042,.029,.012);
      ball(eye,pearl,-.018,.03,.036,.018,.021,.009);
      ball(eye,0xffe2a7,.019,-.036,.037,.009,.009,.005);
      const browColor=badger?0x372521:eagle?0x936949:snake?0x386b43:0x78402a;
      sweep(skull,browColor,[[.126*s,.145,.358,.004],[.168*s,.166,.337,.015],[.209*s,.16,.319,.011],[.232*s,.143,.314,.002]],10,7);
      const cheek=ball(skull,snake?0xf59876:pink,.282*s,-.087,.312,.08,.037,.013);
      cheek.rotation.order='YXZ'; cheek.rotation.y=.569*s;cheek.rotation.x=.173;
      if (fox || lion || badger || eagle) {
        const shade=eagle?pearl:lion?0xffb64b:cream;
        sweep(skull,shade,[[.288*s,-.102,.212,.071],[.386*s,-.118,.138,.084],[.502*s,-.118,.081,.004]],12,10);
        sweep(skull,shade,[[.275*s,-.166,.178,.073],[.366*s,-.189,.144,.055],[.453*s,-.217,.085,.002]],12,9);
      }
      if (eagle) {
        const specs=ring(skull,0xb87927,s*.187,.022,.411,.126,.014);
        specs.rotation.y=s*.27;
        cord(skull,brass,[[s*.31,.037,.381],[s*.391,.043,.296],[s*.451,.015,.133]],.014);
      }
    }
    if (eagle) {
      cord(skull,brass,[[-.069,.036,.448],[0,.061,.46],[.069,.036,.448]],.013);
      ball(skull,0xde7726,0,-.085,.413,.082,.057,.062);
      sweep(skull,0xffb729,[[0,-.033,.36,.063],[0,-.04,.435,.086],[0,-.063,.491,.05],[0,-.127,.513,.006]],16,13);
      cord(skull,0x8b4927,[[-.074,-.08,.445],[0,-.099,.484],[.074,-.08,.445]],.008);
      tuft=group(skull,0,.308,-.038);
      sweep(tuft,0xfff6dd,[[-.118,-.019,0,.076],[.012,.076,0,.091],[.09,.202,.018,.043],[.154,.25,.057,.003]],16,10);
      sweep(tuft,0xffe4b7,[[-.012,0,.087,.083],[.115,.069,.096,.056],[.239,.103,.112,.002]]);
      sweep(tuft,pearl,[[.007,.026,.079,.064],[-.091,.09,.075,.054],[-.175,.177,.096,.003]]);
      for(const s of sides) {
        sweep(skull,0xffebcc,[[s*.27,.185,-.016,.09],[s*.402,.129,-.016,.079],[s*.51,.079,-.05,.002]]);
        sweep(skull,0xffefd8,[[s*.337,.03,-.046,.108],[s*.425,-.034,-.05,.079],[s*.533,-.071,-.114,.002]]);
      }
    } else if (snake) {
      for(const s of sides)ball(skull,0x694934,s*.031,-.057,.397,.009,.012,.007);
      cord(skull,0x512529,[[-.094,-.096,.384],[-.045,-.129,.382],[.018,-.134,.381],[.079,-.096,.386]],.011);
      ball(skull,0x6f3030,0,-.134,.373,.06,.046,.016);
      ball(skull,0xff8478,0,-.156,.373,.039,.019,.012);
    } else {
      const muzzle=badger?0xfff3d7:0xffefce;
      for(const s of sides)ball(skull,muzzle,s*.062,-.104,.35,.102,.071,.073);
      ball(skull,bunny?0x77402b:dark,0,-.06,.428,.048,.032,.027);
      ball(skull,0xdd9d7a,-.016,-.048,.45,.011,.006,.004);
      cord(skull,dark,[[0,-.073,.43],[0,-.105,.426]],.007);
      for(const s of sides)cord(skull,dark,[[0,-.103,.427],[s*.036,-.129,.426],[s*.073,-.126,.425],[s*.097,-.104,.422]],.008);
      if(bunny || lion){
        ball(skull,0x783026,0,-.147,.413,.046,.045,.011);
        ball(skull,0xfe8574,0,-.168,.422,.033,.016,.007);
      }
    }
    if (lion) {
      // Overlapping mane curls wrap behind the face in a complete rosette.
      ball(skull,0xa83323,0,.019,-.139,.535,.491,.31);
      for(let i=0;i<12;i++){
        const a=i*TAU/12;
        const curl=ball(skull,i%3===0?0xe65929:0xcb4020,Math.sin(a)*.44,Math.cos(a)*.403,-.094,.16,.148,.163);
        curl.rotation.z=.35-a;
      }
      tuft=group(skull,0,.352,.134);
      sweep(tuft,0xea6829,[[-.134,-.023,-.058,.05],[-.015,.022,.035,.082],[.065,.022,.087,.062],[.107,-.049,.106,.004]]);
    }
    if (!eagle && !snake) for(const s of sides){
      const ear=group(skull,s*(post?.304:.355),post?.233:.238,-.069);
      const angle=-s*(fox?.28:bunny?.225:.46);
      ears.push({ear,angle,s}); ear.rotation.z=angle;
      if(fox){
        const geo=memo('fox-ear',()=>{
          const g=new T.SphereGeometry(1,20,16), p=g.attributes.position;
          for(let i=0;i<p.count;i++){
            const y=p.getY(i), w=.85-.48*y;
            p.setXYZ(i,p.getX(i)*w,y,p.getZ(i)*w);
          }
          g.computeVertexNormals();return g;
        });
        mesh(ear,geo,0xbe4120,0,.124,0,.181,.238,.128);
        mesh(ear,geo,0xfb8a38,0,.102,.024,.173,.227,.128);
        mesh(ear,geo,0xffb596,0,.12,.078,.115,.164,.086);
      } else if (bunny) {
        ball(ear,fur,0,.208,0,.117,.326,.101);
        ball(ear,0xff9b81,0,.208,.056,.073,.246,.049);
      } else {
        ball(ear,badger?0x4b3632:0xffbb59,0,.042,.048,.122,.13,.084);
        ball(ear,badger?0x986659:0xfd9170,0,.042,.112,.071,.078,.024);
      }
    }
    if (bunny) cap(skull);
    if (fox || eagle) {
      const hat=group(skull,0,.335,0);hat.rotation.z=fox?-.1:.15;
      const wool=fox?0x21445a:0x273766;
      ball(hat,wool,0,0,0,.412,.051,.382);
      sweep(hat,wool,[[0,0,0,.299],[0,.132,0,.223],[.04,.294,0,.128],[.134,.391,0,.063],[.243,.363,.03,.004]],18,12);
      ball(hat,gold,0,.069,0,.275,.038,.272);
      ball(hat,brass,0,.095,.249,.07,.07,.018);
      ball(hat,fox?0x43baa0:0x78abff,0,.098,.269,.047,.047,.019);
    }
    if (badger) strawHat(skull);

    if(!snake) {
      const shirt=post?uniform:0xffe8b5, trouser=post?pine:badger?uniform:eagle?0x263969:0x80422d;
      ball(body,trouser,0,.333,-.017,.259,.177,.218);
      ball(body,shirt,0,.493,0,.275,.278,.232);
      ball(body,post?0x135b59:badger?uniform:leather,0,.38,-.005,.28,.071,.23);
      if(post){
        for(const s of sides) {
          const lapel=ball(body,0x2ea498,.089*s,.623,.164,.085,.094,.036);
          lapel.rotation.z=-s*.61;
        }
        for(const y of [.485,.413])ball(body,gold,.032,y,.232,.018,.018,.011);
        mailbag(body);
      } else if(badger){
        block(body,uniform,0,.453,.211,.284,.207,.056,.025);
        block(body,0xd98f1c,0,.435,.245,.156,.1,.026,.012);
        for(const s of sides){
          cord(body,0x72402e,[[s*.111,.531,.231],[s*.174,.639,.166],[s*.194,.681,.047],[s*.158,.658,-.132],[s*.102,.395,-.212]],.027);
          ball(body,gold,.119*s,.522,.249,.026,.026,.016);
        }
      } else {
        cape=cloak(body,uniform);
        if(lion)block(body,gold,0,.383,.23,.123,.088,.026,.012);
        if(eagle)mailbag(body);
      }
      for(const s of sides) {
        const leg=group(body,.132*s,.32,0);
        legs.push({leg,s});
        ball(leg,trouser,0,-.062,0,.109,.111,.11);
        ball(leg,eagle?0xf3a332:bunny?cream:boot,0,-.144,0,.086,.096,.089);
        const shoe=group(leg,0,-.223,.039);shoe.rotation.y=s*.12;
        ball(shoe,eagle?0xb76826:bunny?0xc4814b:0x492f28,0,-.055,.006,.119,.042,.148);
        ball(shoe,eagle?0xf5ab3c:bunny?0xffdfab:leather,0,-.008,.008,.119,.083,.15);
        if(!eagle&&!bunny) {
          ball(shoe,boot,0,.035,-.02,.114,.058,.109);
          block(shoe,gold,0,.037,.086,.059,.038,.016,.007);
        }
        const arm=group(body,.241*s,.594,0);
        const raised=(bunny&&s===1)||(lion&&s===1);
        const tilt=raised?-1.26:badger?-.9:post&&s===-1?-.03:-.28;
        arm.rotation.order='ZXY';arm.rotation.z=s*(badger?.09:raised?.47:.336);
        arm.rotation.x=tilt;arms.push({arm,s,tilt,raised});
        const sleeve=post?uniform:eagle?0x303d70:badger?cream:0xffd592;
        ball(arm,sleeve,0,-.092,0,.095,.153,.104);
        ball(arm,post?0xf9bd4a:eagle?0x2a3464:0xffc575,0,-.174,0,.098,.048,.104);
        ball(arm,badger?0x4f3630:eagle?0x2d345b:fox?0x6b3526:fur,0,-.226,.013,.087,.096,.084);
        if(raised)carried=arm;
      }
      tail=group(body,0,.321,-.15);
      if (fox) {
        sweep(tail,0xe95721,[[0,0,0,.067],[.13,.018,-.124,.108],[.296,.094,-.19,.156],[.42,.208,-.211,.136],[.456,.261,-.19,.091]],22,14);
        sweep(tail,cream,[[.39,.166,-.219,.114],[.43,.219,-.207,.137],[.492,.328,-.188,.089],[.524,.449,-.123,.004]],18,13);
      } else if(bunny) {
        ball(tail,cream,0,.011,-.105,.121);
        letter(carried,.018,-.29,.113,1.02).rotation.x=1.04;
      } else if(lion){
        sweep(tail,fur,[[0,0,0,.039],[-.155,-.102,-.197,.03],[-.361,-.074,-.165,.028],[-.455,.08,-.146,.032]]);
        sweep(tail,0xc8421f,[[-.422,.011,-.155,.024],[-.47,.09,-.13,.079],[-.521,.168,-.1,.005]]);
        const lamp=group(body,.393,.285,.213);
        ring(lamp,brass,0,.129,0,.06,.012);
        ball(lamp,0xffcb44,0,0,0,.089,.11,.089);
        for (const s of sides)ball(lamp,brass,0,.09*s,0,.095,.034,.094);
      } else if(eagle) {
        for(const s of [-1,0,1])ball(tail,0x2a385a,.073*s,-.015,-.141,.072,.062,.181).rotation.y=-s*.32;
      } else {
        ball(tail,0x473936,0,.011,-.094,.108,.114,.135);
        const pot=group(body,0,.399,.285); pot.rotation.x=.105;
        ball(pot,0xc46641,0,0,0,.124,.132,.119);
        ball(pot,0xee8a50,0,.077,0,.147,.045,.145);
        ball(pot,0x714339,0,.101,0,.12,.025,.115);
        cord(pot,0x4a8736,[[0,.103,0],[0,.163,0],[.022,.201,.018]],.01);
        for(const s of sides)ball(pot,s===1?0x99d249:0x67b449,s*.046,.181,.005,.079,.033,.038).rotation.z=s*.52;
      }
    } else {
      const green=0x6db955, light=0xffe3a5;
      // The coil sits on the floor. The undulating neck has separate pale belly plates.
      const coil=[];
      for(let i=0;i<=16;i++){
        const a=i*TAU/16;
        coil.push([.357*Math.sin(a),.157+.032*(1-Math.cos(a)),.264*Math.cos(a)-.035,.155]);
      }
      sweep(body,green,coil,56,14);
      sweep(body,green,[[.06,.195,-.14,.17],[-.098,.38,-.071,.172],[-.123,.533,-.02,.162],[-.055,.74,.02,.172],[.007,.817,.043,.194]],30,15);
      for(let i=0;i<4;i++) {
        const y=.316+i*.113;
        ball(body,light,-.04-.053*Math.sin(PI*i/3),y,.067+i*.028,.138,.096,.066);
      }
      for(let i=0;i<6;i++) {
        const a=(i-2.5)*.371;
        ball(body,0x97cd5b,.44*Math.sin(a),.285,.332*Math.cos(a)-.021,.048,.016,.042);
      }
      ball(body,uniform,-.09,.543,.012,.259,.103,.218).rotation.z=.12;
      ball(body,0x135c49,-.09,.486,.012,.251,.077,.193).rotation.z=-.12;
      ball(body,uniform,.104,.393,.146,.087,.19,.042).rotation.z=.47;
      ball(body,uniform,-.221,.405,.183,.081,.177,.051).rotation.z=-.45;
      ball(body,brass,-.041,.517,.228,.072,.071,.023);
      ball(body,gold,-.041,.519,.246,.06,.06,.022);
      ball(body,0x45ac82,-.041,.52,.259,.041,.041,.025);
      tail=group(body,.298,.179,-.097);
      sweep(tail,green,[[0,0,0,.123],[.206,.136,-.022,.095],[.254,.317,.014,.07],[.181,.442,.078,.046],[.152,.481,.122,.005]],26,13);
      for(let i=0;i<4;i++)ball(tail,0xa1d16b,.255-i*.006,.177+i*.054,.036+i*.016,.027,.04,.022);
      daisy(tail,.107,.113,.1,.84).rotation.y=.42;
    }
    const offset=fox?0:bunny?1.58:lion?2.3:eagle?4.25:badger?3.1:5.66;
    if(fox){
      const flight=group(skull,0,.01,.005);
      for(const side of [-1,1]){
        ring(flight,brass,side*.18,.022,.441,.154,.025).rotation.y=side*.29;
      }
      ball(flight,gold,0,.036,.49,.044,.026,.021);
      const mantle=group(body,0,.026,-.12);
      ball(mantle,0x343a81,0,.358,-.11,.344,.308,.145);
      for(const s of [-1,1])ball(mantle,0xffd260,.29*s,.484,.154,.053,.051,.037);
      root.userData.dress=(glasses,cloak)=>{flight.visible=glasses;mantle.visible=cloak}
    }
    root.userData.animate=function(t,moving){
      const s=t+offset, breath=Math.sin(s*2.54), step=Math.sin(s*10.8);
      const pace=moving?1:0;
      body.position.y=(breath+1)*.005+pace*Math.abs(step)*.045;
      body.rotation.z=pace*step*.038+(!moving&&snake?Math.sin(s*2.1)*.035:0);
      body.rotation.y=pace*step*.047;
      skull.rotation.x=-.252+breath*.023+pace*Math.sin(2*s*10.8)*.024;
      skull.rotation.y=Math.sin(s*1.19)*.065*(1-pace*.68);
      skull.rotation.z=Math.sin(s*1.69)*.027-pace*step*.033;
      const blink=(s+.64)%4.31;
      const opened=blink<.155?Math.max(.059,Math.abs((blink-.0775)/.0775)):1;
      for(const eye of eyes)eye.scale.y=opened;
      for(const {ear,angle,s:side} of ears) {
        ear.rotation.z=angle+side*.029*Math.sin(s*3.22)+pace*.056*step;
        ear.rotation.x=Math.sin(s*2.21+side)*.04+pace*.066*Math.sin(s*10.8+side);
      }
      for(const {leg,s:side} of legs){
        leg.rotation.x=side*step*.566*pace;
        leg.position.y=.32+Math.max(0,Math.cos(s*10.8)*side)*.064*pace;
      }
      for(const {arm,s:side,tilt,raised} of arms){
        arm.rotation.x=tilt-side*step*pace*(raised?.16:.423)+breath*.032;
      }
      if(tail){
        tail.rotation.y=Math.sin(s*(moving?7:2.8))*(snake?.15:.265);
        tail.rotation.z=Math.sin(s*2.6)*.068+pace*.074*step;
      }
      if(tuft)tuft.rotation.x=.07*Math.sin(s*3.2)+pace*.116*step;
      if(cape)cape.rotation.x=.054*Math.sin(s*3.31)+pace*(.204+.092*step);
    };
    root.userData.animate(0,false);
    return root;
  };
})(window.THREE);

/* Mistbell Island. All dimensions are in world units. The front of each building faces +Z. */
(() => {
  'use strict';
  const T = window.THREE, PI = Math.PI, TAU = 2 * PI;
  const cream = 0xffe3b1, ivory = 0xfff0c9, sand = 0xdba871, stone = 0xc68a61;
  const wood = 0x9b5034, dark = 0x61362c, brass = 0xe79533, gold = 0xffc34d;
  const glass = 0xffbc50, ink = 0x503645, pine = 0x176858, leaf = 0x579f48;
  const red = [0xa1422c, 0xd9603c, 0xee7648, 0xe56b3f];
  const berry = [0x8d2935, 0xc5383b, 0xe04a42, 0xd64337];
  const green = [0x215945, 0x439761, 0x58ac66, 0x469358];
  const jade = [0x124958, 0x167867, 0x249580, 0x208575];
  const blue = [0x162e61, 0x2657a6, 0x326cca, 0x285fb2];
  const paints = new Map(), shapes = new Map();
  const up = new T.Vector3(0, 1, 0);
  function material(color) {
    if (!paints.has(color)) {
      const metal = color === brass || color === gold;
      const m = new T.MeshStandardMaterial({
        color, roughness: metal ? .33 : color === glass ? .26 : red.includes(color) ? .64 : .86,
        metalness: metal ? .24 : 0
      });
      if ([glass, 0xffdc6d, 0xf3a0e7].includes(color)) {
        m.emissive.setHex(color);
        m.emissiveIntensity = .28;
      }
      paints.set(color, m);
    }
    return paints.get(color);
  }
  function geometry(key, make) {
    if (!shapes.has(key)) shapes.set(key, make());
    return shapes.get(key);
  }
  function group(p, x=0, y=0, z=0, angle=0) {
    const g = new T.Group();
    g.position.set(x,y,z); g.rotation.y = angle; p.add(g); return g;
  }
  function mesh(p, geo, c, x=0, y=0, z=0) {
    const m = new T.Mesh(geo, material(c));
    m.position.set(x,y,z); m.castShadow = m.receiveShadow = true; p.add(m); return m;
  }
  function box(p,c,x,y,z,w,h,d) {
    const m = mesh(p,geometry('box',()=>new T.BoxGeometry()),c,x,y,z);
    m.scale.set(w,h,d); return m;
  }
  function ball(p,c,x,y,z,rx,ry=rx,rz=rx,n=8) {
    const m=mesh(p,geometry('ball'+n,()=>new T.SphereGeometry(1,n,Math.max(4, n/2))),c,x,y,z);
    m.scale.set(rx,ry,rz); return m;
  }
  function cyl(p,c,x,y,z,rt,rb,h,n=16,aspect=1) {
    const q = rt/rb, key = 'tube'+[n,q].join('/');
    const m = mesh(p,geometry(key,()=>new T.CylinderGeometry(q,1,1,n)),c,x,y,z);
    m.scale.set(rb,h,rb*aspect); return m;
  }
  function line(p,c,a,b,r,n=6) {
    const v = new T.Vector3(...b).sub(new T.Vector3(...a));
    const m=cyl(p,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,r,v.length(),n);
    m.quaternion.setFromUnitVectors(up,v.normalize()); return m;
  }
  function extrude(s,d) {
    return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:6}).translate(0,0,-d/2);
  }
  function profile(p,c,x,y,z,points,d) {
    const s=new T.Shape(points.map(([a,b])=>new T.Vector2(a,b)));
    s.closePath(); return mesh(p,extrude(s,d),c,x,y,z);
  }
  function round(p,c,x,y,z,w,h,d,r) {
    const key='round'+[w,h,d,r].join('/');
    const geo=geometry(key,()=>{
      const s=new T.Shape(), a=w/2, b=d/2;
      s.moveTo(-a+r,-b); s.lineTo(a-r,-b); s.absarc(a-r,-b+r,r,-PI/2,0);
      s.lineTo(a,b-r); s.absarc(a-r,b-r,r,0,PI/2);
      s.lineTo(-a+r,b); s.absarc(-a+r,b-r,r,PI/2,PI);
      s.lineTo(-a,-b+r); s.absarc(-a+r,-b+r,r,PI,1.5*PI);
      return new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:3})
        .translate(0,0,-h/2).rotateX(-PI/2);
    });
    return mesh(p,geo,c,x,y,z);
  }
  function arch(p,c,x,y,z,w,h,d) {
    const key='arch'+[w,h,d].join('/');
    return mesh(p,geometry(key,()=>{
      const s = new T.Shape(), r=w/2;
      s.moveTo(-r,0); s.lineTo(r,0); s.lineTo(r,h-r); s.absarc(0,h-r,r,0,PI);
      s.closePath(); return extrude(s,d);
    }),c,x,y,z);
  }
  function rim(p,c,x,y,z,r,t,angle=TAU) {
    return mesh(p,geometry('rim'+[r,t,angle],()=>new T.TorusGeometry(r,t,6,angle===TAU?24:14,angle)),c,x,y,z);
  }
  function ornament(p,x,y,z,size,c=gold) {
    const pts=[];
    for(let k=0;k<8;k++){
      const a=k*PI/4,r=k%2?.31:1;
      pts.push([Math.sin(a)*r*size*.76,Math.cos(a)*r*size]);
    }
    profile(p,c,x,y,z,pts,.035);
  }

  // Each course has a projecting lip. Three adjacent tones make the tiles readable at map scale.
  function roof(p,x,y,z,rx,rz,h,top,palette,rows=6,bend=1) {
    const g=group(p,x,y,z), ratio=rz/rx;
    cyl(g,palette[0],0,-.04,0,rx,rx*.98,.14,32,ratio);
    cyl(g,sand,0,-.135,0,rx*.966,rx*.96,.075,32,ratio);
    const batches=[[],[],[]];
    const coord=(a,r,height)=>[Math.sin(a)*r,height,Math.cos(a)*r*ratio];
    const rad=t=>top+(rx-top)*Math.pow(1-t,bend);
    for(let j=0;j<rows;j++) {
      const r=rad(j/rows), r2=rad((j+1)/rows), y0=h*j/rows, y1=h*(j+1)/rows;
      cyl(g,palette[0],0,(y0+y1)/2,0,r2,r,y1-y0,32,ratio);
      const count=Math.max(7,Math.round(TAU*r*.9/.43)), a=TAU/count;
      for(let i=0;i<count;i++) {
        const arr=batches[(i*7+j*13+Math.floor(i/4))%3], start=(i+(j%2)*.5)*a;
        for(let k=0;k<2;k++) {
          const u=start+(k===0?.024:.5)*a,v=start+(k===0?.5:.976)*a;
          const A=coord(u,r+.05,y0+.008), B=coord(v,r+.05,y0+.008);
          const C=coord(v,r2+.021,y1-.009), D=coord(u,r2+.021,y1-.009);
          const E=coord(u,r+.009,y0-.03), F=coord(v,r+.009,y0-.03);
          arr.push(...A,...B,...C,...A,...C,...D,...E,...F,...B,...E,...B,...A);
        }
      }
    }
    batches.forEach((data,i)=>{
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(data,3)); geo.computeVertexNormals();
      mesh(g,geo,palette[i+1]);
    });
    return g;
  }
  // Pitched roof with boxed rafters. Its ridge runs from front to back.
  function gable(p,x,y,z,w,d,h,pal,plaster,rotation=0,rows=5) {
    const g=group(p,x,y,z,rotation), a=w/2, sl=Math.hypot(a,h), tilt=Math.atan2(h,a);
    profile(g,plaster,0,-.07,0,[[-a+.15,0],[0,h],[a-.15,0]],d-.38);
    for(const s of [-1,1]) {
      const wing=group(g,s*a/2,h/2,0); wing.rotation.z=-s*tilt;
      box(wing,pal[0],0,0,0,sl+.08,.16,d);
      const n=Math.max(3,Math.round(d/.5));
      for(let j=0;j<rows;j++){
        const cx=s*(sl/2-(j+.5)*sl/rows);
        for(let k=0;k<n;k++){
          const t=box(wing,pal[1+(j+k+Math.floor(k/3))%3],cx,.1,(k-(n-1)/2)*d/n,sl/rows+.014,.078,d/n-.019);
          t.rotation.z=s*.058;
        }
      }
      for(const side of [-1,1]) {
        box(wing,wood,0,-.035,side*d/2,sl+.11,.2,.09);
        box(wing,sand,0,.024,side*(d/2+.05),sl+.11,.072,.032);
      }
    }
    line(g,pal[1],[0,h+.12,-d/2-.06],[0,h+.12,d/2+.06],.12,10);
    return g;
  }
  function windowArch(p,x,y,z,w,h,glassColor=glass,angle=0) {
    const g=group(p,x,y,z,angle);
    arch(g,ivory,0,-.055,0,w+.2,h+.16,.18);
    arch(g,dark,0,0,.09,w+.05,h+.04,.08);
    arch(g,glassColor,0,.055,.138,w-.084,h-.084,.039);
    box(g,wood,0,h*.49,.18,.045,h-.055,.052);
    box(g,wood,0,h*.56,.18,w-.03,.052,.052);
    box(g,cream,0,-.014,.1,w+.28,.108,.31);
    return g;
  }
  function door(p,x,z,color,w=1.06,h=1.78) {
    const g=group(p,x,.105,z);
    arch(g,sand,0,0,-.04,w+.44,h+.22,.22);
    arch(g,ivory,0,.04,.025,w+.34,h+.14,.2);
    arch(g,dark,0,.018,.124,w+.095,h+.045,.11);
    arch(g,color,0,.022,.173,w,h,.06);
    const shoulder=h-w/2;
    for(const s of [-1,1]){
      box(g,cream,s*(w/2+.124),shoulder+.01,.119,.2,.15,.22);
      box(g,sand,s*(w/2+.124),.11,.133,.22,.22,.24);
      box(g,0x613b30,s*w*.223,shoulder*.42,.208,w*.38,shoulder*.64,.017);
      box(g,color,s*w*.223,shoulder*.42,.22,w*.345,shoulder*.605,.027);
    }
    arch(g,dark,0,shoulder-.19,.212,w*.84,w*.45+.165,.035);
    arch(g,glass,0,shoulder-.145,.235,w*.75,w*.388+.148,.024);
    box(g,color,0,shoulder+.097,.262,.06,w*.42+.12,.04);
    box(g,color,0,shoulder+.021,.262,w*.805,.065,.039);
    box(g,color,0,shoulder*.43,.236,.047,shoulder*.85,.05);
    ball(g,brass,w*.32,shoulder*.71,.274,.088,.108,.045);
    ball(g,gold,w*.32,shoulder*.71,.329,.065);
    round(g,stone,0,-.047,.214,w+.59,.135,.51,.09);
    round(g,cream,0,.02,.213,w+.56,.065,.485,.08);
    return g;
  }
  function lantern(p,x,y,z) {
    const g=group(p,x,y,z);
    box(g,dark,0,.045,.026,.1,.38,.15);
    box(g,dark,0,.219,.105,.064,.067,.29);
    cyl(g,ink,0,.17,.229,.062,.184,.148,6);
    cyl(g,0xffdc6d,0,-.011,.229,.145,.111,.25,6);
    cyl(g,dark,0,-.165,.229,.137,.064,.087,6);
    ball(g,gold,0,-.234,.23,.045);
    for(const u of [-1,1])line(g,dark,[u*.1,-.13,.284],[u*.125,.12,.301],.016,5);
  }
  function pot(p,x,z,s=1,flower=0xf3718f,y=0) {
    const g=group(p,x,y,z); g.scale.setScalar(s);
    cyl(g,0xbd6141,0,.165,0,.235,.16,.33,10);
    cyl(g,0xf19654,0,.318,0,.253,.247,.09,10);
    cyl(g,dark,0,.369,0,.221,.221,.014,10);
    for(let i=0;i<7;i++){
      const a=i*2.4, q=.15*(i%3===0?.55:1);
      const petal=ball(g,i%2?leaf:0x80b541,Math.cos(a)*q,.446+(i%3)*.046,Math.sin(a)*q,.137,.145,.102,6);
      petal.rotation.z=-Math.cos(a)*.74;
    }
    for(let j=0;j<5;j++){
      const a=j*2.4;
      ball(g,j%3===2?ivory:flower,Math.cos(a)*.147,.59+(j%3)*.056,Math.sin(a)*.147,.099,.093,.1,6);
    }
  }
  function chimney(p,x,y,z) {
    round(p,stone,x,y-.49,z,.48,1.03,.426,.045);
    for(let i=0;i<4;i++)box(p,sand,x+(i%2?.088:-.095),y-.205-i*.21,z+.211,.233,.157,.028);
    round(p,cream,x,y-.083,z,.544,.113,.485,.055);
    round(p,wood,x,y+.018,z,.603,.14,.54,.061);
    box(p,dark,x,y+.092,z,.41,.03,.37);
  }
  function envelope(p,x,y,z,s) {
    const g=group(p,x,y,z); g.scale.setScalar(s);
    // A rounded rectangular ivory seal plaque, with raised diagonal folds.
    round(g,wood,0,0,0,1.46,.141,.95,.088).rotation.x=PI/2;
    round(g,ivory,0,0,.074,1.4,.12,.885,.064).rotation.x=PI/2;
    for(const k of [-1,1]){
      line(g,sand,[k*.663,-.395,.14],[0,.048,.14],.014);
      line(g,wood,[k*.666,.396,.155],[0,-.105,.155],.024);
    }
    ball(g,0xc73831,0,-.06,.17,.151,.151,.076,12);
    ball(g,0xff7860,-.038,-.024,.236,.042,.029,.02,6);
  }
  function awning(p,x,y,z,w,paint) {
    const g=group(p,x,y,z), n=7;
    for(let i=0;i<n;i++) {
      const c=i%2?ivory:paint, xx=(i-(n-1)/2)*w/n;
      box(g,c,xx,.004,.139,w/n+.002,.072,.548).rotation.x=.425;
      box(g,c,xx,-.155,.382,w/n+.002,.124,.065);
      ball(g,c,xx,-.205,.382,w/(2*n),.071,.039,8);
    }
  }
  function postHouse(p) {
    round(p,sand,0,.165,0,5.02,.34,3.41,1.29);
    round(p,cream,0,1.205,0,4.9,1.99,3.32,1.32);
    round(p,ivory,0,2.079,0,5.03,.16,3.43,1.35);
    for(const k of [-1,1]){
      const g=group(p,k*1.718,0,.903,k*.246);
      cyl(g,sand,0,.206,0,.825,.838,.406,18);
      cyl(g,cream,0,1.037,0,.79,.79,1.424,18);
      windowArch(g,0,.58,.746,.782,1.036);
      for(const s of [-1,1]){
        const a=s*1.035;
        windowArch(g,.77*Math.sin(a),.661,.77*Math.cos(a),.436,.877,glass,a);
      }
      roof(g,0,1.77,0,.936,.936,.54,.28,red,3);
      awning(g,0,1.757,.755,1.216,0xd94432);
      pot(p,2.098*k,1.676,.89,k===-1?0xf594c2:0xd291f0);
      windowArch(p,2.423*k,.72,-.16,.68,1.02,glass,k*PI/2);
    }
    roof(p,0,2.322,-.045,2.719,2.028,1.493,.387,red,6,.83);
    cyl(p,wood,0,3.843,-.045,.446,.48,.122,24);
    cyl(p,gold,0,3.957,-.045,.277,.353,.163,20);
    ball(p,brass,0,4.025,-.045,.306,.282,.306,16);
    cyl(p,gold,0,4.058,-.045,.316,.316,.055,20);
    ball(p,gold,0,4.346,-.045,.091);
    chimney(p,1.317,3.908,-.415);
    door(p,0,1.624,pine,1.128,1.803);
    for(const k of [-1,1])lantern(p,k*.937,1.553,1.646);
    box(p,wood,0,2.477,1.692,.19,.48,.23);
    envelope(p,0,2.611,1.858,1.084);
    pot(p,-1.082,1.986,1.08,0xb477e2);
    const g=group(p,1.29,0,1.966);
    cyl(g,dark,0,.085,0,.342,.373,.17,16);
    cyl(g,0xd93427,0,.6,0,.298,.298,.959,18);
    cyl(g,0xa32921,0,1.047,0,.337,.327,.101,18);
    cyl(g,0xe9422f,0,1.147,0,.354,.367,.144,18);
    ball(g,0xf24d35,0,1.216,0,.349,.101,.349,16);
    box(g,brass,0,.937,.289,.421,.161,.06);
    box(g,dark,0,.941,.322,.333,.083,.031);
    envelope(g,0,.584,.301,.292);
  }
  function clock(p,x,y,z,r) {
    const g=group(p,x,y,z);g.scale.setScalar(r);
    cyl(g,dark,0,0,0,1.07,1.07,.35,24).rotation.x=PI/2;
    cyl(g,ivory,0,0,.186,.956,.956,.077,24).rotation.x=PI/2;
    rim(g,brass,0,0,.227,.952,.092);
    for(let i=0;i<12;i++){
      const a=i*PI/6;
      box(g,wood,.762*Math.sin(a),.762*Math.cos(a),.248,.074,.153,.042).rotation.z=-a;
    }
    for(const [k,length] of [['minute',.69],['hour',.46]]){
      const hand=group(g,0,0,.284);hand.name='station-'+k;
      line(hand,dark,[0,0,0],[0,length,0],.057).userData.clockHand=true;
    }
    ball(g,brass,0,0,.301,.097);
  }
  function cottage(p,train) {
    const pal=train?red:green, timber=train?dark:wood;
    round(p,stone,0,.187,0,4.97,.374,3.17,.19);
    round(p,train?cream:0xe5a05c,0,1.261,0,4.799,2.079,3.053,.179);
    if(!train)for(let i=0;i<8;i++){
      round(p,i%2?0xe5a35f:0xeeb16a,0,.418+i*.246,0,4.841,.233,3.113,.185);
    }
    for(const k of [-1,1]){
      for(const z of [-1.45,1.492])box(p,timber,k*2.284,1.295,z,.191,2.197,.182);
      windowArch(p,k*2.398,.707,0,.825,1.148,glass,k*PI/2);
      windowArch(p,k*1.537,.663,1.548,train?.972:.737,1.14);
      if(!train)for(const side of [-1,1]){
        box(p,pine,k*1.537+side*.564,1.144,1.609,.173,.918,.125);
      }
      lantern(p,k*.847,1.565,1.53);
      pot(p,k*(train?1.908:1.458),1.879,train?.94:1.176,k>0?0xff7b65:0xffcc37);
    }
    box(p,timber,0,2.125,1.575,4.85,.17,.159);
    gable(p,0,2.25,0,3.715,5.313,train?1.123:1.517,pal,cream,PI/2);
    door(p,0,1.534,train?pine:0x984438,1.116,1.843);
    chimney(p,1.698,train?3.816:4.122,-.585);
    const dormer=group(p,0,0,1.148);
    box(dormer,cream,0,2.549,0,1.446,1.022,1.295);
    gable(dormer,0,2.721,-.118,1.978,1.852,.826,pal,cream,0,3);
    if(train){
      clock(dormer,0,2.766,.706,.494);
      for(const k of [-1,1]){
        const g=group(p,k*2.347,0,1.911);
        box(g,timber,0,1.088,0,.163,2.146,.164);
        box(g,sand,0,.191,0,.266,.382,.265);
        box(g,timber,-k*.611,2.068,0,1.574,.141,.196);
        line(g,timber,[0,1.408,0],[-k*.583,2.041,0],.074,6);
        box(g,0x457865,-k*.638,2.19,-.188,1.638,.122,.879).rotation.x=.187;
        box(g,gold,-k*.637,2.112,.269,1.655,.081,.079);
      }
      // Signal post in front of the ticket window.
      const sig=group(p,-2.529,0,1.72);
      cyl(sig,ink,0,1.268,0,.041,.063,2.5,8);
      box(sig,ink,0,2.356,0,.344,.805,.213);
      for(const k of [-1,1])ball(sig,k===1?0xeb4230:0x52c479,0,2.357+k*.168,.109,.117,.117,.068);
    } else {
      gable(p,0,2.018,1.681,1.92,.88,.485,green,cream,0,2);
      rim(dormer,wood,0,2.889,.715,.291,.076);
      cyl(dormer,glass,0,2.889,.699,.285,.285,.086,20).rotation.x=PI/2;
      for(let j=0;j<2;j++)box(dormer,wood,0,2.889,.776,.061,.567,.052).rotation.z=j*PI/2;
      for(const k of [-1,1]){
        box(p,wood,k*1.53,.631,1.891,1.086,.235,.393);
        for(let j=0;j<5;j++){
          const x=k*1.539+(j-2)*.201;
          ball(p,leaf,x,.785,1.912,.165,.141,.181,6);
          ball(p,j%2?0xf78f9c:ivory,x,.893,1.957,.097,.102,.085,6);
        }
      }
    }
  }
  function flag(p,x,y,z,s=1) {
    const g=group(p,x,y,z);g.scale.setScalar(s);
    cyl(g,brass,0,.283,0,.029,.038,.613,8);
    ball(g,gold,0,.598,0,.074);
    profile(g,0xffaf21,.024,.422,0,[[0,.109],[.226,.155],[.449,.114],[.688,.052],[.419,-.042],[.211,-.096],[0,-.11]],.061);
  }
  function lionCastle(p) {
    round(p,cream,0,1.042,-.446,4.31,2.058,1.949,.383);
    for(const k of [-1,1,0]) {
      const main=k===0,g=group(p,k*1.814,0,main?.183:-.163);
      const r=main?1.421:.816, h=main?3.051:2.386;
      cyl(g,sand,0,.218,0,r+.086,r+.15,.428,24);
      cyl(g,cream,0,h/2+.091,0,r,r+.038,h-.182,24);
      cyl(g,ivory,0,h-.19,0,r+.115,r+.028,.229,24);
      cyl(g,stone,0,h-.059,0,r+.128,r+.128,.116,24);
      for(let i=0;i<(main?16:12);i++){
        const a=TAU*i/(main?16:12);
        box(g,sand,Math.sin(a)*(r+.026),h-.358,Math.cos(a)*(r+.026),.155,.203,.167).rotation.y=a;
      }
      for(const s of [-1,1]) {
        const a=s*(main?.953:1.281);
        windowArch(g,Math.sin(a)*r,.781,Math.cos(a)*r,main?.402:.298,1.118,glass,a);
      }
      if(main){
        door(g,0,r-.031,wood,1.068,1.862);
        for(const s of [-1,1])lantern(g,s*.812,1.572,1.199);
        const b=group(g,0,2.577,r+.087);
        profile(b,brass,0,0,0,[[-.405,.374],[.405,.374],[.405,-.235],[0,-.54],[-.405,-.235]],.077);
        profile(b,berry[1],0,0,.049,[[-.346,.325],[.346,.325],[.346,-.197],[0,-.467],[-.346,-.197]],.051);
        ball(b,gold,0,-.124,.109,.152,.113,.048);
        for(let i=-1;i<=1;i++)ball(b,gold,i*.141,.092-Math.abs(i)*.058,.11,.056,.078,.049);
      } else {
        windowArch(g,0,.745,r-.012,.471,1.096);
        pot(g,k*.086,r+.402,1.082,0xff6754);
      }
      const hh=main?1.381:1.206;
      roof(g,0,h+.114,0,r+.258,r+.258,hh,.076,berry,main?6:5,1.204);
      ball(g,gold,0,h+hh+.173,0,.1);
      flag(g,0,h+hh+.177,0,main?.906:.725);
    }
  }
  function observatory(p) {
    const w=2.317,d=1.624,ratio=d/w;
    cyl(p,sand,0,.179,0,w+.158,w+.241,.345,32,ratio);
    cyl(p,cream,0,1.155,0,w,w,1.936,32,ratio);
    for(let i=0;i<14;i++) {
      const a=(i+.5)*TAU/14, x=w*Math.sin(a),z=d*Math.cos(a);
      if(i===0||i===13)continue;
      cyl(p,ivory,x,1.213,z,.117,.16,1.866,10);
      cyl(p,sand,x,2.018,z,.217,.143,.169,10);
      cyl(p,sand,x,.377,z,.165,.221,.207,10);
    }
    for(let i=1;i<=13;i++){
      const a=i*TAU/14;
      windowArch(p,w*Math.sin(a),.585,d*Math.cos(a),.421,1.169,glass,Math.atan2(d*Math.sin(a),w*Math.cos(a)));
    }
    door(p,0,d-.029,blue[1],1.102,1.769);
    for(const k of [-1,1]){
      lantern(p,.881*k,1.492,d-.088);
      pot(p,1.347*k,1.749,.976,0xc48cf4);
    }
    cyl(p,wood,0,2.118,0,2.58,2.439,.188,40,.73);
    cyl(p,gold,0,2.257,0,2.592,2.6,.123,40,.73);
    const dome=mesh(p,new T.SphereGeometry(1,40,12,0,TAU,0,PI/2),blue[1],0,2.283,0);
    dome.scale.set(2.49,1.816,1.817);
    for(let i=0;i<12;i++) {
      const a=(i+.5)*TAU/12;
      const at=t=>[2.502*Math.cos(t)*Math.sin(a),2.293+1.829*Math.sin(t),1.832*Math.cos(t)*Math.cos(a)];
      const points=Array.from({length:10},(_,j)=>new T.Vector3(...at(j*PI/18)));
      mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points),12,.053,6,false),gold);
      const b=i*TAU/12, tilt=i%2?.668:.338;
      const g=group(p,2.505*Math.cos(tilt)*Math.sin(b),2.295+1.845*Math.sin(tilt),1.841*Math.cos(tilt)*Math.cos(b),b);
      g.rotation.order='YXZ';g.rotation.x=-tilt;
      ornament(g,0,0,.016,.153);
    }
    cyl(p,brass,0,4.113,0,.411,.472,.12,24,.9);
    ball(p,gold,0,4.178,0,.293,.122,.293,12);
    const scope=group(p,.911,3.09,1.044);
    scope.quaternion.setFromUnitVectors(up,new T.Vector3(.694,.605,.497).normalize());
    cyl(scope,blue[0],0,0,0,.524,.661,.382,24);
    cyl(scope,brass,0,.863,0,.343,.294,1.597,24);
    for(let i=0;i<3;i++){
      cyl(scope,i===1?0xd08223:0xefab44,0,.493+i*.46,0,.322+i*.039,.313+i*.038,.445,20);
      cyl(scope,gold,0,.296+i*.468,0,.367+i*.041,.367+i*.041,.092,20);
    }
    cyl(scope,wood,0,1.696,0,.47,.435,.151,24);
    cyl(scope,gold,0,1.835,0,.482,.486,.164,24);
    cyl(scope,blue[0],0,1.921,0,.395,.401,.037,24);
    ball(scope,0x528ac5,0,1.949,0,.329,.041,.329,16);
    ball(scope,ivory,-.127,1.99,.116,.105,.018,.056);
  }
  function farm(p) {
    // A brass-ribbed winter garden attached to a sunflower-yellow cottage.
    const g=group(p,1.484,0,-.061), pane=0x8acabc;
    box(g,stone,0,.226,0,2.096,.454,2.958);
    arch(g,pane,0,.368,0,2.087,2.417,2.91);
    for(let i=0;i<5;i++){
      const z=(i-2)*.731;
      rim(g,ivory,0,1.743,z,1.047,.062,PI);
      for(const k of [-1,1])box(g,cream,1.042*k,1.066,z,.101,1.466,.104);
    }
    for(let j=0;j<7;j++){
      const a=j*PI/6;
      line(g,sand,[1.064*Math.cos(a),1.744+1.064*Math.sin(a),-1.526],[1.064*Math.cos(a),1.744+1.064*Math.sin(a),1.526],.041);
    }
    for(let i=-2;i<=2;i++){
      const x=.349*i;
      box(g,ivory,x,1.504,1.471,.058,2.129,.062);
    }
    for(const h of [.488,1.2,1.755]) {
      box(g,brass,0,h,1.488,2.163,.069,.08);
      box(g,brass,1.079,h,0,.08,.069,2.996);
    }
    for(let j=0;j<3;j++) pot(g,.521*j-.316,1.649,.868,j===1?0xf07956:0xf5ba27);
    const house=group(p,-.855,0,.034);
    round(house,sand,0,.162,0,3.375,.326,3.232,.228);
    round(house,0xffd58a,0,1.243,0,3.3,2.1,3.123,.236);
    gable(house,0,2.155,0,3.896,3.781,1.296,[0x9b5c2e,0xe89731,0xffbf45,0xefaa34],cream);
    chimney(house,-.838,3.789,-.707);
    door(house,.19,1.512,0xad632c,1.14,1.778);
    lantern(house,1.094,1.525,1.579);
    windowArch(house,-1.003,.76,1.545,.592,.953);
    windowArch(house,-1.651,.658,0,.735,1.102,glass,-PI/2);
    pot(house,-1.121,1.924,1.143,0xffc121);
    const flower=group(house,0,2.611,1.728);
    for(let i=0;i<10;i++){
      const a=i*PI/5;
      ball(flower,0xffb71b,Math.sin(a)*.266,Math.cos(a)*.266,0,.107,.167,.079).rotation.z=-a;
    }
    ball(flower,wood,0,0,.093,.227,.227,.121,12);
    for(let i=0;i<3;i++){
      const stalk=group(p,-2.345+i*.221,0,1.162+i*.196);
      const y=1.324-i*.223;
      line(stalk,leaf,[0,0,0],[0,y,0],.037);
      for(const s of [-1,1])ball(stalk,leaf,s*.112,y*.514,.022,.157,.066,.067).rotation.z=s*.614;
      for(let j=0;j<7;j++){
        const a=j*TAU/7;ball(stalk,gold,.152*Math.sin(a),y+.152*Math.cos(a),0,.076,.122,.058,6).rotation.z=-a;
      }
      ball(stalk,dark,0,y,.031,.118,.118,.094);
    }
  }
  function apothecary(p) {
    round(p,stone,0,.22,-.128,4.656,.435,3.152,.574);
    round(p,0xe2bd87,0,1.272,-.128,4.581,2.122,3.084,.598);
    gable(p,0,2.291,-.196,3.668,5.191,1.161,jade,cream,PI/2);
    const front=group(p,-.493,0,.606);
    box(front,cream,0,1.509,.276,2.389,2.859,1.451);
    gable(front,0,2.833,.107,2.933,2.423,1.114,jade,cream);
    door(front,0,.973,0x88452c,1.107,1.767);
    for(const k of [-1,1]){
      box(front,dark,k*1.147,1.485,1.02,.146,2.817,.135);
      lantern(front,k*.903,1.423,1);
    }
    windowArch(front,0,2.424,.993,.551,.853,0xf3a0e7);
    gable(front,0,1.951,1.025,2.34,.796,.491,jade,cream,0,3);
    const bay=group(p,1.386,0,.841);
    cyl(bay,stone,0,.323,0,.977,1.041,.644,12);
    cyl(bay,0xa66387,0,1.303,0,.896,.898,1.543,12);
    for(let i=-2;i<=3;i++){
      const a=i*PI/6;
      const pane=group(bay,.873*Math.sin(a),1.369,.873*Math.cos(a),a);
      box(pane,0xf3a0e7,0,0,0,.441,1.38,.079);
      box(pane,dark,.226,0,.062,.067,1.502,.114);
      box(pane,wood,0,0,.049,.491,.086,.102);
      for(let j=0;j<2;j++) {
        const x=j===0?-.089:.079, col=i%2?0x7560b0:0xe98e50;
        cyl(pane,col,x,-.479,.104,.051,.072,.221,7);
        cyl(pane,brass,x,-.354,.104,.029,.031,.053,7);
      }
    }
    for(const y of [.631,2.084])cyl(bay,wood,0,y,0,1.006,1.006,.13,16);
    roof(bay,0,2.206,0,1.166,1.125,.806,.219,jade,4,1.139);
    const still=group(p,1.607,0,-.258);
    for(const [y,rt,rb,h] of [[3.241,.562,.48,.672],[3.816,.247,.56,.524],[4.249,.239,.245,.404],[4.498,.313,.274,.143]]){
      cyl(still,0x8196a3,0,y,0,rt,rb,h,16);
      cyl(still,0xc0c8c8,0,y+h/2,0,rt+.034,rt+.035,.073,16);
    }
    cyl(still,ink,0,4.584,0,.22,.22,.024,16);
    box(p,dark,-1.996,2.245,1.469,1.397,.097,.119);
    line(p,brass,[-2.546,2.238,1.472],[-2.546,1.908,1.472],.032);
    const potion=group(p,-2.546,1.517,1.466);
    ball(potion,0x8a47b2,0,-.028,0,.316,.311,.301,12);
    cyl(potion,0xbe92e8,0,.24,0,.112,.183,.249,12);
    cyl(potion,gold,0,.369,0,.159,.161,.103,12);
    ball(potion,0xeecbf2,-.106,.073,.27,.074,.089,.028);
    for(let i=0;i<9;i++){
      const t=i*.243;
      ball(p,i%2?leaf:0x82b95d,1.842+Math.sin(t)*.517,2.681-t*.41,1.437-t*.208,.115,.165,.106,6).rotation.z=i;
    }
    pot(p,-1.628,1.806,1.143,0xd485db);
    pot(p,2.021,1.784,.871,0xf797bd);
    windowArch(p,-2.282,.749,-.319,.802,1.143,glass,-PI/2);
  }
  const builders={post:postHouse,home:g=>cottage(g,false),lion:lionCastle,eagle:observatory,
      badger:farm,snake:apothecary,train:g=>cottage(g,true)};
  window.makeHouse = function makeHouse(type='post') {
    const root = new T.Group();
    root.name = 'house-' + type;
    (Object.prototype.hasOwnProperty.call(builders,type) ? builders[type] : postHouse)(root);
    return root;
  };
})();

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
  function mailbag(body,seal) {
    cord(body,leather,[[-.269,.385,.08],[-.18,.464,.196],[0,.58,.234],[.16,.676,.157],[.199,.696,.013],[.135,.649,-.182],[-.085,.505,-.231],[-.255,.382,-.062]],.028);
    const bag=group(body,-.251,.33,.159);bag.rotation.set(-.08,-.47,-.11);
    block(bag,0x733727,0,0,0,.286,.218,.126,.045);
    block(bag,0xb96334,0,.038,.041,.301,.143,.083,.034);
    block(bag,leather,0,-.018,.082,.06,.102,.022,.01);
    ball(bag,gold,0,-.043,.099,.017,.017,.009);
    letter(bag,0,.043,.089,.44,seal);if(seal)ball(bag,0xc83125,0,-.018,.099,.043,.043,.014);
  }
  function strawHat(p) {
    const g=group(p,0,.334,-.019); g.rotation.x=-.21;g.rotation.z=-.04;
    ball(g,0xd79036,0,0,0,.562,.038,.512);
    ball(g,0xffd06a,0,.022,0,.548,.032,.502);
    ball(g,0xedac46,0,.069,-.015,.367,.152,.334);
    ball(g,0xb35a29,0,.081,-.009,.374,.066,.346);
    ball(g,0xffc45f,0,.112,-.015,.359,.116,.339);
    ball(g,0x548b3b,.215,.128,.27,.084,.035,.021).rotation.z=.67;
    daisy(g,.156,.112,.316,1.04);return g;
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

  const scarlet=0xb33930,silver=0xcce4ea,leaf=0x457744,night=0x343264,skin=0xffcfac;
  const designs={
    // Hair, iris, everyday fabric, keepsake fabric
    绵绵:[0x894224,0xb66018,leaf,leaf],咕噜:[0xd4581e,0x287dab,teal,0xf5ddb4],
    木子:[0x251f24,0x358550,scarlet,0xf4e7cb],小谷子:[0x643019,0x904718,0xe4a44d,leaf],
    白白:[0xf2deac,0x708698,pine,0x75b9b8],淼大爷:[0xfff4e1,0x4f89a9,0x284c87,pearl],
    斯内普:[0x221f29,0x413a47,0x242032,0x48325f]
  };
  function star(p,x,y,z,r,c=gold){
    for(const a of [0,PI/3,-PI/3])ball(p,c,x,y,z,r*.28,r,.009).rotation.z=a
  }
  function leafPin(p,x,y,z,c){
    const leaves=group(p,x,y,z);
    for(const d of [-1,1])ball(leaves,c,.03*d,0,0,.032,.068,.018).rotation.z=-d*.67;
    return leaves
  }
  function pin(p,k){
    const a=group(p,-.195,.603,.253);
    if(k===1){
      ball(a,pearl,0,0,0,.036,.066,.027).rotation.z=-.32;
      ball(a,pearl,-.019,.046,0,.059,.034,.03).rotation.z=.4;
      ball(a,ink,0,.053,.03,.008);block(a,pearl,0,-.053,0,.105,.027,.055,.009)
    }else if(k===2)leafPin(a,0,0,0,silver);
    else if(k===3){
      ball(a,silver,0,0,0,.034,.046,.025);
      for(let d of [-1,1])ball(a,silver,d*.037,.042,0,.02,.037,.016).rotation.z=-d*.85;
    }
    return a
  }
  function eyewear(h,type,y){
    const frame=type===1?brass:type===2?gold:ink;
    for(const d of [-1,1]){
      if(type===2&&d===-1)continue;
      const x=d*.184,z=y>0?.454:.417;
      const g=group(h,x,y,z);g.rotation.y=d*.22;
      if(type===1){
        ball(g,0x3d6374,0,0,0,.127,.116,.034);
        ball(g,0x9cdae2,-.035,.03,.03,.044,.022,.01).rotation.z=.48
      }
      ring(g,frame,0,0,.015,.142,type===1?.027:.013).scale.y=type===1?.92:1;
      cord(g,frame,[[d*.14,.01,.01],[d*.27,.029,-.075],[d*.31,0,-.266]],.015)
    }
    if(type!==2)cord(h,frame,[[-.045,y+.01,.457],[0,y+.025,.466],[.045,y+.01,.457]],.015);
    else cord(h,gold,[[.305,y-.05,.386],[.38,y-.206,.31],[.441,y-.066,.194]],.008)
  }
  function hairdo(h,name,hair){
    const long=name==='斯内普'||name==='淼大爷',curl=name==='小谷子'||name==='绵绵',bob=name==='白白';
    ball(h,hair,0,.09,-.086,.531,.489,.455);
    for(const d of [-1,1]){
      ball(h,hair,d*.42,.053,-.019,.142,.337,.322);
      if(curl||long||bob){
        for(let i=0;i<3;i++){
          const x=d*(.425-.014*i),y=-.035-i*.123;
          ball(h,hair,x,y,-.12+i*.01,.143,.215,.258);
          if(curl)ball(h,hair,d*(.447+.027*(i%2)),y,.15,.12,.146,.112);
        }
        if(long||name==='小谷子')for(const s of [-1,0,1])
          ball(h,hair,d*(.282+s*.11),-.359,-.202,.15,.398,.144).rotation.z=-d*.072
      }
      if(long){
        sweep(h,hair,[[d*.014,.468,.19,.088],[d*.294,.357,.305,.132],[d*.423,.092,.261,.087],[d*.465,-.357,.19,.057],[d*.394,-.571,.147,.004]]);
      }
    }
    if(long)return;
    for(let j=-3;j<=3;j++){
      const x=j*.126,z=.401-x*x*.91,k=(j+3)%3;
      if(curl)ball(h,hair,x,.304-.063*k,z,.144,.148+.014*k,.097).rotation.z=.5;
      else sweep(h,hair,[[x*.79,.394,z-.121,.126],[x,.28,z,.103],[x+.051,.162-(k*.04),z+.031,.056],[x+.098,.121-(k*.047),z+.029,.001]]);
    }
    if(!bob&&!curl)for(let j=-2;j<=2;j++)sweep(h,hair,[[j*.15,.34,0,.139],[j*.18,.47,.078,.094],[j*.22+.08,.553+.052*(j%2),.155,.001]])
  }
  function hat(h,n,bells){
    if(n===1){
      ball(h,leather,0,.307,0,.545,.33,.48);
      ball(h,scarlet,0,.276,.012,.553,.121,.502);
      for(let d of [-1,1]){
        ball(h,leather,.495*d,.121,.094,.093,.204,.218);
        for(let j=0;j<3;j++)ball(h,pearl,d*(.537+j*.034),.211+j*.056,.09,.061,.148,.046).rotation.z=-d*.92
      }
      star(h,0,.275,.526,.073)
    }
    if(n===3)strawHat(h).scale.setScalar(1.14);
    if(n===2||n===4){
      const c=n===2?pine:night;
      ball(h,c,0,.319,0,.63,.057,.557).rotation.z=-.045;
      sweep(h,c,[[0,.3,0,.48],[-.053,.567,-.025,.308],[.032,.798,-.066,.157],[.252,.85,-.044,.078],[.373,.761,0,.005]],26,22);
      ball(h,n===2?teal:0x80548e,0,.405,0,.451,.085,.437);
      if(n===2)for(let j=0;j<2;j++){
        const x=.346+j*.075,y=.686-j*.059;
        cord(h,gold,[[.37,.766,0],[x,y,.01]],.008);
        ball(h,bells&(1<<j)?gold:brass,x,y,0,.06)
      }
      else{
        ball(h,gold,.004,.532,.332,.112,.112,.028);ball(h,c,.05,.567,.348,.096,.094,.023);
        star(h,.365,.738,.013,.081);star(h,-.245,.49,.291,.038)
      }
    }
  }
  function accessory(g,k){
    if(k===1){
      block(g,leather,0,.01,0,.143,.286,.143,.06);
      for(let d of [-1,1]){
        ball(g,gold,0,d*.117,0,.083,.028,.084);
        for(let j=0;j<3;j++)ball(g,pearl,d*(.085+j*.025),.054+j*.037,.022,.03,.081,.026).rotation.z=-d*.97
      }
    }
    if(k===2||k===3){
      for(const d of [-1,1]){
        ball(g,gold,0,d*.135,0,.112,.024,.098);
        block(g,brass,d*.088,0,0,.014,.268,.02,.006);
        if(k===2)sweep(g,0x86ddd7,[[0,d*.121,0,.081],[0,d*.074,0,.063],[0,0,0,.01]],8,14)
      }
      if(k===3){ball(g,0xffda62,0,0,0,.081,.124,.081);ring(g,brass,0,.168,0,.047,.011);star(g,0,.013,.083,.053,pearl)}
    }
    if(k===4){
      ring(g,gold,0,0,0,.121,.023);ball(g,cream,0,0,0,.117,.117,.02);
      cord(g,brass,[[-.054,.044,.023],[0,0,.024],[.036,.086,.024]],.012);ring(g,gold,0,.156,0,.032,.01)
    }
  }
  function prop(g,name,alt){
    if(name==='咕噜'){
      if(!alt)letter(g,0,0,0,1).rotation.z=.28;
      else{const a=pin(g,1);a.position.set(0,.026,0);a.scale.setScalar(2.34)}
    }else if(name==='木子'){
      if(!alt){
        g.rotation.z=-.26;block(g,leather,0,.051,0,.044,.742,.042);
        sweep(g,0xb06b32,[[0,-.172,0,.036],[0,-.287,0,.084],[.037,-.39,0,.109]]);
        ball(g,gold,0,-.229,0,.08,.026,.08)
      }else{
        for(let d of [-1,1])ring(g,gold,d*.096,.11,0,.064,.016);
        ball(g,gold,0,.113,0,.113,.131,.106);block(g,brass,0,-.014,0,.05,.146,.05);
        block(g,gold,0,-.083,0,.2,.037,.124);star(g,0,.112,.109,.046,pearl)
      }
    }else if(name==='小谷子'){
      block(g,leather,0,.014,0,.254,.222,.073);
      block(g,cream,0,.016,.04,.229,.2,.025,.008);
      if(alt){leafPin(g,0,.163,0,silver).scale.setScalar(1.5);leafPin(g,0,.056,.055,leaf)}
      else daisy(g,0,.028,.063,1.08)
    }else if(name==='白白'){
      if(alt)for(let d of [-1,1]){ball(g,gold,d*.079,-.014,0,.069,.084,.062);ring(g,gold,d*.079,.086,0,.027,.009)}
      else accessory(g,2)
    }else if(name==='淼大爷'){
      if(alt)accessory(g,4);
      else{ball(g,0x355780,0,0,0,.128);ring(g,gold,0,0,0,.149,.014).rotation.y=.65;star(g,0,.018,.127,.062)}
    }else if(alt){
      block(g,night,0,-.078,0,.29,.065,.165);
      ball(g,silver,0,.077,0,.112,.064,.05);ball(g,silver,-.078,.161,0,.049,.084,.043);
      for(let d of [-1,1]){ball(g,silver,d*.066,.008,0,.022,.069,.024);ball(g,silver,-.083+d*.044,.222,0,.021,.052,.016).rotation.z=-d*.62}
    }else{
      ball(g,0x4ccd8d,0,0,0,.106);block(g,0x80e5c2,0,.096,0,.072,.117,.07);
      block(g,leather,0,.167,0,.088,.044,.084)
    }
  }
  function doll(root,name,look){
    const hero=name==='绵绵',alt=!hero&&look[0],elder=name==='淼大爷',stern=name==='斯内普';
    const [hair,iris,daily,festive]=designs[name], [top,face,coat,hand,badge,bells]=look;
    const cloth=hero?[leaf,scarlet,teal,0x6b923e,night][coat]:alt?festive:daily;
    const body=group(root),head=group(body,0,1.164,.018),legs=[],arms=[],eyes=[];
    const skinTone=stern?0xf5ccbb:skin;
    for(const d of [-1,1]){
      const leg=group(body,d*.134,.305,0);legs.push(leg);
      ball(leg,0x42323a,0,-.084,0,.093,.157,.093);
      ball(leg,boot,0,-.216,.027,.113,.084,.151);
      ball(leg,leather,0,-.159,0,.111,.058,.107);
      if(name==='白白')block(leg,silver,0,-.188,.141,.088,.042,.017,.008);
      const arm=group(body,d*.248,.566,.059);arms.push(arm);
      ball(arm,cloth,d*.055,-.066,0,.104,.183,.112).rotation.z=d*.35;
      ball(arm,cream,d*.09,-.17,.056,.09,.055,.09);
      ball(arm,skinTone,d*.093,-.211,.1,.077,.081,.075);
    }
    const robe=group(body,0,.48,0);
    sweep(robe,cloth,[[0,-.219,0,.297],[0,-.111,0,.273],[0,.136,0,.217],[0,.212,0,.174]],14,22).scale.z=.8;
    ball(body,cloth,0,.264,0,.3,.046,.237);
    block(body,hero&&coat===3?0xefd692:cream,0,.466,.182,.237,.345,.092,.044);
    cloak(body,cloth);
    if(hero&&coat===3){leafPin(body,0,.409,.247,leaf);block(body,leaf,0,.322,.231,.208,.074,.039)}
    if((hero&&coat===4)||elder)for(let d of [-1,1])for(let j=0;j<3;j++)star(body,d*(.133+.055*j),.32+.043*j,.222-j*.025,.026);
    if((hero&&coat===1)||name==='木子'||name==='咕噜'||name==='白白'||name==='小谷子'){
      const scarf=name==='白白'?pine:name==='小谷子'?0xf4b436:scarlet;
      ball(body,scarf,0,.695,.051,.342,.093,.223);
      for(let j=0;j<5;j++)block(body,j%2?scarf:name==='白白'?silver:name==='小谷子'?dark:gold,.136,.64-j*.061,.245,.122,.066,.049,.012)
    }
    if(hero){
      pin(body,badge);
      if(!hand||hand===5)mailbag(body,hand===5);
      else accessory(group(arms[1],.126,-.178,.203),hand);
    }else{
      if(name==='咕噜'){mailbag(body,alt);if(!alt)pin(body,1)}
      if(name==='咕噜'&&alt)for(let j=0;j<5;j++)block(body,j%2?ink:pearl,-.155,.61-.067*j,.25,.087,.068,.032);
      prop(group(arms[1],.137,-.153,.232),name,alt)
    }
    ball(head,skinTone,0,0,0,.48,.428,.416);
    for(let d of [-1,1]){
      ball(head,skinTone,.453*d,-.056,.066,.079,.107,.062);
      const eye=group(head,.182*d,-.048,.388);eyes.push(eye);eye.rotation.y=d*.3;
      ball(eye,ink,0,0,0,.079,.104,.031);
      ball(eye,iris,0,-.025,.012,.069,.073,.027);
      ball(eye,ink,0,.008,.023,.051,.073,.024);
      ball(eye,pearl,-.027,.038,.05,.025);
      ball(eye,pearl,.025,-.043,.042,.011);
      ball(head,hair,d*.185,.086,.382,.082,.015,.016).rotation.z=d*(stern?.35:-.075);
      const cheek=group(head,d*.286,-.151,.294);cheek.rotation.y=d*.59;
      ball(cheek,0xf69780,0,0,0,.075,.039,.018);
      if(hero||name==='咕噜')for(let j=-1;j<=1;j++)ball(cheek,0xa04d2b,.033*j,.011+.011*Math.abs(j),.021,.009)
    }
    cord(head,dark,[[-.05,-.166,.383],[0,stern?-.162:-.19,.382],[.05,-.166,.383]],.01);
    hairdo(head,name,hair);
    if(hero){
      hat(head,top,bells);
      const fox=group(head,-.367,.137,.35);
      for(let d of [-1,1])ball(fox,0xf47b31,d*.052,.042,0,.033,.063,.02).rotation.z=d*.42;
      ball(fox,0xf47b31,0,0,0,.092,.061,.031);
      for(let d of [-1,1])ball(fox,ink,d*.034,.005,.031,.009);
      ball(fox,cream,0,-.025,.031,.031,.021,.013);
      if(face===1||face===2)eyewear(head,face,-.045);
      if(face===5)eyewear(head,1,.245);
      if(face===3)daisy(head,.299,-.156,.328,.69);
      if(face===4)for(let d of [-1,1])star(head,d*.298,-.164,.33,.047)
    }else if(name==='木子'){eyewear(head,0,-.045);eyewear(head,1,.289)}
    else if(name==='小谷子'){if(alt)hat(head,3);daisy(head,-.373,.147,.366,1.33)}
    else if(name==='白白'){ball(head,silver,-.367,.163,.363,.078,.087,.027);ball(head,hair,-.336,.19,.383,.064,.071,.021)}
    else if(elder){
      for(let d of [-1,1]){
        ring(head,gold,.182*d,-.081,.424,.109,.012).scale.y=.68;
        ball(head,hair,d*.134,-.205,.286,.167,.125,.115).rotation.z=d*.41
      }
      block(head,gold,0,-.07,.423,.153,.017,.025,.008);
      sweep(head,hair,[[0,-.19,.289,.183],[0,-.31,.307,.164],[.055,-.558,.282,.011]],16,14);
      ball(head,cloth,0,.425,0,.457,.195,.404);ball(head,gold,0,.362,0,.47,.042,.415);
      star(head,0,.482,.396,.069)
    }
    return (t,moving)=>{
      const walk=moving?Math.sin(t*12):0;
      body.position.y=.012*Math.sin(t*3)+.061*Math.abs(walk);
      head.rotation.set(-.099+.022*Math.sin(t*2.1),.035*Math.sin(t*1.45),.027*Math.cos(t*2.3));
      for(let j=0;j<2;j++){
        legs[j].rotation.x=(j?1:-1)*walk*.68;
        arms[j].rotation.x=(j?-1:1)*walk*.44-.115;
        eyes[j].scale.y=(t+name.length*.62)%4.4<.115?.085:1
      }
    }
  }
  window.makeVillager=function(name,look=[0,0,0,0,0,0]){
    const root=new T.Group();
    root.userData.dress=next=>{
      if(root.userData.outfit===next.join())return;
      root.clear();root.userData.outfit=next.join();
      root.userData.animate=doll(root,name,next);root.userData.animate(.8,false);
      root.traverse(o=>{if(o.isMesh)o.castShadow=false})
    };
    root.userData.dress(look);return root
  }
})(THREE);

// Original toy-like creatures and two pocket arenas. Reuse all meshes' geometry
// and materials across replays, the field guide and the island.
window.Shadows=(()=>{
 const T=THREE,PI=Math.PI,TAU=PI*2,materials=new Map(),shapes=new Map();
 const violet=0x54407f,ink=0x251c43,gold=0xffbf50,paper=0xffefcd,copper=0xaa6239,blue=0x497aac,mint=0x81f4ce;
 const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p?.add(g);return g};
 function mesh(p,shape,c,x,y,z,a=1,b=a,d=a){
  if(!materials.has(c))materials.set(c,typeof c==='string'?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.76}));
  const m=new T.Mesh(shape,materials.get(c));m.position.set(x,y,z);m.scale.set(a,b,d);p.add(m);return m
 }
 function geo(key,fn){if(!shapes.has(key))shapes.set(key,fn());return shapes.get(key)}
 const ball=(p,c,...v)=>mesh(p,geo('ball',()=>new T.SphereGeometry(1,16,11)),c,...v);
 const box=(p,c,...v)=>mesh(p,geo('box',()=>new T.BoxGeometry()),c,...v);
 const cone=(p,c,...v)=>mesh(p,geo('cone',()=>new T.ConeGeometry(1,1,14)),c,...v);
 const cyl=(p,c,...v)=>mesh(p,geo('post',()=>new T.CylinderGeometry(1,1,1,24)),c,...v);
 const gem=(p,c,...v)=>mesh(p,geo('gem',()=>new T.OctahedronGeometry()),c,...v);
 const ring=(p,c,x,y,z,r,w=.022)=>mesh(p,geo('ring'+w,()=>new T.TorusGeometry(1,w,6,48)),c,x,y,z,r);
 function stick(p,c,a,b,r){
  const u=new T.Vector3(...a),v=new T.Vector3(...b),m=cyl(p,c,...u.clone().lerp(v,.5).toArray(),r,u.distanceTo(v),r);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize());return m
 }
 function face(g,x,y,z,r,color='#ffe58a'){
  for(const d of [-1,1]){
   ball(g,ink,d*x,y,z,r*1.19,r*1.46,r*.71);
   ball(g,color,d*x,y+.002,z+r*.48,r*.82,r*1.04,r*.41);
   ball(g,ink,d*x,y+.005,z+r*.81,r*.4,r*.75,r*.19);
   ball(g,'#fffcea',d*x-.026,y+.04,z+r*.95,r*.22)
  }
 }
 function monster(i){
  const root=group(),g=group(root),joints=[];
  if(i===0){
   cyl(g,copper,0,.44,0,.087,.91);cyl(g,copper,0,.077,0,.375,.15);
   for(const [r,c] of [[.614,copper],[.565,0xcf583d],[.428,paper],[.303,0xcf583d],[.14,gold]])cyl(g,c,0,1.03,.13-r*.25,r,.103).rotation.x=PI/2;
   for(const d of [-1,1])ball(g,paper,d*.615,1.07,0,.226,.079,.09).rotation.z=d*.58
  }else if(i===1){
   ball(g,0x392959,0,.553,-.32,.588,.514,.616);ball(g,violet,0,.496,.279,.576,.459,.451);
   for(const d of [-1,1]){
    for(let k=0;k<4;k++){
     const leg=group(g,d*.352,.463,(k-1.5)*.22);
     const a=[d*.41,.104,(k-1.5)*.159],end=[d*.596,-.437,(k-1.5)*.255];
     stick(leg,ink,[0,0,0],a,.057);stick(leg,ink,a,end,.059);ball(leg,0x865eae,...a,.093);ball(leg,0x33234e,...end,.073);
     joints.push(leg)
    }
    ball(g,0xd8a2ee,d*.364,.646,.574,.055);cone(g,paper,d*.105,.282,.68,.061,.17).rotation.z=PI;
    ball(g,0xb488d2,.205*d,.93,-.153,.124,.041,.113)
   }
   face(g,.186,.545,.683,.137,'#ffc673')
  }else if(i===2){
   const book=group(g,0,.92,0);book.rotation.x=-.24;
   for(const d of [-1,1]){
    const cover=group(book);joints.push(cover);
    box(cover,0x7c2837,0,d*.183,0,1.35,.098,.903);
    box(cover,paper,0,d*.104,0,1.21,.093,.815);
    for(const x of [-.559,.559])box(cover,gold,x,d*.193,0,.052,.113,.916);
    for(let n=-2;n<=2;n++)cone(cover,paper,n*.224,d*.017,.409,.082,.202).rotation.z=d>0?PI:0
   }
   box(book,0xa43543,0,0,-.375,1.35,.391,.14);
   for(const d of [-1,1])ball(book,0xe5ac51,d*.24,.316,.147,.205);
   face(book,.235,.32,.276,.126);box(book,0xec5953,0,-.05,.586,.171,.049,.411).rotation.x=.32
  }else if(i===3){
   const broom=group(g,0,1,0);broom.rotation.z=-1.055;
   cyl(broom,0x965632,0,.242,0,.078,1.53);
   for(let k=0;k<9;k++){
    const a=k*TAU/9;
    stick(broom,k%2?0xe79a37:0xc67526,[0,-.35,0],[.306*Math.sin(a),-1.07,.32*Math.cos(a)],.116)
   }
   cyl(broom,gold,0,-.47,0,.235,.146);
   ball(broom,0xba4937,0,.042,0,.215,.207,.2);
   const ribbon=group(broom,0,.071,-.01);joints.push(ribbon);
   box(ribbon,0xdb5040,-.285,0,-.106,.625,.134,.089);
   box(ribbon,gold,-.46,0,-.106,.047,.14,.1);
   face(g,.121,1.198,.127,.104);gem(g,'#ffdf87',.896,1.51,0,.115,.182,.115)
  }else if(i===4){
   ball(g,0x474477,0,1.247,0,.541,.56,.49);
   cone(g,0x403968,.135,1.638,-.059,.337,.72).rotation.z=-.491;
   ball(g,ink,0,1.222,.272,.492,.436,.316);
   cone(g,0x353361,0,.751,-.035,.613,1.124);
   for(let k=0;k<8;k++){
    const a=k*TAU/8;ball(g,0x4d4381,.435*Math.sin(a),.355,.43*Math.cos(a),.195,.256,.19)
   }
   face(g,.155,1.242,.567,.108,'#74fff6');gem(g,'#90f9e8',0,.807,.476,.141,.21,.085);
   for(const d of [-1,1]){
    const arm=group(g,d*.384,.848,0);joints.push(arm);
    ball(arm,violet,d*.158,0,.084,.196,.151,.241);ball(arm,'#7ee7f8',d*.299,0,.213,.128)
   }
  }else if(i===5){
   for(const d of [-1,1]){
    ball(g,ink,d*.207,.202,0,.193,.196,.275);
    ball(g,blue,d*.411,.865,0,.234,.215,.219);
    cyl(g,0x233859,d*.484,.672,0,.122,.366)
   }
   ball(g,0x475879,0,.681,0,.459,.456,.342);cyl(g,gold,0,.464,0,.412,.092);
   ball(g,0x788ea9,0,1.281,0,.51,.513,.482);ball(g,ink,0,1.29,.257,.452,.225,.275);
   face(g,.152,1.303,.516,.081);box(g,0xa4bbc5,0,1.082,.39,.756,.197,.221);
   for(let k=-2;k<=2;k++)box(g,ink,k*.102,1.088,.508,.041,.12,.016);
   ball(g,0xc34446,0,1.827,-.082,.128,.234,.269).rotation.x=.82;
   const shield=group(g,-.446,.712,.362);
   for(const [r,c,z] of [[.426,gold,0],[.371,blue,.057],[.197,gold,.121]])cyl(shield,c,0,0,z,r,.099).rotation.x=PI/2;
   const sword=group(g,.544,.527,.364);joints.push(sword);
   box(sword,0xcbe4ee,0,.339,0,.145,1.014,.092);box(sword,gold,0,.068,0,.392,.095,.139);gem(sword,mint,0,.839,0,.093,.176,.057)
  }else{
   const emerald=0x24625f;
   for(let k=0;k<15;k++){
    const a=k*.49,r=.91-k*.032;
    ball(g,k%3?emerald:0x358778,r*Math.cos(a),.185+k*.037,r*Math.sin(a),.19+k*.009,.18+k*.008,.19+k*.009)
   }
   const neck=group(g,0,.529,0);joints.push(neck);
   for(let k=0;k<6;k++){
    const z=Math.sin(k*1.126)*.17;
    ball(neck,emerald,0,.192*k,z,.364,.268,.315);
    ball(neck,0xe0b562,0,.192*k,z+.236,.26,.144,.138)
   }
   for(const d of [-1,1]){
    ball(neck,0x245857,d*.435,1.038,-.161,.398,.623,.19).rotation.z=-d*.42;
    ball(neck,0x4ba38c,d*.494,1.059,-.035,.263,.434,.125).rotation.z=-d*.42;
    ball(neck,gold,d*.513,1.209,.076,.091,.119,.067)
   }
   ball(neck,0x369483,0,1.335,.158,.669,.525,.582);
   ball(neck,0x406357,0,1.164,.429,.581,.289,.486);
   face(neck,.282,1.424,.639,.144);
   for(const d of [-1,1]){
    cone(neck,paper,d*.263,.955,.765,.091,.309).rotation.z=PI;
    ball(neck,ink,d*.129,1.188,.888,.041,.052,.03)
   }
   cyl(neck,gold,0,1.834,.131,.282,.139);
   for(let k=-1;k<=1;k++)cone(neck,gold,k*.177,1.988,.131,.112,k?.224:.356);
   gem(neck,'#ffc0be',0,1.866,.413,.084,.122,.056)
  }
  root.userData.pose=(t,action=0)=>{
   g.position.y=(i>=2&&i<=4?.093:.024)*Math.sin(t*3.8)+Math.max(action,0)*.14;
   g.rotation.x=.034*Math.sin(t*2)+action*.128;
   if(i===1)joints.forEach((leg,k)=>leg.rotation.z=.166*Math.sin(k*3+t*9));
   if(i===2)joints.forEach((c,k)=>c.rotation.x=(k?1:-1)*(.354+.171*Math.sin(t*5)+action*.24));
   if(i===3)joints[0].rotation.y=.43*Math.sin(t*7);
   if(i===4)joints.forEach((c,k)=>c.rotation.z=(k?1:-1)*Math.sin(t*3)*.41);
   if(i===5)joints[0].rotation.z=-.48-.17*Math.sin(t*3)+action*1.42;
   if(i===6)joints[0].rotation.z=.087*Math.sin(t*2)
  };
  root.userData.pose(.8);return root
 }
 // Ground markings stay legible from above. All other scenery is modeled in 3D.
 function floorMap(dungeon){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
  const c=canvas.getContext('2d');c.translate(512,512);
  const grad=c.createRadialGradient(0,0,20,0,0,526);
  grad.addColorStop(0,dungeon?'#638991':'#bfce7e');grad.addColorStop(.94,dungeon?'#365764':'#79a75e');grad.addColorStop(1,dungeon?'#122e3e':'#36665a');
  c.fillStyle=grad;c.fillRect(-512,-512,1024,1024);
  let seed=788;const rnd=()=>((seed=(seed*16807)%2147483647)/2147483647);
  const circle=(r,w,color)=>{c.beginPath();c.arc(0,0,r,0,TAU);c.strokeStyle=color;c.lineWidth=w;c.stroke()};
  for(let k=0;k<2100;k++){
   const x=rnd()*1024-512,y=rnd()*1024-512;
   c.fillStyle=k%2?'#ecffbe20':'#23495c12';c.beginPath();c.ellipse(x,y,3+rnd()*15,3+rnd()*5,rnd()*PI,0,TAU);c.fill()
  }
  if(dungeon)for(let i=0;i<7;i++){
   circle(76*i,4,'#19324d44');
   for(let j=0;j<i*6;j++){c.rotate(TAU/(i*6));c.fillStyle='#19324d3d';c.fillRect(0,i*76,4,76)}
   c.rotate(.231)
  }
  for(const r of [447,455,498,202,208])circle(r,r===455?6:3,dungeon?'#f3d88c80':'#fff7be90');
  c.fillStyle=dungeon?'#c8fce3':'#fff6b1';
  for(let i=0;i<48;i++){c.rotate(TAU/48);c.beginPath();c.moveTo(0,459);c.lineTo(i%4?4:9,477);c.lineTo(0,493);c.lineTo(i%4?-4:-9,477);c.fill()}
  c.strokeStyle='#fff2b864';c.lineWidth=5;
  for(let i=0;i<8;i++){c.rotate(PI/4);c.beginPath();c.moveTo(0,191);c.lineTo(49,48);c.lineTo(0,75);c.lineTo(-49,48);c.closePath();c.stroke()}
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  return new T.MeshBasicMaterial({map})
 }
 const fields=[];
 function arena(dungeon){
  if(fields[+dungeon])return fields[+dungeon];
  const scene=new T.Scene(),land=group(scene);
  scene.background=new T.Color(dungeon?0x142b39:0x315b48);
  const sun=new T.DirectionalLight(0xffedd1,1.88);sun.position.set(-5,9,4);
  scene.add(sun,new T.HemisphereLight(dungeon?0xdafafa:0xfff9dc,0xbfb8cf,2.04));
  const floor=new T.Mesh(new T.CircleGeometry(5.42,96),floorMap(dungeon));floor.rotation.x=-PI/2;land.add(floor);
  cyl(land,dungeon?0x243d51:0x4e8562,0,-.21,0,5.54,.39);
  const motes=[];
  for(let k=0;k<46;k++){
   const a=k*TAU/46,x=Math.sin(a),z=Math.cos(a),r=5.71+.19*Math.sin(k*7);
   const base=group(land,r*x,0,r*z);base.rotation.y=a;
   const low=z>.35;
   if(dungeon){
    box(base,k%2?0x344457:0x435a68,0,-.169,0,.786,.63,.703);
    if(!low&&k%3===0){
     cyl(base,0x43616d,0,1,.48,.288,2);cyl(base,0xbb955b,0,1.81,.48,.336,.106);
     for(const h of [.17,1.92])box(base,0x527282,0,h,.48,.767,.207,.786);
     gem(base,'#88ffe6',0,2.301,.48,.166,.311,.166)
    }else if(k%2)gem(base,0x59b3b4,0,.29,.106,.16,.305,.204);
    if(!low)box(base,0x273b54,0,.351,1.24,1.174,2.543,1.21)
   }else{
    const color=[0x487945,0x81a748,0x528654][k%3];
    ball(base,color,0,.056,.196,.56,.376,.517);
    if(!low&&k%2===0){
     const h=2.55+Math.sin(k)*.64;
     cyl(base,0x684f39,0,.51,1.1,.172,1.35);
     for(let j=0;j<3;j++)cone(base,[0x296056,0x367558,0x4c9562][j],0,h*(.56+.25*j),1.1,1.152-j*.21,h*.72)
    }
    if(k%2===0){cyl(base,paper,0,.31,-.18,.048,.261);ball(base,k%4?0xff975a:0xffd057,0,.471,-.18,.164,.109,.164)}
    for(let j=0;j<3;j++)ball(base,j===0?0xffec8d:0xffc2a8,(j-1)*.175,.337+.087*Math.cos(j*2+k),-.076,.059)
   }
   const spark=gem(land,k%2?'#ffe99a':'#93ffed',r*x,1,r*z,.034,.077,.034);motes.push(spark)
  }
  if(dungeon){
   for(let s of [-1,1]){
    for(let k=0;k<4;k++)box(land,k%2?0x63808d:0x516b79,1.125*s,.328+k*.577,-5.672,.623,.561,.68);
    ball(land,'#7bffe2',s*1.125,2.45,-5.672,.137)
   }
   const arch=ring(land,0xbda565,0,1.397,-5.736,1.144,.145);arch.scale.y*=1.091;
   gem(land,gold,0,2.587,-5.698,.24,.329,.182)
  }
  return fields[+dungeon]={scene,animate(t){motes.forEach((m,i)=>m.position.y=.74+.45*Math.sin(1.72*t+i*4))}}
 }
 return {group,ball,cyl,box,ring,gem,cone,monster,arena}
})();

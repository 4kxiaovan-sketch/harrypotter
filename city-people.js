// Seven palm-sized visitors based on the drawings in antigravity-images.
// Articulate individual joints, then pack all their parts into shared batches.
window.createStarbayPeople=function(scene,model,shapes,shadeMat,courierLook){
 'use strict';
 const T=THREE,{near,x,z,hall,catalog,doors,routine}=StarbayRules,pi=Math.PI;
 const cast=[
  ['哈利','巡查街道',['watch','station','school','hall'],'和雪鸮一起巡查街灯'],
  ['赫敏','整理藏书',['library','school','college','park'],'打开笔记本核对书目'],
  ['罗恩','派送糖果',['market','baker','cafe','home'],'给邻居们分糖果'],
  ['邓布利多','校准星晶',['power','sun','wind','clock'],'举起魔杖校准魔力'],
  ['海格','照料树木',['wood','park','grove','pasture'],'提灯照看路边的树苗'],
  ['斯内普','调配药剂',['potion','garden','clinic','water'],'小心地检查药剂'],
  ['伏地魔的幻影','寻找遗迹',['mine','forge','mill','castle'],'让小蛇探查旧痕迹']
 ];
 const shapesLocal={...shapes,robe:new T.CylinderGeometry(.61,1,1,14),ring:new T.TorusGeometry(1,.087,6,24),
  head:new T.SphereGeometry(1,18,14)};
 const matte=new T.MeshStandardMaterial({roughness:.76}),bright=new T.MeshBasicMaterial(),parts={},meshes=[];
 const ink=0x241c22,boot=0x492e25,wine=0x9c2431,gold=0xf9b842,white=0xfff6d9,coal=0x302c38;
 const group=(p,a=0,h=0,b=0)=>{const o=new T.Group();o.position.set(a,h,b);if(p)p.add(o);return o};
 function add(p,key,c,a,h,b,w,v=w,d=w,r=0){
  const o=group(p,a,h,b);o.scale.set(w,v,d);o.rotation.z=r;
  (parts[key+(typeof c==='string'?'!':'')]??=[]).push({o,c});return o
 }
 const orb=(p,c,...q)=>add(p,'ball',c,...q),block=(p,c,...q)=>add(p,'box',c,...q);
 const ring=(p,c,a,h,b,r)=>add(p,'ring',c,a,h,b,r,r,r);
 const rigs=[];
 function joint(parent,name,x=0,y=0,z=0){
  const b=new T.Bone();b.name=name;b.position.set(x,y,z);parent.add(b);return b
 }
 // A continuous pleated cape, weighted along the back, follows the articulated limbs.
 function cape(root,body,tone){
  const geo=new T.PlaneGeometry(.64,.59,12,8),pos=geo.attributes.position,indices=[],weights=[];
  for(let i=0;i<pos.count;i++){
   const f=.5-pos.getY(i)/.59,x=pos.getX(i);
   pos.setXYZ(i,x*(.74+.36*f),.76-f*.59,-.182-.145*f+.024*Math.cos(38*x)+x*x*.45);
   const w=Math.min(1,f*2),v=Math.max(0,f*2-1);
   indices.push(0,1,2,0);weights.push(1-w,w-v,v,0)
  }
  geo.computeVertexNormals();geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
  geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  const waist=joint(body,'腰背',0,.49,-.24),hem=joint(waist,'衣摆',0,-.19,-.055);
  const cloth=new T.SkinnedMesh(geo,new T.MeshStandardMaterial({color:tone,side:T.DoubleSide,roughness:.91}));
  const bones=[body,waist,hem];body.traverse(b=>{if(b.isBone&&!bones.includes(b))bones.push(b)});
  body.add(cloth);scene.add(root);root.updateMatrixWorld(true);cloth.bind(new T.Skeleton(bones));
  cloth.frustumCulled=false;cloth.castShadow=cloth.receiveShadow=true;rigs.push({root,cloth});
  return (t,stride)=>{
   waist.rotation.x=.064*Math.cos(t*3.9)+.13*Math.abs(stride);
   hem.rotation.x=.11*Math.sin(t*4.6)+.32*Math.abs(stride);
   hem.rotation.y=.19*stride
  }
 }
 function doll(id){
  const hair=[0x2b1e1a,0x8b4423,0xe2631d,0xeee2d3,0x4f2c1c,0x211f2a,0xd9d5c7][id];
  const iris=[0x30814d,0x87451c,0x367ca0,0x497bab,0x743822,0x514449,0xc23339][id];
  const student=id<3,elder=id===3,giant=id===4,prof=id===5,phantom=id===6;
  const skin=phantom?0xe5e2d6:giant?0xf2aa7e:0xffc59c,robe=elder?0x65528e:giant?0x945832:phantom?0x293338:coal;
  const root=group(),body=joint(root,"躯干"),head=joint(body,"颈部",0,1.15,0),eyes=group(head),arms=[],feet=[],knees=[],elbows=[];
  root.scale.setScalar(giant?.495:elder?.404:.436);
  add(root,'shade',0x332b21,0,.007,0,.445,1,.312);
  const start=parts.robe?.length||0;
  const gown=add(body,'robe',robe,0,.486,0,giant?.387:.316,.628,.249);
  add(body,'robe',elder?gold:giant?0x5a382b:student?wine:0x443e55,0,.188,0,giant?.393:.32,.044,.253);
  block(body,student?0x70504b:giant?boot:elder?0xb182bc:0x3a3948,0,.485,.196,.181,.484,.072);
  for(const d of [-1,1]){
   const foot=joint(body,"髋"+d,d*.117,.293,.004);feet.push(foot);
   const knee=joint(foot,"膝"+d,0,-.118);knees.push(knee);
   orb(foot,coal,0,-.1,0,.092,.142,.09);orb(knee,boot,0,-.09,.032,.101,.084,.145);
   const arm=joint(body,"肩"+d,d*(giant?.344:.228),.744,.026);arms.push(arm);
   add(arm,'robe',robe,0,-.082,0,.104,.184,.102);
   const elbow=joint(arm,'肘'+d,0,-.157);elbows.push(elbow);
   add(elbow,'robe',robe,0,-.083,0,.117,.195,.117);
   add(elbow,'log',gold,0,-.158,0,.113,.024,.113);
   orb(elbow,skin,0,-.187,.019,.075,.084,.075);
   block(body,elder?gold:student?wine:ink,.117*d,.48,.213,.029,.464,.017,-d*.16);
   orb(head,skin,d*.393,-.035,0,.085,.103,.059)
  }
  for(const [index,{o}] of parts.robe.slice(start).entries()){o.dye=id;o.trim=index===1}
  add(head,'head',skin,0,0,0,.431,.412,.395);
  for(const d of [-1,1]){
   const ex=d*.166;
   orb(eyes,ink,ex,-.036,.355,.094,.112,.041);
   orb(eyes,white,ex,-.044,.363,.088,.098,.044);
   orb(eyes,iris,ex,-.043,.394,.07,.089,.031);
   orb(eyes,ink,ex,-.025,.414,.048,.067,.021);
   orb(eyes,'#fffcef',ex-.026,.006,.433,.022);
   orb(eyes,'#fff5da',ex+.024,-.072,.428,.009);
   orb(head,hair===0xd9d5c7?0x675456:hair,ex,.109,.358,.082,.018,.02,(prof||phantom?.39:.1)*d);
   if(!phantom)orb(head,0xf18871,d*.231,-.143,.301,.057,.021,.018);
   if(id===2)for(let k=0;k<3;k++)orb(head,0xbb683e,d*(.09+k*.04),-.115-(k%2)*.016,.375-k*.012,.009);
   if(!id||elder)ring(head,elder?0xbd8b4b:ink,ex,-.043,.43,.142).scale.y=elder?.082:.136
  }
  const mouth=group(head,0,-.181,.356);
  for(const d of [-1,1])orb(mouth,0x7a4538,d*.028,0,0,.036,.011,.01,d*(prof?-.24:.24));
  if(!id||elder)block(head,elder?gold:ink,0,-.044,.432,.081,.023,.017);
  if(!phantom){
   orb(head,hair,0,.094,-.087,.472,.438,.427);
   for(const d of [-1,1]){
    const long=prof||elder||giant||id===1;
    orb(head,hair,.385*d,long?.011:.17,-.03,.118,long?.45:.21,.266,d*.17);
    if(long)orb(head,hair,.376*d,-.166,-.161,.163,.331,.245,d*.285);
    if(giant||id===1)for(let j=0;j<5;j++){
     orb(head,j%2?hair:giant?0x603b28:0x9e522e,d*(.396+Math.sin(j*2)*.044),.247-j*.169,-.02,.164,.209,.22,d*.32)
    }
   }
   for(let j=-3;j<=3;j++){
    const a=j*.112,sign=Math.sign(j||1);
    const curl=prof||giant||elder;
    orb(head,hair,a,curl?.352-.016*Math.abs(j):.33-.02*Math.abs(j),.313-Math.abs(j)*.043,.122,curl?.18:.193,.129,curl?sign*.68:.36+j*.111);
    if(student&&id!==1)add(head,'pine',hair,a*.86,.32-.024*Math.abs(j),.075,.091,.27,.095,-sign*(.55+Math.abs(j)*.207))
   }
  }
  if(!id){
   for(let i=0;i<3;i++)block(head,0x913a24,-.09,.172-i*.027,.371,.012,.04,.014,i%2?.97:-.54);
   const owl=group(body,.354,.81,.245);
   orb(owl,white,0,0,0,.103,.145,.099);orb(owl,white,0,.115,0,.135,.12,.105);
   for(const d of [-1,1]){
    orb(owl,0xe2d8bd,.092*d,-.021,0,.042,.086,.06,d*.16);
    orb(owl,gold,.052*d,.114,.093,.044);orb(owl,ink,.052*d,.114,.117,.031)
   }
   orb(owl,0xbb732a,0,.073,.114,.018)
  }
  if(id===1){
   const book=group(body,-.186,.556,.32);book.rotation.z=-.14;
   block(book,boot,0,0,0,.258,.348,.106);block(book,white,0,.011,0,.235,.331,.078);
   block(book,0x9e512d,0,0,.065,.26,.352,.026);
   for(const s of [-1,1])block(book,gold,s*.105,0,.082,.014,.326,.012);
   add(book,'gem',gold,0,0,.092,.048,.064,.015)
  }
  if(id===2){
   block(body,0xd48d46,.225,.507,.314,.258,.178,.19);
   for(let k=0;k<5;k++)orb(body,[gold,0xe2534c,0x93c858,0xa384d6,0x66c7eb][k],.13+.046*k,.624+.027*(k%2),.32,.047)
  }
  if(elder||giant){
   for(let j=-2;j<=2;j++)orb(head,hair,j*.081,-.292,.259,.138,elder?.36-.083*Math.abs(j):.194,.144,j*.16);
   for(const d of [-1,1])orb(head,hair,d*.104,-.181,.374,.135,.061,.058,-d*.35);
   orb(head,skin,0,-.136,.373,.061,.039,.051)
  }
  if(elder){
   const hat=group(head,0,.28,0);hat.rotation.z=-.11;
   orb(hat,robe,0,0,0,.618,.061,.564);
   add(hat,'robe',robe,0,.151,0,.464,.316,.415);orb(hat,0x42375f,0,.053,0,.47,.049,.425);
   add(hat,'pine',robe,.198,.344,0,.275,.524,.238,-1.05);
   add(hat,'pine',robe,.412,.363,0,.123,.32,.124,-1.995);
   for(let j=-2;j<=2;j++)add(hat,'gem',gold,j*.128,.164+.051*(j%2),.372-Math.abs(j)*.032,.028,.043,.035);
   orb(head,gold,0,-.568,.294,.113,.038,.14);orb(head,hair,0,-.656,.277,.091,.101,.103)
  }
  if(giant){
   block(body,boot,0,.441,.247,.55,.091,.061);block(body,gold,0,.441,.286,.147,.119,.032);
   const light=group(elbows[1],0,-.352,.102);ring(light,boot,0,.103,0,.09);
   block(light,'#ffe67c',0,0,0,.172,.196,.154);
   for(const d of [-1,1]){block(light,boot,d*.083,0,.076,.022,.216,.022);add(light,'log',boot,0,d*.106,0,.135,.032,.134)}
   const umbrella=group(elbows[0],-.083,-.213,.039);
   ring(umbrella,0xe58289,0,.027,0,.072);add(umbrella,'pine',0xff879c,0,-.157,0,.091,.38,.093,pi)
  }
  if(prof){
   const flask=group(body,.344,.665,.355);
   orb(flask,'#a0ff95',0,0,0,.103,.116,.103);orb(flask,0x37b55c,0,-.048,.036,.096,.077,.085);
   add(flask,'log',0x8cedad,0,.121,0,.045,.109,.045);orb(flask,'#ecfff0',-.041,.046,.088,.022)
  }
  if(phantom){
   for(const d of [-1,1])orb(head,0x715f51,d*.028,-.121,.379,.01,.022,.011,d*-.37);
   const snake=group(body,.343,.118,.193);
   for(let j=0;j<8;j++)orb(snake,0x44704f,Math.sin(j*.67)*.081,j*.047,0,.052);
   orb(snake,0x65a465,-.083,.355,.01,.089,.072,.082);
   for(const d of [-1,1])orb(snake,ink,-.083+.044*d,.368,.08,.016)
  }
  const hand=id===1?1:0;
  if(!giant){
   const wand=group(elbows[hand],0,-.213,.047);wand.rotation.x=1.72;wand.rotation.z=hand?-.393:.393;
   add(wand,'log',phantom?0xf0d797:boot,0,.162,0,.022,.417,.022);
   orb(wand,phantom?'#85ff98':'#ffdf77',0,.379,0,.04)
  }
  // The canopy is attached to the torso so it follows each step and turn.
  const canopy=group(body,0,1.91,0),cloth=[0x36748d,0xe96863,0xe5993e,0x735aad,0x3d8874,0x394d76,0x5a7d85][id];
  add(canopy,'log',boot,.31,-.58,.19,.019,1.25,.019);
  add(canopy,'pine',cloth,0,.093,0,.77,.34,.77);
  add(canopy,'log',gold,0,.285,0,.032,.08,.032);
  for(let j=0;j<9;j++){
   const a=2*pi*j/9;
   orb(canopy,0xffdf99,.75*Math.sin(a),-.075,.75*Math.cos(a),.026)
  }
  const swing=cape(root,body,cloth);
  const book=group(elbows[1],0,-.208,.083);
  block(book,0x965443,0,0,.05,.29,.066,.26);block(book,white,0,.04,.05,.27,.03,.24);
  const cheeks=group(head);
  for(const d of [-1,1])orb(cheeks,0xff8e79,d*.238,-.12,.321,.097,.043,.024);
  function pose(t,moving,stop,follow,chat,activity){
   const reading=stop&&!chat&&['school','college','library'].includes(activity);
   const eating=stop&&!chat&&['baker','cafe','market'].includes(activity);
   book.scale.setScalar(reading?1:0);cheeks.scale.setScalar(chat?1:0);
   const rainy=!preview&&model.s.weather==='rain',beat=Math.sin(t*3.2);
   canopy.scale.setScalar(rainy?1:0);
   canopy.rotation.z=.072+.031*beat;
   body.rotation.z=moving?.041*Math.sin(t*9.8):.017*beat;
   body.rotation.y=moving?.109*Math.cos(t*9.8):.041*beat;
   mouth.scale.y=chat?1.4+1.12*Math.sin(16*t):1;
   mouth.scale.x=chat?1.18:1;
   const walk=moving?Math.sin(t*9.8):0;
   body.position.y=.016*Math.cos(t*2.3)+.047*Math.abs(walk);
   head.rotation.set((follow?-.17:-.36)+.026*Math.sin(t*2.5),.11*Math.cos(t*1.93),.028*Math.sin(t*2));
   eyes.scale.y=(t+id*.74)%4.73<.112?.062:1;
   head.rotation.x+=chat?.095*Math.sin(t*7):rainy?.12:0;
   head.rotation.y+=stop&&!chat?.24*Math.sin(t*1.2):0;
   swing(t,walk);
   if(reading)head.rotation.x=.25+.07*beat;
   if(eating)mouth.scale.y=1.45+.77*Math.sin(t*6);
   gown.rotation.x=walk*.075;
   gown.rotation.z=-body.rotation.z*.64;
   for(let k=0;k<2;k++){
    const d=k?1:-1;
    knees[k].rotation.x=.74*Math.max(0,d*walk);
    elbows[k].rotation.x=reading?-.92:eating&&k===1?-1.02-.52*beat:chat?-.42-.3*beat:-.17-.11*Math.abs(walk);
    feet[k].rotation.x=walk*d*.676;
    feet[k].position.y=.293+.082*Math.max(0,walk*d);
    arms[k].rotation.x=rainy&&k===1?-1.16:chat&&k===hand?-1.15-.40*Math.sin(t*8):-.48-walk*d*.28-(k===hand&&!giant?(stop?1.5+.21*Math.sin(t*7):.85):0);
    if(reading||eating)arms[k].rotation.x=-.87;
    arms[k].rotation.z=d*(.285+(stop&&k===hand?.39:0))
   }
  }
  return {...resident(id,root,pose),neck:head,torso:body}
 }
 function resident(id,root,pose){
  return {id,name:cast[id][0],duty:cast[id][1],haunts:cast[id][2],root,pose,from:-1,to:-1,face:0,f:0,rest:id*.21,route:[],status:'准备出发',scale:root.scale.x}
 }
 const actors=cast.map((_,i)=>doll(i));
 // The visiting postman shares the actual rig and saved outfit from the plaza.
 let courier,courierShadow;
 if(window.islandModels){
  const id=cast.length;
  cast.push(['咕噜','投递信件',['home','port','hall','school'],'把一封信放进收件箱']);
  courier=window.makeVillager('咕噜',courierLook);
  courier.scale.setScalar(.386);scene.add(courier);
  courierShadow=shadeMat.clone();courierShadow.color.setHex(0x332b21);
  const shadow=new T.Mesh(shapes.shade,courierShadow);
  shadow.scale.set(.49,1,.37);shadow.position.y=.01;courier.add(shadow);
  actors.push({...resident(id,courier,courier.userData.animate),neck:courier.getObjectByName('Head'),torso:courier.getObjectByName('Torso')})
 }
 function pack(){
 for(const [key,list] of Object.entries(parts)){
  const mesh=new T.InstancedMesh(shapesLocal[key.replace('!','')],key==='shade'?shadeMat:key.endsWith('!')?bright:matte,list.length);
  mesh.castShadow=mesh.receiveShadow=mesh.material===matte;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
  const color=new T.Color();list.forEach(({c},j)=>mesh.setColorAt(j,color.set(c)));
  scene.add(mesh);meshes.push({mesh,list});delete parts[key]
 }
 }
 pack();
 // Only rebuild the wearable batches when the outfit changes. Their transforms
 // inherit the animated neck and spine, including the visiting postman's rig.
 const seasonal=[
  [0x428268,0xffc6c7,'flower','花瓣披肩'],[0x2576a2,0xfff1c5,'anchor','海风水手领'],
  [0xa75932,0xffbd51,'wheat','麦穗格纹'],[0x395b84,0xf2f7ff,'snow','霜雪毛领']
 ];
 const accents=[0x296d77,0xb34a54,0x994520,0x7656a0,0x47623a,0x243746,0x324552,0x278591];
 const mounts=[];
 function applique(p,m,c,t){
  const bead=(x,y,r,h=r,k=t)=>orb(p,k,x,y,0,r,h,.026);
  const spoke=(a,r,w,h,k=t)=>block(p,k,-Math.sin(a)*r,Math.cos(a)*r,0,w,h,.034,a);
  const radial=(n,fn)=>{for(let i=0;i<n;i++)fn(2*pi*i/n,i)};
  if(m==='santa'||m==='leaf'||m==='maple'){
   for(let i=-1;i<=1;i++)orb(p,m==='santa'?0x38824b:t,i*.066,.032,0,.048,.111,.034,-i*.97);
   if(m==='santa')bead(0,-.03,.056,.057,0xff4034)
  }else if(m==='moon'){
   bead(0,0,.124);orb(p,c,.052,.029,.024,.097,.098,.024)
  }else if(m==='wheat'){
   spoke(0,0,.016,.24);
   for(let i=0;i<3;i++)for(const d of [-1,1])orb(p,t,d*.035,i*.061-.054,.012,.027,.053,.021,-d*.63)
  }else if(m==='pumpkin'){
   for(let i=-1;i<=1;i++)bead(i*.064,0,.075,.103,t);
   spoke(0,.115,.031,.055,0x62863d);
   for(const d of [-1,1])add(p,'gem',ink,d*.051,.013,.035,.025,.03,.012)
  }else if(m==='anchor'||m==='note'){
   spoke(0,0,.031,.204);
   if(m==='anchor'){ring(p,t,0,.101,0,.041);for(const d of [-1,1])spoke(d*.91,-.092,.027,.146)}
   else{bead(-.048,-.084,.069,.046);spoke(-.57,.091,.1,.048)}
  }else if(m==='heart'||m==='bow'||m==='knot'){
   for(const d of [-1,1])orb(p,t,d*.058,.015,0,.067,.115,.043,m==='heart'?-d*.68:d*1.1);
   if(m!=='heart')add(p,'gem',gold,0,0,.04,.053,.062,.032);
   if(m==='knot')for(const d of [-1,1])spoke(.22*d,-.13,.026,.18)
  }else if(m==='balloon'||m==='lantern'){
   bead(0,0,.096,.113);spoke(0,-.145,.02,.116,gold);
   if(m==='lantern')for(const d of [-1,1])block(p,gold,0,.1*d,.02,.108,.036,.042)
  }else if(m==='flower'){
   radial(5,a=>orb(p,t,.075*Math.sin(a),.075*Math.cos(a),0,.055,.075,.035,-a))
  }else{
   radial(m==='star'?5:m==='snow'?6:8,(a,i)=>{
    spoke(a,.081,m==='cog'?.057:.023,.123);
    if(m==='burst'||m==='snow')bead(-.146*Math.sin(a),.146*Math.cos(a),.026,.026,i%2?white:gold)
   });
   if(m==='cog')ring(p,t,0,0,.018,.088)
  }
  if(['star','snow','flower','burst'].includes(m))add(p,'gem',gold,0,0,.037,.055,.068,.04)
 }
 function wear(a,season,event){
  const [base,edge,token,name]=seasonal[season],id=a.id;
  const motif=event?.motif||token,trim=event?.trim||edge;
  const fabric=new T.Color(event?.color||base).lerp(new T.Color(accents[id]),event?.22:.48).getHex();
  a.outfit=event?.suit||name;
  if(rigs[id])rigs[id].cloth.material.color.setHex(fabric).multiplyScalar(.74);
  const anchor=parent=>{const g=group(parent);mounts.push(g);return g};
  const neck=anchor(a.neck),body=anchor(a.torso),courier=id===7,wide=id===4?.41:.343;
  const y=courier?.86:.76;
  if(courier)add(body,'robe',fabric,0,.55,0,.37,.57,.298);
  if(!courier){
   for(let j=0;j<3;j++)orb(body,gold,0,.534-j*.114,.251,.025,.025,.016);
   for(const d of [-1,1])block(body,trim,d*.135,.35,.229,.112,.022,.024,d*.14)
  }
  if(season===0||season===1){
   add(body,'robe',season===0?trim:white,0,y-.053,0,wide,.198,.304);
   for(const d of [-1,1])block(body,fabric,d*.102,y-.082,.316,.065,.277,.04,d*-.85);
   orb(body,trim,0,y-.17,.344,.068,.062,.046)
  }else{
   orb(body,trim,0,y,0,wide+.028,.109,.335);
   block(body,fabric,-.169,y-.183,.296,.14,.412,.068,-.14);
   for(let i=0;i<3;i++)block(body,trim,-.147-i*.012,y-.338+i*.086,.335,.14,.027,.014,-.14);
   if(season===3)for(let j=-3;j<=3;j++)orb(body,trim,j*.094,y,.322-.013*j*j,.094,.078,.068);
   else for(let j=-1;j<=1;j++)block(body,edge,-.17+.047*j,y-.175,.341,.012,.39,.011,-.14)
  }
  const special=id===3||courier,top=id===6?.354:.484;
  if(!special){
   if(motif==='santa'||motif==='pumpkin'){
    orb(neck,motif==='santa'?white:fabric,0,top-.044,0,motif==='santa'?.551:.646,.121,.548);
    add(neck,'pine',fabric,.054,top+.173,0,.46,.57,.437,-.19);
    if(motif==='santa')orb(neck,white,.122,top+.44,0,.103)
   }else if(season===3){
    orb(neck,fabric,0,top-.01,0,.49,.256,.455);
    orb(neck,trim,0,top-.066,0,.51,.093,.472);
    orb(neck,trim,0,top+.26,0,.09)
   }else if(season===1){
    orb(neck,0xf5cb79,0,top-.046,0,.637,.052,.58);
    add(neck,'robe',0xe7ac53,0,top+.06,0,.501,.25,.452);
    orb(neck,fabric,0,top+.005,0,.472,.05,.444)
   }else{
    const cap=group(neck,-.068,top,0);cap.rotation.z=.18;
    orb(cap,fabric,0,0,0,.493,.171,.445);
    orb(cap,trim,0,.17,0,.056,.042,.056)
   }
  }
  const pin=group(neck,-.265,special?(courier?.32:.39):top,.416);
  pin.position.z=special?.45:season===1||motif==='pumpkin'||motif==='santa'?.553:.448;pin.rotation.y=-.36;pin.rotation.z=.13;
  orb(pin,fabric,0,0,-.034,.144,.143,.034);
  applique(pin,motif,fabric,trim);
  return {fabric,trim}
 }
 let lookKey='',preview=null;
 const fixedBatches=meshes.length;
 function changeLook(){
  const s=model.s,K=StarbayRules.calendar,party=K.party(s);
  const event=preview?preview.event:party||(s.uniform?K.feast(s.uniform):null);
  const season=preview?.season??(!party&&event?K.date(event.day).season:s.season);
  const key=season*200+(event?.day||0);
  if(key===lookKey)return;
  lookKey=key;
  for(const g of mounts.splice(0))g.removeFromParent();
  for(const {mesh} of meshes.splice(fixedBatches)){scene.remove(mesh);mesh.dispose()}
  const palette=actors.map(a=>wear(a,season,event)),tone=new T.Color();
  for(const {mesh,list} of meshes){
   let dirty=false;
   list.forEach(({o},i)=>{
    if(o.dye==null)return;
    mesh.setColorAt(i,tone.setHex(palette[o.dye][o.trim?'trim':'fabric']));dirty=true
   });
   if(dirty)mesh.instanceColor.needsUpdate=true
  }
  pack()
 }
 changeLook();
 let time=0,lastMeet=0,network,roads=[],visits=[];
 function reset(){
  network=model.m.net;roads=[...network].filter(i=>i!==hall);
  visits=[...model.m.active].filter(i=>i!==hall&&model.s.lots[i].id!=='road').map(i=>({i,id:model.s.lots[i].id,doors:doors(i,model.s.lots[i].id,model.s.lots[i].rot).filter(j=>network.has(j))}));
  let slot=0;
  const count=actors.filter(a=>model.s.friends[a.id].joined).length;
  actors.forEach(a=>{
   const joined=model.s.friends[a.id].joined,j=joined?slot++:-1;
   const visible=joined&&j<roads.length;
   if(!visible){a.from=a.to=-1;a.status=joined?'等待接通道路':'尚未抵达';a.placed=false;a.root.position.y=-20;return}
   if(!network.has(a.from)||!network.has(a.to)){
    a.from=a.to=roads[Math.floor(j*roads.length/Math.min(count,roads.length))];a.f=0;a.rest=.35+j*.36
   }
   a.route=[];a.goal=null;a.partner=null;a.status='沿街散步'
  })
 }
 function paths(from){
  const prev=new Map([[from,-1]]),q=[from];
  for(let j=0;j<q.length;j++)for(const n of near(q[j]))if(n!==hall&&network.has(n)&&!prev.has(n)){prev.set(n,q[j]);q.push(n)}
  return prev
 }
 function lead(id,lot){
  const a=actors[id],goal=visits.find(v=>v.i===lot);
  if(!a||a.from<0||!goal)return false;
  const start=a.to,prev=paths(start),end=goal.doors.find(i=>prev.has(i));
  if(end==null)return false;
  a.route=[];for(let i=end;i!==start;i=prev.get(i))a.route.unshift(i);
  a.rest=0;a.goal=goal;a.status='前往'+catalog[goal.id].name;
  return true
 }
 function plan(a){
  const prev=paths(a.from),q=[...prev.keys()];
  const taken=new Set(actors.filter(b=>b!==a).map(b=>b.route.at(-1)??b.to));
  const open=i=>prev.has(i)&&i!==a.from&&!taken.has(i);
  const dests=visits.filter(v=>v.doors.some(open));
  const phase=routine(model.s.minute);
  const matches=({home:v=>v.id==='home',breakfast:v=>['baker','market','cafe'].includes(v.id),
   lunch:v=>['cafe','baker','market'].includes(v.id),work:v=>cast[a.id][2].includes(v.id),
   leisure:v=>catalog[v.id].reward||catalog[v.id].group===4||catalog[v.id].population&&!model.s.lots[v.i].end})[phase];
  const scheduled=dests.filter(matches),target=scheduled.length?scheduled:dests;
  const home=visits.filter(v=>v.id==='home');
  const assignedHome=home.length?home[a.id%home.length]:null;
  if(phase==='home'&&assignedHome?.doors.includes(a.from)){
   a.rest=3;a.goal=assignedHome;a.status='在家门口休息';return
  }
  const goal=phase==='home'&&scheduled.includes(assignedHome)?assignedHome:
   Math.random()<.86?target[Math.floor(Math.random()*target.length)]:null;
  const possible=goal?goal.doors.filter(open):q.filter(open);
  if(!possible.length){a.rest=1;a.status='在路边休息';return}
  let p=possible[Math.floor(Math.random()*possible.length)];
  while(p!==a.from){a.route.unshift(p);p=prev.get(p)}
  a.goal=goal;
  const activity={home:'回家',breakfast:'买早餐',lunch:'吃午饭',work:cast[a.id][1],leisure:'休闲散步'}[phase];
  a.status=goal?activity+' · 前往'+catalog[goal.id].name:activity+' · 沿街走走'
 }
 function step(a,dt,watch,yaw){
  if(a.from<0)return;
  const partner=a.partner;
  if(partner&&time<a.chatUntil){
   const p=a.root.position,b=partner.root.position;
   a.root.rotation.y=a.face=Math.atan2(b.x-p.x,b.z-p.z);
   a.pose(time+a.id,false,true,watch,true);return
  }
  a.partner=null;
  const walking=a.to!==a.from;
  if(!walking){
   a.rest-=dt;
   if(a.rest<=0){
    if(!a.route.length)plan(a);
    a.to=a.route.shift()??a.from
   }
  }else{
   a.f+=dt*(.67+a.id*.024);
   if(a.f>=1){
    a.from=a.to;a.f=0;
    if(!a.route.length){
     a.rest=1.4+Math.random()*1.85;
     if(a.goal){
      const id=a.goal.id;
      a.status=id==='home'&&routine(model.s.minute)==='home'?'到家了 · 在门口道晚安':
       cast[a.id][2].includes(id)?cast[a.id][3]:'在'+catalog[id].name+'门前歇脚'
     }
    }else a.to=a.route.shift()
   }
  }
  const u=x(a.to)-x(a.from),v=z(a.to)-z(a.from),moving=!!(u||v),lane=.262;
  if(!moving&&a.goal?.doors.includes(a.from)){
   const dx=x(a.goal.i)-x(a.from),dz=z(a.goal.i)-z(a.from);
   const approach=.305+.046*Math.sin(Math.min(pi,Math.max(0,a.rest)*1.22));
   a.lx=dx*approach;a.lz=dz*approach
  }
  if(moving){a.lx=lane*v;a.lz=-lane*u}
  const face=moving?Math.atan2(u,v):yaw+.18*Math.sin(time+a.id);
  a.face+=Math.atan2(Math.sin(face-a.face),Math.cos(face-a.face))*Math.min(1,dt*9);
  const pos=a.root.position,dx=x(a.from)+u*a.f+(a.lx||0),dz=z(a.from)+v*a.f+(a.lz||0);
  if(!a.placed||Math.hypot(pos.x-dx,pos.z-dz)>1){
   pos.set(dx,.048,dz);a.placed=true
  }else{
   pos.x+=(dx-pos.x)*Math.min(1,dt*16);pos.z+=(dz-pos.z)*Math.min(1,dt*16)
  }
  pos.y=.048+StarbayRules.streetRise(model.s,pos.x,pos.z);
  a.root.rotation.y=a.face;a.pose(time+a.id,moving,!moving,watch,false,a.goal?.id)
 }
 function frame(dt,watch,yaw,reduced,hideSelf=false,paused=false,walker=null){
  changeLook();
  if(network!==model.m.net)reset();
  const stepTime=reduced?0:dt;time+=stepTime;
  for(const a of actors){
   const self=a.id===watch;
   step(a,self&&paused?0:stepTime,self,self&&hideSelf?a.face:yaw)
  }
  if(stepTime&&time-lastMeet>1){
   lastMeet=time;
   for(const a of actors){
    if(a.id===watch||a.from<0||a.to!==a.from||a.partner||time<(a.nextChat||0))continue;
    const b=actors.find(b=>b.id>a.id&&b.id!==watch&&b.from>=0&&b.from===b.to&&!b.partner&&time>=(b.nextChat||0)&&
     a.root.position.distanceTo(b.root.position)<.78);
    if(!b)continue;
    for(const [person,other] of [[a,b],[b,a]]){
     person.partner=other;person.chatUntil=time+2.6;person.nextChat=time+17;
     person.rest=Math.min(person.rest,.35);person.status='正在和'+other.name+'聊天'
    }
    break
   }
  }
  const target=actors[watch]?.root.position,eye=walker||(hideSelf&&target);
  for(const a of actors){
   const pos=a.root.position;
   let covered=a.from<0||(hideSelf&&a.id===watch);
   if(eye&&Math.hypot(pos.x-eye.x,pos.z-eye.z)<.36)covered=true;
   if(target&&!hideSelf&&a.id!==watch){
    const dx=pos.x-target.x,dz=pos.z-target.z;
    covered ||= Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw))<.49&&Math.abs(dx*Math.sin(yaw)+dz*Math.cos(yaw))<1.32
   }
   a.root.scale.setScalar(covered?0:a.scale*(eye?.265:target?.46:.53));
   a.root.visible=!covered;
   a.root.updateMatrixWorld(true)
  }
  upload()
 }
 function upload(){
  for(const {mesh,list} of meshes){
   for(let j=0;j<list.length;j++)mesh.setMatrixAt(j,list[j].o.matrixWorld);
   mesh.instanceMatrix.needsUpdate=true
  }
 }
 function greet(i,yaw){
  const a=actors[i];if(!a||a.from<0)return false;
  if(a.f>.5)a.from=a.to;
  if(a.partner)a.partner.partner=null;
  a.partner=null;a.to=a.from;a.f=0;a.rest=3.2;a.face=yaw;a.route=[];a.goal=null;a.status='向'+(model.mayorName||'绵绵')+'市长打招呼';return true
 }
 // Borrow the actual rigs and shared clothing batches for a separate portrait
 // pass. Never change the character's position, route or saved wardrobe.
 let studio=null;
 function tryOn(look){
  if(studio){
   for(const a of actors)scene.add(a.root);
   for(const {mesh} of meshes)scene.add(mesh);
   for(const m of studio.paints)m.dispose();
   studio=null
  }
  preview=look;changeLook();
  if(!look)return;
  const display=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,30),paints=[];
  display.background=new T.Color([0xb8e2cc,0x91dce7,0xf1c797,0xafcee0][look.season]);
  const sun=new T.DirectionalLight(0xffedd3,1.75);sun.position.set(-3,5,4);
  display.add(new T.HemisphereLight(0xfffaff,0xc4a99c,1.75),sun);
  for(const a of actors)display.add(a.root);
  for(const {mesh} of meshes)display.add(mesh);
  const podium=group(display);
  for(const [y,r,c] of [[-.12,.87,0x216468],[-.074,.89,0xf4bb5e],[-.032,.86,0xffedb6]]){
   const paint=new T.MeshStandardMaterial({color:c});paints.push(paint);
   const m=new T.Mesh(shapes.log,paint);m.scale.set(r,.065,r);m.position.y=y;podium.add(m)
  }
  studio={paints,display,cam,podium,angle:0}
 }
 function portrait(gl,dt,width,height,reduced,id){
  if(!studio)return false;
  const {cam,display,podium,angle}=studio,a=actors[id];
  time+=reduced?0:dt;
  for(const actor of actors){
   actor.root.visible=a===actor;
   actor.root.scale.setScalar(actor===a?1:0)
  }
  const root=a.root,rotation=root.rotation.y;
  root.rotation.y=angle;
  a.pose(time,false,true,true,false,null);
  for(const actor of actors)actor.root.updateMatrixWorld(true);
  upload();
  podium.position.copy(root.position);
  const center=root.position.clone();center.y+=.97;
  const room=Math.min(width/2.05,(height>500?height-216:height*.64)/2.65);
  const mid=height>500?(height-80)*.5:height*.34;
  cam.left=-width/(2*room);cam.right=-cam.left;cam.top=mid/room;cam.bottom=(mid-height)/room;cam.updateProjectionMatrix();
  cam.position.set(0,1.27,8).add(center);cam.lookAt(center);
  gl.render(display,cam);root.rotation.y=rotation;
  return true
 }
 reset();
 return {actors,frame,greet,lead,tryOn,portrait,turn(delta){if(studio)studio.angle+=delta},dispose(){
  if(studio)tryOn(null);
  for(const {root,cloth} of rigs){scene.remove(root);cloth.geometry.dispose();cloth.material.dispose();cloth.skeleton.dispose()}
  if(courier){scene.remove(courier);courierShadow.dispose()}
  for(const {mesh} of meshes){scene.remove(mesh);mesh.dispose()}
  matte.dispose();bright.dispose();for(const k of ['robe','ring','head'])shapesLocal[k].dispose()
 }}
};

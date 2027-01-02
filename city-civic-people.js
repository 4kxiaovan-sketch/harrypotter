// Civic hosts use the same local proportions as the other walkers. Only the
// instance batches enter the scene; the small rigs drive their joint poses.
window.createCivicPeople=function(scene,model){
 'use strict';
 const T=THREE,R=StarbayRules,pi=Math.PI,sides=[-1,1];
 const ink=0x302332,gold=0xffc246,ivory=0xfff2cc,navy=0x213d55,leaf=0x2b8a61;
 const shapes={
  ball:new T.SphereGeometry(1,12,9),box:new T.BoxGeometry(),
  drum:new T.CylinderGeometry(1,1,1,16),coat:new T.CylinderGeometry(.69,1,1,14)
 };
 const paint=new T.MeshStandardMaterial({roughness:.78,emissive:0x19131a}),light=new T.MeshBasicMaterial();
 const lists=new Map(),batches=[];
 function joint(parent,x=0,y=0,z=0){
  const node=new T.Object3D();node.position.set(x,y,z);
  if(parent)parent.add(node);
  return node
 }
 function part(parent,key,color,x,y,z,w,h=w,d=w,tilt=0){
  const node=joint(parent,x,y,z);node.rotation.z=tilt;node.scale.set(w,h,d);
  const group=key+(typeof color==='string'?'!':'');
  if(!lists.has(group))lists.set(group,[]);
  lists.get(group).push({node,color});
  return node
 }
 const ball=(parent,...args)=>part(parent,'ball',...args);
 const box=(parent,...args)=>part(parent,'box',...args);
 const drum=(parent,c,x,y,z,r,h)=>part(parent,'drum',c,x,y,z,r,h,r);
 function daisy(parent,x,y,z,size){
  const flower=joint(parent,x,y,z);flower.scale.setScalar(size);
  for(let k=0;k<6;k++){
   const a=k*pi/3;
   ball(flower,ivory,.068*Math.cos(a),.068*Math.sin(a),0,.061,.059,.036)
  }
  ball(flower,'#ffc746',0,0,.047,.053)
 }
 function binoculars(body){
  const strap=0xa45b34;
  for(const k of sides){
   box(body,strap,k*.127,.671,.205,.04,.307,.042,k*-.29);
   const lens=joint(body,k*.091,.54,.302);lens.rotation.x=1.93;
   drum(lens,navy,0,0,0,.078,.237);
   drum(lens,gold,0,.108,0,.09,.042);
   drum(lens,'#95eaff',0,.134,0,.059,.014)
  }
  box(body,navy,0,.541,.308,.192,.047,.044)
 }
 function accordion(body){
  const band=joint(body,.023,.492,.287);band.rotation.z=.08;
  for(const k of sides){
   box(body,0x672339,k*.18,.681,.207,.047,.261,.041,k*-.16);
   box(band,0x96223c,k*.217,0,0,.151,.332,.165);
   box(band,gold,k*.217,.159,0,.151,.023,.176);
   box(band,gold,k*.217,-.159,0,.151,.023,.176)
  }
  box(band,ink,0,0,0,.299,.27,.156);
  for(let j=-2;j<=2;j++){
   box(band,0xde654a,j*.055,0,.068,.021,.297,.069);
   box(band,ivory,-.224,j*.054,.09,.12,.046,.033);
   if(j!==2&&j!==0)box(band,ink,-.191,j*.054+.028,.114,.066,.018,.023);
   ball(band,gold,.218,j*.049,.087,.018)
  }
  return band
 }
 function makeHost(id){
  const scientist=id===0,gardener=id===1,director=id===2;
  const hair=[0x1d4054,0x794128,0x5f2038][id],skin=[0xffc8a5,0xe29b64,0xffc0a1][id];
  const cloth=[0x119da7,0x3c9662,0xc22b47][id],trim=[0x16427a,0x21573c,0x692441][id];
  const root=joint(),body=joint(root),head=joint(body,0,1.117,0),eyes=joint(head);
  for(const k of sides){
   ball(root,trim,k*.114,.211,0,.086,.135,.083);
   ball(root,0x543033,k*.114,.082,.034,.112,.083,.142)
  }
  part(body,'coat',cloth,0,.503,0,.301,.59,.224);
  part(body,'coat',trim,0,.243,0,.304,.064,.229);
  drum(body,ivory,0,.771,0,.215,.066);
  if(gardener){
   box(body,0xb48047,0,.48,.199,.371,.379,.068);
   box(body,0x84532c,0,.415,.239,.193,.136,.028);
   for(const k of sides)box(body,0xb48047,k*.153,.686,.17,.064,.23,.04,-k*.14)
  }
  ball(head,hair,0,.055,-.1,.468,.455,.416);
  ball(head,skin,0,0,.012,.423,.409,.4);
  for(const k of sides){
   ball(head,skin,k*.393,-.043,.03,.078,.091,.066);
   ball(head,hair,k*.348,.029,.131,.106,gardener?.156:.291,.143,k*-.14);
   ball(head,hair,k*.2,.264,.242,.216,.105,.127,k*-.417);
   if(director)ball(head,hair,k*.383,-.217,-.141,.13,.205,.147);
   ball(eyes,ink,k*.146,-.033,.386,.063,.086,.034);
   ball(eyes,'#fff8da',k*.146-.017,-.01,.418,.02);
   ball(head,0xee816b,k*.239,-.127,.319,.061,.026,.022);
   ball(head,hair,k*.157,.097,.359,.077,.018,.022,-k*.09);
   ball(head,0x9a4243,k*.033,-.188,.368,.04,.014,.017,k*.37)
  }
  const wave=joint(body,-.207,.697,.042),elbow=joint(wave,0,-.16,0);
  drum(wave,cloth,0,-.088,0,.101,.197);
  drum(elbow,cloth,0,-.089,0,.09,.202);
  drum(elbow,ivory,0,-.173,0,.097,.046);
  ball(elbow,skin,0,-.231,.016,.084,.088,.078);
  const arm=joint(body,.203,.702,.046);
  arm.rotation.z=.398;arm.rotation.x=-.564;
  drum(arm,cloth,0,-.146,0,.097,.321);
  drum(arm,trim,0,-.266,0,.101,.057);
  ball(arm,skin,0,-.331,.014,.093);
  let band;
  if(scientist){
   // Turquoise bob, pearl clip and brass binoculars.
   ball(head,hair,.068,.292,.288,.213,.112,.09,.34);
   for(let k=-1;k<=1;k++)ball(head,k===0?'#bdf8fd':gold,.331+k*.044,.128+k*.036,.314,.041);
   drum(body,0xffa442,0,.754,0,.23,.088);
   binoculars(body)
  }else if(gardener){
   drum(head,0xe69f43,0,.332,0,.589,.069);
   drum(head,0xffda71,0,.379,0,.542,.045);
   part(head,'coat',0xf4b751,0,.497,0,.374,.21,.374);
   drum(head,leaf,0,.44,0,.358,.075);daisy(head,.21,.46,.288,.675);
   const stem=joint(arm,0,-.35,.082);
   stem.rotation.z=-.587;stem.rotation.x=.53;
   drum(stem,leaf,0,.121,0,.02,.431);
   ball(stem,0x8fc64f,.077,.154,0,.098,.04,.048,.447);
   daisy(stem,0,.346,0,1.06)
  }else{
   const hat=joint(head,-.024,.338,0);hat.rotation.z=.139;
   drum(hat,ink,0,0,0,.513,.056);
   drum(hat,cloth,0,.154,0,.347,.296);
   drum(hat,gold,0,.079,0,.354,.061);
   drum(hat,trim,0,.299,0,.356,.041);
   ball(hat,ivory,.329,.219,.142,.067,.244,.064,-.5);
   ball(hat,'#ffbd49',.288,.092,.2,.067);
   band=accordion(body)
  }
  function pose(time,reduced){
   const t=time+id*1.83,breath=reduced?0:Math.sin(t*2.54);
   const hello=reduced?0:Math.max(0,Math.sin(t*1.08))**3;
   body.position.y=breath*.013;
   head.rotation.y=reduced?0:Math.sin(t*.947)*.198;
   head.rotation.z=-.059*hello+.022*breath;
   eyes.scale.y=!reduced&&t%4.13<.102?.083:1;
   wave.rotation.z=-.32-.879*hello;
   wave.rotation.x=-.284-.235*hello;
   elbow.rotation.z=-.149-hello*(1.47+.409*Math.sin(t*8.12));
   if(band)band.rotation.z=.08+breath*.035
  }
  root.visible=false;
  return {root,pose}
 }
 const hosts=[0,1,2].map(makeHost);
 for(const [key,parts] of lists){
  const mesh=new T.InstancedMesh(shapes[key.replace('!','')],key.endsWith('!')?light:paint,parts.length);
  mesh.frustumCulled=false;mesh.visible=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.castShadow=mesh.receiveShadow=mesh.material===paint;
  const color=new T.Color();
  parts.forEach(({color:c},i)=>mesh.setColorAt(i,color.set(c)));
  scene.add(mesh);batches.push({mesh,parts})
 }
 let time=0;
 function frame(dt,reduced,eye){
  if(!reduced)time+=dt;
  for(const {root} of hosts)root.visible=false;
  let active=false;
  for(const {id,cell,lot} of model.civicHosts||[]){
   const host=hosts[id];
   if(!host||cell<0||lot<0)continue;
   const {root,pose}=host;
   const dx=R.x(lot)-R.x(cell),dz=R.z(lot)-R.z(cell);
   const a=R.x(cell)+dx*.314,b=R.z(cell)+dz*.314;
   if(eye&&Math.hypot(a-eye.x,b-eye.z)<.33)continue;
   root.position.set(a,.05+R.streetRise(model.s,a,b),b);
   root.scale.setScalar(eye?.118:.233);
   root.rotation.y=Math.atan2(-dx,-dz);
   root.visible=true;active=true;pose(time,reduced)
  }
  for(const {root} of hosts){
   if(!root.visible)root.scale.setScalar(0);
   root.updateMatrixWorld(true)
  }
  for(const {mesh,parts} of batches){
   mesh.visible=active;
   if(!active)continue;
   parts.forEach(({node},i)=>mesh.setMatrixAt(i,node.matrixWorld));
   mesh.instanceMatrix.needsUpdate=true
  }
 }
 function position(id){
  const root=hosts[id]?.root;return root?.visible?root.position:null
 }
 function dispose(){
  for(const {mesh} of batches){scene.remove(mesh);mesh.dispose()}
  for(const g of Object.values(shapes))g.dispose();
  paint.dispose();light.dispose()
 }
 return {frame,position,dispose}
};

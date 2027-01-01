// Rooms have their own scale in metres. The outdoor camera stays exactly where it was.
window.createBayRoom=function(model,outdoors,lighting){
 const T=THREE,scene=new T.Scene(),eye=new T.PerspectiveCamera(73,1,.035,40);
 scene.name='星湾岛 · 室内';
 const shapes={box:new T.BoxGeometry(),orb:new T.SphereGeometry(.5,16,10),pot:new T.CylinderGeometry(.5,.38,1,16),cone:new T.ConeGeometry(.5,1,16)};
 const paint=new T.MeshStandardMaterial({roughness:.74}),shine=new T.MeshBasicMaterial();
 const sky=new T.HemisphereLight(0xfff8e9,0xe4b88d,1.45),lamp=new T.PointLight(0xffd290,15,9),sun=new T.DirectionalLight(0xfff0d5,1.1);
 lamp.position.set(0,3.07,.4);sun.position.set(2,5,-6);scene.add(lamp,sky,sun);
 const view=new T.WebGLRenderTarget(384,320),outside=new T.PerspectiveCamera(64,1.2,.045,95);
 const pane=new T.Mesh(new T.PlaneGeometry(2.34,1.92),new T.MeshBasicMaterial({map:view.texture}));
 pane.position.set(0,2.1,-3.54);scene.add(pane);
 // A glazed nameplate over the exit makes the way back visible from across the room.
 const sign=document.createElement('canvas');sign.width=768;sign.height=156;
 const lettering=new T.CanvasTexture(sign);lettering.colorSpace=T.SRGBColorSpace;
 const plaque=new T.Mesh(new T.PlaneGeometry(2.36,.48),new T.MeshBasicMaterial({map:lettering}));
 plaque.position.set(0,2.91,3.61);plaque.rotation.y=Math.PI;scene.add(plaque);
 const shell=new T.MeshStandardMaterial({roughness:.9});
 sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0004;sun.shadow.normalBias=.013;
 Object.assign(sun.shadow.camera,{left:-6,right:6,bottom:-6,top:6,near:.1,far:18});sun.shadow.camera.updateProjectionMatrix();
 let refresh=true,captured='',structure=false;
 function capture(gl){
  const site=model.s.lots[lot],a=(site.rot||0)*Math.PI/2,dx=Math.sin(a),dz=Math.cos(a);
  const x=StarbayRules.x(lot),z=StarbayRules.z(lot);
  outside.position.set(x+dx*.51,.236,z+dz*.51);outside.lookAt(x+dx*5,.32,z+dz*5);
  const old=gl.getRenderTarget(),background=outdoors.background,dome=outdoors.getObjectByName('星湾岛 · 天幕');
  const visible=dome.visible,origin=dome.position.clone();
  try{
   dome.visible=true;dome.position.copy(outside.position);
   outdoors.background=new T.Color(model.s.night?0x30446f:0xb7dae7);
   gl.setRenderTarget(view);gl.render(outdoors,outside)
  }finally{
   gl.setRenderTarget(old);dome.visible=visible;dome.position.copy(origin);outdoors.background=background
  }
 }
 const batch={},matrix=new T.Object3D(),color=new T.Color(),blocks=[],meshes=[];
 const cream=0xffeac2,brass=0xd99c44,wood=0x965734,dark=0x523638,ink=0x273746;
 let lot=-1,yaw=0,pitch=0,decor='',light=true,label='';
 function part(shape,c,x,y,z,w,h,d,r=0){
  matrix.position.set(x,y,z);matrix.scale.set(w,h,d);matrix.rotation.z=r;matrix.updateMatrix();
  (batch[structure?shape+'~':shape]??=[]).push([matrix.matrix.clone(),c])
 }
 const box=(...args)=>part('box',...args),orb=(...args)=>part('orb',...args);
 function block(x,z,w,d){blocks.push([x,z,w/2+.22,d/2+.22])}
 function clear(){
  for(const m of meshes){scene.remove(m);m.dispose()}
  meshes.length=blocks.length=0
 }
 function table(x,z,w=1.7,d=.83,h=.84){
  box(wood,x,h,z,w,.11,d);block(x,z,w,d);
  for(const a of [-1,1])for(const b of [-1,1])box(dark,x+a*(w/2-.11),h/2,z+b*(d/2-.11),.11,h,.11)
 }
 function plant(x,z,y=0){
  part('pot',0xc76343,x,y+.22,z,.48,.44,.48);
  for(let j=-2;j<=2;j++)orb(j%2?0x419467:0x83b952,x+j*.11,y+.69-.036*j*j,z+.08*(j%2),.19,.76,.16,-j*.47);
  block(x,z,.53,.53)
 }
 function bookcase(x,z,type){
  block(x,z,1.78,.47);box(dark,x,1.25,z-.2,1.75,2.5,.07);
  for(const d of [-1,1])box(wood,x+d*.84,1.25,z,.09,2.5,.48);
  for(let j=0;j<6;j++){
   const y=.12+j*.47;
   box(wood,x,y,z,1.78,.07,.5);
   if(j===5)break;
   for(let k=0;k<8;k++){
    const u=x-.68+k*.19,c=[0xffd38e,0x449b87,0x954d56,0x587595,0xce8563][(j*3+k+lot)%5];
    if(type==='baker'||type==='farm'){if(k%2===0)orb(0xe8a14e,u+.09,y+.15,z,.35,.22,.31)}
    else if(type==='potion'||type==='care'||type==='cafe'){
     part('pot',c,u,y+.15,z,.15,.25,.15);part('pot',brass,u,y+.31,z,.083,.085,.083)
    }else{
     const h=.23+.046*((k+j)%4);
     box(c,u,y+h/2+.034,z,.17,h,.33);box(brass,u,y+.108,z+.17,.146,.015,.01)
    }
   }
  }
 }
 function bed(x,z,c){
  block(x,z,1.85,2.35);box(wood,x,.26,z,1.85,.52,2.35);box(dark,x,.71,z-1.12,1.92,1.35,.15);
  box(cream,x,.57,z,1.82,.26,2.27);box(c,x,.72,z+.36,1.84,.19,1.53);
  for(const d of [-1,1])orb(0xfffaf1,x+d*.42,.8,z-.66,.81,.26,.58)
 }
 function seat(x,z,c,w){
  box(dark,x,.22,z,w,.4,.7);box(c,x,.52,z,w,.19,.76);box(c,x,.81,z-.34,w,.74,.16);
  for(const a of [-1,1])box(wood,x+a*w*.48,.61,z,.12,.37,.78);
  block(x,z,w,.78)
 }
 // A framed landscape above the bed and a collection on the low table.
 function keepsakes(theme,c){
  const x=-2.85,z=-3.63;
  box(dark,x,2.31,z,1.89,1.27,.1);box(brass,x,2.31,z+.06,1.8,1.18,.04);
  box(theme%2?0x39577e:0x83c6ce,x,2.31,z+.09,1.72,1.1,.03);
  orb(0xffdc89,x+.44,2.55,z+.12,.34,.34,.035);
  for(let j=0;j<5;j++)orb(cream,x-.66+j*.17,2.51+.17*Math.sin(j+theme),z+.12,.044,.044,.025);
  for(let j=0;j<3;j++)part('cone',[0x497f73,0x326066,c][j],x-.49+j*.44,2.07,z+.14+j*.03,.72,.53+j*.12,.036);
  box(0x347e91,x,1.91,z+.24,1.72,.28,.024);
  for(let j=0;j<4;j++)box(cream,x-.58+j*.34,1.89+.05*(j%2),z+.26,.19,.012,.013);
  const u=-2.97;
  if([4,5,10].includes(theme)){
   for(let j=-1;j<=1;j++){
    part('pot',j?cream:c,u+.42*j,.76,.97,.29,.34,.29);
    for(const d of [-1,1])orb(0x579868,u+.42*j+d*.074,1,.97,.12,.34,.13,-d*.51);
    orb(j?0xffaa7c:brass,u+.42*j,1.19,.97,.2,.19,.19)
   }
  }else if([0,3,6,9].includes(theme)){
   part('pot',wood,u,.68,.97,.59,.14,.59);
   orb(c,u,1.08,.97,.65,.65,.65);
   for(let j=0;j<10;j++)orb(brass,u+.39*Math.cos(j*.628),1.08+.13*Math.cos(j*.628),.97+.39*Math.sin(j*.628),.092,.092,.092)
  }else{
   for(let j=0;j<4;j++)box(j%2?c:brass,u-.24,.62+j*.072,.92,.53,.064,.36);
   part('pot',cream,u+.34,.73,.98,.29,.28,.29);
   for(let j=-1;j<=1;j++)box(j?c:wood,u+.34+j*.067,.99,.98,.039,.47,.039,-j*.15)
  }
 }
 function exhibit(id,c){
  for(const a of [-1,1]){
   seat(a*2.86,.77,c,2.06);
   table(a*2.85,-2,1.92,1.32);
   for(const d of [-1,1])part('pot',brass,a*2.85+d*.67,1.23,-2,.21,.65,.21);
   box(cream,a*2.85,1.6,-2,1.76,.13,.68);
   if(id==='temple')part('cone',0x387384,a*2.85,1.99,-2,1.84,.68,1.21);
   else if(id==='bigBen'){
    orb(cream,a*2.85,2.12,-2,.93,.93,.17);
    box(ink,a*2.85,2.27,-1.89,.04,.31,.04);
    box(ink,a*2.85+.11,2.08,-1.89,.27,.04,.04,-.36)
   }else if(id!=='triumph'){
    for(let j=0;j<6;j++)part('pot',j%2?c:cream,a*2.85+(id==='pisaTower'?.046*j:0),1.77+j*.19,-2,.96-.124*j,.19,.78-.09*j)
   }
  }
 }
 let resident=null;
 function build(){
  clear();decor=model.s.rooms[lot]||'花窗';
  const d=StarbayRules.catalog[model.s.lots[lot].id],id=d.id;
  const theme=resident?.theme??lot%12;
  const c=id==='home'?[0x396589,0x9a525c,0xd5774b,0x504986,0x42805c,0x28786d,0x526272,0xb25639,0x96704c,0x427687,0xc07c42,0x538691][theme]:d.color;
  structure=true;refresh=true;captured='';label=d.name+(d.reward?' · 候场厅':d.group===4&&['grove','park','pond'].includes(id)?' · 休憩亭':'');
  if(id==='home')label+=' · '+(lot+1)+' 号'+(resident?' · '+resident.name+'的家':'');
  if(d.population)label+=' · 展厅';
  const ctx=sign.getContext('2d');
  ctx.fillStyle='#273746';ctx.fillRect(0,0,768,156);
  ctx.strokeStyle='#eebe70';ctx.lineWidth=5;ctx.strokeRect(9,9,750,138);
  ctx.fillStyle='#fff5dd';ctx.textAlign='center';ctx.font='bold 58px sans-serif';
  ctx.fillText(resident?resident.name+'的家':d.name,384,78,700);ctx.font='32px sans-serif';ctx.fillText('出 口   /   EXIT',384,128);
  lettering.needsUpdate=true;
  const care=['clinic','hospital'].includes(id),study=['school','library','college','hall','watch','castle','clock'].includes(id);
  const waiting=d.reward||['station','tram','port'].includes(id),green=['park','grove','pond','garden','spring'].includes(id);
  for(let i=0;i<22;i++)box([0xcb9065,0xd29b71,0xc38a63][i%3],0,-.066,-3.675+i*.35,9,.13,.345);
  box(cream,0,3.94,0,9,.14,8);
  for(const a of [-1,1]){
   box(0xf6dfb9,0,1.94,a*3.87,9,3.9,.13);box(0xf4dfbd,a*4.45,1.94,0,.14,3.9,8);
   for(const [y,h,col] of [[.52,1.04,c],[1.05,.09,wood],[3.65,.24,dark],[.13,.22,wood]]){
    box(col,0,y,a*3.77,8.86,h,.105);box(col,a*4.34,y,0,.11,h,7.61)
   }
   for(let j=-3;j<=3;j+=2)box(wood,a*4.26,1.92,j,.14,3.84,.14);
  }
  for(let j=-3;j<=3;j+=3)box(dark,0,3.76,j,8.83,.17,.21);
  box(wood,0,1.24,3.65,1.58,2.5,.14);
  for(const x of [-.34,.34])box(dark,x,1.32,3.56,.53,1.9,.065);
  orb(brass,.53,1.13,3.47,.13,.13,.13);
  box(c,0,.012,.25,4.48,.02,3.69);
  for(const a of [-1,1]){
   box(cream,a*2.1,.026,.25,.045,.01,3.51);box(cream,0,.026,.25+a*1.71,4.22,.01,.045);
   for(let i=-2;i<=2;i++)box(brass,i*.27,.033,.25+a*1.54,.15,.008,.07)
  }
  structure=false;pane.visible=!!outdoors&&(id!=='home'||decor==='花窗');
  part('pot',brass,0,3.52,0,.047,.74,.047);part('cone',c,0,3.16,0,1.14,.52,1.14);
  part('orb!',0xffedaa,0,2.96,0,.42,.32,.42);
  if(id==='home'&&decor==='书柜')bookcase(0,-3.38,id);
  else if(id==='home'&&decor==='壁炉'){
   block(0,-3.3,2,.87);box(0xa25039,0,.83,-3.36,2,1.65,.79);box(ink,0,.55,-2.95,1.35,1,.05);
   box(wood,0,1.66,-3.36,2.24,.17,.97);
   for(let i=-2;i<=2;i++)part('orb!',i%2?0xff6525:0xffba40,i*.21,.36,-2.89,.3,.92-.14*Math.abs(i),.22)
  }else{
   box(wood,0,2.1,-3.64,2.56,2.12,.12);

   for(const a of [-1,1]){
    box(cream,.4*a,2.1,-3.51,.067,1.96,.07);
    for(let k=0;k<4;k++)box(k%2?c:wood,a*(1.16+k*.088),2,-3.42,.1,2.36,.14)
   }
   box(cream,0,2.08,-3.51,2.38,.067,.07);box(wood,0,1.07,-3.42,2.76,.09,.48);
   for(let j=-1;j<=1;j++){
    part('pot',cream,j*.58,1.23,-3.37,.25,.25,.25);orb(0x589c4e,j*.58,1.43,-3.37,.32,.28,.3);
    orb(j?0xff8663:brass,j*.58,1.59,-3.37,.16,.16,.16)
   }
  }
  plant(3.76,2.73);plant(-3.76,2.83);
  if(d.population)exhibit(id,c);
  else if(id==='home'||care){
   bed(-2.85,-1.92,c);bookcase(2.79,-3.32,care?'care':id);table(2.98,-1.84,1.54);
   seat(2.93,.7,c,2.2);table(-2.99,.97,1.44,.75,.54);
   part('pot',brass,3,.997,-1.79,.29,.2,.29);part('cone',cream,3,1.28,-1.79,.57,.45,.57);
   if(!care)keepsakes(theme,c);
   else for(let j=0;j<3;j++)box(j%2?c:brass,-2.97,.62+j*.072,.92,.53,.064,.36);
   if(care){box(0xdb4747,-2.74,2.26,-3.66,.9,.22,.09);box(0xdb4747,-2.74,2.26,-3.66,.22,.9,.09)}
  }else if(study){
   for(const a of [-1,1]){
    bookcase(a*2.92,-3.34,id);table(a*2.39,-.74);seat(a*2.39,-1.6,c,1.36);
    box(cream,a*2.39,.91,-.74,.61,.045,.43)
   }
   if(id==='hall'||id==='castle')seat(0,-2.7,c,1.83);
   else{box(wood,-4.18,2,0,.12,1.63,3.83);box(0x23534b,-4.09,2,0,.12,1.5,3.64)}
  }else if(d.group===2&&!waiting){
   for(const a of [-1,1])bookcase(2.77*a,-3.29,id);
   table(-1.14,-1.49,4.04,.96,1.04);box(wood,-1.14,.55,-1.07,3.97,1,.11);
   box(c,-1.14,.56,-1,3.78,.8,.06);
   for(let i=0;i<6;i++){
    const a=i*.54-2.5;
    if(id==='baker'){
     orb(i%2?0xe49236:0xf2a74d,a,1.24,-1.48,.49,.31,.43);
     for(let j=-1;j<=1;j++)orb(0xffdf99,a+j*.111,1.345-Math.abs(j)*.021,-1.39,.042,.083,.135,-.37)
    }
    else part('pot',i%2?cream:c,a,1.26,-1.49,.31,.33,.31)
   }
   if(id==='baker'||id==='cafe'){
    box(ink,-3.89,.8,.56,.82,1.6,1.34);block(-3.89,.56,.82,1.34);
    box(brass,-3.47,.82,.56,.04,.89,1.09);part('box!',0xff962c,-3.43,.78,.56,.04,.68,.89)
   }
   for(const z of [-.72,1.5]){table(2.72,z,1.28);seat(2.72,z-.77,c,1.22)}
  }else if(waiting||green){
   for(const a of [-1,1]){
    seat(2.62*a,.7,c,2.45);
    if(green)for(let j=-1;j<=1;j++)plant(2.6*a+j*.67,-2.6);
    else {table(2.68*a,-2.45,2.24,.82,1.04);box(c,a*2.68,.56,-2.1,2.23,1.05,.13);box(ink,2.68*a,1.43,-2.45,.8,.62,.16)}
   }
   part('pot',brass,0,.42,-1.78,1.28,.8,1.28);block(0,-1.78,1.28,1.28);
   if(id==='ferris'){
    for(let j=0;j<16;j++){
     const a=j*Math.PI/8;
     box(brass,0,1.52,-1.78,.025,1.32,.035,a);
     orb(j%2?c:brass,.65*Math.cos(a),1.52+.65*Math.sin(a),-1.76,.17,.19,.14)
    }
    orb(cream,0,1.52,-1.72,.27,.27,.16)
   }else if(id==='airship'){
    orb(c,0,1.78,-1.78,1.55,.72,.74);box(wood,0,1.14,-1.78,.73,.32,.42);
    for(const a of [-1,1])box(brass,a*.29,1.41,-1.78,.034,.46,.042)
   }else if(id==='tram'||id==='station'||id==='port'){
    box(c,0,1.19,-1.78,1.48,.58,.68);
    for(let i=-2;i<=2;i++)box(cream,i*.26,1.26,-1.42,.18,.19,.04);
    for(const a of [-1,1])orb(ink,a*.47,.94,-1.44,.26,.26,.12)
   }else if(id==='coaster'){
    for(let i=0;i<25;i++){
     const a=i*Math.PI/12,y=1.51+.36*Math.sin(a*2),x=.82*Math.cos(a),z=-1.78+.52*Math.sin(a);
     orb(c,x,y,z,.25,.12,.24);
     if(i%3===0)box(brass,x,(y+.8)/2,z,.047,y-.8,.047)
    }
   }else if(green){
    part('pot',cream,0,.96,-1.78,1.51,.32,1.51);orb(0x62ceef,0,1.12,-1.78,1.36,.1,1.36);
    for(let i=-1;i<=1;i++)orb(0x7de6fd,i*.24,1.44,-1.78,.08,.69-.13*Math.abs(i),.08,-i*.42)
   }else orb(c,0,1.32,-1.78,1.07,1.07,1.07)
  }else{
   bookcase(-2.75,-3.31,id);table(-2.61,-1.38,2.5);
   for(let i=0;i<3;i++){
    const x=2.18+i*.79;
    part('pot',c,x,1,-2.49,.78,2,.78);block(x,-2.49,.8,.8);
    for(const y of [.25,1.63,2])part('pot',brass,x,y,-2.49,.8,.13,.8);
    box(ink,x,1,-2.1,.32,.54,.07);box(0x78d9d6,x,1.08,-2.05,.19,.24,.04);
    box(wood,x,.38,.31,.69,.74,.71);block(x,.31,.69,.71)
   }
  }
  if(!free(eye.position.x,eye.position.z))eye.position.set(0,1.62,2.85);
  for(const [key,list] of Object.entries(batch)){
   const mesh=new T.InstancedMesh(shapes[key.replace(/[!~]/,'')],key.endsWith('!')?shine:key.endsWith('~')?shell:paint,list.length);
   mesh.castShadow=mesh.material===paint;mesh.receiveShadow=mesh.material!==shine;
   list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color.set(c))});
   mesh.name='家具 · '+key;scene.add(mesh);meshes.push(mesh);delete batch[key]
  }
 }
 function free(x,z){return Math.abs(x)<4&&Math.abs(z)<3.23&&!blocks.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)}
 return {
  get active(){return lot>=0},get label(){return label},
  open(i,person=null){const entering=i!==lot||person!==resident;resident=person;if(entering){lot=i;eye.position.set(0,1.62,2.85);yaw=0;pitch=-.135;light=true}build()},
  close(){lot=-1;resident=null;clear()},toggle(){light=!light;return light},
  look(x,y){yaw+=x;pitch=T.MathUtils.clamp(pitch+y,-1.12,1.12)},
  move(dt,side,forward,run){
   const k=Math.min(dt,.055)*(run?4:2.5)/Math.max(1,Math.hypot(side,forward)),p=eye.position;
   const x=p.x+k*(side*Math.cos(yaw)-forward*Math.sin(yaw)),z=p.z-k*(forward*Math.cos(yaw)+side*Math.sin(yaw));
   if(free(x,p.z))p.x=x;if(free(p.x,z))p.z=z
  },
  frame(gl,w,h){
   if(decor!==(model.s.rooms[lot]||'花窗'))build();
   eye.rotation.set(pitch,yaw,0,'YXZ');eye.aspect=w/h;eye.updateProjectionMatrix();
   sky.intensity=model.s.night?.55:1.45;sun.intensity=model.s.night?.3:1.1;
   lamp.intensity=light?15:0;shine.color.setScalar(light?1:.53);
   const stamp=[model.s.night,model.s.weather].join('/');
   if(pane.visible&&captured!==stamp){capture(gl);captured=stamp}
   sun.castShadow=!!lighting?.quality;
   if(!gl.shadowMap)return gl.render(scene,eye);
   const prev=gl.shadowMap.needsUpdate;
   try{
    gl.shadowMap.needsUpdate=sun.castShadow&&refresh;gl.render(scene,eye);refresh=false
   }finally{gl.shadowMap.needsUpdate=prev}
  },
  dispose(){clear();plaque.material.dispose();plaque.geometry.dispose();lettering.dispose();pane.geometry.dispose();pane.material.dispose();view.dispose();shell.dispose();sun.shadow.dispose();Object.values(shapes).forEach(g=>g.dispose());paint.dispose();shine.dispose()}
 }
};

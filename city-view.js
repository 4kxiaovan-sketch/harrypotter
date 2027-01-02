// One model unit = one lot. Geometry and paint are shared across the whole city.
// Only the lots batch is rebuilt on edits. Idle frames move boats and pedestrians.
// One transparent contact-shadow texture for every tree and building.
window.createStarbayView=function(model,field,pick,hold,courierLook,roadInput){
 'use strict';
 const T=THREE,{N,x,z,at,near,catalog,dist,hall,footprint}=StarbayRules,pi=Math.PI,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-6,6,6,-6,.1,150);
 const patrol=createBayPatrolView(scene,model);
 const eye=new T.PerspectiveCamera(75,1,.035,115);
 const rain=createStarbayRain(scene,model),eyeDirection=new T.Vector3();
 // One shared cloud of embers. Gravity acts in world coordinates; moving
 // the camera changes the angle from which each burst is seen.
 const sparks=new T.BufferGeometry(),count=72,bursts=3;
 const firePos=new T.BufferAttribute(new Float32Array(count*bursts*3),3);
 const fireColor=new T.BufferAttribute(new Float32Array(count*bursts*3),3);
 sparks.setAttribute('position',firePos);sparks.setAttribute('color',fireColor);
 const fireworks=new T.Points(sparks,new T.PointsMaterial({vertexColors:true,size:4,sizeAttenuation:false,
  transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 fireworks.frustumCulled=false;fireworks.visible=false;fireworks.name='星湾庆典烟花';scene.add(fireworks);
 const embers=Array.from({length:count},(_,i)=>{
  const h=1-(i+.5)*2/count,r=Math.sqrt(1-h*h),a=i*2.39996;
  return [Math.cos(a)*r,h,Math.sin(a)*r]
 });
 function lightShow(reduced,indoors){
  const s=model.s,e=StarbayRules.calendar.feast(s.day);
  fireworks.visible=!indoors&&!reduced&&s.night&&(s.civic.lights||!!e&&[1,67,118,120].includes(e.day)&&s.minute>=Math.max(19,e.hour)*60);
  if(!fireworks.visible)return;
  const tone=new T.Color();
  for(let j=0;j<bursts;j++){
   const t=(cityMotion+j*1.37)%4.1,f=Math.max(0,t-.7),r=(1-Math.exp(-2.7*f))*1.09;
   const dx=x(hall)+(j-1)*1.84,dz=z(hall)-.85-Math.cos(j*4)*.7;
   const dy=t<.7?1+2.4*t/.7:3.4+.39*f-.64*f*f;
   tone.setHex([0xff7169,0xffd154,0x58d5ff][j]);
   for(let i=0;i<count;i++){
    const [a,b,c]=embers[i],n=i+j*count,fade=t<.7?(i<2?1:0):Math.max(0,1-f/(1.1+i%5*.11));
    firePos.setXYZ(n,dx+a*r,dy+b*r,dz+c*r);
    fireColor.setXYZ(n,tone.r*fade,tone.g*fade,tone.b*fade)
   }
  }
  firePos.needsUpdate=fireColor.needsUpdate=true
 }
 const rainSky=new T.Color(0x8298ae),nightRain=new T.Color(0x303b58);
 const centerX=x(hall)-.35,centerZ=z(hall)+.68;
 const sky=new T.HemisphereLight(0xfff8e4,0xd1e2c4,1.82),sun=new T.DirectionalLight(0xffeed1,2.02);
 sun.position.set(-9,19,8);scene.add(sky,sun);
 const rideRing=new T.Mesh(new T.TorusGeometry(.30,.037,8,24),new T.MeshBasicMaterial({color:0xffdd88}));
 rideRing.visible=false;scene.add(rideRing);
 const lighting=createBayLighting(scene,sun,sky,model);
 const room=createBayRoom(model,scene,lighting);
 const dayColor=new T.Color(0xb6dfe8),nightColor=new T.Color(0x394569);
 const horizon=new T.Fog(dayColor,22,85);
 const material=lighting.surface('basic'),lit=new T.MeshBasicMaterial(),shapes={
  box:new T.BoxGeometry(),ball:new T.SphereGeometry(1,10,7),log:new T.CylinderGeometry(1,1,1,14),
  pine:new T.ConeGeometry(1,1,9),gem:new T.OctahedronGeometry(),roof:new T.CylinderGeometry(.46,1,1,4).rotateY(pi/4),
  peak:new T.ConeGeometry(1,1,4).rotateY(pi/4),disc:new T.CircleGeometry(1,24).rotateX(-pi/2),rock:new T.DodecahedronGeometry(1)
 };
 const rideNose=new T.Group(),noseMaterials=[];
 for(const [color,x,y,z,w,h,d,tilt] of [
  [0x233f5c,0,-.206,-.46,.30,.095,.30,-.12],
  [0xce3045,0,-.165,-.51,.23,.035,.24,-.15],
  [0xfab832,-.110,-.151,-.49,.018,.018,.16,-.10],
  [0xfab832,.110,-.151,-.49,.018,.018,.16,-.10],
  [0xfcc248,0,-.149,-.566,.108,.022,.045,-.13]
 ]){
  const enamel=new T.MeshLambertMaterial({color});
  const panel=new T.Mesh(shapes.box,enamel);
  panel.position.set(x,y-.038,z);panel.scale.set(w,h,d);panel.rotation.x=tilt;
  rideNose.add(panel);noseMaterials.push(enamel)
 }
 rideNose.scale.setScalar(.25);rideNose.visible=false;scene.add(rideNose);
 // Shared geometry survives city disposal and is also used by the main island.
 const imported={},painted=lighting.surface('paint');
 const finishes={Cedar:lighting.surface('leaf'),SeaWindow:lighting.surface('window'),road:lighting.surface('road'),Crown:lighting.surface('leaf'),
  grass:lighting.surface('grass'),Lantern:new T.MeshStandardMaterial({vertexColors:true,metalness:.42,roughness:.38})};
 // One barrel vault, shared by all station platforms.
 const vault=new T.CylinderGeometry(1,1,.62,20,1,true,0,pi);
 shapes.GlassRoof=vault.rotateZ(pi/2).scale(1,.212,.392).rotateY(pi/2);
 finishes.GlassRoof=new T.MeshStandardMaterial({color:0x98dadd,transparent:true,opacity:.43,depthWrite:false,side:T.DoubleSide,roughness:.18});
 shapes.NoticeBall=shapes.ball.clone();shapes.NoticeBox=shapes.box.clone();
 // Reuse instance transforms at overview scale. Never allocate a second city.
 const lowGeometry={
  ball:new T.IcosahedronGeometry(1),log:new T.CylinderGeometry(1,1,1,6),
  disc:new T.CircleGeometry(1,8).rotateX(-pi/2),
  rock:new T.IcosahedronGeometry(1),
  Blossoms:new T.IcosahedronGeometry(1,1).scale(.41,.32,.41).translate(0,.799,0),
  Cedar:new T.ConeGeometry(.224,.59,7).translate(0,.49,0),
  Ridge:new T.BoxGeometry(.555,.046,.86).rotateZ(-.666).translate(.215,.184,0)
 };
 for(const k of ['Blossoms','Cedar','Ridge']){
  const g=lowGeometry[k],p=g.attributes.position,c=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
   const shade=.64+.31*p.getY(i);
   c.set(k==='Cedar'?[.045,.213,.084]:[shade,shade,shade],i*3)
  }
  g.setAttribute('color',new T.BufferAttribute(c,3))
 }
 shapes.road=shapes.box.clone();
 shapes.grass=new T.BufferGeometry();
 const blades=[];
 for(let j=0;j<7;j++){
  const a=j*2.4,u=.042*Math.sin(a),v=.042*Math.cos(a);
  blades.push(u-.011,0,v,u+.011,0,v,u*1.65,.049+.021*(j%3),v*1.65)
 }
 shapes.grass.setAttribute('position',new T.Float32BufferAttribute(blades,3));shapes.grass.computeVertexNormals();
 finishes.grass.side=T.DoubleSide;
 // Decode each Blender facade once, when a real building or a catalogue preview needs it.
 function streetShape(key){
  const [verts,faces]=(BayHarbor[key]||StarbayStreets[key]||BayWonders[key]),col=new T.Color();
  const pos=new Float32Array(faces.length/4*9),colors=new Float32Array(pos.length);
  for(let i=0,out=0;i<faces.length;i+=4){
   col.setHex(faces[i+3]);
   for(let j=0;j<3;j++){
    const n=faces[i+j]*3;
    pos[out]=verts[n]*.0001;pos[out+1]=verts[n+1]*.0001;pos[out+2]=verts[n+2]*.0001;
    col.toArray(colors,out);out+=3
   }
  }
  const g=shapes[key]=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(colors,3));g.computeVertexNormals();
  if(!finishes[key])finishes[key]=painted
 }
 const signatures={
  market:[0,.716,0],potion:[0,.716,0],cloth:[0,.716,0],port:[0,.718,.12],
  station:[0,.718,.115],clinic:[0,.718,0],hospital:[0,1.05,0],
  school:[0,1.045,.29],library:[0,1.048,.3,.87],college:[0,1.045,.225,.86],
  mill:[0,.743,.092,.85],wood:[0,.719,.071],forge:[0,.714,.06],
  power:[0,1.063,0],sun:[0,1.082,.249],water:[0,.811,.277,.68],
  spring:[0,.531,.028],pond:[0,.57,0],park:[0,.596,0],garden:[0,.607,0],
  farm:[0,.042,-.193],pasture:[0,.042,-.193],mine:[0,.044,.292],tram:[0,.69,-.119]
 };
 function trim(id,x,y,z,size=1,turn=0){
  const key='Trim_'+id;
  if(!imported[key])return false;
  piece(key,0xffffff,x,y,z,size,size,size,0,turn);
  return true
 }
 if(window.islandModels){
  for(const id of [...Object.keys(catalog).filter(id=>catalog[id].footprint),'dock','hoop','car','deer','seats','cherry','cypress']){
   const key='Fair_'+id;
   imported[key]=window.islandModels.geometry('festival',key)
  }
  for(const key of ['hall','baker','cafe'])imported[key]=window.islandModels.geometry(key,key);
  for(const id of [...Object.keys(signatures),'grove','clock','cloud','rose','plaque','planter']){
   const key='Trim_'+id;
   imported[key]=window.islandModels.geometry('district',key)
  }

  for(const id of ['lantern','airship','broom','ferris','coaster'])imported[id]=window.islandModels.geometry(id,'Attraction');
  for(const part of ['FerrisWheel',...Array.from({length:5},(_,i)=>'FerrisCabin'+i)])imported[part]=window.islandModels.geometry('ferris',part);
  for(const part of ['Bark','Crown'])imported[part]=window.islandModels.geometry('oak',part)
 }
 const shadeCanvas=document.createElement('canvas');shadeCanvas.width=shadeCanvas.height=64;
 const brush=shadeCanvas.getContext('2d'),fade=brush.createRadialGradient(32,32,2,32,32,32);
 fade.addColorStop(0,'#fff');fade.addColorStop(.6,'#ffffffa0');fade.addColorStop(1,'#ffffff00');brush.fillStyle=fade;brush.fillRect(0,0,64,64);
 const tex=new T.CanvasTexture(shadeCanvas);
 const shadeMat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,opacity:.4});
 shapes.shade=new T.PlaneGeometry(2,2).rotateX(-pi/2);
 const sand=0xffdc92,cream=0xffefc1,bark=0x935933,wood=0xb7753f,gold=0xffbb37,mint=0x36ac92,slate=0x495679,pond=0x50c7e9;
 const temp=new T.Object3D(),place=new T.Object3D(),paint=new T.Color(),layers={},positions=new Map();
 let trophyStars=0;
 let batch={},seed=44,townAnimation=false,cityMotion=0;
 const producing=new Set();let productionAge=1;
 const effects={gem:[],box:[],ball:[],MillSails:[],Skiff:[]},animated=[];
 const wheelMatrix=new T.Matrix4();
 function animatePart(shape,color,pose){
  (effects[shape]??=[]).push({color,pose,base:place.matrix.clone(),lot:at(place.position.x,place.position.z)})
 }
 function buildEffects(){
  clear('effects');animated.length=0;
  for(const [shape,parts] of Object.entries(effects)){
   if(!parts.length)continue;
   if(!imported[shape]&&!shapes[shape])streetShape(shape);
   const mesh=new T.InstancedMesh(imported[shape]||shapes[shape],imported[shape]?painted:finishes[shape]||material,parts.length);
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
   parts.forEach((p,i)=>mesh.setColorAt(i,paint.set(p.color)));
   scene.add(mesh);layers.effects.push(mesh);animated.push({mesh,parts})
  }
  animateCity(0,true)
 }
 function animateBatch(mesh,i,{pose,base,lot},time){
  const site=lot!=null&&model.s.lots[lot],park=site&&catalog[site.id]?.reward;
  const running=!park||model.m.active.has(lot)&&!(model.s.rides[lot]?.wear>=100);
  const [x,y,z,w,h,d,tilt=0,turn=0,pitch=0]=pose(running?time:0);
  temp.position.set(x,y,z);temp.scale.set(w,h,d);
  temp.rotation.set(pitch,turn,tilt,'YXZ');temp.updateMatrix();
  wheelMatrix.multiplyMatrices(base,temp.matrix);
  if(lot!=null&&blockers.get(lot)?.hidden)wheelMatrix.elements[13]-=6;
  mesh.setMatrixAt(i,wheelMatrix)
 }
 function animateDisplay(layer,time){
  for(const mesh of layers[layer]||[]){
   const poses=mesh.userData.poses;
   if(!poses)continue;
   for(const [i,motion] of poses)animateBatch(mesh,i,motion,time);
   mesh.instanceMatrix.needsUpdate=true
  }
 }
 function animateCity(dt,reduced){
  if(!reduced)cityMotion+=dt;
  productionAge+=dt;
  if(productionAge>=.5){
   const now=Date.now();producing.clear();productionAge=0;
   for(const job of model.s.jobs)if(job.end>now)producing.add(job.i)
  }
  animateDisplay('demo',cityMotion);
  for(const {mesh,parts} of animated){
   parts.forEach((motion,i)=>animateBatch(mesh,i,motion,cityMotion));
   mesh.instanceMatrix.needsUpdate=true
  }
 }
 // Keep the street surface visible when foreground lots hide a tracked visitor.
 const blockers=new Map(),details=[];
 function revealStreet(){
  const u=Math.sin(yaw),v=Math.cos(yaw);
  for(const [i,b] of blockers){
   const dx=x(i)-cx,dz=z(i)-cz,depth=dx*u+dz*v;
   const hide=watch>=0&&!first&&!ride&&depth>.29&&depth<(positions.get(i)||.92)*1.73+.62&&Math.abs(dx*v-dz*u)<.87;
   if(hide===b.hidden)continue;
   b.hidden=hide;lighting.invalidate(false);
   for(const [mesh,j,y] of b.parts){
    mesh.instanceMatrix.array[j*16+13]=hide?y-6:y;
    mesh.instanceMatrix.needsUpdate=true
   }
  }
 }
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 function origin(a,b,turn=0,h=0){
  place.position.set(a,h,b);place.rotation.y=turn*pi/2;place.updateMatrix()
 }
 function piece(k,c,a,h,b,w,v=w,d=w,rz=0,ry=0,rx=0){
  temp.position.set(a,h,b);temp.scale.set(w,v,d);temp.rotation.set(rx,ry,rz,k==='Fair_car'?'YXZ':'XYZ');temp.updateMatrix();
  (batch[k+(typeof c==='string'?'!':'')]??=[]).push([temp.matrix.clone().premultiply(place.matrix),c,at(place.position.x,place.position.z)])
 }
 function clear(name){
  for(const mesh of layers[name]||[]){scene.remove(mesh);mesh.dispose()}
  layers[name]=[]
 }
 function flush(name){
  clear(name);

  // Only split dense batches. Each block gets its own frustum bounds, shared geometry and paint.
  for(const [key,all] of Object.entries(batch)){
   if((name!=='town'&&name!=='sea')||all.length<160){upload(key,all);continue}
   const blocks=new Map();
   for(const entry of all){
    const m=entry[0].elements,span=name==='sea'?16:8;
    const id=Math.floor(m[12]/span)+16*Math.floor(m[14]/span);
    if(!blocks.has(id))blocks.set(id,[]);
    blocks.get(id).push(entry)
   }
   for(const entries of blocks.values())upload(key,entries)
  }
  batch={};
  function upload(key,entries){
   const shape=key.replace('!','');
   if(!shapes[shape]&&(Object.hasOwn(StarbayStreets,shape)||Object.hasOwn(BayHarbor,shape)||Object.hasOwn(BayWonders,shape)))streetShape(shape);
   const finish=finishes[shape]||(imported[shape]?painted:key==='shade'?shadeMat:key.endsWith('!')?lit:material);
   const mesh=new T.InstancedMesh(imported[shape]||shapes[shape],finish,entries.length);
   const solid=name==='town'&&finish!==shadeMat&&finish!==lit&&shape!=='GlassRoof';
   mesh.receiveShadow=solid||name==='sea';
   mesh.castShadow=solid&&!['road','disc','grass','Spray'].includes(shape);
   mesh.name='星湾岛 · '+key;
   if((name==='town'||name==='sea')&&lowGeometry[shape]){
    mesh.userData.full=mesh.geometry;mesh.userData.far=lowGeometry[shape]
   }
   entries.forEach(([matrix,c,lot],i)=>{
    if((name==='demo'||name==='exhibit')&&entries[i].motion){
     (mesh.userData.poses??=[]).push([i,entries[i].motion]);mesh.frustumCulled=false
    }
    mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,paint.set(c));
    const y=matrix.elements[13];
    if(name!=='town'||(y<=.055&&!imported[shape]))return;
    if(!blockers.has(lot))blockers.set(lot,{hidden:false,parts:[]});
    blockers.get(lot).parts.push([mesh,i,y])
   });
   if(name==='town'&&['Winch','SeaWindow','Spray','grass','GableFrame','Shingles','FlowerBay','Portico','Masonry','MillGallery','Trim_planter','Trim_plaque'].includes(shape)){
    mesh.computeBoundingSphere();details.push(mesh);
   }
   layers[name].push(mesh);scene.add(mesh)
  }
 }
 const box=(...p)=>piece('box',...p),ball=(...p)=>piece('ball',...p),post=(c,a,h,b,r,v,...q)=>piece('log',c,a,h,b,r,v,r,...q);
 const shadow=(a,b,r,w=r,h=.033)=>piece('shade',0x2b422f,a,h,b,r,1,w);
 function tree(a,b,s,fir=true){
  shadow(a+.045,b-.023,.27*s,.235*s);
  if(!fir&&imported.Bark){
   for(const k of ['Bark','Crown'])piece(k,0xffffff,a,.016,b,.147*s);
   for(let k=0;k<3;k++)ball(k%2?0xffb942:0xff7953,a+Math.sin(k*2)*s*.189,.371*s,b+Math.cos(k*2)*s*.189,.039*s);
   return
  }
  post(bark,a,.15*s,b,.037*s,.3*s);
  if(fir){
   const phase=place.position.x*3.74+place.position.z*.93+a;
   piece('Cedar',Math.sin(phase)>.25?0xe2f6d2:0xcfe6ed,a,0,b,s,s*(1+.19*Math.cos(phase)),s,0,phase)
  }else{
   ball(0x449c51,a,.344*s,b,.19*s,.219*s,.19*s);
   ball(0x90c54d,a-.023*s,.434*s,b,.171*s,.143*s,.17*s);
   for(let k=0;k<3;k++)ball(k%2?0xffb942:0xff7953,a+Math.sin(k*2)*s*.166,.38*s,b+Math.cos(k*2)*s*.166,.039*s)
  }
 }
 function bush(a,b,r=.091){
  ball(0x60a947,a,r*.67,b,r,r*.91,r);
  for(let k=-1;k<=1;k+=2)ball(k<0?0xffed7a:0xff9674,a+k*r*.41,r*1.42,b,.023)
 }
 function coast(){
  origin((N-1)/2,(N-1)/2);

  if(!shapes.Palm){streetShape('Palm');finishes.Palm=lighting.surface('leaf');finishes.Palm.side=T.DoubleSide}
  for(const [a,b,r,y] of lighting.rocks){
   if(r>0)piece('rock',r>.29?0x7c9993:0x99ac94,a,-.117,b,r,r*.81,r*1.37);
   else{origin((N-1)/2,(N-1)/2,0,y);if(b>0&&rand()>.48)piece('Palm',0xffffff,a,0,b,1.1+rand()*.6,1.36+rand()*.6,1.18,0,rand()*pi);
    else tree(a,b,.72+rand()*.91,rand()>.32);
    origin((N-1)/2,(N-1)/2)}
  }
  for(const [a,b,y,angle] of lighting.shells){
   piece('SeaStar',0xffffff,a,y,b,1,1,1,0,angle);
   for(let i=0;i<3;i++)piece('rock',i===1?0xf9dca5:0xffecd2,a+.127+i*.037,y+.012,b+.07*Math.cos(i*4),.031,.018,.023,0,i)
  }
  origin(x(hall),N-.34);
  for(let j=0;j<14;j++){
   box(j%2?wood:0xd3975a,0,.024,j*.154,1,.069,.142);
   if(j%4===0)for(const a of [-.45,.45])post(bark,a,-.03,j*.154,.06,.355)
  }
  flush('sea')
 }
 // One low-poly branching canopy per instance. Share its shape, vary the
 // silhouette and the blossom tint by plot, independently of rebuild order.
 function orchard(){
  const pos=[],col=[],g=new T.IcosahedronGeometry(1,0).attributes.position;
  let state=127;
  const next=()=>((state=state*16807%2147483647)/2147483647);
  for(let i=0;i<54;i++){
   const angle=i*2.4,r=.32*Math.sqrt(next()),h=.88-r*.72+next()*.18;
   const size=.048+next()*.107;
   for(let j=0;j<g.count;j++){
    pos.push(Math.cos(angle)*r+g.getX(j)*size,h+g.getY(j)*size*.89,Math.sin(angle)*r+g.getZ(j)*size);
    const t=Math.min(1,.27+(h-.5)*1.15+g.getY(j)*.18);
    col.push(t,t,t)
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
  geo.computeVertexNormals();return geo
 }
 shapes.Blossoms=orchard();finishes.Blossoms=finishes.Crown;
 // Cutout leaf sprays break up the faceted crown at street distance.
 const swatch=document.createElement('canvas');swatch.width=swatch.height=128;
 const ctx=swatch.getContext('2d');
 for(let j=0;j<187;j++){
  const t=2.4*j,r=53*Math.sqrt(j/187),value=144+(j*73)%112;
  ctx.fillStyle='rgb('+value+','+value+','+value+')';ctx.beginPath();
  ctx.ellipse(64+Math.cos(t)*r,64+Math.sin(t)*r,5+j%6,3+j%4,t+j,.0,2*pi);ctx.fill()
 }
 const sprayMap=new T.CanvasTexture(swatch),spray=lighting.surface('grass');
 spray.map=sprayMap;spray.alphaTest=.38;spray.side=T.DoubleSide;
 finishes.Spray=spray;shapes.Spray=new T.PlaneGeometry();
 function flowers(dx,dz){
  const color=[0xffe2ab,0xff9293,0xb696eb,0xfff7d7][Math.floor(rand()*4)];
  for(let i=0;i<9;i++){
   const a=dx+.17*Math.sin(i*2.4)*rand(),b=dz+.17*Math.cos(i*2.4)*rand(),h=.07+.059*rand();
   piece('grass',0x77923d,a,0,b,1.25,h*14,1.2,0,i);
   if(i%2===0)piece('rock',color,a,h*.91,b,.029,.023,.028)
  }
 }
 function blossom(a,b,s){
  piece('OldTrunk',0xffffff,a,0,b,s);
  const tint=[[0xf390ad,0xffc7c1,0xffebde],[0x739641,0x93ba49,0x508454],[0xe76c29,0xffb941,0xb83e29],[0x8998a8,0xb3baca,0x75899b]][appearance().season];
  const base=tint[Math.floor(rand()*3)],sy=s*(.86+.26*rand());
  piece('Blossoms',base,a,0,b,s,sy,s,0,rand()*pi);
  for(let j=0;j<24;j++){
   const t=j*2.4,r=.36*Math.sqrt((j+1)/24);
   piece('Spray',j%3?base:tint[1],a+s*r*Math.sin(t),sy*(1.10-r*1.07),b+s*r*Math.cos(t),s*.323,s*.30,1,t*.56,t,-.65)
  }
 }
 // A curved stem and alternating lance-shaped leaves share one instanced mesh.
 function willowSprig(){
  const points=[],colors=[];
  const node=t=>[.019*Math.sin(5*t),-t,.145*(1-Math.exp(-6*t))-.047*t*t];
  function triangle(a,b,c,t){
   points.push(...a,...b,...c);
   for(let i=0;i<3;i++)colors.push(t*.97,t,t*.83)
  }
  for(let j=0;j<18;j++){
   const t=j/19,[x,y,z]=node(t),side=j%2?1:-1;
   const w=side*(.058-.037*t),tip=[x+w,y-.103,z+.018*Math.sin(j)];
   const mid=[x+w*.74,y-.039,z+.014],low=[x+w*.16,y-.068,z-.012];
   const tone=.68+.31*Math.sin(j*2.3);
   triangle([x,y,z],mid,tip,tone);triangle([x,y,z],tip,low,tone*.8);
   if(j%3===0){
    const [u,v,r]=node(t+3/19);
    triangle([x-.005,y,z],[x+.005,y,z],[u,v,r],.52);
    triangle([u-.004,v,r],[u+.004,v,r],[x,y,z],.52)
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  return g
 }
 shapes.Willow=willowSprig();finishes.Willow=lighting.surface('leaf');finishes.Willow.side=T.DoubleSide;
 function willow(a,b,s){
  piece('OldTrunk',0xc6ab97,a,0,b,s,s*1.21,s);
  const season=appearance().season;
  const c=[0x9ab943,0x659137,0xcf9b36,0xa2afa6][season];
  const light=[0xc9e85b,0x9acd48,0xffca48,0xd3dfde][season];
  piece('Blossoms',c,a,.345*s,b,1.13*s,.78*s,1.09*s);
  for(let k=0;k<39;k++){
   const angle=k*2.4,r=(.19+.13*rand())*s,h=(.36+.49*rand())*s;
   const u=a+Math.sin(angle)*r,v=b+Math.cos(angle)*r;
   if(season===3&&k%2)continue;
   piece('Willow',k%3?light:c,u,1.045*s-r*.39,v,s,h,s,.13*Math.sin(angle),angle)
  }
 }
 function bank(i){
  for(const n of near(i)){
   if(model.s.terrain[n]==='water'||model.s.lots[n]?.id==='road')continue;
   const dx=x(n)-x(i),dz=z(n)-z(i);
   for(let j=-2;j<=2;j++){
    const f=.396+rand()*.19,t=j*.193,r=.073+rand()*.129;
    const a=f*dx+t*dz,b=f*dz-t*dx;
    piece('rock',rand()<.5?0x81796a:0x998d7d,a,-.098,b,r,r*(.8+rand()*.44),r*.94,rand()*.45,rand()*pi);
    if(rand()<.66)piece('grass',0x96a745,a+dx*.095,-.045,b+dz*.095,1.1,2.5,1.1,0,rand()*pi)
   }
  }
  if(i%17===0){
   for(let j=0;j<4;j++)piece('disc',0x609360,rand()*.42-.2,-.088,rand()*.38-.19,.058,1,.071);
   ball(0xfdb2c1,0,-.073,0,.043,.03,.04)
  }
 }
 function bridge(i,links,on,display){
  const wood=on?0x935336:0x866f69;
  const profile=display||StarbayRules.bridgeProfile(model.s,i);
  const across=profile?profile.across:links.some(n=>z(n)===z(i));
  const rise=profile?profile.rise:()=>0;
  const plank=(c,t,y,side,w,h,d,angle=0)=>box(c,across?t:side,y,across?side:t,across?w:d,h,across?d:w,across?angle:0,0,across?0:-angle);
  function rail(c,l,r,y,side,h,d,dy=0){
   const delta=rise(r)-rise(l)+dy;
   plank(c,(l+r)/2,y+(rise(l)+rise(r)+dy)/2,side,Math.hypot(r-l,delta)+.003,h,d,Math.atan2(delta,r-l))
  }
  for(let k=0;k<12;k++){
   const l=k/12-.5;
   rail(k%3?wood:0xb47a4c,l,l+.079,.016,0,.055,.899);
   for(const side of [-1,1])plank(0x503526,l+.04,.045+rise(l+.04),side*.344,.015,.006,.015)
  }
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   if(profile&&(across?dx:dz)||links.some(n=>x(n)-x(i)===dx&&z(n)-z(i)===dz))continue;
   if(!profile){
    for(const h of [.118,.218])box(wood,dx*.412,h,dz*.412,dx?.034:1,.025,dx?1:.034);
    for(const t of [-.43,0,.43])post(bark,.412*dx+t*dz,.013,.412*dz+t*dx,.03,.46);
    continue
   }
   const side=(dx||dz)*.41;
   for(const l of [-.5,0]){
    rail(0x563322,l,l+.5,-.015,side,.082,.068);
    rail(0x6b4133,l,l+.5,.121,side,.019,.02);
    rail(0xb56f42,l,l+.5,.221,side,.031,.041);
    rail(0x674330,l,l+.5,l?-.06:-.29,side,.042,.039,l?-.23:.23);
   }
   // The next span supplies the shared post except at the far bank.
   const end=rise(.5)<1e-6;
   for(const l of end?[-.5,0,.5]:[-.5,0]){
    const y=rise(l),a=across?l:side,b=across?side:l;
    const foot=display?-.14:-.5;
    post(0x593725,a,(y+.25+foot)/2,b,.034,y+.25-foot);
    for(const h of [.069,.247])post(0xc08c4c,a,y+h,b,.041,.027);
    piece('peak',0x296358,a,y+.28,b,.052,.049,.052)
   }
  }
  if(i%3===0&&links.length===2){
   const y=rise(.398);
   piece('Lantern',0xffffff,.398,.042+y,.398,.82);
   if(appearance().night)box('#ffdc91',.398,.37+y,.398,.057,.073,.057)
  }
 }
 function lawn(i){
  seed=1+((i+816)*48271%2147483646);
  const terrain=model.s.terrain[i];
  if(i===StarbayRules.ruinGate){
   box(0x647d82,0,.06,0,1,.12,1);
   for(const a of [-.31,.31])box(0x465870,a,.42,0,.19,.78,.29);
   box(0x64738c,0,.85,0,.83,.16,.31);
   piece('gem','#c3a8ff',0,1.03,0,.11,.22,.11);return
  }
  if(terrain){
   if(terrain==='hill'){
    origin(x(i),z(i),0,.25);tree(0,.05,.95);
    piece('rock',0x817b67,.22,-.076,.08,.21,.154,.163)
   }
   if(terrain==='water')bank(i);
   if(terrain==='plaza'){
    piece('road',0xb6a592,0,.016,0,1,.03,1);
    if(near(i).some(n=>model.s.terrain[n]==='water')&&i%3!==0&&near(i).every(n=>model.s.lots[n]?.id!=='road')){
     const side=i%2?1:-1;
     blossom(.32*side,-.3,.84+rand()*.49);
     bush(.29*side,-.19,.128)
    }
   }
   return
  }
  const a=x(i),b=z(i),edge=Math.min(a,b,N-1-a,N-1-b);
  const waterside=near(i).some(n=>model.s.terrain[n]==='water');
  if(waterside){
   flowers(.19,.13);flowers(-.29,-.21);
   if(i%4===1)willow(.02,0,1.25);
   else if(i%3)blossom(.08,-.094,1.07+.34*rand());
   else tree(.155,-.13,1.43,true);
   bush(-.25,.15,.149);
   return
  }
  if(rand()<.054)blossom(.14,-.17,.84+rand()*.36);
  const coastal=a>N-7,woodland=b<7&&a<N-8;
  const thick=woodland&&rand()>.28||!coastal&&(edge<2||edge<5&&rand()>.49);
  if(coastal&&edge<4&&rand()>.4)piece('rock',0xe2c998,.22,.034,-.21,.13,.07,.10);
  if(thick||rand()>.79)tree(rand()*.44-.22,rand()*.44-.22,.67+rand()*.53,rand()>.32);
  if(thick)tree(.297,.197,.62);
  if(rand()>.43)bush(-.23,.26,.053+rand()*.048);
  for(let j=0;j<3;j++){
   const a0=rand()*.85-.42,b0=rand()*.85-.42;
   piece('grass',j===2?0xb4d958:0x70b44a,a0,.016,b0,.7+rand()*.44,1,1,0,rand()*pi);
   if(j===2&&i%4===1)for(let k=-1;k<=1;k++)ball(k?cream:gold,a0+.034*k,.077-.012*Math.abs(k),b0,.016)
  }
 }
 function road(i,on){
  const links=near(i).filter(n=>model.s.lots[n]?.id==='road'||n===hall);
  if(model.s.terrain[i]==='water')return bridge(i,links,on);
  for(const d of [-1,1])for(const e of [-1,1]){
   piece('disc',0xaa9375,.307*d,.022,.307*e,.147,1,.147);
   if((i+d+e)%3===0)piece('grass',0x96aa51,.42*d,.015,.42*e,1.4,1.24,1.4)
  }
  piece('road',on?0xc7aa91:0x847d81,0,.028,0,.68,.025,.68);
  if(links.length>=3&&on&&imported.Trim_rose)piece('Trim_rose',0xffffff,0,.048,0,.88,.88,.15,0,0,-pi/2);
  for(const n of links){
   const a=x(n)-x(i),b=z(n)-z(i);
   piece('road',on?0xc7aa91:0x847d81,a*.392,.028,b*.392,a?.22:.68,.025,a?.68:.22);
   for(const t of [-.35,.35])box(0xa4937d,a*.25+t*b,.029,b*.25+t*a,a?.498:.055,.046,a?.055:.498);
   if(on&&links.length>=3){
    for(let j=-3;j<=3;j++)box(0xffebc0,a*.422+j*.078*b,.043,b*.422+j*.078*a,a?.134:.043,.004,a?.043:.134)
   }
   if(links.length===2&&i%3===0)box(0xd4b698,a*.18,.043,b*.18,.077,.004,.064)
  }
  for(const side of [-1,1]){
   if(!links.includes(i+side*N)){
    piece('road',0xdabf9d,0,.032,.431*side,.99,.047,.132);
    if(on&&side===1&&i%4===0)for(let j=-2;j<=2;j++)box(0x554e4a,.18+j*.025,.057,.403,.014,.004,.066)
   }
   if(!links.some(n=>x(n)===x(i)+side))piece('road',0xdabf9d,.431*side,.032,0,.132,.047,.73)
  }
  if(on&&links.length===2&&i%7===1&&links.every(n=>z(n)===z(i))&&!model.s.lots[i-N]){
   piece('Bench',0xffffff,0,.06,-.414,.65,.65,.65);
   if(townAnimation&&model.m.pop>=50&&model.s.weather!=='rain'&&!model.s.night){
    ball(0x385b74,0,.211,-.407,.061,.079,.053);
    ball(0xf2bc83,0,.317,-.39,.058,.06,.054);
    ball(0x77442f,0,.345,-.41,.064,.044,.061);
    for(const side of [-1,1]){
     box(0x494259,.031*side,.158,-.357,.046,.041,.117);
     box(0x494259,.031*side,.113,-.314,.044,.085,.039);
     box(0x643d2a,.031*side,.071,-.303,.049,.029,.066)
    }
   }
  }
  if(i%3===0){
   const party=townAnimation&&on&&(StarbayRules.calendar.party(model.s)||(model.s.civic.lights&&{color:[0x197e96,0xd06e39,0x74579d,0xc3414d][(model.s.civic.shows-1)%4],trim:0xffda71}));
   if(!party&&townAnimation&&on&&trophyStars>=60){
    post(gold,.405,.608,.406,.014,.29);
    for(let j=0;j<3;j++)box([mint,cream,gold][j],.493,.727-j*.049,.406,.175,.05,.015)
   }
   if(party){
    post(party.color,.405,.62,.406,.013,.34);
    for(let j=0;j<3;j++)box(j===1?party.trim:party.color,.52,.76-j*.047,.406,.21,.049,.018);
    ball(appearance().night?'#ffe7a1':party.trim,.405,.812,.406,.032)
   }
   piece('Lantern',0xffffff,.405,.026,.406,1);
   box(appearance().night?'#ffe191':cream,.405,.426,.406,.064,.092,.064);
   if(appearance().night)piece('shade',0xffc057,.38,.052,.38,.41,1,.41)
  }
 }
 // The same modules form the playfield, build previews, and inspection models.
 const gable=new T.Shape();
 gable.moveTo(-.37,0);gable.lineTo(0,.307);gable.lineTo(.37,0);gable.closePath();
 shapes.Attic=new T.ExtrudeGeometry(gable,{depth:.64,bevelEnabled:false}).translate(0,0,-.32);
 function dial(a,h,b,scale){
  piece('Belfry',0xffffff,a,h,b,scale);
  for(let j=0;j<4;j++){
   const r=j*pi/2;
   for(const minute of [true,false]){
    const hand=()=>{
     const angle=-model.s.minute*2*pi/(minute?60:720);
     const len=scale*(minute?.1:.072),offset=-Math.sin(angle)*len*.38;
     return [a+Math.sin(r)*.217*scale+Math.cos(r)*offset,h+.24*scale+Math.cos(angle)*len*.38,
      b+Math.cos(r)*.217*scale-Math.sin(r)*offset,.013*scale,len,.012*scale,angle,r]
    };
    if(townAnimation)animatePart('box',0x32292a,hand);
    else box(0x32292a,...hand())
   }
   if(appearance().night)box('#ffd27c',a+Math.sin(r)*.102*scale,h+.654*scale,b+Math.cos(r)*.102*scale,.09*scale,.09*scale,.09*scale)
  }
  post(bark,a,h+scale*.98,b,.008,.22);
  box(0xac392e,a+.063,h+scale*1.04,b,.126,.064,.011)
 }
 function cottage(d,i,lv){
  const civic=d.id!=='home',floors=civic?2:lv,top=.084+floors*.31;
  const variant=civic?0:(Math.imul(i+43,2654435761)>>>9)%5;
  const walls=[0xf3d7a8,0xf9e5bb,0xe8bf96,0xefdcc0,0xe2c7a7];
  const tile=civic?0xc05637:[0xba5136,0x397477,0xb86538,0x4b6481,0x944334][variant];
  const glass=appearance().night?['#f3ad5a','#ffd685','#efa26b','#ffcd77'][Math.abs(i)%4]:0x385461;
  piece('Masonry',0xffffff,0,.012,0,1);
  piece('Portico',0xffffff,0,.006,.32,1);
  for(let j=0;j<floors;j++){
   const y=.237+.31*j;
   box(walls[variant],0,y,0,.707,.312,.61);
   box(0x673b2d,0,y+.142,0,.756,.036,.65);
   for(const side of [-1,1]){
    for(const dir of [-1,1]){
     box(0x613a28,side*.34,y,dir*.309,.036,.302,.034);
     const xx=side*.22;
     piece('FlowerBay',0xffffff,xx,y,dir*.312,.94,.94,.94,0,dir<0?pi:0);
     box(glass,xx,y,dir*(appearance().night?.329:.319),.123,.14,.002);
     box(0x533429,side*.355,y,dir*.149,.017,.188,.125);
     box(glass,side*.367,y,dir*.149,.014,.15,.10);
     box(cream,side*.377,y,dir*.149,.009,.161,.009)
    }
    if(j)box(wood,side*.086,y,.31,.019,.288,.028,side*.52)
   }
  }
  if(!civic&&variant===3){
   piece('Terrace',0xffffff,0,top,0,1)
  }else if(!civic&&variant===1){
   piece('roof',tile,0,top+.112,0,.628,.249,.556);
   for(let j=0;j<5;j++){
    const r=.649-j*.069;
    piece('roof',j%2?0x46817a:0x397771,0,top+.029+j*.049,0,r,.064,r*.867)
   }
   box(0x2d5854,0,top+.26,0,.442,.035,.367);
   for(const side of [-1,1])post(0x426867,.36*side,top/2,-.272,.013,top)
  }else{
   piece('Attic',walls[variant],0,top-.014,0,1);
   for(const side of [-1,1]){
    piece('Ridge',tile,0,top,0,1,1,1,0,side===1?0:pi);
    box(bark,0,top+.108,side*.324,.032,.24,.019);
    for(const dir of [-1,1])box(wood,dir*.174,top+.119,side*.328,.034,.389,.027,dir*.86);
    post(bark,0,top+.1,side*.343,.081,.024,0,0,pi/2);
    post(glass,0,top+.1,side*.361,.061,.014,0,0,pi/2);
    box(cream,0,top+.1,side*.371,.009,.115,.006);
    box(cream,0,top+.1,side*.372,.115,.009,.006);
    box(bark,side*.391,top+.018,0,.034,.027,.846);
    post(0x496765,side*.391,top*.51,-.278,.014,top)
   }
  }
  if(!civic){
   // Shutter pairs, lean-to verandas, dormers and screened balconies vary by address.
   if(variant===1||variant===3){
    for(const side of [-1,1]){
     post(cream,.33*side,.203,.432,.017,.35);
     box(wood,.33*side,.338,.392,.018,.019,.152,0,0,-.65)
    }
    for(let j=-4;j<=4;j++)box(j%2?cream:tile,j*.083,.365,.391,.082,.02,.19,0,0,.19)
   }
   if(variant===2||variant===4){
    const side=variant===4?1:-1;
    box(walls[variant],side*.231,top+.143,.087,.16,.183,.219);
    piece('SeaWindow',0xffffff,side*.231,top+.16,.206,.8);
    for(const q of [-1,1])box(tile,side*.231+q*.05,top+.246,.08,.133,.024,.306,-q*.55)
   }
   if(variant===0||variant===3)for(const side of [-1,1]){
    piece('SeaWindow',0xffffff,side*.368,.232,.153,1,1,1,0,side*pi/2);
    for(let j=0;j<4;j++)ball(0x4c7944,.346*side,.136+.066*j,-.257+.036*Math.sin(j),.057,.072,.062)
   }
   if(variant===2||variant===4){
    for(let k=-1;k<=1;k++)box(k===0?0xb95143:cream,k*.107,.188,-.431,.088,.125,.009,.08*k);
    box(wood,0,.25,-.431,.364,.008,.012);
    for(const side of [-1,1])post(bark,side*.181,.131,-.431,.009,.262)
   }
   if(variant===0)piece('Balcony',0xffffff,0,top-.212,-.373,.83,.83,.83,0,pi)
  }
  const chimney=variant%2?.207:-.221;
  if(civic||variant!==3){
   box(0x944b35,chimney,top+.24,-.192,.108,.344,.124);
   for(let j=0;j<4;j++)box(j===3?bark:0xc67c53,chimney,top+.261+j*.05,-.192,.122,.014,.137);
  }
  if(civic){
   for(const a of [-.307,.307]){
    box(wood,a,top+.24,.27,.029,.381,.039);
    box(gold,a,top+.423,.27,.219,.037,.07);
    trim('clock',a,top+.212,.295,.92)
   }
   dial(.19,top+.154,.095,.805);
   box(0x723b32,.19,top+.14,.095,.283,.21,.277);
   post(0x713629,-.359,.166,.424,.024,.273);
   box(0xa93325,-.359,.26,.424,.105,.13,.084);
   box(gold,-.359,.268,.472,.07,.012,.01);
   piece('roof',0x415553,-.359,.34,.424,.096,.055,.096);
   for(const side of [-1,1]){
    box(0x1e5360,0,.543,.326*side,.168,.096,.023);
    box(gold,0,.543,.344*side,.043,.043,.012,pi/4)
   }
  }else{
   trim('planter',-.277,.033,.419,.68);
   trim('grove',.163,.237,.373,.6);
   if(lv>=2)piece('Balcony',0xffffff,0,top-.21,.38,.86);
   for(const side of [-1,1]){
    for(let j=0;j<5;j++){
     const a=side*(.176+.063*j);
     box(0x96613c,a,.093,.442,.049,.142,.031);
     piece('peak',0xecc58e,a,.178,.442,.035,.034,.026)
    }
    box(wood,.301*side,.096,.432,.318,.031,.028);
    bush(.304*side,.374,.081)
   }
  }
  return top+(civic?1.06:.44)
 }
 function house(d,lv,i){
  const k=d.style,c=d.color,pale=0xffdf95,night=appearance().night,glass=night?'#ffe586':0x5297a1;
  if(['home','shop','port','hall','school','clinic','mill'].includes(k))piece('GableFrame',0xffffff,0,.014,0,1);
  const official=['hall','school','castle'].includes(k),shop=k==='shop',factory=k==='mill'||k==='wood';
  let floors=lv+(official||d.id==='hospital'?1:0),h=.33*floors;
  box(0xc49d69,0,.065,0,.807,.116,.69);
  for(let f=0;f<floors;f++){
   const y=.242+f*.33;
   box(f%2?pale:0xffedbf,0,y,0,.705,.33,.572);
   box(wood,0,y-.14,0,.716,.035,.599);
   for(const dir of [-1,1]){
    box(wood,.324*dir,y,.291,.035,.30,.026);
    box(bark,.207*dir,y+.025,.299,.138,.153,.026);
    box(glass,.207*dir,y+.025,.318,.106,.121,.022);
    box(cream,.207*dir,y+.026,.334,.013,.127,.008);
    box(c,.207*dir,y-.056,.324,.166,.027,.065);
    for(const side of [-1,1])box(glass,.354*dir,y+.027,.12*side,.024,.123,.088);
    if(f)box(glass,.17*dir,y+.018,-.289,.119,.137,.016)
   }
   if(f)box(c,0,y+.02,.302,.108,.134,.02)
  }
  for(const q of [-1,1]){
   piece('SeaWindow',0xffffff,.19*q,.244,-.294,1.15,1.15,1.15,0,pi);
   for(let j=0;j<floors;j++)piece('SeaWindow',0xffffff,.365*q,.262+j*.33,-.12,1,1,1,0,q*pi/2);
   post(0x536266,.359*q,h*.5+.05,-.29,.012,h+.061)
  }
  box(0x915139,0,.197,.318,.167,.259,.05);ball(gold,.049,.19,.35,.018);
  box(sand,0,.045,.407,.22,.062,.187);
  piece('roof',c,0,h+.21,0,.624,.285,.522);
  piece('Shingles',c,0,h,0,1,1,.836);
  piece('Shingles',c,0,h,0,.836,1,1,0,pi/2);
  if(floors>1)piece('Balcony',0xffffff,0,.488,.36,1);
  box(c,0,h+.365,0,.415,.043,.341);
  box(c,0,h+.08,0,.867,.07,.76);
  box(0xd09965,-.207,h+.341,-.134,.094,.226,.115);box(cream,-.207,h+.46,-.134,.12,.052,.14);
  if(shop){
   for(let j=-3;j<=3;j++){
    box(j%2?c:cream,j*.107,.31,.362,.105,.055,.23,0,0,.245);
    ball(j%2?c:cream,j*.107,.259,.452,.054,.047,.034)
   }
   box(bark,0,.49,.31,.317,.139,.058);ball('#ffdb7c',0,.494,.344,.042)
  }
  if(official&&(!imported['Trim_'+d.id]||!['school','library','college'].includes(d.id))){
   box(pale,0,h+.321,.071,.281,.426,.266);
   piece('peak',c,0,h+.662,.071,.288,.323,.288);
   post(gold,0,h+.875,.071,.018,.21);box(0xe35035,.078,h+.922,.071,.173,.091,.022);
   post(bark,0,h+.398,.222,.109,.024,0,0,pi/2);
   post('#fff3c7',0,h+.398,.241,.089,.02,0,0,pi/2);
   box(bark,0,h+.434,.254,.014,.076,.01);box(bark,.022,h+.399,.254,.054,.015,.01);
   if(k==='castle')for(const a of [-.32,.32]){
    post(cream,a,h*.61,.155,.128,h*1.26);piece('pine',c,a,h*1.26+.24,.155,.177,.493,.177)
   }
  }
  if(k==='clinic'){box(0xe65347,0,h+.266,.31,.232,.07,.038);box(0xe65347,0,h+.266,.31,.07,.232,.038)}
  if(factory){
   for(const a of [.267,.097]){
    const hh=a+.625;
    post(0x9e5942,a,hh/2,-.201,.075,hh);post(slate,a,hh,-.201,.095,.073);
    post(cream,a,hh-.1,-.201,.079,.049)
   }
   for(let j=0;j<3;j++)post(bark,-.324+.052*(j%2),.11+j*.061,.355,.043,.236,0,0,pi/2)
  }
  if(k==='port'&&!imported['Trim_'+d.id]){
   post(bark,.26,.681,.151,.016,.66);
   ball(0xf47537,.26,1.019,.151,.174,.208,.174);post(gold,.26,.998,.151,.176,.06)
  }
  bush(-.305,.382,.073);bush(.301,.377,.081);
  if(signatures[d.id]&&imported['Trim_'+d.id])return Math.max(h+.51,signatures[d.id][1]+.37);
  return h+(official?.98:factory?.98:k==='port'?1.2:.55)
 }
 // Build one lot-local model for city, catalogue, placement and gallery.
 function monument(d,source){
  const [w,l]=d.footprint,id=d.id,night=appearance().night;
  const stage=StarbayRules.phase(model.s.lots[source]||{});
  const original=place.matrix.clone(),base=original.clone().multiply(new T.Matrix4().makeTranslation((w-1)/2,0,(1-l)/2));
  const height={eiffel:5.65,pisaTower:2.9,bigBen:5.29,triumph:2.34,temple:3.42}[id];
  place.matrix.copy(base);
  try{
   box(0x997256,0,.018,0,w-.04,.076,l-.04);
   box(0xefd9ad,0,.066,0,w-.09,.036,l-.09);
   for(const sign of [-1,1]){
    box(0xb88250,sign*(w/2-.14),.087,0,.039,.009,l-.21);
    box(0xb88250,0,.087,sign*(l/2-.14),w-.21,.009,.039)
   }
   // Warm limestone paving, a brass inlay and a compass under the open arch.
   for(let k=1;k<w*2;k++)box(0xdabf96,k*.5-w/2,.084,0,.009,.003,l-.28);
   for(let k=1;k<l*2;k++)box(0xdabf96,0,.084,k*.5-l/2,w-.28,.003,.009);
   if(id==='eiffel'&&stage===3){
    post(0x945b34,0,.089,0,.63,.006);
    post(0x377577,0,.094,0,.594,.005);
    for(let k=0;k<8;k++){
     const t=k*pi/4;
     piece('gem',k%2?cream:gold,.245*Math.sin(t),.10,.245*Math.cos(t),.075,.006,k%2?.16:.318,0,t)
    }
   }
   if(stage<3){
    const h=[.25,height*.39,height*.73][stage];
    for(const sign of [-1,1]){
     for(const side of [-1,1]){
      const u=sign*(w/2-.18),v=side*(l/2-.18);
      post(bark,u,h/2+.09,v,.038,h);
      for(let j=0;j<=stage;j++){
       const y=.18+j*h/(stage+1);
       box(wood,0,y,v,w-.31,.051,.06);box(wood,u,y,0,.06,.051,l-.31)
      }
      box(sign===side?gold:cream,u,.21,v,.13,.22,.13)
     }
     for(let k=-3;k<=3;k++)box(k%2?cream:0xc96036,k*w*.126,.17,sign*(l/2-.086),w*.125,.17,.052);
    }
    if(stage===0){
     for(let i=0;i<5;i++)box(0xb88756,-.23,.12+i*.064,0,.71,.059,.31);
     return .48
    }
    if(stage===1)base.scale(new T.Vector3(.94,.44,.94))
   }
   base.multiply(new T.Matrix4().makeTranslation(0,.087,0));
   place.matrix.copy(base);
   function radial(n,fn){
    for(let i=0;i<n;i++){
     place.matrix.copy(base).multiply(new T.Matrix4().makeRotationY(i*2*pi/n));fn(i)
    }
    place.matrix.copy(base)
   }
   if(stage===3&&imported['Fair_'+id]){
    if(id!=='pisaTower')piece('Fair_'+id,0xffffff,0,0,0,1);
    for(const side of [-1,1]){
     if(id==='temple'){
      piece('Fair_cherry',0xffffff,1.443*side,.021,-1.356,1.17);
      piece('Fair_cherry',0xffffff,1.526*side,.025,1.233,.81)
     }else if(id==='pisaTower'){
      piece('Fair_cypress',0xffffff,.744*side,.008,-.592,1.02);
      piece('Fair_cypress',0xffffff,.764*side,.008,.377,.78)
     }else if(id==='bigBen'){
      piece('Fair_cypress',0xffffff,.673*side,.01,.731,1.03);
      trim('planter',side*.359,.01,1.017,1.21)
     }else if(id==='triumph'){
      trim('planter',side*.832,.01,.85,1.22)
     }else{
      piece('Fair_cypress',0xffffff,1.48*side,.007,-1.07,1.13);
      if(townAnimation)for(let j=0;j<4;j++)animatePart('ball',0x96eaff,t=>{
       const f=(t*.85+j*.25)%1;
       return [side*(1.168+.203*f),.452+.131*Math.sin(pi*f)-.20*f,1.502,.024,.044,.024]
      })
     }
    }
   }
   const light=night&&stage===3?'#ffc15a':0xe8aa48;
   if(id==='eiffel'){
    radial(4,()=>{
     piece('iron',0xffffff,0,0,0,1);
     for(const [y,r] of [[1.35,.86],[2.47,.395],[4.7,.235]]){
      box(light,0,y+.017,r+.063,r*2,.023,.018);
      if(night)for(let j=-4;j<=4;j++)ball('#ffdf88',j*r/4,y+.174,r,.021)
     }
     if(night)for(let j=0;j<24;j++){
      const y=.26+j*.18,r=.16+1.61*(1-y/4.85)**3;
      piece('gem','#ffc05d',r,y,r,.032,.045,.032)
     }
     if(stage===3){
      for(const s of [-1,1]){
       box(0x59863c,s*.65,.077,1.64,.44,.147,.28);
       for(let j=-1;j<=1;j++)ball(j?0xe76552:cream,s*.65+j*.132,.169,1.64,.054)
      }
     }
    });
    if(stage===3){
     piece('spire',0xffffff,0,0,0,1);
     piece('gem',light,0,5.59,0,.087,.162,.087)
    }
   }else if(id==='bigBen'){
    piece('ben',0xffffff,0,0,0,1);
    radial(4,()=>{
     piece('dial',0xffffff,0,0,0,1);
     post(night?'#ffda83':cream,0,2.89,.481,.355,.023,0,0,pi/2);
     for(const period of [60,720]){
      const hand=()=>{
       const a=-model.s.minute*2*pi/period,len=period===60?.254:.176;
       return [-Math.sin(a)*len/2,2.89+Math.cos(a)*len/2,.535,.032,len,.025,a]
      };
      if(townAnimation)animatePart('box',0x302637,hand);else box(0x302637,...hand())
     }
     ball(gold,0,2.89,.56,.039);
     if(night)for(let j=-1;j<=1;j++)box(light,j*.16,4.21,.267,.053,.195,.018)
    })
   }else if(id==='pisaTower'){
    base.multiply(new T.Matrix4().makeRotationZ(-.083));place.matrix.copy(base);
    if(stage===3&&imported.Fair_pisaTower)piece('Fair_pisaTower',0xffffff,0,.054,0,1);
    piece('pisa',0xffffff,0,.054,0,1);
    radial(18,()=>{
     piece('arcade',0xffffff,0,.054,0,1);
     if(night)for(let j=0;j<6;j++)box(light,0,.661+j*.293,.599,.06,.127,.022)
    })
   }else if(id==='triumph'){
    piece('arc',0xffffff,0,0,0,1);
    for(const side of [-1,1])for(const dir of [-1,1]){
     post(0x90552f,side*1.24,.198,dir*.79,.028,.377);
     ball(light,side*1.24,.424,dir*.79,.065)
    }
   }else{
    piece('heaven',0xffffff,0,0,0,1);
    radial(32,j=>{
     piece('tiles',0xffffff,0,0,0,1);
     if(j%4===2){
      post(gold,0,1.185,1.058,.011,.203);
      ball(night?'#ff773d':0xd63926,0,1.066,1.058,.082,.103,.082);
      post(light,0,.959,1.058,.024,.073)
     }
    });
    radial(4,()=>{
     for(let j=0;j<9;j++)box(j%3?cream:0xd3b999,0,.026+j*.053,1.85-j*.087,.46,.056,.14);
     box(0x183d69,0,1.242,.997,.257,.149,.043);
     for(let j=-1;j<=1;j++)box(gold,j*.062,1.242,1.024,.035,.068,.014)
    })
   }
   if(stage===3&&id!=='eiffel')for(const u of [-1,1])for(const v of [-1,1]){
    const a=u*(w/2-.187),b=v*(l/2-.19);
    if(id!=='triumph'){post(0xa27656,a,.056,b,.105,.109);ball(0x578936,a,.187,b,.122,.181,.122)}
   }
   if(stage===3){
    for(const side of [-1,1]){
     const a=side*(w/2-.195),b=l/2-.46;
     trim('grove',a,.089,b,1.48);
     if(night)ball('#ffe59a',a,.25,b,.082)
    }
    trim('plaque',w/2-.448,.089,l/2-.141,.85);
    const crest={eiffel:'park',bigBen:'clock',temple:'sun',triumph:'station',pisaTower:'rose'}[id];
    trim(crest,w/2-.448,id==='bigBen'?.277:.361,l/2-.141,.46)
   }
   return (id==='pisaTower'&&stage===3?3.28:height)*(stage===1?.44:1)+.12
  }finally{place.matrix.copy(original)}
 }
 function improve(d,lv){
  const energy=d.service==='energy',water=d.service==='water',c=energy?0xfab64d:water?0x4bbeca:0x367975;
  const top=d.style==='tower'?1.51:d.style==='fountain'?.54:d.style==='wind'?1.1:1.23;
  for(const side of [-1,1]){
   const x=.386*side;
   post(0x795039,x,.15,-.366,.066,.29);
   post(gold,x,.296,-.366,.076,.041);
   if(lv>=3){
    post(c,x,.392,-.366,.051,.205);
    box(gold,x*.5,.478,-.368,.41,.039,.046)
   }
   if(lv>=4){
    post(0x325567,x,.531,-.366,.043,.227);
    piece('gem',appearance().night?'#ffe38d':c,x,.709,-.366,.082,.151,.082)
   }
   if(lv===5){
    post(gold,x,.64,.361,.019,1.23);
    box(c,x-.073,1.174,.361,.15,.125,.024);
    ball(gold,x,1.28,.361,.036)
   }
  }
  if((energy||water)&&d.id!=='water'&&d.id!=='power'){
   for(let j=0;j<lv-1;j++)post(j%2?gold:c,0,.216+j*.099,0,.278,.039);
   if(lv>=3&&d.style==='wind'){
    for(let k=0;k<8;k++){
     const a=k*pi/4;
     post(0x74452d,.286*Math.sin(a),.388,.286*Math.cos(a),.017,.58);
     box(k%2?cream:c,.274*Math.sin(a),.556,.274*Math.cos(a),.13,.096,.034,0,a)
    }
    post(0x80542f,0,.275,0,.318,.051)
   }
   if(lv>=3&&d.style!=='wind'){
    for(let k=0;k<lv;k++){
     const a=k*2*pi/lv;
     piece('gem',c,.275*Math.sin(a),top+.067,.275*Math.cos(a),.071,.126,.071)
    }
    if(lv===5)piece('gem',appearance().night?'#ffedab':c,0,top+.206,0,.16,.247,.16)
   }
  }else if(!energy&&!water){
   box(0x285453,0,.47,.368,.359,.102,.032);
   for(let k=0;k<lv;k++)box(gold,(k-(lv-1)/2)*.064,.47,.392,.037,.037,.018,pi/4)
  }
 }
 // Preview poses use the same local frames as moving city instances.
 function fairMotion(key,pose,color=0xffffff){
  if(townAnimation)animatePart(key,color,pose);
  else{
   piece(key,color,...pose(0));
   const entry=batch[key].at(-1);
   entry.motion={pose,base:place.matrix.clone()}
  }
 }
 function fairground(id,i){
  const key='Fair_'+id;
  if(!imported[key])return;
  const active=()=>ride?.fair?.i===i?ride.fair:null;
  const [width,depth]=catalog[id].footprint;
  const mid=(width-1)/2,back=(1-depth)/2;
  if(id!=='carousel'&&id!=='drop'){
   box(0x176760,mid,.067,back,width-.044,.105,depth-.044);
   box(gold,mid,.121,back,width-.06,.027,depth-.06);
   box(id==='coaster'?0x388ca7:0x80a95b,mid,.138,back,width-.113,.017,depth-.113);
   if(id!=='coaster')box(0xe9be8f,mid,.15,back,.52,.013,depth-.115);
   for(const side of [-1,1]){
    const x=mid+side*(width/2-.244);
    for(let j=0;j<depth;j++){
     const z=-j-.064;
     if(id==='coaster'||id==='ferris'&&j===0)continue;
     trim('planter',x,.148,z,.882);
     if(id==='lantern'||id==='broom'){
      trim('cloud',x,.366,z,.88);
      if(appearance().night)ball('#ffdfa6',x,.483,z,.056)
     }
    }
   }
  }else{
   for(const side of [-1,1]){
    const x=.5+.742*side;
    trim('planter',x,.06,-1.171,1.02);
    trim('grove',x,.302,-1.171,1.24)
   }
  }
  if(id==='carousel'){
   piece(key,0xffffff,.5,0,-.5,1);
   for(let j=0;j<6;j++){
    const angle=t=>(active()?.angle??t*.59)+j*pi/3;
    fairMotion('Fair_deer',t=>{
     const a=angle(t);
     return [.5+.60*Math.sin(a),.652+.06*Math.sin(a*3),-.5+.60*Math.cos(a),1,1,1,0,a]
    });
    fairMotion('log',t=>{
     const a=angle(t);
     return [.5+.60*Math.sin(a),.714,-.5+.60*Math.cos(a),.014,1.019,.014]
    },gold)
   }
   return 2.09
  }
  if(id==='drop'){
   piece(key,0xffffff,.5,0,-.59,1);
   fairMotion('Fair_seats',t=>{
    const u=(t+2)%10;
    const lift=u<4?.694*u:u<5?2.776:u<6?2.776*(1-(u-5)**2):.47*Math.abs(Math.sin((u-6)*3))*Math.exp(6-u);
    return [.5,active()?active().height-.379:.414+lift,-.214,1,1,1]
   });
   return 4.06
  }
  if(id==='lantern'){
   piece(key,0xffffff,.5,.098,-.168,1);
   for(const side of [-1,1])piece('Fair_cherry',0xffffff,.5+.656*side,.12,-1.034,.82);
   return 1.62
  }
  if(id==='airship'){
   piece('Fair_dock',0xffffff,0,0,0,1);
   piece(key,0xffffff,.57,1.616,-1.32,1);
   return 2.14
  }
  if(id==='broom'){
   for(const side of [-1,1]){
    const x=.5+.459*side,z=-1-.66*side;
    piece('Fair_hoop',0xffffff,x,1.245,z,.97);
    post(gold,x,.552,z,.026,.932);
    trim('cloud',x,.442,z,1.37)
   }
   fairMotion(key,t=>[.5+.142*Math.sin(t),1.72+.09*Math.cos(2*t),-1+.65*Math.sin(t),1,1,1,0,-.32]);
   return 1.94
  }
  if(id==='ferris'&&imported.FerrisCabin0){
   const {x,y,z,radius,count}=StarbayRules.ferrisAxis;
   const angle=t=>ride?.ferris?.i===i?ride.ferris.turn:t*.3;
   fairMotion('FerrisWheel',t=>[x,y,z,1,1,1,angle(t)]);
   fairMotion(key,t=>[x,y,z+.54,.83,.83,.83,angle(t)]);
   for(let j=0;j<count;j++)fairMotion('FerrisCabin'+j%5,t=>{
    const a=j*2*pi/count+angle(t);
    return [x+Math.sin(a)*radius,y-Math.cos(a)*radius,z,1,1,1]
   });
   return 2.94
  }
  if(id==='coaster'){
   for(const side of [-1,1]){
    piece(key,0xffffff,1+side*.496,.149,-1.966,.85,.85,.85,0,side*pi/2)
   }
   const {coasterProgress,coasterDuration,coasterTrain}=StarbayRules;
   let last,frames;
   function train(time){
    const t=active()?.progress??coasterProgress((time+5.83)%coasterDuration);
    if(t!==last){frames=coasterTrain(t);last=t}
    return frames
   }
   for(let j=0;j<3;j++)fairMotion('Fair_car',time=>{
    const {center,bank,yaw,pitch}=train(time)[j];
    return [...center,1,1,1,bank,yaw,pitch]
   });
   for(let j=1;j<3;j++)fairMotion('box',time=>{
    const cars=train(time),a=cars[j-1].anchor,b=cars[j].anchor;
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
    return [a[0]+x/2,a[1]+y/2,a[2]+z/2,.044,.039,Math.hypot(x,y,z),0,Math.atan2(x,z),-Math.atan2(y,Math.hypot(x,z))]
   },0x7a4523);
   return 2.78
  }
 }
 function landmark(d,i,source=i){
  if(d.population)return monument(d,source);
  const level=buildingPreview?.level||model.s.lots[source]?.lv||1;
  if(d.civic)return StarbayCivicArt(d.id,level,{box,ball,post,piece,night:appearance().night,gold,cream,slate});
  if(d.outputs&&level>1&&!(d.id==='baker'&&imported.baker))improve(d,level);
  const id=d.id;
  if(id==='fuel'||id==='charge'){
   const fuel=id==='fuel',color=fuel?0xdf4c30:0x168983,dark=0x26445a;
   box(0xd9c8a9,0,.052,0,.94,.07,.88);
   box(cream,0,.256,-.255,.77,.36,.28);
   box(dark,0,.276,-.109,.655,.216,.018);
   for(const k of [-1,1]){
    box(color,k*.328,.32,.225,.054,.52,.055);
    box(cream,k*.165,.21,.214,.147,.26,.116);
    box(color,k*.165,.332,.214,.155,.072,.13);
    box(dark,k*.165,.248,.276,.11,.065,.018);
    box('#92fff0',k*.165,.252,.286,.069,.019,.008);
    box(dark,k*.254,.217,.214,.022,.155,.02);
    box(dark,k*.235,.14,.214,.055,.021,.02);
    box(cream,k*.161,.323,-.1,.024,.204,.018)
   }
   box(color,0,.561,.012,.961,.105,.83);
   box(cream,0,.608,.012,.966,.034,.84);
   box('#ffffcd',0,.51,.374,.774,.018,.042);
   ball(color,0,.648,.331,.142,.14,.049);
   if(fuel)piece('gem',cream,0,.658,.393,.055,.081,.016);
   else for(const k of [-1,1])box(0xffe866,k*.014,.653+k*.033,.388,.033,.084,.022,-.51);
   return .79
  }
  if(id==='lamp'){
   post(slate,0,.08,0,.14,.12);post(gold,0,.17,0,.086,.08);
   post(0x215059,0,.49,0,.039,.66);
   for(const y of [.3,.7,.82])post(gold,0,y,0,.059,.036);
   const on=appearance().night&&model.m.active.has(source)&&model.m.energy>=model.m.powerNeed;
   piece('gem',on?'#ffe899':0xffd083,0,.96,0,.139,.205,.139);
   for(const k of [-1,1])box(slate,k*.104,.96,0,.019,.256,.019);
   piece('pine',0x216171,0,1.135,0,.172,.148,.172);ball(gold,0,1.237,0,.04);
   if(on)post('#ffdb74',0,.057,0,.27,.009);
   return 1.25
  }
  if(id==='police'){
   const ink=0x1c4065,blue=0x34668b;
   box(ink,0,.103,0,.84,.156,.7);
   box(cream,0,.41,0,.781,.56,.64);
   box(ink,0,.724,0,.88,.106,.73);
   box(blue,0,.812,0,.775,.089,.63);
   for(const side of [-1,1]){
    for(const y of [.298,.554]){
     box(ink,side*.26,y,.326,.162,.163,.023);
     box(appearance().night?'#ffe79e':0x78bad4,side*.26,y,.344,.127,.118,.019);
     box(cream,side*.26,y,.359,.015,.13,.016);
     box(blue,side*.397,y,0,.022,.123,.441)
    }
    post(cream,side*.118,.315,.39,.028,.421);
    box(side>0?'#5bbfff':'#ff7866',side*.107,.904,0,.188,.08,.1)
   }
   box(ink,0,.284,.33,.193,.353,.047);
   box(blue,0,.496,.374,.363,.055,.163);
   piece('gem',gold,0,.65,.393,.093,.108,.045);
   post(ink,.316,1,0,.016,.436);ball(gold,.316,1.234,0,.032);
   return 1.24
  }
  if(['hall','cafe','baker'].includes(id)&&imported[id]){
   piece(id,0xffffff,0,.035,0,1);
   if(id==='baker'&&level>1){
    for(let j=0;j<level;j++)piece('gem',gold,(j-(level-1)/2)*.05,.535,.333,.021,.026,.014)
   }
   if(id==='hall'){
    for(const side of [-1,1]){
     if(appearance().night){
      box('#ffc571',side*.27,.284,.300,.102,.118,.014);
      post('#ffc571',side*.27,.345,.300,.051,.015,0,0,pi/2)
     }
    }
    if(townAnimation)for(let j=0;j<5;j++)animatePart('gem',0xffcc61,t=>{
     const a=t*.44+j*1.257,u=.5+.5*Math.sin(t*1.4+j*1.9),k=.008+.011*u;
     return [Math.sin(a)*.205,1.24+u*.252,.191+Math.cos(a)*.205,k,k*1.92,k,0,a]
    });
    for(const period of [60,720]){
     const hand=()=>{
      const a=-model.s.minute*pi*2/period,r=period===60?.032:.022;
      return [-Math.sin(a)*r,.7428+Math.cos(a)*r,.367,.011,2*r,.012,a]
     };
     if(townAnimation)animatePart('box',0x573529,hand);
     else box(0x573529,...hand())
    }
   }
   if(id==='cafe')for(let j=0;j<4;j++){
    const puff=t=>[.015*j*j+.017*Math.sin(t*1.6+j),1.113+.044*j+.012*Math.cos(t*1.6+j),0,.063,.059,.063];
    if(townAnimation)animatePart('ball',0xfff5e2,puff);
    else ball(0xfff5e2,...puff(0))
   }
   if(appearance().night){
    const [a,y,z]=id==='hall'?[.271,.29,.304]:id==='cafe'?[.27,.242,.31]:[.225,.242,.325];
    for(const sign of [-1,1])ball('#ffcd65',a*sign,y,z,.023)
   }
   return id==='hall'?1.45:id==='cafe'?1.32:1.02
  }
  if(id==='water'){
   piece('Cistern',0xffffff,0,.027,0,1);
   trim('plaque',.245,.045,.267,.68);
   return 1.56
  }
  if(id==='power'){
   piece('Orrery',0xffffff,0,.024,0,1);
   const active=!townAnimation||model.m.active.has(i);
   fairMotion('gem',t=>[0,1.122+.047*Math.sin(t*1.8+i),0,.211,.342,.211,0,active?t*.71:0],active?0x5bdeff:0x53657a);
   for(const sign of [-1,1])fairMotion('Orbit',t=>[0,1.117,0,1,1,1,sign*.64,active?t*.42*sign:0]);
   if(active&&appearance().night){
    piece('shade',0x48ddff,0,.047,0,.53,1,.53);
    for(let j=0;j<4;j++){
     const a=j*pi*.5;
     post('#71eaff',.24*Math.sin(a),.437,.24*Math.cos(a),.011,.341)
    }
   }
   if(active)for(let j=0;j<8;j++){
    const a=j*pi/4;
    piece('gem','#94faff',.263*Math.sin(a),.883,.263*Math.cos(a),.018,.037,.018)
   }
   return 1.52
  }
  if(signatures[id]&&id!=='tram')trim(id,...signatures[id]);
  if(id==='grove')for(const a of [-1,1]){
   post(wood,.28*a,.264,.17,.015,.444);trim('grove',.28*a,.477,.17,.85)
  }
  if(id==='watch')trim('rose',0,.825,.292,.79);
  if(id==='wind'){
   trim('rose',0,.601,.389,.7);
   post(wood,0,.322,0,.274,.034);
   for(const a of [-1,1])trim('planter',.244*a,.032,.202,.65)
  }
  if(id==='flour')trim('plaque',.304,.043,.354,.71);

  if(id==='garden')for(let j=-1;j<=1;j++)trim('planter',.264*j,.04,.426,.641);
  if(id==='castle')for(const a of [-1,1])trim('cloud',.287*a,.914,.182,.87);
  if(d.reward&&townAnimation&&model.m.active.has(i)&&!(model.s.rides[i]?.wear>=100)){
   // The waiting area is on the attraction's own frontage, outside the ride path.
   if(!appearance().night&&model.s.weather!=='rain'&&model.s.rides[i]?.visitors>0){
    const base=['carousel','drop','airship'].includes(id)?.08:.15;
    for(let j=0;j<3;j++){
     const a=.23+.16*j;
     const bob=t=>.007*Math.sin(t*2.37+i+j);
     animatePart('ball',0xeabc8d,t=>[a,base+.174+bob(t),.309,.049,.051,.047]);
     animatePart('ball',0x674332,t=>[a,base+.205+bob(t),.316,.052,.032,.048]);
     animatePart('log',[0x376c81,0xe39e39,0xce6372][j],t=>[a,base+.084+bob(t),.309,.042,.126,.046]);
     for(const side of [-1,1])box(0x54423a,a+side*.02,base+.021,.31,.028,.047,.044)
    }
   }
   const width=d.footprint[0];
   for(let k=0;k<width*5;k++){
    const a=(k+.5)/5-.5;
    if(appearance().night)ball(['#ffdd7a','#ff9871','#9df1ef'][(k+i)%3],a,.154,.441,.026)
   }
  }
  if(d.footprint&&id!=='coaster'){
   const mid=(d.footprint[0]-1)/2;
   for(const side of [-1,1]){
    const edge=mid+side*(d.footprint[0]/2-.221);
    trim('planter',edge,.081,.367,.94);
    trim('grove',edge,.323,.367,1.14);
    if(appearance().night)ball('#ffce72',edge,.446,.367,.067)
   }
   const signX=mid-(id==='ferris'?.636:.436);
   trim('plaque',signX,id==='ferris'?.15:.079,.411,.93);
   const crest={lantern:'pond',airship:'station',broom:'cloud',ferris:'rose',coaster:'park',drop:'sun',carousel:'clock'}[id];
   trim(crest,signX,id==='ferris'?.397:crest==='clock'?.291:.368,.411,.45)
  }
  if(['hall','clock','home'].includes(d.id))return cottage(d,i,model.s.lots[source]?.lv||1);
  if(!d.footprint||!imported['Fair_'+d.id])piece('Front_'+d.id,0xffffff,0,0,0,1);
  const k=d.style,c=d.color;
  if(d.id==='flour'){
   piece('MillGallery',0xffffff,0,.038,0,.97);
   for(let j=0;j<12;j++){
    const t=pi*j/6;
    post(0x74472f,.281*Math.sin(t),.66,.281*Math.cos(t),.015,.407);
    box(j%2?0x967960:0xb29a79,.366*Math.sin(t),.096,.366*Math.cos(t),.18,.098,.06,0,t)
   }
   piece('Portico',0xffffff,0,.013,.353,.83);
   piece('HarborMill',0xffffff,0,.045,0,.97);
   if(appearance().night)for(let k=0;k<12;k++)box('#ffe09b',Math.sin(k*pi/6)*.295,.671,Math.cos(k*pi/6)*.295,.081,.09,.082);
   if(townAnimation)for(const dir of [-1,1])animatePart('MillSails',0xffffff,t=>[0,.873,dir*.49,.93,.93,.93,t*.61]);
   else piece('MillSails',0xffffff,0,.873,.49,.93);
   return 1.51
  }
  if(d.footprint){
   const fairHeight=fairground(d.id,i);
   if(fairHeight&&['airship','carousel','drop'].includes(k))return fairHeight;
   // Model axes match the lot coordinates, with the entry at local +Z.
   if(k==='drop'||k==='carousel'){
    box(0xc8ac85,.5,.06,-.5,1.86,.12,1.86);
    if(k==='drop'){
     for(const u of [.21,.79])for(const v of [-.73,-.42])post(0x8b9ec1,u,1.78,v,.048,3.48);
     for(let j=0;j<7;j++)box(0x9d6fbe,.5,.39+j*.47,-.6,.66,.071,.39);
     if(townAnimation)animatePart('box',0x656098,t=>[.50,.58+Math.sin(t*.48)**2*2.82,-.31,.61,.20,.28]);
     else box(0x656098,.50,.46,-.31,.61,.20,.28);
     piece('gem','#e9bfff',.5,3.67,-.58,.23,.40,.23);
     return 3.88
    }
    post(0xedb86e,.5,.18,-.5,.78,.18);
    post(0x845a80,.5,.69,-.5,.12,1.10);
    piece('pine',0xb86780,.5,1.43,-.5,.91,.61,.91);
    for(let j=0;j<6;j++){
     const a=j*pi/3,u=.5+Math.sin(a)*.58,v=-.5+Math.cos(a)*.58;
     if(townAnimation){
      const seat=(t,height,offset=0)=>{
       const angle=a+t*.59;
       return [.5+Math.sin(angle)*.58,height+Math.sin(t*2+j)*.07,-.5+Math.cos(angle)*.58+offset]
      };
      animatePart('ball',j%2?0xf4f0d7:0xb6d9d4,t=>[...seat(t,.55),.124,.098,.188]);
      animatePart('ball',0xf2dbc1,t=>[...seat(t,.68,.088),.083,.093,.067])
     }else{
      post(gold,u,.78,v,.026,.95);
      ball(j%2?0xf4f0d7:0xb6d9d4,u,.55,v,.124,.098,.188);
      ball(0xf2dbc1,u,.68,v+.088,.083,.093,.067)
     }
    }
    return 1.75
   }
   if(imported[d.id]){
    piece(d.id,0xffffff,0,0,0,1);
    if(fairHeight)return fairHeight;
    return d.id==='airship'?2.1:d.id==='coaster'?3.42:1.42
   }
   const [w,depth]=d.footprint;
   box(0xd9c095,(w-1)/2,.05,-(depth-1)/2,w-.1,.1,depth-.1);
   for(let j=0;j<3;j++){
    const a=d.id==='airship'?.5:j%2?.84:.12,b=-.38-j*.45;
    post(c,a,.46,b,.063,.81);
    piece('gem',d.id==='lantern'?'#ffdda0':c,a,.93,b,.15,.23,.15)
   }
   if(d.id==='airship')ball(c,.5,1.5,-.82,.48,.48,.85);
   if(d.id==='ferris'){
    post(c,1,.74,-.91,.08,1.48);
    for(let j=0;j<16;j++){
     const a=j*pi/8;
     const u=1+Math.sin(a)*1.08,y=1.43-Math.cos(a)*1.08;
     ball(c,u,y,-.91,.093);
     if(j%2===0)box(0xb97687,u,y,-.91,.21,.15,.21)
    }
    return 2.65
   }
   if(d.id==='coaster'){
    for(let j=0;j<32;j++){
     const a=StarbayRules.coasterTrack(j/32),b=StarbayRules.coasterTrack((j+1)/32);
     const dx=b[0]-a[0],dz=b[2]-a[2];
     box(c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,.16,.07,Math.hypot(dx,dz)*1.1,0,Math.atan2(dx,dz));
     if(j%4===0)post(slate,a[0],a[1]*.5,a[2],.045,a[1])
    }
    return 3.42
   }
   return d.id==='airship'?2:1.2
  }
  if(k==='tram'){
   piece('road',0xd5b994,0,.065,0,.89,.094,.79);
   piece('Arcade',0xffffff,0,.012,0,1);
   piece('GlassRoof',0xffffff,0,.571,-.025,1);
   for(const q of [-1,1])trim('planter',q*.357,.036,.392,.6);
   box(0xc09664,0,.093,.416,.56,.042,.065);
   box(0xb68352,0,.052,.463,.62,.035,.034);
   for(const period of [60,720]){
    const a=-model.s.minute*2*pi/period,r=period===60?.031:.022;
    if(townAnimation)animatePart('box',0x20383a,()=>{
     const t=-model.s.minute*2*pi/period;
     return [-Math.sin(t)*r,.646+Math.cos(t)*r,.38,.009,2*r,.009,t]
    });
    else box(0x20383a,-Math.sin(a)*r,.646+Math.cos(a)*r,.38,.009,2*r,.009,a)
   }
   if(appearance().night)for(const side of [-1,1])ball('#ffce72',side*.233,.55,.23,.046);
   return .846
  }
  if(['hall','home','mill','wood','shop','school','clinic','port','castle'].includes(k))return house(d,1,i);
  if(k==='park'||k==='fountain'||k==='grove'){
   if(k==='park')piece('Bench',0xffffff,0,.049,.39,1,1,1,0,pi);
   for(const a of [-1,1]){tree(.298*a,-.24,a===1?.79:.98,k==='grove');bush(a*.314,.276)}
   if(k==='grove'){tree(0,.063,1.28);ball('#fff3a7',0,.78,.16,.056)}
   else{
    post(cream,0,.078,.055,.238,.133);post(pond,0,.15,.055,.204,.023);
    post(gold,0,.23,.055,.043,.189);post(sand,0,.331,.055,.116,.035);
    for(let j=0;j<5;j++){
     if(townAnimation)animatePart('ball',0xbaf8ff,t=>{
      const f=(t*.85+j/5)%1,a=j*1.256,r=.03+f*.13;
      return [Math.sin(a)*r,.34+Math.sin(f*pi)*.24-f*.18,.055+Math.cos(a)*r,.016,.040,.016]
     });
     else ball('#b5fcfc',Math.sin(j*1.256)*.074,.389,.055+Math.cos(j*1.256)*.074,.021,.094,.021)
    }
   }
   return .82
  }
  if(k==='mine'){
   for(let j=0;j<8;j++){
    const a=Math.sin(j*2.4)*.261,b=Math.cos(j*2.4)*.235;
    piece('rock',j%2?0x717487:0xa0a3a0,a,.138,b,.136,.151,.123);
    if(j%3===0)piece('gem',j===3?0x69d6ec:0xb58bfa,a,.316,b,.124,.28,.107,j*.086)
   }return .61
  }
  if(k==='farm'||k==='glass'){
   for(let j=-2;j<=2;j++){
    box(wood,j*.147,.064,0,.133,.083,.796);
    for(let l=k==='farm'&&imported['Trim_'+d.id]?1:-2;l<=2;l++)ball(k==='glass'?mint:d.id==='pasture'?cream:gold,j*.147,.151,l*.145,.059,.084,.059)
   }
   if(k==='glass'){
    for(const a of [-.36,0,.36])for(const b of [-1,1]){
     box(cream,a,.205,b*.39,.039,.41,.031);
     box(cream,a,.484,b*.205,.035,.037,.472,0,0,.466*b)
    }
    box(mint,0,.58,0,.811,.074,.065)
   }else{
    for(const side of [-1,1])box(cream,side*.421,.16,0,.035,.101,.9)
   }return k==='glass'?.88:.58
  }
  if(k==='wind'){
   post(cream,0,.353,0,.251,.65);piece('pine',c,0,.841,0,.335,.387,.335);
   for(let a=0;a<4;a++){
    const t=a*pi/2+.445;
    if(townAnimation)animatePart('box',wood,time=>{
     const a=t+time*1.8;
     return [Math.cos(a)*.206,.601+Math.sin(a)*.206,.318,.428,.095,.038,a]
    });
    else box(wood,Math.cos(t)*.206,.601+Math.sin(t)*.206,.318,.428,.095,.038,t)
   }
   ball(gold,0,.6,.36,.064);return 1.05
  }
  post(0xcc9c64,0,.1,0,.332,.126);post(cream,0,.177,0,.314,.066);
  post(c,0,.426,0,.221,.5);post(gold,0,.676,0,.283,.069);
  if(k==='water'){
   for(const y of [.725,.94])post(wood,0,y,0,.281,.032);
   for(let j=0;j<6;j++)post(cream,Math.sin(j*pi/3)*.229,.432,Math.cos(j*pi/3)*.229,.021,.454)
  }
  if(k==='tower'){
   for(let j=0;j<8;j++)post(cream,Math.sin(j*pi/4)*.225,.442,Math.cos(j*pi/4)*.225,.023,.389);
   piece('gem',d.id==='sun'?0xffc038:0x44d6ed,0,1.076,0,.261,.397,.261);
   piece('gem','#fff5ad',0,1.008,.142,.092,.172,.105)
  }else{
   post(k==='water'?0x6acde0:cream,0,.83,0,.267,.256);
   piece('pine',c,0,1.061,0,.32,.269,.32);
   if(k==='watch'){
    box(slate,0,.825,.26,.12,.1,.031);
    for(let j=0;j<8;j++){
     const a=j*pi/4;
     box(cream,.25*Math.sin(a),.969,.25*Math.cos(a),.103,.106,.052,0,a)
    }
   }
  }
  return 1.45
 }
 // The ambient carriage uses the same connected road graph as paid journeys.
 function quayLine(){
  const {m,s}=model,R=StarbayRules;
  const stops=[...m.active].filter(i=>['station','tram'].includes(s.lots[i].id))
   .map(i=>R.doors(i,s.lots[i].id).find(j=>m.net.has(j))).filter(i=>i!=null);
  const end=stops.find(i=>i!==stops[0]);
  if(end==null)return;
  const path=StarbayLife.route(m.net,stops[0],end,R);
  if(path.length<2)return;
  origin(0,0);
  const points=path.map(i=>new T.Vector3(x(i),.043+R.streetRise(s,x(i),z(i)),z(i)));
  const curve=new T.CatmullRomCurve3(points,false,'catmullrom',.36);
  const length=curve.getLength(),segments=Math.ceil(length*7);
  const travel=Math.max(3,length*1.17),duration=travel+2.8;
  const p=new T.Vector3(),dir=new T.Vector3();
  function sample(u){
   curve.getPointAt(u,p);curve.getTangentAt(u,dir);
   p.y=.044+R.streetRise(s,p.x,p.z)
  }
  for(let n=0;n<segments;n++){
   sample((n+.5)/segments);
   for(const side of [-1,1])box(0x675447,p.x+dir.z*.082*side,p.y,p.z-dir.x*.082*side,.016,.008,length/segments+.012,0,Math.atan2(dir.x,dir.z))
  }
  let stamp=-1,angle,open,stop;
  function pose(t,lateral=0,along=0,h=0){
   if(stamp!==t){
    stamp=t;
    const phase=t%duration,back=Math.floor(t/duration)%2;
    const f=clamp((phase-1.4)/travel,0,1),u=f*f*(3-2*f);
    stop=phase<1.4?back:1-back;
    open=clamp((Math.abs(phase-duration/2)-travel/2-.06)*2.5,0,1);
    sample(back?1-u:u);angle=Math.atan2(dir.x,dir.z)
   }
   return [p.x+lateral*dir.z+along*dir.x,p.y+h,p.z-lateral*dir.x+along*dir.z]
  }
  animatePart('BayCar',0xffffff,t=>[...pose(t),1,1,1,0,angle]);
  for(const side of [-1,1]){
   for(const leaf of [-1,1])animatePart('box',0x9a3827,t=>{
    pose(t);return [...pose(t,.117*side,leaf*(.024+.047*open),.19),.013,.213,.046,0,angle]
   });
   animatePart('ball',0xffe89a,t=>[...pose(t,0,.275*side,.131),.024,.024,.024])
  }
  // A waiting passenger steps through the opening only while the car is stopped.
  function rider(t,h){
   pose(t);
   const phase=(t+1.4)%duration;
   const f=clamp((phase-.66)/1.45,0,1);
   const progress=stop?f:1-f;
   const visible=phase<2.8&&progress>.30;
   return [...pose(t,.283*progress,h+.005*Math.sin(4*pi*f)),visible?1:0]
  }
  for(const [h,c,r,v] of [[.171,0xf5bc82,.041,.043],[.086,0x217b76,.044,.067]]){
   animatePart('ball',c,t=>{const [x,y,z,k]=rider(t,h);return [x,y,z,r*k,v*k,r*k]})
  }
 }
 // Reserve a clear rectangle including the hull sweep and dock approaches.
 // Re-evaluate on terrain and road edits. Never write a route into the save.
 // The skiff uses the same terrain and camera as the building editor.
 const boat={a:0,b:0,yaw:0,home:-1,marks:[],step:-1};
 function dockBoat(){
  const {s}=model;
  boat.home=-1;
  if(s.islet==null)return;
  const open=i=>StarbayRules.zoneAt(i)===s.islet&&s.terrain[i]==='water'&&!s.lots[i];
  const cell=Array.from({length:144},(_,k)=>s.islet+k%12+N*Math.floor(k/12))
   .filter(i=>open(i)&&near(i).some(open)).sort((a,b)=>dist(a,s.islet+at(1,8))-dist(b,s.islet+at(1,8)))[0];
  if(cell==null)return;
  boat.home=cell;boat.a=x(cell);boat.b=z(cell);boat.yaw=0;
  // Only place buoys in water the skiff can still reach after landscaping.
  const reachable=new Set([cell]);
  for(const i of reachable)for(const j of near(i))if(open(j))reachable.add(j);
  boat.marks=[];
  for(const target of [at(1,5),at(1,1),at(10,1),at(10,9)]){
   const goal=s.islet+target;
   const choices=[...reachable].filter(i=>i!==cell&&!boat.marks.includes(i));
   if(choices.length)boat.marks.push(choices.sort((a,b)=>dist(a,goal)-dist(b,goal))[0])
  }
  origin(0,0);
  animatePart('Skiff',0xffffff,t=>[boat.a,-.115+.013*Math.sin(2*t),boat.b,.91,.91,.91,.02*Math.sin(t),boat.yaw+pi/2]);
  animatePart('ball',0xffb12d,t=>[boat.a,.156+.013*Math.sin(2*t),boat.b,.079,.084,.079]);
  animatePart('gem',gold,t=>{
   const i=boat.marks[boat.step];
   return i==null?[0,-5,0,0,0,0]:[x(i),.22+.04*Math.sin(3*t),z(i),.22,.38,.22,0,t]
  })
 }
 function frameBoat(gl,dt,width,height,reduced,dx,dz){
  const {s}=model;
  const open=(a,b)=>{
   if(a<0||a>N-1||b<0||b>N-1)return false;
   const i=at(Math.round(a),Math.round(b));
   return s.terrain[i]==='water'&&!s.lots[i]
  };
  const f=Math.min(.08,dt)*2.35/Math.max(1,Math.hypot(dx,dz));
  if(dx||dz)boat.yaw=Math.atan2(dx,-dz);
  if(open(boat.a+dx*f,boat.b))boat.a+=dx*f;
  if(open(boat.a,boat.b-dz*f))boat.b-=dz*f;
  goal=null;yaw=0;zoom=.85;cx=boat.a;cz=boat.b;resize(width,height);
  this.frame(gl,dt,width,height,reduced);
  const target=boat.marks[boat.step];
  if(target==null)return '环湾完成 · 自由划船';
  const da=x(target)-boat.a,db=z(target)-boat.b;
  if(Math.hypot(da,db)<.61)boat.step++;
  return '浮标 '+(boat.step>=boat.marks.length?boat.marks.length:boat.step+1)+'/'+boat.marks.length+'　'+'→↘↓↙←↖↑↗'[(Math.round(Math.atan2(db,da)*4/pi)+8)%8]
 }
 function showIslet(){
  const i=model.s.islet;
  goal=null;yaw=0;cx=x(i)+5.5;cz=z(i)+5.5;
  zoom=Math.min(w/13,h/13)/(Math.min(w/6.88,h/6.18));resize(w,h)
 }
 function daySail(mooring){
  lighting.wake.set(-100,-100,0,0);
  const {terrain,lots}=model.s;
  const clear=(a,b)=>{
   for(let dz=-2;dz<=2;dz++)for(let dx=-4;dx<=4;dx++){
    const i=at(a+dx,b+dz);
    if(terrain[i]!=='water'||lots[i]||i===mooring)return false;
    if(Math.abs(dx)===4||Math.abs(dz)===2){
     if(near(i).some(n=>['station','port'].includes(lots[n]?.id)))return false
    }
   }
   return true
  };
  // Search outward from the town hall, keeping the course independent of camera motion.
  const sites=Object.keys(terrain).map(Number).filter(i=>terrain[i]==='water');
  sites.sort((i,j)=>dist(i,hall)-dist(j,hall));
  for(const i of sites){
   const a=x(i),b=z(i);
   if(a<4||a>=N-4||b<2||b>=N-2||!clear(a,b))continue;
   origin(a,b);
   animatePart('DaySail',0xffffff,t=>{
    const u=t*.235+pi,dx=Math.sin(u),dz=Math.cos(u),yaw=Math.atan2(.91*dx,3*dz);
    lighting.wake.set(a+3*dx,b+.91*dz,Math.cos(yaw),-Math.sin(yaw));
    return [3*dx,-.144+.016*Math.sin(1.7*t),.91*dz,.93,.93,.93,.026*Math.cos(t),yaw,.085*Math.sin(t*.82)]
   });
   return
  }
 }
 function seafront(){
  origin((N-1)/2,(N-1)/2);
  for(let j=0;j<7;j++){
   const r=42+j%3*2.1,s=1.36+j%2*.7;
   const angle=t=>j*.8976+t*(.008+.0004*j);
   animatePart('Sloop',0xffffff,t=>{
    const a=angle(t);
    return [r*Math.sin(a),-.14+.026*Math.sin(t*1.56+j),r*Math.cos(a),s,s,s,.052*Math.cos(t+j),a+pi/2]
   });
   for(const side of [-1,1])animatePart('box',0xc4efe0,t=>{
    const a=angle(t)-.028*s;
    return [(r+side*.22*s)*Math.sin(a),-.113+.023*Math.sin(t+j),(r+side*.22*s)*Math.cos(a),.047*s,.009,1.4*s,0,a+pi/2+side*.23]
   })
  }
  origin(x(hall),z(hall));
  for(let j=0;j<5;j++)animatePart('Gull',0xffffff,t=>{
   const a=t*(.132+.004*j)+j*.24,r=4.3+.48*j;
   return [r*Math.sin(a),2.34+.37*Math.cos(a*3+j),r*Math.cos(a)+1,.65,.65,.65,.16*Math.sin(a*3),a+pi/2]
  });
  quayLine()
 }
 function rebuild(){
  positions.clear();details.length=0;const {s,m}=model;
  trophyStars=window.BayPuzzles?.total(s)||0;
  lighting.sculpt();lighting.invalidate();lit.color.setScalar(s.night?2.45:1);
  townAnimation=true;for(const parts of Object.values(effects))parts.length=0;
  const party=StarbayRules.calendar.party(s);
  let chimneys=0,flags=0;
  s.lots.forEach((b,i)=>{
   origin(x(i),z(i),b?.id==='road'?0:b?.rot||0);
   if(!b){if(!m.occupied.has(i))lawn(i);return}
   if(b.id==='road')return road(i,m.net.has(i));
   const d=catalog[b.id];
   if(d.population){positions.set(i,landmark(d,i));return}
   piece('disc',d.group===1?0xba9e76:0x97af60,0,.02,0,.467,1,.461);
   if(d.group!==4)piece('road',0xb49c7d,0,.019,.41,.238,.036,.187);
   if(d.id==='park'||d.id==='grove')blossom(-.29,-.23,1.12);
   const back=d.id==='cafe'?near(i).find(j=>x(j)-x(i)===[0,-1,0,1][b.rot]&&z(j)-z(i)===[-1,0,1,0][b.rot]):null;
   if(d.id==='cafe'&&back!=null&&s.terrain[back]==='water'&&!s.lots[back]){
    // A waterside deck and the back windows above the lake.
    for(let k=-4;k<=4;k++)box(k%2?wood:0xad7543,k*.099,.025,-.46,.095,.049,.32);
    for(const side of [-1,1]){
     post(bark,.38*side,-.092,-.57,.026,.36);
     box(s.night?'#ffdc83':0x406169,.178*side,.222,-.303,.17,.155,.019);
     box(cream,.178*side,.222,-.319,.012,.155,.012);
     box(wood,.178*side,.14,-.328,.199,.026,.046)
    }
   }
   shadow(.06,-.06,.63,.55,.058);
   const h=landmark(d,i);positions.set(i,h);
   if(b.id==='power'&&s.crystalPeak>=32){
    const tier=Math.min(6,Math.floor(Math.log2(s.crystalPeak))-5);
    const crystal=[0xa7e8ff,0x68fff0,0x7fafff,0xba8dff,0xff96db,0xffdd74,0xfff4bf][tier];
    const crown=h+(b.lv===5?.65:b.lv>=3?.38:.2);
    piece('gem',crystal,0,crown,0,.125,.26,.125);
    if(tier)for(let k=0;k<tier+2;k++)animatePart('gem',k%2?gold:crystal,t=>{
     const a=t*1.3+2*pi*k/(tier+2),r=.22+.018*tier;
     return [Math.cos(a)*r,crown+.077*Math.cos(a),Math.sin(a)*r,.05,.09,.05]
    })
   }
   if(d.civic&&s.civic.projects[StarbayRules.civicIds.indexOf(b.id)]){
    post(gold,-.37,.45,.38,.013,.86);
    box(0x246669,-.265,.769,.38,.192,.143,.017);
    piece('gem','#ffe7a2',-.26,.769,.394,.042,.055,.018);
    ball(gold,-.37,.9,.38,.031)
   }
   if(b.id==='hall'&&trophyStars>=15){
    post(gold,.28,h+.06,0,.015,.34);
    ball('#fff6af',.28,h+.29,0,.082);
    for(let k=0;k<5;k++){
     const a=2*pi*k/5;
     piece('gem','#ffca47',.28+.105*Math.sin(a),h+.29+.105*Math.cos(a),0,.06,.112,.044,-a)
    }
   }
   if(b.id!=='cafe'&&m.active.has(i)&&['mill','shop','wood','clinic'].includes(d.style)&&chimneys++<36){
    for(let puff=0;puff<3;puff++)animatePart('ball',0xe1e9e3,t=>{
     const working=producing.has(i);
     const f=(t*.46+puff/3+i*.31)%1,r=(working?.056:.028)+f*(working?.075:.045);
     return [(b.id==='baker'?.245:-.20)+f*.28,(b.id==='baker'?1.01:h-.13)+f*.50,-.14+Math.sin(t*1.7+puff)*.046,r,r*.77,r]
    })
   }
   if(m.active.has(i)&&(b.id==='hall'||b.id==='school'||b.id==='college'||b.id==='station')&&flags++<28){
    const y=(b.id==='station'?h-.20:h-.13);
    post(0xb06e37,-.29,y,.24,.015,.29);
    for(let strip=0;strip<4;strip++)animatePart('box',party?(strip%2?party.trim:party.color):strip%2?0xf1bd5f:0xfb9168,t=>{
     return [-.27+strip*.041,y+.088,.24+Math.sin(t*3+strip*.67+i)*.020,.047,.096,.018,0,Math.cos(t*3+strip*.67+i)*.29]
    })
   }
   if((b.id==='port'||b.id==='station')&&m.active.has(i)){
    const water=near(i).find(n=>s.terrain[n]==='water'&&!s.lots[n]&&near(n).filter(k=>['station','port'].includes(s.lots[k]?.id)).sort((a,b)=>a-b)[0]===i);
    if(water!=null){
     const dx=x(water)-x(i),dz=z(water)-z(i),a=Math.atan2(dx,dz);
     origin(x(i)+dx*.409,z(i)+dz*.409,a*2/pi);
     piece('Jetty',0xffffff,0,0,0,1);
     if(b.id==='port')piece('Winch',0xffffff,0,0,0,1);
     for(const side of [-1,1]){
      post(0x334745,.364*side,.261,.92,.018,.161);
      post(s.night?'#ffce79':cream,.364*side,.367,.92,.047,.097);
      piece('pine',0x354654,.364*side,.449,.92,.074,.08,.074)
     }
     const away=at(x(water)+dx,z(water)+dz);
     if(s.terrain[away]==='water'&&!s.lots[away]&&near(water).includes(away)){
      animatePart('Skiff',0xffffff,t=>[.07*Math.sin(t*.49+i),-.119+.024*Math.sin(1.7*t+i),1.38+.035*Math.cos(t),.92,.92,.92,.05*Math.sin(t+i),1.42]);
     }
     origin(x(i),z(i),b.rot)
    }
   }
   if(!m.active.has(i)||m.details[i]?.happy<70){
    piece('NoticeBall','#d94d2a',0,h+.14,0,.126);
    for(const dir of [-1,1]){
     piece('NoticeBox','#fff7cd',0,h+.174,.122*dir,.038,.092,.018);
     piece('NoticeBall','#fff7cd',0,h+.09,.122*dir,.02)
    }
   }
  });
  const mooring=Object.keys(s.terrain).map(Number).find(i=>StarbayRules.zoneAt(i)!==s.islet&&s.terrain[i]==='water'&&!s.lots[i]&&near(i).some(n=>s.terrain[n]==='water'&&s.lots[n]?.id==='road')&&near(i).every(n=>s.terrain[n]==='water'));
  if(mooring!=null){
   origin(x(mooring),z(mooring));
   animatePart('Skiff',0xffffff,t=>[0,-.12+Math.sin(t*1.7)*.022,.06*Math.cos(t),.94,.94,.94,.052*Math.sin(t),-.43])
  }
  dockBoat();daySail(mooring);seafront();
  townAnimation=false;blockers.clear();flush('town');buildEffects();mark(selected,editing,layer,preview)
 }
 let selected=-1,editing=false,layer='',preview=null;
 function mark(index,mode,overlay='',spec=null){
  preview=spec;
  selected=index;editing=mode;layer=overlay;
  const {m,s}=model;
  if(mode||overlay)for(let i=0;i<N*N;i++){
   origin(x(i),z(i));const lot=s.lots[i];
   if(mode&&!m.occupied.has(i)){
    for(let n of [-.477,.477]){
     box(0xeefcb2,n,.028,0,.018,.012,.954);box(0xeefcb2,0,.028,n,.954,.012,.018)
    }
    if(near(i).some(j=>m.net.has(j)&&j!==hall)){
     box('#fff3bc',0,.035,0,.17,.017,.037);box('#fff3bc',0,.035,0,.037,.017,.17)
    }
   }
   if(overlay){
    let c;
    if(overlay==='safety'&&model.guard?.scores[i]){
     const guard=model.guard,score=guard.scores[i].score;
     c=(guard.preview||guard.state.route).includes(i)?'#72ceff':guard.trail?.has(i)?'#bda1ff':score>=80?'#65ffbe':score>=65?'#ffce4f':'#ff694a';
     origin(x(i),z(i),0,StarbayRules.streetRise(s,x(i),z(i)))
    }
    if(overlay==='roads'&&lot)c=m.active.has(i)?'#65ffbe':'#ff6d51';
    if(overlay==='mood'&&m.details[i])c=m.details[i].happy>=90?'#6dffb4':m.details[i].happy>=70?'#ffce4f':'#ff6d51';
    if(overlay==='zone'&&selected>=0){
     const d=StarbayRules.facility(s.lots[selected]);
     if(dist(i,selected)<=(d?.noise?2:d?.green?3:d.radius||4))c=d?.noise?'#ff8559':'#7ffad3'
    }
    if(c)for(let n of [-.458,.458]){
     box(c,n,.075,0,.053,.023,.948);box(c,0,.075,n,.951,.023,.053)
    }
   }
  }
  if(index>=0){
   const lot=spec||s.lots[index],rotation=lot?.rot||0;
   const blocked=spec&&model.validate(index,spec.id,spec.src,rotation);
   const edge=blocked?'#e65141':'#ff962d';
   for(const cell of footprint(index,lot?.id,rotation)){
    if(cell<0)continue;
    origin(x(cell),z(cell));
    for(let n of [-.46,.46]){
     box(edge,n,.093,0,.083,.06,.989);box(edge,0,.093,n,.989,.06,.083)
    }
   }
   origin(x(index),z(index),rotation);
   let high=positions.get(index)||.237;
   if(spec&&!blocked){
    if(spec.id==='road')road(index,true);
    else high=landmark(catalog[spec.id],index,spec.src)
   }
   piece('pine','#ec8135',0,high+.18,0,.164,.217,.164,0,0,pi);box('#fff6bc',0,high+.33,0,.168,.075,.168)
  }
  flush('markers')
 }
 // The viewer shares geometry and the WebGL context, but owns its lights,
 // instance buffers and preview settings. No writes to the live city.
 let exhibit=null,buildingPreview=null;
 const appearance=()=>buildingPreview||model.s;
 function closeExhibit(){
  if(!exhibit)return;
  clear('exhibit');
  for(const mat of exhibit.paints)mat.dispose();
  exhibit=null
 }
 function showExhibit(options,stage){
  closeExhibit();
  const {id,night,season,level,clay}=options,d=catalog[id];
  const display=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,80);
  display.background=new T.Color(night?0x20334d:0xcce4dd);
  const fill=new T.HemisphereLight(night?0xb2c9ff:0xfff8e4,night?0x947098:0xd5ba97,night?1.16:1.83);
  const key=new T.DirectionalLight(night?0xa6baff:0xffedcc,night?1.45:2.06);
  key.position.set(-4,7,4);display.add(fill,key);
  const rim=new T.DirectionalLight(night?0x90ddff:0xfff4d9,1.32);
  rim.position.set(3,4,-6);display.add(rim);
  const oldSeed=seed;
  seed=815;buildingPreview=options;
  const [cols,rows]=d?.footprint||[1,1],water=id==='bridge';
  const radius=water?1.73:Math.hypot(cols,rows)*(d?.population?.535:.85);
  try{
   origin(0,0);
   post(0x305d58,0,-.137,0,radius*.958,.11);
   post(0xe3ae61,0,-.088,0,radius*.986,.029);
   post(water?0x53b4c9:[0x9fc66c,0x82b760,0xd89f52,0xe7eff0][season],0,-.045,0,radius,.074);
   if(water){
    for(let j=-1;j<=1;j++){
     origin(j,0);
     bridge(12+j,[11+j,13+j],true,{across:true,rise:t=>.24*Math.cos((j+t)*pi/3)})
    }
   }else{
    shadow(0,0,radius*.88,radius*.77,.001);
    origin((1-cols)/2,(rows-1)/2);
    if(id==='blossom'||id==='willow')(id==='blossom'?blossom:willow)(0,0,1.16);
    else if(id==='home')cottage(d,2,level);
    else if(id==='road'){
     if(imported.Trim_rose)piece('Trim_rose',0xffffff,0,.047,0,1,1,.16,0,0,-pi/2);
     for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++)box((i+j)%2?0xa79585:0xb3a697,i*.172,.018,j*.155,.166,.048,.149)
    }
    else landmark(d,-1);
    if(!d||id==='home'||id==='clock'||id==='flour'){
     for(const side of [-1,1]){
      bush(.5*side,-.17,.104);
      if(season!==3)flowers(side*.38,.29)
     }
    }
   }
   flush('exhibit')
  }finally{buildingPreview=null;seed=oldSeed;origin(0,0)}
  const plain=new T.MeshLambertMaterial({color:clay?0xffedd6:0xffffff,side:T.DoubleSide});
  const colored=plain.clone();colored.vertexColors=true;
  const leaves=plain.clone();leaves.map=sprayMap;leaves.alphaTest=.38;
  const bounds=new T.Box3();
  let triangles=0,sails;
  for(const mesh of layers.exhibit){
   display.add(mesh);
   if(mesh.material!==shadeMat){
    if(clay)mesh.instanceColor=null;
    if(mesh.material===spray)mesh.material=leaves;
    else if(clay||mesh.material!==lit)mesh.material=!clay&&mesh.geometry.attributes.color?colored:plain
   }
   if(mesh.geometry===shapes.MillSails)sails=mesh;
   bounds.expandByObject(mesh);
   triangles+=(mesh.geometry.index||mesh.geometry.attributes.position).count/3*mesh.count
  }
  const center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
  const span=Math.max(size.x,size.z,size.y*1.15);
  let time=0;
  exhibit={paints:[plain,colored,leaves],frame(gl,dt,width,height,reduced){
   if(!reduced)time+=dt;
   animateDisplay('exhibit',time);
   if(sails&&!reduced){
    temp.position.set(0,.873,.49);temp.scale.setScalar(.93);temp.rotation.set(0,0,time*.61);temp.updateMatrix();
    sails.setMatrixAt(0,temp.matrix);sails.instanceMatrix.needsUpdate=true
   }
   const {yaw,tilt,zoom}=options,rect=stage.getBoundingClientRect();
   const unit=span*1.13/Math.max(1,Math.min(rect.width,rect.height-44))/zoom;
   const x0=rect.left+rect.width/2,y0=rect.top+rect.height/2-18;
   cam.left=-x0*unit;cam.right=(width-x0)*unit;cam.top=y0*unit;cam.bottom=(y0-height)*unit;cam.updateProjectionMatrix();
   cam.position.setFromSphericalCoords(24,pi/2-tilt,yaw).add(center);cam.lookAt(center);
   gl.render(display,cam)
  }};
  return {triangles,draws:layers.exhibit.length}
 }
 // Render the whole catalogue in one offscreen pass, using the city models.
 let renderer;
 function thumbnails(){
  if(window.starbayArt)return window.starbayArt;
  const gl=renderer;if(!gl)return {};
  const screen=new T.Scene(),unit=160,half=Math.ceil(Math.sqrt(Object.keys(catalog).length)),width=half*unit,span=2.42;
  const light=sky.clone();light.color.setHex(0xfff8e4);light.intensity=2.02;
  const lamp=sun.clone();lamp.castShadow=false;lamp.position.set(-9,19,8);lamp.intensity=2.14;lamp.color.setHex(0xffeed1);
  screen.add(light,lamp);
  const dir=new T.Vector3(5,5,8).normalize(),right=new T.Vector3().crossVectors(new T.Vector3(0,1,0),dir).normalize();
  const up=new T.Vector3().crossVectors(dir,right);
  const spanHalf=half*span/2,cam=new T.OrthographicCamera(-spanHalf,spanHalf,spanHalf,-spanHalf,.1,65);
  cam.position.copy(dir).multiplyScalar(32);cam.lookAt(0,0,0);
  const all=Object.values(catalog);
  for(const [i,d] of all.entries()){
   const v=right.clone().multiplyScalar((i%half-(half-1)/2)*span).addScaledVector(up,((half-1)/2-Math.floor(i/half))*span);
   v.y-=d.civic?.73:d.id==='road'?.045:['tower','hall','castle','school'].includes(d.style)?.66:.433;
   origin(v.x,v.z,0,v.y);
   if(d.id==='road'){if(imported.Trim_rose)piece('Trim_rose',0xffffff,0,.103,0,1,1,.16,0,0,-pi/2);box(0xdebd82,0,0,0,1.18,.12,.81);box(0xa68d78,0,.062,0,1.18,.036,.559);for(let j=-1;j<=1;j++)box(cream,j*.4,.09,0,.21,.01,.046)}
   else if(d.footprint){
    const scale=({eiffel:.32,bigBen:.34,pisaTower:.56,triumph:.53,temple:.38,drop:.397,carousel:.53,ferris:.49,coaster:.43})[d.id]||.56;
    origin(v.x,v.z,0,v.y-.23);
    place.matrix.scale(new T.Vector3(scale,scale,scale));
    place.matrix.multiply(new T.Matrix4().makeTranslation((1-d.footprint[0])/2,0,(d.footprint[1]-1)/2));
    landmark(d,-1)

   }else{box(d.group===4?0x8cc666:0xaccc6d,0,.015,0,1,.092,1);landmark(d,-1)}
  }
  flush('thumb');for(const mesh of layers.thumb)screen.add(mesh);
  const target=new T.WebGLRenderTarget(width,width),prev=gl.getRenderTarget();
  const pixels=new Uint8Array(width*width*4),oldColor=gl.getClearColor(new T.Color()),alpha=gl.getClearAlpha();
  try{
   target.texture.colorSpace=T.SRGBColorSpace;gl.setRenderTarget(target);gl.setClearColor(0,0);
   gl.render(screen,cam);gl.readRenderTargetPixels(target,0,0,width,width,pixels)
  }finally{
   gl.setRenderTarget(prev);gl.setClearColor(oldColor,alpha);target.dispose();clear('thumb')
  }
  const canvas=document.createElement('canvas');canvas.width=canvas.height=unit;
  const pen=canvas.getContext('2d'),image=pen.createImageData(unit,unit),art={};
  all.forEach((d,i)=>{
   for(let k=0;k<unit;k++){
    const start=((width-1-Math.floor(i/half)*unit-k)*width+(i%half)*unit)*4;
    image.data.set(pixels.subarray(start,start+unit*4),k*unit*4)
   }
   pen.putImageData(image,0,0);art[d.id]=canvas.toDataURL()
  });
  return window.starbayArt=art
 }
 const civicPeople=createCivicPeople(scene,model);
 const people=createStarbayPeople(scene,model,shapes,shadeMat,courierLook);
 let watch=-1,savedView=null,first=false,pause=false,lookYaw=0,pitch=0,ride=null,wide=false;
 function follow(i){
  goal=null;
  if(i<0){
   if(savedView)({cx,cz,zoom,yaw}=savedView);
   savedView=null
  }else{
   if(!people.greet(i,yaw))return false;
   if(watch<0)savedView={cx,cz,zoom,yaw};
   zoom=5.4
  }
  watch=i;first=pause=wide=false;lookYaw=pitch=0;if(i<0)revealStreet();clearTimeout(timer);touches.clear();resize(w,h);return true
 }
 let photograph=false,flyover=null,goal=null;
 // An elevated orbit follows a closed curve between connected landmarks.
 // It never changes the map camera or the player's walking position.
 function cinema(enabled){
  flyover=null;
  if(!enabled)return;
  goal=null;
  const targets=[hall];
  for(const i of model.m.active){
   if(!['port','tram','ferris','power','cafe','castle','coaster','eiffel','library','park'].includes(model.s.lots[i]?.id))continue;
   if(targets.every(k=>dist(i,k)>2))targets.push(i);
   if(targets.length===8)break
  }
  const stops=[hall];targets.shift();
  while(targets.length){
   const prev=stops.at(-1);
   targets.sort((a,b)=>dist(prev,a)-dist(prev,b));
   stops.push(targets.shift())
  }
  const points=stops.map(i=>new T.Vector3(x(i),Math.max(.46,(positions.get(i)||1)*.44),z(i)));
  if(points.length===1)points.push(new T.Vector3(centerX,.51,centerZ+1));
  const path=new T.CatmullRomCurve3(points,true);
  flyover={path,seconds:Math.max(34,path.getLength()*2.8),elapsed:0,target:new T.Vector3()}
 }
 function panorama(dt){
  const f=flyover,t=f.elapsed+=dt,a=.24+t*.092;
  f.path.getPointAt((t/f.seconds)%1,f.target);
  const {x,y,z}=f.target,r=4.12+.74*Math.sin(t*.21),height=2.48+.64*Math.cos(t*.275);
  const u=x+r*Math.sin(a),v=z+r*Math.cos(a);
  // Avoid swinging through landmarks at the top of a turn.
  let clearance=0;
  for(const [i,h] of positions)if(h>1.7){
   const d=Math.hypot(i%N-u,Math.floor(i/N)-v);
   clearance=Math.max(clearance,(h+.64)*(1-T.MathUtils.smoothstep(d,2.6,5.6)))
  }
  eye.position.set(u,Math.max(height+y,clearance),v);
  eye.aspect=w/h;eye.fov=w<h?57:43;eye.lookAt(x,y,z);
  eye.updateProjectionMatrix();eye.updateMatrixWorld()
 }
 function ease(factor,angle=0){
  if(watch>=0||walker||ride||editing)return adjust(factor,angle);
  goal={zoom:clamp((goal?.zoom??zoom)*factor,.135,2.02),yaw:(goal?.yaw??yaw)+angle}
 }
 function settleCamera(dt,reduced){
  if(!goal)return;
  const k=reduced?1:1-Math.exp(-16*dt);
  yaw+=(goal.yaw-yaw)*k;zoom+=(goal.zoom-zoom)*k;
  if(Math.abs(yaw-goal.yaw)+Math.abs(zoom-goal.zoom)<.0005){
   yaw=goal.yaw;zoom=goal.zoom;goal=null
  }
  resize(w,h)
 }
 let w=0,h=0,px=65,yaw=.63,zoom=1,cx=centerX,cz=centerZ;
 let st;
 const v=new T.Vector3(),touches=new Map();
 const ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0),ndc=new T.Vector2(),groundHit=new T.Vector3();
 function resize(width,height){
  const tilt=photograph?.49:watch<0?.819:.52,ct=Math.cos(tilt),targetY=watch<0?0:.22+StarbayRules.streetRise(model.s,cx,cz);
  st=Math.sin(tilt);
  w=width;h=height;px=Math.min(w/6.88,h/6.18)*zoom;
  Object.assign(camera,{left:-w/(2*px),right:w/(2*px),top:h/(2*px),bottom:-h/(2*px)});
  camera.position.set(cx+Math.sin(yaw)*ct*57,targetY+st*57,cz+Math.cos(yaw)*ct*57);
  camera.lookAt(cx,targetY,cz);camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 function screen(a,b,c,cam=camera){
  v.set(a,b,c).project(cam);
  return [(v.x+1)*w/2,(1-v.y)*h/2,v.z]
 }
 function project(i,high=0){return screen(x(i),high,z(i))}
 function roof(i){
  const lot=model.s.lots[i],end=catalog[lot.id].footprint?footprint(i,lot.id,lot.rot).at(-1):i;
  return screen((x(i)+x(end))/2,(positions.get(i)||.6)+.12,(z(i)+z(end))/2)
 }
 function setEye(pos,direction,tilt,roll=0,boost=0){
  eye.position.set(...pos);eye.aspect=w/Math.max(h,1);
  eye.fov=(wide?84:w<h?79:72)+boost*15;
  eye.lookAt(pos[0]+Math.sin(direction)*Math.cos(tilt),pos[1]+Math.sin(tilt),pos[2]+Math.cos(direction)*Math.cos(tilt));
  if(roll)eye.rotateZ(roll);
  eye.updateProjectionMatrix();eye.updateMatrixWorld()
 }
 function point(a,b){
  const dx=(a-w/2)/px,dz=(b-h/2)/(st*px);
  return [cx+dx*Math.cos(yaw)+dz*Math.sin(yaw),cz-dx*Math.sin(yaw)+dz*Math.cos(yaw)]
 }
 function hit(a,b,groundOnly=false){
  if(!groundOnly){
   let best=-1,score=.442;
   for(const [i,k] of positions){
    const [u,v]=project(i,Math.min(k*.38,.544)),d=Math.hypot(a-u,(b-v)*1.05)/px;
    if(d<score){score=d;best=i}
   }
   if(best!==-1)return best
  }
  ray.setFromCamera(ndc.set(a/w*2-1,1-b/h*2),camera);
  if(!ray.ray.intersectPlane(ground,groundHit))return -1;
  const u=Math.round(groundHit.x),v=Math.round(groundHit.z);
  if(u<0||u>=N||v<0||v>=N)return -1;
  const cell=at(u,v);
  return groundOnly?cell:model.m.occupied.get(cell)??cell
 }
 function move(dx,dz){cx=clamp(cx+dx,0,N-1);cz=clamp(cz+dz,0,N-1);resize(w,h)}
 function focus(i,id=model.s.lots[i]?.id,rot=model.s.lots[i]?.rot||0){
  goal=null;cx=i<0?centerX:x(i);cz=i<0?centerZ:z(i);
  if(catalog[id]?.population){
   const cells=footprint(i,id,rot);
   cx=(cx+x(cells.at(-1)))/2;cz=(cz+z(cells.at(-1)))/2;
   const high=id==='eiffel'||id==='bigBen';
   zoom=Math.min(zoom,high?.69:.91);
   cx-=Math.sin(yaw)*(high?1.2:.65);cz-=Math.cos(yaw)*(high?1.2:.65)
  }
  if(i<0){zoom=1;yaw=.63}resize(w,h)
 }
 function overview(){
  goal=null;cx=cz=(N-1)/2;yaw=.63;zoom=Math.min(3.85,5.3*w/h)/N;resize(w,h)
 }
 function adjust(factor,angle=0){
  goal=null;
  if(first||ride||walker){lookYaw-=angle;if(factor!==1)wide=factor<1;return}
  zoom=clamp(zoom*factor,watch<0?.135:2,watch<0?2.02:6);yaw+=angle;resize(w,h)}
 let drag=false,timer=0,walker=null;
 function enterWalk(nearby,heading){
  const spawn=nearby??(near(hall).find(i=>model.s.lots[i]?.id==='road')??near(hall).find(i=>!model.m.occupied.has(i))??
   model.s.lots.findIndex((b,i)=>b?.id==='road'||!model.m.occupied.has(i)));
  if(spawn<0)return false;
  walker={x:x(spawn),z:z(spawn)};lookYaw=heading??Math.atan2(x(spawn)-x(hall),z(spawn)-z(hall));pitch=0;
  clearTimeout(timer);touches.clear();return true
 }
 function walkable(px,pz){
  for(const dx of [-.15,.15])for(const dz of [-.15,.15]){
   const a=Math.round(px+dx),b=Math.round(pz+dz);
   if(a<0||a>=N||b<0||b>=N)return false;
   const lot=model.s.lots[model.m.occupied.get(at(a,b))];
   if(lot&&!lot.end&&['eiffel','triumph'].includes(lot.id)){
    const anchor=model.m.occupied.get(at(a,b)),angle=lot.rot*pi/2;
    const u=(px+dx-x(anchor))*Math.cos(angle)-(pz+dz-z(anchor))*Math.sin(angle);
    const v=(px+dx-x(anchor))*Math.sin(angle)+(pz+dz-z(anchor))*Math.cos(angle);
    if(lot.id==='eiffel'?Math.abs(u-1.5)<.69||Math.abs(v+1.5)<.69:Math.abs(u-1)<.52)continue
   }
   if(lot?lot.id!=='road':['hill','water'].includes(model.s.terrain[at(a,b)]))return false
  }
  return true
 }
 function walk(dt,side,forward,run){
  if(!walker||ride||!dt||!side&&!forward)return;
  const speed=(run?2.65:1.55)*Math.min(dt,.045)/Math.max(1,Math.hypot(side,forward));
  const dx=(Math.sin(lookYaw)*forward-Math.cos(lookYaw)*side)*speed;
  const dz=(Math.cos(lookYaw)*forward+Math.sin(lookYaw)*side)*speed;
  if(walkable(walker.x+dx,walker.z))walker.x+=dx;
  if(walkable(walker.x,walker.z+dz))walker.z+=dz
 }
 function rainGround(px,pz){
  const a=Math.round(px),b=Math.round(pz);
  if(a<0||a>=N||b<0||b>=N)return -.206;
  const i=at(a,b),anchor=model.m.occupied.get(i),lot=model.s.lots[anchor];
  if(!lot)return model.s.terrain[i]==='water'?-.112:model.s.terrain[i]==='hill'?.25:.027;
  if(lot.id==='road')return .045+StarbayRules.streetRise(model.s,px,pz);
  const edge=Math.max(Math.abs(px-a),Math.abs(pz-b));
  return edge<.37?Math.max(.15,(positions.get(anchor)||.6)*.70):.049
 }
 function demoRide(type){
  clear('demo');
  if(!type)return;
  const [a,b]=StarbayRules.testPier;
  origin(a,b);const d=catalog[type],[w,l]=d.footprint;
  box(0xd9c095,(w-1)/2,.017,-(l-1)/2,w+.43,.1,l+.43);
  landmark(d,-1);flush('demo')
 }
 function ruinRoom(open,progress){
  clear('ruinRoom');
  if(open===undefined){this.ride(null);return}
  origin(-12,32);
  box(0x3c4a62,0,.09,0,3.8,.18,5.0);
  box(0x333f55,0,1.82,0,3.9,.27,5.1);
  box(0x44526b,0,.99,2.45,3.8,1.8,.19);
  for(const side of [-1,1]){
   box(0x3b465d,side*1.83,.96,0,.20,1.76,5.0);
   for(let j=0;j<4;j++){
    const z=-1.8+j*1.22;
    post(0x576783,side*1.52,.90,z,.105,1.48);
    piece('gem','#afccfc',side*1.51,1.35,z,.086,.16,.086)
   }
  }
  for(let j=0;j<8;j++)for(let k=-2;k<=2;k++)box((j+k)%2?0x576883:0x62718b,k*.63,.19,-2.1+j*.60,.60,.026,.57);
  const order=[1,0,2];
  for(let j=0;j<3;j++){
   const x=(j-1)*.77,lit=open||order.indexOf(j)<progress;
   post(0x6f7593,x,.44,1.83,.16,.46);
   piece('gem',lit?['#e0cdfc','#72efdd','#ffc775'][j]:0x867fa2,x,.81,1.83,.19,.35,.17)
  }
  if(open)piece('gem','#dbeafe',0,1.36,2.19,.19,.42,.17);
  flush('ruinRoom');
  this.ride({pos:[-12,1.17,30.10],yaw:0,pitch:-.07})
 }
 const roadCursor=new T.Group(),cursorPaint=new T.MeshBasicMaterial({color:0x9defdf});
 for(const n of [-.45,.45]){
  const side=new T.Mesh(shapes.box,cursorPaint),cap=new T.Mesh(shapes.box,cursorPaint);
  side.position.set(n,0,0);side.scale.set(.022,.024,.89);
  cap.position.set(0,0,n);cap.scale.set(.89,.024,.022);
  roadCursor.add(side,cap)
 }
 roadCursor.visible=false;scene.add(roadCursor);
 function showRoadCursor(e){
  const i=roadInput?.enabled()&&!e.altKey&&e.pointerType==='mouse'&&!stroke?hit(e.clientX,e.clientY,true):-1;
  roadCursor.visible=i>=0;
  if(i<0)return;
  roadCursor.position.set(x(i),.085,z(i));
  cursorPaint.color.setHex(model.roadDraft([i]).error?0xf7c675:0x9defdf)
 }
 let stroke=null,lastBuildTap=null;
 function tapCell(e,ground){
  const i=hit(e.clientX,e.clientY,ground);
  const canBuild=i>=0&&(roadInput?.enabled()||roadInput?.quickHome?.())&&!e.altKey;
  const twice=canBuild&&lastBuildTap?.i===i&&lastBuildTap.type===e.pointerType&&e.timeStamp-lastBuildTap.time<=400;
  lastBuildTap=canBuild&&!twice?{i,type:e.pointerType,time:e.timeStamp}:null;
  pick(i,twice)
 }
 function cancelRoadStroke(notify=false,keepTap=false){
  if(!keepTap)lastBuildTap=null;
  if(!stroke)return;
  const id=stroke.pointer;
  stroke=null;touches.delete(id);clear('roadDraft');
  if(field.hasPointerCapture(id))field.releasePointerCapture(id);
  if(notify)roadInput.finish(null)
 }
 function extendRoadStroke(e){
  const i=hit(e.clientX,e.clientY,true);
  if(i<0||i===stroke.last)return;
  for(const tile of StarbayRules.roadLine(stroke.last,i))stroke.path.add(tile);
  stroke.last=i;
  const draft=roadInput.preview(stroke.path);
  for(const tile of draft.cells.concat(draft.blocked)){
   origin(x(tile),z(tile));
   const blocked=draft.blocked.includes(tile),color=blocked?'#f47966':draft.error?'#f5c681':'#62d8bd';
   box(color,0,.077,0,.91,.062,.91);
   for(const n of [-.408,.408]){
    box('#fff7d8',n,.110,0,.018,.012,.82);box('#fff7d8',0,.110,n,.82,.012,.018)
   }
  }
  flush('roadDraft')
 }
 const abort=new AbortController(),on=(k,fn)=>field.addEventListener(k,fn,{signal:abort.signal});
 function pair(){
  const [a,b]=[...touches.values()];return [Math.hypot(a.x-b.x,a.y-b.y),Math.atan2(a.y-b.y,a.x-b.x)]
 }
 on('pointerdown',e=>{
  if(e.button!==0||!w||flyover)return;
  field.setPointerCapture(e.pointerId);clearTimeout(timer);
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY});
  drag=touches.size>1;if(drag)lastBuildTap=null;
  if(e.pointerType==='mouse'&&!e.altKey&&touches.size===1&&roadInput?.enabled()){
   const i=hit(e.clientX,e.clientY,true);
   if(i>=0){roadCursor.visible=false;stroke={pointer:e.pointerId,last:i,path:new Set([i]),begun:false}}
  }
  if(!photograph&&!room.active&&watch<0&&!ride&&!walker&&!drag&&!editing)timer=setTimeout(()=>{drag=true;hold(hit(e.clientX,e.clientY))},550)
 });
 on('pointermove',e=>{
  const p=touches.get(e.pointerId);if(!p){showRoadCursor(e);return}
  if(!drag&&Math.hypot(e.clientX-p.ox,e.clientY-p.oy)<6)return;
  drag=true;lastBuildTap=null;clearTimeout(timer);
  if(stroke?.pointer===e.pointerId){
   if(!roadInput.enabled()){cancelRoadStroke();return}
   stroke.begun=true;extendRoadStroke(e);return
  }
  if(room.active){
   room.look((p.x-e.clientX)*.006,(p.y-e.clientY)*.006);p.x=e.clientX;p.y=e.clientY;return
  }
  if(touches.size===1){
   if(first||ride||walker){
    lookYaw+= (p.x-e.clientX)*.008;pitch=clamp(pitch+(e.clientY-p.y)*.007,-.85,1.25);
    p.x=e.clientX;p.y=e.clientY;return
   }
   if(watch>=0){adjust(1,(p.x-e.clientX)*.012);p.x=e.clientX;p.y=e.clientY;return}
   const [a,b]=point(p.x,p.y),[c,d]=point(e.clientX,e.clientY);move(a-c,b-d);p.x=e.clientX;p.y=e.clientY
  }else{
   const [d,a]=pair();p.x=e.clientX;p.y=e.clientY;
   const [next,angle]=pair();if(d>12&&next>12)adjust(next/d,angle-a)
  }
 });
 function release(e){
  if(stroke?.pointer===e.pointerId){
   const commit=e.type==='pointerup'&&stroke.begun&&roadInput.enabled();
   if(commit)extendRoadStroke(e);
   const {path,begun}=stroke;
   cancelRoadStroke(false,!begun&&e.type==='pointerup');
   if(commit)roadInput.finish(path);
   else if(e.type==='pointerup'&&!begun&&roadInput.enabled())tapCell(e,true);
   else if(begun&&roadInput.enabled())roadInput.finish(null);
   return
  }
  if(!touches.delete(e.pointerId))return;
  if(e.type!=='pointerup')lastBuildTap=null;
  clearTimeout(timer);if(!photograph&&!room.active&&watch<0&&!ride&&!walker&&!drag&&e.type==='pointerup')tapCell(e,editing)
 }
 for(const k of ['pointerup','pointercancel','lostpointercapture'])on(k,release);
 window.addEventListener('blur',()=>cancelRoadStroke(true),{signal:abort.signal});
 on('pointerleave',()=>{roadCursor.visible=false});
 on('contextmenu',e=>e.preventDefault());
 on('wheel',e=>{e.preventDefault();if(!room.active&&!flyover)ease(Math.exp(-e.deltaY*.0015))});
 coast();rebuild();resize(innerWidth,innerHeight);
 return {hostScreen(id){
  const p=civicPeople.position(id);
  return p?screen(p.x,p.y+.53,p.z):null
 },boat,frameBoat,showIslet,room,lighting,harborGeometry(key){if(!shapes[key])streetShape(key);return shapes[key]},showExhibit,closeExhibit,actors:people.actors,turnOutfit:people.turn,tryOn:people.tryOn,cancelRoadStroke,follow,rebuild,mark,focus,adjust,ease,cinema,overview,project,roof,thumbnails,
  photograph(value){photograph=value;resize(w,h)},
  lead:people.lead,lookUp(){pitch=.47},enterWalk,walk,demoRide,ruinRoom,get walker(){return walker},
  leaveWalk(){walker=null;lookYaw=pitch=0;clearTimeout(timer);touches.clear()},
  walkingTarget(){
   if(!walker)return null;
   const distance=(x,z)=>Math.hypot(x-walker.x,z-walker.z);
   const a=people.actors.filter(a=>a.from>=0&&distance(a.root.position.x,a.root.position.z)<.95)
    .sort((a,b)=>distance(a.root.position.x,a.root.position.z)-distance(b.root.position.x,b.root.position.z))[0];
   const lot=[...model.m.active].find(i=>{
    const b=model.s.lots[i];return catalog[b.id].reward&&StarbayRules.doors(i,b.id,b.rot).some(j=>distance(x(j),z(j))<.83)
   });
   let building,best=1.68;
   const col=Math.round(walker.x),row=Math.round(walker.z);
   for(let a=col-1;a<=col+1;a++)for(let b=row-1;b<=row+1;b++){
    if(a<0||b<0||a>=N||b>=N)continue;
    const i=at(a,b),site=model.s.lots[i];
    if(!site||site.id==='road')continue;
    const dx=a-walker.x,dz=b-walker.z,r=distance(a,b);
    const score=r-.32*(dx*Math.sin(lookYaw)+dz*Math.cos(lookYaw));
    if(r<1.33&&score<best){building=i;best=score}
   }
   // Multi-tile landmarks can be approached anywhere along their frontage.
   for(let a=col-2;a<=col+2;a++)for(let b=row-2;b<=row+2;b++){
    if(a<0||b<0||a>=N||b>=N)continue;
    const i=model.m.occupied.get(at(a,b)),site=model.s.lots[i];
    if(!site||site.end||!catalog[site.id].population)continue;
    const facing=(a-walker.x)*Math.sin(lookYaw)+(b-walker.z)*Math.cos(lookYaw);
    const score=distance(a,b)-.51*facing;
    if(score<best){building=i;best=score}
   }
   const ruin=distance(x(StarbayRules.ruinGate),z(StarbayRules.ruinGate))<1.15;
   return {a,lot,building,ruin}
  },
  first(value){
   first=value;lookYaw=pitch=0;wide=false;
   const a=people.actors[watch];
   if(!value||!a||a.from<0)return;
   const directions=near(a.from).filter(i=>i!==hall&&model.m.net.has(i));
   if(!directions.length)return;
   const next=a.to!==a.from?a.to:directions.find(i=>{
    const onward=i+i-a.from;
    return near(i).includes(onward)&&onward!==hall&&model.m.net.has(onward)
   })??directions[0];
   a.face=Math.atan2(x(next)-x(a.from),z(next)-z(a.from))
  },
  pause(value){pause=value},
  ride(value){
   if(!!ride!==!!value){
    if(value&&walker)walker.heading=[lookYaw,pitch];
    if(!value&&walker?.heading){[lookYaw,pitch]=walker.heading;delete walker.heading}
    else lookYaw=pitch=0;
    wide=false
   }
   ride=value;
   rideRing.visible=!!value?.ring;
   if(value?.ring){
    rideRing.position.set(...value.ring);
    rideRing.rotation.y=value.yaw;
    rideRing.material.color.setHex(value.color||0xffdd88)
   }
  },
  actorScreen(actor){const p=actor.root.position;return screen(p.x,p.y+actor.root.scale.x*2.2,p.z)},
  rideScreen(p){return screen(...p,eye)},
  frame(gl,dt,width,height,reduced){
  if(people.portrait(gl,dt,width,height,reduced,watch))return;
  if(exhibit)return exhibit.frame(gl,dt,width,height,reduced);
  if(room.active)return room.frame(gl,width,height);
  if(!roadInput?.enabled())roadCursor.visible=false;
  renderer=gl;settleCamera(dt,reduced);animateCity(dt,reduced);
  patrol.frame(dt,reduced);
  people.frame(dt,watch,yaw,reduced,first||!!ride,pause,walker);
  if(watch>=0){
   const pos=people.actors[watch].root.position;
   cx=pos.x;cz=pos.z;resize(width,height);revealStreet()
  }else if(w!==width||h!==height)resize(width,height);
  rideNose.visible=!!ride?.nose;
  if(ride){
   if(ride.nose){
    setEye(ride.pos,ride.yaw,ride.pitch,ride.roll,ride.boost);
    rideNose.position.copy(eye.position);rideNose.quaternion.copy(eye.quaternion)
   }
   setEye(ride.pos,ride.yaw+lookYaw,clamp(ride.pitch+pitch,-1.3,.9),ride.roll,ride.boost)
  }else if(walker){
   setEye([walker.x,.236+StarbayRules.streetRise(model.s,walker.x,walker.z),walker.z],lookYaw,pitch+.055)
  }else if(first&&watch>=0){
   const a=people.actors[watch],p=a.root.position,direction=a.face+lookYaw;
   setEye([p.x,p.y+a.scale*.43,p.z],direction,pitch+.055)
  }
  if(flyover)panorama(reduced?0:dt);
  const street=!!ride||first||!!walker||!!flyover;
  // Cull fine decoration by projected size. Hero meshes remain visible.
  for(const mesh of details){
   const {center,radius}=mesh.boundingSphere;
   mesh.visible=street?eye.position.distanceTo(center)<radius+(lighting.quality?10:5):px>(lighting.quality?16:32)
  }
  const far=!street&&px<(lighting.quality===0?39:24);
  for(const layer of [layers.town,layers.sea])for(const mesh of layer){
   const data=mesh.userData;
   if(data.far)mesh.geometry=far?data.far:data.full;
   if(mesh.name.includes('Notice'))mesh.visible=!photograph&&!street&&px>22
  }
  const skyColor=model.s.night?nightColor:dayColor;
  scene.background=street?skyColor:null;
  const weather=model.s.weather,raining=weather==='rain',indoors=!!layers.ruinRoom?.length;
  lightShow(reduced,indoors);
  const wetSky=model.s.night?nightRain:rainSky;
  if(raining&&!indoors&&street)scene.background=wetSky;
  horizon.near=weather==='fog'?2:22;horizon.far=weather==='fog'?16:85;
  scene.fog=street?horizon:null;
  if(street)eye.getWorldDirection(eyeDirection);
  rain.update(dt,weather,street?eye.position.x+eyeDirection.x*2.2:cx,street?eye.position.z+eyeDirection.z*2.2:cz,
   rainGround,reduced,width<720,indoors);
  civicPeople.frame(dt,reduced,street?eye.position:null);
  lighting.render(gl,street?eye:camera,dt,reduced,street?eye.position.x:cx,street?eye.position.z:cz,indoors)
 },dispose(){
  closeExhibit();clearTimeout(timer);abort.abort();Object.keys(layers).forEach(clear);
  civicPeople.dispose();patrol.dispose();sparks.dispose();fireworks.material.dispose();
  sprayMap.dispose();cursorPaint.dispose();rain.dispose();people.dispose();rideRing.geometry.dispose();rideRing.material.dispose();noseMaterials.forEach(m=>m.dispose());
  room.dispose();lighting.dispose();Object.values(lowGeometry).forEach(g=>g.dispose());new Set(Object.values(finishes)).forEach(m=>m.dispose());material.dispose();lit.dispose();shadeMat.dispose();tex.dispose();Object.values(shapes).forEach(g=>g.dispose())
 }}
};

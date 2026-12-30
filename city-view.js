// One model unit = one lot. Geometry and paint are shared across the whole city.
// Only the lots batch is rebuilt on edits. Idle frames move boats and pedestrians.
// One transparent contact-shadow texture for every tree and building.
window.createStarbayView=function(model,field,pick,hold,courierLook,roadInput){
 'use strict';
 const T=THREE,{N,x,z,at,near,catalog,dist,hall,footprint}=StarbayRules,pi=Math.PI,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-6,6,6,-6,.1,150);
 const eye=new T.PerspectiveCamera(75,1,.035,115);
 const rain=createStarbayRain(scene,model),eyeDirection=new T.Vector3();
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
  [0x33898f,0,-.165,-.51,.23,.035,.24,-.15],
  [0x5de4d8,-.110,-.151,-.49,.018,.018,.16,-.10],
  [0xf4a36e,.110,-.151,-.49,.018,.018,.16,-.10],
  [0xc0eee7,0,-.141,-.60,.108,.013,.039,-.13]
 ]){
  const enamel=new T.MeshLambertMaterial({color});
  const panel=new T.Mesh(shapes.box,enamel);
  panel.position.set(x,y,z);panel.scale.set(w,h,d);panel.rotation.x=tilt;
  rideNose.add(panel);noseMaterials.push(enamel)
 }
 rideNose.visible=false;scene.add(rideNose);
 // Shared geometry survives city disposal and is also used by the main island.
 const imported={},painted=lighting.surface('paint');
 const finishes={road:lighting.surface('road'),lawn:lighting.surface('lawn'),Crown:lighting.surface('leaf'),
  grass:lighting.surface('grass'),Lantern:new T.MeshStandardMaterial({vertexColors:true,metalness:.42,roughness:.38})};
 shapes.road=shapes.box.clone();shapes.lawn=shapes.box.clone();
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
  const [verts,faces]=StarbayStreets[key],col=new T.Color();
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
 if(window.islandModels){
  for(const part of ['HomeBase','HomeFloor','HomeGable','HomeRoof'])imported[part]=window.islandModels.geometry('home',part);
  for(const id of ['lantern','airship','broom','ferris','coaster'])imported[id]=window.islandModels.geometry(id,'Attraction');
  for(const part of ['FerrisWheel','FerrisCabin'])imported[part]=window.islandModels.geometry('ferris',part);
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
 let batch={},seed=44,wheelTime=0,turntable=[],townAnimation=false,cityMotion=0;
 const effects={box:[],ball:[]},animated=[];
 const wheelMatrix=new T.Matrix4(),wheelRotation=new T.Matrix4();
 function spinWheels(dt,reduced){
  if(!reduced)wheelTime=(wheelTime+dt*.3)%(2*pi);
  for(const {mesh,base,lot,j,cabin} of turntable){
   const active=ride?.ferris,angle=active?.i===lot?active.turn:wheelTime;
   wheelMatrix.copy(base);
   if(cabin){
    const a=j/10*2*pi,d=1.08*(Math.sin(a+angle)-Math.sin(a));
    const rot=model.s.lots[lot].rot*pi/2;
    wheelMatrix.elements[12]+=d*Math.cos(rot);
    wheelMatrix.elements[13]+=1.08*(Math.cos(a)-Math.cos(a+angle));
    wheelMatrix.elements[14]-=d*Math.sin(rot)
   }else wheelMatrix.multiply(wheelRotation.makeRotationZ(angle));
   mesh.setMatrixAt(j,wheelMatrix);mesh.instanceMatrix.needsUpdate=true
  }
 }
 function animatePart(shape,color,pose){
  effects[shape].push({color,pose,base:place.matrix.clone()})
 }
 function buildEffects(){
  clear('effects');animated.length=0;
  for(const [shape,parts] of Object.entries(effects)){
   if(!parts.length)continue;
   const mesh=new T.InstancedMesh(shapes[shape],material,parts.length);
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
   parts.forEach((p,i)=>mesh.setColorAt(i,paint.set(p.color)));
   scene.add(mesh);layers.effects.push(mesh);animated.push({mesh,parts})
  }
  animateCity(0,true)
 }
 function animateCity(dt,reduced){
  if(!reduced)cityMotion+=dt;
  for(const {mesh,parts} of animated){
   parts.forEach(({base,pose},i)=>{
    const [x,y,z,w,h,d,tilt=0,turn=0]=pose(cityMotion);
    temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(0,turn,tilt);temp.updateMatrix();
    mesh.setMatrixAt(i,wheelMatrix.multiplyMatrices(base,temp.matrix))
   });
   mesh.instanceMatrix.needsUpdate=true
  }
 }
 // Keep the street surface visible when foreground lots hide a tracked visitor.
 const blockers=new Map();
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
  temp.position.set(a,h,b);temp.scale.set(w,v,d);temp.rotation.set(rx,ry,rz);temp.updateMatrix();
  (batch[k+(typeof c==='string'?'!':'')]??=[]).push([temp.matrix.clone().premultiply(place.matrix),c,at(place.position.x,place.position.z)])
 }
 function clear(name){
  for(const mesh of layers[name]||[]){scene.remove(mesh);mesh.dispose()}
  layers[name]=[]
 }
 function flush(name){
  clear(name);
  if(name==='town')turntable=[];
  // Only split dense batches. Each block gets its own frustum bounds, shared geometry and paint.
  for(const [key,all] of Object.entries(batch)){
   if(name!=='town'||all.length<160){upload(key,all);continue}
   const blocks=new Map();
   for(const entry of all){
    const lot=entry[2],id=Math.floor(x(lot)/8)+Math.ceil(N/8)*Math.floor(z(lot)/8);
    if(!blocks.has(id))blocks.set(id,[]);
    blocks.get(id).push(entry)
   }
   for(const entries of blocks.values())upload(key,entries)
  }
  batch={};
  function upload(key,entries){
   const shape=key.replace('!','');
   if(!shapes[shape]&&Object.hasOwn(StarbayStreets,shape))streetShape(shape);
   const finish=finishes[shape]||(imported[shape]?painted:key==='shade'?shadeMat:key.endsWith('!')?lit:material);
   const mesh=new T.InstancedMesh(imported[shape]||shapes[shape],finish,entries.length);
   const solid=name==='town'&&finish!==shadeMat&&finish!==lit;
   mesh.receiveShadow=solid||name==='sea';
   mesh.castShadow=solid&&!['road','lawn','disc','grass'].includes(shape);
   mesh.name='星湾岛 · '+key;
   entries.forEach(([matrix,c,lot],i)=>{
    mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,paint.set(c));
    if(name==='town'&&(shape==='FerrisWheel'||shape==='FerrisCabin')){
     mesh.frustumCulled=false;turntable.push({mesh,base:matrix,lot,j:i,cabin:shape==='FerrisCabin'})
    }
    const y=matrix.elements[13];
    if(name!=='town'||y<=.055)return;
    if(!blockers.has(lot))blockers.set(lot,{hidden:false,parts:[]});
    blockers.get(lot).parts.push([mesh,i,y])
   });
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
   piece('pine',0x217757,a,.34*s,b,.189*s,.39*s,.189*s);
   piece('pine',0x33975d,a,.49*s,b,.153*s,.355*s,.153*s);
   piece('pine',0x80ba59,a,.608*s,b,.105*s,.26*s,.105*s)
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
  box(0x9ecf67,0,-.105,0,N+.36,.228,N+.36);
  for(const [a,b,r,y] of lighting.rocks){
   if(r>0)piece('rock',r>.29?0x7c9993:0x99ac94,a,-.117,b,r,r*.81,r*1.37);
   else{origin((N-1)/2,(N-1)/2,0,y);tree(a,b,.72+rand()*.91,rand()>.32);origin((N-1)/2,(N-1)/2)}
  }
  origin(x(hall),N-.34);
  for(let j=0;j<14;j++){
   box(j%2?wood:0xd3975a,0,.024,j*.154,1,.069,.142);
   if(j%4===0)for(const a of [-.45,.45])post(bark,a,-.03,j*.154,.06,.355)
  }
  flush('sea')
 }
 function lawn(i){
  seed=i+812;
  const terrain=model.s.terrain[i];
  if(i===StarbayRules.ruinGate){
   box(0x647d82,0,.06,0,1,.12,1);
   for(const a of [-.31,.31])box(0x465870,a,.42,0,.19,.78,.29);
   box(0x64738c,0,.85,0,.83,.16,.31);
   piece('gem','#c3a8ff',0,1.03,0,.11,.22,.11);return
  }
  if(terrain){
   box({water:0x419eae,hill:0x85ad63,plaza:0xdfc4a0}[terrain],0,.016,0,.994,.030,.994);
   if(terrain==='hill'){piece('rock',0x83b473,0,.16,0,.46,.36,.43);tree(0,.05,.73)}
   if(terrain==='water')for(let j=-1;j<=1;j++)box(0x85ced3,j*.20,.036,j*.15,.18,.006,.031);
   if(terrain==='plaza')for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)box(0xe9d9b6,j*.327,.036,k*.327,.306,.012,.306);
   return
  }
  const a=x(i),b=z(i),edge=Math.min(a,b,N-1-a,N-1-b);
  piece('lawn',(a+b)%2?0x99cb6c:0x9ed16d,0,.008,0,1,.014,1);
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
  box(0xf6d69a,0,.013,0,1,.026,1);
  piece('road',on?0xc7aa91:0x847d81,0,.028,0,.68,.025,.68);
  for(const n of links){
   const a=x(n)-x(i),b=z(n)-z(i);
   piece('road',on?0xc7aa91:0x847d81,a*.392,.028,b*.392,a?.22:.68,.025,a?.68:.22);
   box(cream,a*.33,.044,b*.33,a?.165:.032,.007,a?.032:.165);
   if(links.length===2&&i%3===0)box(0xd4b698,a*.18,.043,b*.18,.077,.004,.064)
  }
  if(i%3===0){
   piece('Lantern',0xffffff,.405,.026,.406,1);
   box(model.s.night?'#ffe191':cream,.405,.426,.406,.064,.092,.064);
   if(model.s.night)piece('shade',0xffc057,.38,.052,.38,.41,1,.41)
  }
 }
 function house(d,lv,i){
  const k=d.style,c=d.color,pale=0xffdf95,night=model.s.night,glass=night?'#ffe586':0x5297a1;
  if(k==='home'&&imported.HomeBase){
   const base=.057,roof=base+.30*(lv-1);
   piece('HomeBase',0xffffff,0,base,0,1);
   for(let n=1;n<lv;n++)piece('HomeFloor',0xffffff,0,base+.399+(n-1)*.3,0,1);
   for(const part of ['HomeRoof','HomeGable'])piece(part,0xffffff,0,roof,0,1);
   if(night&&i>=0)for(const d of [-1,1])for(let n=0;n<lv;n++){
    const y=base+(n?.526+(n-1)*.3:.235);
    for(const side of [-1,1])box(glass,.21*d,y,.328*side,.112,.123,.008)
   }
   if(lv>1)piece('Balcony',0xffffff,0,roof+.19,.38,1);
   for(const d of [-1,1]){
    box(wood,.262*d,.125,.406,.164,.066,.075);
    for(let j=-1;j<=1;j++){
     ball(0x48884a,.262*d+j*.052,.171,.406,.042,.052,.039);
     ball(j?cream:0xff7559,.262*d+j*.052,.214,.413,.023)
    }
   }
   return roof+.946
  }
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
  if(official){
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
  if(k==='port'){
   post(bark,.26,.681,.151,.016,.66);
   ball(0xf47537,.26,1.019,.151,.174,.208,.174);post(gold,.26,.998,.151,.176,.06)
  }
  if(k==='home'){
   box(cream,.151,h+.244,.242,.161,.154,.126);
   piece('peak',c,.151,h+.37,.24,.17,.123,.145);
   box(glass,.15,h+.241,.309,.089,.098,.02)
  }
  if(k==='home'&&lv>=3){box(c,0,h+.033,.384,.45,.064,.131);bush(.158,.038+h+.052,.369,.04)}
  bush(-.305,.382,.073);bush(.301,.377,.081);
  return h+(official?.98:factory?.98:k==='port'?1.2:.55)
 }
 function landmark(d,i,source=i){
  piece('Front_'+d.id,0xffffff,0,0,0,1);
  const k=d.style,c=d.color;
  if(d.footprint){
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
    if(d.id==='ferris'){
     piece('FerrisWheel',0xffffff,1,1.43,-.91,1);
     for(let j=0;j<10;j++){
      const a=j*pi/5;
      piece('FerrisCabin',0xffffff,1+Math.sin(a)*1.08,1.43-Math.cos(a)*1.08,-.91,1)
     }
     return 2.65
    }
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
   box(0xe1c69c,0,.10,0,.76,.14,.67);
   for(const a of [-.28,.28])post(0x467d80,a,.43,-.13,.036,.62);
   box(0x547f91,0,.73,-.12,.72,.09,.40);
   box(0xbf8450,0,.27,-.12,.46,.076,.19);
   piece('gem','#ffdb86',0,.80,-.10,.072,.12,.072);return .93
  }
  if(['hall','home','mill','wood','shop','school','clinic','port','castle'].includes(k))return house(d,model.s.lots[source]?.lv||1,i);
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
   return .76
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
    for(let l=-2;l<=2;l++)ball(k==='glass'?mint:d.id==='pasture'?cream:gold,j*.147,.151,l*.145,.059,.084,.059)
   }
   if(k==='glass'){
    for(const a of [-.36,0,.36])for(const b of [-1,1]){
     box(cream,a,.205,b*.39,.039,.41,.031);
     box(cream,a,.484,b*.205,.035,.037,.472,0,0,.466*b)
    }
    box(mint,0,.58,0,.811,.074,.065)
   }else{
    for(const side of [-1,1])box(cream,side*.421,.16,0,.035,.101,.9)
   }return .58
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
   for(let j=0;j<6;j++)post(cream,Math.sin(j*pi/3)*.229,.432,Math.cos(j*pi/3)*.229,.021,.454)
  }
  if(k==='tower'){
   for(let j=0;j<8;j++)post(cream,Math.sin(j*pi/4)*.225,.442,Math.cos(j*pi/4)*.225,.023,.389);
   piece('gem',d.id==='sun'?0xffc038:0x44d6ed,0,1.076,0,.261,.397,.261);
   piece('gem','#fff5ad',0,1.008,.142,.092,.172,.105)
  }else{
   post(k==='water'?0x6acde0:cream,0,.83,0,.267,.256);
   piece('pine',c,0,1.061,0,.32,.269,.32);
   if(k==='watch')box(slate,0,.825,.26,.12,.1,.031)
  }
  return 1.45
 }
 function rebuild(){
  positions.clear();const {s,m}=model;
  lighting.invalidate();lit.color.setScalar(s.night?2.45:1);
  townAnimation=true;for(const parts of Object.values(effects))parts.length=0;
  let chimneys=0,flags=0;
  s.lots.forEach((b,i)=>{
   origin(x(i),z(i),b?.rot||0);
   if(!b){if(!m.occupied.has(i))lawn(i);return}
   if(b.id==='road')return road(i,m.net.has(i));
   const d=catalog[b.id];
   box(d.group===4?0x9bc85d:0xe3c085,0,.021,0,.972,.034,.972);
   box(d.group===1?0xcaba8d:0xb3d471,0,.043,0,.887,.019,.887);
   shadow(.06,-.06,.63,.55,.058);
   const h=landmark(d,i);positions.set(i,h);
   if(m.active.has(i)&&['mill','shop','wood','clinic'].includes(d.style)&&chimneys++<36){
    for(let puff=0;puff<3;puff++)animatePart('ball',0xe1e9e3,t=>{
     const f=(t*.46+puff/3+i*.31)%1,r=.045+f*.085;
     return [-.20+f*.28,h-.13+f*.50,-.14+Math.sin(t*1.7+puff)*.046,r,r*.77,r]
    })
   }
   if(m.active.has(i)&&(b.id==='hall'||b.id==='school'||b.id==='college'||b.id==='station')&&flags++<28){
    const y=(b.id==='station'?h-.20:h-.13);
    post(0xb06e37,-.29,y,.24,.015,.29);
    for(let strip=0;strip<4;strip++)animatePart('box',strip%2?0xf1bd5f:0xfb9168,t=>{
     return [-.27+strip*.041,y+.088,.24+Math.sin(t*3+strip*.67+i)*.020,.047,.096,.018,0,Math.cos(t*3+strip*.67+i)*.29]
    })
   }
   if(!m.active.has(i)||m.details[i]?.happy<70){
    ball('#d94d2a',0,h+.14,0,.126);
    for(const dir of [-1,1]){
     box('#fff7cd',0,h+.174,.122*dir,.038,.092,.018);
     ball('#fff7cd',0,h+.09,.122*dir,.02)
    }
   }
  });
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
    if(overlay==='roads'&&lot)c=m.active.has(i)?'#65ffbe':'#ff6d51';
    if(overlay==='mood'&&m.details[i])c=m.details[i].happy>=90?'#6dffb4':m.details[i].happy>=70?'#ffce4f':'#ff6d51';
    if(overlay==='zone'&&selected>=0){
     const d=catalog[s.lots[selected]?.id];
     if(dist(i,selected)<=(d?.noise?2:d?.green?3:4))c=d?.noise?'#ff8559':'#7ffad3'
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
 // Render the whole catalogue in one offscreen pass, using the city models.
 let renderer;
 function thumbnails(){
  if(window.starbayArt)return window.starbayArt;
  const gl=renderer;if(!gl)return {};
  const screen=new T.Scene(),unit=128,width=7*unit,half=7,span=2.64;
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
   v.y-=d.id==='road'?.045:d.style==='tower'||d.style==='hall'||d.style==='castle'?.6:.433;
   origin(v.x,v.z,0,v.y);
   if(d.id==='road'){box(0xdebd82,0,0,0,1.18,.12,.81);box(0xa68d78,0,.062,0,1.18,.036,.559);for(let j=-1;j<=1;j++)box(cream,j*.4,.09,0,.21,.01,.046)}
   else if(d.footprint){
    origin(v.x-.5,v.z+(d.footprint[1]-1)*.5,0,v.y-.15);landmark(d,-1)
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
 const people=createStarbayPeople(scene,model,shapes,shadeMat,courierLook);
 let watch=-1,savedView=null,first=false,pause=false,lookYaw=0,pitch=0,ride=null,wide=false;
 function follow(i){
  if(i<0){
   if(savedView)({cx,cz,zoom,yaw}=savedView);
   savedView=null
  }else{
   if(!people.greet(i,yaw))return false;
   if(watch<0)savedView={cx,cz,zoom,yaw};
   zoom=4.3
  }
  watch=i;first=pause=wide=false;lookYaw=pitch=0;if(i<0)revealStreet();clearTimeout(timer);touches.clear();resize(w,h);return true
 }
 let w=0,h=0,px=65,yaw=.63,zoom=1,cx=centerX,cz=centerZ;
 let st;
 const v=new T.Vector3(),touches=new Map();
 const ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0),ndc=new T.Vector2(),groundHit=new T.Vector3();
 function resize(width,height){
  const tilt=watch<0?.819:.52,ct=Math.cos(tilt),targetY=watch<0?0:.44;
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
 function focus(i){
  cx=i<0?centerX:x(i);cz=i<0?centerZ:z(i);
  if(i<0){zoom=1;yaw=.63}resize(w,h)
 }
 function overview(){
  cx=cz=(N-1)/2;yaw=.63;zoom=Math.min(3.85,5.3*w/h)/N;resize(w,h)
 }
 function adjust(factor,angle=0){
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
   if(lot&&lot.id!=='road'||['hill','water'].includes(model.s.terrain[at(a,b)]))return false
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
  if(!lot)return model.s.terrain[i]==='hill'?.25:.027;
  if(lot.id==='road')return .045;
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
 let stroke=null;
 function cancelRoadStroke(notify=false){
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
  if(e.button!==0||!w)return;
  field.setPointerCapture(e.pointerId);clearTimeout(timer);
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY});
  drag=touches.size>1;
  if(e.pointerType==='mouse'&&!e.altKey&&touches.size===1&&roadInput?.enabled()){
   const i=hit(e.clientX,e.clientY,true);
   if(i>=0){roadCursor.visible=false;stroke={pointer:e.pointerId,last:i,path:new Set([i]),begun:false}}
  }
  if(!room.active&&watch<0&&!ride&&!walker&&!drag&&!editing)timer=setTimeout(()=>{drag=true;hold(hit(e.clientX,e.clientY))},550)
 });
 on('pointermove',e=>{
  const p=touches.get(e.pointerId);if(!p){showRoadCursor(e);return}
  if(!drag&&Math.hypot(e.clientX-p.ox,e.clientY-p.oy)<6)return;
  drag=true;clearTimeout(timer);
  if(stroke?.pointer===e.pointerId){
   if(!roadInput.enabled()){cancelRoadStroke();return}
   stroke.begun=true;extendRoadStroke(e);return
  }
  if(room.active){
   room.look((p.x-e.clientX)*.006,(p.y-e.clientY)*.006);p.x=e.clientX;p.y=e.clientY;return
  }
  if(touches.size===1){
   if(first||ride||walker){
    lookYaw+= (p.x-e.clientX)*.008;pitch=clamp(pitch+(e.clientY-p.y)*.007,-.65,.57);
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
   cancelRoadStroke();
   if(commit)roadInput.finish(path);
   else if(e.type==='pointerup'&&!begun&&roadInput.enabled())pick(hit(e.clientX,e.clientY,true));
   else if(begun&&roadInput.enabled())roadInput.finish(null);
   return
  }
  if(!touches.delete(e.pointerId))return;
  clearTimeout(timer);if(!room.active&&watch<0&&!ride&&!walker&&!drag&&e.type==='pointerup')pick(hit(e.clientX,e.clientY,editing))
 }
 for(const k of ['pointerup','pointercancel','lostpointercapture'])on(k,release);
 window.addEventListener('blur',()=>cancelRoadStroke(true),{signal:abort.signal});
 on('pointerleave',()=>{roadCursor.visible=false});
 on('contextmenu',e=>e.preventDefault());
 on('wheel',e=>{e.preventDefault();if(!room.active)adjust(Math.exp(-e.deltaY*.0015))});
 coast();rebuild();resize(innerWidth,innerHeight);
 return {room,lighting,actors:people.actors,cancelRoadStroke,follow,rebuild,mark,focus,adjust,overview,project,thumbnails,
  lead:people.lead,enterWalk,walk,demoRide,ruinRoom,get walker(){return walker},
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
  actorScreen(actor){const p=actor.root.position;return screen(p.x,p.y+actor.scale*2.2,p.z)},
  rideScreen(p){return screen(...p,eye)},
  frame(gl,dt,width,height,reduced){
  if(room.active)return room.frame(gl,width,height);
  if(!roadInput?.enabled())roadCursor.visible=false;
  renderer=gl;spinWheels(dt,reduced);animateCity(dt,reduced);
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
   setEye([walker.x,.72,walker.z],lookYaw,pitch-.09)
  }else if(first&&watch>=0){
   const a=people.actors[watch],p=a.root.position,direction=a.face+lookYaw;
   setEye([p.x,p.y+a.scale*1.63,p.z],direction,pitch-.07)
  }
  const street=!!ride||first||!!walker;
  const skyColor=model.s.night?nightColor:dayColor;
  scene.background=street?skyColor:null;
  const weather=model.s.weather,raining=weather==='rain',indoors=!!layers.ruinRoom?.length;
  const wetSky=model.s.night?nightRain:rainSky;
  if(raining&&!indoors&&street)scene.background=wetSky;
  horizon.near=weather==='fog'?2:22;horizon.far=weather==='fog'?16:85;
  scene.fog=street?horizon:null;
  if(street)eye.getWorldDirection(eyeDirection);
  rain.update(dt,weather,street?eye.position.x+eyeDirection.x*2.2:cx,street?eye.position.z+eyeDirection.z*2.2:cz,
   rainGround,reduced,width<720,indoors);
  lighting.render(gl,street?eye:camera,dt,reduced,street?eye.position.x:cx,street?eye.position.z:cz,indoors)
 },dispose(){
  clearTimeout(timer);abort.abort();Object.keys(layers).forEach(clear);
  cursorPaint.dispose();rain.dispose();people.dispose();rideRing.geometry.dispose();rideRing.material.dispose();noseMaterials.forEach(m=>m.dispose());
  room.dispose();lighting.dispose();new Set(Object.values(finishes)).forEach(m=>m.dispose());material.dispose();lit.dispose();shadeMat.dispose();tex.dispose();Object.values(shapes).forEach(g=>g.dispose())
 }}
};

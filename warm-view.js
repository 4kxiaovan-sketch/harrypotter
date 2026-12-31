// The island and cutaway room share the main game's renderer and wardrobe.
window.makeWarmView=function(s,wardrobe,pack=window.islandModels){
 const T=THREE,L=WarmLife,scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,130);
 const detailed=!!pack?.geometry('haven','Mayor');
 const street=!!pack?.geometry('haven','CoffeeRoom');
 const facades=new Map(),shops=new Map();
 function modelPart(parent,name){
  const geo=pack.geometry('haven',name);
  if(!mats.has('oak')){
   const oak=new T.MeshStandardMaterial({vertexColors:true,roughness:.76});
   // Object-space grain stays anchored to a furnishing as it moves.
   oak.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 grainPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngrainPos=position;');
    shader.fragmentShader='varying vec3 grainPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 p=grainPos;
     float timber=smoothstep(.045,.21,diffuseColor.r-diffuseColor.b)*(1.-smoothstep(.54,.84,diffuseColor.g));
     float ring=p.z*84.+p.y*51.+sin(p.x*3.+p.z*7.)*1.4+sin(17.*p.x+p.z*22.)*.35;
     float grain=(sin(ring)+.5*sin(ring*2.52))*.058;
     diffuseColor.rgb*=1.+grain*timber*(1.-smoothstep(1.,4.,fwidth(ring)));
    `)
   };
   mats.set('oak',oak)
  }
  const exterior=/^(Mayor|Bakery|Studio|Joiner|Market|Cafe|Garden)/.test(name);
  if(exterior&&!mats.has('windows')){
   const material=mats.get('oak').clone(),finish=mats.get('oak').onBeforeCompile;
   material.onBeforeCompile=shader=>{
    finish(shader);
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
     #include <emissivemap_fragment>
     float glass=smoothstep(.34,.55,vColor.r)*smoothstep(.4,.5,vColor.g/max(.001,vColor.r))*(1.-smoothstep(.12,.18,vColor.b/max(.001,vColor.r)));
     totalEmissiveRadiance+=glass*vec3(.53,.25,.038);
    `)
   };
   mats.set('windows',material)
  }
  const o=new T.Mesh(geo,mats.get(exterior?'windows':'oak'));o.name=name;o.castShadow=o.receiveShadow=true;parent.add(o);return o
 }
 const sun=new T.DirectionalLight(0xffe3ae,2),sky=new T.HemisphereLight(0xfff7ee,0xffdfc7,1.7);
 let shadowKey='';
 if(detailed){
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-17,right:17,bottom:-17,top:17,near:.5,far:42});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00045;sun.shadow.normalBias=.022
 }
 sun.position.set(-9,16,7);scene.add(sun,sky);
 const shapes=[new T.BoxGeometry(),new T.SphereGeometry(.5,12,8),new T.CylinderGeometry(.5,.5,1,32),new T.ConeGeometry(.5,1,10)];
 const mats=new Map(),batches=[];
 const wood=0x995434,honey=0xd38c50,ivory=0xffedbe,teal=0x238477,red=0xe95542,gold=0xffba38;
 const palette=[0xd95d41,0xe49b38,0x438b9c,0x568957];
 function group(parent,x=0,y=0,z=0){
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
 }
 function mesh(k,p,c,x,y,z,w,h,d){
  if(!mats.has(c))mats.set(c,c===-1?new T.MeshBasicMaterial({color:0x472921,transparent:true,opacity:.19,depthWrite:false}):new T.MeshStandardMaterial({color:c,roughness:.88,emissive:c===0xffdf73?0xffa529:0}));
  const o=new T.Mesh(shapes[k],mats.get(c));o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o
 }
 const box=(...a)=>mesh(0,...a),ball=(...a)=>mesh(1,...a),disc=(...a)=>mesh(2,...a);
 const shadow=(g,x,z,w,d)=>disc(g,-1,x,.037,z,w,.01,d);
 function bake(g){
  const sets=new Map();g.updateMatrixWorld(true);
  g.traverse(o=>{if(o.isMesh){
   const k=o.geometry.id+':'+o.material.id;
   if(!sets.has(k))sets.set(k,[]);sets.get(k).push(o)
  }});
  g.clear();
  for(const list of sets.values()){
   const o=list[0],batch=new T.InstancedMesh(o.geometry,o.material,list.length);
   list.forEach((m,i)=>batch.setMatrixAt(i,m.matrixWorld));g.add(batch);batches.push(batch)
  }
 }
 const land=group(scene),isle=group(land),inside=group(scene),room=group(inside);
 disc(isle,0x39b6bc,0,-.52,0,200,.1,200);
 for(const [w,h,c] of [[28,-.43,0x60d9d4],[26,-.38,0xabede0],[25,-.34,0xffe5ac],[24,-.23,0xf4c679],[23,0,0x97c761]]){
  disc(isle,c,0,h-.17,0,w*1.39,.34,w*.86)
 }
 let seed=21;const random=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<190;i++){
  const x=random()*44-22,z=random()*34-17;
  if(Math.hypot(x/1.39,z/.86)>13)box(isle,0x9be8df,x,-.448,z,.22+random()*.9,.02,.07);
  else if(Math.hypot(x,z/.86)<10.9)ball(isle,0x75ad55,x,0,z,.21,.04,.12)
 }
 for(const [x,z,w,d] of [[0,1.23,24,1.34],[0,.5,1.8,17],[0,6,11,1.4],[0,-2.55,11,1.3],[-5,-.6,1.2,4],[5,-.6,1.2,4]]){
  box(isle,0xebc789,x,.01,z,w,.012,d)
 }
 for(let i=0;i<14;i++)box(isle,i%2?honey:0xc07b44,1,.02,8+i*.36,2.3,.15,.33);
 for(const x of [0,2])for(const z of [9,11,12.65])disc(isle,wood,x,.01,z,.22,.94,.22);
 function plant(g,x,y,z,scale){
  const p=group(g,x,y,z);p.scale.setScalar(scale);
  disc(p,0xc75a36,0,.22,0,.59,.44,.59);disc(p,0xf38b4d,0,.42,0,.7,.13,.7);
  for(let i=-1;i<2;i++)ball(p,0x409353,i*.17,.68,0,.28,.65,.28).rotation.z=-i*.58;
  ball(p,gold,0,1,0,.27,.27,.27)
 }
 function tree(x,z,k,pine=false){
  const g=group(isle,x,0,z);g.scale.setScalar(k);shadow(g,.22,.05,2.4,1.62);
  disc(g,wood,0,1,0,.4,2,.4);
  if(pine)for(let j=0;j<3;j++)mesh(3,g,[0x21695b,0x338563,0x51a364][j],0,1.45+j*.68,0,2.3-j*.37,1.9,2.3-j*.37);
  else{
   for(const [a,b,c] of [[0,2.25,0x3d9852],[-.57,2.54,0x73b747],[.6,2.55,0x67aa45],[0,3.08,0x91c844]])ball(g,c,a,b,0,1.88,1.96,2.1);
   for(let j=-1;j<=1;j++)ball(g,0xff7e32,j*.63,2.71-.33*j*j,1,.27,.29,.27)
  }
 }
 for(let i=0;i<34;i++){
  const a=i*.185,x=14.14*Math.cos(a),z=8.65*Math.sin(a);
  if((z< -6||Math.abs(x)>8.9)&&(z>3.5||z< -3.7))tree(x,z,.58+random()*.52,i%3!==0)
 }
 tree(-1.8,-.7,1.13);tree(9.4,4.3,.84);tree(-9.4,4.3,.83);
 for(let j=0;j<100;j++){
  const x=random()*20-10,z=random()*17-8.5;
  if(Math.hypot(x,z/.86)>10.9||Math.abs(z-1)<1||Math.abs(x)<1||Math.abs(z-6)<.9||Math.abs(z+2.5)<.8)continue;
  for(let k=0;k<3;k++)ball(isle,[ivory,0xffa634,0xf58476][j%3],x+k*.16,.13,z+Math.sin(k)*.18,.16,.22,.16)
 }
 function windowPane(g,x,y,z,k){
  const w=group(g,x,y,z);w.scale.setScalar(k);
  box(w,wood,0,0,0,.93,1.13,.12);box(w,0xffdf73,0,0,.08,.77,.95,.08);
  box(w,ivory,0,0,.14,.06,.95,.05);box(w,ivory,0,0,.14,.8,.06,.05);box(w,honey,0,-.57,.12,1.05,.13,.29)
 }
 for(const i of L.buildings){
  const [x,z]=L.points[i],g=group(isle,x,0,z-2),c=palette[i]||(i===10?teal:red);
  shadow(g,.2,0,5.3,3.85);
  if(detailed&&(i<4||street)){
   const building=group(land,x,0,z-2);facades.set(i,building);
   modelPart(building,['Mayor','Bakery','Studio','Joiner'][i]||(i===10?'Market':'Cafe'));
   if(street&&i<4)modelPart(building,'Garden'+i);
   continue
  }
  box(g,wood,0,.2,0,3.86,.4,3.12);box(g,ivory,0,1.27,0,3.72,2.02,3);
  for(const side of [-1,1]){
   box(g,wood,side*1.8,1.32,1.52,.14,2.15,.14);
   windowPane(g,side*1.15,1.31,1.51,.83);
   const roof=group(g,side*1.06,2.86,0);roof.rotation.z=-side*.54;
   box(roof,wood,0,0,0,2.55,.21,3.72);
   for(let j=-2;j<=2;j++)box(roof,c,j*.49,.15,0,.5,.14,3.83);
   for(let j=-4;j<=4;j++)disc(roof,c,side*1.22,.1,j*.421,.27,.36,.4)
  }
  for(let j=0;j<11;j++)box(g,ivory,0,2.27+j*.11,0,3.66-j*.324,.12,3);
  box(g,c,0,3.59,0,.34,.24,3.91);box(g,wood,1.14,3.38,-.7,.53,1.4,.6);box(g,ivory,1.14,4.08,-.7,.68,.18,.73);
  windowPane(g,0,2.63,1.55,.57);
  box(g,wood,0,.96,1.55,1.1,1.84,.18);box(g,c,0,.95,1.67,.91,1.67,.12);
  ball(g,gold,.31,1,1.77,.14,.14,.14);box(g,honey,0,.11,1.92,1.6,.21,.52);
  plant(g,1.42,0,1.88,.72);
  for(let j=-3;j<=3;j++)box(g,j%2?ivory:c,j*.43,2.08,1.84,.43,.12,.81).rotation.x=.23;
 }
 function table(g,x,z,w=2){
  box(g,honey,x,.74,z,w,.15,1.04);
  for(const a of [-1,1])for(const b of [-1,1])box(g,wood,x+a*(w/2-.16),.36,z+b*.36,.13,.72,.13)
 }
 function chair(g,x,z){
  box(g,honey,x,.45,z,.78,.14,.73);box(g,teal,x,.89,z-.32,.78,.8,.12);
  for(const a of [-1,1])for(const b of [-1,1])box(g,wood,x+a*.3,.2,z+b*.28,.09,.4,.09)
 }
 if(detailed){
  modelPart(land,'Picnic').position.set(.6,0,-.1);
  modelPart(land,'Workbench').position.set(8,0,-.8);
  modelPart(land,'Canvas').position.set(-8,0,-1)
 }else{table(isle,.6,-.1,2.8);table(isle,8,-.8);easel(isle,-8,-1)}
 table(isle,3,5,1.55);
 for(let i=0;i<5;i++)ball(isle,0xf6ac46,2.49+i*.24,.92,5,.27,.23,.57);
 for(let i=0;i<3;i++)chair(isle,i-.4,-1);
 function easel(g,x,z){
  for(const a of [-1,1])box(g,wood,x+a*.38,1,z,.11,2.1,.13).rotation.z=a*.27;
  box(g,ivory,x,1.34,z+.12,1.37,1.13,.1);box(g,0x6bc6d2,x,1.33,z+.19,1.19,.96,.05);
  ball(g,gold,x+.28,1.54,z+.24,.31,.31,.05);ball(g,teal,x-.13,1.06,z+.25,.95,.41,.03)
 }
 const bag=group(land,3,1.36,5),bench=group(land);
 box(bag,ivory,0,0,0,.62,.89,.31);ball(bag,gold,0,0,.18,.28,.54,.04);chair(bench,0,0);
 for(const x of [-2.35,2.35])for(const z of [-2.9,5.4]){
  disc(isle,wood,x,1,z,.13,2,.13);box(isle,0xffdf73,x,2,z,.42,.57,.42);mesh(3,isle,teal,x,2.48,z,.78,.45,.78)
 }
 bake(isle);
 if(detailed)isle.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.receiveShadow=true});
 // Room has eight interchangeable furniture positions around a clear central aisle.
 const slots=[[-5,-3],[-.75,-4.12],[3.47,.12],[5.86,3.47],[-5,3.37],[-3.29,.12],[-2.23,3.38],[3.14,3.57]];
 const items=Array.from({length:5},()=>group(inside));
 const [bed,stove,dining,art,seat]=items;
 if(detailed){
  for(const name of ['Room','Kitchen','Lounge'])modelPart(room,name);
  for(const [x,y,z,power,radius] of [[-3.38,1.92,-3.62,3,3.6],[6.4,1.86,-.48,3,3.4],[.28,2.39,-3.96,3,3.6],[-5,2.86,-4.47,4,4.4]]){
   const glow=new T.PointLight(0xffda92,power,radius,1.65);glow.position.set(x,y,z);room.add(glow)
  }
  ['Bed','Range','Dining','Canvas','Chair'].forEach((name,i)=>modelPart(items[i],name))
 }else{
 for(let j=0;j<17;j++)box(room,j%2?0xefbb7d:0xe8ad71,0,-.14,j*.47-3.76,10,.28,.46);
 box(room,0x84c2ac,0,1.86,-4,10,3.72,.24);
 for(const a of [-1,1]){
  box(room,0x69a795,a*4.92,.83,0,.2,1.66,8);box(room,wood,a*4.92,1.7,0,.24,.12,8);
  windowPane(room,a*2.55,2.3,-3.84,1.88);plant(room,a*4.28,0,-3.45,1.1)
 }
 box(room,wood,0,3.77,-4,10.25,.18,.35);
 disc(room,0xb84538,0,.014,1,5,.027,3.94);disc(room,0xffce7b,0,.03,1,4.65,.02,3.6);
 disc(room,0xc95a48,0,.041,1,4.39,.02,3.34);bake(room);room.scale.set(1.49,1.15,1.32);
 box(bed,wood,0,.36,0,1.77,.72,2.2);box(bed,ivory,0,.78,0,1.72,.19,2.18);
 box(bed,teal,0,.91,.38,1.75,.18,1.43);ball(bed,0xfff6df,0,.96,-.7,1.29,.33,.55);
 box(stove,0x526568,0,.58,0,1.74,1.16,1.14);box(stove,wood,0,.52,.59,1.32,.68,.08);
 disc(stove,red,0,1.42,0,.95,.55,.95);disc(stove,ivory,0,1.71,0,1,.08,1);ball(stove,wood,0,1.81,0,.23,.19,.23);
 table(dining,0,0);
 easel(art,0,0);chair(seat,0,0);plant(seat,.72,0,0,.66);
 }
 const soup=disc(dining,red,-.28,detailed?1.35:.97,0,.61,.34,.61);
 const supper=group(inside,0,.07,.94);
 disc(supper,wood,0,.32,0,.62,.64,.62);
 disc(supper,honey,0,.69,0,2.41,.16,2.41);
 disc(supper,ivory,0,.78,0,2.18,.025,2.18);
 disc(supper,red,0,.97,0,.72,.39,.72);
 disc(supper,gold,0,1.17,0,.65,.025,.65);
 for(const a of [-1,1])for(const b of [-1,1]){
  disc(supper,teal,a*.62,.9,b*.57,.41,.22,.41);
  disc(supper,gold,a*.62,1.02,b*.57,.35,.02,.35)
 }
 const sketch=group(land,3.7,1.36,5);
 box(sketch,ivory,0,0,0,.62,.82,.1);ball(sketch,teal,0,.07,.06,.42,.43,.05);
 for(const id of [10,11]){
  const g=group(scene),name=L.shops[id].keeper;
  if(street)modelPart(g,id===10?'GroceryRoom':'CoffeeRoom');
  else{
   box(g,honey,0,-.15,0,13,.3,9);box(g,ivory,0,2,-4.5,13,4,.18);
   for(const x of [-4,0,4]){table(g,x,-1.9,3.7);plant(g,x,.84,-1.9,.8)}
  }
  const keeper=makeVillager(name,wardrobe.modelLook(name));g.add(keeper);
  keeper.position.set(id===10?3.72:0,.5,id===10?.79:-2.64);
  keeper.scale.setScalar(1.2);shops.set(id,{g,keeper});
  for(const x of [-4,0,4]){
   const light=new T.PointLight(0xffdb9d,4.3,4.8,1.7);light.position.set(x,2.95,-2.65);g.add(light)
  }
 }
 const actors=L.names.map((name,i)=>{
  const root=group(scene),model=makeVillager(name,wardrobe.modelLook(name));
  root.add(model);shadow(root,0,0,.91,.58);const tray=group(root,0,.93,.52);
  disc(tray,ivory,0,0,0,.67,.08,.67);ball(tray,gold,0,.12,0,.5,.25,.36);
  const book=group(root,0,1,.55);
  for(const side of [-1,1])box(book,ivory,side*.23,0,0,.48,.09,.46).rotation.z=.26*side;
  return {root,model,tray,book}
 });
 const preview=group(scene);
 disc(preview,0xe4bf83,0,-.275,0,8,.41,8);
 disc(preview,0x98bf65,0,-.065,0,7.94,.129,7.94);
 const exhibits=new Map();
 for(const [id,building] of facades){
  const replica=building.clone();replica.position.set(0,0,0);preview.add(replica);exhibits.set(id,replica)
 }
 const drops=new Float32Array(380*3);
 for(let i=0;i<drops.length;i++)drops[i]=random()*30-15;
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(drops,3));
 const mist=new T.Points(geo,new T.PointsMaterial({color:0xdffaff,size:1.65,transparent:true,opacity:.8}));land.add(mist);
 const target=new T.Vector3(),v=new T.Vector3(),sea=new T.Color(0x39b6bc);
 let width,height,scale,angle=.23,zoom=1,elapsed=0,roomZoom=1;
 const roomTarget=new T.Vector3(0,1.06,0);
 function project(x,y,z){
  v.set(x,y,z).project(cam);return [(v.x+1)*width/2,(1-v.y)*height/2]
 }
 function ground(x,y){
  v.set(x/width*2-1,1-y/height*2,0).unproject(cam);
  const dir=cam.getWorldDirection(new T.Vector3());v.addScaledVector(dir,-v.y/dir.y);return [v.x,v.z]
 }
 function frame(gl,dt,w,h,reduced,roomId,follow,inspect=-1){
  width=w;height=h;elapsed+=dt;
  const indoor=roomId>=0,t=L.minute(s),night=t<370||t>=1140;
  const shop=shops.has(roomId);
  preview.visible=exhibits.has(inspect);
  inside.visible=indoor&&!shop;land.visible=!indoor&&!preview.visible;
  for(const [id,{g,keeper}] of shops){
   g.visible=roomId===id;if(g.visible)keeper.userData.animate(elapsed,false,.3*Math.sin(elapsed*1.4))
  }
  for(const [id,building] of exhibits)building.visible=id===inspect;
  sky.intensity=indoor?1.65:night?.65:1.6;sun.intensity=indoor?1.9:night?.51:1.97;
  sky.color.set(night&&!indoor?0x809bea:0xfff8ed);
  scene.background=preview.visible?new T.Color(0x447a76):indoor?new T.Color(0x305559):sea;
  const [bx,bz]=L.points[s.chair];bench.position.set(bx,.04,bz-.6);sketch.visible=s.sketch==='waiting';bag.visible=!!s.bag&&L.day(s)>=s.bag;
  soup.visible=roomId===0&&s.soup>0;mist.visible=L.rain(s)&&!reduced;
  if(mist.visible){for(let i=1;i<drops.length;i+=3){drops[i]-=dt*9;if(drops[i]<0)drops[i]+=15}geo.attributes.position.needsUpdate=true}
  const layout=roomId===0?s.furniture:[0,1,2,3,4,-1,-1,-1];
  slots[1]=layout[1]>-1&&layout[1]!==1?[.23,-1.52]:[-.75,-4.12];
  const key=shop?'store'+roomId:indoor?layout.join():'shore'+inspect;
  if(detailed&&key!==shadowKey){shadowKey=key;gl.shadowMap.needsUpdate=true}
  items.forEach((o,i)=>{const slot=slots[layout.indexOf(i)];o.visible=!!slot;if(slot){
   o.position.set(slot[0],0,slot[1]);

  }});
  supper.visible=roomId===0&&s.people[0].task==='一起喝汤';
  actors.forEach(({root,model,tray,book},i)=>{
   const p=s.people[i];root.visible=inspect<0&&p.room===roomId;
   if(!root.visible)return;
   let [x,z]=indoor?[[0,2],[-1.7,.4],[0,-.18],[1.7,.4]][i]:[p.x,p.z];
   let facing=p.route.length?p.angle:indoor&&i===0?Math.PI-.3:.35-i*.2;
   if(shop){
    [x,z]=[[0,1.9],[-2.42,-.56],[2.51,.57],[-2.39,1.83]][i];
    facing=i===0?2.86:roomId===10?-1.86:i===2?1.32:-1.32
   }
   if(indoor&&roomId===0){
    const station={'洗碗':[2.34,-2.6,3.14],'取食材':[-2,-2.48,3.14],'泡澡':[5.3,-2.42,3.14],'洗衣':[6.79,-2.52,3.14],'写日记':[5,.23,1.57],'午休':[-4.46,.36,-1.57]}[p.task];
    if(station)[x,z,facing]=station;
    const item={'做汤':1,'一起喝汤':2,'画画':3,'读书':4}[p.task];
    if(item!=null){
     const [a,b]=slots[layout.indexOf(item)];
     const side=b>1?-1:1;
     x=a;z=b+side*1.28;facing=side>0?Math.PI:0;
     if(item===2){
      [x,z]=[[-1.55,.43],[1.55,.43],[0,-.54],[0,2.58]][i];
      facing=Math.atan2(-x,.94-z)
     }
    }
   }
   if(!indoor&&!p.route.length&&i&&[4,5,6,9].includes(p.at))facing=Math.PI;
   if(p.at===8&&!p.route.length&&i)facing=i===1?1.28:-1.28;
   root.position.set(x,.055,z);root.scale.setScalar(indoor?1.03:.85);
   root.rotation.y=facing;
   tray.visible=roomId===11&&p.task.startsWith('享用')||/早餐|午饭|晚餐|面包|点心/.test(p.task);
   book.visible=/读书|写生|画画|画雨景/.test(p.task);
   const nod=!reduced&&(tray.visible||book.visible||p.task==='一起喝汤')?Math.sin(elapsed*3+i):0;
   tray.position.y=.91+nod*.13;
   model.userData.animate(elapsed+i,!!p.route.length&&!reduced,nod*.6)
  });
  const aspect=w/h,focus=s.people[follow];
  if(focus&&!indoor)target.set(focus.x,0,focus.z);
  if(inspect>=0){const [x,z]=L.points[inspect];target.set(preview.visible?0:x,1.43,preview.visible?0:z-2)}
  const center=indoor?roomTarget:target;
  const yaw=indoor?.045:angle;
  scale=inspect>=0?Math.max(9/aspect,8.9)/zoom:indoor?Math.max(16.9/aspect,15.25)/roomZoom:Math.max(31.7/aspect,21.6)/zoom;
  cam.top=scale/2;cam.bottom=-cam.top;cam.right=cam.top*aspect;cam.left=-cam.right;
  cam.position.set(Math.sin(yaw)*32,indoor?29:inspect>=0?14:30,Math.cos(yaw)*32).add(center);
  cam.lookAt(center);cam.updateProjectionMatrix();gl.render(scene,cam)
 }
 function pan(dx,dy){
  if(!land.visible){
   if(roomZoom>1){
    roomTarget.x=Math.max(-5.6,Math.min(5.6,roomTarget.x-dx*scale/height));
    roomTarget.z=Math.max(-4,Math.min(4,roomTarget.z-dy*scale/height*1.48))
   }
   return
  }
  const [x,z]=ground(width/2-dx,height/2-dy);
  target.set(Math.max(-13,Math.min(13,x)),0,Math.max(-8,Math.min(9,z)))
 }
 function dispose(){
  sun.shadow.dispose();
  for(const o of [...shapes,...mats.values(),...batches,geo,mist.material])o.dispose()
 }
 return {frame,ground,project,slots,pan,dispose,detailed,street,
  inspect(){zoom=1;angle=.55},
  closer(d){roomZoom=Math.min(2.7,Math.max(1,roomZoom*d));if(roomZoom===1)roomTarget.set(0,1.06,0)},rotate:d=>angle+=d,zoom:d=>zoom=Math.max(.85,Math.min(3.3,zoom*d)),
  focus:()=>zoom=width<height?2.6:1.85,reset(){zoom=1;angle=.23;target.set(0,0,0)}}
};

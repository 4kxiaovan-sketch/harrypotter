// All coordinates are in island metres. Front is +Z. Static scenery is instanced by neighbourhood.
(() => {
'use strict';
const T=THREE, PI=Math.PI, TAU=2*PI, clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), dist=Math.hypot;
window.startIsland=function(opt){
 const canvas=document.querySelector('#world');
 const gl=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false});
 const compact=matchMedia('(max-width: 760px), (pointer: coarse)').matches;gl.setPixelRatio(Math.min(devicePixelRatio,compact?1.35:1.7));
 gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.shadowMap.autoUpdate=false;
 let width,height,home;
 function resize(){
  width=innerWidth;height=innerHeight;gl.setSize(width,height,false);
  home?.resize()
 }
 window.addEventListener('resize',resize);resize();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let then=0;
 function frame(now){
  requestAnimationFrame(frame);const t=now/1000;if(document.hidden||t-then<1/62)return;
  const dt=clamp(t-then,.001,.049);then=t;
  if(opt.cityFrame(gl,dt,width,height,reduced.matches))return;
  home?.render(t,dt)
 }
 requestAnimationFrame(frame);
 // All destinations share the renderer. Only Mistbell needs terrain, NPCs and controls.
 return ()=>home??=createHome(opt,canvas,gl,compact,reduced)
};
function createHome(opt,canvas,gl,compact,reduced){
 const S=opt.state;
 const sc=new T.Scene(),cam=new T.OrthographicCamera(-9,9,5,-5,.1,105);
 sc.background=new T.Color(0x88ded6);
 let width,height,span=17,tilt=.622;
 const sun=new T.DirectionalLight(0xffeed8,2.48), sky=new T.HemisphereLight(0xe3eeff,0xffdbbf,1.57);
 sun.position.set(-16,26,12); sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-31,right:31,bottom:-29,top:29,near:1,far:79});
 sun.shadow.mapSize.setScalar(compact?1024:2048);sun.shadow.normalBias=.028;sun.shadow.bias=-.00032;sun.shadow.radius=3;
 sc.add(sun,sky);
 const fill=new T.DirectionalLight(0xffe3b2,.58);fill.position.set(3,6,-8);sc.add(fill);
 let seed=4831; function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const pick=a=>a[Math.floor(rand()*a.length)];
 const group=(parent,x=0,y=0,z=0)=>{let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g};
 const geo={ball:new T.SphereGeometry(1,12,9),berry:new T.SphereGeometry(1,8,6),box:new T.BoxGeometry(1,1,1),log:new T.CylinderGeometry(.84,1,1,9),cone:new T.ConeGeometry(1,1,9),flat:new T.PlaneGeometry(1,1),leaf:new T.IcosahedronGeometry(1,0)};
 const mats=new Map(), geoStatic=group(sc), solids=[], things=new Map(), people=[], flowers=[], fruits=[], birds=[], bobs=[], waves=[], pickups=[],fireflies=[];
 function mesh(g,k,c,x,y,z,wx,wy=wx,wz=wx,rx=0,ry=0,rz=0){
   if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.91}));
   const a=new T.Mesh(geo[k]||k,mats.get(c));a.position.set(x,y,z);a.scale.set(wx,wy,wz);a.rotation.set(rx,ry,rz);a.receiveShadow=true;a.castShadow=wy>.15||y>.5;g.add(a);return a;
 }
 const ball=(g,c,x,y,z,rx,ry,rz)=>mesh(g,'ball',c,x,y,z,rx,ry,rz);
 const dot=(g,c,x,y,z,r,h,d)=>mesh(g,'berry',c,x,y,z,r,h,d);
 const box=(g,c,x,y,z,w,h,d,ry=0)=>mesh(g,'box',c,x,y,z,w,h,d,0,ry);
 const log=(g,c,x,y,z,r,h,rz=0)=>mesh(g,'log',c,x,y,z,r,h,r,0,0,rz);
 const thing=(id,x,z,name,verb,h=1.7,reach=2.12,more={})=>{let a={id,x,z,name,verb,h,reach,...more};things.set(id,a);return a};
 const until=t=> (S.used[t]||0)>Date.now();
 function diskTexture(light=false){
   const c=document.createElement('canvas');c.width=c.height=64;let ctx=c.getContext('2d'),grad=ctx.createRadialGradient(32,32,0,32,32,32);
   if(light){
    grad.addColorStop(0,'#fff');grad.addColorStop(.36,'rgba(255,218,145,.42)');grad.addColorStop(1,'rgba(255,180,90,0)')
   }else{
    grad.addColorStop(0,'rgba(49,53,28,.60)');grad.addColorStop(.45,'rgba(57,57,29,.36)');grad.addColorStop(1,'rgba(57,57,29,0)');
   }
   ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
 }
 const shadowMat=new T.MeshBasicMaterial({map:diskTexture(),transparent:true,depthWrite:false});
 function shade(g,x,z,w,d,y=.047){let m=new T.Mesh(geo.flat,shadowMat);m.rotation.x=-PI/2;m.scale.set(w,d,1);m.position.set(x,y,z);g.add(m);return m}
 const houses=[['post',-1,-3.72,'雾铃邮局','咕噜'],['home',-10.5,-1.05,'我的小屋','家'],['lion',-13,-12,'格兰芬多 · 飞行坡','木子'],['eagle',12.1,-12.4,'拉文克劳 · 观星塔','淼大爷'],['badger',-13.6,7,'赫奇帕奇 · 暖阳花园','小谷子'],['snake',12.6,7.2,'斯莱特林 · 月影湖湾','白白'],['train',-.7,12.2,'南岸车站','车站']];
 const paths=[
 [[-19,1.7],[-14,1.7],[-9,2.5],[-5.8,1.65],[0,1.55],[5,1.7],[8,1.7],[13,1.4],[18.7,2.4]],
 [[-1,-2],[-1,2],[.1,5],[0,8],[-4.6,11],[-4.6,14.25],[.2,15],[5,14.4],[6.8,12.9]],
 [[-17,-8.7],[-11,-8.7],[-7,-7],[-4.8,-3.5],[-4.65,.9]],
 [[3,1.8],[3.85,-3.5],[3.8,-7],[6,-8.9],[12.5,-9.1],[17,-7]],
 [[-6.5,1.75],[-8.3,5],[-9.25,8.9],[-13.8,10.45],[-16.6,11.2]],
 [[3.5,1.55],[3.7,6],[5.8,10.75],[9.2,10.75],[12.6,10.4],[16,11]],
 [[-8.9,9],[-4.6,11]],[[2.6,12.6],[5.8,10.75]],
 [[-4.9,-5.2],[-2.5,-7.8],[3.8,-7.8]],[[9.8,1.6],[10,-3],[12,-6],[12,-9]],
 [[-14,-8.7],[-15,-5.4],[-15,1.7]]
 ];
 function waterX(z){return 6.95+.72*Math.sin((z-1.7)*.43)}
 const fordZ=-3.65;
 const bridgeZ=[-8.96,1.7,10.76];
 function isBridge(z){return (opt.wilds.openBridge()&&Math.abs(z-fordZ)<.88)||bridgeZ.some(b=>Math.abs(b-z)<1.08)}
 function creek(x,z){return Math.abs(x-waterX(z))<1.29}
 function coast(x,z){return Math.pow(Math.abs(x)/21.65,4)+Math.pow(Math.abs(z)/17.8,4)}
 function ground(){
  const size=compact?1536:3072,c=document.createElement('canvas');c.width=c.height=size;let v=c.getContext('2d');v.scale(size/50,size/50);v.translate(25,25);
  const oval=(x,z,w,h,col,r=0)=>{v.beginPath();v.ellipse(x,z,w,h,r,0,TAU);v.fillStyle=col;v.fill()};
  function land(w,h,col){v.fillStyle=col;v.beginPath();for(let i=0;i<=400;i++){let a=TAU*i/400,k=1+.009*Math.sin(23*a)+.007*Math.cos(13*a),f=t=>Math.sign(t)*Math.sqrt(Math.abs(t));v.lineTo(w*k*f(Math.cos(a)),h*k*f(Math.sin(a)))}v.closePath();v.fill()}
  land(22.9,19.03,'#c3f0db');land(22.78,18.86,'#fff5db');land(22.55,18.57,'#e7c181');land(22.38,18.36,'#ffe0a6');land(20.88,16.86,'#bd9e61');land(20.86,16.69,'#a6c956');land(20.55,16.52,'#92c957');
  for(let i=0;i<8400;i++){const x=rand()*41-20.5,z=rand()*33-16.5;if(coast(x/.94,z/.92)>1)continue; const r=rand()*.48;oval(x,z,r,r*.65,pick(['#9bcf622e','#73b75338','#b4d76538','#629e4f17']),rand()*PI)}
  for(let i=0;i<17500;i++){let x=rand()*43-21.5,z=rand()*35-17.5;if(coast(x/.93,z/.91)>.99)continue;let len=.015+rand()*.042;let col=pick(['#bddf70','#b7dc6b','#7dbc53','#78b74e','#dfdf7b']);oval(x,z,len,.025,col,-.7);if(i%3===0)oval(x-.06,z,.055,.021,col,.78)}
  v.lineJoin=v.lineCap='round';
  function stroke(pts,col,w){v.lineWidth=w;v.strokeStyle=col;v.beginPath();pts.forEach(([x,z])=>v.lineTo(x,z));v.stroke()}
  for(const [co,w] of [['#a6c653',2.67],['#d4be70',2.32],['#f6d593',2.15]])for(const line of paths)stroke(line,co,w);
  for(const line of paths)for(let i=1;i<line.length;i++){
   let [x,z]=line[i-1],[u,vv]=line[i],len=dist(u-x,vv-z),a=Math.atan2(vv-z,u-x);
   for(let j=0;j<len*12;j++){let t=rand(),r=rand()*1.96-.98;oval(x+(u-x)*t-Math.sin(a)*r,z+(vv-z)*t+Math.cos(a)*r,.018+rand()*.068,.026,pick(['#e8c17f','#ffe7b2','#f3cf89']),a)}
   for(let j=.28;j<len;j+=.53){let side=rand()*.3-.15;oval(x+Math.cos(a)*j-Math.sin(a)*side,z+Math.sin(a)*j+Math.cos(a)*side,.115+rand()*.15,.1,pick(['#f9dfa8','#ecc885','#f6daa4']),a+rand()*.5)}
  }
  for(const [,x,z] of houses){oval(x,z+1.42,3.12,1.48,'#d8b571');oval(x,z+1.42,3.01,1.4,'#f5d396')}
  // Irregular, concentric cobblestones at the post office.
  v.save();v.translate(-.35,1.15);oval(0,0,3.46,3.46,'#c59e68');oval(0,0,3.36,3.36,'#ddbd89');
  for(let i=0;i<8;i++){let r=.20+i*.425,n=3+4*i;for(let j=0;j<n;j++){let a=(j+i*.55)*TAU/n;v.beginPath();v.arc(0,0,r,a+.008,a+TAU/n-.008);v.strokeStyle=pick(i===7?['#fff0c8','#f5daa3','#fbdfa9']:['#f6d899','#f8e1b0','#edcf99','#f3d8a6','#f4dbab']);v.lineWidth=.396;v.stroke()}}
  v.restore();
  let river=Array.from({length:181},(_,i)=>[waterX(i*.24-21),i*.24-21]);
  for(const [co,w] of [['#6d9b43',2.88],['#bc964f',2.68],['#ffdf9b',2.53],['#adfbdb',2.39],['#4ac3b9',2.16],['#37b8b2',1.72]])stroke(river,co,w);
  for(let i=0;i<310;i++){let z=rand()*35-17.5;oval(waterX(z)+rand()*1.9-.95,z,.013+rand()*.12,.023,pick(['#74d8ca','#81dfcc','#54c8c0']))}
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=gl.capabilities.getMaxAnisotropy();
  const m=new T.Mesh(new T.PlaneGeometry(50,50),new T.MeshStandardMaterial({map:tx,alphaTest:.5,roughness:1}));m.rotation.x=-PI/2;m.receiveShadow=true;sc.add(m);
  const sea=new T.Mesh(new T.PlaneGeometry(180,180),new T.MeshStandardMaterial({color:0x37bac2,roughness:.68}));sea.rotation.x=-PI/2;sea.position.y=-.19;sc.add(sea);
  for(let i=0;i<390;i++){let x=rand()*74-37,z=rand()*61-30.5;if(coast(x/1.07,z/1.07)>1)dot(geoStatic,pick(['#87e0dd','#caede4','#56cdce']),x,-.176,z,.04+rand()*.34,.009,.038)}
  for(let i=0;i<32;i++){let z=-16+i*1.05;if(bridgeZ.some(b=>Math.abs(b-z)<1.08))continue;let a=dot(sc,0xd5fff2,waterX(z)+rand()*1.4-.7,.024,z,.15,.009,.024);waves.push(a)}
 }
 ground();
 function bridge(z){let x=waterX(z);let g=group(geoStatic,x,0,z);
  for(let i=-5;i<=5;i++){let y=.1+.18*(1-i*i/25);box(g,i%2?0xdb9857:0xe3a363,i*.344,y,0,.33,.14,2.4)}
  for(let side of [-1,1]){for(let i=-1;i<=1;i++){let u=i*1.68;
    log(g,0x93502e,u,.52,side*1.17,.123,1);log(g,0xf1bd67,u,1,side*1.17,.158,.11);ball(g,0xf7c769,u,1.09,side*1.17,.115,.12,.115)}
   for(let x of [-.86,.86]){let a=box(g,0xac6038,x,.82,side*1.17,1.81,.13,.14);a.rotation.z=-x*.16}
  }
 }
 bridgeZ.forEach(bridge);
 const groundY=(x,z)=>isBridge(z)&&Math.abs(x-waterX(z))<1.96?.16+.18*Math.max(0,1-((x-waterX(z))/1.85)**2):.026;
 // The packed post office uses a single vertex palette. Keep one draw per
 // part and encode finish and window light without splitting the meshes.
 function finishPost(g){
  const brass=new Set([0xffb92f,0xffc341,0xffcb36,0xffdb56,0xffc150]);
  const panes=new Set([0xffd364,0xffd064,0xffe783]);
  const paint=new T.MeshStandardMaterial({vertexColors:true});
  paint.defines={...paint.defines,POST_FINISH:1};
  const color=new T.Color(),v=new T.Vector3();
  g.updateMatrixWorld(true);
  g.traverse(m=>{
   if(!m.isMesh)return;
   const geo=m.geometry=m.geometry.clone(),{color:rgb,position}=geo.attributes;
   const finish=new Float32Array(rgb.count*2);
   for(let i=0;i<rgb.count;i++){
    const hex=color.fromBufferAttribute(rgb,i).getHex();
    v.fromBufferAttribute(position,i).applyMatrix4(m.matrixWorld);
    const metal=brass.has(hex),glass=panes.has(hex);
    finish[2*i]=metal?.29:glass?.22:m.name==='PostCrown'?.61:.87;
    finish[2*i+1]=glass?(hex===0xffe783?.7:.22+.42*clamp(v.y-.57,0,1)):0;
    // Warm reflected light under the eaves, deeper colour at the foot of the wall.
    const base=.68+.32*clamp(v.y/.72,0,1);
    const eave=m.name==='PostHall'?clamp((v.y-1.32)/.62,0,1):0;
    rgb.setXYZ(i,color.r*base*(1-.11*eave),color.g*base*(1-.21*eave),color.b*base*(1-.26*eave));
   }
   geo.setAttribute('finish',new T.BufferAttribute(finish,2));
   m.material=paint;
  });
  // Soft halos sit just in front of the two brass lamps. No extra light passes.
  const halo=new T.SpriteMaterial({map:diskTexture(true),color:0xffce68,depthWrite:false,
   blending:T.AdditiveBlending,opacity:.54});
  for(const side of [-1,1]){
   const sprite=new T.Sprite(halo);
   sprite.position.set(.81*side,1.49,1.94);sprite.scale.setScalar(1.06);g.add(sprite)
  }
 }
 function postShader(shader){
  shader.vertexShader='attribute vec2 finish; varying vec2 vFinish;\n'+shader.vertexShader.replace(
   '#include <begin_vertex>','#include <begin_vertex>\nvFinish=finish;');
  shader.fragmentShader='varying vec2 vFinish;\n'+shader.fragmentShader
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=vFinish.x;')
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.,.61,.16)*vFinish.y;');
 }
 // Painted porch signs share the same geometry as the Starbay roof ornaments.
 const porchPaint=new T.MeshStandardMaterial({vertexColors:true,roughness:.72});
 function porch(key,x,z){
  const badge={post:'station',home:'planter',lion:'sun',eagle:'college',badger:'farm',snake:'potion',train:'clock'}[key];
  const trim=(id,h,size)=>{
   const geometry=window.islandModels?.geometry('district','Trim_'+id);
   if(!geometry)return;
   const sign=new T.Mesh(geometry,porchPaint);
   sign.position.set(x+1.87,h,z+1.97);sign.scale.setScalar(size);
   sign.castShadow=sign.receiveShadow=true;geoStatic.add(sign)
  };
  if(!window.islandModels?.geometry('district','Trim_'+badge))return;
  log(geoStatic,0x854934,x+1.87,.49,z+1.97,.079,.98);
  log(geoStatic,0xf1ac40,x+1.87,.956,z+1.97,.231,.082);
  trim('planter',.045,1.95);
  trim(badge==='planter'?'rose':badge,badge==='sun'||key==='home'?1.32:1, key==='home'?2:1.33)
 }
 function house([key,x,z,title,host]){
  porch(key,x,z);
  const g=(key==='post'||key==='home'?window.islandModels?.house(key):null)||window.makeHouse(key);
  if(key==='post'&&g.getObjectByName('PostHall'))finishPost(g);
  g.position.set(x,.015,z);geoStatic.add(g);
  if(!g.children.length){box(g,0xffddae,0,1.36,0,4.9,2.65,3.5);ball(g,0xdf784a,0,2.7,0,3,1.5,2.4)}
  shade(geoStatic,x,z+.58,7.7,5.6);
  solids.push([x,z,2.77,2.04]);
  thing(key,x,z+2.38,title,key==='home'?'进屋布置':key==='train'?'去车站':key==='post'?'查看信箱':'敲门',2.45,1.53,{building:true,host,bx:x,bz:z});
 }
 houses.forEach(house);
 function shrub(g,x,z,s=1,bright=false){
  const co=bright?[0xb3d548,0x87bd38,0xa5ca42]:[0x63b254,0x509b44,0x70b944];shade(g,x,z,s*1.85,s*1.3);
  for(let j=-1;j<=1;j++)dot(g,co[j+1],x+j*s*.33,.32*s,z+rand()*.19,.46*s,(j?.42:.55)*s,.49*s);
  for(let j=0;j<5;j++)dot(g,bright?0xdbe86a:0xa4d657,x+rand()*s-.5*s,.7*s+rand()*.1,z+rand()*.4,.094*s,.057*s,.084*s)
 }
 function tree(x,z,s=1,tone=0,appleId){
  const g=group(geoStatic,x,0,z);g.scale.setScalar(s);shade(g,.08,.11,3.7,2.8);
  if(window.islandModels){
   g.add(window.islandModels.tree(tone));
   // Preserve the seed for all later plants and collectibles.
   for(let i=0;i<48;i++)rand()
  }else{
  log(g,0x985a36,0,.92,0,.271,1.87);
  log(g,0xac6a40,-.21,1.22,.035,.128,1,.53);log(g,0x895332,.19,1.19,0,.135,.94,-.55);
  for(let i=0;i<4;i++){let a=i*PI/2;ball(g,0x8d502a,.22*Math.cos(a),.09,.22*Math.sin(a),.17,.18,.22)}
  let c=[[0x57a936,0x79bb35,0x99cd46,0x3f962f],[0xe98644,0xefab38,0xffc64d,0xcd6837],[0x3d9a52,0x5db248,0x86c746,0x398b44],[0xed8884,0xffaba3,0xffc2a3,0xdf7780]][tone];
  ball(g,c[3],0,1.98,0,1.26,.94,1.19);
  for(let i=0;i<6;i++){let a=TAU*i/6+1.3;let r=.8+rand()*.1;
    ball(g,c[i%2],Math.cos(a)*.68,2.07+rand()*.27,Math.sin(a)*.68,r,.82,r*.91)}
  ball(g,c[1],-.08,2.77,-.08,1.15,.93,1.08);
  ball(g,c[2],-.21,3.16,-.03,.85,.69,.83);
  for(let i=0;i<18;i++){let a=rand()*TAU;let h=2.14+rand()*1.34,r=h>2.88?.89:1.39;
    let leaf=dot(g,i%2?c[2]:c[1],Math.cos(a)*r,h,Math.sin(a)*r,.114,.066,.084);leaf.rotation.y=a;leaf.rotation.z=.7*Math.sin(a)}
  }
  if(appleId){
    const set=group(sc,x,0,z);set.scale.setScalar(s);
    for(let [px,py,pz] of [[-.54,2.02,1.31],[.66,2.4,1.18],[.02,2.78,1.04],[-1.22,2.28,.45],[1.24,1.89,.43]]){
      ball(set,0xed4f36,px,py,pz,.185,.19,.178);dot(set,0xff9671,px-.05,py+.07,pz+.145,.036);
      log(set,0x764528,px,py+.205,pz,.02,.11,-.25);dot(set,0x437b29,px+.084,py+.209,pz,.093,.044,.051)}
    const th=thing(appleId,x,z,'苹果树','摇一摇',3.5*s,1.83,{kind:'apple',model:set});fruits.push(th)
  }
  solids.push([x,z,.48*s,.44*s]);
 }
 [[-5.55,-1.75,1.08,0,'apple1'],[1.68,-6.98,1.02,2,'apple2'],[-7.7,-5.8,1.18,1],[1.03,-10.1,1.03,2],[-2.24,-9.47,1.02,0],[-9.65,-6.7,.98,0],[4.05,-7.64,.9,1],[9.36,-5.12,1.1,0,'apple3'],[11.42,-1.68,.93,2],[-8.49,4.72,.81,2],[-11.9,4.5,.86,1,'apple4'],[3.84,6.85,.88,0,'apple5'],[10.15,5.12,.91,3],[-18,5.41,1.2,0],[-8.25,13.21,1.15,2],[-17,13.06,.85,1],[14.7,13.34,1,3],[17.38,4.4,1.01,2,'apple6'],[-17.52,-3,.86,1],[-11.16,-5.07,1.1,1],[8.8,13.7,.99,0],[-2.28,8.7,.75,2],[15,-4.34,1.17,0],[-9,-14,.9,1],[-5.65,-11,.94,0],[3.95,-12.65,1,2],[15.6,-8.45,.88,3],[-17.6,-10.1,1.11,1],[-17.2,-7.3,.98,1]].forEach(a=>tree(...a));
 for(let i=0;i<27;i++){let x=rand()*34-17,z=-14.7-rand();if(!creek(x,z))tree(x,z,.59+rand()*.48,pick([0,0,1,2]))}
 for(let i=0;i<17;i++){let x=(i%2?1:-1)*(18.28+rand()*1.3),z=rand()*21-11;tree(x,z,.76+rand()*.31,pick([0,0,1,2]))}
 function fence(x,z,n=3,r=0){
  let g=group(geoStatic,x,0,z);g.rotation.y=r; for(let i=0;i<n;i++){let a=i*.68;box(g,0xd49754,a,.388,0,.158,.77,.16);box(g,0xffda95,a,.79,0,.188,.088,.194);if(i<n-1)for(let j=0;j<2;j++)box(g,j?0xe9b774:0xc1824b,a+.34,.27+j*.31,-.04,.71,.13,.085)}
 }
 [[-7.8,.11,5,.11],[1.72,-.79,4,-.14],[-6.31,3.83,5,-.17],[2.01,4.06,3,.19],[-16,-6,6,.1],[-13,-5.4,4,.04],[8,-6.3,3,0],[13.85,-6.8,4,.15],[-11,10.72,4,-.3],[14.37,9.83,3,.2],[-12.26,4.89,4,0],[-5.1,-9.9,5,0],[-7.88,14,4,-.15],[9.6,12.8,5,-.05]].forEach(a=>fence(...a));
 function daisy(g,x,z,size,color){
   log(g,0x4a993c,x,.162*size,z,.021*size,.33*size);
   dot(g,0x83ba34,x-.065*size,.125*size,z,.112*size,.038*size,.054*size).rotation.z=-.44;
   let y=.354*size;
   for(let i=0;i<5;i++){let a=i*TAU/5;dot(g,color,x+Math.cos(a)*.09*size,y+.068*size*Math.sin(a),z-.06*size*Math.sin(a),.074*size,.078*size,.061*size)}
   dot(g,0xffad23,x,y+.029*size,z+.052*size,.067*size);
 }
 const flowerColors=[0xfff9df,0xffae32,0xff857a,0xffd34d,0xfff9ea];
 for(let [x,z,n] of [[-5,-.35,8],[3.23,-.39,9],[-4.73,4.22,10],[3.22,4.42,7],[5.14,2.84,6],[-9,4.29,4],[-13.8,3.1,8],[-9,-4.28,7],[11,11.87,6],[-15.35,10.08,7],[-11,12,8],[10,-6,9],[-12,-7.15,10],[3.46,8.17,6],[15.42,-5,10],[9,-1,6],[13,3,8],[-5,-11.15,7],[-3,7.77,6],[-8,8.1,6],[8,13.2,6],[15,12,6],[-18,4,6],[4.7,-4.5,7],[-8,1.35,5]]){
   for(let i=0;i<n;i++)daisy(geoStatic,x+rand()*1.52-.76,z+rand()*.78-.39,.61+rand()*.64,pick(flowerColors))
 }
 for(let [x,z,s] of [[-4.7,-1.36,.75],[-6.76,-1,.95],[1.97,-1.46,.8],[2.89,-1.35,.8],[-6,3.61,.81],[3.2,4.66,.95],[-8,0,.77],[-7.8,4.66,.85],[-10.68,4.46,.89],[-11,-6.28,1],[8.95,4.74,1],[9.1,-5.2,.8],[4.6,-6.83,.8],[15.6,6.1,1.26],[-17.1,6.3,1.21],[-14,12.3,.9],[10.86,12.51,.88],[14.85,-6,.8],[-12.43,-6,.74],[-3.13,8.7,.8],[-2.77,8.94,.9],[1.23,9.7,.9],[-3.4,-9,.98],[-18,-4,1.2],[2.38,-10,.85],[9,14.5,1.1]] )shrub(geoStatic,x,z,s,rand()<.22);
 for(let i=0;i<390;i++){let x=rand()*38-19,z=rand()*29-14.5;if(creek(x,z)||Math.abs(z-1.7)<1.3||Math.abs(x)<3.8&&Math.abs(z-1)<6||houses.some(h=>dist(h[1]-x,h[2]-z)<3.5))continue;
  for(let j=-1;j<=1;j++){let h=rand()*.095+.075;mesh(geoStatic,'leaf',pick([0x76bc39,0xa2cc31,0x5fa43b]),x+j*.058,h*.46,z,.044,h,.046,0,0,-j*.52)}
 }


 // Objects that children can actually use.
 function lamp(x,z){
   let g=group(geoStatic,x,0,z);log(g,0x175957,0,.83,0,.064,1.62);log(g,0x24675b,0,.17,0,.16,.34);
   for(let y of [.32,1.46,1.91])log(g,0xd89943,0,y,0,y===.32?.136:.188,.088);
   log(g,0xffdf83,0,1.696,0,.164,.39);mesh(g,'cone',0x226754,0,2.07,0,.31,.32,.31);dot(g,0xe3a43b,0,2.24,0,.071);
   for(let j of [-1,1])box(g,0x304d4a,j*.143,1.68,.064,.03,.45,.035)
 }
 [[-3.9,-.73],[2,-.8],[-3.4,4.11],[4.85,3.03],[8.88,3.1],[-7.1,9.1],[-10.5,-7.8],[9.7,-8.3],[2.6,14.6],[-6.35,14.6],[11.44,11.58]].forEach(v=>lamp(...v));
 function bench(x,z,a){let g=group(geoStatic,x,0,z);g.rotation.y=a;for(let d of [-1,1]){box(g,0x34675a,d*.68,.19,0,.096,.38,.45);box(g,0x34675a,d*.68,.54,-.2,.079,.77,.08)}
   for(let j=-1;j<=1;j++)box(g,0xcf8244,0,.432,j*.17,1.78,.08,.155);
   box(g,0xd38a49,0,.794,-.225,1.82,.226,.098);shade(g,0,0,2.47,1.22)
 }
 bench(-4.62,3.32,-.19);bench(-8.87,-7.94,0);bench(14.8,-8.67,0);bench(2.93,8.15,.32);
 function flagLine(x1,x2,z){
  for(const x of [x1,x2]){log(geoStatic,0xa5653e,x,1.25,z,.052,2.5);ball(geoStatic,0xe5a94c,x,2.57,z,.101)}
  for(let i=0;i<9;i++){
    let frac=(i+.5)/9,x=x1+frac*(x2-x1),y=2.4-.42*Math.sin(frac*PI);
    let m=box(geoStatic,0xb87c4a,x,y,z,(x2-x1)/9+.045,.023,.023);m.rotation.z=-.28*Math.cos(frac*PI);
    let f=mesh(geoStatic,'cone',[0xf08e3a,0xf8d465,0x32a39a,0xf06b54][i%4],x,y-.14,z,.161,.295,.029);f.rotation.z=PI;
  }
 }
 flagLine(-7.68,-4.27,-3.12);flagLine(2.1,5.4,-6.3);flagLine(-3.65,1.71,9.58);
 function flowersAt(id,x,z,hue){
  let g=group(sc,x,0,z);for(let j=0;j<3;j++)daisy(g,j*.2-.21,Math.sin(j*3)*.1,1.25+rand()*.38,hue);shade(g,0,0,1.27,.9);
  let a=thing(id,x,z,'雏菊','摘一朵',.65,1.25,{kind:'daisy',model:g});pickups.push(a)
 }
 [[-2.87,4.12],[3.61,3.64],[-6.9,.71],[9.52,-.4],[-8.43,7.57],[2.62,-6.09],[-15.2,10.54],[14.4,10.69]].forEach(([x,z],i)=>flowersAt('bloom'+i,x,z,pick(flowerColors)));
 for(let [i,x,z] of [[0,-4.8,16.93],[1,2.43,17.01],[2,-9.28,16.45],[3,20.8,-3],[4,-20.78,2],[5,11.3,16.7]]){
  let g=group(sc,x,.02,z);for(let j=-2;j<=2;j++){let b=dot(g,j%2?0xffbda2:0xffeee2,j*.088,.1,0,.11,.13,.26);b.rotation.y=-j*.31}shade(g,0,0,.93,.8);
  pickups.push(thing('shell'+i,x,z,'彩纹贝壳','捡贝壳',.4,1.4,{kind:'shell',model:g}))
 }
 for(let [i,x,z] of [[0,4.85,-.04],[1,5.03,5.7],[2,1.5,16.76],[3,8.23,-5.96]]){
   let sign=group(geoStatic,x,0,z);log(sign,0x855b36,0,.374,0,.06,.76);box(sign,0xb37842,0,.88,0,.89,.55,.12);box(sign,0xffe6ae,0,.88,.063,.78,.456,.015);
   dot(sign,0x278e95,.047,.88,.09,.214,.117,.032);dot(sign,0x22444a,.14,.91,.115,.023);mesh(sign,'cone',0x278e95,-.163,.88,.09,.14,.2,.019,0,0,-PI/2);
   thing('fish'+i,x,z,'垂钓点','抛竿钓鱼',1.45,1.7,{kind:'fish'});
   const bob=group(sc,i===2?x:waterX(z),i===2?-.19:.015,i===2?18.75:z);
   ball(bob,0x257e81,0,0,0,.28,.028,.123);mesh(bob,'cone',0x267e83,-.27,0,0,.102,.22,.11,0,0,-PI/2);bobs.push(bob)
 }
 const plots=[];
 for(let i=0;i<3;i++){
   const x=-12.65+i*1.16,z=5.14;box(geoStatic,0x885834,x,.03,z,1.08,.09,1.07);
   for(let j=-1;j<=1;j++)dot(geoStatic,0xb98347,x,.075,z+.32*j,.5,.067,.132);
   let g=group(sc,x,0,z);for(let j=-1;j<=1;j++)daisy(g,.24*j,.14*Math.cos(j*3),1.45,pick(flowerColors));
   plots.push(thing('plot'+i,x,z,'暖阳花圃','照料花圃',1.03,1.33,{kind:'plot',model:g}))
 }
 for(let [i,x,z] of [[0,-2.92,2.46],[1,3.93,3.09],[2,-10.23,6.55],[3,9.63,-2.47],[4,-8.21,-5.16],[5,12,12.75]]){
   const g=group(sc,x,1,z);dot(g,0x57383d,0,0,0,.034,.04,.112);
   const wings=[-1,1].map(k=>{let wing=group(g);dot(wing,i%2?0xffb62c:0xfff4d7,.105*k,0,.02,.126,.028,.116);dot(wing,i%2?0xff7d2d:0xffab92,.083*k,.004,-.093,.075,.024,.084);return wing});
   const b=thing('butterfly'+i,x,z,'花间蝴蝶','观察蝴蝶',1.43,1.65,{model:g,kind:'butterfly',wings});birds.push(b);
 }

 // The locations of shared objects follow decisions made in the letters.
 const keeps=[];
 function keep(id,q,locations,label,action,h){
   const g=group(sc);let a=thing(id,0,0,label,action,h,1.55,{model:g,kind:'memory',q,locations});g.visible=false;keeps.push(a);return g
 }
 const kiosk=keep('stall','M2-5',[[3.46,14.28],[3.46,14.28],[3.46,14.28]],'试味摊','去试味',2.17);
 for(let w of [-.86,.86])log(kiosk,0x996037,w,1,0,.058,2);
 box(kiosk,0xc4854e,0,.42,0,1.9,.85,.81);box(kiosk,0xdfaf65,0,.88,0,2.07,.09,.95);
 for(let i=-3;i<4;i++){let m=box(kiosk,i%2?0xfff1cd:0xde6244,i*.316,2,0,.316,.093,1.35);m.rotation.x=.18;dot(kiosk,i%2?0xfff1cd:0xde6244,i*.316,1.847,.622,.161,.147,.073)}
 for(let i=0;i<8;i++)dot(kiosk,[0x64c4c6,0xf78876,0xf5ca5a][i%3],-.63+i*.17,1,.19,.092,.083,.127);shade(kiosk,0,0,3,1.7);
 const chess=keep('chess','M5-5',[[-16.01,5.4],[-10.37,8.1],[-5.65,6.9]],'巫师棋桌','来下棋',1.15);
 box(chess,0x915231,0,.676,0,1.45,.15,1.4);
 for(let j of [-.54,.54])for(let k of [-.54,.54])log(chess,0x85452b,j,.32,k,.087,.65);
 for(let i=0;i<6;i++)for(let j=0;j<6;j++){let x=(i-2.5)*.202,z=(j-2.5)*.202;box(chess,(i+j)%2===0?0xf7d697:0x9b5736,x,.77,z,.204,.039,.204);if(j===0||j===5){log(chess,j?0xffeeae:0x563528,x,.864,z,.073,.16);dot(chess,j?0xffeeae:0x563528,x,.959,z,.079)}}
 shade(chess,0,0,2.58,2.34);
 const picnic=keep('picnic','S4-3',[[-7.38,8.29],[-2.53,-.16],[9.84,11.74]],'野餐布','去野餐',.85);
 for(let i=0;i<6;i++)for(let j=0;j<4;j++)box(picnic,(i+j)%2?0xffe9c9:0xe67a61,(i-2.5)*.36,.044,(j-1.5)*.36,.363,.036,.36);
 box(picnic,0xb46e3c,-.46,.22,-.15,.61,.34,.48);box(picnic,0xf0c47a,-.46,.416,-.15,.68,.068,.54);
 for(let i=0;i<3;i++)dot(picnic,0xffc76c,.25+i*.23,.16,.15,.112,.091,.173);
 function frameStand(g){for(let d of [-1,1])log(g,0x845331,d*.37,.49,0,.051,.99);box(g,0x9b5734,0,.91,0,1.13,.85,.12);box(g,0xffecbb,0,.91,.064,1,.73,.05);box(g,0x96d4c1,0,.958,.101,.88,.51,.033);for(let j=0;j<5;j++)dot(g,[0xd78345,0xffecbe,0xcc8663,0xd4b072,0x69a553][j],(j-2)*.162,.859,.145,.09,.123,.045)}
 frameStand(keep('frame','M7-5',[[-8.2,1.09],[-3.23,-1.14],[1.49,14.61]],'纪念合照','看合照',1.5));
 frameStand(keep('display','M1-5',[null,[-15.52,9.14],[-11.64,1.24]],'画片展','看画片',1.47));
 const mill=group(geoStatic,-6.61,0,5.54);solids.push([-6.61,5.54,.76,.76]);
 log(mill,0xffdfae,0,1.18,0,.7,2.34);mesh(mill,'cone',0xc3623e,0,2.68,0,.97,1.05,.97);
 box(mill,0x236956,0,.476,.651,.49,.915,.122);
 const rotor=group(sc,-6.61,2.18,6.39);
 for(let j=0;j<4;j++){let wing=group(rotor);wing.rotation.z=j*Math.PI/2;box(wing,0xa56838,0,.79,0,.082,1.58,.105);box(wing,0xffedbb,.136,.927,0,.28,1.082,.087);for(let k=0;k<4;k++)box(wing,0xd69c5c,.132,.428+k*.32,.061,.369,.044,.048)}
 ball(rotor,0x9b5832,0,0,.095,.195);ball(rotor,0xeaae4d,0,0,.24,.1);
 const party=group(sc);
 for(let i=0;i<15;i++){
  let x=i*.555-4.1,y=3.09-.61*Math.sin(i/14*PI);const m=dot(party,i%2?0xffbc45:0xff7c4f,x,y,-1.4,.138,.186,.134);
  m.material.emissive.setHex(i%2?0xe67715:0xe14512);log(party,0x945232,x,y+.15,-1.4,.06,.088)
 }
 for(let i=0;i<39;i++){let m=dot(party,0xffe695,rand()*11-5.5,.88+rand()*2.1,rand()*6-1,.018+rand()*.027);m.material.emissive.setHex(0xffb92f);fireflies.push(m)}
 const curtain={value:new T.Vector4(-10,-10,0,0)};
 // A dithered aperture in foreground geometry keeps the walking character visible behind roofs.
 geoStatic.traverse(m=>{if(!m.isMesh||m.material.transparent||m.material.userData.aperture)return;
   m.material.userData.aperture=true;
   m.material.onBeforeCompile=shader=>{
     if(m.material.defines?.POST_FINISH)postShader(shader);
     shader.uniforms.aperture=curtain;
     shader.fragmentShader='uniform vec4 aperture;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',
     '#include <clipping_planes_fragment>\nif(gl_FragCoord.z < aperture.z){vec2 uvp=(gl_FragCoord.xy-aperture.xy)/aperture.w; float fade=smoothstep(.80,1.38,length(uvp*vec2(1.12,1.))); if(fract(dot(floor(gl_FragCoord.xy),vec2(.7549,.5698)))>fade)discard;}');
   }
 });

 // Batch repeated static geometry; do not batch moving animals or personal collectibles.
 function batch(){
   geoStatic.updateMatrixWorld(true);const buckets=new Map();
   geoStatic.traverse(m=>{
     if(m.userData.clockHand||!m.isMesh||Array.isArray(m.material)||m.isInstancedMesh)return;
     const key=m.geometry.uuid+'-'+m.material.uuid;
     if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(m)
   });
   for(const list of buckets.values()){
     if(list.length<2)continue;
     let a=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);
     a.castShadow=list.some(m=>m.castShadow);a.receiveShadow=list[0].receiveShadow;
     list.forEach((m,i)=>{a.setMatrixAt(i,m.matrixWorld);m.removeFromParent()});a.computeBoundingSphere();sc.add(a)
   }
 }
 batch();gl.shadowMap.needsUpdate=true;
 const minute=sc.getObjectByName('station-minute'),hour=sc.getObjectByName('station-hour');
 const letter=group(sc,.55,.85,15.15);
 box(letter,0xfff2cb,0,0,0,.72,.46,.085);
 for(let sign of [-1,1])log(letter,0xde9953,sign*.165,.077,.052,.018,.41,-sign*.92);
 ball(letter,0xbf4637,0,-.04,.07,.09,.09,.04);
 thing('arrival',.55,15.15,'入学信','捡起入学信',1.04,1.62);
 const chimes=group(sc,-.7,2.79,14.12);
 for(let i=0;i<12;i++)dot(chimes,0xffdf6c,.56*Math.sin(i*PI/6),.56*Math.cos(i*PI/6),0,.043,.043,.043);

 const castMat=shadowMat.clone();castMat.opacity=.56;
 function actor(name,x,z,player=false){
  const g=window.makeVillager(name,opt.wardrobe.modelLook(name));g.position.set(x,.03,z);sc.add(g);
  g.traverse(m=>{if(m.isMesh)m.castShadow=false});
  const shadow=shade(sc,x,z,1.48,.93);
  // A second, offset penumbra follows the sun without refreshing the island shadow map.
  const cast=shade(sc,x,z,1.32,2.24,.043);
  cast.rotation.order='YXZ';cast.rotation.y=-.93;
  cast.material=castMat;
  function follow(){
   const p=g.position;
   shadow.position.set(p.x,p.y+.018,p.z);
   cast.position.set(p.x+.38,p.y+.016,p.z-.29)
  }
  if(!player){const a=thing(name,x,z,name,'聊一聊',1.91,2.18,{npc:true,model:g,ox:x,oz:z,follow});people.push(a)}
  return {g,follow}
 }
 const pos=S.position||[-.53,2.68],player=actor('绵绵',pos[0],pos[1],true);
 actor('咕噜',1.13,1.69);actor('木子',-12.06,-8.32);actor('淼大爷',11.85,-8.26);actor('白白',11.85,10.61);actor('小谷子',-12.73,10.64);
 player.g.rotation.y=-.24;
 const P=player.g.position, keys=new Set(), cameraPos=new T.Vector3(P.x,0,P.z-2.28);
 let path=[], destination=null,joy=null,auto=false,waiting=0,lastZone='',lastNear=null,runKey=false,first=true;
 const touch=document.getElementById('stick'), knob=touch.firstElementChild;
 const goalRing=new T.Mesh(new T.RingGeometry(.195,.25,32),new T.MeshBasicMaterial({color:0xffffdf,transparent:true,opacity:.86,side:T.DoubleSide}));goalRing.rotation.x=-PI/2;sc.add(goalRing);
 const camV=new T.Vector3(),plane=new T.Plane(new T.Vector3(0,1,0),0),ray=new T.Raycaster(),step=.4,obscure=new T.Vector3();
 function blocked(x,z){
   if(coast(x,z)>.99||(creek(x,z)&&!isBridge(z)))return true;
   return solids.some(r=>Math.abs(x-r[0])<r[2]&&Math.abs(z-r[1])<r[3]);
 }
 function walkable(x,z,tx,tz){
   const n=Math.ceil(dist(tx-x,tz-z)/.15);
   for(let i=1;i<=n;i++)if(blocked(x+(tx-x)*i/n,z+(tz-z)*i/n))return false;
   return true;
 }
 // Flood from the player, stop by the closest reachable point, then smooth the route.
 const W=113,H=93,total=W*H;
 const ix=k=>((k%W)-56)*step,iz=k=>(Math.floor(k/W)-46)*step;
 let grid=new Uint8Array(total);
 function rebuildPaths(){for(let k=0;k<total;k++)grid[k]=Number(!blocked(ix(k),iz(k)))}
 rebuildPaths();
 opt.guard.mount({sc,thing,shade});
 const magic=opt.wilds.mount({T,sc,group,mesh,ball,box,log,shade,thing,things,P,waterX,fordZ,rebuildPaths});
 function route(tx,tz){
   let start=Math.round(P.x/step)+56+(Math.round(P.z/step)+46)*W;
   if(walkable(P.x,P.z,tx,tz))return [[tx,tz]];
   const queue=new Int32Array(total),prev=new Int32Array(total);prev.fill(-1);
   let best=start,min=Infinity,head=0,tail=0;queue[tail++]=start;prev[start]=start;
   while(head<tail){const a=queue[head++],d=(ix(a)-tx)**2+(iz(a)-tz)**2;
     if(d<min){min=d;best=a;if(min<.09)break}
     for(let b of [a-1,a+1,a+W,a-W])if(grid[b]&&prev[b]===-1){prev[b]=a;queue[tail++]=b}
   }
   const back=[];for(let v=best;v!==start;v=prev[v])back.push([ix(v),iz(v)]);back.reverse();
   let result=[],px=P.x,pz=P.z;
   for(let i=0;i<back.length;){let j=back.length-1;while(j>i&&!walkable(px,pz,...back[j]))j--;[px,pz]=back[j];result.push(back[j]);i=j+1}return result;
 }
 function available(a){if(a.kind==='wild'||a.kind==='shadow')return a.model.visible&&S.journey.intro===7;if(a.id==='arrival')return S.journey.intro===1;if(a.kind==='memory')return a.model.visible;return !a.kind||a.kind==='plot'||a.kind==='fish'||!until(a.id)}
 function near(a){return a&&available(a)&&dist(P.x-a.x,P.z-a.z)<=a.reach}
 function nearest(){
  if(S.journey.intro<7){const goal=things.get(opt.target());if(near(goal))return goal}
  let best=null,d=99;for(let a of things.values()){let r=dist(P.x-a.x,P.z-a.z);
   if(r>a.reach||!available(a))continue;r-=a.npc?.42:a.building?.16:0;if(r<d){best=a;d=r}}
  return best
 }
 function cancel(){path=[];destination=null;auto=false;joy=null;keys.clear();touch.hidden=true;goalRing.visible=false}
 function turnTo(actor,angle,dt){
  const delta=angle-actor.rotation.y;
  actor.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(first||reduced.matches?1:1-Math.exp(-dt*9))
 }
 let partner=null;
 function meet(a){cancel();if(!a||!available(a))return;
  partner=a.npc?a:null;
  player.g.rotation.y=Math.atan2(a.x-P.x,a.z-P.z);if(a.npc)a.model.rotation.y=Math.atan2(P.x-a.x,P.z-a.z);opt.interact(a)}
 function go(id){
   const a=things.get(id);if(!a||!available(a))return false;
   cancel();if(near(a)&&!a.approach){meet(a);return true}
   // Stand beside the apparatus so the player does not hide moving parts.
   path=a.approach?route(...a.approach):route(a.x,a.z);destination=a;auto=true;return true
 }
 function action(){const a=nearest();if(a)meet(a);else opt.empty()}
 function screen(x,y,z){camV.set(x,y,z).project(cam);return {x:(camV.x+1)*.5*width,y:(1-camV.y)*.5*height}}
 // Sample the actual walkable path. Only requested while the tutorial is idle.
 function guidePath(){
   const a=things.get(opt.target());
   if(!a)return [];
   const points=[screen(P.x,groundY(P.x,P.z),P.z)];
   for(const [x,z] of route(a.x,a.z))points.push(screen(x,groundY(x,z),z));
   return points;
 }
 function tap(x,y){
   if(opt.wilds.tap(x,y,screen))return;
   // The envelope floats above its ground anchor, directly in front of the station.
   if(letter.visible){
    const p=screen(letter.position.x,letter.position.y,letter.position.z);
    if(dist(x-p.x,y-p.y)<=Math.max(24,width/span*.52))return go('arrival');
   }
   let best=null,score=1.02,ppu=width/span;
   for(let a of things.values()){
    if(!available(a))continue;
    let p=screen(a.bx??a.x,a.h*(a.building?.75:.5),a.bz??a.z);
    let r=dist((p.x-x)/Math.max(21,ppu*(a.building?2.32:a.npc?.71:a.kind==='apple'?1.02:.52)),(p.y-y)/Math.max(22,ppu*(a.building?1.95:a.npc?.98:a.h*.48)));
    if(r<score){best=a;score=r}
   }
   if(best)return go(best.id);
   ray.setFromCamera({x:x/width*2-1,y:1-y/height*2},cam);ray.ray.intersectPlane(plane,camV);
   cancel();path=route(clamp(camV.x,-21.5,21.5),clamp(camV.z,-17.65,17.65));
 }
 canvas.addEventListener('pointerdown',e=>{if(opt.paused()||e.button!==0||joy)return;canvas.setPointerCapture(e.pointerId);joy={sx:e.clientX,sy:e.clientY,dx:0,dz:0,id:e.pointerId,drag:false}});
 canvas.addEventListener('pointermove',e=>{if(!joy||joy.id!==e.pointerId)return;
   const x=e.clientX-joy.sx,z=e.clientY-joy.sy,n=dist(x,z);if(n<8&&!joy.drag)return;
   if(!joy.drag)opt.wilds.move();joy.drag=true;path=[];destination=null;auto=false;joy.dx=x/Math.max(36,n);joy.dz=z/Math.max(36,n);
   touch.hidden=false;touch.style.left=joy.sx+'px';touch.style.top=joy.sy+'px';knob.style.transform='translate('+joy.dx*32+'px,'+joy.dz*32+'px)';
 });
 canvas.addEventListener('pointerup',e=>{if(!joy||joy.id!==e.pointerId)return;let j=joy;joy=null;touch.hidden=true;if(!j.drag&&!opt.paused())tap(e.clientX,e.clientY)});
 canvas.addEventListener('pointercancel',cancel);window.addEventListener('blur',cancel);
 const codes=['KeyW','KeyA','KeyS','KeyD','ArrowRight','ArrowUp','ArrowLeft','ArrowDown','ShiftRight','ShiftLeft'];
 window.addEventListener('keydown',e=>{if(opt.paused()||e.metaKey||e.ctrlKey||e.altKey)return;
  if(codes.includes(e.code)){opt.wilds.move();keys.add(e.code);path=[];destination=null;auto=false;e.preventDefault()}
  if((e.code==='KeyE'||e.code==='Space'||e.code==='Enter')&&!e.repeat&&!(e.target.closest('button')&&e.code!=='KeyE')){e.preventDefault();action()}
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));
 const down=(a,b)=>Number(keys.has(a)||keys.has(b));
 function drive(dt,t){
  let dx=down('ArrowRight','KeyD')-down('ArrowLeft','KeyA'),dz=down('ArrowDown','KeyS')-down('ArrowUp','KeyW'),len=dist(dx,dz),speed=down('ShiftLeft','ShiftRight')?6.6:4.32;
  if(joy?.drag){dx=joy.dx;dz=joy.dz;len=dist(dx,dz);speed=5*Math.min(1,len)}
  if(destination&&!destination.approach&&dist(P.x-destination.x,P.z-destination.z)<Math.min(destination.reach-.1,destination.npc?1.4:1.02)){meet(destination);return false}
  while(path.length&&dist(path[0][0]-P.x,path[0][1]-P.z)<.055)path.shift();
  if(path.length){dx=path[0][0]-P.x;dz=path[0][1]-P.z;len=dist(dx,dz);speed=Math.min(auto?6:4.85,len/dt)}
  else if(destination){const dest=destination;cancel();if(near(dest))meet(dest);else opt.toast('再靠近一点，试试从另一边过来。');return false}
  if(!len)return false;
  let x=P.x+dx/len*speed*dt,z=P.z+dz/len*speed*dt;
  if(path.length||!blocked(x,P.z))P.x=x;if(path.length||!blocked(P.x,z))P.z=z;
  const angle=Math.atan2(dx,dz)-player.g.rotation.y;
  player.g.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*15);
  P.y=groundY(P.x,P.z);
  if(t>waiting){waiting=t+.245;opt.step?.()}
  return true
 }
 function refresh(){
  magic.refresh();
  letter.visible=S.journey.intro===1;chimes.visible=S.journey.finished===7;
  if(S.journey.finished===7&&!things.has('斯内普'))actor('斯内普',-7.8,2.2);
  opt.wardrobe.dress(player.g,'绵绵');
  people.forEach(p=>opt.wardrobe.dress(p.model,p.name));
  party.visible=S.done.includes('M7');
  keeps.forEach(a=>{
   const ev=S.events[a.q];let i=ev?opt.choiceIndex(a.q,ev.choice):-1;const pt=a.locations[i];a.model.visible=!!pt;
   if(pt){[a.x,a.z]=pt;a.model.position.set(a.x,0,a.z);if(a.id==='stall')a.name=ev.choice}
  });
  for(let a of [...fruits,...pickups,...birds])a.model.visible=available(a);
  for(let a of plots){let planted=S.garden[a.id];a.model.visible=!!planted;
   if(planted)a.model.scale.setScalar(planted.ready&&planted.ready<=Date.now()?1.42:planted.ready?.77:.4)}
  let night=S.evening;
  sky.intensity=night?1.09:1.86;sky.color.setHex(night?0xaaa1f4:0xfff9ed);sky.groundColor.setHex(night?0x777cbc:0xd3e6cc);
  sun.color.setHex(night?0xffae7c:0xffecd4);sun.intensity=night?1.02:2.09;fill.intensity=night?.52:.37;
 }
 function zone(){
   const x=P.x,z=P.z;
   if(z>=15.95||Math.abs(x)>19.9)return '贝壳海岸';
   if(z>10&&Math.abs(x)<6.5)return '南岸车站';
   if(x<-7&&z<3.65&&z>-4.8)return '小屋花径';
   if(x<-5&&z<=-4.8)return '格兰芬多 · 飞行坡';
   if(x>6&&z<0)return '拉文克劳 · 观星塔';
   if(x<-5&&z>3.65)return '赫奇帕奇 · 暖阳花园';
   if(x>7.7&&z>=0)return '斯莱特林 · 月影湖湾';
   if(Math.abs(x-waterX(z))<2.55)return '风铃溪';
   return '邮局广场'
 }
 function resize(){
  width=innerWidth;height=innerHeight;
  const aspect=width/height;span=Math.max(9.4,Math.min(23,aspect*10.25));
  Object.assign(cam,{left:-span/2,right:span/2,top:span/aspect/2,bottom:-span/aspect/2});cam.updateProjectionMatrix();
 }
 resize();refresh();
 // A few pooled motes connect the lantern to the silver leaves or the cloak to the clock.
 const embroidery=group(sc),glint=new T.MeshBasicMaterial({color:0xfff5a9});
 const motes=Array.from({length:10},()=>{const m=new T.Mesh(geo.berry,glint);embroidery.add(m);return m});
 const sprig=group(embroidery,-12,1.09,9.5);
 for(const d of [-1,1])mesh(sprig,'leaf',0xb9f6e3,d*.14,0,0,.11,.257,.08,0,0,-d*.71);
 function clothingMagic(t){
  const look=S.wardrobe.look,lantern=look[3]===3&&dist(P.x+12,P.z-9.5)<5;
  const starry=look[2]===4&&chimes.visible&&dist(P.x+.7,P.z-14.12)<5;
  embroidery.visible=lantern||starry;
  if(!embroidery.visible)return;
  sprig.visible=lantern;
  for(let i=0;i<motes.length;i++){
   const m=motes[i],u=(t*.36+i/motes.length)%1,a=TAU*u;
   m.scale.setScalar(.047+.026*Math.sin(2*a));
   if(lantern){
    const theta=player.g.rotation.y+.86;
    m.position.set(P.x+(sprig.position.x-P.x)*u+.53*Math.sin(theta)*(1-u),.55+u*.6+Math.sin(a*.5)*.81,P.z+(sprig.position.z-P.z)*u+.53*Math.cos(theta)*(1-u)+.19*Math.sin(2*a))
   }else{
    const angle=TAU*i/motes.length+t*.22;
    m.position.set(P.x+.69*Math.cos(angle),P.y+.39+.22*Math.sin(2*a),P.z+.69*Math.sin(angle))
   }
  }
 }
 let wasMoving=false,savedAt=0;
 function render(t,dt){
  if(opt.guard.frame(gl,dt,width,height,reduced.matches))return;
  const paused=opt.paused();
  if(paused&&!first&&opt.covered())return;
  if(letter.visible){letter.position.y=.86+(reduced.matches?0:.13*Math.sin(t*2.2));letter.rotation.z=reduced.matches?0:Math.sin(t)*.12}
  if(chimes.visible&&minute&&hour){
   minute.rotation.z=-t*.63;hour.rotation.z=-t*.0525;
   chimes.rotation.z=t*.22;
  }
  const moving=!paused&&drive(dt,t);
  if((wasMoving&&(!moving||t-savedAt>1.25))){S.position=[P.x,P.z];opt.save();savedAt=t}
  wasMoving=moving;
  opt.guard.animate(reduced.matches?0:t,P);
  clothingMagic(reduced.matches?0:t);
  player.g.userData.animate(t,moving);player.follow();
  people.forEach((p,i)=>{const nearPlayer=dist(p.x-P.x,p.z-P.z)<3.0;
   let u=0;if(!nearPlayer&&p!==destination&&!paused){
    const nx=p.ox+Math.sin(t*.42+i)*.72,nz=p.oz+.34*Math.sin(t*.69+2*i);
    u=dist(nx-p.x,nz-p.z);p.x+=(nx-p.x)*Math.min(1,dt*1.7);p.z+=(nz-p.z)*Math.min(1,dt*1.7)
   }
   if(!paused){
    const angle=nearPlayer?Math.atan2(P.x-p.x,P.z-p.z):Math.sin(t*.57+i)*.7;
    turnTo(p.model,angle,dt);
    if(!first&&nearPlayer&&!p.near&&!reduced.matches)p.greeting=t;
    p.near=nearPlayer;
   }
   const elapsed=t-p.greeting;
   const nod=!reduced.matches&&elapsed>=0&&elapsed<.78?Math.sin(elapsed*PI/.78)**2:0;
   p.model.position.set(p.x,.032,p.z);p.follow();p.model.userData.animate(t+i,u>.16,nod)
  });
  for(let [i,b] of birds.entries()){let a=t*1.83+i*2;b.model.position.set(b.x+.26*Math.cos(a),.88+.23*Math.sin(t*2.35+i),b.z+.18*Math.sin(a));b.model.rotation.y=a*.71;b.wings.forEach((w,j)=>w.rotation.z=Math.sin(t*16+i)*(j?1:-1)*.92)}
  waves.forEach((m,i)=>m.scale.x=.106+.08*Math.sin(t*2+i));
  bobs.forEach((m,i)=>{if(i!==2)m.position.x=waterX(m.position.z)+.56*Math.cos(t*.96+i);m.rotation.y=i+Math.sin(t*.75)*1.66});
  goalRing.visible=!!path.length&&!paused;
  if(path.length){let [x,z]=path[path.length-1];goalRing.position.set(x,groundY(x,z)+.036,z);goalRing.scale.setScalar(1+.12*Math.cos(t*6))}
  rotor.rotation.z=t*.42;
  if(party.visible)fireflies.forEach((m,i)=>{m.position.y=1.15+.78*Math.sin(t+i*2.12);m.visible=Math.sin(t*1.5+i*4)>.07});
  let damp=first||reduced.matches?1:1-Math.exp(-dt*6.8),focus=paused&&document.body.dataset.mode==='talk',desired=focus?(height>width?1.02:1.44):-2.28;
  if(!paused)partner=null;
  let targetX=P.x,targetZ=P.z+desired,portraitZoom=1.15;
  // Fit both actors in the space above the letter, including on narrow screens.
  if(focus&&partner){
   // Open the pair slightly toward the camera while keeping their eyeline inward.
   if(Math.abs(partner.x-P.x)>.42){
    const side=Math.sign(partner.x-P.x);
    turnTo(player.g,side*1.02,dt);
    turnTo(partner.model,-side*1.02,dt)
   }
   const letter=document.querySelector('#overlay .postDialogue');
   const room=letter?.offsetTop||height*.5;
   const depth=Math.abs(partner.z-P.z)*Math.sin(tilt);
   portraitZoom=clamp(Math.min(room*span/(width*(2.64+depth)),span/(Math.abs(partner.x-P.x)+2.5)),.9,1.85);
   targetX=(P.x+partner.x)/2;
   targetZ=(P.z+partner.z)/2+((height-room)*.5*span/(width*portraitZoom)-.93*Math.cos(tilt))/Math.sin(tilt);
  }
  cameraPos.x+=(targetX-cameraPos.x)*damp;cameraPos.z+=(targetZ-cameraPos.z)*damp;
  const vista=magic.frame(t,dt,reduced.matches);
  if(vista){
   cameraPos.x+=(vista.x-P.x)*damp;
   cameraPos.z+=(vista.z-P.z-desired)*damp;
  }
  const zoom=vista?Math.min(1,span/10.7,span*height/width/7.5):focus?portraitZoom:1;
  if(Math.abs(cam.zoom-zoom)>.001){cam.zoom+=(zoom-cam.zoom)*damp;cam.updateProjectionMatrix()}
  cam.position.set(cameraPos.x,26*Math.sin(tilt),cameraPos.z+26*Math.cos(tilt));cam.lookAt(cameraPos.x,0,cameraPos.z);cam.updateMatrixWorld();
  const cl=obscure.set(P.x,P.y+.84,P.z).project(cam),pr=gl.getPixelRatio();
  curtain.value.set((1+cl.x)*.5*width*pr,(1+cl.y)*.5*height*pr,(1+cl.z)*.5-.012,width/span*cam.zoom*pr*1.13);
  const ne=nearest(),tr=things.get(opt.target());
  opt.hud({near:ne,zone:zone(),player:{x:P.x,z:P.z},moving,auto:!!destination,target:tr,screen:tr&&screen(tr.x,tr.h+.12,tr.z)});
  gl.render(sc,cam);
  first=false;opt.islandRendered()
 }
 setInterval(refresh,1500);
 return {render,resize,go,action,cancel,refresh,things,nearest,screen,guidePath,zone,position:P,renderInfo:()=>gl.info.render};
};
})();

// Orthographic island. The rail geometry and the wheels sample the same curves.
window.createBayRailway=function(motion){
 'use strict';
 const T=THREE,renderer=new T.WebGLRenderer({antialias:true,alpha:true}),scene=new T.Scene();
 const cam=new T.OrthographicCamera(-1,1,1,-1,.1,100),sun=new T.DirectionalLight(0xffeccb,2.1);
 sun.position.set(-5,8,3);scene.add(sun,new T.HemisphereLight(0xfffaff,0xb9a3a4,1.8));
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 const cube=new T.BoxGeometry(),round=new T.IcosahedronGeometry(.5,1),pine=new T.ConeGeometry(.5,1,9);
 const shape=new T.Shape();
 shape.moveTo(-.4,-.5);
 shape.lineTo(.4,-.5).quadraticCurveTo(.5,-.5,.5,-.4).lineTo(.5,.4).quadraticCurveTo(.5,.5,.4,.5)
  .lineTo(-.4,.5).quadraticCurveTo(-.5,.5,-.5,.4).lineTo(-.5,-.4).quadraticCurveTo(-.5,-.5,-.4,-.5);
 const slab=new T.ExtrudeGeometry(shape,{depth:1,bevelThickness:.08,bevelSize:.018,bevelSegments:2,curveSegments:3});
 slab.center();slab.rotateX(-Math.PI/2);
 const paint=new T.MeshStandardMaterial({roughness:.87,flatShading:true});
 const island=new T.Group(),car=new T.Group(),pivot=new T.Group();scene.add(island,car,pivot);
 let animation=0;
 const riders=Array.from({length:3},()=>new T.Group());
 scene.add(...riders);
 // Group by geometry. Each batch shares its material and uses per-instance colours.
 const stamp=new T.Object3D(),batches=new Map();
 function part(parent,geo,color,x,y,z,w,h,d,angle=0){
  stamp.position.set(x,y,z);stamp.scale.set(w,h,d);stamp.rotation.y=angle;stamp.updateMatrix();
  if(!batches.has(parent))batches.set(parent,new Map());
  const bucket=batches.get(parent);
  if(!bucket.has(geo))bucket.set(geo,[]);
  bucket.get(geo).push([stamp.matrix.clone(),new T.Color(color)])
 }
 const box=(group,...args)=>part(group,cube,...args);
 const pad=(group,...args)=>part(group,slab,...args);
 const ball=(...args)=>part(island,round,...args);
 function build(){
  for(const [parent,items] of batches)for(const [geo,parts] of items){
   const batch=new T.InstancedMesh(geo,paint,parts.length);
   parts.forEach(([m,c],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,c)});
   parent.add(batch)
  }
  batches.clear()
 }
 function clear(group){for(const m of group.children)m.dispose();group.clear()}
 const red=0xe34b32,ink=0x223e50,cream=0xffe6ac,wood=0xa15b39,teal=0x127c7c;
 pad(car,ink,0,.12,0,.74,.1,.39);
 pad(car,red,0,.22,0,.76,.18,.44);
 pad(car,cream,0,.43,0,.73,.30,.43);
 for(const i of [-1,0,1])box(car,ink,i*.226,.443,0,.18,.201,.474);
 box(car,ink,.37,.44,0,.019,.19,.31);
 pad(car,red,0,.612,0,.816,.085,.486);
 pad(car,0xff8c4b,0,.66,0,.622,.02,.334);
 pad(car,cream,-.04,.686,0,.36,.046,.225);
 box(car,ink,-.04,.72,0,.22,.026,.105);
 for(const side of [-1,1]){
  part(car,round,0xfff8ba,.381,.23,.116*side,.066,.084,.086);
  for(const x of [-.25,.25])part(car,round,ink,x,.107,.194*side,.145,.145,.059)
 }
 riders.forEach((r,i)=>{
  const coat=[0xf25136,0x4991da,0x9744b5][i];
  part(r,round,coat,0,.158,0,.217,.257,.175);
  part(r,round,0xffc890,0,.337,.028,.229,.219,.223);
  part(r,round,ink,0,.405,-.011,.264,.15,.252);
  pad(r,i===1?cream:0xffbe35,0,.47,0,.26,.091,.24);
  for(const side of [-1,1]){
   box(r,ink,side*.042,.34,.13,.023,.039,.015);
   part(r,round,ink,side*.052,.04,.02,.098,.09,.153)
  }
  part(r,round,0xffc890,.122,.29,.04,.07,.099,.063)
 });
 build();
 const edge=(x,z,k)=>[x+.5*Math.sin(k*Math.PI/2),z-.5*Math.cos(k*Math.PI/2)];
 function rail(parent,mask,x,z,active,ghost=false){
  const [a,b]=[0,1,2,3].filter(k=>mask&(1<<k)).map(k=>edge(x,z,k));
  const samples=Array.from({length:13},(_,j)=>{
   const t=j/12;
   return [x+(a[0]-x)*(1-t)**2+(b[0]-x)*t*t,z+(a[1]-z)*(1-t)**2+(b[1]-z)*t*t]
  });
  for(let k=0;k<12;k++){
   const [u,v]=samples[k],[r,s]=samples[k+1],len=Math.hypot(u-r,v-s),dx=(r-u)/len,dz=(s-v)/len;
   const midX=(u+r)/2,midZ=(v+s)/2,angle=Math.atan2(-dz,dx);
   if(!ghost&&k%3===1)box(parent,wood,midX,.025,midZ,.102,.052,.486,angle);
   for(const side of [-.133,.133]){
    const px=midX-dz*side,pz=midZ+dx*side;
    if(ghost){box(parent,0x527f8d,px,.016,pz,len+.026,.02,.038,angle);continue}
    box(parent,active?0xae5221:ink,px,.065,pz,len+.037,.055,.065,angle);
    box(parent,active?0xffcc46:0x5d7884,px,.096,pz,len+.031,.012,.027,angle)
   }
  }
  return samples
 }
 function garden(x,z,i){
  ball(0x639655,x+.056,.018,z+.087,.8,.03,.62);
  if(i%4===1){
   pad(island,cream,x,.17,z,.54,.34,.49);
   box(island,wood,x,.15,z+.25,.126,.25,.03);
   for(let k=0;k<4;k++)pad(island,i%3?0xe66536:teal,x,.36+k*.074,z,.666,.087,.62-k*.148);
   box(island,wood,x+.16,.56,z-.11,.105,.349,.119)
  }else{
   box(island,wood,x,.2,z,.1,.38,.1);
   if(i%3)for(let j=0;j<3;j++)part(island,pine,[0x197452,0x309650,0x70bb53][j],x,.36+.178*j,z,.72-j*.13,.53,.72-j*.13,i);
   else{
    ball(0x419c51,x,.41,z,.68,.62,.72);
    ball(0x87c755,x-.065,.573,z,.52,.46,.52)
   }
  }
  for(let k=0;k<4;k++){
   const u=x-.36+.15*k,v=z+.33+.05*Math.cos(k*2);
   ball(0x479952,u,.069,v,.19,.175,.19);ball(k%2?0xfff9c7:0xff9554,u,.15,v,.103,.095,.103)
  }
 }
 function terminal(x,z){
  pad(island,wood,x,-.095,z,.98,.19,.95);
  pad(island,cream,x,.191,z,.724,.39,.66);
  for(let i=-1;i<=1;i++)box(island,ink,x+i*.218,.189,z+.33,.139,i?.165:.35,.03);
  for(let k=0;k<4;k++)pad(island,k%2?teal:0x216779,x,.428+k*.064,z,.84-k*.07,.075,.76-k*.167);
  box(island,wood,x,.852,z,.035,.462,.035);box(island,red,x+.134,1,z,.254,.168,.06);
  pad(island,red,x,.372,z+.396,.695,.035,.165);
  for(const side of [-1,1])box(island,cream,x+.19*side,.38,z+.4,.091,.045,.17)
 }
 function render(board,g,{trial=false,rotated=-1,reverse=false,onStop=()=>{}}={}){
  cancelAnimationFrame(animation);clear(island);clear(pivot);
  const {n,start,end}=g,canvas=renderer.domElement;
  if(canvas.parentNode!==board)board.prepend(canvas);
  const w=n+2.4,h=n+1.28,center=(n-1)/2;
  if(canvas.dataset.size!==String(n)){
   renderer.setSize(Math.round(w*111),Math.round(h*.8*111),false);canvas.dataset.size=n
  }
  cam.left=-w/2;cam.right=w/2;cam.top=h*.4;cam.bottom=-cam.top;
  cam.position.set(center,16,center+12);cam.lookAt(center,0,center);cam.updateProjectionMatrix();
  const {path,served}=BayPuzzles.track(g),segments=[];
  pivot.rotation.y=0;pivot.position.set(rotated%n,0,Math.floor(rotated/n));
  for(const [i,mask] of g.board.entries()){
   const x=i%n,z=Math.floor(i/n),lit=path.includes(i),fork=g.switches[i],bridge=g.bridges.includes(i);
   const spin=i===rotated&&!fork;
   if(bridge){
    pad(island,0x228fad,x,-.18,z,.993,.048,.991);
    for(let j=-2;j<=2;j++)box(island,j%2?0xe39657:0xf4b76d,x,-.063,z+.195*j,.88,.088,.17);
    for(const side of [-1,1])for(const edge of [-1,1])box(island,wood,x+.39*side,.013,z+.4*edge,.079,.18,.079)
   }else{
    pad(island,0xa47856,x,-.202,z,.965,.252,.965);
    pad(island,!mask?0x95c957:lit?0xffc147:fork?0x79ced6:0xf2d69a,x,-.069,z,.947,.125,.947)
   }
   if(!mask){garden(x,z,i+g.level);continue}
   if(fork)rail(island,mask===fork?g.solution[i]:fork,x,z,false,true);
   segments[i]=spin?rail(pivot,mask,0,0,lit).map(([a,b])=>[a+x,b+z]):rail(island,mask,x,z,lit)
  }
  const sy=Math.floor(start/n),ey=Math.floor(end/n);
  pad(island,wood,-1.05,-.09,sy,1.08,.187,.82);
  rail(island,10,-1,sy,true);
  terminal(n+.05,ey);
  build();
  const track=[[-1.07,sy],[-.87,sy],[-.68,sy]],pauses=[];
  for(const i of path){
   const [x,z]=track.at(-1),samples=segments[i];
   const distance=([a,b])=>Math.hypot(a-x,b-z);
   if(distance(samples[0])>distance(samples.at(-1)))samples.reverse();
   if(track.length>3)track.pop();
   const stop=g.stops.indexOf(i);
   if(stop>=0&&stop<served){
    pauses.push([track.length+6,stop]);track.push(...samples.slice(0,6),...Array(11).fill(samples[6]),...samples.slice(6))
   }else track.push(...samples)
  }
  riders.forEach((r,k)=>{
   const stop=g.stops[k];
   r.visible=stop!=null;
   if(r.visible)r.position.set(stop%n-.29,0,Math.floor(stop/n)+.35)
  });
  const ride=trial||g.won,spin=rotated>=0&&!g.switches[rotated],startTime=performance.now();
  const rotation=spin?148:0,duration=motion.matches?0:rotation+(ride?Math.min(4300,600+path.length*158+pauses.length*290):0);
  let angle=0;const boarding=pauses.slice();
  function frame(now){
   const elapsed=now-startTime,t=duration?Math.min(1,elapsed/Math.max(1,rotation)):1;
   pivot.rotation.y=spin?(reverse?-1:1)*Math.PI/2*(1-t)**3:0;
   pivot.position.y=spin?Math.sin(t*Math.PI)*.105:0;
   const f=ride?(duration?Math.max(0,Math.min(1,(elapsed-rotation)/(duration-rotation))):1):0;
   const p=f*(track.length-1),j=Math.min(track.length-2,Math.floor(p));
   const [x,z]=track[j],[u,v]=track[j+1];
   if(x!==u||z!==v)angle=Math.atan2(z-v,u-x);
   car.position.set(x+(u-x)*(p-j),.053,z+(v-z)*(p-j));car.rotation.y=angle;
   for(const [at,k] of boarding){
    const r=riders[k],t=Math.max(0,Math.min(1,(p-at)/8)),stop=g.stops[k];
    r.position.set((stop%n-.29)*(1-t)+car.position.x*t,.16*Math.sin(t*Math.PI), (Math.floor(stop/n)+.35)*(1-t)+car.position.z*t);
    r.visible=t<1
   }
   while(pauses.length&&p>=pauses[0][0])onStop(pauses.shift()[1]);
   renderer.render(scene,cam);
   if(elapsed<duration)animation=requestAnimationFrame(frame)
  }
  frame(startTime);return duration
 }
 return {render,stop(){cancelAnimationFrame(animation)},dispose(){
  cancelAnimationFrame(animation);[island,car,pivot,...riders].forEach(clear);
  for(const geo of [cube,slab,pine,round])geo.dispose();
  paint.dispose();renderer.dispose();renderer.forceContextLoss()
 }}
};

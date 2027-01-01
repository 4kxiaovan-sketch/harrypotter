// Rain occupies the scene in world units and is depth-tested against the city.
window.createStarbayRain=function(scene,model){
 'use strict';
 const T=THREE,{N,x,z,at,near,hall}=StarbayRules;
 const maxDrops=480,maxSplashes=46;
 const parts=new Float32Array(maxDrops*6),seeds=new Float32Array(maxDrops*5);
 const linesGeo=new T.BufferGeometry(),lineAttr=new T.BufferAttribute(parts,3);
 lineAttr.setUsage(T.DynamicDrawUsage);linesGeo.setAttribute('position',lineAttr);
 const shades=new Float32Array(maxDrops*6);
 for(let i=0;i<maxDrops;i++)shades.set([.49,.65,.77,.81,.93,1],i*6);
 linesGeo.setAttribute('color',new T.BufferAttribute(shades,3));
 const linePaint=new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.50,depthWrite:false});
 const rain=new T.LineSegments(linesGeo,linePaint);
 rain.name='星湾岛 · 3D 雨滴';rain.frustumCulled=false;
 const ringGeo=new T.RingGeometry(.78,1,14).rotateX(-Math.PI*.5);
 const rippleAlpha=new T.InstancedBufferAttribute(new Float32Array(maxSplashes),1);
 rippleAlpha.setUsage(T.DynamicDrawUsage);ringGeo.setAttribute('rippleAlpha',rippleAlpha);
 const ringPaint=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`attribute float rippleAlpha;
   varying float alpha;
   void main(){
    alpha=rippleAlpha;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.0);
   }`,
  fragmentShader:`varying float alpha;
   void main(){gl_FragColor=vec4(.76,.88,.94,alpha);}`
 });
 const rings=new T.InstancedMesh(ringGeo,ringPaint,maxSplashes);
 rings.name='星湾岛 · 雨滴涟漪';rings.frustumCulled=false;rings.instanceMatrix.setUsage(T.DynamicDrawUsage);
 const splashes=Array.from({length:maxSplashes},()=>({x:0,z:0,y:0,age:1}));
 const puddleGeo=new T.PlaneGeometry(1,1).rotateX(-Math.PI*.5);
 const puddleOval=new T.CircleGeometry(1,14).rotateX(-Math.PI*.5);
 const puddlePaint=new T.MeshPhongMaterial({color:0x46596a,specular:0xc7dfeb,shininess:105,transparent:true,opacity:0,depthWrite:false});
 const wetPaint=new T.MeshPhongMaterial({color:0x647585,specular:0xb4cfdd,shininess:74,transparent:true,opacity:0,depthWrite:false,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const pose=new T.Object3D();
 let wetRoad=null,puddles=null,lastNetwork,wetness=0,ready=false,cursor=0;
 scene.add(rain,rings);rain.visible=rings.visible=false;
 const flakes=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xf7fbff}),420);
 flakes.name='星湾岛 · 飘雪';flakes.frustumCulled=false;flakes.visible=false;scene.add(flakes);
 let winterTime=0,rainTime=0;
 function snowfall(active,dt,cx,cz,compact){
  flakes.visible=active;if(!active)return;
  winterTime+=dt;
  flakes.count=compact?210:420;
  const span=compact?11:16,wrap=v=>v-span*Math.floor(v/span+.5);
  for(let i=0;i<flakes.count;i++){
   const t=winterTime*(.42+(i%9)*.04);
   pose.position.set(cx+wrap(i*7.337-cx+.43*t+.19*Math.sin(t+i)),7-(t+i*4.117)%7,
    cz+wrap(i*3.714-cz+.23*Math.sin(i+t*1.4)));
   pose.scale.setScalar(.008+.003*(i%5));pose.updateMatrix();flakes.setMatrixAt(i,pose.matrix)
  }
  flakes.instanceMatrix.needsUpdate=true
 }
 function rebuildWetRoad(){
  if(wetRoad){scene.remove(wetRoad);wetRoad.dispose();wetRoad=null}
  if(puddles){scene.remove(puddles);puddles.dispose();puddles=null}
  const {s}=model,patches=[],pools=[];
  s.lots.forEach((lot,i)=>{
   if(lot?.id!=='road')return;
   patches.push([x(i),z(i),.66,.66]);
   if(i%3!==0)pools.push([x(i)+.14*Math.sin(i),z(i)+.17*Math.cos(i),.105+(i%5)*.017,.07+(i%4)*.013]);

   for(const j of near(i)){
    if(s.lots[j]?.id!=='road'&&j!==hall)continue;
    const dx=x(j)-x(i),dz=z(j)-z(i);
    patches.push([x(i)+dx*.41,z(i)+dz*.41,dx?.18:.66,dz?.18:.66])
   }
  });
  if(!patches.length)return;
  wetRoad=new T.InstancedMesh(puddleGeo,wetPaint,patches.length);
  wetRoad.name='星湾岛 · 雨后湿路面';
  patches.forEach(([x,z,w,d],i)=>{
   pose.position.set(x,.042,z);pose.scale.set(w,1,d);pose.updateMatrix();wetRoad.setMatrixAt(i,pose.matrix)
  });
  wetRoad.visible=false;scene.add(wetRoad);
  if(pools.length){
   puddles=new T.InstancedMesh(puddleOval,puddlePaint,pools.length);
   puddles.name='星湾岛 · 道路浅水洼';
   pools.forEach(([x,z,w,d],i)=>{
    pose.position.set(x,.046,z);pose.scale.set(w,1,d);pose.rotation.y=i*.83;
    pose.updateMatrix();puddles.setMatrixAt(i,pose.matrix)
   });
   pose.rotation.y=0;puddles.visible=false;scene.add(puddles)
  }
 }
 function drop(i,cx,cz,span,scattered){
  seeds[i]=cx+(Math.random()-.5)*span;
  seeds[i+1]=scattered?Math.random()*7+.15:5.6+Math.random()*2.7;
  seeds[i+2]=cz+(Math.random()-.5)*span;
  seeds[i+3]=6.6+Math.random()*4.7;
  seeds[i+4]=.15+Math.random()*.24
 }
 function update(dt,weather,cx,cz,groundHeight,reduced,compact,indoors){
  snowfall(weather==='snow'&&!indoors&&!reduced,dt,cx,cz,compact);
  const enabled=weather==='rain'&&!indoors;
  const intensity=enabled?1:0;
  wetness+=(intensity-wetness)*Math.min(1,dt*1.8);
  if(reduced&&enabled)wetness=1;
  if(lastNetwork!==model.m.net&&(enabled||wetRoad)){lastNetwork=model.m.net;rebuildWetRoad()}
  wetPaint.opacity=wetness*.61;
  if(wetRoad)wetRoad.visible=wetness>.025;
  puddlePaint.opacity=wetness*.46;
  if(puddles)puddles.visible=wetness>.24;
  rain.visible=rings.visible=enabled&&!reduced;
  if(!enabled||reduced){ready=false;return}
  const count=compact?245:maxDrops,span=compact?12:17;
  // Reserve a few streaks for runoff at nearby cottage eaves.
  let drips=0;
  for(let row=Math.max(0,Math.floor(cz)-4);row<=Math.min(N-1,cz+4)&&drips<24;row++){
   for(let col=Math.max(0,Math.floor(cx)-5);col<=Math.min(N-1,cx+5)&&drips<24;col++){
    const lot=model.s.lots[at(col,row)];if(lot?.id!=='home')continue;
    const a=lot.rot*Math.PI/2,dx=.417*Math.cos(a),dz=-.417*Math.sin(a);
    for(const side of [-1,1]){
     const phase=(rainTime*1.63+col*.73+row*.13+side*.19)%1;
     const y=(.083+lot.lv*.31)*(1-phase*phase)+.045;
     const k=(count-1-drips++)*6;
     parts[k]=parts[k+3]=col+side*dx+.19*Math.sin(a);
     parts[k+2]=parts[k+5]=row+side*dz+.19*Math.cos(a);
     parts[k+1]=y+.052;parts[k+4]=y
    }
   }
  }
  rainTime+=dt;
  const restart=!ready;
  if(restart)for(const ripple of splashes)ripple.age=1;
  for(let j=0;j<count-drips;j++){
   const i=j*5,k=j*6;
   if(restart||Math.abs(seeds[i]-cx)>span*.6||Math.abs(seeds[i+2]-cz)>span*.6)drop(i,cx,cz,span,true);
   seeds[i]+=.95*dt;seeds[i+1]-=seeds[i+3]*dt;seeds[i+2]-=.32*dt;
   const y=groundHeight(seeds[i],seeds[i+2]);
   if(seeds[i+1]<y){
    if(j%3===0&&y>=.02&&y<.13&&Math.hypot(seeds[i]-cx,seeds[i+2]-cz)<5.5){
     const ripple=splashes[cursor++%maxSplashes];
     ripple.x=seeds[i];ripple.z=seeds[i+2];ripple.y=y;ripple.age=0
    }
    drop(i,cx,cz,span,false)
   }
   const x=seeds[i],y0=seeds[i+1],z=seeds[i+2],length=seeds[i+4];
   parts[k]=x-length*.115;parts[k+1]=y0+length;parts[k+2]=z+length*.045;
   parts[k+3]=x;parts[k+4]=y0;parts[k+5]=z
  }
  let visible=0;
  for(const ripple of splashes){
   ripple.age+=dt;
   if(ripple.age>=.34)continue;
   const radius=.015+ripple.age*.31;
   pose.position.set(ripple.x,ripple.y+.008,ripple.z);pose.scale.set(radius,1,radius);pose.updateMatrix();
   rippleAlpha.setX(visible,.43*(1-ripple.age/.34));rings.setMatrixAt(visible++,pose.matrix)
  }
  rings.count=visible;rings.instanceMatrix.needsUpdate=true;rippleAlpha.needsUpdate=true;
  lineAttr.needsUpdate=true;linesGeo.setDrawRange(0,count*2);
  ready=true
 }
 return {update,dispose(){
  scene.remove(rain,rings,flakes);flakes.dispose();flakes.material.dispose();flakes.geometry.dispose();if(wetRoad){scene.remove(wetRoad);wetRoad.dispose()}
  if(puddles){scene.remove(puddles);puddles.dispose()}
  puddleOval.dispose();puddlePaint.dispose();rings.dispose();linesGeo.dispose();linePaint.dispose();ringGeo.dispose();ringPaint.dispose();puddleGeo.dispose();wetPaint.dispose()
 }}
};

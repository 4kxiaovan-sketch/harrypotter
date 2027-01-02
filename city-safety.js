// Movement, coverage and incident resolution all use the live street network.
window.createBaySafety=function(model,raw){
 'use strict';
 const R=StarbayRules,{s}=model,{x,z,near,zoneAt,dist,hall}=R;
 const road=i=>Number.isInteger(i)&&s.lots[i]?.id==='road';
 const kinds=['游客遗失行李','迷路的小精灵','夜间噪音投诉','雾中寻找旅客','雨后清理树枝','集市人群疏导'];
 const incident=e=>e&&road(e.i)&&Number.isInteger(e.kind)&&kinds[e.kind]?{i:e.i,kind:e.kind,day:Math.max(1,Math.min(s.day,Math.floor(+e.day)||1))}:null;
 const state=s.security={
  auto:raw?.auto!==false,route:Array.isArray(raw?.route)?raw.route.filter(road).slice(0,8):[],
  area:Number.isInteger(raw?.area)&&raw.area>=0&&raw.area<R.size?zoneAt(raw.area):-1,
  total:Number.isSafeInteger(raw?.total)&&raw.total>=0?raw.total:0,
  log:Array.isArray(raw?.log)?raw.log.slice(0,5).map(incident).filter(Boolean):[],
  call:incident(raw?.call),sent:!!raw?.sent
 };
 let network,night,power,streets=[],posts=[],lights=[],squads=[],scores={},districts=[],mean=0,wait=raw?.total?90:32;
 let assigned=null,activeTime=0,lastCheck=0;
 const reachable=i=>road(i)&&model.m.net.has(i);
 // City hall can have disconnected streets on opposite sides. Never cut through the building.
 function path(a,b){
  if(!reachable(a)||!reachable(b))return [];
  const q=[a],prev=new Map([[a,-1]]);
  for(let k=0;k<q.length;k++){
   const i=q[k];
   if(i===b){
    const result=[];
    for(let j=i;j!==-1;j=prev.get(j))result.push(j);
    return result.reverse()
   }
   for(const j of near(i))if(reachable(j)&&!prev.has(j)){prev.set(j,i);q.push(j)}
  }
  return []
 }
 function coverage(){
  const areas=new Map();
  scores={};
  for(const i of streets){
   const zone=zoneAt(i),connected=reachable(i);
   const lit=power&&lights.some(p=>dist(i,p.i)<=p.radius);
   const post=posts.some(p=>dist(i,p.i)<=p.radius);
   const patrol=squads.some(u=>dist(i,u.cell)<=2);
   const alert=state.call&&dist(i,state.call.i)<=2;
   const score=Math.min(100,Math.max(0,60+(connected?10:-30)+(lit?10:night?-14:0)+(post?18:0)+(patrol?12:0)-(alert?20:0)));
   scores[i]={score,lit,post,patrol,connected};
   if(!areas.has(zone))areas.set(zone,{zone,cells:[],sum:0,lit:0,post:0,patrol:0});
   const a=areas.get(zone);a.cells.push(i);a.sum+=score;a.lit+=lit;a.post+=post;a.patrol+=patrol
  }
  districts=[...areas.values()];
  for(const a of districts)a.score=Math.round(a.sum/a.cells.length);
  districts.sort((a,b)=>a.score-b.score);
  mean=streets.length?Math.round(districts.reduce((sum,a)=>sum+a.sum,0)/streets.length):0
 }
 function unit(cell,car){
  return {cell,car,steps:[],t:0,index:0,angle:0,rest:0,service:0}
 }
 function send(){
  if(!state.call||assigned)return false;
  let best;
  for(const u of squads){
   const route=path(u.steps[0]??u.cell,state.call.i);
   if(!route.length)continue;
   const eta=(route.length-1+(u.steps.length?1-u.t:0))/(u.car?1.6:.74);
   if(!best||eta<best.eta)best={u,route,eta}
  }
  if(!best)return false;
  assigned=best.u;
  assigned.steps=assigned.steps.length?best.route:best.route.slice(1);
  assigned.rest=0;assigned.service=0;state.sent=true;return true
 }
 function refresh(){
  if(network!==model.m.net){
   network=model.m.net;streets=[];posts=[];lights=[];squads=[];assigned=null;
   s.lots.forEach((b,i)=>{
    if(!b)return;
    if(b.id==='road')streets.push(i);
    if(!model.m.active.has(i))return;
    if(b.id==='lamp'||b.id==='beaconHall')lights.push({i,radius:b.id==='lamp'?3:R.facility(b).radius});
    if(b.id==='police'||b.id==='watch')posts.push({i,radius:R.facility(b).radius})
   });
   const starts=near(hall).filter(reachable);
   for(const i of starts)if(!squads.some(u=>path(u.cell,i).length))squads.push(unit(i,false));
   for(const {i:j} of posts)if(s.lots[j].id==='police'){
    const start=near(j).find(reachable);
    if(start!=null&&squads.length<12)squads.push(unit(start,true))
   }
   // If a stop disappears or is cut off, resume free patrol instead of freezing at one stop.
   if(state.route.some((i,k)=>!reachable(i)||k&&!path(state.route[k-1],i).length)||state.route.length===1)state.route=[];
   if(!streets.some(i=>reachable(i)&&zoneAt(i)===state.area))state.area=-1;
   if(!state.call||!road(state.call.i)){state.call=null;state.sent=false}
   if(state.sent&&!send())state.sent=false;
   night=null
  }
  const powered=model.m.energy>=model.m.powerNeed;
  if(night!==s.night||power!==powered){night=s.night;power=powered;coverage()}
 }
 function setRoute(route,area=-1){
  if(route.length===1||route.length>8||route.some((i,k)=>!reachable(i)||k&&!path(route[k-1],i).length))return false;
  state.route=route.slice();state.area=area;
  for(const u of squads)if(u!==assigned){u.steps=u.steps.slice(0,1);u.index=0;u.rest=0}
  return true
 }
 function next(u){
  const points=state.route;
  if(points.length){
   if(points[u.index]===u.cell)u.index=(u.index+1)%points.length;
   const route=path(u.cell,points[u.index]);
   if(route.length){u.steps=route.slice(1);return}
  }
  const possible=streets.filter(i=>reachable(i)&&i!==u.cell);
  const local=possible.filter(i=>zoneAt(i)===state.area);
  const pool=local.length?local:possible;
  if(!pool.length)return;
  const pick=()=>pool[Math.floor(Math.random()*pool.length)];
  const goal=[pick(),pick(),pick()].sort((a,b)=>scores[a].score-scores[b].score)[0];
  u.steps=path(u.cell,goal).slice(1)
 }
 function tick(dt){
  refresh();activeTime+=dt;
  let message='';
  if(!state.call&&streets.length&&(wait-=dt)<=0){
   const pool=streets.filter(reachable);
   if(pool.length){
    const pick=()=>pool[Math.floor(Math.random()*pool.length)];
    const i=[pick(),pick()].sort((a,b)=>scores[a].score-scores[b].score)[0];
    const kind=s.weather==='fog'?3:s.weather==='rain'?4:s.night?2:near(i).some(j=>s.lots[j]?.id==='market')?5:Math.floor(Math.random()*2);
    state.call={i,kind,day:s.day};message=kinds[kind];coverage()
   }
  }
  if(state.call&&!assigned&&state.auto&&reachable(state.call.i))send();
  for(const u of squads){
   if(u===assigned&&u.cell===state.call.i&&!u.steps.length){
    if((u.service+=dt)>=6){
     state.log.unshift(state.call);state.log.length=Math.min(5,state.log.length);
     state.total++;state.call=null;state.sent=false;assigned=null;
     u.service=0;s.money+=20;wait=Math.max(65,70+mean-model.m.pop/20);
     message='巡逻队已办结 · 市政金 +20';coverage()
    }
    continue
   }
   if(!u.steps.length&&(u.rest-=dt)<=0){next(u);u.rest=1.25}
   if(!u.steps.length)continue;
   const dest=u.steps[0];
   u.angle=Math.atan2(x(dest)-x(u.cell),z(dest)-z(u.cell));
   u.t+=dt*(u.car?1.6:.74)*(s.weather==='fog'?.75:1);
   if(u.t>=1){u.cell=u.steps.shift();u.t=0;u.rest=.45}
  }
  if(activeTime-lastCheck>2){lastCheck=activeTime;coverage()}
  return message
 }
 refresh();
 return {state,kinds,path,send,refresh,tick,setRoute,reachable,get units(){return squads},get assigned(){return assigned},
  get score(){return mean},get districts(){return districts},get scores(){return scores}}
};

// A shared box batch for uniforms and cars, plus rounded heads and wheels.
window.createBayPatrolView=function(scene,model){
 const T=THREE,R=StarbayRules,{x,z}=R;
 const paint=new T.MeshStandardMaterial({roughness:.75}),glow=new T.MeshBasicMaterial();
 const batch=(geometry,material)=>{
  const mesh=new T.InstancedMesh(geometry,material,384);
  mesh.frustumCulled=false;mesh.count=0;scene.add(mesh);return mesh
 };
 const box=batch(new T.BoxGeometry(),paint),round=batch(new T.SphereGeometry(.5,10,8),paint),light=batch(new T.BoxGeometry(),glow);
 const meshes=[box,round,light],base=new T.Object3D(),piece=new T.Object3D(),color=new T.Color();
 const navy=0x173555,blue=0x235cb1,gold=0xffc350,white=0xfff5da;
 function part(mesh,c,a,b,d,w,h,l,tilt=0){
  piece.position.set(a,b,d);piece.scale.set(w,h,l);piece.rotation.x=tilt;piece.updateMatrix();
  mesh.setColorAt(mesh.count,color.setHex(c));mesh.setMatrixAt(mesh.count++,piece.matrix.premultiply(base.matrix))
 }
 let time=0;
 function frame(dt,reduced){
  time+=dt;
  for(const m of meshes)m.count=0;
  const guard=model.guard;
  if(!guard)return;
  for(const u of guard.units){
   const i=u.cell,j=u.steps[0]??i;
   const a=x(i)+(x(j)-x(i))*u.t,b=z(i)+(z(j)-z(i))*u.t;
   const offset=u.car?-.09:.21;
   base.position.set(a+Math.cos(u.angle)*offset,.05+R.streetRise(model.s,a,b),b-Math.sin(u.angle)*offset);
   base.rotation.y=u.angle;base.updateMatrix();
   if(u.car){
    part(box,navy,0,.105,0,.32,.115,.56);
    part(box,white,0,.173,0,.324,.09,.54);
    part(box,0x356281,0,.25,-.024,.274,.112,.305);
    part(box,white,0,.313,-.024,.294,.034,.321);
    part(box,blue,0,.203,.202,.31,.045,.14);
    for(const k of [-1,1]){
     for(const q of [-1,1])part(round,0x26313b,k*.154,.079,q*.173,.074,.145,.145);
     part(box,blue,k*.163,.16,0,.014,.054,.35);
     part(box,gold,k*.175,.166,0,.018,.072,.063);
     part(light,0xffedab,k*.105,.145,.282,.072,.045,.015);
     part(light,0xff6342,k*.105,.145,-.282,.072,.042,.015);
     part(light,guard.assigned===u&&!reduced&&Math.sin(time*5)*k>0?white:k>0?0x489aff:0xff5353,k*.057,.356,0,.105,.052,.06)
    }
   }else{
    const step=i===j||reduced?0:Math.sin(time*9);
    for(const k of [-1,1]){
     part(box,navy,.035*k,.074,.032*k*step,.052,.143,.056,.48*k*step);
     part(box,blue,.084*k,.196,-.032*k*step,.05,.152,.062,-.42*k*step);
     part(round,0xffca93,.084*k,.122,-.061*k*step,.048,.058,.055)
    }
    part(box,blue,0,.21,0,.14,.16,.097);
    part(box,navy,0,.155,0,.15,.028,.103);
    part(box,gold,.032,.24,.052,.029,.034,.008);
    part(round,0xffcb98,0,.346,0,.191,.186,.175);
    part(round,navy,0,.392,-.019,.21,.13,.189);
    for(const k of [-1,1])part(round,navy,k*.041,.333,.078,.018,.026,.015);
    part(round,blue,0,.434,0,.235,.09,.217);
    part(box,navy,0,.401,.075,.177,.022,.107);
    part(box,gold,0,.432,.106,.043,.042,.014);
    part(light,0xffe883,-.09,.109,.082,.04,.064,.04)
   }
  }
  for(const m of meshes)if(m.count){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
 }
 return {frame,dispose(){for(const m of meshes){scene.remove(m);m.geometry.dispose();m.dispose()}paint.dispose();glow.dispose()}}
};

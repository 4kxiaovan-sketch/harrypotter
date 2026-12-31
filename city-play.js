// Resident feedback and Starbay attractions.
(()=>{
 'use strict';
 const R=()=>StarbayRules;
 const {sin,cos,PI}=Math;
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
 function reaction(model,actor,cycle=0){
  const {dist,catalog}=R(),{m,s}=model,i=actor.from;
  if(i<0)return null;
  const closest=(lots,range)=>[...lots].map(Number).filter(j=>dist(i,j)<=range).sort((a,b)=>dist(i,a)-dist(i,b))[0];
  const home=closest(Object.keys(m.details),4);
  const h=m.details[home];
  const nearby=closest([...m.active].filter(j=>catalog[s.lots[j].id].reward),5);
  const park=closest([...m.active].filter(j=>catalog[s.lots[j].id].green&&!catalog[s.lots[j].id].reward),4);
  const schedule=({home:['天色晚了，我要回家啦。','回家的路上还能看见窗户亮起来。'],
   breakfast:['早上好！我正准备找点早餐。','逛完早市，我就去忙今天的事。'],
   lunch:['到午饭时间了。','我想找个街边座位歇歇脚。'],
   work:['我在忙今天的差事。','等忙完这一趟，就去街上走走。'],
   leisure:['今天的事忙完了，出来转转。','去公园和游乐设施门口，总能碰见熟人。']})[R().routine(s.minute)];
  const choices=[{line:schedule[0],more:schedule[1],lot:actor.goal?.i}];
  if(actor.partner)choices.unshift({line:'我在和'+actor.partner.name+'聊天。',more:'我们在聊今天去了哪里。下次在街上碰见，也来打个招呼吧。'});
  if(nearby!=null){
   const title=catalog[s.lots[nearby].id].name;
   choices.push({line:'听说'+title+'开放了！',more:'入口和老街连着。我也想去看看，沿这条路就能过去。',lot:nearby})
  }
  if(h&&m.ratio<1){
   const water=m.water<m.waterNeed;
   choices.push({line:water?'这片街区最近水压有点低。':'晚上有几扇窗还没亮。',more:water?'供水跟不上新住宅。看一下财政页的用水比，附近也可以再接一座水塔。':'住宅和工坊都在用魔力，再接通一座供能建筑试试。',lot:home})
  }
  if(h?.noise){
   const work=closest([...m.active].filter(j=>catalog[s.lots[j].id].noise),5);
   choices.push({line:'这边还听得到工坊的声音。',more:'离住宅两格内的工坊会加重噪声。我想找个离机器远一点的地方休息。',lot:work??home})
  }
  if(park!=null)choices.push({line:'忙完了，我想在树荫下坐一会儿。',more:'这条路接到绿地以后，散步有了个可以歇脚的地方。一起过去看看？',lot:park});
  if(h?.happy>=90)choices.push({line:'现在住在这条街上真舒服。',more:'楼下就有能歇脚的地方，回家这段路也很好走。',lot:home});
  if(!choices.length)return {line:'今天这条街很安静。',more:'我沿着石板路走。下次从路口接出一条新路，我就能去更远的街区。'};
  return choices[cycle%choices.length]
 }
 function create({model,view,button,row,foot,targets,done}){
  const glyphs=['◇','✦','☾'],route=[0,2,1],lanes=[0,-1,1,-1,0],cues=[3.5,9,15];
  const newRide={
   drop:{action:'抓住星晶',timing:[4.4,6.4,9.4],success:'抓住星晶'},
   carousel:{action:'接住月铃',timing:[2.5,5.5,8.5],success:'接住月铃'}
  };
  const colorNames=['橙色菱形','蓝色星芒','紫色月牙'];
  const runes=[[.48,.65,0],[1.08,.78,-.36],[.68,.91,-1.04]];
  const runeTargets=runes.map((_,i)=>{
   const el=document.createElement('button');
   el.type='button';el.className='bayWorldRune';el.dataset.bay='rune:'+i;el.hidden=true;
   el.setAttribute('aria-label','点亮'+colorNames[i]);el.textContent=glyphs[i];targets.append(el);
   return el
  });
  let state=null,label=null,steer=()=>{};
  const catchItem=()=>{const d=newRide[state?.type];if(d)collectCue(state.type,d.timing,d.success)};
  const scenic=()=>collectCue('ferris',[4,10,16],'已盖观景印章');
  const gestureHints={lantern:'轻点画面中的符文',broom:'左右滑动换道，或轻点左、中、右区域',airship:'航标亮起时轻点画面',
   coaster:'看准提示，向上滑动或轻点画面',ferris:'进入观景区后轻点画面',drop:'星晶出现时轻点画面',carousel:'月铃出现时轻点画面'};
  let touch=null;
  // A winning pointerup can replace the scene with a result sheet. Suppress
  // the synthetic tap there, but keep native clicks on the projected runes.
  targets.addEventListener('touchend',e=>{
   if(e.target===targets&&e.cancelable)e.preventDefault()
  },{passive:false});
  targets.addEventListener('pointerdown',e=>{
   if(!state||!e.isPrimary||e.button!==0||e.target!==targets)return;
   targets.setPointerCapture(e.pointerId);
   touch={x:e.clientX,y:e.clientY,pointer:e.pointerId}
  });
  targets.addEventListener('pointercancel',()=>{touch=null});
  targets.addEventListener('pointerup',e=>{
   if(!state||!touch||touch.pointer!==e.pointerId)return;
   const dx=e.clientX-touch.x,dy=e.clientY-touch.y,swipe=Math.hypot(dx,dy)>18;
   touch=null;
   if(state.type==='broom'){
    if(swipe&&Math.abs(dx)<=Math.abs(dy))return;
    const r=targets.getBoundingClientRect();
    const lane=swipe?state.lane+Math.sign(dx):Math.floor((e.clientX-r.left)*3/r.width)-1;
    steer(Math.max(-1,Math.min(1,lane)));
    if(state.reduced)cross();
    return
   }
   if(state.type==='coaster'&&(!swipe||dy< -Math.abs(dx)))coasterHands();
   else if(!swipe){
    if(state.type==='airship')beacon();
    else if(state.type==='ferris')scenic();
    else catchItem()
   }
  });
  function start(index,reduced,demo){
   const {catalog,x,z}=R(),lot=demo?{id:demo,rot:0}:model.s.lots[index];
   const type=lot?.id;
   if(!catalog[type]?.reward||!demo&&!model.m.active.has(index))return false;
   const a=lot.rot*PI/2,[cx,cz]=demo?R().testPier:[x(index),z(index)];
   const pos=(u,h,v)=>[cx+u*cos(a)+v*sin(a),h,cz-u*sin(a)+v*cos(a)];
   state={index,type,demo,a,pos,reduced,t:0,score:0,next:0,lane:0,offset:0,hit:new Set(),feedback:''};
   targets.classList.add('bayRideTouch');render();return true
  }
  function stop(){
   state=null;label=null;view.ride(null);targets.classList.remove('bayRush','bayRideTouch');touch=null;steer=()=>{};runeTargets.forEach(el=>{el.hidden=true})
  }
  function render(){
   const p=state,title=R().catalog[p.type].name;
   let controls='';
   if(p.type==='lantern'){
    controls=glyphs.map((g,i)=>button('rune:'+i,g+' '+colorNames[i],'bayRune')).join('')
   }else if(p.type==='airship'){
    controls=button('beacon','点亮航标','main')
   }else if(p.type==='ferris'){
    controls=button('scenic','记录观景印章','main')
   }else if(newRide[p.type]){
    controls=button('rideCatch',newRide[p.type].action,'main');
   }else if(p.type==='coaster'){
    controls=button('hands','举手冲关','main')
   }else{
    controls=[-1,0,1].map((n,i)=>button('lane:'+n,['← 左道','↑ 中道','→ 右道'][i],n===p.lane?'main':'')).join('');
    if(p.reduced)controls+=button('cross','穿过星环','main')
   }
   const open=foot.querySelector('.bayRide details')?.open;
   foot.innerHTML='<section class="bayPlan bayRide'+(p.type==='coaster'?' bayCoaster':'')+'"><b>'+title+'</b><p class="bayNote" data-ride-status></p>'+
    '<div class="bayRideBar"><small>'+gestureHints[p.type]+'</small>'+button('leaveRide','退出游玩')+'</div>'+
    '<details'+(open?' open':'')+'><summary>辅助按键</summary>'+row(controls)+'</details></section>';
   label=foot.querySelector('[data-ride-status]');status();
   steer=n=>{if(!state||state.type!=='broom'||![-1,0,1].includes(n))return;state.lane=n;render()}
  }
  function status(){
   const p=state;
   let text;
   if(p.type==='lantern')text='找到符文 '+(p.next+1)+'/3 · '+glyphs[route[p.next]]+' '+colorNames[route[p.next]];
   else if(p.type==='airship'){
    const near=cues.some((t,i)=>Math.abs(p.t-t)<1.7&&!p.hit.has(i));
    text='航标 '+p.score+'/3 · '+(p.reduced||near?'现在可以点亮航标':'沿海岸飞行，留意下一座航标')
   }else if(p.type==='ferris'){
    text='观景印章 '+p.score+'/3 · '+(p.reduced||cueReady(p,[4,10,16])?'现在可以记录印章':'留意窗外，等待进入观景区')
   }else if(newRide[p.type]){
    const ready=p.reduced||cueReady(p,newRide[p.type].timing);
    text=(ready?'现在可以'+newRide[p.type].action:'准备接住下一颗')+' · '+p.score+'/3';
    foot.querySelector('[data-bay=rideCatch]')?.classList.toggle('cue',ready)
   }else if(p.type==='coaster'){
    const cues=R().coasterCues,ready=coasterCue(p);
    const next=p.reduced?cues[p.score]:cues.find((g,i)=>g.time+cueWindow>=p.t&&!p.hit.has(i));
    const btn=foot.querySelector('[data-bay=hands]');
    if(next)text=next.name+' · '+(ready>=0?'现在举手！':'即将到达')+' · '+p.score+'/3';
    else text='驶入终点 · '+p.score+'/3';
    label.classList.toggle('now',ready>=0);btn.classList.toggle('cue',ready>=0);
    btn.dataset.ready=String(ready>=0);
   }else{
    text='星环 '+p.score+'/'+lanes.length+' · 下一环在'+['左道','中道','右道'][lanes[p.next]+1]
   }
   if(p.type!=='coaster')label.classList.toggle('now',text.includes('现在可以'));
   const message=(p.feedback?p.feedback+' · ':'')+text;
   if(label?.textContent!==message)label.textContent=message
  }
  function cueReady(p,times){
   return times.some((t,i)=>Math.abs(p.t-t)<1.65&&!p.hit.has(i))
  }
  function collectCue(type,times,success){
   const p=state;if(p?.type!==type)return;
   const i=p.reduced?p.score:times.findIndex((t,i)=>Math.abs(p.t-t)<1.65&&!p.hit.has(i));
   if(i<0){p.feedback='再等一会儿';status();return}
   p.hit.add(i);p.score++;p.feedback=success;
   if(p.reduced&&p.score===times.length)finish();else status()
  }
  const cueWindow=.79;
  function coasterCue(p){
   return p.reduced?p.score:R().coasterCues.findIndex((g,i)=>Math.abs(p.t-g.time)<cueWindow&&!p.hit.has(i))
  }
  function coasterHands(){
   const p=state;if(p?.type!=='coaster')return;
   const i=coasterCue(p);
   if(i<0){p.feedback='看准冲关提示';status();return}
   p.hit.add(i);p.score++;p.feedback='';
   if(p.reduced&&p.score===R().coasterCues.length)finish();else status()
  }
  function finish(){
   const {index,type,score,demo}=state;
   const reward=demo?0:model.rewardRide(index,score);
   stop();done(type,score,reward,index,demo)
  }
  function rune(i){
   if(state?.type!=='lantern'||!Number.isInteger(i)||i<0||i>2)return;
   if(route[state.next]!==i){state.feedback='这盏灯还没轮到';status();return}
   state.score++;state.next++;state.feedback='灯亮了';
   if(state.next===route.length)finish();else status()
  }
  function beacon(){
   if(state?.type!=='airship')return;
   const i=state.reduced?state.score:cues.findIndex((t,i)=>Math.abs(state.t-t)<1.7&&!state.hit.has(i));
   if(i<0){state.feedback='等下一座航标进入视线';status();return}
   state.hit.add(i);state.score++;state.feedback='航标已点亮';
   if(state.reduced&&state.score===cues.length)finish();else status()
  }
  function cross(){
   if(state?.type!=='broom'||state.next>=lanes.length)return;
   const correct=state.lane===lanes[state.next++];
   if(correct)state.score++;
   state.feedback=correct?'穿过星环':'与星环擦肩而过';
   if(state.next===lanes.length)finish();else status()
  }
  function pose(dt){
   const p=state;if(!p)return;
   if(!p.reduced)p.t+=dt;
   if(p.type==='lantern'){
    view.ride({pos:p.pos(.33,1.09,1.18),yaw:p.a+PI-.095,pitch:-.23})
   }else if(p.type==='airship'){
    const progress=Math.min(p.t/20,1),radius=2.1+sin(progress*PI)*2.8,turn=progress*2*PI;
    const a=p.a+turn,viewIn=a+PI;
    const beaconIndex=cues.findIndex((t,i)=>Math.abs(p.t-t)<1.7&&!p.hit.has(i));
    const ring=p.reduced||beaconIndex>=0?p.pos(.5+sin(turn)*radius*.46,1.62,-1+cos(turn)*radius*.46):null;
    view.ride({pos:p.pos(.5+sin(turn)*radius,2.65+sin(progress*PI)*2.25,-1+cos(turn)*radius),yaw:viewIn,pitch:-.36,ring});
    if(progress>=1){finish();return}
   }else if(p.type==='drop'){
    const t=p.reduced?newRide.drop.timing[p.score]:p.t;
    const height=t<4?.8+t*.70:t<5.2?3.6:t<6.2?3.6-2.85*((t-5.2)**2):.76+Math.abs(Math.sin((t-6.2)*2.6))*Math.exp(-(t-6.2))*.82;
    view.ride({fair:{i:p.index,height},pos:p.pos(.50,height,-.24),yaw:p.a,pitch:t>5.2&&t<6.2?-.47:-.10,
     boost:!p.reduced&&t>5.2&&t<6.2?.5:0});
    if(!p.reduced&&t>=11){finish();return}
   }else if(p.type==='carousel'){
    const t=p.reduced?newRide.carousel.timing[p.score]:p.t,a=t*1.26;
    view.ride({fair:{i:p.index,angle:a},pos:p.pos(.5+sin(a)*.60,1.0+.06*sin(a*3),-.5+cos(a)*.60),yaw:p.a+a+PI/2,pitch:-.14});
    if(!p.reduced&&t>=10.7){finish();return}
   }else if(p.type==='ferris'){
    const turn=p.reduced?Math.PI:Math.min(p.t/21,1)*2*PI;
    const {x,y,z,radius}=R().ferrisAxis;
    view.ride({pos:p.pos(x+Math.sin(turn)*radius,y-Math.cos(turn)*radius-.19,z+.52),yaw:p.a+.16+sin(turn)*.22,pitch:-.24,ferris:{i:p.index,turn}});
    if(p.t>=21){finish();return}
   }else if(p.type==='coaster'){
    const {coasterTrack,coasterProgress,coasterDuration,coasterCues}=R();
    const seconds=p.reduced?coasterCues[p.score].time+.16:p.t,t=coasterProgress(seconds);
    const {center:[u,h,v],up,bank}=R().coasterFrame(t);
    const previous=coasterTrack(coasterProgress(seconds-.05));
    const speed=p.reduced?0:Math.hypot(u-previous[0],h-previous[1],v-previous[2])/.05;
    const fx=p.reduced?0:clamp((speed-.68)*.52,0,.6);
    const [tx,ty,tz]=coasterTrack(t+.042);
    const cameraPitch=Math.atan2(ty-h,Math.hypot(tx-u,tz-v))*.91-.255;
    view.ride({fair:{i:p.index,progress:t},pos:p.pos(u+up[0]*.31,h+up[1]*.31,v+up[2]*.31),yaw:p.a+Math.atan2(tx-u,tz-v),pitch:clamp(cameraPitch,-1.08,.70),
     roll:p.reduced?0:bank*.88,boost:fx,nose:true});
    targets.classList.toggle('bayRush',!p.reduced&&fx>.23);
    const tint=Math.round(fx*160)/100;
    targets.style.setProperty('--rush',tint);
    if(!p.reduced&&p.t>=coasterDuration){finish();return}
   }else{
    if(!p.reduced){
     p.offset+=(p.lane*.53-p.offset)*Math.min(1,dt*7);
     if(p.t>3+p.next*2.6){cross();if(!state)return}
    }
    const gate=p.reduced?1.4:(3+p.next*2.6)*.66+.60;
    view.ride({pos:p.pos(.48+p.offset,1.45,-.32-p.t*.66),yaw:p.a+PI,pitch:-.12,
     ring:p.pos(.48+lanes[p.next]*.53,1.37,-.32-gate),color:0xb4f7de})
   }
   status()
  }
  function projectTargets(){
   if(state?.type!=='lantern')return;
   const lit=route.slice(0,state.next);
   for(const [i,el] of runeTargets.entries()){
    const [x,y,depth]=view.rideScreen(state.pos(...runes[i]));
    el.hidden=lit.includes(i)||depth>1||depth<-1||x<12||y<12||x>targets.clientWidth-12||y>targets.clientHeight-12;
    if(!lit.includes(i)&&el.hidden){
     // Keep every rune reachable even if the projection falls outside a narrow phone.
     el.hidden=false;el.style.transform='translate('+((i+1)*targets.clientWidth/4)+'px,'+(targets.clientHeight*.31)+'px) translate(-50%,-50%)'
    }else if(!el.hidden)el.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-50%)'
   }
  }
  return {start,stop,pose,projectTargets,rune,beacon,rideCatch:catchItem,scenic,
   hands:coasterHands,
   lane:n=>steer(n),cross:()=>{if(state?.reduced)cross()},get active(){return !!state}}
 }
 window.StarbayPlay={create,reaction};
})();

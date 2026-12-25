// One fight at a time, driven by the island renderer. Coordinates below are
// metres on the arena floor. Simulation time stops during hints and pauses.
(()=>{
 const T=THREE,G=window.Shadows,PI=Math.PI,TAU=2*PI,R=4.67;
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n)),distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const pos=(x,z)=>({x,z});
 function direction(a,b){
  const d=distance(a,b);return d>.001?pos((b.x-a.x)/d,(b.z-a.z)/d):pos(0,-1)
 }
 function move(p,v,amount){
  p.x+=v.x*amount;p.z+=v.z*amount;
  const len=Math.hypot(p.x,p.z);if(len>R){p.x*=R/len;p.z*=R/len}
 }
 function toEdge(o,v){
  const b=o.x*v.x+o.z*v.z;
  return -b+Math.sqrt(Math.max(0,b*b+R*R-o.x*o.x-o.z*o.z))
 }
 const inkAngles=[-.316,0,.316];
 const glyph={
  strike:'<path d="M9 38 37 10M6 27l13 13M27 10l11-3-1 11M8 7v10M3 12h10M33 28v12M27 34h12"/>',
  dash:'<path d="m10 10 14 14-14 14m15-28 14 14-14 14M4 24h7"/>',
  block:'<path d="M24 5 7 12v10q0 14 17 21 17-7 17-21V12L24 5Z"/><path d="m16 24 6 6 11-12"/>',
  skill:'<path d="M24 4q2 17 20 20Q26 26 24 44 21 26 4 24 22 21 24 4ZM9 5v9M5 10h9"/>',
  burst:'<path d="m24 4 6 13 14 1-11 10 4 15-13-8-13 8 3-15L4 18l14-1Z"/>',
  drink:'<path d="M16 5h16m-14 0v12A14 14 0 1030 17V5M10 27h28M24 22v12M18 28h12"/>'
 };
 const svg=key=>'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+glyph[key]+'</svg>';
 const keyMap={Space:'strike',KeyF:'block',KeyQ:'skill',KeyR:'burst',KeyE:'use',KeyC:'drink',ShiftLeft:'dash',ShiftRight:'dash'};
 function html({enemy:e,kit:a}){
  const control=(id,label)=>'<button data-act="'+id+'" class="cast '+id+'" aria-label="'+label+'">'+svg(id)+'<b>'+label+'</b><i></i></button>';
  return '<section class="duel" role="dialog" tabindex="-1" aria-modal="true" aria-label="'+e.name+' · 守护战">'+
   '<header><div class="dLife"><b>绵绵 · Lv.'+a.level+'</b><span id="dHP"></span><meter id="dMP" min="0" max="100" aria-label="魔力"></meter></div>'+
   '<div class="dLife dEnemy"><b>'+e.name+'</b><span id="dPhase"></span><meter id="dBar" min="0" max="'+e.hp+'" aria-label="敌人生命"></meter></div>'+
   '<button data-act="pause" aria-label="暂停战斗">Ⅱ</button></header>'+
   '<div id="dHint" role="status"></div><div id="dHits"></div><div class="dStick" aria-hidden="true"><i></i></div>'+
   '<div class="dActions">'+control('block','护盾')+control('dash','闪避')+control('strike','攻击')+control('skill',a.skill)+control('burst',a.special)+'</div>'+
   control('drink','药水')+'<button data-act="use" hidden></button><div id="dEnergy"></div>'+
   '<div class="dPause" hidden><section><h2>暂停战斗</h2><p>'+e.hint+'</p><button data-act="resume">继续战斗</button><button data-act="reset">重新挑战</button><button data-act="leave">退出战斗</button></section></div></section>'
 }
 function create({enemy:e,kit:a,auto,help,easy,hero,sfx,finish,leave,restart}){
  const root=document.querySelector('.duel'),$=s=>root.querySelector(s),button=k=>$('[data-act="'+k+'"]');
  const id=e.i,training=id===0,boss=id===6,field=G.arena(id>=5),scene=field.scene,layer=G.group(scene);
  const cam=new T.OrthographicCamera(-6,6,7,-7,.1,55);cam.position.set(0,17,12);cam.lookAt(0,0,0);
  let width=0,height=0,ppu=1,cy=0,quiet=false;
  const sinTilt=17/Math.hypot(17,12),cosTilt=12/Math.hypot(17,12);
  const p=pos(0,2.55),foe=pos(0,-1.94),pModel=window.makeVillager('绵绵',hero),foeModel=G.monster(id);
  layer.add(pModel,foeModel);pModel.scale.setScalar(.89);
  const temps=[],effects=[],shots=[],history=[],traps=[],tags=[];
  function flat(parent,geometry,color,opacity=1){
   const material=new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide});
   const m=new T.Mesh(geometry,material);m.rotation.x=-PI/2;parent.add(m);temps.push(geometry,material);return m
  }
  function disc(color,r,opacity,y=.033){
   const m=flat(layer,new T.CircleGeometry(r,64),color,opacity);m.position.y=y;return m
  }
  const shade=disc(0x172147,.628,.32,.018),enemyShade=disc(0x152337,boss?1.28:.864,.36,.017);
  const playerRing=G.ring(layer,'#fff4ac',0,.044,0,.58,.043);playerRing.rotation.x=-PI/2;
  const bubble=flat(layer,new T.SphereGeometry(1,20,16),0x7cf3ff,.32);bubble.visible=false;
  const area=disc(0xff533f,1,.43),lanes=inkAngles.map(()=>flat(layer,new T.PlaneGeometry(1,1),0xff643e,.5));
  const fan=flat(layer,new T.CircleGeometry(1,44,-.565,1.13),0xff612e,.44);
  const swing=flat(layer,new T.CircleGeometry(1,44,-PI/2,PI),0xff612e,.44);
  const rim=G.ring(layer,'#ffdf83',0,.059,0,1,.021);rim.rotation.x=-PI/2;
  const beacon=G.gem(layer,'#ffdb6d',0,0,0,.142,.256,.142);
  const beam=G.box(layer,'#fff296',0,.19,0,.072,.085,1);
  const goal=G.ring(layer,'#ceffb4',0,.064,0,.249,.082);goal.rotation.x=-PI/2;
  const spirit=G.group(layer);G.ball(spirit,'#eaff89',0,0,0,.084);
  for(const d of [-1,1])G.ball(spirit,'#fffdd8',d*.099,.061,0,.094,.032,.052).rotation.z=d*.49;
  const buds=a.coat===3?[-1,1].map(()=>{
   const g=G.group(layer);
   G.ball(g,0xffde7a,0,0,0,.138);
   for(const side of [-1,1])G.ball(g,0x83e675,side*.091,.141,0,.062,.138,.087).rotation.z=-side*.66;
   g.visible=false;return g
  }):[];
  const maxHP=(help?9:6)+(a.pin===2?1:0),power=(1+.08*a.rank+(a.pieces>=2?.12:0)+.032*(a.level-1))*(help?1.4:1);
  let hp=maxHP,mp=100,hp2=e.hp,energy=[a.face===4?25:0,0][+training],potions=help?3:1;
  let time=0,wait=1.8,turn=0,warn=null,sequence=0,phase=1,step=0,hitTime=0,safe=0,stun=0,bind=0,slow=0,flash=0;
  let guardTime=0,blocking=false,exhausted=false,lucky=a.hat===0?0:Infinity,regen=a.hat===3?14:Infinity;
  let paused=false,disposed=false,finished=false,resultTime=0,result=false,autoFire=auto;
  let message='',expires=0,walkTo=null,pointer=null,lastDir=pos(0,-1),dashDir=pos(0,0),dashTime=0;
  let cd={strike:0,dash:0,skill:0,burst:0},mask=0,freeHit=0,lastHistory=0,lastPet=0,barrage=null,bonus=null,rootTime=0;
  let mirrorReady=false,reflected=false,hasFang=false,torn=false,quest=null,objective=null;
  const mirrors=[],keys=new Set(),held=new Map(),controller=new AbortController();
  const listen=(el,event,handler)=>el.addEventListener(event,handler,{signal:controller.signal});
  const text=(el,s)=>{if(el.textContent!==s)el.textContent=s};
  const tell=(s,t=1.45)=>{message=s;expires=time+t};
  const enemySize=boss?1:training?.64:.71;
  function project(v,y=0){return [(width*.5+v.x*ppu),cy+(v.z*sinTilt-y*cosTilt)*ppu]}
  function label(v,s,color='#ffedaa'){
   const [x,y]=project(v,1.68);
   const l=document.createElement('b');l.textContent=s;l.style.cssText='left:'+x+'px;top:'+y+'px;color:'+color;
   $('#dHits').append(l);tags.push({l,end:time+.73})
  }
  function effect(v,color,count=6){
   if(quiet)count=Math.min(count,2);
   for(let i=0;i<count;i++){
    const m=G.gem(layer,color,v.x,.61,v.z,.063,.126,.063);
    effects.push({m,t:.45,x:Math.sin(i*2.4)*1.58,z:Math.cos(i*2.4)*1.58,y:1.7+i%3})
   }
  }
  const remove=m=>layer.remove(m);
  function clearAttacks(){
   warn=null;for(const s of shots)remove(s.m);shots.length=0;
   for(const q of traps)remove(q.m);traps.length=0
  }
  function end(win){
   if(finished)return;
   finished=true;result=win;resultTime=time+.67;clearAttacks();resetInput();
   effect(win?foe:p,win?'#ffda60':'#ffafb1',15);
   tell(win?'暗影消散了！':'先休息一会儿吧',2)
  }
  function protect(n=1){guardTime=Math.max(guardTime,n*(a.pin===3?1.35:1))}
  function heal(n){
   if(hp<maxHP){const amount=Math.min(maxHP-hp,n);hp+=amount;label(p,'+'+amount,'#b0ffbd');effect(p,'#a3ff9f')}
  }
  function hit(n=1,kind=''){
   if(finished||training||safe>0)return false;
   if(blocking||guardTime>0||time>=lucky){
    if(!blocking&&!guardTime)lucky=time+15;
    label(p,'挡住了','#a7ffff');effect(p,'#89eaff');safe=.51;energy=Math.min(100,energy+12);return false
   }
   hp=Math.max(0,hp-n);safe=1.34;hitTime=.257;label(p,'−'+n,'#ffa4a1');sfx('bad');
   if(kind==='web')rootTime=1.8;
   if(kind==='drain')mp=Math.max(0,mp-32);
   if(kind==='gaze'){rootTime=2.1;tell('石化了！下次躲开橙色扇形。')}
   if(!hp)end(false);return true
  }
  function mirrorStage(){
   phase=2;clearAttacks();wait=1.8;stun=0;bind=0;foe.x=0;foe.z=-2.07;
   for(const [x,z,n] of [[-3.24,.39,2],[0,3.21,1],[3.24,.39,3]]){
    const g=G.group(layer,x,0,z);G.cyl(g,0x785238,0,.293,0,.073,.59);
    const frame=G.group(g,0,.879,0);
    G.ring(frame,0xffcc62,0,0,0,.475,.133);
    G.cyl(frame,0x91dff3,0,0,0,.433,.074).rotation.x=PI/2;
    const needle=G.group(g,0,.061,0);
    G.box(needle,'#ffe880',0,0,.448,.076,.061,.937);
    G.cone(needle,'#ffda6d',0,0,.944,.186,.343).rotation.x=PI/2;
    mirrors.push({g,needle,frame,x,z,n})
   }
   tell('日记护住了蛇王！让一面镜子的箭头指向它。',2.3)
  }
  function bookStage(){
   phase=3;clearAttacks();wait=2;stun=0;bind=0;
   for(const mirror of mirrors)remove(mirror.g);
   mirrors.length=0;
   const tooth=G.group(layer,-3.09,0,1.31),book=G.group(layer,3.09,0,1.31);
   G.cone(tooth,0xffefc3,0,.63,0,.21,.89).rotation.z=-.44;
   G.ring(tooth,0xf4ad5b,-.12,.39,0,.182,.133).rotation.x=PI/2;
   for(const d of [-1,1]){
    const leaf=G.group(book,d*.24,.35,0);leaf.rotation.z=.28*d;
    G.box(leaf,0x381744,0,0,0,.57,.176,.803);G.box(leaf,0xeaae92,0,.094,0,.508,.08,.724);
    for(let k=-1;k<=1;k++)G.box(leaf,0x845053,0,.143,k*.151,.298,.012,.026)
   }
   G.gem(book,'#ff696a',0,.618,0,.141,.197,.124);
   quest={tooth,book};tell('黑日记在回血！先拿左边的蛇牙。',2.4)
  }
  function damage(n,source='spell'){
   if(finished||training&&step<3)return;
   if(protectedBoss())return;
   if(id===5&&stun<=0&&!bind){
    const v=direction(foe,p),a0=foeModel.rotation.y;
    if(v.x*Math.sin(a0)+v.z*Math.cos(a0)>.05){if(time>mask){label(foe,'正面有盾');mask=time+1.4}return}
   }
   if(stun>0&&(id===2||id===3||id===5))n*=2;
   const dealt=Math.round(n*power);
   hp2=Math.max(0,hp2-dealt);flash=.123;effect(foe,'#ffe979',3);label(foe,'−'+dealt);
   if(source!=='burst')energy=Math.min(100,energy+9);
   if(boss&&phase===1&&hp2<=e.hp*.69){hp2=Math.ceil(e.hp*.69);mirrorStage()}
   else if(boss&&phase===2&&hp2<=e.hp*.3){hp2=Math.ceil(e.hp*.3);bookStage()}
   else if(!hp2)end(true)
  }
  function launch(from,to,friendly,amount,color,speed,spread=0,kind=''){
   const v=direction(from,to),cs=Math.cos(spread),sn=Math.sin(spread);
   const m=G.group(layer,from.x,friendly?.879:.57,from.z);
   if(kind==='letter'||kind==='magic'&&(a.hand===0||a.hand===5)){
    G.box(m,0xffefbe,0,0,0,.317,.062,.219);G.ball(m,0xd5533f,0,.047,0,.047)
   }else if(kind==='meteor'){
    G.gem(m,color,0,0,0,.239,.291,.239);
    G.cone(m,'#fff6b4',0,.38,-.38,.134,1.07).rotation.x=-PI/4
   }else{
    G.ball(m,color,0,0,0,friendly?.12:.189);
    G.gem(m,'#fff4ba',.042,.086,.049,.063,.123,.072)
   }
   shots.push({m,v:pos(v.x*cs-v.z*sn,v.z*cs+v.x*sn),friendly,amount,speed,kind,life:3.8})
  }
  function shoot(){
   if(cd.strike>0||finished||blocking||training&&step<3)return;
   if(protectedBoss())return;
   cd.strike=.737;const boost=freeHit?1.6:1;freeHit=0;
   const color=['#ffebaa','#f6ac80','#8adcca','#a1fa74','#ccacff','#ffeaba'][a.hand];
   if(a.hand===1)for(let k=-1;k<=1;k++)launch(p,foe,true,1.92*boost,color,8,k*.142,'wind');
   else launch(p,foe,true,(a.hand===5?5.8:5)*boost,color,8,0,'magic');
   if(a.hand===4&&++sequence%5===0)launch(p,foe,true,6,'#fffaaa',5,.25,'star');
   if(!autoFire||training)sfx('tap')
  }
  function dodge(){
   if(cd.dash>0||training&&step<1)return;
   cd.dash=a.pin===1?1.66:2.35;dashTime=.222;dashDir=lastDir;walkTo=null;rootTime=0;
   safe=Math.max(safe,.442+(a.face===2?.28:0));effect(p,'#ecfbff');
   if(a.hat===1&&warn)freeHit=1;
   if(training&&step===1){step=2;tell('漂亮！现在按住护盾。')}
  }
  function cast(){
   if(training&&step<3||cd.skill>0)return;
   if(mp<24){tell('魔力正在恢复');return}
   mp-=24;cd.skill=a.pieces>=3?6:8;sfx('good');effect(p,'#fff6a5',10);tell(a.skill);
   switch(a.coat){
    case 0:heal(2);protect(.9);break;
    case 1:dashDir=direction(p,foe);dashTime=.316;safe=1;damage(13);break;
    case 2:{
     const past=history[0];if(past){p.x=past.x;p.z=past.z;heal(Math.max(0,past.hp-hp))}
     walkTo=null;safe=1.45;break
    }
    case 3:bind=boss?1.8:3.25;bonus={until:time+4,t:time,side:0};break;
    case 4:protect(3.65);break
   }
  }
  // Attach just the equipped spell's decoration to the temporary battle layer.
  const aura=G.group(layer),u=a.ultimate;
  let auraEnd=0;
  if(u===1){
   for(let j=0;j<4;j++){
    const wind=G.ring(aura,j%2?'#b0f9ff':'#ffefd0',0,j*.36,0,.68+j*.249,.028);
    wind.rotation.set(-PI/2+.22,0,0);wind.rotation.y=j%2?.21:-.21
   }
  }else if(u===2||u===3||u===5){
   const clock=u===2,shade=clock?'#9ceaff':u===3?'#c5ff84':'#deacff';
   G.ring(aura,shade,0,0,0,1.52,.019).rotation.x=-PI/2;
   for(let i=0;i<12;i++){
    const d=TAU*i/12,x=Math.sin(d)*1.33,z=Math.cos(d)*1.33;
    if(clock)G.box(aura,'#fff0bf',x,0,z,.066,.05,i%3?.15:.32).rotation.y=d;
    else G.gem(aura,i%2?shade:'#ffefa5',x,i%3*.178,z,.086,.171,.087)
   }
   if(clock){
    G.box(aura,shade,0,0,-.53,.071,.056,1.06);
    G.box(aura,'#fff0bf',.32,0,0,.671,.064,.077)
   }
  }
  function protectedBoss(){return boss&&(phase===2&&!reflected||phase===3&&!torn)}
  function ultimate(){
   if(training&&step<3||finished)return;
   if(protectedBoss())return tell(phase===2?'先用镜子反射凝视':'先用蛇牙破坏日记');
   if(energy<100){tell('命中或格挡可以积攒能量');return}
   energy=0;tell(a.special,2);effect(p,'#ffe365',15);sfx('win');
   auraEnd=time+(u===2?4:2.75);
   if(u===2){if(boss)slow=5;else bind=4;damage(15,'burst')}
   else if(u<0)damage(16,'burst');
   else{
    if(u===5)slow=4;
    barrage={u,t:time,left:[9,7,0,6,6,7][u]}
   }
  }
  function desired(){
   if(phase===2&&!mirrorReady&&!reflected)return mirrors.reduce((best,m)=>distance(p,m)<distance(p,best)?m:best);
   if(phase===3&&!torn)return (hasFang?quest.book:quest.tooth).position;
   return null
  }
  function interact(target=desired()){
   if(!target||finished)return;
   if(distance(p,target)>1.34){walkTo={...pos(target.x,target.z),task:target};return}
   walkTo=null;
   if(phase===2&&!reflected&&!mirrorReady){
    target.n--;effect(target,'#fff7ae');
    if(target.n===0){
     mirrorReady=target;stun=bind=0;clearAttacks();wait=.17;tell('镜面已对准！躲开橙色光束。',1.6)
    }else tell('再转 '+target.n+' 次，箭头就会对准蛇王。')
   }else if(phase===3&&!torn){
    if(!hasFang){hasFang=true;remove(quest.tooth);tell('拿到蛇牙！快去右边刺破日记。')}
    else{torn=true;remove(quest.book);stun=3;tell('日记破碎！趁现在打败蛇王。',2.1)}
   }
   sfx('good')
  }
  function plan(){
   const kind=boss?(phase===2&&!reflected?'gaze':turn%2?'tail':'ink'):['target','web','jump','rush','drain','swing'][id];
   const origin=pos(foe.x,foe.z),target=mirrorReady||pos(p.x,p.z),v=direction(origin,target);
   const delay=({rush:1.34,web:1.07,jump:1.16,swing:1.38,drain:1.36,ink:1.09,tail:1.28,gaze:1.95})[kind]+([1,5].includes(a.face)?.36:0);
   warn={kind,origin,target,v,remaining:delay,delay,reach:kind==='drain'?3.05:kind==='tail'?3.24:kind==='swing'?2.84:kind==='web'?1.46:1.72};
   turn++;foeModel.rotation.y=Math.atan2(v.x,v.z)
  }
  function resolve(w){
   const {kind:k,target:t,v,origin:o,reach}=w,dist=distance(o,p),d=direction(o,p),dot=d.x*v.x+d.z*v.z;
   wait=(boss?1.61:1.79)+(easy?.55:0);
   if(k==='web'){
    const m=G.group(layer,t.x,.069,t.z);
    for(let j=1;j<=3;j++){const r=G.ring(m,0xe2d3ff,0,0,0,j*.432,.025);r.rotation.x=-PI/2}
    for(let j=0;j<4;j++)G.box(m,0xc9afff,0,0,0,2.64,.019,.029).rotation.y=j*PI/4;
    traps.push({m,t,until:time+3.75});if(distance(p,t)<reach)hit(1,k)
   }else if(k==='jump'||k==='rush'){
    if(k==='jump'){
     foe.x=t.x;foe.z=t.z;if(distance(p,t)<reach)hit(1);else stun=1.48
    }else{
     if(dot>0&&Math.abs((p.x-o.x)*v.z-(p.z-o.z)*v.x)<.956)hit(1);
     move(foe,v,toEdge(o,v));stun=1.31
    }
    effect(foe,'#efd897')
   }else if(k==='ink'){
    for(const angle of inkAngles)launch(foe,t,false,1,'#852590',4.12,angle,'ink')
   }else if(k==='gaze'){
    if(dot>.845)hit(1,k);
    if(mirrorReady){
     reflected=true;stun=3.5;label(foe,'反射成功！');tell('蛇王被自己的凝视石化了！攻击！',2.5);
     effect(foe,'#ccffff',12);damage(20,'mirror');mirrorReady=false;
     for(const m of mirrors)m.g.visible=false
    }
   }else if(k==='swing'){
    if(dist<=reach&&dot>0)hit(2);else stun=1.66
   }else if(dist<reach)hit(1,k);
  }
  function enemyTurn(dt){
   if(training)return;
   const speed=dt*(easy?.71:1)*(slow>0?.52:1);
   if(stun>0||bind>0)return;
   if(warn){
    warn.remaining-=speed;
    const {kind,remaining,origin,target,delay}=warn;
    if(kind==='jump'||kind==='rush'){
     const f=clamp(1-remaining/(delay*.25),0,1);
     if(f>0){
      const len=kind==='jump'?distance(origin,target):toEdge(origin,warn.v);
      foe.x=origin.x+warn.v.x*len*f;foe.z=origin.z+warn.v.z*len*f
     }
    }
    if(remaining<=0){const last=warn;warn=null;foe.x=last.origin.x;foe.z=last.origin.z;resolve(last)}
    return
   }
   const d=distance(foe,p),v=direction(foe,p);
   foeModel.rotation.y=Math.atan2(v.x,v.z);
   if(!boss||phase!==2){
    const approach=id===4||id===5||boss;
    if(d>(approach?1.56:2.31))move(foe,v,speed*(approach?1.24:.718));
    else if(!approach&&d<1.83)move(foe,v,-speed*.778);
    if(id!==5&&!boss)move(foe,pos(v.z,-v.x),speed*.36*Math.sin(time*1.47))
   }
   wait-=speed;if(wait<=0)plan()
  }
  function updateSpells(dt){
   if(bonus&&time>=bonus.t){
    if(time>bonus.until)bonus=null;
    else{bonus.t=time+.87;const side=bonus.side++%2?1:-1;launch(pos(p.x+side*.81,p.z),foe,true,3,'#b0ff63',5,.32,'leaf')}
   }
   if(barrage&&time>=barrage.t){
    const {u,left}=barrage;
    barrage.t=time+.43;barrage.left--;
    if(u===3||u===5){if(left%2===0)heal(1);effect(p,'#a6ff89')}
    if(u===0)launch(p,foe,true,3,'#ffda81',8,(left%3-1)*.36,'letter');
    else if(u===4)launch(pos(foe.x+.21,foe.z-3),foe,true,6,'#ffdf70',7,0,'meteor');
    else{effect(foe,u===1?'#83eaff':'#bbff85');damage(u===1?4:3,'burst')}
    if(!barrage.left)barrage=null
   }
   if(a.level>=8&&time>lastPet&&!training){lastPet=time+3.5;launch(p,foe,true,2,'#eaff8c',6,.21,'leaf')}
   for(let k=shots.length-1;k>=0;k--){
    const s=shots[k];if(!s)continue;
    const v=s.m.position,aim=s.friendly?foe:p,len=distance(v,aim);
    if(s.friendly&&s.life<3.72)s.v=direction(v,aim);
    const amount=s.speed*dt*(s.friendly?1:slow>0?.68:1);
    v.x+=s.v.x*amount;v.z+=s.v.z*amount;
    if(s.kind==='meteor')v.y=.76+len*.96;
    s.life-=dt;
    const contact=len<(s.friendly?enemySize:.582);
    if(contact||s.life<=0||Math.hypot(v.x,v.z)>6.25){
     shots.splice(k,1);remove(s.m);
     if(!contact)continue;
     if(s.friendly){
      if(a.hand===2&&s.kind==='magic')slow=Math.max(slow,.53);
      damage(s.amount,['meteor','letter'].includes(s.kind)?'burst':'spell')
     }else hit(s.amount,s.kind)
    }
   }
   for(let i=traps.length-1;i>=0;i--){
    const trap=traps[i];if(time>=trap.until){remove(trap.m);traps.splice(i,1)}
    else if(distance(trap.t,p)<1.32&&safe<=0)rootTime=Math.max(.24,rootTime)
   }
  }
  function tick(dt){
   time+=dt;
   for(let k=effects.length-1;k>=0;k--){
    const q=effects[k];q.t-=dt;q.y-=11*dt;q.m.position.x+=q.x*dt;q.m.position.z+=q.z*dt;q.m.position.y+=q.y*dt;
    if(q.t<=0){remove(q.m);effects.splice(k,1)}
   }
   while(tags.length&&tags[0].end<=time)tags.shift().l.remove();
   if(finished){if(time>=resultTime&&!disposed)finish(result,time);return}
   safe=Math.max(0,safe-dt);slow=Math.max(0,slow-dt);guardTime=Math.max(0,guardTime-dt);
   hitTime=Math.max(0,hitTime-dt);flash=Math.max(0,flash-dt);rootTime=Math.max(0,rootTime-dt);
   stun=Math.max(0,stun-dt);bind=Math.max(0,bind-dt);
   for(const k of Object.keys(cd))cd[k]=Math.max(0,cd[k]-dt);
   const pressed=k=>keys.has(k)||[...held.values()].includes(k);
   if(!pressed('block'))exhausted=false;
   blocking=pressed('block')&&!exhausted;
   mp=clamp(mp+dt*(blocking?(a.pin===3?-14:-19):(a.evening&&a.hat===4?17:10)),0,100);
   if(!mp){exhausted=true;blocking=false}
   if(time>=regen){regen=time+14;heal(1)}
   if(pressed('strike')||autoFire&&(!training||step>3))shoot();
   if(training&&step===2&&blocking){step=3;protect(1.1);tell('格挡成功！松开护盾，长按攻击。',1.7)}
   const down=(key,alt)=>Number(keys.has(key)||keys.has(alt));
   let x=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),z=down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
   if(pointer?.drag){x=pointer.x;z=pointer.z}
   if(x||z)walkTo=null;
   if(walkTo){
    const d=distance(p,walkTo);
    if(d<(walkTo.task?1.08:.107)){
     const dest=walkTo;walkTo=null;if(dest.task&&desired())interact(dest.task)
    }else{x=walkTo.x-p.x;z=walkTo.z-p.z}
   }
   let moving=false;
   if(dashTime>0){dashTime-=dt;move(p,dashDir,dt*12.5);moving=true}
   else if(x||z){
    const len=Math.hypot(x,z);lastDir=pos(x/len,z/len);
    const speed=3.65*(a.hat===1?1.15:1)*(rootTime>0?.37:1)*(blocking?.65:1);
    move(p,lastDir,Math.min(len,speed*dt));moving=true
   }
   if(a.hat===2&&moving&&distance(p,foe)<2.4)slow=Math.max(slow,.36);
   if(training&&!step&&distance(p,pos(0,2.55))>.61){step=1;tell('很好！点一下闪避。')}
   if(time-lastHistory>.124){history.push({x:p.x,z:p.z,hp});lastHistory=time;if(history.length>24)history.shift()}
   // A dash can pass through an enemy. Step clear afterwards so a large
   // creature cannot hide the player or block the view of their outfit.
   const gap=(boss?1.5:1.07)-distance(foe,p);
   if(!training&&gap>0&&dashTime<=0&&!moving){
    const away=direction(foe,p);
    if(p.x*away.x+p.z*away.z>R-gap) {away.x*=-1;away.z*=-1}
    move(p,away,Math.min(gap,dt*4.6))
   }
   pModel.rotation.y=Math.atan2(foe.x-p.x,foe.z-p.z);pModel.userData.animate(time,moving);
   enemyTurn(dt);
   if(finished)return;
   if(boss&&phase===3&&!torn)hp2=Math.min(e.hp*.49,hp2+dt*2.2);
   updateSpells(dt)
  }
  function drawWarning(){
   area.visible=rim.visible=fan.visible=swing.visible=false;
   for(const lane of lanes)lane.visible=false;
   if(!warn)return;
   const {kind:k,target,origin,v,remaining,delay,reach}=warn;
   const alpha=quiet?.48:.39+.148*Math.cos(remaining*16);
   if(k==='gaze'||k==='swing'){
    const arc=k==='gaze'?fan:swing;
    arc.visible=true;arc.position.set(origin.x,.047,origin.z);arc.scale.setScalar(k==='gaze'?7:reach);
    arc.rotation.set(-PI/2,0,Math.atan2(-v.z,v.x));arc.material.opacity=alpha
   }else if(k==='rush'||k==='ink'){
    for(const [i,lane] of lanes.entries()){
     if(k==='rush'&&i!==1)continue;
     const angle=Math.atan2(v.z,v.x)+inkAngles[i],x=Math.cos(angle),z=Math.sin(angle);
     const len=toEdge(origin,{x,z});
     lane.visible=true;lane.rotation.set(-PI/2,0,-angle);
     lane.position.set(origin.x+x*len*.5,.05,origin.z+z*len*.5);
     lane.scale.set(len,k==='ink'?1.16:1.92,1);lane.material.opacity=alpha
    }
   }else{
    const s=k==='web'||k==='jump'?target:origin;
    area.visible=rim.visible=true;area.position.set(s.x,.052,s.z);area.scale.setScalar(reach);area.material.opacity=alpha;
    rim.position.set(s.x,.066,s.z);rim.scale.setScalar(reach*Math.max(.06,remaining/delay))
   }
  }
  const alerts={web:'蛛网 · Web　离开红圈',jump:'扑咬 · Bite　离开落点',rush:'冲锋 · Charge　向两侧闪避',drain:'吸取 · Drain　远离光圈',swing:'重击 · Strike　绕到背后',tail:'扫尾 · Sweep　跑出红圈',ink:'墨水弹 · Ink　横向移动',gaze:'凝视 · Gaze　离开扇形'};
  const steps=['① 左下拖动摇杆，或点地面走几步','② 点「闪避」快速移动','③ 按住「护盾」学习格挡','④ 松开护盾，长按「攻击」击中练习靶'];
  function hud(){
   const target=desired(),use=button('use');
   use.hidden=!target;beacon.visible=!!target;goal.visible=!!walkTo;beam.visible=!!mirrorReady;
   if(target){
    const near=distance(p,target)<=1.34;
    text(use,(near?'':'前往 · ')+(phase===2?'转镜子':hasFang?'刺破日记':'拾取蛇牙'));
    beacon.position.set(target.x,1.91+.122*Math.sin(time*3),target.z)
   }
   if(walkTo)goal.position.set(walkTo.x,.061,walkTo.z);
   if(phase===2&&!reflected)for(const m of mirrors){
    const face=Math.atan2(foe.x-m.x,foe.z-m.z);
    m.needle.rotation.y=face+m.n*PI/2;m.frame.rotation.y=m.n*.49-.38
   }
   if(mirrorReady){
    beam.rotation.y=Math.atan2(foe.x-mirrorReady.x,foe.z-mirrorReady.z);
    beam.position.set((foe.x+mirrorReady.x)*.5,.21,(foe.z+mirrorReady.z)*.5);beam.scale.z=distance(foe,mirrorReady)
   }
   const cue=training?steps[step]:target?(phase===2?'转动任意一面镜子，箭头对准蛇王':hasFang?'带蛇牙到右边，刺破日记':'左边拾蛇牙，再去右边破坏日记'):reflected&&phase===2?'反射成功 · 集中攻击':stun?'弱点出现 · Weak point':id===5?'等它举剑，再绕到背后':autoFire?'自动攻击中 · 留意红色预警':'长按攻击 · 拖动摇杆走位';
   text($('#dHint'),warn?alerts[warn.kind]:time<expires?message:cue);
   $('#dHint').classList.toggle('warning',!!warn);
   text($('#dHP'),'♥'.repeat(hp)+'♡'.repeat(maxHP-hp));
   $('#dMP').value=mp;$('#dBar').value=hp2;
   text($('#dPhase'),boss?['','墨弹','凝视','日记'][phase]+' · '+Math.ceil(hp2):Math.ceil(hp2)+' / '+e.hp);
   text($('#dEnergy'),'能量 '+Math.floor(energy)+'%');
   for(const k of ['skill','dash','burst','drink','block']){
    const node=button(k);
    text(node.querySelector('i'),k==='drink'?String(potions):k==='burst'?energy>=100?'满':Math.floor(energy)+'%':cd[k]>0?Math.ceil(cd[k])+'s':'');
    node.classList.toggle('cool',k==='drink'?!potions:k==='burst'?energy<100:cd[k]>0||k==='skill'&&mp<24);
    node.classList.toggle('lit',k==='burst'&&energy>=100||k==='block'&&blocking)
   }
  }
  const stick=$('.dStick'),knob=stick.firstElementChild;
  function resetInput(){
   keys.clear();held.clear();walkTo=null;pointer=null;blocking=false;knob.style.transform='';
   root.querySelectorAll('.held').forEach(el=>el.classList.remove('held'))
  }
  function pause(force){
   if(finished||disposed)return;
   paused=force??!paused;resetInput();$('.dPause').hidden=!paused;
   if(paused)button('resume').focus({preventScroll:true})
  }
  function activate(k){
   if(finished||disposed)return;
   if(k==='pause')return pause(true);
   if(paused){
    if(k==='resume')pause(false);
    if(k==='leave')leave();
    if(k==='reset')restart();return
   }
   if(k==='strike')shoot();
   if(k==='dash')dodge();
   if(k==='skill')cast();
   if(k==='burst')ultimate();
   if(k==='drink'){
    if(hp>=maxHP)return tell('生命已满，省下药水吧。');
    if(potions){potions--;heal(a.face===3?4:3);sfx('good')}else tell('本场药水已用完。')
   }
   if(k==='use')interact()
  }
  listen(root,'pointerdown',ev=>{
   if(ev.button!==0||finished)return;
   const control=ev.target.closest('[data-act]');
   if(control){
    if(!['strike','block'].includes(control.dataset.act)||paused)return;
    ev.preventDefault();control.setPointerCapture(ev.pointerId);held.set(ev.pointerId,control.dataset.act);control.classList.add('held');
    activate(control.dataset.act);return
   }
   if(paused||pointer||ev.target.closest('header'))return;
   root.setPointerCapture(ev.pointerId);
   const rect=stick.getBoundingClientRect(),onStick=stick.contains(ev.target);
   pointer={id:ev.pointerId,sx:onStick?rect.x+rect.width/2:ev.clientX,sy:onStick?rect.y+rect.height/2:ev.clientY,drag:onStick,x:0,z:0};
   if(onStick)drag(ev)
  });
  function drag(ev){
   if(pointer?.id!==ev.pointerId)return;
   const dx=ev.clientX-pointer.sx,dz=ev.clientY-pointer.sy,len=Math.hypot(dx,dz);
   if(len<7&&!pointer.drag)return;
   pointer.drag=true;pointer.x=len>5?dx/Math.max(32,len):0;pointer.z=len>5?dz/Math.max(32,len):0;
   knob.style.transform='translate('+pointer.x*27+'px,'+pointer.z*27+'px)'
  }
  listen(root,'pointermove',drag);
  function release(ev){
   const k=held.get(ev.pointerId);
   if(k){held.delete(ev.pointerId);button(k).classList.remove('held')}
   if(pointer?.id!==ev.pointerId)return;
   if(!pointer.drag&&ev.type==='pointerup'&&!paused&&width>0){
    const target=pos((ev.clientX-width/2)/ppu,(ev.clientY-cy)/ppu/sinTilt);
    const m=phase===2&&!reflected&&!mirrorReady?mirrors.find(m=>distance(target,m)<1.3):desired();
    if(m&&distance(m,target)<1.34)interact(m);
    else{
     walkTo=pos(0,0);move(walkTo,direction(walkTo,target),Math.min(R,Math.hypot(target.x,target.z)))
    }
   }
   pointer=null;knob.style.transform=''
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(root,event,release);
  listen(root,'click',ev=>{
   const k=ev.target.closest('[data-act]')?.dataset.act;
   if(k&&(!['strike','block'].includes(k)||!ev.detail))activate(k)
  });
  listen(window,'keydown',ev=>{
   if(ev.metaKey||ev.ctrlKey||ev.altKey||paused||ev.repeat||ev.key==='Escape')return;
   const k=keyMap[ev.code]||ev.code;keys.add(k);
   if(keyMap[ev.code]){ev.preventDefault();activate(k)}
  });
  listen(window,'keyup',ev=>keys.delete(keyMap[ev.code]||ev.code));
  listen(window,'blur',()=>pause(true));listen(document,'visibilitychange',()=>{if(document.hidden)pause(true)});
  function frame(gl,dt,w,h,reduced){
   if(paused||disposed)return;
   quiet=reduced;
   if(w!==width||h!==height){
    width=w;height=h;
    const compact=height<490&&width>height,top=compact?94:114,bottom=compact?27:Math.min(194,h*.237);
    ppu=Math.min(w/(compact?15.2:11.43),(h-top-bottom)/8.84);ppu=Math.max(15,ppu);
    cy=(h+top-bottom)/2+ppu*.35;
    cam.left=-w/(2*ppu);cam.right=-cam.left;cam.top=cy/ppu;cam.bottom=(cy-h)/ppu;cam.updateProjectionMatrix()
   }
   tick(dt);if(disposed)return;
   field.animate(quiet?0:time);
   pModel.position.set(p.x,.035,p.z);shade.position.set(p.x,.017,p.z);playerRing.position.set(p.x,.047,p.z);
   pModel.visible=!finished||result;playerRing.visible=pModel.visible;
   pModel.rotation.z=hitTime&&!quiet?Math.sin(time*53)*.113:0;
   bubble.visible=!!(guardTime||blocking||safe&&dashTime);bubble.position.set(p.x,.897,p.z);
   const airborne=warn?.kind==='jump'?Math.sin(PI*clamp(1-warn.remaining/(warn.delay*.25),0,1)):0;
   foeModel.position.set(foe.x,.055+airborne*1.22,foe.z);enemyShade.position.set(foe.x,.019,foe.z);
   foeModel.userData.pose(time,stun?-.73:warn?.81:0);foeModel.rotation.z=flash&&!quiet?.12:0;
   foeModel.scale.setScalar(finished&&result?Math.max(0,(resultTime-time)/.67):1);
   spirit.visible=a.level>=8;spirit.position.set(p.x+.82*Math.cos(time*3),1.33,p.z+.82*Math.sin(time*3));
   buds.forEach((bud,i)=>{bud.visible=!!bonus;bud.position.set(p.x+(i?1:-1)*.81,.96+.12*Math.cos(time*4+i),p.z)});
   aura.visible=time<auraEnd&&!finished;
   if(aura.visible){
    const center=u===1||u===2?foe:p;
    aura.position.set(center.x,.14,center.z);aura.rotation.y=quiet?0:time*(u===1?6:-1.52);
    aura.scale.setScalar(Math.min(1,(auraEnd-time)*3))
   }
   drawWarning();hud();gl.render(scene,cam)
  }
  function dispose(){
   disposed=true;controller.abort();scene.remove(layer);temps.forEach(v=>v.dispose())
  }
  hud();return {frame,pause,dispose}
 }
 create.html=html;window.createShadowFight=create
})();

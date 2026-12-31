// A miniature railway rendered on its own transparent stage inside the play panel.
window.createBayArcade=function({model,root,button,row,note,modal,actions,icon,sfx,save,hud,view,motion}){
 const P=BayPuzzles,{s}=model,C=StarbayRules.catalog,G=StarbayRules.goods;
 const $=selector=>root.querySelector(selector);
 const palette=['#da5648','#438ab9','#58a069','#a173cc','#dc9735','#357e85','#cc5488','#6552ac'];
 const school=['apple','fish','shell','leaf','sun','star','moon','book','coin','key','bag','heart','mail','home','map','butterfly','pin','gear'];
 const words=['Apple','Fish','Shell','Leaf','Sun','Star','Moon','Book','Coin','Key','Bag','Heart','Mail','Home','Map','Butterfly','Pin','Gear'];
 const signs=['sun','shell','leaf','star','key','moon','heart','daisy'];
 const names=['火焰','海洋','自然','星辰','时光','月光'];
 const svg=body=>'<svg viewBox="0 0 64 64" aria-hidden="true">'+body+'</svg>';
 function gem(v){
  const c=palette[(Math.log2(v)-1)%8];
  return svg('<path fill="'+c+'" stroke="#fffbe6" stroke-width="2" d="M3 25 16 7H48L61 25 32 58Z"/><path fill="#fff" opacity=".45" d="M4 25 16 8H48L37 17 20 25Z"/><path fill="#fff" opacity=".6" d="M19 25 32 8 45 25Z"/><path fill="#142051" opacity=".27" d="M4 25H60L32 58Z"/><path fill="#112454" opacity=".24" d="M4 25H19L32 58 45 25H60L32 58Z"/><path fill="white" d="M15 8l2 5 6 2-6 2-2 6-2-6-6-2 6-2Z"/>')
 }
 function vial(v){
  const c=palette[v%8],round=v%2===0;
  const shape=round?'M22 19V27C-2 40 10 60 32 60S66 40 42 27V19Z':'M22 19V28L10 48Q6 59 17 59H47Q58 59 54 48L42 28V19Z';
  return svg('<g stroke="#704329" stroke-width="2.5" stroke-linejoin="round"><path fill="#d29751" d="M22 6H42L40 21H24Z"/><path fill="#e3f7f5" d="'+shape+'"/><rect x="18" y="14" width="28" height="7" rx="3" fill="#b7d6d8"/></g><path fill="'+c+'" d="'+(round?'M17 36Q24 33 32 36T47 36C57 48 45 57 32 57S7 48 17 36Z':'M22 36Q30 32 42 36L51 52Q52 56 47 56H17Q12 56 13 52Z')+'"/><path fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" d="M27 24V30L20 40"/><circle fill="#ffffffaa" cx="40" cy="40" r="3"/><path d="M31 40l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#ffed9f"/>')
 }
 const book=v=>'<span class="paBook" style="--cover:'+palette[v%10]+'">'+icon(signs[v%10])+(v>=10?'<em>'+['','↔','↕','✦','✹'][Math.floor(v/10)]+'</em>':'')+'</span>';
 const train=svg('<g stroke="#553e36" stroke-width="2.5"><path d="M16 56L9 62M47 56L55 62" stroke-width="5"/><rect x="9" y="10" width="46" height="46" rx="9" fill="#e06042"/><path d="M7 13Q7 6 18 6H46Q57 6 57 13Z" fill="#255a66"/><path fill="#b9eaeb" d="M14 18H50V34H14Z"/><path d="M32 18V34"/><circle cx="32" cy="45" r="6" fill="#ffeea4"/></g><path d="M16 28L24 20M36 29L44 21" stroke="white" stroke-width="3"/>');
 const covers={power:gem(8),clinic:vial(2),school:icon('apple'),tram:train,library:book(3)};
 const stars=k=>'<span class="paStars">'+'★'.repeat(k)+'<i>'+'★'.repeat(3-k)+'</i></span>';
 const startName=id=>P.games[id][0];
 let g=null,timer=0,rail=null,locked=false,marked=[],previousTime=0,relaxed=false;
 function stop(){
  clearTimeout(timer);g=null;marked=[];locked=false;
  if(rail)rail.stop()
 }
 function center(){
  stop();
  const total=P.total(s);
  modal('arcade','市政小帮手','<div class="paSummary"><b>★ '+total+' / 360</b> '+(total<15?'再得 '+(15-total)+' 星点亮市政厅星灯':total<60?'星灯已点亮 · 60 星解锁街道彩旗':'市政厅星灯与街道彩旗已点亮')+'</div>'+
   P.ids.map(id=>{
    const a=P.access(model,id),[title,n]=P.games[id];
    return button('puzzle:'+id,'<i>'+covers[id]+'</i><span><b>'+title+'</b><small>'+C[id].name+' · '+(a.level?'Lv.'+a.level+'　通关 '+a.cleared+'/'+n:model.existing(id)>=0?'等待通路':model.unlocked(C[id])?'前往建设':'市长 Lv.'+C[id].lv+' 解锁')+'</small></span><strong>'+(a.daily&&a.daily<=a.open&&s.arcade[id].daily!==s.day?'今日挑战':'')+' ›</strong>','paEntry')
   }).join('')+note('同类建筑共享进度，以已通路的最高等级为准。'))
 }
 function levels(id){
  stop();
  const a=P.access(model,id),[title,n,base,rare,help]=P.games[id],d=C[id],built=model.existing(id);
  const rec=s.arcade[id],available=model.unlocked(d);
  if(a.daily&&rec.draw!==s.day){rec.draw=s.day;rec.target=a.daily;save()}
  const daily=a.daily&&a.daily<=a.open?button('round:'+a.daily,'今日第 '+a.daily+' 关 · '+(rec.daily===s.day?'已领':'奖励 20 金'),'main',a.daily>a.open):'';
  current=id;
  const join=!a.level?row(built>=0?button('locate:'+built,'查看断路处','main'):button('build:'+id,available?'建造'+d.name+' · '+d.price+' 金':'市长 Lv.'+d.lv+' 解锁','main',!available||s.money<d.price)):
   row(button('round:'+Math.min(a.open,a.cleared+1),a.cleared>=a.open?'重玩第 '+a.open+' 关':'开始第 '+a.open+' 关','main'),daily);
  const best=Math.max(...a.scores);
  const tiles=a.stars.map((k,i)=>button('round:'+(i+1),'<b>'+(i+1)+'</b>'+(i<a.limit?stars(k):'<small>Lv.'+Math.ceil((i+1)*5/n)+'</small>'),i===a.cleared&&i<a.open?'next':'',i>=a.open)).join('');
  modal('arcade',title,'<article class="paIntro"><i>'+covers[id]+'</i><b>'+d.name+' · '+(a.level?'Lv.'+a.level:'待开放')+'　'+a.cleared+' / '+n+'</b>'+note(help)+'</article>'+
   join+(a.level===5?row(button('marathon','无限挑战 · 最佳连胜 '+rec.record+' 关')):'')+(id==='clinic'?row(button('relax',relaxed?'✓ 休闲模式 · 不限时，最高一星':'切换到不限时模式')):'')+
   '<div class="paLevels">'+tiles+'</div>'+
   (best?note('最高单关得分 '+best+' · 已收集 '+a.stars.reduce((sum,value)=>sum+value,0)+' 星'):'')+
   note('首通得市政金和'+G[base].name+'，首次二星加送'+G[rare].name+'，首次三星得纪念币。三星可让今天的'+d.name+'服务提升 20%，不叠加。')+
   (a.level?note('每级开放 '+n/5+' 关，依次通关。Lv.2 起可挑战每日奖励关。'):'')+
   row(button('arcade','‹ 小游戏中心'),a.level&&a.level<5?button('locate:'+a.lot,'查看建筑升级'):''))
 }
 let current='';
 function railway(){
  const T=THREE,renderer=new T.WebGLRenderer({antialias:true,alpha:true}),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,100);
  const cube=new T.BoxGeometry(),paints=new Map(),sun=new T.DirectionalLight(0xffefd2,2);
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  sun.position.set(-4,8,3);scene.add(sun,new T.HemisphereLight(0xfffaff,0xaaa199,1.75));
  const town=new T.Group(),car=new T.Group();scene.add(town,car);
  let animation=0;
  function brick(parent,c,x,y,z,w,h,d,angle=0){
   if(!paints.has(c))paints.set(c,new T.MeshStandardMaterial({color:c,roughness:.83}));
   const m=new T.Mesh(cube,paints.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.y=angle;parent.add(m)
  }
  brick(car,0x372f33,0,.13,0,.5,.13,.3);
  brick(car,0xd64b35,0,.28,0,.62,.27,.36);
  brick(car,0xffdb83,0,.44,0,.6,.18,.35);
  for(const i of [-1,0,1])brick(car,0x234e5b,i*.194,.45,0,.14,.116,.37);
  brick(car,0xe34d32,0,.58,0,.696,.103,.423);
  brick(car,0xffdb83,0,.636,0,.39,.04,.215);
  brick(car,0x3b4946,0,.666,0,.285,.036,.126);
  brick(car,0xffef9e,.318,.282,0,.035,.085,.166);
  function render(){
   const board=$('.paBoard');if(!board)return;
   cancelAnimationFrame(animation);
   const {n,start,end}=g,canvas=renderer.domElement;
   if(canvas.parentNode!==board)board.prepend(canvas);
   const w=n+1.8,h=n+.8,center=(n-1)/2;
   renderer.setSize(Math.round(w*100),Math.round(h*90),false);
   cam.left=-w/2;cam.right=w/2;cam.top=h*.45;cam.bottom=-cam.top;
   cam.position.set(center,18,center+8.718);cam.lookAt(center,0,center);cam.updateProjectionMatrix();
   for(const m of town.children)if(m.isInstancedMesh)m.dispose();
   town.clear();const {path}=P.track(g);
   const pt=i=>[i%n,Math.floor(i/n)];
   // Build sleepers and twin rails along a curved centre line. The tram follows the same samples.
   const segments=[];
   const edge=(x,z,k)=>[x+.5*Math.sin(k*Math.PI/2),z-.5*Math.cos(k*Math.PI/2)];
   const trace=(x,z,a,b,t)=>[x+(a[0]-x)*(1-t)**2+(b[0]-x)*t*t,z+(a[1]-z)*(1-t)**2+(b[1]-z)*t*t];
   for(const [i,mask] of g.board.entries()){
    const [x,z]=pt(i),lit=path.includes(i);
    brick(town,lit?0xffdb70:mask?0xf2d397:0x9bc869,x,-.09,z,.957,.18,.957);
    if(!mask){
     brick(town,0x8b6132,x,.14,z,.1,.3,.1);
     for(let j=0;j<3;j++)brick(town,[0x367949,0x5eaa54,0x97c860][j],x,.25+.113*j,z,.45-j*.11,.18,.45-j*.11,.65);
     continue
    }
    const ends=[0,1,2,3].filter(k=>mask&(1<<k)).map(k=>edge(x,z,k));
    const curve=t=>trace(x,z,ends[0],ends[1],t);
    for(let k=0;k<8;k++){
     const [u,v]=curve(k/8),[r,s]=curve((k+1)/8);
     const len=Math.hypot(u-r,v-s),dx=(r-u)/len,dz=(s-v)/len;
     const midX=(u+r)/2,midZ=(v+s)/2,angle=Math.atan2(-dz,dx);
     if(k%2===0)brick(town,0x975736,midX,.022,midZ,.085,.044,.425,angle);
     for(const side of [-.11,.11])brick(town,lit?0x9e481e:0x385361,midX-dz*side,.064,midZ+dx*side,len+.048,.055,.055,angle)
    }
    segments[i]=Array.from({length:9},(_,j)=>curve(j/8))
   }
   const sy=pt(start)[1],ey=pt(end)[1];
   brick(town,0x986439,-.91,0,sy,.79,.16,.6);
   brick(town,0xffe39a,n-.03,.18,ey,.62,.4,.69);
   brick(town,0x206374,n-.03,.44,ey,.73,.14,.78);
   for(let j=0;j<4;j++)brick(town,j%2?0x3b9391:0x307e85,n-.03,.54+j*.045,ey,.7-j*.145,.068,.72-j*.145);
   brick(town,0x354553,n-.1,.19,ey+.35,.18,.33,.025);
   brick(town,0x773f30,n-.03,.81,ey,.035,.38,.035);
   brick(town,0xe34b2d,n+.09,.97,ey,.26,.165,.042);
   brick(town,0xffcf5e,n-.36,.35,ey,.08,.16,.3);
   const track=[[-.91,sy]];
   for(const i of path){
    const [x,z]=track.at(-1),samples=segments[i];
    const distance=([a,b])=>Math.hypot(a-x,b-z);
    if(distance(samples[0])>distance(samples.at(-1)))samples.reverse();
    track.push(...samples.slice(0,8))
   }
   track.push([n-.53,ey]);
   const groups=new Map();
   for(const obj of town.children){
    obj.updateMatrix();
    if(!groups.has(obj.material))groups.set(obj.material,[]);
    groups.get(obj.material).push(obj.matrix)
   }
   town.clear();
   for(const [material,matrices] of groups){
    const batch=new T.InstancedMesh(cube,material,matrices.length);
    matrices.forEach((m,i)=>batch.setMatrixAt(i,m));
    town.add(batch)
   }
   const begin=performance.now(),ride=g.won&&!motion.matches;
   function frame(now){
    const f=ride?Math.min(1,(now-begin)/1700):g.won?1:0,t=f*(track.length-1),i=Math.min(track.length-2,Math.floor(t));
    const [x,z]=track[i],[u,v]=track[i+1];
    car.position.set(x+(u-x)*(t-i),.05,z+(v-z)*(t-i));car.rotation.y=Math.atan2(z-v,u-x);
    renderer.render(scene,cam);
    if(ride&&f<1)animation=requestAnimationFrame(frame)
   }
   frame(begin)
  }
  return {render,stop(){cancelAnimationFrame(animation)},dispose(){
   cancelAnimationFrame(animation);for(const m of town.children)m.dispose();cube.dispose();for(const m of paints.values())m.dispose();renderer.dispose();renderer.forceContextLoss()
  }}
 }
 function status(){
  const {id,left,limit,moves,goal,board,points}=g;
  if(id==='clinic')return ['剩余 '+left+' 对',g.relaxed?'不限时':Math.ceil(g.time)+' 秒'];
  if(id==='school')return ['剩余 '+left+' 对',moves+' 次翻牌'];
  if(id==='tram')return ['红车 → 车站','剩 '+(limit-moves)+' 次旋转'];
  if(id==='library')return ['消除 '+points+'/'+goal+' · 冰 '+g.ice.filter(Boolean).length,'剩 '+(limit-moves)+' 步'];
  return ['目标 '+goal+' · 最高 '+Math.max(...board),moves+' 步']
 }
 function update(){
  const bar=$('.paScore');if(!bar||!g)return;
  const [goal,step]=status();bar.innerHTML='<b>'+goal+'</b><span>'+step+'</span>'
 }
 function say(text){
  const tip=$('.paHint');if(tip)tip.textContent=text
 }
 function art(v){
  if(g.id==='clinic')return v<8?vial(v):icon(school[v-8]);
  if(g.id==='library')return book(v);
  if(g.id==='school')return g.level>=6&&v>=g.pairs?'<span>'+words[v%g.pairs]+'</span>':icon(school[v%g.pairs]);
  if(g.id==='power')return v?gem(v)+'<b>'+v+'</b>':'';
  return ''
 }
 function draw(frame=null,flipped=-1){
  const board=$('.paGrid');if(!board||!g)return;
  const {id,n,picked}=g;
  const tiles=frame?.board||g.board;
  board.innerHTML=tiles.map((v,i)=>{
   const hidden=id==='school'&&v!=null&&i!==picked&&i!==flipped&&!g.peek;
   const ice=(frame?.ice||g.ice)?.[i];
   let cls=(i===picked?'selected ':'')+(marked.includes(i)?'marked ':'')+(v==null?'empty ':'')+
    (hidden?'back ':'')+(ice?'frost ':'')+(frame?.hit.includes(i)?'clearing ':'')+
    (g.merged?.includes(i)?'merged ':'')+(g.born===i?'born ':'');
   const value=hidden?'✦':v==null?'':art(v);
   const name=hidden?'背面':v==null?'空':id==='school'?words[v%g.pairs]:id==='library'?names[v%10]+'魔法书':id==='tram'?'旋转轨道':id==='clinic'?'药材 '+(v+1):v;
   return button('tile:'+i,value+(ice?'<small>'+ice+'</small>':''),cls,v==null||id==='tram'&&!v,
    (Math.floor(i/n)+1)+' 行 '+(i%n+1)+' 列 '+name)
  }).join('');
  if(id==='tram'){rail??=railway();rail.render()}
  update()
 }
 function start(level,streak=null){
  const a=P.access(model,current);
  if(level<1||level>(streak===null?a.open:a.limit))return levels(current);
  stop();g=P.make(current,level);const {id,n,rows}=g;
  g.endless=streak!==null;g.streak=streak;
  g.relaxed=relaxed&&!g.endless;g.peek=id==='school';
  const help={power:'滑动棋盘或点击方向键 · 同数合并',clinic:'配对相同药材 · 连线最多两次转弯',tram:'点格子旋转 · 从红车一路接到右侧车站',school:'记住牌面 · 两张一组配对',library:'交换相邻书本，三连消除 · 清完所有冰层'};
  const tools=id==='power'?row(...['↑','→','↓','←'].map((arrow,i)=>button('slide:'+i,arrow,'paDir'))):
   row(button('assist',id==='school'?'再看一眼':id==='tram'?'指引':'提示 2'),id==='clinic'?button('restock','重排 1'):'');
  const ratio=id==='tram'?(n+1.8)/((n+.8)*.9):n/rows;
  modal('puzzle',g.endless?'无限挑战 · 第 '+(streak+1)+' 关':startName(id)+' · '+level+' 关',
   '<div class="paPlay '+id+'" style="--n:'+n+';--r:'+rows+';--ratio:'+ratio+'"><div class="paControls"><div class="paScore"></div><div class="paHint" role="status">'+help[id]+'</div></div>'+
   '<div class="paBoard"><div class="paGrid"></div></div><div class="paTools">'+tools+row(g.endless?button('marathon','重新挑战'):button('round:'+level,'重来'),button('puzzle:'+id,'选关'))+'</div></div>');
  g.tips=id==='school'?1:2;
  const board=$('.paBoard');
  if(id==='power'||id==='library'){
   let from=null;
   board.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||locked)return;
    from=[e.clientX,e.clientY,e.target.closest('[data-bay]')?.dataset.bay]
   });
   board.addEventListener('pointercancel',()=>{from=null});
   board.addEventListener('pointerup',e=>{
    if(!from||!e.isPrimary||locked)return;
    const [x,y,key]=from;from=null;
    const dx=e.clientX-x,dy=e.clientY-y;if(Math.max(Math.abs(dx),Math.abs(dy))<14)return;
    const d=Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0;
    if(id==='power')move(d);
    else if(key){
     const i=+key.split(':')[1];g.picked=i;exchange(i,i+[-6,1,6,-1][d])
    }
    const suppress=ev=>ev.stopPropagation();
    board.addEventListener('click',suppress,{once:true,capture:true});
    // Pointer sequences ending on a different tile need not produce a click.
    setTimeout(()=>board.removeEventListener('click',suppress,true),0)
   })
  }
  draw();previousTime=performance.now();
  if(g.peek)later(1700,()=>{g.peek=false;draw();say(level>=6?'把图案和对应的英文配对':'翻开两张一样的图案')})
 }
 function later(ms,fn){
  locked=true;const session=g;
  timer=setTimeout(()=>{if(session!==g)return;locked=false;fn()},ms)
 }
 function finish(){
  if(!g||g.finished)return;
  g.finished=true;
  const {id,level,won}=g,rank=P.stars(g);
  if(g.endless){
   const count=g.streak+Number(won),rec=s.arcade[id];
   rec.record=Math.max(rec.record,count);save();sfx(won?'win':'bad');
   const show=()=>{
    stop();modal('arcadeResult',won?'挑战成功':'本次挑战结束','<div class="paResult"><i>'+covers[id]+'</i><b>连续通关 '+count+' 关</b>'+
     note('最佳连胜 '+rec.record+' 关 · 无限挑战只记录连胜，不消耗物资或发放首通奖励。')+'</div>'+
     row(button('puzzle:'+id,'选关'),won?button('streak:'+count,'继续挑战','main'):button('marathon','重新挑战','main')))
   };
   if(id==='tram'&&won&&!motion.matches)later(1900,show);else show();
   return
  }
  const before=P.total(s),rewards=won?P.award(model,g):[];
  if(won){
   const total=P.total(s);
   if(before<15&&total>=15||before<60&&total>=60)view.rebuild();
   save();hud();sfx('win')
  }else sfx('bad');
  const a=P.access(model,id),rec=s.arcade[id];
  const result=won?(rewards.join(' · ')||'本关奖励已领取，最佳成绩已保留。'):id==='power'?'星晶已经铺满，试试把大晶石留在角落。':id==='clinic'?'时间到了。也可以在选关页切换到不限时模式。':'次数用完了。重玩不会扣除物资。';
  const next=level+1;
  const detail=won?(g.relaxed&&id==='clinic'?'休闲模式 · 最高一星':id==='clinic'?'三星需保留 45% 时间，不用提示，错配少于 3 次':
   id==='library'?'三星预算 '+Math.floor(g.limit*.8)+' 步':'三星预算 '+g.par+' 次'):'';
  const action=won&&next<=a.open?button('round:'+next,'下一关','main'):button('puzzle:'+id,'选关','main');
  const content='<div class="paResult"><i>'+covers[id]+'</i>'+stars(rank)+'<b>'+startName(id)+' · 第 '+level+' 关</b>'+
   note(won?'得分 '+g.score+' · 最佳 '+rec.scores[level-1]:'再试一次吧')+'<div>'+result+'</div>'+
   (detail?note(detail+(id!=='clinic'?' · 每次提示计 2 步':'')):'')+
   (won&&next>a.limit&&a.level<5?note('升级'+C[id].name+'至 Lv.'+(a.level+1)+' 开放新关卡。'):'')+'</div>'+
   row(button('arcade','小游戏中心'),button('round:'+level,'重玩'),action);
  const show=()=>{stop();modal('arcadeResult',won?'挑战成功':'挑战结束',content)};
  if(id==='tram'&&won&&!motion.matches)later(1900,show);else show()
 }
 function settle(){
  if(g.won||g.lost)return finish();
  draw();
  if(g.restocked){say('没有可用组合，已免费重排');g.restocked=false}
 }
 function move(dir){
  if(!g||locked||g.id!=='power')return;
  if(!P.slide(g,dir))return say('这个方向不能移动，换个方向试试');
  say(g.merged.length?'合成成功 · 最高 '+Math.max(...g.board):'同数相撞可合并');draw();
  if(g.won||g.lost)later(240,finish)
 }
 function exchange(i,j){
  g.picked=-1;marked=[];
  if(!P.swap(g,i,j)){say('请交换相邻的两本书，形成三连');draw();return}
  const frames=g.frames.slice();
  function cascade(){
   const f=frames.shift();
   if(!f)return settle();
   draw(f);say('消除 '+f.hit.length+' 本'+(g.frames.length>1?' · '+(g.frames.length-frames.length)+' 连击':''));
   sfx('good');later(motion.matches?40:215,cascade)
  }
  cascade()
 }
 function tile(i){
  if(!g||locked||g.id==='power'||g.board[i]==null)return;
  marked=[];
  if(g.id==='tram'){
   if(P.rotate(g,i)){
    draw();say(g.won?'轨道接通，发车！':'已接通 '+P.track(g).path.length+' 格 · 金色为通路');
    if(g.won||g.lost)finish()
   }
   return
  }
  const j=g.picked;
  if(j===i||j<0){g.picked=j===i?-1:i;draw();return}
  if(g.id==='library')return exchange(j,i);
  const clinic=g.id==='clinic',path=clinic?P.link(g,j,i):null;
  draw(null,i);
  if(path){
   const points=path.map(([x,y])=>[x+.5,y+.5].join(',')).join(' ');
   $('.paGrid').insertAdjacentHTML('beforeend','<svg class="paLink" viewBox="0 0 '+g.n+' '+g.rows+'"><polyline points="'+points+'"/></svg>')
  }
  const good=P.match(g,j,i);g.picked=-1;
  if(good){
   for(const k of [i,j])$('.paGrid').children[k].classList.add('clearing');
   say('配对成功！');sfx('good')
  }else{say(clinic?'药材不同或连线被挡住了':'记住它们的位置，再找一对');sfx('bad')}
  later(good?245:clinic?270:690,settle)
 }
 function assist(){
  if(!g||locked||!g.tips)return;
  g.tips--;g.help++;g.picked=-1;
  const b=$('[data-bay=assist]');b.disabled=!g.tips;b.textContent='提示 '+g.tips;
  if(g.id==='school'){g.peek=true;draw();later(1600,()=>{g.peek=false;draw()});return}
  marked=g.id==='clinic'?P.pair(g):g.id==='library'?P.swaps(g)[0].slice(0,2):[g.route.find(i=>g.board[i]!==g.solution[i])];
  draw();say(g.id==='tram'?'旋转标记格，直到轨道顺畅接通':'试试金色边框中的两件物品')
 }
 function marathon(count){
  if(P.access(model,current).level!==5)return;
  const n=P.games[current][1],base=Math.min(n-4,count*2);
  start(base+1+Math.floor(Math.random()*Math.min(n-base,5)),count)
 }
 Object.assign(actions,{marathon:()=>marathon(0),streak:k=>marathon(+k),arcade:center,puzzle:levels,round:k=>start(+k),tile:k=>tile(+k),slide:k=>move(+k),assist,
  relax:()=>{relaxed=!relaxed;levels(current)},
  restock:()=>{if(!g||locked||g.id!=='clinic'||g.shuffled)return;g.shuffled=true;g.help++;g.picked=-1;marked=[];P.restock(g);draw();$('[data-bay=restock]').disabled=true}
 });
 return {stop,dispose(){stop();rail?.dispose()},key(e){
  if(!g||g.id!=='power')return;
  const dir=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);
  if(dir>=0){e.preventDefault();move(dir)}
 },frame(){
  if(!g||g.id!=='clinic'||g.relaxed||g.finished||g.won)return;
  const t=performance.now();g.time-=Math.min(.25,(t-previousTime)/1000);previousTime=t;
  if(g.time<=0){clearTimeout(timer);g.lost=true;finish()}else if(Math.ceil(g.time)!==g.lastTime){g.lastTime=Math.ceil(g.time);update()}
 }}
};

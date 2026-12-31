// A miniature railway rendered on its own transparent stage inside the play panel.
window.createBayArcade=function({model,root,button,row,note,modal,actions,icon,sfx,save,hud,view,motion}){
 const P=BayPuzzles,{s,arcadePreview}=model,C=StarbayRules.catalog,G=StarbayRules.goods;
 const $=selector=>root.querySelector(selector);
 const palette=['#da5648','#438ab9','#58a069','#a173cc','#dc9735','#357e85','#cc5488','#6552ac'];
 const school=['apple','fish','shell','leaf','sun','star','moon','book','coin','key','bag','heart','mail','home','map','butterfly','pin','gear'];
 const words=['Apple','Fish','Shell','Leaf','Sun','Star','Moon','Book','Coin','Key','Bag','Heart','Mail','Home','Map','Butterfly','Pin','Gear'];
 const names=['火焰','海洋','自然','星辰','阳光','樱花'];
 const svg=body=>'<svg viewBox="0 0 64 64" aria-hidden="true">'+body+'</svg>';
 const {gem,book,glyph,gemName,spells}=BayArcadeArt;
 // Each hue has its own silhouette and a seal readable on the 8×8 board.
 const bottles=[
  ['C1 13 -4 43 32 61C68 43 63 13 42 24','M32 53C9 38 26 34 32 41C38 34 55 38 32 53'],
  ['L55 49Q59 59 48 59H16Q5 59 9 49L22 24','M32 35Q17 53 32 54Q47 53 32 35'],
  ['C-1 32 5 61 32 61S65 32 42 24','M23 53Q19 38 42 36Q41 54 26 53L37 41Z'],
  ['L56 37 48 58H16L8 37 22 24','M32 34 35 42 45 42 37 47 39 56 32 51 25 56 27 47 19 42 29 42Z'],
  ['Q56 24 56 36V49Q56 59 46 59H18Q8 59 8 49V36Q8 24 22 24','M28 36h8v6h6v7h-6v6h-8v-6h-6v-7h6Z'],
  ['L55 42 32 62 9 42 22 24','M32 35 40 44 32 54 24 44Z'],
  ['C55 24 61 39 50 48L54 58H10L14 48C3 39 9 24 22 24','M32 44C15 33 23 55 32 49C41 55 49 33 32 44M32 46C43 61 48 40 36 42C32 25 17 45 32 46'],
  ['C64 42 44 39 53 57Q32 63 11 57C20 39 0 42 22 24','M37 35A10 10 0 1 0 43 48A9 9 0 0 1 37 35']
 ];
 function vial(v){
  const [shape,seal]=bottles[v],body='M22 24V18H42V24'+shape+'Z';
  return svg('<g stroke="#6b4133" stroke-width="2.3" stroke-linejoin="round"><path fill="#d58846" d="M21 4H43L41 17H23Z"/>'+
   '<path fill="'+palette[v]+'" d="'+body+'"/><path fill="#fff" fill-opacity=".45" stroke="none" d="M22 19H42V25Q46 29 46 32Q36 28 30 32T18 32L22 25Z"/>'+
   '<path d="'+body+'" fill="none" stroke="#fffdeb" stroke-opacity=".65" stroke-width="2" transform="translate(3 4) scale(.905 .9)"/>'+
   '<rect x="17" y="13" width="30" height="8" rx="3" fill="#f3bd4d"/></g><path stroke="#fff6bc" stroke-width="2.6" stroke-linecap="round" d="M21 16H39M25 7H32"/>'+
   '<path fill="#fff6be" d="'+seal+'"/><path d="M24 27 19 35" stroke="#fff" opacity=".92" stroke-width="3.8" stroke-linecap="round"/><circle cx="43" cy="35" r="2" fill="#fff8"/>')
 }
 const train=svg('<g stroke="#553e36" stroke-width="2.5"><path d="M16 56L9 62M47 56L55 62" stroke-width="5"/><rect x="9" y="10" width="46" height="46" rx="9" fill="#e06042"/><path d="M7 13Q7 6 18 6H46Q57 6 57 13Z" fill="#255a66"/><path fill="#b9eaeb" d="M14 18H50V34H14Z"/><path d="M32 18V34"/><circle cx="32" cy="45" r="6" fill="#ffeea4"/></g><path d="M16 28L24 20M36 29L44 21" stroke="white" stroke-width="3"/>');
 const covers={power:gem(8),clinic:vial(2),school:icon('apple'),tram:train,library:book(3)};
 const stars=k=>'<span class="paStars">'+'★'.repeat(k)+'<i>'+'★'.repeat(3-k)+'</i></span>';
 const startName=id=>P.games[id][0];
 let g=null,timer=0,rail=null,locked=false,marked=[],previousTime=0,relaxed=false;
 function stop(){
  clearTimeout(timer);g=null;marked=[];locked=false;queued=[];buffering=false;
  if(rail)rail.stop()
 }
 function center(){
  stop();
  const total=P.total(s);
  modal('arcade',arcadePreview?'小游戏中心 · 全关试玩':'市政小帮手','<div class="paSummary"><b>★ '+total+' / 360</b> '+(total<15?'再得 '+(15-total)+' 星点亮市政厅星灯':total<60?'星灯已点亮 · 60 星解锁街道彩旗':'市政厅星灯与街道彩旗已点亮')+'</div>'+
   row(button('switchArcade',arcadePreview?'返回正式游戏':'全关试玩 · 任选 120 关',arcadePreview?'':'main'))+
   P.ids.map(id=>{
    const a=P.access(model,id),[title,n]=P.games[id];
    const status=a.level?C[id].name+'　'+a.stars.filter(Boolean).length+' / '+n:model.existing(id)>=0?'等待通路':model.unlocked(C[id])?'前往建设':'市长 Lv.'+C[id].lv+' 解锁';
    const daily=a.daily&&a.daily<=a.open&&s.arcade[id].daily!==s.day;
    return button('puzzle:'+id,'<span><b>'+title+'</b><small>'+status+'</small></span>'+(daily?'<strong>今日挑战</strong>':'')+'<i aria-hidden="true">›</i>','paEntry paScene '+id)
   }).join('')+note(arcadePreview?'试玩成绩和奖励单独保存，不影响正式城市。':'同类建筑共享进度。全关试玩使用独立存档。'))
 }
 function levels(id){
  stop();
  const a=P.access(model,id),[title,n,base,rare,help]=P.games[id],d=C[id],built=model.existing(id);
  const rec=s.arcade[id],available=model.unlocked(d);
  if(a.daily&&rec.draw!==s.day){rec.draw=s.day;rec.target=a.daily;save()}
  const daily=a.daily&&a.daily<=a.open?button('round:'+a.daily,'今日第 '+a.daily+' 关 · '+(rec.daily===s.day?'已领':'奖励 20 金'),'',a.daily>a.open):'';
  current=id;continuation=null;
  const nextOpen=arcadePreview&&a.stars.includes(0)?a.stars.indexOf(0)+1:Math.min(a.open,a.cleared+1);
  const join=!a.level?row(built>=0?button('locate:'+built,'查看断路处','main'):button('build:'+id,available?'建造'+d.name+' · '+d.price+' 金':'市长 Lv.'+d.lv+' 解锁','main',!available||s.money<d.price)):
   row(button('round:'+nextOpen,(a.cleared>=a.open?'重玩':'开始')+'第 '+nextOpen+' 关'+(a.daily===nextOpen&&rec.daily!==s.day?' · 今日奖励 20 金':''),'main'),a.daily===nextOpen?'':daily);
  const best=Math.max(...a.scores);
  const collection=id==='power'?'<div class="paCollection">'+Array.from({length:11},(_,k)=>{
   const value=2**(k+1);
   return '<span title="'+gemName(value)+'" class="'+(value>s.crystalPeak?'undiscovered':'')+'">'+gem(value)+value+'</span>'
  }).join('')+'</div>':'';
  const tiles=a.stars.map((k,i)=>button('round:'+(i+1),'<b>'+(i+1)+'</b>'+(i<a.limit?stars(k):'<small>Lv.'+Math.ceil((i+1)*5/n)+'</small>'),i===nextOpen-1&&a.cleared<a.open?'next':'',i>=a.open)).join('');
  modal('arcade',title,'<div class="paChapter"><b>'+d.name+' · '+(a.level?'Lv.'+a.level:'待开放')+'</b><span>已完成 '+a.stars.filter(Boolean).length+' / '+n+'</span></div>'+
   join+(id==='clinic'?row(button('relax',relaxed?'✓ 休闲模式 · 不限时，最高一星':'切换到不限时模式')):'')+
   collection+'<div class="paLevels">'+tiles+'</div>'+
   (a.level===5?row(button('marathon','无限挑战 · 最佳连胜 '+rec.record+' 关')):'')+
   (best?note('最高单关得分 '+best+' · 已收集 '+a.stars.reduce((sum,value)=>sum+value,0)+' 星'):'')+
   '<details class="paRules"><summary>玩法和奖励</summary>'+note(help)+note('首通得市政金和'+G[base].name+'，首次二星加送'+G[rare].name+'，首次三星得纪念币。三星可让今天的'+d.name+'服务提升 20%，不叠加。')+'</details>'+
   (arcadePreview?note('全关试玩 · 可任选关卡，奖励仅在试玩存档生效。'):a.level?note('每级开放 '+n/5+' 关，依次通关。Lv.2 起可挑战每日奖励关。'):'')+
   row(button('arcade','‹ 小游戏中心'),a.level&&a.level<5?button('locate:'+a.lot,'查看建筑升级'):''));decorate(id)
 }
 let current='';
 function decorate(id){
  const panel=$('.bayOffice');panel.dataset.salon=id;
  const header=panel.querySelector('header');
  header.querySelector('.bayBeacon')?.remove();
  header.classList.add('paScene',id);
  header.querySelector('h2 .ico')?.remove();
  header.querySelector('h2').insertAdjacentHTML('afterbegin','<i class="paSeal">'+covers[id]+'</i>')
 }
 function status(frame){
  const {id,left,limit,moves,goal,board,points}=g;
  if(id==='clinic')return ['剩余 '+left+' 对',g.relaxed?'不限时':Math.ceil(g.time)+' 秒',1-left/g.pairs];
  if(id==='school')return ['剩余 '+left+' 对',moves+' 次翻牌',1-left/g.pairs];
  if(id==='tram'){
   const {served,path,done}=P.track(g);
   return [g.title+(g.stops.length?' · 接客 '+served+'/'+g.stops.length:''),'剩 '+(limit-moves)+' 步',done?1:Math.min(.95,path.length/g.route.length)]
  }
  if(id==='library'){
   const ice=(frame||g).ice.reduce((a,b)=>a+b,0),count=(frame||g).points;
   const ribbon=(frame||g).ribbon;
   const tasks=[Math.min(count/goal,1)];
   if(g.layers)tasks.push(1-ice/g.layers);
   if(g.delivery)tasks.push(ribbon==null?1:(Math.floor(ribbon/6)-1)/5);
   return ['整理 '+Math.min(count,goal)+'/'+goal+(ice?'　霜 '+ice:'')+(g.delivery?'　书签 '+((frame||g).ribbon==null?'✓':'↓'):''),
    '剩 '+(limit-moves)+' 步',tasks.reduce((a,b)=>a+b,0)/tasks.length]
  }
  const peak=Math.max(...board);
  const progress=g.free?peak/Math.max(2048,peak):(Math.min(1,peak/goal)+g.beaconCount-g.beacons.length)/(g.beaconCount+1);
  return [(g.free?'最高 '+Math.max(...board):'合成 '+goal)+(g.beacons.length?' · 星位 '+g.beacons.length:'')+
   '<i class="paNext">下颗 '+gem(g.next)+'<strong>'+g.next+'</strong></i>',moves+' 步',progress]
 }
 function update(frame){
  const bar=$('.paScore');if(!bar||!g)return;
  const [goal,step,f]=status(frame);
  const rank=!g.endless&&!g.free?P.stars({...g,won:true}):0;
  const badge=rank?'<i class="paRank" aria-label="当前最多 '+rank+' 星">'+'★'.repeat(rank)+'☆'.repeat(3-rank)+'</i>':'';
  bar.innerHTML='<b>'+goal+'</b><span>'+badge+step+'</span>';
  if(f!=null)bar.style.setProperty('--progress',Math.min(1,f)*100+'%');
  const undo=$('[data-bay=backStep]');if(undo)undo.disabled=!g.previous||g.won||g.lost
 }
 function say(text){
  const tip=$('.paHint');if(tip)tip.textContent=text
 }
 function art(v){
  if(g.id==='clinic')return v<8?vial(v):icon(school[v-8]);
  if(g.id==='library')return book(v);
  if(g.id==='school')return g.level>=6&&v>=g.pairs?'<span>'+words[v%g.pairs]+'</span>':icon(school[v%g.pairs]);
  if(g.id==='power')return v?'<span class="paJewel" data-digits="'+String(v).length+'">'+gem(v)+'<b>'+v+'</b></span>':'';
  return ''
 }
 function draw(frame=null,flipped=-1,railAction={}){
  const board=$('.paGrid');if(!board||!g)return;
  const {id,n,picked}=g;
  const tiles=frame?.board||g.board;
  board.innerHTML=tiles.map((v,i)=>{
   const hidden=id==='school'&&v!=null&&i!==picked&&i!==flipped&&!g.peek;
   const ice=(frame?.ice||g.ice)?.[i],beacon=g.beacons?.includes(i),ribbon=(frame||g).ribbon===i;
   const stop=g.stops?.indexOf(i)??-1,fork=g.switches?.[i];
   const cls=(i===picked?'selected ':'')+(marked.includes(i)?'marked ':'')+(v==null?'empty ':'')+
    (hidden?'back ':'')+(ice?'frost ':'')+(frame?.hit?.includes(i)?'clearing ':'')+
    (g.merged?.includes(i)?'merged ':'')+(g.born===i?'born ':'')+(beacon?'beacon ':'')+(ribbon?'ribbon ':'');
   let value=hidden?'✦':v==null?'':art(v);
   if(stop>=0)value='<i class="paStop">'+(stop+1)+'</i>';
   if(fork)value='<i class="paFork">⑂</i>';
   const name=hidden?'背面':v==null?'空':id==='school'?words[v%g.pairs]:id==='library'?names[v%10]+(spells[Math.floor(v/10)]||'魔法书')+(ice?' 霜层'+ice:'')+(ribbon?' 书签':''):id==='tram'?(fork?'切换道岔':'旋转轨道')+(stop>=0?' 站点'+(stop+1):''):id==='clinic'?'药材 '+(v+1):(v||'空')+(beacon?' 星位':'');
   return button('tile:'+i,value+(ice?'<small>'+ice+'</small>':''),cls,v==null||id==='tram'&&!v,
    (Math.floor(i/n)+1)+' 行 '+(i%n+1)+' 列 '+name)
  }).join('');
  if(id==='tram'){
   rail??=createBayRailway(motion);
   g.ride=rail.render($('.paBoard'),g,{...railAction,onStop:k=>{
    board.children[g.stops[k]].querySelector('.paStop').textContent='✓';sfx('bell')
   }})
  }
  update(frame)
 }
 const ctl=(key,kind,text,cls='',disabled=false)=>button(key,glyph(kind)+text,cls,disabled,text);
 function controls(id,level){
  const again=g.endless?'marathon':'round:'+level;
  const back=ctl('puzzle:'+id,'levels','选关'),reset=ctl(again,'reset','重来');
  const guide=ctl('rulebook','guide','玩法');
  const aid=id==='power'||id==='tram'?ctl('backStep','undo','撤销','',true):
   ctl('assist','assist',id==='school'?'再看':'提示 2');
  return row(back,guide,aid,reset)
 }
 function rulebook(){
  if(!g||locked)return;
  const {id}=g;
  const body={
   library:['滑动一本书，或依次轻点相邻两本书。横竖三连可消除，四连生成卷轴，五连生成法典，T 或 L 形生成爆破书，方阵生成飞羽。','特殊书与任意邻书交换即可施法。试试双卷轴、卷轴配爆破、双法典。','每次消除融化一层霜。清除红书签同列下方的书，送它落出底部。'],
   tram:['轻点或右滑顺时针旋转。左滑反向旋转。蓝色道岔可切换线路，金色表示红车可达。','按编号接客，再到达右侧车站。长按棋盘试车，不消耗步数。双指轻点可撤销一步。'],
   power:['向任意方向滑动，或按键盘方向键。相同星晶相撞合成双倍，双指轻点可撤销一步。','在金色星位上合成可将它点亮。达标后可保留棋盘继续合成，32 点亮城市星晶塔，64 起解锁环绕星晶。'],
   clinic:['从一件药材拖到另一件相同药材，或依次轻点两件。金线显示可连接路径，最多转弯两次，可绕过棋盘边缘。','限时模式三星需保留 45% 时间，不使用提示或手动重排，错配少于 3 次。休闲模式不限时，最高一星。'],
   school:['从一张牌滑向另一张牌，松手配对。也可以依次轻点两张牌。拖动时只翻开第一张牌。','第 6 关起把图案和英文单词配对。「再看」可短暂查看全部牌面一次。']
  }[id];
  const extra=g.free?'自由合成只刷新星晶纪录。':g.endless?'无限挑战只记录连胜。':id==='clinic'?'': '三星需在 '+(id==='library'?Math.floor(g.limit*.8):g.par)+' 步内完成。'+(id!=='power'?'每次提示额外计 2 步。':'');
  const tools=id==='tram'?row(ctl('trial','trial','试车'),ctl('assist','assist','提示 '+g.tips,'',!g.tips)):
   id==='clinic'?row(ctl('restock','reset',g.shuffled?'已重排':'重排 1','',g.shuffled)):'';
  const dialog=document.createElement('dialog');
  dialog.className='paGuide';
  dialog.innerHTML='<b>'+startName(id)+'</b>'+body.concat(extra).filter(Boolean).map(note).join('')+
   (id==='power'?note('岛上最高星晶　'+Math.max(2,s.crystalPeak)):'')+'<form method="dialog"><button>继续游戏</button></form>'+tools;
  dialog.addEventListener('close',()=>{previousTime=performance.now();dialog.remove()},{once:true});
  dialog.addEventListener('click',e=>{if(e.target.closest('[data-bay]'))dialog.close()});
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  $('.paPlay').append(dialog);dialog.showModal()
 }
 let continuation=null,queued=[],buffering=false;
 function start(level,streak=null,resume=null){
  const a=P.access(model,current);
  if(level<1||level>(streak===null?a.open:a.limit))return levels(current);
  stop();continuation=null;g=resume||P.make(current,level);const {id,n,rows}=g;
  g.endless=streak!==null;g.streak=streak;
  g.relaxed=id==='clinic'&&relaxed&&!g.endless;g.peek=id==='school';
  const help={power:g.free?'自由合成 · 挑战更高星晶':g.beacons?.length?'在金色星位完成合成，再达成目标':'滑动合成同数星晶 · 双指轻点撤销',
   clinic:'拖到相同药材 · 连线最多转弯两次',tram:g.stops?.length?(level>=9?'滑动转轨 · 按序接客 · 长按试车':'滑动转轨 · 按序接客 · 长按试车'):'左右滑动转轨 · 长按试车',
   school:'记住牌面 · 两张一组配对',library:g.lesson?'交换中间两本发光的书，试试组合魔法':g.delivery?'清除红书签下方的书，让它掉出底部':level>5?'在结霜的格子消除，融化所有霜层':'滑动交换相邻书本 · 三连消除，四连施法'};
  const ratio=id==='tram'?(n+2.4)/((n+1.28)*.8):n/rows;
  modal('puzzle',g.endless?'无限挑战 · 第 '+(streak+1)+' 关':startName(id)+(g.free?' · 自由':' · '+level+' 关'),
   '<div class="paPlay '+id+'" style="--n:'+n+';--r:'+rows+';--ratio:'+ratio+'"><div class="paControls"><div class="paScore"></div><div class="paHint" role="status">'+help[id]+'</div></div>'+
   '<div class="paBoard"><div class="paGrid"></div></div><div class="paTools">'+controls(id,level)+'</div></div>');
  decorate(id);g.tips=id==='school'?1:2;
  const board=$('.paBoard');
  gestures(board,id);
  if(g.lesson)marked=[14,15];
  draw();previousTime=performance.now();
  if(id==='power'&&!resume&&s.crystalPeak<Math.max(...g.board)){s.crystalPeak=Math.max(...g.board);save()}
  if(g.peek)later(1700,()=>{g.peek=false;draw();say(level>=6?'将图案拖到对应的英文单词上':'从一张牌滑向另一张 · 松手配对')})
 }
 function gestures(board,id){
  const grid=board.querySelector('.paGrid'),pairing=id==='clinic'||id==='school',session=g;
  const fingers=new Set();
  let from=null,hold=0,chord=null;
  function at(x,y){
   const r=grid.getBoundingClientRect();
   const col=Math.floor((x-r.left)*g.n/r.width),row=Math.floor((y-r.top)*g.rows/r.height);
   if(col<0||row<0||col>=g.n||row>=g.rows)return -1;
   const k=col+row*g.n;
   return g.board[k]==null?-1:k
  }
  function clean(){
   clearTimeout(hold);
   grid.querySelectorAll('.dragging,.paAim,.paFrom').forEach(el=>el.classList.remove('dragging','paAim','paFrom'));
   grid.querySelector('.paTrace')?.remove();from=null
  }
  // Set capture on the stable board, never on a tile replaced by an animation.
  // A keyboard or screen-reader click still goes through the normal action handler.
  board.addEventListener('click',e=>{if(e.detail>0)e.stopPropagation()},true);
  board.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
  board.addEventListener('contextmenu',e=>e.preventDefault());
  board.addEventListener('pointerdown',e=>{
   if(e.button!==0||session!==g||locked&&!buffering)return;
   board.setPointerCapture(e.pointerId);
   fingers.add(e.pointerId);
   if(fingers.size>1){
    chord=fingers.size===2&&from&&!from.moved&&['tram','power'].includes(id)?performance.now():null;
    clean();return
   }
   chord=null;
   const i=at(e.clientX,e.clientY);
   from={x:e.clientX,y:e.clientY,tile:i};
   if(id==='tram')hold=setTimeout(()=>{
    if(session!==g||!from||from.moved||locked)return;
    clean();trial()
   },460);
   if(i>=0&&id!=='power')grid.children[i].classList.add('paFrom')
  });
  board.addEventListener('pointermove',e=>{
   if(session!==g||!fingers.has(e.pointerId))return;
   if(chord!=null){if(Math.abs(e.movementX)+Math.abs(e.movementY)>6)chord=null;return}
   if(!from||locked&&!buffering)return;
   const i=from.tile,dx=e.clientX-from.x,dy=e.clientY-from.y;
   if(!from.moved&&Math.hypot(dx,dy)<8)return;
   clearTimeout(hold);from.moved=true;
   if(i<0)return;
   const item=grid.children[i];
   if(pairing){
    if(id==='school'&&g.picked<0){
     g.picked=i;item.classList.remove('back');item.classList.add('selected');
     item.innerHTML=art(g.board[i]);
     if(g.level>=6&&g.board[i]>=g.pairs)say(words[g.board[i]%g.pairs]+' · 找出对应的图案')
    }
    const k=at(e.clientX,e.clientY),source=g.picked>=0?g.picked:i;
    grid.querySelector('.paAim')?.classList.remove('paAim');
    if(k>=0&&k!==source)grid.children[k].classList.add('paAim');
    if(id==='clinic'){
     const r=grid.getBoundingClientRect(),path=k>=0&&k!==source?P.link(g,source,k):null;
     const points=path||[[source%g.n,Math.floor(source/g.n)],[(e.clientX-r.left)*g.n/r.width-.5,(e.clientY-r.top)*g.rows/r.height-.5]];
     grid.querySelector('.paTrace')?.remove();
     grid.insertAdjacentHTML('beforeend',linkArt(points,path?'paTrace valid':'paTrace'))
    }
   }else if(id==='library'&&!motion.matches){
    const side=Math.abs(dx)>Math.abs(dy);
    item.classList.add('dragging');
    item.style.setProperty('--drag',(side?'translateX(':'translateY(')+Math.max(-24,Math.min(24,side?dx:dy))+'px)')
   }
  });
  const cancel=e=>{
   if(!fingers.delete(e.pointerId))return;
   chord=null;clean()
  };
  board.addEventListener('pointercancel',cancel);
  board.addEventListener('lostpointercapture',cancel);
  board.addEventListener('pointerup',e=>{
   if(!fingers.delete(e.pointerId)||session!==g)return;
   if(fingers.size)return;
   if(chord!=null){
    if(performance.now()-chord<350)backStep();
    chord=null;return
   }
   if(!from)return;
   const {x,y,tile:i,moved}=from;clean();
   if(locked&&!buffering)return;
   const dx=e.clientX-x,dy=e.clientY-y,dist=Math.max(Math.abs(dx),Math.abs(dy));
   const k=at(e.clientX,e.clientY);
   if(id==='power'){
    if(dist>=15)move(Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0);
    return
   }
   if(i<0)return;
   if(pairing&&(moved||dist>=12)){
    if(k<0||k===i)return;
    if(g.picked<0)g.picked=i;
    if(k!==g.picked)tile(k);
    return
   }
   if(dist<12){
    if(k===i){sfx('tap');tile(i)}
    return
   }
   if(id==='tram'){
    if(Math.abs(dx)>Math.abs(dy))tile(i,dx<0);
    return
   }
   if(id==='library'){
    const step=Math.abs(dx)>Math.abs(dy)?Math.sign(dx):6*Math.sign(dy);
    if(i+step<0||i+step>=36||Math.abs((i+step)%6-i%6)>1)return;
    exchange(i,i+step)
   }
  })
 }
 function linkArt(path,cls=''){
  // Bend outside-board paths within the visible rim at every grid size.
  const rim=(v,size)=>Math.min(size+.12,Math.max(-.12,v+.5));
  const points=path.map(([x,y])=>[rim(x,g.n),rim(y,g.rows)].join(',')).join(' ');
  return '<svg class="paLink '+cls+'" viewBox="0 0 '+g.n+' '+g.rows+'"><polyline points="'+points+'"/></svg>'
 }
 function later(ms,fn){
  locked=true;const session=g;
  timer=setTimeout(()=>{if(session!==g)return;locked=false;fn()},ms)
 }
 function finish(){
  if(!g||g.finished)return;
  g.finished=true;
  const {id,level,won}=g,rank=P.stars(g);
  if(g.free){
   const summary=note('最高星晶 '+Math.max(...g.board)+' · 得分 '+g.points+' · 岛上纪录 '+s.crystalPeak);
   stop();modal('arcadeResult','自由合成结束',summary+row(button('puzzle:power','选关'),button('round:'+level,'再来一局','main')));decorate(id);return
  }
  if(g.endless){
   const count=g.streak+Number(won),rec=s.arcade[id];
   rec.record=Math.max(rec.record,count);save();sfx(won?'win':'bad');
   const show=()=>{
    stop();modal('arcadeResult',won?'挑战成功':'本次挑战结束','<div class="paResult"><i>'+covers[id]+'</i><b>连续通关 '+count+' 关</b>'+
     note('最佳连胜 '+rec.record+' 关 · 无限挑战只记录连胜，不消耗物资或发放首通奖励。')+'</div>'+
     row(button('puzzle:'+id,'选关'),won?button('streak:'+count,'继续挑战','main'):button('marathon','重新挑战','main')));decorate(id)
   };
   if(id==='tram'&&won&&!motion.matches)later(g.ride+320,show);else show();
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
  const more=won&&id==='power'&&!g.stuck;
  if(more)continuation={...g,goal:Infinity,free:true,won:false,finished:false,previous:null,born:-1,merged:[]};
  const content='<div class="paResult"><i>'+covers[id]+'</i>'+stars(rank)+'<b>'+startName(id)+' · 第 '+level+' 关</b>'+
   note(won?'得分 '+g.score+' · 最佳 '+rec.scores[level-1]:'再试一次吧')+'<div>'+result+'</div>'+
   (detail?note(detail+(id!=='clinic'&&id!=='power'?' · 每次提示计 2 步':'')):'')+
   (won&&next>a.limit&&a.level<5?note('升级'+C[id].name+'至 Lv.'+(a.level+1)+' 开放新关卡。'):'')+'</div>'+
   (more?row(button('freePlay','保留棋盘 · 继续合成')):'')+
   row(button('arcade','小游戏中心'),button('round:'+level,'重玩'),action);
  const show=()=>{
   stop();modal('arcadeResult',won?'挑战成功':'挑战结束',content);decorate(id);
   if(won&&!motion.matches){
    const result=$('.paResult');
    for(let k=0;k<22;k++){
     const spark=document.createElement('em');spark.className='paConfetti';
     spark.style.background=['#fcb831','#ff7766','#64d6bd','#aea2ff'][k%4];result.append(spark);
     const x=(k%2?-1:1)*(19+(k*23)%30);
     spark.animate([{transform:'translate(0,0)',opacity:0},{transform:'translate('+x*.68+'cqw,-14cqw) rotate(80deg)',opacity:1,offset:.32},
      {transform:'translate('+x+'cqw,42cqw) rotate(390deg)',opacity:0}],{duration:750+k*18,easing:'ease-out'}).onfinish=()=>spark.remove()
    }
   }
  };
  if(id==='tram'&&won&&!motion.matches)later(g.ride+320,show);else show()
 }
 function settle(){
  if(g.won||g.lost)return finish();
  draw();
  if(g.restocked){say('没有可用组合，已免费重排');g.restocked=false}
 }
 function delta(i,j,n){
  const grid=$('.paGrid');
  return 'translate('+((j%n-i%n)*grid.clientWidth/n)+'px,'+((Math.floor(j/n)-Math.floor(i/n))*grid.clientHeight/n)+'px)'
 }
 function burst(i,n,count=8){
  if(motion.matches)return;
  const grid=$('.paGrid');
  for(let k=0;k<count;k++){
   const dot=document.createElement('i'),angle=Math.PI*2*k/count+i;
   dot.className='paSpark';dot.style.left=(i%n+.5)*100/n+'%';dot.style.top=(Math.floor(i/n)+.5)*100/n+'%';
   grid.append(dot);
   const dist=grid.clientWidth/n*.85;
   dot.animate([{opacity:1,transform:'scale(.35)'},{opacity:1,offset:.24},{opacity:0,transform:'translate('+Math.cos(angle)*dist+'px,'+Math.sin(angle)*dist+'px) rotate(135deg) scale(1.1)'}],{duration:365,easing:'ease-out'}).onfinish=()=>dot.remove()
  }
 }
 function move(dir){
  if(!g||g.id!=='power'||$('.paGuide'))return;
  if(locked){if(buffering&&queued.length<4)queued.push(dir);return}
  if(!P.slide(g,dir)){
   say('这个方向不能移动，换个方向试试');
   if(queued.length)move(queued.shift());return
  }
  const peak=Math.max(...g.board),discovered=peak>s.crystalPeak;
  if(discovered){s.crystalPeak=peak;if(peak>=32)view.rebuild();save()}
  const lit=g.previous.beacons.length>g.beacons.length;
  const grid=$('.paGrid'),length=motion.matches?0:115;
  if(length)for(const [from,to] of g.travel){
   const item=grid.children[from].firstElementChild;
   if(from!==to)item.animate([{transform:'none'},{transform:delta(from,to,4)}],{duration:length,fill:'forwards',easing:'cubic-bezier(.28,.5,.38,1)'})
  }
  buffering=!g.won&&!g.lost;
  later(length,()=>{
   buffering=false;draw();
   if(g.merged.length){
    sfx('crystal');for(const k of g.merged)burst(k,4);
    say(lit?'星位点亮！':discovered?'发现 '+gemName(peak)+' · '+peak:'合成 +'+(g.points-g.previous.points)+' · 最高 '+peak)
   }else say(g.free?'自由合成 · 得分 '+g.points:g.beacons.length?'在金色星位完成合成':'同数相撞可合并');
   if(g.won||g.lost)later(motion.matches?0:340,finish);
   else if(queued.length)move(queued.shift())
  })
 }
 function exchange(i,j){
  g.picked=-1;marked=[];
  if(j<0||j>=36||Math.abs(i%6-j%6)+Math.abs(Math.floor(i/6)-Math.floor(j/6))!==1){
   g.picked=j>=0&&j<36?j:-1;draw();say('请选相邻的两本书');return
  }
  const success=P.swap(g,i,j),duration=motion.matches?0:122;
  const grid=$('.paGrid');grid.dataset.busy='true';
  for(const [a,b] of [[i,j],[j,i]]){
   const tile=grid.children[a];tile.classList.remove('selected','marked');tile.style.zIndex=2;
   tile.firstElementChild.animate([{transform:'none'},{transform:delta(a,b,6)}],{duration,fill:'forwards',direction:'alternate',iterations:success?1:2,easing:'ease-in-out'})
  }
  if(!success){
   say('没有连成三本 · 本次不扣步数');
   later(duration*2,()=>{draw();delete grid.dataset.busy});return
  }
  let step=0;
  function cascade(){
   const f=g.frames[step++];
   if(!f){
    delete grid.dataset.busy;settle();return
   }
   draw(f);
   const label=f.combo||(['','精彩','魔法共鸣','星光绽放','星湾奇迹'][Math.min(4,step-1)]);
   say((label?label+' · ':'')+(step>1?step+' 连锁 · ':'')+'整理 '+f.hit.length+' 本');
   sfx(step>1?'fish':'pages');
   if(f.combo&&!motion.matches){
    const ring=document.createElement('i');ring.className='paCombo';grid.append(ring);
    ring.style.left=(j%6+.5)*100/6+'%';ring.style.top=(Math.floor(j/6)+.5)*100/6+'%';
    ring.animate([{scale:.1,opacity:1},{scale:1.6,opacity:0}],{duration:245,fill:'forwards'})
   }
   if(!motion.matches){
    for(let line=0;line<6;line++)for(const column of [false,true]){
     if(![0,1,2,3,4,5].every(k=>f.hit.includes(column?line+6*k:line*6+k)))continue;
     const beam=document.createElement('i');beam.className='paBeam';
     beam.style[column?'left':'top']=(line+.5)*100/6+'%';
     if(column)beam.classList.add('vertical');
     grid.append(beam);
     beam.animate([{scale:'.1',opacity:1},{scale:'1',opacity:1,offset:.58},{scale:'1.2',opacity:0}],{duration:195,fill:'forwards'})
    }
   }
   for(const k of f.hit.slice(0,12))burst(k,6,4);
   if(!motion.matches)for(const [a,b] of f.flights){
    const feather=document.createElement('i');feather.className='paFeather';feather.textContent='➤';
    grid.children[a].append(feather);
    feather.animate([{transform:'none'},{transform:delta(a,b,6)}],{duration:220,fill:'forwards'})
   }
   later(motion.matches?12:(f.flights.length||f.combo)?265:192,()=>{
    const next=g.frames[step]||g;
    draw({board:next.board,ice:next.ice,ribbon:next.ribbon,points:next.points});
    if(!motion.matches){
     f.fall.forEach((distance,k)=>{
      if(distance)grid.children[k].firstElementChild.animate([{transform:'translateY(-'+distance*grid.clientHeight/6+'px)'},{transform:'translateY(3px)',offset:.85},{transform:'none'}],{duration:176,easing:'ease-in'})
     })
    }
    later(motion.matches?8:180,cascade)
   })
  }
  later(duration,cascade)
 }
 function trial(){
  if(!g||locked||g.id!=='tram')return;
  marked=[];draw(null,-1,{trial:true});say('试车中 · 不消耗步数');
  later(g.ride+230,()=>{
   const {issue,missed,served}=P.track(g);
   marked=[issue];draw();$('.paGrid').children[issue].classList.add('blocked');
   say(missed?'先去 '+(served+1)+' 号站接客':'在标记处断开了，检查两端轨道')
  })
 }
 function backStep(){
  if(!g||locked||!P.undo(g))return;
  marked=[];draw(null,-1,{rotated:g.lastTile,reverse:!g.reverse});say('已撤销上一步')
 }
 function tile(i,reverse=false){
  if(!g||locked||g.id==='power'||g.board[i]==null)return;
  marked=[];
  if(g.id==='tram'){
   if(P.rotate(g,i,reverse)){
    sfx(g.won?'bell':'rail');g.lastTile=i;g.reverse=reverse;
    draw(null,-1,{rotated:i,reverse});
    const t=P.track(g);
    say(g.won?'轨道接通，发车！':t.missed?'先去 '+(t.served+1)+' 号站接客':g.switches[i]?'道岔已切换':'已接通 '+t.path.length+' 格 · 金色为通路');
    if(g.won||g.lost)finish()
   }
   return
  }
  const j=g.picked;
  if(j===i||j<0){
   g.picked=j===i?-1:i;draw();
   if(g.id==='school'&&g.level>=6&&g.picked>=0&&g.board[i]>=g.pairs)say(words[g.board[i]%g.pairs]+' · 找出对应的图案');
   if(g.id==='library'&&g.picked>=0&&g.board[i]>=10)say(spells[Math.floor(g.board[i]/10)]+' · 交换邻书施法，可组合');
   return
  }
  if(g.id==='library')return exchange(j,i);
  const clinic=g.id==='clinic',path=clinic?P.link(g,j,i):null;
  draw(null,i);
  if(path){
   $('.paGrid').insertAdjacentHTML('beforeend',linkArt(path))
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
  const b=$('[data-bay=assist]');b.disabled=!g.tips;b.innerHTML=glyph('assist')+'提示 '+g.tips;b.setAttribute('aria-label','提示 '+g.tips);
  if(g.id==='school'){b.textContent='已查看';g.peek=true;draw();later(1600,()=>{g.peek=false;draw()});return}
  marked=g.id==='clinic'?P.pair(g):g.id==='library'?P.swaps(g)[0].slice(0,2):[g.route.find(i=>g.board[i]!==g.solution[i])];
  draw();
  if(g.id==='tram'){
   const k=marked[0];let times=0;
   for(let v=g.board[k];v!==g.solution[k]&&!g.switches[k];v=((v<<1)&15)|(v>>3))times++;
   say(g.switches[k]?'点击标记的道岔切换方向':'点击标记格 '+times+' 次，接通轨道')
  }else say('试试金色边框中的两件物品')
 }
 function marathon(count){
  if(P.access(model,current).level!==5)return;
  const n=P.games[current][1],base=Math.min(n-4,count*2);
  start(base+1+Math.floor(Math.random()*Math.min(n-base,5)),count)
 }
 Object.assign(actions,{switchArcade:()=>{
  const url=new URL(location.href);
  url.searchParams.delete('starbayDev');
  if(arcadePreview)url.searchParams.delete('arcade');else url.searchParams.set('arcade','1');
  location.assign(url)
 },rulebook,trial,backStep,freePlay:()=>{if(continuation)start(continuation.level,null,continuation)},marathon:()=>marathon(0),streak:k=>marathon(+k),arcade:center,previewHub:center,puzzle:levels,round:k=>start(+k),tile:k=>tile(+k),slide:k=>move(+k),assist,
  relax:()=>{relaxed=!relaxed;levels(current)},
  restock:()=>{if(!g||locked||g.id!=='clinic'||g.shuffled)return;g.shuffled=true;g.help++;g.picked=-1;marked=[];P.restock(g);draw();$('[data-bay=restock]').disabled=true}
 });
 return {stop,dispose(){stop();rail?.dispose()},key(e){
  if(!g||g.id!=='power')return;
  const dir=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);
  if(dir>=0){e.preventDefault();move(dir)}
 },frame(){
  if(!g||g.id!=='clinic'||g.relaxed||g.finished||g.won||$('.paGuide'))return;
  const t=performance.now();g.time-=Math.min(.25,(t-previousTime)/1000);previousTime=t;
  if(g.time<=0){clearTimeout(timer);g.lost=true;finish()}else if(Math.ceil(g.time)!==g.lastTime){g.lastTime=Math.ceil(g.time);update()}
 }}
};

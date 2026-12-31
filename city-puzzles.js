// Deterministic boards. The five rulesets have no DOM or renderer dependencies.
window.BayPuzzles=(()=>{
 'use strict';
 const games={
  power:['星晶合成师',20,9,12,'滑动棋盘或按方向键移动全部星晶。相同数字相撞会合成双倍星晶，每次有效移动掉落一颗新晶石。遇到金色星位，在该格合成一次即可点亮。'],
  clinic:['魔药连连看',30,7,8,'拖动或依次点选相同药材，连线最多转弯两次，可以绕过棋盘边缘。没有可连的药材时自动重排。'],
  tram:['星湾调度员',20,1,12,'轻点或右滑顺时针转轨，左滑反转。红车沿金色路线驶向右侧车站。按编号接客，点蓝色道岔切换线路。长按试车，不扣步数。'],
  school:['翻翻记忆卡',20,6,5,'拖动或轻点翻开两张牌，找出成对的物品。从第 6 关起，试着把图案和对应的英文单词配对。'],
  library:['魔法书消消乐',30,11,9,'交换相邻书本，横竖连成三本即可消除。四连清整排，五连清同色，交叉清九格。方阵生成飞羽。交换特殊书可组合施法，消除红书签下方的书让它掉出书架。']
 };
 const ids=Object.keys(games);
 const range=n=>Array.from({length:n},(_,i)=>i);
 const pick=(a,r)=>a[Math.floor(r()*a.length)];
 function shuffle(a,r){
  for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a
 }
 function random(g){
  g.seed=(g.seed*16807)%2147483647;return g.seed/2147483647
 }
 function make(id,level,variant=0){
  // These layouts have a tested route through all frost tiles within the three-star budget.
  if(id==='library')variant+=[12,0,9,0,0,0,0,0,0,0,0,1,0,1,12,5,0,0,0,0,1,11,6,1,0,5,5,2,0,2][level-1];
  if(id==='power')variant+=[1,0,0,0,3,2,1,0,0,0,3,1,0,6,1,5,0,7,3,1][level-1];
  const g={id,level,seed:((level*13973+variant*449+ids.indexOf(id)*113+1)%2147483646)+1,
   moves:0,help:0,points:0,picked:-1,won:false,lost:false};
  const r=()=>random(g);
  if(id==='clinic'||id==='school'){
   const clinic=id==='clinic';
   g.n=clinic?(level<=6?4:level<=23?6:8):(level<=5?4:level<=13?4:6);
   g.rows=clinic?(level<=3?4:level<=6?6:level<=15?6:8):(level<=5?4:6);
   g.pairs=g.n*g.rows/2;g.left=g.pairs;
   g.limit=80+g.pairs*4;g.time=g.limit;
   g.kinds=Math.min(16,4+Math.floor(level/2));
   if(clinic)restock(g);
   else{
    g.board=shuffle(range(g.pairs).flatMap(i=>[i,i+g.pairs]),r);
    g.par=Math.ceil(g.pairs*1.65)
   }
  }
  if(id==='power'){
   g.n=g.rows=4;g.board=Array(16).fill(0);g.goal=2**(3+Math.floor((level-1)/4));
   g.par=Math.ceil(g.goal*.6);spawn(g);spawn(g);
   g.beacons=level%4===0?[12,15].slice(0,level>=12?2:1):[];
   g.beaconCount=g.beacons.length
  }
  if(id==='tram')rails(g);
  if(id==='library'){
   g.n=g.rows=6;g.kinds=level<=6?4:level<=20?5:6;
   g.goal=10+level*2+(level===2?6:level===4?18:0);g.limit=12+Math.ceil(level*.74);g.ice=Array(36).fill(0);
   const tiles=shuffle(range(36),r);
   if(level>5)tiles.slice(0,Math.floor(level/2)).forEach((i,j)=>g.ice[i]=level>15&&j%3===0?2:1);
   g.ribbon=level>=10&&level%3!==0?tiles[0]%6+6: null;
   g.delivery=g.ribbon!=null;
   g.layers=g.ice.reduce((total,n)=>total+n,0);
   fillBooks(g);
   // Introductory spreads let players try each combination immediately.
   const lesson={2:[10,20],4:[40,10],7:[40,40],10:[50,40],15:[30,20],20:[30,30]}[level];
   if(lesson){g.board[14]+=lesson[0];g.board[15]+=lesson[1];g.lesson=true}
  }
  return g
 }
 // Enumerate both orientations of a route with zero, one or two corners.
 function link(g,i,j,any=false){
  const {board:b,n,rows}=g;
  if(i===j||b[i]==null||b[j]==null||!any&&b[i]!==b[j])return null;
  const x=i%n,y=Math.floor(i/n),u=j%n,v=Math.floor(j/n);
  const free=(a,c)=>a<0||a>=n||c<0||c>=rows||[i,j].includes(c*n+a)||b[c*n+a]==null;
  function clear([a,c],[d,e]){
   for(;;){
    if(!free(a,c))return false;
    if(a===d&&c===e)return true;
    a+=Math.sign(d-a);c+=Math.sign(e-c)
   }
  }
  const paths=[];
  for(let a=-1;a<=n;a++)paths.push([[x,y],[a,y],[a,v],[u,v]]);
  for(let c=-1;c<=rows;c++)paths.push([[x,y],[x,c],[u,c],[u,v]]);
  let best=null,length=Infinity;
  for(const path of paths){
   let total=0;
   if(path.slice(1).every((p,k)=>{
    total+=Math.abs(p[0]-path[k][0])+Math.abs(p[1]-path[k][1]);return clear(path[k],p)
   })&&total<length){length=total;best=path}
  }
  return best
 }
 function pair(g){
  for(let i=0;i<g.board.length;i++)if(g.board[i]!=null)
   for(let j=i+1;j<g.board.length;j++)if(link(g,i,j))return [i,j];
  return null
 }
 function restock(g){
  const r=()=>random(g),n=g.n;
  const kinds=g.board?g.board.filter(v=>v!=null).sort((a,b)=>a-b).filter((_,i)=>i%2===0):range(g.pairs).map(i=>i%g.kinds);
  shuffle(kinds,r);
  // Peel exposed tiles from any side. Each new pair can escape along the same outer edge.
  const b=g.board||Array(n*g.rows).fill(0),out=b.slice();
  for(const kind of kinds){
   const side=Math.floor(r()*4),horizontal=side<2,lines=horizontal?g.rows:n,depth=horizontal?n:g.rows;
   const open=[];
   for(let l=0;l<lines;l++)for(let k=0;k<depth;k++){
    const p=side%2?k:depth-1-k,i=horizontal?l*n+p:p*n+l;
    if(b[i]!=null){open.push(i);break}
   }
   if(open.length===1){
    const all=range(b.length).filter(i=>b[i]!=null);
    open.push(all[0]===open[0]?all[1]:all[0])
   }
   for(const i of shuffle(open,r).slice(0,2)){out[i]=kind;b[i]=null}
  }
  g.board=out
 }
 function match(g,i,j){
  const b=g.board;
  if(i===j||b[i]==null||b[j]==null||g.won||g.lost)return false;
  if(g.id==='school'){
   g.moves++;if(b[i]%g.pairs!==b[j]%g.pairs)return false
  }else if(!link(g,i,j)){g.moves++;return false}
  b[i]=b[j]=null;g.left--;g.points+=100;g.won=g.left===0;
  if(g.id==='clinic'&&!g.won&&!pair(g)){restock(g);g.restocked=true}
  return true
 }
 // Look ahead in a copy of the random stream so undo also restores the next spawn.
 function nextCrystal(g){
  const preview={seed:g.seed};random(preview);return random(preview)<.15?4:2
 }
 function spawn(g){
  const i=pick(range(16).filter(i=>!g.board[i]),()=>random(g));
  if(i!==undefined){g.board[i]=random(g)<.15?4:2;g.born=i}
  g.next=nextCrystal(g)
 }
 function undo(g){
  if(!g.previous||g.won||g.lost)return false;
  Object.assign(g,g.previous,{previous:null,merged:[],travel:[],born:-1});return true
 }
 function slide(g,dir){
  if(g.won||g.lost||![0,1,2,3].includes(dir))return false;
  const {board,points,seed,moves,next,beacons,stuck}=g;
  const result=Array(16).fill(0),travel=[],merged=[];
  let gain=0;
  for(let line=0;line<4;line++){
   const indices=range(4).map(k=>dir%2?line*4+k:k*4+line);
   if(dir===1||dir===2)indices.reverse();
   const sources=indices.filter(i=>board[i]);
   let count=0;
   for(let i=0;i<sources.length;i++){
    const from=sources[i],to=indices[count++];
    travel.push([from,to]);result[to]=board[from];
    if(board[from]===board[sources[i+1]]){
     travel.push([sources[++i],to]);result[to]*=2;gain+=result[to];merged.push(to)
    }
   }
  }
  if(!travel.some(([a,b])=>a!==b))return false;
  g.previous={board,points,seed,moves,next,beacons,stuck};
  g.board=result;g.merged=merged;g.travel=travel;g.points+=gain;
  g.beacons=(beacons||[]).filter(i=>!merged.includes(i));
  spawn(g);g.moves++;g.won=Math.max(...result)>=g.goal&&!g.beacons.length;
  g.stuck=result.every((v,i)=>v&&v!==result[i+4]&&(i%4===3||v!==result[i+1]));
  g.lost=!g.won&&g.stuck;
  return true
 }
 // Each timetable gives a starting row, the intended route and a local name.
 // A player may find a shorter route, as long as the stops are served in order.
 const lines=[
  [1,'ESEE','晨光码头'],[2,'NEENE','灯塔坡'],[1,'SENNEES','白帆街'],[3,'EENWNN EE','山间小径'],
  [1,'EESWSEEN','放学专线'],[3,'NNESENEE','风铃花田'],[1,'ENEE SSWSSE E','南岸市场'],
  [0,'SSEENNE SSSE','海盐牧场'],[3,'ENEESENN','岔路口'],[2,'NNEESW SSEEEN','蓝湾广场'],
  [4,'EENWNENNEESS','森林快线'],[1,'SSEENNWNEEESS','星光夜班'],
  [3,'NNE SSEE NNE','跨海大桥'],[2,'ENE ESS WSE EEN','珊瑚湾'],[1,'ESSWSEEENNEES','双桥镇'],
  [4,'NEEESENNNWNEE','远山车站'],[0,'EESW SSEENEENN','环岛列车'],
  [2,'NNEEESSW SSEENNE','观星台'],[5,'ENNWNEENNEESWSSEE','云上列车'],
  [3,'NNEN EESSWSW SSEEN EENN','星湾巡游']
 ];
 const turn=m=>((m<<1)&15)|(m>>3);
 function rails(g){
  const n=g.n=g.rows=g.level<6?4:g.level<14?5:6,r=()=>random(g);
  const [row,directions,title]=lines[g.level-1],b=Array(n*n).fill(0);
  let i=g.start=row*n;
  g.title=title;g.route=[i];b[i]=8;
  for(const char of directions.replaceAll(' ','')){
   const d='NESW'.indexOf(char);b[i]|=1<<d;
   i+=[-n,1,n,-1][d];b[i]=1<<((d+2)%4);g.route.push(i)
  }
  g.end=i;b[i]|=2;
  const count=g.level<5?0:g.level<=8?1:g.level<17?2:3;
  g.stops=range(count).map(k=>g.route[Math.floor((k+1)*g.route.length/(count+1))]);
  g.switches={};g.bridges=[];
  const options=g.route.slice(1,-1).filter(k=>!g.stops.includes(k));
  if(g.level>=9){
   for(const k of shuffle(options.slice(),r).slice(0,g.level>=14?2:1)){
    const incoming=g.route[g.route.indexOf(k)-1]-k;
    const common=1<<[-n,1,n,-1].indexOf(incoming);
    const spare=range(4).filter(d=>!(b[k]&(1<<d)));
    const exits=spare.filter(d=>[k>=n,k%n<n-1,k<n*(n-1),k%n>0][d]);
    g.switches[k]=common|(1<<pick(exits.length?exits:spare,r))
   }
  }
  if(g.level>=13)g.bridges=options.filter(k=>!g.switches[k]&&[5,10].includes(b[k])).slice(0,2);
  g.solution=b.slice();g.par=0;
  g.board=b.map((m,k)=>{
   if(!m)return pick(g.level<=2?[0,0,0,5,6]:[0,0,0,3,5,6,9,10,12],r);
   if(g.switches[k]){g.par++;return g.switches[k]}
   let v=m;
   const turns=g.level===1?([5,9].includes(k)?3:0):g.level<=5?(r()<.6?3:0):Math.floor(r()*4);
   for(let t=0;t<turns;t++)v=turn(v);
   for(let t=v;t!==m;t=turn(t))g.par++;
   return v
  });
  if(track(g).done){g.board[g.start]=turn(g.board[g.start]);g.par+=3}
  g.limit=g.par+6
 }
 function track(g){
  const {board,n,stops}=g,path=[];let i=g.start,enter=3,served=0;
  while(i>=0&&i<board.length&&!path.includes(i)&&(board[i]&(1<<enter))){
   path.push(i);
   if(stops.includes(i)){
    if(stops[served]!==i)return {path,served,issue:i,missed:true,done:false};
    served++
   }
   const exit=Math.log2(board[i]^(1<<enter));
   if(exit===1&&i%n===n-1){
    const arrived=i===g.end,missed=arrived&&served<stops.length;
    return {path,served,issue:missed?stops[served]:i,missed,done:arrived&&!missed}
   }
   if(exit===3&&i%n===0)break;
   i+=[-n,1,n,-1][exit];enter=(exit+2)%4
  }
  return {path,served,issue:board[i]?i:path.at(-1)??g.start,done:false}
 }
 function rotate(g,i,reverse=false){
  if(g.won||g.lost||!g.board[i])return false;
  g.previous={board:g.board.slice(),moves:g.moves};
  g.board[i]=g.switches[i]?(g.board[i]===g.switches[i]?g.solution[i]:g.switches[i]):reverse?turn(turn(turn(g.board[i]))):turn(g.board[i]);g.moves++;
  g.won=track(g).done;g.lost=!g.won&&g.moves>=g.limit;return true
 }
 // The units digit identifies the subject. Tens identify the spell.
 // 1 = row, 2 = column, 3 = same subject, 4 = blast, 5 = flying bookmark.
 const spell=v=>Math.floor(v/10);
 const cells=range(36);
 const dx=(i,j)=>Math.abs(i%6-j%6);
 const dy=(i,j)=>Math.abs(Math.floor(i/6)-Math.floor(j/6));
 function runs(b){
  const result=[];
  for(const dir of [1,6])for(let line=0;line<6;line++){
   const at=k=>(dir===1?line*6:line)+k*dir;
   for(let k=0;k<6;){
    let j=k+1;
    while(j<6&&b[at(j)]%10===b[at(k)]%10)j++;
    if(j-k>=3)result.push(range(j-k).map(x=>at(k+x)));
    k=j
   }
  }
  for(let i=0;i<29;i++){
   if(i%6===5)continue;
   const square=[i,i+1,i+6,i+7];
   if(square.every(k=>b[k]%10===b[i]%10))result.push(square)
  }
  return result
 }
 function priority(g,k){
  return 1+(g.ice[k]?6:0)+(g.ribbon!=null&&k%6===g.ribbon%6&&k>=g.ribbon?5:0)
 }
 function swaps(g){
  const b=g.board,options=[];
  for(let i=0;i<36;i++)for(const j of [i+1,i+6]){
   if(j>=36||dx(i,j)+dy(i,j)!==1)continue;
   if(spell(b[i])||spell(b[j])){
    options.push([i,j,spell(b[i])&&spell(b[j])?36:8+priority(g,j)+priority(g,i)]);continue
   }
   if(b[i]===b[j])continue;
   [b[i],b[j]]=[b[j],b[i]];
   const hit=new Set(runs(b).flat());
   [b[i],b[j]]=[b[j],b[i]];
   if(hit.size)options.push([i,j,[...hit].reduce((v,k)=>v+priority(g,k),0)])
  }
  return options.sort((a,b)=>b[2]-a[2])
 }
 function fillBooks(g){
  const r=()=>random(g);
  do{
   const b=g.board=[];
   for(let i=0;i<36;i++)b.push(pick(range(g.kinds).filter(v=>
    !(i%6>1&&b[i-1]===v&&b[i-2]===v)&&!(i>=12&&b[i-6]===v&&b[i-12]===v)&&
    !(i%6&&i>=7&&b[i-6]===v&&b[i-7]===v&&b[i-1]===v)),r))
  }while(!swaps(g).length)
 }
 function resolve(g,groups,i,j){
  const b=g.board,hit=new Set(groups.flat()),made=new Map(),spent=new Set(),flights=[];
  const frame={board:b.slice(),ice:g.ice.slice(),ribbon:g.ribbon,points:g.points,flights,fall:[]};
  const isSquare=line=>line.length===4&&line[2]-line[0]===6;
  for(const line of groups){
   const cross=line.find(k=>groups.some(other=>other!==line&&!isSquare(other)&&!isSquare(line)&&other.includes(k)));
   if(cross!=null)made.set(cross,40);
   else if(line.length>=4){
    const at=[j,i].find(k=>line.includes(k))??line[Math.floor(line.length/2)];
    if(!made.has(at))made.set(at,isSquare(line)?50:line.length>=5?30:line[1]-line[0]===1?10:20)
   }
  }
  const area=fn=>{for(const p of cells)if(fn(p))hit.add(p)};
  function fly(k){
   const target=cells.filter(p=>!hit.has(p)).sort((a,b)=>priority(g,b)-priority(g,a)||dx(k,b)+dy(k,b)-dx(k,a)-dy(k,a))[0];
   if(target==null)return k;
   flights.push([k,target]);hit.add(target);return target
  }
  function cast(k,type,subject){
   if(type===5){fly(k);return}
   area(p=>type===1?!dy(k,p):type===2?!dx(k,p):type===3?b[p]%10===subject:dx(k,p)<=1&&dy(k,p)<=1)
  }
  if(i!=null&&(spell(b[i])||spell(b[j]))){
   hit.add(i);hit.add(j);spent.add(i);spent.add(j);
   const a=spell(b[i]),c=spell(b[j]);
   if(!a||!c)cast(a?i:j,a||c,b[a?j:i]%10);
   else if(a===3&&c===3){frame.combo='星海净化';area(()=>true)}
   else if(a===3||c===3){
    frame.combo='星光共鸣';
    const other=a===3?j:i;
    for(const p of cells)if(b[p]%10===b[other]%10){hit.add(p);cast(p,spell(b[other]),b[p]%10)}
   }else if(a===5||c===5){
    frame.combo='飞羽传送';cast(fly(j),a===5?c:a)
   }else if(a===4&&c===4){
    frame.combo='魔力爆发';area(p=>dx(j,p)<=2&&dy(j,p)<=2)
   }else{
    const span=a===4||c===4?1:0;
    frame.combo=span?'风暴席卷':'十字星芒';area(p=>dx(j,p)<=span||dy(j,p)<=span)
   }
  }
  // Set iteration visits newly added spells, exactly once each.
  for(const k of hit)if(spell(b[k])&&!spent.has(k))cast(k,spell(b[k]),b[k]%10);
  frame.hit=[...hit];frame.made=[...made.keys()];g.frames.push(frame);
  g.points+=hit.size;
  for(const k of hit){
   if(g.ice[k])g.ice[k]--;
   b[k]=made.has(k)?made.get(k)+b[k]%10:null
  }
  // A ribbon hangs on the shelf, falling through each cleared slot below it.
  if(g.ribbon!=null){
   const gaps=cells.filter(k=>k>=g.ribbon&&k%6===g.ribbon%6&&b[k]==null).length;
   g.ribbon+=6*gaps;if(g.ribbon>=36)g.ribbon=null
  }
  for(let x=0;x<6;x++){
   const stack=range(6).map(y=>x+6*y).filter(k=>b[k]!=null);
   const missing=6-stack.length;
   for(let y=5;y>=0;y--){
    const target=x+6*y,source=stack.pop();
    b[target]=source==null?Math.floor(random(g)*g.kinds):b[source];
    frame.fall[target]=source==null?missing:(target-source)/6
   }
  }
 }
 function swap(g,i,j){
  const b=g.board;
  if(g.won||g.lost||![i,j].every(v=>Number.isInteger(v)&&v>=0&&v<36)||dx(i,j)+dy(i,j)!==1)return false;
  [b[i],b[j]]=[b[j],b[i]];
  let groups=runs(b);
  if(!groups.length&&!spell(b[i])&&!spell(b[j])){[b[i],b[j]]=[b[j],b[i]];return false}
  g.moves++;g.frames=[];
  resolve(g,groups,i,j);
  while((groups=runs(b)).length)resolve(g,groups);
  g.won=g.points>=g.goal&&!g.ice.some(Boolean)&&g.ribbon==null;g.lost=!g.won&&g.moves>=g.limit;
  if(!g.won&&!g.lost&&!swaps(g).length){fillBooks(g);g.restocked=true}
  return true
 }
 function stars(g){
  if(!g.won)return 0;
  const used=g.moves+g.help*2;
  if(g.id==='clinic')return g.relaxed?1:g.time>=g.limit*.45&&!g.help&&g.moves<3?3:g.time>=g.limit*.2?2:1;
  if(g.id==='library')return used<=g.limit*.8?3:used<g.limit?2:1;
  const extra=g.id==='tram'?3:Math.ceil(g.par*.35);
  return used<=g.par?3:used<=g.par+extra?2:1
 }
 function progress(s,id){
  const old=s.arcade[id],n=games[id][1];
  return {stars:range(n).map(i=>old.stars[i]||0),scores:range(n).map(i=>old.scores[i]||0)}
 }
 function access(model,id){
  let level=0,lot=-1;
  for(const i of model.m.active){
   const b=model.s.lots[i];
   if(b.id===id&&b.lv>level){level=b.lv;lot=i}
  }
  const n=games[id][1],record=progress(model.s,id),missing=record.stars.indexOf(0);
  if(model.arcadePreview)level=5;
  const cleared=model.arcadePreview?record.stars.filter(Boolean).length:missing<0?n:missing;
  const limit=level*n/5,open=model.arcadePreview?n:Math.min(limit,cleared+1);
  const recordDay=model.s.arcade[id];
  const daily=level>=2?(recordDay.draw===model.s.day?recordDay.target:1+(model.s.day-1)%open):0;
  return {level,lot,open,limit,cleared,daily,...record}
 }
 const total=s=>ids.reduce((sum,id)=>sum+progress(s,id).stars.reduce((a,b)=>a+b,0),0);
 function award(model,g){
  const {s}=model,{id,level}=g,rank=stars(g),a=access(model,id);
  if(!rank||g.endless||g.free||level<1||level>a.open||g.awarded)return [];
  g.awarded=true;
  const rec=s.arcade[id],prior=a.stars[level-1],rewards=[],[,n,base,rare]=games[id];
  function grant(k,v){s.inventory[k]+=v;rewards.push(StarbayRules.goods[k].name+' ×'+v)}
  const score=g.points+Math.max(0,500-g.moves*5)+rank*100;
  rec.stars[level-1]=Math.max(prior,rank);rec.scores[level-1]=Math.max(score,a.scores[level-1]);
  g.score=score;
  if(!prior){
   const coins=10+5*Math.floor((level-1)*5/n);
   s.money+=coins;rewards.push('市政金 +'+coins);grant(base,id==='clinic'?2:1)
  }
  if(prior<2&&rank>=2)grant(rare,1);
  if(prior<3&&rank===3){s.medals++;rewards.push('纪念币 +1')}
  if(a.daily===level&&rec.daily!==s.day){
   rec.daily=s.day;s.money+=20;rewards.push('每日挑战 +20 金')
  }
  if(rank===3&&rec.boost!==s.day){
   rec.boost=s.day;model.refreshServices();rewards.push(StarbayRules.catalog[id].name+'今日服务 +20%')
  }
  return rewards
 }
 return {games,ids,access,award,total,make,match,link,pair,restock,slide,undo,rotate,track,swap,swaps,runs,stars}
})();

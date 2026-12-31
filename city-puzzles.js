// Deterministic boards. The five rulesets have no DOM or renderer dependencies.
window.BayPuzzles=(()=>{
 'use strict';
 const games={
  power:['星晶合成师',20,9,12,'滑动棋盘或按方向键移动全部星晶。相同数字相撞会合成双倍星晶，每次有效移动都会掉落新晶石。'],
  clinic:['魔药连连看',30,7,8,'依次点两件相同药材，连线最多转弯两次，可以绕过棋盘边缘。没有可连的药材时自动重排。'],
  tram:['星湾调度员',20,1,12,'点一格顺时针转动轨道。从左边的红车出发，连接到右边的车站。金色轨道表示已经接通。'],
  school:['翻翻记忆卡',20,6,5,'每次翻两张牌，找出成对的物品。从第 6 关起，试着把图案和对应的英文单词配对。'],
  library:['魔法书消消乐',30,11,9,'交换相邻书本，横竖连成三本即可消除。四连清整排，五连清同色，交叉清九格。书签下方的霜层要消除两次。']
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
  if(id==='library')variant+=[0,0,0,0,0,0,0,0,0,0,0,1,0,1,1,5,0,0,0,0,0,1,6,1,0,5,5,2,0,2][level-1];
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
   g.par=Math.ceil(g.goal*.6);spawn(g);spawn(g)
  }
  if(id==='tram')rails(g);
  if(id==='library'){
   g.n=g.rows=6;g.kinds=level<=6?4:level<=20?5:6;
   g.goal=10+level*2;g.limit=12+Math.ceil(level*.74);g.ice=Array(36).fill(0);
   const tiles=shuffle(range(36),r);
   if(level>5)tiles.slice(0,Math.floor(level/2)).forEach((i,j)=>g.ice[i]=level>15&&j%3===0?2:1);
   fillBooks(g)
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
 function spawn(g){
  const i=pick(range(16).filter(i=>!g.board[i]),()=>random(g));
  if(i!==undefined){g.board[i]=random(g)<.15?4:2;g.born=i}
 }
 function slide(g,dir){
  if(g.won||g.lost||![0,1,2,3].includes(dir))return false;
  const b=g.board,old=b.slice();
  g.merged=[];
  for(let line=0;line<4;line++){
   const indices=range(4).map(k=>dir%2?line*4+k:k*4+line);
   if(dir===1||dir===2)indices.reverse();
   const values=indices.map(i=>b[i]).filter(Boolean),tiles=[];
   for(let i=0;i<values.length;i++){
    let v=values[i];
    if(v===values[i+1]){i++;v*=2;g.points+=v;g.merged.push(indices[tiles.length])}
    tiles.push(v)
   }
   indices.forEach((i,j)=>b[i]=tiles[j]||0)
  }
  if(b.every((v,i)=>v===old[i]))return false;
  spawn(g);g.moves++;g.won=Math.max(...b)>=g.goal;
  g.lost=!g.won&&b.every((v,i)=>v&&v!==b[i+4]&&(i%4===3||v!==b[i+1]));
  return true
 }
 // Track masks use N,E,S,W bits. Construct a winding route through successive columns.
 const turn=m=>((m<<1)&15)|(m>>3);
 function rails(g){
  const n=g.n=g.rows=g.level<6?4:g.level<14?5:6,r=()=>random(g);
  const b=Array(n*n).fill(0);let y=Math.floor(r()*n);
  g.start=y*n;b[g.start]=8;g.route=[];
  for(let x=0;x<n;x++){
   const dest=pick(range(n).filter(k=>k!==y&&Math.abs(k-y)<=2+Math.floor(g.level/5)),r);
   while(y!==dest){
    const i=y*n+x,d=Math.sign(dest-y);g.route.push(i);
    b[i]|=d>0?4:1;y+=d;b[y*n+x]|=d>0?1:4
   }
   const j=y*n+x;g.route.push(j);b[j]|=2;
   if(x<n-1)b[j+1]|=8;else g.end=j
  }
  g.solution=b.slice();g.par=0;
  g.board=b.map(m=>{
   if(!m)return pick([0,0,3,5,6,9,10,12],r);
   let v=m;
   for(let k=Math.floor(r()*4);k>0;k--)v=turn(v);
   for(let t=v;t!==m;t=turn(t))g.par++;
   return v
  });
  if(track(g).done){g.board[g.start]=turn(g.board[g.start]);g.par+=3}
  g.limit=g.par+6
 }
 function track(g){
  const {board,n}=g,path=[];let i=g.start,enter=3;
  while(i>=0&&i<board.length&&!path.includes(i)&&(board[i]&(1<<enter))){
   path.push(i);
   const exit=Math.log2(board[i]^(1<<enter));
   if(exit===1&&i%n===n-1)return {path,done:i===g.end};
   if(exit===3&&i%n===0)break;
   i+=[-n,1,n,-1][exit];enter=(exit+2)%4
  }
  return {path,done:false}
 }
 function rotate(g,i){
  if(g.won||g.lost||!g.board[i])return false;
  g.board[i]=turn(g.board[i]);g.moves++;
  g.won=track(g).done;g.lost=!g.won&&g.moves>=g.limit;return true
 }
 // A book's units digit is its subject. Tens denote row, column, star or blast.
 function runs(b){
  const result=[];
  for(let dir of [1,6])for(let line=0;line<6;line++){
   const at=k=>(dir===1?line*6:line)+k*dir;
   for(let k=0;k<6;){
    let j=k+1;
    while(j<6&&b[at(j)]%10===b[at(k)]%10)j++;
    if(j-k>=3)result.push(range(j-k).map(x=>at(k+x)));
    k=j
   }
  }
  return result
 }
 function swaps(g){
  const b=g.board,options=[];
  for(let i=0;i<36;i++)for(const j of [i+1,i+6]){
   if(j>=36||j===i+1&&i%6===5||b[i]%10===b[j]%10)continue;
   [b[i],b[j]]=[b[j],b[i]];
   const hit=new Set(runs(b).flat());
   [b[i],b[j]]=[b[j],b[i]];
   if(hit.size)options.push([i,j,[...hit].reduce((v,k)=>v+1+(g.ice[k]?6:0),0)])
  }
  return options.sort((a,b)=>b[2]-a[2])
 }
 function fillBooks(g){
  const r=()=>random(g);
  do{
   const b=g.board=[];
   for(let i=0;i<36;i++)b.push(pick(range(g.kinds).filter(v=>
    !(i%6>1&&b[i-1]===v&&b[i-2]===v)&&!(i>=12&&b[i-6]===v&&b[i-12]===v)),r))
  }while(!swaps(g).length)
 }
 function swap(g,i,j){
  const b=g.board;
  if(g.won||g.lost||![i,j].every(v=>Number.isInteger(v)&&v>=0&&v<36)||
    Math.abs(i%6-j%6)+Math.abs(Math.floor(i/6)-Math.floor(j/6))!==1)return false;
  [b[i],b[j]]=[b[j],b[i]];
  let groups=runs(b);
  if(!groups.length){[b[i],b[j]]=[b[j],b[i]];return false}
  g.moves++;g.frames=[];
  while(groups.length){
   const hit=new Set(groups.flat()),made=new Map();
   for(const line of groups){
    const cross=line.find(k=>groups.some(other=>other!==line&&other.includes(k)));
    if(cross!=null)made.set(cross,40);
    else if(line.length>=4)made.set(line.includes(j)?j:line[Math.floor(line.length/2)],line.length>=5?30:line[1]-line[0]===1?10:20)
   }
   for(const k of hit){
    const special=Math.floor(b[k]/10);
    if(!special)continue;
    for(let p=0;p<36;p++){
     const dx=Math.abs(k%6-p%6),dy=Math.abs(Math.floor(k/6)-Math.floor(p/6));
     if([false,!dy,!dx,b[p]%10===b[k]%10,dx<=1&&dy<=1][special])hit.add(p)
    }
   }
   g.frames.push({board:b.slice(),ice:g.ice.slice(),hit:[...hit]});
   g.points+=hit.size;
   for(const k of hit){
    if(g.ice[k])g.ice[k]--;
    b[k]=made.has(k)?made.get(k)+b[k]%10:null
   }
   for(let x=0;x<6;x++){
    const stack=range(6).map(y=>b[x+6*y]).filter(v=>v!=null);
    for(let y=5;y>=0;y--)b[x+y*6]=stack.pop()??Math.floor(random(g)*g.kinds)
   }
   groups=runs(b)
  }
  g.won=g.points>=g.goal&&!g.ice.some(Boolean);g.lost=!g.won&&g.moves>=g.limit;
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
  const cleared=missing<0?n:missing,limit=level*n/5,open=Math.min(limit,cleared+1);
  const recordDay=model.s.arcade[id];
  const daily=level>=2?(recordDay.draw===model.s.day?recordDay.target:1+(model.s.day-1)%open):0;
  return {level,lot,open,limit,cleared,daily,...record}
 }
 const total=s=>ids.reduce((sum,id)=>sum+progress(s,id).stars.reduce((a,b)=>a+b,0),0);
 function award(model,g){
  const {s}=model,{id,level}=g,rank=stars(g),a=access(model,id);
  if(!rank||g.endless||level<1||level>a.open||g.awarded)return [];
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
 return {games,ids,access,award,total,make,match,link,pair,restock,slide,rotate,track,swap,swaps,runs,stars}
})();

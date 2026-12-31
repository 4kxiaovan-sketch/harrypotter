// One simulation minute per real second. Positions are doorsteps, not house centres.
window.WarmLife=(()=>{
 const homes=[[-5,6],[5,6],[-5,-2.5],[5,-2.5]];
 const points=[...homes,[0,1],[-8,.1],[8,.1],[1,8],[-3,6],[3,6],[-11.15,1.57],[11.15,1.57]];
 const names=['绵绵','小谷子','木子','白白'];
 const places=['市长家',...names.slice(1).map(n=>n+'家'),'老树长桌','海边画架','木工台','码头','门廊','面包摊','青苹果超市','海风咖啡馆'];
 const buildings=[0,1,2,3,10,11];
 const shops={
  10:{keeper:'咕噜',goods:[['奶油蘑菇',2],['番茄菜篮',3],['水果礼盒',4]]},
  11:{keeper:'淼大爷',goods:[['热可可',2],['莓果蛋糕',3],['双人下午茶',5]]}
 };
 function wallet(s){
  if(s.couponDay!==day(s)){s.couponDay=day(s);s.coupons=12}
  return s.coupons
 }
 function order(s,choice){
  const id=s.people[0].room,item=shops[id]?.goods[choice];
  if(!item)return '请先进店。';
  const [name,price]=item;
  if(wallet(s)<price)return '今日消费券不足，明天会补满 12 张。';
  if(id===10&&choice<2&&s.basket)return '还有食材没用，先回家煮汤吧。';
  if(id===10&&choice===2&&s.gift)return '先把手里的水果礼盒送给邻居吧。';
  const friend=s.people.findIndex((p,i)=>i>0&&p.room===11);
  if(id===11&&choice===2&&friend<0)return '等邻居进店再一起喝下午茶吧。';
  s.coupons-=price;
  let result;
  if(id===10){
   if(choice===2)s.gift=true;else s.basket=choice===0?'奶油蘑菇汤':'田园番茄汤';
   result='买了'+name+(choice===2?'，点邻居头像送礼。':'，回家做汤吧。')
  }else{
   result='在海风咖啡馆点了'+name+'。';
   if(choice===2){
    result='和'+names[friend]+'一起喝了下午茶。';
    meet(s,0,friend,result);remember(s,'tea'+friend,result)
   }else{
    advance(s,choice===0?10:20);remember(s,'treat'+choice,result)
   }
   s.people[0].task='享用'+name;s.people[0].until=s.time+15
  }
  if(s.news[0]?.text!==result)log(s,result);
  return result
 }
 function give(s,i){
  const a=s.people[0],b=s.people[i];
  if(!s.gift||!i||!b)return '先去超市买一份水果礼盒。';
  if(b.room!==a.room||a.room<0&&Math.hypot(a.x-b.x,a.z-b.z)>2.6)return '请先走到对方身边，或邀请来家里。';
  if(s.met['fruit'+i]===day(s))return '今天已经送过啦。';
  s.gift=false;s.met['fruit'+i]=day(s);
  s.links[pair(0,i)]=score(s,0,i)+1;
  const text=names[i]+'收到了你的水果礼盒。';log(s,text);return text
 }
 function migrate(s){
  if(s.castVersion===2)return;
  const previous=['麦粒','青梨','阿栎'];
  const rename=t=>previous.reduce((v,n,i)=>v.replaceAll(n,names[i+1]),t);
  for(const item of [...s.news,...s.album])item.text=rename(item.text);
  for(const person of s.people)person.task=rename(person.task);
  s.castVersion=2
 }
 const jobs=['市长','热心的面包师','怕生的插画师','早睡的木匠'];
 const clock=t=>[Math.floor(t/60)%24,Math.floor(t)%60].map(n=>String(n).padStart(2,'0')).join(':');
 const day=s=>1+Math.floor(s.time/1440);
 const minute=s=>s.time%1440;
 const rain=s=>day(s)===1?minute(s)<1090:(day(s)%3!==0&&minute(s)>=780&&minute(s)<970);
 const pair=(a,b)=>Math.min(a,b)+'-'+Math.max(a,b);
 const score=(s,a,b)=>s.links[pair(a,b)]||0;
 const level=n=>n>=7?'挚友':n>=3?'朋友':n?'相识':'初见';
 function log(s,text){
  s.news.unshift({day:day(s),at:clock(s.time),text});s.news.length=Math.min(40,s.news.length)
 }
 function create(){
  return {time:1020,stamp:Date.now(),links:{},news:[],met:{},album:[],soup:0,meal:0,
   furniture:[0,1,2,3,4,-1,-1,-1],chair:8,
   people:[[-4,7],[3,6],[-3,6],[8,.1]].map(([x,z],i)=>({x,z,room:-1,at:[-1,9,8,6][i],food:82,energy:64,company:42,fun:57,task:'散步',until:0,route:[],guest:0}))}
 }
 function remember(s,key,text){
  if(!s.album.some(m=>m.key===key))s.album.push({key,day:day(s),text})
 }
 function meet(s,a,b,story){
  const id=pair(a,b);
  if(s.met[id]===day(s))return false;
  s.met[id]=day(s);s.links[id]=score(s,a,b)+1;
  log(s,story||names[a]+'和'+names[b]+'在'+places[s.people[a].at]+'聊起了'+['明天的早餐','海边的晚霞','会发光的贝壳'][day(s)%3]+'。');
  if(score(s,a,b)===3)remember(s,id,names[a]+'和'+names[b]+'成了朋友。');
  return true
 }
 // Route via the central lane or a side lane when a segment crosses a cottage.
 function route(p,x,z){
  const out=[];let a=p.x,b=p.z;
  const push=(u,v)=>{if(Math.hypot(a-u,b-v)>.01)out.push([u,v]);a=u;b=v};
  for(const row of (z>b?[-2.5,6]:[6,-2.5])){
   const front=row-.22,back=row-5.2;
   if(Math.max(b,z)<=back||Math.min(b,z)>=front)continue;
   const side=v=>Math.abs(v)<3?0:Math.sign(v)*8;
   const lane=side(a)===side(x)?side(a):0;
   if(b>back&&b<front)push(a,z>b?row:back-.15);
   if(z>back&&z<front){push(side(x),b);push(side(x),z)}
   else {push(lane,b);push(lane,z>b?row:back-.15)}
  }
  push(x,z);return out
 }
 function go(s,i,at,task,stay=45,inside=false,target){
  const p=s.people[i], [x,z]=target||points[at],room=inside?at:-1;
  const spread=at>=4&&at<10&&!target?(i-2)*.86:0;
  p.route=route(p,x+spread,z);p.room=-1;p.at=-1;
  p.dest={at,task,stay,room};p.task='前往'+(places[at]||'海边');
  if(!p.route.length)arrive(s,p)
 }
 function arrive(s,p){
  Object.assign(p,p.dest);p.until=s.time+p.stay;p.dest=null;
 }
 function needs(p,dt){
  const change=(key,gain)=>p[key]=Math.max(0,Math.min(100,(p[key]??65)+dt*gain));
  change('food',/早餐|午饭|晚餐|喝汤|点心/.test(p.task)?3:-.22);
  change('energy',p.task==='睡觉'?.32:/歇脚|读书/.test(p.task)?.6:-.102);
  change('company',/串门|一起|分享|聊天/.test(p.task)?1.6:-.13);
  change('fun',/看海|写生|画画|读书/.test(p.task)?1.25:-.11)
 }
 function choose(s,i){
  const p=s.people[i],t=minute(s),d=day(s);
  const act=(...args)=>go(s,i,...args);
  if(t<(i===2?480:390)||t>=(i===3?1260:1350))return act(i,'睡觉',30,true);
  if(p.guest>s.time)return act(0,'等着开饭',15,true);
  if(d===1&&t<1090&&i!==3)return act(8,i===1?'分享面包':'画雨景',1090-t);
  if(t<540){
   const regulars=s.sketch!=='waiting'&&score(s,1,2)>=2&&i!==3;
   return act(regulars||i===1&&s.sketch==='waiting'?9:4,'吃早餐',540-t)
  }
  if(t<600&&i===1)return act(10,'挑选食材',600-t,true);
  if(t<720)return act([0,9,5,6][i],['','烤面包','写生','做木工'][i],720-t);
  if(t<800)return act(i===3&&d%2===0?7:4,'吃午饭',800-t);

  if(t>=880&&t<970)return act(i===1?10:11,i===1?'补货':'吃点心',970-t,true);
  if(d===1&&t<1060&&i===3)return act(11,'吃点心',1060-t,true);
  if(t>=1090&&t<1170)return i===2&&s.sketch==='waiting'?act(2,'吃晚餐',1170-t,true):act(4,'分享晚餐',1170-t);
  if(t>=1200)return act(i,'在家读书',60,true);
  if(p.food<24)return act(9,'吃点心',23);
  if(p.energy<20||i===3&&t<880)return act(s.chair,'坐下歇脚',35);
  if(rain(s)&&i===2)return act(8,'避雨写生',36);
  if(p.company<34){
   const friends=[1,2,3].filter(j=>j!==i&&s.people[j].at>=0&&s.people[j].task!=='睡觉');
   friends.sort((a,b)=>score(s,i,b)-score(s,i,a));
   const other=s.people[friends[0]];
   if(other&&other.room!==0)return act(other.at,other.room<0?'聊天':'串门',36,other.room>=0)
  }
  if(p.fun<38)return i===2?act(5,'画画',48):act(7,'看海',38);
  if(t>1010&&i===1)return act(1,'在家读书',60,true);
  if(t>1020&&i===3&&s.people[1].room===1)return act(1,'串门',35,true);
  const options=[[],[9,4,8],[5,7,4],[6,7,s.chair]][i];
  const where=options[(d+Math.floor(t/59)+i)%options.length];
  act(where,where===7?'看海':where===5?'画画':where===6?'打磨木料':'歇脚',42)
 }
 function tick(s,dt){
  s.time+=dt;
  for(const [i,p] of s.people.entries()){
   if(i)needs(p,dt);
   if(i&&!p.route.length&&p.until<=s.time){
    const old=p.room;choose(s,i);
    if(old===0&&p.room!==0)log(s,names[i]+'告别了市长家。')
   }
   let distance=dt*(i?1.55:3.7);
   while(p.route.length){
    const [x,z]=p.route[0],dx=x-p.x,dz=z-p.z,len=Math.hypot(dx,dz);
    p.angle=Math.atan2(dx,dz);
    if(len>distance){p.x+=dx*distance/len;p.z+=dz*distance/len;break}
    p.x=x;p.z=z;distance-=len;p.route.shift();
    if(!p.route.length)arrive(s,p)
   }
  }
  for(let i=1;i<=3;i++)for(let j=i+1;j<=3;j++){
   const a=s.people[i],b=s.people[j];
   if(a.at<0||a.at!==b.at||a.room!==b.room||a.task==='睡觉'||b.task==='睡觉')continue;
   a.company=Math.min(100,a.company+dt*2);b.company=Math.min(100,b.company+dt*2);
   if(meet(s,i,j)&&i===1&&j===2&&!s.bag){
    s.bag=day(s)+1;log(s,'木子答应给小谷子画一只新面包袋，明早去面包摊看看。')
   }
  }
  if(s.bag&&day(s)>=s.bag&&!s.sketch){
   s.sketch='waiting';log(s,'小谷子把木子的速写原稿也贴在了面包摊。木子有些为难，想找你聊聊。')
  }
  if(s.sketch==='waiting'&&day(s)>s.bag){
   s.sketch='resolved';log(s,'小谷子发现木子绕着摊位走，主动收起原稿，向她道了歉。')
  }
  if(s.bag&&day(s)>=s.bag&&s.sketch==='waiting')remember(s,'bag','面包摊挂出了木子手绘的小麦纸袋。')
 }
 function advance(s,minutes){
  while(minutes>0){const dt=Math.min(1,minutes);tick(s,dt);minutes-=dt}
 }
 function invite(s,i){
  const p=s.people[i];
  if(p.room===0||p.guest>s.time)return '已经约好啦，记得留一碗汤！';
  if(p.task==='睡觉'||minute(s)>=(i===3?1260:1350)||minute(s)<390)return '已经很晚啦，明早见吧。';
  if(i===2&&!score(s,0,i)&&s.people.some(q=>q.guest>s.time))return '人多我会紧张，先陪我聊聊好吗？';
  p.guest=s.time+120;go(s,i,0,'等着开饭',115,true);log(s,names[i]+'接受了邀请，准备到市长家做客。');return ''
 }
 function eat(s){
  if(!s.soup)return '先用灶台做一锅汤吧。';
  const guests=s.people.slice(1).flatMap((p,i)=>p.room===0?[i+1]:[]);
  s.soup--;s.meal=day(s);
  for(const i of guests){
   const p=s.people[i];p.task='一起喝汤';p.until=s.time+30;p.guest=0;
   const k=pair(0,i);if(s.met['meal'+i]!==day(s)){
    s.met['meal'+i]=day(s);s.links[k]=score(s,0,i)+1
   }
  }
  const recipe=s.recipe||'热汤';
  const text=guests.length?'和'+guests.map(i=>names[i]).join('、')+'一起喝了'+recipe+'。':'一个人安静地喝完了'+recipe+'。';
  log(s,text);remember(s,'dinner'+guests.join(''),text);return text
 }
 return {buildings,shops,wallet,order,give,create,migrate,advance,go,log,meet,invite,eat,score,level,clock,day,minute,rain,places,points,names,jobs,remember}
})();

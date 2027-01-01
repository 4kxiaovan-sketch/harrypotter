// Activities and management panels that share the current Starbay save.
window.StarbayLife=(()=>{
 'use strict';
 const climates={clear:'晴天',rain:'降雨',snow:'飘雪',fog:'海雾',stars:'流星夜'};
 const landscaping={flat:['平地',0],water:['挖池塘',15],hill:['堆小丘',20],plaza:['铺广场',12]};
 const recipes={
  baker:{name:'烤星形面包',clue:'先拌面粉，再发酵，最后烘烤。',steps:['拌面粉','发酵','烘烤'],uses:5,product:6},
  potion:{name:'调月露药剂',clue:'研磨草药、加月露，最后搅拌。',steps:['研磨草药','加月露','搅拌'],uses:7,product:8},
  cafe:{name:'做云朵咖啡',clue:'先磨豆、冲煮，最后打奶泡。',steps:['磨豆','冲煮','打奶泡'],fee:4},
  library:{name:'整理星图',clue:'先辨方向，再描星轨，最后归档。',steps:['辨方向','描星轨','归档']}
 };
 const rooms=['花窗','书柜','壁炉'],sequence=[1,0,2],runes=['月','潮','星'];
 function route(net,a,b,R){
  const visited=new Map([[a,-1]]),queue=[a];
  for(let cursor=0;cursor<queue.length&&!visited.has(b);cursor++){
   for(const i of R.near(queue[cursor]))if(i!==R.hall&&net.has(i)&&!visited.has(i)){
    queue.push(i);visited.set(i,queue[cursor])
   }
  }
  if(!visited.has(b))return [];
  const path=[];for(let j=b;j!==-1;j=visited.get(j))path.unshift(j);
  return path
 }
 function create({model,view,dev,actions,button,row,note,card,modal,toast,save,refresh,chooseGround,travel,visitRuin,showRuin}){
  const R=StarbayRules,{catalog:C,ruinGate}=R,s=model.s;
  let interior=-1,recipeKey='',step=0,ruinStep=0,departure=-1;
  const funds=(n)=>{if(s.money<n){toast('市政金不足');return false}s.money-=n;return true};
  const changed=()=>{save();refresh()};
  const rides=()=>[...model.m.active].filter(i=>C[s.lots[i].id].reward);
  const roomKind=i=>s.lots[i]&&!s.lots[i].end&&s.lots[i].id!=='road'?s.lots[i].id:null;
  function board(){
   modal('life','星湾生活',
    card('第 '+s.day+' 日 · '+climates[s.weather],s.eventDay===s.day?'今天的委托已完成。':'查看天气和今日委托。',
     row(button('daily','今日委托'),button('festival','办灯会'),button('calendar','星湾历')))+
    card('乐园与城市交通','管理设施门票、维护和游客记录，或搭乘连通道路的电车。',
     row(button('parkOffice','乐园经营'),button('transit','电车线路')))+
    card('市容与遗迹','建设池塘、小丘、小广场，或去东南方的沉潮遗迹。',
     row(button('terrain','地形编辑'),button('ruinTrip','前往遗迹'))))
  }
  function parkOffice(){
   const list=rides();
   modal('parkOffice','乐园经营',note('连接道路后，每分钟按人口和票价接待游客。高价会减少客流，磨损达 100% 后暂停营业。')+
    (list.length?list.map(i=>{
     const b=s.lots[i],v=s.rides[i]||{fee:0,visitors:0,wear:0};
     return card(C[b.id].name,'票价 '+v.fee+' · 累计游客 '+v.visitors+' · 磨损 '+v.wear+'%',
      row(button('parkFee:'+i,'调整票价'),button('parkFix:'+i,'维护 12 金', '',!v.wear),button('ride:'+i,'乘坐','main')))
    }).join(''):note('先建造一项游乐设施并接通道路。')))
  }
  function daily(){
   const tasks={
    clear:['清洁街区','投入 10 市政金整理街道。',()=>funds(10)],
    rain:['雨天补给','提交一份面包给避雨的街坊。',()=>consume(6,'需要一份面包')],
    snow:['冬日炉火','提交一份木材补充取暖储备。',()=>consume(0,'需要一份木材')],
    fog:['海雾巡逻','探索并解开沉潮遗迹。',()=>s.ruin||fail('请先解开遗迹谜题')],
    stars:['星空观测','完成任一游乐项目的挑战，留下观景记录。',()=>Object.keys(s.rideScores).length>0||fail('请先完成一次游乐挑战')]
   };
   const task=tasks[s.weather];
   modal('daily',task[0],note(task[1])+row(button('dailyClaim','交付委托 · +30 金','main',s.eventDay===s.day)));
   pendingDaily=task[2]
  }
  let pendingDaily;
  function fail(message){toast(message);return false}
  function consume(slot,message){
   if(!s.inventory[slot])return fail(message);
   s.inventory[slot]--;return true
  }
  function advanceDay(){
   const {date,feast}=R.calendar,old=date(s.day);
   if(old.ordinal===120){
    s.reports.push([old.year,model.m.pop,model.m.happy,s.collected,Object.values(s.stamps).filter(d=>date(d).year===old.year).length]);
    s.reports=s.reports.slice(-30)
   }
   s.day=Math.min(100000,s.day+1);
   s.season=date(s.day).season;
   model.refreshServices();
   const choices=R.weather.filter(key=>key!==s.weather&&(key!=='snow'||s.season===3));
   const e=feast(s.day);
   s.weather=e?.hour?'stars':e?.day===113?'snow':choices[Math.floor(Math.random()*choices.length)];
   view.rebuild()
  }
  function festival(){
   modal('festival','星湾灯会',note(s.festival===s.day?'灯会正在进行。晚上去广场看灯。':'花 20 市政金举办灯会。当天与居民聊天可以额外增加亲密度。')+
    row(button('festivalStart','举办灯会','main',s.festival===s.day)))
  }
  function greet(id){
   const f=s.friends[id];
   if(f&&f.met!==s.day){f.met=s.day;f.score=Math.min(12,f.score+(s.festival===s.day?2:1));save()}
  }
  // Use the same ordered, connected homes as the street walking schedule.
  function address(id){
   const homes=Object.keys(model.m.details);
   return homes.length?Number(homes[id%homes.length]):-1
  }
  const interests=[
   ['灯塔值守员','收集旧航图','每晚亮灯前，我都要数一遍归港的小船。'],
   ['装帧师','压花书签','书柜里那本最厚的书，夹着岛上第一朵春花。'],
   ['糖果师','调配果酱','我在试一款海盐柠檬糖，酸得人直眯眼。'],
   ['观星员','手绘星图','昨夜我把北边的五颗星连起来，像一把小茶壶。'],
   ['园丁','培育树苗','窗边那棵小树，是我从一颗漂来的果核种起的。'],
   ['茶艺师','晒干香草','薄荷叶要等露水干了再摘，泡出来才够香。'],
   ['石雕师','寻访古迹','我会把海浪磨圆的石头刻成小小的门牌。'],
   ['邮票设计师','交换明信片','下一套邮票想画岛上的屋顶，每张都藏一只海鸟。'],
   ['木匠','修理老家具','我用码头换下的旧木板，给邻居做了把摇椅。'],
   ['摄影师','拍摄云朵','等雨刚停，我就去水洼里拍倒过来的街道。'],
   ['烘焙师','试做点心','每天第一炉刚出炉的时候，整条街都闻得到奶香。'],
   ['制帆师','缝制风筝','碎帆布可别扔，拼起来正好做一条风筝尾巴。']
  ];
  const wishes=['想去码头看一次日出','想和邻居办一场交换会','想学会辨认潮汐','想为街角做块新路牌','想在广场摆一次小摊','想找个一起散步的朋友','想给远方的家人画张地图','想在屋顶种满花'];
  function household(i){
   const known=view.actors.filter(a=>s.friends[a.id].joined&&address(a.id)===i);
   const count=Math.max(known.length,model.m.details[i]?.people||0);
   return Array.from({length:count},(_,n)=>{
    const actor=known[n],seed=i*251+n;
    if(actor){
     const info=R.calendar.arrivals[actor.id];
     const places=actor.haunts.map(key=>C[key].name).slice(0,2).join('、');
     return {actor,name:actor.name,role:actor.duty+' · 喜欢去'+places,story:'「'+info.title+'」'+info.story,theme:actor.id}
    }
    const pick=(letters,k)=>letters[k%letters.length];
    const name=pick('林苏沈顾许方温陆姜陈叶秦唐宋夏周',seed*7)+pick('云晚知晓南青星雨若安景小初岚明清',Math.floor(seed/16)+i)+pick('禾月舟宁野风屿竹桐言溪岚澄晴山海',Math.floor(seed/256)+n);
    const theme=(seed*7+Math.floor(seed/13))%interests.length;
    const [role,hobby,story]=interests[theme];
    return {name,role:role+' · '+hobby,story:story+wishes[(i+Math.floor(n/3))%wishes.length]+'。',theme}
   })
  }
  let residents=[],unit=0;
  function room(i,friend=-1){
   const key=roomKind(i);if(!key)return;
   interior=i;recipeKey=key;step=0;
   residents=key==='home'?household(i):[];
   unit=Math.max(0,residents.findIndex(r=>r.actor?.id===friend));
   view.room.open(i,residents[unit]);
   if(friend>=0)profile(unit);else renderRoom()
  }
  function roster(start){
   if(!residents.length||!view.room.active)return;
   const end=Math.min(start+8,residents.length);
   modal('interior','住户名册','<div class="bayTenants">'+residents.slice(start,end).map((r,j)=>
    button('unit:'+(start+j),(start+j+1)+' · '+r.name,r.actor?'main':'')).join('')+'</div>'+
    row(button('tenants:'+Math.max(0,start-8),'上一页','',!start),button('roomBack','返回房间'),button('tenants:'+end,'下一页','',end>=residents.length)))
  }
  function profile(n){
   const r=residents[n];if(!r||!view.room.active)return;
   if(n!==unit){unit=n;view.room.open(interior,r)}
   const a=r.actor;
   modal('interior',r.name,card(r.role,r.story+(a?'<br>'+a.status+' · 亲密度 '+s.friends[a.id].score+' / 12':''))+
    row(button('tenants:'+(n-n%8),'住户名册'),button('roomBack','参观房间'),residents.length>1?button('unit:'+((n+1)%residents.length),'下一户','main'):''))
  }
  function renderRoom(){
   if(roomKind(interior)!==recipeKey)return;
   const building=C[s.lots[interior].id].name;
   if(recipeKey==='home'){
    const style=s.rooms[interior]||rooms[0];
    const r=residents[unit];
    modal('interior',building,(r?row(button('unit:'+unit,'认识'+r.name,'main'),button('tenants:'+(unit-unit%8),'住户名册 · '+residents.length+' 人')):note('暂无住户，接通道路并保障水电后会有居民入住。'))+
     note('整栋装饰 · 每次 8 市政金')+
     row(...rooms.map((title,i)=>button('decor:'+i,title,title===style?'main':''))))
    return
   }
   const recipe=recipes[recipeKey];
   if(!recipe||!model.m.active.has(interior))return modal('interior',building,recipe?note('接通道路后可制作'):'');
   const completed=s.craftDay===s.day&&s.crafts.includes(recipeKey);
   modal('interior',building,card(recipe.name,completed?'今天已经完成这项活动。':recipe.clue+' 当前进度 '+step+' / 3',
    row(...[2,0,1].map(i=>button('recipe:'+i,recipe.steps[i],'',completed)))))
  }
  function stops(){
   return [...model.m.active].filter(i=>['tram','station'].includes(s.lots[i].id))
  }
  function stopDoor(i){
   return R.doors(i,s.lots[i].id,s.lots[i].rot).find(j=>model.m.net.has(j))
  }
  function transit(from=-1){
   if(from>=0)departure=from;
   const list=stops(),valid=list.includes(departure);
   modal('transit','星湾电车',note(list.length<2?'建造两座电车站或飞行车站，使它们接到同一片道路。':
    valid?'已选择起点，再选择终点。':'选择一座车站作为起点。')+
    list.map((i,j)=>card(C[s.lots[i].id].name+' '+(j+1),'坐标 '+(R.x(i)+1)+'，'+(R.z(i)+1),
     row(button('startStop:'+i,i===departure?'当前起点':'从此出发','',i===departure),
      valid&&i!==departure?button('rideStop:'+i,'搭乘 · 2 金','main'):''))).join(''))
  }
  function ruin(){
   const title='沉潮遗迹';showRuin(s.ruin,ruinStep);
   modal('ruin',title,note(s.ruin?'石门已开启，你在石室中找到了星晶。':'石门的铭文写着「潮先退，月后升，星最后亮」。点亮对应符文。')+
    (s.ruin?'':note('符文进度 '+ruinStep+' / 3')+row(...runes.map((v,i)=>button('runeRuin:'+i,v,'main')))))
  }
  function terrain(){
   modal('terrain','地形编辑',note('选择工具，再点一块空地。小丘不可施工。在池塘上铺路会自动架桥，拆桥后保留池塘。广场可步行穿过。')+
    row(...Object.entries(landscaping).map(([id,[title,cost]])=>button('ground:'+id,title+(cost?' · '+cost+' 金':''),'main'))))
  }
  function paintGround(i,key){
   if(i<0||i>=R.size||i===ruinGate||model.m.occupied.has(i))return fail('请选择一块空地');
   if((s.terrain[i]||'flat')===key)return fail('这里已经是该地形');
   if(!funds(landscaping[key][1]))return false;
   if(key==='flat')delete s.terrain[i];else s.terrain[i]=key;
   view.rebuild();changed();return true
  }
  Object.assign(actions,{
   life:board,parkOffice,daily,festival,terrain,transit:()=>transit(),ruinTrip:()=>visitRuin(ruinGate),
   ruin,interior:i=>room(+i),unit:n=>profile(+n),tenants:n=>roster(+n),roomBack:renderRoom,ground:key=>{if(Object.hasOwn(landscaping,key))chooseGround(key,landscaping[key][0])},
   testWeather:key=>{if(dev&&R.weather.includes(key)){s.weather=key;changed()}},
   parkFee:index=>{
    const i=+index;if(!rides().includes(i))return;
    model.tick();const v=s.rides[i]??={fee:0,visitors:0,wear:0};v.fee=(v.fee+5)%25;changed();parkOffice()
   },
   parkFix:index=>{
    const i=+index;if(!rides().includes(i))return;
    model.tick();const v=s.rides[i];if(v?.wear&&funds(12)){v.wear=0;changed();parkOffice()}
   },
   dailyClaim:()=>{if(s.eventDay!==s.day&&pendingDaily?.()){s.eventDay=s.day;s.money+=30;changed();daily()}},
   festivalStart:()=>{if(s.festival!==s.day&&funds(20)){s.festival=s.day;view.rebuild();changed();festival()}},
   gift:index=>{
    const f=s.friends[+index];if(!f||f.gift===s.day||!consume(6,'需要一份面包作为礼物'))return;
    f.gift=s.day;f.score=Math.min(12,f.score+2);changed();toast('街坊收下了你的礼物')
   },
   friendStory:()=>modal('friendStory','街坊的遗迹故事',note('旧码头的守门人说过，门上的符文要按潮、月、星的顺序点亮。')+
    row(button('ruinTrip','出发去遗迹','main'))),
   decor:index=>{
    if(roomKind(interior)!=='home'||!rooms[+index]||s.rooms[interior]===rooms[+index])return;
    if(funds(8)){s.rooms[interior]=rooms[+index];changed();renderRoom()}
   },
   recipe:index=>{
    const r=recipes[recipeKey];if(!r||!model.m.active.has(interior)||roomKind(interior)!==recipeKey)return;
    if(s.craftDay===s.day&&s.crafts.includes(recipeKey))return;
    if(+index!==step){step=0;toast('顺序错了，重新开始');renderRoom();return}
    if(++step===r.steps.length){
     step=0;if(r.uses!=null&&!consume(r.uses,'缺少 '+R.goods[r.uses].name))return renderRoom();
     if(r.fee&&!funds(r.fee))return renderRoom();
     if(r.product!=null)s.inventory[r.product]++;
     else s.money+=12;
     if(s.craftDay!==s.day){s.craftDay=s.day;s.crafts=[]}
     s.crafts.push(recipeKey);changed();toast('完成 '+r.name)
    }
    renderRoom()
   },
   startStop:i=>transit(+i),
   rideStop:index=>{
    const i=+index,list=stops();
    if(departure===i||!list.includes(i)||!list.includes(departure))return;
    const path=route(model.m.net,stopDoor(departure),stopDoor(i),R);
    if(path.length<2)return toast('两站之间需要连通道路');
    if(funds(2)){changed();travel(path)}
   },
   runeRuin:index=>{
    if(s.ruin)return;
    if(+index===sequence[ruinStep])ruinStep++;
    else{ruinStep=0;toast('符文熄灭了，再读一次铭文')}
    if(ruinStep===3){s.ruin=true;s.money+=60;s.inventory[9]++;changed()}
    ruin()
   }
  });
  return {board,address,room,roomKind,paintGround,advanceDay,greet,climates}
 }
 return {create,route}
})();

// Starbay runs on the existing local save. Only settled balances, lots and
// absolute timestamps persist. All connectivity and coverage are derived.
window.StarbayRules=(()=>{
 'use strict';
 const N=48,size=N*N,at=(x,z)=>z*N+x,x=i=>i%N,z=i=>Math.floor(i/N);
 const legacyLot=i=>at(i%20+6,Math.floor(i/20)+6),hall=legacyLot(190);
 const inside=(a,b)=>a>=0&&a<N&&b>=0&&b<N;
 const offset=(i,a,b,rot)=>{
  const [u,v]=[[a,b],[b,-a],[-a,-b],[-b,a]][rot];
  const col=x(i)+u,row=z(i)+v;
  return inside(col,row)?at(col,row):-1
 };
 const valid=i=>Number.isInteger(i)&&i>=0&&i<size;
 const near=i=>[i-N,i+N,x(i)?i-1:-1,x(i)<N-1?i+1:-1].filter(valid);
 const dist=(i,j)=>Math.abs(x(i)-x(j))+Math.abs(z(i)-z(j));
 // A straight span begins and ends at the edges of its wet road cells.
 // Intersections and bends stay level so each approach can meet the deck.
 function bridgeProfile(s,i){
  const wet=j=>s.terrain[j]==='water'&&s.lots[j]?.id==='road';
  if(!wet(i))return null;
  const axis=j=>{
   if(!wet(j))return 0;
   const ns=near(j).filter(n=>s.lots[n]?.id==='road'||n===hall);
   return ns.length===2&&ns[0]+ns[1]===2*j?Math.abs(ns[0]-j):0
  };
  const step=axis(i);
  if(!step)return null;
  let lo=i,hi=i;
  while(axis(lo-step)===step)lo-=step;
  while(axis(hi+step)===step)hi+=step;
  const length=(hi-lo)/step+1,peak=Math.min(.39,length*.063);
  return {across:step===1,rise:t=>peak*Math.sin(Math.PI*((i-lo)/step+.5+t)/length)}
 }
 function streetRise(s,a,b){
  const col=Math.round(a),row=Math.round(b);
  if(!inside(col,row))return 0;
  const profile=bridgeProfile(s,at(col,row));
  return profile?profile.rise(profile.across?a-col:b-row):0
 }
 function roadLine(start,end){
  if(!valid(start)||!valid(end))return [];
  let col=x(start),row=z(start),stepsX=0,stepsZ=0;
  const dx=x(end)-col,dz=z(end)-row,nx=Math.abs(dx),nz=Math.abs(dz),path=[start];
  while(stepsX<nx||stepsZ<nz){
   if(stepsX<nx&&(stepsZ===nz||(2*stepsX+1)*nz<=(2*stepsZ+1)*nx)){col+=Math.sign(dx);stepsX++}
   else{row+=Math.sign(dz);stepsZ++}
   path.push(at(col,row))
  }
  return path
 }
 const levels=[0,50,100,160,240,340,480,650,850,1100,1500,2000,2500,3000,4000],capacity=[0,10,30,60,120,250];
 const testPier=[-6,14];
 const groups=['基础','生产','商业','市政','景观','游乐','奇观','公共设施'];
 const catalog={};
 function add(id,name,en,group,price,lv,style,color,stats={}){
  catalog[id]={id,name,en,group,price,lv,style,color,...stats}
 }
 add('hall','星湾市政厅','City Hall',0,0,1,'hall',0x307f7a);
 add('road','石板路','Road',0,3,1,'road',0xa98d70);
 add('home','花园住宅','House',0,40,1,'home',0xe66544);
 add('power','星晶塔','Crystal tower',0,95,1,'tower',0x4d6ab2,{energy:14});
 add('water','清泉水塔','Water tower',0,70,1,'water',0x339fc3,{water:16});
 add('wind','风车电站','Windmill',0,150,3,'wind',0x469595,{energy:26});
 add('spring','精灵水源','Spring',0,155,4,'fountain',0x55aeaa,{water:32,green:5});
 add('sun','日光魔塔','Sun tower',0,320,7,'tower',0xc4852e,{energy:60});
 add('wood','松木林场','Sawmill',1,60,1,'wood',0x478360,{noise:10});
 add('mill','木匠工坊','Workshop',1,85,1,'mill',0x656a8e,{noise:18});
 add('mine','星砂矿场','Mine',1,80,1,'mine',0x79678e,{noise:15});
 add('farm','麦田农场','Farm',1,75,2,'farm',0xce6634);
 add('flour','面粉磨坊','Flour mill',1,90,2,'wind',0xda8131);
 add('garden','草药温室','Greenhouse',1,100,3,'glass',0x5d9c78,{green:7});
 add('forge','水晶精炼厂','Refinery',1,150,4,'mill',0x7354a5,{noise:18});
 add('pasture','绒羊牧场','Ranch',1,110,5,'farm',0x427ba5);
 add('market','贝壳集市','Market',2,70,1,'shop',0xf2ab36,{income:9});
 add('baker','麦香面包房','Bakery',2,105,2,'shop',0xce5942,{income:12});
 add('potion','月光魔药店','Potion shop',2,140,3,'shop',0x8663bb,{income:14});
 add('cloth','绒羽裁缝铺','Tailor',2,170,5,'shop',0xd36488,{income:18});
 add('cafe','云朵咖啡馆','Cafe',2,205,6,'shop',0x418b84,{income:21});
 add('port','星帆贸易站','Trading post',2,320,8,'port',0x337e9f,{income:32});
 add('clinic','白铃诊所','Clinic',3,110,2,'clinic',0xf07869,{care:8});
 add('school','星湾小学','School',3,150,3,'school',0x459a97,{study:9});
 add('fuel','海星加油站','Fuel Station',7,125,2,'fuel',0xdd5534,{income:8,noise:3});
 add('charge','海风充电站','Charging Station',7,95,2,'charge',0x269882,{income:4,ride:4});
 add('lamp','魔法路灯','Streetlight',7,15,2,'lamp',0xf3bb4f);
 add('police','星湾警察局','Police Station',7,800,4,'police',0x235496,{safety:12});
 add('watch','巡逻哨塔','Watchtower',3,120,3,'watch',0x446495,{safety:7});
 add('library','魔法图书馆','Library',3,185,4,'school',0x935080,{study:12});
 add('station','飞行车站','Station',3,190,5,'port',0x4a80bc,{ride:9});
 add('hospital','治愈中心','Hospital',3,260,6,'clinic',0x379e91,{care:14});
 add('college','星轨学院','College',3,350,9,'school',0x5650a0,{study:18});
 add('park','星光公园','Park',4,45,1,'park',0x4fa865,{green:20});
 add('pond','月牙喷泉','Fountain',4,80,2,'fountain',0x6cc9da,{green:22});
 add('grove','星灯树林','Grove',4,120,4,'grove',0x44915c,{green:24});
 add('clock','双铃钟楼','Clock tower',4,220,6,'hall',0xb77648,{green:24});
 add('castle','云顶城堡','Castle',4,600,10,'castle',0x764e98,{green:30,income:45});
 add('lantern','月灯魔杖小径','Moonlight Trail',5,180,1,'lantern',0x8575b9,{footprint:[2,2],green:21,reward:30});
 add('airship','星帆观景飞艇','Star Sail Airship',5,320,2,'airship',0x315f80,{footprint:[2,3],green:16,reward:45});
 add('broom','云轨扫帚训练场','Cloud Track',5,550,4,'broom',0x4f8f7c,{footprint:[2,3],green:15,reward:60});
 add('ferris','星潮摩天轮','Tideglass Ferris Wheel',5,420,3,'ferris',0x48868a,{footprint:[3,3],green:20,reward:55});
 add('coaster','潮汐过山车','Tide Run Coaster',5,680,5,'coaster',0x248e99,{footprint:[3,4],green:15,reward:75});
 add('drop','星落跳楼机','Starfall Tower',5,360,3,'drop',0x7b61b1,{footprint:[2,2],green:16,reward:55});
 add('carousel','月鹿旋转木马','Moon Deer Carousel',5,220,2,'carousel',0x9e5467,{footprint:[2,2],green:19,reward:40});
 add('tram','星湾电车站','Tram Stop',3,55,2,'tram',0x377f83,{ride:5});
 // Population gates are permanent. The city pays materials once at groundbreaking.
 const wonders=[
  ['pisaTower','倾斜星塔','Pisa',300,800,[2,2],{1:3,2:6},60,12],
  ['bigBen','皇家时钟塔','Big Ben',800,1800,[2,3],{1:6,2:10,12:5},120,26],
  ['triumph','星辉凯旋门','Arc de Triomphe',1100,2500,[3,2],{2:18,9:4,12:3},150,36],
  ['eiffel','星光铁塔','Eiffel Tower',1500,4000,[4,4],{1:15,2:20,9:10,11:8,12:25},240,60],
  ['temple','祈星神殿','Temple of Heaven',4000,12000,[4,4],{1:28,2:34,9:16,11:10,12:8},360,135]
 ];
 for(const [id,name,en,population,price,footprint,needs,seconds,tickets] of wonders)
  add(id,name,en,6,price,levels.findIndex(v=>v>=population)+1,'wonder',0xb78749,{population,footprint,needs,seconds,tickets,green:26});
 // Every blueprint has two paths. Reaching its population tier or earning
 // enough renown unlocks the site permanently, without spending renown.
 const civicPlans=[
  ['tideLab','潮汐研究所','Tide Lab',6,12,450,0,'water',26,0x187d94],
  ['skyGarden','云顶花园','Sky Garden',8,35,820,1,'care',17,0x43945e],
  ['opera','星湾歌剧院','Bay Opera',10,65,1400,2,'study',21,0xb44048],
  ['airPort','飞艇港','Airship Port',12,100,2100,1,'ride',24,0xba8034],
  ['aurora','极光天文台','Aurora Dome',14,145,3100,0,'energy',64,0x565da5],
  ['beaconHall','万家灯火塔','Beacon Hall',15,195,4500,2,'safety',35,0xba5341]
 ];
 const civicIds=civicPlans.map(([id])=>id);
 civicPlans.forEach(([id,name,en,lv,rep,price,host,service,amount,color],i)=>{
  add(id,name,en,7,price,lv,'civic',color,{civic:true,host,rep,[service]:amount,income:[12,20,36,52,65,100][i]})
 });
 const supply={power:[14,24,40,65,100],wind:[26,43,70,110,165],sun:[60,95,145,220,320],water:[16,28,46,72,110],spring:[32,52,85,135,200]};
 for(const d of Object.values(catalog)){
  const key=['energy','water','care','study','ride','safety'].find(k=>d[k]);
  if(!key)continue;
  d.service=key;
  d.outputs=supply[d.id]||[1,1.25,1.5,1.8,2.1].map(f=>Math.round(d[key]*f));
  d.costs=[null,...[.65,1,1.55,2.25].map((f,j)=>[Math.ceil(d.price*f),[{1:2,2:1},{1:3,2:3},{2:5,12:2},{9:4,12:5}][j]])]
 }
 function facility(b){
  const d=catalog[b.id];
  return d.outputs?{...d,[d.service]:d.outputs[b.lv-1],radius:d.id==='police'?[5,7,9,12,15][b.lv-1]:3+b.lv}:d
 }
 const cost=b=>b?.id==='home'?upgrades[b.lv]:catalog[b?.id]?.costs?.[b.lv];
 const stages=['地基施工','主体搭建','装饰安装','已开放'];
 function phase(b,now=Date.now()){
  return b.end?Math.min(3,Math.max(0,3-Math.ceil((b.end-now)*3/(catalog[b.id].seconds*1000)))):3
 }
 const ruinGate=at(37,35);
 const weather=['clear','rain','snow','fog','stars'];
 const ground=['water','hill','plaza'];
 // The camera follows the same banked centerline used for the Blender rails.
 // Points are local [x, height, z, bank] inside the existing 3 × 4 footprint.
 const coasterPoints=[
  [.10,.39,-.20,0],[.02,.48,-.81,0],[.00,1.18,-1.62,-.04],[.18,2.06,-2.48,-.08],
  [.80,2.48,-2.91,-.14],[1.57,2.02,-2.90,-.29],[2.02,.99,-2.51,-.38],[2.09,.48,-1.96,-.36],
  [1.82,.64,-1.47,-.22],[1.22,1.22,-1.22,.12],[.90,1.45,-.88,.35],[1.23,1.10,-.51,.29],
  [1.76,.64,-.33,.07],[1.83,.42,.01,-.10],[1.26,.39,.15,-.06],[.55,.39,.14,0]
 ];
 const coasterTimes=[0,1.45,3.30,5.38,6.85,7.72,8.46,8.99,9.54,10.57,11.48,12.15,12.95,13.64,14.68,16.05,17.6];
 const coasterCues=[
  {time:coasterTimes[4],name:'潮峰俯冲'},
  {time:coasterTimes[7],name:'穿越碎晶环'},
  {time:coasterTimes[11],name:'掠海侧倾弯'}
 ];
 const coasterDuration=coasterTimes.at(-1);
 function coasterTrack(t){
  const n=coasterPoints.length,q=((t%1+1)%1)*n,i=Math.floor(q),f=q-i;
  const [a,b,c,d]=[-1,0,1,2].map(j=>coasterPoints[(i+j+n)%n]);
  return b.map((v,k)=>.5*(2*v+(-a[k]+c[k])*f+(2*a[k]-5*v+4*c[k]-d[k])*f*f+
   (-a[k]+3*v-3*c[k]+d[k])*f*f*f))
 }
 // Local +Z follows the tangent. The mesh generator and cars use this same banked frame.
 function coasterFrame(t){
  const [x,y,z,bank]=coasterTrack(t),a=coasterTrack(t-.0001),b=coasterTrack(t+.0001);
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
  const yaw=Math.atan2(dx,dz),pitch=-Math.atan2(dy,Math.hypot(dx,dz));
  const sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch),sb=Math.sin(bank),cb=Math.cos(bank);
  const right=[cy*cb+sy*sp*sb,cp*sb,-sy*cb+cy*sp*sb];
  const up=[-cy*sb+sy*sp*cb,cp*cb,sy*sb+cy*sp*cb];
  return {center:[x,y,z],right,up,bank,yaw,pitch}
 }
 // Measure spacing along the elevated couplers, including crest and valley curvature.
 let carDistances;
 function coasterTrain(t){
  const anchor=({center,up})=>center.map((v,i)=>v+.119*up[i]);
  const samples=1024;
  if(!carDistances){
   carDistances=new Float64Array(samples+1);
   let prev=anchor(coasterFrame(0));
   for(let i=1;i<=samples;i++){
    const p=anchor(coasterFrame(i/samples));
    carDistances[i]=carDistances[i-1]+Math.hypot(p[0]-prev[0],p[1]-prev[1],p[2]-prev[2]);prev=p
   }
  }
  const q=((t%1+1)%1)*samples,k=Math.floor(q),length=carDistances[samples];
  const head=carDistances[k]+(q-k)*(carDistances[k+1]-carDistances[k]);
  return [0,1,2].map(j=>{
   const d=(head-j*.287+length)%length;
   let lo=0,hi=samples;
   while(hi-lo>1){
    const mid=(lo+hi)>>1;
    if(carDistances[mid]>d)hi=mid;else lo=mid
   }
   const frame=coasterFrame((lo+(d-carDistances[lo])/(carDistances[hi]-carDistances[lo]))/samples);
   return {...frame,anchor:anchor(frame)}
  })
 }
 const ferrisAxis={x:1,y:1.72,z:-1.02,radius:1.13,count:10};
 function coasterProgress(time){
  const n=coasterPoints.length,t=Math.min(coasterDuration,Math.max(0,time));
  if(t===coasterDuration)return 1;
  const i=coasterTimes.findIndex(v=>v>t)-1;
  const slope=k=>k===0||k===n?0:2/(coasterTimes[k+1]-coasterTimes[k-1]);
  const span=coasterTimes[i+1]-coasterTimes[i],f=(t-coasterTimes[i])/span;
  return (i+f*f*(3-2*f)+span*f*(1-f)*(slope(i)*(1-f)-slope(i+1)*f))/n
 }
 function footprint(i,id,rot=0){
  const [w,d]=catalog[id]?.footprint||[1,1];
  return Array.from({length:w*d},(_,j)=>offset(i,j%w,-Math.floor(j/w),rot))
 }
 function doors(i,id,rot=0){
  if(!catalog[id]?.footprint)return near(i).filter(n=>n!==hall);
  return [offset(i,0,1,rot)].filter(n=>n>=0&&n!==hall)
 }
 // Chinese label, English label, producer, batch time (seconds), yield, inputs and sale value
 const goods=[
  ['木材','Wood','wood',10,3,{},4],['木板','Plank','mill',18,2,{0:2},8],
  ['石料','Stone','mine',15,3,{},5],['家具','Furniture','mill',60,1,{1:2,2:1},36],
  ['小麦','Wheat','farm',15,3,{},5],['面粉','Flour','flour',24,2,{4:2},11],
  ['面包','Bread','baker',35,2,{5:2},20],['草药','Herb','garden',24,2,{},10],
  ['治疗药剂','Potion','potion',48,1,{7:2},38],['魔力结晶','Crystal','forge',50,2,{2:3},24],
  ['羊毛','Wool','pasture',28,2,{},14],['魔法布料','Fabric','cloth',55,1,{10:2},46],
  ['精炼金属','Metal','forge',40,3,{2:2},16]
 ].map(([name,en,site,seconds,yieldCount,needs,price])=>({name,en,site,seconds,yieldCount,needs,price}));
 const upgrades=[null,[55,{1:2}],[85,{1:2,2:2}],[150,{3:1,6:2}],[230,{3:2,9:2,11:1}]];
 const events=[
  ['咕噜','码头的长椅坏了','送一批松木，让等船的人坐下休息。',0,3],
  ['白白','雨后的脚印','泥路上出现了奇怪的爪印。帮我垫起木板，保护现场。',1,2],
  ['木子','滑坡警报','用石料加固飞行坡，恢复训练。',2,3],
  ['小谷子','春日义卖','给花圃的烘焙摊准备小麦。',4,3],
  ['咕噜','云朵面包节','快递飞艇误了点，补上面粉就能开幕。',5,2],
  ['木子','飞行队野餐','给训练归来的小队送面包。',6,2],
  ['小谷子','幼兽来访','森林救助站需要新鲜草药。',7,2],
  ['白白','雾中巡逻','为迷路的巡逻队送去药剂。',8,1],
  ['淼大爷','断电的星钟','帮钟楼换一颗能发光的魔力结晶。',9,1],
  ['淼大爷','灯塔的新帆','用魔法布料给引航船缝一面新帆。',11,1]
 ];
 const missions=[
  ['铺设 1 格新道路','在路的尽头点一块绿地，预览后确认。',s=>s.roads>=1,'road'],
  ['建一栋新住宅','住宅的一边贴着通往市政厅的道路就能入住。',s=>s.built>0,'home'],
  ['收获第一批木材','在生产页安排松木林场开工，完成后收取。',s=>s.made[0]>0,'work'],
  ['加工一批木板','木匠工坊用 2 份木材制作木板。',s=>s.made[1]>0,'work'],
  ['升级任意住宅','点住宅，用 2 块木板将小屋升级为双层住宅。',s=>s.up>0,'find'],
  ['建造贝壳集市','连接道路并供能，增加税收。',(s,m)=>m.has('market'),'market'],
  ['收取市政税款','每分钟结算一次，在财政页领取。',s=>s.collected>0,'finance'],
  ['让满意度达到 90%','把工坊移远，在住宅旁建公园。',(s,m)=>m.happy>=90,'park'],
  ['完成一件居民委托','市政厅有来自伙伴的请求，可免费换一件。',s=>s.orders>0,'orders'],
  ['人口达到 100','扩建住宅区，留意水和魔力。',s=>s.peak>=100,'home'],
  ['开办星砂矿场','矿场会影响附近住宅，建议建在路的末端。',(s,m)=>m.has('mine'),'mine'],
  ['收获一批石料','打开生产安排矿场开工。',s=>s.made[2]>0,'work'],
  ['开辟麦田','农场需要连通的道路和用水。',(s,m)=>m.has('farm'),'farm'],
  ['烘焙第一批面包','按小麦、面粉、面包的顺序生产。',s=>s.made[6]>0,'work'],
  ['开办星湾小学','在住宅附近提供教育服务。',(s,m)=>m.has('school'),'school'],
  ['迎接 240 位居民','扩建水电，保障更多居民入住。',s=>s.peak>=240,'home'],
  ['修建白铃诊所','让居民在家附近看病。',(s,m)=>m.has('clinic'),'clinic'],
  ['建成四层公寓','先准备家具和面包，再将住宅升到 4 级。',s=>s.lots.some(b=>b?.id==='home'&&b.lv>=4),'find'],
  ['点亮贸易站','人口达到 650 后建设星帆贸易站。',(s,m)=>m.has('port'),'port'],
  ['云顶城堡落成','人口达到 1100，建造港湾的标志。',(s,m)=>m.has('castle'),'castle']
 ];
 // The civil clock never drives real-time production, tax or construction.
 const seasons=['春樱','盛夏','金秋','冬霜'];
 const birthdays=[23,49,74,106,36,82,57,96];
 function date(day){
  const ordinal=(day-1)%120+1,month=Math.ceil(ordinal/10);
  return {ordinal,month,year:Math.ceil(day/120),date:(ordinal-1)%10+1,season:(Math.floor(month%12/3)+3)%4}
 }
 // Day, celebration, costume, headpiece, fabric, trim, quest, materials, conversations.
 const festivals=[
  [1,'新年庆典','朱砂团锦','knot',0xb72e34,0xffce58,'向两位街坊拜年',{},2],
  [14,'心愿节','莓果情书','heart',0xb95971,0xffc8bc,'带一份木材，和街坊做心愿牌',{0:1},1],
  [18,'星湾灯会','琥珀流苏','lantern',0x9d2529,0xffad34,'为花灯准备两块木板',{1:2}],
  [22,'植树节','新芽园丁','leaf',0x347857,0xc4ed77,'为树苗搭支架，送去三份木材',{0:3}],
  [28,'春日集市','蜜橘花商','bow',0xcf6238,0xffdd83,'和摊主准备一批货架',{1:1},1],
  [38,'樱花祭','薄樱游春','flower',0xe68799,0xffeade,'约两位街坊去赏樱',{},2],
  [45,'星湾劳动节','铜扣工装','cog',0x315c84,0xf8b34b,'捐出修路用的木板和石料',{1:2,2:2}],
  [51,'童趣节','糖果气球','balloon',0x468bcc,0xff8378,'带着气球找三位街坊聊天',{},3],
  [58,'海洋节','潮汐水手','anchor',0x176b9c,0xfff5ce,'和码头工人修补栈桥',{0:3,1:1},1],
  [67,'夏夜烟花祭','绀蓝焰火','burst',0x394482,0xff9b51,'备好烟花架，20 时后点火',{1:2,2:1}],
  [75,'海岛音乐节','蓝调乐手','note',0x653a90,0x5de0db,'邀请三位街坊组成合唱团',{},3],
  [83,'丰收节','金穗田园','wheat',0xa34a24,0xf8c445,'把小麦送到丰收市集',{4:3}],
  [88,'月光节','月白云锦','moon',0x366989,0xffe592,'备好河灯，19 时后放灯',{0:2}],
  [100,'万圣节','南瓜夜巡','pumpkin',0x522e70,0xff8423,'寻找三位变装的街坊',{},3],
  [105,'感恩节','栗香暖宴','maple',0x82442b,0xf29a38,'带面包向街坊道谢',{6:1},1],
  [113,'初雪节','雪松绒衣','snow',0x679cc4,0xe6ffff,'准备雪人的石纽扣和树枝',{2:2,0:1}],
  [118,'圣诞节','冬青红绒','santa',0xb82536,0xfff4da,'准备礼物，探望两位街坊',{1:1},2],
  [120,'跨年夜','午夜星芒','star',0x25385f,0xffd768,'和街坊相约，22 时后倒数',{},2]
 ].map(([day,name,suit,motif,color,trim,quest,needs,chats=0])=>({day,name,suit,motif,color,trim,quest,needs,chats,hour:({67:20,88:19,120:22})[day]||0}));
 const feast=day=>festivals.find(e=>e.day===(day-1)%120+1);
 const milestones={found:'建城',hundred:'百人入住',thousand:'千人入住',tram:'电车站落成',park:'乐园开园',wonder:'首座奇观落成'};
 for(const d of Object.values(catalog))if(d.population)milestones[d.id]=d.name+'落成';
 // The numeric slot is the persistent friend ID, not the arrival order.
 const arrivals=[
  [0,'夜巡第一站','我带来了一张巡逻图。咱们先在市政厅旁接一段路吧。',{},'road'],
  [0,'借书角','想把旧书分给大家，能帮我钉一个小书架吗？',{1:1}],
  [50,'码头糖果摊','我把糖果带来了，就差两根木杆撑起遮阳篷。',{0:2}],
  [240,'点亮观星台','星光太暗了。带一颗结晶来，我们把镜片校准。',{9:1}],
  [100,'树苗的新家','这些小树怕风，得拿木板和石块把它们围起来。',{1:2,2:1}],
  [480,'第一瓶月露','我在海边找到一张旧药方。请带两株新鲜草药。',{7:2}],
  [850,'雾中来信','旧码头的石碑缺了一角。用三块石料，或许能拼回那个名字。',{2:3}],
  [0,'第一封信','我带来了第一袋信。去和另一位街坊打声招呼吧！',{},'meet']
 ].map(([population,title,story,needs,task])=>({population,title,story,needs,task}));
 function welcomeReady(s,id){
  const a=arrivals[id],f=s.friends[id];
  return !!f?.joined&&!f.welcomed&&Object.entries(a.needs).every(([k,n])=>s.inventory[k]>=n)&&
   (a.task==='road'?s.roads>0:a.task==='meet'?s.friends.some((other,j)=>j!==id&&other.met>0):true)
 }
 function welcome(s,id){
  if(!welcomeReady(s,id))return false;
  for(const [k,n] of Object.entries(arrivals[id].needs))s.inventory[k]-=n;
  const f=s.friends[id];f.welcomed=true;f.score=Math.min(12,f.score+2);
  s.money+=25;s.medals++;return true
 }
 function remember(s,m){
  s.friends.forEach((f,i)=>{
   if(!f.joined&&(s.peak>=arrivals[i].population||f.score||f.met||f.gift))f.joined=arrivals[i].population?s.day:1
  });
  const mark=key=>s.history[key]??=s.day;
  if(s.peak>=100)mark('hundred');
  if(s.peak>=1000)mark('thousand');
  if(m.has('tram'))mark('tram');
  for(const i of m.active){
   const b=s.lots[i],d=catalog[b.id];
   if(d.reward)mark('park');
   if(d.population&&!b.end){mark('wonder');mark(b.id)}
  }
 }
 function party(s){
  return feast(s.day)||(s.festival===s.day?festivals[2]:null)
 }
 function progress(s,e){
  const chats=s.friends.filter(f=>f.met===s.day).length;
  const enough=Object.entries(e.needs).every(([k,n])=>s.inventory[k]>=n);
  return {chats,can:s.partyDay!==s.day&&e.day===date(s.day).ordinal&&chats>=e.chats&&enough&&s.minute>=e.hour*60}
 }
 function celebrate(s){
  const e=feast(s.day);
  if(!e||!progress(s,e).can)return false;
  for(const [k,n] of Object.entries(e.needs))s.inventory[k]-=n;
  s.partyDay=s.day;s.stamps[e.day]=s.day;s.medals+=3;s.money+=30;
  return true
 }
 function tailor(s,day){
  if(day===0){s.uniform=0;return true}
  if(!festivals.some(e=>e.day===day))return false;
  if(!s.outfits.includes(day)){
   if(s.medals<3)return false;
   s.medals-=3;s.outfits.push(day)
  }
  s.uniform=day;return true
 }
 const calendar={tailor,arrivals,welcomeReady,welcome,date,seasons,birthdays,festivals,feast,party,progress,celebrate,milestones};
 const num=(n,def=0,max=1e12)=>Number.isSafeInteger(n)&&n>=0&&n<=max?n:def;
 const zoneSize=12,zoneAt=i=>at(x(i)-x(i)%zoneSize,z(i)-z(i)%zoneSize);
 const cleanPlace=v=>typeof v==='string'&&/^[\p{L}\p{N}\p{M} ·・-]{1,12}$/u.test(v.trim())?v.trim():'';
 function streetCells(s,i,axis){
  if(!valid(i)||s.lots[i]?.id!=='road'||!['east','south'].includes(axis))return [];
  const step=axis==='east'?1:N,road=j=>valid(j)&&s.lots[j]?.id==='road'&&(step===N||z(j)===z(i));
  let start=i;
  while(road(start-step))start-=step;
  const cells=[];
  for(let j=start;road(j);j+=step)cells.push(j);
  return cells
 }
 // Reserve an untouched district and connect one pier to the existing network.
 // Record the site once. Player edits, even demolition, survive reloads.
 function addIslet(model){
  const {s,m}=model;
  if(s.islet!=null)return s.islet;
  const candidates=[];
  for(let a=0;a<N;a+=zoneSize)for(let b=0;b<N;b+=zoneSize){
   const zone=at(a,b);
   if(s.places.area[zone])continue;
   const cells=Array.from({length:144},(_,k)=>zone+k%12+N*Math.floor(k/12));
   if(cells.some(i=>m.occupied.has(i)||s.terrain[i]||i===ruinGate))continue;
   candidates.push({zone,cells})
  }
  const queue=[...m.net],prev=new Map(queue.map(i=>[i,-1]));
  for(let k=0;k<queue.length;k++){
   for(const i of near(queue[k]))if(!prev.has(i)&&!m.occupied.has(i)&&!s.terrain[i]&&i!==ruinGate){
    prev.set(i,queue[k]);queue.push(i)
   }
  }
  const sites=candidates.filter(({zone})=>prev.has(zone));
  sites.sort((a,b)=>dist(a.zone+at(6,6),hall)-dist(b.zone+at(6,6),hall));
  if(!sites.length)return null;
  const {zone,cells}=sites[0];
  const links=[zone+at(0,5),zone+at(11,5),zone+at(5,0),zone+at(5,11)];
  const gate=links.sort((a,b)=>queue.indexOf(a)-queue.indexOf(b))[0];
  for(const i of cells){
   const u=x(i)-x(zone),v=z(i)-z(zone);
   if(Math.min(u,v,11-u,11-v)<2||Math.hypot(u-5.5,v-5.5)>4.55)s.terrain[i]='water'
  }
  const road=i=>{s.lots[i]={id:'road',lv:1,rot:0}};
  for(let i=gate;prev.get(i)!==-1;i=prev.get(i))road(i);
  const center=zone+at(5,5);
  for(const i of roadLine(gate,center))road(i);
  s.islet=zone;s.places.area[zone]='海湾岛';
  model.refreshServices();
  return zone
 }
 function load(raw,now=Date.now()){
  const old=raw?.lots?.length===400&&raw.lots[190]?.id==='hall';
  if(old){
   const lots=Array(size).fill(null);
   raw.lots.forEach((b,i)=>{lots[legacyLot(i)]=b});
   const jobs=Array.isArray(raw.jobs)?raw.jobs.filter(j=>Number.isInteger(j?.i)&&j.i>=0&&j.i<400).map(j=>({...j,i:legacyLot(j.i)})):[];
   raw={...raw,lots,jobs}
  }
  if(raw?.lots?.length===1024&&raw.lots[15*32+16]?.id==='hall'){
   const remap=i=>at(i%32,Math.floor(i/32)),lots=Array(size).fill(null);
   raw.lots.forEach((b,i)=>{lots[remap(i)]=b});
   raw={...raw,lots,jobs:Array.isArray(raw.jobs)?raw.jobs.filter(j=>j&&Number.isInteger(j.i)&&j.i>=0&&j.i<1024).map(j=>({...j,i:remap(j.i)})):[]}
  }
  const fresh=!Array.isArray(raw?.lots)||raw.lots[hall]?.id!=='hall',r=fresh?{}:raw;
  const lots=Array.from({length:size},(_,i)=>{
   const b=r.lots?.[i];
   return b&&Object.hasOwn(catalog,b.id)&&typeof b.id==='string'&&b.id!=='hall'?{id:b.id,...(catalog[b.id].population&&num(b.end,0,9e12)>0?{end:Math.min(b.end,now+catalog[b.id].seconds*1000)}:{}),lv:b.id==='home'||catalog[b.id].outputs?Math.max(1,num(b.lv,1,5)):1,rot:num(b.rot,0,3)}:null
  });
  const put=(a,b,id)=>lots[at(a+6,b+6)]={id,lv:1,rot:0};
  if(fresh){
   for(let i=6;i<=13;i++)put(i,10,'road');
   for(let i=7;i<=13;i++)put(9,i,'road');
   for(const [a,b,id] of [[8,9,'home'],[8,11,'home'],[11,11,'home'],[11,9,'power'],[10,11,'park'],[6,9,'wood'],[7,9,'mill'],[12,9,'water']])put(a,b,id)
  }
  put(10,9,'hall');
  const reserved=new Set(),unique=new Set();
  lots.forEach((b,i)=>{
   if(!catalog[b?.id]?.footprint)return;
   const cells=footprint(i,b.id,b.rot);
   if(unique.has(b.id)||cells.some(j=>j<0||j!==i&&lots[j]||reserved.has(j)))lots[i]=null;
   else{if(catalog[b.id].population)unique.add(b.id);for(const j of cells)reserved.add(j)}
  });
  const civicSites=new Set();
  lots.forEach((b,i)=>{
   if(!catalog[b?.id]?.civic)return;
   if(civicSites.has(b.id))lots[i]=null;
   else civicSites.add(b.id)
  });
  const arr=key=>goods.map((_,i)=>num(r[key]?.[i]));
  const keyed=(value,read)=>Object.fromEntries(Object.entries(value||{}).filter(([i])=>/^(0|[1-9]\d*)$/.test(i)&&valid(+i))
   .map(([i,v])=>[i,read(v,+i)]).filter(([,v])=>v!=null));
  const streets=axis=>keyed(r.places?.[axis],(v,i)=>lots[i]?.id==='road'&&cleanPlace(v)||null);
  const places={area:keyed(r.places?.area,(v,i)=>zoneAt(i)===i&&cleanPlace(v)||null),east:streets('east'),south:streets('south')};
  const s={lots,places,islet:valid(r.islet)&&zoneAt(r.islet)===r.islet?r.islet:null,terrain:keyed(r.terrain,(v,i)=>!reserved.has(i)&&(!lots[i]||v==='water'&&lots[i].id==='road')&&ground.includes(v)?v:null),
   rooms:keyed(r.rooms,(v,i)=>lots[i]?.id==='home'&&['花窗','书柜','壁炉'].includes(v)?v:null),
   rides:keyed(r.rides,(v,i)=>catalog[lots[i]?.id]?.reward?{fee:num(v?.fee,0,20),visitors:num(v?.visitors),wear:num(v?.wear,0,100)}:null),
   friends:Array.from({length:8},(_,i)=>({score:num(r.friends?.[i]?.score,0,12),met:num(r.friends?.[i]?.met,0,100000),gift:num(r.friends?.[i]?.gift,0,100000)})),
   day:num(r.day,1,100000),season:num(r.season,0,3),weather:weather.includes(r.weather)?r.weather:'clear',
   craftDay:num(r.craftDay,0,100000),crafts:Array.isArray(r.crafts)?r.crafts.filter(v=>['baker','potion','cafe','library'].includes(v)).slice(0,4):[],
   festival:num(r.festival,0,100000),eventDay:num(r.eventDay,0,100000),ruin:r.ruin===true,
   portStamps:[1,2,3].filter(id=>Array.isArray(r.portStamps)&&r.portStamps.includes(id)),
   rideScores:Object.fromEntries(Object.values(catalog).filter(d=>d.reward).flatMap(d=>{
   const best=num(r.rideScores?.[d.id],0,9);
   return best?[[d.id,best]]:[]
  })),inventory:arr('inventory'),made:arr('made'),money:num(r.money,520),aidAfter:Math.min(now+60000,num(r.aidAfter,0,9e12)),last:Math.min(now,num(r.last,now,9e12)),tax:num(r.tax),peak:num(r.peak,30,100000),
   jobs:[],quest:num(r.quest,0,missions.length),orders:num(r.orders),event:num(r.event,0,events.length-1),night:r.night===true,minute:num(r.minute,r.night?1200:480,1439),
   roads:num(r.roads),built:num(r.built),up:num(r.up),collected:num(r.collected)};
  if(Array.isArray(r.jobs))for(const j of r.jobs.slice(0,1200)){
   if(j&&Number.isInteger(j.g)&&goods[j.g]&&valid(j.i)&&lots[j.i]?.id===goods[j.g].site&&num(j.end,0,9e12))s.jobs.push({g:j.g,i:j.i,end:j.end})
  }
  s.day=Math.max(1,s.day);
  s.friends.forEach((f,i)=>{
   const old=r.friends?.[i];
   f.joined=num(old?.joined,0,s.day);
   f.welcomed=!!f.joined&&old.welcomed===true;
   f.read=!!f.joined&&(f.welcomed||old.read===true);
   f.birthday=num(old?.birthday,0,s.day)
  });
  s.season=date(s.day).season;
  s.speed=[0,1,2,5].includes(r.speed)?r.speed:1;
  s.outfits=festivals.filter(e=>Array.isArray(r.outfits)&&r.outfits.includes(e.day)).map(e=>e.day);
  s.uniform=s.outfits.includes(r.uniform)?r.uniform:0;
  s.partyDay=num(r.partyDay,0,s.day);s.medals=num(r.medals);
  s.history=Object.fromEntries(Object.keys(milestones).filter(k=>num(r.history?.[k],0,s.day)).map(k=>[k,r.history[k]]));s.history.found=1;
  s.stamps=Object.fromEntries(festivals.filter(e=>num(r.stamps?.[e.day],0,s.day)).map(e=>[e.day,r.stamps[e.day]]));
  s.reports=Array.isArray(r.reports)?r.reports.slice(-30).filter(a=>Array.isArray(a)&&a.length===5&&a.every(v=>num(v)===v)):[];
  const oldCivic=r.civic||{},counts=key=>Array.from({length:3},(_,i)=>num(oldCivic[key]?.[i],0,1e8));
  s.civic={
   rep:num(oldCivic.rep,0,1e10),trust:counts('trust'),jobs:counts('jobs'),
   shows:num(oldCivic.shows,0,1e8),lights:oldCivic.lights===true&&!!num(oldCivic.shows,0,1e8),
   baseline:counts('baseline').map((n,i)=>Math.min(n,num(oldCivic.jobs?.[i],0,1e8))),
   partner:num(oldCivic.partner,-1,2),prizes:num(oldCivic.prizes,0,1e9),
   projects:civicIds.map((_,i)=>num(oldCivic.projects?.[i],0,2)),
   album:Array.isArray(oldCivic.album)?[...new Set(oldCivic.album.filter(id=>typeof id==='string'&&Object.hasOwn(catalog,id)))]:[],
   last:Array.from({length:3},(_,k)=>num(oldCivic.last?.[k],-1,size-1))
  };
  if(s.civic.partner>=0&&s.civic.trust[s.civic.partner]<2)s.civic.partner=-1;
  s.civic.prizes=Math.min(s.civic.prizes,Math.floor(s.civic.rep/30));
  s.anniversary=num(r.anniversary,0,s.day);
  s.crystalPeak=num(r.crystalPeak,0,131072);
  s.arcade={};
  for(const id of ['power','clinic','school','library','tram']){
   const a=r.arcade?.[id];
   const read=(list,max)=>Array.isArray(list)?list.slice(0,30).map(v=>num(v,0,max)):[];
   s.arcade[id]={record:num(a?.record),draw:num(a?.draw,0,s.day),target:num(a?.target,1,30),stars:read(a?.stars,3),scores:read(a?.scores,1e8),daily:num(a?.daily,0,s.day),boost:num(a?.boost,0,s.day)}
  }
  return s
 }
 function partnerBonus(s,id){
  const c=s.civic;
  if(c.partner!==id)return 0;
  const hearts=c.trust[id];
  return hearts>=10?25:hearts>=5?20:15
 }
 function stats(s){
  const {lots}=s,net=new Set([hall]),queue=[hall];
  for(let k=0;k<queue.length;k++)for(const n of near(queue[k]))if(!net.has(n)&&lots[n]?.id==='road'){net.add(n);queue.push(n)}
  const active=new Set(net),homes=[],facilities=[],counts={},occupied=new Map(),projects=[];
  lots.forEach((b,i)=>{if(b?.end)projects.push(i);if(b)for(const j of footprint(i,b.id,b.rot))occupied.set(j,i)});
  let energy=0,water=0,powerNeed=0,waterNeed=0,business=0,tickets=0;
  lots.forEach((b,i)=>{
   if(!b||b.id==='road'||!doors(i,b.id,b.rot).some(n=>net.has(n)))return;
   active.add(i);if(b.end)return;const d=facility(b);
   if(s.arcade?.[b.id]?.boost===s.day&&d.outputs)d[d.service]=Math.ceil(d[d.service]*1.2);
   tickets+=d.tickets||0;counts[b.id]=(counts[b.id]||0)+1;
   if(b.id==='home')homes.push(i);else facilities.push([i,d]);
   energy+=d.energy||0;water+=d.water||0;business+=d.income||0;
   powerNeed+=d.id==='police'||d.id==='charge'?1:d.group===1?2:d.group>=4||d.group===0&&d.id!=='home'?0:d.outputs?1:b.lv;
   waterNeed+=d.group>=4||d.group===0&&d.id!=='home'?0:d.outputs?1:b.lv
  });
  const utilities=1+partnerBonus(s,0)/100;
  energy=Math.floor(energy*utilities+1e-8);water=Math.floor(water*utilities+1e-8);
  const ratio=Math.min(1,energy/Math.max(1,powerNeed),water/Math.max(1,waterNeed)),details={};
  let pop=0,happiness=0;
  for(const i of homes){
   const f={green:0,noise:0,care:0,study:0,safety:0,ride:0};
   for(const [n,d] of facilities){
    const r=dist(n,i);
    if(r>(d.radius||4))continue;
    for(const k in f)if(d[k]&&r<=(k==='noise'?2:k==='green'?3:d.radius||4))f[k]=Math.max(f[k],d[k])
   }
   const happy=Math.min(100,Math.max(10,80+f.green-f.noise+f.care+f.study+f.safety+f.ride-Math.round((1-ratio)*45)));
   const people=Math.floor(capacity[lots[i].lv]*ratio);
   pop+=people;happiness+=happy;details[i]={...f,people,happy}
  }
  const happy=homes.length?Math.round(happiness/homes.length):0;
  const rate=Math.floor((Math.min(pop,business)+pop*.34)*happy/100*(1+partnerBonus(s,2)/100));
  return {net,active,occupied,projects,details,pop,happy,rate:rate+tickets,tickets,ratio,energy,water,powerNeed,waterNeed,has:id=>!!counts[id],level:1+levels.slice(1).filter(t=>Math.max(pop,s.peak)>=t).length}
 }
 function routine(minute){
  if(minute<420||minute>=1260)return 'home';
  if(minute<540)return 'breakfast';
  if(minute<720||minute>=840&&minute<1020)return 'work';
  if(minute<840)return 'lunch';
  return 'leisure'
 }
 function settle(s,m,now){

  const minutes=Math.floor((now-s.last)/60000);
  if(minutes>0){
   const elapsed=Math.min(minutes,480);s.tax+=elapsed*m.rate;
   if(m.pop)for(const [i,config] of Object.entries(s.rides)){
    if(!m.active.has(+i)||config.wear>=100)continue;
    const demand=Math.max(0,Math.min(8,Math.ceil(m.pop/20))-Math.ceil(config.fee/5)+1);
    const visits=Math.min(elapsed*demand,2*(100-config.wear));
    config.visitors+=visits;config.wear=Math.min(100,config.wear+Math.ceil(visits/2));
    s.tax+=visits*config.fee
   }
   s.last+=minutes*60000;return true
  }
  return false
 }
 function create(raw,clock=Date.now,{previewAll=false,maxLevel=false}={}){
  const s=load(raw,clock());
  const cityStats=()=>{const result=stats(s);if(maxLevel)result.level=levels.length;return result};
  let m=cityStats();
  const tick=()=>{
   const now=clock();
   // Settle each full pre-opening minute at the old rate, including offline saves.
   const due=m.projects.map(i=>s.lots[i]).filter(b=>b.end<=now).sort((a,b)=>a.end-b.end);
   if(due.length)s.last=Math.max(s.last,now-480*60000);
   for(const b of due){
    settle(s,m,b.end);delete b.end;m=cityStats();remember(s,m)
   }
   return settle(s,m,now)||due.length>0
  };
  tick();s.peak=Math.max(m.pop,s.peak);remember(s,m);
  s.lots.forEach((b,i)=>{if(catalog[b?.id]?.reward&&!s.rides[i])s.rides[i]={fee:0,visitors:0,wear:0}});
  const update=()=>{m=cityStats();s.peak=Math.max(s.peak,m.pop);remember(s,m)};
  const lack=needs=>Object.keys(needs).filter(i=>s.inventory[i]<needs[i]).map(i=>goods[i].name+' ×'+(needs[i]-s.inventory[i])).join('、');
  const pay=needs=>{for(const k in needs)s.inventory[k]-=needs[k]};
  const busy=i=>s.jobs.some(j=>j.i===i);
  const unlocked=d=>previewAll||maxLevel||(d.population?s.peak>=d.population||m.has(d.id):d.lv<=m.level||!!d.civic&&s.civic.rep>=d.rep);
  const existing=id=>s.lots.findIndex(b=>b?.id===id);
  function requirements(d){
   if(existing(d.id)>=0)return '每座奇观限建一次';
   if(s.money<d.price)return '市政金不足';
   const missing=lack(d.needs);return missing?'还差 '+missing:''
  }
  function validate(i,id,src=-1,rot=0){
   const d=catalog[id];if(!Object.hasOwn(catalog,id)||id==='hall'||!unlocked(d))return '尚未解锁';
   if(d.civic&&src<0&&existing(id)>=0)return '每项共建工程只能建造一座';
   if(d.population&&src<0){const error=requirements(d);if(error)return error}
   if(!valid(i)||num(rot,-1,3)<0)return '请在岛上的绿地选址';
   if(src>=0&&src!==i&&d.population&&s.money<Math.ceil(d.price*.05))return '搬迁需要 '+Math.ceil(d.price*.05)+' 市政金';
   if(src>=0&&(!valid(src)||s.lots[src]?.id!==id||busy(src)))return '请先完成生产并收货';
   const cells=footprint(i,id,rot);
   if(cells.includes(ruinGate))return '这块地保留给地下遗迹';
   if(cells.includes(-1))return '全部地块都要留在岛上';
   if(cells.some(j=>s.terrain[j]==='hill'||s.terrain[j]==='water'&&id!=='road'))return '先把地形恢复为平地';
   if(cells.some(j=>m.occupied.has(j)&&m.occupied.get(j)!==src))return '这里已有建筑，请另选空地';
   if(src<0&&s.money<d.price)return '市政金不足，可到财政页领税或申请补助';
   return ''
  }
  function namePlace(i,axis,value){
   const cells=axis==='area'&&valid(i)?[zoneAt(i)]:streetCells(s,i,axis);
   if(!cells.length)return '请先选中道路';
   const name=cleanPlace(value);
   if(value!==''&&!name)return '请输入 1～12 个字，可用文字、数字、空格、间隔号和短横线';
   for(const j of cells){
    if(name)s.places[axis][j]=name;
    else delete s.places[axis][j]
   }
   return ''
  }
  function forgetStreet(i){delete s.places.east[i];delete s.places.south[i]}
  function build(i,id,src=-1,rot=0){
   const err=validate(i,id,src,rot);if(err)return err;
   tick();
   if(src>=0){
    if(src!==i&&catalog[id].population)s.money-=Math.ceil(catalog[id].price*.05);
    if(src!==i){forgetStreet(src);s.civic.last=s.civic.last.map(j=>j===src?i:j)}
    const b=s.lots[src];s.lots[src]=null;s.lots[i]={...b,rot};
    if(src!==i)for(const list of [s.rooms,s.rides])if(list[src]!=null){list[i]=list[src];delete list[src]}
   }
   else{s.money-=catalog[id].price;s.lots[i]={id,lv:1,rot};if(catalog[id].population){
     pay(catalog[id].needs);s.lots[i].end=clock()+catalog[id].seconds*1000
    }
    if(catalog[id].reward)s.rides[i]={fee:0,visitors:0,wear:0};if(id==='home')s.built++;if(id==='road')s.roads++}
   update();return ''
  }
  function roadDraft(path){
   const cells=[],blocked=[];
   for(const i of new Set(path)){
    if(i===hall||s.lots[i]?.id==='road')continue;
    if(!valid(i)||i===ruinGate||m.occupied.has(i)||s.terrain[i]==='hill')blocked.push(i);
    else cells.push(i)
   }
   const cost=cells.length*catalog.road.price;
   const error=blocked.length?'路线经过建筑或不可施工的地块':!cells.length?'这条路线没有新的路格':cost>s.money?'市政金不足':'';
   return {cells,blocked,cost,error}
  }
  function buildRoads(path){
   const draft=roadDraft(path);
   if(draft.error)return draft;
   tick();
   for(const i of draft.cells)s.lots[i]={id:'road',lv:1,rot:0};
   s.money-=draft.cost;s.roads+=draft.cells.length;
   update();return draft
  }
  function rotate(i){
   const b=s.lots[i];if(!b||i===hall)return '此处不能转向';
   if(!catalog[b.id].footprint){b.rot=(b.rot+1)%4;return ''}
   return build(i,b.id,i,(b.rot+1)%4)
  }
  function rewardRide(i,score){
   const id=s.lots[i]?.id,d=catalog[id];
   if(!d?.reward||!m.active.has(i)||num(score,0,9)<1)return 0;
   const reward=s.rideScores[id]?0:d.reward;
   s.rideScores[id]=Math.max(s.rideScores[id]||0,score);s.money+=reward;
   return reward
  }
  function remove(i){
   const b=s.lots[i];if(!b||i===hall)return '市政厅不可回收';
   if(busy(i))return '请先完成生产并收货';
   tick();s.money+=refund(i);forgetStreet(i);s.civic.last=s.civic.last.map(j=>j===i?-1:j);s.lots[i]=null;delete s.rooms[i];delete s.rides[i];update();return ''
  }
  function refund(i){
   const b=s.lots[i];return Math.floor((catalog[b.id].price+(catalog[b.id].costs||upgrades).slice(1,b.lv).reduce((n,u)=>n+u[0],0))*.8)
  }
  function upgrade(i){
   const b=s.lots[i],u=cost(b);if(!u)return '此建筑无法继续升级';
   if(!m.active.has(i))return '先用道路接通市政厅';
   if(s.money<u[0])return '市政金不足';
   if(lack(u[1]))return '还差 '+lack(u[1]);
   tick();s.money-=u[0];pay(u[1]);b.lv++;if(b.id==='home')s.up++;update();return ''
  }
  function order(g,batch=1,preview=false){
   const r=goods[g];
   if(!r||![1,3].includes(batch))return '订单无效';
   const sites=[...m.active].filter(i=>s.lots[i]?.id===r.site);
   if(!sites.length)return '请建造并接通'+catalog[r.site].name;
   if(!m.ratio)return '先恢复供水和魔力';
   const needs=Object.fromEntries(Object.entries(r.needs).map(([k,n])=>[k,n*batch]));
   if(lack(needs))return '还差 '+lack(needs);
   const now=clock(),pending=[];
   const lines=sites.map(i=>{
    const jobs=s.jobs.filter(j=>j.i===i);
    return {i,n:jobs.length,end:Math.max(now,...jobs.map(j=>j.end))}
   });
   for(let j=0;j<batch;j++){
    const line=lines.filter(l=>l.n<3).sort((a,b)=>a.end-b.end)[0];if(!line)return '每座工坊可排 3 批，请先收货或增建工坊';
    line.n++;line.end+=Math.ceil(r.seconds*1000*(100-partnerBonus(s,1))/100/m.ratio);pending.push({i:line.i,g,end:line.end})
   }
   if(!preview){pay(needs);s.jobs.push(...pending)}return ''
  }
  function collect(){
   const now=clock(),ready=s.jobs.filter(j=>j.end<=now);if(!ready.length)return '暂时没有完工的订单';
   for(const j of ready){const n=goods[j.g].yieldCount;s.inventory[j.g]+=n;s.made[j.g]+=n}
   s.jobs=s.jobs.filter(j=>j.end>now);return ''
  }
  function sell(g){
   if(!s.inventory[g])return '库存不足';
   s.inventory[g]--;s.money+=goods[g].price;return ''
  }
  function tax(){
   tick();if(!s.tax)return '还没有可领取的税款';
   s.collected+=s.tax;s.money+=s.tax;s.tax=0;return ''
  }
  function aid(){
   if(s.money>=100)return '补助仅面向余额不足 100 的城市';
   if(clock()<s.aidAfter)return '请在 '+Math.ceil((s.aidAfter-clock())/1000)+' 秒后再申请';
   s.aidAfter=clock()+60000;s.money=150;return ''
  }
  function rewardCivic(host,rep,coins,trust=1){
   const c=s.civic;
   c.trust[host]+=trust;c.rep+=rep;s.money+=coins;
   update()
  }
  function appoint(host){
   if(!Number.isInteger(host)||host< -1||host>2||host>=0&&s.civic.trust[host]<2)return '信任达到 2 心后可聘任';
   tick();s.civic.partner=host;update();return ''
  }
  function prize(kind){
   const c=s.civic;
   if(c.prizes>=Math.floor(c.rep/30)||!['kit','money','medals'].includes(kind))return '每 30 声望可以选一份谢礼';
   if(kind==='kit'){s.inventory[1]+=5;s.inventory[2]+=5;s.inventory[12]+=3}
   if(kind==='money')s.money+=500;
   if(kind==='medals')s.medals+=3;
   c.prizes++;return ''
  }
  function claim(){
   const task=missions[s.quest];if(!task||!task[2](s,m))return '先完成当前任务';
   s.money+=50+10*s.quest;s.quest++;return ''
  }
  function exchange(finish){
   const e=events[s.event];
   if(finish){
    if(s.inventory[e[3]]<e[4])return '物资不足，去生产页安排制作';
    s.inventory[e[3]]-=e[4];s.money+=e[4]*goods[e[3]].price+45;s.orders++
   }
   const options=events.map((ev,i)=>i).filter(i=>i!==s.event&&catalog[goods[events[i][3]].site].lv<=m.level);
   s.event=options[Math.floor(Math.random()*options.length)];return ''
  }
  return {s,rewardCivic,appoint,prize,namePlace,get m(){return m},refreshServices:update,tick,existing,requirements,build,validate,roadDraft,buildRoads,rotate,rewardRide,unlocked,remove,refund,upgrade,order,orderError:(g,n)=>order(g,n,true),collect,sell,tax,aid,claim,exchange,busy}
 }
 // A fresh, editable reference town. Coordinates are street positions, not
 // building centres, so every stop can also be used as a walking spawn.
 const districts=[
  [16,16,'邮钟广场','市政厅前的东西主街连接车站和商店，留出广场供人流集散。'],
  [10,9,'花园新村','五级住宅与小屋错落排布。公园为周围 3 格提供绿化，学校和诊所服务周围 4 格。'],
  [25,10,'云顶学园','城堡两侧是学院和图书馆，沿林荫路南下便是商业街。'],
  [35,10,'星潮乐园','七个项目分两条街排布，入口面向道路。点摩天轮或过山车即可乘坐。'],
  [25,16,'月光商街','从面包房到魔药店，店铺与车站共用主街。进店可体验制作。'],
  [25,29,'星镜湖畔','从湖边咖啡馆走向木桥，隔水看风车和钟楼。铺路跨过池塘即可架桥。'],
  [10,36,'风麦田园','麦田、磨坊和牧场沿路布局。打开生产页，沿小麦、面粉、面包的顺序加工。'],
  [25,36,'星砂工坊','把矿场和工坊放在南部，避开住宅周围 2 格的噪声影响范围。'],
  [16,45,'南帆港','贸易站和车站分布在港口大道两侧。沿路向南走到尽头可以看海。'],
  [37,36,'沉潮遗迹','从林间小路靠近石门，跟随铭文点亮符文。'],
  [23,4,'万国长街','沿北岸从西向东参观倾斜星塔、皇家时钟塔、星光铁塔、星辉凯旋门和祈星神殿。']
 ];
 // A disposable waterfront scene, independent of player and test saves.
 function quayDistrict(){
  const lots=Array(2304).fill(null),terrain={},put=(x,z,id,rot=0,lv=1)=>lots[z*48+x]={id,rot,lv};
  for(let x=9;x<=23;x++)put(x,16,'road');
  for(let x=11;x<=21;x++)put(x,13,'road');for(let z=14;z<=16;z++)put(11,z,'road');
  ['cafe','mill','baker','home','hall','tram','water','power','home'].forEach((id,j)=>put(12+j,15,id));
  for(let x=10;x<23;x++)for(let z=18;z<24;z++)terrain[z*48+x]='water';
  ['home','home','park','port','garden','home','station'].forEach((id,j)=>put(13+j,17,id,2,j===1?2:1));
  for(let x=12;x<=20;x++)if(x!==16)put(x,14,x===15||x===17?'grove':'home',0,1+x%3);
  return {lots,terrain,minute:720,speed:1,day:34,money:5000,peak:650}
 }
 function referenceCity(now=Date.now()){
  const lots=Array(size).fill(null),terrain={},rooms={},rides={},used=new Set();
  let roads=0,built=0,up=0;
  function put(a,b,id,rot=0,lv=1){
   const i=at(a,b);
   if(id==='road'&&lots[i]?.id==='road')return;
   if(!inside(a,b)||!catalog[id])throw Error('示范城选址无效 '+id+' '+a+','+b);
   for(const j of footprint(i,id,rot)){
    if(j<0||used.has(j)||j===ruinGate)throw Error('示范城地块冲突 '+id+' '+x(j)+','+z(j));
    used.add(j)
   }
   lots[i]={id,lv,rot};
   if(id==='home'){rooms[i]=['花窗','书柜','壁炉'][built%3];built++;up+=lv-1}
   if(id==='road')roads++;
   if(catalog[id].reward)rides[i]={fee:5+5*(a%3),visitors:180+a*11,wear:8+a%19}
  }
  const east=(b,l,r)=>{for(let a=l;a<=r;a++)put(a,b,'road')};
  const south=(a,t,b)=>{for(let j=t;j<=b;j++)put(a,j,'road')};
  // Each frontage faces its street. Digits denote house levels, dots are open spaces.
  function row(a,b,line,rot=0){
   line.split(' ').forEach((token,j)=>{
    if(token==='.')return;
    if(/^[1-5]$/.test(token))put(a+j,b,'home',rot,+token);
    else put(a+j,b,token,rot)
   })
  }
  put(x(hall),z(hall),'hall');
  for(const b of [5,16,31,42])east(b,5,42);
  for(const a of [5,14,20,30,42])south(a,5,42);
  for(const b of [9,13,20,24,28])east(b,5,20);
  for(const b of [10,13])east(b,20,30);
  for(const b of [10,20,24,28])east(b,30,42);
  for(const b of [18,29])east(b,20,30);
  east(36,5,42);east(39,14,30);south(16,42,47);east(45,11,21);
  // West-side residential courts alternate low terraces and taller apartments.
  row(6,4,'wind grove . spring . water grove wind');
  put(4,8,'park',1);row(15,4,'power . wind . spring');
  row(6,6,'1 1 2 park 2 1 1 cafe',2);
  row(6,8,'2 school 3 4 5 park clinic 2');
  row(6,10,'market 1 park 2 3 2 1 tram',2);
  row(6,12,'2 watch 3 clinic 2 grove 3 1');
  row(15,6,'grove 1 2 1 school',2);
  row(15,8,'2 3 park 2 1');
  row(15,10,'cafe baker pond cloth market',2);
  row(15,12,'college library park clinic school');
  row(6,15,'station cafe baker . clock market cloth grove');
  row(15,15,'pond . pond clock station');
  row(6,17,'grove baker 2 3 park 2 2 clinic',2);
  row(15,17,'market . cafe potion park',2);
  row(6,19,'2 3 4 school 3 tram 2 1');
  row(15,19,'1 3 park 2 clinic');
  row(6,21,'1 2 pond 3 hospital 2 park 1',2);
  row(15,21,'2 school 4 3 grove',2);
  row(6,23,'watch 2 1 park 3 2 cafe 1');
  row(15,23,'2 3 tram park 2');
  row(6,25,'2 park 1 3 school 2 clinic 1',2);
  row(15,25,'hospital 2 3 2 grove',2);
  row(6,27,'1 2 3 grove 2 1 park watch');
  row(15,27,'1 school 2 cafe 1');
  row(6,30,'spring . garden . tram . garden spring');
  row(15,30,'water grove . wind spring');
  // North campus, retail frontages and the two-sided lake promenade.
  row(21,4,'grove . sun . clock . sun . grove');
  row(21,6,'garden school . college park library . school garden',2);
  row(21,9,'watch library grove pond castle pond grove college watch');
  row(21,12,'tram cafe . cloth park potion . baker market');
  row(21,15,'market cloth cafe baker clock potion library cafe station');
  row(21,17,'grove . cafe . pond . market . grove',2);
  row(21,19,'spring park . flour . clock . park spring',2);
  row(21,28,'grove spring . cafe . cafe . spring grove');
  // Leave clearance behind the large ride models and at each ticket gate.
  for(const [a,b,id] of [[31,9,'coaster'],[35,9,'ferris'],[39,9,'airship'],
    [31,15,'carousel'],[34,15,'broom'],[37,15,'drop'],[40,15,'lantern']])put(a,b,id);
  row(31,4,'sun . wind . . water . . wind . sun');
  row(31,11,'tram market . park . clock . cafe . grove watch',2);
  row(31,17,'station baker cafe . pond . cloth potion . market park',2);
  row(31,19,'grove . . garden . spring . garden . . grove');
  row(31,21,'1 2 school 3 2 park 1 2 1 clinic park',2);
  row(31,23,'2 grove 3 2 watch 4 2 hospital 3 2 tram');
  row(31,25,'clinic 1 2 park 1 3 2 school 2 park 1',2);
  row(31,27,'park cafe 1 2 3 grove 2 1 market 2 watch');
  row(31,30,'grove . spring . tram . pond . spring . grove');
  // Farms, exports, workshops, and the preserved eastern dig site.
  row(6,32,'farm farm flour garden pasture pasture farm wind',2);
  row(6,35,'farm flour farm farm garden pasture pasture tram');
  row(6,37,'garden farm wind . pasture garden farm flour',2);
  row(6,41,'wind . garden spring . market . water');
  row(15,32,'garden cloth . pasture farm',2);
  row(15,35,'flour farm garden cloth tram');
  row(21,32,'grove . water . sun . water . grove',2);
  row(21,35,'wood mill wood mill forge mine mine forge watch');
  row(21,37,'wood mill . forge mine forge . mill wood',2);
  row(15,38,'market cloth port . water');
  row(21,38,'sun . wind . station . wind . sun');
  row(21,41,'port . port . market . port . water');
  row(15,41,'cafe station market cloth port');
  row(11,44,'grove market port cafe clock . station market port grove watch');
  row(31,35,'watch . . grove . . . . . grove tram');
  row(31,41,'spring . grove . wind . . water . sun grove');
  // A waterfront promenade with an unobstructed entrance to every monument.
  for(let a=9;a<=36;a++)if(lots[at(a,4)]){lots[at(a,4)]=null;used.delete(at(a,4))}
  east(4,9,36);put(9,3,'power');
  for(const [a,id] of [[10,'pisaTower'],[15,'bigBen'],[21,'eiffel'],[27,'triumph'],[32,'temple']])put(a,3,id);
  for(const b of lots)if(b&&supply[b.id])b.lv=3;
  function groundAt(a,b,key){
   const i=at(a,b);
   if(!used.has(i)&&i!==ruinGate)terrain[i]=key
  }
  for(let b=1;b<N-1;b++)for(let a=1;a<N-1;a++){
   const lake=((a-25)/4.21)**2+((b-23.4)/4.36)**2;
   if(lake<.92+.12*Math.sin(a*2+b))groundAt(a,b,'water');
   else if(lake<1.39&&a===25)groundAt(a,b,'plaza');
   if((a<4||a>43||b<4||b>43&&a>25)&&Math.sin(a*.82)+Math.cos(b*1.4)>.88)groundAt(a,b,'hill');
   if(a>=32&&a<=40&&b>=32&&b<=40&&(a-37)**2+(b-35)**2>5&&Math.sin(a+b*2)>.41)groundAt(a,b,'hill');
   if(a>=12&&a<=20&&b>=13&&b<=18||a>=22&&a<=28&&b>=7&&b<=9||
      a>=31&&a<=41&&b>=6&&b<=17||a>=11&&a<=21&&b>=43&&b<=45||
      a>=36&&a<=38&&b>=34&&b<=36)groundAt(a,b,'plaza')
  }
  east(23,21,29);
  // New facilities use spare frontage, preserving the showcase homes and routes.
  for(const id of ['fuel','charge','police','lamp',...civicIds]){
   const i=lots.findIndex((b,i)=>!b&&!used.has(i)&&i!==ruinGate&&!terrain[i]&&near(i).some(n=>lots[n]?.id==='road')&&
    (id!=='fuel'||lots.every((h,k)=>h?.id!=='home'||dist(i,k)>2)));
   if(i>=0&&!lots.some(b=>b?.id===id))put(x(i),z(i),id)
  }
  // Keep rewards and the puzzle playable. Existing job and tax code handles the sample economy.
  const jobs=goods.map((g,index)=>({i:lots.findIndex(b=>b?.id===g.site),g:index,end:now+(index%4)*12000}));
  return {lots,terrain,rooms,rides,jobs,roads,built,up,money:50000,inventory:goods.map(()=>200),
   made:goods.map(()=>50),friends:Array.from({length:8},(_,j)=>({score:3+j%6})),
   minute:580,day:12,tax:1200,collected:3600,orders:30,quest:missions.length,last:now}
 }
 return {civicIds,partnerBonus,addIslet,zoneSize,zoneAt,streetCells,calendar,cost,facility,stages,phase,bridgeProfile,streetRise,quayDistrict,referenceCity,districts,N,size,hall,x,z,at,near,dist,roadLine,testPier,ruinGate,weather,ground,ferrisAxis,coasterFrame,coasterTrain,coasterTrack,coasterProgress,coasterDuration,coasterCues,doors,footprint,legacyLot,catalog,groups,goods,upgrades,capacity,levels,missions,events,routine,create}
})();

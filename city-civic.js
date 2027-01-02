// The city remembers its hosts, project decisions and field notes across years.
// This module reads the live road and service maps instead of storing copies.
window.StarbayCivic=(()=>{
 'use strict';
 const people=[
  {name:'汐禾',job:'海洋学家',work:'星港调度',bonus:'供水与魔力',story:'潮水把木箱送到了不同的码头。能替我排条航线，让每个码头都收到补给吗？',later:'我把潮汐表送去了水厂。晚班的人说，他们终于能轮流去看日落了。'},
  {name:'阿榛',job:'园艺师',work:'街景寻踪',bonus:'新订单耗时',story:'我想给每栋建筑配一株合适的植物。你来猜地方，我去记下那里的阳光。',later:'你找到的那些街角，我都画进了手帐。原来同一种花，在不同的屋檐下会开出不同的颜色。'},
  {name:'绯音',job:'剧团长',work:'巡演筹备',bonus:'基础税收',story:'我们的舞台能装进一辆小车。每次去新的街区，剧本和道具都得跟着换。',later:'第一次巡演只有前排坐满。现在开场前，我得先去借隔壁咖啡馆的椅子。'}
 ];
 const projects=[
  ['让孩子们在窗前看潮汐，也让整座城有更充足的水。','潮间课堂','3 格内有水面','循环水缸',{1:4,2:4},'第一批小螃蟹已经回到浅滩。孩子们给它们画了肖像。','今天水缸里多了一窝虾，值班表都被抢着签完了。'],
  ['我想试着把屋顶连成一条能推着婴儿车散步的绿道。','邻里花园','4 格内有 3 栋已入住的住宅','空中苗圃',{7:6,1:5},'三栋楼的邻居轮流浇水，屋顶还多了个旧藤椅。','新苗长得比栏杆还高，第一批种子已经送到学校。'],
  ['我想把港口的声音编成戏，汽笛、雨声和收摊的铃铛都能入场。','街头首演','4 格内有集市、面包房或咖啡馆','布景首演',{11:3,3:2},'面包店师傅来客串了一幕，谢幕时大家都认出了他。','新幕布拉开时，孩子们还以为自己看见了真正的海。'],
  ['让装满幼苗的飞艇飞过屋顶。先给它找条转运方便的航线吧。','换乘大厅','5 格内有电车站或飞行车站','空运仓库',{12:6,1:8},'旅客下车就能换乘，第一船树苗赶在雨前到站了。','木箱都排好队了，下一班还要带一棵小橘树。'],
  ['今晚我要把星光收进晶石里。观测台需要稳定的魔力。','联机观测','5 格内有 2 座供魔力的设施','晶石校准',{9:6,12:5},'两束光汇合的那一刻，屋顶的风向标变成了蓝色。','镜片里映出一道绿光，守夜人给它起名薄荷河。'],
  ['我想为每一条回家的路点灯。灯塔亮起时，整座城都是舞台。','守夜人接力','5 格内有警察局和魔法路灯','织光灯阵',{11:6,9:8},'巡逻队举起第一盏灯，沿街的窗户一扇接一扇亮了。','灯阵投在水面上，像给整座岛围了一条星星织的围巾。']
 ];
 const scenes={
  home:'窗后住着一家人，楼层越高，能住的邻居越多。',water:'蓝色的圆顶下蓄满清水，街坊拧开水龙头就能找到它。',power:'屋顶的晶石把魔力送到千家万户。',park:'长椅、树荫和散步的小路，都在住宅旁的这块绿地里。',
  wood:'原木从这里出发，还没被锯成木板。',mill:'把两份木材锯成木板，刨花飞得像雪。',mine:'石料从这里装车，常听到叮当的敲击声。',farm:'金黄的麦穗先在这里随风起伏。',market:'贝壳摊前的讨价还价声，从早晨响到傍晚。',cafe:'云朵一样的奶泡，藏在街角的一杯热饮里。',baker:'麦香飘出烤箱，面粉变成了松软的早餐。',
  watch:'这里的守夜人站得很高，能望见远处的街灯。',police:'闪着红蓝灯的巡逻车每天从这里出发。',lamp:'夜晚亮起暖光，守住周围三格道路。',fuel:'带油枪的加注机排在红色雨棚下。',school:'铃声响起，小书包们一起进了校门。',clinic:'白铃门口常有等着看病的邻居。',library:'借来的故事要记得归还，书脊整整齐齐排成行。',
  ferris:'坐进吊舱，慢慢转到最高处看全城。',coaster:'坐好抓稳，列车要从乐园的高坡俯冲了。',port:'星帆往来，远方的货物在码头卸下。',tram:'有轨车停在站台等你上车。',castle:'我想画一座屋顶好像能碰到云朵的城堡。',grove:'一片小小的树林，树梢缀满星灯。',wind:'风推着叶片转，转出的魔力点亮了屋里的灯。',pond:'喷泉把水珠抛向天空，又落回月牙形的池子。',
  tideLab:'汐禾在这里记录涨潮与退潮。',skyGarden:'谁把整座花园搬上了云端？',opera:'绯音的剧团在这里鞠躬谢幕。',airPort:'装着树苗的飞艇在这里降落。',aurora:'透过圆顶下的镜筒，能看到极光。',beaconHall:'整座塔都在为回家的街坊照明。'
 };
 const plays=[
  ['海风吹来的信','木偶的船要下水了，先找木板做船身。',{1:2},'小观众把折好的纸船送到了后台。'],
  ['月光面包房','散场要给小演员准备一顿热乎的夜宵。',{6:2},'最后一个面包分给了帮忙收椅子的门卫。'],
  ['雨后的花铺','舞台上的花圃还缺一层清香。',{7:3},'没开场，大家就闻到了春天的味道。'],
  ['时钟匠的女儿','想做一只立在台中央的落地钟。',{2:4,1:2},'钟摆一响，观众席跟着打起了拍子。'],
  ['夜航','把会发光的石头藏进道具灯里吧。',{9:2},'船灯照亮了第一排孩子的眼睛。'],
  ['裁缝的秘密','给新来的演员缝一件会飞的斗篷。',{11:2},'斗篷一展开，连屋顶的鸽子都看呆了。'],
  ['列车进站','道具师想做一架可以推上台的小火车。',{12:3,1:3},'观众们排起了队，都想坐一回这辆小火车。']
 ];
 const ranks=['新邻居','街坊知己','港湾合伙人','星湾筑梦师','全岛荣誉市长','灯塔守望者'];
 const rank=n=>n<180?ranks[Math.floor(n/30)]:'星湾传奇 · '+(Math.floor(n/30)-5)+' 星';
 function create(model){
  const R=StarbayRules,{s}=model,c=s.civic,ids=R.civicIds,C=R.catalog;
  const open=()=>model.m.level>=4;
  const lit=i=>model.m.active.has(i)&&!s.lots[i]?.end;
  function fits(k,i){
   if(!Number.isInteger(i)||i<0)return false;
   const around=(r,...types)=>[...model.m.active].filter(j=>j!==i&&lit(j)&&R.dist(i,j)<=r&&types.includes(s.lots[j].id));
   switch(k){
    case 0:return Object.keys(s.terrain).some(j=>s.terrain[j]==='water'&&R.dist(i,+j)<=3);
    case 1:return around(4,'home').filter(j=>model.m.details[j]?.people>0).length>=3;
    case 2:return around(4,'market','baker','cafe').length>0;
    case 3:return around(5,'tram','station').length>0;
    case 4:return around(5,'power','wind','sun').length>=2;
    case 5:return !!(around(5,'lamp').length&&around(5,'police').length);
    default:return false
   }
  }
  const enough=needs=>Object.entries(needs).every(([g,n])=>s.inventory[g]>=n);
  function pay(needs){for(const [g,n] of Object.entries(needs))s.inventory[g]-=n}
  function finish(k,path){
   const id=ids[k],d=C[id],i=model.existing(id);
   if(!open()||!d||!lit(i)||c.projects[k]||![1,2].includes(path))return '工程需先建成通路，每座仅可揭幕一次';
   const needs=projects[k][4];
   if(path===1&&!fits(k,i))return '周边条件还未满足';
   if(path===2&&!enough(needs))return '物资不足';
   model.tick();
   if(path===2)pay(needs);
   c.projects[k]=path;c.last[d.host]=i;
   model.rewardCivic(d.host,path===1?24:18,path===1?180:350,2);
   return ''
  }
  function location(n){
   const candidates=new Map();
   for(const i of model.m.active){
    const id=s.lots[i].id;
    if(scenes[id]&&lit(i)&&!candidates.has(id))candidates.set(id,i)
   }
   const keys=[...candidates.keys()].sort();
   const fresh=keys.filter(k=>!c.album.includes(k));
   const pool=fresh.length?fresh:keys;
   return candidates.get(pool[n%pool.length])
  }
  function play(n){
   const list=plays.filter(p=>Object.keys(p[2]).every(k=>model.unlocked(C[R.goods[k].site])));
   return list[n%list.length]
  }
  function work(id,n,i){
   if(!open()||c.jobs[id]!==n||![0,1,2].includes(id))return '委托已更新';
   if(id===1){
    const goal=location(n);
    if(goal==null||!lit(i)||s.lots[i].id!==s.lots[goal].id)return '再看看线索，需要找到已通路的建筑';
    if(!c.album.includes(s.lots[i].id))c.album.push(s.lots[i].id)
   }
   if(id===2){
    const needs=play(n)[2];
    if(!enough(needs))return '物资还未备齐';
    pay(needs)
   }
   model.tick();c.jobs[id]++;
   if(i!=null)c.last[id]=i;
   model.rewardCivic(id,[10,6,8][id],[160,70,125][id]);
   return ''
  }
  // A recurring city-wide show. Only work done since the last show counts.
 function concert(){
  const cycle=c.shows%4,chapter=Math.floor(c.shows/4),needed=Math.min(6,2+Math.floor(c.shows/2));
  const sites=ids.map(id=>model.existing(id)).filter((i,k)=>c.projects[k]&&lit(i));
  const regions=new Set(sites.map(R.zoneAt).filter(i=>s.places.area[i]));
  const paired=sites.filter(i=>fits(ids.indexOf(s.lots[i].id),i)).length;
  const target=Math.min(4,chapter+1),raised=sites.filter(i=>s.lots[i].lv>=Math.min(5,2+chapter)).length;
  const extra=[
   ['灯塔初夜','满足原选址条件的工程',paired,target],
   ['双城星桥','工程分布在不同已命名地区',regions.size,Math.min(4,target+1)],
   ['云端巡游','达到 '+Math.min(5,2+chapter)+' 级的工程',raised,Math.min(5,target+1)],
   ['星湾合奏','全城满意度',model.m.happy,Math.min(95,85+chapter*2)]
  ][cycle];
  const jobs=c.jobs.map((n,i)=>n-c.baseline[i]>0);
  const goals=[['已揭幕且通路的工程',sites.length,needed],extra.slice(1),['本轮合作过的伙伴',jobs.filter(Boolean).length,2]];
  return {title:extra[0],goals,jobs,ready:goals.every(([,value,min])=>value>=min)}
 }
 function celebrate(){
  if(!open()||!concert().ready)return '还有筹备目标未达成';
  model.tick();c.shows++;c.baseline=c.jobs.slice();
  c.rep+=30;s.money+=600;s.medals+=2;c.lights=true;
  return ''
 }
 return {concert,celebrate,open,finish,fits,work,location,play,enough,lit}
 }
 return {create,people,projects,scenes,rank}
})();

window.createCivicPanel=function({model,view,root,foot,button,row,note,modal,actions,apply,reset,toast,buildMode,suggest,inspect,desc,shortages,textCost,streetLabel,markSite}){
 const R=StarbayRules,{s}=model,c=s.civic,C=R.catalog,ids=R.civicIds;
 const {people,projects,scenes,rank}=StarbayCivic,engine=StarbayCivic.create(model);
 const portrait=window.civicPortrait,seal=window.civicSeal;
 const rewards=()=>Math.floor(c.rep/30)-c.prizes;
 const bonus=(i,n=c.trust[i])=>people[i].bonus+(i===1?' −':' +')+(n>=10?25:n>=5?20:15)+'%';
 const place=i=>s.places.area[R.zoneAt(i)]||R.near(i).map(j=>s.places.east[j]||s.places.south[j]).find(Boolean)||streetLabel(i);
 const here=k=>model.existing(ids[k]);
 const zone=i=>'<span class="cvAddress">'+place(i)+'</span>';
 const portraitRow=(i,title,line)=>'<div class="cvMessage cvTone'+i+'">'+portrait(i)+'<div><b>'+title+'</b><p>'+line+'</p></div></div>';
 const available=()=>ids.findIndex((id,k)=>!c.projects[k]&&model.unlocked(C[id]));
 const bound=()=>ids.findIndex((id,k)=>!c.projects[k]&&engine.lit(here(k)));
 const track=()=>rewards()?'有 '+rewards()+' 份共建谢礼':bound()>=0?C[ids[bound()]].name+'待揭幕':available()>=0?'可建 · '+C[ids[available()]].name:'街坊邀约 · '+c.rep+' 声望';
 const tabs=tab=>'<div class="cvTabs">'+['伙伴委托','共建工程','荣誉手帐'].map((name,k)=>button('civic:'+k,name+(k===2&&rewards()?' •':''),tab===k?'active':'')).join('')+'</div>';
 const back=(i=0)=>button('civic:'+i,['‹ 伙伴委托','‹ 共建工程','‹ 荣誉手帐'][i]);
 function banner(){
  const next=30-c.rep%30;
  return '<div class="cvBanner"><div><small>星湾声望　'+c.rep+'</small><b>'+rank(c.rep)+'</b><div class="cvMeter"><i style="width:'+c.rep%30/30*100+'%"></i></div><small>再获 '+next+' 声望，解锁下一份谢礼</small></div>'+
   button('civic:2',rewards()?'领谢礼 ×'+rewards():'图鉴 '+c.projects.filter(Boolean).length+' / 6',rewards()?'cvReady':'')+'</div>'
 }
 function office(tab=0){
  if(!engine.open())tab=1;
  let html=banner();
  if(tab===0){
   html+=note('选一位伙伴开始合作。每次完成委托增加 1 心，2 心后可聘为顾问。');
   html+=people.map((p,i)=>button('cvFriend:'+i,portrait(i)+'<div><b>'+p.name+' <small>'+p.job+'</small></b><span>'+p.work+' · +'+[10,6,8][i]+' 声望</span></div><strong>'+(c.partner===i?'任职中':c.trust[i]>=2?'可聘任':'♥ '+c.trust[i]+'/2')+' ›</strong>','cvFriend cvTone'+i)).join('');
   const concert=engine.concert();
   html+=row(button('cvConcert','全城亮灯夜 · '+(concert.ready?'可以开幕':concert.title)+' ›',concert.ready?'main':''));
   const k=bound()>=0?bound():available();
   html+=k>=0?row(button('cvPlan:'+k,(here(k)<0?'可建 · ':engine.lit(here(k))?'待揭幕 · ':'待通路 · ')+C[ids[k]].name+' ›','main')):note(c.partner<0?'尚未聘任顾问。与同一位伙伴合作两次即可聘任。':'现任顾问 · '+people[c.partner].name+'　'+bonus(c.partner))
  }else if(tab===1){
   html+=note(engine.open()?'达到市长等级或累计声望即可建造。每座限建一次，可升至 5 级。':'市长 Lv.4（历史人口 160 人）开启伙伴委托。你可以先看看六座新建筑。');
   const art=view.thumbnails();
   html+='<div class="cvBlueprints">'+ids.map((id,k)=>{
    const d=C[id],i=here(k),tag=i>=0?(engine.lit(i)?c.projects[k]?'已揭幕 · Lv.'+s.lots[i].lv:'待揭幕':'待通路'):model.unlocked(d)?'可建 · '+d.price+' 金':'Lv.'+d.lv+' 或 '+d.rep+' 声望';
    return button('cvPlan:'+k,(art[id]?'<img alt="" src="'+art[id]+'">':seal(k))+'<b>'+d.name+'</b><small>'+tag+'</small>','cvPlan'+(model.unlocked(d)?' ready':''))
   }).join('')+'</div>'
  }else{
   html+='<div class="cvPrizes"><b>'+(rewards()?'可选 '+rewards()+' 份谢礼':'每 30 声望可选一份谢礼')+'</b>'+note('声望永久累计。工料箱含木板 5、石料 5、精炼金属 3。徽章可用于星湾历换装。')+
    row(...[['kit','工料箱'],['money','500 金'],['medals','3 枚徽章']].map(([k,label])=>button('cvPrize:'+k,label,'main',!rewards())))+'</div>'+
    '<h3>揭幕纪念章 · '+c.projects.filter(Boolean).length+' / 6</h3><div class="cvSeals">'+ids.map((id,k)=>button('cvPlan:'+k,seal(k)+C[id].name,c.projects[k]?'earned':'')).join('')+'</div>'+
    '<h3>街景手帐 · '+c.album.length+' / '+Object.keys(scenes).length+'</h3>'+note(c.album.length?c.album.map(id=>C[id].name).join('、'):'跟阿榛去找建筑，第一次找到就会收录。')+row(button('cvFriend:1','去寻踪'))
  }
  modal('civic','星湾共建季',html,false,engine.open()?tabs(tab):'')
 }
 function concertPanel(){
  const {goals,jobs,title,ready}=engine.concert();
  const list=goals.map(([label,n,target])=>'<div class="cvTarget"><span>'+label+'</span><b>'+(n>=target?'✓ ':'')+n+' / '+target+'</b></div>').join('');
  const toggles=c.shows?row(button('cvLights',c.lights?'收起彩旗与烟花':'恢复彩旗与烟花'),button('cvSee','看烟花')):'';
  const tips=['选工程卡查看周边要求。已交物资揭幕的建筑也能靠搬迁达标。','可在「市长任务 → 地名地图」取名，工程可免费搬迁。','点工程建筑，用市政金和材料升级。','公园、诊所与学校靠近住宅，工坊远离住宅。'][c.shows%4];
  modal('cvConcert','全城亮灯夜','<div class="cvPoster">'+seal(c.shows%6)+'<div>第 '+(c.shows+1)+' 场<b>'+title+'</b>30 声望 · 600 金 · 2 枚徽章</div></div>'+
   '<div class="cvBox">'+list+note(tips)+row(button('civic:1','查看工程'),button('cvStartShow','举办庆典','main',!ready))+'</div>'+
   note('每场任选两位伙伴各完成一次委托。筹备不限时，办完换主题。')+
   row(...people.map((p,i)=>button('cvFriend:'+i,(jobs[i]?'✓ ':'')+p.name)))+
   (c.shows?note('已举办 '+c.shows+' 场。入夜后市政厅上空会燃放烟花，减少动态效果模式下保留街道彩旗。'):'')+toggles+row(back()))
 }
 function friend(i){
  if(!engine.open())return office();
  const p=people[i],heart=c.trust[i],n=c.jobs[i],active=c.partner===i;
  const links=ids.map((_,j)=>j).filter(j=>C[ids[j]].host===i&&c.projects[j]&&here(j)>=0);
  const k=links.find(j=>here(j)===c.last[i])??links[(n+s.day)%links.length]??-1;
  const reunion=k>=0?'在'+zone(here(k))+'的'+C[ids[k]].name+'，'+projects[k][4+c.projects[k]]:heart>=2?p.later:p.story;
  const play=engine.play(n);
  const task=[
   ['星港调度 · 第 '+(n+1)+' 航','按顺序配送三批货物，再回到灯塔。每一航都有新的海图。','出航调度'],
   ['街景寻踪 · 第 '+(n+1)+' 页','根据我的线索，点选城里的一栋建筑。找不到可以让我带路。','去街上找'],
   ['巡演筹备 · '+play[0],play[1]+'<br>需要 '+textCost(play[2]),'交付物资']
  ][i];
  const host=model.civicHosts?.find(a=>a.id===i);
  let body=portraitRow(i,p.name+' · '+p.job,reunion)+
   '<div class="cvBox"><b>'+task[0]+'</b>'+note(task[1])+(i===2?shortages(play[2]):'')+
   note('完成可得 '+[10,6,8][i]+' 声望、'+[160,70,125][i]+' 市政金和 1 心')+
   row(button('cvJob:'+i,task[2],'main',i===2&&!engine.enough(play[2])))+'</div>'+
   '<div class="cvBox"><b>信任 ♥ '+heart+'　'+(active?'现任顾问':'顾问专长')+'</b>'+note(bonus(i)+' · 2 / 5 / 10 心提升至 15% / 20% / 25%。一次可聘一人，随时免费更换。'+(c.partner===0?'汐禾离任后，供水和魔力将恢复原值。':''))+
   row(button('cvHire:'+(active?-1:i),active?'卸任':heart<2?'还差 '+(2-heart)+' 心':c.partner<0?'聘任顾问':'换任顾问','',heart<2),host?button('cvVisit:'+i,'去见'+p.name):'')+'</div>'+
   row(back(),...ids.map((id,k)=>C[id].host===i?button('cvPlan:'+k,C[id].name):''));
  modal('cvFriend',p.name+'的来信',body)
 }
 function plan(k){
  const id=ids[k],d=C[id],i=here(k),host=d.host,p=projects[k],done=c.projects[k],ok=model.unlocked(d);
  const lead=done?p[4+done]:p[0];
  let html=portraitRow(host,people[host].name+' · '+people[host].job,lead)+
   '<div class="cvSite">'+seal(k)+'<div><b>'+d.name+(i>=0?' · Lv.'+s.lots[i].lv:'')+'</b>'+note(desc(i<0?d:R.facility(s.lots[i]))+(id==='beaconHall'?'<br>有电时照亮周围 '+(i<0?4:R.facility(s.lots[i]).radius)+' 格道路':'')+'<br>'+(i<0?'建造 '+d.price+' 金 · 持有 '+s.money+' 金':place(i)+' · '+(engine.lit(i)?'已通路':'尚未通路')))+'</div></div>';
  if(i<0){
   html+=note(ok?'推荐位置优先满足周边条件，也可选择其他地块。':'市长 Lv.'+d.lv+'（'+R.levels[d.lv-1]+' 人）或累计 '+d.rep+' 声望即可建造。')+
    row(button('cvBuild:'+k,ok?s.money>=d.price?'选址建造':'市政金不足':'尚未解锁','main',!ok||s.money<d.price),button('museum:'+id,'3D 预览'))
  }else{
   html+=row(button('locate:'+i,'查看建筑'),!engine.lit(i)?button('road','去铺路','main'):'')
  }
  if(!done){
   html+=note('任选一种方案揭幕，获得专属纪念章和 2 心。每座工程仅可揭幕一次。');
   for(const path of [1,2]){
    const local=path===1,ready=local?engine.fits(k,i):engine.enough(p[4]);
    html+='<div class="cvBox"><b>'+p[local?1:3]+'</b>'+note((local?p[2]+' · 不耗物资':'交付 '+textCost(p[4]))+'<br>'+(local?'奖励 24 声望、180 金':'奖励 18 声望、350 金'))+
     (i>=0&&!local?shortages(p[4]):'')+(i>=0?row(button('cvFinish:'+k+'-'+path,!engine.lit(i)?'等待通路':ready?'按此方案揭幕':local?'周边条件未达成':'等待物资','main',!ready||!engine.lit(i))):'')+'</div>'
   }
  }else html+=note('已揭幕 · '+p[done===1?1:3]+'。纪念章永久保留。');
  modal('cvPlan',d.name,html+row(back(1),engine.open()?button('cvFriend:'+host,'找'+people[host].name):''))
 }
 let search=null;
 function find(){
  const n=c.jobs[1],i=engine.location(n);
  if(i==null)return toast('先在路边建一栋住宅并连通市政厅');
  reset();search={n,i};root.classList.add('cvSearching');
  foot.innerHTML='<section class="bayPlan cvHunt"><b>阿榛的街景手帐</b>'+note(scenes[s.lots[i].id])+row(button('cvQuit','返回'),button('cvHint','带我去','main'))+'</section>'
 }
 function choose(i){
  if(!search)return false;
  const {n}=search;
  if(!apply(()=>engine.work(1,n,i)))return true;
  const id=s.lots[i].id;
  reset();result(1,'在'+zone(i)+'找到了'+C[id].name+'。手帐里已有 '+c.album.length+' 种街景。');
  return true
 }
 function result(i,line,k=-1){
  const project=k>=0,local=project&&c.projects[k]===1;
  const prize=project?(local?'24 声望 · 180 金':'18 声望 · 350 金')+' · ♥ +2':[10,6,8][i]+' 声望 · '+[160,70,125][i]+' 金 · ♥ +1';
  const gained=project?(local?24:18):[10,6,8][i];
  const unlocked=ids.filter(id=>C[id].rep>c.rep-gained&&C[id].rep<=c.rep&&model.m.level<C[id].lv);
  const gift=unlocked.map(id=>'已解锁 '+C[id].name).join('、');
  modal('cvWin',project?'揭幕典礼':'合作完成','<div class="cvWin">'+(project?seal(k):portrait(i))+'<h3>'+(project?C[ids[k]].name+' · 纪念章入册':people[i].name+'的回信')+'</h3>'+note(line)+'<b>'+prize+'</b>'+note(gift||'累计声望 '+c.rep+' · '+rank(c.rep))+'</div>'+
   row(button('civic:1','共建工程'),button('cvFriend:'+i,'找'+people[i].name,'main'),rewards()?button('civic:2','领谢礼','main'):''))
 }
 function work(i){
  if(!engine.open())return;
  const n=c.jobs[i];
  if(i===1)return find();
  if(i===2){
   const text=engine.play(n)[3];
   if(apply(()=>engine.work(i,n)))result(i,text);
   return
  }
  StarbayDispatch.open({seed:n+1,modal,button,actions,back:()=>friend(0),win(){
   if(apply(()=>engine.work(0,n)))result(0,['木箱全都干干燥燥。今晚海风很大，幸好有你领航。','物资赶在退潮前到了，码头的小灯已经亮起。','灯塔发回两道闪光。那是岛上孩子们说谢谢的方式。'][n%3])
  }})
 }
 function refresh(){
  const hosts=model.civicHosts=[];
  if(!engine.open())return;
  const taken=new Set();
  for(let i=0;i<3;i++){
   const built=ids.filter(id=>C[id].host===i).map(id=>model.existing(id)).filter(engine.lit);
   const fallback=[['port','water','power'],['park','garden','wood'],['cafe','market','mill']][i];
   if(built.includes(c.last[i]))built.sort((a,b)=>Number(b===c.last[i])-Number(a===c.last[i]));
   const venues=[...built,...fallback.map(id=>model.existing(id)),R.hall].filter(engine.lit);
   for(const lot of venues){
    const cell=R.near(lot).find(j=>model.m.net.has(j)&&j!==R.hall&&!taken.has(j));
    if(cell==null)continue;
    taken.add(cell);hosts.push({id:i,cell,lot});break
   }
  }
 }
 Object.assign(actions,{
  cvConcert:concertPanel,
  cvStartShow:()=>{if(apply(engine.celebrate,true)){actions.cvSee();toast('庆典开幕 · 声望 +30，市政金 +600，徽章 +2')}},
  cvSee:()=>{reset();if(!c.lights)apply(()=>{c.lights=true},true);if(!s.night)actions.night();view.focus(-1);view.adjust(.7,0)},
  cvLights:()=>{apply(()=>{c.lights=!c.lights},true);concertPanel()},
  civic:t=>office(+t||0),cvFriend:i=>friend(+i),cvPlan:k=>plan(+k),cvJob:i=>work(+i),
  cvPrize:k=>{if(apply(()=>model.prize(k))){office(2);toast('谢礼已收入市长档案')}},
  cvHire:i=>{const prev=c.partner;if(apply(()=>model.appoint(+i),true))friend(+i<0?prev:+i)},
  cvBuild:k=>{buildMode(ids[k]);suggest()},
  cvVisit:i=>{const a=model.civicHosts.find(h=>h.id===+i);if(a){reset();markSite(a.cell);toast(people[i].name+'在'+place(a.lot)+'等你')}},
  cvQuit:()=>{reset();friend(1)},
  cvHint:()=>{if(search){markSite(search.i);foot.querySelector('.cvHunt .bayNote').textContent='点选箭头标记的'+C[s.lots[search.i].id].name}},
  cvFinish:arg=>{
   const [k,path]=arg.split('-').map(Number);
   if(apply(()=>engine.finish(k,path),true))result(C[ids[k]].host,projects[k][4+path],k)
  }
 });
 return {office,plan,refresh,track,choose,clear(){search=null;root.classList.remove('cvSearching')},get searching(){return !!search},engine,rewards,bound}
};

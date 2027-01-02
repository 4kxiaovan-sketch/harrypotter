(()=>{
 'use strict';
 const html=()=>'<section id="bay" role="dialog" aria-label="星湾岛 · 魔法市长" tabindex="-1">'+
  '<div class="bayField" aria-label="星湾岛城市地图"></div><div class="bayHead"></div><div class="bayRail"></div>'+
  '<div class="bayStick" aria-hidden="true" hidden><i></i></div><div class="bayWeather" aria-hidden="true"></div><button class="bayIncident" data-bay="safety" hidden aria-label="查看街道事件">!</button><div class="baySigns"></div><div class="bayBubbles"></div><div class="bayTargets"></div><canvas class="bayMini" width="88" height="88" role="img" aria-label="居民位置小地图" hidden></canvas><div class="bayTip" role="status"></div><div class="bayFoot"></div><div class="baySheet" hidden></div></section>';
 function start({S,save,sfx,close,toast,icon,courierLook,mount,testMode,arcadePreview=false,showTools=false,showcase=false,quay=false}){
  const R=StarbayRules,{catalog:C,goods:G,groups,missions,events,capacity,levels,near,x,z}=R;
  const params=new URLSearchParams(location.search),dev=testMode??(params.get('starbayDev')==='1');
  const testKey='mistbell.starbay.dev.v1';
  const demoCity=dev&&showcase;
  let raw=S.city;
  if(arcadePreview&&!raw){
   raw=R.referenceCity();
   for(const lot of raw.lots)if(BayPuzzles.ids.includes(lot?.id))lot.lv=5
  }
  if(quay)raw=R.quayDistrict();
  else if(demoCity)raw=R.referenceCity();
  else if(dev)try{raw=JSON.parse(localStorage.getItem(testKey))??raw}catch{}
  const model=R.create(raw,Date.now,{maxLevel:dev}),s=model.s;
  if(!quay&&!demoCity&&!arcadePreview)R.addIslet(model);
  const guard=model.guard=createBaySafety(model,raw?.security),security=guard.state;
  let draftBeat=null;
  model.arcadePreview=arcadePreview;
  model.mayorName=S.profile?.name||'绵绵';
  if(demoCity||quay)save=()=>{};
  else if(dev)save=()=>{try{localStorage.setItem(testKey,JSON.stringify(s))}catch{}};
  else S.city=s;
  const root=document.querySelector('#bay'),$=sel=>root.querySelector(sel);
  const sheet=$('.baySheet'),head=$('.bayHead'),foot=$('.bayFoot'),rail=$('.bayRail'),tip=$('.bayTip');
  let first=false,exploring=false,nearWalker=null,paused=false,nearRide=-1,dialogCycle=0,conversation=null,returnFocus=-1;
  let terrainTool='',train=null,deck=null;
  let watching=-1,tool='',src=-1,focus=-1,rot=0,overlay='',page='',category=0,message='',timer,closed=false;
  const view=createStarbayView(model,$('.bayField'),select,i=>{if(!draftBeat&&!civic.searching&&!play.active&&i>=0&&s.lots[i]&&i!==R.hall)relocate(i)},courierLook,{
   quickHome:()=>tool==='home'&&src<0&&!page,
   enabled:()=>tool==='road'&&src<0&&!page&&!train,
   preview(path){
    const draft=model.roadDraft(path);
    const info=foot.querySelector('.bayRoadInfo'),bridges=draft.cells.filter(i=>s.terrain[i]==='water').length;
    if(info)info.textContent=draft.error||'松开鼠标铺设 '+draft.cells.length+' 格'+(bridges?'（含 '+bridges+' 格桥）':'')+' · '+draft.cost+' 市政金';
    return draft
   },
   finish(path){
    if(!path){preview();return}
    const result=model.buildRoads(path);
    focus=-1;
    if(result.error){toast(result.error);preview();return}
    view.rebuild();save();hud();sfx('good');preview();
    const info=foot.querySelector('.bayRoadInfo');
    if(info)info.textContent='已铺设 '+result.cells.length+' 格，可继续拖动。'
   }
  });
  const button=(key,label,cls='',disabled=false,aria='')=>'<button type="button" data-bay="'+key+'" class="'+cls+'"'+(aria?' aria-label="'+aria+'"':'')+(disabled?' disabled':'')+'>'+label+'</button>';
  const row=(...a)=>'<div class="bayRow">'+a.join('')+'</div>';
  const note=t=>'<p class="bayNote">'+t+'</p>';
  const card=(title,body,extra='')=>'<article class="bayCard"><b>'+title+'</b>'+note(body)+extra+'</article>';
  const textCost=needs=>Object.entries(needs).map(([k,n])=>G[k].name+' ×'+n).join('、')||'无需原料';
  const qty=k=>s.inventory[k],cash=()=>s.money.toLocaleString('zh-CN');
  const activeTask=()=>missions[s.quest],done=()=>activeTask()?.[2](s,model.m);
  const ready=()=>s.jobs.filter(j=>j.end<=Date.now()).length;
  const stamp=(k,v)=>'<span><small>'+k+'</small><b>'+String(v).replace('/','<wbr>/')+'</b></span>';
  const desc=d=>[
   d.id==='home'?'入住 10 人 · 最高 5 级':'',d.id==='road'?'与市政厅连成路网':'',
   d.energy?'供魔力 +'+d.energy:'',d.water?'供水 +'+d.water:'',
   d.income?'商业 +'+d.income+'/分':'',d.green?'绿化 +'+d.green+' · 3 格':'',
   d.noise?'噪声 −'+d.noise+' · 2 格':'',d.care?'医疗 +'+d.care:'',d.study?'教育 +'+d.study:'',
   d.id==='charge'?'用电 1':'',d.id==='lamp'?'照亮 3 格内街道':d.id==='police'?'增加车巡 · 用电 1':'',
   d.ride?'通勤 +'+d.ride:'',d.safety?'治安 +'+d.safety:'',
   d.footprint?d.footprint.join(' × ')+(d.population?' 格 · 门票 +'+d.tickets+'/分':' 格 · 可游玩'):'',
   ...G.filter(g=>g.site===d.id).map(g=>'生产'+g.name)
  ].filter(Boolean).join(' · ');
  const actions={};
  let guideTaps=0,lastGuideTap=-Infinity;
  const life=StarbayLife.create({model,view,dev,actions,button,row,note,card,modal,toast,save,refresh:hud,
   chooseGround(key,label){
    reset();terrainTool=key;
    foot.innerHTML='<section class="bayPlan"><b>'+label+'</b>'+note('点空地施工')+row(button('cancel','完成'))+'</section>'
   },
   travel(path){
    dismiss();clearMove();train={path,t:0};
    root.classList.add('bayPlaying');
    foot.innerHTML='<section class="bayPlan"><b>星湾电车</b>'+row(button('stopTransit','到站下车','main'))+'</section>';
    hint()
   },
   visitRuin(i){explore(R.at(x(i),z(i)+1));if(exploring)actions.ruin()},
   showRuin(open,progress){root.classList.add('bayRuin');view.ruinRoom(open,progress)}
  });
  let fitting=false;
  const joined=new Set(view.actors.filter(a=>s.friends[a.id].joined).map(a=>a.id));
  const yearbook=createBayCalendar({model,view,actions,button,row,note,card,modal,toast,save,hud,shortages,textCost,clockLabel,life,
   watch(look){
    const a=view.actors.find(a=>a.from>=0);if(!a)return toast('先接通市政厅旁的道路');
    reset();watch(a.id);view.tryOn(look);fitting=true;root.classList.add('bayFitting');watchPanel()
   }
  });
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const arcade=createBayArcade({model,root,button,row,note,modal,actions,sfx,save,hud,view,motion});
  const play=StarbayPlay.create({model,view,foot,button,row,targets:$('.bayTargets'),done(type,score,reward,index,demo){
   save();hud();endRide();
   const max=type==='broom'?5:3;
   modal('rideResult',C[type].name,note('得分 '+score+' / '+max+(reward?' · 初次体验奖励 '+reward+' 市政金':''))+
    note(demo?'试乘成绩单':('最好成绩 '+(s.rideScores[type]||0)+' / '+max))+row(button(demo?'demo:'+demo:'ride:'+index,'再玩一次','main'),button('dismiss','返回')))
  }});
  const emblems=['star','book','mail','sun','leaf','moon','key','bag'];
  const badge=id=>'<i class="bayBadge" data-cast="'+id+'" aria-hidden="true">'+icon(emblems[id])+'</i>';
  const bubbles=$('.bayBubbles'),speech=view.actors.map(a=>{
   const el=document.createElement('button');el.type='button';el.className='baySpeech';el.hidden=true;
   el.dataset.bay='speak:'+a.id;el.innerHTML=badge(a.id)+'<span></span>';bubbles.append(el);return el
  });
  function endRide(){
   play.stop();view.demoRide(null);root.classList.remove('bayPlaying');
   if(exploring){explorePanel();updateExplore();return}
   if(watching>=0){setPause(first&&paused);watchPanel()}
   else if(returnFocus>=0&&s.lots[returnFocus])inspect(returnFocus);
   else dock()
  }
  function startRide(i){
   if(s.rides[i]?.wear>=100)return toast('设施磨损过高，请在乐园经营中维护');
   if(!model.m.active.has(i))return toast('先把设施入口接通市政厅');
   returnFocus=watching<0?i:-1;
   if(!play.start(i,motion.matches))return;
   clearMove();root.classList.add('bayPlaying');dismiss();view.mark(-1,false);setPause(true);hint()
  }
  function demoRide(type){
   if(!dev||!C[type]?.reward)return;
   reset();view.demoRide(type);
   if(!play.start(-1,motion.matches,type)){view.demoRide(null);return}
   returnFocus=-1;root.classList.add('bayPlaying');hint()
  }
  function setPause(value){view.pause(value)}
  const factories=new Set(G.map(g=>g.site));
  let notices=new Map();
  function refreshNotices(){
   const pending=new Map(),now=Date.now();
   for(const j of s.jobs)pending.set(j.i,!!pending.get(j.i)||j.end<=now);
   const wanted=new Map();
   s.lots.forEach((lot,i)=>{
    if(!lot)return;
    const d=C[lot.id];
    if(!d.reward&&!factories.has(lot.id))return;
    if(pending.get(i))wanted.set(i,['可收货','work','ready']);
    else if(!model.m.active.has(i))wanted.set(i,['未通路','locate:'+i,'warn']);
    else if(s.rides[i]?.wear>=100)wanted.set(i,['需维护','parkOffice','warn']);
    else if(pending.has(i))wanted.set(i,['生产中','work','busy']);
    else if(d.reward&&!s.rideScores[lot.id])wanted.set(i,['首玩 +'+d.reward,'ride:'+i,'play'])
   });
   for(const [i,el] of notices)if(!wanted.has(i))el.remove();
   const priority={warn:0,ready:1,play:2,busy:3};
   const sorted=[...wanted].sort((a,b)=>priority[a[1][2]]-priority[b[1][2]]);
   const next=new Map();
   for(const [i,[label,action,kind]] of sorted){
    let el=notices.get(i);
    if(!el){
     el=document.createElement('button');el.type='button';el.hidden=true;
     bubbles.append(el)
    }
    const name=C[s.lots[i].id].name+' · '+label;
    next.set(i,el);
    if(el.getAttribute('aria-label')===name)continue;
    el.className='bayNotice '+kind;el.dataset.bay=action;el.textContent=label;el.setAttribute('aria-label',name)
   }
   notices=next
  }
  function updateBubbles(now){
   const group=Math.floor(now/5800),shown=[];
   const hide=civic.searching||play.active||train||exploring||watching>=0||page||tool||focus>=0||deck||terrainTool||overlay||lens;
   const w=root.clientWidth,h=root.clientHeight;
   for(const [id,el] of hostChips.entries()){
    const pos=!hide&&view.hostScreen(id);
    if(!pos){el.hidden=true;continue}
    const [a,b]=pos;
    el.hidden=a<42||a>w-78||b<177||b>h-115||shown.some(([u,v])=>Math.abs(u-a)<82&&Math.abs(v-b)<39);
    if(!el.hidden){
     el.style.transform='translate('+Math.round(a)+'px,'+Math.round(b)+'px) translate(-50%,-100%)';
     shown.push([a,b])
    }
   }
   for(const [i,el] of notices){
    if(hide){el.hidden=true;continue}
    const [u,v]=view.roof(i);
    if(u<36||u>w-58||v<132||v>h-110||shown.some(([x,y])=>Math.abs(x-u)<74&&Math.abs(y-v)<36)){
     el.hidden=true;continue
    }
    el.style.transform='translate('+Math.round(u)+'px,'+Math.round(v)+'px) translate(-50%,-100%)';
    el.hidden=false;shown.push([u,v])
   }
   for(const a of view.actors){
    const el=speech[a.id];
    const atSlot=(a.id-group%view.actors.length+view.actors.length)%view.actors.length;
    if(hide||first||a.from<0||atSlot>1||now%5800<620){el.hidden=true;continue}
    const [u,v,depth]=view.actorScreen(a);
    if(depth>1||u<80||u>root.clientWidth-112||v<130||v>root.clientHeight-124||
       visibleSigns.some(([x,y,r])=>Math.abs(x-u)<92+r&&y>v-85&&y<v+12)||
       shown.some(([x,y])=>Math.abs(x-u)<174&&Math.abs(y-v)<64)){el.hidden=true;continue}
    const opinion=StarbayPlay.reaction(model,a,group+a.id);
    if(!opinion){el.hidden=true;continue}
    el.opinion=opinion;
    if(el.lastChild.textContent!==opinion.line){
     el.lastChild.textContent=opinion.line;
     el.setAttribute('aria-label',a.name+'：'+opinion.line)
    }
    el.style.transform='translate('+Math.round(u)+'px,'+Math.round(v)+'px) translate(-45%,-95%)';
    el.hidden=false;shown.push([u,v])
   }
  }
  function msg(t){clearTimeout(timer);message=t;hint();timer=setTimeout(()=>{message='';hint()},2900)}
  function hint(){
   const m=model.m;
   tip.textContent=message||(draftBeat?'':overlay==='safety'?'治安 · 绿优 黄中 红弱 蓝色为巡逻站点':tool?'':overlay==='roads'?'路网 · 绿色已连通，红色未连通':overlay==='mood'?'住宅 · 绿色满意，黄色一般，红色待改善':overlay==='zone'?'服务范围 · 高亮地块受到影响':m.ratio<1?'水或魔力不足，点顶部查看财政':!exploring&&s.quest===0&&!done()?'拖动探索小岛，点左上任务开始建设':'');
   tip.hidden=play.active||!!train||exploring||watching>=0||focus>=0||!tip.textContent
  }
  function hud(){
   civic.refresh();
   guard.refresh();
   refreshNotices();
   root.dataset.weather=s.weather;root.dataset.night=String(s.night);root.classList.toggle('bayFestival',!!R.calendar.party(s));
   const arrived=view.actors.filter(a=>s.friends[a.id].joined);
   const newcomers=arrived.filter(a=>!joined.has(a.id));
   if(newcomers.length){
    newcomers.forEach(a=>joined.add(a.id));
    toast(newcomers.map(a=>a.name).join('、')+'已抵达 · 点街坊读来信')
   }
   const friend=$('.bayBond');
   if(friend){
    const id=+friend.dataset.friend;
    friend.innerHTML=bond(id);
    if(s.friends[id].score>=6&&!$('.bayReplies [data-bay=friendStory]'))
     $('.bayReplies').insertAdjacentHTML('afterbegin',button('friendStory','听遗迹故事'))
   }
   const m=model.m,t=activeTask(),next=levels[m.level];
   const progress=next?'人口达 '+next+' 升级 · 还差 '+(next-m.pop)+' 人':'已达最高等级';
   const subtitle=quay?'海湾街区 · 临时参观':arcadePreview?'星湾岛 · 试玩存档':demoCity?'潮汐港 · 示范城':dev?'测试存档 · '+progress:progress;
   head.innerHTML='<div class="bayTop">'+(quay?button('returnQuay','‹ 返回','bayBack'):demoCity?button('leaveShowcase','‹ <span>退出参观</span>','bayBack',false,'退出参观'):button('exit','‹ <span>航线图</span>','bayBack',false,'返回海岛航线'))+
    '<div class="bayValues'+(m.ratio<1?' low':'')+'">'+
    button('finance',stamp('市政金',cash()),'bayCash')+
    '<div class="bayResidents">'+button('finance','人口 <b>'+m.pop+'</b>')+
    button('safety','治安 <b>'+guard.score+'</b>'+(security.call?'<i>!</i>':''),'bayShield',false,'城市安全中心')+'</div>'+
    button('finance',stamp('满意度',m.happy+'%')+stamp('魔力',m.powerNeed+'/'+m.energy)+stamp('用水',m.waterNeed+'/'+m.water),'bayUtilities')+'</div></div>'+
    '<div class="baySub">'+button(arcadePreview?'previewHub':demoCity?'cityTour':'tasks','<i><em>市长</em>Lv.'+m.level+'</i><span><small>'+subtitle+'</small><b>'+(arcadePreview?'小游戏中心 ›':demoCity?'全岛导览 ›':t?(done()?'领取奖励 · ':'')+t[0]:civic.track())+'</b></span>','bayTask'+(done()?' ready':''))+
    button('people','街坊','bayOrb bayPeople'+(arrived.some(a=>!s.friends[a.id].read)?' mail':''),false,'查看街坊行踪')+button('night',icon(s.night?'moon':'sun'),'bayOrb',false,'切换昼夜')+'</div><div class="cvBar">'+button('calendar',yearbook.label(),'bayTime',false,'打开星湾历')+
    (civic.engine.open()?button('civic','共建季'+(civic.rewards()||civic.bound()>=0?' •':''),'cvLaunch'+(civic.rewards()||civic.bound()>=0?' ready':'')):'')+'</div>';
   rail.innerHTML=[['zin','＋','放大'],['zout','−','缩小'],['turn','↻','旋转视角'],['center','⌖','回到市中心'],['layers',icon('map'),'切换图层'],['overview','▣','全岛总览'],['cinema','▶','城市漫游，轻点画面退出']].map(([a,b,c])=>button(a,b,'bayOrb',false,c)).join('');
   hint()
  }
  function dock(){
   if(civic.searching||draftBeat||deck||watching>=0||exploring||play.active||train||terrainTool)return;
   const n=ready();
   foot.innerHTML=(n?button('quickCollect',icon('bag')+'收取 '+n+' 批','bayHarvest'):'')+'<nav>'+[['road','road','铺路'],['catalog','home','建造'],['work','gear','生产'],['stock','bag','仓库'],['orders','mail','委托'],['finance','coin','财政']].map(([a,k,t])=>{
    const svg=k==='road'?'<svg viewBox="0 0 48 48" class="ico"><path fill="#a18f7d" stroke="#654934" stroke-width="2.5" d="M15 5H33L45 43H3Z"/><path d="M24 9V17M24 22V29M24 34V41" stroke="#fff1ba" stroke-width="4"/></svg>':icon(k);
    return button(a,'<i>'+svg+(a==='work'&&n?'<em>'+n+'</em>':a==='finance'&&s.tax?'<em>!</em>':'')+'</i><b>'+t+'</b>')
   }).join('')+'</nav>'
  }
  function dismiss(){
   if(page==='puzzle')arcade.stop();
   if(page==='museum'){
    view.closeExhibit();museum=null;root.classList.remove('bayMuseum');sheet.classList.remove('night')
   }
   if(view.room.active){
    view.room.close();root.classList.remove('bayInside');clearMove();page='';stick.hidden=!exploring;
    if(exploring){explorePanel();updateExplore()}else if(focus>=0)inspect(focus);else dock();
    return
   }
   if(page==='ruin'){root.classList.remove('bayRuin');view.ruinRoom()}
   if(page==='talk'&&!play.active)setPause(paused);
   sheet.classList.remove('bayConversation');
   const refresh=focus>=0&&!tool&&s.lots[focus]&&['work','stock','catalog','orders','arcade','puzzle','arcadeResult'].includes(page);
   sheet.hidden=true;sheet.replaceChildren();page='';
   if(refresh)renderInspection(focus)
  }
  function reset(){
   civic.clear();
   draftBeat=null;guard.preview=null;guard.trail=null;
   if(fitting){fitting=false;root.classList.remove('bayFitting');view.tryOn(null)}
   if(deck){deck=null;view.ride(null)}
   if(view.room.active){view.room.close();root.classList.remove('bayInside')}
   view.cancelRoadStroke();train=null;terrainTool='';play.stop();view.demoRide(null);root.classList.remove('bayPlaying','bayExploring');first=paused=exploring=false;nearRide=-1;
   view.leaveWalk();clearMove();stick.hidden=true;nearWalker=null;
   if(watching>=0){view.follow(-1);watching=-1}
   dismiss();tool='';focus=src=-1;overlay='';rot=0;view.mark(-1,false);dock();hint()
  }
  function modal(name,title,body,keep=false,toolbar=''){
   if(name==='interior'){
    page=name;clearMove();stick.hidden=false;root.classList.add('bayInside');
    foot.innerHTML='<section class="bayPlan bayRoomControls"><b>'+view.room.label+'</b>'+note('拖动环顾 · 摇杆或 WASD 行走 · E 出门')+body+
     row(button('roomLamp','开关灯'),button('dismiss','出门','main'))+'</section>';
    return
   }
   if(page==='talk'&&name!=='talk')setPause(paused);
   sheet.classList.remove('bayConversation');
   const pos=keep?$('.bayBody')?.scrollTop||0:0;
   page=name;sheet.hidden=false;
   const symbol={work:'gear',stock:'bag',catalog:'home',orders:'mail',finance:'coin',tasks:'book',people:'chat'}[name]||'star';
   sheet.innerHTML='<section class="bayPanel bayOffice" data-page="'+name+'" role="dialog" aria-label="'+title+'"><header>'+beacon+'<h2>'+icon(symbol)+title+'</h2>'+button('dismiss',icon('close'),'bayOrb',false,'关闭面板')+'</header>'+toolbar+'<div class="bayBody">'+body+'</div></section>';
   $('.bayBody').scrollTop=pos
  }
  function apply(fn,refresh=false){
   const before=model.m.level,error=fn();if(error){toast(error);return false}
   guard.refresh();save();
   if(refresh){view.rebuild();refreshSigns()}
   hud();sfx('good');if(!tool&&focus<0)dock();
   if(model.m.level>before)toast('市长升到 Lv.'+model.m.level+'！解锁新建筑');
   return true
  }
  let museum;
  function openMuseum(start='clock'){
   clearMove();
   const special={blossom:'春樱',willow:'湖畔垂柳',bridge:'木拱桥'};
   const featured=['clock','home','flour',...Object.keys(special)];
   const ids=[...featured,...Object.keys(C).filter(id=>!featured.includes(id))];
   const stories={
    eiffel:'星光铁塔 · 巴黎。入夜后塔身亮起金灯，登上三层平台俯瞰自己的城市。',
    pisaTower:'倾斜星塔 · 比萨。沿着一圈圈白色拱廊抬头看，钟室向一侧轻轻倾斜。',
    bigBen:'皇家时钟塔 · 伦敦。四面钟盘记录星湾时间，铜绿尖顶在夜里泛着金光。',
    triumph:'星辉凯旋门 · 巴黎。穿过石雕拱门，回头看看两侧的浮雕。',
    temple:'祈星神殿 · 北京。三重蓝瓦下挂着朱红宫灯，白石围栏随台阶层层升高。',
    clock:'钟楼的红信箱每天清晨开一次。抬头找找钟面上方的小旗。',
    home:'花窗下留着一条小径。试试换楼层，看看阳台和屋顶怎样升高。',
    flour:'风从湖面吹来，带动磨坊的风帆。绕到背面能看见环形木廊。',
    blossom:'粉白花簇藏在枝头，到了秋天，树冠会换成橙红色。',
    willow:'垂枝沿湖岸散开，枝梢几乎碰到水面。',
    bridge:'木匠把桥面抬高了一点，给来往的小船留出通道。'
   };
   const opt={id:start,night:false,season:0,level:2,clay:false};
   const resetCamera=()=>Object.assign(opt,{yaw:.53,tilt:.33,zoom:1});
   resetCamera();page='museum';root.classList.add('bayMuseum');sheet.hidden=false;
   const name=id=>special[id]||C[id].name;
   sheet.innerHTML='<header>'+button('museumBack','‹ 建设手册')+'<b>星湾图鉴</b>'+button('dismiss','×','',false,'关闭图鉴')+'</header>'+
    '<div class="bayStage" aria-label="拖动旋转模型，滚轮缩放"></div>'+
    '<section class="bayExhibit"><div class="bayPicker">'+button('exhibit:prev','‹','',false,'上一件')+
     '<select aria-label="选择展品">'+ids.map((id,i)=>'<option value="'+id+'">'+String(i+1).padStart(2,'0')+'　'+name(id)+'</option>').join('')+'</select>'+
     button('exhibit:next','›','',false,'下一件')+'</div><p></p><div class="baySettings"></div></section>';
   const select=$('.bayPicker select'),stage=$('.bayStage');
   const zoom=f=>opt.zoom=Math.max(.55,Math.min(3,opt.zoom*f));
   let drag;
   stage.onpointerdown=e=>{
    if(!e.isPrimary)return;
    stage.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY}
   };
   stage.onlostpointercapture=()=>drag=null;
   stage.onpointermove=e=>{
    if(!drag||!stage.hasPointerCapture(e.pointerId))return;
    opt.yaw-=(e.clientX-drag.x)*.012;
    opt.tilt=Math.max(.025,Math.min(1.48,opt.tilt+(e.clientY-drag.y)*.009));
    drag={x:e.clientX,y:e.clientY}
   };
   stage.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015))};
   select.onchange=()=>{opt.id=select.value;resetCamera();render()};
   function render(){
    const {id,night,season,clay,level}=opt,d=C[id];
    select.value=id;sheet.classList.toggle('night',night);
    const stats=view.showExhibit(opt,stage);
    const status=d?(model.unlocked(d)?'已解锁':unlockText(d)):'自然景观';
    $('.bayExhibit p').textContent=status+' · '+(stories[id]||desc(d));
    $('.baySettings').innerHTML=[['minus','−','缩小'],['plus','＋','放大'],['reset','复位'],['light',night?'夜晚':'白昼'],
     ['season',['春季','夏季','秋季','冬季'][season]],['clay',clay?'素模':'彩色'],...(id==='home'||d?.outputs?[['level',level+(d.outputs?' 级':' 层')]]:[])].map(
      ([k,v,label])=>button('exhibit:'+k,v,'',false,label)).join('');
    stage.innerHTML='<small>拖动旋转 · ＋ − 缩放'+(dev?'　'+stats.triangles.toLocaleString()+' 三角面 · '+stats.draws+' 批次':'')+'</small>'
   }
   museum=key=>{
    if(key==='plus'||key==='minus')return zoom(key==='plus'?1.2:1/1.2);
    if(key==='reset')return resetCamera();
    if(key==='next'||key==='prev'){
     opt.id=ids[(ids.indexOf(opt.id)+(key==='next'?1:-1)+ids.length)%ids.length];resetCamera()
    }
    if(key==='season')opt.season=(opt.season+1)%4;
    if(key==='level')opt.level=opt.level%5+1;
    if(key==='light')opt.night=!opt.night;
    if(key==='clay')opt.clay=!opt.clay;
    render()
   };
   render()
  }
  const unlockText=d=>d.civic?'Lv.'+d.lv+' 或 '+d.rep+' 声望':d.population?d.population+' 人解锁':'Lv.'+d.lv+' 解锁';
  function wonderPlan(id){
   const d=C[id],i=model.existing(id),missing=model.requirements(d);
   const materials=Object.entries(d.needs).map(([k,n])=>'<span class="'+(qty(k)<n?'short':'')+'">'+G[k].name+' '+qty(k)+' / '+n+'</span>').join('');
   modal('wonder',d.name,card(d.en+' · '+d.footprint.join(' × ')+' 格','历史人口 '+s.peak+' / '+d.population+' · 每城限一座<br>连通后门票收入 +'+d.tickets+' 市政金 / 分，绿化 +26',
    row(button('museum:'+id,'查看 3D 模型'),button('tab:6','奇观列表')))+
    (i>=0?card(s.lots[i].end?'正在施工':'已建成','同一城市只可建造一座。',row(button('locate:'+i,'前往查看','main'))):
     card('工程预算 · '+d.price+' 市政金','选址确认后一次性扣除材料。地基、主体、装饰共需 '+d.seconds+' 秒，离岛后继续施工。'+
      '<div class="bayMaterials">'+materials+'</div>'+(!model.unlocked(d)?unlockText(d):missing||'材料齐备'),
      shortages(d.needs)+row(button('work','生产材料'),button('build:'+id,'选择地块','main',!!missing||!model.unlocked(d))))))
  }
  let availableOnly=false;
  function types(source=-1){
   const art=view.thumbnails();
   const cats=groups.map((g,i)=>button('tab:'+i,g,i===category?'sel':'')).join('');
   const canBuild=d=>model.unlocked(d)&&(!d.civic||model.existing(d.id)<0)&&s.money>=d.price&&(!d.population||!model.requirements(d));
   const buildings=Object.values(C).filter(d=>(d.group===category||category===7&&d.group===3)&&d.id!=='hall'&&(!availableOnly||canBuild(d)));
   const site=G[source]?.site;
   if(site)buildings.sort((a,b)=>Number(b.id===site)-Number(a.id===site));
   const toolbar='<div class="bayTools"><div class="bayTabs">'+cats+'</div><div class="bayBook"><b>'+icon('coin')+cash()+'</b>'+
    button('available',availableOnly?'✓ 可建造':'可建造',availableOnly?'sel':'')+button('museum','3D 图鉴 ›')+'</div></div>';
   modal('catalog',site?G[source].name+' · 建设手册':'建设手册',(category===6?note('最高人口 '+s.peak+' · 点奇观查看模型和工程预算'):'')+
    (category===7?row(button('civic:1','共建工程','main'),button('safety','治安 '+guard.score+' 分 · 安全中心','main'),button('safetyMap','治安地图')):'')+
    '<div class="bayGrid">'+buildings.map(d=>{
     const unique=d.population||d.civic,owned=unique&&model.existing(d.id)>=0,ok=canBuild(d);
     const label=owned?'已选址 · 查看':!model.unlocked(d)?unlockText(d):s.money<d.price?'差 '+(d.price-s.money)+' 市政金':!ok?'查看所需材料':(unique?'工程':'建造')+' · '+d.price;
     return button(d.civic?'cvPlan:'+R.civicIds.indexOf(d.id):(unique?'wonder:':'build:')+d.id,(art[d.id]?'<img src="'+art[d.id]+'" alt="">':'')+'<b>'+d.name+'</b><span>'+desc(d)+'</span><strong>'+label+'</strong>','bayLot'+(unique?' bayWonder':'')+(ok?' available':'')+(d.id===site?' target':''),!unique&&!ok)
    }).join('')+'</div>'+(!buildings.length?row(button('available','本类暂无可建项目 · 查看全部')):''),false,toolbar)
  }
  function buildMode(id,from=-1){
   if(!model.unlocked(C[id]))return toast(unlockText(C[id]));
   reset();tool=id;src=from;rot=src<0?0:s.lots[src].rot;
   preview()
  }
  function preview(){
   const d=C[tool];view.mark(focus,true,'',{id:tool,src,rot});
   const err=focus<0?'':model.validate(focus,tool,src,rot);
   const byRoad=focus>=0&&(tool==='road'?near(focus):R.doors(focus,tool,rot)).some(i=>model.m.net.has(i));
   const guidance=focus<0?(tool==='road'&&src<0?(matchMedia('(pointer:coarse)').matches?'轻点预览 · 双击同一格铺路 · 拖动平移':'单击预览 · 双击铺路 · 拖动连铺 · Alt 拖动平移'):tool==='home'&&src<0?'点空地预览 · 双击同一格快速建房，可连续建造':'点空地预览，入口朝向决定从哪条路进场'):err||(byRoad?'已连通市政厅':'此处未通路，建好后需补路');
   foot.innerHTML='<section class="bayPlan"><b>'+(src>=0?'搬迁 · ':'')+d.name+'　'+(src>=0?(d.population?'异地搬迁 '+Math.ceil(d.price*.05)+' 市政金':'免费'):'市政金 '+d.price)+'</b>'+(tool==='road'&&src<0?'<p class="bayNote bayRoadInfo" aria-live="polite">'+guidance+'</p>':note(guidance))+
    row(button('cancel','取消'),button('suggest','推荐位置'),d.footprint?button('planTurn','旋转入口'):'',button('place',src>=0?'确认搬迁':tool==='road'?'确认铺路':'确认建造','main',focus<0||!!err))+'</section>'
  }
  function suggest(){
   function choices(turn){
    const locations=[];
    for(let i=0;i<R.size;i++){
     if(model.validate(i,tool,src,turn))continue;
     const ns=tool==='road'?near(i):R.doors(i,tool,turn);
     if(!ns.some(j=>model.m.net.has(j)&&(tool==='road'||j!==R.hall)))continue;
     let score=R.dist(i,R.hall);
     if(C[tool].civic&&civic.engine.fits(R.civicIds.indexOf(tool),i))score-=150;
     for(const j of Object.keys(model.m.details)){
      if(C[tool].noise&&R.dist(i,+j)<=2)score+=10;
      if(C[tool].green&&R.dist(i,+j)<=3)score-=model.m.details[j].happy<90?8:1
     }
     if(tool==='home'||tool==='road')score+=ns.filter(n=>s.lots[n]?.id==='road').length*2;
     locations.push([i,score,turn])
    }
    return locations
   }
   let locations=choices(rot);
   if(!locations.length&&C[tool].footprint)locations=[1,2,3].flatMap(n=>choices((rot+n)%4));
   locations.sort((a,b)=>a[1]-b[1]);
   if(!locations.length)return toast(C[tool].footprint?'附近没有足够的临街空地，试着把路向外延伸':'请先从市政厅旁铺路');
   [focus,,rot]=locations[(locations.findIndex(([i])=>i===focus)+1)%locations.length];
   view.focus(focus,tool,rot);preview()
  }
  function select(i,twice=false){
   if(lens||page||train)return;
   if(civic.choose(i))return;
   if(draftBeat){
    if(draftBeat.length>=8)return toast('最多选 8 站');
    if(!guard.reachable(i)||draftBeat.length&&!guard.path(draftBeat.at(-1),i).length)return toast('请选择连通的道路');
    if(draftBeat.at(-1)===i)return toast('请选下一站');
    draftBeat.push(i);showBeat();return
   }
   if(terrainTool){life.paintGround(i,terrainTool);return}
   if(i===R.ruinGate){actions.ruin();return}
   if(i<0){if(tool)toast('请在海岸线内选址');else reset();return}
   if(tool){const quick=twice&&['road','home'].includes(tool)&&src<0&&focus===i;focus=i;if(quick)place(true);else preview();return}
   if(zone(i)===s.islet&&s.terrain[i]==='water'&&!s.lots[i])return harbor();
   if(!s.lots[i]){reset();category=0;types();return}
   inspect(i)
  }
  function place(quick=false){
   if(focus<0)return;
   const id=tool,old=src,index=focus;
   if(!apply(()=>model.build(index,id,old,rot),true))return;
   reset();if(id==='road'&&old<0){buildMode('road');msg('道路已铺好 · 双击下一格继续铺路')}
   else if(quick===true&&id==='home'&&old<0&&s.money>=C.home.price){buildMode('home');msg('住宅已建好 · 双击下一格继续建造')}
   else if(C[id].civic){view.focus(index);civic.plan(R.civicIds.indexOf(id))}
   else if(C[id].population){inspect(index);view.focus(index)}
   else msg(C[id].name+(old<0?'落成':'搬迁完成')+(model.m.active.has(index)?'':' · 待接通道路'))
  }
  const names=s.places,zone=R.zoneAt,side=R.zoneSize;
  const address=i=>[...new Set([names.area[zone(i)],names.east[i],names.south[i]].filter(Boolean))].join(' · ');
  const zoneCode=i=>'ABCD'[x(zone(i))/side]+(z(zone(i))/side+1);
  const incidentPin=$('.bayIncident');
  const streetLabel=i=>[address(i)||zoneCode(i)+' 区',(x(i)+1)+' 列 '+(z(i)+1)+' 行'].join(' · ');
  const civic=createCivicPanel({model,view,root,foot,button,row,note,modal,actions,apply,reset,toast,buildMode,suggest,inspect,desc,shortages,textCost,streetLabel,
   markSite(i){view.focus(i);view.mark(i,false)}
  });
  const hostChips=StarbayCivic.people.map((p,id)=>{
   const el=document.createElement('button');
   el.className='cvChip cvTone'+id;el.dataset.bay='cvFriend:'+id;el.hidden=true;
   el.innerHTML=civicPortrait(id)+p.name;el.setAttribute('aria-label','和'+p.name+'聊天');
   bubbles.append(el);return el
  });
  const districtLabel=i=>names.area[i]||zoneCode(i)+' 区';
  const statusText=()=>!security.call?'街面平稳':!guard.reachable(security.call.i)?'道路中断':!guard.assigned?'待派遣':guard.assigned.service?'现场处理中':'正在赶往现场';
  const assessment=()=>security.call?statusText():guard.score>=80?'安居乐业':guard.score>=65?'街区平稳':'加强防护';
  const summary=a=>{
   const pct=v=>Math.round(100*v/a.cells.length)+'%';
   return '照明 '+pct(a.lit)+' · 设防 '+pct(a.post)+' · 巡逻 '+pct(a.patrol)
  };
  function safety(keep=false){
   guard.refresh();
   const {call,auto,area,route,log,total}=security,units=guard.units;
   const routeName=route.length?'自定路线 · '+route.length+' 站':area>=0?'重点巡逻 · '+districtLabel(area):'自动巡逻 · 优先薄弱路段';
   const event=call?card(guard.kinds[call.kind]+' · <span class="bayDispatch">'+statusText()+'</span>',streetLabel(call.i),
    row(button('locateCall','前往现场'),guard.assigned?'':guard.reachable(call.i)?button('dispatch','派遣巡逻队','main'):button('road','修复道路','main'))):'';
   const areas=guard.districts.map(a=>{
    return '<article class="bayBeat" data-zone="'+a.zone+'"><b>'+districtLabel(a.zone)+'</b><strong>'+a.score+' 分</strong>'+
     '<small>'+summary(a)+'</small>'+
     button('beat:'+a.zone,area===a.zone?'巡逻中':'重点巡逻','',!a.cells.some(guard.reachable))+'</article>'
   }).join('');
   modal('safety','城市安全中心',
    '<div class="bayGuardSummary"><strong>'+guard.score+'<small> 分</small></strong><div><b>'+assessment()+'</b><br>步巡 '+units.filter(u=>!u.car).length+'　车巡 '+units.filter(u=>u.car).length+'　办结 '+total+'</div></div>'+
    event+row(button('safetyMap','治安地图','main'),button('guardBuild','公共设施'))+
    card(routeName,route.length?route.map(streetLabel).join(' → '):'巡逻队沿连通的街道执勤。接警后优先赶往现场，办结奖励 20 市政金。',
     row(button('guardAuto','自动派遣 '+(auto?'开':'关'),auto?'main':''),button('planBeat','自定路线'),route.length||area>=0?button('freeBeat','恢复自动巡逻'):''))+
    note('每格道路基础 60 分，连通 +10、照明 +10、设防 +18、巡逻 +12。夜间无灯 −14，事件周边 −20，断路 −30。全城按道路平均。')+
    (areas||note('铺设道路后可查看地区评分。'))+
    (log.length?card('最近办结',log.map(e=>'第 '+e.day+' 天 · '+guard.kinds[e.kind]+'<br>'+streetLabel(e.i)).join('<br>')):''),keep)
  }
  function showBeat(){
   guard.preview=draftBeat;
   guard.trail=new Set(draftBeat.flatMap((i,k)=>k?guard.path(draftBeat[k-1],i):[i]));
   view.mark(-1,false,'safety');
   foot.innerHTML='<section class="bayPlan"><b>巡逻路线 · '+draftBeat.length+' / 8</b>'+
    note(draftBeat.length?draftBeat.map(streetLabel).join(' → '):'依次点选连通的道路，巡逻队会沿途往返。')+
    row(button('cancel','取消'),button('undoBeat','撤回','',!draftBeat.length),button('saveBeat','保存路线','main',draftBeat.length<2))+'</section>'
  }
  function safetyFrame(dt){
   const notice=guard.tick(Math.min(.25,dt));
   if(notice){
    save();hud();
    if(page==='safety')safety(true);
    if(!page&&!tool&&!play.active)toast(security.call?streetLabel(security.call.i)+' · '+notice:notice)
   }
   const pin=incidentPin;
   pin.hidden=!security.call||!!(page||exploring||watching>=0||tool||train||lens||cinematic||deck||play.active||terrainTool||draftBeat);
   if(!pin.hidden){
    const i=security.call.i,[u,v]=view.project(i,1.16+R.streetRise(s,x(i),z(i)));
    pin.hidden=u<20||u>root.clientWidth-20||v<184||v>root.clientHeight-88;
    pin.style.transform='translate('+Math.round(u)+'px,'+Math.round(v)+'px) translate(-50%,-100%)'
   }
  }
  Object.assign(actions,{
   safety:()=>safety(),guardBuild:()=>{category=7;availableOnly=false;types()},
   safetyMap:()=>{reset();overlay='safety';view.mark(-1,false,overlay);hint()},
   guardAuto:()=>{security.auto=!security.auto;if(security.auto)guard.send();save();safety(true)},
   locateCall:()=>{if(security.call){reset();view.focus(security.call.i)}},
   dispatch:()=>{if(!guard.send())return toast('需要连通到现场的道路');save();safety(true)},
   beat:i=>{guard.setRoute([],+i);save();safety(true)},
   freeBeat:()=>{guard.setRoute([]);save();safety(true)},
   planBeat:()=>{reset();overlay='safety';draftBeat=[];showBeat();hint()},
   undoBeat:()=>{draftBeat.pop();showBeat()},
   saveBeat:()=>{if(!guard.setRoute(draftBeat))return toast('请检查道路是否连通');save();reset();safety()}
  });
  function atlas(){
   let tiles='';
   for(let b=0;b<R.N;b+=side)for(let a=0;a<R.N;a+=side){
    const i=R.at(a,b);
    tiles+=button('district:'+i,'<small>'+zoneCode(i)+'</small><span>'+(names.area[i]||'取名')+'</span>',zone(R.hall)===i?'capital':'')
   }
   modal('atlas','市长 · 地名地图',note('点选地区取名，每区 12 × 12 格。金色标记是市政厅。')+
    '<div class="bayAtlas"><canvas width="384" height="384"></canvas>'+tiles+'</div>'+
    (s.islet!=null?row(button('shore','定位'+districtLabel(s.islet),'main')):'')+
    note('回到城市，点石板路或桥即可为整段直路取名。'));
   const ctx=$('.bayAtlas canvas').getContext('2d');
   for(let i=0;i<R.size;i++){
    const b=s.lots[model.m.occupied.get(i)];
    ctx.fillStyle=i===R.hall?'#ffb229':b?.id==='road'?'#fff4cc':b?'#ac7052':s.terrain[i]==='water'?'#64b9ce':'#86b996';
    ctx.fillRect(x(i)*8,z(i)*8,8,8)
   }
  }
  let editing;
  function editName(i,axis){
   const area=axis==='area',cells=area?[zone(i)]:R.streetCells(s,i,axis);
   const existing=[...new Set(cells.map(j=>names[axis][j]).filter(Boolean))];
   editing={i,axis};
   const a=cells[0],last=cells.at(-1),east=axis==='east';
   const range=area?'第 '+(x(a)+1)+'～'+(x(a)+side)+' 列，第 '+(z(a)+1)+'～'+(z(a)+side)+' 行':
    (east?'第 '+(z(a)+1)+' 行，横向':'第 '+(x(a)+1)+' 列，纵向')+cells.length+' 格 · 第 '+((east?x(a):z(a))+1)+'～'+((east?x(last):z(last))+1)+(east?' 列':' 行');
   modal('naming',area?'地区命名 · '+zoneCode(a):'街道命名',
    (!area?row(...['east','south'].map(k=>button('axis:'+k,(k==='east'?'横向':'纵向')+' · '+R.streetCells(s,i,k).length+' 格',axis===k?'main':''))):'')+
    note(range)+(existing.length>1?note('保存或清除将同时替换这段路上的地名：'+existing.join('、')):'')+
    '<input class="bayPlaceInput" aria-label="地名" autocomplete="off" placeholder="例如 '+(area?'星光港区':'海风路')+'">'+
    '<p class="bayNote bayNameHelp" role="status">最多 12 个字，取名和改名免费。</p>'+
    row(area?button('atlas','分区地图'):'',existing.length?button('clearName','清除名称'):'',button('saveName','保存地名','main')));
   const input=$('.bayPlaceInput');
   input.value=names[axis][a]||existing[0]||'';
   input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();commitName(false)}};
   input.focus();input.select()
  }
  function commitName(clear){
   const {i,axis}=editing,input=$('.bayPlaceInput');
   if(!clear&&!input.value.trim()){$('.bayNameHelp').textContent='请先输入地名';return}
   const error=model.namePlace(i,axis,clear?'':input.value);
   if(error){$('.bayNameHelp').textContent=error;return}
   save();refreshSigns();dismiss();
   if(focus>=0&&!tool&&s.lots[focus])renderInspection(focus);
   if(axis==='area'){reset();view.focus(zone(i)+6*R.N+6)}
   toast(clear?'已清除地名':'地名已保存 · '+input.value.trim())
  }
  const signLayer=$('.baySigns'),signs=[],visibleSigns=[];
  function refreshSigns(){
   signs.length=0;signLayer.replaceChildren();
   for(const axis of ['area','east','south']){
    const map=names[axis],step=axis==='east'?1:R.N;
    for(const key of Object.keys(map)){
     let i=+key;
     const area=axis==='area',same=j=>map[j]===map[key]&&(step!==1||z(j)===z(+key));
     if(area)i+=6*R.N+6;
     else{
      if(same(i-step))continue;
      let end=i;
      while(same(end+step))end+=step;
      i+=Math.floor((end-i)/step/2)*step
     }
     const el=document.createElement('span');
     if(area&&+key===s.islet){
      el.dataset.bay='shore';el.title='定位附属岛'
     }
     el.textContent=map[key];el.className=axis;el.hidden=true;
     signLayer.append(el);signs.push({el,i,area,axis})
    }
   }
  }
  refreshSigns();
  function drawSigns(){
   visibleSigns.length=0;
   if(!signs.length)return;
   signLayer.hidden=!!(page||tool||exploring||watching>=0||train||lens||cinematic||deck||play.active||terrainTool||overlay||voyage);
   if(signLayer.hidden)return;
   const shown=visibleSigns,w=root.clientWidth,h=root.clientHeight;
   for(const {el,i,area,axis} of signs){
    const [u,v,depth]=view.project(i,area?1.45:.22+R.streetRise(s,x(i),z(i)));
    if(el.dataset.bay==='shore'){
     const [right]=view.project(i+1,1.45);
     el.style.pointerEvents=Math.abs(right-u)<20?'auto':'none'
    }
    const y=v+(axis==='south'?14:axis==='east'?-14:0),pad=el.textContent.length*7+12;
    el.hidden=depth>1||depth< -1||u<pad||u>w-pad||y<112||y>h-104||shown.some(([a,b,r])=>Math.abs(a-u)<pad+r&&Math.abs(b-y)<28);
    if(!el.hidden){
     el.style.transform='translate('+Math.round(u)+'px,'+Math.round(y)+'px) translate(-50%,-50%)';
     shown.push([u,y,pad])
    }
   }
  }
  function inspect(i){
   reset();focus=i;renderInspection(i)
  }
  function renderInspection(i){
   const b=s.lots[i],d=R.facility(b),m=model.m,u=R.cost(b),h=m.details[i];
   const active=m.active.has(i);
   const details=h?'入住 '+h.people+'/'+capacity[b.lv]+' 人 · 满意度 '+h.happy+'% · 绿化 +'+h.green+' · 噪声 −'+h.noise:desc(d);
   const options=[];
   if(d.civic)options.push(button('cvPlan:'+R.civicIds.indexOf(b.id),s.civic.projects[R.civicIds.indexOf(b.id)]?'纪念章':'共建揭幕','main'),button('cvFriend:'+d.host,'找'+StarbayCivic.people[d.host].name));
   if(b.id==='port'||i===R.hall||zone(i)===s.islet&&b.id==='road')options.push(button('harbor','游船码头','main'));
   if(d.population){
    options.push(button('museum:'+d.id,'3D 图鉴'));
    if(b.id==='eiffel'&&!b.end)options.push(button('deck:'+i,'登塔观景','main',!active))
   }
   if(BayPuzzles.ids.includes(b.id))options.push(button('puzzle:'+b.id,BayPuzzles.games[b.id][0],'main',!active));
   if(i===R.hall)options.push(button('civic','星湾共建季','main'),button('arcade','小游戏中心','main'));
   if(u)options.push(button('upgrade','升级至 '+(b.lv+1)+' 级','main'));
   if(d.reward)options.push(button('ride:'+i,'游玩','main',!active),button('parkOffice','乐园经营'));
   if(life.roomKind(i))options.push(button('interior:'+i,d.reward?'进入候场厅':'进入室内','main'));
   if(['tram','station'].includes(b.id))options.push(button('startStop:'+i,'搭电车','main',!active));
   if(G.some(g=>g.site===b.id))options.push(button('work','安排生产','main'));
   if(i===R.hall)options.push(button('tasks','市长任务','main'),button('finance','财政'),button('orders','居民委托'),button('life','星湾生活'));
   else{
    if(!b.end&&(d.noise||d.green||d.care||d.ride||d.safety||d.study))options.push(button('range','范围'));
    if(['police','watch','lamp','road'].includes(b.id))options.push(button('safety','安全中心'));
    if(b.id==='road')options.push(button('streetName','街道命名','main'));
    if(b.id!=='road')options.push(button('rotate','转向'));
    options.push(button('relocate','搬迁'),button('remove','回收'))
   }
   options.push(button('district:'+i,'地区命名'),button('cancel','收起'));
   view.mark(i,false);
   foot.innerHTML='<section class="bayPlan"><b>'+d.name+' · '+d.en+(b.id==='home'||d.outputs?' Lv.'+b.lv:'')+'</b>'+
    (guard.scores[i]?note('治安 '+guard.scores[i].score+' 分 · '+(guard.scores[i].lit?'已照明':'缺少照明')+' · '+(guard.scores[i].post?'已设防':'无哨塔或警局覆盖')):'')+
    (address(i)?note(address(i)):'')+note(!active?(d.reward?'设施入口尚未接通市政厅。':'尚未连通，铺路连接市政厅。'):details|| (i===R.hall?'从这里向外修建石板路。':'道路已连接市政厅。'))+
    (d.population?note('<span class="bayProgress">'+progress(b)+'</span>'):'')+
    (d.outputs?note((['water','energy'].includes(d.service)?'供应':'服务半径 '+d.radius+' 格 · 效果')+' '+d[d.service]+(u?' → '+d.outputs[b.lv]:' · 已满级')):'')+
    (active&&s.arcade[b.id]?.boost===s.day?note('三星加成 · 今日实际效果 '+Math.ceil(d[d.service]*1.2)):'')+
    (u?note('升级需 '+u[0]+' 市政金，'+textCost(u[1]))+shortages(u[1]):'')+row(...options)+'</section>'
  }
  function progress(b){
   return b.end?R.stages[R.phase(b)]+' · 距完工 '+Math.max(0,Math.ceil((b.end-Date.now())/1000))+' 秒':'工程已竣工'
  }
  function ascend(index){
   const i=+index,b=s.lots[i];
   if(b?.id!=='eiffel'||b.end||!model.m.active.has(i))return;
   reset();const angle=b.rot*Math.PI/2;
   deck={i,angle,x:x(i)+1.5*(Math.cos(angle)-Math.sin(angle)),z:z(i)-1.5*(Math.sin(angle)+Math.cos(angle)),y:.32,stop:2};
   root.classList.add('bayPlaying');
   foot.innerHTML='<section class="bayPlan"><b>星光铁塔 · 观景梯</b>'+note('拖动环顾城市 · 选择观景层')+
    row(button('floor:0','一层'),button('floor:1','二层'),button('floor:2','塔顶'),button('photo','拍照'),button('descend','下塔','main'))+'</section>'
  }
  function liftFrame(dt,reduced){
   const target=[1.8,2.92,5.18][deck.stop];
   deck.y+=reduced?target-deck.y:Math.min(dt*1.65,Math.max(-dt*1.65,target-deck.y));
   const r=.34+.75*Math.max(0,1-(deck.y-1.8)/3.38)**2.7;
   view.ride({pos:[deck.x+Math.sin(deck.angle)*r,deck.y,deck.z+Math.cos(deck.angle)*r],yaw:deck.angle,pitch:-.31})
  }
  function relocate(i){
   if(model.busy(i))return toast('生产完成并收货后可搬迁');
   buildMode(s.lots[i].id,i)
  }
  let lens=false,capture=false,cinematic=false;
  let voyage=null;
  function harbor(){
   if(voyage)moor();
   const {ports,routes,required,canTravel}=StarbayVoyage,level=model.m.level;
   modal('harbor','游船码头 · 市长 Lv.'+level,
    (s.islet!=null?card(districtLabel(s.islet)+' · 星湾岛附属岛','沿桥铺路，点空地建造。岛上建筑和主岛共用人口、资源与市政金。',row(button('shore','定位岛屿'),button('rowBoat:0','上船划船','main',view.boat.home<0))):
    card('星湾岛 · 免费划船','用摇杆或方向键划向金色浮标，绕湾一圈后可继续自由划船。',row(button('rowBoat:0','上船划船','main'))))+
    note(level<required?'市长 Lv.'+required+' 可出国 · 历史最高人口达到 '+levels[required-1]+' 人解锁':'选好国家后，划过出海浮标，再驶入目的港收集纪念章。')+
    routes.slice(1).map((route,k)=>{
     const id=k+1,open=canTravel(level,id);
     return card(ports[id]+(s.portStamps.includes(id)?' · 已盖章':''),route,row(button('rowBoat:'+id,open?'划船去'+ports[id]:'Lv.'+required+' 解锁',open?'main':'',!open)))
    }).join(''))
  }
  function moor(){
   voyage?.dispose();voyage=null;$('.bayVoyage')?.remove();root.classList.remove('bayRowing');
   clearMove();stick.hidden=true;hud();dock();root.focus()
  }
  function rowBoat(arg){
   const id=Number(arg);
   if(!id&&s.islet!=null&&view.boat.home<0)return toast('请先在附属岛恢复至少两格相邻水面');
   if(voyage||!StarbayVoyage.canTravel(model.m.level,id))return;
   reset();
   root.insertAdjacentHTML('beforeend','<div class="bayVoyage"><header><div><b></b><span></span></div>'+button('moor','返回城市')+'</header><footer>摇杆 / WASD / 方向键'+button('harbor','换航线')+'</footer></div>');
   const place=$('.bayVoyage b'),task=$('.bayVoyage span');
   if(!id&&s.islet!=null){
    place.textContent=districtLabel(s.islet);
    task.textContent='沿水道自由划船';
    $('.bayVoyage [data-bay=moor]').textContent='靠岸建造';
    const boat=view.boat;
    boat.a=x(boat.home);boat.b=z(boat.home);boat.step=0;
    voyage={frame(...args){
     const label=view.frameBoat(...args);
     if(task.textContent!==label)task.textContent=label
    },dispose(){boat.step=-1;view.showIslet()}}
   }else voyage=StarbayVoyage.launch(model,id,view.harborGeometry,(name,text)=>{
    place.textContent=name;task.textContent=text
   },port=>{
    if(!s.portStamps.includes(port)){s.portStamps.push(port);save()}
    sfx('good')
   });
   stick.hidden=false;root.classList.add('bayRowing');root.focus()
  }
  function cinema(){
   if(!cinematic){
    if(lens||play.active||train||view.room.active||deck)return;
    reset()
   }
   cinematic=!cinematic;root.classList.toggle('bayCinema',cinematic);
   view.cinema(cinematic)
  }
  function photo(){
   if(!lens&&(train||play.active||view.room.active||watching>=0))return;
   if(!lens&&(tool||terrainTool||focus>=0))reset();
   dismiss();lens=!lens;root.classList.toggle('bayPhoto',lens);view.photograph(lens);
   if(!lens){$('.bayCamera')?.remove();return}
   root.insertAdjacentHTML('beforeend','<div class="bayCamera">'+row(
    button('photoLeft','↶','',false,'向左转'),button('photoRight','↷','',false,'向右转'),
    button('snapshot','保存照片','main'),button('photo','退出'))+'</div>')
  }
  function exportPhoto(canvas){
   canvas.toBlob(blob=>{
    if(!blob)return toast('照片生成失败');
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);
    a.download='星湾岛-'+Date.now()+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   })
  }
  function finance(){
   const m=model.m;const disconnected=s.lots.findIndex((b,i)=>b&&!m.active.has(i));
   modal('finance','市政财政 · Lv.'+m.level,
    '<article class="bayCard bayLedger">市政金 <b>'+cash()+'</b>　每分钟 +'+m.rate+note('含门票 +'+m.tickets+'/分 · 离岛最多累计 8 小时')+row(button('tax','领取税款 · '+s.tax,'main'),s.money<100?button('aid','申请周转金'):'')+'</article>'+
    '<article class="bayCard"><b>人口 '+m.pop+' · 满意度 '+m.happy+'%</b>'+note('历史最高 '+s.peak+' 人 · 供应率 '+Math.floor(m.ratio*100)+'%')+
    [['魔力',m.powerNeed,m.energy,'power'],['供水',m.waterNeed,m.water,'water']].map(([title,need,total,id])=>
     '<div class="baySupply'+(total<need?' short':'')+'"><div>'+title+' '+need+' / '+total+' · '+(total<need?'缺口 ':'余量 ')+Math.abs(total-need)+'<progress max="'+Math.max(total,need,1)+'" value="'+need+'"></progress></div>'+button('build:'+id,'建'+C[id].name)+'</div>').join('')+
    (m.ratio<1?note('供应不足会影响入住和生产速度。'):'')+(disconnected>=0?row(button('locate:'+disconnected,'查看断路处')):'')+'</article>'
    + card('画质 · '+['流畅','标准','高清'][view.lighting.quality],'标准开启实时阴影，高清增加环境遮蔽与灯光泛光。设置保存在此设备。',row(...['流畅','标准','高清'].map((q,i)=>button('quality:'+i,q,i===view.lighting.quality?'main':''))))
    + card('星湾岛 · 海滨漫游','漫游时轻点画面或按 Esc 返回。',row(button('cinema','城市漫游','main'),s.islet!=null?button('shore','定位'+districtLabel(s.islet)):''))
    + card('季节与取景','季节随星湾历变化。以下预览持续到次日或离岛，按 P 取景。',
     row(...['春樱','盛夏','金秋','冬霜'].map((name,i)=>button('season:'+i,name,i===s.season?'main':'')))+
     row(button('photo','拍摄明信片','main')))
    + (dev?card(demoCity?'示范城 · 临时体验':'测试存档',demoCity?'退出参观后改动复原。':'测试资源和进度单独保存。',row(button('testTools','测试工具'),button('exitTest','返回正式城市'))):'')+card(button('guideTap','市长指南','bayGuideTitle'),'点建筑查看、升级和转向，长按可搬迁。道路要与市政厅相连，住宅和设施至少有一边临街。红色标志代表断路或居民不满意。<br><br>绿化覆盖 3 格，噪声影响 2 格，市政服务覆盖 4～8 格。按横竖步数计算，同类效果取最高值。拖动地图，双指缩放、旋转，电脑可用滚轮。'))
  }
  let stop=0;
  function cityTour(index=stop){
   if(!demoCity||!R.districts[index])return;
   stop=+index;
   const stops=R.districts,m=model.m,colors=['#dc8054','#a06b49','#ffbd42','#378a91','#448452','#995da7','#aa6625','#3566ab'];
   const buttons=stops.map(([,,name],j)=>button('cityTour:'+j,(j+1)+' '+name,j===stop?'main':'')).join('');
   modal('cityTour','潮汐港 · 全岛导览',
    note('人口 '+m.pop+' · 满意度 '+m.happy+'% · 水电供应 '+Math.floor(m.ratio*100)+'%')+
    '<div class="bayTour"><canvas width="432" height="432" aria-label="潮汐港分区地图"></canvas><div>'+buttons+'</div></div>'+
    card(stops[stop][2],stops[stop][3],row(button('tourFocus','俯瞰街区','main'),button('tourWalk','步行参观')))+
    row(button('overview','全岛总览'),button('testTools','测试工具'),button('leaveShowcase','退出参观'))+
    note('可自由改建，退出后示范城复原。'),page==='cityTour');
   const canvas=$('.bayTour canvas'),ctx=canvas.getContext('2d'),unit=canvas.width/R.N;
   ctx.fillStyle='#acd493';ctx.fillRect(0,0,canvas.width,canvas.height);
   function tile(i,color){
    ctx.fillStyle=color;ctx.fillRect(x(i)*unit,z(i)*unit,unit,unit)
   }
   for(const [i,key] of Object.entries(s.terrain))tile(+i,{hill:'#70ad68',water:'#55bddd',plaza:'#f0d8ad'}[key]);
   for(const [i,j] of m.occupied){
    const id=s.lots[j].id;
    tile(i,id==='road'?'#fff5d7':colors[C[id].group])
   }
   ctx.font='bold 21px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
   stops.forEach(([a,b],j)=>{
    const u=(a+.5)*unit,v=(b+.5)*unit;
    ctx.beginPath();ctx.arc(u,v,17,0,Math.PI*2);ctx.fillStyle=j===stop?'#df5429':'#164c49';ctx.fill();
    ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.stroke();ctx.fillStyle='#fff';ctx.fillText(j+1,u,v+1)
   });
   canvas.onclick=e=>{
    const box=canvas.getBoundingClientRect(),a=(e.clientX-box.left)*R.N/box.width-.5,b=(e.clientY-box.top)*R.N/box.height-.5;
    const j=stops.findIndex(([u,v])=>Math.hypot(a-u,b-v)<3);
    if(j>=0)cityTour(j)
   }
  }
  function visitStop(walk){
   if(!demoCity)return;
   const [a,b]=R.districts[stop],i=R.at(a,b);
   if(walk){
    const road=[...model.m.net].filter(j=>j!==R.hall).sort((u,v)=>R.dist(i,u)-R.dist(i,v))[0];
    if(road==null)return toast('请先修复市政厅旁的道路');
    // Look along the street, with the attraction on the right.
    const heading=b===4?Math.PI:b===45?0:(b===29||i===R.ruinGate+R.N)?Math.PI:-Math.PI*.56;
    if(b===4){explore(R.at(22,5),Math.PI-.13);view.lookUp();return}
    return explore(road,heading)
   }
   reset();view.focus(-1);view.focus(b===29?R.at(a,23):i);view.adjust(b===4?.32:b===29?.615:.5,-.3)
  }
  function testTools(){
   if(!dev)return;
   modal('testTools','星湾岛测试工具',
    (demoCity?card('潮汐港 · 示范城','改动仅在本次参观中有效。',row(button('cityTour','全岛导览','main'),button('leaveShowcase','退出参观'))):
     card('潮汐港 · 全岛示范城','11 个街区、5 座奇观、100 栋住宅和 7 项游乐设施。可自由改建，退出后复原，原存档保留。',row(button('openShowcase','参观示范城','main'))))+
    card('市政金 '+cash(),'领取后可直接试建和升级。',
     row(button('testGrant','领取 50,000 金币和各 200 份物资','main')))+
    card('市长 Lv.'+levels.length,'所有建筑和玩法已开放。试乘可直接体验设施。',
     row(button('explore','自由探索'))+'<div class="bayRideList">'+Object.values(C).filter(d=>d.reward).map(d=>button('demo:'+d.id,'试乘 '+d.name)).join('')+'</div>')+
    card('城市时钟',clockLabel(),row(button('testTime:480','早上 08:00'),button('testTime:750','中午 12:30'),button('testTime:1200','晚上 20:00')))+
    card('天气',life.climates[s.weather],row(...R.weather.map(key=>button('testWeather:'+key,life.climates[key]))))+
    row(button('life','星湾生活'),button('exitTest','返回正式城市')))
  }
  function guideTap(){
   if(dev){testTools();return}
   const now=performance.now();
   guideTaps=now-lastGuideTap<1350?guideTaps+1:1;
   lastGuideTap=now;
   if(guideTaps!==7)return;
   guideTaps=0;
   modal('enterTest','星湾岛测试工具',note('首次进入会复制当前城市。测试资源和后续进度分开保存。')+
    row(button('dismiss','取消'),button('enterTest','进入测试存档','main')))
  }
  function tasks(){
   const t=activeTask(),m=model.m,next=levels[m.level];
   const lead=t?card('第 '+(s.quest+1)+' 项 · '+t[0],t[1]+ '<br>奖励 '+(50+s.quest*10)+' 市政金',row(done()?button('claim','领取奖励','main'):button('guide','去完成','main'))):card('新篇章 · 星湾共建季',civic.track()+'。三位新伙伴正在征集建设方案。');
   modal('tasks',model.mayorName+'市长任命书 · '+s.quest+'/20',row(button('arcade',icon('star')+' 小游戏中心','main paLaunch'),button('atlas','地名地图'))+row(button('civic',civic.engine.open()?'星湾共建季 · '+civic.track():'共建工程预览 · Lv.4 开启','main'))+(s.quest===0?note(model.mayorName+'，风暴后的星湾岛只剩一个街区。请把旧路接起来，让每一扇窗重新亮灯。'):'')+lead+
    card('市长 Lv.'+m.level+(next?' → Lv.'+(m.level+1):' · 已达最高等级'),
     (next?'人口达到 '+next+' 人即可升级，还差 '+(next-m.pop)+' 人。<br>新建或升级住宅，接通道路并保证水和魔力充足。<br>':'')+
     '当前人口 '+m.pop+' 人 · 历史最高 '+s.peak+' 人<br>市长等级按历史最高人口计算，人口减少不会降级。')+
    '<div class="bayList">'+missions.map(([label],i)=>'<div class="'+(i===s.quest?'now':'')+'">'+(i<s.quest?'✓ ':i+1+'　')+label+'</div>').join('')+'</div>')
  }
  function guide(){
   const key=activeTask()[3];
   if(key==='find'){
    const i=s.lots.findIndex((b,i)=>b?.id==='home'&&model.m.active.has(i)&&b.lv<5);
    if(i<0)return buildMode('home');
    view.focus(i);inspect(i);return
   }
   if(C[key]){
    if(!model.unlocked(C[key])){toast('先升级住宅，提高人口');return finance()}
    buildMode(key);suggest();return
   }
   actions[key]()
  }
  const cargoArt=[
   ['#c58347','M5 23 24 6Q37 4 39 18L19 37Q6 39 5 23Z','M6 22Q18 17 20 36M12 27l3 4M19 19l10-9'],
   ['#e5ac60','M4 24 26 7 40 13 40 21 18 38 4 32Z','M4 24l14 6 22-17M18 30v8M12 24l14-11'],
   ['#9bafbc','M4 29 10 14 25 7 36 16 40 29 27 37 11 35Z','M10 14l11 6 15-4M21 20l6 17'],
   ['#c98a53','M7 9H37V33H34V38H29V33H15V38H10V33H7Z','M7 21h30M20 15h4M20 27h4'],
   ['#f7c64c','M22 34Q8 31 9 21L18 24Q9 20 12 11L19 15 22 4 26 15 34 11Q34 20 26 24L36 21Q35 31 22 34Z','M22 39V14M14 16l8 7 8-7M14 26l8 5 8-5'],
   ['#f4dfab','M16 13 12 6H32L28 13Q48 39 26 38H17Q-2 37 16 13Z','M15 13h14M22 31v-9M18 24l4 3 4-3'],
   ['#efab4b','M5 26Q7 10 27 9Q42 10 39 25Q32 37 12 35Q3 35 5 26Z','M12 16l5 6M21 12l5 6M30 10l4 5'],
   ['#73bd77','M21 35Q2 32 5 15Q19 14 21 27Q18 7 38 6Q42 26 25 29Z','M21 39l3-13 9-13M21 35 11 21'],
   ['#ed8584','M16 6H28V16A13 13 0 1 1 16 16Z','M16 11h12M17 26h10M22 21v10'],
   ['#92b3f5','M22 3 37 15 33 31 22 41 10 31 6 15Z','M6 15l11 3 5-15 6 15 9-3M17 18l5 23 6-23Z'],
   ['#fff5dc','M12 34Q0 30 7 19Q4 10 15 10Q23 0 30 11Q41 10 38 22Q44 33 31 35Q22 42 12 34Z','M14 26q-4-9 7-10 12 0 8 10-6 7-9 0'],
   ['#bd95df','M5 18 27 7 39 14V29L18 38 5 32Z','M5 18l13 7 21-11M18 25v13M5 25l13 6 21-10'],
   ['#85b5c7','M4 29 9 17 28 8 36 12 40 24 17 36Z','M9 17l9 4 18-9M18 21l-1 15M23 24l10-5']
  ];
  function cargo(k){
   const [color,shape,detail]=cargoArt[k];
   return '<svg class="bayCargo" viewBox="0 0 44 44" aria-hidden="true" stroke="#574736" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path fill="'+color+'" d="'+shape+'"/><path fill="none" d="'+detail+'"/></svg>'
  }
  function shortages(needs){
   return Object.entries(needs).filter(([k,n])=>qty(k)<n).map(([k,n])=>{
    const g=G[k],site=g.site;
    return '<div class="bayShort"><b>缺'+g.name+' ×'+(n-qty(k))+'</b>'+
     (model.m.has(site)?button('makeGood:'+k,'去生产'):'')+button('source:'+k,(model.m.has(site)?'增建':'建')+C[site].name+' ›')+'</div>'
   }).join('')
  }
  function orders(){
   const [who,title,desc,g,n]=events[s.event],r=G[g];
   modal('orders','居民委托',card(who+' · '+title,desc)+
    card(cargo(g)+r.name+'　'+qty(g)+' / '+n,'奖励 '+(n*r.price+45)+' 市政金 · '+C[r.site].name,
     shortages({[g]:n})+row(button('swap','换一件'),button('send','交付','main',qty(g)<n)))+note('累计完成 '+s.orders+' 件。换委托不会损失物品。'))
  }
  let workFilter=0,inStock=false,targetGood=-1;
  function production(keep=false){
   const lines=s.jobs.slice().sort((a,b)=>a.end-b.end).map(j=>'<div><b>'+G[j.g].name+' ×'+G[j.g].yieldCount+'</b> <span data-end="'+j.end+'"></span></div>').join('');
   const recipes=G.map((g,k)=>({g,k,error:model.orderError(k),active:model.m.has(g.site)}));
   const list=recipes.filter(r=>workFilter===0||(workFilter===1?!r.error:r.active));
   if(targetGood>=0)list.sort((a,b)=>Number(b.k===targetGood)-Number(a.k===targetGood));
   const toolbar='<div class="bayTools">'+row(button('collect','全部收取','main'),button('stock','仓库 ›'))+
    '<div class="bayTabs">'+['全部','可生产 '+recipes.filter(r=>!r.error).length,'已接通'].map((t,i)=>button('workFilter:'+i,t,workFilter===i?'sel':'')).join('')+'</div></div>';
   const cards=list.map(({g,k,error,active})=>{
    const d=C[g.site],missing=shortages(g.needs),site=model.existing(g.site);
    const action=!active?(site>=0?button('locate:'+site,'查看断路处'):button('source:'+k,model.unlocked(d)?'建'+d.name+' ›':unlockText(d)+' ›')):
     !model.m.ratio?button('finance','恢复供水和魔力'):error&&!missing?button('source:'+k,'排满 · 增建工坊 ›'):
     !error?button('produce:'+k,'生产 1 批','main')+button('batch:'+k,'3 批','',!!model.orderError(k,3),g.name+'生产 3 批'):'';
    return '<article class="bayCard bayRecipe"><div>'+cargo(k)+'<div><b>'+g.name+' ×'+g.yieldCount+'</b><small>'+d.name+(active&&model.m.ratio?' · '+Math.ceil(g.seconds*(100-R.partnerBonus(s,1))/100/model.m.ratio)+' 秒':'')+'</small></div><span>库存 '+qty(k)+'</span></div>'+
     (Object.keys(g.needs).length?note(textCost(g.needs)):'')+missing+(action?row(action):'')+'</article>'
   }).join('');
   modal('work','生产工坊',(lines?'<div class="bayList bayQueue">'+lines+'</div>':'')+
    '<div class="bayRecipes">'+cards+'</div>'+(!cards?row(button('workFilter:0','暂无匹配配方 · 查看全部')):'')+note('每座工坊可排 3 批，离岛后继续生产。'),keep,toolbar);times()
  }
  function times(){
   sheet.querySelectorAll('[data-end]').forEach(el=>{
    const t=Math.ceil((Number(el.dataset.end)-Date.now())/1000);
    el.textContent=t>0?t+' 秒':'✓ 可收取';el.parentElement.classList.toggle('now',t<=0)
   });
   const c=sheet.querySelector('[data-bay=collect]'),count=ready();
   if(c){c.disabled=!count;c.textContent=count?'全部收取 · '+count+' 批':'暂无可收取'}
  }
  function stock(keep=false){
   const toolbar='<div class="bayTools"><div class="bayBook"><b>共 '+s.inventory.reduce((a,b)=>a+b,0)+' 件</b>'+button('inStock',inStock?'✓ 有库存':'有库存',inStock?'sel':'')+button('work','生产 ›')+'</div></div>';
   modal('stock','港口仓库','<div class="bayGrid">'+G.map((g,k)=>!qty(k)&&inStock?'':button(qty(k)?'sell:'+k:'makeGood:'+k,cargo(k)+'<b>'+g.name+' ×'+qty(k)+'</b><strong>'+(qty(k)?'售 1 件 · +'+g.price:'去生产 ›')+'</strong>','bayLot')).join('')+'</div>'+
    (inStock&&!s.inventory.some(Boolean)?note('还没有库存，去生产一些物资吧。'):'')+row(button('orders','居民委托')),keep,toolbar)
  }
  function enqueue(k,n){if(apply(()=>model.order(k,n))){production(true);toast(G[k].name+' · 已安排 '+n+' 批')}}
  // The harbour illustration follows the city's day/night palette.
  const beacon=`<svg class="bayBeacon" viewBox="0 0 205 90" aria-hidden="true">
   <circle fill="#ffda89" cx="71" cy="50" r="15"/>
   <path class="bayCrescent" d="M75 35a15 15 0 0 0 10 24A15 15 0 0 0 75 35"/>
   <path fill="#8cc5b2" d="M0 82Q35 72 53 57Q65 50 81 60Q119 36 151 57Q180 69 205 48V90H0"/>
   <path fill="#427c79" d="M48 90Q72 62 108 63Q119 49 143 64Q178 53 205 69V90"/>
   <path fill="#fff2a0" opacity=".57" d="M99 29L12 13L12 47L99 35Z"/>
   <g stroke="#234856" stroke-width="2" stroke-linejoin="round">
    <path fill="#fff0bd" d="M95 35H106L112 72H89Z"/>
    <path fill="#dd684d" stroke="none" d="M95 42H106L108 52H93ZM92 60H109L111 69H90Z"/>
    <path fill="#ffe78e" d="M94 26H107V36H94Z"/><path fill="#d75d42" d="M90 26L100 18L111 26Z"/>
    <path d="M89 36H112M100 18V13M100 55V58"/><path fill="#ffeed5" d="M111 60H130V74H111Z"/>
    <path fill="#cb563e" d="M108 61L113 54H128L133 61Z"/>
   </g>
   <path fill="#265b59" d="M60 83L85 68L138 72L167 84Z"/>
   <path fill="#60b7b8" d="M0 78Q32 71 73 79T140 78T205 76V90H0"/>
   <path fill="none" stroke="#fff2c4" stroke-width="2" stroke-linecap="round" d="M60 27q4-4 8 0q3-6 8-5M41 37q3-3 6 0q3-4 6-3M55 82h18m70-1h22m-42 5h17"/>
  </svg>`;
  function bond(id){
   const f=s.friends[id],given=f.gift===s.day;
   return '<div class="bayTrust"><b>'+icon('heart')+'亲密度 <span>'+f.score+' / 12</span></b>'+
    '<small>'+(f.score>=6?'解锁了遗迹故事':'达到 6 点可听遗迹故事')+'</small></div>'+
    button('gift:'+id,given?'今日已送':'赠送面包','bayGift',given)
  }
  function people(){
   const list=[...view.actors].sort((a,b)=>s.friends[b.id].joined-s.friends[a.id].joined||R.calendar.arrivals[a.id].population-R.calendar.arrivals[b.id].population);
   const next=list.find(a=>!s.friends[a.id].joined);
   const fresh=list.find(a=>{
    const f=s.friends[a.id];return f.joined&&!f.read&&R.calendar.arrivals[a.id].population
   });
   modal('people','街坊行踪',row(button('explore','自由探索','main'),button('life','星湾生活'),button('calendar','星湾历'))+
    (civic.engine.open()?row(button('civic','共建伙伴 · 汐禾、阿榛与绯音','main')):'')+
    note('历史人口 '+s.peak+' · '+(next?'达到 '+R.calendar.arrivals[next.id].population+' 人时，'+next.name+'将抵达。':'街坊已全部到齐。'))+
    (fresh?row(button('arrival:'+fresh.id,'欢迎新街坊 · '+fresh.name+'的来信 ›','main')):'')+
    '<div class="bayDirectory">'+list.map(a=>{
     const f=s.friends[a.id],need=R.calendar.arrivals[a.id].population;
     return '<div class="bayResident">'+button('watch:'+a.id,badge(a.id)+
      '<span><b>'+a.name+'</b><small data-live="'+a.id+'">'+a.status+'</small></span><strong>'+(f.joined?'跟随 '+icon('arrow'):need+' 人')+'</strong>','bayNeighbor',a.from<0)+
      (f.joined&&life.address(a.id)>=0?button('visitHome:'+a.id,'串门','bayVisit',false,'去'+a.name+'家串门'):'')+
      (f.joined?button('arrival:'+a.id,f.welcomed?'回信':'来信','bayLetter'+(f.welcomed?' read':'')):'')+'</div>'
    }).join('')+'</div>')
  }
  function watch(i){
   if(watching<0)reset();else dismiss();
   if(!view.follow(i))return toast('先铺路接通市政厅');
   watching=i;first=paused=false;nearRide=-1;dialogCycle=0;hint();watchPanel()
  }
  function watchPanel(){
   const a=view.actors[watching];
   foot.innerHTML='<section class="bayPlan bayFollow">'+badge(a.id)+'<b>'+a.name+'</b><p class="bayNote" '+(fitting?'':'data-live="'+watching+'"')+'>'+(fitting?a.outfit:a.status)+'</p>'+
    button('prev',icon('arrow'),'bayPrev',false,'上一位')+button('next',icon('arrow'),'bayNext',false,'下一位')+
    (fitting?row(button('turnFit:-1','↶','',false,'向左转'),button('endFit','返回衣橱','main'),button('turnFit:1','↷','',false,'向右转')):
    row(button('eyes',first?'跟随视角':'第一人称'),button('talk',icon('chat')+'聊聊','main'),
     first?button('pauseWalk',paused?'继续走':'停下看看'):'',nearRide>=0?button('ride:'+nearRide,'游玩 · '+C[s.lots[nearRide].id].name,'main'):'',button('cancel','回到建设')))+'</section>'
  }
   const mini=$('.bayMini'),miniPen=mini.getContext('2d');
  function drawMini(){
   mini.hidden=!exploring&&(!first||watching<0)||play.active||!!page;
   if(mini.hidden||!miniPen)return;
   const k=mini.width/R.N,p=exploring?view.walker:view.actors[watching].root.position;
   miniPen.fillStyle='#a4c884';miniPen.fillRect(0,0,mini.width,mini.height);
   for(const [i,anchor] of model.m.occupied){
    const b=s.lots[anchor];
    miniPen.fillStyle=b.id==='road'?'#ead6a9':C[b.id].reward?'#774e93':b.id==='hall'?'#346d67':'#bd8661';
    miniPen.fillRect(x(i)*k,z(i)*k,k,k)
   }
   miniPen.beginPath();miniPen.arc((p.x+.5)*k,(p.z+.5)*k,3.5,0,Math.PI*2);
   miniPen.fillStyle='#fff8d8';miniPen.fill();miniPen.strokeStyle='#28564d';miniPen.stroke()
  }
  function nearestRide(){
   const actor=view.actors[watching];if(!actor||actor.from<0)return -1;
   const pos=actor.root.position,entrances=[];
   for(const i of model.m.active){
    const b=s.lots[i];if(!C[b.id].reward)continue;
    const door=R.doors(i,b.id,b.rot)[0];
    const distance=Math.hypot(pos.x-x(door),pos.z-z(door));
    if(distance<1.05)entrances.push([i,distance])
   }
   return entrances.sort((a,b)=>a[1]-b[1])[0]?.[0]??-1
  }
  function talk(id=watching,opening=null){
   const a=view.actors[id];if(!a||play.active)return;
   conversation=opening||StarbayPlay.reaction(model,a,dialogCycle++);
   if(!conversation)return;
   const party=R.calendar.party(s);
   if(!opening&&!s.friends[id].welcomed&&R.calendar.arrivals[id].population&&dialogCycle===1)conversation={line:'刚搬来星湾岛，请多关照！',more:R.calendar.arrivals[id].story};
   else if(!opening&&party&&dialogCycle===1)conversation={...conversation,line:'今天是'+party.name+'！我穿上了「'+a.outfit+'」。',more:party.quest+'。点左上方的日期，就能看今天的活动。'};
   const next=[dialogCycle,dialogCycle+1].find(n=>StarbayPlay.reaction(model,a,n)?.line!==conversation.line);
   life.greet(a.id);setPause(true);clearMove();
   const lot=conversation.lot,b=s.lots[lot];
   page='talk';sheet.hidden=false;sheet.classList.add('bayConversation');
   sheet.innerHTML='<section class="bayPanel bayChat" role="dialog" aria-modal="true" aria-label="'+a.name+'的对话" tabindex="-1">'+
    '<header>'+beacon+badge(a.id)+'<div><h2>'+a.name+'</h2><small>'+a.status+'</small></div>'+
    button('dismiss',icon('close'),'bayOrb',false,'关闭对话')+'</header>'+
    '<div class="bayBody"><div class="bayWords"><p>'+conversation.line+'</p><p>'+conversation.more+'</p></div>'+
    '<div class="bayBond" aria-live="polite" data-friend="'+a.id+'">'+bond(a.id)+'</div>'+
    '<div class="bayRow bayReplies">'+
    (!exploring&&b&&model.m.active.has(lot)?button('lead','带我看看','main'):'')+
    (nearRide>=0?button('ride:'+nearRide,'一起去游玩','main'):'')+
    (!s.friends[a.id].welcomed&&R.calendar.arrivals[a.id].population?button('arrival:'+id,'入住来信'):'')+
    (s.friends[a.id].score>=6?button('friendStory','听遗迹故事'):'')+
    (next!=null?button('moreTalk:'+next,'再聊聊'):'')+button('dismiss','我知道了','main')+'</div></div></section>';
   $('.bayChat').focus({preventScroll:true})
  }
  function clockLabel(){return String(Math.floor(s.minute/60)).padStart(2,'0')+':'+String(s.minute%60).padStart(2,'0')}
  function setTime(minute){
   const oldHour=Math.floor(s.minute/60);s.minute=minute;
   const dark=minute>=1140||minute<390;
   if(dark!==s.night){s.night=dark;view.rebuild();hud();save()}
   const time=$('.bayTime');if(time)time.textContent=yearbook.label();
   if(page==='calendar'&&oldHour!==Math.floor(minute/60)&&(minute<60||R.calendar.feast(s.day)?.hour===Math.floor(minute/60)))yearbook.refresh()
  }
  const stick=$('.bayStick'),knob=stick.firstElementChild,held=new Set();
  let pointer=null,axisX=0,axisY=0;
  function clearMove(){
   held.clear();pointer=null;axisX=axisY=0;knob.style.transform=''
  }
  function explore(nearby,heading){
   reset();
   if(!view.enterWalk(nearby,heading))return toast('市政厅旁需要一格空地供探索入口使用');
   exploring=true;root.classList.add('bayExploring');explorePanel();updateExplore();hint()
  }
  function explorePanel(){
   foot.innerHTML='<section class="bayPlan bayWalk"><b>自由探索</b> <span class="bayHeading"></span>'+
    note(matchMedia('(pointer: coarse)').matches?'摇杆移动 · 拖动街景环顾':'WASD 或方向键移动 · Shift 快跑 · 拖动环顾 · E 互动')+
    '<div class="bayRow bayContact"></div>'+row(button('photo','拍照'),button('cancel','回到建设'))+'</section>';
   nearWalker=null
  }
  function updateExplore(){
   if(view.room.active)return;
   stick.hidden=!exploring||!!page||play.active||!!train;
   if(!exploring||page||play.active||train)return;
   const target=view.walkingTarget(),a=target?.a,i=target?.lot;
   const building=target?.building,ruin=target?.ruin;
   const heading=$('.bayHeading'),p=view.walker;
   if(heading&&p){
    const label=address(R.at(Math.round(p.x),Math.round(p.z)));
    if(heading.textContent!==label)heading.textContent=label
   }
   const key=[a?.id??-1,i??-1,building??-1,ruin].join(':');
   if(key===nearWalker)return;
   nearWalker=key;
   const controls=$('.bayContact');if(!controls)return;
   controls.innerHTML=(a?button('walkTalk:'+a.id,'和'+a.name+'聊天','main'):'')+
    (i!=null?button('ride:'+i,'游玩 · '+C[s.lots[i].id].name,'main'):'')+
    (building!=null?buildingButton(building):'')+(ruin?button('ruin','进入遗迹','main'):'');
   controls.hidden=!a&&i==null&&building==null&&!ruin
  }
  function buildingButton(i){
   const id=s.lots[i].id;
   if(C[id].population)return (life.roomKind(i)?button('interior:'+i,'进入展厅'):'')+(id==='eiffel'&&!s.lots[i].end?button('deck:'+i,'登塔观景','main',!model.m.active.has(i)):button('museum:'+id,'查看'+C[id].name));
   return button('interior:'+i,'进入'+C[id].name)+(['tram','station'].includes(id)?button('startStop:'+i,'搭电车','',!model.m.active.has(i)):'')
  }
  function stopTransit(){
   if(!train)return;
   const finish=train.path.at(-1);
   train=null;view.ride(null);explore(finish)
  }
  function transitFrame(dt){
   if(!train)return;
   const {path}=train;
   train.t+=motion.matches?0:dt*2.4;
   const i=Math.min(path.length-2,Math.floor(train.t)),a=path[i],b=path[i+1];
   const f=Math.min(1,train.t-i);
   const u=x(a)+(x(b)-x(a))*f,v=z(a)+(z(b)-z(a))*f;
   view.ride({pos:[u,.34+R.streetRise(s,u,v),v],yaw:Math.atan2(x(b)-x(a),z(b)-z(a)),pitch:0});
   if(train.t>=path.length-1)stopTransit()
  }
  function updateStick(e){
   const rect=stick.getBoundingClientRect(),radius=rect.width*.33;
   const dx=e.clientX-rect.left-rect.width/2,dy=e.clientY-rect.top-rect.height/2;
   const length=Math.max(radius,Math.hypot(dx,dy));
   axisX=dx/length;axisY=-dy/length;
   knob.style.transform='translate('+axisX*radius+'px,'+(-axisY*radius)+'px)'
  }
 function cycle(dir){
   const ids=view.actors.filter(a=>a.from>=0).map(a=>a.id);
   if(ids.length)watch(ids[(ids.indexOf(watching)+ids.length+dir)%ids.length])
  }
  Object.assign(actions,{
   harbor,rowBoat,moor,cinema,photo,photoLeft:()=>view.ease(1,-Math.PI/12),photoRight:()=>view.ease(1,Math.PI/12),
   snapshot:()=>{if(lens)capture=true},
   season:i=>{if(['0','1','2','3'].includes(i)){s.season=+i;view.rebuild();save();finance()}},
   cityTour,tourFocus:()=>visitStop(false),tourWalk:()=>visitStop(true),
   shore:()=>{reset();view.showIslet();msg('点空地建造 · 点水面上船')},
   returnQuay:()=>mount({testMode:false}),
   openShowcase:()=>{if(dev&&!demoCity)mount({testMode:true,showcase:true})},
   leaveShowcase:()=>{if(demoCity)mount({testMode:true,showTools:true})},
   guideTap,testTools,enterTest:()=>mount({testMode:true,showTools:true}),
   exitTest:()=>{if(dev)mount({testMode:false})},
   testTime:i=>{if(dev&&[480,750,1200].includes(+i)){setTime(+i);save();testTools()}},
   rideCatch:play.rideCatch,stopTransit,demo:demoRide,explore:()=>explore(),walkTalk:i=>{if(exploring&&view.walkingTarget()?.a?.id===+i)talk(+i)},
   testGrant:()=>{if(dev){window.starbayDebug.grant({coins:50000,allGoods:200});testTools();toast('测试资源已入库')}},
   turnFit:k=>view.turnOutfit(+k*Math.PI/4),endFit:()=>{reset();actions.almanac(1)},people,visitHome:id=>{
    const i=life.address(+id);if(i<0||!s.friends[id]?.joined)return;
    reset();focus=i;view.focus(i);life.room(i,+id)
   },watch:i=>watch(+i),speak:i=>{const opening=speech[i].opinion;watch(+i);talk(+i,opening)},talk,
   moreTalk:n=>{dialogCycle=+n;talk(+$('.bayBond').dataset.friend)},
   eyes:()=>{first=!first;paused=false;view.first(first);setPause(false);watchPanel()},
   pauseWalk:()=>{paused=!paused;setPause(paused);watchPanel()},
   lead:()=>{if(view.lead(watching,conversation?.lot)){paused=false;dismiss();setPause(false);watchPanel()}},
   ride:i=>startRide(+i),leaveRide:endRide,rune:i=>play.rune(+i),beacon:play.beacon,lane:i=>play.lane(+i),cross:play.cross,scenic:play.scenic,hands:play.hands,
   planTurn:()=>{rot=(rot+1)%4;preview()},prev:()=>cycle(-1),next:()=>cycle(1),
   exit:close,dismiss,cancel:reset,catalog:()=>{availableOnly=false;types()},available:()=>{availableOnly=!availableOnly;types()},wonder:wonderPlan,deck:ascend,floor:n=>{if(deck)deck.stop=+n},descend:()=>{const i=deck.i;inspect(i)},museum:openMuseum,museumBack:()=>{dismiss();types()},exhibit:key=>museum(key),road:()=>buildMode('road'),build:id=>buildMode(id),tab:k=>{category=+k;types()},
   tasks,guide,finance,work:()=>{workFilter=0;targetGood=-1;production()},stock:()=>{inStock=false;stock()},orders,place,suggest,
   source:k=>{category=C[G[k].site].group;availableOnly=false;types(+k)},
   makeGood:k=>{workFilter=0;targetGood=+k;production()},
   workFilter:k=>{workFilter=+k;production()},inStock:()=>{inStock=!inStock;stock()},
   quickCollect:()=>{if(apply(model.collect))toast('完工物资已入库')},
   locate:k=>{view.focus(+k);inspect(+k)},relocate:()=>relocate(focus),
   rotate:()=>{if(apply(()=>model.rotate(focus),true))inspect(focus)},
   upgrade:()=>{if(apply(()=>model.upgrade(focus),true))inspect(focus)},
   remove:()=>modal('remove','回收'+C[s.lots[focus].id].name,note('返还 '+model.refund(focus)+' 市政金，已用材料不返还。移除道路可能让附近建筑断路。')+row(button('dismiss','保留'),button('confirm','确认回收','main'))),
   confirm:()=>{if(apply(()=>model.remove(focus),true))reset()},
   tax:()=>{if(apply(model.tax))finance()},aid:()=>{if(apply(model.aid))finance()},
   claim:()=>{if(apply(model.claim)){tasks();sfx('win')}},
   produce:k=>enqueue(+k,1),batch:k=>enqueue(+k,3),
   sell:k=>{if(apply(()=>model.sell(+k)))stock(true)},
   collect:()=>{if(apply(model.collect)){production(true);toast('完工物资已入库')}},
   send:()=>{if(apply(()=>model.exchange(true))){orders();toast('委托完成，报酬已入账')}},
   swap:()=>{if(apply(()=>model.exchange(false)))orders()},
   night:()=>{setTime(s.night?480:1200);save()},
   roomLamp:()=>view.room.toggle(),
   quality:q=>{view.lighting.grade(+q);finance()},
   layers:()=>{if(draftBeat)return;overlay=overlay===''?'roads':overlay==='roads'?'mood':overlay==='mood'?'safety':'';view.mark(focus,!!tool,overlay,tool?{id:tool,src,rot}:null);hint()},
   range:()=>{overlay=overlay==='zone'?'':'zone';view.mark(focus,false,overlay);hint()},
   atlas,district:i=>editName(+i,'area'),axis:k=>editName(editing.i,k),
   streetName:()=>editName(focus,R.streetCells(s,focus,'east').length>=R.streetCells(s,focus,'south').length?'east':'south'),
   saveName:()=>commitName(false),clearName:()=>commitName(true),
   overview:()=>{reset();view.overview()},
   zin:()=>view.ease(1.25),zout:()=>view.ease(.8),turn:()=>view.ease(1,Math.PI/2),center:()=>{if(watching>=0)reset();view.focus(-1)}
  });
  root.addEventListener('click',e=>{
   if(e.target===sheet)return dismiss();
   const b=e.target.closest('[data-bay]');if(!b)return;
   const [key,arg]=b.dataset.bay.split(':');if(key!=='guideTap')guideTaps=0;sfx('tap');actions[key]?.(arg)
  });
  function escape(){if(voyage)moor();else if(cinematic)cinema();else if(lens)photo();else if(deck)actions.descend();else if(train)stopTransit();else if(play.active)endRide();else if(page)dismiss();else if(civic.searching||exploring||watching>=0||terrainTool||tool||focus>=0||overlay)reset();else if(demoCity)actions.leaveShowcase();else if(quay)actions.returnQuay();else close()}
  function construction(){
   return model.m.projects.map(i=>i+'-'+R.phase(s.lots[i])).join(',')
  }
  let n=ready(),sites=construction();
  const interval=setInterval(()=>{
   if(closed||document.hidden)return;
   if(model.tick()){
    save();hud();if(page==='finance'){const b=sheet.querySelector('[data-bay=tax]');if(b)b.textContent='领取税款 · '+s.tax}if(!tool&&focus<0)dock()
   }
   const badge=$('.bayShield b');
   if(badge&&badge.textContent!==String(guard.score))badge.textContent=guard.score;
   if(page==='safety'){
    if($('.bayDispatch'))$('.bayDispatch').textContent=statusText();
    $('.bayGuardSummary b').textContent=assessment();
    $('.bayGuardSummary strong').firstChild.nodeValue=guard.score;
    for(const a of guard.districts){
     const item=$('.bayBeat[data-zone="'+a.zone+'"]');
     if(item){item.querySelector('strong').textContent=a.score+' 分';item.querySelector('small').textContent=summary(a)}
    }
   }
   if(overlay==='safety'&&!tool&&guard.lastMap!==guard.scores){
    guard.lastMap=guard.scores;view.mark(focus,false,overlay)
   }
   const current=construction();
   if(current!==sites){
    sites=current;view.rebuild();save();
    if(!page&&!tool&&focus>=0&&C[s.lots[focus]?.id]?.population&&!s.lots[focus].end&&$('.bayProgress')?.textContent!=='工程已竣工'){
     inspect(focus);toast('奇观落成 · '+C[s.lots[focus].id].name)
    }
    if(page==='finance')finance()
   }
   const status=$('.bayProgress');
   if(status&&s.lots[focus])status.textContent=progress(s.lots[focus]);
   if(page==='work')times();
   if(watching>=0&&!play.active){
    const i=nearestRide();if(i!==nearRide){nearRide=i;watchPanel()}
   }
   if(watching>=0||page==='people')root.querySelectorAll('[data-live]').forEach(el=>{
    const status=view.actors[el.dataset.live].status;if(el.textContent!==status)el.textContent=status
   });
   if(n!==ready()){n=ready();refreshNotices();if(!tool&&focus<0)dock()}
  },500);
  const keyboard=new AbortController();
  window.addEventListener('keydown',e=>{
   if(voyage){if(walkKeys.has(e.code)){held.add(e.code);e.preventDefault()}return}
   if(cinematic){if(e.code==='Space'||e.code==='Enter')cinema();return}
   if(page==='puzzle'){arcade.key(e);return}
   if(e.code==='KeyP'&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&(!page||page==='finance')){photo();return}
   if(lens&&e.code==='KeyE')return;
   if(view.room.active){
    if(walkKeys.has(e.code)){held.add(e.code);e.preventDefault()}
    if(e.code==='KeyE'&&!e.repeat)dismiss();
    return
   }
   if(exploring&&!page&&!play.active&&!train&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
    if(walkKeys.has(e.code)){held.add(e.code);e.preventDefault()}
    if(e.code==='KeyE'&&!e.repeat){
     const target=view.walkingTarget();
     if(target?.lot!=null)startRide(target.lot);
     else if(target?.ruin)actions.ruin();
     else if(target?.building!=null){const i=target.building;if(life.roomKind(i))actions.interior(i);else if(C[s.lots[i].id].population)actions.museum(s.lots[i].id)}
     else if(target?.a)talk(target.a.id)
    }
   }
   if(!play.active)return;
   const lane={ArrowLeft:-1,ArrowUp:0,ArrowRight:1}[e.key];
   if(lane!=null){e.preventDefault();play.lane(lane)}
  },{signal:keyboard.signal});
  const walkKeys=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight']);
  const bind=(el,key,fn)=>el.addEventListener(key,fn,{signal:keyboard.signal});
  bind($('.bayField'),'click',()=>{if(cinematic)cinema()});
  bind(window,'keyup',e=>held.delete(e.code));bind(window,'blur',clearMove);
  bind(document,'visibilitychange',clearMove);
  bind(stick,'pointerdown',e=>{
   if(pointer!==null)return;
   pointer=e.pointerId;stick.setPointerCapture(pointer);updateStick(e)
  });
  bind(stick,'pointermove',e=>{if(e.pointerId===pointer)updateStick(e)});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])bind(stick,event,e=>{
   if(e.pointerId===pointer)clearMove()
  });
  if(dev){
   const keys=['wood','plank','stone','furniture','wheat','flour','bread','herb','potion','crystal','wool','fabric','metal'];
   const count=n=>{if(!Number.isSafeInteger(n)||n<0||n>1e8)throw new RangeError('资源数量须为 0 到 100,000,000 的整数');return n};
   window.starbayDebug=Object.freeze({
    grant({coins=0,allGoods=0,goods={}}={}){
     const more=count(allGoods),money=count(coins);
     for(const key of Object.keys(goods)){if(!keys.includes(key))throw new RangeError('未知物资 '+key);count(goods[key])}
     s.money=Math.min(1e12,s.money+money);
     s.inventory=s.inventory.map((n,i)=>Math.min(1e12,n+more+(goods[keys[i]]||0)));
     save();hud();if(page==='finance')finance();if(page==='stock')stock(true);if(tool)preview();
     return {coins:s.money,goods:Object.fromEntries(keys.map((key,i)=>[key,s.inventory[i]]))}
    }
   })
  }
  save();hud();dock();if(showTools)testTools();else if(arcadePreview)actions.arcade();
  if(quay){view.adjust(.85,-.34);cinema();toast('星湾岛 · 海湾街区　轻点画面退出漫游')}
  if(demoCity){view.focus(R.at(23,19));view.adjust(.24,-.3)}
  let bubbleTime=0,clockCarry=0;
  const pressed=(a,b)=>Number(held.has(a)||held.has(b));
  return {frame(gl,dt,width,height,reduced){
   if(voyage)return voyage.frame(gl,dt,width,height,reduced,
    axisX+pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft'),
    axisY+pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown'));
   if(page==='puzzle'){arcade.frame();return}
   if(!document.hidden){
    safetyFrame(dt);
    if(!fitting)clockCarry+=dt*2.5*s.speed;
    const elapsed=Math.floor(clockCarry);
    if(elapsed){
     clockCarry-=elapsed;
     const midnight=s.minute+elapsed>=1440;
     if(midnight)life.advanceDay();
     setTime((s.minute+elapsed)%1440);
     if(midnight){
      hud();save();
      const event=R.calendar.feast(s.day);
      if(!page)msg(event?'今天是'+event.name+' · 点日期查看活动':yearbook.label())
     }
    }
   }
   if(view.room.active||exploring&&!page&&!play.active&&!train)(view.room.active?view.room.move:view.walk)(dt,
    axisX+pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft'),
    axisY+pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown'),pressed('ShiftLeft','ShiftRight'));
   play.pose(dt);transitFrame(dt);if(deck)liftFrame(dt,reduced);view.frame(gl,dt,width,height,reduced);play.projectTargets();drawSigns();
   if(capture){capture=false;exportPhoto(gl.domElement)}
   bubbleTime+=dt;if(bubbleTime>=.08){bubbleTime=0;updateBubbles(performance.now());drawMini();updateExplore()}
  },escape,dispose(){
   closed=true;clearInterval(interval);clearTimeout(timer);keyboard.abort();voyage?.dispose();arcade.dispose();play.stop();view.dispose();save();
   if(dev)delete window.starbayDebug
  }}
 }
 start.html=html;window.startStarbay=start
})();

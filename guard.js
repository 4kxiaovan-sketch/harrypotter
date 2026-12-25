// Shadow encounters are an optional, local campaign. Only completed events
// and preferences persist. Combat never writes the hero's arena coordinates.
window.createGuard=function({S,b,panel,save,sync,sfx,toast,mail,icon,room,close,goto,wardrobe,enter,world}){
 const G=window.Shadows,raw=S.guard||{},safe=(v,limit=9999)=>Number.isInteger(v)&&v>=0&&v<=limit?v:0;
 const state=S.guard={wins:safe(raw.wins,127),reviews:safe(raw.reviews,127),xp:safe(raw.xp,999999),crystals:safe(raw.crystals,999999),
  rank:safe(raw.rank,5),auto:raw.auto!==false,ultimate:safe(raw.ultimate,6),skipped:raw.skipped===true,fail:Array.from({length:7},(_,i)=>safe(raw.fail?.[i],99))};
 const enemies=[
  ['木子的训练场','邮局林地','先走位，练习闪避和防御，再用魔法击中靶心。木子会一步步带你练习。','黑信里掉出一小块银镜。镜面上竟然有六枚会动的邮戳。木子把镜子交给了绵绵。','shield 护盾|move 移动|dodge 闪避',24,0,0],
  ['禁林绒蛛','西侧禁林','它把信封织进了蛛网。躲开紫色蛛网，别让它缠住你的脚。','苹果堆下藏着一张信纸，收件人一栏写着「记得真相的人」。','web 蛛网|escape 逃脱|spider 蜘蛛',144,-15,-3.6],
  ['暴躁魔法书','星轨山谷','红圈出现后快离开。它合上书页扑空时，攻击会造成双倍伤害。','书页里夹着一幅素描，画中人透过镜子看见了一双眼睛。','page 书页|bite 咬|mirror 镜子',172,13.32,-4.32],
  ['失控扫帚','北坡飞行道','它盯上了信袋！看清冲锋路线，向两侧闪避，等扫帚撞到边缘再反击。','扫帚尾巴上粘着黑色墨水。风一吹，墨迹在信纸上拼出了「密室」。','charge 冲锋|wind 风|turn 转向',182,-6.68,-8.36],
  ['斗篷幽灵','月影湖畔','保持距离！光圈亮起时，幽灵会吸走圈内的魔力。','幽灵交给绵绵一张泛黄的剪报。上面说，密室里有一颗能腐蚀纸张的毒牙。','cloak 斗篷|drain 吸走|light 光',174,15.28,3.71],
  ['盔甲卫兵','禁林石门 · 精英','正面有盾。等它举剑锁定方向，冲到背后。重击落空时，护盾会短暂失效。','头盔里传来留言「用镜子送回凝视，用蛇牙刺穿日记」。集齐前五枚邮戳，就能打开密室的门。','armour 盔甲|behind 后面|weakness 弱点',228,.26,-8.23],
  ['墨渊蛇王','地下密室 · 首领','先躲墨弹和扫尾，再把石镜转向蛇王。日记出现后，取蛇牙刺破它，才能打破恢复魔法。','日记散作墨点。白白把六枚邮戳叠在一起，信纸浮出最后一行字「真正困住我的，是那本书」。绵绵把第八封信寄回钟楼，岛上的记忆重新连在了一起。','fang 毒牙|diary 日记|reflect 反射',690,16.46,10.94]
 ].map(([name,place,hint,end,words,hp,x,z],i)=>({i,name,place,hint,end,hp,x,z,words:words.split('|').map(pair=>pair.split(' '))}));
 const moves=['暖心来信','极速冲刺','时间回溯','荆棘缠绕','星辰护盾'];
 const effects=['恢复 2 颗心','沿当前方向突进并造成伤害','回到 3 秒前的位置，恢复部分损失的生命','定身敌人，召来两颗小芽帮忙','生成抵挡伤害的星光屏障'];
 const ultimates=['千封来信','飞行旋风','双铃停时','流萤花园','群星坠落','星时花园'];
 const ultEffects=['信封连续追击','风暴持续卷击','停时 4 秒，首领减速','持续治疗并攻击','连续落下流星','减速、治疗和追击'];
 const attacks=['飞信','风刃','时间波纹','魔法种子','星光弹','红蜡飞信'];
 const won=i=>!!(state.wins&(1<<i)),trained=()=>won(0)||state.skipped;
 const stamps=()=>enemies.slice(1).filter(e=>won(e.i)).length;
 const level=()=>Math.min(20,1+Math.floor(state.xp/45));
 const available=i=>i===0||trained()&&(i<5||i===5&&stamps()>=2||i===6&&(state.wins&62)===62);
 const next=()=>!trained()?0:enemies.slice(1).find(e=>!won(e.i))?.i??6;
 const condition=i=>!trained()?'先跟木子训练':i===5?'先收集 2 枚邮戳':'先击败四只怪物和盔甲卫兵';
 const btn=(label,fn,on=false,extra='')=>b(label,fn,'gBtn'+(on?' hot':''),extra);
 const row=(...a)=>'<div class="gRow">'+a.join('')+'</div>';
 const note=s=>'<p class="gNote">'+s+'</p>';
 const card=(title,body)=>'<section class="gCard"><strong>'+title+'</strong>'+note(body)+'</section>';
 function learned(i){return !wardrobe.missing(wardrobe.sets[i][1]).length}
 function kit(look=S.wardrobe.look){
  const [hat,face,coat,hand,pin]=look;
  const match=wardrobe.sets.map(([,parts])=>parts.slice(0,4).reduce((n,x,j)=>n+Number(x===look[j]||j===1&&x===5&&look[j]===1),0));
  const set=match.indexOf(Math.max(...match)),pieces=match[set];
  const ultimate=state.ultimate&&learned(state.ultimate-1)?state.ultimate-1:pieces===4&&learned(set)?set:ultimates.findIndex((_,i)=>learned(i));
  return {hat,face,coat,hand,pin,pieces,set,ultimate,attack:attacks[hand],skill:moves[coat],special:ultimate<0?'蓄力星火':ultimates[ultimate],rank:state.rank,level:level(),evening:S.evening}
 }
 function summary(look){
  const a=kit(look);return a.attack+' · '+a.skill+' · '+a.special
 }
 const mountEl=document.querySelector('#guard'),members=[];
 let battle=null;
 function refresh(){
  mountEl.hidden=S.journey.intro!==7;
  mountEl.classList.toggle('first',!trained());
  members.forEach(({i,g})=>g.visible=S.journey.intro===7&&available(i))
 }
 function mount({sc,thing,shade}){
  enemies.slice(1).forEach(({i,name,x,z})=>{
   const g=G.group(sc,x,0,z),m=G.monster(i);g.add(m);m.scale.setScalar(i===6?.74:.91);
   shade(g,0,0,1.92,1.35);
   const mark=G.gem(g,'#fbd779',0,2,0,.103,.191,.103);
   members.push({g,m,i,mark});
   thing('shadow'+i,x,z,name,'查看暗影',1.96,1.79,{kind:'shadow',model:g,index:i})
  });
  refresh()
 }
 function animate(t,player){
  for(const {g,m,i,mark} of members){
   if(!g.visible)continue;
   const near=player.distanceToSquared(g.position)<11;
   m.userData.pose(t+i);m.rotation.y=near?Math.atan2(player.x-g.position.x,player.z-g.position.z):.54*Math.sin(t*.69+i);
   mark.visible=!won(i);mark.position.y=2.02+.083*Math.cos(2*t+i);mark.rotation.y=t*2
  }
 }
 function map(g){
  for(const {g:m,i} of members)if(m.visible){
   g.fillStyle=won(i)?'#655b8a':'#953c78';g.strokeStyle='#fff1ae';g.lineWidth=.31;
   g.beginPath();g.arc(m.position.x,m.position.z,.69,0,Math.PI*2);g.fill();g.stroke()
  }
 }
 function photo(i){
  return wardrobe.snapshot('暗影'+i,[],0,()=>{
   const m=G.monster(i);m.scale.setScalar(i===6?.81:i===1?.84:1);return m
  })
 }
 const thumb=i=>'<img alt="" src="'+photo(i)+'">';
 function hub(tab=0){
  const n=next(),complete=stamps()===6;
  let html='<div class="gBanner"><span>守护 Lv.'+level()+'　·　结晶 '+state.crystals+'</span><b>第八封信</b><div>'+enemies.slice(1).map(e=>'<i class="'+(won(e.i)?'lit':'')+'">✦</i>').join('')+'　'+stamps()+' / 6 枚邮戳</div></div>'+
   '<div class="gTabs">'+['挑战','技能','图鉴'].map((s,i)=>btn(s,()=>hub(i),tab===i)).join('')+'</div>';
  if(tab===0){
   html+=!trained()?card('木子在林地等你','一封黑信落在邮局门口，六枚暗影邮戳跑向了小岛各处。先用练习靶试试魔法吧。')+row(btn('跟木子训练',()=>start(0),true),btn('跳过训练',()=>{state.skipped=true;commit();hub()})):
    row(btn(complete?'重温密室':'下一站 · '+enemies[n].name,()=>encounter(n),true),btn('训练场',()=>start(0)));
   html+='<div class="gGrid">'+enemies.slice(1).map(e=>b(thumb(e.i)+'<span><b>'+e.name+'</b><small>'+(won(e.i)?'✓ 已收集':available(e.i)?e.place:condition(e.i))+'</small></span>',()=>encounter(e.i),'gEnemy'+(available(e.i)?'':' sealed'))).join('')+'</div>'+
    note('在这里直接挑战，或点「岛上寻踪」去找它。离开战斗不会损失物品。')
  }else if(tab===1){
   const a=kit(),cost=(state.rank+1)*3;
   const hats=['每 15 秒免伤一次','移动加速 15%','移动时减速附近敌人','每 14 秒恢复一颗心','黄昏魔力恢复更快'];
   const faces=['无额外效果','提前看见预警','延长闪避保护','药水多回一颗心','开场能量 +25','提前看见预警'];
   const pins=['铃铛随行','冲刺更频繁','生命上限 +1','护盾持续更久'];
   html+=card(a.attack+'　/　'+a.skill,effects[a.coat]+'。<br>'+hats[a.hat]+' · '+faces[a.face]+' · '+pins[a.pin]+'。')+
    note(wardrobe.sets[a.set][0]+' '+a.pieces+'/4 件 · 2 件攻击增强，3 件缩短技能冷却。集齐 4 件后，换装也能携带对应大招。')+
    row(btn('打开衣橱',()=>wardrobe.open()),btn('魔杖 +'+state.rank+(state.rank<5?' · 升级需 '+cost+' 结晶':' · 已满级'),()=>{
     if(state.rank>=5||state.crystals<cost)return toast('收集更多结晶再来吧');
     state.crystals-=cost;state.rank++;commit();hub(1);sfx('win')
    },true,state.rank>=5?'disabled':''))+
    card('携带大招 · '+a.special,'战斗命中会蓄能。没有集齐套装时可以用蓄力星火。每升一级魔杖，攻击增加 8%。')+
    row(btn('跟随套装',()=>{state.ultimate=0;commit();hub(1)},!state.ultimate));
   html+='<div class="gGrid">'+wardrobe.sets.map(([name,look],i)=>{
    const locked=wardrobe.missing(look);
    return btn(ultimates[i]+'<small>'+name+' · '+(locked.length?'还差 '+locked.length+' 件':ultEffects[i])+'</small>',()=>{
     if(locked.length)return wardrobe.open(1);
     state.ultimate=i+1;commit();hub(1)
    },state.ultimate===i+1)
   }).join('')+'</div>'+note('每 45 经验升一级。每级增加攻击，达到 8 级后流萤会陪你作战。')
  }else{
   html+=note('首次击败怪物后收集记忆。复习每张卡上的三个词，再选出关键词，可多领 2 枚结晶。')+
    '<div class="gGrid">'+enemies.slice(1).map(e=>b(thumb(e.i)+'<span>'+e.name+'<small>'+(won(e.i)?state.reviews&(1<<e.i)?'已复习':'去复习 · +2':'尚未收集')+'</small></span>',()=>won(e.i)?review(e.i):encounter(e.i),'gEnemy')).join('')+'</div>';
   if(complete)html+=card('黑信的回音',enemies[6].end)+row(btn('摆放蛇王手办',()=>room(true),true))
  }
  panel('暗影守护战',html,'guardian')
 }
 function commit(){save();sync();world()?.refresh()}
 function encounter(i){
  const e=enemies[i],a=kit();
  let html='<div class="gIntro">'+thumb(i)+'<div><small>'+e.place+'</small><h3>'+e.name+'</h3>'+note(e.hint)+'</div></div>';
  if(!available(i))html+=card('待解锁',condition(i))+row(btn('查看挑战',()=>hub(),true));
  else{
   html+=card('绵绵 · '+a.attack,a.skill+'，'+effects[a.coat]+'。大招「'+a.special+'」命中蓄能。')+
    row(btn('自动普攻 · '+(state.auto?'开':'关'),()=>{state.auto=!state.auto;save();encounter(i)}),btn('调整技能',()=>hub(1)))+
    note((a.level>=8?'流萤会独立攻击，关闭自动普攻后也会帮忙。':'')+'左侧拖动走位，点地面也能走。长按攻击可连发，长按护盾可防守。键盘用 WASD 移动，空格攻击，Shift 闪避，F 防御，Q 技能，R 大招，E 互动，C 药水，Esc 暂停。')+
    row(btn('岛上寻踪',()=>goto('shadow'+i)),btn(won(i)?'再次挑战':'开始挑战',()=>start(i),true));
   if(state.fail[i]>=2)html+=row(btn('木子助战 · 增加生命和伤害',()=>start(i,true),true));
   if(state.fail[i]>=3)html+=row(btn('轻松模式 · 减慢攻势',()=>start(i,true,true)))
  }
  panel(e.name,html,'guardian',()=>hub())
 }
 function review(i){
  const e=enemies[i],done=state.reviews&(1<<i),answer=i%3;
  const words=e.words.map(([en,cn])=>btn(icon('audio')+en+' · '+cn,()=>{if(!readEnglish(en))toast(en+' · '+cn)})).join('');
  panel(e.name+' · 记忆卡',card('第 '+i+' 枚邮戳',e.end)+row(words)+note(done?'已领取复习奖励，可以继续练习。':'可选复习 · 答对领取 2 结晶')+
   card('哪个词表示「'+e.words[answer][1]+'」？','')+row(...[2,0,1].map(k=>btn(e.words[k][0],()=>{
    if(k!==answer)return toast('再看看上面的中英对照吧。');
    if(!done){state.reviews|=1<<i;state.crystals=Math.min(999999,state.crystals+2);commit()}
    review(i);toast(done?'答对了！':'答对了！魔力结晶 +2');sfx('good')
   }))), 'guardian',()=>hub(2))
 }
 function settle(i,victory,elapsed){
  const e=enemies[i];
  if(!victory){
   state.fail[i]=Math.min(99,state.fail[i]+1);commit();
   panel('稍作休息',card('木子的提示',e.hint)+note('物品和金币都还在。重新挑战时会恢复全部生命和药水。')+
    row(btn('回到岛上',close),btn('再试一次',()=>start(i),true))+
    (state.fail[i]>=2?row(btn('请木子助战',()=>start(i,true),true)):'')+
    (state.fail[i]>=3?row(btn('轻松模式',()=>start(i,true,true))):''),'guardian',()=>hub());return
  }
  const fresh=!won(i),xp=fresh?(i===6?100:i===0?45:58):i?12:0,crystals=fresh?(i===6?8:3):i?1:0;
  state.wins|=1<<i;state.fail[i]=0;
  state.xp=Math.min(999999,state.xp+xp);state.crystals=Math.min(999999,state.crystals+crystals);
  if(fresh){S.coins+=i===6?100:20;mail(i===6?'白白':'木子',i?e.name+'的记忆':'第八封信',e.end)}
  commit();sfx('win');
  const end=stamps()===6;
  panel(i===0?'训练完成':i===6?'第八封信已送达':fresh?'收到了暗影邮戳':'再次击退了暗影','<div class="gIntro">'+thumb(i)+'<div><small>'+Math.ceil(elapsed)+' 秒 · 守护 Lv.'+level()+'</small><h3>'+e.name+'</h3>'+note('经验 +'+xp+'　结晶 +'+crystals+(fresh?'　星币 +'+(i===6?100:20):''))+'</div></div>'+
   card(i?'记忆归档 · '+stamps()+' / 6':'木子的来信',e.end)+
   (i===6?row(btn('小屋 · 蛇王手办',()=>room(true),true)):'')+
   row(btn('回到岛上',close),btn(end?'查看图鉴':'下一站 · '+enemies[next()].name,()=>end?hub(2):encounter(next()),true))+
   (i?row(btn('复习单词',()=>review(i)),btn('查看技能',()=>hub(1))):''),'guardian',()=>hub())
 }
 function start(i,help=false,easy=false){
  if(!available(i))return hub();
  const options={enemy:enemies[i],kit:kit(),auto:state.auto,help,easy,hero:wardrobe.modelLook('绵绵'),sfx,
   finish:(win,t)=>settle(i,win,t),leave:()=>hub(),restart:()=>start(i,help,easy)};
  enter(window.createShadowFight.html(options),()=>{battle?.dispose();battle=null});
  battle=window.createShadowFight(options)
 }
 mountEl.onclick=()=>hub();
 return {hub,encounter,refresh,mount,animate,map,summary,spellName:i=>ultimates[i],escape:()=>battle?.pause(),frame:(...args)=>{if(!battle)return false;battle.frame(...args);return true},
  figures:()=>won(6)?[['shadowking','墨渊蛇王手办',()=>photo(6)]]:[]}
};

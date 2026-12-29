(()=>{
 'use strict';
 const html=()=>'<section id="bay" role="dialog" aria-label="星湾岛 · 魔法市长" tabindex="-1">'+
  '<div class="bayField" aria-label="星湾岛城市地图"></div><div class="bayHead"></div><div class="bayRail"></div>'+
  '<div class="bayTip" role="status"></div><div class="bayFoot"></div><div class="baySheet" hidden></div></section>';
 function start({S,save,sfx,close,toast,icon,courierLook}){
  const R=StarbayRules,{catalog:C,goods:G,groups,missions,events,capacity,upgrades,levels,near,x,z}=R;
  const model=R.create(S.city),s=S.city=model.s,root=document.querySelector('#bay'),$=sel=>root.querySelector(sel);
  const sheet=$('.baySheet'),head=$('.bayHead'),foot=$('.bayFoot'),rail=$('.bayRail'),tip=$('.bayTip');
  let watching=-1,tool='',src=-1,focus=-1,rot=0,overlay='',page='',category=0,message='',timer,closed=false;
  const view=createStarbayView(model,$('.bayField'),select,i=>{if(i>=0&&s.lots[i]&&i!==R.hall)relocate(i)},courierLook);
  const button=(key,label,cls='',disabled=false,aria='')=>'<button type="button" data-bay="'+key+'" class="'+cls+'"'+(aria?' aria-label="'+aria+'"':'')+(disabled?' disabled':'')+'>'+label+'</button>';
  const row=(...a)=>'<div class="bayRow">'+a.join('')+'</div>';
  const note=t=>'<p class="bayNote">'+t+'</p>';
  const card=(title,body,extra='')=>'<article class="bayCard"><b>'+title+'</b>'+note(body)+extra+'</article>';
  const textCost=needs=>Object.entries(needs).map(([k,n])=>G[k].name+' ×'+n).join('、')||'无需原料';
  const qty=k=>s.inventory[k],cash=()=>s.money.toLocaleString('zh-CN');
  const activeTask=()=>missions[s.quest],done=()=>activeTask()?.[2](s,model.m);
  const ready=()=>s.jobs.filter(j=>j.end<=Date.now()).length;
  const stamp=(k,v)=>'<span><small>'+k+'</small><b>'+v+'</b></span>';
  const desc=d=>[
   d.id==='home'?'入住 10 人 · 最高 5 级':'',d.id==='road'?'与市政厅连成路网':'',
   d.energy?'供魔力 +'+d.energy:'',d.water?'供水 +'+d.water:'',
   d.income?'商业 +'+d.income+'/分':'',d.green?'绿化 +'+d.green+' · 3 格':'',
   d.noise?'噪声 −'+d.noise+' · 2 格':'',d.care?'医疗 +'+d.care:'',d.study?'教育 +'+d.study:'',
   d.ride?'通勤 +'+d.ride:'',d.safety?'治安 +'+d.safety:'',
   ...G.filter(g=>g.site===d.id).map(g=>'生产'+g.name)
  ].filter(Boolean).join(' · ');
  const actions={};
  function msg(t){clearTimeout(timer);message=t;hint();timer=setTimeout(()=>{message='';hint()},2900)}
  function hint(){
   const m=model.m;
   tip.textContent=message||(tool?'':overlay==='roads'?'路网 · 绿色已连通，红色未连通':overlay==='mood'?'住宅 · 绿色满意，黄色一般，红色待改善':overlay==='zone'?'服务范围 · 高亮地块受到影响':m.ratio<1?'水或魔力不足，点顶部查看财政':s.quest===0&&!done()?'拖动探索小岛，点左上任务开始建设':'');
   tip.hidden=watching>=0||focus>=0||!tip.textContent
  }
  function hud(){
   const m=model.m,t=activeTask();
   head.innerHTML='<div class="bayTop">'+button('exit','‹ <span>雾铃岛</span>','bayBack',false,'返回雾铃岛')+
    button('finance',stamp('市政金',cash())+stamp('人口',m.pop)+stamp('满意度',m.happy+'%')+stamp('魔力',m.powerNeed+'/'+m.energy)+stamp('用水',m.waterNeed+'/'+m.water),'bayValues'+(m.ratio<1?' low':''))+'</div>'+
    '<div class="baySub">'+button('tasks','<i>'+m.level+'</i><span><small>星湾岛 · 绵绵市长</small><b>'+(t?(done()?'领取奖励 · ':'')+t[0]:'市政厅 · 20 项已完成')+'</b></span>','bayTask'+(done()?' ready':''))+
    button('people','街坊','bayOrb bayPeople',false,'查看街坊行踪')+button('night',icon(s.night?'moon':'sun'),'bayOrb',false,'切换昼夜')+'</div>';
   rail.innerHTML=[['zin','＋','放大'],['zout','−','缩小'],['turn','↻','旋转视角'],['center','⌖','回到市中心'],['layers',icon('map'),'切换图层']].map(([a,b,c])=>button(a,b,'bayOrb',false,c)).join('');
   hint()
  }
  function dock(){
   if(watching>=0)return;
   const n=ready();
   foot.innerHTML='<nav>'+[['road','road','铺路'],['catalog','home','建造'],['work','gear','生产'],['stock','bag','仓库'],['orders','mail','委托'],['finance','coin','财政']].map(([a,k,t])=>{
    const svg=k==='road'?'<svg viewBox="0 0 48 48" class="ico"><path fill="#a18f7d" stroke="#654934" stroke-width="2.5" d="M15 5H33L45 43H3Z"/><path d="M24 9V17M24 22V29M24 34V41" stroke="#fff1ba" stroke-width="4"/></svg>':icon(k);
    return button(a,'<i>'+svg+(a==='work'&&n?'<em>'+n+'</em>':a==='finance'&&s.tax?'<em>!</em>':'')+'</i><b>'+t+'</b>')
   }).join('')+'</nav>'
  }
  function dismiss(){sheet.hidden=true;sheet.replaceChildren();page=''}
  function reset(){
   if(watching>=0){view.follow(-1);watching=-1}
   dismiss();tool='';focus=src=-1;overlay='';rot=0;view.mark(-1,false);dock();hint()
  }
  function modal(name,title,body,keep=false){
   const pos=keep?$('.bayBody')?.scrollTop||0:0;
   page=name;sheet.hidden=false;
   sheet.innerHTML='<section class="bayPanel" role="dialog" aria-label="'+title+'"><header><h2>'+title+'</h2>'+button('dismiss',icon('close'),'bayOrb',false,'关闭面板')+'</header><div class="bayBody">'+body+'</div></section>';
   $('.bayBody').scrollTop=pos
  }
  function apply(fn,refresh=false){
   const before=model.m.level,error=fn();if(error){toast(error);return false}
   if(refresh)view.rebuild();
   save();hud();sfx('good');if(!tool&&focus<0)dock();
   if(model.m.level>before)toast('市长升到 Lv.'+model.m.level+'！解锁新建筑');
   return true
  }
  function types(){
   const m=model.m;
   const art=view.thumbnails();
   const cats=groups.map((g,i)=>button('tab:'+i,g,i===category?'sel':'')).join('');
   const buildings=Object.values(C).filter(d=>d.group===category&&d.id!=='hall');
   modal('catalog','建设手册','<div class="bayTabs">'+cats+'</div>'+note('余额 '+cash()+' 市政金 · 选好建筑后，点路边绿地预览。')+
    '<div class="bayGrid">'+buildings.map(d=>button('build:'+d.id,(art[d.id]?'<img src="'+art[d.id]+'" alt="">':'')+'<b>'+d.name+'</b><small>'+d.en+'</small><span>'+desc(d)+'</span><strong>'+(m.level<d.lv?'Lv.'+d.lv+' 解锁':'市政金 '+d.price)+'</strong>','bayLot',m.level<d.lv)).join('')+'</div>')
  }
  function buildMode(id,from=-1){
   if(model.m.level<C[id].lv)return toast('达到 Lv.'+C[id].lv+' 后开放');
   reset();tool=id;src=from;rot=src<0?0:s.lots[src].rot;
   preview()
  }
  function preview(){
   const d=C[tool];view.mark(focus,true,'',{id:tool,src,rot});
   const err=focus<0?'':model.validate(focus,tool,src);
   const byRoad=focus>=0&&near(focus).some(i=>model.m.net.has(i)&&(i!==R.hall||tool==='road'));
   const guidance=focus<0?'点空地预览，浅色十字表示临街地块':err||(byRoad?'已连通市政厅':'此处未通路，建好后需补路');
   foot.innerHTML='<section class="bayPlan"><b>'+(src>=0?'搬迁 · ':'')+d.name+'　'+(src>=0?'免费':'市政金 '+d.price)+'</b>'+note(guidance)+
    row(button('cancel','取消'),button('suggest','推荐位置'),button('place',src>=0?'确认搬迁':tool==='road'?'确认铺路':'确认建造','main',focus<0||!!err))+'</section>'
  }
  function suggest(){
   const choices=[];
   for(let i=0;i<R.size;i++){
    if(s.lots[i])continue;
    const ns=near(i);
    if(!ns.some(j=>model.m.net.has(j)&&(tool==='road'||j!==R.hall)))continue;
    let score=R.dist(i,R.hall);
    for(const j of Object.keys(model.m.details)){
     if(C[tool].noise&&R.dist(i,+j)<=2)score+=10;
     if(C[tool].green&&R.dist(i,+j)<=3)score-=model.m.details[j].happy<90?8:1
    }
    if(tool==='home'||tool==='road')score+=ns.filter(n=>s.lots[n]?.id==='road').length*2;
    choices.push([i,score])
   }
   choices.sort((a,b)=>a[1]-b[1]);
   if(!choices.length)return toast('请先从市政厅旁铺路');
   focus=choices[(choices.findIndex(([i])=>i===focus)+1)%choices.length][0];view.focus(focus);preview()
  }
  function select(i){
   if(page)return;
   if(i<0){if(tool)toast('请在海岸线内选址');else reset();return}
   if(tool){focus=i;preview();return}
   if(!s.lots[i]){reset();category=0;types();return}
   inspect(i)
  }
  function place(){
   if(focus<0)return;
   const id=tool,old=src,index=focus;
   if(!apply(()=>model.build(index,id,old,rot),true))return;
   reset();if(id==='road'&&old<0){buildMode('road');msg('道路已铺好 · 可继续铺路，或点取消')}
   else msg(C[id].name+(old<0?'落成':'搬迁完成')+(model.m.active.has(index)?'':' · 待接通道路'))
  }
  function inspect(i){
   reset();focus=i;
   const b=s.lots[i],d=C[b.id],m=model.m,u=upgrades[b.lv],h=m.details[i];
   const active=m.active.has(i);
   const details=h?'入住 '+h.people+'/'+capacity[b.lv]+' 人 · 满意度 '+h.happy+'% · 绿化 +'+h.green+' · 噪声 −'+h.noise:desc(d);
   const options=[];
   if(b.id==='home'&&u)options.push(button('upgrade','升级至 '+(b.lv+1)+' 级','main'));
   if(G.some(g=>g.site===b.id))options.push(button('work','安排生产','main'));
   if(i===R.hall)options.push(button('tasks','市长任务','main'),button('finance','财政'),button('orders','居民委托'));
   else{
    if(d.noise||d.green||d.care||d.ride||d.safety||d.study)options.push(button('range','范围'));
    if(b.id!=='road')options.push(button('rotate','转向'));
    options.push(button('relocate','搬迁'),button('remove','回收'))
   }
   options.push(button('cancel','收起'));
   view.mark(i,false);
   foot.innerHTML='<section class="bayPlan"><b>'+d.name+' · '+d.en+(b.id==='home'?' Lv.'+b.lv:'')+'</b>'+
    note(!active?'尚未连通，铺路连接市政厅。':details|| (i===R.hall?'从这里向外修建石板路。':'道路已连接市政厅。'))+
    (b.id==='home'&&u?note('升级需 '+u[0]+' 市政金，'+textCost(u[1])):'')+row(...options)+'</section>'
  }
  function relocate(i){
   if(model.busy(i))return toast('生产完成并收货后可搬迁');
   buildMode(s.lots[i].id,i)
  }
  function finance(){
   const m=model.m;const disconnected=s.lots.findIndex((b,i)=>b&&!m.active.has(i));
   modal('finance','市政财政 · Lv.'+m.level,
    card('市政金 '+cash()+'　·　每分钟 +'+m.rate,'税收随入住人口、商业和满意度变化。离岛最多累计 8 小时。',row(button('tax','领取税款 · '+s.tax,'main'),s.money<100?button('aid','申请周转金'):''))+
    card('城市运行', '人口 '+m.pop+' · 历史最高 '+s.peak+' · 满意度 '+m.happy+'%<br>魔力 '+m.powerNeed+' / '+m.energy+'　供水需求 '+m.waterNeed+' / '+m.water+
     '<br>供应率 '+Math.floor(m.ratio*100)+'% · 水电不足会减少入住人口，延长新订单工期。',row(button('build:power','建星晶塔'),button('build:water','建水塔'),disconnected>=0?button('locate:'+disconnected,'查看断路处'):''))
    +card('市长指南','点建筑查看、升级和转向，长按可搬迁。道路要与市政厅相连，住宅和设施至少有一边临街。红色标志代表断路或居民不满意。<br><br>绿化覆盖 3 格，噪声影响 2 格，市政服务覆盖 4 格。按横竖步数计算，同类效果取最高值。拖动地图，双指缩放、旋转，电脑可用滚轮。'))
  }
  function tasks(){
   const t=activeTask(),m=model.m,next=levels[m.level];
   const lead=t?card('第 '+(s.quest+1)+' 项 · '+t[0],t[1]+ '<br>奖励 '+(50+s.quest*10)+' 市政金',row(done()?button('claim','领取奖励','main'):button('guide','去完成','main'))):card('星湾市长','20 项任务已完成，继续打造你的城市吧。');
   modal('tasks','市长任命书 · '+s.quest+'/20',(s.quest===0?note('绵绵，风暴后的星湾岛只剩一个街区。请把旧路接起来，让每一扇窗重新亮灯。'):'')+lead+
    note('市长 Lv.'+m.level+' · '+(next?'历史人口达到 '+next+' 解锁新建筑':'已达最高等级'))+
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
    if(C[key].lv>model.m.level){toast('先升级住宅，提高人口');return finance()}
    buildMode(key);suggest();return
   }
   actions[key]()
  }
  function orders(){
   const [who,title,desc,g,n]=events[s.event],r=G[g];
   modal('orders','居民委托',card(who+' · '+title,desc)+
    card(r.name+' · '+r.en+' ×'+n,'现有 '+qty(g)+' · 完成奖励 '+(n*r.price+45)+' 市政金<br>产地 · '+C[r.site].name,
     row(button('swap','换一件'),button('work','去生产'),button('send','交付','main',qty(g)<n)))+note('累计完成 '+s.orders+' 件。换委托不会损失物品。'))
  }
  function production(keep=false){
   const lines=s.jobs.map(j=>'<div><b>'+G[j.g].name+' ×'+G[j.g].yieldCount+'</b> <span data-end="'+j.end+'"></span></div>').join('');
   modal('work','生产工坊',row(button('collect','一键收货 · '+ready(),'main'),button('stock','查看仓库'))+
    (lines?'<div class="bayList">'+lines+'</div>':'')+note('每座工坊可排 3 批，同类工坊可同时开工。离岛后继续计时，完工请收货。')+
    G.map((g,k)=>{
     const d=C[g.site],ok=model.m.has(g.site),lv=d.lv;
     return card(g.name+' · '+g.en+' ×'+g.yieldCount, d.name+' · '+g.seconds+' 秒 · 库存 '+qty(k)+'<br>'+textCost(g.needs),
      row(ok?button('produce:'+k,'制作 1 批','main')+button('batch:'+k,'排 3 批'):button('build:'+g.site,lv>model.m.level?'Lv.'+lv+' 开放':'建设'+d.name,'',lv>model.m.level)))
    }).join(''),keep);times()
  }
  function times(){
   sheet.querySelectorAll('[data-end]').forEach(el=>{
    const t=Math.ceil((Number(el.dataset.end)-Date.now())/1000);el.textContent=t>0?t+' 秒':'✓ 可收货'
   });
   const c=sheet.querySelector('[data-bay=collect]');if(c)c.textContent='一键收货 · '+ready()
  }
  function stock(keep=false){
   modal('stock','港口仓库',row(button('work','生产工坊','main'),button('orders','居民委托'))+
    note('剩余市政金 '+cash()+'。出售单件物资，或留给住宅升级和委托。')+
    '<div class="bayGrid">'+G.map((g,k)=>button('sell:'+k,'<b>'+g.name+' ×'+qty(k)+'</b><small>'+g.en+'</small><strong>售 1 件 · +'+g.price+'</strong>','bayLot',!qty(k))).join('')+'</div>',keep)
  }
  function enqueue(k,n){if(apply(()=>model.order(k,n))){production(true);toast(G[k].name+' · 已安排 '+n+' 批')}}
  function people(){
   modal('people','街坊行踪',note('点名字跟着走，拖动画面可以绕到正面。新铺的路接上市政厅后，街坊也会走过去。')+
    view.actors.map(a=>button('watch:'+a.id,'<span><b>'+a.name+'</b><small data-live="'+a.id+'">'+a.status+'</small></span><strong>跟随 ›</strong>','bayNeighbor',a.from<0)).join(''))
  }
  function watch(i){
   if(watching<0)reset();else dismiss();
   if(!view.follow(i))return toast('先铺路接通市政厅');
   watching=i;hint();
   const a=view.actors[i];
   foot.innerHTML='<section class="bayPlan"><b>'+a.name+'</b><p class="bayNote" data-live="'+i+'">'+a.status+'</p>'+
    row(button('prev','上一位'),button('cancel','回到建设','main'),button('next','下一位'))+'</section>'
  }
  function cycle(dir){
   const n=view.actors.filter(a=>a.from>=0).length;
   if(n)watch((watching+n+dir)%n)
  }
  Object.assign(actions,{
   people,watch:i=>watch(+i),prev:()=>cycle(-1),next:()=>cycle(1),
   exit:close,dismiss,cancel:reset,catalog:types,road:()=>buildMode('road'),build:id=>buildMode(id),tab:k=>{category=+k;types()},
   tasks,guide,finance,work:()=>production(),stock:()=>stock(),orders,place,suggest,
   locate:k=>{view.focus(+k);inspect(+k)},relocate:()=>relocate(focus),
   rotate:()=>{const b=s.lots[focus];b.rot=(b.rot+1)%4;save();view.rebuild()},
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
   night:()=>{s.night=!s.night;view.rebuild();hud();save()},
   layers:()=>{overlay=overlay===''?'roads':overlay==='roads'?'mood':'';view.mark(focus,!!tool,overlay,tool?{id:tool,src,rot}:null);hint()},
   range:()=>{overlay=overlay==='zone'?'':'zone';view.mark(focus,false,overlay);hint()},
   zin:()=>view.adjust(1.25),zout:()=>view.adjust(.8),turn:()=>view.adjust(1,Math.PI/2),center:()=>{if(watching>=0)reset();view.focus(-1)}
  });
  root.addEventListener('click',e=>{
   if(e.target===sheet)return dismiss();
   const b=e.target.closest('[data-bay]');if(!b)return;
   const [key,arg]=b.dataset.bay.split(':');sfx('tap');actions[key](arg)
  });
  function escape(){if(page)dismiss();else if(watching>=0||tool||focus>=0||overlay)reset();else close()}
  let n=ready();
  const interval=setInterval(()=>{
   if(closed||document.hidden)return;
   if(model.tick()){
    save();hud();if(page==='finance'){const b=sheet.querySelector('[data-bay=tax]');if(b)b.textContent='领取税款 · '+s.tax}if(!tool&&focus<0)dock()
   }
   if(page==='work')times();
   if(watching>=0||page==='people')root.querySelectorAll('[data-live]').forEach(el=>{
    const status=view.actors[el.dataset.live].status;if(el.textContent!==status)el.textContent=status
   });
   if(n!==ready()){n=ready();if(!tool&&focus<0)dock()}
  },500);
  save();hud();dock();
  return {frame:view.frame,escape,dispose(){
   closed=true;clearInterval(interval);clearTimeout(timer);view.dispose();save()
  }}
 }
 start.html=html;window.startStarbay=start
})();

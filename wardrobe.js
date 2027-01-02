// The wardrobe stores choices only. Existing campaign, seal and exploration flags
// are the source of truth for clothing, so returning players keep their rewards.
window.createWardrobe=function({guard,S,b,panel,sfx,mail,save,sync,goto,toast,room,journey,academy,wilds,world}){
 const j=S.journey,w=S.wilds,raw=S.wardrobe||{},closet=document.querySelector('#closet');
 const people=[
  ['咕噜','邮局值班服','棋局礼服','少了白马的棋局','白马钻进了邮袋！帮它从左下角出发，按顺序盖好三枚邮戳。','棋马胸针',1],
  ['木子','飞行训练服','风环冠军服','逆风的第三个圆环','修好纸飞机，再借风穿过三个圆环。飞得稳，比飞得快更重要。','追风短袍',4],
  ['小谷子','草药读书服','银叶园艺服','只在清晨展开的信','用窗边的晨光唤醒银种子，转动叶脉，拼出一封信。','银叶别针',6],
  ['白白','月影调查服','双铃礼装','一个人的两次过桥','去风铃溪，用时间回声和沉重包裹分别压住踏板。每次都要到东岸取信。','双时沙漏',0],
  ['淼大爷','观星长袍','钟楼典礼服','被遗忘的守护者','查清钟芯真正的用途，完成第一卷第七章。钟楼苏醒时，怀表也会开始走动。','守时怀表',7],
  ['斯内普','魔药课长袍','银牝鹿礼袍','银光落在哪一页','选读支线 · 含《死亡圣器》结局线索。把两枚书签送回对应章节，再还原银光背后的故事。','银鹿领针',7]
 ];
 const endings=[
  '白马在第三枚邮戳旁停住。信上画着一匹小马，收件人正是咕噜！他把它别在礼服上，又给你留了一枚。',
  '纸飞机稳稳地穿过最后一环，在终点展开。原来机翼里藏着一张裁衣图，木子照着它给你缝了件短袍。',
  '三片叶子合成信封。晨光照出两个字「谢谢」。小谷子把新长出的银叶做成了一枚别针。',
  '两枚邮戳叠在一起，正好是一只沙漏。白白说，以后桥会一直为你留着。',
  '钟楼的第一声钟响传到书房。淼大爷拿出一只小表，秒针和南岸的大钟一起动了。',
  '林中的银光和记忆里的守护神重合了。那晚把哈利引到剑旁的人是斯内普。书页合上，留下一枚银鹿领针。'
 ];
 const valid=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max?n:0;
 const state=S.wardrobe={tasks:valid(raw.tasks,39)&39,daily:valid(raw.daily,63),seen:valid(raw.seen,64)};
 const won=i=>i===3?w.bridge===3:i===4?j.finished===7:!!(state.tasks&(1<<i))&&j.finished>=people[i][6];
 const special=i=>won(i)&&!(state.daily&(1<<i));
 const seals=i=>S.archive.seals.includes(i),chapter=n=>()=>journey.chapter(Math.min(n-1,j.finished)),house=n=>()=>academy.enter(n);
 const categories=['头饰','面饰','外袍','随身','别针'];
 // [label, unlock test, clue, shortcut]
 const pieces=[
  [['狐狸发夹'],['风羽飞行帽',()=>seals(0),'解开红金炉厅密印',house(0)],['双铃尖帽',()=>seals(3),'解开月影藏室密印',house(3)],['雏菊草帽',()=>seals(2),'解开蜜色温室密印',house(2)],['弯月星帽',()=>seals(1),'解开星轨书房密印',house(1)]],
  [['素颜'],['飞行护目镜',()=>j.finished>=4,'完成第四章',chapter(4)],['黄铜单片镜',()=>w.bridge&1,'用时间回声过桥取信',wilds.hub],['花瓣脸贴',()=>w.events&4,'完成奇遇「萤火花圃」',wilds.hub],['月光星贴',()=>j.finished>=5,'完成第五章',chapter(5)],['护目镜上推',()=>j.finished>=4,'完成第四章',chapter(4)]],
  [['苔绿短斗篷'],['追风短袍',()=>won(1),'完成木子的风环委托',()=>person(1)],['回声披肩',()=>w.bridge&2,'用包裹过桥取信',wilds.hub],['叶边围裙',()=>w.steps.every(n=>n===2),'用自由施法找齐四行密信',wilds.hub],['星光斗篷',()=>journey.level()>=8,'调查等级达到 8 级 · 目前 '+journey.level()+' 级',journey.starsPage]],
  [['见习邮包'],['飞翼信筒',()=>j.found[3]===31,'找齐第四章五条记录',chapter(4)],['双时沙漏',()=>won(3),'用两种方法过桥取信',()=>person(3)],['流萤提灯',()=>w.chest,'开启西岸宝箱',wilds.hub],['守时怀表',()=>won(4),'完成第七章',chapter(7)],['红蜡邮包',()=>j.finished>=1,'完成第一章',chapter(1)]],
  [['只戴铃铛'],['棋马胸针',()=>won(0),'完成咕噜的棋局委托',()=>person(0)],['银叶别针',()=>won(2),'完成小谷子的银叶委托',()=>person(2)],['银鹿领针',()=>won(5),'完成访客的银光委托',()=>person(5)]]
 ];
 const unlocked=item=>!item[1]||!!item[1]();
 const missing=look=>look.map((id,s)=>pieces[s][id]).filter(item=>!unlocked(item));
 const sets=[['见习邮差',[0,0,0,5,0]],['风羽飞手',[1,5,1,1,0]],['双铃信使',[2,2,2,2,0]],['流萤花匠',[3,3,3,3,0]],['星夜守护',[4,4,4,4,0]],['星夜花园来信',[3,5,4,2,0]]];
 const clean=look=>pieces.map((items,s)=>{const k=valid(look?.[s],items.length-1);return unlocked(items[k])?k:0});
 state.look=clean(raw.look||[0,j.wear?1:0,journey.level()>=8?4:0,0,0]);
 state.saved=Array.from({length:3},(_,i)=>Array.isArray(raw.saved?.[i])?clean(raw.saved[i]):null);
 j.wear=[1,5].includes(state.look[1]);
 const count=()=>pieces.flat().filter(unlocked).length+people.filter((_,i)=>won(i)).length;
 function refresh(){
  closet.hidden=j.intro!==7;
  closet.classList.toggle('unread',state.seen<count());
 }
 function wear(look){
  if(missing(look).length)return;
  state.look=[...look];j.wear=[1,5].includes(look[1]);save();world()?.refresh()
 }
 function toggleGoggles(){const look=[...state.look];look[1]=j.wear?0:1;wear(look)}
 const identity=name=>people.findIndex(p=>p[0]===name);
 const modelLook=(name,look=state.look)=>name==='绵绵'?[...look,w.bridge,S.profile?.avatar||0]:[+special(identity(name))];
 const dress=(model,name)=>model.userData.dress(modelLook(name));
 // A single in-flight decode per sheet, shared by dialogue portraits and wardrobe cards.
 // The offline build inlines the same files. No service worker or game-state cache.
 const sources={residents:'assets/wardrobe/postfolk.webp',outfits:'assets/wardrobe/costumes.webp',keepsakes:'assets/wardrobe/ceremony.webp'};
 const sheets=new Map(),revision='1',doc=document.documentElement;
 const online=/^https?:$/.test(location.protocol)&&!sources.outfits.startsWith('data:');
 let cacheReady;
 async function storage(){
  if(!online||!window.isSecureContext)return null;
  if(!cacheReady)cacheReady=(async()=>{
   const repo='mistbell-wardrobe-'+new URL('.',location.href).pathname+'-';
   const cache=await caches.open(repo+revision);
   caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(repo)&&k!==repo+revision).map(k=>caches.delete(k)))).catch(()=>{});
   return cache
  })().catch(()=>null);
  return cacheReady
 }
 async function decode(src){
  const image=new Image();image.decoding='async';
  if(image.decode){image.src=src;await image.decode()}
  else await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;image.src=src});
  if(!image.naturalWidth)throw Error('图集为空');
  return image
 }
 async function fetchSheet(id,priority,retry){
  const src=sources[id];
  if(!online)return decode(src);
  const url=new URL(src+'?v='+revision,location.href).href;
  const cache=await storage(),hit=await cache?.match(url).catch(()=>null);
  const fromResponse=async res=>{
   if(!res.ok)throw Error('图集未能下载');
   const local=URL.createObjectURL(await res.blob());
   try{return await decode(local)}catch(e){URL.revokeObjectURL(local);throw e}
  };
  if(hit){
   try{return await fromResponse(hit)}catch{await cache.delete(url).catch(()=>{})}
  }
  const response=await fetch(url,{priority,cache:hit||retry?'reload':'force-cache'});
  const image=await fromResponse(response.clone());
  // Only persist images that actually decoded, never an error page or a partial response.
  cache?.put(url,response).catch(()=>{});
  return image
 }
 function loadSheet(id,priority='auto',retry=false){
  if(!sheets.has(id)){
   const promise=fetchSheet(id,priority,retry).then(image=>{
    doc.style.setProperty('--ward-'+id,'url("'+image.src+'")');
    doc.classList.add('ward-'+id);return image
   }).catch(()=>{
    sheets.delete(id);
    if(!retry)setTimeout(()=>{
     if(document.querySelector('.tailorArt.'+id))loadSheet(id,'auto',true)
    },1000)
   });
   sheets.set(id,promise)
  }
  return sheets.get(id)
 }
 const spareData=()=>navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||'');
 function warm(){
  if(document.hidden||spareData())return;
  for(const id of Object.keys(sources))loadSheet(id,'low')
 }
 window.addEventListener('online',()=>{for(const id of Object.keys(sources))if(document.querySelector('.tailorArt.'+id))loadSheet(id)});
 // On mobile the first closet interaction starts these optional downloads.
 // Avoid decoding three large sheets during startup or an island crossing.
 if(!matchMedia('(pointer: coarse), (max-width: 760px)').matches)setTimeout(()=>window.requestIdleCallback?requestIdleCallback(warm,{timeout:2200}):warm(),2200);
 closet.addEventListener('pointerdown',warm,{passive:true});
const full={
 residents:[[10,0,500,486],[518,0,500,486],[1025,0,501,486],[6,493,503,500],[499,493,502,500],[998,493,506,500]],
 keepsakes:[[8,0,499,500],[513,0,499,500],[1026,0,499,500],[0,500,495,514],[493,500,495,514],[1011,500,507,514]],
 outfits:[[47,0,476,453],[534,0,476,453],[1004,0,476,453],[47,487,476,480],[527,487,476,480],[988,487,476,480]]
};
const icons={residents:[[267,154,248],[766,154,251],[1265,154,261],[270,654,253],[745,655,251],[1263,648,242]],outfits:[[292,133,244],[763,134,245],[1249,141,249],[283,644,257],[760,641,252],[1237,647,252]]};
 function art(file,i,alt,thumb=false){
  // Keep cards and dialogue portraits in sync with the dressable models.
  if(file==='outfits'||i===2||i===3){
   const hero=file==='outfits',name=hero?'绵绵':people[i][0];
   const look=hero?modelLook(name,thumb?state.look:sets[i][1]):[Number(file==='keepsakes')];
   const src=snapshot(name,look);
   const crop=thumb?(hero?'232% auto;background-position:50% 6%':'206% auto;background-position:50% 19%'):'contain;background-position:center';
   return '<span role="img" aria-label="'+alt+'" class="tailorArt modelCard '+file+(thumb?' face':'')+'" style="aspect-ratio:1;background-image:url('+src+');background-size:'+crop+'"></span>'
  }
  loadSheet(file);
  let [x,y,width,height]=full[file][i];
  if(thumb){
   const [cx,cy,d]=icons[file==='keepsakes'?'residents':file][i];
   x=cx-d/2;y=cy-d/2;width=height=d
  }
  return '<span role="img" aria-label="'+alt+'" class="tailorArt '+file+(thumb?' face':'')+'" style="aspect-ratio:'+width+'/'+height+';background-position:'+100*x/(1536-width)+'% '+100*y/(1024-height)+'%;background-size:'+153600/width+'% auto"></span>'
 }
 function face(name){
  const i=identity(name);
  if(i>=0)return art(special(i)?'keepsakes':'residents',i,name,true);
  return art('outfits',Math.min(state.look[2],4),'绵绵',true)
 }
 // Render only on changes. Never run a second animation loop or put image data in a save.
 let photoStudio;
 const photos=new Map();
 function snapshot(name='绵绵',look=modelLook(name),angle=0,makeModel){
  const key=[name,...look,angle].join(':');
  if(photos.has(key))return photos.get(key);
  const T=THREE;
  if(!photoStudio){
   const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
   renderer.setSize(384,448,false);
   const cam=new T.OrthographicCamera(-.975,.975,2.22,-.055,.1,20);
   cam.position.set(0,.40,6);cam.rotation.x=-.064;
   const scene=new T.Scene(),keyLight=new T.DirectionalLight(0xfff4e9,1.58);
   keyLight.position.set(-4,6,5);scene.add(keyLight,new T.HemisphereLight(0xfffdf9,0xffebe0,2.16));
   photoStudio={renderer,cam,scene}
  }
  const {renderer,cam,scene}=photoStudio,model=makeModel?makeModel():window.makeVillager(name,look);
  if(name==='绵绵'&&!makeModel)model.scale.setScalar(.94);
  model.rotation.y=angle*Math.PI/4;scene.add(model);renderer.render(scene,cam);scene.remove(model);
  const src=renderer.domElement.toDataURL('image/webp',.91);
  if(photos.size>=36)photos.delete(photos.keys().next().value);
  photos.set(key,src);return src
 }
 function figures(){
  const all=[];
  people.forEach(([name],i)=>{if(won(i))all.push(['friend'+i,name+'纪念手办',()=>snapshot(name,[1])])});
  sets.forEach(([name,look],i)=>{if(!missing(look).length)all.push(['set'+i,name+'手办',()=>snapshot('绵绵',modelLook('绵绵',look))])});
  state.saved.forEach((look,i)=>{if(look)all.push(['mix'+i,'搭配 '+(i+1)+' 手办',()=>snapshot('绵绵',modelLook('绵绵',look))])});
  return all
 }
 const btn=(text,fn,strong=false,attrs='')=>b(text,fn,'tailorBtn'+(strong?' tailorSelected':''),attrs);
 const row=(...buttons)=>'<div class="tailorRow">'+buttons.join('')+'</div>';
 const note=text=>'<p class="tailorNote">'+text+'</p>';
 function sheet(title,content,back){
  const old=document.querySelector('.tailor .content'),scroll=old?.scrollTop||0;
  panel(title,content,'tailor',back);
  if(old&&old.dataset.title===title)document.querySelector('.tailor .content').scrollTop=scroll;
  document.querySelector('.tailor .content').dataset.title=title
 }
 function open(tab=0){
  warm();
  state.seen=count();refresh();save();
  let draft=state.look.slice(),slot=0,angle=0,replace=-1;
  const lookName=()=>sets.find(([,a])=>a.join()===draft.join())?.[0]||(!draft.some(Boolean)?'初见绵绵':'我的混搭');
  const photo=()=>'<img alt="绵绵试穿效果" src="'+snapshot('绵绵',modelLook('绵绵',draft),angle)+'">';
  function detail(){
   const rotate=d=>{angle=(angle+d+8)%8;detail()};
   sheet(lookName(),'<div class="tailorZoom">'+photo()+'</div>'+
    row(btn('向左转身',()=>rotate(-1)),btn('继续搭配',paint,true),btn('向右转身',()=>rotate(1))),paint);
   const stage=document.querySelector('.tailorZoom');
   let start;
   stage.onpointerdown=e=>{start=e.clientX;stage.setPointerCapture(e.pointerId)};
   stage.onpointerup=e=>{if(Math.abs(e.clientX-start)>30)rotate(e.clientX>start?1:-1)}
  }
  function paint(){
   const locks=missing(draft),same=state.look.join()===draft.join();
   const title=lookName();
   let html='<div class="tailorTabs">'+['试衣','套装','收藏','居民'].map((s,i)=>btn(s,()=>{tab=i;replace=-1;paint()},tab===i,'aria-pressed="'+(i===tab)+'"')).join('')+'</div>';
   if(tab===3){
    html+=note('完成委托，居民会换上纪念装。你还会收到配饰和小屋手办。')+'<div class="residentGrid">'+people.map(([name,daily,alt,title,,,n],i)=>{
     const status=won(i)?(special(i)?alt:daily):i===3?'过桥取信 '+([0,1,1,2][w.bridge])+'/2':j.finished<n?'第 '+n+' 章后开放':'可接委托';
     return b(art(special(i)?'keepsakes':'residents',i,name)+'<strong>'+name+'</strong><small>'+status+'</small>',()=>person(i),'residentCard')
    }).join('')+'</div>'+row(btn('小屋 · 摆放手办',()=>room(true)))
   }else{
    html+='<div class="fitting"><div class="mannequin">'+b(photo()+'<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M10 6v8M6 10h8"/></svg>',detail,'tailorInspect','aria-label="放大试穿效果"')+
     btn('‹',()=>{angle=(angle+7)%8;paint()},false,'aria-label="向左转身"')+btn('›',()=>{angle=(angle+1)%8;paint()},false,'aria-label="向右转身"')+'</div><div class="tailorInfo"><small>'+ (locks.length?'试穿 · 还差 '+locks.length+' 件':same?'正在穿戴':'试穿中')+'</small><h3>'+title+'</h3><p>'+draft.map((id,s)=>pieces[s][id][0]).join(' · ')+'</p>'+
     (locks.length?btn('去解锁 · '+locks[0][0],locks[0][3],true):btn(same?'已穿上':'穿上这套',()=>{wear(draft);paint();toast('绵绵换好啦')},true,same?'disabled':''))+'</div></div>';
    if(tab===0)html+=note('守护技能 · '+guard().summary(draft));
    if(locks.length)html+=note(locks.map(t=>t[0]+' · '+t[2]).join('<br>'));
    else if(draft[3]===3||draft[2]===4)html+=note([draft[3]===3?'提灯靠近温室时，流萤会飞向银叶。':'',draft[2]===4?'修复钟楼后，穿上斗篷去南岸看星光。':''].filter(Boolean).join(' '));
    if(tab===0){
     html+='<div class="tailorTabs slots">'+categories.map((name,i)=>btn(name,()=>{slot=i;paint()},slot===i)).join('')+'</div><div class="tailorItems">'+pieces[slot].map((item,i)=>{
      const owned=unlocked(item);
      return btn(item[0]+'<small>'+(owned?(state.look[slot]===i?'穿戴中':'已拥有'):'可试穿')+'</small>',()=>{draft[slot]=i;paint()},i===draft[slot],'aria-pressed="'+(i===draft[slot])+'"')
     }).join('')+'</div>'+row(btn('还原穿戴',()=>{draft=state.look.slice();paint()}),btn('保存搭配',()=>{tab=2;paint()},false,locks.length?'disabled':''))
    }else if(tab===1){
     html+='<div class="residentGrid">'+sets.map(([name,look],i)=>b(art('outfits',i,name)+'<strong>'+name+'</strong><small>'+(missing(look).length?'还差 '+missing(look).length+' 件':'已集齐 · 手办')+'</small><small>大招 · '+guard().spellName(i)+'</small>',()=>{draft=look.slice();tab=0;angle=0;paint()},'residentCard')).join('')+'</div>'
    }else{
     html+=note('保存当前试穿的搭配，生成同款小屋手办。更新搭配时，摆好的手办也会换装。');
     state.saved.forEach((look,i)=>{
      const label='搭配 '+(i+1);
      html+='<div class="savedFit">'+(look?'<img src="'+snapshot('绵绵',modelLook('绵绵',look))+'" alt="">':'')+'<strong>'+label+'</strong>'+
       (look?btn('试穿',()=>{draft=look.slice();tab=0;paint()}):'')+
       btn(replace===i?'确认覆盖':look?'更新':'存入',()=>{
        if(look&&replace!==i){replace=i;paint();return}
        state.saved[i]=draft.slice();save();replace=-1;paint();toast(label+' 已保存，小屋手办已更新')
       },replace===i,locks.length?'disabled':'')+'</div>'
     });
     html+=row(btn('布置小屋',()=>room(true),true))
    }
   }
   sheet('绵绵的衣橱',html)
  }
  paint()
 }
 function person(i){
  const [name,daily,alt,title,story,reward,chapterNo]=people[i],done=won(i),ready=j.finished>=chapterNo;
  const ask=i===3?wilds.hub:!ready||i===4?chapter(chapterNo):()=>puzzle(i);
  const status=done?'已完成':i===3?'邮戳 '+[0,1,1,2][w.bridge]+' / 2':ready?'可接委托':'完成第 '+chapterNo+' 章后开启';
  sheet(name+'的纪念装','<div class="tailorPair">'+[daily,alt].map((label,k)=>'<div>'+art(k?'keepsakes':'residents',i,label)+'<strong>'+(k===+special(i)?'✓ ':'')+label+'</strong></div>').join('')+'</div>'+
   '<div class="tailorStory"><small>'+status+'</small><h3>'+title+'</h3><p>'+(done?endings[i]:story)+'</p><b>赠礼 · '+reward+' 和 '+name+'纪念手办</b></div>'+
   (done?row(btn(special(i)?'换回日常装':'换上纪念装',()=>{state.daily^=1<<i;save();world()?.refresh();person(i)},true),btn('去衣橱',()=>open()),btn('摆手办',()=>room(true))):
   row(btn(i===3?'去双铃桥':!ready||i===4?'继续主线':'开始委托',ask,true)))+
   (i===5&&!ready?'':row(btn('去找'+name,()=>goto(name)))),()=>open(3))
 }
 function reward(i){
  if(won(i))return person(i);
  const [name,,alt,title,,prize,n]=people[i];
  if(j.finished<n||i===3||i===4)return;
  state.tasks|=1<<i;state.daily&=~(1<<i);
  mail(name,'送给绵绵的'+prize,'谢谢你完成「'+title+'」！我换上了'+alt+'，还给你留了一尊纪念手办，记得去小屋看看。');
  save();sync();world()?.refresh();sfx('win');person(i);toast('获得 '+prize+' · '+name+'纪念手办')
 }
 function puzzle(i){
  const [name,,,title]=people[i];
  let step=0,at=20,leaves=[2,0,1],feedback='';
  const retry=msg=>{feedback=msg;draw()};
  const next=()=>{step++;feedback='';draw()};
  function draw(){
   let play='',prompt='';
   if(i===0){
    const route=[11,2,9];
    prompt='白马每步走一个「日」字，先走两格再拐一格。依次踩到 ① ② ③。';
    const legal=p=>Math.abs(p%5-at%5)*Math.abs(Math.floor(p/5)-Math.floor(at/5))===2;
    play='<div class="knightBoard">'+Array.from({length:25},(_,p)=>{
     const mark=route.indexOf(p);
     return b(p===at?'♞':mark>=0?(mark<step?'✓':'①②③'[mark]):legal(p)?'·':'',()=>{
      if(!legal(p))return retry('白马得拐弯。看看带小点或金边的格子。');
      at=p;
      if(p===route[step]){if(step===2)return reward(i);next()}
      else retry('下一枚邮戳是 '+'①②③'[step]+'，可以绕路过去。')
     },'horseCell'+(legal(p)?' canJump':''),'aria-label="棋格 '+(p+1)+'"')
    }).join('')+'</div>'+note('已盖章 '+step+' / 3　·　金边表示下一步能到的格子')
   }else if(i===1){
    if(!step){
     prompt='维修簿写着「轻的一边加一片铜」。左翼已经有两片，右翼只有一片。';
     play='<div class="flightLine">● ●　✈　●</div>'+row(btn('补左翼',()=>retry('左翼更沉了，试试另一边。')),btn('补右翼',next))
    }else{
     const wind=[1,-1,1][step-1],target=[0,0,1][step-1];
     prompt='风会把纸飞机吹偏一格。选好起飞位置，让它穿过金环。';
     play='<div class="windCourse"><b>第 '+step+' 环　'+(wind>0?'风向右 →':'← 风向左')+'</b><div>'+[-1,0,1].map(n=>'<span>'+(n===target?'◎':'·')+'</span>').join('')+'</div></div>'+
      row(...['左侧起飞','中间起飞','右侧起飞'].map((text,k)=>btn(text,()=>{
       const delta=k-1+wind-target;
       if(delta)return retry(delta>0?'偏右了，往左移一点。':'偏左了，往右移一点。');
       if(step===3)return reward(i);
       next()
      })))
    }
   }else if(i===2){
    if(!step){
     prompt='银种子要见到一天里的第一束阳光。这间温室能模拟清晨，选一扇窗。';
     play=row(btn('西窗',()=>retry('这里要等到日落才亮。')),btn('东窗',next),btn('北窗',()=>retry('试试太阳升起的方向。')))
    }else{
     prompt='轻点三片叶子转动叶脉，让两边的斜线朝中间合拢，下面一条横线封住信口。';
     const symbols=['━','╱','╲'];
     play='<div class="leafPuzzle">'+leaves.map((v,k)=>btn(symbols[v],()=>{
      leaves[k]=(leaves[k]+1)%3;
      if(leaves.join()==='2,1,0')return reward(i);
      retry('叶脉轮廓　╲ ╱　底边 ━')
     },false,'aria-label="转动第 '+(k+1)+' 片叶"')).join('')+'</div>'
    }
   }else{
    const prompts=['第一枚书签 · 林中的牝鹿引人走到冰封的水潭，剑就在水下。','第二枚书签 · 在冥想盆里，哈利看见斯内普在校长室召出牝鹿。','按哈利得知真相的顺序，哪件事在先？','为什么能把林中的银光与校长室的记忆连起来？'];
    const choices=[['第 19 章 · 银色的牝鹿','第 33 章 · 王子的故事'],['第 19 章 · 银色的牝鹿','第 33 章 · 王子的故事'],['看见校长室的记忆','在林中跟随牝鹿'],['两处都出现牝鹿形的守护神','两个地方都藏着宝剑']];
    prompt=prompts[step];
    play=note('《死亡圣器》 · '+(step+1)+' / 4')+choices[step].map((label,k)=>btn(label,()=>{
     if(k!==[0,1,1,0][step])return retry(['先找写着引路者的那页。','记忆藏在王子的故事里。','先看到引路者，后来才明白它的来历。','找一找两段记录里相同的魔法形象。'][step]);
     if(step===3)return reward(i);
     next()
    })).join('')
   }
   sheet(title,'<div class="tailorStory"><div class="questVoice">'+face(name)+'<strong>'+name+'</strong></div><p>'+prompt+'</p></div><div class="tailorGame">'+play+'</div><div role="status" class="tailorHint">'+feedback+'</div>'+row(btn('重新开始',()=>puzzle(i))),()=>person(i))
  }
  draw()
 }
 closet.onclick=()=>open();
 return {sets,missing,sync:refresh,open,person,nameCard:name=>person(identity(name)),face,snapshot,dress,modelLook,figures,toggleGoggles}
};

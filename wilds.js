'use strict';
// Standalone island diversions. All persistent progress lives in the v1 local save.
window.createWilds=function({guard,wardrobe,S,b,panel,icon,sfx,mail,save,sync,close,goto,toast,sound,room,doPickup,world}){
 const $=s=>document.querySelector(s),wand=$('#wand'),kit=$('#fieldKit'),ui=$('#ui');
 const raw=S.wilds||{},valid=(n,max,fallback=0)=>Number.isInteger(n)&&n>=0&&n<=max?n:fallback;
 const state=S.wilds={
  steps:Array.from({length:4},(_,i)=>valid(raw.steps?.[i],2)),
  helper:valid(raw.helper,2),pad:valid(raw.pad,1),bridge:valid(raw.bridge,3),pending:valid(raw.pending,2),
  event:valid(raw.event,2,Math.floor(Math.random()*3)),events:valid(raw.events,7),chest:!!raw.chest
 };
 if(state.pending!==state.helper)state.pending=0;
 const spells=['照明','漂浮','显形','修复'],english=['Light','Lift','Reveal','Repair'];
 const sites=[
  {name:'熄灯的月台',area:'南岸车站',x:-3.8,z:15.2,order:[3,0],tips:['灯罩碎成了两半，风直往里面灌。','灯罩拼好了，灯芯还暗着。','灯下的第一行字是「送给」。']},
  {name:'睡着的石头',area:'风车花径',x:-4.85,z:5.97,order:[1,2],tips:['一张薄纸压在石头底下，怎么也抽不动。','纸上空空的，隐约有一股墨香。','纸上浮出了「明天」。']},
  {name:'消失的星钟',area:'北坡小径',x:-5.35,z:-7.6,order:[2,3],tips:['听得到滴答声，却只看见一座空钟架。','钟面出现了，断掉的指针躺在底下。','指针指向刻着「的」字的格子。']},
  {name:'困在瓶里的光',area:'东岸栈道',x:15.6,z:2.95,order:[0,1],tips:['瓶子一片漆黑，里面传来轻轻的敲击声。','流萤在顶瓶塞。帮它把塞子提起来吧。','流萤在夜空写下「我」。']}
 ];
 const cove=[-16.4,1.42];
 const happenings=[
  ['逃跑的信','南岸沙滩',3.74,15.87,'三封信长出了翅膀，先拦下有红蜡封的那封。'],
  ['风铃失调','小屋花径',-8.12,2.03,'三只风铃把旋律弄乱了，听一听它们的求救声。'],
  ['萤火花圃','温室外',-10.28,10.57,'流萤在五朵花里躲猫猫。把所有花都点亮。']
 ];
 const art={
  wand:'<path d="m7 39 22-22 4 4-22 22z" fill="#aa7040" stroke="#643b28"/><path d="m22 24 7-7 4 4-7 7z" fill="#ffe8a7"/><path d="m34 3 3 7 8 2-7 4-1 8-6-6-8 2 4-8-4-6 8 1Z" fill="#ffcc4a" stroke="#a76425"/><path d="M11 6v12M5 12h12m18 17v10m-5-5h10" stroke="#ffcd54" stroke-width="3"/>',
  0:'<path d="M24 3v5M5 14l5 3m33-3-5 3M10 35l-4 3m32-3 4 3" stroke="#dd8e29" stroke-width="3"/><circle cx="24" cy="23" r="13" fill="#ffc852" stroke="#c57623"/><circle cx="21" cy="19" r="5" fill="#fff6bb"/><path d="M18 37h12m-10 5h8" stroke="#975631" stroke-width="3"/>',
  1:'<path d="M9 38Q0 12 40 5Q47 34 9 38Z" fill="#8adbc8" stroke="#286e65"/><path d="M6 43 34 14M16 32V21m6 6 10-1" stroke="#236358"/>',
  2:'<path d="M3 24Q24-5 45 24Q24 53 3 24Z" fill="#fff4d4" stroke="#624987"/><circle cx="24" cy="24" r="10" fill="#9779c1"/><path d="m24 14 3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fff7bd"/>',
  3:'<path d="m9 43-5-5 24-25 6 6Z" fill="#aa6439" stroke="#854223"/><path d="M15 9Q22 0 31 7l13 14-8 8-8-9 1-6Z" fill="#8cc6cb" stroke="#346171"/><path d="m12 5 2 7 6 1-6 2-2 7-2-7-7-2 7-1Z" fill="#f7aa39"/>',
  bell:'<circle cx="24" cy="40" r="5" fill="#e88d31"/><path d="M7 36Q12 30 12 21Q12 8 24 8Q36 8 36 21Q36 31 41 36Z" fill="#ffcf59" stroke="#a4612a"/><path d="M20 16Q17 20 18 25M24 8V4M13 32H35" stroke="#fff6ba" stroke-width="4"/>'
 };
 const glyph=k=>'<svg class="wildIcon" viewBox="0 0 48 48" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+art[k]+'</svg>';
 const count=n=>n.toString(2).split('1').length-1;
 const seals=()=>state.steps.filter(v=>v===2).length;
 const total=()=>seals()+count(state.bridge)+count(state.events)+Number(state.chest);
 const openBridge=()=>!!(state.bridge||state.pending);
 const btn=(t,fn,c='btn')=>b(t,fn,c);
 const line=t=>'<p class="wildLine">'+t+'</p>';
 const card=(ico,title,note,fn,mark='›')=>btn(ico+'<span><b>'+title+'</b><small>'+note+'</small></span><em>'+mark+'</em>',fn,'wildCard');
 const grant=id=>{if(!S.decor.includes(id))S.decor.push(id)};
 let field='',armed=-1,fx=null,here=-1;
 function drawMap(g){
  if(openBridge()){g.fillStyle='#b16831';g.fillRect(4.4,-4.38,4.5,1.45)}
  function mark(x,z,color){
   g.beginPath();g.arc(x,z,.86,0,Math.PI*2);g.fillStyle=color;g.fill();g.lineWidth=.4;g.strokeStyle='#fff6dc';g.stroke()
  }
  sites.forEach((a,i)=>{if(state.steps[i]<2)mark(a.x,a.z,'#f8cc44')});
  const [,,x,z]=happenings[state.event];mark(x,z,'#8356bb');
  if(seals()===4&&!state.chest)mark(...cove,'#f8cc44');
 }
 function mapKey(){return S.journey.intro===7?seals()+'.'+state.event+'.'+openBridge()+'.'+state.chest:''}
 function syncWand(){
  wand.hidden=S.journey.intro!==7;
  if(!wand.firstChild)wand.innerHTML=glyph('wand')+'<span>魔法</span>';
 }
 function dismiss(){
  field='';armed=-1;here=-1;ui.classList.remove('onQuest');kit.hidden=true;kit.replaceChildren();
 }
 function depart(id){dismiss();goto(id)}
 function commit(){save();sync();world()?.refresh()}
 function hub(){
  const e=happenings[state.event];
  panel('魔法探险','<div class="wildBook"><div class="wildCover"><span>风铃溪 · 探险邮册</span><b>'+total()+' / 10 枚邮戳</b><div>'+Array.from({length:10},(_,i)=>'<i class="'+(i<total()?'lit':'')+'">✦</i>').join('')+'</div></div>'+
   card(glyph('wand'),'自由施法','四种魔法 · 寻找散落的四行字',spellbook,seals()+'/4')+
   card(glyph('bell'),'双铃桥',state.pending?'桥已升起，去东岸取信':state.bridge===3?'两种解法已集齐 · 捷径已开启':state.bridge?'试试另一种解法，集齐两枚邮戳':'和过去的绵绵合作过河',fordBook,count(state.bridge)+'/2')+
   card(icon('mail'),'奇遇 · '+e[0],e[1]+' · '+e[4],()=>depart('wander'),count(state.events)+'/3')+
   card(icon('bag'),'岸边的宝箱',state.chest?'查看来自明天的信':seals()===4?'四行字已经拼好，去海岸开箱':'找到四行字，打开藏在西岸的宝箱',()=>state.chest?ending():seals()===4?depart('cove'):spellbook(),state.chest?'✓':'›')+
   card(icon('star'),'暗影守护战','木子训练场 · 禁林与地下密室',()=>guard().hub(),'挑战')+
   '<div class="wildRow">'+btn('邮戳收藏',album)+btn('回到小岛',close,'btn primary')+'</div></div>','journey wildPanel');
 }
 function album(){
  const pictures=[glyph(0),glyph(1),icon('star'),icon('butterfly'),icon('moon'),icon('bag'),icon('mail'),glyph('bell'),icon('daisy'),glyph('wand')];
  const names=[...sites.map(a=>a.name),'昨日回声','包裹妙用',...happenings.map(e=>e[0]),'写给明天'];
  const lit=[...state.steps.map(n=>n===2),state.bridge&1,state.bridge&2,state.events&1,state.events&2,state.events&4,state.chest];
  panel('探险邮戳 · '+total()+'/10','<div class="wildStamps">'+names.map((t,i)=>'<div class="'+(lit[i]?'lit':'')+'"><strong>'+(lit[i]?pictures[i]:'◇')+'</strong>'+t+'</div>').join('')+'</div>'+
   line('双铃桥两种解法集齐可获得双铃纪念架。打开西岸宝箱可获得流萤信灯。')+
   '<div class="wildRow">'+btn('继续探索',hub)+btn('布置小屋',room,'btn primary')+'</div>', 'journey wildPanel',hub);
 }
 function spellbook(){
  panel('魔杖 · 四行密信',line('选一种魔法，再点岛上的物件。也可以跟着下面的地址，找回四行消失的字。')+
   '<div class="wildSpells">'+spells.map((t,k)=>btn(glyph(k)+t+'<small>'+english[k]+'</small>',()=>{close();arm(k)},'wildSpell')).join('')+'</div>'+
   sites.map((a,i)=>card(glyph(a.order[0]),a.name,a.area+' · '+(state.steps[i]===2?a.tips[2]:'机关 '+state.steps[i]+'/2'),()=>depart('rune'+i),state.steps[i]===2?'✓':'›')).join('')+
   (seals()===4?btn('去西岸宝箱',()=>depart('cove'),'jbtn primary'):'')+
   line('小地图上，金点是机关，紫点是奇遇。试试用漂浮把苹果收进背包。'),'journey wildPanel',hub);
 }
 function fordBook(){
  panel('风铃溪 · 双铃桥',line('西岸有两块铃铛踏板。它们必须同时亮起，才能打开东岸的红信箱。绵绵只有一个，怎么办？')+
   '<div class="wildCover fordCover">'+glyph('bell')+'<b>'+(state.bridge&1?'✦ 昨日回声':'◇ 未知邮戳')+'　'+(state.bridge&2?'✦ 包裹妙用':'◇ 未知邮戳')+'</b></div>'+
   btn(state.pending?'过桥取信':state.helper?'继续双铃机关':'前往双铃桥',()=>depart(state.pending?'fordMail':state.helper?'bell'+(1-state.pad):'bell0'),'jbtn primary')+
   '<details><summary>看看桥头的刻字</summary>'+line('时间能留下你刚才的身影。旁边的包裹也沉甸甸的。')+'</details>'+
   line('每种解法首次完成可获得 25 星币。双铃桥升起后将永久通行。'),'journey wildPanel',hub);
 }
 // The field controls stay on the island. Only moving to a target uses auto-walk.
 function bar(title,desc,buttons){
  ui.classList.add('onQuest');kit.hidden=false;
  kit.innerHTML='<div class="wildHead"><button aria-label="探险邮册" data-op="book">'+glyph('wand')+'</button><div><b>'+title+'</b><small role="status">'+desc+'</small></div><button data-op="leave" aria-label="结束操作">×</button></div><div class="wildActions">'+buttons+'</div>';
 }
 const op=(id,t,attr='')=>'<button data-op="'+id+'" '+attr+'>'+t+'</button>';
 function palette(){
  return spells.map((name,k)=>op('spell'+k,glyph(k)+'<span>'+name+'</span>','aria-pressed="'+(armed===k)+'"')).join('');
 }
 function arm(k){
  field='free';armed=k;
  bar('自由施法 · '+spells[k],'点物件施法，点空地走动。点魔杖查看机关。',palette());
 }
 function site(i,msg=''){
  field='rune'+i;armed=-1;
  const a=sites[i],n=state.steps[i];
  bar(a.name+' · '+(n===2?'已盖章':n+'/2'),msg||a.tips[n],n===2?
   op('book','探险邮册')+op('next',seals()===4?'去西岸宝箱':'下一处机关'):palette());
 }
 function cast(i,k){
  const n=state.steps[i],a=sites[i];
  fx.cast('rune'+i,k);
  if(n===2)return site(i);
  if(k!==a.order[n])return site(i,['光照过去了。','它轻轻晃了一下。','没看到新字迹。','没有新的裂缝。'][k]+a.tips[n]);
  state.steps[i]++;
  if(n===1){S.coins+=10;sfx('win')}else sfx('good');
  commit();site(i,n===1?a.tips[2]+'　星币 +10':'');
 }
 function ford(){
  field='ford';armed=-1;
  if(state.pending)return bar('双铃齐鸣 · 2/2','红信箱已开启。过桥看看，谁寄来了这封信？',op('cross','过桥取信'));
  const other=1-here;
  if(state.helper)return bar('双铃桥 · 1/2',(state.helper===1?'回声':'包裹')+'压住了'+(state.pad?'南铃':'北铃')+'。',op('clear','收回')+op('bell'+(1-state.pad),'去踩另一块踏板'));
  bar('双铃桥 · '+(here?'南铃':'北铃')+'亮了','一走开铃就灭了。试着留点什么在这里。',op('echo','留下回声')+op('box','搬包裹')+op('bell'+other,'换一边'));
 }
 function place(type){
  if(state.helper||here<0)return;
  state.helper=type;state.pad=here;fx.cast('bell'+here,type===1?2:1);sfx('good');commit();ford();
 }
 function takeLetter(){
  if(!state.pending){fordBook();return}
  const how=state.pending,fresh=!(state.bridge&how);
  state.bridge|=how;state.pending=0;state.helper=0;
  if(fresh){
   S.coins+=25;
   mail('风铃溪','双铃桥 · '+(how===1?'昨日回声':'包裹妙用'),how===1?'我的脚印留在了昨天。今天过桥的我，正好遇见了自己。':'包裹底下还粘着半枚邮戳。寄信日期，居然是明天。');
   if(state.bridge===3)grant('twinbell');
  }
  commit();sfx(fresh?'win':'good');
  panel('来自明天的邮戳','<div class="wildCover fordCover">'+glyph('bell')+'<b>'+(how===1?'昨日回声':'包裹妙用')+(fresh?' · 星币 +25':' · 已收藏')+'</b></div>'+
   line(how===1?'信里有两排一模一样的脚印。原来，刚才陪你过桥的就是昨天的自己。':'包裹底下粘着一张邮票。收件人是绵绵，日期竟然是明天。')+
   line(state.bridge===3?'双铃纪念架和白白手办已送到小屋，衣橱里还有双时沙漏。':'桥会一直留在这里。换一种方法再试一次，还能拿到另一枚邮戳。')+
   btn('再试一次',()=>depart('bell0'),'jbtn primary')+btn('打开邮册',hub,'jbtn secondary'),'journey wildPanel');
 }
 function ending(){
  panel('写给明天的我',line('送给明天的我')+line('亲爱的绵绵，今天你修好了一盏灯，托起了一块石头，让钟重新走动，还放走了一只流萤。明天的你路过车站时，就能看见它替你点亮回家的路。')+
   line('四行密信已修复 · 流萤信灯已送到小屋。')+btn('布置小屋',room,'jbtn primary')+btn('继续探险',hub,'jbtn secondary'),'journey wildPanel');
 }
 function interact(a){
  const id=a.id;
  if(id.startsWith('rune'))return site(Number(id.slice(-1)));
  if(id==='wander')return encounter();
  if(id==='fordMail')return takeLetter();
  if(id==='cove'){
   if(seals()<4)return spellbook();
   if(!state.chest){state.chest=true;grant('firepost');mail('绵绵','写给明天的我','当你回到南岸，灯光会为你指路。');commit();sfx('win')}
   return ending();
  }
  if(id==='weight'){
   if(!state.helper&&!state.pending){state.helper=2;state.pad=0;commit()}
   return depart('bell'+state.pad)
  }
  here=id==='bell1'?1:0;
  if(state.helper&&state.pad!==here&&!state.pending){state.pending=state.helper;commit();sfx('win')}
  ford();
 }
 kit.onclick=e=>{
  const key=e.target.closest('[data-op]')?.dataset.op;if(!key)return;
  sfx('tap');
  if(key==='leave')return dismiss();
  if(key==='book')return hub();
  if(key.startsWith('spell'))return field==='free'?arm(+key[5]):cast(+field[4],+key[5]);
  if(key==='echo'||key==='box')return place(key==='echo'?1:2);
  if(key==='clear'){state.helper=0;commit();ford();return}
  if(key==='next'){const i=state.steps.findIndex(v=>v<2);return depart(i<0?'cove':'rune'+i)}
  depart(key==='cross'?'fordMail':key);
 };
 wand.onclick=hub;
 // A shuffled set of three encounters. No cooldown or penalty for trying again.
 function finishEvent(index){
  if(index!==state.event)return;
  const fresh=!(state.events&(1<<index));
  if(fresh){S.coins+=15;state.events|=1<<index}
  const others=[0,1,2].filter(i=>i!==index);
  const unseen=others.filter(i=>!(state.events&(1<<i)));
  const pool=unseen.length?unseen:others;
  state.event=pool[Math.floor(Math.random()*pool.length)];
  sfx('win');commit();
  panel('奇遇完成',line(['信件排成了队，乖乖钻回邮袋。','和弦传过树林，沉睡的风车又开始歌唱。','五朵花一起亮了，流萤排成一颗星。'][index])+
   '<div class="wildCover"><b>✦ '+happenings[index][0]+(fresh?' · 星币 +15':' · 已收藏')+'</b>奇遇邮戳 '+count(state.events)+' / 3</div>'+
   btn('下一场 · '+happenings[state.event][0],()=>depart('wander'),'jbtn primary')+btn('回到岛上',close,'jbtn secondary'),'journey wildPanel');
 }
 function encounter(){
  const index=state.event;
  const prompt=[
   '按红、蓝、金的顺序，捉住三封会飞的信。',
   '看风铃亮起的顺序，再按同样的顺序敲一遍。',
   '点一朵花，它和左右相邻的花都会切换明暗。让五朵一起发光。'
  ][index];
  panel(happenings[index][0],line(prompt)+'<div class="wildStage"></div><div class="wildFeed" role="status"></div><div class="wildRow"><button class="btn wildRetry">重新开始</button><button class="btn primary wildHelp">提示</button></div>','journey wildPanel',hub);
  const stage=$('.wildStage'),feed=$('.wildFeed'),help=$('.wildHelp'),retry=$('.wildRetry');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pick=n=>Math.floor(Math.random()*n);
  const make=(title,fn,css='')=>{
   const el=document.createElement('button');el.className=css;el.innerHTML=title;el.onclick=fn;stage.append(el);return el
  };
  if(index===0){
   let n=0;
   const names=['红','蓝','金'];
   const order=[[1,0,2],[2,1,0],[1,2,0],[0,2,1]][pick(4)];
   const update=()=>feed.textContent='已收回 '+n+'/3 · 找'+names[n]+'色蜡封';
   order.forEach((v,j)=>{
    const el=make(icon('mail')+'<b>'+names[v]+'</b>',()=>{
     if(v!==n){sfx('bad');feed.textContent='这封先等等，找「'+names[n]+'」';return}
     el.hidden=true;sfx('good');if(++n===3)return finishEvent(index);update();
    },'looseMail letter'+v);
    el.style.top=(4+j*30)+'%';el.style.animationDelay=(-j*1.4)+'s';el.style.animationDuration=(4+j*.7)+'s';
   });
   help.textContent='暂停飞行';help.onclick=()=>{stage.classList.toggle('hold');help.textContent=stage.classList.contains('hold')?'继续飞行':'暂停飞行'};
   if(reduced)help.hidden=true;
   retry.onclick=()=>{n=0;for(const el of stage.children)el.hidden=false;update()};update();
  }else if(index===1){
   const seq=Array.from({length:4},()=>pick(3));
   let run=0,busy=false,n=0;
   const ring=i=>{if(S.sound)sound([440,554,659][i],.34,.075)};
   const bells=[0,1,2].map(i=>make(glyph('bell')+'<b>'+(i+1)+'</b>',()=>{
    if(busy)return;
    ring(i);
    if(i!==seq[n]){feed.textContent='第 '+(n+1)+' 声不对，再试一次。';return}
    if(++n===4)return finishEvent(index);
    feed.textContent='敲对了 '+n+' / 4';
   },'chime'));
   function play(){
    const id=++run;busy=true;n=0;
    bells.forEach(el=>el.classList.remove('ring'));
    feed.textContent='留心四声风铃…';
    for(let j=0;j<4;j++){
     const i=seq[j];
     setTimeout(()=>{if(!stage.isConnected||id!==run)return;ring(i);bells[i].classList.add('ring');feed.textContent='第 '+(j+1)+' 声 · '+(i+1)+' 号铃'},300+j*820);
     setTimeout(()=>{if(id===run)bells[i].classList.remove('ring')},920+j*820)
    }
    setTimeout(()=>{if(!stage.isConnected||id!==run)return;busy=false;feed.textContent='轮到你了 · 0 / 4'},3560)
   }
   retry.textContent='重听旋律';retry.onclick=play;
   help.onclick=()=>{++run;busy=false;bells.forEach(el=>el.classList.remove('ring'));feed.textContent='乐谱　'+seq.map(i=>i+1).join('　·　')};play();
  }else{
   const flip=(bits,i)=>bits^((7<<i)>>1&31);
   let start=31;
   for(const i of [[0,2,3],[1,3],[1,2,4]][pick(3)])start=flip(start,i);
   let bits=start;
   const flowers=Array.from({length:5},(_,i)=>make(icon('daisy')+'<b>'+(i+1)+'</b>',()=>{
    bits=flip(bits,i);sfx('tap');if(bits===31)return finishEvent(index);draw()
   },'fireBloom'));
   function draw(){
    flowers.forEach((el,i)=>el.setAttribute('aria-pressed',String(!!(bits&(1<<i)))));
    feed.textContent='已经点亮 '+count(bits)+' / 5'
   }
   help.onclick=()=>{
    for(let k=1;k<32;k++){
     let tmp=bits;
     for(let i=0;i<5;i++)if(k&(1<<i))tmp=flip(tmp,i);
     if(tmp===31){feed.textContent='试试第 '+(1+Math.log2(k&-k))+' 朵花。';return}
    }
   };
   retry.onclick=()=>{bits=start;draw()};draw()
  }
 }
 function tap(x,y,screen){
  if(S.journey.intro!==7)return false;
  const w=world();
  let nearest,score=Infinity;
  for(const a of w.things.values()){
   if(a.kind==='wild'){if(!a.model.visible)continue}
   else if(field!=='free'||(!a.building&&!a.npc&&!a.model?.visible))continue;
   const pt=screen(a.bx??a.x,a.h*.52,a.bz??a.z);
   const d=Math.hypot(pt.x-x,pt.y-y);
   if(d<score&&d<(a.building?70:Math.max(25,Math.min(42,innerWidth/16)))){nearest=a;score=d}
  }
  if(field==='free'){
   if(!nearest)return false;
   w.cancel();
   if(nearest.id.startsWith('rune'))cast(+nearest.id[4],armed);
   else if(nearest.kind==='wild')depart(nearest.id);
   else {
    fx.cast(nearest.id,armed);
    if(armed===1&&['apple','shell','daisy'].includes(nearest.kind)){doPickup(nearest);return true}
    const results=['一颗小星星会陪你走 30 秒。','一阵轻风扬了起来。','','一圈修补金线落下，没发现裂缝。'];
    if(armed===2){
     const near=sites.filter((a,i)=>state.steps[i]<2).sort((a,b)=>Math.hypot(a.x-w.position.x,a.z-w.position.z)-Math.hypot(b.x-w.position.x,b.z-w.position.z))[0];
     toast(near?'魔法痕迹 · '+near.area+'的「'+near.name+'」':'四行字都找到了，去西岸开箱吧。');
    }else toast(nearest.name+' · '+results[armed]);
   }
   return true;
  }
  if(nearest){depart(nearest.id);return true}
  if(field)dismiss();
  return false
 }
 // Mounted after scenery batching. Movable parts stay independent of the static meshes.
 function mount({T,sc,group,mesh,ball,box,log,shade,thing,things,P,waterX,fordZ,rebuildPaths}){
  const root=group(sc),gold=0xfac358,wood=0x8d5231,teal=0x276857,red=0xce492e,cream=0xffeda5;
  const basic=c=>new T.MeshBasicMaterial({color:c});
  const warm=basic(0xffef93),mint=basic(0x83fff6),violet=basic(0xdbb5ff);
  const circle=(g,r,y,c)=>{const m=new T.Mesh(new T.RingGeometry(r-.055,r,36),c);m.rotation.x=-Math.PI/2;m.position.y=y;g.add(m);return m};
  function spot(id,x,z,title,h,reach=1.35){
   const g=group(root,x,0,z);thing(id,x,z,title,title,h,reach,{kind:'wild',model:g});shade(g,0,0,1.85,1.23);
   return g;
  }
  function star(g,x,y,z,size,mat=warm){
   const s=group(g,x,y,z);
   for(let i=0;i<2;i++){const o=mesh(s,'leaf',gold,0,0,0,size*.25,size,size*.25);o.material=mat;o.rotation.z=i*Math.PI/2}
   return s
  }
  const runes=sites.map((a,i)=>{
   const id='rune'+i,g=spot(id,a.x,a.z,a.name,1.8,1.68);
   things.get(id).approach=[a.x+(i===3?-1.25:1.25),a.z+.13];
   log(g,wood,0,.14,0,.58,.28);log(g,gold,0,.29,0,.6,.06);
   const glow=circle(g,.82,.065,warm),tip=star(g,0,2.13,0,.24);
   const body=group(g,0,.34,0),part=group(body),secret=group(body);
   if(i===0){
    log(body,teal,0,.16,0,.41,.28);
    for(const x of [-.32,.32])log(x>0?part:body,wood,x,.71,0,.052,.9);
    mesh(part,'cone',teal,0,1.25,0,.59,.47,.59);ball(part,gold,0,1.52,0,.1,.1,.1);
    ball(secret,gold,0,.69,0,.3,.44,.3).material=warm;
   }else if(i===1){
    mesh(part,'leaf',0x777b81,0,.36,0,.72,.48,.61);mesh(part,'leaf',0xb7c5a2,.16,.66,0,.4,.2,.35);
    box(body,0xfff2c6,0,.08,0,.84,.08,.57);star(secret,0,.33,.17,.26,violet);
   }else if(i===2){
    box(body,teal,0,.6,0,.95,1.22,.46);mesh(body,'cone',red,0,1.28,0,.8,.52,.61);
    ball(secret,cream,0,.76,.28,.415,.415,.075);
    log(part,wood,0,.88,.38,.036,.31);log(part,wood,.09,.76,.39,.035,.24,Math.PI/2);
   }else{
    ball(body,0x52b1aa,0,.46,0,.48,.54,.44);log(body,teal,0,.99,0,.25,.26);
    log(part,wood,0,1.19,0,.19,.23);log(part,gold,0,1.28,0,.24,.06);
    for(let j=0;j<5;j++)star(secret,.35*Math.sin(j*2),.4+.15*j,.42,.108,warm)
   }
   return {g,glow,tip,part,secret}
  });
  const bx=waterX(fordZ);
  const boards=[];
  for(let i=-5;i<=5;i++){
   const o=box(root,i%2?0xc8793c:0xe8a159,bx+i*.35,-.27,fordZ,.337,.14,1.97);
   boards.push(o);
  }
  for(const side of [-1,1])for(const dir of [-1,1]){
   const x=bx+side*1.74,z=fordZ+dir*.98;
   log(root,wood,x,.42,z,.1,.84);log(root,teal,x,.78,z,.16,.17);ball(root,gold,x,.98,z,.13,.14,.13)
  }
  const pads=[[4.05,-5.16],[4.27,-1.85]].map(([x,z],i)=>{
   const g=spot('bell'+i,x,z,i?'南铃踏板':'北铃踏板',.4,.38);
   log(g,wood,0,.11,0,.74,.18);log(g,teal,0,.21,0,.67,.07);
   const ring=circle(g,.67,.26,warm);
   const disk=log(g,gold,0,.27,0,.57,.026);disk.material=warm;
   mesh(g,'cone',gold,0,.5,0,.32,.48,.32);log(g,0xce7b27,0,.31,0,.37,.09);
   ball(g,gold,0,.78,0,.078,.078,.078);
   return {g,x,z,ring,disk}
  });
  const weight=spot('weight',2.84,-3.52,'沉甸甸的包裹',.83);
  box(weight,0xc17b3c,0,.37,0,.83,.72,.71);box(weight,cream,0,.37,0,.11,.74,.74);box(weight,cream,0,.37,0,.84,.11,.74);ball(weight,red,0,.37,.38,.14,.14,.04);
  const post=spot('fordMail',8.8,-3.6,'东岸红信箱',1.68,1.03);
  log(post,wood,0,.48,0,.1,.94);box(post,red,0,1.21,0,.84,.77,.6);ball(post,red,0,1.57,0,.43,.25,.31);box(post,wood,0,1.32,.313,.61,.093,.04);
  const letter=group(post,0,1.08,.36);
  box(letter,cream,0,0,0,.53,.34,.06);ball(letter,red,0,0,.058,.074,.074,.04);
  const chest=spot('cove',...cove,'西岸宝箱',1.15);
  box(chest,wood,0,.37,0,1.3,.7,.88);
  const lid=group(chest,0,.68,-.41);
  box(lid,0xaf6333,0,.12,.41,1.33,.29,.9);
  for(let side of [-1,1]){box(lid,gold,side*.44,.12,.41,.1,.32,.94);box(chest,gold,side*.44,.37,0,.1,.7,.91)}
  box(chest,gold,0,.61,.462,.27,.3,.08);star(chest,0,1.24,0,.25);
  const event=spot('wander',0,0,'岛上奇遇',1.65);
  log(event,wood,0,.59,0,.08,1.18);box(event,teal,0,1.15,0,1.04,.85,.16);
  box(event,cream,0,1.15,.1,.79,.49,.05);ball(event,red,0,1.16,.145,.12,.12,.045);
  const beacon=star(event,0,1.98,0,.32);
  let ghost,ghostGlass,unlocked=false,rise=0;
  const spark=group(root),particles=Array.from({length:13},()=>star(spark,0,0,0,.14));
  const wave=circle(spark,.9,.07,warm);
  const guide=star(root,0,0,0,.24);let lightUntil=0;
  let castAt=-10,castType=-1,object=null,base=0;
  function resetObject(){if(object)object.position.y=base;object=null}
  function cast(id,k){
   const a=things.get(id);resetObject();sfx('tap');castAt=performance.now()/1000;castType=k;
   spark.position.set(a.bx??a.x,0,a.bz??a.z);
   spark.traverse(m=>{if(m.isMesh)m.material=[warm,mint,violet,warm][k]});
   if(k===0)lightUntil=castAt+30;
   if(k===1&&a.kind==='memory'){object=a.model;base=object.position.y}
  }
  function refresh(){
   root.visible=S.journey.intro===7;
   if(!root.visible)return;
   const [,,x,z]=happenings[state.event],a=things.get('wander');
   a.x=x;a.z=z;event.position.set(x,0,z);
   if(openBridge()&&!unlocked){unlocked=true;if(!state.bridge)rebuildPaths();rise=state.bridge?1:0}
   letter.visible=!!state.pending;
   lid.rotation.x=state.chest?-1.55:0;
   const pad=pads[state.pad];
   if(state.helper===1&&ghost?.userData.outfit!==wardrobe().modelLook('绵绵').join()){
    if(ghost)root.remove(ghost);
    ghost=window.makeVillager('绵绵',wardrobe().modelLook('绵绵'));
    ghostGlass??=new T.MeshBasicMaterial({color:0x71fce6,transparent:true,opacity:.4,depthWrite:false});
    ghost.traverse(o=>{if(o.isMesh)o.material=ghostGlass});root.add(ghost);
   }
   if(ghost){ghost.visible=state.helper===1;ghost.position.set(pad.x,.32,pad.z);ghost.scale.setScalar(.9)}
   if(state.helper===2)weight.position.set(pad.x-.32,.34,pad.z-.14);
   else weight.position.set(2.84,0,-3.52);
   const item=things.get('weight');item.x=weight.position.x;item.z=weight.position.z;
   runes.forEach(({secret,tip,glow},i)=>{
    secret.visible=state.steps[i]>=(i===2||i===3?1:2);tip.visible=state.steps[i]<2;glow.material=state.steps[i]===2?mint:warm
   });
  }
  function frame(t,dt,reduced){
   if(!root.visible)return null;
   const waveTime=reduced?0:t;
   const bob=Math.sin(waveTime*2)*.08;
   guide.visible=t<lightUntil;
   if(guide.visible)guide.position.set(P.x+.78,P.y+1.68+bob,P.z);

   beacon.position.y=1.98+bob;letter.position.y=1.06+bob;
   if(ghost?.visible){
    const pad=pads[state.pad],d=Math.hypot(P.x-pad.x,P.z-pad.z);
    ghost.position.x=pad.x-Math.max(0,.95-d);ghost.position.y=.32+bob
   }
   const blend=reduced?1:1-Math.exp(-dt*6);
   runes.forEach(({part,secret,tip},i)=>{
    const step=state.steps[i];
    tip.position.y=2.23+bob;
    if(i===0){part.rotation.z+=((step?0:-.52)-part.rotation.z)*blend;part.position.x+=((step?0:.25)-part.position.x)*blend}
    if(i===1)part.position.y+=((step?1.02+bob:0)-part.position.y)*blend;
    if(i===2){part.visible=step>0;part.position.y+=((step===2?0:-.64)-part.position.y)*blend;part.rotation.z=step===2?0:.3}
    if(i===3){part.position.y+=((step===2?.62+bob:0)-part.position.y)*blend;secret.position.y+=((step===2?.86+bob:0)-secret.position.y)*blend}
   });
   if(unlocked&&rise<1)rise=reduced?1:Math.min(1,rise+dt*1.2);
   boards.forEach((o,j)=>{const f=Math.max(0,Math.min(1,rise*2-j*.1));o.position.y=-.27+f*(.36+.18*(1-(j-5)**2/25))});
   pads.forEach(({disk,ring,x,z},i)=>{
    disk.visible=!!state.pending||!!state.helper&&state.pad===i||Math.hypot(x-P.x,z-P.z)<.52;
    ring.scale.setScalar(1.04+bob);
   });
   const age=(t-castAt)/1.23;
   spark.visible=age>=0&&age<1;
   if(spark.visible){
    const u=reduced?.38:age;
    wave.scale.setScalar(.45+u);
    if(object)object.position.y=base+(reduced?.12:Math.sin(u*Math.PI)*1.08);
    particles.forEach((m,i)=>{
     const a=2*Math.PI*i/particles.length+u*3,r=castType===3?1.38*(1-u):.54+u*.82;
     m.position.set(Math.sin(a)*r,.32+(i%4)*.42+u*.56,Math.cos(a)*r);
     m.scale.setScalar(Math.sin(Math.PI*u));
    })
   }else resetObject();
   if(field==='ford')return {x:6.02,z:-3.5};
   return null;
  }
  fx={frame,refresh,cast};return fx;
 }
 function move(){if(field&&field!=='free')dismiss()}
 return {mount,interact,tap,openBridge,sync:syncWand,active:()=>!!field,dismiss,move,hub,drawMap,mapKey};
};

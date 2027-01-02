// Campaign state lives alongside the post office and reading archives in the v1 save.
window.createJourney=function({wardrobe,S,saved,b,panel,save,sfx,icon,face,academy,close,goto,mail,friendship,toast,sync,bag,sound,refresh,journal,room,guidePath}){
 const chapters=window.volumeOne, $=s=>document.querySelector(s);
 const raw=S.journey||{},num=(v,m)=>Number.isInteger(v)&&v>=0&&v<=m?v:0;
 const introWords='mailbox 信箱|key 钥匙|remember 记得';
 const state=S.journey={
  focus:num(raw.focus,35),folded:raw.folded===true,coaching:raw.coaching!==false,played:num(raw.played,127),legacy:saved&&(!S.journey||!!raw.legacy),nudges:raw.nudges!==false,intro:num(raw.intro,7),opened:num(raw.opened,3),
  finished:num(raw.finished,7),mode:num(raw.mode,2),tracking:num(raw.tracking,6),
  found:chapters.map((_,i)=>num(raw.found?.[i],31)),hidden:num(raw.hidden,127),
  locks:chapters.map((c,i)=>num(raw.locks?.[i],c.answers.length)),
  levels:{},wear:!!raw.wear,started:num(raw.started,127)
 };

 if(state.legacy&&raw.intro===undefined)state.intro=7;
 if(!saved)S.position=[-1.72,15.6];
 const keys=['lion','eagle','badger','snake'],house=academy.houses;
 const bit=n=>1<<n,found=(i,j)=>!!(state.found[i]&bit(j)),pop=n=>n.toString(2).split('1').length-1;
 const core=i=>(state.found[i]&7)===7,done=i=>i<state.finished;
 const stars=i=>[done(i),state.found[i]===31,!!(state.hidden&bit(i))];
 const allStars=()=>chapters.reduce((n,_,i)=>n+stars(i).filter(Boolean).length,0);
 const starText=i=>stars(i).map(v=>v?'★':'☆').join('');
 const progress=i=>pop(state.found[i])+Number(stars(i)[2]);
 const parsed=s=>s.split('|').map(pair=>pair.split(' '));
 const dictionary=[introWords,...chapters.map(c=>c.words)].map(parsed);
 dictionary.flat().forEach(([word])=>state.levels[word]=num(raw.levels?.[word],3));
 const known=()=>Object.values(state.levels).filter(v=>v===3).length;
 const xp=()=>state.finished*80+state.found.reduce((s,n)=>s+pop(n)*5,0)+pop(state.hidden)*25+known()*5;
 const level=()=>1+Math.floor(xp()/100);
 const title=()=>level()>=10?'记忆研究员':level()>=8?'学院调查员':level()>=5?'魔法档案助手':level()>=3?'见习调查员':'新来的见习生';
 const difficulty=['轻松探索','标准调查','资深读者'];
 const button=(label,fn,css='primary')=>b(label,fn,'jbtn '+css);
 const alt=(label,fn)=>button(label,fn,'secondary');
 const row=(...parts)=>'<div class="jrow">'+parts.join('')+'</div>';
 const paper=(name,html,back)=>panel(name,'<div class="jbody">'+html+'</div>','journey',back);
 const text=s=>'<div class="jtext">'+s+'</div>';
 const note=s=>'<p class="jnote">'+s+'</p>';
 const label=s=>'<div class="jlabel">'+s+'</div>';
 const shuffle=a=>{a=[...a];for(let j=a.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a};
 const speak=([en,cn])=>button(icon('audio')+en+' · '+cn,()=>window.readEnglish(en),'jword');
 function update(){if(level()>=5)grant("jdesk");if(known()>=10)grant("jquill");if(known()>=25)grant("jink");save();sync();refresh()}
 function grant(key){if(!S.decor.includes(key))S.decor.push(key)}
 function say(who,s){return '<div class="jsay">'+face(who)+'<div><b>'+who+'</b><br>'+s+'</div></div>'}
 function setIntro(n){state.intro=n;interact();update()}
 const lessons=['下车','找信','收信','送信','寻物','推理','点星'];
 function steps(n){
  return '<div class="lesson"><b>序章 · '+lessons[n]+'</b><span aria-hidden="true">'+lessons.slice(1).map((_,j)=>'<i class="'+(j<n-1?'past':j===n-1?'here':'')+'"></i>').join('')+'</span>'+n+' / 6</div>';
 }
 function deliveryTip(){
  return steps(3)+'<div class="deliveryNote">'+face('咕噜')+'<span>咕噜在邮局等你。点下方的<b>入学信</b>，绵绵就会自己走过去。</span></div>';
 }
 function coachOptions(back){
  if(state.intro>=7)return b('回顾序章与操作'+icon('arrow'),revisit,'listrow');
  return b('脚印与停留提示 · '+(state.coaching?'开':'关'),()=>{state.coaching=!state.coaching;update();back()},'listrow')+
   (state.intro<6?b('跳过序章',()=>paper('直接开始第一章？',text('可以在星图里回顾序章。跳过不会领取序章的星币和相框。')+
    button('继续序章',intro)+alt('跳过并打开星图',()=>{setIntro(7);starsPage()}),back),'listrow'):'');
 }
 function welcome(){
  paper('迟到的入学信','<div class="arrival"><small>南岸车站　·　序章</small>'+
   '<svg viewBox="0 0 320 122" aria-hidden="true"><circle cx="252" cy="36" r="28" fill="#ffe3a3"/><path fill="#467775" d="M0 84L40 39L75 72L143 12L235 85L280 50L320 76V122H0Z"/><path fill="#275055" d="M0 50L97 90L170 54L232 93L320 64V122H0Z"/><path fill="#dfb478" d="M0 108H320V114H0Z"/><g class="steam" fill="#fae6c3"><circle cx="207" cy="29" r="7"/><circle cx="192" cy="21" r="10"/><circle cx="173" cy="15" r="12"/></g><g class="arriving" stroke="#472e26" stroke-width="3"><path fill="#c15336" d="M14 49H99V97H14ZM105 40H162V97H105ZM162 61H229Q252 62 252 97H162Z"/><path d="M202 61V42H195V36H226V42H220V61M101 38H166V45H101Z" fill="#d7a453"/><path d="M23 59H40V78H23ZM49 59H65V78H49ZM74 59H90V78H74ZM117 53H150V76H117Z" fill="#ffe6a1"/>'+[31,80,125,160,196,232].map(x=>'<circle cx="'+x+'" cy="97" r="11" fill="#433d3e"/><circle cx="'+x+'" cy="97" r="5" fill="#eac07f"/>').join('')+'</g></svg></div>'+
   text('列车缓缓停下。绵绵隔着车窗，望见一座停在十二点的钟。站台边，一封盖着红色火漆的信正上下飘动。')+
   button('走下列车',()=>{setIntro(1);close()})+
   alt('已熟悉操作，跳过序章',()=>{setIntro(7);starsPage()} )+note('跳过可从星图回看，但不领取序章奖励。'));
 }
 function letter(){
  paper('写给绵绵的信',steps(2)+'<div class="jtext unfold">亲爱的绵绵：<br>如果你读到了这封信，雾铃岛就还有希望。请找<b>邮局的咕噜</b>。记住，有些东西即使被遗忘，也依然真实地存在过。<br>—— 一位老朋友</div>'+
   button(icon('bag')+' 收入背包，看看信件',()=>{sfx('good');setIntro(3);bag()})+
   note('想听听英文吗？点词语就能听，不影响送信。')+row(...dictionary[0].map(speak)));
 }
 function bagEntry(){
  if(state.intro<2)return '';
  if(state.intro===2)return b(icon('mail')+'<b>入学信</b><small>继续读信</small>',letter,'slot delivery');
  return b(icon('mail')+'<b>入学信</b><small>'+(state.intro===3?'去找咕噜':'重读')+'</small>',()=>state.intro===3?travel('咕噜'):revisit(),state.intro===3?'slot delivery':'slot');
 }
 function revisit(){
  paper('序章回忆',text('点地面走动，点左上角任务卡自动带路。进屋后点数字或物品名调查，找到三条必要证据就能推理。')+text('绵绵从南岸车站的信封中得知，要去找咕噜。两人才发现，信件明明寄到了，记录里却写着“从未寄出”。')+
    row(...dictionary[0].map(speak))+alt('体验邮局寻物',()=>office(true,0))+button('回到星图',starsPage));
 }
 function office(replay=false,mask=state.opened,msg=''){
  const inspect=n=>{
   if(n===2){
    if(mask!==3)return office(replay,mask,'箱盖有两个凹槽，一方一圆。再检查一下书桌和信件柜。');
    return unlock(replay);
   }
   if(!(mask&bit(n)))sfx("good");
   mask|=bit(n);if(!replay){state.opened=mask;update()}
   office(replay,mask,n?'一把黄铜钥匙挂在信封后面。':'桌上有张空白照片，背面写着“七卷”。');
  };
  const nextItem=!(mask&1)?0:!(mask&2)?1:2;
  const hint=['先点书桌或信件柜，找两件开箱用的东西。','再点信件柜，看看信封后面。','再点书桌，看看桌上有什么。','两件都找到了！点旧行李箱试试。'][mask];
  paper('咕噜的邮局',(replay?'':steps(4))+say('咕噜','绵绵，你的信到了！可我想不起是谁寄的了。线索也许就在那只旧箱子里。')+
   '<div class="jobjects">'+['书桌','信件柜','旧行李箱'].map((n,j)=>button(icon(['book','mail','bag'][j])+n+'<small>'+(mask&bit(j)?'✓ 已调查':j===2?(mask===3?'打开':'还锁着'):'查看')+'</small>',()=>inspect(j),'collect'+(mask&bit(j)?' checked':j===nextItem&&state.coaching?' suggested':''))).join('')+'</div>'+
   '<div class="findings" aria-live="polite">'+['空白照片','黄铜钥匙'].map((item,j)=>'<span class="'+(mask&bit(j)?'found':'')+'">'+(mask&bit(j)?icon(j?'key':'photo')+item:'？ 未发现')+'</span>').join('')+'</div>'+
   '<div class="jtext">'+(msg?msg+'<br>':'')+'<b>'+hint+'</b></div>',replay?revisit:null);
 }
 function unlock(replay){
  paper('行李箱的锁',(replay?'':steps(4))+text('照片放进方形凹槽，露出一个小小的锁孔。还有哪件东西能帮你打开箱子？')+
   row(...['信封','钥匙','苹果'].map((n,j)=>alt(icon(['mail','key','apple'][j])+n,()=>{
    if(j!==1)return toast('锁孔里有细细的齿纹，再找找看。');
    if(!replay)setIntro(5);introNote(replay)
   }))),()=>office(replay,3));
 }
 function introNote(replay=false){
  paper('修复第一行字',(replay?'':steps(5))+text('箱底藏着一颗暗淡的星星。星星下面压着一行错字：“魔法学校从未给哈利寄过信。”')+
   note('《魔法石》第 3 章 · 阅读摘记')+text('信封上的地址跟着收信人改变。德思礼一家一再搬家，也一再阻止哈利拆信。')+
   say('咕噜','没有读到，和没有寄出，是一回事吗？')+
   button('寄过信，但有人阻拦',()=>{
    if(replay)return revisit();
    if(state.intro!==5)return;
    S.coins+=30;grant('arrival');setIntro(6);sfx('good');firstLight()
   })+alt('没有读到，所以没有寄出',()=>{toast('那些不断变化的地址，写在什么东西上？');$('.jbody .jnote + .jtext').classList.add('underlined')}));
 }
 function firstLight(){
  paper('第一颗星亮了',steps(6)+'<div class="skybox firstLight"><div aria-hidden="true">✧　<span>★</span>　✧</div>序章完成　·　星币 +30　·　星光相框</div>'+text('空白照片上，咕噜怀里渐渐浮现出三封没有名字的信。谁才是收信人？')+
   note('点星图里的「信件」开始第一章。每章收齐 3 条必要证据就能推理，探索和秘密可以以后再补。')+
   button('打开魔法星图',()=>{setIntro(7);starsPage()}));
 }
 let walking=null;
 function travel(id,route=null){walking=route;goto(id)}
 function intro(){
  const n=state.intro;
  if(n===0)return welcome();
  if(n===1)return travel('arrival');
  if(n===2)return letter();
  if(n===3)return travel('咕噜');
  if(n===4)return office();
  if(n===5)return introNote();
  if(n===6)return firstLight();
 }
 function intercept(a){
  if(a.id==='arrival'){setIntro(2);letter();return true}
  if(state.intro===1&&a.id==='train'){travel('arrival');return true}
  if(state.intro===3&&(a.id==='咕噜'||a.id==='post')){setIntro(4);office();return true}
  if(state.intro===4&&(a.id==='post'||a.id==='咕噜')){office();return true}
  const walk=walking;walking=null;
  if(walk?.bell&&a.id===walk.to){chime();toast("钟楼恢复了走时，第一卷已点亮。");return true}
  if(walk&&a.id===walk.to&&state.focus===1+walk.i*5+walk.j){visit(walk.i,walk.j,walk.show);return true}
  return false;
 }
 const ui=$('#ui');
 const cue=document.createElement('button'),trail=document.createElement('div');
 cue.id='coach';cue.hidden=true;cue.onclick=follow;cue.setAttribute('aria-live','polite');
 trail.id='pawTrail';trail.setAttribute('aria-hidden','true');
 ui.prepend(trail);$('#guidance').before(cue);
 // Place a handful of steps on the projected route, including around corners.
 function paws(){
  const points=guidePath();
  let prev=points[0],count=0,space=24,html='';
  for(const end of points.slice(1)){
   const dx=end.x-prev.x,dy=end.y-prev.y,len=Math.hypot(dx,dy);
   if(!len)continue;
   const angle=Math.atan2(dy,dx);
   while(space<len-5&&count<7){
    const side=count%2?4:-4;
    const x=prev.x+(dx*space-dy*side)/len,y=prev.y+(dy*space+dx*side)/len;
    html+='<svg viewBox="0 0 24 24" style="left:'+x+'px;top:'+y+'px;rotate:'+(angle+Math.PI/2)+'rad;animation-delay:'+count*.2+'s"><ellipse cx="12" cy="16" rx="7" ry="5"/><circle cx="5" cy="8" r="2.7"/><circle cx="12" cy="5" r="2.7"/><circle cx="19" cy="8" r="2.7"/></svg>';
    count++;space+=26;
   }
   space=Math.max(0,space-len);prev=end;
   if(count>=7)break;
  }
  trail.innerHTML=html;
 }
 let cueKey='';
 function coach(o){
  const n=state.intro;
  if(o.moving||o.auto)interact();
  const wait=state.coaching?Date.now()-lastTouch:0;
  const tier=wait>=60000?4:wait>=30000?3:wait>=15000?2:wait>=5000?1:0;
  const visible=!$('#questPin').hidden;
  const key=[n,tier,o.auto,o.moving,visible,state.coaching].join('/');
  if(key===cueKey)return;
  cueKey=key;
  const travelStep=n===1||n===3;
  const idle=!o.auto&&!o.moving;
  ui.classList.toggle('prompting',idle&&tier>=1);
  ui.classList.toggle('pointing',idle&&tier>=2);
  trail.replaceChildren();
  if(idle&&travelStep&&tier>=2)paws();
  cue.hidden=!idle;
  if(!idle)return;
  let hint=['从车站开始你的冒险','点地面走动，点信封拾取','读完信，把它放进背包','点左上角任务卡也能带路','接着找开箱的物件','根据阅读摘记改正错字','打开星图，开始第一章'][n];
  if(travelStep&&!visible)hint='目标在画面外，点这里自动带路';
  if(travelStep&&tier>=2)hint=visible?'点感叹号，绵绵会走过去':'跟着脚印走，或点这里带路';
  if(tier>=3)hint=['绵绵还在车厢里','绵绵：站台边有一封信！','收好信才能交给咕噜','咕噜：我在邮局门前等你','咕噜：箱盖上有两个凹槽','再读一次信封上的地址','第一封委托在星图里'][n];
  if(travelStep&&tier===4)hint='想看示范吗？点这里让绵绵走过去';
  const title=['走下列车','捡起入学信','继续读信','去找咕噜','返回邮局调查','继续推理','点亮星图'][n];
  cue.innerHTML=(n===3||n===4?face('咕噜'):icon(n<3?'mail':'book'))+'<span><small>'+hint.replaceAll('绵绵',S.profile?.name||'绵绵')+'</small><strong>'+title+'　›</strong></span>';
 }
 const destinations=['找入学信','打开入学信','去找咕噜','调查邮局','修复错字','点亮星图'];
 function next(i){return [0,1,2].find(j=>!found(i,j))}
 // A pinned clue can belong to a closed case. Browsing another chapter never changes it.
 function pinned(){
  if(!state.focus)return null;
  const i=Math.floor((state.focus-1)/5),j=(state.focus-1)%5;
  return i<=state.finished&&(state.started&bit(i))&&!found(i,j)?{i,j}:null;
 }
 function task(){
  const pin=pinned(),i=pin?.i??state.finished,c=chapters[i];
  if(!c)return {i,action:'查看星图',detail:'第一卷已修复'};
  if(!(state.started&bit(i)))return {i,c,action:'读委托',detail:'阅读委托 · '+c.who};
  const j=pin?.j??next(i);
  if(j===undefined){
   const fieldDue=i>0&&i<6&&!(state.played&bit(i));
   return {i,c,action:fieldDue?'去验证':'去推理',detail:fieldDue?'现场验证 · '+c.trial:'推理 '+state.locks[i]+'/'+c.answers.length+' · '+c.trial};
  }
  const [h,n,title]=c.clues[j],room=house[h];
  return {i,j,c,h,n,title,action:'带我过去',detail:'找「'+title+'」',location:state.mode===2?'根据物证寻找':room.title+(state.mode===0?' · '+room.labels[n]:'')};
 }
 function target(){
  if(state.intro<7)return state.intro===1?'arrival':state.intro===3?'咕噜':'';
  if(state.mode===2)return '';
  const pin=pinned(),i=pin?.i??state.finished,j=pin?.j??next(i);
  return j===undefined||!(state.started&bit(i))?'':keys[chapters[i].clues[j][0]];
 }
 function mapNote(){
  const t=task();
  return state.intro===7&&t.j!==undefined&&state.mode!==2?'追踪中 · '+t.detail+'　'+t.location+'。点亮起的学院前往。':'';
 }
 function follow(){
  if(state.intro<7)return intro();
  const {i,j,c}=task();
  if(!c)return starsPage();
  if(!(state.started&bit(i)))return chapter(i);
  if(j===undefined)return trial(i);
  goFind(i,j);
 }
 function overview(){
  if(state.intro<7)return intro();
  const t=task();
  if(!t.c)return starsPage();
  if(!(state.started&bit(t.i)))return chapter(t.i);
  const {i,c}=t;
  paper('调查手册 · 第'+(i+1)+'章',label(c.name+'　'+starText(i))+
   '<div class="taskSummary"><small>下一步'+(t.j>=3?' · 自由探索':'')+'</small><strong>'+t.detail+'</strong>'+(t.location||'')+'</div>'+
   row(button(t.action,follow),alt('分级提示',()=>guide(i,0,t.j===undefined)),alt('案件详情',()=>chapter(i)))+
   (pinned()?alt('取消追踪，回到主线',()=>{state.focus=0;state.tracking=Math.min(state.finished,6);update();overview()}):'')+
   label('必要证据 '+pop(state.found[i]&7)+'/3　·　自由探索 '+pop(state.found[i]&24)+'/2')+
   '<progress aria-label="本章六条线索" max="6" value="'+progress(i)+'"></progress>'+
   c.clues.map(([, ,title],j)=>button('<i>'+(found(i,j)?'✓':j+1)+'</i><span>'+title+'<small>'+(j<3?'必要证据':'自由探索')+'</small></span><em>'+(found(i,j)?'重读':j===t.j?'前往':'追踪')+'</em>',()=>{
    if(found(i,j))return reveal(i,j,false);
    if(t.j===j)return follow();
    track(i,j);overview();
   },'jlist trackItem'+(t.j===j?' active':''))).join('')+
   alt(stars(i)[2]?'★ 已解开秘密':'秘密线索 · '+((state.found[i]&24)===24?'可以解谜':'先找齐两条自由探索记录'),()=>secret(i))+
   row(alt('回顾剧情',recap),alt('魔法星图',starsPage)));
 }
 function recap(){
  const t=task(),{c,i}=t;
  if(!c)return starsPage();
  const started=state.started&bit(i);
  const records=c.clues.filter((_,j)=>found(i,j));
  paper('欢迎回来，绵绵',label('第一卷 · 第'+(i+1)+'章　'+c.name)+
   text(started?c.start:i?chapters[i-1].end:'邮局有一封新委托等你。')+
   (records.length?'<details><summary>已收录 '+records.length+' 条调查记录</summary>'+records.map(v=>text('<b>'+v[2]+'</b><br>'+v[3])).join('')+'</details>':'')+
   '<div class="firstHint">下一步 · '+t.detail+' '+(t.location||'')+'</div>'+
   button('继续冒险',follow)+row(alt('调查手册',overview),alt('自由探索',close)));
 }
 function hud(){
  const n=state.intro,t=task(),{c,i}=t,active=n===7&&!!c;
  const objective=n<7?(n===0?'开始冒险':destinations[n-1]):t.detail;
  const count=pop((state.found[i]||0)&7);
  const caption=n<7?'序章 · '+(n?lessons[n]+' '+n+'/6':'南岸车站'):!c?'第一卷 · 已修复':'第'+(i+1)+'章 · 必要 '+count+'/3　线索 '+progress(i)+'/6';
  const folded=active&&state.folded;
  $('#journey').innerHTML='<span class="jmedal">'+(n<7?'✉':!c?'✦':i+1)+'</span><span><small>'+caption+'</small>'+
   (folded?'':'<strong>'+(n<7?'迟到的入学信':c?.name||'钟声再次响起')+'</strong>')+
   '<em>'+objective+'　›</em>'+(active&&!folded&&t.location?'<small>'+t.location+'</small>':'')+'</span>';
  $('#taskTools').hidden=!active;
  $('#leadTask').textContent=t.action;
  $('#taskHints').hidden=folded||!(state.started&bit(i));
  $('#foldTask').textContent=folded?'⌄':'⌃';
  $('#foldTask').setAttribute('aria-label',folded?'展开任务':'收起任务');
  $('#starmap').innerHTML='✧ 星图　'+allStars()+'/21';
  $('#starmap').hidden=n<6;
  ui.classList.toggle('boarding',n<3&&!state.legacy);
  ui.classList.toggle('tutorial',n<7&&!state.legacy);
  if(n>=7){cue.hidden=true;trail.replaceChildren();ui.classList.remove('prompting','pointing')}
  $('#questPin').setAttribute('aria-label','继续调查 · '+objective)
 }
 const constellation=[[10,62],[22,31],[36,52],[49,22],[62,53],[76,33],[89,60]];
 function starsPage(){
  if(state.intro<7)return intro();
  const i=state.finished;
  const total=chapters.reduce((a,_,j)=>a+progress(j),0);
  const dots=constellation.map(([x,y],n)=>b('<span>'+(done(n)?'★':i===n?'✧':n+1)+'</span><small>'+['信件','金库','足迹','扫帚','愿望','礼物','守护'][n]+'</small>',()=>chapter(n),'jnode '+(done(n)?'lit':i===n?'now':'later'),'style="left:'+x+'%;top:'+y+'%" aria-label="第'+(n+1)+'章 '+chapters[n].name+'"')).join('');
  const sky='<div class="skybox"><div class="skytitle">第一卷　·　消失的守护者 <strong>'+Math.round(i/7*100)+'%</strong></div><div class="skytrack"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="'+constellation.join(' ')+'" fill="none" stroke="#aec5bf77" stroke-dasharray="2 2"/><polyline points="'+constellation.slice(0,i+1).join(' ')+'" fill="none" stroke="#ffd884"/></svg>'+dots+'</div><div class="skyfoot"><span>剧情 '+i+'/7</span><span>线索 '+total+'/42</span><span>★ '+allStars()+'/21</span></div></div>';
  const list=chapters.map((c,j)=>button('<i>0'+(j+1)+'</i><span>'+c.name+'<small>'+(j>i?'完成前章开启':done(j)?'已结案 · 线索 '+progress(j)+'/6':'调查中 · 线索 '+progress(j)+'/6')+'</small></span><em>'+starText(j)+'</em>',()=>chapter(j),'jlist '+(j>i?'closed':''))).join('');
  const later=['会说谎的文字','被重复的昨天','被安排好的胜利','无人相信的真相','被篡改的记忆','最后一位管理员'];
  paper('魔法星图',sky+(!state.started?'<div class="firstHint">点「信件」星点，接下第一封委托。</div>':'')+row(alt('Lv.'+level()+' '+title(),profile),alt('词典 '+known()+' / 38',lexicon),alt(difficulty[state.mode],modeMenu))+
   (i===7?text('第一卷已修复。南岸钟楼重新走时，空白日记留下了第一句话。后六卷为预告。'):button('继续 · '+chapters[i].name,()=>chapter(i)))+
   label('点星点或章节，重访未完成的调查')+list+
   '<details><summary>后六卷 · 预告</summary>'+later.map((n,j)=>note('卷'+(j+2)+'　'+n+'　·　待开放')).join('')+'</details>'+
   row(alt('序章回忆',revisit),alt('原著调查',reading),alt('邮局手帐',()=>journal())));
 }
 let lastTouch=Date.now();
 const interact=()=>{lastTouch=Date.now()};
 document.addEventListener('pointerdown',e=>{if(!cue.contains(e.target))interact()},{passive:true});
 document.addEventListener('keydown',interact);
 document.addEventListener('visibilitychange',interact);
 window.addEventListener('resize',interact);
 setInterval(()=>{
  if(state.intro<7||!state.nudges||state.mode!==0||document.hidden||document.body.dataset.mode||Date.now()-lastTouch<60000)return;
  const t=task();
  if(t.c)toast('下一步 · '+t.detail+'　'+(t.location||''));
  lastTouch=Date.now()
 },10000);
 function modeMenu(){
  paper('调查引导',note('随时调整，奖励不变。所有章节都有免费的中文提示。')+
    alt('轻松模式 · 停留提示'+(state.nudges?'已开启':'已关闭'),()=>{state.nudges=!state.nudges;update();modeMenu()})+
    difficulty.map((d,i)=>button((i===state.mode?'✓ ':'')+d+'<small>'+['标出目标家具，点任务可自动带路','只给房间和调查内容，自己找物件','地图不标目标，跟随文字线索调查'][i]+'</small>',()=>{state.mode=i;update();starsPage()},'jlist')).join(''),starsPage)
 }
 function profile(){
  const collection=chapters.filter((_,i)=>done(i)).map(c=>c.prize);
  if(done(1))collection.push('放大镜');
  if(done(2))collection.push('秘密地图');
  paper('绵绵的调查证',label('Lv.'+level()+'　'+title())+text('经验 '+xp()+'　·　距离下一级 '+(100-xp()%100)+'<progress value="'+(xp()%100)+'" max="100"></progress>')+
    note('每次首次调查 +5 经验，结案 +80，破解隐藏问题 +25，掌握单词 +5。')+
    label('已解锁的工具与收藏')+text(['调查手册',...collection,level()>=5?'星图书桌':'',level()>=8?'星光斗篷':'',known()>=10?'羽毛笔座':'',known()>=25?'魔法墨水瓶':''].filter(Boolean).join('　·　'))+
    (done(3)?button(state.wear?'收起飞行护目镜':'戴上飞行护目镜',()=>{wardrobe().toggleGoggles();update();profile()}):'')+
    row(alt('打开衣橱',()=>wardrobe().open()),alt('布置小屋',room),alt('原著图鉴',()=>bag(1)))+note('完成第四章可佩戴护目镜。升到 5 级可摆放书桌，8 级可在衣橱穿上星光斗篷。'),starsPage)
 }
 function reading(){
  if(state.legacy||state.finished===7)return academy.desk();
  if(state.started&bit(3))return academy.book(0);
  paper('原著调查',text('先从星图的第一卷开始。第四章开启扫帚案精读，卷末解锁其余三宗独立研究。')+button('回到星图',starsPage),starsPage);
 }
 function chapter(i){
  if(i>state.finished)return toast('先完成《'+chapters[state.finished].name+'》');
  const c=chapters[i];state.started|=bit(i);state.tracking=i;update();
  const clueButtons=c.clues.map(([h,n,title],j)=>{
   const known=found(i,j);
   const loc=known?'重读':state.mode===0?house[h].title+' · '+house[h].labels[n]:state.mode===1?house[h].title:'根据物证寻找';
   return button('<i>'+(known?'✓':j+1)+'</i><span>'+title+'<small>'+loc+'</small></span><em>'+(known?'查看':'调查')+' ›</em>',()=>known?reveal(i,j,false):goFind(i,j),'jlist clue'+(known?' seen':''));
  });
  const main=done(i)?button('重读结案与奖励',()=>result(i)):core(i)?button('开始推理 · '+c.trial,()=>trial(i)):'';
  paper(c.name,label('第一卷　/　0'+(i+1)+'　　'+starText(i)+'　线索 '+progress(i)+'/6')+
   say(c.who,c.start)+
   (i===0&&!state.found[0]&&state.mode===0?'<div class="firstHint">点下面任意一条必要证据，绵绵会带你去现场。进屋后点金色数字调查。</div>':'')+
   '<details class="origin"><summary>原著对照　·　'+c.ref+'</summary>'+text(c.motif)+(i===3?alt('精读原著扫帚案',()=>academy.book(0)):'')+'</details>'+
   main+(done(2)&&!done(i)?alt('秘密地图 · 快速调查',()=>routeBook(i)):'')+(done(i)&&i>0&&i<6?alt('重玩现场验证',()=>field(i)):'')+label('必要证据　'+pop(state.found[i]&7)+'/3')+clueButtons.slice(0,3).join('')+
   label('自由探索　'+pop(state.found[i]&24)+'/2　·　不影响结案')+clueButtons.slice(3).join('')+
   alt(stars(i)[2]?'✦ 已解开隐藏线索':'◇ 隐藏线索 · 找齐两条探索记录',()=>secret(i))+
   row(done(2)&&done(i)?alt('秘密地图',()=>routeBook(i)):'',alt('词语手册',()=>lexicon(i+1)),alt('调查提示',()=>guide(i)),alt('魔法星图',starsPage)),starsPage);
 }
 function guide(i,level=0,reasoning=false){
  const c=chapters[i],pin=pinned(),j=pin?.i===i?pin.j:next(i)??[3,4].find(n=>!found(i,n));
  if(reasoning||j===undefined)return paper('推理提示',text(c.guide)+text(c.clues.slice(0,3).map(v=>v[3]).join('<br>'))+
   (done(i)?alt('返回本章',()=>chapter(i)):button('继续推理',()=>trial(i))),()=>chapter(i));
  const [h,n,title]=c.clues[j],room=house[h];
  const hints=['从'+room.host+'常去的地方找起。','前往'+room.title+'，寻找「'+title+'」。','点「'+room.labels[n]+'」，检查里面的线索。'];
  paper('调查手册 · 线索提示',label(title+'　·　提示 '+(level+1)+'/3')+
   hints.slice(0,level+1).map(text).join('')+
   (level<2?button(level?'告诉我检查哪里':'告诉我地点',()=>guide(i,level+1)):button('带我过去',()=>goFind(i,j,true)))+
   alt('直接查看现场',()=>{track(i,j);visit(i,j,true)})+alt('返回调查',()=>chapter(i)),()=>chapter(i));
 }
 function routeBook(i){
  const c=chapters[i];
  const stamps=c.clues.map(([h,n,title],j)=>{
   const value=found(i,j)?'✓ 已调查':house[h].labels[n];
   return button('<i>'+String(j+1).padStart(2,'0')+'</i><span>'+house[h].title+'<small>'+title+'</small></span><em>'+value+'</em>',()=>found(i,j)?reveal(i,j,false):visit(i,j,true),'jlist');
  }).join('');
  paper('秘密地图 · 足迹',label(c.name+'　·　点地点可直接进入')+text('把放大镜对准鞋印，地名和家具名浮上了纸面。')+stamps,()=>chapter(i));
 }
 function track(i,j){
  state.tracking=i;state.focus=1+i*5+j;update();
 }
 function goFind(i,j,show=false){
  track(i,j);
  const h=chapters[i].clues[j][0],to=keys[h];
  travel(to,{i,j,to,show});
 }
 function visit(i,j,show=false){
  const c=chapters[i],[h,n,title]=c.clues[j];
  academy.enter(h,state.mode&&!show?-1:n,{
   prompt:'本章必要证据 '+pop(state.found[i]&7)+'/3 · 寻找「'+title+'」'+(state.mode&&!show?'，点家具查看。':'，点金色数字 '+(n+1)+'「'+house[h].labels[n]+'」。'),
   back:()=>chapter(i),inspect:k=>{
    const dest=c.clues.findIndex(([hh,idx])=>hh===h&&idx===k);
    if(dest<0)return false;
    reveal(i,dest,!found(i,dest));return true;
   }
  });
 }
 function explore(h){
  const pin=pinned(),i=pin?.i??state.tracking,c=chapters[i];
  if(state.intro<7||!(state.started&bit(i))||i>state.finished)return false;
  if(pin&&c.clues[pin.j][0]===h){visit(i,pin.j);return true}
  const j=c.clues.findIndex(([hh],n)=>hh===h&&!found(i,n));
  if(j<0)return false;
  visit(i,j);return true;
 }
 function reveal(i,j,fresh){
  const c=chapters[i],[h,n,title,info]=c.clues[j];
  if(fresh){if(state.focus===1+i*5+j){state.focus=0;state.tracking=Math.min(state.finished,6)}state.found[i]|=bit(j);S.coins+=5;sfx('good');update()}
  const pin=pinned(),nextIndex=pin?.i===i?pin.j:next(i);
  paper(title,label(house[h].title+'　/　'+house[h].labels[n]+(fresh?'　·　星币 +5':''))+
   (i===0&&fresh&&pop(state.found[0])===1?'<div class="firstHint">第一条线索已记入手册！点「继续寻找」去下一处，英文可以选听。</div>':'')+
   text(info)+speak(dictionary[i+1][j])+note('调查记录 '+progress(i)+'/6　　必要证据 '+pop(state.found[i]&7)+'/3')+
   (pin&&pin.i!==i?button('返回追踪 · '+chapters[pin.i].clues[pin.j][2],follow):nextIndex!==undefined?button('继续寻找 · '+c.clues[nextIndex][2],()=>goFind(i,nextIndex)):!done(i)?button('开始推理',()=>trial(i)):'')+
   row(alt('查看本章',()=>chapter(i)),alt('继续翻找',()=>visit(i,j))),()=>chapter(i))
 }
 function secret(i,msg=''){
  const c=chapters[i],q=c.secret;
  if((state.found[i]&24)!==24)return toast('先调查两条自由探索记录。');
  const solved=stars(i)[2];
  paper('秘密之星',label(c.name)+text(q[0])+
   (solved?text('★　'+q[1])+button('返回章节',()=>chapter(i)):
    note(msg||'翻开两条记录，试着把它们关联起来。')+shuffle(q.slice(1,4)).map(s=>alt(s,()=>{
     if(s!==q[1])return secret(i,q[4]);
     state.hidden|=bit(i);S.coins+=10;sfx('good');update();secret(i);toast('秘密之星点亮 · 星币 +10')
    })).join(''))+text(c.clues.slice(3).map(t=>t[3]).join('<br>')),()=>chapter(i))
 }
 function field(i){
  let dial=35,layers=[],tests=[],mirror=0,cut=0;
  const back=()=>chapter(i);
  function finish(){
   if(done(i)){sfx('good');chapter(i);toast('现场验证完成');return}
   if(!(state.played&bit(i))){state.played|=bit(i);S.coins+=15;sfx('good');update()}
   trial(i);
  }
  const attempt=(ok,msg)=>ok?finish():toast(msg);
  const nextBtn=(ok,msg)=>button('确认观察结果',()=>attempt(ok,msg));
  function draw(){
   let name='',html='';
   if(i===1){
    name='拨动门钟';
    const ticks=Array.from({length:12},(_,j)=>'<path transform="rotate('+j*30+')" d="M0 -66V-58" stroke="#896331" stroke-width="3"/>').join('');
    const minutes=(dial+420)%60,hour=Math.floor((dial+420)/60);
    html=text('门钟慢了十分钟，停在锁坏掉的一刻。把表盘拨到真正的破锁时间。')+
     '<div class="dial"><svg viewBox="-84 -84 168 168"><circle r="76" fill="#fff3cd" stroke="#ad793c" stroke-width="9"/>'+ticks+
     '<path d="M0 4V-34" stroke="#563623" stroke-linecap="round" stroke-width="7" transform="rotate('+(210+dial/2)+')"/><path d="M0 8V-53" stroke="#126356" stroke-linecap="round" stroke-width="4" transform="rotate('+minutes*6+')"/><circle r="6" fill="#d58832"/></svg><b>0'+hour+':'+String(minutes).padStart(2,'0')+'</b></div>'+
     row(...[-5,5].map(delta=>alt((delta>0?'＋':'－')+' 5 分钟',()=>{dial=(dial+delta+60)%60;draw()})))+
     nextBtn(dial===45,'门钟 7:35，慢的钟要向前拨两格。');
   }
   if(i===2){
    name='壁炉边的两层脚印';
    const tracks=['M26 128 Q128 121 142 31','M17 119 Q128 124 151 52 Q185 106 279 119'];
    html=text('试着先印一条路线，再印另一条。银扣鞋的鞋纹要盖在煤灰印上，最后通向扫帚架。')+
     '<svg class="tracks" viewBox="0 0 310 166"><g fill="#653d25" font-size="14"><text x="12" y="151">门口</text><text x="122" y="22">壁炉</text><text x="245" y="150">扫帚架</text></g>'+
     layers.map(k=>'<path d="'+tracks[k]+'" fill="none" stroke="'+(k?'#a6382c':'#364344')+'" stroke-width="10" stroke-linecap="round" stroke-dasharray="5 15"/>').join('')+'</svg>'+
     row(...['煤灰鞋','银扣鞋'].map((v,k)=>alt((layers.includes(k)?(layers.indexOf(k)+1)+' · ':'')+v,()=>{if(!layers.includes(k))layers.push(k);draw()})),alt('重印',()=>{layers=[];draw()}))+
     nextBtn(layers.join()==='0,1','先印被压在下面的那一排。点重印可以重来。');
   }
   if(i===3){
    name='扫帚失控试验';
    const path=tests.reduce((out,t,j)=>out+' L'+(42+45*(j+1))+' '+(t?33:106),'M42 74');
    html=text('沙盘里缺了一片平衡铜片。试试举杖和放下两种动作，观察高度。最后让扫帚回到安全线。')+
     '<svg class="tracks" viewBox="0 0 310 134"><path d="M10 45H300" stroke="#107163" stroke-dasharray="6 4"/><text x="8" y="22" fill="#1d6550" font-size="13">安全高度</text><path d="'+path+'" fill="none" stroke="#b44f31" stroke-width="4" stroke-linejoin="round"/><circle cx="'+(42+45*tests.length)+'" cy="'+(!tests.length?74:tests.at(-1)?33:106)+'" r="7" fill="#75462e"/></svg>'+
     note(tests.length?(tests.at(-1)?'举杖 · 高度恢复稳定':'放下 · 扫帚向下坠落'):'木子在等你的信号。')+
     row(...['放下魔杖','举起魔杖'].map((v,k)=>alt(v,()=>{tests=tests.concat(k).slice(-5);draw()})))+
     nextBtn(tests.includes(0)&&tests.at(-1)===1,'比较两种动作，最后一次要让扫帚稳住。');
   }
   if(i===4){
    name='第七张倒影';
    html=text('六张照片后面还有一道暗纹。转动镜框，直到镜中的星尖和顶端的金色刻痕重合。')+
      '<div class="dial"><svg viewBox="-82 -84 164 168"><ellipse rx="69" ry="77" fill="#b2ded4" stroke="#b57932" stroke-width="8"/><path d="M-8-81H8L0-63Z" fill="#ffc34c"/><g transform="rotate('+(mirror*90+90)+')"><path d="M0-61L10-10L39 15L7 10L0 29L-7 10L-39 15L-10-10Z" fill="#2b6661"/><circle r="8" fill="#ffdb6b"/></g></svg></div>'+
      row(alt('向左转',()=>{mirror=(mirror+3)%4;draw()}),alt('向右转',()=>{mirror=(mirror+1)%4;draw()}))+
      note(mirror===3?'有人捧着一本书站在六位朋友身后。脸还是一片空白。':'玻璃上只有一团淡青色的雾。')+
      nextBtn(mirror===3,'最长的尖角要指向正上方。');
   }
   if(i===5){
    name='划去不该寄出的句子';
    const sentences=['种子放在朝东的窗边。','下午由白白值守地下室。','午后温室最暖。','开门先按左边的石板。'];
    html=text('这封回信里有两句泄露了守门信息。点击划去，再点可以恢复。保留对种花有帮助的内容。')+
     sentences.map((v,j)=>button(v,()=>{cut^=bit(j);draw()},'jlist redact '+(cut&bit(j)?'struck':''))).join('')+
     nextBtn(cut===10,'种植条件可以分享，值班安排和开门方法要保密。');
   }
   paper(name,label('现场验证　·　'+chapters[i].name)+html+'<details><summary>再次查看证据</summary>'+text(chapters[i].clues.slice(0,3).map(t=>t[3]).join('<br>'))+'</details>',back);
  }
  draw();
 }
 function trial(i,msg=''){
  if(!core(i)||i!==state.finished)return chapter(i);
  if(i>0&&i<6&&!(state.played&bit(i)))return field(i);
  const c=chapters[i],n=state.locks[i];
  if(n===c.answers.length)return complete(i);
  const options=shuffle(c.alternatives?[c.answers[n],...c.alternatives[n]]:[...c.answers.slice(n),...(c.extra||[])]);
  const symbols=['mail','clock','leaf','wing','mirror','book','key'];
  const steps=c.prompts.map((p,j)=>'<div class="jpuzzle '+(j===n?'hot':j<n?'set':'')+'"><span>'+(j<n?'✓':j+1)+'</span>'+p+'<b>'+(j<n?c.answers[j]:j===n?'？':'◇')+'</b></div>').join('');
  const help=i===6&&n<6?chapters[n].end+' '+chapters[n].hint:c.hint;
  paper(c.trial,label('第 '+(n+1)+' 步 / '+c.answers.length+'　'+c.name)+note(c.guide)+
   '<div class="jprompt">'+icon(symbols[i])+c.prompts[n]+'</div>'+
   (msg?text(msg):'')+row(...options.map(v=>button(v,()=>{
     if(v!==c.answers[n])return trial(i,'再对照一下：'+help);
     state.locks[i]++;sfx('good');update();trial(i)
   },'answerpiece')))+
   '<details class="origin"><summary>翻看证据和中文提示</summary>'+text(help)+'<p>'+c.clues.slice(0,3).map(t=>t[3]).join('<br>')+'</p></details>'+
   steps+alt('返回本章',()=>chapter(i)),()=>chapter(i));
 }
 function complete(i){
  if(i!==state.finished||!core(i))return;
  const c=chapters[i];state.focus=0;state.finished++;state.tracking=Math.min(state.finished,6);S.coins+=50;
  if(i!==3)grant('j'+i);
  friendship(c.who,2);mail(c.who,'第一卷 · '+c.name,c.end);
  if(i===6)mail('咕噜','没有署名的新日记','南岸的钟走了。可那本空白日记，怎么知道我们每个人的名字？');
  update();if(i===6)chime();else sfx('good');result(i,true)
 }
 function chime(){for(let j=0;j<7;j++)sound(j===6?659:494,1.1,.065,j*.43,'sine')}
 function result(i,fresh=false){
  const c=chapters[i],lit=stars(i);
  const bonus=['红蜡邮包 · 咕噜的棋局','','','护目镜 · 木子的风环','月光星贴','小谷子的银叶','守时怀表 · 访客来信'][i];
  paper(i===6?'钟楼苏醒了':'调查完成',label('第一卷　/　'+c.name)+
   '<div class="jaward">'+['真相','探索','秘密'].map((name,j)=>'<span class="'+(lit[j]?'lit':'')+'">'+(lit[j]?'★':'☆')+'<small>'+name+'</small></span>').join('')+'</div>'+
   text(c.end)+note((fresh?'星币 +50　经验 +80　'+c.who+'好感 +2<br>':'')+'已解锁 · '+c.prize+'　'+(i===3?'在调查证里佩戴':'可在小屋布置')+(i===2?'<br>秘密地图已开启，后续可快速抵达调查点。':''))+
   (i<6?button('下一章 · '+chapters[i+1].name,()=>chapter(i+1)):button('去南岸听钟声',()=>travel('train',{to:'train',bell:true})))+
   (bonus?alt('衣橱 · '+bonus,()=>wardrobe().open([0,3,5,6].includes(i)?3:0)):'')+
   row(alt('补找线索',()=>chapter(i)),alt('查看星图',starsPage),alt('调查证',profile)),starsPage)
 }
 function lexicon(index){
  const unlocked=dictionary.map((_,k)=>k).filter(k=>k===0||state.started&bit(k-1));
  const k=unlocked.includes(index)?index:unlocked.at(-1);
  const list=dictionary[k];
  paper('魔法词典',label('已掌握 '+known()+' / 38　·　复习不影响剧情')+
   row(...unlocked.map(j=>button(j?'第'+j+'章':'序章',()=>lexicon(j),j===k?'primary':'secondary')))+
   note(k?chapters[k-1].name:'迟到的入学信')+list.map(([word,cn])=>button(icon('audio')+' '+word+'　'+cn+'<em>'+'●'.repeat(state.levels[word])+'○'.repeat(3-state.levels[word])+'</em>',()=>window.readEnglish(word),'jlist')).join('')+
   button('复习 3 个词 · 获得旁注',()=>study(k,shuffle(list).sort((x,y)=>state.levels[x[0]]-state.levels[y[0]]).slice(0,3)))+
   note('点词听发音。每次正确回忆点亮一格，三格记为掌握。掌握 10 个词获得羽毛笔座，25 个词获得墨水瓶。'),()=>k?chapter(k-1):starsPage())
 }
 function study(k,queue){
  if(!queue.length)return paper('修复的旁注',label('三个词已复习')+text(k?chapters[k-1].hint:'锁孔上的齿纹，刚好和柜子里那把钥匙吻合。')+button('返回词典',()=>lexicon(k))+(k&&next(k-1)!==undefined?button('旁注带路 · 直接寻找下一件证物',()=>visit(k-1,next(k-1),true)):k?alt('回本章调查',()=>chapter(k-1)):''));
  const [en,cn]=queue[0];
  paper('修复墨迹',label((4-queue.length)+' / 3　·　点单词听发音')+
   button(icon('audio')+' '+en,()=>window.readEnglish(en))+
   shuffle(dictionary[k]).map(([,s])=>alt(s,()=>{
    if(s!==cn)return toast('再看一眼：「'+en+'」是“'+cn+'”。');
    state.levels[en]=Math.min(3,state.levels[en]+1);update();study(k,queue.slice(1))
   })).join(''),()=>lexicon(k));
 }

 const awayLimit=30*60*1000;
 let leftAt=0;
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){leftAt=Date.now();save();return}
  const away=leftAt&&Date.now()-leftAt;
  leftAt=0;
  if(away>=awayLimit&&!document.body.dataset.mode&&state.intro===7&&state.started&&task().c)recap();
 });
 $('#leadTask').onclick=follow;
 $('#taskHints').onclick=()=>{const t=task();guide(t.i,0,t.j===undefined)};
 $('#foldTask').onclick=()=>{state.folded=!state.folded;save();hud()};
 $('#journey').onclick=overview;$('#starmap').onclick=starsPage;
 return {chapter,intercept,explore,hud,coach,coachOptions,deliveryTip,follow,target,starsPage,reading,bagEntry,level,mapNote,ready(previous){save();if([0,2,4,5,6].includes(state.intro))intro();else if(state.intro===3)bag();else if(state.intro===7&&state.started&&task().c&&Date.now()-previous>=awayLimit)recap()},update}
};

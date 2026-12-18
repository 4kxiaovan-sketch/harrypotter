// Single-player reading investigations. Only stable indices and flags enter the save.
window.makeAcademy=function({S,b,panel,save,sfx,icon,face,chat,mail,sync,friendship,toast}){
const houses=[
 ['格兰芬多','红金炉厅','木子','#983d36','#f4b278','shelf fire chest picture chair table rug lamp cushion magic','奖杯架 壁炉 装备箱 看台画 护具椅 沙盘 队旗毯 信号灯 软垫 风向星','冠军杯底刻着比赛日期。|炉灰上浮出一道金弧。|箱扣压住了半截红围巾。|画框背面藏着看台座位图。|护目镜上沾着草屑。|轻轻拨动木球，试着看清球员的路线。|金线指向旧看台。|灯罩能挡住球场上的风。|坐垫下有一枚训练徽章。|星尖永远指向北看台。','炉火传信','星光照亮奖杯，最后投入火中。',[9,0,1]],
 ['拉文克劳','星轨书房','淼大爷','#264c83','#859ec9','globe shelf magic lamp table picture chest rug glow cushion','星象仪 索引架 星灯 月光台灯 计时桌 旧星图 抽屉 星轨毯 玻璃灯 阅读垫','转动铜环，月亮会经过三次刻度。|书脊依照年份排列。|蓝色灯芯旁刻着一串星座。|灯下可以看清纸张上的压痕。|两只沙漏流完的时间恰好相等。|角落里标记了湖岸的方向。|这里收着一叠空白借阅卡。|地毯用银线绣出轨道。|灯罩里映着窗外的月亮。|软垫旁留了一页折角书签。','深夜借阅','先查索引，再对照星图，最后转动铜环。',[1,5,0]],
 ['赫奇帕奇','蜜色温室','小谷子','#89531a','#e9ba50','orange fern shelf plant table glow rug pumpkin lamp chest','果树 蕨叶 研究架 花盆 实验桌 玻璃灯 花毯 南瓜垫 暖灯 种子箱','叶间挂着今年第一颗果子。|叶尖滚下一滴水。|档案按植物生长环境分类。|盆底刻着排水孔的位置。|在桌上摊开观察日志。|这盏小灯的光穿过了水滴。|花瓣纹路从地毯中央向外延伸。|软垫闻起来有淡淡肉桂味。|灯光下的叶脉格外清楚。|箱里存放着春天的种子。','四季小径','从种子出发，经过花盆，最后结出果实。',[9,3,0]],
 ['斯莱特林','月影藏室','白白','#146258','#70b7a0','shelf globe chest glow picture table chair rug fern magic','家谱架 湖球 密码箱 水灯 银框画 鉴定桌 皮椅 潮汐毯 水草 银星','相同的姓氏并不表示相同的立场。|湖底的沙子在球里缓慢旋转。|铜锁上有三道凹槽。|水光能照出纸张背面的字。|从侧面看，画里多了一条小船。|抽屉里有一张带水印的薄纸。|皮椅缝里卡着旧车票。|潮水的纹路指向北方。|叶片随湖水微微晃动。|星光在玻璃上变成两颗。','湖底暗号','水草间的光，穿过银框画，落在铜锁上。',[8,4,2]]
].map(([name,title,host,color,tint,art,names,notes,secret,riddle,order])=>({name,title,host,color,tint,art:art.split(' '),labels:names.split(' '),notes:notes.split('|'),secret,riddle,order}));
const practice=[
 {title:'失控的飞天扫帚',vol:'卷一 · 看台上的误判',intro:'木子在比赛剪报上圈出了斯内普的名字。绵绵，先别盖章！同一场意外里，有两个人同时受到了干扰。',words:'broomstick 扫帚|behind 在后面|follow 跟随',
 steps:[['沿看台还原赫敏的路线','依次轻点三个事件，重走她的路线。','发现扫帚失控|撞倒奇洛|点燃袍角','先有险情，再经过另一排座位，最后才接近教授。'],['谁在做什么？','按「恶咒 → 反咒 → 干扰两人」排列人物。','奇洛|斯内普|赫敏','被撞倒的人先失去了专注。'],['给木子的回信','挑出两条能反驳「袍子着火证明斯内普有罪」的证据。顺序不限。','奇洛也被撞倒|斯内普施反咒|斯内普不喜欢詹姆|比赛在室外', '个人好恶无法证明念的是什么咒。',2]],
 end:'同一个人可以不喜欢哈利，同时又救了他。木子把剪报上的“凶手”改成了“待核实”。读完第七卷，再想想保护背后的承诺。'},
 {title:'没有死亡的受害者',vol:'卷二 · 转角的镜子',intro:'小谷子带来几份石化记录。传说直视蛇怪会丧命，为什么这些受害者活了下来？找出每个人与那双眼睛之间隔着什么。',words:'mirror 镜子|across 穿过|different 不同的',
 steps:[['修复观察记录','按「科林 → 洛丽丝夫人 → 贾斯廷」放入对应的媒介。','相机|积水|幽灵','胶卷属于相机，倒影来自水面。'],['转角的光路','点两面镜子改变方向，让光从左边绕开遮挡，抵达右下方的观察点。','','第一面要把光转向下方，第二面再向右。'],['共同的条件','选出两组都属于间接观察的记录。','水面倒影与镜面反射|透过相机与幽灵|戴着帽子直视|从远处直接对视','判断视线是否经过了别的事物。',2]],
 end:'这些幸存者都没有直接对视。白白翻开五十年前的记录：那一次却有人死了。浴室里的证词，能否推翻日记本中的指控？'},
 {title:'重复的三个小时',vol:'卷三 · 湖岸的第二个身影',intro:'淼大爷摊开两张时间表。第一张写着“有人救了我”，另一张却写着“我在等那个人出现”。把同一晚的两种视角拼在一起。',words:'before 在之前|return 返回|remember 记得',
 steps:[['校准第二条时间线','按回到过去后的行动顺序排列。','带走巴克比克|在湖边施咒|抵达塔窗','先要有坐骑。湖边的危险发生在抵达塔楼之前。'],['把两条时间线叠起来','分别配对第一遍的「斧响 → 银光 → 塔中囚徒获救」。','砍中篱笆|未来的自己施咒|乘巴克比克离开','声音没有告诉你斧头砍中了什么。'],['为什么敢于施咒？','选出两条能够同时成立的解释。','他曾见过成功的结果|他认出了对岸的自己|父亲赶来替他施咒|第一遍根本没有银光','那道光始终存在，改变的是对施咒人的理解。',2]],
 end:'并没有第二次失败的行刑。第一次听见的，正是第二次行动留下的声音。淼大爷把两张时间表叠在一起，墨迹严丝合缝。'}
];
const novels=['','魔法石','密室','阿兹卡班的囚徒','火焰杯','凤凰社','混血王子','死亡圣器'];
function cite(ref){
 const [vol,ch]=ref.split('.');
 return '《'+novels[vol]+'》第'+ch+'章';
}
const files=window.islandReadings.map((book,i)=>{
 const {title,vol,words}=practice[i]||book;
 return {...book,title,vol,words,clues:book.leaves.map(l=>[...l.place,l.label,l.passage])};
});
const a=S.archive||{};
const ids=(arr,max)=>Array.isArray(arr)?[...new Set(arr.filter(v=>Number.isInteger(v)&&v>=0&&v<max))]:[];
const progress=(v,max=4)=>files.map((_,i)=>ids([v?.[i]],max)[0]||0);
const state=S.archive={
 first:files.map((_,i)=>ids([a.first?.[i]],2)[0]??null),
 tracks:Array.from({length:6},(_,j)=>ids([a.tracks?.[j]],2)[0]??-1),sorted:a.sorted===true,
 seen:ids(a.seen,40),seals:ids(a.seals,4),steps:progress(a.steps).slice(0,3),
 read:ids(a.read,4),notes:ids(a.notes,4),active:ids([a.active],4)[0]||0,
 doubts:progress(a.doubts,8),resolved:progress(a.resolved,8),published:ids(a.published,4),
 drafts:files.map((_,i)=>ids(a.drafts?.[i],5).slice(0,3)),
};
const {seen,seals,steps,read,notes,doubts,resolved,published,drafts}=state;
const id=(h,j)=>10*h+j,has=([h,j])=>seen.includes(id(h,j));
const checked=(i,j)=>!!(resolved[i]&(1<<j));
const count=i=>files[i].leaves.filter((_,j)=>checked(i,j)).length;
const btn=(s,f,c='ink')=>b(s,f,c),row=(...s)=>'<div class="arow">'+s.join('')+'</div>';
const badge=i=>'<span class="seal">'+['Ⅰ','Ⅱ','Ⅲ','✦'][i]+'</span>';
function sheet(title,html,back=desk,h=0){
 panel(title,'<div class="paperbody" style="--ink:'+houses[h].color+'">'+html+'</div>','academy',back);
}
function commit(){save()}
const tabs=()=>'<div class="halls">'+houses.map((h,i)=>btn('<b>'+face(h.host)+h.title+'</b><small>'+h.name+' · '+seen.filter(k=>Math.floor(k/10)===i).length+'/10</small>',()=>enter(i),'hall h'+i)).join('')+'</div>';
function desk(){
 if(!S.journey.legacy&&S.journey.finished!==7)return window.islandStars();
 const folder=i=>{
   const f=files[i];
   const status=published.includes(i)?'已归档':count(i)===3?'待结案':count(i)+'/3 处批注';
   return btn(badge(i)+'<span><small>'+f.vol+'</small><b>'+f.title+'</b><small>'+status+(steps[i]===3?' · 旧谜题已完成':'')+'</small></span><strong>翻阅 ›</strong>',()=>book(i),'folio h'+i);
 };
 const resume=read.length&&!published.includes(state.active)?state.active:([3,0,1,2].find(i=>!published.includes(i))??3);
 sheet('七卷谜案','<div class="archLabel">原著调查　·　已归档 '+published.length+' / 4</div>'+
   btn('<small>'+(resume===3?'跨卷追踪　/　两只盒子，一张标签':'接着读　/　'+files[resume].vol)+'</small><b>'+files[resume].title+'</b><span>'+['为什么看见念咒，却认错了人？','日记里哪一幕真的发生过？','听见斧响，就能写下死亡时间吗？','第五卷扔掉的东西，第六卷怎么又在山洞里？'][resume]+'</span><em>打开卷宗　→</em>',()=>book(resume),'cover')+
   [3,0,1,2].filter(i=>i!==resume).map(folder).join('')+
   '<div class="archLabel">学院捷径　·　密印 '+seals.length+'/4</div>'+tabs()+
   '<p class="foot">档案按小说章节索引，均为岛民整理的读书笔记。含七部曲剧透。旧邮局委托可从手帐继续。</p>',null);
}
function activate(i){
 state.active=i;
 if(!read.includes(i))read.push(i);
 commit();
}
// Players can choose a first hypothesis. A mistaken guess never blocks progress.
const guesses=[
 ['我先怀疑谁？','斯内普','奇洛','只看嘴唇，确实很难分清反咒和恶咒。','你盯对了人。最难证明的是，另一个人的咒语也影响了比赛。'],
 ['谁最可能误导了读者？','日记的主人','养蜘蛛的海格','你怀疑得有道理。即使影像是真的，剪在哪里仍由里德尔决定。','海格确实藏了蜘蛛。但只有日记的主人可以选择让你看见哪一段。'],
 ['第一声斧响意味着什么？','行刑已经完成','有人砍偏了或砍了别处','最初三人也作了这个猜测。听到的声音没变，第二次却看清了篱笆。','你给声音留下了第二种解释。再看湖边，相似的身影也容易让人误会。'],
 ['先猜一猜，哪只是魂器？','老宅清单上的','哈利带出山洞的','真品一直藏在不起眼的清理清单里。你留下的第一张标签可以保留。','石盆里的重重保护骗过了调查者。真正要改的，是雷古勒斯掉包之后的那一段。']
];
function guess(i){
 const [q,...options]=guesses[i],v=state.first[i];
 if(v!==null)return '<div class="firstnote">铅笔初判　·　'+options[v]+'</div>';
 return '<div class="firstnote">'+q+'<small>可跳过，猜错不扣分</small>'+row(...options.slice(0,2).map((s,n)=>btn(s,()=>{state.first[i]=n;book(i)},'pale')))+ '</div>';
}
function locketBoard(replay){
 const tracks=replay?Array(6).fill(-1):state.tracks;
 const clues=[
  ['老宅清理时，谁都没能打开','5.6',0,'被带回老宅的是克利切要销毁的那只。'],
  ['哈利在塔下读到 R.A.B. 的纸条','6.28',1,'留下纸条的人写明，他已经拿走了原来的东西。'],
  ['哈利送给克利切，纪念雷古勒斯','7.10',1,'那时真品已经失窃。能送出去的是从山洞带出的那只。'],
  ['被蒙顿格斯拿去兜售','7.11',0,'他偷的是布莱克老宅里的收藏品。'],
  ['乌姆里奇把它当作血统证明','7.13',0,'三人潜入魔法部，为的正是取回那件魂器。'],
  ['在迪安森林被宝剑击碎','7.19',0,'罗恩面对的是能影响人心的灵魂碎片。']
 ];
 let feedback='';
 const paint=()=>{
  const n=tracks.indexOf(-1);
  const lanes=['真品 · 魂器','替身 · 藏纸条'].map((label,k)=>
    '<section><b>'+label+'</b>'+clues.map(([s,ref],j)=>tracks[j]===k?btn('<small>'+cite(ref)+'</small>'+s,()=>{tracks[j]=-1;feedback='';paint()},'trailitem'):'').join('')+'</section>').join('');
  if(!replay)commit();
  sheet('两只盒子的去向','<div class="archLabel">从山洞掉包那天起　·　'+tracks.filter(x=>x!==-1).length+' / 6</div>'+
    (feedback?'<p role="status" class="inknote">'+feedback+'</p>':'')+
    (n===-1?btn('核对两条路线',()=>{
      const bad=tracks.findIndex((v,j)=>clues[j][2]!==v);
      if(bad>=0){feedback=clues[bad][3];tracks[bad]=-1;return paint()}
      if(!replay){state.sorted=true;commit()}
      report(3,replay);
    },'ink wide'):'<div class="lettertext"><small>'+cite(clues[n][1])+'</small><b>'+clues[n][0]+'</b></div>'+
    row(...['放入真品栏','放入替身栏'].map((s,k)=>btn(s,()=>{tracks[n]=k;feedback='';paint()},k?'pale':'ink'))))+
    '<div class="twopaths">'+lanes+'</div><p class="foot">点记录可取回重放。这里追踪的是山洞里的两只盒子，不包括赫敏后来变出的复制品。</p>',()=>book(3),3);
 };paint();
}

function book(i){
 activate(i);
 const f=files[i];
 const entries=f.leaves.map((l,j)=>{
   const [h,n]=l.place;
   const where=houses[h].title+' · '+houses[h].labels[n];
   const action=checked(i,j)?'重读':doubts[i]&(1<<j)?'核对章节':has(l.place)?'读批注':'取证';
   return btn('<i>'+(checked(i,j)?'✓':'0'+(j+1))+'</i><span><b>'+l.label+'</b><small>'+cite(l.ref)+'<br>'+where+'</small></span><strong>'+action+' ›</strong>',()=>has(l.place)?leaf(i,j):enter(h,n),'leadcard');
 }).join('');
 const finish=published.includes(i);
 sheet(f.title,'<div class="archLabel">'+f.trail+'</div><p class="lettertext">'+f.letter+'</p>'+
   (finish?'':guess(i))+(count(i)===3?btn(finish?'查看结案手记':i===3&&!state.sorted?'分清两只盒子　→':'拼好结案手记　→',()=>finish?ending(i):report(i),'ink wide'):'<p class="foot">任选一页取证，找出批注里的疑点，再翻到另一个章节核实。</p>')+entries+
   '<details class="gloss"><summary>双语书签 · 复习可找回一条旁注</summary>'+vocab(i)+btn('词语手册',()=>review(i),'pale')+'</details>'+
   row(btn('中文提示',()=>hint(i),'pale'),notes.includes(i)?btn('墨迹旁注',()=>bonus(i),'pale'):'',
   practice[i]?btn('旧谜题 · '+(steps[i]===3?'重演':steps[i]+'/3'),()=>puzzle(i,steps[i]===3?0:steps[i],steps[i]===3),'pale'):''),
   desk,i);
}
function leaf(i,j,feedback=''){
 activate(i);
 const l=files[i].leaves[j],solved=checked(i,j),questioned=doubts[i]&(1<<j);
 const head='<div class="archLabel">'+cite(l.ref)+'　·　阅读摘记</div><p class="lettertext">'+l.passage+'</p>';
 const [en,cn]=words(i)[j];
 const word=btn(icon('audio')+en+' · '+cn,()=>window.readEnglish(en),'wordchip citeWord');
 const speech='<div class="speaker">'+face(l.speaker)+'<b>'+l.speaker+'的页边批注</b></div>';
 const note=(msg)=>'<p class="inknote" role="status">'+msg+'</p>';
 const answer=solved?'<s>'+l.line[0]+'</s>'+note(l.correction)+
    '<p class="citation">'+cite(l.proof[0])+'　'+l.proof[1]+'</p>'+row(btn(count(i)===3&&!published.includes(i)?(i===3?'分清两只盒子':'写结案手记'):'收进卷宗',()=>count(i)===3&&!published.includes(i)?report(i):book(i))):
    questioned?'<p class="challenge">“'+l.line[0]+'”</p>'+(feedback?note(feedback):'')+
     '<p class="foot">翻两条笔记，挑一条能直接质疑这句话的出示。</p>'+
     mix([l.proof,l.other]).map(source=>btn('<b>'+cite(source[0])+'</b><small>'+source[1]+'</small><em>出示给'+l.speaker+'　→</em>',()=>{
       if(source===l.other)return leaf(i,j,l.other[2]);
       resolved[i]|=1<<j;commit();sfx('good');leaf(i,j);
     },'sourcecard')).join(''):
     '<p class="foot">绵绵，哪一句把猜想写成了事实？点它画线。</p>'+
     mix(l.line).map((line)=>btn('“'+line+'”',()=>{
       if(line!==l.line[0])return leaf(i,j,l.reply);
       doubts[i]|=1<<j;commit();leaf(i,j);
     },'underline')).join('')+(feedback?note(feedback):'');
 sheet(l.label,head+word+speech+answer+
   (solved?'':'<details class="gloss"><summary>需要一点提示？</summary><p>'+l.tip+'</p></details>')+
   row(btn('回案卷',()=>book(i),'pale'),btn('词语手册',()=>review(i),'pale')),()=>book(i),i);
}
function inquiry(name){
 const i=read.length?state.active:3;
 const f=files[i];
 const evidence=f.leaves.filter(l=>has(l.place));
 if(!evidence.length)return btn('读来信 · '+f.title,()=>book(i));
 return btn('出示证物 · '+f.title,()=>consult(i,name));
}
const comments={
 '咕噜':['把剪报当成一封信来读，先分清是谁亲眼看见，又是谁在后来补写的。','日记里的墨水会回答问题。先想想，写下答案的那一方能挑着讲哪些事。','第一次只听见声音。寄信时你能写“我看见了”吗？','那张纸条里的两个动词，一个已经完成，另一个只是计划。'],
 '木子':['看台上挤满了人。把赫敏走过的位置记下来，别只盯着她停下的地方。','如果相机和镜子都算，那人挡在中间又会怎样？','在湖边把自己放到对岸的位置，从那里回头看。','别只追盒子。罗恩从冰水里捞起的那把剑，在第二卷还碰过什么？'],
 '淼大爷':['第一卷里，校长说的是自己的猜测。再读一遍第七卷的那段记忆。','我在第六卷找到了邓布利多对日记的解释。它为什么只让读者看见海格？','斧声和银光都要换个位置看。至于救命之债，要把时间拨到四年后。','第五卷的清单比第六卷的山洞记录早。这正是题眼。'],
 '小谷子':['两件事同时发生，怎样才能分清究竟是哪一件产生了效果？','我会把接触方式记成两列：直接看见、隔着什么看见。','观察记录里，“听见斧响”和“看见处决”不能写在同一栏。','蛇怪毒牙能破坏日记。再查妖精打造的金属能留下什么。'],
 '白白':['一条人情债和一份承诺可以同时存在。别让“唯一”两个字蒙住眼睛。','抓到一个人在养蜘蛛，离证明蜘蛛行凶还差案发现场的目击者。','追踪银手，先查第四卷谁送了它，再查第七卷它最后听谁的命令。','掉包之前，先认出卧室门上的三个首字母；掉包之后，去查克利切带回了什么。']
};
function consult(i,name,j){
 const f=files[i],l=f.leaves[j];
 const choices=f.leaves.map((v,k)=>has(v.place)?btn(v.label,()=>consult(i,name,k),k===j?'ink':'pale'):'').join('');
 const text=l?(name===l.speaker?'我在这页写了“'+l.line[0]+'”。'+(checked(i,j)?'现在我得改一改。'+l.correction:'绵绵，你能替我查查吗？'):comments[name][i]+' '+l.tip):'把案卷里找到的记录拿给我看看。';
 sheet('向'+name+'出示证物','<div class="archLabel">'+f.title+'</div>'+row(choices)+
 (l?'<p class="lettertext">'+cite(l.ref)+'　'+l.passage+'</p>':'')+
 '<div class="speaker">'+face(name)+name+'</div><p>'+text+'</p>'+
 row(l?btn('核对'+l.speaker+'的批注',()=>leaf(i,j)):'',btn('返回案卷',()=>book(i),'pale')),()=>book(i),i);
}
const prizes=['flight','lunar','hours','locket'];
const prizeNames=['飞翼奖杯','月光镜','铜沙漏','双盒展柜'];
function reward(i){
 if(S.decor.includes(prizes[i]))return false;
 S.decor.push(prizes[i]);give(50);return true;
}
function report(i,replay=false){
 if(i===3&&!state.sorted)return locketBoard(false);
 const f=files[i], [title,template,answers,extras]=f.report, pool=answers.concat(extras);
 const draft=replay?[]:drafts[i];
 let order=mix(pool.map((_,n)=>n)),msg='';
 const persist=()=>{if(!replay)commit()};
 function draw(){
   const sentence=template.split('【】').map((s,n)=>s+(n<3?btn(pool[draft[n]]||'　'+(n+1)+'　',()=>{draft.length=n;msg='';persist();draw()},'gapword'):'')).join('');
   const bank=order.filter(n=>!draft.includes(n)).map(n=>btn(pool[n],()=>{
     if(draft.length<3){draft.push(n);msg='';persist();draw()}
   },'pale')).join('');
   sheet(title,'<div class="archLabel">'+f.title+'　·　绵绵的手记</div><p class="sentence">'+sentence+'</p>'+
     '<p class="foot" role="status">'+(msg||'依次点词条补完手记。点已填的词可撤回。')+'</p>'+
     row(bank)+row(btn('盖印归档',()=>{
       if(draft.length!==3){msg='还有空行，先补全三处。';return draw()}
       const wrong=draft.findIndex((value,n)=>value!==n);
       if(wrong!==-1){
         msg='第 '+(wrong+1)+' 处还对不上。'+f.leaves[i===3?[1,1,2][wrong]:wrong].tip;
         draft.length=wrong;persist();return draw();
       }
       const fresh=!published.includes(i);
       if(fresh){published.push(i);mail('咕噜','归档 · '+f.title,f.ending)}
       const won=fresh&&reward(i);commit();ending(i,won);
     }),btn('重填',()=>{draft.length=0;msg='';persist();draw()},'pale'))+
     '<details class="gloss"><summary>翻阅三条更正</summary>'+f.leaves.map(l=>'<p>'+cite(l.proof[0])+'　'+l.correction+'</p>').join('')+'</details>',()=>book(i),i);
 }draw();
}
function ending(i,won=false){
 const f=files[i], [,tpl,ans]=f.report;
 let index=0;
 sheet('已归档 · '+f.title,'<div class="casewin">'+badge(i)+'</div><p class="sentence">'+tpl.replaceAll('【】',()=>'<b>'+ans[index++]+'</b>')+'</p><p>'+f.ending+'</p>'+
   (state.first[i]!==null?'<div class="firstnote">当初你选了「'+guesses[i][1+state.first[i]]+'」<p>'+guesses[i][3+state.first[i]]+'</p></div>':'')+
   (won?'<p class="archLabel">星币 +50　·　小屋家具「'+prizeNames[i]+'」</p>':'')+
   row(btn('返回档案馆',desk),btn('重写手记',()=>report(i,true),'pale'),i===3?btn('再分一次',()=>locketBoard(true),'pale'):''),()=>book(i),i);
}
const words=i=>files[i].words.split('|').map(s=>s.split(' '));
function vocab(i){return row(...words(i).map(([en,cn])=>btn(en+' · '+cn,()=>window.readEnglish(en),'wordchip')))}
function bonus(i){
 const f=files[i],j=f.leaves.findIndex((_,n)=>!checked(i,n)),l=f.leaves[j];
 sheet('墨迹下的旁注','<p>'+['把一切归咎于袍子，有个漏洞：在起火之前，另一个人的视线已经被打断。','试着找一位没拿镜子、也没看水面倒影的幸存者。','听到斧响，只能证明斧头落了下来。地窖的记录却要追到银手的来历。','给纸条上的两个动作标记时间：取走已经发生，销毁仍是愿望。追查老宅的失窃记录。'][i]+'</p>'+row(l?btn('追查下一页',()=>has(l.place)?leaf(i,j):enter(...l.place)):'',btn('回到案卷',()=>book(i),'pale')),()=>book(i),i)
}
function hint(i){
 const next=files[i].leaves.find((_,n)=>!checked(i,n));
 sheet('羽毛笔提示','<p>'+(next?next.tip:files[i].ending)+'</p>'+btn('回到案卷',()=>book(i)),()=>book(i),i)
}
function review(i,k=0){
 let list=words(i),[en]=list[k];
 sheet('绵绵的词语手册',row(...read.map(n=>btn(files[n].vol.split(' ')[0],()=>review(n),n===i?'ink':'pale')))+'<p class="foot">只复习读过的章节。可以随时离开，中文提示一直可用。</p>'+vocab(i)+'<div class="archLabel">修复墨迹　'+(k+1)+' / 3</div>'+btn(icon('audio')+en,()=>window.readEnglish(en),'listenWord')+row(...mix(list).map(([w,cn])=>btn(cn,()=>{
 if(w!==en)return toast('再看一眼上面的双语书签。');
 if(k<2)return review(i,k+1);
 if(!notes.includes(i))notes.push(i);save();sfx('good');bonus(i)
 },'pale')))+(notes.includes(i)?'<p>✓ 本卷墨迹已修复</p>':'')+btn('返回案卷',()=>book(i)),()=>book(i),i)
}
function mix(a){const v=a.slice();for(let j=v.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[v[j],v[k]]=[v[k],v[j]]}return v}
function give(n){S.coins+=n;save();sync();sfx('good')}
function puzzle(i,k=steps[i],replay=false){
 const f=practice[i],[title,guide,items,tip,num]=f.steps[k],choices=items.split('|'),limit=num||choices.length;
 let picked=[],order=mix(choices.map((_,j)=>j)),mirrors=[false,false],feedback='';
 if(order.every((n,j)=>n===j))order.reverse();
 function verify(){
 const ok=items?picked.length===limit&&picked.every((n,j)=>num?n<num:n===j):mirrors.every(Boolean);
 if(!ok){feedback='记录还对不上。'+tip;picked=[];return draw()}
 const won=!replay&&!S.decor.includes(prizes[i]);if(!replay){steps[i]=k+1;if(k===2){reward(i);save()}else save()}
 if(k<2)return puzzle(i,k+1,replay);
 sheet('旧谜题 · '+f.title,'<div class="casewin">'+badge(i)+'</div><p>'+f.end+'</p><p class="archLabel">'+(!won?'练习完成':'星币 +50　·　小屋家具「'+['飞翼奖杯','月光镜','铜沙漏'][i]+'」')+'</p>'+btn('返回档案馆',desk),desk,i)
 }
 function draw(){
 let board;
 const pairs=i===2&&k===1?['林边 · 听到斧响','湖畔 · 看见银光','塔楼 · 囚徒脱险']:i===1&&k===0?['科林','洛丽丝夫人','贾斯廷']:i===0&&k===1?['恶咒','反咒','干扰两人']:null;
 if(items)board=(pairs?'<div class="parallel"><small>第一份记录</small><small>补上另一面</small>'+pairs.map((key,j)=>'<span>'+key+'</span>'+btn(choices[picked[j]]||'＋',()=>{picked.splice(j,1);draw()},'slotcard')).join('')+'</div>':'<div class="chain">'+Array.from({length:limit},(_,j)=>btn(choices[picked[j]]||'＋',()=>{picked.splice(j,1);draw()},'slotcard')).join('')+'</div>')+row(...order.map(n=>btn(choices[n],()=>{if(!picked.includes(n)&&picked.length<limit){picked.push(n);feedback='';draw()}},picked.includes(n)?'chosen':'pale')));
 else board='<div class="beam"><svg viewBox="0 0 300 144"><rect x="143" y="9" width="20" height="83" rx="7" fill="#4b777b"/><path d="M10 32H96'+(mirrors[0]?'V112'+(mirrors[1]?'H280':'H0'):'V0')+'" fill="none" stroke="#ffd777" stroke-width="5"/><circle cx="280" cy="112" r="10" fill="'+(mirrors.every(Boolean)?'#ffdf7c':'#8fb4bd')+'"/></svg>'+mirrors.map((on,j)=>btn(on?'╲':'╱',()=>{mirrors[j]=!on;feedback='';draw()},'mirror m'+j)).join('')+'</div>';
 sheet(title,'<div class="archLabel">'+f.title+'　·　'+(k+1)+' / 3</div><p>'+guide+'</p>'+board+'<p role="status" class="foot">'+(feedback||(items?'点下方卡片放入空位，点已放置的卡片可撤回。':'金光到达圆点后再验证。'))+'</p>'+row(btn('验证推理',verify),btn('查看提示',()=>{feedback=tip;draw()},'pale'))+'<details><summary>翻阅三件证物</summary>'+files[i].clues.map(c=>'<p>'+c[3]+'</p>').join('')+'</details>',()=>book(i),i)
 }draw()
}
const layouts=[[4,0,3,1,8,6,10,12,14,11],[0,4,2,8,5,3,11,10,12,14],[4,1,0,8,6,3,9,14,12,11],[0,2,3,8,4,9,6,10,12,11]];
const fire='<rect x="-53" y="-90" width="106" height="90" rx="8" fill="#995239"/><rect x="-60" y="-96" width="120" height="13" rx="4" fill="#f5bc72"/><path d="M-38 0V-40A38 35 0 0 1 38-40V0" fill="#4c2b35"/><path fill="#ff993c" d="M-23-5Q-34-28-16-42L-12-29Q0-47 1-61Q39-18 20-5Z"/><path d="M-10-5Q-14-18 0-31L12-5" fill="#ffed80"/>';
const fox='<svg viewBox="0 0 80 100"><ellipse cx="40" cy="91" rx="29" ry="7" fill="#68392644"/><path d="M19 90L27 53H53L62 90Z" fill="#234967" stroke="#543832" stroke-width="3"/><path d="M10 40L9 5L30 19Q40 15 50 19L71 5L70 40Q80 63 40 70Q0 63 10 40Z" fill="#e6813c" stroke="#753c30" stroke-width="3"/><path d="M10 47Q30 44 40 54Q52 44 70 47Q66 65 40 68Q16 65 10 47" fill="#fff5da"/><path d="M26 41v4M54 41v4M38 53h4" stroke="#402d2c" stroke-width="6" stroke-linecap="round"/><path d="M23 69Q40 76 57 69" stroke="#ffd575" stroke-width="8"/></svg>';
function enter(h,focus=-1,route=null){
 const H=houses[h];if(!H)return desk();
 const {shell,art,point,group}=window.studyArt;
 const floor=layouts[h],at=j=>point(floor[j]);
 const night=h===1||h===3;
 const sky=h===1?'<circle cx="157" cy="44" r="14" fill="#fff3bf"/><circle cx="162" cy="39" r="12" fill="#20395f"/><path stroke="#fff3b0" stroke-width="3" d="M179 31h4m18 11h5m-53 33h6m-39 3h5m54 5h4m-11-16h4"/>':
 '<g fill="#edbd73"><path d="M143 45q11-13 26 0l7-7v14l-7-7q-15 13-26 0M184 76q11-11 20 0l8-6v12l-8-6q-9 11-20 0"/></g><path stroke="#92d7cf" stroke-width="3" fill="none" d="M122 94q15-15 5-33m5 33q13-21 20-18m27-33a3 3 0 1 0 0-6m6-6a2 2 0 1 0 0-4"/>';
 const backdrop=(night?shell.replace(/<circle cx="170" cy="48".*?(?=<path d="M140 23)/,sky):shell).replace('#a9daec',h===1?'#20395f':'#1d777d').replaceAll('#ee926e',H.color).replaceAll('#efbe80',['#dfa06a','#ac99a0','#edc980','#90b6a4'][h]).replaceAll('#f3c88e',['#e8ac74','#bbacaf','#f5d491','#abcab4'][h]).replaceAll('#f6d096',['#efbb89','#d0bcb7','#ffe1a5','#bad7c2'][h]).replaceAll('#88b5a0',H.color).replaceAll('#bad9c0',H.tint).replaceAll('#fbe7bd',H.tint);
 const crest='<g transform="translate(592 122) skewY(21)"><path fill="'+H.color+'" stroke="#ffe6a2" stroke-width="4" d="M-31-7H31V72L0 96-31 72Z"/><text text-anchor="middle" y="55" font-size="48" fill="#ffe6a2">'+['✦','☽','✿','◇'][h]+'</text></g>';
 const rug='<g transform="translate(352 291) scale(1 .39)"><ellipse rx="149" ry="130" fill="'+H.color+'" stroke="#ffe4a2" stroke-width="6"/><ellipse rx="131" ry="112" fill="none" stroke="#fde6aa" stroke-width="3"/><path fill="#f6d794" d="M0-87L20-22L89 0L20 20L0 87L-20 20L-89 0L-20-22Z"/></g>';
 const svg=backdrop+crest+rug+'<g stroke="#754633">'+H.art.map((a,j)=>({a,j,p:at(j)})).sort((a,b)=>a.p[1]-b.p[1]).map(({a,p})=>group(...p,a==='fire'?fire:a==='rug'?'':art[a],.94)).join('')+'</g>';
 const pin=(j)=>{let [x,y]=at(j);return b(seen.includes(id(h,j))?'✓':j+1,()=>walk(j),'pin'+(j===focus?' mark':''),'aria-label="查看'+H.labels[j]+'" style="left:'+(x/7.04+3.6)+'%;top:'+(y-9)/4.3+'%"')};
 const found=seen.filter(n=>Math.floor(n/10)===h).length;
 const html='<div class="archLabel">'+H.name+'　·　调查 '+found+'/10　·　'+(seals.includes(h)?'密印已解':'密印待解')+'</div><div class="islandroom"><svg viewBox="0 0 704 430" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.3">'+svg+'</svg>'+H.labels.map((_,j)=>pin(j)).join('')+'<div class="walker">'+fox+'</div></div>'+
 '<div class="inspect" aria-live="polite">'+(route?route.prompt:focus>=0?'调查金色标记：'+H.labels[focus]:'点地板移动绵绵，点数字或物品名调查。集齐十条观察记录可获得 20 星币。')+'</div>'+
 '<div class="objects">'+H.labels.map((l,j)=>btn((seen.includes(id(h,j))?'✓ ':j+1+' ')+l,()=>walk(j),focus===j?'ink':'pale')).join('')+'</div>'+
 row(btn('找'+H.host,()=>chat(H.host),'pale'),btn('解密印',()=>lock(h),'pale'),route?btn('返回本章',route.back):btn('原著调查',()=>window.islandReadingDesk()));
 sheet(H.title,html,route?.back||window.islandReadingDesk,h);
 const scene=document.querySelector('.islandroom'),pawn=scene.querySelector('.walker'),info=document.querySelector('.inspect');
 const move=(x,y)=>{pawn.style.left=x+'%';pawn.style.top=y+'%'};
 scene.onclick=e=>{if(e.target.closest('button'))return;const r=scene.getBoundingClientRect(),x=(e.clientX-r.x)/r.width*100,y=(e.clientY-r.y)/r.height*100;if(Math.abs(x-50)/45+Math.abs(y-66)/28<=1)move(x,y)};
 function walk(j){
 const [x,y]=at(j);move(x/7.04+(x>352?-6:6),Math.min(93,y/4.3+6));
 const key=id(h,j),isNew=!seen.includes(key);
 if(isNew){seen.push(key);scene.querySelectorAll('.pin')[j].textContent='✓';document.querySelectorAll('.objects button')[j].textContent='✓ '+H.labels[j];const n=seen.filter(v=>Math.floor(v/10)===h).length;
 document.querySelector('.academy .archLabel').textContent=H.name+'　·　调查 '+n+'/10　·　'+(seals.includes(h)?'密印已解':'密印待解');
 if(n===10){give(20);toast('观察手册完成 · 星币 +20')}save()}
 if(route?.inspect(j))return;
 const i=files.findIndex(f=>f.clues.some(c=>id(c[0],c[1])===key));
 if(route||(!S.journey.legacy&&S.journey.finished!==7&&!(i===0&&(S.journey.started&8)))){
  info.textContent=H.labels[j]+' · '+H.notes[j]+(route?'　'+route.prompt:'');return;
 }
 info.replaceChildren();let t=document.createElement('b');t.textContent=H.labels[j]+'　';info.append(t,H.notes[j]);
 if(i>=0){
   activate(i);
   const n=files[i].leaves.findIndex(l=>id(...l.place)===key);
   const l=files[i].leaves[n],link=document.createElement('button');
   link.className='record';link.textContent=cite(l.ref)+' · '+l.label+'　读'+l.speaker+'的批注 ›';
   link.onclick=()=>leaf(i,n);info.replaceChildren(link);
   if(focus===j)return leaf(i,n);
 }

 }
}
function lock(h,pick=[],msg=''){
 const H=houses[h],done=seals.includes(h);
 sheet(H.secret,'<div class="archLabel">'+H.title+' · 学院密印</div><p>'+H.riddle+'</p>'+
 (done?'<p class="verdict">✦ '+H.name+'密印已点亮。'+H.order.map(j=>H.labels[j]).join(' → ')+'</p>':'<p>'+ (pick.map(j=>H.labels[j]).join(' → ')||'按暗语依次点亮三件物品。')+'</p><div class="objects">'+H.labels.map((l,j)=>btn(l,()=>{
 const next=pick.concat(j);if(next.length<3)return lock(h,next);
 if(!next.every((n,k)=>n===H.order[k]))return lock(h,[],'星光散开了。再按暗语的先后顺序试一次。');
 seals.push(h);friendship(H.host);give(30);lock(h);toast('学院密印 · 星币 +30 · 友好度 +1')
 },pick.includes(j)?'ink':'pale')).join('')+'</div><p>'+msg+'</p>')+row(btn('回到房间',()=>enter(h)),!done?btn('重新排列',()=>lock(h),'pale'):''),()=>enter(h),h)
}
return {desk,enter,inquiry,book,houses}
};

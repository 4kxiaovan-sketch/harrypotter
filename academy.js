// Single-player reading investigations. Only stable indices and flags enter the save.
window.makeAcademy=function({S,b,panel,save,sfx,icon,face,chat,mail,sync,friendship,toast}){
const houses=[
 ['格兰芬多','红金炉厅','木子','#983d36','#f4b278','shelf fire chest picture chair table rug lamp cushion magic','奖杯架 壁炉 装备箱 看台画 护具椅 沙盘 队旗毯 信号灯 软垫 风向星','冠军杯底刻着比赛日期。|炉灰上浮出一道金弧。|箱扣压住了半截红围巾。|画框背面藏着看台座位图。|护目镜上沾着草屑。|轻轻拨动木球，试着看清球员的路线。|金线指向旧看台。|灯罩能挡住球场上的风。|坐垫下有一枚训练徽章。|星尖永远指向北看台。','炉火传信','星光照亮奖杯，最后投入火中。',[9,0,1]],
 ['拉文克劳','星轨书房','淼大爷','#264c83','#859ec9','globe shelf magic lamp table picture chest rug glow cushion','星象仪 索引架 星灯 月光台灯 计时桌 旧星图 抽屉 星轨毯 玻璃灯 阅读垫','转动铜环，月亮会经过三次刻度。|书脊依照年份排列。|蓝色灯芯旁刻着一串星座。|灯下可以看清纸张上的压痕。|两只沙漏流完的时间恰好相等。|角落里标记了湖岸的方向。|这里收着一叠空白借阅卡。|地毯用银线绣出轨道。|灯罩里映着窗外的月亮。|软垫旁留了一页折角书签。','深夜借阅','先查索引，再对照星图，最后转动铜环。',[1,5,0]],
 ['赫奇帕奇','蜜色温室','小谷子','#89531a','#e9ba50','orange fern shelf plant table glow rug pumpkin lamp chest','果树 蕨叶 研究架 花盆 实验桌 玻璃灯 花毯 南瓜垫 暖灯 种子箱','叶间挂着今年第一颗果子。|叶尖滚下一滴水。|档案按植物生长环境分类。|盆底刻着排水孔的位置。|在桌上摊开观察日志。|这盏小灯的光穿过了水滴。|花瓣纹路从地毯中央向外延伸。|软垫闻起来有淡淡肉桂味。|灯光下的叶脉格外清楚。|箱里存放着春天的种子。','四季小径','从种子出发，经过花盆，最后结出果实。',[9,3,0]],
 ['斯莱特林','月影藏室','白白','#146258','#70b7a0','shelf globe chest glow picture table chair rug fern magic','家谱架 湖球 密码箱 水灯 银框画 鉴定桌 皮椅 潮汐毯 水草 银星','相同的姓氏并不表示相同的立场。|湖底的沙子在球里缓慢旋转。|铜锁上有三道凹槽。|水光能照出纸张背面的字。|从侧面看，画里多了一条小船。|抽屉里有一张带水印的薄纸。|皮椅缝里卡着旧车票。|潮水的纹路指向北方。|叶片随湖水微微晃动。|星光在玻璃上变成两颗。','湖底暗号','水草间的光，穿过银框画，落在铜锁上。',[8,4,2]]
].map(([name,title,host,color,tint,art,names,notes,secret,riddle,order])=>({name,title,host,color,tint,art:art.split(' '),labels:names.split(' '),notes:notes.split('|'),secret,riddle,order}));
const witness=[
 ['木子','我当时只顾着看着火的袍子，根本没留意路上还有谁被撞倒了。'],
 ['小谷子','别只比较他们手里拿了什么。水面、镜子和幽灵，分别改变了什么？'],
 ['淼大爷','把第一次听见的声音和第二次看见的动作放在一起。你能保证第一次就看清了结果吗？']
];
const files=[
 {title:'失控的飞天扫帚',vol:'卷一 · 看台上的误判',intro:'木子在比赛剪报上圈出了斯内普的名字。绵绵，先别盖章！同一场意外里，有两个人同时受到了干扰。',words:'broomstick 扫帚|behind 在后面|follow 跟随',
 clues:[[0,3,'看台座次','赫敏赶往斯内普身边，途中先撞倒了奇洛。'],[0,1,'烧焦的袍角','人们只记得袍子着火和扫帚恢复平稳前后发生。仅凭时间接近，能认定原因吗？'],[1,1,'赛后记录','奇洛后来承认，斯内普一直在施反咒。维持恶咒需要持续注视目标。']],
 steps:[['沿看台还原赫敏的路线','依次轻点三个事件，重走她的路线。','发现扫帚失控|撞倒奇洛|点燃袍角','先有险情，再经过另一排座位，最后才接近教授。'],['谁在做什么？','按「恶咒 → 反咒 → 干扰两人」排列人物。','奇洛|斯内普|赫敏','被撞倒的人先失去了专注。'],['给木子的回信','挑出两条能反驳「袍子着火证明斯内普有罪」的证据。顺序不限。','奇洛也被撞倒|斯内普施反咒|斯内普不喜欢詹姆|比赛在室外', '个人好恶无法证明念的是什么咒。',2]],
 end:'同一个人可以不喜欢哈利，同时又救了他。木子把剪报上的“凶手”改成了“待核实”。读完第七卷，再想想保护背后的承诺。'},
 {title:'没有死亡的受害者',vol:'卷二 · 转角的镜子',intro:'小谷子带来几份石化记录。传说直视蛇怪会丧命，为什么这些受害者活了下来？找出每个人与那双眼睛之间隔着什么。',words:'mirror 镜子|across 穿过|different 不同的',
 clues:[[2,1,'叶尖水滴','洛丽丝夫人看见的是地面积水中的倒影。'],[3,4,'镜框背面','赫敏和佩内洛用镜子查看转角。贾斯廷则隔着差点没头的尼克看见蛇怪。'],[2,4,'损坏的相机','科林透过相机看到目标，里面的胶卷受损。']],
 steps:[['修复观察记录','按「科林 → 洛丽丝夫人 → 贾斯廷」放入对应的媒介。','相机|积水|幽灵','胶卷属于相机，倒影来自水面。'],['转角的光路','点两面镜子改变方向，让光从左边绕开遮挡，抵达右下方的观察点。','','第一面要把光转向下方，第二面再向右。'],['共同的条件','选出两组都属于间接观察的记录。','水面倒影与镜面反射|透过相机与幽灵|戴着帽子直视|从远处直接对视','判断视线是否经过了别的事物。',2]],
 end:'这些幸存者都没有直接对视。白白翻开五十年前的记录：那一次却有人死了。浴室里的证词，能否推翻日记本中的指控？'},
 {title:'重复的三个小时',vol:'卷三 · 湖岸的第二个身影',intro:'淼大爷摊开两张时间表。第一张写着“有人救了我”，另一张却写着“我在等那个人出现”。把同一晚的两种视角拼在一起。',words:'before 在之前|return 返回|remember 记得',
 clues:[[1,4,'行刑声','第一遍只听见斧响。返回过去后才知道，巴克比克已被带走，刽子手挥斧砍向了篱笆。'],[0,5,'湖边沙盘','第一次的哈利以为对岸是父亲。第二次他等不到父亲，才明白自己已经见过施咒成功的结果。'],[3,5,'塔窗记录','救出巴克比克在先，湖边施咒在后，最后才骑着它抵达关押小天狼星的塔窗。']],
 steps:[['校准第二条时间线','按回到过去后的行动顺序排列。','带走巴克比克|在湖边施咒|抵达塔窗','先要有坐骑。湖边的危险发生在抵达塔楼之前。'],['把两条时间线叠起来','分别配对第一遍的「斧响 → 银光 → 塔中囚徒获救」。','砍中篱笆|未来的自己施咒|乘巴克比克离开','声音没有告诉你斧头砍中了什么。'],['为什么敢于施咒？','选出两条能够同时成立的解释。','他曾见过成功的结果|他认出了对岸的自己|父亲赶来替他施咒|第一遍根本没有银光','那道光始终存在，改变的是对施咒人的理解。',2]],
 end:'并没有第二次失败的行刑。第一次听见的，正是第二次行动留下的声音。淼大爷把两张时间表叠在一起，墨迹严丝合缝。'}
];
const a=S.archive||{};
const ids=(arr,max)=>Array.isArray(arr)?[...new Set(arr.filter(v=>Number.isInteger(v)&&v>=0&&v<max))]:[];
const state=S.archive={seen:ids(a.seen,40),seals:ids(a.seals,4),steps:files.map((_,i)=>ids([a.steps?.[i]],4)[0]||0),read:ids(a.read,3),notes:ids(a.notes,3),active:ids([a.active],3)[0]||0};
const {seen,seals,steps,read,notes}=state;
const id=(h,j)=>10*h+j,has=([h,j])=>seen.includes(id(h,j)),count=i=>files[i].clues.filter(has).length;
const btn=(s,f,c='ink')=>b(s,f,c),row=(...s)=>'<div class="arow">'+s.join('')+'</div>';
const badge=(i)=>'<span class="seal">'+['Ⅰ','Ⅱ','Ⅲ','Ⅳ'][i]+'</span>';
const sheet=(title,html,back=desk,h=0)=>{
 panel(title,'<div class="paperbody" style="--ink:'+houses[h].color+'">'+html+'</div>','academy',back);
};
const tabs=()=>'<div class="halls">'+houses.map((h,i)=>btn('<b>'+face(h.host)+h.title+'</b><small>'+h.name+' · '+seen.filter(k=>Math.floor(k/10)===i).length+'/10</small>',()=>enter(i),'hall h'+i)).join('')+'</div>';
function desk(){
 sheet('七卷谜案','<div class="archLabel">雾铃岛档案馆　✦　已结案 '+steps.filter(n=>n===3).length+' / 3</div>'+files.map((f,i)=>btn(badge(i)+'<span><small>'+f.vol+'</small><b>'+f.title+'</b><small>证物 '+count(i)+'/3　推理 '+steps[i]+'/3</small></span><strong>'+(steps[i]===3?'重读':'调查 ›')+'</strong>',()=>book(i),'folio h'+i)).join('')+'<div class="archLabel">学院捷径　·　密印 '+seals.length+'/4</div>'+tabs()+'<p class="foot">本册开放前三卷各一案。原来的七封信和生活委托仍在手帐里。</p>',null)
}
function book(i){
 state.active=i;if(!read.includes(i))read.push(i);save();
 const f=files[i];
 sheet(f.title,'<div class="archLabel">'+f.vol+'</div><p>'+f.intro+'</p>'+vocab(i)+f.clues.map(([h,j,label,note],k)=>btn('<b>'+(has([h,j])?'✓ '+label:'0'+(k+1)+'　'+houses[h].title+' · '+houses[h].labels[j])+'</b><small>'+(has([h,j])?note:'前往调查 ›')+'</small>',()=>enter(h,j),'record')).join('')+
 (steps[i]===3?'<p class="verdict">✦ 已归档　'+f.end+'</p>':count(i)===3?btn('开始推理 · '+f.steps[steps[i]][0],()=>puzzle(i)):'<p class="foot">点未收集的记录前往房间。收齐三件证物后开始推理。</p>')+
 row(count(i)?btn('向'+witness[i][0]+'出示证物',()=>testimony(i),'pale'):'',notes.includes(i)?btn('墨迹旁注',()=>bonus(i),'pale'):'',btn('词语手册',()=>review(i),'pale'),btn('方向提示',()=>hint(i),'pale'),steps[i]===3?btn('重演谜题',()=>puzzle(i,0,true),'pale'):''),desk,i)
}
const words=i=>files[i].words.split('|').map(s=>s.split(' '));
function vocab(i){return row(...words(i).map(([en,cn])=>btn(en+' · '+cn,()=>window.readEnglish(en),'wordchip')))}
function testimony(i){
 const [name,text]=witness[i];
 sheet(name+'的补充证词',files[i].clues.filter(has).map(c=>'<p class="record">'+c[2]+' · '+c[3]+'</p>').join('')+'<p class="verdict">'+face(name)+text+'</p>'+btn('返回案卷',()=>book(i)),()=>book(i),i)
}
function bonus(i){
 const f=files[i],c=f.clues.find(c=>!has(c));
 sheet('墨迹下的旁注','<p>'+['把一切归咎于袍子，有个漏洞：在起火之前，另一个人的视线已经被打断。','把四种媒介分成两组：镜子和水会反射，相机和幽灵隔开了视线。','先把听到的声音和亲眼看到的事分开。挥斧的声音只能证明斧头落了下来。'][i]+'</p>'+row(c?btn('带我去找下一件证物',()=>enter(c[0],c[1])):'',btn('回到案卷',()=>book(i),'pale')),()=>book(i),i)
}
function hint(i){
 const f=files[i],next=f.clues.find(c=>!has(c));
 sheet('羽毛笔提示','<p>'+(next?'先去'+houses[next[0]].title+'，查看「'+houses[next[0]].labels[next[1]]+'」。':f.steps[steps[i]]?.[3]||f.end)+'</p>'+btn('回到案卷',()=>book(i)),()=>book(i),i)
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
 const f=files[i],[title,guide,items,tip,num]=f.steps[k],choices=items.split('|'),limit=num||choices.length;
 let picked=[],order=mix(choices.map((_,j)=>j)),mirrors=[false,false],feedback='';
 if(order.every((n,j)=>n===j))order.reverse();
 function verify(){
 const ok=items?picked.length===limit&&picked.every((n,j)=>num?n<num:n===j):mirrors.every(Boolean);
 if(!ok){feedback='记录还对不上。'+tip;picked=[];return draw()}
 if(!replay){steps[i]=k+1;if(k===2){const prize=['flight','lunar','hours'][i];if(!S.decor.includes(prize))S.decor.push(prize);mail('淼大爷','结案 · '+f.title,f.end);give(50)}else save()}
 if(k<2)return puzzle(i,k+1,replay);
 sheet('结案 · '+f.title,'<div class="casewin">'+badge(i)+'</div><p>'+f.end+'</p><p class="archLabel">'+(replay?'重演完成':'星币 +50　·　小屋家具「'+['飞翼奖杯','月光镜','铜沙漏'][i]+'」')+'</p>'+btn('返回档案馆',desk),desk,i)
 }
 function draw(){
 let board;
 const pairs=i===2&&k===1?['林边 · 听到斧响','湖畔 · 看见银光','塔楼 · 囚徒脱险']:i===1&&k===0?['科林','洛丽丝夫人','贾斯廷']:i===0&&k===1?['恶咒','反咒','干扰两人']:null;
 if(items)board=(pairs?'<div class="parallel"><small>第一份记录</small><small>补上另一面</small>'+pairs.map((key,j)=>'<span>'+key+'</span>'+btn(choices[picked[j]]||'＋',()=>{picked.splice(j,1);draw()},'slotcard')).join('')+'</div>':'<div class="chain">'+Array.from({length:limit},(_,j)=>btn(choices[picked[j]]||'＋',()=>{picked.splice(j,1);draw()},'slotcard')).join('')+'</div>')+row(...order.map(n=>btn(choices[n],()=>{if(!picked.includes(n)&&picked.length<limit){picked.push(n);feedback='';draw()}},picked.includes(n)?'chosen':'pale')));
 else board='<div class="beam"><svg viewBox="0 0 300 144"><rect x="143" y="9" width="20" height="83" rx="7" fill="#4b777b"/><path d="M10 32H96'+(mirrors[0]?'V112'+(mirrors[1]?'H280':'H0'):'V0')+'" fill="none" stroke="#ffd777" stroke-width="5"/><circle cx="280" cy="112" r="10" fill="'+(mirrors.every(Boolean)?'#ffdf7c':'#8fb4bd')+'"/></svg>'+mirrors.map((on,j)=>btn(on?'╲':'╱',()=>{mirrors[j]=!on;feedback='';draw()},'mirror m'+j)).join('')+'</div>';
 sheet(title,'<div class="archLabel">'+f.title+'　·　'+(k+1)+' / 3</div><p>'+guide+'</p>'+board+'<p role="status" class="foot">'+(feedback||(items?'点下方卡片放入空位，点已放置的卡片可撤回。':'金光到达圆点后再验证。'))+'</p>'+row(btn('验证推理',verify),btn('查看提示',()=>{feedback=tip;draw()},'pale'))+'<details><summary>翻阅三件证物</summary>'+f.clues.map(c=>'<p>'+c[3]+'</p>').join('')+'</details>',()=>book(i),i)
 }draw()
}
const layouts=[[4,0,3,1,8,6,10,12,14,11],[0,4,2,8,5,3,11,10,12,14],[4,1,0,8,6,3,9,14,12,11],[0,2,3,8,4,9,6,10,12,11]];
const fire='<rect x="-53" y="-90" width="106" height="90" rx="8" fill="#995239"/><rect x="-60" y="-96" width="120" height="13" rx="4" fill="#f5bc72"/><path d="M-38 0V-40A38 35 0 0 1 38-40V0" fill="#4c2b35"/><path fill="#ff993c" d="M-23-5Q-34-28-16-42L-12-29Q0-47 1-61Q39-18 20-5Z"/><path d="M-10-5Q-14-18 0-31L12-5" fill="#ffed80"/>';
const fox='<svg viewBox="0 0 80 100"><ellipse cx="40" cy="91" rx="29" ry="7" fill="#68392644"/><path d="M19 90L27 53H53L62 90Z" fill="#234967" stroke="#543832" stroke-width="3"/><path d="M10 40L9 5L30 19Q40 15 50 19L71 5L70 40Q80 63 40 70Q0 63 10 40Z" fill="#e6813c" stroke="#753c30" stroke-width="3"/><path d="M10 47Q30 44 40 54Q52 44 70 47Q66 65 40 68Q16 65 10 47" fill="#fff5da"/><path d="M26 41v4M54 41v4M38 53h4" stroke="#402d2c" stroke-width="6" stroke-linecap="round"/><path d="M23 69Q40 76 57 69" stroke="#ffd575" stroke-width="8"/></svg>';
function enter(h,focus=-1){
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
 '<div class="inspect" aria-live="polite">'+(focus>=0?'调查金色标记：'+H.labels[focus]:'点地板移动绵绵，点数字或物品名调查。集齐十条观察记录可获得 20 星币。')+'</div>'+
 '<div class="objects">'+H.labels.map((l,j)=>btn((seen.includes(id(h,j))?'✓ ':j+1+' ')+l,()=>walk(j),focus===j?'ink':'pale')).join('')+'</div>'+
 row(btn('找'+H.host,()=>chat(H.host),'pale'),btn('解密印',()=>lock(h),'pale'),btn('案卷 '+count(state.active)+'/3',()=>book(state.active)));
 sheet(H.title,html,desk,h);
 const scene=document.querySelector('.islandroom'),pawn=scene.querySelector('.walker'),info=document.querySelector('.inspect');
 const move=(x,y)=>{pawn.style.left=x+'%';pawn.style.top=y+'%'};
 scene.onclick=e=>{if(e.target.closest('button'))return;const r=scene.getBoundingClientRect(),x=(e.clientX-r.x)/r.width*100,y=(e.clientY-r.y)/r.height*100;if(Math.abs(x-50)/45+Math.abs(y-66)/28<=1)move(x,y)};
 function walk(j){
 const [x,y]=at(j);move(x/7.04+(x>352?-6:6),Math.min(93,y/4.3+6));
 const key=id(h,j),isNew=!seen.includes(key);
 if(isNew){seen.push(key);scene.querySelectorAll('.pin')[j].textContent='✓';document.querySelectorAll('.objects button')[j].textContent='✓ '+H.labels[j];const n=seen.filter(v=>Math.floor(v/10)===h).length;
 document.querySelector('.academy .archLabel').textContent=H.name+'　·　调查 '+n+'/10　·　'+(seals.includes(h)?'密印已解':'密印待解');
 if(n===10){give(20);toast('观察手册完成 · 星币 +20')}save()}
 const i=files.findIndex(f=>f.clues.some(c=>id(c[0],c[1])===key));
 info.replaceChildren();let t=document.createElement('b');t.textContent=H.labels[j]+'　';info.append(t,H.notes[j]);
 if(i>=0){state.active=i;save();const c=files[i].clues.find(c=>id(c[0],c[1])===key),a=document.createElement('button');a.className='record';a.textContent=(isNew?'新证物':'证物')+' · '+c[2]+'　'+c[3]+'　查看案卷 ›';a.onclick=()=>book(i);info.append(a)}
 const last=document.querySelector('.academy .arow button:last-child');last.textContent='案卷 '+count(state.active)+'/3';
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
return {desk,enter}
};

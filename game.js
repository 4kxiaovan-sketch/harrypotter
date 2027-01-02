// Mistbell Island — local single-player session. No server or account required.
(() => {
'use strict';
const $=q=>document.querySelector(q),UI=$('#ui'),ov=$('#overlay'),D=window.SEASON,chapters=D.chapters,main=chapters.slice(0,7),side=chapters.slice(7);
const lookup=(arr,key='id')=>Object.fromEntries(arr.map(x=>[x[key],x]));
const C=lookup(chapters),O=lookup(D.objects),Q=lookup(D.questions),V=lookup(D.vocabulary,'word'),R=D.questions.filter(q=>q.audioCue);
const names=['咕噜','木子','淼大爷','小谷子','白白'],hosts={M6:'淼大爷'},hues=['#317866','#af542c','#426aa1','#a06b2d','#27765d'];
const SHOP={apple:['苹果','apple',5],shell:['彩纹贝壳','shell',12],daisy:['雏菊','daisy',4],fish:['溪鱼','fish',14],butterfly:['蝴蝶画片','butterfly',8]};
const prizes={M1:'拆盒配对',M2:'试味小摊',M3:'失物侦探',M4:'空中邮路',M5:'花园棋局',M6:'无声小径',M7:'心愿合照',S3:'追光摄影'};
function readSave(raw){
 // Legacy cast renames must never rewrite a player's chosen name.
 const original=JSON.parse(raw);
 if(!/阿禾|泡泡|栗栗|阿焰|星羽|小邮差/.test(raw))return original;
 const data=JSON.parse(raw.replaceAll('阿禾','小谷子').replaceAll('泡泡','白白').replaceAll('栗栗','咕噜').replaceAll('阿焰','木子').replaceAll('星羽','淼大爷').replaceAll('小邮差','绵绵'))
 if(original.profile!==undefined)data.profile=original.profile;
 return data
}
// Isolate even the pagehide autosave from the player's regular islands.
const arcadePreview=new URLSearchParams(location.search).get('arcade')==='1';
const storageKey=arcadePreview?'mistbell.arcade.preview.v1':'mistbell.save.v1';
const init=()=>({version:1,position:[-.53,2.68],coins:30,inv:{},used:{},friends:{},quests:{},items:[],done:[],events:{},replay:{},words:{},mail:[],book:[],listened:{},garden:{},room:null,evening:false,sound:true,music:false,lastDay:'',welcomed:false,learned:[],visits:0,decor:[],worn:'teal',notes:{},collectCount:0,chapterActive:'',dayReview:0});
let saved=false,safeStore=true,S=init(),lastStored=null;
try{lastStored=localStorage.getItem(storageKey);if(lastStored){const v=readSave(lastStored);if(v.version===1){S=Object.assign(S,v);saved=true}}}catch(e){safeStore=false}
const tour=document.documentElement.hasAttribute('data-starbay-tour')||new URLSearchParams(location.search).get('starbay')==='tour';
const avatars=['松林','海风','花语','星夜'];
const validName=name=>typeof name==='string'&&/^[\p{L}\p{N}][\p{L}\p{N}\p{M} ·_-]{0,9}$/u.test(name);
let creating=!saved&&!arcadePreview&&!tour;
S.profile={
 name:validName(S.profile?.name)?S.profile.name:'绵绵',
 avatar:Number.isInteger(S.profile?.avatar)&&avatars[S.profile.avatar]?S.profile.avatar:0
};
// Keep character IDs stable for animation, quests, and old saves.
const personalize=text=>text.replaceAll('绵绵',S.profile.name);
let world,ctx,musicTimer,themeStep=0,cleanup=null,mode='',toastID=0,bindID=0,prevFocus;
const passage=window.islandPassage;
let arrival=null;
const esc=t=>String(t??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
// Every island writes the same save. A suspended tab must never replace a
// newer city's lots with its pre-crossing snapshot, even during pagehide.
let replacingSave=false,stale=false;
function currentSave(){
 if(replacingSave||stale)return false;
 let latest;
 try{latest=localStorage.getItem(storageKey)}catch{return true}
 if(latest===lastStored)return true;
 // An idle page can write just a new visit time when it goes into the background.
 if(latest&&lastStored&&latest.replace(/"lastVisit":\d+/, '')===lastStored.replace(/"lastVisit":\d+/, '')){
  lastStored=latest;return true
 }
 stale=true;
 const dialog=document.createElement('dialog');
 dialog.className='saveConflict';
 dialog.innerHTML='<strong>档案已更新</strong><p>另一个页面更改了存档。本页已暂停保存，请载入最新进度后继续。</p><button class="btn primary">载入最新进度</button>';
 dialog.oncancel=e=>e.preventDefault();
 dialog.querySelector('button').onclick=()=>location.reload();
 document.body.append(dialog);dialog.showModal();
 return false
}
window.addEventListener('storage',e=>{if(e.key===storageKey||e.key===null)currentSave()});
window.addEventListener('pageshow',e=>{if(e.persisted)currentSave()});
function save(){
 if(creating||!currentSave())return;
 S.lastVisit=Date.now();
 try{
  const next=JSON.stringify(S);
  localStorage.setItem(storageKey,next);lastStored=next;safeStore=true
 }catch{safeStore=false}
}
const dateKey=(d=new Date())=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
function mail(from,title,text){S.mail.unshift({from,title,text,date:dateKey(),read:false});S.mail=S.mail.slice(0,80)}
function newDay(){
 if(S.lastDay!==dateKey()){
   S.lastDay=dateKey();S.visits++;S.dayReview=0;S.notes={};
   if(S.visits>1){S.coins+=10;mail('咕噜','又见面啦','新的一天，送你 10 枚星币。今天想先去桥边钓鱼，还是去找朋友？')}
   else mail('咕噜','欢迎来雾铃岛','给见习邮差绵绵\n\n我在邮局门前等你。今天有五张请柬，可是只有四个学院。我已经把能找到的线索放在第一封信里了。\n\n走累了就去小屋看看吧！\n咕噜')
   save();
 }
}
const previousVisit=S.lastVisit;
newDay();
function toast(msg){const t=$('#toast');t.textContent=personalize(String(msg));t.hidden=false;clearTimeout(toastID);toastID=setTimeout(()=>t.hidden=true,2450)}
function makeCtx(){if(!ctx)try{ctx=new (window.AudioContext||window.webkitAudioContext)()}catch{}if(ctx?.state==='suspended')ctx.resume().catch(()=>{});return ctx}
function sound(freq,time=.09,volume=.05,delay=0,type='sine'){
 if(!ctx||ctx.state!=='running')return;
 const now=ctx.currentTime+delay,osc=ctx.createOscillator(),gain=ctx.createGain();osc.type=type;osc.frequency.value=freq;
 gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(volume,now+.014);gain.gain.exponentialRampToValueAtTime(.0001,now+time);
 osc.connect(gain);gain.connect(ctx.destination);osc.start(now);osc.stop(now+time+.03)
}
function sfx(type='tap'){
 if(!S.sound)return;
 makeCtx();
 if(type==='rail'){sound(234,.07,.05,0,'triangle');sound(174,.062,.04,.049,'triangle');return}
 if(type==='bell'){sound(1040,.58,.035);sound(2083,.34,.014);return}
 if(type==='crystal'){sound(1210,.34,.042);sound(1818,.29,.017,.03);return}
 if(type==='pages'){sound(427,.13,.034,0,'triangle');sound(864,.2,.031,.045);return}
 if(type==='shutter'){let soundKey=S.events['S1-3']?.choice;let chord=soundKey==='小鸟叫'?[1410,1790,1570]:soundKey==='汽笛声'?[393,523,392]:[880,1108,1320];chord.forEach((f,i)=>sound(f,.23,.052,i*.075));return}
 ({tap:[659],good:[523,784],win:[523,659,784,1047],bad:[370,294],fish:[880,1175,1175] }[type]||[530]).forEach((n,i)=>sound(n,type==='tap'?.12:.32,.052,.094*i));
}
function tune(){clearInterval(musicTimer);if(S.music){
 const scale=[0,4,7,9,12,16,14,12,7,4,null,2,0,7,9,null,5,9,12,17,16,12,9,5,4,7,14,12,11,7,2,null];
 musicTimer=setInterval(()=>{if(!S.music||document.hidden||mode==='talk')return;const a=scale[themeStep%scale.length];if(a!=null)sound(261.63*2**(a/12),1.05,.023);if(themeStep%4===0)sound([130.8,110,87.31,98][Math.floor(themeStep/8)%4],1.92,.026,0,'triangle');themeStep++},395)
}}
const speak=t=>{if(t&&!readEnglish(t))toast('可以看英文原句跟读。')};
document.addEventListener('pointerdown',()=>{makeCtx()},{once:true});document.addEventListener('keydown',()=>{makeCtx()},{once:true});tune();
function face(name){return wardrobe.face(name)}
const stamp=i=>'<span class="stamp st'+i+'" style="--px:'+(i%4*100/3)+'%;--py:'+(i<4?'0':'84')+'%"></span>';
const itemArt=o=>'<span class="item-art">'+itemIcon(o.id)+'</span>';
const actions=new Map();
function b(label,fn,cls='btn',attr=''){const k=++bindID;actions.set(String(k),fn);return '<button type="button" class="'+cls+'" data-fn="'+k+'" '+attr+'>'+label+'</button>'}
function wire(){
 for(let e of ov.querySelectorAll('[data-fn]')){const fn=actions.get(e.dataset.fn);if(fn)e.onclick=ev=>{ev.preventDefault();if(!e.isConnected)return;sfx('tap');fn(ev,e)}}
 actions.clear();
}
function dispose(){if(cleanup){const f=cleanup;cleanup=null;f()}stopEnglish();world?.cancel()}
function open(html,kind){
 wilds.dismiss();
 $('#toast').hidden=true;dispose();if(ov.hidden)prevFocus=document.activeElement;
 mode=kind;ov.className=kind;ov.innerHTML=kind==='chart'||kind==='profile'?html:personalize(html);ov.hidden=false;UI.inert=true;document.body.dataset.mode=kind;
 wire();ov.scrollTop=0;const d=ov.querySelector('[role=dialog]');d?.focus({preventScroll:true});
}
function close(){
 if(mode==='chart')return;
 if(mode==='profile'){if(!creating)$('#cancelMayor').click();return}
 if(mode==='warm'||(mode==='city'&&city))return chart();
 closePanel()
}
function closePanel(){
 dispose();ov.hidden=true;ov.replaceChildren();mode='';UI.inert=false;delete document.body.dataset.mode;
 if(prevFocus&&prevFocus!==document.body&&prevFocus!==ov&&prevFocus.isConnected)prevFocus.blur?.();sync();world?.refresh();save()
}
const closeB=(fn=close)=>b(icon('close'),fn,'xbtn','aria-label="关闭"');
function panel(title,html,variant='',back=null){
 open('<section class="panel '+variant+'" role="dialog" aria-modal="true" aria-label="'+esc(title)+'" tabindex="-1"><header>'+(back?b(icon('arrow'),back,'xbtn back','aria-label="返回"'):'')+'<h2>'+title+'</h2>'+closeB()+'</header><div class="content">'+html+'</div></section>','sheet');
}
// Letterhead for Mistbell story conversations.
function letterhead(who,portrait,caption,closeButton){
 return '<header class="postHead"><span class="postPortrait">'+portrait+'</span>'+
  '<div class="postIdentity"><h2>'+esc(who)+'</h2>'+(caption?'<div class="eyebrow">'+caption+'</div>':'')+'</div>'+
  '<span class="postMark" aria-hidden="true">'+icon('mail')+'</span>'+closeButton+'</header>'
}
function talk(who,body,choices='',overline='',sideButtons=''){
 const i=names.indexOf(who);
 open('<section class="talkbox postDialogue" role="dialog" aria-modal="true" aria-label="'+esc(who)+'的对话" tabindex="-1" style="--villager:'+(hues[i]||'#367767')+'">'+
  letterhead(who,face(who),overline,closeB())+
  '<div class="postBody"><div class="speech"><div class="lines">'+body+'</div></div>'+
  '<div class="choices">'+choices+'</div>'+(sideButtons?'<div class="hints">'+sideButtons+'</div>':'')+'</div></section>','talk');
 const answers=ov.querySelectorAll('.choices .answer');
 answers.forEach((el,n)=>{
  el.setAttribute('aria-keyshortcuts',String(n+1));
  el.insertAdjacentHTML('afterbegin','<span class="replyKey" aria-hidden="true">'+(n+1)+'</span>')
 });
 if([...answers].some(el=>el.textContent.length>9))ov.querySelector('.choices').classList.add('longReplies')
}
const cont=(label,fn)=>b(label+icon('arrow'),fn,'btn primary');
function toggleSound(){S.sound=!S.sound;sync();sfx();save();toast(S.sound?'岛上音效已打开':'已关音效，仍可点英文听读')}
function toggleTime(){S.evening=!S.evening;world.refresh();sync();sfx('good');save();toast(S.evening?'切换到黄昏时光':'切换到白天时光')}
function clock(){
 let d=new Date();$('#clock').title='见习邮差 · '+S.profile.name;$('#date').textContent=(d.getMonth()+1)+'月'+d.getDate()+'日  周'+'日一二三四五六'[d.getDay()];
 $('#hour').textContent=[d.getHours(),d.getMinutes()].map(x=>String(x).padStart(2,'0')).join(':');
}
function current(){return main.find(c=>!S.done.includes(c.id))}
function quest(){let c=C[S.chapterActive];return c&&!S.done.includes(c.id)?c:current()}
function chief(c){return hosts[c?.id]||c?.host||'咕噜'}
function questHost(c){
 let p=S.quests[c?.id];if(c?.id==='M6'&&p?.stage==='questions'&&p.n>=2&&p.n<=3){if(p.order==='garden')return p.n===2?'小谷子':'白白';return p.n===2?'白白':'小谷子'}
 return chief(c)
}
function target(){return quest()?questHost(quest()):'post'}
function sync(){
 clock();$('#weather').innerHTML=icon(S.evening?'moon':'sun');$('#sound').innerHTML=icon(S.sound?'audio':'mute');$('#prefs').innerHTML=icon('gear');
 $('#money').innerHTML=icon('coin')+'<b>'+S.coins+'</b><span>+</span>';
 journey.hud();wilds.sync();wardrobe.sync();guard.refresh();
 $('#dock').innerHTML=[['book','手帐','journal'],['bag','背包','bag'],['home','小屋','room']].map(([k,l,id])=>'<button id="'+id+'" aria-label="'+l+'"><span>'+icon(k)+'</span><b>'+l+'</b></button>').join('');
 $('#journal').onclick=()=>journal();$('#bag').onclick=()=>bag();$('#room').onclick=room;

 const boarding=UI.classList.contains('boarding');
 $('#navmap span').textContent=boarding?'航线图':'地图';
 $('#navmap').setAttribute('aria-label',boarding?'返回海岛航线':'打开地图');
}
function goto(id){close();if(id==='shell1'&&S.used[id]>Date.now())id=[...world.things.values()].find(a=>a.kind==='shell'&&!(S.used[a.id]>Date.now()))?.id||id;if(!world.go(id))toast('这个地点现在休息中。')}
function lead(){if(quest())goto(target());else inbox()}
$('#questPin').onclick=()=>journey.follow();$('#sound').onclick=toggleSound;$('#clock').onclick=toggleTime;$('#prefs').onclick=()=>settings();$('#money').onclick=()=>market();$('#navmap').onclick=()=>UI.classList.contains('boarding')?chart():map();$('#act').onclick=()=>world.action();
function miniature(pl){
 const c=$('#mini'),g=c.getContext('2d');g.clearRect(0,0,320,280);g.save();g.translate(160,138);g.scale(6.42,6.42);
 g.fillStyle='#66c5bd';g.fillRect(-30,-28,60,56);
 function ground(w,h,color,r){g.beginPath();g.roundRect(-w,-h,w*2,h*2,r);g.fillStyle=color;g.fill()}
 ground(22.3,18.5,'#d0f1d8',10);ground(21.8,18,'#ffdfa2',10);ground(20.4,16.6,'#93c772',9);
 function line(a,b,w,c){g.beginPath();a.forEach((x,i)=>g.lineTo(x,b[i]));g.lineWidth=w;g.lineCap='round';g.strokeStyle=c;g.stroke()}
 line([6.4,7.8,6,7.7,6,7.7],[-18,-12,-6,1,10,18],2.75,'#64c3b7');
 line([-16,-6,0,13],[-10,1.7,1.7,1.7],1.65,'#f7d493'); line([-13,-6,-1,5,13],[9,1.7,2,-8.75,-9],1.65,'#f7d493');line([-.5,-1,6,13],[14,1.5,10.5,10.5],1.55,'#f7d493');
 for(let [x,z,h] of [[-1,-3,'#e86943'],[-11,-1,'#229776'],[-13,-11,'#cf5944'],[12,-11,'#5c86b8'],[-13,8,'#ecac43'],[13,8,'#298d66'],[0,13,'#be7354']]){
  g.fillStyle='#fff6ce';g.fillRect(x-1.48,z-.65,2.96,2.3);g.fillStyle=h;g.beginPath();g.moveTo(x-2,z-.2);g.lineTo(x,z-2);g.lineTo(x+2,z-.2);g.fill()
 }
 if(S.journey.intro===7){wilds.drawMap(g);guard.map(g)}
 g.beginPath();g.arc(pl.x,pl.z,1.37,0,Math.PI*2);g.fillStyle='#ee6746';g.fill();g.lineWidth=.69;g.strokeStyle='#fff';g.stroke();g.restore();
}
let lastBar='',lastMini='',lastZone='',lastPin='';
function hud(o){
 let a=o.near,code=(o.auto?'a':o.moving?'m':'')+'-'+(a?.id||'')+S.welcomed+'-'+S.journey.intro;
 if(code!==lastBar){lastBar=code;const btn=$('#act');
  const intro=S.journey.intro;
  const guided=(
    (intro<=3&&['train','arrival'].includes(a?.id))||
    (intro>=3&&intro<7&&['咕噜','post'].includes(a?.id))
  );
  btn.hidden=!a||o.auto||guided;
  btn.innerHTML=a?icon(a.npc?'chat':a.kind==='fish'?'rod':a.building?'home':'leaf')+'<strong>'+(a.npc?'和'+a.name+'说话':a.verb)+'</strong><kbd>E</kbd>':'';
  $('#guidance').textContent=o.auto?'正在带路 · 点地面可以停下':o.moving?'':innerWidth<700?'点想去的地方，或拖动行走':'点击地面走动　·　方向键 / WASD 移动';
 }
 const tag=$('#questPin'),p=o.screen;
 if(!p)tag.hidden=true;
 if(p){let l=innerWidth,h=innerHeight;const vis=p.x>17&&p.x<l-17&&p.y>65&&p.y<h-12;tag.hidden=!vis||o.auto;
   if(vis){let str='translate('+Math.round(p.x)+'px,'+Math.round(p.y-8)+'px)';if(lastPin!==str)tag.style.transform=lastPin=str}}
 if(S.journey.intro<7)journey.coach(o);
 if(lastZone!==o.zone){lastZone=o.zone;$('#zone').textContent=S.profile.name+' · '+o.zone}
 let k=Math.round(o.player.x*3)+','+Math.round(o.player.z*3)+','+wilds.mapKey()+','+S.guard.wins+','+S.guard.skipped;if(k!==lastMini){miniature(o.player);lastMini=k}
}
function popText(msg){toast(msg);sync();save();world?.refresh()}
function friendship(who,n=1){S.friends[who]=(S.friends[who]||0)+n}
function got(what,n=1){S.inv[what]=(S.inv[what]||0)+n;if(!S.book.includes(what))S.book.push(what);S.collectCount+=n}
function harvestFX(a){
 const src=world.screen(a.x,a.kind==='apple'?2.28:.67,a.z),dest=world.screen(world.position.x,1.75,world.position.z);
 const burst=document.createElement('div');burst.className='pickup';burst.innerHTML=icon(a.kind)+'<b>+'+(a.kind==='apple'?2:1)+'</b>';document.body.append(burst);
 const at=(x,y,k)=>'translate('+x+'px,'+y+'px) scale('+k+')';
 const motion=burst.animate([{transform:at(src.x,src.y,.3),opacity:0},{transform:at((src.x+dest.x)*.5,Math.min(src.y,dest.y)-38,1.17),opacity:1,offset:.38},{transform:at(dest.x,dest.y,1),opacity:1,offset:.82},{transform:at(dest.x,dest.y-21,.9),opacity:0}],{duration:900,easing:'ease-out'});motion.onfinish=()=>burst.remove()
}
function doPickup(a){
 if(S.used[a.id]>Date.now())return;
 S.used[a.id]=Date.now()+(a.kind==='apple'?75000:a.kind==='butterfly'?45000:60000);
 harvestFX(a);const n=a.kind==='apple'?2:1;got(a.kind,n);sfx('good');popText(({apple:'苹果摇下来了',daisy:'摘到一朵雏菊',shell:'找到彩纹贝壳',butterfly:'画下一只小蝴蝶'})[a.kind]+'   +'+n+'　·　'+SHOP[a.kind][1]);
}
function interact(a){
 if(a.kind==='shadow')return guard.encounter(a.index);
 if(a.kind==='wild')return wilds.interact(a);
 if(journey.intercept(a))return;
 if(a.id==='chess')return activity('M5');
 if(a.id==='stall')return activity('M2');
 if(a.id==='picnic')return talk('小谷子','值班的朋友收到了点心，大家都到齐了。一起在这里听听老朋友的声音吧。',cont('听语音明信片',()=>journal(3))+b('再坐一会儿',close),'小岛野餐');
 if(a.id==='frame')return panel('灯会纪念合照',photoHTML());
 if(a.id==='display')return talk('淼大爷','这张画片我认得！翻到背面去看看，能找到最初的线索。',cont('再玩画片配对',()=>activity('M1'))+b('收好',close),'画片小展览');
 if(mode)return;
 if(a.npc)return chat(a.name);
 if(a.kind==='plot')return garden(a);
 if(a.kind==='fish')return fishing();
 if(a.kind)return doPickup(a);
 if(a.id==='home')return room();
 if(a.id==='post')return inbox();
 if(a.id==='train')return market();
 if(a.host){const h=names.indexOf(a.host)-1;if(!journey.explore(h))academy.enter(h)}
}
function chat(name){
 if(name==='斯内普')return wardrobe.nameCard(name);
 const active=quest(),line=main.find(c=>!S.done.includes(c.id)),available=[...main,...side].filter(c=>!S.done.includes(c.id)&&(!c.afterChapter||S.done.includes(c.afterChapter))&&(c.id[0]==='S'||c===line)&&questHost(c)===name);
 const hello={咕噜:'绵绵，你来得正好！我把今天的信都按颜色排好了。',木子:'刚才我从风车顶飞过。那儿能看见整座小岛！',淼大爷:'我正给星星画地图。要把你的家也标上去吗？',小谷子:'温室旁的花圃有空位，来种一朵自己的花吧。',白白:'嘘，听到了吗？有条小鱼在桥下打了一个喷嚏。'};
 if(active&&available.includes(active))available.splice(0,0,...available.splice(available.indexOf(active),1));
 const greetings=S.notes['gift'+name]?'你送来的'+S.notes['gift'+name]+'还在我家里呢。今天也一起散步吧！':hello[name];
 let actions=(S.journey.legacy||S.journey.finished===7?academy.inquiry(name):b('调查第一卷',journey.starsPage))+available.map(c=>cont((S.quests[c.id]?'继续':'聊聊')+'《'+c.name+'》',()=>launch(c.id))).join('');
 const casual=()=>{if(!S.notes[name]){S.notes[name]=true;friendship(name);save()}
 const clues={咕噜:'我最喜欢拆信时纸张沙沙的声音。我也很想收到一封写给自己的信。',木子:'你摇过那几棵红苹果树吗？拿到车站的摊位就能换星币。',淼大爷:'地图上有通往四座学院的小路。点一位伙伴的名字，绵绵就能自己找到路。',小谷子:'花圃就在暖阳花园北边。播种、浇水，等一会儿就开花啦。',白白:'沿着小溪找画着鱼的木牌，等浮标下沉的时候再收竿。'};
 talk(name,clues[name],cont('回头见',close),icon('heart')+' 友好度 '+(S.friends[name]||0))};
 if(name==='木子'&&S.journey.intro===7)actions+=b('魔法战斗训练',()=>guard.hub());
 if(name!=='咕噜')actions+=b('进学院调查',()=>academy.enter(names.indexOf(name)-1));
 actions+=b('纪念装与委托',()=>wardrobe.nameCard(name))+b('随便聊聊',casual)+b('送个礼物',()=>gifts(name));
 if(name==='小谷子')actions+=b('去花圃',()=>goto('plot1'));if(name==='白白')actions+=b('去钓鱼',()=>goto('fish0'));if(name==='咕噜')actions+=b('看看来信',inbox);
 if(name==='咕噜'&&!S.welcomed){S.welcomed=true;save()}
 talk(name,greetings,actions,icon('heart')+' 友好度 '+(S.friends[name]||0));
}
function launch(id){
 const c=C[id];if(!c||S.done.includes(id))return journal();
 S.chapterActive=id;if(!S.quests[id])S.quests[id]={n:0,stage:'intro',tried:0,helped:false};save();sync();advance(c)
}
function clue(c,next){
 const r=c.reading;
 talk(chief(c),'<b class="story-title">'+esc(r.title)+'</b>'+esc(r.text),cont('读懂了',next),'《魔法石》'+r.bookChapters+' · 故事书签')
}
function advance(c){
 const p=S.quests[c.id];if(!p)return;
 const name=chief(c),id=c.id;
 if(p.stage==='intro')return talk(name,esc(c.kickoff)+'<br>'+esc(c.reading.prompt),cont('听听这个故事',()=>clue(c,()=>{p.stage='questions';save();advance(c)}))+b('我知道，直接聊',()=>{p.stage='questions';save();advance(c)}),c.name+' · '+c.location);
 if(p.stage==='reward')return reward(c);
 if(p.stage==='play')return activity(id,true);
 if(p.stage==='order')return talk('淼大爷','做花灯需要灯芯和灯罩。我们先去哪里？',b('湖湾找白白',()=>routeM6('lake'))+b('花园找小谷子',()=>routeM6('garden')),'花灯彩排');
 function routeM6(order){p.order=order;p.stage='questions';save();goto(questHost(c))}
 if(p.stage==='end'||p.n>=c.questionIds.length)return complete(c);
 let ix=p.n;
 if(c.id==='M6'&&p.order==='garden'&&(ix===2||ix===3))ix=5-ix;
 const q=Q[c.questionIds[ix]];
 ask(c,q,p);
}
function labelled(t){return esc(t).replace(/([A-Za-z][A-Za-z0-9’' ,.!?–-]*)/g,'<strong lang="en">$1</strong>')}
function speakB(text){return b(icon('audio')+'听英文',()=>speak(text),'text-btn')}
function ask(c,q,p){
 let who=q.host==='四院伙伴'?'四院伙伴':q.host;
 let english=q.prompt.match(/[“"]([A-Za-z][A-Za-z0-9’' ,.!?–-]*)[”"]/)?.[1]||V[q.word]?.challenge;
 const choose=(value,assisted=false)=>{
   if(!q.freeChoice&&value!==q.answer){
    p.tried++;p.helped=true;save();sfx('bad');return ask(c,q,p)
   }
   if(q.freeChoice)S.events[q.id]={choice:value,effect:q.choiceEffects[value]};
   if(q.word){let v=S.words[q.word]||={seen:0,independent:0,first:Date.now()};v.seen++;if(!p.helped&&!assisted&&!q.freeChoice)v.independent++}
   p.n++;p.tried=0;p.helped=false;
   if(q.awardAfter){if(!S.items.includes(q.awardAfter))S.items.push(q.awardAfter);p.stage='reward'}
   else if(p.n>=c.questionIds.length)p.stage='end';
   save();sfx('good');sync();
   if(q.awardAfter)return reward(c);
   const transfer=c.id==='M6'&&p.n===3;
   let feedback=q.freeChoice?q.choiceEffects[value]:q.outcome;
   if(q.freeChoice&&q.id==='M1-5')feedback+=' 两道长印会是谁留下的呢？';
   talk(who,esc(feedback),cont(transfer?'去找'+questHost(c):p.stage==='end'?'收好这封信':'接着聊',()=>transfer?goto(questHost(c)):advance(c)),q.freeChoice?'你的决定':(q.word?q.word+' · '+V[q.word].meaning:'发现了一条线索'));
 };
 const choices=q.options.map((v,i)=>b(esc(v),()=>choose(v),'btn answer','data-option="'+i+'"')).join('');
 const help=()=>{p.helped=true;save();if(!q.word)return clue(c,()=>ask(c,q,p));
 const w=V[q.word];talk(who,'<b class="story-title">'+w.word+' · '+w.meaning+'</b>'+labelled(w.starter)+'<br>'+esc(q.hint),speakB(w.word)+cont('再试一次',()=>ask(c,q,p)),'小提示')};
 const side=(english?speakB(english):'')+b(icon('book')+(q.word?'看看词义':'回看故事'),help,'text-btn')+(p.tried>=2?b(icon('star')+'请伙伴示范',()=>choose(q.answer,true),'text-btn'):'');
 const replay=q.id==='M6-5'&&S.events['M3-5']?'<div class="nudge">'+esc(S.events['M3-5'].effect)+'</div>':'';
 const hint=p.tried?'<div class="nudge">'+esc(q.hint)+'</div>':'';
 talk(who,replay+labelled(q.prompt)+hint,choices,c.name+'　·　'+(q.freeChoice?'随你挑选':q.stage),side)
}
const startLines={M1:'先拆一盒，在岛上图案中找出三对相同的画片。',M2:'摇出一颗糖，看看试吃者的反应，再帮朋友选喜欢的味道。',M3:'先在花园用花匠的钥匙练习，再回来找白白的信箱钥匙。',M4:'先从空中飞一趟练习邮路，再帮木子送彩带。',M5:'先试走两局，挑一处临时棋位。稍后再决定棋桌长久摆在哪里。',M6:'先在小地图上排练一次，记住怎样绕开铃铛，之后再去湖湾和花园。',M7:'先排一排心愿合照里大家的位置，再用车票邀请咕噜出发。',S3:'试着让金色飞贼和风车同框。可以暂停，再一点一点移动镜头。'};
function reward(c){
 const obj=O[c.award.itemId],p=S.quests[c.id];
 const next=()=>{p.stage='play';save();advance(c)};
 panel('解锁了新道具','<div class="win">'+itemArt(obj)+'<h3>'+obj.cn+'</h3>'+b(icon('audio')+obj.en,()=>speak(obj.en),'text-btn en-btn')+'<p>'+esc(obj.ability)+'</p><p class="game-tip">'+startLines[c.id]+'</p><div class="small">《魔法石》'+obj.bookChapters+'　·　'+obj.mode+'</div><div class="row">'+cont('去玩'+prizes[c.id],next)+b('先放进图鉴',close)+'</div></div>','reward')
}
function activity(id,story=false){
 const c=C[id],obj=O[c.award.itemId];if(!S.items.includes(obj.id))return;
 panel(prizes[id],'<div id="activity"></div>','playpanel');
 let finished=false;const fn=['M1','M3','M4'].includes(id)?window.playActivity:window.playExtra;
 cleanup=fn($('#activity'),id,{speak,sfx,face,choice:S.events['S2-3']?.choice,finish:(msg,extra)=>{
  if(finished)return;finished=true;S.replay[id]=(S.replay[id]||0)+1;if(extra)S.events['game'+id]=extra;
  S.coins+=5;const p=S.quests[id],advanceStory=story&&p&&['reward','play'].includes(p.stage);
  if(advanceStory)p.stage=id==='M6'?'order':'questions';
  save();sfx('win');sync();
  panel('做到了！','<div class="win">'+icon('star')+'<h3>'+esc(prizes[id])+'</h3><p>'+esc(msg)+'</p><strong>获得 5 枚星币</strong><div class="row">'+(advanceStory?cont('继续故事',()=>advance(c)):cont('回到小岛',close))+b('再玩一次',()=>activity(id,advanceStory))+'</div></div>','reward');
 }})
}
function complete(c){
 if(!S.done.includes(c.id)){
  S.done.push(c.id);S.chapterActive='';S.coins+=c.track==='主线'?20:12;friendship(chief(c),2);
  const ev=S.events[c.id+'-5']||S.events[c.id+'-3'];mail(chief(c),c.name+' · 纪念信',c.outcome+(ev?.effect?'\n\n'+ev.effect:''));
  if(c.id==='M1'&&ev?.choice==='寄给淼大爷')mail('淼大爷','给你的观星塔速写','谢谢你的画片。蓝色穹顶下面，我画了一只戴邮差帽的小狐狸。');
  if(c.id==='M1'&&ev?.choice==='寄给小谷子')mail('小谷子','画片有了新家','它现在就在温室的窗台上。等下一朵花开，我也要画下来寄给你。');
  if(c.id==='M4'&&ev?.effect)mail('木子',ev.effect.replace('收到','').replace('。',''),'我把你选的回程拍下来了。'+ev.choice+'，原来从天上看小岛这么美！');
  if(c.id==='M7'){mail('咕噜','给我最亲爱的绵绵','你把一封没有署名的请柬送到了我的手里。谢谢你让我也能站进照片。以后，每当你回到岛上，邮局的灯都会为你亮着。');S.evening=true}
  save();sync();sfx('win');
 }
 const next=current(),final=c.id==='M7';
 const photo=final?photoHTML():'';
 panel(final?'第五张请柬，终于送到了':'委托完成','<div class="win">'+(photo||stamp(c.id[0]==='M'?+c.id[1]:6))+'<h3>'+esc(c.name)+'</h3><p>'+esc(c.outcome)+'</p><strong>星币 +'+(c.id[0]==='M'?20:12)+'　·　'+chief(c)+' 友好度 +2</strong><div class="row">'+(next?cont('去找'+questHost(next),()=>goto(questHost(next))):cont('读咕噜的回信',inbox))+b('自由逛逛',close)+'</div></div>','reward')
}
function photoHTML(){
 const pic=S.events.gameM7;if(!pic)return '';
 return '<div class="photo"><div>'+pic.order.map(n=>'<span>'+face(n)+'</span>').join('')+'</div><small>雾铃岛 · '+esc(pic.background)+'</small></div>'
}


// Keep one decoded image per session. The inline map works even without a network.
let mapImage;
function prepareMap(){
 if(mapImage)return mapImage;
 const image=mapImage=new Image();
 image.decoding='async';
 image.alt='四学院、中央邮局和南岸车站';
 image.onload=async()=>{
  try{await image.decode()}catch{if(!image.naturalWidth)return}
  image.classList.add('ready');
 };
 image.onerror=()=>{if(mapImage===image)mapImage=null};
 image.src=matchMedia('(max-width: 760px), (pointer: coarse)').matches?'assets/island-mobile.webp':'assets/island.webp';
 return image;
}
const mapSketch='<svg class="mapSketch" viewBox="0 0 450 300" aria-hidden="true">'+
 '<rect width="450" height="300" fill="#71cacf"/><path d="M41 99Q21 27 121 21L299 15Q441 10 418 115Q455 226 382 261L266 267Q231 314 166 268Q16 289 23 186Z" fill="#a6cc78" stroke="#ffe1a3" stroke-width="12"/>'+
 '<path d="M280 12Q240 61 291 135T271 273" fill="none" stroke="#71cacf" stroke-width="20"/>'+
 '<path d="M100 87L225 165 333 87M95 219L225 165 360 219M225 165V270" fill="none" stroke="#ffe6ae" stroke-width="12"/>'+
 [[100,87],[333,87],[95,219],[360,219],[225,165],[225,255]].map(([x,y],i)=>'<g transform="translate('+x+' '+y+')"><path d="M-20-6V-32H20V-6" fill="#fff0ce"/><path d="M-28-29L0-50 28-29Z" fill="'+['#b55e44','#4978a0','#d29228','#327763','#b95138','#675760'][i]+'"/></g>').join('')+'</svg>';
// No city requests on initial island load. Concurrent taps share one download.
let city=null,crossing=0,homeStarted=false;
function portrait(i){
 return '<span aria-hidden="true" class="mayorArt" style="--portrait:'+i*100/3+'%"></span>'
}
function chart(){
 const edit=b(portrait(S.profile.avatar)+'<span><small>'+esc(S.profile.name)+'市长</small>修改形象</span>',()=>editMayor(),'mayorBadge','aria-label="修改形象和市长名字"');
 open(window.islandChart(S.lastIsland,b,enterMist,sailCity,icon,sailWarm)+edit,'chart')
}
function editMayor(back=chart){
 const options=avatars.map((label,i)=>'<label><input type="radio" name="avatar" value="'+i+'" '+(S.profile.avatar===i?'checked':'')+'><span>'+portrait(i)+label+'</span></label>').join('');
 open('<form id="mayorForm" role="dialog" tabindex="-1" aria-labelledby="mayorTitle">'+
  '<header><small>✦　海岛居民登记处　✦</small><h1 id="mayorTitle">'+(creating?'欢迎，新市长！':'我的市长档案')+'</h1></header>'+
  '<fieldset><legend>选择你的形象</legend><div>'+options+'</div></fieldset>'+
  '<label for="mayorName">市长名字</label><input id="mayorName" name="mayorName" autocomplete="off" maxlength="10" value="'+esc(S.profile.name)+'" aria-describedby="mayorHint">'+
  '<small id="mayorHint" role="status">最多 10 个字，可在航线图上修改。</small>'+
  '<div class="mayorActions">'+(creating?'':b('取消',back,'btn','id="cancelMayor"'))+'<button class="btn primary" type="submit">'+(creating?'创建档案，出发！':'保存修改')+'</button></div>'+
  '<small class="mayorStorage">进度自动保存在当前浏览器中</small></form>','profile');
 const input=$('#mayorName'),form=$('#mayorForm');
 input.onfocus=()=>input.select();
 input.oninput=()=>{
  input.removeAttribute('aria-invalid');
  $('#mayorHint').textContent='最多 10 个字，可在航线图上修改。'
 };
 form.onsubmit=e=>{
  e.preventDefault();
  const name=input.value.trim();
  if(!validName(name)){
   $('#mayorHint').textContent='请以文字或数字开头，可用空格、·、- 和 _。';
   input.setAttribute('aria-invalid','true');input.focus();return
  }
  S.profile={name,avatar:Number(form.elements.avatar.value)};
  creating=false;lastZone='';save();sync();world?.refresh();back();
  if(!safeStore)toast('浏览器无法保存档案，本次进度仅在当前页面有效。')
 }
}
let warm=null;
async function sailWarm(){
 if(passage.active)return;
 passage.begin('驶向暖灯岛','准备街区和居民…');
 if(!await prepareScene(true))return;
 open(window.WarmIsland.html,'warm');
 warm=window.WarmIsland.start({S,save,sfx,chart,wardrobe,editMayor:()=>editMayor(sailWarm)});
 cleanup=()=>{warm.dispose();warm=null};
 S.lastIsland='warm';save();passage.finish()
}
async function enterMist(){
 if(passage.active)return;
 passage.begin('驶向雾铃岛','沿着航线前往邮局…');
 if(!world){
  if(!await prepareScene())return;
  try{world=createHome()}catch(err){return sceneError(err)}
 }
 closePanel();arrival='home';passage.update(85,'回到邮局广场…')
}
const cityFiles=['city.css','city-civic.css','city-dispatch.css','city-rules.js','city-civic-art.js','city-civic-people.js','city-civic-icons.js','city-civic.js','city-dispatch.js','city-safety.js','city-people.js','city-weather.js','city-light.js','city-rooms.js','city-streets.js','city-harbor.js','city-wonders.js','city-view.js','city-play.js','city-life.js','city-calendar.js','city-puzzles.js','city-railway.js','city-arcade-art.js','city-arcade.js','city-voyage.js','city.js'];
const bayAssets=new Map();
function loadBay(file){
 if(!bayAssets.has(file))bayAssets.set(file,new Promise((resolve,reject)=>{
  const css=file.endsWith('.css'),el=document.createElement(css?'link':'script');
  const url=file+'?v=47';
  if(css){el.rel='stylesheet';el.href=url}else el.src=url;
  const timer=setTimeout(()=>el.onerror?.(),25000);
  function settle(){clearTimeout(timer);el.onload=el.onerror=null}
  el.onload=()=>{settle();resolve()};
  el.onerror=()=>{settle();bayAssets.delete(file);el.remove();reject(new Error(file))};
  document.head.append(el)
 }));
 return bayAssets.get(file)
}
function mountStarbay(options){
 open(window.startStarbay.html(),'city');
 city=window.startStarbay({S,save,sfx,close,toast,icon,courierLook:wardrobe.modelLook('咕噜'),mount:switchStarbay,arcadePreview,...options});
 cleanup=()=>{city.dispose();city=null}
}
async function switchStarbay(options){
 if(!options.showcase)return mountStarbay(options);
 const trip=++crossing;ov.inert=true;
 passage.begin('参观潮汐港','铺设示范城街道…',backToMap);
 try{
  passage.update(36,'布置街区和游乐设施…');await passage.paint();
  if(trip!==crossing)return;
  mountStarbay(options);arrival='city';passage.update(90,'迎接街坊…')
 }catch(err){console.error(err);if(trip===crossing)missedBoat()}
}
function backToMap(){
 crossing++;arrival=null;passage.hide();ov.inert=false;chart()
}
function missedBoat(){
 arrival=null;crossing++;
 passage.fail('星湾岛未能载入。',()=>{backToMap();sailCity()},backToMap)
}
async function sailCity(preview=false){
 const trigger=$('#sailCity');if(!trigger||trigger.disabled)return;
 const trip=++crossing;trigger.disabled=true;ov.inert=true;
 passage.begin('驶向星湾岛','邮船准备出发…',backToMap);
 try{
  const models=window.loadIslandModels();
  let count=0;
  if(!window.startStarbay||bayAssets.size){
   await Promise.all(cityFiles.map(async file=>{
    await loadBay(file);
    if(trip===crossing)passage.update(68*++count/cityFiles.length,'装载城市资源 · '+count+' / '+cityFiles.length)
   }))
  }
  if(trip!==crossing)return;
  passage.update(74,'铺设街道与海岸…');await Promise.all([passage.paint(),models]);
  if(trip!==crossing)return;
  ensureRenderer();
  mountStarbay(preview===true?{quay:true,testMode:false}:undefined);arrival='city';passage.update(92,'点亮街灯，迎接街坊…')
 }catch(err){
  if(trip===crossing){console.warn('星湾岛载入失败',err);missedBoat()}
 }
}
function landed(place){
 if(arrival!==place)return;
 arrival=null;ov.inert=false;
 S.lastIsland=place;save();passage.finish();
 if(place==='home'&&!homeStarted){homeStarted=true;journey.ready(previousVisit);
  if(!navigator.connection?.saveData)setTimeout(()=>{if(!document.hidden&&!mapImage)prepareMap()},1500)}
 if(!safeStore)toast('当前无法保存进度，请检查浏览器存储设置。')
}
function map(){
 const spots=[['木子','格兰芬多飞行坡',22,29],['淼大爷','拉文克劳观星塔',74,29],['小谷子','赫奇帕奇暖阳花园',21,73],['白白','斯莱特林月影湖湾',80,73],['咕噜','雾铃邮局',50,55],['train','南岸车站',50,85]];
 const mapTarget=journey.target();
 let marks=spots.map(([n,l,x,y],i)=>b('<span>'+['格兰芬多','拉文克劳','赫奇帕奇','斯莱特林','雾铃邮局','南岸车站'][i]+'</span>',()=>['lion','eagle','badger','snake'][i]===mapTarget?journey.follow():goto(n),'map-spot '+((['lion','eagle','badger','snake','咕噜','train'][i]===mapTarget)?'active':''),'aria-label="前往'+l+'" style="left:'+x+'%;top:'+y+'%"')).join('');
 let menu=[...['stall','chess','picnic','frame','display'].filter(id=>world.things.get(id)?.model.visible).map(id=>[id,world.things.get(id).name,'star']),['home','小屋','home'],['post','信箱','mail'],['train','市集','coin'],['fish0','钓鱼','rod'],['plot1','花圃','daisy'],['shell1','海岸','shell']].map(([a,l,k])=>b(icon(k)+l,()=>goto(a),'shortcut')).join('');
 if(S.journey.intro===7)menu+=b(icon('star')+'暗影守护战',()=>guard.hub(),'shortcut')+b(icon('star')+'魔法探险',wilds.hub,'shortcut')+b(icon('mail')+'奇遇',()=>goto('wander'),'shortcut');
 if(S.journey.finished===7)menu+=b(icon('book')+'访客 · 斯内普',()=>goto('斯内普'),'shortcut');
 menu='<div class="islandLinks">'+b(icon('map')+' 海岛航线',chart,'btn','id="openChart"')+b('星湾岛 '+icon('arrow'),sailCity,'btn primary','id="sailCity"')+'</div>'+menu;
 panel('雾铃岛地图','<div class="mapart">'+mapSketch+marks+'</div><div class="row places">'+menu+'</div><p class="note">'+(journey.mapNote()||'点地图上的地名或下方地点，绵绵就会沿路过去。')+'</p>','map-panel');
 $('.mapSketch').after(prepareMap());
 // On a fast mobile connection use time spent choosing a destination. Reuse
 // in-flight requests; failed downloads can still be retried by sailCity.
 const net=navigator.connection;
 if($('#sailCity')&&!window.startStarbay&&!bayAssets.size&&matchMedia('(pointer: coarse)').matches&&
    !net?.saveData&&(!net?.effectiveType||net.effectiveType==='4g')){
  for(const file of cityFiles)loadBay(file).catch(()=>{})
 }
}
function room(showFigures=false){
 panel('我的小屋','<div id="roomMount"></div>','room-panel');
 cleanup=window.openRoom($('#roomMount'),{showFigures:showFigures===true,figures:[...wardrobe.figures(),...guard.figures()],load:()=>S.room,save:d=>{S.room=d;save()},unlocked:S.items.length,decor:S.decor,photo:S.events['M7-5']?.choice==='自己小屋的墙上'?S.events.gameM7:null,photoClick:()=>panel('灯会纪念合照',photoHTML(),'',room),sfx});
}
function tabs(titles,index,cb){return '<div class="tabs">'+titles.map((x,i)=>b(x,()=>cb(i),'tab'+(index===i?' selected':''))).join('')+'</div>'}
function journal(t=0){
 let html=tabs(['委托','朋友','单词','听音','来信'],t,journal);
 if(!t){
  const render=c=>{let locked=c.afterChapter&&!S.done.includes(c.afterChapter),done=S.done.includes(c.id);
   const p=S.quests[c.id],desc=done?'已完成':locked?'完成《'+C[c.afterChapter].name+'》后开启':(p?'继续 · '+p.n+'/'+c.questionIds.length:'去找'+questHost(c));
   return b('<span class="avatar">'+face(chief(c))+'</span><span class="info"><b>'+c.name+'</b><small>'+desc+'</small></span>'+icon(done?'tick':'arrow'),()=>done?review(c):selectChapter(c),'listrow '+(done?'finished':''),locked?'disabled':'')
  };
  html+='<div class="row">'+b('原著调查',journey.reading,'btn','id="cases"')+b(quest()?'继续邮局委托':'查看来信',lead,'btn','id="quest"')+'</div>';
  html+='<h3 class="stripe">邮局支线　'+main.filter(x=>S.done.includes(x.id)).length+' / 7</h3><div class="list">'+main.map(render).join('')+'</div><h3 class="stripe">四院支线</h3><div class="list">'+side.map(render).join('')+'</div>'
 }
 if(t===1)html+='<p class="note">和朋友聊天、送礼、完成委托，会增加友好度。</p><div class="list">'+names.map((n,i)=>b('<span class="avatar">'+face(n)+'</span><span class="info"><b>'+n+'</b><small>'+['雾铃邮局','飞行坡','观星塔','暖阳花园','月影湖湾'][i]+'</small></span><span class="small heart">'+icon('heart')+(S.friends[n]||0)+'</span>'+icon('arrow'),()=>goto(n),'listrow')).join('')+'</div>';
 if(t===2)html+='<h3 class="stripe">旅途中遇见的词　'+Object.keys(S.words).length+' / 22</h3><div class="list">'+D.vocabulary.slice().sort((a,b)=>Number(!!S.words[b.word])-Number(!!S.words[a.word])).map(v=>b('<span class="info"><b lang="en">'+v.word+'</b><small>'+v.meaning+'</small></span>'+(S.words[v.word]?icon('tick'):'')+icon('audio'),()=>word(v),'listrow')).join('')+'</div>';
 if(t===3){
  const due=R.filter(x=>{const w=S.words[x.word],a=S.listened[x.id];return w&&(!a||a.date!==dateKey())&&Date.now()>=w.first+([1,3,7][Math.min(2,a?.hits||0)])*86400000});
  const daily=due.slice(0,Math.max(0,2-S.dayReview));if(daily.length)html+=cont('今日回访 · '+daily.length+' 条',()=>listen(daily[0],false,false,true));
  html+='<p class="note">点一张语音明信片，听听朋友的留言。也可以切换到文字模式。</p><div class="list">'+R.map((q,i)=>b('<span class="avatar">'+face(q.host)+'</span><span class="info"><b>'+q.host+'的留言 '+(i+1)+'</b><small>'+(S.listened[q.id]?.label||'听音挑战')+'</small></span>'+icon('audio'),()=>listen(q),'listrow')).join('')+'</div>'
 }
 if(t===4)html+=inboxList();
 panel('小岛手帐',html,'journal')
}
function review(c){
 let ev=S.events[c.id+'-5']||S.events[c.id+'-3'];
 panel(c.name,'<article class="prose"><small>《魔法石》'+c.reading.bookChapters+'</small><p>'+esc(c.reading.text)+'</p><h3>我们的故事</h3><p>'+esc(c.outcome)+'</p>'+(ev?.choice?'<p class="nudge">你选择了「'+esc(ev.choice)+'」。'+esc(ev.effect)+'</p>':'')+(c.id==='M7'?photoHTML():'')+'</article><div class="row">'+(c.award?cont('再玩一次',()=>activity(c.id)):'')+b('再读对话',()=>repeatQuestion(c,0))+'</div>','',()=>journal())
}
function repeatQuestion(c,i){
 const q=Q[c.questionIds[i]];
 talk(q.host,labelled(q.prompt),q.options.map(v=>b(esc(v),()=>{
  if(!q.freeChoice&&q.answer!==v){toast(q.hint);return}
  talk(q.host,esc(q.freeChoice?q.choiceEffects[v]:q.outcome),cont(i===c.questionIds.length-1?'看完了':'下一段',()=>i===c.questionIds.length-1?review(c):repeatQuestion(c,i+1)),'重温故事 · 保留原选择')
 },'btn answer')).join(''),'重温故事 · '+c.name,q.word?speakB(V[q.word].challenge):'')
}
function selectChapter(c){S.chapterActive=c.id;sync();save();goto(questHost(c))}
function word(v){
 const w=S.words[v.word];
 panel('单词卡','<article class="wordcard"><small>'+C[v.chapter].name+' · '+(w?'遇见 '+w.seen+' 次':'预习')+'</small><h3>'+v.word+'</h3><b>'+v.meaning+'</b><p>'+labelled(v.starter)+'</p><p lang="en">'+esc(v.challenge)+'</p><div class="row">'+b(icon('audio')+'听单词',()=>speak(v.word))+b(icon('audio')+'听整句',()=>speak(v.challenge),'btn primary')+'</div></article>','',()=>journal(2));speak(v.word)
}
function listen(q,read=false,tried=false,daily=false){
 const choose=v=>{if(v!==q.answer){sfx('bad');return listen(q,read,true,daily)}
 let prev=S.listened[q.id]||{};if(prev.date!==dateKey()&&daily)S.dayReview++;
 S.listened[q.id]={hits:(prev.hits||0)+(read||tried?0:1),date:dateKey(),label:read?'看文字完成':tried?'提示后完成':'独立听懂'};if(!prev.date)S.coins+=3;save();sync();sfx('good');
 const next=R[R.indexOf(q)+1];talk(q.host,labelled(q.audioCue)+'<br>'+q.outcome,cont('返回手帐',()=>journal(3))+(next&&!daily?b('下一条',()=>listen(next)):''),S.listened[q.id].label+(prev.date?'':'　·　获得 3 枚星币'),speakB(q.audioCue))};
 talk(q.host,esc(q.prompt)+(read?'<p lang="en">'+esc(q.audioCue)+'</p>':'')+(tried?'<div class="nudge">'+esc(q.hint)+'</div>':''),q.options.map(v=>b(v,()=>choose(v),'btn answer')).join(''),'语音明信片 '+(+q.id.slice(1))+' / 10',speakB(q.audioCue)+(!read?b('看原句',()=>listen(q,true,tried,daily),'text-btn'):'')+b('返回手帐',()=>journal(3),'text-btn'));if(!read)speak(q.audioCue)
}
function inboxList(){
 return '<div class="letters">'+S.mail.map((m,i)=>b(icon('mail')+'<span class="info"><b>'+esc(m.title)+'</b><small>'+esc(m.from)+'　'+esc(m.date)+'</small></span>'+(m.read?'':'<i class="dot"></i>')+icon('arrow'),()=>letter(i),'listrow')).join('')+'</div>'
}
function inbox(){panel('雾铃信箱',inboxList()+'<div class="row">'+b('听语音明信片',()=>journal(3))+'</div>')}
function letter(i){const m=S.mail[i];m.read=true;save();panel(m.title,'<article class="prose letter"><small>'+esc(m.from)+'　·　'+esc(m.date)+'</small><p>'+esc(m.text)+'</p>'+(m.title==='给我最亲爱的绵绵'?photoHTML():'')+'</article><div class="row">'+cont('去找'+m.from,()=>goto(m.from))+'</div>','',inbox)}
function bag(t=0){
 let html=tabs(['随身口袋','魔法图鉴','自然记录'],t,bag);
 if(t===0){
  const things=Object.keys(S.inv).filter(k=>S.inv[k]>0);
  if(S.journey.intro===3)html+=journey.deliveryTip();
  html+='<div class="inventory">'+journey.bagEntry()+b(icon('rod')+'<b>钓鱼竿</b><small>去钓鱼</small>',()=>goto('fish0'),'slot')+things.map(k=>b(icon(k)+'<b>'+SHOP[k][0]+'</b><small>× '+S.inv[k]+'</small>',()=>item(k),'slot')).join('')+Array.from({length:Math.max(0,8-1-Number(S.journey.intro>=2)-things.length)},()=>'<div class="slot empty"></div>').join('')+'</div><div class="row">'+b(icon('coin')+'逛市集',market)+b('去采集',()=>map(),'btn primary')+'</div>'+(S.journey.intro===3?'':'<p class="note">点苹果树摇果子，捡海岸的贝壳，或观察花丛旁的蝴蝶。</p>');
 }else if(t===1){
  html+='<h3 class="stripe">已解锁 '+S.items.length+' / 8</h3><div class="list">'+D.objects.map(o=>b(itemArt(o)+'<span class="info"><b>'+o.cn+'</b><small>'+(S.items.includes(o.id)?o.mode:'完成《'+C[o.owner].name+'》的故事对话')+'</small></span>'+icon('arrow'),()=>objectInfo(o),'listrow',S.items.includes(o.id)?'':'disabled')).join('')+'</div>'
 }else html+='<h3 class="stripe">发现 '+S.book.length+' / 5　·　累计收集 '+S.collectCount+' 件</h3><div class="list">'+Object.keys(SHOP).map(k=>b(icon(k)+'<span class="info"><b>'+SHOP[k][0]+'</b><small>'+SHOP[k][1]+'</small></span>'+icon(S.book.includes(k)?'tick':'audio'),()=>speak(SHOP[k][1]),'listrow')).join('')+'</div>';
 panel('我的背包',html,'inventory-panel')
}
function objectInfo(o){
 const rep=S.replay[o.owner]||0;panel(o.cn,'<article class="prose"><div class="obj-head">'+itemArt(o)+b(icon('audio')+o.en,()=>speak(o.en),'text-btn en-btn')+'</div><h3>《魔法石》'+o.bookChapters+'</h3><p>'+esc(o.source)+'</p><p>'+esc(o.ability)+'</p><h3>岛上活动 · 已玩 '+rep+' 次</h3><p>'+esc(o.acquisition)+'</p></article><div class="row">'+b(icon('audio')+o.storyWord.word+' · '+o.storyWord.meaning,()=>speak(o.storyWord.word))+cont('玩'+prizes[o.owner],()=>activity(o.owner,['reward','play'].includes(S.quests[o.owner]?.stage)))+'</div>','',()=>bag(1))
}
function item(k){panel(SHOP[k][0],'<div class="win">'+icon(k)+'<h3>'+SHOP[k][1]+' × '+S.inv[k]+'</h3><div class="row">'+speakB(SHOP[k][1])+b('送给朋友',()=>selectFriend(k))+b('卖出一件 +'+SHOP[k][2],()=>sell(k),'btn primary')+'</div></div>','',()=>bag())}
function selectFriend(k){panel('想送给谁？','<div class="list">'+names.map(n=>b('<span class="avatar">'+face(n)+'</span>'+n,()=>give(k,n),'listrow')).join('')+'</div>','',()=>item(k))}
function gifts(n){
 let available=Object.keys(S.inv).filter(k=>S.inv[k]>0);
 if(!available.length)return talk(n,'空手来也很开心！路旁可以摘花，点有红苹果的树还能摇下果子。',cont('去找苹果树',()=>{let a=[...world.things.values()].find(a=>a.kind==='apple'&&!(S.used[a.id]>Date.now()));if(a)goto(a.id);else close()})+b('下次再来',close));
 panel('送给'+n+'的礼物','<div class="inventory">'+available.map(k=>b(icon(k)+'<b>'+SHOP[k][0]+'</b><small>× '+S.inv[k]+'</small>',()=>give(k,n),'slot')).join('')+'</div>','',()=>chat(n))
}
function give(k,n){
 if(!S.inv[k])return;S.inv[k]--;const fav=['apple','fish','butterfly','daisy','shell'][names.indexOf(n)]===k;
 friendship(n,fav?3:1);S.notes['gift'+n]=SHOP[k][0];save();sfx('good');
 talk(n,'谢谢你送的'+SHOP[k][0]+'！'+(fav?'你怎么知道这是我最喜欢的？':'下次见面，我一定还记得今天。'),cont('回头见',close),'友好度 +'+(fav?3:1))
}
function sell(k){if(!S.inv[k])return;S.inv[k]--;S.coins+=SHOP[k][2];sfx('good');popText('卖出'+SHOP[k][0]+'　星币 +'+SHOP[k][2]);market()}
function market(){
 let goods=Object.keys(SHOP).filter(k=>S.inv[k]>0);
 panel('南岸市集','<div class="balance">'+icon('coin')+' 星币 '+S.coins+'</div><h3 class="stripe">带回小屋</h3><div class="list">'+[['pumpkin','南瓜坐垫',25],['fern','窗边绿植',45],['glow','玻璃风灯',60]].map(([key,n,price],i)=>{
 const has=S.decor.includes(key);return b(icon(['apple','leaf','star'][i])+'<span class="info"><b>'+n+'</b><small>'+(has?'已购入 · 去布置':price+' 枚星币')+'</small></span>'+icon('arrow'),()=>{if(has)return room();if(S.coins<price)return toast('星币还差 '+(price-S.coins)+' 枚，卖些收集物吧。');S.coins-=price;S.decor.push(key);sfx('win');save();sync();market();toast('已放进小屋家具栏')},'listrow')
 }).join('')+'</div><h3 class="stripe">出售随身物品</h3>'+(goods.length?'<div class="list">'+goods.map(k=>b(icon(k)+'<span class="info"><b>'+SHOP[k][0]+' × '+S.inv[k]+'</b><small>卖一件 +'+SHOP[k][2]+' 星币</small></span>',()=>sell(k),'listrow')).join('')+'</div>':'<p class="note">背包里还没有可以卖的物品。去采集些水果、花朵或贝壳吧。</p>')+'<div class="row">'+cont('去钓鱼',()=>goto('fish0'))+b('去海边',()=>goto('shell1'))+'</div>')
}
function garden(a){
 const plot=S.garden[a.id];
 let text=!plot?'这里有一小块空地。播下一颗花种吧！':!plot.ready?'种子已经埋好，再浇一点水。':plot.ready<=Date.now()?'雏菊开花了！收下它，送给一位朋友吧。':'花朵正在长大。你可以先去别处逛逛。';
 const job=!plot?'播种':!plot.ready?'浇水':plot.ready<=Date.now()?'收获雏菊':'等一会儿';
 let act=()=>{if(!plot)S.garden[a.id]={ready:0};else if(!plot.ready)plot.ready=Date.now()+25000;else if(plot.ready<=Date.now()){delete S.garden[a.id];got('daisy',3);close();sfx('win');return popText('雏菊 +3')}else return close();sfx('good');save();world.refresh();garden(a)};
 talk('小谷子',text,cont(job,act)+b('去散步',close),'暖阳花圃 · '+(+a.id.slice(-1)+1));
 if(plot?.ready>Date.now()){const id=setTimeout(()=>garden(a),plot.ready-Date.now()+50);cleanup=()=>clearTimeout(id)}
}
function fishing(){
 panel('风铃溪 · 钓鱼','<div class="pond"><div class="wave"></div><div class="float"></div><div class="fishform">'+icon('fish')+'</div></div><div class="reel"><p id="fishPrompt">点「抛竿」，等浮标沉下去再收线。</p><button class="btn primary" id="cast">抛竿</button></div>','fishing');
 const cast=$('#cast'),pond=$('.pond'),msg=$('#fishPrompt');let phase=0,timer;
 function reset(text){phase=0;msg.textContent=text;cast.textContent='再抛一次';pond.className='pond';clearTimeout(timer)}
 cast.onclick=()=>{
  if(!phase){sfx('tap');phase=1;pond.classList.add('wait');msg.textContent='等一等……小鱼在靠近。';cast.textContent='收线';timer=setTimeout(()=>{phase=2;pond.classList.add('bite');msg.textContent='上钩啦！现在收线！';cast.textContent='快收线！';sfx('fish');timer=setTimeout(()=>reset('小鱼游走了。换个角度再试试。'),2350)},1600+Math.random()*2400)}
  else if(phase===1){sfx('bad');reset('还早了一点，等浮标沉入水里。')}
  else {clearTimeout(timer);got('fish');save();sfx('win');reset('钓到一条溪鱼！fish +1　可以带去市集。');pond.classList.add('caught')}
 };
 cleanup=()=>clearTimeout(timer)
}
function settings(){
 panel('岛上设置','<div class="list">'+b('修改形象和市长名字'+icon('arrow'),()=>editMayor(settings),'listrow')+b('新手指引与星图'+icon('arrow'),journey.starsPage,'listrow')+journey.coachOptions(settings)+[[S.sound?'音效已开启':'音效已关闭',()=>{toggleSound();settings()}],[S.music?'音乐已开启':'音乐已关闭',()=>{S.music=!S.music;makeCtx();tune();save();settings()}],[S.evening?'切换白天':'切换黄昏',()=>{toggleTime();settings()}],['回到邮局广场',()=>goto('咕噜')]].map(([n,fn])=>b(n+icon('arrow'),fn,'listrow')).join('')+'</div><article class="prose"><h3>绵绵的邮差指南</h3><p>点地面走动，或按住拖动。点居民、树上的苹果或花丛会自动走近。点任务卡看进度，点下方按钮带路。</p><p>电脑也可以用方向键或 WASD 移动，按住 Shift 跑步。E 互动，M 地图，B 背包，J 手帐，Esc 返回。</p><p>故事可回看，英文可点读。岛上的一天跟着设备日期走，切换光线不会影响任务。小屋里可以移动家具。</p></article><div class="row">'+b('导出存档',exportSave)+b('导入存档',importSave)+'</div><p class="note">'+(safeStore?'进度自动保存在当前浏览器。换设备前请导出存档。':'浏览器不支持本地存档，请离开前手动导出。')+'</p>','settings')
}
function exportSave(){
 const blob=new Blob([JSON.stringify(S,null,2)],{type:'application/json'});let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='雾铃岛存档-'+dateKey()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function importSave(){
 const f=document.createElement('input');f.type='file';f.accept='.json';f.onchange=async()=>{try{
  const data=readSave(await f.files[0].text());if(data.version!==1||!Array.isArray(data.done)||!Array.isArray(data.position)||data.position.length!==2||data.position.some(n=>!Number.isFinite(n)||Math.abs(n)>23)||!Array.isArray(data.items)||!data.quests||!data.used||!data.garden||!Array.isArray(data.mail)||!Array.isArray(data.decor)||typeof data.coins!=='number')throw new Error();
  if(!['friends','inv','events','replay','words','listened','notes','quests','used','garden'].every(k=>data[k]&&typeof data[k]==='object'&&!Array.isArray(data[k]))||!Array.isArray(data.book))throw new Error();
  if(Object.entries(data.quests).some(([id,p])=>!Object.hasOwn(C,id)||!p||!Number.isInteger(p.n)||p.n<0||p.n>C[id].questionIds.length||!['intro','reward','play','questions','order','end'].includes(p.stage)))throw new Error();
  if(data.events.gameM7&&(!Array.isArray(data.events.gameM7.order)||data.events.gameM7.order.length!==5||data.events.gameM7.order.some(n=>!names.includes(n))))throw new Error();
  if(!data.done.every(x=>Object.hasOwn(C,x))||!data.items.every(x=>Object.hasOwn(O,x))||!Object.keys(data.inv||{}).every(k=>Object.hasOwn(SHOP,k))||/[<>]/.test(JSON.stringify(data)))throw new Error();
  panel('要使用这份存档吗？','<p class="note">已完成 '+data.done.length+' 封委托。导入后会替换此浏览器当前的进度。</p><div class="row">'+b('取消',settings)+b('确认导入',()=>{try{replacingSave=true;localStorage.setItem(storageKey,JSON.stringify(data));location.reload()}catch{replacingSave=false;toast('无法写入浏览器存档')}} ,'btn primary')+'</div>')
 }catch{toast('这份存档无法识别，请选择游戏导出的 JSON。')}};f.click()
}
window.addEventListener('keydown',e=>{
 if(!passage.active)return;
 if(e.key==='Escape'&&passage.active&&$('#boot .postCancel').onclick){backToMap();e.preventDefault()}
 if(!e.target.closest?.('#boot')&&e.key!=='Tab')e.preventDefault();
 e.stopImmediatePropagation()
},true);
document.addEventListener('keydown',e=>{
 if(mode==='talk'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.repeat){
  const answers=ov.querySelectorAll('.choices .answer');
  const next=ov.querySelector('.choices .primary:only-child');
  const choice=/^[1-9]$/.test(e.key)?answers[+e.key-1]:e.key==='Enter'&&e.target.matches('.talkbox')?next:null;
  if(choice){e.preventDefault();choice.click();return}
 }
 if(mode==='warm'){warm?.key(e);return}
 if(mode==='city'){if(e.key==='Escape'){e.preventDefault();city?.escape()}return}
 if(mode==='duel'){if(e.key==='Escape'){e.preventDefault();guard.escape()}return}
 if(e.key==='Escape'&&!mode&&wilds.active()){wilds.dismiss();return}
 if(e.key==='Escape'&&mode){e.preventDefault();close();return}
 if(mode||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
 const fn={KeyB:()=>bag(),KeyM:map,KeyJ:()=>journal(),KeyH:room}[e.code];if(fn){e.preventDefault();fn()}
});
ov.addEventListener('click',e=>{if(e.target===ov&&mode!=='duel')close()});
window.addEventListener('pagehide',()=>{if(world)S.position=[world.position.x,world.position.z];save()});
let createHome;
function sceneError(err){
 console.error(err);passage.fail('小岛未能载入，请检查 WebGL 和硬件加速。')
}
async function prepareScene(warm=false){
 try{
  passage.update(32,'准备岛屿模型…');
  await Promise.all([passage.paint(),window.loadIslandModels(warm)]);
  ensureRenderer();
  return true
 }catch(err){sceneError(err);return false}
}
function ensureRenderer(){
 if(createHome)return;
 createHome=startIsland({islandRendered:()=>landed('home'),cityFrame(...args){
  if(warm){warm.frame(...args);return true}
  if(!city)return false;
  if(arrival!=='city'){city.frame(...args);return true}
  try{city.frame(...args);landed('city')}
  catch(err){console.error(err);dispose();missedBoat()}
  return true
 },state:S,wilds,wardrobe,guard,save,toast,target:journey.target,level:journey.level,interact,hud,choiceIndex:(q,v)=>Q[q].options.indexOf(v),paused:()=>!!mode,covered:()=>mode==='sheet'||mode==='chart',step:()=>{if(S.sound)sound(137+Math.random()*49,.075,.023)},empty:()=>toast('走近居民、果树、蝴蝶或钓鱼牌，再按互动。')});
}
const academy=window.makeAcademy({wardrobe:()=>wardrobe,S,b,panel,save,sfx,icon,face,chat,mail,sync,friendship,toast});
const journey=window.createJourney({wardrobe:()=>wardrobe,S,saved,b,panel,save,sfx,icon,face,academy,close,goto,mail,friendship,toast,sync,bag,sound,journal,room,guidePath:()=>world.guidePath(),refresh:()=>world?.refresh()});
const wilds=window.createWilds({guard:()=>guard,wardrobe:()=>wardrobe,S,b,panel,icon,sfx,mail,save,sync,close,goto,toast,sound,room,doPickup,world:()=>world});
const wardrobe=window.createWardrobe({guard:()=>guard,S,b,panel,sfx,mail,save,sync,goto,toast,room,journey,academy,wilds,world:()=>world});
const guard=window.createGuard({S,b,panel,save,sync,sfx,toast,mail,icon,room,close,goto,wardrobe,world:()=>world,enter(html,stop){
 open(html,'duel');cleanup=stop
}});
window.islandReadingDesk=journey.reading;
window.islandStars=journey.starsPage;
async function start(){
 try{
  passage.update(75,'铺开海岛地图…');
  await passage.styles();if(passage.failed)return;
  sync();setInterval(()=>{clock();newDay()},15000);
  if(creating)editMayor();else chart();
  passage.finish();
  if(arcadePreview)sailCity();
  else if(tour)sailCity(true)
 }catch(err){sceneError(err)}
}
start();
})();

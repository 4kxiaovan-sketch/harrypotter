window.WarmIsland=(()=>{
 const button=(id,label,cls='')=>'<button data-warm="'+id+'" class="'+cls+'">'+label+'</button>';
 const html='<section id="haven" role="dialog" aria-label="暖灯岛" tabindex="-1"><div id="wlPins"></div>'+
 '<div class="wlTop">'+button('exit','‹ 航线')+'<strong id="wlTime"></strong>'+button('pause','Ⅱ')+button('speed','1×')+'</div>'+
 '<div id="wlCamera">'+button('in','＋')+button('out','−')+button('rotate','↻')+button('reset','全岛')+button('mayor','修改<br>形象')+'</div>'+
 '<div class="wlFoot"><div id="wlHint"></div><div id="wlBar"></div></div><div id="wlSheet" hidden></div></section>';
 function start({S,save,sfx,chart,wardrobe,editMayor}){
  const L=WarmLife,{names,places}=L,mayor=S.profile?.name||names[0];
  const s=S.warm||(S.warm=L.create()),player=s.people[0];
  let view=makeWarmView(s,wardrobe),inspect=-1,disposed=false;
  if(!view.street)window.warmModelsReady?.then(pack=>{
   if(disposed||!pack?.geometry('haven','Market'))return;
   const next=makeWarmView(s,wardrobe,pack);
   view.dispose();view=next;if(inspect>=0)view.inspect();bar()
  });
  L.migrate(s);
  const root=document.querySelector('#haven'),$=id=>root.querySelector('#wl'+id),sheet=$('Sheet');
  const action=id=>root.querySelector('[data-warm="'+id+'"]');
  const clean=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const furnishings=['床','灶台','餐桌','画架','靠背椅'];
  const facilities=[
   ['冰箱','取食材',-1.99,1.87,-3.32,2,'从冰箱取出了蘑菇，下一锅可以做奶油蘑菇汤。'],
   ['水槽','洗碗',2.35,1.41,-3.53,5,'碗碟洗净，放回了橱柜。'],
   ['浴缸','泡澡',5.22,1.05,-3.77,25,'泡了个热水澡。'],
   ['洗衣机','洗衣',6.8,.88,-3.51,35,'干净的衣服叠好啦。'],
   ['书桌','写日记',6.45,1.24,.32,15,'在窗边写下了今天的见闻。'],
   ['沙发','午休',-5.64,.96,.25,45,'在沙发上打了个盹。']
  ];
  let room=player.room,follow=-1,speed=1,paused=false,edit=false,selected=-1,pending=null,drag=null;
  let message='',timer=0,autosave=0,layoutBackup;
  const buttons=rows=>rows.map(row=>button(...row)).join('');
  function commit(){s.stamp=Date.now();save()}
  function hint(text){message=text;timer=5}
  function close(){sheet.hidden=true;sheet.innerHTML=''}
  function show(title,content,rows=[]){
   sheet.hidden=false;
   sheet.innerHTML='<article>'+button('close','×','wlClose')+'<h2>'+title+'</h2>'+content+'<div class="wlChoices">'+buttons(rows)+'</div></article>'
  }
  function resume(){
   const elapsed=Math.min(1440,Math.max(0,(Date.now()-s.stamp)/1000));
   if(elapsed>5&&!paused&&!edit&&!pending){
    L.advance(s,elapsed);if(elapsed>60)hint('离岛期间的故事已记在日报里')
   }
   s.stamp=Date.now()
  }
  resume();
  if(!s.welcomed){s.welcomed=true;hint('下雨了，回家煮锅汤，邀请邻居来坐坐吧。')}
  function visibility(){if(document.hidden)commit();else resume()}
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pagehide',commit);
  function bar(){
   $('Camera').hidden=edit;
   action('rotate').hidden=room>=0;
   action('reset').textContent=room>=0?'全屋':'全岛';
   const common=[['people','邻居'],['news','日报']];
   if(inspect>=0){
    $('Pins').innerHTML='';
    $('Bar').innerHTML=buttons([['spin','看背面'],['visit',inspect>=10?'进店':inspect?'敲门':'回家','main'],['nextHouse','下一栋']]);return
   }
   $('Bar').innerHTML=buttons(edit?[['undo','撤销布置'],['done','完成','main']]:
    room<0?[['home','回家','main'],...common,['places','去哪里']]:
    L.shops[room]?[['leave','出门'],['order',room===10?'选购商品':'点单','main'],...common]:
    room===0?[['leave','出门'],['cook','做汤'],['eat','开饭','main'],...(view.detailed?[['daily','生活']]:[]),['edit','布置'],['sleep','睡觉'],...common]:
    [['leave','出门','main'],...common]);
   const pins=room<0?[...L.buildings.map(i=>['door'+i,places[i],'house h'+i]),...names.map((n,i)=>['who'+i,i?n:mayor,'person'])]:
    edit?s.furniture.map((n,i)=>['slot'+i,n<0?'空位':furnishings[n],selected===i?'chosen':'']):
    room===0?s.furniture.flatMap((n,i)=>n<0?[]:[['use'+n,furnishings[n],'house']]):[];
   $('Pins').innerHTML=buttons(pins)
  }
  bar();
  function walk(at,after,target){
   follow=-1;paused=false;pending=after;room=-1;
   L.go(s,0,at,'散步',0,false,target);bar()
  }
  function preview(i){
   pending=null;follow=-1;inspect=i;view.inspect();bar()
  }
  function enter(i){
   if(inspect>=0){inspect=-1;view.reset()}
   walk(i,()=>{
    if(L.shops[i]){
     player.room=room=i;player.task='逛店';view.closer(0);bar();commit();
     return hint(L.shops[i].keeper+' · 欢迎来'+places[i]+'！')
    }
    if(i&&s.people[i].room!==i)return hint(names[i]+'出门了，点「邻居」找找看。');
    if(i&&s.people[i].task==='睡觉')return hint('屋里已经熄灯，明天再来吧。');
    player.room=room=i;player.task='在家';bar();commit()
   })
  }
  function profile(i){
   const p=s.people[i],n=L.score(s,0,i);
   const memories=[null,'我会给一起吃过饭的朋友多留一块面包。','下雨时，我喜欢画屋檐下的人。','太阳落山后，我就开始犯困了。'];
   const mood=p.food<25?'有些饿了':p.energy<25?'想歇会儿':p.company<32?'想找人说说话':p.fun<36?'想出去玩':'心情不错';
   const bonds=[1,2,3].filter(j=>i!==j).map(j=>names[j]+' · '+L.level(L.score(s,i,j))).join('　');
   show(names[i]+' · '+L.level(n),'<p>'+L.jobs[i]+'　'+(places[p.at]||'路上')+ ' · '+p.task+'</p><small>'+mood+'</small><blockquote>'+memories[i]+'</blockquote><small>'+bonds+'</small>',
   [['talk'+i,'聊聊','main'],['invite'+i,'邀来我家'],['follow'+i,'跟拍'],['people','所有邻居'],...(s.gift?[['give'+i,'送水果礼盒']]:[]),...(i===2&&s.sketch==='waiting'?[['sketch','聊聊摊位上的速写','row']]:[])])
  }
  function talk(i){
   const p=s.people[i];
   if(p.task==='睡觉')return hint('嘘，已经睡着了。');
   if(p.room!==room||room<0&&Math.hypot(p.x-player.x,p.z-player.z)>2.4)return hint('走远了，试试跟拍找到对方。');
   const fresh=L.meet(s,0,i,'和'+names[i]+'聊了一会儿。');
   const response=s.met['meal'+i]?'还记得那锅热汤吗？下回换我做给你吃。':
    i===1&&s.bag?'木子说要给我的面包画新包装，你想看吗？':
    [null,'面包刚出炉！要不要掰一半给木子？','我正在画海面上的光，一起看一会儿吧。','等我把桌子加长，大家就能坐在一起了。'][i];
   show(names[i],'<blockquote>'+response+'</blockquote><small>'+(fresh?'你们更熟悉了一点。':'今天已经聊过天了。')+'</small>',[['invite'+i,'邀请来家里'],['close','再见','main']])
  }
  function handle(id){
   const i=Number(id.match(/\d+$/)?.[0]),p=s.people[i];close();
   if(id==='visit')return enter(inspect);
   if(id==='spin'){view.rotate(Math.PI);action('spin').textContent=action('spin').textContent==='看背面'?'看正面':'看背面';return}
   if(id==='nextHouse')return preview(L.buildings[(L.buildings.indexOf(inspect)+1)%L.buildings.length]);
   if(id==='order'){
    const store=L.shops[room];
    return show(places[room],'<p>'+store.keeper+' · 今日剩余 '+L.wallet(s)+' 张消费券</p><small>每天补满 12 张，岛内通用。</small>',
     store.goods.map(([name,cost],j)=>['buy'+j,name+'　'+cost+' 券','row']))
   }
   if(id.startsWith('buy')){hint(L.order(s,i));return}
   if(id.startsWith('give')){hint(L.give(s,i));return}
   if(id==='exit')return chart();
   if(id==='mayor')return editMayor();
   if(id==='pause'){paused=!paused;return}
   if(id==='speed'){speed=speed===1?3:1;paused=false;return}
   if(room>=0&&['in','out','reset'].includes(id))return view.closer(id==='reset'?0:id==='in'?1.35:.74);
   if(id==='in'||id==='out')return view.zoom(id==='in'?1.25:.8);
   if(id==='rotate')return view.rotate(Math.PI/4);
   if(id==='reset'){inspect=-1;follow=-1;view.reset();bar();return}
   if(id==='home')return enter(0);
   if(id==='leave'){view.closer(0);room=player.room=-1;player.task='散步';player.until=0;follow=-1;view.reset();bar();return}
   if(id==='places')return show('去哪里走走？','<p>点地面走路，拖动平移，滚轮缩放。</p>',places.map((n,j)=>['go'+j,n]));
   if(id.startsWith('door'))return preview(i);
   if(id.startsWith('go')){
    if(L.buildings.includes(i))return enter(i);
    return walk(i,()=>{
     if(i===7)return show('南码头','<p>邮船正等着你。</p>',[['exit','海岛航线'],['close','继续看海']]);
     if(i===5)return handle('paint');
     if(i===9&&s.bag&&L.day(s)>=s.bag)return show('手绘面包袋','<p>木子在牛皮纸上画了一株金色的麦穗。小谷子把第一只纸袋摆在了摊子上。</p>');
     show(places[i],'<p>'+(s.chair===i?'折椅已经摆好了，邻居会来这里歇脚。':'要把门廊的折椅挪到这里吗？')+'</p>',[['chair'+i,'放置折椅'],['close','坐一会儿']])
    })
   }
   if(id.startsWith('chair')){s.chair=i;hint('折椅摆在了'+places[i]);return}
   if(id==='sketch')return show('木子的速写','<blockquote>我只答应把画印在纸袋上，没想到小谷子把草稿都贴出来了……</blockquote>',[['private','私下提醒小谷子'],['together','陪木子去取画'],['close','让他们自己谈谈']]);
   if(id==='private'||id==='together'){
    s.sketch='resolved';
    const text=id==='private'?'小谷子悄悄收起原稿，给木子送了道歉面包。':'你陪木子取回速写。小谷子答应下次先问过她。';
    L.log(s,text);L.remember(s,'sketch',text);hint(text);return
   }
   if(id==='people')return show('岛上的邻居','<p>看看大家在做什么，或者请他们来吃饭。</p>',[1,2,3].map(j=>['who'+j,names[j]+'　'+s.people[j].task+'　›','row']));
   if(id==='who0'){follow=0;view.focus();return}
   if(id.startsWith('who'))return profile(i);
   if(id.startsWith('follow')){
    if(room>=0)handle('leave');pending=null;follow=i;view.focus();return
   }
   if(id.startsWith('talk')){
    if(p.room===room&&room>=0)return talk(i);
    if(L.shops[p.room])return enter(p.room);
    if(p.room>=0)return hint('去'+places[p.room]+'敲门吧。');
    return walk(-1,()=>talk(i),[p.x+.67,p.z+.3])
   }
   if(id.startsWith('invite')){
    const error=L.invite(s,i);paused=false;
    if(error)return show(names[i],'<blockquote>'+error+'</blockquote>');
    hint(names[i]+'正在去市长家的路上');return
   }
   if(id==='news'||id==='album'){
    const diary=id==='news',entries=diary?s.news:s.album.slice().reverse();
    return show(diary?'暖灯岛日报':'我的回忆册',entries.map(m=>'<p><small>第 '+m.day+' 天　'+(m.at||'')+'</small><br>'+clean(m.text).replaceAll('绵绵',mayor)+'</p>').join('')||'<p>今天的故事才刚开始。</p>',[[diary?'album':'news',diary?'翻开回忆册':'返回日报'],...(s.sketch==='waiting'?[['sketch','木子的烦恼','main']]:[])])
   }
   if(id==='daily')return show('在家过一天','<p>也可以直接点房间里的设施。放大后拖动查看细节。</p>',facilities.map(([name,verb],j)=>['life'+j,name+' · '+verb]));
   if(id.startsWith('life')){
    const [,verb,,,,minutes,result]=facilities[i];
    if(i===0&&s.basket)return hint('先用买来的食材做一锅'+s.basket+'吧。');
    if(i===0)s.mushrooms=true;
    L.advance(s,minutes);player.task=verb;player.until=s.time+8;
    if(i===4)L.remember(s,'journal'+L.day(s),'日记 · '+(s.news.find(n=>n.day===L.day(s))?.text||'在暖灯岛度过了安静的一天。'));
    hint(result);return
   }
   if(id.startsWith('use'))return handle(['sleep','cook','eat','paint','rest'][i]);
   if(id==='rest'){player.task='读书';player.until=s.time+36;L.advance(s,30);hint('在靠背椅上读了半小时书。');return}
   if(id==='paint'){player.task='画画';player.until=s.time+10;
    const name=L.rain(s)?'雨中的海岸':L.minute(s)>1080?'窗外的灯火':'午后的海风';
    L.remember(s,'art'+name,'画了一幅《'+name+'》。');hint('《'+name+'》已收进回忆册');return
   }
   if(id==='cook'){if(s.soup)return hint('桌上还有汤，先开饭吧。');player.task='做汤';player.until=s.time+4;s.soup=1;s.recipe=s.basket||(s.mushrooms?'奶油蘑菇汤':'热汤');hint(s.recipe+'上桌了，等客人进屋后点「开饭」。');s.basket=null;s.mushrooms=false;return}
   if(id==='eat'){
    if(s.soup&&s.people.some(q=>q.guest>s.time&&q.room!==0))return hint('客人还在路上，再等一会儿。');
    if(s.soup){player.task='一起喝汤';player.until=s.time+30}hint(L.eat(s));return
   }
   if(id==='sleep')return show('睡到明早？','<p>邻居会继续各自的生活，客人会回家。</p>',[['morning','睡到 07:00','main'],['close','再等一会儿']]);
   if(id==='morning'){
    L.advance(s,(1860-L.minute(s))%1440||1440);s.soup=0;hint('早安，看看今天的日报吧。');return
   }
   if(id==='edit'){view.closer(0);edit=true;layoutBackup=s.furniture.slice();selected=-1;bar();return}
   if(id.startsWith('slot')){
    const f=s.furniture;
    if(selected<0){if(f[i]>=0)selected=i}
    else{[f[i],f[selected]]=[f[selected],f[i]];selected=-1}
    bar();return
   }
   if(id==='done'||id==='undo'){if(id==='undo')s.furniture=layoutBackup;edit=false;bar()}
  }
  root.onclick=e=>{
   const btn=e.target.closest('[data-warm]');
   if(btn){sfx('tap');handle(btn.dataset.warm);commit()}
   else if(e.target===sheet)close()
  };
  root.onpointerdown=e=>{
   if(e.target!==root||edit||follow>0&&s.people[follow].room>=0)return;
   drag={x:e.clientX,y:e.clientY,moved:false};root.setPointerCapture(e.pointerId)
  };
  root.onpointermove=e=>{
   if(!drag)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(Math.abs(dx)+Math.abs(dy)>5||drag.moved){
    follow=-1;if(inspect>=0)view.rotate(-dx*.012);else view.pan(dx,dy);drag={x:e.clientX,y:e.clientY,moved:true}
   }
  };
  root.onpointercancel=()=>drag=null;
  root.onpointerup=e=>{
   if(!drag)return;const {moved}=drag;drag=null;if(moved)return;
   if(inspect>=0)return;
   if(L.shops[room])return handle('order');
   if(room>=0){
    if(room!==0||!view.detailed)return;
    const hits=[];
    const hit=(id,x,y,z)=>{
     const [u,v]=view.project(x,y,z),dist=Math.hypot(u-e.clientX,v-e.clientY);
     if(dist<Math.max(27,Math.min(innerWidth,innerHeight)*.067))hits.push({id,dist})
    };
    facilities.forEach(([, ,x,y,z],i)=>hit('life'+i,x,y,z));
    s.furniture.forEach((n,i)=>{if(n>=0)hit('use'+n,view.slots[i][0],.92,view.slots[i][1])});
    if(hits.length){handle(hits.sort((a,b)=>a.dist-b.dist)[0].id);commit()}
    return
   }
   for(const [i,q] of s.people.entries()){
    if(q.room!==-1)continue;
    const [u,v]=view.project(q.x,1,q.z);
    if(Math.hypot(u-e.clientX,v-e.clientY)<20)return handle('who'+i)
   }
   const [x,z]=view.ground(e.clientX,e.clientY);
   for(const i of L.buildings){
    const [a,b]=L.points[i];if(Math.abs(x-a)<(i>=10?2.84:2.42)&&z<b&&z>b-5.42)return preview(i)
   }
   if(Math.hypot(x,z/.86)<10.6)walk(-1,null,[x,z])
  };
  root.onwheel=e=>{if(!edit&&sheet.hidden)(room<0?view.zoom:view.closer)(e.deltaY>0?.9:1.1)};
  function key(e){
   if(e.key==='Escape'){
    if(!sheet.hidden)close();else if(inspect>=0)handle('reset');else if(edit)handle('undo');else if(room>=0)handle('leave');else chart()
   }
   if(e.code==='Space'&&sheet.hidden&&e.target===root){e.preventDefault();paused=!paused}
  }
  function frame(gl,dt,w,h,reduced){
   const delta=paused||edit||!sheet.hidden?0:dt*speed;
   if(delta)L.advance(s,delta);
   if(player.until<=s.time&&!player.route.length)player.task=room>=0?'在家':'散步';
   if(pending&&!player.route.length&&sheet.hidden){const fn=pending;pending=null;fn()}
   const watch=follow>0&&s.people[follow].room>=0;
   $('Pins').hidden=watch;
   view.frame(gl,delta,w,h,reduced,watch?s.people[follow].room:room,follow,inspect);
   const time='第'+L.day(s)+'天　'+L.clock(s.time)+' '+(L.rain(s)?'雨':L.minute(s)>=1140||L.minute(s)<370?'夜':'晴');
   const label=(node,text)=>{if(node.textContent!==text)node.textContent=text};
   label($('Time'),time);label(action('pause'),paused?'▶':'Ⅱ');label(action('speed'),speed+'×');
   timer-=dt;autosave+=dt;if(autosave>6){autosave=0;commit()}
   const guests=s.people.slice(1).filter(q=>q.room===0).map(q=>names[s.people.indexOf(q)]);
   label($('Hint'),inspect>=0?places[inspect]+' · 左右拖动环看':
    edit?(selected<0?'选择家具，再点一个位置互换':'点目标位置 · 再点原位取消'):
    timer>0?message:L.shops[room]?places[room]+' · '+L.shops[room].keeper+' · 余 '+L.wallet(s)+' 券':room>=0?places[room]+(room===0?' · '+(guests.length?guests.join('、')+'在家':s.soup?'热汤已上桌':'点家具互动'):' · 做客中'):
    follow>=0?names[follow]+' · '+s.people[follow].task+'　点全岛结束跟拍':
    pending?player.task:'暖灯岛 · 点房子环看，点名字拜访');
   const occupied=[];
   for(const b of $('Pins').children){
    const id=b.dataset.warm,i=Number(id.match(/\d+$/)[0]);let pos;
    if(room>=0){
     const slot=edit?i:s.furniture.indexOf(i),[x,z]=view.slots[slot];pos=view.project(x,1.6,z)
    }else if(id.startsWith('door')){
     const [x,z]=L.points[i];pos=view.project(x,i>=10?4.6:3.9,z-2)
    }else{
     const q=s.people[i];b.hidden=q.room>=0;if(b.hidden)continue;
     pos=view.project(q.x,1.96,q.z);
     label(b,i?names[i]+(q.route.length||w<520?'':' · '+q.task):mayor)
    }
    if(room<0){
     const wide=(id.startsWith('door')?32:Math.max(18,b.textContent.length*6.5+7));
     if(pos[0]>0&&pos[0]<w)pos[0]=Math.max(wide+2,Math.min(w-wide-2,pos[0]));
     const top=pos[1];
     while(occupied.some(([x,y,r])=>Math.abs(x-pos[0])<r+wide+2&&Math.abs(y-pos[1])<29))pos[1]-=29;
     if(id.startsWith('who')&&top-pos[1]>(w<540?0:29)){b.hidden=true;continue}
     occupied.push([...pos,wide])
    }
    b.style.left=pos[0]+'px';b.style.top=pos[1]+'px'
   }
  }
  return {frame,key,dispose(){disposed=true;commit();view.dispose();document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',commit)}}
 }
 return {html,start}
})();

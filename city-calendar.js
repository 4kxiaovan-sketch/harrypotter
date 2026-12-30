// Starbay civil calendar. Browsing another day never advances the simulation.
window.createBayCalendar=function({model,view,actions,button,row,note,card,modal,toast,save,hud,shortages,textCost,watch,clockLabel,life}){

 const {s}=model,K=StarbayRules.calendar,{date,seasons,feast,festivals,arrivals,birthdays,milestones}=K;
 const short=d=>date(d).month+' 月 '+date(d).date+' 日';
 const full=d=>'第 '+date(d).year+' 年 · '+short(d);
 const peopleToday=d=>view.actors.filter(a=>s.friends[a.id].joined&&birthdays[a.id]===date(d).ordinal);
 const memorials=d=>Object.entries(s.history).filter(([,day])=>day<d&&(d-day)%120===0);
 const next=d=>festivals.find(e=>e.day>date(d).ordinal)||festivals[0];
 const nextText=d=>next(d).name+' · '+((next(d).day+120-date(d).ordinal)%120)+' 天后';
 const swatch=(color,trim)=>'<i class="baySwatch" style="--cloth:#'+color.toString(16).padStart(6,'0')+';--trim:#'+trim.toString(16).padStart(6,'0')+'"></i>';
 let tab=0,selected=s.day;
 const commit=()=>{save();hud()};
 function label(){
  const d=date(s.day),event=feast(s.day),birthday=peopleToday(s.day)[0];
  const until=(next(s.day).day+120-d.ordinal)%120;
  const detail=event?.name||(birthday?birthday.name+'生日':memorials(s.day).length?'纪念日':
   until<=2?next(s.day).name+'前'+until+'天':life.climates[s.weather]);
  return d.month+'月'+d.date+'日 · '+detail+'　'+clockLabel()+(s.speed===1?'':s.speed?' ×'+s.speed:' 暂停')+' ›'
 }
 function eventInfo(d){
  const e=feast(d),today=d===s.day;
  let body='';
  if(e){
   const {chats,can}=K.progress(s,e),done=s.stamps[e.day]===d;
   body+=card(swatch(e.color,e.trim)+e.name+' · '+e.suit,e.quest+
    (Object.keys(e.needs).length?'<br>交付 '+textCost(e.needs):'')+
    (e.chats&&today?' · 已交谈 '+Math.min(e.chats,chats)+' / '+e.chats:'')+'<br>奖励 3 枚纪念币 · 30 市政金',
    (today&&!done?shortages(e.needs):'')+row(button('fit:'+e.day,'试穿礼服'),today&&!done&&chats<e.chats?button('people','找街坊'):'',
     today?button('celebrate',done?'已完成':e.hour*60>s.minute?e.hour+' 时开放':'完成庆典','main',!can):''))
  }
  for(const a of peopleToday(d)){
   const f=s.friends[a.id];
   body+=card(a.name+'的生日','送上生日祝福，亲密度 +2，纪念币 +1。',today?row(button('birthday:'+a.id,f.birthday===d?'已祝福':'送上祝福','main',f.birthday===d)):'' )
  }
  const events=memorials(d);
  if(events.length)body+=card('城市纪念日',events.map(([k,n])=>milestones[k]+' '+(d-n)/120+' 周年').join('、'),
   today?row(button('anniversary',s.anniversary===d?'已纪念':'领取 2 枚纪念币','main',s.anniversary===d)):'');
  return body||card(short(d)+' · '+seasons[date(d).season],nextText(d),today?row(button('daily','今日委托'),button('festival','举办灯会')):'')
 }
 function month(){
  const start=selected-date(selected).date+1;
  return '<div class="bayMonths">'+button('month:-1','‹','',start===1,'上个月')+
   '<b>'+full(selected)+'</b>'+button('today','今天')+button('month:1','›','',start>=99991,'下个月')+'</div>'+
   '<div class="bayDays">'+Array.from({length:10},(_,j)=>{
    const d=start+j,e=feast(d),event=e?.name||(peopleToday(d).length?'生日':memorials(d).length?'纪念日':'');
    return button('date:'+d,'<b>'+(j+1)+'</b><small>'+(event||'　')+'</small>',(selected===d?'sel ':'')+(s.day===d?'now':''))
   }).join('')+'</div>'+eventInfo(selected)
 }
 function album(){
  return row(...seasons.map((name,i)=>button('seasonFit:'+i,name)))+
   note('点名称试穿，3 枚纪念币可永久解锁一套常服。节日当天全城自动换上当日礼服。')+
   (s.uniform?row(button('tailor:0','恢复四季自动换装')):'')+
   '<div class="bayAlbum">'+festivals.map(e=>'<div>'+button('fit:'+e.day,swatch(e.color,e.trim)+'<span>'+e.name+'<small>'+short(e.day)+' · '+e.suit+'</small></span>'+(s.stamps[e.day]?'✓':'›'))+
    button('tailor:'+e.day,s.uniform===e.day?'已选':s.outfits.includes(e.day)?'换上':'兑 3 币','bayRedeem',s.uniform===e.day||(!s.outfits.includes(e.day)&&s.medals<3))+'</div>').join('')+'</div>'
 }
 function log(){
  const records=Object.entries(s.history).map(([k,d])=>[d,milestones[k]]);
  for(const a of view.actors){
   const f=s.friends[a.id];if(f.joined)records.push([f.joined,a.name+'来到星湾岛'])
  }
  for(const e of festivals)if(s.stamps[e.day])records.push([s.stamps[e.day],e.name+' · '+e.suit]);
  return s.reports.slice().reverse().map(([y,p,h,c,n])=>card('第 '+y+' 年 · 年终报告','年末人口 '+p+' · 满意度 '+h+'%<br>累计领税 '+c+' · 本年完成 '+n+' 场庆典')).join('')+
   '<div class="bayList">'+records.sort((a,b)=>b[0]-a[0]).map(([d,title])=>'<div>'+full(d)+'　<b>'+title+'</b></div>').join('')+'</div>'
 }
 function calendar(keep=false){
  const live=date(s.day);
  const bar='<div class="bayTools"><div class="bayBook"><b>'+seasons[s.season]+' · '+live.month+'/'+live.date+' · '+life.climates[s.weather]+'</b>纪念币 '+s.medals+'</div>'+
   '<div class="bayTabs">'+['月历','节日衣橱','大事记'].map((n,i)=>button('almanac:'+i,n,i===tab?'sel':'')).join('')+'</div></div>';
  modal('calendar','星湾历 · 第 '+live.year+' 年',tab===1?album():tab===2?log():month()+
   row(...[0,1,2,5].map(n=>button('speed:'+n,n?n+' 倍':'暂停',s.speed===n?'main':'')))+
   note('仅调整岛上时间。生产、工程和领税仍按真实时间计算。'),keep,bar)
 }
 function arrival(i){
  const a=view.actors[i],f=s.friends[i],q=arrivals[i];if(!a||!f.joined)return;
  const extra=q.task==='road'?'铺设一格道路':q.task==='meet'?'与另一位街坊交谈':'交付 '+textCost(q.needs);
  if(!f.read){f.read=true;commit()}
  modal('arrival',a.name+' · 入住来信',card(q.title,q.story+'<br><br>'+extra+'<br>见面礼 · 25 市政金、1 枚纪念币、亲密度 +2',
   f.welcomed?note('已完成 · '+full(f.joined)+' 入住'):shortages(q.needs)+row(q.task?button(q.task==='road'?'road':'people','去完成'):'',button('welcome:'+i,'完成委托','main',!K.welcomeReady(s,i))))+
   row(button('people','街坊名单'),button('watch:'+i,'去见面','',a.from<0)))
 }
 Object.assign(actions,{
  calendar:()=>{tab=0;selected=s.day;calendar()},
  almanac:k=>{tab=+k;calendar()},today:()=>{selected=s.day;calendar()},
  month:k=>{selected+=10*+k;calendar()},date:k=>{selected=+k;calendar()},
  speed:k=>{s.speed=+k;commit();calendar(true)},
  celebrate:()=>{if(K.celebrate(s)){commit();calendar(true);toast('庆典完成 · 纪念币 +3')}},
  anniversary:()=>{if(s.anniversary!==s.day&&memorials(s.day).length){s.anniversary=s.day;s.medals+=2;commit();calendar(true)}},
  birthday:k=>{
   const a=view.actors[k],f=s.friends[k];if(!peopleToday(s.day).includes(a)||f.birthday===s.day)return;
   f.birthday=s.day;f.score=Math.min(12,f.score+2);s.medals++;commit();calendar(true);toast(a.name+'收到了生日祝福！')
  },
  tailor:k=>{if(K.tailor(s,+k)){commit();calendar(true);toast(+k?'已设为平日服装':'已恢复四季换装')}},
  fit:k=>watch({season:date(+k).season,event:feast(+k)}),seasonFit:k=>watch({season:+k,event:null}),
  arrival:k=>arrival(+k),welcome:k=>{if(K.welcome(s,+k)){commit();arrival(+k);toast('已收到见面礼')}}
 });
 return {label,refresh(){selected=s.day;calendar(true)}}
};

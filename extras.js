/* Mistbell Island · replayable mini activities */
(function islandExtras(){
  'use strict';
  // All art is local. The host is responsible for saving the small keepsake payload.
  const svg = (body, box = '0 0 64 64') => `<svg viewBox="${box}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const speakIcon = svg('<path d="M4 10h4l5-5v14l-5-5H4Z" fill="currentColor"/><path d="M16 8q4 4 0 8M19 5q7 7 0 14" stroke="currentColor" stroke-width="2"/>','0 0 24 24');
  const spark = '<path d="M0-9Q1-1 8 0Q1 1 0 9Q-1 1-8 0Q-1-1 0-9" fill="#fff8c1"/>';
  const art = {
    mail:svg('<rect x="6" y="14" width="52" height="37" rx="7" fill="#fff5d3" stroke="#885537"/><path d="M9 48 29 30M55 48 35 30M8 18 28 34Q32 37 36 34L56 18" stroke="#a9794d"/><circle cx="32" cy="34" r="7" fill="#d96148"/><path d="m29 34 2 2 4-5" stroke="#fff5ce"/>'),
    rock:svg('<ellipse cx="32" cy="51" rx="26" ry="5" fill="#4a7252" opacity=".25"/><path d="M9 45q-3 6 3 7h39q6-1 3-7l-6-17-17-10-15 8Z" fill="#92a59b" stroke="#496f61"/><path d="m14 43 6-15 12-7 12 8-13 2-6 12Z" fill="#c7d4bb"/><path d="M30 20q-22 0-17-12 14-2 17 12m1 0Q32 2 48 6 50 17 31 20Z" fill="#8fc868" stroke="#447852"/>'),
    rook:svg('<ellipse cx="32" cy="55" rx="25" ry="5" fill="#694528" opacity=".18"/><g stroke="#75432d"><path d="M17 42 21 23h22l4 19 5 6v6H12v-6Z" fill="#fff1c5"/><path d="M14 23 10 9h9l1 6h7V9h10v6h7l1-6h9l-4 14Z" fill="#ffbd52"/><rect x="15" y="22" width="34" height="6" rx="3" fill="#c96642"/><path d="M18 43h28" stroke="#cf8c43"/></g><g fill="#63432f"><circle cx="26" cy="34" r="2"/><circle cx="38" cy="34" r="2"/></g><path d="M30 38q2 2 4 0" stroke="#63432f" stroke-width="1.8"/>'),
    bell:svg('<circle cx="32" cy="14" r="6" stroke="#855430"/><circle cx="32" cy="47" r="7" fill="#dc7741" stroke="#855430"/><path d="M10 45C8 41 16 40 16 32C16 7 48 7 48 32C48 41 56 40 54 45Q32 50 10 45Z" fill="#ffbf46" stroke="#8c5432"/><path d="M14 40q18 4 36 0M23 31q0-6 6-9" stroke="#ffedaa" stroke-width="4"/><path d="m5 27 3-7m48-1 3 7" stroke="#c56e2e"/>'),
    cape:svg('<g stroke="#2c5c68"><path d="M5 51C18 40 12 9 40 6L57 21Q47 21 46 28L57 51Q49 58 40 53Q32 58 23 53Q15 58 5 51Z" fill="#7899bf"/><path d="M23 29Q25 8 39 16L45 30Z" fill="#365670"/><path d="M20 31q12 4 25 0" stroke="#ffdc83" stroke-width="5"/></g><circle cx="32" cy="34" r="5" fill="#ffc345" stroke="#895731"/><g fill="#fff"><circle cx="30" cy="23" r="2"/><circle cx="38" cy="23" r="2"/></g><path d="m20 42 4 4m0-4-4 4m19-2 4 4m0-4-4 4" stroke="#fff9c3" stroke-width="2"/>'),
    wick:svg('<path d="M33 47C5 44 24 21 32 5 35 23 56 25 44 42Q40 47 33 47Z" fill="#ff9751" stroke="#a6562d"/><path d="M32 45Q21 39 33 26Q46 39 32 45" fill="#ffe994"/><path d="M32 37v17" stroke="#875832" stroke-width="4"/><rect x="13" y="50" width="38" height="8" rx="4" fill="#f3c25d" stroke="#89532b"/>'),
    shade:svg('<g stroke="#875232"><path d="M31 6v8m0 36v9" stroke-width="4"/><path d="M22 13q-27 19 0 38h20q27-19 0-38Z" fill="#ff976c"/><path d="M26 13q-12 19 0 38m12-38q12 19 0 38" stroke="#ffdf88"/><rect x="19" y="9" width="26" height="7" rx="3" fill="#fbc44f"/><rect x="19" y="48" width="26" height="7" rx="3" fill="#fbc44f"/></g><g transform="translate(32 32)">'+spark+'</g>'),
    light:svg('<g stroke="#947142" stroke-width="2"><path d="M24 29Q17 13 3 14Q3 31 22 34M40 29Q47 13 61 14Q61 31 42 34" fill="#faffe8"/><path d="M8 20 20 28m36-8L44 28" stroke="#a1bfb9"/><circle cx="32" cy="35" r="15" fill="#ffbc38"/><path d="M20 41Q28 37 30 22M44 29Q39 44 29 48" stroke="#ffeb9c"/></g><circle cx="27" cy="29" r="4" fill="#fff7cc"/>')
  };
  const rotate = a => a.slice(1).concat(a[0]);
  const choose = a => a[Math.floor(Math.random()*a.length)];
  const shuffle = a => {
    const v = [...a];
    for (let i=v.length-1;i>0;i--) {const j=Math.floor(Math.random()*(i+1)); [v[i],v[j]]=[v[j],v[i]];}
    return v;
  };
  const btn = (key, label, cls='', attr='') => `<button type="button" data-x="${key}" class="mbe-${cls||'btn'}" ${attr}>${label}</button>`;
  const voice = word => btn('say:'+word, speakIcon+word, 'say', `aria-label="听英文 ${word}"`);
  const trees = (x,y,r) => `<g transform="translate(${x} ${y}) scale(${r})"><path stroke="#94613e" stroke-width="11" d="M0 3V-47"/><path d="M-3-20C-64-1-50-57-31-65C-27-119 28-116 33-65C71-42 42-4-3-20" fill="#348b6b"/><path d="M-32-39Q-52-49-25-75Q-11-115 20-88Q49-43 4-48Q-13-27-32-39" fill="#8ec369"/><g fill="#ffdc80"><circle cx="-19" cy="-57" r="5"/><circle cx="11" cy="-76" r="5"/><circle cx="24" cy="-33" r="5"/></g></g>`;
  const scene = n => {
    const night=n===0, lake=n===2, mill=n===3;
    const dots = Array.from({length:19},(_,i)=>`<g transform="translate(${12+31*i} ${14+((i*37)%95)}) scale(${i%3===0?1:.52})">${spark}</g>`).join('');
    const flags=Array.from({length:13},(_,i)=>`<g transform="translate(${24+i*46} ${1+Math.sin((i+.5)*Math.PI/13)*43})"><path d="M-10 0h20L0 21Z" fill="${['#ee8160','#fabe47','#508b81'][i%3]}"/></g>`).join('');
    return svg(`<path fill="${['#314f7c','#a5dfd7','#fee4ad','#a7dde4'][n]}" d="M0 0h600v280H0z"/>
      ${night?dots+'<circle cx="470" cy="57" r="28" fill="#ffe8a7"/><circle cx="482" cy="47" r="25" fill="#314f7c"/>':'<circle cx="465" cy="65" r="33" fill="#fff2bd"/><path d="M67 62Q48 43 83 41Q102 0 128 37Q164 32 158 62ZM374 84Q354 70 382 66Q402 33 424 63Q461 69 445 84Z" fill="#fffdf1" opacity=".88"/>'}
      <path d="M0 161Q113 24 292 136Q447 40 600 138V280H0Z" fill="${night?'#397178':'#82baa0'}"/>
      <path d="M0 133Q109 183 241 146Q467 104 600 147V280H0Z" fill="${night?'#548e79':'#add47c'}"/>
      ${lake?'<path fill="#63b9b9" d="M0 144q310-19 600-3v82H0Z"/><path d="M100 168h56m216 12h82m-200 6h42m-155 12h66" stroke="#d5f6ee" stroke-width="5"/>':''}
      <path d="M0 227Q294 178 600 219V280H0Z" fill="${night?'#327060':'#83bf75'}"/>
      ${trees(37,187,1.15)}${trees(89,167,.81)}${trees(547,186,1.27)}${trees(595,190,.9)}
      ${mill?`<g transform="translate(309 116)"><path d="M-26-8H26L39 91H-39Z" fill="#ffefc9" stroke="#905735"/><path d="M-40-6Q0-90 40-6Z" fill="#cf6448" stroke="#905735"/><path d="M-11 91V64a11 11 0 0 1 22 0V91" fill="#467e70"/><g transform="rotate(22)">${[0,90,180,270].map(a=>`<g transform="rotate(${a})"><path d="M0 0V-67h-16v47H0" fill="#fff7db" stroke="#9e6c41"/><path d="M0-32h-16M0-45h-16M0-57h-16" stroke="#d5a572"/></g>`).join('')}<circle r="9" fill="#ffba4e" stroke="#895438"/></g></g>`:`<path d="M0 0q300 87 600 0" stroke="#9c7248"/>${flags}`}
      ${Array.from({length:21},(_,i)=>`<circle cx="${i*32%611}" cy="${226+(i*23)%48}" r="${i%2?3:5}" fill="${i%3?'#ffe593':'#fff3e0'}"/>`).join('')}`,'0 0 600 280');
  };
  window.playExtra=function(root,id,api){
    const stage=document.createElement('section');
    stage.className='mbe';
    stage.innerHTML='<div class="mbe-head"><strong></strong><span></span></div><div class="mbe-window"></div><div class="mbe-msg" role="status" aria-live="polite"></div><div class="mbe-tools"></div>';
    root.replaceChildren(stage);
    const $=s=>stage.querySelector(s);
    const board=$('.mbe-window'),msg=$('.mbe-msg'),tools=$('.mbe-tools');
    const text=s=>{msg.innerHTML=s;};
    const goal=(label,count)=>{$('.mbe-head strong').textContent=label;$('.mbe-head span').textContent=count;};
    const face=name=>`<span class="mbe-port">${api.face(name)}</span>`;
    let ended=false, disposed=false, frame=0, handle=()=>{};
    const timers=new Set();
    const later=(fn,ms)=>{
      const key=setTimeout(()=>{timers.delete(key); if(!disposed)fn();},ms);
      timers.add(key);
    };
    function win(label,data){
      if(ended||disposed)return;
      ended=true;
      cancelAnimationFrame(frame);
      tools.replaceChildren();
      $('.mbe-head span').textContent='完成';
      text(label);
      api.sfx('win');
      later(()=>api.finish(label,data),620);
    }
    function tap(e){
      const target=e.target.closest('button[data-x]');
      if(!target||ended||disposed||target.disabled||!stage.contains(target))return;
      const key=target.dataset.x;
      if(key.startsWith('say:'))api.speak(key.slice(4));
      else handle(key);
    }
    stage.addEventListener('click',tap);
    // Blind tasting. The bean colour is intentionally unrelated to the flavour.
    function tasting(){
      const tastes=[['甜甜的','sweet','苹果味','“像刚摘的苹果，甜得我眯起眼！”'],['酸酸的','sour','柠檬味','“哇，酸得我把嘴都噘起来了！”'],['辣辣的','spicy','辣椒味','“舌尖热乎乎的，快给我一杯水！”']];
      const prefs={木子:0,淼大爷:0,白白:1,小谷子:2};
      const queue=shuffle(Object.keys(prefs)).slice(0,3),flavours=shuffle([0,1,2]),log=[];
      let round=0,mode='bag',taste,customer,colour;
      const bean=(c,x,y,a)=>`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-16-12C-40-2-14 29 12 12C35-1 20-24 6-15Q-3-10-16-12Z" fill="${c}" stroke="#91523f"/><path d="M-14-4q5 5 13 3" stroke="#fff" opacity=".74" stroke-width="5"/></g>`;
      const bag=svg(`<ellipse cx="90" cy="136" rx="69" ry="10" fill="#bb823a" opacity=".2"/><path d="M49 42 32 10 70 20 90 6 117 20 151 9 132 42Q216 141 90 138Q-31 140 49 42Z" fill="#e97d5a" stroke="#934834" stroke-width="4"/><rect x="43" y="34" width="95" height="13" rx="6" fill="#ffcc5e" stroke="#8f4d2c"/><ellipse cx="90" cy="91" rx="51" ry="36" fill="#fff1b9"/>${bean('#81c6a1',75,82,18)}${bean('#f3b939',108,98,-32)}`,'0 0 180 151');
      const expression=()=>{
        const eyes=['M18 27q5-8 10 0m8 0q5-8 10 0','m18 21 8 5-8 5m28-10-8 5 8 5','M16 24h10m12 0h10'][taste];
        const mouth=['M21 36q11 16 22 0Z','M30 35q14 0 2 5 12 5-2 5','M24 42a8 8 0 1 1 16 0Z'][taste];
        return svg(`<circle cx="32" cy="32" r="28" fill="${['#ffda74','#f7d889','#ff9c76'][taste]}" stroke="#ac6834"/><path d="M13 34h5m28 0h5" stroke="#ed8868" stroke-width="5"/><path d="${eyes}" stroke="#70432c" stroke-width="3.4"/><path d="${mouth}" fill="#cd5c50" stroke="#70432c"/>`);
      };
      function reset(){
        customer=queue[round];taste=flavours[round];colour=choose(['#7ec499','#e58676','#bda3de','#91bfdf']);
        mode='bag';
        goal('给三位朋友记一记口味',`${round} / 3`);
        board.innerHTML=`<div class="mbe-awning"></div><div class="mbe-shop"><div>${face(customer)}<b>${customer}</b></div><div class="mbe-treat">${bag}</div></div><div class="mbe-ledger">${log.map(v=>`<span>${v.name} · ${v.favourite}</span>`).join('')||'今天的试味簿'}</div>`;
        text(api.choice==='只记录，不试吃'?'找找'+customer+'上回的试味记录。摇摇袋子吧！':`${customer}愿意试一颗比比多味豆。摇摇袋子吧！`);
        tools.innerHTML=btn('shake','摇一摇');
      }
      function options(serving){
        tools.innerHTML=shuffle([0,1,2]).map(i=>btn('flavour:'+i,serving?tastes[i][2]:tastes[i][0],'soft')).join('');
      }
      handle=k=>{
        if(k==='shake'&&mode==='bag'){
          api.sfx('tap');mode='shaking';$('.mbe-treat').classList.add('mbe-shake');tools.innerHTML=btn('wait','摇匀中…','btn','disabled');
          later(()=>{mode='taste';$('.mbe-treat').classList.remove('mbe-shake');
            $('.mbe-treat').innerHTML=svg(bean(colour,34,33,-26));
            text(api.choice==='先闻味道再猜'?'先闻闻糖果的香气，再看朋友的反应。':api.choice==='只记录，不试吃'?'翻开朋友留下的口味记录。':'颜色猜不出味道，看看朋友尝过的表情。');tools.innerHTML=btn('taste',api.choice==='只记录，不试吃'?'看试味记录':api.choice==='先闻味道再猜'?'闻一闻':`让${customer}试一颗`);},480);
        } else if(k==='taste'&&mode==='taste'){
          mode='guess';api.sfx('tap');$('.mbe-treat').innerHTML=expression();text(tastes[taste][3]);options(false);
        } else if(k.startsWith('flavour:')&&['guess','serve'].includes(mode)){
          const i=Number(k.split(':')[1]),answer=mode==='guess'?taste:prefs[customer];
          if(i!==answer){
            api.sfx('bad');
            text(mode==='guess'?tastes[taste][3]+` 试试选“${tastes[taste][0]}”。`:`${customer}想留一颗${tastes[answer][2]}的，换一颗吧。`);
            return;
          }
          api.sfx('good');
          if(mode==='guess'){
            mode='serve';api.speak(tastes[i][1]);
            text(`${voice(tastes[i][1])} ${tastes[i][0]}！${customer}说，“我更喜欢${tastes[prefs[customer]][2]}，帮我留一颗吧。” ${voice('prefer')}`);
            options(true);
          } else {
            log.push({name:customer,tried:tastes[taste][0],favourite:tastes[i][2]});
            round++;
            if(round===3){
              $('.mbe-ledger').innerHTML=log.map(v=>`<span>${v.name} · ${v.favourite}</span>`).join('');
              win('记下三位朋友的喜好，下次野餐就知道带什么啦。',{preferences:log});
            }else reset();
          }
        }
      };
      reset();
    }
    // A shared grid engine, with different move rules and a breadth-first hint.
    function garden(quiet){
      const layouts=['.##..|...#.|.#...|...#.|.#...','.#...|...#.|##.#.|...#.|..#..','...#.|#....|..##.|.#...|...#.','..#..|#...#|..#..|.#.#.|.....'];
      let index=Math.floor(Math.random()*layouts.length),position,moves,blocks,targets,history,phase='playing',hint=-1,collected=[],round=1;
      const labels={rock:'石块',mail:'信封',rook:'车',bell:'铃铛',cape:'穿隐形衣的你',wick:'湖湾灯芯',shade:'花园灯罩'};
      const near=(p,t)=>Math.abs(p%5-t%5)+Math.abs(Math.floor(p/5)-Math.floor(t/5))===1;
      function next(p){
        const arr=[];
        for(const d of [-1,1,-5,5]){
          for(let v=p+d;v>=0&&v<25&&(Math.abs(d)===5||Math.floor(v/5)===Math.floor(p/5))&&!blocks.has(v);v+=d){
            arr.push(v);if(quiet)break;
          }
        }
        return arr;
      }
      function findHint(){
        const queue=[[position,-1]],seen=new Set([position]);
        while(queue.length){
          const [pos,first]=queue.shift();
          if(targets[pos])return first;
          for(const v of next(pos))if(!seen.has(v)){
            seen.add(v);queue.push([v,first<0?v:first]);
          }
        }
        return -1;
      }
      function draw(){
        const allowed=next(position);
        goal(quiet?'绕开铃铛，收齐灯芯和灯罩':'让「车」走到信封格',quiet?`已拿 ${collected.length} / 2`:`第 ${round} / 2 局`);
        const tiles=Array.from({length:25},(_,i)=>{
          const item=i===position?(quiet?'cape':'rook'):blocks.has(i)?(quiet?'bell':'rock'):targets[i];
          const reachable=allowed.includes(i);
          const cls=(i===hint?' mbe-hint':'')+(reachable?' mbe-can':'')+(history.includes(i)?' mbe-walked':'');
          return btn('tile:'+i,item?art[item]:'','tile'+cls,`aria-label="第${1+Math.floor(i/5)}行第${i%5+1}列，${labels[item]||'空地'}${reachable?'，能到达':''}${i===hint?'，提示位置':''}"`);
        }).join('');
        board.innerHTML=`<div class="mbe-grid ${quiet?'mbe-trail':''}">${tiles}</div>`;
        tools.innerHTML=btn('hint','带我一步','soft')+btn('reset','重来','soft')+btn('change',quiet?'换条路':'换棋局','soft');
      }
      function start(change){
        if(change)index=(index+1)%layouts.length;
        phase='playing';position=20;moves=0;hint=-1;collected=[];history=[];
        blocks=new Set([...layouts[index].replaceAll('|','')].flatMap((ch,i)=>ch==='#'?[i]:[]));
        targets=quiet?{0:'wick',4:'shade'}:{4:'mail'};
        draw();text(quiet?`穿好隐形衣，${voice('quiet')} 轻轻走。每次点相邻的一格，先去哪边都行。`:`点绿点移动，${voice('straight')} 横竖走直线，不能穿过石块。`);
      }
      handle=k=>{
        if(phase==='place'){
          if(k==='tree'||k==='lake'){
            const place=k==='tree'?'花园树下':'湖边长椅旁';
            win(`棋桌摆在${place}，暗格里藏着一盏折叠花灯。`,{place,rounds:2});
          }
          return;
        }
        if(phase==='round'){
          if(k==='next'){round++;start(true);}return;
        }
        if(k==='change'||k==='reset'){api.sfx('tap');start(k==='change');return;}
        if(k==='hint'){
          api.sfx('tap');hint=findHint();draw();
          text(`下一步可以${voice('move')} 移到金色方框里。`);return;
        }
        if(!k.startsWith('tile:'))return;
        const i=Number(k.slice(5));
        if(!next(position).includes(i)){
          api.sfx('bad');
          const ring=quiet&&blocks.has(i)&&near(position,i);
          text(ring?'叮铃！脚收回来啦。点身边没有铃铛的格子。':quiet?'只能往上下左右走一格，选一处有绿点的地方吧。':'车只能横竖直走。绿点和带绿边的信封格都可以停。');
          const cell=$(`[data-x="tile:${i}"]`);cell.classList.add('mbe-oops');
          later(()=>cell.classList.remove('mbe-oops'),520);return;
        }
        history.push(position);position=i;moves++;hint=-1;
        const found=targets[i];
        if(found){delete targets[i]; collected.push(found);}
        draw();
        if(!found){api.sfx('tap');text(quiet?`${collected.length?'拿好'+labels[collected[0]]+'，':''}脚步轻轻的，再走一步。`:`已经走了 ${moves} 步。每停一次，就能换个方向。`);return;}
        if(quiet){
          if(collected.length===2)win('灯芯和灯罩都找到了，花灯亮起来了！',{order:collected.map(t=>labels[t]),moves});
          else{api.sfx('good');text(`拿到${labels[found]}！再去找${found==='wick'?'花园灯罩':'湖湾灯芯'}。`);}
        }else{
          api.sfx('good');
          if(round===1){phase='round';text(`用 ${moves} 步找到了第一封信，下一局藏着花灯线索。`);tools.innerHTML=btn('next','再走一局');}
          else {phase='place';text('两封信拼出了暗格的位置！你想把棋桌摆在哪儿？');tools.innerHTML=btn('tree','花园树下')+btn('lake','湖边长椅旁');}
        }
      };
      start(false);
    }
    function photo(){
      const backgrounds=['灯会广场','暖阳花园','月影湖湾'];
      let order=['木子','淼大爷','咕噜','小谷子','白白'],bg=0,selected=-1,mode='edit';
      function render(){
        const edit=mode==='edit';
        const people=order.map((name,i)=>btn('who:'+i,face(name)+`<span>${name}</span>`,'person',`aria-label="${name}，第${i+1}位" aria-pressed="${i===selected}" ${edit?'':'disabled'}`)).join('');
        board.innerHTML=`<div class="mbe-picture ${edit?'':'mbe-print'}">${scene(bg)}<div class="mbe-group">${people}</div><div class="mbe-counter" aria-live="polite"></div></div>`;
        goal('把咕噜请进大家的合照',backgrounds[bg]);
        if(edit){
          text(selected<0?`点两位朋友互换位置。咕噜的 ${voice('wish')} 是站在正中间。`:`选中了${order[selected]}。再点另一位朋友就能换位置。`);
          tools.innerHTML=`<div class="mbe-bgs">${backgrounds.map((v,i)=>btn('bg:'+i,v,'soft',`aria-pressed="${bg===i}"`)).join('')}</div>`+btn('rotate','队伍移一格','soft')+btn('shoot','倒计时拍照');
        }else if(mode==='preview'){
          text('这回五位朋友都入镜了！喜欢这张照片吗？');
          tools.innerHTML=btn('edit','换个姿势','soft')+btn('keep','选这张合照');
        }
      }
      function countdown(n){
        const number=$('.mbe-counter');
        if(n>0){
          number.textContent=n;api.sfx('shutter');later(()=>countdown(n-1),1000);
        }else{
          number.textContent='';$('.mbe-picture').classList.add('mbe-flash');api.sfx('good');
          later(()=>{mode='preview';render();},350);
        }
      }
      handle=k=>{
        if(mode==='count')return;
        if(mode==='preview'){
          if(k==='keep')win(`你和咕噜约好，留住这张${backgrounds[bg]}的合照。`,{background:backgrounds[bg],order:[...order]});
          else if(k==='edit'){mode='edit';render();}
          return;
        }
        if(k==='rotate'){order=rotate(order);selected=-1;}
        else if(k.startsWith('who:')){
          const i=Number(k.slice(4));
          if(selected<0)selected=i;
          else{[order[selected],order[i]]=[order[i],order[selected]];selected=-1;}
        }else if(k.startsWith('bg:')){bg=Number(k.slice(3));selected=-1;}
        else if(k==='shoot'){
          if(order[2]!=='咕噜'){api.sfx('tap');text('咕噜想站中间，点一下咕噜，再点正中间的朋友吧。');selected=-1;board.querySelectorAll('[aria-pressed]').forEach(el=>el.setAttribute('aria-pressed','false'));return;}
          selected=-1;mode='count';render();tools.replaceChildren();text('看镜头，笑一笑！');countdown(3);return;
        }else return;
        api.sfx('tap');render();
      };
      render();
    }
    function tracking(){
      const stops=[['左边的树林',.23],['右边的草坡',.77],['风车后方',.51]];
      const photos=[];
      let paused=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, t=-Math.PI/2,last=0,locked=false,round=0;
      let x=0,y=0,inside=false;
      board.innerHTML=`<div class="mbe-camera">${scene(3)}<div class="mbe-aim"></div>${btn('capture',art.light,'fly','aria-label="抓拍金光"')}<div class="mbe-corners" aria-hidden="true"></div></div>`;
      const fly=$('.mbe-fly'),aim=$('.mbe-aim'),cam=$('.mbe-camera');
      function position(){
        x=.5+.385*Math.sin(t); y=.395+.11*Math.sin(2*t+.6);
        fly.style.left=(x*100)+'%';fly.style.top=(y*100)+'%';
        const match=Math.abs(x-stops[round][1])<.102;
        if(match!==inside){
          inside=match;aim.classList.toggle('mbe-ready',inside);
          const shoot=$('[data-x="snap"]');if(shoot)shoot.textContent=inside?'现在拍！':'按快门';
        }
      }
      function draw(){
        goal('让金光飞进取景框再抓拍',`${round} / 3 张`);
        aim.style.left=stops[round][1]*100+'%';
        tools.innerHTML=btn('pause',paused?'继续飞':'暂停','soft')+(paused?btn('step','飞一点','soft'):'')+btn('snap',inside?'现在拍！':'按快门');
        text(`目标是${stops[round][0]}。${round===2?voice('behind'):voice('catch')} 等框变绿，或暂停后慢慢移。`);
      }
      function tick(now){
        if(disposed||ended||paused||locked)return;
        if(last)t+=Math.min((now-last)/1000,.08)*.96;
        last=now;position();frame=requestAnimationFrame(tick);
      }
      function run(){
        cancelAnimationFrame(frame);last=0;
        if(!paused)frame=requestAnimationFrame(tick);
      }
      handle=k=>{
        if(locked)return;
        if(k==='pause'){
          paused=!paused;api.sfx('tap');draw();run();
        }else if(k==='step'&&paused){
          t+=.19;api.sfx('tap');position();
        }else if(k==='snap'||k==='capture'){
          if(!inside){
            api.sfx('bad');text(`还差一点！${paused?'点“飞一点”让金光靠近框内。':'看见框变绿时拍照，也可以先暂停。'}`);return;
          }
          locked=true;cancelAnimationFrame(frame);cam.classList.add('mbe-flash');
          photos.push({spot:stops[round][0],x:Math.round(x*1000)/1000,y:Math.round(y*1000)/1000});
          if(round===2){win('拍到了风车和金光同框的明信片！',{photos});return;}
          api.sfx('good');text('拍到了！准备下一个镜头。');
          later(()=>{cam.classList.remove('mbe-flash');round++;locked=false;position();draw();run();},650);
        }
      };
      draw();position();run();
    }
    if(id==='M2')tasting();
    else if(id==='M5'||id==='M6')garden(id==='M6');
    else if(id==='M7')photo();
    else if(id==='S3')tracking();
    return function cleanup(){
      if(disposed)return;
      disposed=true;cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);timers.clear();
      stage.removeEventListener('click',tap);
      stage.remove();
    };
  };
})();

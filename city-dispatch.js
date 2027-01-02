// A small, self-contained harbour chart. Only the host can grant a reward.
window.StarbayDispatch=(()=>{
 'use strict';
 const side=5, cells=Array.from({length:25},(_,i)=>i);
 const x=i=>i%side,y=i=>Math.floor(i/side),distance=(a,b)=>Math.abs(x(a)-x(b))+Math.abs(y(a)-y(b));
 const neighbours=cells.map(i=>cells.filter(j=>distance(i,j)===1));
 const cargo=['果园的树苗','渔市的冰块','书屋的绘本','茶馆的鲜奶','诊所的药箱','花店的种子','船厂的木板','夜市的彩灯'];
 const sessions=new WeakMap();

 function chart(seed){
  let n=2166136261;
  for(const ch of String(seed))n=Math.imul(n^ch.codePointAt(0),16777619)>>>0;
  const rand=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
  function shuffle(list){
   const out=[...list];
   for(let i=out.length-1;i>0;i--){
    const j=Math.floor(rand()*(i+1));
    [out[i],out[j]]=[out[j],out[i]]
   }
   return out
  }
  // Lay a valid voyage first. Only cells outside it can become reefs.
  const step=()=>3+Math.floor(rand()*2);
  const legs=[step(),step(),step(),step()],length=legs.reduce((a,b)=>a+b,1);
  const voyage=[shuffle(cells.filter(i=>x(i)===0||x(i)===4||y(i)===0||y(i)===4))[0]];
  function extend(i){
   if(voyage.length===length)return true;
   for(const j of shuffle(neighbours[i])){
    if(voyage.includes(j))continue;
    voyage.push(j);
    if(extend(j))return true;
    voyage.pop()
   }
   return false
  }
  extend(voyage[0]);
  let index=0;
  const stops=legs.map(k=>voyage[index+=k]);
  const reefs=shuffle(cells.filter(i=>!voyage.includes(i))).slice(0,4+Math.floor(rand()*3));
  return {start:voyage[0],stops,reefs,items:shuffle(cargo).slice(0,3)}
 }
 const stepNumber=(map,path)=>map.stops.filter(i=>path.includes(i)).length;
 function moves(map,path){
  const target=map.stops[stepNumber(map,path)];
  return neighbours[path.at(-1)].filter(i=>!map.reefs.includes(i)&&!path.includes(i)&&
   (!map.stops.includes(i)||i===target))
 }
 // Find a continuation of the actual player route, even if it differs from generation.
 function nextHint(map,path){
  const target=map.stops[stepNumber(map,path)];
  if(target==null)return -1;
  for(const i of moves(map,path).sort((a,b)=>distance(a,target)-distance(b,target))){
   if(i===map.stops[3]||nextHint(map,[...path,i])!==-1)return i
  }
  return -1
 }
 const center=i=>[x(i)*60+30,y(i)*60+30];
 const at=(i,art)=>'<g transform="translate('+center(i).join(' ')+')">'+art+'</g>';
 const waves='<path d="M-12 1q3 3 6 0t6 0t6 0t6 0" fill="none" stroke="#b9f7ed" stroke-opacity=".55" stroke-linecap="round" stroke-width="1.8"/>';
 const island='<ellipse cy="12" rx="23" ry="10" fill="#aff5e5"/><ellipse cy="10" rx="21" ry="10" fill="#edb86e"/><ellipse cy="7" rx="19" ry="9" fill="#ffdc8d"/>';
 const reef=island+'<path d="M-19 9l5-12 8 1 8-17 9 7 8 21-20 4Z" fill="#405168" stroke="#214159" stroke-width="1.4"/><path d="M-17 6l4-8 7 2-4 6Zm11-5 8-16 8 6-9-2-3 12Z" fill="#95a8b1"/><path d="M9-8l7 15-8 1Z" fill="#697a86"/><path d="M-13 15h9m12 0h5" stroke="white" stroke-width="2" stroke-linecap="round"/>';
 const lighthouse=island+'<path d="M-17 11v-16l8-5 8 5v16" fill="#fff3ca"/><path d="M-20-4l10-7 9 7" fill="none" stroke="#ba432c" stroke-width="4"/><path d="M-13 10V1h6v9" fill="#905445"/><path d="M-4 13l3-25h11l3 25" fill="#fff7dc" stroke="#7e482f" stroke-width="1.5"/><path d="M-3 9l1-6L12 0l1 6Zm1-12 1-6 11-2 1 5Z" fill="#e25432"/><path d="M-4-12h17M0-13v-6h9v6" stroke="#253958" fill="#ffdc61" stroke-width="2.8"/><path d="M-4-20l8-6 9 6Z" fill="#a53231"/><path d="M4-1h2v4H4Z" fill="#263f50"/>';
 const ship='<ellipse cy="14" rx="23" ry="6" fill="#166480" opacity=".7"/><path d="M-21 4h42l-8 11h-26Z" fill="#ef623a" stroke="#64372e" stroke-width="1.6"/><path d="M-18 6h34" stroke="#ffdf84" stroke-width="3"/><path d="M-12 3V-9H1v12" fill="#ffbf4d" stroke="#8f4f2c" stroke-width="1.4"/><path d="M-5-9V3M0 3v-16h13l1 16" stroke="#7b5232" stroke-width="1.4" fill="#fff2d4"/><path d="M3-9h7v6H3Z" fill="#1c536a"/><path d="M-2-14h18M7-16v-7" stroke="#214054" stroke-width="2.6"/><path d="M8-23l10 3-10 3Z" fill="#ff8253"/><path d="M-19 17q4-3 8 0t8 0t8 0t8 0t8 0" stroke="#dcfff3" stroke-width="2" fill="none"/>';
 function berth(k,done){
  return island+'<path d="M-21 5l6-11 6 10M9 6l7-13 5 13" fill="#307954"/><circle cy="-3" r="15" fill="'+(done?'#297655':'#a84428')+'" stroke="#fff3cd" stroke-width="3"/><text x="0" y="4" text-anchor="middle" fill="white" font-family="sans-serif" font-size="20" font-weight="bold">'+(done?'✓':k+1)+'</text>'
 }
 function draw(map,path,hint,button){
  const active=path.at(-1),options=moves(map,path),target=map.stops[stepNumber(map,path)];
  let art='',keys='';
  for(const i of cells){
   const k=map.stops.indexOf(i),reefHere=map.reefs.includes(i);
   const state=path.includes(i)?'已走过':reefHere?'礁石':k===3?'灯塔':k>=0?'补给点 '+(k+1):'水面';
   const label=(y(i)+1)+' 行 '+(x(i)+1)+' 列，'+(i===active?'船位':state)+(i===hint?'，提示位置':'');
   keys+=button('sdMove:'+i,'','',false,label);
   const fill=i===hint?'#ffdb6f':options.includes(i)?'#87e3cf':i===target?'#9be3eb':'#0b5873';
   art+=at(i,'<rect x="-29" y="-29" width="58" height="58" rx="7" fill="'+fill+'" fill-opacity="'+(i===hint?1:options.includes(i)||i===target?.8:.19)+'" stroke="'+(i===target||i===hint?'#ffeb94':'#c8ffff55')+'" stroke-width="'+(i===target||i===hint?2:1)+'"/>'+
    (options.includes(i)?'<circle r="6" fill="#136981" stroke="#ffffdc" stroke-width="2"/>':waves))
  }
  const points=path.map(i=>center(i).join(',')).join(' ');
  art+='<polyline fill="none" stroke="#ffefac" stroke-width="4" stroke-dasharray="3 6" stroke-linecap="round" points="'+points+'"/>';
  for(const i of map.reefs)art+=at(i,reef);
  map.stops.forEach((i,k)=>{if(i!==active)art+=at(i,k===3?lighthouse:berth(k,path.includes(i)))});
  art+=at(active,ship);
  return '<div class="sdChart"><svg viewBox="0 0 300 300" aria-hidden="true">'+art+'</svg><div class="sdCells" role="group" aria-label="星港航道">'+keys+'</div></div>'
 }
 function open({seed,modal,button,actions,win,back}){
  const map=chart(seed),path=[map.start],session={};
  sessions.set(actions,session);
  const active=()=>sessions.get(actions)===session;
  function render(message='',hint=-1,keep=true){
   const step=stepNumber(map,path);
   const goal=step===3?'补给送达 · 返回灯塔':'前往 '+(step+1)+' 号岛 · '+map.items[step];
   const text=message||(!moves(map,path).length?'前方无路，点提示查看如何撤回。':'点相邻亮格，按 1 → 2 → 3 送货后驶向灯塔。');
   const html='<div class="sdGame"><div class="sdGoal"><b>'+goal+'</b><span>配送 '+step+' / 3</span></div>'+
    draw(map,path,hint,button)+'<div class="sdText" role="status">'+text+'</div><p>每次横竖走一格，避开礁石和已走过的航道。</p>'+
    '<div class="bayRow">'+button('sdBack','返回')+button('sdReset','重试')+button('sdUndo','撤回','',path.length===1)+button('sdHint','提示','main')+'</div></div>';
   modal('dispatch','星港调度',html,keep)
  }
  Object.assign(actions,{
   sdMove(arg){
    if(!active())return;
    const i=Number(arg);
    if(!moves(map,path).includes(i)){
     if(map.reefs.includes(i))return render('这里有礁石，选邻近的亮格绕行。');
     if(path.includes(i))return render('这条航道已驶过，点撤回可以退一格。');
     if(map.stops.includes(i)&&map.stops[stepNumber(map,path)]!==i)return render('先按顺序完成配送，最后再进灯塔。');
     return render('一次只能走一格，请点船旁的亮格。')
    }
    path.push(i);
    if(i===map.stops[3]){
     sessions.delete(actions);
     return win()
    }
    render()
   },
   sdHint(){
    if(!active())return;
    const attempt=path.slice();
    while(attempt.length){
     const i=nextHint(map,attempt);
     if(i!==-1){
      const count=path.length-attempt.length;
      if(count)return render('航道被挡住了，先撤回 '+count+' 步再试。');
      return render('下一步往金色格走，第 '+(y(i)+1)+' 行、第 '+(x(i)+1)+' 列。',i)
     }
     attempt.pop()
    }
   },
   sdUndo(){if(active()&&path.length>1){path.pop();render()}},
   sdReset(){if(active()){path.length=1;render()}},
   sdBack(){if(active()){sessions.delete(actions);back()}}
  });
  render('',-1,false)
 }
 return {open}
})();

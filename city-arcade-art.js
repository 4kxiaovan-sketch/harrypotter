// Small original illustrations for the three civic games. No external fonts or textures.
window.BayArcadeArt=(()=>{
 'use strict';
 const svg=body=>'<svg viewBox="0 0 64 64" aria-hidden="true">'+body+'</svg>';
 const gemNames=['星尘','水晶碎片','海蓝晶','翡翠晶','紫月晶','日耀晶','星辉晶','极光晶','星核','星云之心','星湾之心'];
 const gemName=v=>gemNames[Math.log2(v)-1]||'星湾之心';
 const shine='<path fill="#fffde8" d="M16 5l2 8 8 2-8 2-2 8-2-8-8-2 8-2Z"/>';
 function gem(v){
  const stage=Math.log2(v)-1;
  const c=['#63b9ed','#6965eb','#00b5cd','#1cba86','#aa53da','#ff9b23','#f65277','#3366fb','#ee424a','#dc49bc','#eeba28'][Math.min(10,stage)];
  const sides=[6,8,5,7,6,8,10,9,10,12,12][Math.min(10,stage)];
  function corner(i,r){
   const a=i*2*Math.PI/sides+(sides===8?Math.PI/8:0);
   return [(32+Math.sin(a)*r).toFixed(1),(32-Math.cos(a)*r).toFixed(1)]
  }
  const angles=Array.from({length:sides},(_,i)=>i);
  const face=r=>angles.map(i=>corner(i,r)).join(' ');
  const facets=angles.map(i=>{
   const a=corner(i,30),b=corner(i+1,30),p=corner(i,19),q=corner(i+1,19);
   return '<path fill="'+(i<sides*.25||i>sides*.68?'#fff':'#241447')+'" opacity=".42" d="M'+a+' '+b+' '+p+'Z"/>'+
    '<path fill="'+(i%2?'#fff':'#21195b')+'" opacity=".27" d="M'+b+' '+q+' '+p+'Z"/>'
  }).join('');
  return svg('<polygon fill="'+c+'" points="'+face(30)+'" stroke="'+(stage>=5?'#ffe89d':'#d8ffff')+'" stroke-width="2" stroke-linejoin="round"/>'+facets+
   '<polygon fill="#15205d" opacity=".25" points="'+face(19)+'"/><path fill="white" opacity=".27" d="M11 29 25 10 47 16Z"/>'+shine+
   (stage>=4?'<path fill="none" stroke="#fff2a2" stroke-width="1.5" d="M3 36Q1 61 43 40T54 16"/><circle fill="#fff" cx="47" cy="38" r="2.6"/>':''))
 }
 const inks=['#e95141','#1997e4','#23a46c','#9a55d9','#f4a31c','#e45598'];
 const motifs=[
  '<path d="M30 5Q37 24 18 30T19 54C2 31 22 35 16 19Q25 21 30 5M37 15Q64 39 43 54Q51 42 36 33Q23 44 31 58C3 45 43 34 37 15"/>',
  '<path d="M18 52 5 29Q4 17 16 19Q17 9 25 13Q32 3 40 13Q50 9 51 20Q62 17 59 31L45 52Z"/><path d="M13 25 26 46 22 16 30 44 32 14 35 44 44 17 40 45 53 23 42 48H23Z" fill="#2583c7"/>',
  '<path d="M12 48Q-1 14 54 8Q57 57 20 51L9 60 6 57 23 39 21 25 26 35 45 17 31 35 45 33 26 40Z"/>',
  '<path d="M32 4 40 22 60 24 45 38 49 57 32 47 15 57 19 38 4 24 24 22Z"/>',
  '<circle cx="32" cy="32" r="15"/><path d="M32 1 37 13H27ZM32 63 37 51H27ZM1 32 13 27V37ZM63 32 51 27V37ZM9 9 22 14 14 22ZM55 55 42 50 50 42ZM55 9 50 22 42 14ZM9 55 14 42 22 50Z"/>',
  Array.from({length:5},(_,i)=>'<path transform="rotate('+i*72+' 32 32)" d="M32 30Q12 7 27 4L32 10 37 4Q52 7 32 30"/>').join('')+'<circle cx="32" cy="32" r="6"/>'
 ];
 const spells=['','横风卷轴','纵风卷轴','星辰法典','爆破书','飞羽书签'];
 function book(v){
  const s=Math.floor(v/10);
  return '<span class="paBook binding spell'+s+'" style="--cover:'+inks[v%10]+'">'+svg('<g fill="#fff3bc">'+motifs[v%10]+'</g>')+
   (s?'<em>'+['','↔','↕','✦','✹','➤'][s]+'</em>':'')+'</span>'
 }
 const tools={
  undo:'M9 5 3 10l6 5M4 10h10a6 6 0 0 1 0 12h-4',
  trial:'M6 4 20 12 6 20Z',
  assist:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9Zm1 4h4',
  reset:'M4 11a8 8 0 1 1 2 7M4 5v6h6',
  levels:'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
  guide:'M3 5q5-3 9 0 4-3 9 0v15q-5-3-9 0-4-3-9 0ZM12 5v15',
  arrow:'M12 21V3M4 11l8-8 8 8'
 };
 const glyph=(id,d=0)=>'<svg aria-hidden="true" viewBox="0 0 24 24" style="transform:rotate('+90*d+'deg)" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="'+tools[id]+'"/></svg>';
 return {gem,gemName,book,glyph,spells}
})();

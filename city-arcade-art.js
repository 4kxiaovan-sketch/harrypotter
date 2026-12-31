// Shared artwork for the five Starbay games.
window.BayArcadeArt=(()=>{
 'use strict';
 const gemNames=['星尘','水晶碎片','海蓝晶','翡翠晶','紫月晶','日耀晶','星辉晶','极光晶','星核','星云之心','星湾之心'];
 const gemName=v=>gemNames[Math.log2(v)-1]||'星湾之心';
 // Six columns, eight rows. Keep numbers and spell indicators as live text.
 function piece(i){
  return '<i aria-hidden="true" class="paPiece" style="background-position:'+i%6*20+'% '+Math.floor(i/6)*100/7+'%"></i>'
 }
 const gem=v=>piece(Math.min(10,Math.log2(v)-1));
 const spells=['','横风卷轴','纵风卷轴','星辰法典','爆破书','飞羽书签'];
 function book(v){
  const s=Math.floor(v/10);
  return '<span class="paBook binding spell'+s+'">'+piece(30+v%10)+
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
 return {piece,gem,gemName,book,glyph,spells}
})();

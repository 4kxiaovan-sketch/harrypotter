(function mistbellCollectibles(){
  'use strict';
  // Flat silhouettes at list size, with smaller painted details for the album.
  let serial=0;
  const both=shape=>shape+`<g transform="translate(100 0) scale(-1 1)">${shape}</g>`;
  const star=(x,y,size,fill='#ffdf76')=>`<path d="M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10Z" transform="translate(${x} ${y}) scale(${size})" fill="${fill}" stroke="none"/>`;
  const shadow=(x=50,y=88,w=34)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="5" fill="#77482e" opacity=".14" stroke="none"/>`;
  const bean=(x,y,a,c,s=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M-10-6C-19-2-10 12 4 8C17 5 15-9 6-8Q-1-5-10-6Z" fill="${c}" stroke="#874e3f" stroke-width="2.3"/><path d="M-8-2q5 3 12-1" stroke="#fff3cf" stroke-width="3" opacity=".88"/></g>`;
  const design={
    I01:({paint})=>{
      const cocoa=paint('#b96d43','#8a462e','#572e25');
      return shadow(50,84,37)+`<g stroke="#562f28">
        <path d="M18 61Q21 38 50 37Q80 39 82 64L77 78Q50 89 20 78Z" fill="${cocoa}"/>
        ${both(`<path d="M35 70Q20 43 10 59Q4 69 16 74Q6 83 22 83L39 80Z" fill="${cocoa}"/><path d="M14 64q0-5 5-5" stroke="#df9963" stroke-width="3.8"/>`)}
        <ellipse cx="50" cy="64" rx="18" ry="16" fill="#ca8453"/>
        <path d="M19 39C16 16 38 9 46 26Q50 24 54 26C64 8 85 19 81 39Q98 61 50 65Q2 61 19 39Z" fill="${cocoa}"/>
        <path d="M24 33Q25 21 35 22M61 24Q66 20 72 24M40 32Q50 29 56 31" stroke="#f1b27c" stroke-width="3.6"/>
        ${both(`<ellipse cx="34" cy="34" rx="7.2" ry="8.6" fill="#432721" stroke="#db915c" stroke-width="2.2"/><circle cx="32" cy="31" r="2.8" fill="#fff5df" stroke="none"/><path d="M26 46h5" stroke="#e28767" stroke-width="5"/><path d="M33 64Q29 69 27 77Q20 85 29 84Q31 89 37 85Q48 88 42 79L40 68" fill="${cocoa}"/><path d="M36 69l-3 7" stroke="#e4955f"/>`)}
        <path d="M38 48Q50 60 62 48" stroke="#45231d" stroke-width="3.4"/>
        </g>${star(10,29,.72)}${star(88,19,.9)}`;
    },
    I02:({paint})=>{
      const fabric=paint('#ffe6a3','#f7b65e','#d97440');
      return shadow(47,88,40)+`<path d="M17 37Q8 26 22 23Q44 17 67 25Q82 30 69 45Z" fill="#a75a3b"/>
      ${bean(31,25,27,'#f1786d')}${bean(58,25,-20,'#82b79a')}${bean(44,16,-16,'#f9c545',.9)}${bean(79,13,18,'#ac97d7',.75)}
      <path d="M22 38Q4 25 12 24Q38 38 74 26Q83 28 66 39C70 47 91 65 72 80Q63 89 30 86Q-3 81 12 55Z" fill="${fabric}"/>
      <path d="M27 43Q20 50 18 59M37 45l-2 8M60 43l6 11" stroke="#b56c3b" stroke-width="3"/>
      <path d="M18 41Q42 49 68 41" stroke="#804530" stroke-width="9"/>
      <path d="M18 40Q42 48 68 40" stroke="#409480" stroke-width="5"/>
      <path d="M45 44C24 29 21 50 45 44C64 28 68 50 45 44M45 44l-8 13m8-13 5 12" stroke="#246d65" stroke-width="3.4"/>
      <path d="M19 67Q24 78 39 79" stroke="#ffe7a4" stroke-width="4.8"/>
      ${bean(40,68,-19,'#eb7368',.78)}${bean(67,81,9,'#81c398')}${bean(83,66,-32,'#7cb4df',.94)}${bean(82,86,-12,'#f7c94d',.84)}`;
    },
    I03:({paint})=>{
      const glass=paint('#ffffff','#b8e9e5','#599da9');
      const mist=paint('#ff9283','#f05f56','#b12a46');
      return shadow(50,91,30)+`<circle cx="50" cy="49" r="39" fill="${glass}" stroke="#447886" stroke-width="3.4"/>
      <circle cx="50" cy="49" r="34" fill="#e9ffff" fill-opacity=".55" stroke="#fff8e7" stroke-width="1.5"/>
      <path d="M19 54Q19 35 37 42C55 48 28 30 56 23C43 36 69 33 61 52Q73 49 74 38C95 77 27 103 19 54Z" fill="${mist}" stroke="none"/>
      <path d="M33 68C24 49 60 65 42 42C68 51 33 66 62 66Q46 80 33 68" fill="#ffc1a6" stroke="none" opacity=".8"/>
      <path d="M22 37Q27 21 44 19" stroke="#fff" stroke-width="6.5"/><circle cx="21" cy="47" r="3.6" fill="#fff" stroke="none"/>
      <path d="M69 74Q76 69 79 61" stroke="#ffefe0" stroke-width="3.7"/>
      <path d="M12 60Q50 85 88 38" stroke="#885336" stroke-width="8"/><path d="M12 59Q50 84 88 37" stroke="#ffca53" stroke-width="4.3"/>
      <path d="M51 67l4-7 8 3-4 8Z" fill="#fff0a6" stroke="#a56a37" stroke-width="1.8"/>
      ${star(82,15,.93)}${star(13,77,.63)}`;
    },
    I04:({paint})=>{
      const broom=paint('#edb765','#b26d3a','#7e422b');
      return shadow(47,91,32)+`<path d="M36 63Q42 45 60 40C77 34 74 20 86 10" stroke="#6d3926" stroke-width="11"/>
      <path d="M36 63Q42 45 60 40C77 34 74 20 86 10" stroke="#b46736" stroke-width="6"/>
      <path d="M40 55Q48 43 60 39M73 29Q75 22 83 13" stroke="#f7bb6f" stroke-width="2.4"/>
      <path d="M77 15l8 7M74 21l7 6" stroke="#784123" stroke-width="5.3"/><path d="M77 15l8 7M74 21l7 6" stroke="#ffce5f" stroke-width="3"/>
      <path d="M35 47Q26 48 18 63Q14 71 6 76L18 75 10 86 27 83 21 90Q48 84 52 64Z" fill="${broom}" stroke="#77432d"/>
      <path d="M34 56Q28 65 18 69M39 60Q31 74 22 78M45 65Q41 75 32 80" stroke="#f3b968" stroke-width="3.2"/>
      <path d="m31 49 19 20 6-7-18-19Z" fill="#45977b"/><path d="m32 48 19 20m-13-24 17 18" stroke="#ffcf5d" stroke-width="3.1"/>
      ${star(31,27,1.08)}${star(53,15,.61)}${star(72,59,.76)}<path d="M62 68l12-6M54 78l24-9" stroke="#e7a44a" stroke-width="3"/>`;
    },
    I05:({paint})=>{
      const ivory=paint('#fff8dc','#ffdf97','#df9a52');
      const dark=paint('#699d95','#376e6b','#295155');
      const checks=Array.from({length:16},(_,i)=>`<rect x="${15*(i%4)}" y="${15*Math.floor(i/4)}" width="15.15" height="15.15" fill="${(i+Math.floor(i/4))%2?'#8a5942':'#ffdfa4'}"/>`).join('');
      return shadow(50,92,34)+`<path d="M6 61 50 39 94 61v8L50 92 6 69Z" fill="#c47c44"/><path d="M6 61 50 39 94 61 50 84Z" fill="#e8ae70"/>
      <g transform="matrix(.68 .35 -.68 .35 50 40)" stroke="none">${checks}</g>
      <path d="M50 85v6" stroke="#855438"/>
      <g stroke="#6c402b"><path d="M22 42 18 27h9v6h5v-6h9v6h5v-6h9l-4 15-4 2 3 16 4 4v5H18v-5l5-5 3-15Z" fill="${ivory}"/>
      <rect x="22" y="41" width="29" height="5" rx="2.5" fill="#e4a04e"/><path d="M24 59h25" stroke="#b87b42"/><path d="M31 49l-1 7" stroke="#fff5d2" stroke-width="3.5"/></g>
      <g stroke="#254e4d"><path d="M58 29h21l-4 13 4 11 5 6-2 5H54l-1-5 6-7 3-10Z" fill="${dark}"/><circle cx="68" cy="23" r="12" fill="${dark}"/>
      <rect x="55" y="32" width="26" height="5" rx="2.5" fill="#ffca63"/><path d="M63 20q1-4 5-4" stroke="#bbeadb" stroke-width="3.5"/></g>${star(31,13,.74)}`;
    },
    I06:({paint})=>{
      const silk=paint('#e9e7ff','#a99fda','#675e9d');
      return shadow(50,90,38)+`<path d="M21 40Q27 19 49 8Q72 17 78 40C66 52 87 73 92 82Q76 93 58 85Q44 96 25 85L9 86Q26 62 21 40Z" fill="${silk}" stroke="#554c83"/>
      <path d="M29 42Q43 9 62 29L71 41Q57 53 29 42Z" fill="#443b70" stroke="#645991"/>
      <path d="M49 46Q52 68 31 86Q46 91 58 83L73 86Q54 74 52 46Z" fill="#4e477f" stroke="none"/>
      <path d="M26 45Q49 57 74 45M15 81Q26 85 35 78M65 79Q79 86 87 81" stroke="#fff8d9" stroke-width="3.5"/>
      <path d="M31 30Q36 19 49 14M35 57Q32 68 26 74M63 56q2 10 9 15" stroke="#e4e9ff" stroke-width="3.8"/>
      <path d="M53 12Q45 19 57 20Q50 27 45 21Q42 15 53 12Z" fill="#fff0a4" stroke="none"/>
      <circle cx="50" cy="50" r="7" fill="#ffc75a" stroke="#925530"/><circle cx="50" cy="50" r="3" fill="#ffeeb2" stroke="none"/>
      ${star(41,63,.62,'#fff9db')}${star(74,62,.65,'#fff4ba')}${star(20,19,.9)}${star(85,35,.62)}`;
    },
    I07:({paint})=>{
      const gold=paint('#ffe8a0','#f3bd61','#c57638');
      const glass=paint('#d9ffff','#80ccce','#537aa8');
      return shadow(50,93,34)+`<path d="M18 84V39Q18 17 50 7Q82 17 82 39V84Z" fill="${gold}" stroke="#7d4833"/>
      <path d="M27 79V40Q27 24 50 16Q73 24 73 40V79Z" fill="${glass}" stroke="#895536"/>
      <path d="M30 52 53 21Q59 24 63 27L30 69ZM39 76l30-43 2 6-25 37Z" fill="#eafcfa" fill-opacity=".72" stroke="none"/>
      ${both('<path d="M21 41v39m4-45q0-10 12-16" stroke="#fff2b0" stroke-width="3"/><path d="M16 32q-8-9-3-13 7 3 6 13M19 78l-5 12h11l2-9" fill="#e4a348"/><rect x="13" y="32" width="14" height="7" rx="3" fill="#ffe798"/>')}
      <rect x="14" y="79" width="72" height="8" rx="3" fill="${gold}"/><path d="m50 5 8 9-8 8-8-8Z" fill="#62b99d" stroke="#935f36"/>
      ${star(58,49,.92,'#fffcc6')}${star(48,60,.54,'#fffae3')}`;
    },
    I08:({paint})=>{
      const gold=paint('#fff7ad','#ffca39','#cd771d');
      return shadow(50,85,22)+`${both(`<g stroke="#5a8085" stroke-width="2.5">
        <path d="M37 54Q29 19 5 14Q5 28 15 37L8 34Q9 43 19 48L13 48Q19 57 35 62Z" fill="#e4f8f3"/>
        <path d="M34 56Q21 44 15 37M32 56Q24 53 18 48" stroke="#7fb1b2" stroke-width="2.4"/>
        <path d="M12 22Q22 28 27 41" stroke="#fff" stroke-width="4"/>
        <path d="M29 48l-5 5 9 10 6-8Z" fill="#fac55d" stroke="#99552a"/>
        </g>`)}
      <circle cx="50" cy="58" r="22" fill="${gold}" stroke="#94532a" stroke-width="3.3"/>
      <path d="M29 57Q52 65 57 38M42 78Q41 56 71 60" stroke="#b86a24" stroke-width="3"/>
      <path d="M32 55Q51 61 55 39M45 77Q45 60 69 63" stroke="#fff1a1" stroke-width="2.5"/>
      <path d="M36 50q4-8 12-8" stroke="#fff9d6" stroke-width="4.5"/><circle cx="60" cy="69" r="3" fill="#ffe68b" stroke="none"/>
      ${star(47,19,1.1)}${star(79,72,.85)}${star(19,65,.64)}`;
    }
  };
  window.itemIcon=function(id){
    if(!Object.prototype.hasOwnProperty.call(design,id))return '';
    const seed=`mistitem-${++serial}-`;
    const defs=[];
    function paint(top,middle,bottom){
      const key=seed+defs.length;
      defs.push(`<linearGradient id="${key}" x1=".2" y1="0" x2=".42" y2=".98"><stop stop-color="${top}"/><stop offset=".51" stop-color="${middle}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>`);
      return `url(#${key})`;
    }
    const body=design[id]({paint});
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke="#844c32" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true"><defs>${defs.join('')}</defs>${body}</svg>`;
  };
})();

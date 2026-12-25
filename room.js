(function roomShelf(){
  'use strict';
  const group=(x,y,content,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${content}</g>`;
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const star='<path d="m0-23 7 14 16 3-12 11 3 16-14-8-14 8 3-16-12-11 16-3Z" fill="#ffd76b" stroke="#ad6036"/>';
  const sprig='<path d="M0 1Q-34-2-25-15Q-14-26 0-4Q11-32 23-20Q35-9 0 1" fill="#5dae76" stroke="#327655"/><path d="M0 3Q-4-11 8-13" fill="none" stroke="#acd674"/>';
  const flower='<g fill="#fff3cc" stroke="#b87948" stroke-width="1">'+repeat(6,i=>`<ellipse rx="5" ry="10" cy="-7" transform="rotate(${60*i})"/>`)+'<circle r="6" fill="#efaa3d"/></g>';
  const books=repeat(7,i=>`<rect x="${-31+i*8.7}" y="${-20+i%3*3}" width="8" height="${20-i%3*3}" rx="1.5" fill="${['#eca761','#60a58e','#f1da8e','#c77159','#7498ad'][i%5]}" stroke="none"/><path d="M${-29+i*8.7} -6h4" stroke="#fff2c2" stroke-width="2"/>`);
  const starLamp='<path d="M0 0V-62Q0-101 24-91Q34-88 34-79" stroke="#734735" stroke-width="5" fill="none"/><ellipse rx="22" ry="7" fill="#ad7751"/>'+group(34,-58,star);
  const pot='<path d="M-20-30h40L15-3Q0 5-15-3Z" fill="#da7956"/><rect x="-24" y="-35" width="48" height="9" rx="4" fill="#efa873"/><path d="M-12-21q-1 6 2 13" stroke="#ffcb9e" stroke-width="3"/>';
  const garden=group(0,-34,'<path d="M0 2-15-31m16 30 12-24M0 1V-42" stroke="#488b54" fill="none" stroke-width="3"/>'+group(0,-4,sprig)+group(-22,-27,flower,.8)+group(20,-23,flower,.78)+group(1,-44,flower))+pot;
  const art={
    locket:'<path d="M-46-86H46V-7L38 0H-38L-46-7Z" fill="#693f31"/><rect x="-42" y="-82" width="84" height="65" rx="6" fill="#224e52" stroke="#dda753" stroke-width="4"/><path d="M-21-78V-53M21-78V-53" stroke="#fdcf6e"/><ellipse cx="-21" cy="-45" rx="13" ry="18" fill="#ffca51"/><ellipse cx="21" cy="-45" rx="13" ry="18" fill="#dba778"/><path d="M-21-57L-14-45L-21-33L-28-45Z" fill="#279375"/><rect x="14" y="-53" width="14" height="16" fill="#fff2bd"/><path d="M-49-86H49M-47-11H47" stroke="#db994e" stroke-width="7"/>',
    flight:'<ellipse rx="36" ry="11" fill="#975938"/><path d="M-25-5H25L19-19H-19Z" fill="#cc8053"/><path d="M0-19V-56" stroke="#bf8025" stroke-width="7"/><path fill="#fff2bc" d="M0-54Q-31-45-54-89Q-22-92 0-66Q28-92 54-89Q30-45 0-54Z"/><circle cy="-58" r="21" fill="#ffc14d"/>'+group(0,-58,star,.62),
    lunar:'<ellipse rx="33" ry="10" fill="#895539"/><path d="M-21-2L-32-62M21-2L32-62" stroke="#87502e" stroke-width="7"/><ellipse cy="-54" rx="38" ry="50" fill="#e7ae50"/><ellipse cy="-54" rx="31" ry="42" fill="#92d5de"/><path d="M-15-50L9-77M-7-41L14-64" stroke="#fff" stroke-width="6"/>'+group(0,-99,star,.5),
    hours:'<path fill="#d9f1ee" d="M-26-87Q-26-58 0-47Q26-36 26-6H-26Q-26-36 0-47Q26-58 26-87Z"/><path d="M-19-72H19L0-47V-26L21-9H-21L0-26V-47Z" fill="#f2b444"/><path d="M-31-86V-6M31-86V-6" stroke-width="6"/><ellipse cy="-87" rx="39" ry="9" fill="#cc814c"/><ellipse cy="-5" rx="39" ry="9" fill="#b77144"/>',

    pumpkin:'<g stroke="#ac562b"><ellipse cx="-25" cy="-21" rx="26" ry="23" fill="#dc7430"/><ellipse cx="25" cy="-21" rx="26" ry="23" fill="#e78230"/><ellipse cx="-13" cy="-21" rx="24" ry="28" fill="#f89738"/><ellipse cx="14" cy="-21" rx="24" ry="28" fill="#f89738"/><ellipse cy="-18" rx="17" ry="29" fill="#ffba4b"/><path d="M-46-22q3 11 15 8 5 9 15 6Q0 4 16-8q12 2 16-6 13 1 14-8" fill="none" stroke="#ffda8c" stroke-dasharray="3 4"/><path d="M-6-44Q-6-63 6-62L9-57Q2-54 4-45Z" fill="#6e9748" stroke="#4c753d"/><path d="M-3-46Q-13-66-31-54Q-22-38-3-46Z" fill="#7ca64b" stroke="#507442"/></g>',
    fern:'<g fill="none" stroke="#2e7556" stroke-width="3.2">'+[-57,-29,0,29,57].map((a,j)=>`<g transform="translate(0 -31) rotate(${a}) scale(${1-Math.abs(a)/220})"><path d="M0 0Q1-35 0-67"/><g fill="${j%2?'#76b560':'#4b9d6b'}" stroke-width="1.4">${repeat(4,k=>`<path transform="translate(0 ${-7-k*13}) scale(${1-.115*k})" d="M0 0Q-23-1-21-17Q-3-17 0-4Q9-22 22-18Q21-4 0 0Z"/>`)}<path d="M0-57Q-12-69 0-81Q10-68 0-57Z"/></g></g>`).join('')+'</g><path d="M-24-30h48L19-3Q0 6-19-3Z" fill="#fcefc6"/><rect x="-27" y="-35" width="54" height="9" rx="4" fill="#4a9c8d"/><path d="m-20-17 7 6 7-6 6 6 6-6 7 6 7-6" stroke="#4a9c8d" fill="none" stroke-width="4"/>',
    glow:'<circle cy="-41" r="49" fill="#fff28c" fill-opacity=".34" stroke="none"/><circle cy="-41" r="38" fill="#ffeb84" fill-opacity=".55" stroke="none"/><g stroke="#735337"><path d="M-21-64Q-28-106 0-106Q28-106 21-64" stroke-width="4" fill="none"/><rect x="-23" y="-68" width="46" height="59" rx="13" fill="#b9ece3" fill-opacity=".78"/><path d="M-28-64-12-80H12L28-64Z" fill="#388675"/><rect x="-12" y="-85" width="24" height="7" rx="3" fill="#e0a452"/><path d="M-23-14h46L29-4Q0 5-29-4Z" fill="#3a8b7c"/><path d="M-15-57v31" stroke="#fffdee" stroke-width="4"/><path d="M0-22Q-19-29 0-56Q20-30 0-22Z" fill="#ffad3c" stroke="#db7e28"/><ellipse cy="-32" rx="5" ry="8" fill="#fff8b8" stroke="none"/><path d="M-28-64V-15M28-64V-15" stroke-width="4"/></g>',
    shelf:'<g transform="matrix(1 .36 0 1 0 -14)"><path d="M-38-90V0l-13-6v-88l13-6 76 1 12 5-12 6Z" fill="#955739"/><path d="M-51-94l14-7h74l13 7-13 6h-74Z" fill="#e9ae74"/><rect x="-38" y="-89" width="78" height="89" rx="4" fill="#bd7848"/><path d="M-32-81h65v73h-65Z" fill="#75422e"/>'+group(1,-59,books)+group(1,-34,books)+group(1,-10,books)+'<path d="M-32-57h65m-65 25h65m-65 25h65" stroke="#f1bc84" stroke-width="5"/></g>',
    table:'<path d="M-30-38v35m29-25v37m32-47v35" stroke="#85583a" stroke-width="8"/><ellipse cy="-33" rx="48" ry="20" fill="#a7643e"/><ellipse cy="-40" rx="48" ry="20" fill="#f2b675"/><ellipse cy="-40" rx="38" ry="13" fill="#ffce90" stroke="#d18c53"/><path d="M-12-49h21l-4 11H-8Z" fill="#7ca490"/><ellipse cx="-2" cy="-50" rx="10" ry="4" fill="#906344" stroke="#fff2d4"/><path d="M8-48q10-1 4 6H7" stroke="#6e7357" fill="none"/>',
    chair:'<path d="M-24-28V-2m35-13v22m23-35v23" stroke="#875139" stroke-width="7"/><path d="M-39-18V-58q0-15 14-16l40 11q10 3 10 12v41Z" fill="#47937d"/><path d="M-32-47q18-38 37-2l3 19-39 1Z" fill="#f7ce76"/><path d="M-38-24q0-12 19-15l43-1q23 0 18 21L8-4q-41-4-46-20" fill="#80bea3"/><path d="M-36-26Q-58-43-41-47Q-32-48-28-32M14-11v-18q0-8 22-13 14-2 10 15l-7 9-23 10Z" fill="#50a186"/>',
    plant:garden,
    lamp:'<ellipse rx="22" ry="8" fill="#aa7043"/><ellipse cy="-4" rx="17" ry="6" fill="#de9d55"/><path d="M0-5V-61" stroke="#83502d" stroke-width="5"/><path d="M-31-42-17-78h34l14 36Z" fill="#ffc862"/><ellipse cy="-43" rx="31" ry="8" fill="#ffeca1"/><path d="M-15-55l4-17" stroke="#ffe6a2" stroke-width="5"/><circle cy="-80" r="5" fill="#bf7747"/><path d="M19-41v14" stroke="#876141"/><circle cx="19" cy="-26" r="3" fill="#cf8542"/>',
    rug:'<g transform="scale(1 .42)"><circle r="67" fill="#b95645"/><circle r="61" fill="#ef976e" stroke="#fff3bf" stroke-width="5" stroke-dasharray="7 4"/><circle r="49" fill="#f7dd9c" stroke="#cf6e51" stroke-width="5"/>'+repeat(8,i=>`<path transform="rotate(${i*45})" d="m0-44 10 22-10 12-10-12Z" fill="#448d79" stroke="none"/>`)+`<circle r="13" fill="#fff0cf" stroke="#d07458"/></g>`,
    chest:'<g transform="matrix(1 .31 0 1 0 -12)"><path d="m-37-44 18-11H50V-9L34 2Z" fill="#995a3b"/><path d="M-37-44-19-55H50L34-44Z" fill="#ffc481"/><rect x="-37" y="-44" width="71" height="47" fill="#de9761" rx="4"/><path d="M-36-26H35L50-37M-26-44V2M22-44V1" fill="none" stroke="#875032" stroke-width="4"/><rect x="-9" y="-30" rx="4" width="16" height="17" fill="#ffca58"/><circle cy="-23" cx="-1" r="2" fill="#7e4c31"/></g>',
    cushion:'<path d="M-47-16Q-46-30-15-33L37-26Q54-22 48-4Q20 19-3 16L-35 5Q-49 2-47-16" fill="#db9271"/><path d="M-46-14Q-50-21-26-30L-10-36Q1-39 36-27Q63-18 34-4L16 4Q7 9-27-3Q-43-10-46-14Z" fill="#ffdb96"/><path d="M-28-16q23 19 57-2" stroke="#e9a95e" fill="none"/>'+group(0,-18,flower,.8),
    picture:'<g transform="matrix(1 -.26 0 1 0 -12)"><rect x="-33" y="-63" width="66" height="63" rx="5" fill="#d9914c"/><rect x="-26" y="-55" width="52" height="47" rx="2" fill="#9bd2b8"/><path d="M-25-10Q0-49 25-10Z" fill="#58916d" stroke="none"/>'+group(0,-32,star,.73)+'</g>',
    orange:'<path d="M0-30v-37" stroke="#84563c" stroke-width="7"/><path d="M-30-55Q-57-81-27-91Q-20-122 8-109Q35-109 35-86Q53-51 10-49Q-5-40-30-55Z" fill="#4f9c6d" stroke="#32664a"/><path d="M-25-77Q-40-95-19-96Q-11-117 16-94Q9-75-25-77" fill="#89c477" stroke="none"/>'+[[-19,-84],[11,-95],[23,-70],[-8,-61]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="#ffae41" stroke="#bd662b"/>`).join('')+pot,
    magic:starLamp,
    globe:'<ellipse rx="30" ry="8" fill="#c58048"/><path d="M0-4v-12M-27-77q-33 76 37 59" stroke="#905831" stroke-width="6" fill="none"/><circle cx="0" cy="-53" r="31" fill="#6ebcc5"/><path d="M-19-75Q-7-81-1-70L-13-56-7-40-20-43Z M21-70Q32-59 22-40L8-35 7-57Z" fill="#bede7d" stroke="none"/><path d="m-24-20 47-65" stroke="#ffc06b" stroke-width="4"/>'
  };
  const catalogue=[
    ['shelf','书柜'],['table','圆桌'],['chair','沙发'],['plant','盆花'],['lamp','台灯'],['rug','花毯'],['chest','木箱'],['cushion','坐垫'],
    ['picture','星画',1],['orange','橘树',3],['magic','星灯',5],['globe','地球仪',8]
  ];
  const campaignDecor=[['arrival','星光相框'],['j0','星纹信架'],['j1','黄铜保险箱'],['j2','追踪风灯'],['j4','心愿镜台'],['j5','银叶盆栽'],['j6','报时星钟'],['jdesk','星图书桌'],['jquill','羽毛笔座'],['jink','魔法墨水瓶'],['twinbell','双铃纪念架'],['firepost','流萤信灯']];
  const envelope='<rect x="-27" y="-52" width="54" height="34" rx="4" fill="#fff0bb"/><path d="M-26-49L0-32L26-49" fill="none"/><circle cy="-32" r="6" fill="#a13533"/>';
  const quill='<path d="M-11-25Q-9-73 33-97Q40-53-11-25Z" fill="#8ad2c7"/><path d="M-16-16L24-84" fill="none"/>';
  art.twinbell=art.table+group(-20,-40,'<path d="M-13 0Q-11-37 0-37Q11-37 13 0Z" fill="#ffc94c"/><circle r="5" fill="#e39c36"/>')+group(18,-40,'<path d="M-13 0Q-11-37 0-37Q11-37 13 0Z" fill="#68d8c2"/><circle r="5" fill="#338478"/>');
  art.firepost=art.glow+group(21,-28,envelope,.62)+group(-23,-75,star,.44);
  art.jink='<path d="M-12-49H12V-38Q30-34 24-5Q0 7-24-5Q-30-34-12-38Z" fill="#395880"/><rect x="-15" y="-52" width="30" height="12" rx="3" fill="#cc882d"/>'+group(0,-20,star,.43);
  art.jquill=art.jink+quill;
  art.arrival=art.picture+group(0,-45,star,.7);
  art.j0=art.shelf+group(5,-16,envelope,.72);
  art.j1=art.chest+group(0,-30,star,.51);
  art.j2=art.glow+group(0,-43,star,.69);
  art.j4=art.lunar+group(0,-55,star,.6);
  art.j5=art.fern.replaceAll('#2e7556','#558e98')+group(0,-91,star,.49);
  art.jdesk=art.table+group(6,-38,art.jquill,.65);
  art.j6='<path d="M-34-2V-79L0-108L34-79V-2Z" fill="#245c65"/><circle cy="-59" r="27" fill="#ffefb4" stroke="#e5a141" stroke-width="5"/><path d="M0-80V-59L16-50" fill="none" stroke-width="4"/><rect x="-42" y="-9" width="84" height="10" rx="4" fill="#d99448"/>'+group(0,-20,star,.4);
  const market=[...campaignDecor,['locket','双盒展柜'],['flight','飞翼奖杯'],['lunar','月光镜'],['hours','铜沙漏'],['pumpkin','南瓜坐垫'],['fern','窗边绿植'],['glow','玻璃风灯']];
  const titles=Object.fromEntries([...catalogue,...market].map(([key,title])=>[key,title]));
  // A miniature of the saved group photo in its actual left-to-right order.
  function wallPhoto(photo){
    const people=['木子','淼大爷','咕噜','小谷子','白白'];
    const portraits=[
      '<circle r="12" fill="#b2542d"/><circle r="8.5" fill="#ffbe65"/>',
      '<circle r="10" fill="#477797"/><path d="M-9-5 0 2 9-5Q6 13-6 7Z" fill="#fff1cf"/><path d="M-3 2h6L0 6Z" fill="#d99643"/>',
      '<g fill="#edb685"><ellipse cx="-5" cy="-11" rx="3.5" ry="9"/><ellipse cx="5" cy="-11" rx="3.5" ry="9"/><circle r="10"/></g><path d="M-10-6Q0-18 10-6Z" fill="#32826c"/>',
      '<circle r="10" fill="#ffe5b2"/><path d="M-10-3-6-8 0-2-5 6-10 3M10-3 6-8 0-2 5 6 10 3" fill="#675042"/>',
      '<ellipse cy="1" rx="11" ry="9" fill="#78cc9d"/><path d="M-5 5Q0 1 5 5Q2 10-5 5Z" fill="#ffefab"/>'
    ];
    const colours=['#c65a39','#3f6291','#32836e','#e7b13f','#308665'];
    const bg=photo.background==='月影湖湾'?'#80b9bd':photo.background==='暖阳花园'?'#abd47a':'#3f567e';
    const row=repeat(5,i=>{
      const found=people.indexOf(photo.order?.[i]),person=found<0?i:found;
      return group(61+i*25,i%2?60:67,`<path d="M-11 17Q0-7 11 17Z" fill="${colours[person]}"/>${portraits[person]}<g fill="#412e28"><circle cx="-4" r="1.7"/><circle cx="4" r="1.7"/></g>`);
    });
    return `<g class="mbhome-photo" transform="translate(352 11) skewY(21)" data-room="photo" role="button" tabindex="0" aria-label="查看灯会合照"><title>查看灯会合照</title><rect x="30" y="10" width="165" height="95" fill="transparent"/><rect x="36" y="18" width="150" height="82" rx="7" fill="#ba7648" stroke="#7a4730"/><rect x="42" y="23" width="138" height="71" rx="4" fill="#fff3d6"/><rect x="46" y="27" width="130" height="59" rx="2" fill="${bg}"/><path d="M46 28q68 20 130 0" stroke="#ffe9aa" fill="none"/>${repeat(7,i=>`<circle cx="${55+i*18}" cy="${34+9*Math.sin(Math.PI*i/6)}" r="2.7" fill="#fff1aa"/>`)}${row}<circle cx="180" cy="24" r="12" fill="#20735f" stroke="#fff8df" stroke-width="3"/><path d="M175 24h10m-5-5v10" stroke="#fff" stroke-width="3"/></g>`;
  }
  const wallTrim=`<rect y="110" width="318" height="45" fill="#88b5a0"/>${repeat(15,i=>`<path d="M${i*23} 111v42" stroke="#558c76" opacity=".5"/>`)}<path d="M0 111H318" stroke="#548471" stroke-width="7"/><path d="M0 109H318" stroke="#fff6d6" stroke-width="3"/><path d="M0 149H318" stroke="#86523b" stroke-width="11"/><path d="M0 145H318" stroke="#cc8e54" stroke-width="4"/>`;
  const windowPanel=`<rect x="88" y="16" width="151" height="90" rx="11" fill="#b26942" stroke="#854d30"/><rect x="96" y="22" width="135" height="76" rx="7" fill="#a9daec"/><circle cx="170" cy="48" r="15" fill="#fff6b0"/><path d="M96 72Q131 36 169 76Q208 51 231 62V98H96Z" fill="#76b97f"/><path d="M96 87Q145 57 231 89V98H96Z" fill="#b3db83"/><path d="M140 23V99M186 23V99M96 59H231" stroke="#fff7d4" stroke-width="6"/><path d="M90 103H236" stroke="#ffdc9a" stroke-width="9"/><path d="M71 14H257" stroke="#7c4931" stroke-width="5"/>${[0,1].map(v=>`<g transform="${v?'translate(328 0) scale(-1 1)':''}"><path d="M81 15Q78 81 69 106Q83 111 98 106L105 67Q131 43 130 15Z" fill="#ee926e" stroke="#9d5643"/><path d="M90 20v47l-7 34M111 20l-8 33" stroke="#ffcc99" stroke-width="5" fill="none"/><path d="M79 63l24 5" stroke="#c4733b" stroke-width="7"/></g>`).join('')}`;
  const frames='<rect x="44" y="26" width="101" height="69" rx="5" fill="#bb754c" stroke="#7b503b"/><rect x="50" y="32" width="89" height="57" fill="#ffe8ba"/><rect x="56" y="38" width="77" height="45" fill="#9cd6d6"/><circle cx="107" cy="50" r="8" fill="#fff2b0"/><path d="M56 83V71l24-20 34 32Z" fill="#458a77"/><path d="M72 83 116 62l17 11v10Z" fill="#80be75"/><circle cx="237" cy="56" r="30" fill="#d28552" stroke="#925937"/><circle cx="237" cy="56" r="23" fill="#fff5d2"/><path d="M237 40v16l13 7" stroke="#73462e" stroke-width="4" fill="none"/><circle cx="237" cy="56" r="3.5" fill="#da8256"/>';
  const shell=`<ellipse cx="352" cy="301" rx="318" ry="95" fill="#956731" opacity=".11"/>
    <path d="M34 292v-35L352 140l318 117v35L352 419Z" fill="#9f613c" stroke="#73452c" stroke-width="3"/>
    <path d="M34 273 352 399 670 273" stroke="#de9e60" stroke-width="12" fill="none"/>
    <g transform="translate(352 11) skewY(21)"><path fill="#bad9c0" d="M0 0h318v155H0Z"/>${wallTrim}${frames}</g>
    <g transform="translate(352 11) scale(-1 1) skewY(21)"><path fill="#fbe7bd" d="M0 0h318v155H0Z"/>${wallTrim}${windowPanel}</g>
    <path d="M34 284V133L352 11 670 133V284M352 13V166" stroke="#8e573b" stroke-width="14" fill="none"/>
    <path d="M34 282V133L352 11 670 133V282M352 15V166" stroke="#d59a62" stroke-width="8" fill="none"/>
    <g transform="matrix(1 .384 -1 .384 352 166)">
      <rect width="318" height="318" fill="#e4a363" stroke="#814e32" stroke-width="4"/>
      ${repeat(10,i=>`<rect y="${i*31.8}" width="318" height="31.8" fill="${['#efbe80','#f3c88e','#f6d096'][i%3]}" stroke="#d1985b" stroke-width="1.6"/><path d="M${80+i*47%170} ${i*31.8}v31.8M${15+i*67%210} ${i*31.8+11}h42" stroke="#dba369" stroke-width="2"/>`)}
      <path d="M33 75 123 65 159 244 55 236Z" fill="#ffffce" opacity=".28"/>
    </g>`;
  const point=i=>[352+(i%4-Math.floor(i/4))*79.5,196.5+(i%4+Math.floor(i/4))*30.55];
  window.studyArt={shell,art,point,group};
  const furnished=(id,p)=>group(...point(p),`<ellipse cy="2" rx="45" ry="15" fill="#77492a" opacity=".19"/>${art[id]}`);
  window.openRoom=function(root,api){
    const u=Math.max(0,Math.min(8,Number(api.unlocked)||0));
    const purchases=new Set(Array.isArray(api.decor)?api.decor:[]);
    const inventory=catalogue.concat(market.filter(([id])=>purchases.has(id)));
    const figures=new Map();
    for(const [id,label,src] of api.figures||[]){
      figures.set(id,src);
      inventory.push([id,label]);titles[id]=label;
    }
    const drawn=new Set();
    function prepare(id){
      if(!figures.has(id)||drawn.has(id))return;
      drawn.add(id);
      const src=figures.get(id)();
      art[id]=`<ellipse rx="32" ry="11" fill="#965b37"/><ellipse cy="-5" rx="32" ry="11" fill="#ffe29e"/><image x="-45" y="-107" width="90" height="107" href="${src}"/>`;
    }
    const allowed=inventory.filter(c=>(c[2]||0)<=u).map(c=>c[0]);
    const backdrop=api.photo?shell+wallPhoto(api.photo):shell;
    const saved=api.load();
    const pos={};const initial={shelf:0,plant:1,lamp:8,rug:9,chair:5,table:6,chest:3};
    for(const id of allowed){
      const p=(saved?.positions||initial)[id];
      if(Number.isInteger(p)&&p>=0&&p<16&&!Object.values(pos).includes(p))pos[id]=p;
    }
    const mount=document.createElement('section');
    mount.className='mbhome'+(inventory.length>12?' mbhome-expanded':'');root.replaceChildren(mount);
    mount.innerHTML='<div class="mbhome-layout"><div class="mbhome-art"></div><div class="mbhome-shelf"><div class="mbhome-tabs"></div><div class="mbhome-list"></div></div></div><div role="status" class="mbhome-info"></div><div class="mbhome-actions"></div>';
    const query=s=>mount.querySelector('.mbhome-'+s);
    const b=(key,txt,extra='')=>`<button type="button" data-room="${key}" ${extra}>${txt}</button>`;
    let active='',preview=-1,undo=null,showDolls=!!(figures.size&&api.showFigures);
    function select(key){
      if(key)showDolls=figures.has(key);
      active=key;preview=key?(pos[key]??nextSpot(-1)):-1;
    }
    function nextSpot(from){
      for(let i=1;i<=16;i++){
        const v=(i+from)%16;
        if(!Object.values(pos).includes(v))return v;
      }
      return -1;
    }
    function commit(fn,message){
      undo={...pos};fn();
      select('');api.save({version:1,positions:{...pos}});api.sfx('good');render(message);
    }
    function render(message=''){
      const used=Object.entries(pos);
      used.forEach(([id])=>prepare(id));
      if(figures.size)query('tabs').innerHTML=b('show:home','家具',`aria-pressed="${!showDolls}"`)+b('show:dolls','手办 · '+figures.size,`aria-pressed="${showDolls}"`);
      const sorted=used.sort((a,b)=>a[0]==='rug'?-1:b[0]==='rug'?1:point(a[1])[1]-point(b[1])[1]);
      const spots=active?repeat(16,i=>{
        if(Object.values(pos).includes(i))return '';
        return group(...point(i),`<g data-room="spot:${i}" class="mbhome-target" role="button" aria-label="放在第${1+Math.floor(i/4)}行第${1+i%4}列"><path d="M-76 0 0-29 76 0 0 29Z" fill="${preview===i?'#ffe683':'#fff4c7'}" fill-opacity=".66" stroke="#9c6c37" stroke-dasharray="6 5" stroke-width="2"/><circle r="10" fill="#47886a"/><path d="M-5 0H5M0-5V5" stroke="white" stroke-width="2.8"/></g>`);
      }):'';
      const items=sorted.map(([id,p])=>`<g class="mbhome-item ${id===active?'mbhome-current':''}" data-room="pick:${id}" role="button" aria-label="${titles[id]}">${furnished(id,p)}</g>`).join('');
      const ghost=active&&preview>=0&&preview!==pos[active]?`<g opacity=".58" pointer-events="none">${furnished(active,preview)}</g>`:'';
      query('art').innerHTML=`<svg viewBox="0 0 704 430" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.3" aria-label="小屋布置图">${backdrop}<g stroke="#7b4c32">${items}</g>${spots}<g stroke="#7b4c32" pointer-events="none">${ghost}</g></svg>`;
      query('list').innerHTML=inventory.filter(([id])=>figures.has(id)===showDolls).map(([id,title,level])=>{
        prepare(id);
        const caption=showDolls?title.replace(/(纪念)?手办$/,'').replace('星夜花园来信','星夜花园'):title;
        const locked=!allowed.includes(id);
        const item=`<svg viewBox="-60 -113 120 144" stroke="#7b4c32" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${art[id]}</svg>`;
        return b('pick:'+id,`${item}<span>${caption}</span>${locked?`<small>${level} 件</small>`:id in pos?'<i>✓</i>':''}`,`aria-pressed="${active===id}" aria-label="${title}${locked?`，需获得${level}件道具`:id in pos?'，已摆放':'，未摆放'}" ${locked?'disabled':''}`);
      }).join('');
      query('info').textContent=message||(active&&preview<0?'小屋已摆满。先选一件家具或手办，点「收回」腾出空位。':active?`选中了${titles[active]}。点地板上的加号摆放，或在下方预览位置。`:`点家具就能移动或收好。${api.photo?'点墙上的相框查看合照。':'已收集 '+u+' / 8 件道具。'}`);
      query('actions').innerHTML=active?b('next','换个位置')+(preview>=0&&preview!==pos[active]?b('put','放在这里','class="mbhome-primary"'):'')+(active in pos?b('store','收回'):'')+b('cancel','取消'):b('undo','撤销上一步',undo?'':'disabled')+`<span>已摆放 ${used.length} / ${allowed.length}</span>`;
    }
    function press(evt){
      const el=evt.target.closest('[data-room]');if(!el||el.disabled||!mount.contains(el))return;
      const [key,id]=el.dataset.room.split(':');
      if(key==='photo'){api.sfx('tap');api.photoClick?.();return;}
      if(key==='show'){showDolls=id==='dolls';select('');}
      else if(key==='pick'&&allowed.includes(id)){select(active===id?'':id);}
      else if(key==='cancel'){select('');}
      else if(key==='next'&&active){preview=nextSpot(preview);}
      else if((key==='put'||key==='spot')&&active){
        const n=key==='put'?preview:Number(id);
        if(!Number.isInteger(n)||n<0||n>=16||Object.values(pos).includes(n))return;
        return commit(()=>{pos[active]=n;},`${titles[active]}摆好了，布置已保存。`);
      } else if(key==='store'&&(active in pos)){
        return commit(()=>{delete pos[active];},`${titles[active]}已收回，可以随时再摆出来。`);
      } else if(key==='undo'&&undo){
        Object.keys(pos).forEach(name=>delete pos[name]);
        Object.assign(pos,undo);undo=null;select('');api.save({version:1,positions:{...pos}});api.sfx('tap');render('已恢复上一次的布置。');return;
      } else return;
      api.sfx('tap');render();
    }
    function keypress(evt){
      if(evt.target.matches('.mbhome-photo')&&(evt.key==='Enter'||evt.key===' ')){
        evt.preventDefault();if(!evt.repeat)press(evt);
      }
    }
    mount.addEventListener('click',press);mount.addEventListener('keydown',keypress);render();
    return ()=>{mount.removeEventListener('click',press);mount.removeEventListener('keydown',keypress);mount.remove();};
  };
})();

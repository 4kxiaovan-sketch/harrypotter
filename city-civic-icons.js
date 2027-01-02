// Repeatable inline portraits and enamel civic seals. No shared SVG identifiers.
(()=>{
 'use strict';
 const cream='#fff3cc',white='#fffdf0',gold='#ffcd66',bronze='#9e5126',ink='#263a4c';
 const style=(f,s,w=1.7)=>' fill="'+f+'"'+(s?' stroke="'+s+'" stroke-width="'+w+'"':'');
 const path=(d,...paint)=>'<path d="'+d+'"'+style(...paint)+'/>';
 const line=(d,s,w)=>path(d,'none',s,w);
 const dot=(x,y,r,...paint)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"'+style(...paint)+'/>';
 const oval=(x,y,w,h,...paint)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'"'+style(...paint)+'/>';
 const group=(t,body)=>'<g transform="'+t+'">'+body+'</g>';
 const repeat=(n,fn)=>Array.from({length:n},(_,k)=>fn(k)).join('');
 const sparkle=(x,y,r=1)=>group('translate('+x+' '+y+') scale('+r+')',path('M0-6Q.7-1 4 0Q.7 1 0 6Q-.7 1-4 0Q-.7-1 0-6',white));
 function frame(sky,body){
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">'+
   dot(50,50,48,sky)+body+dot(50,50,46,'none',gold,5)+dot(50,50,44,'none',bronze,1.3)+
   line('M6 50A44 44 0 0 1 88 27',cream,2.2)+dot(50,50,48,'none','#744128',2.4)+'</svg>'
 }
 function flower(x,y,r,c){
  return group('translate('+x+' '+y+') scale('+r+')',repeat(6,k=>group('rotate('+k*60+')',oval(0,-4.3,3,4.5,c,bronze,.65)))+dot(0,0,3.4,gold,bronze,1)+dot(-1,-1,1,white))
 }
 function face(id){
  const skin=['#ffdeb0','#efb27a','#ffceaa'][id],shade=['#eb995e','#c57145','#ea8972'][id],brow=['#203a46','#773b2b','#642137'][id];
  const eyes=repeat(2,k=>{
   const iris=['#156577','#487040','#803549'][id];
   return group('translate('+(k?61:39)+' 49) scale('+(k?1:-1)+' 1)',
    line(id===1?'M-4-8Q1-11 5-8':'M-4-8Q2-12 6-9',brow,1.9)+
    oval(0,0,4.4,5.9,white)+oval(-.6,0,3.7,5.6,iris)+oval(-.7,-1,3.2,4,'#332636')+
    line(id===1?'M-4-3Q0-8 4-3':'M-4-3Q.5-8 5-4L7-5',brow,1.9)+
    dot(-1.8,-2.7,1.5,white)+dot(.8,2.6,.8,cream)+oval(4,8,4.5,2.2,id===1?'#df845d':'#fb9879'))
  });
  return oval(27,52,5.8,6.6,skin,brow)+oval(73,52,5.8,6.6,skin,brow)+
   path('M26 42Q26 20 50 20T74 42L73 52Q72 68 50 71Q28 68 27 52Z',skin,brow,2)+
   path('M27 43Q29 25 46 24Q70 20 73 40L72 52Q65 44 63 38Q53 42 46 39Q38 44 29 45L28 52Z',shade)+
   eyes+line('M49 55l-1 2 2 .6',shade,1.5)+
   (id===1?path('M44 60Q51 62 56 59Q51 69 44 60Z',white,brow,1.45):line(id?'M46 61Q51 65 56 60':'M46 61Q50 64 54 61',brow,1.7))
 }
 function jacket(c,edge,lapel){
  return path('M21 84Q24 70 43 66L57 66Q76 70 79 84Q50 108 21 84Z',c,edge,2)+
   path('M43 66L50 79L57 66L65 69L55 78L51 92H47L43 78L34 69Z',lapel,edge)+
   path('M43 67L50 76L57 67Z','#e2895a',edge,1)
 }
 function ocean(){
  const deep='#173652',hair='#1b5664',sea='#21889a';
  return frame('#94dfda',dot(42,47,36,'#d1f5e3')+sparkle(13,44,.8)+sparkle(85,28,.6)+
   path('M18 64Q22 60 19 48Q13 23 39 16Q53 9 65 19Q86 22 81 48Q79 60 84 64Q77 69 71 66L75 71Q65 77 50 71Q33 76 25 69L29 65Q24 68 18 64Z',hair,deep,2)+
   jacket(sea,deep,cream)+face(0)+
   path('M20 48Q14 29 33 19Q44 12 54 17Q69 11 78 28Q86 43 74 56Q69 37 60 33Q56 40 45 40L49 34Q42 40 31 41L34 36Q27 40 26 55Z',hair,deep,2)+
   path('M22 36Q26 20 46 20L40 23L47 23Q36 25 31 31L32 27ZM58 20Q70 19 76 32Q69 26 65 26L68 25Z','#378995')+
   path('M27 27Q50 3 76 25L73 29Q49 12 26 32Z',cream,deep,1.6)+
   path('M69 24l3-8 4 8 8 1-6 6 1 8-7-5-8 4 3-9-5-5Z',gold,bronze,1.4)+
   dot(72,27,2.6,white)+dot(73,58,2.3,gold,bronze,1)+
   group('rotate(29 30 74)',
    path('M12 66H39V69H55V79H39V82H12Z',deep,ink)+
    path('M14 66H35V82H14Z','#e59e38',bronze)+path('M16 67H34V72H16Z',gold)+
    oval(15,74,6.5,10,gold,bronze)+oval(14,74,4.6,7.7,'#227896',deep,1.5)+
    line('M12 73L15 70',white,1.9)+line('M37 67V81M51 70V78',gold,2.8))+
   path('M36 89Q31 85 35 81Q40 77 43 83Q45 88 41 91Z','#ffdeb0',bronze,1.5))
 }
 function garden(){
  const dark='#523224',hair='#8c4629';
  return frame('#c9df89',dot(56,51,36,'#fff0aa')+sparkle(16,55,.85)+sparkle(85,47)+
   jacket('#497b49',dark,'#ffcf55')+face(1)+
   path('M25 48L19 40L25 39Q23 28 43 24L68 25Q83 29 74 42L76 49Q68 45 67 38L64 41L57 34Q49 41 42 39L46 34Q37 41 31 40L28 48Z',hair,dark,2)+
   group('rotate(-6 50 30)',
    path('M23 31Q29 8 46 9Q72 4 77 31Z','#edaf4f',dark,2)+
    path('M29 22Q46 6 68 16Q41 9 32 28Z',cream)+
    path('M26 22Q49 17 74 22L76 30Q53 26 24 31Z','#437445',dark,1.6)+
    path('M11 35Q16 26 49 26Q85 25 89 34Q91 42 68 35Q52 30 30 37Q9 44 11 35Z','#fac969',dark,2)+
    line('M17 34Q38 23 81 31',cream,2)+
    path('M29 26Q12 28 16 16Q27 16 29 26Z','#3f9961','#365838',1.4)+flower(31,23,.98,white))+
   repeat(2,k=>dot(29+42*k,74,2.6,gold,dark,1.2))+
   path('M61 90Q58 81 47 81Q50 89 61 90Q70 88 76 78Q66 78 61 90Z','#7bb347','#39582f',1.6)+
   line('M61 88Q65 71 76 67','#39582f',2.7)+flower(74,70,1.3,'#ff9d46')+
   repeat(6,k=>dot((k<3?32:62)+k%3*2.7,k%3===1?56:58,.85,'#a95133')))
 }
 function opera(){
  const dark='#552038',wine='#992c43',red='#dd443b';
  return frame('#ffb581',dot(43,48,36,'#ffdc9b')+sparkle(85,43)+sparkle(14,51,.8)+
   path('M17 61Q11 53 20 45Q10 20 44 17Q84 11 81 44Q91 54 82 62Q85 73 72 72Q61 78 48 69Q23 80 17 68Z','#73243e',dark,2)+
   jacket(red,dark,cream)+face(2)+
   path('M24 53Q13 38 24 26L66 20Q88 26 74 53Q71 37 56 33Q43 42 32 38L36 34Q30 35 24 53Z',wine,dark,2)+
   path('M32 33Q44 23 56 26Q50 33 32 33ZM61 28Q68 26 74 37Z','#c94a57')+
   group('rotate(10 50 23)',
    path('M24 28L20 17Q43 5 61 12L63 27Z',red,dark,2)+path('M24 22Q40 15 63 18V26L24 28Z',gold,dark,1.3)+
    path('M16 30Q30 19 67 23Q77 27 71 29Q45 25 22 36Z',wine,dark,2)+
    path('M63 26Q53 5 72 6L69 11L76 9Q75 22 63 26Z',cream,bronze,1.5)+
    line('M62 27L70 13',bronze,1.2)+dot(62,24,4,gold,dark,1.4))+
   repeat(2,k=>path('M'+(26+k*48)+' 56l3 5-3 4-3-4Z',gold,bronze,1.2))+
   group('rotate(-6 50 81)',
    path('M25 73H74V86Q50 99 25 86Z',wine,dark,2)+
    repeat(6,k=>line('M'+(39+k*4)+' 74V90',k%2?dark:gold,2.2))+
    path('M24 70H37V89L24 85Z',cream,dark,1.8)+
    repeat(4,k=>line('M30 '+(74+k*3.6)+'H36',ink,1.9))+
    path('M62 70H75V86L62 90Z',red,dark,2)+repeat(3,k=>dot(68,74+k*5,1.5,cream))))
 }
 const seals=[
  // Tidal laboratory, with a shell sampler and a glass gallery.
  frame('#147f91',dot(50,48,34,'#62ced1')+sparkle(21,34)+sparkle(79,28,1.2)+
   path('M33 44Q15 29 29 25Q31 17 41 20Q50 11 59 20Q69 17 71 25Q85 29 67 44Z',cream,ink,2.3)+
   line('M49 43L31 26M50 43L41 20M50 43L59 20M51 43L69 26',bronze,1.7)+
   path('M25 49H75V73H25Z','#155d78',ink,2.5)+
   path('M22 50Q29 39 50 39T78 50V54H22Z',gold,ink,2)+
   line('M32 54V71M68 54V71',cream,3.2)+
   path('M39 63Q48 54 56 62L62 58V69L56 65Q48 73 39 63Z','#ff9850',bronze,1.2)+dot(45,63,1.5,ink)+
   path('M16 71Q24 66 33 71T50 71T67 71T84 71L73 80Q65 78 58 82Q50 86 42 82Q35 78 27 80Z','#2aabbc')+
   line('M16 71Q24 66 33 71T50 71T67 71T84 71M34 79Q42 75 50 79T66 79',white,2.8)),
  // A stack of hanging gardens with flowering treetops.
  frame('#80c9b2',dot(50,47,34,'#d5eaa8')+dot(64,30,11,'#ffe18f')+sparkle(18,43)+sparkle(81,39)+
   path('M42 78V32H57V78Z','#eff4d0','#305549',2.3)+
   repeat(3,k=>group('translate(0 '+k*14+')',
    path(k%2?'M44 39Q39 28 51 28Q56 19 66 28Q77 26 74 39Z':'M27 39Q20 31 34 29Q37 17 47 26Q59 24 57 39Z',k%2?'#6dba56':'#228561','#305549',2)+
    path(k%2?'M39 36H79L74 44H39Z':'M21 36H61V44H26Z',gold,'#305549',2)+
    flower(k%2?61:42,30,.65,k%2?'#ff7157':cream)))+
   path('M20 75Q18 67 27 67Q33 57 42 70Q46 64 54 71Q62 60 72 68Q84 64 80 75Q73 81 67 78Q61 86 50 81Q32 84 32 78Q23 83 20 75Z',white,'#457f7e',2)),
  // The opera's pearl fan, stage curtains and central arch.
  frame('#8f354c',dot(50,48,34,'#c95a55')+sparkle(18,35)+sparkle(82,35)+
   repeat(5,k=>group('rotate('+(k-2)*23+' 50 54)',oval(50,36,9,19,cream,bronze,2)))+
   path('M21 44Q50 34 79 44L75 74H25Z','#70273e',ink,2.4)+
   path('M23 46L46 42Q40 57 33 60Q40 63 37 74H25ZM77 46L54 42Q60 57 67 60Q60 63 63 74H75Z','#ed5346',gold,2)+
   line('M22 44Q50 34 78 44M23 74H77M30 80H70',gold,4)+
   path('M49 65V48L60 45V52L53 54V64Q53 70 46 70Q39 68 44 64Z',cream)+
   dot(50,38,6,gold,bronze)+dot(50,38,3,white)),
  // Moored passenger airship.
  frame('#6299bf',dot(48,48,34,'#a7dfed')+dot(63,29,14,gold)+
   line('M19 69H35M23 75H48M60 71H77',white,3)+
   group('rotate(-12 50 50)',
    line('M34 52L40 68H57L65 52',ink,2)+
    path('M36 62H63L57 69H40Z',bronze,ink,2)+
    path('M64 42L78 29H85L80 45L85 59H77L63 49Z','#df583d',ink,2.4)+
    oval(45,44,31,17,cream,ink,2.5)+
    path('M21 34Q16 44 22 54L31 59Q24 44 31 29ZM43 27Q36 45 43 61H52Q47 44 53 28ZM61 30Q58 44 62 58L70 54Q68 41 70 34Z','#e65f39')+
    line('M18 45Q43 55 74 45','#ae513e',1.8)+
    line('M23 37Q37 30 59 35',white,2.4)+dot(45,65,1.6,cream)+dot(53,65,1.6,cream))+sparkle(23,28)),
  // Aurora above the brass observatory.
  frame('#202d57',path('M15 38Q44 35 39 16Q49 35 71 14L74 19Q66 42 47 29Q31 51 15 38Z','#4dc5b2')+
   line('M20 36Q34 36 39 23Q55 39 70 20','#aeefbe',2.5)+sparkle(21,50)+sparkle(47,17,.6)+sparkle(80,54)+
   path('M29 61A21 21 0 0 1 71 61Z','#517bae',cream,2.7)+
   line('M47 40Q32 56 40 66M55 40Q67 56 60 66',gold,2)+
   path('M28 62H72V75H28Z','#70476c',cream,2)+line('M24 76H76M27 62H73',gold,3.8)+
   repeat(5,k=>dot(34+k*8,69,2.3,cream))+
   group('rotate(-33 50 48)',
    path('M47 43L78 39V57L47 53Z',gold,ink,2)+line('M72 41V55',bronze,3)+
    oval(78,48,3.7,9,'#6eddde',ink,1.8)+dot(77,45,1.7,white)+dot(49,48,5.6,bronze,cream,2))),
  // A tiered beacon overlooking the city.
  frame('#30385f',dot(50,46,33,'#994661')+dot(50,46,25,'#ec8354')+dot(50,46,19,gold)+
   sparkle(22,36)+sparkle(80,48,.85)+sparkle(65,18,.7)+
   path('M20 74V57H30V65H71V55H81V74Q52 85 20 74Z',ink)+
   repeat(2,k=>line('M25 '+(63+k*7)+'h2M74 '+(63+k*7)+'h2',gold,3))+
   path('M32 78V61H37V47H41V33H59V47H63V61H68V78Z',ink,cream,2)+
   repeat(3,k=>line('M'+(45-4*k)+' '+(40+14*k)+'h'+(10+8*k),gold,5))+
   line('M36 47H64M32 61H68M27 78H73',cream,2.8)+
   path('M50 11L54 22L65 25L55 29L50 38L45 29L35 25L46 22Z',gold,bronze,1.6)+dot(50,25,4,white))
 ];
 const portraits=[ocean(),garden(),opera()];
 window.civicPortrait=id=>portraits[Number(id)]||portraits[0];
 window.civicSeal=id=>seals[Number(id)]||seals[0]
})();

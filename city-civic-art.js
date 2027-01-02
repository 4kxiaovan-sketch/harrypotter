// One-tile civic landmarks. Each call shares the city's geometry and current lot transform.
window.StarbayCivicArt=function(id,level,tools){
 'use strict';
 const {box,ball,post,piece,night,gold,cream,slate}=tools;
 const pi=Math.PI,sides=[-1,1],ink=0x183852,bronze=0xba6e3c;
 const warm=night?'#ffd379':0xf4ab45,glass=night?'#95eafb':0x478cb2;
 const gem=(...p)=>piece('gem',...p);
 // Put a row of framed windows around the drum, leaving a bay for the entrance.
 function windows(n,r,y,h,color,skipDoor=false){
  for(let j=skipDoor?1:0;j<n;j++){
   const a=j*2*pi/n,x=Math.sin(a)*r,z=Math.cos(a)*r;
   box(color,x,y,z,r*3.75/n,h,.032,0,a)
  }
 }
 function steps(){
  for(let j=0;j<3;j++)box(j===2?cream:0xe3ba83,0,.055+.03*j,.43-.046*j,.36-.034*j,.044,.116)
 }
 function lanterns(){
  if(level<2)return;
  for(const k of sides){
   const x=.368*k;
   post(ink,x,.157,.357,.023,.23);
   post(gold,x,.239,.357,.052,.03);
   ball(warm,x,.308,.357,.056,.065,.056);
   piece('pine',slate,x,.388,.357,.068,.065,.068)
  }
 }
 if(id==='tideLab'){
  // A curved seawater gallery, with a school of fish around its glazed wall.
  post(ink,0,.106,0,.428,.151);
  post(cream,0,.212,0,.445,.071);
  post(night?'#248994':0x2ba9b7,0,.407,0,.369,.338);
  for(let j=0;j<7;j++){
   const a=(j+.5)*2*pi/7;
   post(cream,.37*Math.sin(a),.421,.37*Math.cos(a),.022,.384);
   if(j>0){
    const b=j*2*pi/7,x=Math.sin(b)*.369,z=Math.cos(b)*.369,y=.406+.044*Math.cos(3*b);
    ball(j%2?0xff9d36:0xffde82,x,y,z,.081,.046,.031,0,b);
    gem(j%2?0xff6637:gold,x-.084*Math.cos(b),y,z+.084*Math.sin(b),.042,.053,.027,0,b)
   }
  }
  steps();lanterns();
  box(ink,0,.281,.37,.186,.315,.073);
  box(glass,0,.277,.412,.126,.257,.017);
  post(cream,0,.604,0,.442,.087);
  post(0x127386,0,.675,0,.41,.061);
  ball(0x62cfd2,0,.684,0,.32,.205,.32);
  // The shell-shaped sampler on the roof is open to the sky.
  for(const k of sides){
   ball(cream,.154*k,.829,0,.115,.298,.16,-.71*k);
   ball(0x197d91,.184*k,.804,0,.117,.283,.151,-.71*k)
  }
  gem(night?'#65f9ff':0x0ac5e4,0,1.049,0,.11,.201,.11);
  if(level>=3)for(let j=0;j<8;j++){
   const a=j*pi/4;
   ball(warm,.399*Math.sin(a),.685,.399*Math.cos(a),.021)
  }
  if(level>=4)for(const k of sides){
   post(bronze,k*.261,.888,-.245,.019,.444);
   ball(level>=5?glass:gold,k*.261,1.126,-.245,.054)
  }
  if(level>=5)post(gold,0,.91,0,.078,.044);
  return 1.255
 }
 if(id==='skyGarden'){
  // Three planted terraces cantilever from a glass lift.
  post(0x467467,0,.105,0,.419,.152);post(cream,0,.185,0,.442,.055);
  post(glass,0,.692,-.066,.127,1.004);
  for(const k of sides)post(gold,k*.113,.703,.015,.021,1.044);
  steps();lanterns();
  box(ink,0,.3,.27,.188,.246,.085);box(warm,0,.289,.316,.124,.186,.022);
  for(const [j,[x,y,z,r]] of [[-.18,.471,.082,.278],[.162,.812,-.062,.298],[-.05,1.158,-.076,.315]].entries()){
   post(0x247363,x,y-.086,z,r*.68,.145);
   post(cream,x,y,z,r,.093);
   post(0x6aa64b,x,y+.051,z,r*.972,.047);
   post(bronze,x,y+.176,z,.028,.221);
   const c=[0x77b639,0xff8879,0x3eac6c][j];
   for(const k of sides)ball(c,x+k*.072,y+.295,z,.124,.103,.138);
   ball(j===1?0xffbe9b:0xadd852,x,y+.383,z,.131,.137,.134);
   for(let k=0;k<3;k++){
    const a=(k-1)*.74,dx=x+Math.sin(a)*r,dz=z+Math.cos(a)*r;
    ball(k===1?0x307e56:0x60aa55,dx,y-.018,dz,.04,.09+.038*(j===k),.046);
    if(k===1||level>=3)ball(night?'#fff9aa':0xffc14f,dx,y+.047,dz+.022,.032)
   }
   if(level>=4)post(gold,x,y-.051,z,r*.96,.028)
  }
  if(level>=5)for(const k of sides)gem(warm,k*.19,1.436,-.074,.042,.09,.042);
  return 1.69
 }
 if(id==='opera'){
  // A scalloped pearl fan rises behind the red velvet balcony.
  const red=0xac3249;
  box(0xa1533d,0,.12,0,.843,.182,.659);
  box(red,0,.416,-.004,.77,.504,.588);
  box(ink,0,.345,.305,.598,.371,.041);
  for(let j=-1;j<=1;j++)box(warm,j*.174,.313,.33,.142,.308,.024);
  steps();lanterns();
  for(const k of sides){
   for(const x of [.088,.266])post(cream,k*x,.348,.352,.023,.403);
   for(let j=-1;j<=1;j++)box(warm,k*.387,.43,j*.155,.024,.196,.087);
   box(gold,k*.389,.584,0,.032,.043,.586)
  }
  box(gold,0,.557,.329,.731,.059,.148);
  box(red,0,.614,.321,.704,.069,.139);
  for(let j=-3;j<=3;j++){
   const a=j*.196,x=.454*Math.sin(a),h=.535+.424*Math.cos(a);
   ball(j%2?0xffdda3:cream,x,h,-.075,.127,.361-Math.abs(j)*.022,.293,-a);
   ball(j%2?0xd8514c:red,x,h-.049,-.108,.13,.34-Math.abs(j)*.022,.293,-a);
   if(level>=3)ball(warm,x,h+.044,.214,.027)
  }
  ball(gold,0,.661,.263,.147,.147,.081);
  ball(red,0,.661,.319,.109,.109,.055);
  gem(warm,0,.661,.378,.055,.078,.013);
  if(level>=4)for(const k of sides){
   post(ink,k*.331,.797,-.272,.017,.571);
   gem(level>=5?warm:gold,k*.331,1.109,-.272,.052,.108,.052)
  }
  if(level>=5)gem(gold,0,1.355,-.075,.057,.113,.057);
  return level>=5?1.48:1.33
 }
 if(id==='airPort'){
  // Passenger terminal and a moored, striped dirigible.
  const orange=0xe35b29,blue=0x237786;
  box(slate,0,.114,0,.841,.159,.643);
  box(cream,0,.308,0,.751,.278,.571);
  for(let j=-2;j<=2;j++)box(j===0?ink:glass,.134*j,.309,.286,.108,j===0?.342:.153,.032);
  steps();lanterns();
  box(blue,0,.479,0,.87,.089,.713);
  box(gold,0,.538,0,.808,.031,.644);
  for(const k of sides){
   post(blue,k*.318,.74,0,.037,.394);
   post(cream,k*.318,.902,0,.065,.072);
   box(ink,k*.079,.896,0,.021,.283,.021,k*-.38);
   for(let j=-1;j<=1;j++)box(glass,k*.38,.316,j*.148,.027,.14,.092)
  }
  box(bronze,0,.814,0,.337,.139,.178);
  for(let j=-1;j<=1;j++)box(warm,j*.09,.821,.095,.063,.072,.018);
  ball(orange,0,1.189,0,.45,.235,.232);
  for(const k of sides){
   ball(cream,k*.157,1.189,0,.062,.226,.223);
   box(blue,-.37,1.19,.17*k,.14,.026,.187,0,k*.29);
   if(level>=3)ball(warm,.318*k,.966,0,.04)
  }
  box(blue,-.379,1.303,0,.119,.218,.044,.36);
  ball(gold,.446,1.189,0,.034);
  if(level>=4)for(const k of sides){
   ball(blue,.016,1.036,k*.186,.108,.05,.056);
   if(level>=5)box(gold,.12,1.036,k*.186,.021,.21,.021,0,0,k*.48)
  }
  return 1.44
 }
 if(id==='aurora'){
  // Copper ribs and a working axis angled through the dome.
  const violet=0x443a80;
  post(slate,0,.167,0,.38,.26);post(gold,0,.309,0,.397,.044);
  post(cream,0,.539,0,.356,.412);windows(12,.354,.558,.222,glass,true);
  steps();lanterns();
  box(ink,0,.294,.349,.145,.335,.062);
  box(warm,0,.286,.383,.093,.282,.027);
  post(violet,0,.762,0,.427,.098);post(gold,0,.831,0,.398,.055);
  ball(violet,0,.86,0,.381,.39,.381);
  ball(0x152043,0,.866,0,.093,.398,.391);
  for(const k of sides)ball(bronze,k*.098,.856,0,.022,.39,.374);
  const a=.61;
  function scope(color,t,r,h){
   post(color,0,.942+Math.cos(a)*t,Math.sin(a)*t-.017,r,h,0,0,a)
  }
  scope(ink,.342,.089,.591);
  scope(bronze,.376,.122,.119);
  scope(cream,.527,.104,.247);
  scope(gold,.659,.129,.067);
  scope(night?'#79f6fe':0x2a9fc0,.697,.098,.021);
  if(level>=3)for(let j=0;j<8;j++)gem(warm,.374*Math.sin(j*pi/4),1.003,.374*Math.cos(j*pi/4),.028,.049,.028);
  if(level>=4)for(const k of sides){
   post(bronze,k*.277,.917,-.241,.018,.428);
   gem(level>=5?glass:gold,k*.277,1.169,-.241,.063,.129,.063)
  }
  if(level>=5)post(gold,0,.419,0,.364,.035);
  return 1.6
 }
 if(id==='beaconHall'){
  // A stepped lantern tower with inset windows and an illuminated crown.
  const deep=0x115564;
  steps();lanterns();
  for(let j=0;j<3;j++){
   const y=.273+j*.393,w=.671-j*.129;
   box(deep,0,y,0,w,.39,w);box(gold,0,y+.166,0,w+.042,.035,w+.042);
   piece('roof',j===2?bronze:0x217279,0,y+.23,0,(w+.12)*.704,.126,(w+.12)*.704);
   for(const k of sides){
    for(const edge of sides){
     const v=edge*w*.306;
     box(cream,k*w*.466,y,v,.057,.352,.043);
     box(cream,v,y,k*w*.466,.043,.352,.057);
    }
    box(warm,0,y,k*w*.5,w*.46,.225,.016);
    box(warm,k*w*.5,y,0,.016,.225,w*.46)
   }
   if(level>=3)for(const k of sides)box(bronze,0,y,k*(w*.5+.012),.022,.229,.016)
  }
  box(ink,0,.277,.349,.183,.294,.044);
  box(warm,0,.265,.377,.121,.248,.018);
  post(gold,0,1.361,0,.167,.06);
  gem(night?'#fff0a2':0xffb53e,0,1.489,0,.13,.175,.13);
  if(level>=4)for(const k of sides)gem(warm,.157*k,1.434,0,.04,.115,.04);
  if(level>=5)for(const k of sides)gem(warm,0,1.434,.157*k,.04,.115,.04);
  piece('pine',deep,0,1.639,0,.093,.103,.093);ball(gold,0,1.724,0,.04);
  return 1.77
 }
 return 0
};

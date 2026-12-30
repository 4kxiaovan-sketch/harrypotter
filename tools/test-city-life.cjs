'use strict';
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const input=process.argv[2]||'index.html';
const url=new URL(input.startsWith('http')?input:pathToFileURL(input).href);
url.searchParams.set('starbayDev','1');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:440,height:820},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   const official='mistbell.save.v1',test='mistbell.starbay.dev.v1';
   if(!localStorage.getItem(official))localStorage.setItem(official,JSON.stringify({version:1,journey:{intro:7},position:[-.53,2.23],sound:false}));
   if(!localStorage.getItem(test)){
    const lots=Array(1024).fill(null),add=(x,z,id)=>{lots[z*32+x]={id,lv:1,rot:0}};
    add(16,15,'hall');
    for(let x=12;x<=24;x++)add(x,16,'road');
    add(13,15,'tram');add(23,15,'tram');add(15,17,'home');add(17,17,'baker');add(21,15,'drop');
    localStorage.setItem(test,JSON.stringify({lots,money:1600,inventory:Array(12).fill(10),night:false}))
   }
  });
  await page.goto(url.href);
  await page.locator('#boot').waitFor({state:'hidden'});
  await page.locator('#navmap').tap();await page.locator('#sailCity').tap();
  const act=k=>page.locator('[data-bay="'+k+'"]:visible').first().tap();
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.starbay.dev.v1')));
  const panel=()=>page.locator('.baySheet h2').innerText();
  const life=async()=>{await act('people');await act('life')};
  await page.locator('#bay .bayTop').waitFor();
  const i=(x,z)=>z*48+x;
  assert.equal((await state()).lots.length,2304);
  assert.equal((await state()).lots[i(23,15)].id,'tram');
  await act('finance');await act('testTools');await act('testWeather:snow');
  assert.equal(await page.locator('#bay').getAttribute('data-weather'),'snow');
  await act('life');await act('daily');await act('dailyClaim');
  assert.equal((await state()).inventory[0],9);
  await act('dismiss');await life();await act('festival');await act('festivalStart');
  assert.equal((await state()).festival,1);
  await act('dismiss');await act('people');await act('watch:0');await act('talk');
  await act('gift:0');assert.equal((await state()).friends[0].score,4);
  await act('dismiss');await act('cancel');
  async function inspect(x,z){
   const [px,py]=await page.evaluate(({x,z})=>new Promise(resolve=>{
    const proto=THREE.Scene.prototype,old=proto.onBeforeRender;
    proto.onBeforeRender=function(...args){
     const camera=args[2];
     if(camera.isOrthographicCamera){
      proto.onBeforeRender=old;
      const p=new THREE.Vector3(x,.18,z).project(camera);
      resolve([(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2])
     }
     old.apply(this,args)
    }
   }),{x,z});
   await page.touchscreen.tap(px,py)
  }
  await act('center');await inspect(15,17);await act('interior:'+i(15,17));await act('decor:1');
  assert.equal((await state()).rooms[i(15,17)],'书柜');
  await act('dismiss');await act('cancel');await inspect(17,17);await act('interior:'+i(17,17));
  for(let step=0;step<3;step++)await act('recipe:'+step);
  assert((await state()).crafts.includes('baker'));
  await act('dismiss');await act('cancel');await life();await act('parkOffice');await act('parkFee:'+i(21,15));
  assert.equal((await state()).rides[i(21,15)].fee,5);
  await act('dismiss');await life();await act('transit');await act('startStop:'+i(13,15));await act('rideStop:'+i(23,15));
  await act('stopTransit');await act('cancel');await life();await act('terrain');await act('ground:plaza');
  await inspect(16,17);
  assert.equal((await state()).terrain[i(16,17)],'plaza');
  await act('cancel');await life();await act('ruinTrip');assert.equal(await panel(),'沉潮遗迹');
  for(const a of [1,0,2])await act('runeRuin:'+a);
  assert.equal((await state()).ruin,true);
  await act('dismiss');await act('cancel');await act('finance');await act('testTools');
  for(const ride of ['drop','carousel']){
   await act('demo:'+ride);
   for(let a=0;a<3;a++)await act('rideCatch');
   assert.match(await page.locator('.bayBody').innerText(),/3 \/ 3/);
   await act('dismiss');await act('finance');await act('testTools');
  }
  assert.deepEqual(errors,[]);
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.save.v1')).city),undefined);
  console.log('PASS old map migration, weather, festival, gifts, home decor, bakery, ticket fee, tram, terraforming, ruins and two new rides');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});

'use strict';
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const input=process.argv[2]||'index.html';
const url=new URL(input.startsWith('http')?input:pathToFileURL(input).href);
url.searchParams.set('starbayDev','1');url.searchParams.set('previewAll','1');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const p=await browser.newPage({viewport:{width:390,height:782},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(12000);
 const act=k=>p.locator('[data-bay="'+k+'"]:visible').first().tap();
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.starbay.dev.v1')));
 const cameraPose=()=>p.evaluate(()=>new Promise(resolve=>{
  const proto=THREE.Scene.prototype,previous=proto.onBeforeRender;
  proto.onBeforeRender=function(...args){
   const camera=args[2];
   if(camera.isPerspectiveCamera){
    proto.onBeforeRender=previous;
    resolve(camera.position.toArray())
   }
   previous.apply(this,args)
  }
 }));
 const normal=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.save.v1')).city);
 const sail=async()=>{await p.locator('#sailCity').tap();await p.locator('#bay .bayTop').waitFor()};
 const shot=async name=>{await p.waitForTimeout(260);await p.screenshot({path:'work/starbay-'+name+'.png'})};
 try{
  if(url.protocol==='file:')await p.context().setOffline(true);
  await p.addInitScript(()=>{
   const key='mistbell.save.v1';
   if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({version:1,journey:{intro:7},position:[-.53,2.23],sound:false}))
  });
  await p.goto(url.href);await p.locator('#boot').waitFor({state:'hidden'});await sail();
  const baseline=await normal();
  assert.equal((await state()).lots.length,48*48);
  const grant=await p.evaluate(()=>starbayDebug.grant({coins:50000,allGoods:200,goods:{plank:3}}));
  assert.equal(grant.coins,50520);assert.equal(grant.goods.plank,203);
  assert.equal((await state()).inventory[1],203);
  await p.evaluate(()=>{try{starbayDebug.grant({coins:1,goods:{typo:5}})}catch{}});
  assert.equal((await state()).money,50520);
  await act('overview');await shot('map');
  await act('center');
  await p.locator('.baySpeech:visible').first().waitFor();await shot('speech');
  await act('people');await act('watch:0');await act('eyes');
  await act('pauseWalk');await act('talk');
  assert.equal(await p.locator('.bayPanel h2').textContent(),'哈利');
  await act('dismiss');await shot('eyes');await act('cancel');
  await act('road');await act('suggest');await act('place');await act('cancel');
  const extended=await state();assert.equal(extended.roads,1);
  // Connect three long streets in the isolated fixture, so every large ride
  // can use the real catalog, preview and construction path.
  await p.evaluate(()=>{
   const key='mistbell.starbay.dev.v1',s=JSON.parse(localStorage.getItem(key));
   for(let x=3;x<=29;x++)s.lots[16*StarbayRules.N+x]={id:'road',lv:1,rot:0};
   for(let z=20;z<=28;z++)s.lots[z*StarbayRules.N+15]={id:'road',lv:1,rot:0};
   localStorage.setItem(key,JSON.stringify(s))
  });
  await act('exit');await sail();
  async function build(id){
   await act('catalog');await act('tab:5');await act('build:'+id);
   await act('planTurn');await act('planTurn');await act('planTurn');await act('planTurn');
   await act('suggest');await act('place');
   const index=(await state()).lots.findIndex(b=>b?.id===id);
   assert(index>=0);
   // A moving resident's speech bubble can cover the entrance at the screen center.
   const point=await p.waitForFunction(()=>{
    for(const [x,y] of [[195,390],[195,373],[212,390],[178,390],[195,405]]){
     if(document.elementFromPoint(x,y)?.closest('.bayField'))return [x,y]
    }
   });
   await p.touchscreen.tap(...await point.jsonValue());
   await p.locator('.bayFoot [data-bay="ride:'+index+'"]').tap();
   return index
  }
  const before=(await state()).money;
  await build('lantern');await shot('lantern');
  for(const i of [0,2,1])await p.locator('.bayTargets [data-bay="rune:'+i+'"]').tap();
  assert.equal((await state()).rideScores.lantern,3);
  assert.equal((await state()).money,before-180+30);
  await act('dismiss');await act('cancel');
  await build('airship');await shot('airship');
  for(let j=0;j<3;j++)await p.touchscreen.tap(195,320);
  assert.equal((await state()).rideScores.airship,3);await act('dismiss');await act('cancel');
  await build('broom');await shot('broom');
  for(const n of [0,-1,1,-1,0])await p.touchscreen.tap(195+125*n,320)
  assert.equal((await state()).rideScores.broom,5);
  await act('dismiss');await act('cancel');
  await build('ferris');await shot('ferris');
  for(let j=0;j<3;j++)await p.touchscreen.tap(195,320);
  assert.equal((await state()).rideScores.ferris,3);await act('dismiss');await act('cancel');
  const coaster=await build('coaster');await shot('coaster');
  for(let j=0;j<3;j++)await p.touchscreen.tap(195,320);
  assert.equal((await state()).rideScores.coaster,3);
  await p.emulateMedia({reducedMotion:'no-preference'});
  await p.locator('.baySheet [data-bay="ride:'+coaster+'"]').tap();
  const position=await cameraPose();await p.waitForTimeout(650);
  const moved=await cameraPose();
  assert(Math.hypot(...moved.map((n,i)=>n-position[i]))>.04,'the coaster follows its track in normal motion mode');
  await p.locator('.bayRide summary').tap();
  const checkpoint=p.locator('[data-bay=hands][data-ready=true]');
  for(let j=0;j<3;j++){
   await checkpoint.waitFor();
   if(j===0){
    await shot('coaster-crest');
   }
   await checkpoint.tap();
   if(j===0)await shot('coaster-drop');
  }
  await p.locator('.baySheet h2').filter({hasText:'潮汐过山车'}).waitFor();
  assert.match(await p.locator('.baySheet .bayNote').first().textContent(),/3 \/ 3/);
  await act('dismiss');await act('exit');assert.deepEqual(await normal(),baseline);
  await p.reload();await p.locator('#boot').waitFor({state:'hidden'});await sail();
  assert.equal((await state()).rideScores.airship,3);
  assert.deepEqual(errors,[]);
  console.log('PASS 48×48 map, resident bubbles and first-person dialogue, five playable attractions, rewards and isolated debug save');
 }catch(err){console.error(err,errors);await shot('attractions-error').catch(()=>{});process.exitCode=1}
 finally{await browser.close()}
})();

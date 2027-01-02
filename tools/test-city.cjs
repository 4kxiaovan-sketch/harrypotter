'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const input=process.argv[2]||'index.html',url=input.startsWith('http')?input:require('url').pathToFileURL(input).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const p=await browser.newPage({viewport:{width:375,height:667},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const errors=[],files=[];p.on('pageerror',e=>errors.push(e.stack));p.on('request',r=>{if(/\/city[.-]/.test(r.url()))files.push(r.url())});
 const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.save.v1'))),s=async()=>(await save()).city;
 const tap=css=>p.locator(css).first().tap(),act=k=>tap('[data-bay="'+k+'"]');
 const sail=async()=>{await tap('#navmap');await tap('#sailCity');await p.locator('#bay .bayTop').waitFor()};
 const wait=async ms=>p.waitForTimeout(ms),shot=async name=>{await wait(280);await p.screenshot({path:'work/bay-test-'+name+'.png'})};
 const claim=async()=>{await act('tasks');await act('claim')};
 const advance=ms=>p.evaluate(t=>{window.elapsed=(window.elapsed||0)+t},ms);
 p.setDefaultTimeout(7500);
 try{
  await p.addInitScript(()=>{const now=Date.now;Date.now=()=>now()+(window.elapsed||0)});
  if(url.startsWith('file:'))await p.context().setOffline(true);
  await p.goto(url);await p.click('#mayorForm [type=submit]');await p.click('#enterMist');await p.locator('#boot').waitFor({state:'hidden'});
  await p.locator('button').filter({hasText:'跳过序章'}).first().tap();await tap('.jnode.now');await tap('.xbtn:not(.back)');
  assert.equal(files.length,0);const old=await save();
  await sail();assert.equal((await s()).money,520);await shot('start');
  await act('people');assert.equal(await p.locator('.bayNeighbor:enabled').count(),3);
  await act('watch:0');
  for(const name of ['哈利','赫敏','咕噜']){
   assert.equal(await p.locator('.bayPlan>b').textContent(),name);
   await act('next')
  }
  await act('turn');await act('prev');await act('cancel');
  await act('tasks');await act('guide');await act('place');await act('cancel');
  assert.equal((await s()).roads,1);
  await claim();await act('guide');await act('place');assert.equal((await s()).built,1);
  await claim();await act('guide');await act('batch:0');assert.equal((await s()).jobs.length,3);
  await act('dismiss');await act('exit');await p.reload();await p.click('#enterMist');await advance(32000);await sail();
  await act('work');await act('collect');assert.equal((await s()).inventory[0],9);
  await act('dismiss');await claim();await act('guide');await act('produce:1');
  assert.equal((await s()).inventory[0],7);
  await advance(21000);await act('collect');await act('dismiss');await claim();
  await act('guide');await act('upgrade');await act('cancel');
  assert.ok((await s()).lots.some(b=>b?.lv===2));assert.equal((await s()).inventory[1],0);
  await claim();await act('guide');await act('place');await claim();await act('dismiss');
  await advance(70000);await wait(680);await act('finance');await act('tax');
  assert.ok((await s()).collected>0);await act('dismiss');await claim();await act('dismiss');
  await act('orders');await act('send');assert.equal((await s()).orders,1);await act('dismiss');
  console.log('PASS offline return, production, taxes, guide, upgrade, resident order');
  await act('center');await act('road');await p.touchscreen.tap(187,169);await act('place');await act('cancel');
  const before=await s();assert.equal(before.roads,2);
  await p.touchscreen.tap(187,169);await act('relocate');await p.touchscreen.tap(127,171);await act('place');
  assert.notDeepEqual((await s()).lots,before.lots);
  await p.touchscreen.tap(127,171);await act('remove');await act('confirm');assert.equal((await s()).money,before.money+2);
  await act('night');await act('turn');await act('zin');await act('zout');await act('layers');await shot('network');
  await act('layers');await act('center');await act('layers');
  const progress=await s();await act('exit');await tap('#enterMist');
  assert.deepEqual((await save()).wardrobe,old.wardrobe);assert.equal((await save()).coins,old.coins);
  await p.setViewportSize({width:812,height:375});await tap('#navmap');await shot('map-landscape');
  assert.ok(await p.locator('.mapart').evaluate(e=>e.clientWidth>300));await tap('#sailCity');await act('catalog');await act('tab:1');
  await act('dismiss');await p.setViewportSize({width:320,height:568});await shot('compact');
  assert.equal(await p.locator('#bay').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  const restored=await s();assert.deepEqual(restored.lots,progress.lots);assert.equal(restored.night,true);
  await p.keyboard.press('Escape');await p.locator('#bay').waitFor({state:'detached'});assert.deepEqual(errors,[]);
  console.log('PASS touch construction, moving, recycling, camera, landscape map, compact city and island save');
 }catch(e){console.error(e,errors,(await p.locator('body').innerText()).slice(-400));await shot('error');process.exitCode=1}finally{await browser.close()}
})()

'use strict';
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const p=await browser.newPage({viewport:{width:375,height:667},isMobile:true,hasTouch:true});
 p.setDefaultTimeout(15000);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.save.v1')));
 const tap=s=>p.locator(s).first().tap();
 const pick=t=>p.locator('#overlay button').filter({hasText:t}).first().tap();
 const wait=s=>p.locator(s).first().waitFor();
 const advance=ms=>p.evaluate(n=>{window.introOffset+=n},ms);
 try{
  const input=process.argv[2]||'index.html',live=input.startsWith('https://');
  if(!live)await p.context().setOffline(true);
  await p.addInitScript(()=>{
   const now=Date.now;
   window.introOffset=0;
   Date.now=()=>now()+window.introOffset;
  });
  await p.goto(live?input:pathToFileURL(input).href,{timeout:60000});await p.click('#mayorForm [type=submit]');await p.click('#enterMist');
  await pick('走下列车');await wait('#coach');
  assert.equal(await p.locator('#act').isVisible(),false);
  await advance(5100);await wait('#ui.prompting');
  await advance(10000);await wait('#pawTrail svg');
  await advance(15000);await wait('#coach:has-text("绵绵：")');
  await advance(30000);await wait('#coach:has-text("示范")');
  // Touch the actual envelope below the pin while its animated ring is active.
  const pin=await p.locator('#questPin').boundingBox();
  await p.touchscreen.tap(pin.x+pin.width/2,pin.y+pin.height+16);
  await wait('.unfold');assert.equal((await save()).journey.intro,2);
  await p.reload();await p.click('#enterMist');await wait('.unfold');
  await pick('收入背包');await wait('.delivery');
  await p.setViewportSize({width:320,height:568});
  await tap('.panel .xbtn');await wait('#coach');
  const coach=await p.locator('#coach').boundingBox();
  for(const selector of ['#navmap','#dock']){
   const box=await p.locator(selector).boundingBox();
   assert(coach.y+coach.height<=box.y,'Guide overlaps '+selector);
  }
  await tap('#prefs');await pick('脚印与停留提示');await tap('.panel .xbtn');
  await advance(65000);await wait('#coach');
  assert.equal((await save()).journey.coaching,false);
  assert.equal(await p.locator('#pawTrail svg').count(),0);
  await p.reload();await p.click('#enterMist');await tap('.delivery');await wait('.jobjects');
  console.log('PASS direct envelope tap, idle cues, coaching preference, bag recovery');
  await pick('旧行李箱');assert.equal((await save()).journey.opened,0);
  await pick('信件柜');await p.reload();await p.click('#enterMist');await wait('.findings .found');
  assert.equal((await save()).journey.opened,2);
  await pick('书桌');await pick('旧行李箱');await pick('苹果');
  assert.equal((await save()).journey.intro,4);
  await pick('钥匙');await pick('没有读到，所以没有寄出');await wait('.underlined');
  assert.equal((await save()).coins,30);
  await pick('寄过信，但有人阻拦');await wait('.firstLight');await p.reload();await p.click('#enterMist');
  await pick('打开魔法星图');await wait('.firstHint');
  assert.equal((await save()).coins,60);
  await pick('序章回忆');await pick('体验邮局寻物');await pick('书桌');await pick('信件柜');
  await pick('旧行李箱');await pick('钥匙');await pick('寄过信，但有人阻拦');
  assert.equal((await save()).coins,60);
  assert.equal((await save()).decor.filter(k=>k==='arrival').length,1);
  console.log('PASS alternate order, wrong answers, resume, one-time rewards');
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.setViewportSize({width:667,height:375});
  await p.addInitScript(()=>localStorage.removeItem('mistbell.save.v1'));await p.reload();await p.click('#mayorForm [type=submit]');await p.click('#enterMist');
  await pick('走下列车');await advance(16000);await wait('#pawTrail svg');
  assert.equal(await p.locator('#pawTrail svg').first().evaluate(e=>getComputedStyle(e).animationName),'none');
  await tap('#coach');await wait('.unfold');await tap('.panel .xbtn');
  await tap('#prefs');await pick('跳过序章');await pick('跳过并打开星图');await tap('.panel .xbtn');
  assert.equal((await save()).journey.intro,7);
  assert.equal((await save()).coins,30);
  assert.equal(await p.locator('#coach').isVisible(),false);
  assert.deepEqual(errors,[]);
  console.log('PASS landscape, reduced motion, skip and cleanup');
 }catch(err){console.error((await p.locator('body').innerText()).slice(-420));throw err}
 finally{await browser.close()}
})();

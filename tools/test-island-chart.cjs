'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const input=process.argv[2]||'index.html';
const url=input.startsWith('https:')?input:require('node:url').pathToFileURL(input).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.save.v1')));
  p.setDefaultTimeout(12000);
  const check=async name=>{
   await p.locator('.seaChart').waitFor();
   await p.waitForTimeout(200);await p.screenshot({path:'work/chart-'+name+'.png'});
   assert(await p.locator('.chartPort,.chartResume').evaluateAll(els=>els.every(el=>{
    const b=el.getBoundingClientRect();
    return b.left>=0&&b.top>=0&&b.bottom<=innerHeight&&b.right<=innerWidth&&el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
   })),name)
  };
  await p.goto(url);await p.click('#mayorForm [type=submit]');await check('new');
  assert.equal(await p.locator('.chartResume').count(),0);
  await p.tap('#sailCity');await p.locator('#boot').waitFor({state:'hidden'});
  assert.equal((await state()).lastIsland,'city');assert.equal((await state()).journey.intro,0);
  await p.tap('[data-bay=night]');const night=(await state()).city.night;
  await p.tap('[data-bay=exit]');await check('return');
  await p.reload();await p.locator('#sailCity.recent').waitFor();
  for(const [width,height] of [[320,568],[667,375],[1024,768],[768,1024],[1440,840]]){
   await p.setViewportSize({width,height});await check(width)
  }
  await p.tap('.chartResume');await p.locator('[data-bay=exit]').waitFor();
  assert.equal((await state()).city.night,night);
  await p.tap('[data-bay=exit]');await p.tap('#enterMist');
  await p.getByText('走下列车',{exact:true}).click();
  assert.equal((await state()).lastIsland,'home');
  await p.tap('#navmap');await p.locator('#enterMist.recent').waitFor();await p.reload();
  await p.locator('#enterMist.recent').waitFor();await p.tap('.chartResume');
  await p.locator('#navmap').waitFor();assert.equal((await state()).journey.intro,1);
  assert.deepEqual(errors,[]);console.log('PASS chart, direct first visit, saved island, re-entry, city and prologue progress')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

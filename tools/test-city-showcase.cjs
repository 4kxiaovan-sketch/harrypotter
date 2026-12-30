'use strict';
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const input=process.argv[2]||'index.html';
const url=new URL(input.startsWith('http')?input:pathToFileURL(input).href);
global.window=global;
require('../city-rules.js');
const R=StarbayRules,raw=R.referenceCity(),{s,m}=R.create(raw);
assert.deepEqual(s.lots,raw.lots);
assert.deepEqual(new Set(s.lots.filter(Boolean).map(b=>b.id)),new Set(Object.keys(R.catalog)));
assert.equal(m.active.size,s.lots.filter(Boolean).length);
assert.equal(m.net.size,s.roads+1);
assert.equal(m.ratio,1);
assert.equal(s.jobs.length,R.goods.length);
assert.equal(Object.keys(s.rides).length,7);
assert.equal(Object.keys(m.details).length,100);
assert.ok(Object.values(m.details).every(h=>!h.noise&&h.happy===100));
assert.ok(R.missions.every(t=>t[2](s,m)));
assert.ok(!m.occupied.has(R.ruinGate));
for(const i of Object.keys(s.terrain))if(m.occupied.has(+i)){
 assert.equal(s.terrain[i],'water');assert.equal(s.lots[i].id,'road')
}
const trial=R.create(raw),bridge=R.at(25,23);
assert.equal(trial.s.terrain[bridge],'water');
assert.equal(trial.remove(bridge),'');
assert.equal(trial.s.terrain[bridge],'water');
assert.equal(trial.buildRoads([bridge]).error,'');
assert.ok(trial.m.net.has(bridge));
for(const [a,b] of R.districts)assert.equal(s.lots[R.at(a,b)].id,'road');
require('node:fs').mkdirSync('work',{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const wide=process.argv.includes('--gallery');
  const page=await browser.newPage(wide?{viewport:{width:1360,height:820}}:{viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,1500))});
  await page.addInitScript(()=>{
   const official='mistbell.save.v1',test='mistbell.starbay.dev.v1';
   localStorage.setItem(official,JSON.stringify({version:1,journey:{intro:7},position:[-.53,2.23],sound:false}));
   const lots=Array(2304).fill(null),put=(x,z,id)=>{lots[z*48+x]={id,lv:1,rot:0}};
   put(16,15,'hall');put(16,16,'road');
   localStorage.setItem(test,JSON.stringify({lots,money:314}));
  });
  await page.goto(url.href);await page.locator('#boot').waitFor({state:'hidden'});
  const act=k=>page.locator('[data-bay="'+k+'"]:visible').first().click();
  const saves=()=>page.evaluate(()=>['mistbell.save.v1','mistbell.starbay.dev.v1'].map(k=>JSON.parse(localStorage.getItem(k)).city||JSON.parse(localStorage.getItem(k))).map(v=>[v.money,v.lots]));
  const prefix=wide?'work/bay-wide-':'work/starbay-';
  const shot=name=>page.screenshot({path:prefix+name+'.png'});
  async function capture(name){
   await page.waitForTimeout(380);
   const [photo]=await Promise.all([page.waitForEvent('download'),act('snapshot')]);
   assert.match(photo.suggestedFilename(),/星湾岛-.*\.png$/);
   await photo.saveAs(prefix+name+'.png');await act('photo')
  }
  await page.locator('#navmap').click();await page.locator('#sailCity').click();
  await act('finance');
  assert.equal(await page.locator('[data-bay=openShowcase]').count(),0);
  for(let j=0;j<7;j++)await act('guideTap');
  await act('enterTest');
  const baseline=await saves();assert.equal(baseline[1][0],314);
  const start=Date.now();
  await act('openShowcase');await page.locator('[data-bay=cityTour]').waitFor();
  await page.waitForFunction(()=>!document.querySelector('#bay').closest('[inert]'));
  console.log('Showcase mount ms',Date.now()-start);
  await shot('showcase');
  assert.equal(await page.evaluate(()=>starbayDebug.grant({coins:333}).coins),50333);
  await act('cityTour');await act('cityTour:3');await shot('tour');
  assert.equal(await page.locator('.bayTour button').count(),R.districts.length);
  assert.ok(await page.locator('.bayBody').evaluate(el=>el.scrollWidth<=el.clientWidth));
  await act('tourFocus');await shot('show-park');
  await act('cityTour');await act('tourWalk');
  await page.locator('[data-bay="ride:'+R.at(35,9)+'"]').waitFor();
  await shot('show-walk');await act('cancel');
  for(let j=0;j<R.districts.length;j++){
   if(j===3)continue;
   if(j===5){
    await act('cityTour');await act('cityTour:5');await act('tourFocus');
    await page.waitForTimeout(400);await shot('lake');
    if(wide){
     await act('zin');await act('zin');
     await page.keyboard.press('p');await capture('spring')
    }
    await act('finance');await act('season:2');await act('photo');await capture('autumn');
    await act('finance');await act('season:0');await act('dismiss')
   }
   await act('cityTour');await act('cityTour:'+j);await act('tourWalk');
   if(j===5){
    await shot('lake-walk');
    if(wide){await act('photo');await capture('walk')}
   }
   if(j===9)await page.locator('[data-bay=ruin]').waitFor();
   await act('cancel')
  }
  if(wide){
   await act('cityTour');await act('cityTour:5');await act('tourFocus');
   await act('zin');await act('zin');
   for(const [season,weather,hour,name] of [[1,'rain',750,'summer'],[3,'snow',1200,'winter']]){
    await act('finance');await act('season:'+season);await act('testTools');
    await act('testWeather:'+weather);await act('testTime:'+hour);await act('dismiss');
    await page.keyboard.press('p');await capture(name)
   }
  }
  assert.deepEqual(await saves(),baseline);
  await act('leaveShowcase');await page.locator('[data-bay=openShowcase]').waitFor();
  assert.deepEqual(await saves(),baseline);
  await act('exitTest');await page.locator('[data-bay=tasks]').waitFor();
  assert.equal(await page.evaluate(()=>typeof window.starbayDebug),'undefined');
  assert.deepEqual(errors,[]);
  console.log('Showcase OK',m.pop,'residents,',m.active.size,'connected sites');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

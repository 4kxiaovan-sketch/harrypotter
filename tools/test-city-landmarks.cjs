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
  const page=await browser.newPage({viewport:{width:1040,height:820}});
  const errors=[];page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,1500))});
  await page.addInitScript(()=>{
   let offset=0;const now=Date.now;Date.now=()=>now()+offset;window.advance=ms=>offset=ms;
   const official='mistbell.save.v1',test='mistbell.starbay.dev.v1';
   localStorage.setItem(official,JSON.stringify({version:1,journey:{intro:7},position:[-.53,2.23],sound:false}));
  });
  page.setDefaultTimeout(12000);
  require('node:fs').mkdirSync('work',{recursive:true});
  await page.goto(url.href);await page.locator('#boot').waitFor({state:'hidden'});
  await page.locator('#navmap').click();await page.locator('#sailCity').click();
  const act=k=>page.locator('[data-bay="'+k+'"]:visible').first().click();
  const shot=async name=>{
   await page.waitForTimeout(420);
   await page.screenshot({path:'work/wonder-'+name+'.png'})
  };
  await page.locator('#bay .bayTop').waitFor();
  await page.evaluate(()=>{starbayDebug.grant({coins:50000,allGoods:200})});
  await page.setViewportSize({width:390,height:844});
  await act('catalog');await act('tab:6');await shot('catalog');
  await act('wonder:eiffel');await shot('plan');await act('build:eiffel');await act('suggest');await act('place');
  await shot('foundation');
  for(const [ms,label] of [[82000,'主体'],[162000,'装饰'],[245000,'竣工']]){
   await page.evaluate(t=>advance(t),ms);
   await page.locator('.bayProgress').filter({hasText:label}).waitFor()
  }
  await page.locator('[data-bay^="deck:"]').click();
  await act('floor:0');await act('floor:2');await act('descend');await act('cancel');
  await act('finance');await act('testTools');await act('openShowcase');await act('cityTour');await act('cityTour:10');await act('tourWalk');await shot('street');assert(await page.locator('.bayContact [data-bay^="deck:"]').isVisible());await act('cancel');
  await page.setViewportSize({width:1280,height:820});
  await act('cityTour');await act('cityTour:10');await act('tourFocus');await shot('district');
  await act('catalog');await act('tab:6');await act('wonder:eiffel');
  await page.locator('[data-bay^="locate:"]').first().click();
  await page.locator('[data-bay^="deck:"]').click();
  await page.emulateMedia({reducedMotion:'reduce'});await shot('summit');
  await act('descend');await act('cancel');await act('night');await shot('night');
  assert.deepEqual(errors,[]);
  console.log('PASS building, timing, observation deck, tour, night')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

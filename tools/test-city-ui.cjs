'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const input=process.argv[2]||'index.html';
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:375,height:667},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(15000);
  await p.addInitScript(()=>{
   localStorage.setItem('mistbell.save.v1',JSON.stringify({version:1,journey:{intro:7},sound:false}));
   const now=Date.now;window.elapsed=0;Date.now=()=>now()+window.elapsed
  });
  await p.goto(input.startsWith('https:')?input:require('url').pathToFileURL(input).href,{timeout:60000});
  await p.locator('#boot').waitFor({state:'hidden'});
  await p.tap('#navmap');await p.tap('#sailCity');
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.save.v1')).city);
  const act=k=>p.locator('[data-bay="'+k+'"]:visible').first().tap();
  const shot=async name=>{
   await p.waitForTimeout(200);
   await p.screenshot({path:'work/port-'+name+'.png'});
   assert(await p.locator('.bayOffice,.bayTools,.bayBody').evaluateAll(els=>els.every(e=>e.scrollWidth<=e.clientWidth+1)),name)
  };
  await act('work');await shot('work');
  await p.locator('.bayShort [data-bay="source:0"]').first().tap();
  await shot('source');assert.equal(await p.locator('.bayLot').first().getAttribute('data-bay'),'build:wood');
  await act('available');assert.equal(await p.locator('.bayLot:not(.available)').count(),0);
  await act('dismiss');await act('orders');await act('recipe:0');await act('workFilter:1');
  await act('produce:0');await act('dismiss');
  await p.evaluate(()=>window.elapsed+=12000);
  await p.locator('.bayHarvest').waitFor();await shot('ready');await act('quickCollect');
  assert.equal((await state()).inventory[0],3);
  await act('stock');await act('inStock');assert.equal(await p.locator('.bayLot').count(),1);
  await act('dismiss');await act('road');
  const before=await state();
  await p.touchscreen.tap(187,169);await p.touchscreen.tap(187,169);
  assert.equal((await state()).roads,before.roads+1);assert.equal((await state()).money,before.money-3);
  await act('cancel');
  await p.setViewportSize({width:320,height:568});
  await act('finance');await shot('finance');await act('dismiss');
  await act('catalog');await shot('small');await act('dismiss');
  await p.setViewportSize({width:667,height:375});
  await act('catalog');await shot('landscape');await act('dismiss');
  await p.setViewportSize({width:1024,height:760});
  await act('work');await shot('wide');
  assert.deepEqual(errors,[]);console.log('PASS material shortcuts, filters, quick collect, touch double tap, phone and desktop layouts')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

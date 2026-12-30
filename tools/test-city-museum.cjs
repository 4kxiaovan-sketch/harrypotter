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
   const official='mistbell.save.v1',test='mistbell.starbay.dev.v1';
   localStorage.setItem(official,JSON.stringify({version:1,journey:{intro:7},position:[-.53,2.23],sound:false}));
  });
  page.setDefaultTimeout(12000);
  require('node:fs').mkdirSync('work',{recursive:true});
  await page.goto(url.href);await page.locator('#boot').waitFor({state:'hidden'});
  await page.locator('#navmap').click();await page.locator('#sailCity').click();
  const act=k=>page.locator('[data-bay="'+k+'"]:visible').first().click();
  await act('catalog');await act('museum');
  const select=page.locator('.bayPicker select');
  const shot=async name=>{
   await page.waitForTimeout(350);
   await page.screenshot({path:'work/museum-'+name+'.png'});
   assert.ok(await page.locator('.baySheet').evaluate(e=>e.scrollWidth<=e.clientWidth&&e.scrollHeight<=e.clientHeight))
  };
  await shot('clock');
  await page.mouse.move(440,360);await page.mouse.down();await page.mouse.move(650,410);await page.mouse.up();
  await act('exhibit:plus');await act('exhibit:reset');
  await act('exhibit:next');assert.equal(await select.inputValue(),'home');
  await page.setViewportSize({width:390,height:844});
  await shot('home');await act('exhibit:level');await act('exhibit:light');await shot('night');
  await act('exhibit:light');await act('exhibit:clay');await shot('clay');await act('exhibit:clay');
  for(const id of ['flour','blossom','willow','bridge','pisaTower','bigBen','triumph','temple','eiffel']){
   await select.selectOption(id);await shot(id)
  }
  await act('exhibit:light');await shot('iron-night');
  await page.setViewportSize({width:812,height:375});
  await act('exhibit:season');await shot('wide');
  const ids=await select.locator('option').evaluateAll(all=>all.map(el=>el.value));
  for(const id of ids){
   await select.selectOption(id);assert.deepEqual(errors,[]);
   assert.match(await page.locator('.bayStage small').innerText(),/三角面/)
  }
  await act('museumBack');await act('museum');await page.keyboard.press('Escape');
  await page.locator('.bayField').waitFor();await act('catalog');await act('tab:1');
  assert.deepEqual(errors,[]);console.log('PASS',ids.length,'exhibits, controls and return to construction');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

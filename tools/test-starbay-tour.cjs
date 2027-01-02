'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),fs=require('node:fs');
const dir='work/starbay-2/tour';fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  for(const mobile of [false,true]){
   const page=await browser.newPage({viewport:mobile?{width:390,height:780}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile});
   page.setDefaultTimeout(14000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))});
   await page.addInitScript(()=>localStorage.setItem('mistbell.save.v1',JSON.stringify({version:1,journey:{intro:7},sound:false})));
   await page.goto(pathToFileURL(process.argv[2]||'index.html').href);
   if(await page.locator('html[data-starbay-tour]').count()){
    await page.locator('#bay.bayCinema').waitFor();
    await page.locator('.bayField').click();
    await page.locator('[data-bay=returnQuay]').click();
    await page.locator('[data-bay=exit]').click()
   }
   const act=k=>page.locator('[data-bay="'+k+'"]:visible').first().click();
   const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.save.v1')).city);
   const capture=async name=>{await page.waitForTimeout(1250);await page.screenshot({path:dir+'/'+(mobile?'mobile-':'desktop-')+name+'.png'})};
   await page.click('#sailCity');await page.locator('#bay .bayTop').waitFor();
   const original=await state();
   await act('cinema');await page.locator('#bay.bayCinema').waitFor();await capture('home');await page.keyboard.press('Escape');
   await act('finance');await act('shore');await capture('islet');await act('cinema');await page.locator('#bay.bayCinema').waitFor();
   await capture('harbor');await capture('panorama');
   await page.locator('.bayField').click();await page.locator('#bay:not(.bayCinema)').waitFor();
   await act('night');await act('cinema');await capture('night');await page.locator('.bayField').click();
   await act('center');await page.locator('[data-bay=exit]').waitFor();
   const after=await state();
   for(const k of ['lots','jobs','inventory','money','peak','rides','arcade'])assert.deepEqual(after[k],original[k],k);
   await act('finance');await act('shore');
   await act('catalog');await act('build:home');
   const {width,height}=page.viewportSize(),px=Math.min(width,height)/13;
   const a=width/2+.5*px,b=height/2+.5*px*Math.sin(.819);
   if(mobile){await page.touchscreen.tap(a,b);await page.touchscreen.tap(a,b)}
   else await page.mouse.dblclick(a,b);
   const built=await state();
   assert.equal(built.money,original.money-40);
   assert.equal(built.lots[original.islet+6*48+6].id,'home');
   await act('cancel');await act('exit');await page.locator('#sailCity').waitFor();
   await page.click('#sailCity');await page.locator('#bay .bayTop').waitFor();
   assert.deepEqual((await state()).lots,built.lots);
   assert.deepEqual(errors,[]);console.log('PASS',mobile?'touch':'desktop','cinema, connected islet, double build and island persistence');
   await page.close()
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

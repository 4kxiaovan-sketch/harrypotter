'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const source=process.argv[2]||'index.html';
const url=source.startsWith('https://')?source:require('node:url').pathToFileURL(source).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const errors=[];
  const page=async width=>{
   const p=await browser.newPage({viewport:{width,height:width===320?568:740}});
   p.setDefaultTimeout(10000);
   p.on('pageerror',err=>{console.error(err);errors.push(err.message)});
   await p.goto(url);await p.waitForSelector('#mayorForm');
   return p
  };
  const save=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.save.v1')));
  const submit='#mayorForm [type=submit]';
  const a=await page(390);
  await a.screenshot({path:'work/mayor-phone.png'});
  await a.keyboard.press('Escape');await a.reload();await a.waitForSelector('#mayorForm');
  await a.fill('#mayorName','   ');await a.click(submit);
  assert(await a.isVisible('#mayorName[aria-invalid]'));
  await a.fill('#mayorName','阿禾');await a.check('input[value="2"]');await a.click(submit);
  await a.reload();await a.waitForSelector('.mayorBadge');
  assert.deepEqual((await save(a)).profile,{name:'阿禾',avatar:2});
  await a.evaluate(()=>{
   const make=window.makeVillager;
   window.makeVillager=(id,look)=>{
    if(id==='绵绵')window.avatarInScene=look[6];
    return make(id,look)
   }
  });
  await a.click('#enterMist');await a.getByText('走下列车',{exact:true}).waitFor();
  assert.equal(await a.evaluate(()=>window.avatarInScene),2);
  assert.match(await a.innerText('#overlay'),/阿禾隔着车窗/);
  const b=await page(320);
  await b.fill('#mayorName','星星');await b.check('input[value="3"]');await b.click(submit);
  await b.click('#sailWarm');await b.waitForSelector('#wlTime:not(:empty)');
  assert.equal(await b.innerText('[data-warm=who0]'),'星星');
  await b.click('[data-warm=mayor]');await b.fill('#mayorName','晓星');await b.click(submit);
  await b.waitForSelector('#wlTime:not(:empty)');
  assert.equal(await b.innerText('[data-warm=who0]'),'晓星');
  await b.click('[data-warm=exit]');
  assert.match(await b.innerText('.mayorBadge'),/修改形象/);
  await b.screenshot({path:'work/mayor-chart.png'});
  await b.click('.mayorBadge');
  await b.setViewportSize({width:1050,height:740});
  await b.screenshot({path:'work/mayor-desktop.png'});
  await b.fill('#mayorName','小雨');await b.check('input[value="1"]');await b.click(submit);
  await b.reload();await b.waitForSelector('.chartResume');
  assert.deepEqual((await save(b)).profile,{name:'小雨',avatar:1});
  assert.equal((await save(b)).lastIsland,'warm');
  assert.deepEqual((await save(a)).profile,{name:'阿禾',avatar:2});
  const old=await browser.newPage();
  old.setDefaultTimeout(10000);
  old.on('pageerror',e=>errors.push(e.message));
  await old.addInitScript(()=>{
   if(!localStorage.getItem('mistbell.save.v1'))localStorage.setItem('mistbell.save.v1',JSON.stringify({
    version:1,coins:517,journey:{intro:7},lastIsland:'city'
   }))
  });
  await old.goto(url);await old.waitForSelector('#sailCity.recent');
  await old.click('.mayorBadge');assert.equal(await old.inputValue('#mayorName'),'绵绵');
  const coins=(await save(old)).coins;
  await old.fill('#mayorName','风铃');await old.click(submit);await old.reload();
  await old.waitForSelector('#sailCity.recent');
  const restored=await save(old);
  assert.equal(restored.profile.name,'风铃');assert.equal(restored.coins,coins);
  assert.equal(restored.journey.intro,7);
  await old.click('#enterMist');await old.click('#prefs');
  await old.getByText('修改形象和市长名字',{exact:true}).click();
  await old.press('#mayorName','Escape');
  await old.waitForSelector('.settings');
  assert.deepEqual(errors,[]);
  console.log('PASS independent browser profiles, first visit, naming, avatar selection, warm island and editing')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

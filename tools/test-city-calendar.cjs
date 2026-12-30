'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const input=process.argv[2]||'index.html';
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:375,height:667},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(20000);
  p.on('console',m=>{if(m.type()==='warning'&&m.text().includes('星湾岛载入失败'))console.error(m.text())});
  await p.addInitScript(()=>{
   if(!localStorage.getItem('mistbell.save.v1'))localStorage.setItem('mistbell.save.v1',JSON.stringify({version:1,journey:{intro:7},sound:false}));
   const patch=sessionStorage.getItem('patch');
   if(patch){
    const key='mistbell.save.v1',s=JSON.parse(localStorage.getItem(key));
    Object.assign(s.city,JSON.parse(patch));localStorage.setItem(key,JSON.stringify(s));sessionStorage.removeItem('patch')
   }
  });
  await p.goto(input.startsWith('https:')?input:require('url').pathToFileURL(input).href,{timeout:60000});
  await p.locator('#boot').waitFor({state:'hidden'});
  await p.tap('#sailCity');
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.save.v1')).city);
  const act=k=>p.locator('[data-bay="'+k+'"]:visible').first().tap();
  const shot=async name=>{
   await p.waitForTimeout(350);
   await p.screenshot({path:'work/season-'+name+'.png'});
   assert(await p.locator('.bayOffice,.bayBody,.bayPlan').evaluateAll(els=>els.every(e=>e.scrollWidth<=e.clientWidth+1)),name)
  };
  await act('calendar');await shot('calendar');await act('speed:0');
  assert.equal((await state()).speed,0);
  await act('almanac:1');await shot('closet');
  assert.equal(await p.locator('.bayAlbum button[data-bay^=fit]').count(),18);
  for(const key of ['seasonFit:0','seasonFit:1','seasonFit:2','seasonFit:3','fit:100','fit:118']){
   await act(key);await shot(key.replace(':','-'));
   if(key==='fit:118'){await act('next');await act('next');await shot('courier')}
   await act('endFit');
  }
  await act('dismiss');await act('people');await shot('list');
  for(const id of [0,1]){
   await act('watch:'+id);await act('talk');await act('dismiss');await act('cancel');await act('people')
  }
  await act('arrival:7');await shot('letter');await act('welcome:7');
  assert.equal((await state()).friends[7].welcomed,true);
  await act('dismiss');await act('calendar');await act('celebrate');
  assert.equal((await state()).medals,4);
  await act('almanac:1');await act('tailor:38');assert.equal((await state()).medals,1);
  await act('tailor:0');await act('tailor:38');assert.equal((await state()).medals,1);
  await act('dismiss');await act('exit');
  const restart=async patch=>{
   await p.evaluate(data=>{
    sessionStorage.setItem('patch',JSON.stringify(data))
   },patch);
   await p.reload();await p.tap('#sailCity');await p.locator('.bayTop').waitFor()
  };
  await restart({peak:100,day:120,minute:1439,speed:5});
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem('mistbell.save.v1')).city.day===121);
  assert.equal((await state()).reports.length,1);
  assert.equal((await state()).uniform,38);assert.equal((await state()).season,3);
  await act('people');assert.equal(await p.locator('.bayNeighbor:enabled').count(),5);
  await p.locator('[data-page=people] .bayRow button[data-bay^=arrival]').first().tap();
  await p.locator('[data-page=arrival]').waitFor();
  await act('dismiss');await act('exit');
  await restart({peak:850,day:67,minute:1201,speed:0,night:true});
  await shot('night');await act('calendar');await act('almanac:1');await act('fit:118');
  await p.setViewportSize({width:667,height:375});await act('turnFit:1');await shot('wide');
  await act('endFit');await act('dismiss');await p.setViewportSize({width:375,height:667});
  await act('people');assert.equal(await p.locator('.bayNeighbor:enabled').count(),8);
  await act('watch:3');await shot('fireworks');
  assert.deepEqual(errors,[]);console.log('PASS festive outfits, arrival letters, social event, population gates, New Year and save restoration')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

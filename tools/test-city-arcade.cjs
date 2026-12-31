'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const solve=require('./test-city-puzzles.cjs');
const input=process.argv[2]||'index.html';
const url=input.startsWith('https:')?input:require('url').pathToFileURL(input).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:375,height:667},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
  p.on('console',m=>{if(m.text().includes('星湾岛载入失败'))console.log(m.text())});
  p.setDefaultTimeout(12000);
  const city=StarbayRules.referenceCity();
  for(const b of city.lots)if(BayPuzzles.ids.includes(b?.id))b.lv=5;
  await p.addInitScript(save=>{
   if(!localStorage.getItem('mistbell.save.v1'))localStorage.setItem('mistbell.save.v1',JSON.stringify({version:1,city:save,journey:{intro:7},sound:false}))
  },city);
  const act=k=>p.locator('[data-bay="'+k+'"]:visible').first().tap();
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.save.v1')).city);
  const sail=async()=>{await p.tap('#sailCity');await act('tasks');await act('arcade')};
  async function shot(name){
   await p.waitForTimeout(200);await p.screenshot({path:'work/arcade-'+name+'.png'});
   const rect=await p.locator('.bayBody').evaluate(b=>[b.scrollWidth-b.clientWidth,b.scrollHeight-b.clientHeight]);
   assert(rect[0]<=1,name+' overflow '+rect);
   if(await p.locator('.paPlay').count())assert(rect[1]<=1,name+' vertical overflow '+rect)
  }
  await p.goto(url,{timeout:60000});await sail();await shot('hub');
  for(const id of BayPuzzles.ids){
   await act('puzzle:'+id);if(id==='clinic')await shot('levels');
   await act('round:1');await shot(id);
   if(id==='power'){
    const box=await p.locator('.paBoard').boundingBox();
    const session=await p.context().newCDPSession(p);
    for(const [type,x] of [['touchStart',.78],['touchMove',.55],['touchEnd',0]]){
     await session.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x:box.x+x*box.width,y:box.y+.5*box.height}]:[]})
    }
    await session.detach();
    await p.locator('.paScore span').filter({hasText:'1 步'}).waitFor();
    await act('round:1');
    await p.setViewportSize({width:320,height:568});await shot('small');
    await p.setViewportSize({width:667,height:320});await shot('wide');
    await p.setViewportSize({width:375,height:667})
   }
   if(id==='tram'){
    await p.setViewportSize({width:1024,height:720});await shot('desktop');
    await p.setViewportSize({width:375,height:667})
   }
   if(id==='school')await p.locator('.paGrid button.back').first().waitFor();
   const g=BayPuzzles.make(id,1),seq=solve(g);
   for(let i=0;i<seq.length;i++){
    const k=seq[i];
    if(id==='power')await p.keyboard.press(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][k]);
    else await act('tile:'+k);
    if(i%2&&['clinic','library','school'].includes(id)&&i+1<seq.length){
     await p.waitForTimeout(300);
     await p.waitForFunction(()=>!document.querySelector('.paGrid .clearing'))
    }
   }
   await p.locator('[data-page=arcadeResult]').waitFor();
   assert((await state()).arcade[id].stars[0]>0,id);
   if(id==='library')await shot('win');
   console.log('PASS',id);await act('arcade')
  }
  await act('puzzle:power');await act('marathon');
  await p.locator('[data-page=puzzle] h2').filter({hasText:'无限挑战'}).waitFor();
  await act('dismiss');await p.reload();await sail();
  for(const id of BayPuzzles.ids)assert((await state()).arcade[id].stars[0]>0);
  assert.deepEqual(errors,[]);console.log('PASS five games, layouts, saved rewards and re-entry')
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

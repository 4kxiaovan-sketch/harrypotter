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
  const touch=await p.context().newCDPSession(p);
  const dispatch=(type,points)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:points});
  const pos=async k=>{
   const r=await p.locator('[data-bay="tile:'+k+'"]').boundingBox();
   return {x:r.x+r.width/2,y:r.y+r.height/2}
  };
  async function drag(i,j,preview){
   const start=await pos(i),end=await pos(j);
   await dispatch('touchStart',[start]);
   for(const t of [.3,.7,1])await dispatch('touchMove',[{x:start.x+(end.x-start.x)*t,y:start.y+(end.y-start.y)*t}]);
   if(preview)await p.locator(preview).first().waitFor({timeout:2000});
   await dispatch('touchEnd',[])
  }
  async function undo(){
   await dispatch('touchStart',[{...await pos(5),id:0},{...await pos(6),id:1}]);
   await dispatch('touchEnd',[])
  }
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
    if(!i&&['clinic','school','library'].includes(id)){
     await drag(seq[0],seq[1],id==='clinic'?'.paTrace.valid':id==='school'?'.paAim':'.dragging');
     i++;
     await p.waitForTimeout(310);await p.waitForFunction(()=>!document.querySelector('.paGrid .clearing,.paGrid[data-busy]'));
     continue
    }
    const k=seq[i];
    if(id==='power')await p.keyboard.press(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][k]);
    else await act('tile:'+k);
    if(i%2&&['clinic','library','school'].includes(id)&&i+1<seq.length){
     await p.waitForTimeout(300);
     await p.waitForFunction(()=>!document.querySelector('.paGrid .clearing, .paGrid[data-busy]'))
    }
   }
  await p.locator('[data-page=puzzle] h2').filter({hasText:'· 2 关'}).waitFor();
  await act('puzzle:'+id);
   assert((await state()).arcade[id].stars[0]>0,id);
   if(id==='library')await shot('win');
   console.log('PASS',id);await act('arcade')
  }
  await act('puzzle:power');
  // Make the first random board reproducible without affecting the next draw.
  await p.locator('[data-bay=marathon]').evaluate(button=>{
   const random=Math.random;
   try{Math.random=()=>0;button.click()}finally{Math.random=random}
  });
  await p.locator('[data-page=puzzle] h2').filter({hasText:'无限挑战'}).waitFor();
  for(const k of solve(BayPuzzles.make('power',1)))await p.keyboard.press(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][k]);
  await p.locator('[data-page=puzzle] h2').filter({hasText:'无限挑战 · 第 2 关'}).waitFor();
  assert.equal((await state()).arcade.power.record,1);
  await act('dismiss');await p.reload();await sail();
  for(const id of BayPuzzles.ids)assert((await state()).arcade[id].stars[0]>0);
  assert.deepEqual(errors,[]);console.log('PASS five games, layouts, saved rewards and re-entry')
  // Exercise the later, building-gated mechanics with an isolated completed save.
  await p.addInitScript(()=>{
   const key='mistbell.save.v1',save=JSON.parse(localStorage.getItem(key));
   for(const id of ['tram','power','library'])save.city.arcade[id].stars=Array(20).fill(3);
   save.city.crystalPeak=64;localStorage.setItem(key,JSON.stringify(save))
  });
  await p.reload();await sail();
  await act('puzzle:tram');await act('round:20');await shot('express');
  const score=()=>p.locator('.paScore').innerText();
  const before=await score();
  await dispatch('touchStart',[await pos(3)]);await p.waitForTimeout(585);await dispatch('touchEnd',[]);
  await p.locator('.paGrid .blocked').waitFor();
  assert.equal(await score(),before);
  const tram=BayPuzzles.make('tram',20);
  await drag(2,1);assert.notEqual(await score(),before);await undo();assert.equal(await score(),before);
  await act('tile:'+Object.keys(tram.switches)[0]);await act('backStep');
  assert.equal(await score(),before);
  for(const k of solve(tram))await act('tile:'+k);
  await p.locator('[data-page=arcadeResult]').waitFor();
  await act('arcade');await act('puzzle:library');await act('round:10');await shot('delivery');
  await act('rulebook');await p.locator('.paGuide button').tap();
  const lesson=BayPuzzles.make('library',10),path=solve(lesson);
  assert.deepEqual(path.slice(0,2),[14,15]);
  const a=await p.locator('[data-bay="tile:14"]').boundingBox();
  await p.mouse.move(a.x+a.width/2,a.y+a.height/2);await p.mouse.down();
  await p.mouse.move(a.x+a.width*1.5,a.y+a.height/2,{steps:4});await p.mouse.up();
  const ready=()=>p.waitForFunction(()=>!document.querySelector('.paGrid[data-busy]'));
  await ready();
  for(const k of path.slice(2)){await act('tile:'+k);await ready()}
  await p.locator('[data-page=puzzle] h2').filter({hasText:'· 11 关'}).waitFor();
  await act('puzzle:library');
  await act('arcade');await act('puzzle:power');await shot('album');await act('round:4');await shot('beacons');
  const power=BayPuzzles.make('power',4),start=await score(),moves=solve(power);
  await drag(7,4);await p.locator('.paScore span').filter({hasText:'1 步'}).waitFor();
  await undo();assert.equal(await score(),start);
  for(const k of moves)await p.keyboard.press(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][k]);
  await p.locator('[data-page=puzzle] h2').filter({hasText:'· 5 关'}).waitFor();
  await act('puzzle:power');
  const earned=await state();
  await act('freePlay');
  const tiles=await p.locator('.paJewel b').allTextContents();
  assert.deepEqual(tiles,power.board.filter(Boolean).map(String));
  await p.keyboard.press('ArrowRight');
  await p.waitForTimeout(320);await act('puzzle:power');
  assert.deepEqual((await state()).arcade,earned.arcade);
  await p.emulateMedia({reducedMotion:'reduce'});
  await act('arcade');await act('puzzle:tram');await act('round:9');
  for(const k of solve(BayPuzzles.make('tram',9)))await act('tile:'+k);
  await p.locator('[data-page=puzzle] h2').filter({hasText:'· 10 关'}).waitFor();
  assert.deepEqual(errors,[]);console.log('PASS ordered stops, trial, turnout, delivery, drag combo, beacon, undo, continuation and reduced motion');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

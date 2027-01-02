'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const source=process.argv[2]||'index.html';
const url=source.startsWith('https://')?source:require('node:url').pathToFileURL(source).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  context.setDefaultTimeout(14000);
  const errors=[];
  context.on('page',p=>p.on('pageerror',e=>{errors.push(e.message);console.error(e)}));
  const p=await context.newPage(),act=k=>p.click('[data-bay="'+k+'"]');
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.save.v1')).city);
  const sail=async()=>{await p.click('#sailCity');await p.waitForSelector('#boot',{state:'hidden'});await p.waitForSelector('.bayTop')};
  await p.goto(url);await p.fill('#mayorName','星河');await p.click('#mayorForm [type=submit]');
  const other=await context.newPage();await other.goto(url);await other.waitForSelector('.seaChart');
  await p.bringToFront();await sail();
  await act('tasks');await act('guide');await act('place');await act('cancel');
  await act('tasks');await act('claim');await act('guide');await act('place');
  const built=await state();assert.equal(built.built,1);assert.equal(built.roads,1);
  async function check(step){
   const s=await state();
   assert(s,step+' lost city');
   assert.deepEqual(s.lots,built.lots,step+' changed lots');
   assert.equal(s.quest,built.quest);assert.equal(s.money,built.money);
   console.log('PASS',step)
  }
  await act('exit');await p.click('#sailWarm');await p.waitForSelector('#wlTime:not(:empty)');
  await p.click('[data-warm=exit]');await sail();await check('warm crossing');
  await act('exit');await p.click('#enterMist');await p.getByText('走下列车',{exact:true}).click();
  await p.click('#navmap');await sail();await check('first prologue crossing');
  await act('exit');await p.reload();await sail();await check('reload');
  await act('exit');
  await other.bringToFront();
  await other.waitForSelector('.saveConflict');
  await other.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
  await check('stale pagehide');
  await other.click('.saveConflict button');
  await other.click('#sailWarm');await other.waitForSelector('#wlTime:not(:empty)');
  await other.click('[data-warm=exit]');await check('switch in earlier tab');
  await other.close();await p.bringToFront();await p.reload();await sail();await check('reopen after earlier tab closed');
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

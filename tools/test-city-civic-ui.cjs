'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const p=await browser.newPage({viewport:{width:375,height:720},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 p.setDefaultTimeout(12000);
 const errors=[];
 p.on('requestfailed',r=>console.error(r.url(),r.failure()?.errorText));
 p.on('console',m=>{if(['error','warning'].includes(m.type()))console.error(m.text().slice(0,500))});
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 const url=process.argv[2]||'index.html';
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.save.v1')).city);
 const btn=k=>p.locator('[data-bay="'+k+'"]:visible').first();
 const act=k=>btn(k).tap();
 const panel=k=>p.locator('.baySheet [data-page="'+k+'"]');
 const enter=async()=>{await p.tap('#sailCity');await btn('civic').waitFor();await act('civic');await panel('civic').waitFor()};
 try{
  await p.addInitScript(()=>{
   const key='mistbell.save.v1';
   if(localStorage.getItem(key))return;
   const lots=Array(2304).fill(null),put=(i,id)=>lots[i]={id,lv:1,rot:0};
   put(736,'hall');
   for(let x=10;x<=22;x++)put(16*48+x,'road');
   for(const [x,id] of [[12,'wood'],[13,'mill'],[14,'home'],[15,'park'],[17,'water'],[18,'power']])put(15*48+x,id);
   const city={peak:4000,lots,terrain:{[14*48+19]:"water"},money:50000,inventory:Array(13).fill(50),quest:20};
   localStorage.setItem(key,JSON.stringify({version:1,journey:{intro:7},sound:false,city}))
  });
  await p.goto(/^https?:/.test(url)?url:pathToFileURL(url).href);
  await enter();
  assert.equal(await panel('civic').locator('.cvFriend').count(),3);
  await act('civic:1');
  assert.equal(await panel('civic').locator('.cvPlan').count(),6);
  await act('cvPlan:0');await act('cvBuild:0');await act('place');await act('cvFinish:0-2');
  await panel('cvWin').waitFor();
  const opened=await state();
  assert.equal(opened.civic.projects[0],2);assert.equal(opened.civic.rep,18);
  assert.equal(opened.lots.filter(l=>l?.id==='tideLab').length,1);
  assert.equal(opened.inventory[1],46);
  await act('cvFriend:0');await act('cvHire:0');
  assert.equal((await state()).civic.partner,0);
  console.log('PASS blueprint, opening and appointment');
  await act('cvJob:0');await panel('dispatch').waitFor();
  for(let step=0;step<25&&await panel('dispatch').count();step++){
   await act('sdHint');
   const hint=await p.locator('.sdText').textContent(),match=hint.match(/第 (\d+) 行、第 (\d+) 列/);
   assert(match,hint);
   await act('sdMove:'+((+match[1]-1)*5+Number(match[2])-1))
  }
  await panel('cvWin').waitFor();
  assert.equal((await state()).civic.rep,28);
  console.log('PASS star harbour route');
  await act('cvFriend:0');await act('civic:0');await act('cvFriend:2');await act('cvJob:2');
  await panel('cvWin').waitFor();await act('civic:2');
  const before=await state();
  await act('cvPrize:money');
  const after=await state();
  assert.equal(after.money,before.money+500);
  assert.equal(after.civic.prizes,1);
  assert.equal(after.civic.rep,36);assert.deepEqual(after.civic.jobs,[1,0,1]);
  assert(await btn('cvPrize:money').isDisabled());
  await p.reload();await enter();
  assert.deepEqual((await state()).civic,after.civic);
  await act('civic:1');await act('cvPlan:0');
  assert.match(await panel('cvPlan').textContent(),/已揭幕/);
  assert.equal(await btn('cvFinish:0-2').count(),0);assert.deepEqual(errors,[]);
  console.log('PASS theatre supplies, single reward, advisor and project persistence')
  await act('civic:1');await act('cvPlan:1');await act('cvBuild:1');
  await act('place');await act('cvFinish:1-2');await panel('cvWin').waitFor();
  await act('cvFriend:1');await act('civic:0');await act('cvConcert');
  assert(await btn('cvStartShow').isEnabled());
  const prepared=await state();
  await act('cvStartShow');
  const lit=await state();
  assert(lit.night&&lit.civic.lights);
  assert.equal(lit.civic.shows,1);
  assert.equal(lit.civic.rep,prepared.civic.rep+30);
  assert.equal(lit.medals,prepared.medals+2);
  assert.equal(lit.money,prepared.money+600);
  await act('civic');await act('cvConcert');
  assert(await btn('cvStartShow').isDisabled());
  await act('cvLights');assert.equal((await state()).civic.lights,false);
  await act('cvSee');assert.equal((await state()).civic.lights,true);
  await p.reload();await enter();await act('cvConcert');
  assert.match(await panel('cvConcert').textContent(),/双城星桥/);
  assert(await btn('cvStartShow').isDisabled());
  assert.deepEqual(errors,[]);
  console.log('PASS opening night, lights toggle and progress after reload')
 }catch(e){
  console.error((await p.locator('body').innerText()).slice(-1000));
  throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

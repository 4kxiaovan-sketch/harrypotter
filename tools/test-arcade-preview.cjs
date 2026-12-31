'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const solve=require('./test-city-puzzles.cjs');
const input=process.argv[2]||'index.html';
const url=input.startsWith('https:')?new URL(input):require('url').pathToFileURL(input);
url.searchParams.set('arcade','1');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:375,height:667},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
  p.on('console',m=>{if(m.type()==='error'||m.text().includes('星湾岛载入失败'))console.log(m.text().slice(0,220))});
  p.setDefaultTimeout(30000);
  await p.addInitScript(()=>{
   if(!localStorage.getItem('mistbell.save.v1'))localStorage.setItem('mistbell.save.v1','{"version":1,"coins":9876}')
  });
  const act=k=>p.locator('.baySheet [data-bay="'+k+'"]:visible').first().tap();
  const hub=()=>p.locator('.paEntry').first().waitFor();
  await p.goto(url.href,{timeout:90000});await hub();
  await p.screenshot({path:'work/arcade-preview.png'});
  assert.equal(await p.locator('.paEntry').count(),5);
  for(const id of BayPuzzles.ids){
   const n=BayPuzzles.games[id][1];
   await act('puzzle:'+id);
   assert.equal(await p.locator('.paLevels button:enabled').count(),n,id);
   await act('round:'+n);await p.locator('.paPlay.'+id).waitFor();
   await act('puzzle:'+id);await act('arcade');
   console.log('PASS',id,n)
  }
  await act('puzzle:tram');await act('round:9');
  for(const i of solve(BayPuzzles.make('tram',9)))await act('tile:'+i);
  await p.locator('[data-page=puzzle] h2').filter({hasText:'· 10 关'}).waitFor();
  await p.reload({timeout:90000});await hub();
  const stored=await p.evaluate(()=>[localStorage.getItem('mistbell.save.v1'),JSON.parse(localStorage.getItem('mistbell.arcade.preview.v1')).city.arcade.tram.stars]);
  assert.equal(stored[0],'{"version":1,"coins":9876}');
  assert.equal(stored[1][8],3);assert(!stored[1][0]);
  await act('switchArcade');await p.tap('#sailCity');await p.tap('[data-bay=tasks]');await act('arcade');await act('puzzle:power');
  assert.equal(await p.locator('.paLevels button:enabled').count(),1);
  assert.deepEqual(errors,[]);console.log('PASS preview, isolated progress and return to normal game',url.href)
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

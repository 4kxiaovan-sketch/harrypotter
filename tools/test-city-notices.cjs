'use strict';
global.window=global;
require('../city-rules.js');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:390,height:780},isMobile:true,hasTouch:true});
  p.setDefaultTimeout(12000);
  const city=StarbayRules.create().s;
  city.lots[880]={id:'lantern',rot:3,lv:1};
  city.jobs=[{g:1,i:733,end:Date.now()-2000}];
  await p.addInitScript(city=>localStorage.setItem('mistbell.save.v1',JSON.stringify({version:1,city,journey:{intro:7},sound:false})),city);
  await p.goto(pathToFileURL(process.argv[2]||'index.html').href);
  await p.tap('#sailCity');
  await p.locator('.bayNotice.ready').tap();
  await p.tap('[data-bay=collect]');await p.tap('[data-bay=dismiss]');
  await p.locator('.bayNotice.ready').waitFor({state:'detached'});
  await p.locator('.bayNotice.play').tap();await p.locator('.bayPlaying').waitFor();
  console.log('PASS factory collection and first ride via map notices')
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

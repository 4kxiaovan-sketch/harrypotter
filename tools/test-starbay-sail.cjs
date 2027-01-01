'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   Object.defineProperty(window,'createStarbayView',{configurable:true,set(factory){
    Object.defineProperty(window,'createStarbayView',{value:(model,...args)=>{
     window.bayModel=model;
     return window.bayView=factory(model,...args)
    }})
   }});
  });
  const url=new URL(process.argv[2]||'index.html',pathToFileURL(process.cwd()+'/'));
  url.searchParams.set('starbay','tour');
  await page.goto(url.href);
  await page.locator('#bay.bayCinema').waitFor({timeout:15000});
  const wake=()=>page.evaluate(()=>bayView.lighting.wake.toArray());
  const first=await wake();
  assert(first[0]>0&&first[1]>0);
  await page.waitForFunction(x=>Math.abs(bayView.lighting.wake.x-x)>.025,first[0]);
  const result=await page.evaluate(()=>{
   const {s}=bayModel,bridge=[];
   for(let z=18;z<=23;z++){
    const i=z*48+16;
    bridge.push(i);
    s.lots[i]={id:'road',lv:1,rot:0}
   }
   bayView.rebuild();
   const blocked=bayView.lighting.wake.x;
   for(const i of bridge)s.lots[i]=null;
   bayView.rebuild();
   return [blocked,bayView.lighting.wake.x]
  });
  assert(result[0]<0&&result[1]>0);
  assert.deepEqual(errors,[]);
  console.log('PASS direct tour, moving sailboat, bridge blocking and restoration')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

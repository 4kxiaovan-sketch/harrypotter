// Run with a served game URL. Measurements are from a clean mobile Chrome
// context and then a second navigation in that same context, with HTTP cache.
'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const url=process.argv[2]||'http://127.0.0.1:8000/';
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},deviceScaleFactor:2});
  const c=await p.context().newCDPSession(p);
  await c.send('Network.enable');
  await c.send('Network.emulateNetworkConditions',{offline:false,latency:100,downloadThroughput:500000,uploadThroughput:180000,connectionType:'cellular4g'});
  await c.send('Emulation.setCPUThrottlingRate',{rate:4});
  const requests=[];
  p.on('request',r=>requests.push(r.url()));
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{
   localStorage.setItem('mistbell.save.v1',JSON.stringify({version:1,journey:{intro:7},sound:false}));
   window.times={};
   document.addEventListener('click',e=>{if(e.target.closest('#sailCity'))times.sail=performance.now()},true);
   new MutationObserver(records=>{
    if(records.some(({target})=>target.id==='boot'&&target.hidden)){
     if(!times.home)times.home=performance.now();
     else if(times.sail)times.bay=performance.now()-times.sail
    }
   }).observe(document,{subtree:true,attributes:true,attributeFilter:['hidden']})
  });
  for(const mode of ['cold','warm']){
   await p.goto(url,{waitUntil:'commit'});
   await p.waitForFunction(()=>window.times?.home);
   const home=await p.evaluate(()=>{
    const resources=performance.getEntriesByType('resource');
    return {homeMs:Math.round(times.home),models:!!window.islandModels,
     resourceKiB:Math.round(resources.reduce((sum,r)=>sum+r.transferSize,0)/1024),
     cityRequests:resources.filter(r=>/\/city[.-]/.test(r.name)).length}
   });
   assert.equal(home.cityRequests,0);
   await p.locator('#sailCity').click();
   await p.waitForFunction(()=>times.bay&&document.querySelector('#bay'));
   const cityMs=await p.evaluate(()=>Math.round(times.bay));
   assert(await p.evaluate(()=>!!window.islandModels),'Model pack fell back during measurement');
   assert(!requests.some(url=>url.includes('warm-pack.js')),'Unrelated Warm Island download');
   console.log(mode,{...home,cityMs,totalMs:await p.evaluate(()=>Math.round(times.sail+times.bay))})
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

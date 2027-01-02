const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:1100,height:720},hasTouch:true});
 const errors=[];p.on('pageerror',e=>{if(!errors.length)console.error(e);errors.push(e.message)});
 p.on('console',m=>{if(m.type()==='error'&&m.text().includes('THREE.WebGL'))errors.push(m.text())});
 const tap=id=>p.locator('[data-warm="'+id+'"]').tap();
 const shot=async name=>{await p.waitForTimeout(400);await p.screenshot({path:'work/warm-'+name+'.png'})};
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.save.v1')).warm);
 p.setDefaultTimeout(16000);
 const input=process.argv[2]||'index.html';
 const url=input.startsWith('https://')?input:pathToFileURL(input).href;
 if(process.env.SLOW_PACK){
  await p.route('**/warm-pack.js*',async r=>{await new Promise(resolve=>setTimeout(resolve,4700));await r.continue()});
  await p.addInitScript(()=>{
   window.framesWithMarket=0;
   document.addEventListener('DOMContentLoaded',()=>{
    const original=THREE.Scene.prototype.onBeforeRender;
    THREE.Scene.prototype.onBeforeRender=function(...args){
     this.traverseVisible(o=>{if(o.name==='Market')window.framesWithMarket++});return original.apply(this,args)
    }
   })
  })
 }
 await p.goto(url,{waitUntil:'domcontentloaded'});await p.click('#mayorForm [type=submit]');await p.click('#sailWarm');await p.waitForSelector('#wlTime:not(:empty)');
 if(process.env.SLOW_PACK){
  assert.equal(await p.evaluate(()=>window.framesWithMarket),0);
  await p.waitForFunction(()=>window.framesWithMarket>0);console.log('PASS delayed exterior upgrade')
 }
 await shot('street');await tap('speed');
 for(let i=0;i<4;i++){
  await tap('door'+i);await tap('spin');await shot('rear'+i);await tap('reset')
 }
 for(let i=10;i<=11;i++){
  await tap('door'+i);await shot('front'+i);await tap('visit');
  await p.waitForSelector('[data-warm=order]');await shot('shop'+i);await tap('order');await tap('buy1');
  assert.equal((await state()).coupons,i===10?9:6);
  await tap('leave')
 }
 await tap('home');await tap('cook');assert.equal((await state()).recipe,'田园番茄汤');
 await tap('leave');await p.setViewportSize({width:390,height:844});await shot('mobileStreet');
 await tap('door10');await tap('visit');await tap('order');await tap('buy2');await p.reload();await p.click('.chartResume');
 await p.waitForSelector('[data-warm=order]');assert.equal((await state()).gift,true);
 await tap('leave');await tap('door11');await tap('reset');assert.deepEqual(errors,[]);console.log('PASS six facades, shops, food, coupons and phone re-entry')
 }finally{await browser.close()}
})()

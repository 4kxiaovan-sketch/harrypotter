'use strict';
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const input=process.argv[2]||'index.html',url=input.startsWith('http')?input:pathToFileURL(input).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:390,height:780},hasTouch:true,isMobile:true});
  p.setDefaultTimeout(16000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{
   localStorage.setItem('mistbell.save.v1',JSON.stringify({version:1,journey:{intro:7},lastIsland:'home',sound:false}));
   window.voyages=[];
   new MutationObserver(records=>{
    const el=document.querySelector('#boot'),track=el?.querySelector('[role=progressbar]');
    if(track&&records.some(r=>r.target===track))voyages.push([el.querySelector('h1').textContent,+track.getAttribute('aria-valuenow')])
   }).observe(document,{attributes:true,subtree:true,attributeFilter:['aria-valuenow']})
  });
  const boot=p.locator('#boot'),progress=p.getByRole('progressbar');
  const sail=async()=>{await p.locator('#sailCity').tap()};
  const wait=()=>boot.waitFor({state:'hidden'});
  const shot=async name=>{await p.waitForTimeout(300);await p.screenshot({path:'work/loading-'+name+'.png'})};
  if(input.endsWith('index.html')||input.startsWith('http')){
   let resume;const hold=new Promise(resolve=>resume=resolve);
   await p.route('**/world.js*',async r=>{await hold;await r.continue()});
   const navigation=p.goto(url);
   await progress.waitFor();await shot('home');
   const v=+(await progress.getAttribute('aria-valuenow'));assert(v>=0&&v<100);
   resume();await navigation;await wait();
   let calls=0,release;const gate=new Promise(resolve=>release=resolve);
   await p.route('**/city-light.js*',async r=>{
    if(++calls===1){await gate;return r.abort()}
    if(calls===2)return r.abort();
    await r.continue()
   });
   await sail();await p.locator('#postTitle').filter({hasText:'驶向星湾岛'}).waitFor();
   await p.waitForFunction(()=>Number(document.querySelector('.postTrack').getAttribute('aria-valuenow'))>0);
   await p.setViewportSize({width:900,height:630});await shot('bay');
   release();await p.locator('.postRetry').waitFor();
   await p.locator('.postCancel').click();assert(await p.locator('#sailCity').isEnabled());
   assert(await p.locator('#enterMist.recent').isVisible());
   await p.locator('#sailCity').tap();await p.locator('.postRetry').click();await wait();assert.equal(calls,3)
  }else{await p.goto(url);await wait();await sail();await wait()}
  const exit=p.locator('[data-bay="exit"]');
  await exit.click();await p.click('#enterMist');await wait();
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.click('#navmap');await p.click('#openChart');await sail();await wait();await exit.click();await p.click('#enterMist');await wait();
  const log=await p.evaluate(()=>voyages);
  for(const title of ['海岛航线','驶向星湾岛','驶向雾铃岛']){
   const values=log.filter(([t])=>t===title).map(([,v])=>v);
   assert(values.some(v=>v>0&&v<100)&&values.at(-1)===100,JSON.stringify(log))
  }
  assert.deepEqual(errors,[]);console.log('PASS arrival, both island crossings, cached return and reduced motion',log.slice(-12))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

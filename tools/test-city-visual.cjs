'use strict';
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const input=process.argv[2]||'index.html';
const url=new URL(input.startsWith('http')?input:pathToFileURL(input).href);
url.searchParams.set('starbayDev','1');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1040,height:820}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,1500))});
  await page.addInitScript(()=>{
   const official='mistbell.save.v1',test='mistbell.starbay.dev.v1';
   localStorage.setItem(official,JSON.stringify({version:1,journey:{intro:7},position:[-.53,2.23],sound:false}));
   const lots=Array(2304).fill(null),put=(x,z,id)=>{lots[z*48+x]={id,lv:1,rot:0}};
   put(16,15,'hall');put(16,16,'road');put(15,16,'road');put(14,17,'home');
   for(let x=13;x<=19;x++){put(x,16,'road');if(x!==16)put(x,15,['home','baker','cafe','hall','library','home','park'][x-13])}put(16,17,'road');put(16,18,'road');put(17,17,'home');put(15,17,'home');put(15,18,'water');put(17,18,'power');
   localStorage.setItem(test,JSON.stringify({lots,money:300}));
  });
  await page.goto(url.href);await page.locator('#boot').waitFor({state:'hidden'});
  await page.locator('#navmap').click();await page.locator('#sailCity').click();
  const act=k=>page.locator('[data-bay="'+k+'"]:visible').first().click();
  await page.locator('#bay .bayTop').waitFor();
  const sample=()=>page.evaluate(()=>new Promise(resolve=>{
   const proto=THREE.Scene.prototype,prev=proto.onBeforeRender;
   proto.onBeforeRender=function(...args){
    prev.apply(this,args);
    const water=this.getObjectByName('星湾岛 · 潮汐');
    if(!water?.visible)return;
    proto.onBeforeRender=prev;
    const sun=this.children.find(m=>m.isDirectionalLight),gl=args[0];
    resolve({map:sun.castShadow?sun.shadow.mapSize.x:0,sky:this.getObjectByName('星湾岛 · 天幕').visible,
     reflection:water.material.uniforms.reflecting.value,
     shore:this.getObjectByName('星湾岛 · 海湾沙洲')?.geometry.attributes.position.count,
     snow:this.getObjectByName('星湾岛 · 飘雪').visible,night:water.material.uniforms.dark.value,
     wind:water.material.uniforms.clock.value,roof:this.getObjectByName('星湾岛 · Shingles')?.count,
     pbr:this.getObjectByName('星湾岛 · road').material.isMeshStandardMaterial,
     hdr:gl.getRenderTarget()?.texture.type===THREE.HalfFloatType,
     float:gl.capabilities.isWebGL2&&gl.extensions.has('EXT_color_buffer_float')})
   }
  }));
  const snap=async name=>{
   await page.waitForTimeout(400);
   await page.screenshot({path:'work/starbay-'+name+'.png'})
  };
  const day=await sample();
  assert(day.pbr&&day.roof>0&&day.map===2048&&day.hdr===day.float);
  await snap('day');assert((await sample()).wind>day.wind);
  await act('night');await snap('night');assert.equal((await sample()).night,1);
  await act('night');await act('people');await act('explore');await snap('street');
  assert((await sample()).sky);await act('cancel');
  await act('overview');await snap('coast');const coast=await sample();
  assert(coast.shore>5000);assert.equal(coast.reflection,+coast.float);
  await act('center');
  await act('finance');
  for(const [q,map] of [[0,0],[1,1024],[2,2048]]){
   await act('quality:'+q);
   const frame=await sample();assert.equal(frame.map,map);
   assert.equal(!!frame.hdr,q===2&&frame.float)
  }
  await act('testTools');await act('testWeather:snow');await act('dismiss');
  await snap('winter');assert((await sample()).snow);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForTimeout(300);const still=await sample();
  assert(!still.snow);assert.equal(still.wind,(await sample()).wind);
  await act('exit');await page.waitForTimeout(220);
  assert.deepEqual(errors,[]);
  console.log('PASS Starbay light, HDR capability, 3 grades, street sky, sea, snow, motion and exit')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});

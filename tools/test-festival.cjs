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
  const errors=[];page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,1500))});
  await page.addInitScript(()=>{
   const official='mistbell.save.v1',test='mistbell.starbay.dev.v1';
   localStorage.setItem(official,JSON.stringify({version:1,journey:{intro:7},position:[-.53,2.23],sound:false}));
  });
  page.setDefaultTimeout(12000);
  require('node:fs').mkdirSync('work',{recursive:true});
  await page.goto(url.href);await page.locator('#boot').waitFor({state:'hidden'});
  await page.locator('#sailCity').click();
  const act=k=>page.locator('[data-bay="'+k+'"]:visible').first().click();
  await act('catalog');
  await page.waitForFunction(()=>window.starbayArt&&window.islandModels);
  const ids=['lantern','airship','broom','ferris','coaster','drop','carousel','pisaTower','bigBen','triumph','eiffel','temple'];
  await page.evaluate(keys=>{
   for(const id of keys){
    const geo=islandModels.geometry('festival','Fair_'+id);
    if(!geo?.attributes.color||!geo.index.count)throw Error('Missing geometry '+id)
   }
   const before=THREE.Scene.prototype.onBeforeRender;
   window.fairSeen=[];window.motionChecks={};
   THREE.Scene.prototype.onBeforeRender=function(...args){
    this.traverseVisible(o=>{
     if(o.userData.poses){
      const key=o.geometry.name,xyz=Array.from(o.instanceMatrix.array);
      if(!xyz.every(Number.isFinite))throw Error('Invalid transform '+key);
      const entry=motionChecks[key]??={initial:xyz,moved:false};
      if(xyz.some((v,i)=>Math.abs(v-entry.initial[i])>.0001))entry.moved=true
     }
     if(o.geometry?.name.startsWith('festival/')&&!fairSeen.includes(o.geometry.name))fairSeen.push(o.geometry.name)
    });
    before.apply(this,args)
   }
  },ids.concat('seats','deer','car','hoop','dock','cherry','cypress'));
  await act('museum');
  const tiles=[];
  for(const id of ids){
   await page.locator('.bayPicker select').selectOption(id);
   await page.waitForFunction(key=>fairSeen.includes('festival/Fair_'+key),id);
   await page.waitForTimeout(220);
   tiles.push((await page.screenshot({clip:{x:256,y:80,width:528,height:526}})).toString('base64'))
  }
  for(const key of ['car','seats','deer','broom']){
   assert(await page.evaluate(id=>motionChecks['festival/Fair_'+id]?.moved,key),key+' must move')
  }
  const png=await page.evaluate(async images=>{
   const c=document.createElement('canvas');c.width=1584;c.height=2104;
   const ctx=c.getContext('2d');
   for(const [i,tile] of images.entries()){
    const im=new Image();im.src='data:image/png;base64,'+tile;await im.decode();
    ctx.drawImage(im,(i%3)*528,Math.floor(i/3)*526)
   }
   return c.toDataURL()
  },tiles);
  require('node:fs').writeFileSync('work/festival.png',Buffer.from(png.split(',')[1],'base64'));
  assert.deepEqual(errors,[]);console.log('PASS 7 rides and 5 wonders in the rendered gallery')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

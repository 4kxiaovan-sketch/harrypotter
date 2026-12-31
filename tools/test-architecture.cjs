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
  const png=await page.evaluate(async()=>{
   const ids=Object.keys(StarbayRules.catalog);
   if(ids.length!==47)throw Error('Unexpected catalogue size');
   for(const id of ['hall','cafe','baker','district']){
    if(!islandModels.geometry(id,id==='district'?'Trim_market':id))throw Error('Missing '+id)
   }
   const canvas=document.createElement('canvas');
   canvas.width=7*142;canvas.height=7*148;
   const ctx=canvas.getContext('2d');ctx.fillStyle='#fff2d9';ctx.fillRect(0,0,canvas.width,canvas.height);
   ctx.font='bold 14px sans-serif';ctx.fillStyle='#353a45';ctx.textAlign='center';
   for(const [i,id] of ids.entries()){
    const el=new Image();el.src=starbayArt[id];await el.decode();
    const x=i%7*142,y=Math.floor(i/7)*148;
    ctx.drawImage(el,x+7,y,128,128);
    ctx.fillText(StarbayRules.catalog[id].name,x+71,y+136)
   }
   return canvas.toDataURL()
  });
  const fs=require('node:fs');
  fs.writeFileSync('work/catalog.png',Buffer.from(png.split(',')[1],'base64'));
  await act('museum');
  for(const id of ['hall','baker','cafe','market','college','farm','potion']){
   await page.locator('.bayPicker select').selectOption(id);
   await page.waitForTimeout(320);
   await page.screenshot({path:'work/detail-'+id+'.png'})
  }
  assert.deepEqual(errors,[]);console.log('PASS architecture pack and 47 thumbnails')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

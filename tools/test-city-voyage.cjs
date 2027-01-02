'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  for(const peak of [1099,1100]){
   const touch=peak===1099;
   const p=await browser.newPage({viewport:touch?{width:390,height:780}:{width:1120,height:740},hasTouch:touch,isMobile:touch});
   const errors=[];p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
   p.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(-400));errors.push(m.text())}});
   p.setDefaultTimeout(13000);
   await p.addInitScript(peak=>{
    const lots=Array(2304).fill(null);lots[736]={id:'hall',lv:1,rot:0};
    if(!localStorage.getItem('mistbell.save.v1'))localStorage.setItem('mistbell.save.v1',JSON.stringify({version:1,journey:{intro:7},sound:false,city:{peak,lots}}))
   },peak);
   const btn=k=>p.locator('[data-bay="'+k+'"]:visible').first(),act=k=>btn(k).click();
   const shot=async name=>{await p.waitForTimeout(350);await p.screenshot({path:'work/voyage-'+name+'.png'})};
   await p.goto(new URL(process.argv[2]||'index.html',pathToFileURL(process.cwd()+'/')).href);
   async function openDock(){
    await p.click('#sailCity');await btn('tasks').waitFor();
    await act('tasks');await act('atlas');await act('shore');
    await shot('home'+peak);
    const {width,height}=p.viewportSize();
    await p.mouse.click(width/2-4.6*Math.min(width,height)/13,height/2)
   }
   await openDock();
   await shot('menu'+peak);assert.match(await p.locator('.baySheet h2').innerText(),touch?/Lv\.9$/:/Lv\.10$/);assert.equal(await btn('rowBoat:1').isDisabled(),touch);
   if(touch){
    await btn('rowBoat:1').evaluate(b=>{b.disabled=false;b.click()});
    assert.equal(await p.locator('.bayVoyage').count(),0);
    await act('rowBoat:0');await shot('local');
    const r=await p.locator('.bayStick').boundingBox();
    const session=await p.context().newCDPSession(p);
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+6}]});
    await p.locator('.bayVoyage span').filter({hasText:'2/4'}).waitFor();
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await act('moor')
   }else{
    for(const [i,name] of [[1,'珊瑚国'],[2,'雪松国'],[3,'风车国']]){
     await act('rowBoat:'+i);await shot('bay'+i);
     await p.keyboard.down('ArrowUp');
     await p.locator('.bayVoyage b').filter({hasText:name}).waitFor();
     await p.locator('.bayVoyage span').filter({hasText:'已收集'}).waitFor();
     await p.keyboard.up('ArrowUp');await shot('port'+i);await act('harbor')
    }
    await act('rowBoat:0');await p.keyboard.press('Escape');
    await btn('tasks').waitFor();await p.reload();await openDock();
    assert.equal(await p.locator('.bayCard b').filter({hasText:'已盖章'}).count(),3)
   }
   assert.deepEqual(errors,[]);console.log('PASS voyage',peak);await p.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

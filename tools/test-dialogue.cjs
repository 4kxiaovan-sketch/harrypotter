'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const input=process.argv[2]||'index.html';
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(18000);
  await p.addInitScript(()=>localStorage.setItem('mistbell.save.v1',JSON.stringify({version:1,sound:false})));
  await p.goto(input.startsWith('https:')?input:pathToFileURL(input).href,{timeout:60000});await p.click('#enterMist');
  await p.locator('#boot').waitFor({state:'hidden'});
  const click=sel=>p.locator(sel).first().click();
  const choose=text=>p.locator('#overlay button').filter({hasText:text}).first().click();
  const act=k=>click('[data-bay="'+k+'"]:visible');
  async function verify(label){
   await p.locator('.postDialogue,.bayChat').waitFor();
   await p.waitForTimeout(250);
   const result=await p.locator('.postDialogue,.bayChat').evaluate(el=>{
    const r=el.getBoundingClientRect(),b=el.querySelector('.postBody,.bayBody');
    return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&r.top>=0&&
     b.scrollWidth<=b.clientWidth+1&&b.clientHeight>80&&getComputedStyle(b).overflowY==='auto'
   });
   await p.screenshot({path:'work/post-'+label+'.png'});
   assert(result,label)
  }
  await click('#journal');await click('#quest');await verify('hello');
  await choose('聊聊《');await choose('听听这个故事');await verify('story');
  await p.keyboard.press('Enter');await p.locator('.answer').first().waitFor();
  await p.keyboard.press('1');await p.keyboard.press('3');
  await p.getByText('请伙伴示范').waitFor();await verify('answer');
  for(const [width,height] of [[320,568],[667,320],[1280,800]]){
   await p.setViewportSize({width,height});await verify('answer-'+width)
  }
  await p.keyboard.press('Escape');await p.setViewportSize({width:390,height:844});
  await click('#navmap');await click('#sailCity');await act('people');await p.screenshot({path:'work/bay-directory.png'});
  await act('watch:0');await p.screenshot({path:'work/bay-follow.png'});await act('talk');
  await verify('neighbor');
  for(const [width,height] of [[320,568],[667,320],[1280,800]]){
   await p.setViewportSize({width,height});await verify('neighbor-'+width)
  }
  const more=p.locator('[data-bay^="moreTalk:"]');
  if(await more.count()){
   const before=await p.locator('.bayWords').innerText();
   await more.click();assert.notEqual(await p.locator('.bayWords').innerText(),before)
  }
  await act('dismiss');await act('night');await act('next');await act('talk');await verify('neighbor-second');
  await act('dismiss');await act('cancel');
  assert.deepEqual(errors,[]);console.log('PASS dialogue, keyboard, hints, responsive layout and city interaction',input)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

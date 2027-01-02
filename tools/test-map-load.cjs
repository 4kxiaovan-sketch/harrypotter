const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:375,height:667},isMobile:true,hasTouch:true});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 let release,requests=0;
 const slow=new Promise(resolve=>release=resolve);
 await p.route('**/island-mobile.webp',async r=>{
  if(++requests===1){await slow;return r.abort()}
  return r.continue();
 });
 await p.goto(process.argv[2]||require('url').pathToFileURL('index.html').href);await p.click('#mayorForm [type=submit]');await p.click('#enterMist');
 const tap=s=>p.locator(s).first().tap();
 await tap('.arrival ~ .secondary');await tap('.jnode.now');await tap('.xbtn:not(.back)');
 await tap('#navmap');await p.locator('.mapSketch').waitFor();
 assert.equal(await p.locator('.map-spot').count(),6);
 assert.equal(await p.locator('.mapart img').evaluate(e=>getComputedStyle(e).opacity),'0');
 assert.equal(requests,1);release();
 await p.waitForFunction(()=>document.querySelector('.mapart img').complete);
 await tap('.map-spot.active');await p.locator('.pin.mark').waitFor();
 await tap('.xbtn:not(.back)');await tap('#navmap');await p.locator('.mapart img.ready').waitFor();
 assert.equal(await p.locator('.mapart img').evaluate(e=>e.naturalWidth),768);
 await tap('.xbtn:not(.back)');await tap('#navmap');await p.locator('.mapart img.ready').waitFor();
 assert.equal(requests,2);assert.deepEqual(errors,[]);
 console.log('PASS slow map, failed image, navigation, retry and reuse');
 }finally{await browser.close()}
})();

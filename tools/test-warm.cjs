const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:1100,height:720}});
 const errors=[];p.on('pageerror',e=>{if(!errors.length)console.error(e);errors.push(e.message)});
 p.on('console',m=>{if(m.type()==='error'&&m.text().includes('THREE.WebGL'))errors.push(m.text())});
 const tap=id=>p.locator('[data-warm="'+id+'"]').click();
 const shot=async name=>{await p.waitForTimeout(500);await p.screenshot({path:'work/warm-'+name+'.png'})};
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.save.v1')).warm);
 p.setDefaultTimeout(12000);
 const input=process.argv[2]||'index.html';
 await p.goto(input.startsWith('https://')?input:require('node:url').pathToFileURL(input).href);
 await p.click('#mayorForm [type=submit]');await p.click('#sailWarm');await p.waitForSelector('#wlTime:not(:empty)');
 assert.deepEqual(await p.evaluate(()=>WarmLife.names),['绵绵','小谷子','木子','白白']);
 assert.ok(await p.evaluate(()=>['Room','Kitchen','Lounge','Mayor','Bakery','Studio','Joiner','Workbench','Picnic'].every(n=>islandModels.geometry('haven',n)?.index.count>0)));
 await shot('island');await tap('speed');await tap('home');await tap('daily');await tap('life0');assert.equal((await state()).mushrooms,true);
 await tap('cook');await shot('room');
 await tap('people');await tap('who1');await tap('invite1');
 await p.waitForFunction(()=>document.querySelector('#wlHint').textContent.includes('在家'));
 await tap('eat');await shot('dinner');assert.equal((await state()).soup,0);
 await tap('edit');await tap('slot0');await tap('slot6');await tap('done');
 assert.equal((await state()).furniture[6],0);
 await tap('sleep');await tap('morning');await tap('exit');
 await p.reload();await p.click('.chartResume');await tap('leave');
 await p.setViewportSize({width:390,height:844});await shot('phone');
 await tap('news');await tap('album');await tap('close');
 await tap('people');await p.click('#wlSheet [data-warm=who3]');await tap('follow3');await tap('reset');
 await tap('home');await tap('daily');await tap('life4');await tap('in');await tap('in');
 await p.mouse.move(180,438);await p.mouse.down();await p.mouse.move(295,476,{steps:5});await p.mouse.up();await shot('detail');await tap('reset');
 await tap('edit');await tap('slot6');await tap('slot0');await tap('undo');
 await tap('exit');await p.click('#sailCity');await p.click('[data-bay=exit]');
 await p.click('#sailWarm');await tap('exit');
 assert.equal((await state()).furniture[6],0);assert.deepEqual(errors,[]);console.log('PASS warm');
 }finally{await browser.close()}
})()

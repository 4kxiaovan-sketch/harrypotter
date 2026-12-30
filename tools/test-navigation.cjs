const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');
(async()=>{
 const br=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const p=await br.newPage({viewport:{width:375,height:667},hasTouch:true,isMobile:true});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const tap=s=>p.locator(s).first().tap(),pick=t=>p.locator('#overlay button').filter({hasText:t}).first().tap();
 const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.save.v1')));
 const shot=async n=>{await p.waitForTimeout(380);await p.screenshot({path:'work/nav-'+n+'.png'})};
 p.setDefaultTimeout(16000);
 try{
 await p.context().setOffline(true);
 await p.goto(require('url').pathToFileURL(process.argv[2]||'index.html').href);await p.click('#enterMist');
 await pick('跳过序章');await tap('.jnode.now');await tap('.panel .xbtn:not(.back)');await shot('hud');
 await tap('#journey');await pick('旧邮戳');await shot('task');assert.equal((await save()).journey.focus,5);
 await tap('.panel .xbtn:not(.back)');await tap('#foldTask');await p.reload();await p.click('#enterMist');await tap('#foldTask');
 await tap('#taskHints');await pick('告诉我地点');await pick('告诉我检查哪里');await shot('hint');
 await pick('带我过去');await p.locator('.pin.mark').waitFor();await shot('room');await tap('.pin.mark');
 await p.locator('.journey h2').filter({hasText:'旧邮戳'}).waitFor();
 assert.equal((await save()).journey.found[0],16);
 await tap('.panel .xbtn:not(.back)');assert.match(await p.locator('#journey').innerText(),/沾着泥的信/);
 await tap('#navmap');await shot('map');await tap('.map-spot.active');await tap('.pin.mark');
 await p.locator('.journey h2').filter({hasText:'沾着泥的信'}).waitFor();
 await p.addInitScript(()=>{const key='mistbell.save.v1',s=JSON.parse(localStorage.getItem(key));s.lastVisit=Date.now()-3600000;localStorage.setItem(key,JSON.stringify(s))});
 await p.reload();await p.click('#enterMist');await p.locator('.journey h2').filter({hasText:'欢迎回来'}).waitFor();await shot('recap');
 assert.match(await p.locator('#overlay').innerText(),/缝着红线的信/);
 await pick('继续冒险');await tap('.pin.mark');await p.locator('.journey h2').filter({hasText:'缝着红线的信'}).waitFor();
 assert.equal((await save()).journey.found[0],19);assert.deepEqual(errors,[]);
 console.log('PASS tracking, hints, travel, optional evidence, map and recap');
 }catch(e){console.log(errors,(await p.locator('body').innerText()).slice(-500));throw e}
 finally{await br.close()}
})();

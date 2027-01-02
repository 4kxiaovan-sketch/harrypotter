const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
global.window={};require('../data/volume-one.js');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const p=await browser.newPage({viewport:{width:375,height:667},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const essential=!!process.env.ESSENTIAL;
 const errors=[];p.on('pageerror',e=>{console.log('ERROR',e.message);errors.push(e.message)});
 const input=process.argv[2]||'index.html',live=input.startsWith('https');
 const wait=ms=>p.waitForTimeout(ms);
 const load=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.save.v1')));
 const click=async selector=>p.locator(selector).first().tap();
 const tap=async str=>p.locator('#overlay button').filter({hasText:str}).first().tap();
 const press=async str=>p.locator('#overlay button').filter({hasText:str}).first().evaluate(e=>e.click());
 const shot=async n=>{await wait(320);await p.screenshot({path:'work/j-'+n+'.png'})};
 p.setDefaultTimeout(17000);
 try{
 if(!live)await p.context().setOffline(true);
 await p.goto(live?input:require('url').pathToFileURL(require('path').resolve(input)).href,{timeout:45000});await p.click('#mayorForm [type=submit]');await p.click('#enterMist');
 await tap('走下列车');await click('#journey');await tap('收入背包');await tap('入学信');await tap('书桌');await press('信件柜');await press('旧行李箱');await press('钥匙');await press('寄过信，但有人阻拦');await press('打开魔法星图');
 assert.equal((await load()).coins,60);await shot('sky');
 console.log('PASS prologue');
 await click('.jnode.now');await shot('first');
 for(let i=0;i<7;i++){
  const c=window.volumeOne[i];
  for(let j=0;j<(essential?3:5);j++){
   const [h,n,title]=c.clues[j];
   if(essential&&i>2){await press("快速调查");await press(title);await click(".pin.mark")}else if(!essential&&(j===0||process.env.FULL)){
    await tap(title);await click('.pin.mark');
   }else{
    await press('调查提示');await press('直接查看');await click('.pin.mark');
   }
   await p.locator('.journey h2').filter({hasText:title}).waitFor();await press('查看本章');
   assert((await load()).journey.found[i]&(1<<j));
  }
  if(!essential){await press('隐藏线索');await press(c.secret[1]);await press('返回章节')}await press('开始推理');
  if(i===0)await shot('trial');
  if(i>0&&i<6){
   await shot('mechanic'+i);
   for(const t of [[],['＋ 5','＋ 5'],['煤灰鞋','银扣鞋'],['放下魔杖','举起魔杖'],['向左转'],['下午由白白','开门先按']][i])await press(t);
   await press('确认观察结果');
  }
  for(const answer of c.answers)await p.locator('.answerpiece').filter({hasText:answer}).first().evaluate(el=>el.click());
  const d=await load();assert.equal(d.journey.finished,i+1);assert.equal(Boolean(d.journey.hidden&(1<<i)),!essential);console.log('PASS chapter',i+1,d.coins);
  if(i===0){await p.reload();await p.click('#enterMist');await click('#starmap');await click('.jnode.now')}
  else if(i<6)await press('下一章');
 }
 await shot('result');await press('去南岸听钟声');await p.waitForFunction(()=>document.querySelector('#toast').textContent.includes('钟楼恢复'));await wait(900);await shot('chimes');
 await click('#starmap');await shot('complete');assert.match(await p.locator('.skyfoot').innerText(),essential?/7\/21/:/21\/21/);
 assert.equal((await load()).journey.levels.seed,0);
 await press('Lv.');await press('戴上飞行护目镜');assert.equal((await load()).journey.wear,true);
 await press('布置小屋');await click('.mbhome-list [data-room="pick:j6"]');await click('[data-room="put"]');assert.ok(Number.isInteger((await load()).room.positions.j6));await click('.room-panel .xbtn');await click('#starmap');

 await press('词典');await press('复习 3 个词');
 for(let i=0;i<3;i++){
 const en=await p.locator('.jbody .primary').first().innerText();
 const word=window.volumeOne[6].words.split('|').find(x=>x.startsWith(en.trim()+' '));await press(word.split(' ')[1]);
 }
 assert.deepEqual(errors,[]);console.log('PASS stars, flight goggles, clock furniture and review');
 }catch(e){console.log((await p.locator('body').innerText()).slice(-480));await shot('fail');throw e}
 finally{await browser.close()}
})()

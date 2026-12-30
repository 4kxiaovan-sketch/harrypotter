// An independent end-of-volume save exercises every earned outfit and a mix.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const input=process.argv[2]||'index.html',online=input.startsWith('http');
const url=online?input:require('url').pathToFileURL(input).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:375,height:667},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const errors=[],dir='work/guard-skills';fs.mkdirSync(dir,{recursive:true});
 const tap=s=>page.locator(s).first().tap(),pick=t=>page.locator('#overlay button').filter({hasText:t}).first().tap();
 const close=()=>tap('.xbtn:not(.back)'),shot=k=>page.screenshot({path:dir+'/'+k+'.png'});
 const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.save.v1')));
 const costumes=['见习邮差','风羽飞手','双铃信使','流萤花匠','星夜守护','星夜花园来信'];
 const skills=['暖心来信','极速冲刺','时间回溯','荆棘缠绕','星辰护盾','星辰护盾'];
 const spells=['千封来信','飞行旋风','双铃停时','流萤花园','群星坠落','星时花园'];
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});page.setDefaultTimeout(17000);
 try{
  if(!online)await page.context().setOffline(true);
  await page.addInitScript(()=>{
   const key='mistbell.save.v1';
   if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
    version:1,sound:false,journey:{intro:7,finished:7,found:Array(7).fill(31),started:127},
    archive:{seals:[0,1,2,3]},wilds:{bridge:3,events:7,steps:[2,2,2,2],chest:true},
    wardrobe:{tasks:39},guard:{wins:63,xp:335}
   }))
  });
  await page.goto(url,{timeout:50000});await page.click('#enterMist');
  for(const [i,name] of costumes.entries()){
   await tap('#closet');await pick('套装');
   const card=page.locator('.residentCard').filter({hasText:name});
   assert.ok((await card.innerText()).includes(spells[i]));
   await card.tap();await pick('穿上这套');await close();
   await tap('#guard');await pick('墨渊蛇王');await pick('开始挑战');
   assert.equal(await page.locator('[data-act=skill] b').innerText(),skills[i]);
   assert.equal(await page.locator('[data-act=burst] b').innerText(),spells[i]);
   await tap('[data-act=skill]');await page.locator('.skill.cool').waitFor();
   await page.locator('.burst.lit').waitFor({timeout:30000});
   await tap('.burst');await page.locator('.burst.cool').waitFor();await page.waitForTimeout(480);
   await shot('spell-'+i);await page.keyboard.press('Escape');await pick('退出战斗');await close();
   assert.equal((await save()).guard.wins,63);
   console.log('PASS',name,skills[i],spells[i])
  }
  await tap('#guard');await pick('技能');await pick('千封来信');await pick('打开衣橱');
  await pick('狐狸发夹');await pick('穿上这套');await close();await page.reload({timeout:45000});await page.click('#enterMist');
  await tap('#guard');await pick('技能');assert.equal((await save()).guard.ultimate,1);
  await page.getByText('携带大招 · 千封来信',{exact:true}).waitFor();
  await pick('挑战');await pick('墨渊蛇王');await pick('自动普攻 · 开');await pick('开始挑战');
  // The level 8 firefly keeps helping every 3.5s, even in manual mode.
  const energy=()=>page.locator('#dEnergy').evaluate(el=>Number(el.textContent.match(/\d+/)[0]));
  await page.waitForFunction(()=>document.querySelector('#dEnergy').textContent==='能量 9%');
  await page.waitForTimeout(1100);assert.equal(await energy(),9);
  await page.keyboard.down('Space');
  await page.waitForFunction(()=>Number(document.querySelector('#dEnergy').textContent.match(/\d+/)[0])>=27,null,{timeout:4000});
  await page.keyboard.up('Space');
  await tap('[data-act=pause]');await pick('重新挑战');await page.locator('.dPause').waitFor({state:'hidden'});
  assert.equal((await save()).guard.auto,false);assert.deepEqual(errors,[]);
  console.log('PASS equipped spell persisted across mix, manual attack, restart and unchanged rewards')
 }catch(e){console.error(e);console.log((await page.locator('body').innerText()).slice(-600));await shot('error');process.exitCode=1}finally{await browser.close()}
})()

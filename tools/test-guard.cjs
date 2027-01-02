// Real-time touch/keyboard playthrough, with a fresh browser storage partition.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const input=process.argv[2]||'index.html',online=input.startsWith('http');
const url=online?input:require('url').pathToFileURL(input).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const p=await browser.newPage({viewport:{width:375,height:667},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const errors=[],dir='work/guard-'+(online?'live':'local');fs.mkdirSync(dir,{recursive:true});
 const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.save.v1')));
 const tap=sel=>p.locator(sel).first().tap(),pick=t=>p.locator('#overlay button').filter({hasText:t}).first().tap();
 const wait=ms=>p.waitForTimeout(ms),shot=async name=>{await wait(160);await p.screenshot({path:dir+'/'+name+'.png'})};
 const action=k=>tap('[data-act="'+k+'"]');
 const read=()=>p.evaluate(()=>({hint:document.querySelector('#dHint')?.innerText,phase:document.querySelector('#dPhase')?.textContent,life:document.querySelector('#dHP')?.innerText,screen:document.querySelector('#overlay h2')?.textContent}));
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)});p.setDefaultTimeout(14000);
 const names=['木子的训练场','禁林绒蛛','暴躁魔法书','失控扫帚','斗篷幽灵','盔甲卫兵','墨渊蛇王'];
 async function play(i){
  await pick('开始挑战');await p.locator('section.duel').waitFor();await shot('battle'+i);
  let prev='',mirror=false,tooth=false,book=false,side=1,at=Date.now(),info={};
  while(Date.now()-at<200000){
   info=await p.evaluate(()=>{
    const s=k=>document.querySelector(k);
    const usable=k=>s('[data-act='+k+']');
    if(!s('section.duel'))return {end:true};
    const hp=(s('#dHP').textContent.match(/♥/g)||[]).length;
    if(hp<=4&&!usable('skill').classList.contains('cool'))usable('skill').click();
    if(hp<3&&!usable('drink').classList.contains('cool'))usable('drink').click();
    const use=usable('use');
    if(!use.hidden)use.click();
    else if(usable('burst').classList.contains('lit'))usable('burst').click();
    return {hint:s('#dHint').innerText,phase:s('#dPhase').innerText,use:use.hidden?'':use.textContent,hp}
   });
   if(info.end)break;
   if(info.use.includes('转镜子')&&!mirror){mirror=true;await shot('mirrors')}
   if(info.use.includes('蛇牙')&&!tooth){tooth=true;await shot('fang')}
   if(info.use.includes('日记')&&!book){book=true;await shot('book')}
   if(info.hint!==prev&&/重击|扫尾|墨水弹|扑咬|吸取|冲锋|离开红圈/.test(info.hint)&&!info.use){
    side*=-1;await p.touchscreen.tap(188+side*111,330+side*52)
   }
   prev=info.hint;await wait(185)
  }
  await p.locator('.guardian h2').waitFor({timeout:5000});await shot('result'+i);
  const s=await save();
  console.log('Fight',i,Math.round((Date.now()-at)/1000)+'s',s.guard,info);
  assert.ok(s.guard.wins&(1<<i),names[i]+' finished');
  if(i===6)assert.ok(mirror&&tooth&&book)
 }
 try{
  if(!online)await p.context().setOffline(true);
  await p.goto(url,{timeout:50000});await p.click('#mayorForm [type=submit]');await p.click('#enterMist');await p.locator('#boot').waitFor({state:'hidden'});
  assert.equal(await p.locator('#guard').isVisible(),false);
  await pick('跳过序章');await tap('.jnode.now');await tap('.xbtn:not(.back)');
  await tap('#guard');await shot('hub');await pick('跟木子训练');await shot('training');
  await p.touchscreen.tap(104,330);await wait(750);await action('dash');await wait(280);
  const shield=await p.locator('[data-act=block]').boundingBox();
  await p.mouse.move(shield.x+20,shield.y+20);await p.mouse.down();await wait(330);await p.mouse.up();
  await action('pause');await p.locator('.dPause').waitFor();await action('resume');
  await p.keyboard.down('Space');await p.getByRole('heading',{name:'训练完成'}).waitFor();await p.keyboard.up('Space');
  assert.equal((await save()).guard.wins,1);console.log('PASS training, touch movement, dodge, shield, pause and sustained attack');
  await tap('.guardian .xbtn:not(.back)');await tap('#guard');await pick('技能');await pick('魔杖 +0');assert.equal((await save()).guard.rank,1);
  await pick('挑战');await pick('禁林绒蛛');await pick('岛上寻踪');await p.getByRole('heading',{name:'禁林绒蛛',level:2}).waitFor();
  await play(1);await pick('复习单词');const pre=(await save()).guard.crystals;
  await p.getByRole('button',{name:'escape',exact:true}).tap();await p.getByRole('button',{name:'escape',exact:true}).tap();
  assert.equal((await save()).guard.crystals,pre+2);await p.reload({timeout:45000});await p.click('#enterMist');await tap('#guard');
  assert.equal((await save()).guard.wins,3);console.log('PASS island tracker, optional review, one-time reward and reload');
  for(let i=2;i<=6;i++){
   await pick(names[i]);await play(i);
   if(i!==6){await tap('.guardian .xbtn:not(.back)');await tap('#guard')}
  }
  await pick('蛇王手办');await tap('.mbhome-list [data-room="pick:shadowking"]');await tap('[data-room="put"]');
  await p.reload({timeout:45000});await p.click('#enterMist');await p.locator('#guard').waitFor();
  const final=await save();assert.equal(final.guard.wins,127);assert(Number.isInteger(final.room.positions.shadowking));assert.deepEqual(errors,[]);
  console.log('PASS all six stamps, snake guardian, placed trophy and reloaded inventory')
 }catch(e){console.error(e);console.log(await read(),(await p.locator('body').innerText()).slice(-420));await shot('error');process.exitCode=1}finally{await browser.close()}
})()

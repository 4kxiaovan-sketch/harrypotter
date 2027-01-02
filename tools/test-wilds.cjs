const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const p=await browser.newPage({viewport:{width:375,height:667},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 p.setDefaultTimeout(25000);
 const errors=[];
 p.on('pageerror',e=>{console.log('ERROR',e.message);errors.push(e.message)});
 const input=process.argv[2]||'index.html',live=input.startsWith('https');
 const load=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.save.v1')));
 const tap=s=>p.locator(s).first().tap();
 const pick=t=>p.locator('#overlay button').filter({hasText:t}).first().tap();
 const op=k=>tap('#fieldKit [data-op="'+k+'"]');
 const shot=async name=>{await p.waitForTimeout(550);await p.screenshot({path:'work/w-'+name+'.png'})};
 const field=t=>p.locator('.wildHead').filter({hasText:t}).waitFor();
 const x=()=>tap('.panel .xbtn:not(.back)');
 const openBridge=async()=>{await tap('#wand');await pick('双铃桥')};
 try{
  if(!live)await p.context().setOffline(true);
  await p.goto(live?input:require('url').pathToFileURL(require('path').resolve(input)).href,{timeout:55000});await p.click('#mayorForm [type=submit]');await p.click('#enterMist');
  await p.getByText('跳过序章',{exact:false}).first().waitFor();
  assert.equal(await p.locator('#wand').isVisible(),false);
  await pick('跳过序章');await x();
  await shot('hud');await tap('#wand');await shot('hub');
  await pick('自由施法');await shot('spellbook');await pick('照明');
  await field('自由施法');
  // The shell lies to the left of the initial station spawn.
  await op('spell1');await p.touchscreen.tap(64,413);
  assert.equal((await load()).inv.shell,1);
  await op('spell2');await field('显形');await op('book');
  await pick('自由施法');await pick('熄灯的月台');
  await field('熄灯的月台');await shot('lamp');
  await op('spell0');assert.equal((await load()).wilds.steps[0],0);
  for(const [i,[first,second]] of [[3,0],[1,2],[2,3],[0,1]].entries()){
   await op('spell'+first);
   if(i===0){await p.reload();await p.click('#enterMist');await tap('#wand');await pick('自由施法');await pick('熄灯的月台');await field('1/2')}
   if(i===1)await shot('lift');
   if(i===2)await shot('clock');
   if(i===3)await shot('bottle');
   await op('spell'+second);await field('已盖章');
   assert.equal((await load()).wilds.steps[i],2);
   console.log('PASS spell site',i);
   await op('next');
  }
  await pick('继续探险');
  assert((await load()).decor.includes('firepost'));
  await pick('双铃桥');await pick('前往双铃桥');await field('北铃');await shot('ford');
  await op('box');await op('clear');await op('echo');await shot('echo');
  await p.reload();await p.click('#enterMist');await openBridge();await pick('继续双铃机关');
  await field('双铃齐鸣');await shot('raised');await op('cross');
  await pick('再试一次');assert.equal((await load()).wilds.bridge,1);
  await op('box');await op('bell1');await op('cross');await pick('再试一次');
  assert.equal((await load()).wilds.bridge,3);
  await op('box');await op('bell1');await op('cross');await pick('打开邮册');
  assert.equal((await load()).coins,120);
  assert.equal((await load()).decor.filter(v=>v==='twinbell').length,1);
  console.log('PASS bridge and repeat rewards');
  await pick('奇遇 ·');
  for(let i=0;i<3;i++){
   await p.locator('.wildStage').waitFor();
   const index=(await load()).wilds.event;
   await shot('event'+index);
   await tap('.wildRetry');await tap('.wildHelp');
   if(index===0){
    await tap('.letter1');await tap('.letter0');await tap('.letter1');await tap('.letter2');
   }else if(index===1){
    const seq=(await p.locator('.wildFeed').innerText()).match(/\d/g);
    assert.equal(seq.length,4);
    for(const n of seq)await p.locator('.chime').nth(Number(n)-1).tap();
   }else{
    for(let j=0;j<5&&await p.locator('.fireBloom').count();j++){
     await tap('.wildHelp');
     const n=(await p.locator('.wildFeed').innerText()).match(/\d/)[0];
     await p.locator('.fireBloom').nth(Number(n)-1).tap();
    }
   }
   await p.getByText('奇遇完成').waitFor();
   console.log('PASS encounter',index);
   await pick(i===2?'回到岛上':'下一场 ·');
  }
  await p.reload();await p.click('#enterMist');await tap('#wand');await pick('邮戳收藏');await shot('album');
  assert.equal(await p.locator('.wildStamps .lit').count(),10);
  const s=await load();assert.equal(s.wilds.events,7);assert.equal(s.coins,165);
  await pick('布置小屋');await shot('room');
  for(const item of ['firepost','twinbell']){
   await tap('.mbhome-list [data-room="pick:'+item+'"]');await tap('[data-room="put"]');
   assert(Number.isInteger((await load()).room.positions[item]));
  }
  await p.reload();await p.click('#enterMist');await tap('#navmap');await pick('魔法探险');
  await p.setViewportSize({width:667,height:375});
  await pick('双铃桥');await pick('前往双铃桥');await field('北铃');await shot('landscape');
  const rect=await p.locator('#fieldKit').boundingBox();
  assert(rect.x>=0&&rect.x+rect.width<=667&&rect.y+rect.height<=375);
  assert.deepEqual(errors,[]);
  console.log('PASS 10 stamps, furniture, persisted save',input);
 }catch(e){
  console.error((await load())?.position,(await load())?.wilds,await p.locator('body').innerText().then(v=>v.slice(-450)));
  await shot('error');throw e;
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const url=process.argv[2]||'index.html',live=url.startsWith('https://');
const src=live?url:require('url').pathToFileURL(require('path').resolve(url)).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:375,height:667},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const errors=[],assets=[];
 const get=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.save.v1')));
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 page.on('response',r=>{if(/(postfolk|ceremony|costumes)\.webp/.test(r.url()))assets.push([r.url(),r.ok()])});
 page.setDefaultTimeout(15000);
 const click=s=>page.locator(s).first().tap();
 const pick=text=>page.locator('#overlay button').filter({hasText:text}).first().tap();
 const exact=text=>page.getByRole('button',{name:text,exact:true}).first().tap();
 const shot=async label=>{await page.waitForTimeout(250);await page.screenshot({path:'work/tests/doll-'+label+'.png'})};
 const reenter=async()=>{await page.reload({timeout:50000});await page.click('#enterMist');await page.locator('#closet').waitFor()};
 const back=()=>click('.tailor .back'),exit=()=>click('.xbtn:not(.back)');
 const task=async name=>{await pick(name);await pick('开始委托')};
 try{
  if(!live)await page.context().setOffline(true);
  await page.addInitScript(()=>{if(!localStorage.getItem('mistbell.save.v1'))localStorage.setItem('mistbell.save.v1',JSON.stringify({version:1,sound:false,journey:{intro:7}}))});
  await page.goto(src,{timeout:55000});await page.click('#enterMist');await click('#closet');
  await pick('雏菊草帽');await page.getByText('试穿 · 还差 1 件').waitFor();
  assert.equal(await page.getByText('穿上这套',{exact:true}).count(),0);
  assert.ok(await page.getByText('保存搭配',{exact:true}).isDisabled());
  await pick('去解锁');await page.locator('.walker img').waitFor();await exit();
  assert.deepEqual((await get()).wardrobe.look,[0,0,0,0,0]);
  await click('#closet');await pick('居民');await pick('斯内普');
  assert.equal(await page.getByText('开始委托',{exact:true}).count(),0);
  await page.addInitScript(()=>{
   if(sessionStorage.migrated)return;sessionStorage.migrated='yes';
   const key='mistbell.save.v1',s=JSON.parse(localStorage.getItem(key));
   delete s.wardrobe;
   Object.assign(s.journey,{intro:7,finished:7,wear:true,found:Array(7).fill(31),started:127});
   s.archive.seals=[0,1,2,3];s.wilds={bridge:3,events:7,steps:[2,2,2,2],chest:true};localStorage.setItem(key,JSON.stringify(s))
  });
  await reenter();assert.deepEqual((await get()).wardrobe.look,[0,1,4,0,0]);
  console.log('PASS locked previews, chapter gating and legacy equipment');
  await click('#closet');await pick('居民');await task('咕噜');
  await exact('棋格 1');await page.getByText('白马得拐弯',{exact:false}).waitFor();
  for(const n of [12,3,10])await exact('棋格 '+n);
  await pick('换回日常装');assert.equal((await get()).wardrobe.daily,1);await pick('换上纪念装');await back();
  await task('木子');
  for(const text of ['补左翼','补右翼','左侧起飞','右侧起飞','中间起飞'])await pick(text);
  await back();await task('小谷子');await pick('东窗');
  for(const n of [2,3,3])await exact('转动第 '+n+' 片叶');
  await back();await task('斯内普');
  for(const text of ['第 19 章','第 33 章','在林中跟随牝鹿','两处都出现'])await pick(text);
  await back();assert.equal((await get()).wardrobe.tasks,39);
  assert.equal(await page.locator('.residentCard .keepsakes').count(),6);
  await shot('residents');await pick('套装');await shot('presets');
  await page.setViewportSize({width:320,height:568});
  const fits=async()=>assert.ok(await page.locator('.panel .content').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await fits();await shot('compact');
  console.log('PASS four commissions, both bridge stamps, six keepsakes and outfit switches');
  for(const text of ['见习邮差','风羽飞手','双铃信使','流萤花匠','星夜守护']){
   await pick(text);await page.locator('.mannequin img').waitFor();await fits();
   assert.ok(await page.locator('.mannequin img').evaluate(async img=>{await img.decode();return img.naturalWidth>200}));
   await pick('套装')
  }
  await pick('星夜花园来信');await exact('放大试穿效果');await fits();
  const before=await page.locator('.tailorZoom img').getAttribute('src');
  await exact('向右转身');assert.notEqual(await page.locator('.tailorZoom img').getAttribute('src'),before);
  await exact('向左转身');await shot('zoom');
  const rect=await page.locator('.tailorZoom').boundingBox();
  await page.mouse.move(rect.x+80,rect.y+80);await page.mouse.down();await page.mouse.move(rect.x+160,rect.y+80);await page.mouse.up();
  assert.notEqual(await page.locator('.tailorZoom img').getAttribute('src'),before);
  await exact('向左转身');await exact('继续搭配');await pick('面饰');await pick('护目镜上推');await pick('穿上这套');
  assert.equal((await get()).journey.wear,true);assert.equal((await get()).wardrobe.look[1],5);
  await page.setViewportSize({width:375,height:667});await page.locator('.tailorItems button').filter({hasText:'飞行护目镜'}).tap();await pick('别针');await pick('银鹿领针');await exact('向左转身');await shot('preview');await pick('穿上这套');
  const desired=[3,1,4,2,3];
  assert.deepEqual((await get()).wardrobe.look,desired);
  await pick('保存搭配');for(let i=0;i<3;i++)await pick('存入');
  assert.deepEqual((await get()).wardrobe.saved,[desired,desired,desired]);
  await pick('布置小屋');assert.equal(await page.locator('.mbhome-list [data-room^="pick:friend"]').count(),6);
  await click('.mbhome-list [data-room="pick:mix0"]');await click('[data-room="put"]');await shot('room');
  await page.setViewportSize({width:320,height:568});await fits();
  await click('[data-room="show:home"]');await click('[data-room="show:dolls"]');await fits();await shot('small-room');
  await page.setViewportSize({width:375,height:667});
  const pos=(await get()).room.positions.mix0;assert.ok(Number.isInteger(pos));await reenter();
  assert.deepEqual((await get()).wardrobe.look,desired);
  await shot('world');await click('#room');await page.locator('.mbhome-item[data-room="pick:mix0"] image').waitFor();assert.equal((await get()).room.positions.mix0,pos);
  await exit();await page.setViewportSize({width:812,height:375});await click('#closet');await fits();
  await page.setViewportSize({width:375,height:667});await pick('居民');await pick('斯内普');await pick('去找斯内普');
  await page.getByRole('dialog',{name:'斯内普的纪念装'}).waitFor({timeout:30000});
  assert.deepEqual(errors,[]);
  if(live){assert.ok(assets.every(a=>a[1]));assert.equal(new Set(assets.map(a=>a[0])).size,3)}
  console.log('PASS mixed outfit, 3 favorites, room placement, reload, visitor navigation',live?'online':'offline')
 }catch(e){
  console.error(e);console.error((await page.locator('body').innerText()).slice(-480));await shot('error');process.exitCode=1
 }finally{await browser.close()}
})()

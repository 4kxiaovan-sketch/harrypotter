const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
global.window={};require('../data/readings.js');
const files=window.islandReadings;
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:375,height:667}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(3500);
  const path=process.argv[2]||'index.html',live=path.startsWith('https:');
  if(!live)await p.context().setOffline(true);
  const load=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.save.v1')));
  const tap=(selector,n=0)=>p.locator(selector).nth(n).evaluate(e=>e.click());
  const pick=(name,selector='.academy button')=>p.locator(selector).filter({hasText:name}).first().evaluate(e=>e.click());
  const old=process.env.LEGACY==='1';
  if(old)await p.addInitScript(()=>{
    const key='mistbell.save.v1';
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({version:1,coins:215,decor:['flight','lunar','hours'],friends:{'小谷子':5},archive:{active:0,read:[0],steps:[3,3,3],seen:[],notes:[],seals:[2]}}))
  });
  if(!old)await p.addInitScript(()=>{const key='mistbell.save.v1';if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({version:1}))});await p.goto(live?path:pathToFileURL(resolve(path)).href,{timeout:45000});await p.click('#enterMist');
  await p.tap('#journal');await p.tap('#cases',{timeout:15000});
  const base=(await load()).coins;
  for(const i of [3,0,1,2]){
   const f=files[i],name=f.title||['失控的飞天扫帚','没有死亡的受害者','重复的三个小时'][i];
   await pick(name,'.cover,.folio');
   await tap('.firstnote button',1);
   for(const j of [1,2,0]){
    const l=f.leaves[j];
    await tap('.leadcard',j);
    await tap('.pin.mark');
    await pick(l.line[1],'.underline');
    assert.equal(await p.locator('.inknote').textContent(),l.reply);
    await pick(l.line[0],'.underline');
    if(j===1&&i===3){
     await p.reload();await p.click('#enterMist');await p.tap('#journal');await p.tap('#cases',{timeout:15000});await p.tap('.cover');await tap('.leadcard',j);
    }
    await pick(l.other[1],'.sourcecard');
    assert.equal(await p.locator('.inknote').textContent(),l.other[2]);
    await pick(l.proof[1],'.sourcecard');
    assert.equal(await p.locator('.inknote').textContent(),l.correction);
    await tap('.academy .arow .ink');
   }
   if(i===3){
    for(const val of [1,1,1,0,0,0])await pick(val?'放入替身栏':'放入真品栏');
    await pick('核对两条路线');await pick('放入真品栏');await pick('核对两条路线');
   }
   for(const s of f.report[2])await pick(s,'.arow .pale');
   await pick('盖印归档');
   assert.ok((await load()).archive.published.includes(i));
   await pick('返回档案馆');console.log('PASS',name);
  }
  const result=await load();assert.equal(result.coins,base+(old?50:200));assert.deepEqual(result.archive.notes,[]);
  if(old){
   assert.equal(result.friends.小谷子,5);assert.deepEqual(result.archive.steps,[3,3,3]);assert.deepEqual(result.archive.seals,[2]);
  }
  await tap('.academy .xbtn');await p.tap('#act');await pick('出示证物','.talkbox button');await tap('.academy .arow button');await pick('核对','.academy .arow button');await p.locator('.citation').waitFor();
  assert.deepEqual(errors,[]);console.log('PASS optional English, all feedback, persistence, rewards');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

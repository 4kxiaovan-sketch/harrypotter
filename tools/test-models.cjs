'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {mkdirSync}=require('node:fs');
const input=process.argv[2]||'index.html';
const url=input.startsWith('http')?input:pathToFileURL(input).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const p=await browser.newPage({viewport:{width:810,height:1140},deviceScaleFactor:1});
 const errors=[],files=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(/model-pack/.test(r.url()))files.push(r.url())});
 p.setDefaultTimeout(15000);
 mkdirSync('work/models',{recursive:true});
 const shot=async n=>{await p.waitForTimeout(380);await p.screenshot({path:'work/models/'+n+'.png'})};
 const click=s=>p.locator(s).first().click(),act=k=>click('[data-bay="'+k+'"]');
 // Observe scenes passed to WebGL without exposing a debugging API to players.
 const visibleParts=()=>p.evaluate(()=>new Promise(resolve=>{
  const target=THREE.Scene.prototype,prev=target.onBeforeRender;
  target.onBeforeRender=function(...args){
   target.onBeforeRender=prev;
   const seen={};
   this.traverseVisible(o=>{
    const name=o.geometry?.name.includes('/')?o.geometry.name:o.name;
    if(o.isMesh&&name)seen[name]=(seen[name]||0)+(o.count||1)
   });
   resolve(seen);prev.apply(this,args)
  }
 }));
 try{
  if(url.startsWith('file:'))await p.context().setOffline(true);
  await p.addInitScript(()=>{
   const key='mistbell.save.v1';
   if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({version:1,journey:{intro:7},position:[-.53,2.23],sound:false}))
  });
  await p.goto(url);await p.click('#enterMist');await p.waitForSelector('#boot',{state:'hidden'});
  const initial=await visibleParts();
  for(const name of ['绵绵/Face','gulu/Face','home/HomeBase','post/PostHall','oak/Bark'])assert(initial[name],name);
  assert(initial['district/Trim_planter']>=7);assert(initial['oak/Bark']>5);assert(!initial['home/HomeFloor']);
  const checks=await p.evaluate(()=>{
   const results=[];
   for(const name of ['绵绵','咕噜','白白','小谷子']){
    const fig=makeVillager(name),part=k=>fig.getObjectByName(k);
    fig.userData.animate(0,false);const a=part('Leg1').quaternion.clone();
    fig.userData.animate(.122,true);results.push(a.angleTo(part('Leg1').quaternion)>.4);
    if(name==='白白'||name==='小谷子'){
     const face=part(name+'/Face'),open=face.material;
     fig.userData.animate(4.41-name.length*.62,false);results.push(face.material!==open);
     fig.userData.dress([1]);results.push(!!part(name+'/Face'),!!part('Leg1'));
     if(name==='小谷子')results.push(fig.userData.gender==='male');
     continue
    }
    if(name==='绵绵'){
     const face=part('绵绵/Face'),open=face.material;
     fig.userData.animate(3.18,false);results.push(face.material!==open);
     const before=new THREE.Box3().setFromObject(fig),count=part('Head').children.length;
     fig.userData.dress([3,3,3,3,2,3]);
     results.push(part('Head').children.length>count,!!part('绵绵/Face'),before.max.y>2,before.min.y<.04);
     continue
    }
    fig.userData.animate(3.18,false);results.push(part('Blink').visible&&!part('Eyes').visible);
    fig.userData.dress(name==='绵绵'?[3,3,3,3,2,3]:[1]);
    results.push(!part('Coat').visible&&part('Face').visible&&!part('Mail').visible)
   }
   return results
  });
  assert(checks.every(Boolean),checks.toString());await shot('square');
  // pagehide saves the player's actual position, so set this fixture on the next load.
  await p.addInitScript(()=>{const k='mistbell.save.v1',s=JSON.parse(localStorage.getItem(k));if(s){s.position=[-10.5,2.1];localStorage.setItem(k,JSON.stringify(s))}});
  await p.reload();await p.click('#enterMist');await p.waitForSelector('#boot',{state:'hidden'});await shot('cottage');
  await p.setViewportSize({width:860,height:820});
  await click('#navmap');await click('#sailCity');await act('zin');
  const town=await visibleParts();
  // All house variants have a foundation, but terrace roofs have no ridge.
  assert.equal(town['星湾岛 · Masonry'],3);assert.equal(town['星湾岛 · Ridge'],2);assert.equal(town['hall/hall'],1);assert(town['oak/Crown']>0);assert(town['gulu/Face']);await shot('bay');
  await act('people');await act('watch:7');await shot('courier');await act('cancel');
  await act('catalog');await act('build:home');await act('suggest');
  assert.equal((await visibleParts())['星湾岛 · Masonry'],4);await act('place');assert.equal((await visibleParts())['星湾岛 · Masonry'],4);
  await act('exit');await click('#enterMist');assert((await visibleParts())['home/HomeBase']);
  assert(files.length<=2);
  if(!files.length)console.log('PASS embedded assets, no external model requests');
  else{
   await p.route('**/model-pack.js*',r=>r.abort());await p.reload();await p.click('#enterMist');await p.waitForSelector('#boot',{state:'hidden'});
   assert(!await p.evaluate(()=>!!window.islandModels));await click('#navmap');await click('#sailCity');await act('exit');
   console.log('PASS procedural fallback when pack unavailable')
  }
  assert.deepEqual(errors,[]);
  console.log('PASS island models on live scenes, walk, blink, clothes, tree instances, home preview, new construction, return');
 }catch(e){console.error(e,errors);await shot('failure');process.exitCode=1}finally{await browser.close()}
})();

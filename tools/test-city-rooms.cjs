'use strict';
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const input=process.argv[2]||'index.html';
const url=new URL(input.startsWith('http')?input:pathToFileURL(input).href);
url.searchParams.set('starbayDev','1');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1040,height:820}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,1500))});
  await page.addInitScript(()=>{
   const official='mistbell.save.v1',test='mistbell.starbay.dev.v1';
   localStorage.setItem(official,JSON.stringify({version:1,journey:{intro:7},position:[-.53,2.23],sound:false}));
   const lots=Array(2304).fill(null),put=(x,z,id)=>{lots[z*48+x]={id,lv:1,rot:0}};
   put(16,15,'hall');put(16,16,'road');put(15,16,'road');put(14,17,'home');
   for(let x=13;x<=19;x++){put(x,16,'road');if(x!==16)put(x,15,['home','baker','cafe','hall','library','home','park'][x-13])}put(16,17,'road');put(16,18,'road');put(17,17,'home');put(15,17,'home');put(15,18,'water');put(17,18,'power');
   localStorage.setItem(test,JSON.stringify({lots,money:300}));
  });
  await page.goto(url.href);await page.locator('#boot').waitFor({state:'hidden'});
  await page.locator('#sailCity').click();
  const act=k=>page.locator('[data-bay="'+k+'"]:visible').first().click();
  await page.locator('#bay .bayTop').waitFor();
  const count=await page.evaluate(()=>{
   const model={s:{lots:[],rooms:{}}},room=createBayRoom(model);
   const sites=Object.values(StarbayRules.catalog).filter(d=>d.id!=='road');
   for(const d of sites){
    if(!d.population&&!StarbayStreets['Front_'+d.id])throw Error('missing facade '+d.id);
    model.s.lots[1]={id:d.id};room.open(1);
    for(let i=0;i<90;i++)room.move(.05,0,1,true);
    room.frame({render(scene,cam){
     if(cam.position.z< -3.24||cam.position.z>1||!scene.getObjectByName('家具 · box')||!room.label.includes(d.name))throw Error(d.id)
    }},720,490);
    room.close()
   }
   room.dispose();return sites.length
  });
  const sample=()=>page.evaluate(()=>new Promise(resolve=>{
   const proto=THREE.Scene.prototype,prev=proto.onBeforeRender;
   proto.onBeforeRender=function(...args){
    prev.apply(this,args);
    if(this.name!=='星湾岛 · 室内')return;
    proto.onBeforeRender=prev;
    resolve({z:args[2].position.z,light:this.children.find(x=>x.isPointLight).intensity})
   }
  }));
  async function enter(x,z){
   const [a,b]=await page.evaluate(([x,z])=>new Promise(resolve=>{
    const proto=THREE.Scene.prototype,prev=proto.onBeforeRender;
    proto.onBeforeRender=function(...args){
     prev.apply(this,args);const cam=args[2];if(!cam.isOrthographicCamera||!this.getObjectByName('星湾岛 · 潮汐'))return;
     proto.onBeforeRender=prev;
     const p=new THREE.Vector3(x,.18,z).project(cam);
     resolve([(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2])
    }
   }),[x,z]);
   await page.mouse.click(a,b);await act('interior:'+(z*48+x))
  }
  await enter(15,17);
  await act('tenants:0');await act('tenants:8');await act('unit:9');
  await act('unit:0');await act('unit:1');
  const controls=page.locator('.bayRoomControls');
  const name=await controls.locator('b').first().textContent();
  await act('unit:2');assert.notEqual(await controls.locator('b').first().textContent(),name);
  await act('roomBack');
  await page.screenshot({path:'work/starbay-home.png'});
  const before=await sample();await page.keyboard.down('w');await page.waitForTimeout(450);await page.keyboard.up('w');
  assert((await sample()).z<before.z);await act('roomLamp');assert.equal((await sample()).light,0);
  await act('roomLamp');await act('decor:2');await page.keyboard.press('e');await act('cancel');
  await enter(14,15);await page.screenshot({path:'work/starbay-bakery.png'});
  await act('dismiss');await act('cancel');await page.setViewportSize({width:390,height:844});
  await act('people');await act('visitHome:0');
  assert.match(await controls.textContent(),/夜巡第一站/);
  await page.screenshot({path:'work/starbay-visit.png'});
  assert(await controls.evaluate(el=>el.scrollWidth<=el.clientWidth));
  await page.setViewportSize({width:1040,height:820});
  await act('roomBack');await act('dismiss');await act('cancel');await act('people');await act('explore');
  await page.locator('.bayContact [data-bay^="interior:"]').first().click();
  await sample();await act('dismiss');assert(await page.locator('.bayWalk').isVisible());
  await act('cancel');assert.deepEqual(errors,[]);
  console.log('PASS',count,'rooms and facades, movement, lamp, door, decoration and outdoor return')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});

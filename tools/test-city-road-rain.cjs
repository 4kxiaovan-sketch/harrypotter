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
  await page.addInitScript(()=>{
   const official='mistbell.save.v1',test='mistbell.starbay.dev.v1';
   localStorage.setItem(official,JSON.stringify({version:1,journey:{intro:7},position:[-.53,2.23],sound:false}));
   const lots=Array(2304).fill(null),put=(x,z,id)=>{lots[z*48+x]={id,lv:1,rot:0}};
   put(16,15,'hall');put(16,16,'road');put(15,16,'road');put(14,17,'home');
   localStorage.setItem(test,JSON.stringify({lots,money:300,terrain:{[17*48+16]:'water'}}));
  });
  await page.goto(url.href);await page.locator('#boot').waitFor({state:'hidden'});
  await page.locator('#navmap').click();await page.locator('#sailCity').click();
  const act=k=>page.locator('[data-bay="'+k+'"]:visible').first().click();
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.starbay.dev.v1')));
  const i=(x,z)=>48*z+x;
  const project=coords=>page.evaluate(points=>new Promise(resolve=>{
   const proto=THREE.Scene.prototype,previous=proto.onBeforeRender;
   proto.onBeforeRender=function(...args){
    const camera=args[2];
    if(camera.isOrthographicCamera&&this.getObjectByName('星湾岛 · 潮汐')?.visible){
     proto.onBeforeRender=previous;
     resolve(points.map(([x,z])=>{
      const p=new THREE.Vector3(x,0,z).project(camera);
      return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2]
     }))
    }
    previous.apply(this,args)
   }
  }),coords);
  async function draw(from,to,cancel=false){
   const [a,b]=await project([from,to]);
   await page.mouse.move(...a);await page.mouse.down();await page.mouse.move(...b);
   if(cancel)await page.keyboard.press('Escape');
   await page.mouse.up()
  }
  await page.locator('#bay .bayTop').waitFor();
  await act('road');
  const [a,b]=await project([[16,16],[16,18]]);
  await page.mouse.move(...a);await page.mouse.down();await page.mouse.move(...b);
  assert.match(await page.locator('.bayRoadInfo').innerText(),/松开鼠标铺设 2 格/);
  assert.match(await page.locator('.bayRoadInfo').innerText(),/含 1 格桥/);
  assert.equal((await state()).money,300);
  await page.mouse.up();
  assert.equal((await state()).money,294);
  assert.equal((await state()).lots[i(16,17)].id,'road');
  assert.equal((await state()).terrain[i(16,17)],'water');
  assert.equal((await state()).lots[i(16,18)].id,'road');
  await draw([14,16],[14,18]);
  assert.equal((await state()).money,294);
  assert.equal((await state()).lots[i(14,16)],null);
  await draw([16,17],[17,17],true);
  assert.equal((await state()).lots[i(17,17)],null);
  await act('road');
  const [c]=await project([[17,16]]);
  await page.mouse.click(...c);
  assert.equal((await state()).lots[i(17,16)],null);
  await act('place');
  assert.equal((await state()).lots[i(17,16)].id,'road');
  const [next]=await project([[18,16]]);
  const balance=(await state()).money;
  await page.mouse.dblclick(...next);
  assert.equal((await state()).lots[i(18,16)].id,'road');
  assert.equal((await state()).money,balance-3);
  await page.mouse.dblclick(...next);
  assert.equal((await state()).money,balance-3);
  await act('cancel');await act('finance');await act('testTools');await act('testWeather:rain');await act('dismiss');
  const sample=()=>page.evaluate(()=>new Promise(resolve=>{
   const proto=THREE.Scene.prototype,previous=proto.onBeforeRender;
   proto.onBeforeRender=function(...args){
    const drops=this.getObjectByName('星湾岛 · 3D 雨滴');
    if(drops){
     const wet=this.getObjectByName('星湾岛 · 雨后湿路面');
     const rings=this.getObjectByName('星湾岛 · 雨滴涟漪');
     proto.onBeforeRender=previous;
     resolve({visible:drops.visible,y:drops.geometry.attributes.position.array[1],wet:wet?.visible,rings:rings.visible})
    }
    previous.apply(this,args)
   }
  }));
  await page.waitForTimeout(480);
  const first=await sample();assert(first.visible&&first.wet&&first.rings);
  await page.waitForTimeout(200);assert.notEqual((await sample()).y,first.y);
  await page.screenshot({path:'work/starbay-3d-rain.png'});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForTimeout(160);
  const reduced=await sample();assert(!reduced.visible&&reduced.wet&&!reduced.rings);
  assert.deepEqual(errors,[]);
  console.log('PASS mouse road preview, continuous fill, blocked route, cancellation, single tile, 3D rain and reduced motion');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});

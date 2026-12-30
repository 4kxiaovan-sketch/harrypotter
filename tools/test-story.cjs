'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const D=require('../data/season.json'),solve=require('./play-activities.cjs');
const data=Object.fromEntries(D.questions.map(q=>[q.id,q]));const file=path.resolve(process.argv[2]||'index.html');
(async()=>{
const br=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--no-sandbox']});
const page=await br.newPage({viewport:{width:1100,height:720},reducedMotion:'reduce'});page.setDefaultTimeout(12000);
const errors=[];page.on('pageerror',err=>{console.error('PAGEERROR',err);errors.push(err.message)});
const wait=ms=>page.waitForTimeout(ms), click=s=>page.locator(s).first().click(), button=t=>page.locator('#overlay button').filter({hasText:t}).first().click();
const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.save.v1')));
const photo=async n=>{await wait(170);await page.screenshot({path:'work/tests/'+n+'.jpg',quality:90})};
async function openTask(c){
 await page.locator('.talkbox').waitFor();
 await button('《'+c.name+'》')
}
async function run(c){
 console.log('Visiting',c.id,c.name);
 if(c.id[0]==='S'){await click('#journal');await button(c.name);await openTask(c)}
 else {await click('#journal');await click('#quest');await openTask(c)}
 if(c.id==='M1'){await photo('intro');await button('听听这个故事');await photo('clue');await button('读懂了')}else await button('直接聊');
 const ids=c.questionIds.slice();if(c.id==='M6')[ids[2],ids[3]]=[ids[3],ids[2]];
 for(let n=0;n<ids.length;n++){
   const q=data[ids[n]];await page.locator('.answer').first().waitFor();
   if(c.id==='M1'&&n===0){await click('[data-option="0"]');await click('[data-option="2"]');assert(await page.getByText('请伙伴示范').isVisible());await photo('hint')}
   if(c.id==='M1'&&n===2)await photo('word');
   let i=q.freeChoice?0:q.options.indexOf(q.answer);
   await click('[data-option="'+i+'"]');
   if(q.awardAfter){
    if(c.id==='M1'){await photo('item');await page.reload();await page.click('#enterMist');await click('#journal');await click('#quest');await openTask(c)}
    await button('去玩');await photo('game'+c.id);await solve(page,c.id);
    await button('继续故事');
    if(c.id==='M6'){await button('花园找小谷子');await openTask(c)}
   }else if(c.id==='M6'&&n===2){await button('去找白白');await openTask(c)}
   else if(n===ids.length-1){await button('收好这封信');await page.locator('.win').waitFor();if(c.id==='M7')await photo('final');await button('自由逛逛')}
   else await button('接着聊');
 }
 const s=await save();assert(s.done.includes(c.id),'completion: '+c.id);console.log('PASS',c.id,s.done.length,s.items.length,s.coins);
}
try{fs.mkdirSync('work/tests',{recursive:true});await page.addInitScript(()=>{const key='mistbell.save.v1';if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({version:1}))});await page.goto('file://'+file);await page.click('#enterMist');await page.locator('#boot').waitFor({state:'hidden'});await wait(500);
for(let c of D.chapters)await run(c);
await click('#room');await click('[data-room="photo"]');await page.locator('.photo').waitFor();await page.keyboard.press('Escape');
await click('#navmap');await photo('map-done');await button('巫师棋桌');await page.locator('.mbe-grid').waitFor();await page.keyboard.press('Escape');
await click('#navmap');await button('闭眼猜味摊');await page.locator('.mbe-shop').waitFor();await page.keyboard.press('Escape');
await click('#navmap');await button('野餐布');await page.locator('.talkbox').waitFor();await page.keyboard.press('Escape');
console.log('PASS persistent house photograph and island choices');
const end=await save();assert.equal(end.items.length,8);assert.equal(end.done.length,11);assert.equal(Object.keys(end.words).length,22);
await click('#journal');await button('听音');
for(let i=0;i<10;i++){
 let q=data['R'+String(i+1).padStart(2,'0')];await page.locator('.listrow').nth(i).click();
 await button(q.answer);await button('返回手帐');await button('听音');
}
await page.keyboard.press('Escape');await page.reload();await page.click('#enterMist');await page.locator('#boot').waitFor({state:'hidden'});const final=await save();
assert.equal(Object.keys(final.listened).length,10);assert.equal(final.done.length,11);assert.deepEqual(errors,[]);console.log('PASS all chapters, main activities and spoken reviews. Reloaded.');
}catch(e){console.error(e);await photo('ERROR');console.log((await page.locator('body').innerText()).slice(-500));process.exitCode=1}finally{await br.close()}
})()

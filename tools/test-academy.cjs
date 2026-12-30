const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
const p=await browser.newPage({viewport:{width:375,height:667},isMobile:true,hasTouch:true});
await p.context().setOffline(true);
const errors=[];p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(5000);
const load=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mistbell.save.v1')));
const tap=async(sel,n=0)=>p.locator(sel).nth(n).evaluate(el=>el.click());
const click=async(label)=>p.locator('.academy button').filter({hasText:label}).first().evaluate(el=>el.click());
await p.addInitScript(()=>{const key='mistbell.save.v1';if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({version:1}))});await p.goto(require('url').pathToFileURL(require('path').resolve(process.argv[2]||'index.html')).href);await p.click('#enterMist');
await p.tap('#journal');await p.tap('#cases');const base=(await load()).coins;
for(let i=0;i<4;i++){
 await tap('.hall',i);
 for(let n=0;n<10;n++)await tap('.objects button',n);
 await click('解密印');
 for(let n of [[9,0,1],[1,5,0],[9,3,0],[8,4,2]][i])await tap('.objects button',n);
 await click('回到房间');await tap('.academy .back');
}
console.log('40 inspections, 4 seals');assert.equal((await load()).coins,base+200);
const answers=[['发现扫帚失控 撞倒奇洛 点燃袍角','奇洛 斯内普 赫敏','奇洛也被撞倒 斯内普施反咒'],['相机 积水 幽灵','','水面倒影与镜面反射 透过相机与幽灵'],['带走巴克比克 在湖边施咒 抵达塔窗','砍中篱笆 未来的自己施咒 乘巴克比克离开','他曾见过成功的结果 他认出了对岸的自己']];
for(let i of [0,1,2,0]){
 await click(['失控的飞天扫帚','没有死亡的受害者','重复的三个小时'][i]);
 await click('旧谜题');
 for(let s of answers[i]){
 if(s){for(let t of s.split(' '))await click(t)}else{await tap('.m0');await tap('.m1')}
 await click('验证推理');
 }
 await click('返回档案馆');console.log('PASS puzzle',i)
}
await click('失控的飞天扫帚');await click('词语手册');for(const t of ['扫帚','在后面','跟随'])await p.locator('button.pale').filter({hasText:t}).first().evaluate(e=>e.click());
await p.reload();await p.click('#enterMist');await p.tap('#journal');await p.tap('#cases');let d=await load();assert.equal(d.coins,base+350);assert.deepEqual(d.archive.steps,[3,3,3]);assert.deepEqual(d.archive.notes,[0]);assert.ok(['flight','lunar','hours'].every(k=>d.decor.includes(k)));
await tap('.academy .xbtn');await p.tap('#room');await tap('[data-room="pick:lunar"]');await tap('[data-room="put"]');assert.ok(Number.isInteger((await load()).room.positions.lunar));assert.deepEqual(errors,[]);console.log('PASS words, reload, no duplicate rewards')
}finally{await browser.close()}
})()

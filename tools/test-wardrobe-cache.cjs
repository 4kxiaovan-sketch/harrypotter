'use strict';
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
 if(!/^[\w.-]+(\/[\w.-]+)*$/.test(name)||name.includes('..')||!fs.statSync(name,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'text/javascript','.webp':'image/webp'})[path.extname(name)]||'application/octet-stream');
 res.setHeader('Cache-Control','no-store');fs.createReadStream(name).pipe(res)
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const src=process.argv[2]||'http://127.0.0.1:'+server.address().port+'/';
 try{
  for(const mode of ['normal','private','retry']){
   const page=await browser.newPage({viewport:{width:375,height:667},isMobile:true,hasTouch:true});
   const errors=[],requests=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(mode=>{
    if(mode==='private')Object.defineProperty(window,'caches',{get(){throw Error('Cache blocked')}});
    localStorage.setItem('mistbell.save.v1',JSON.stringify({version:1,sound:false,journey:{intro:7,finished:7}}))
   },mode);
   let blocked=false;
   await page.route('**/assets/wardrobe/**',async r=>{
    const url=r.request().url();requests.push(url);
    if(blocked||mode==='retry'&&url.includes('costumes')&&requests.filter(x=>x.includes('costumes')).length===1)return r.abort();
    await new Promise(resolve=>setTimeout(resolve,180));return r.continue()
   });
   const tab=t=>page.locator('.tailorTabs button').filter({hasText:t}).first().tap();
   const ready=()=>page.waitForFunction(()=>['outfits','residents','keepsakes'].every(k=>document.documentElement.classList.contains('ward-'+k)),null,{timeout:18000});
   const open=async()=>{await page.locator('#closet').tap();await tab('套装');await ready();await tab('居民');await tab('套装');await tab('居民')};
   await page.goto(src,{timeout:50000});await page.click('#enterMist');await open();
   assert.equal(requests.length,mode==='retry'?4:3);
   if(mode==='normal'){
    await page.waitForFunction(async()=>{for(const k of await caches.keys())if(k.startsWith('mistbell-wardrobe-')&&(await (await caches.open(k)).keys()).length===3)return true});
    blocked=true;await page.reload();await page.click('#enterMist');await open();assert.equal(requests.length,3);
    console.log('PASS three cold requests, no transfer on tab switches or reload with network blocked')
   }
   assert.deepEqual(errors,[]);console.log('PASS',mode);await page.close()
  }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});

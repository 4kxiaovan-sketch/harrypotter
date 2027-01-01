'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const dir='work/starbay-2/'+(process.argv[2]||'review');fs.mkdirSync(dir,{recursive:true});
const url=pathToFileURL(process.argv[3]||'index.html');url.searchParams.set('starbayDev','1');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 for(const mobile of [false,true]){
  const page=await browser.newPage({viewport:mobile?{width:390,height:780}:{width:1120,height:740},isMobile:mobile,hasTouch:mobile});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-1200))});
  await page.addInitScript(()=>{
   localStorage.setItem('mistbell.save.v1',JSON.stringify({version:1,journey:{intro:7},sound:false}));
   Object.defineProperty(window,'startStarbay',{configurable:true,set(start){
    localStorage.setItem('mistbell.starbay.dev.v1',JSON.stringify({...StarbayRules.quayDistrict(),speed:0,peak:30}));
    Object.defineProperty(window,'startStarbay',{configurable:true,writable:true,value:start})
   }});
   Object.defineProperty(window,'createStarbayView',{configurable:true,set(factory){
    Object.defineProperty(window,'createStarbayView',{value:(model,...args)=>{
     const view=window.bayView=factory(model,...args);window.bayModel=model;
     const frame=view.frame;
     view.frame=function(gl,...params){
      const auto=gl.info.autoReset;gl.info.autoReset=false;gl.info.reset();
      try{frame.call(this,gl,...params)}finally{gl.info.autoReset=auto}
      window.bayGL=gl;
      if(window.samples)samples.push([performance.now(),gl.info.render.calls,gl.info.render.triangles])
     };return view
    }})
   }});
  });
  await page.goto(url.href);await page.click('#sailCity',{timeout:18000});await page.waitForFunction(()=>window.bayGL);
  await page.addStyleTag({content:'#bay>*:not(.bayField),#toast{visibility:hidden!important}'});
  const snap=async name=>{
   await page.waitForTimeout(650);await page.screenshot({path:dir+'/'+name+'.png'});console.log(name)
  };
  await page.evaluate(()=>{bayView.photograph(true);bayView.adjust(.89,-.34)});
  await snap(mobile?'mobile':'day');
  async function measure(name){
  const metrics=await page.evaluate(async()=>{
   const gl=bayGL.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info');
   window.samples=[];await new Promise(r=>setTimeout(r,3600));
   const a=samples;window.samples=null;
   return {version:THREE.REVISION,renderer:debug&&gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),webgl2:bayGL.capabilities.isWebGL2,float:bayGL.extensions.has('EXT_color_buffer_float'),aa:gl.getContextAttributes().antialias,quality:bayView.lighting.quality,frames:a.length,fps:(a.length-1)*1000/(a.at(-1)[0]-a[0][0]),calls:a.reduce((s,v)=>s+v[1],0)/a.length,triangles:a.reduce((s,v)=>s+v[2],0)/a.length,...bayGL.info.memory,jsHeapMB:performance.memory?.usedJSHeapSize/1048576}
  });console.log(metrics);fs.writeFileSync(dir+'/'+name+'.json',JSON.stringify(metrics,null,2))
  }
  await measure(mobile?'mobile':'desktop');
  if(!mobile){
   for(const [name,minute,weather] of [['dusk',1060,'clear'],['night',1260,'stars'],['rain',780,'rain'],['detail',720,'clear']]){
    await page.evaluate(([minute,weather,name])=>{Object.assign(bayModel.s,{weather,minute,night:minute>=1140});bayView.rebuild();if(name==='detail'){bayView.focus(736);bayView.adjust(2,.14)}},[minute,weather,name]);await snap(name)
   }
   await page.evaluate(()=>{bayView.photograph(false);bayView.overview()});await snap('island')
  }
  await page.evaluate(()=>document.querySelector('[data-bay=exit]').click());
  await page.evaluate(()=>{window.bayGL=null;const raw=StarbayRules.referenceCity();
   Object.assign(raw,{day:34,minute:745,night:false,weather:'clear',speed:0});
   localStorage.setItem('mistbell.starbay.dev.v1',JSON.stringify(raw))});
  await page.click('#sailCity');await page.waitForFunction(()=>window.bayGL);
  await page.evaluate(()=>bayView.overview());
  await snap(mobile?'mobile-city':'city');
  await measure(mobile?'mobile-dense':'desktop-dense');
  if(!mobile){
   await page.evaluate(()=>{bayView.focus(-1);bayView.focus(9*48+35);bayView.adjust(.49,-.3);bayView.photograph(true)});
   await snap('park');
   await page.evaluate(()=>{bayView.focus(-1);bayView.focus(47*48+16);bayView.adjust(.65,-.39)});
   await snap('coast')
  }
  if(errors.length)throw Error(errors.join("\n"));
  await page.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

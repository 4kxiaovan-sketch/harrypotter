'use strict';
/* Standalone: node tools/play-activities.cjs [--mobile] [--reduced-motion] [M1 M3 M4 ...]
 * Integration: const solve = require('./tools/play-activities.cjs'); await solve(page, 'M1');
 * The caller opens the activity and owns any result dialogs or navigation.
 */
module.exports=async function solve(page,id){
  if (!['M1','M2','M3','M4','M5','M6','M7','S3'].includes(id)) throw new Error(`Unknown activity: ${id}`);
  const main=['M1','M3','M4'].includes(id);
  const stage=page.locator(main?'.fga:visible':'.mbe:visible');
  const timeout=10000;
  const visible=locator=>locator.waitFor({state:'visible',timeout});
  const click=selector=>stage.locator(selector).click({timeout});
  const x=key=>click(`[data-x="${key}"]`);
  await visible(stage);
  const initial=await stage.elementHandle({timeout});
  try {
    if(id==='M1'){
      await click('[data-fga="open"]');
      const cards=stage.locator('.fga-card');
      await visible(cards.nth(5));
      const words=(await cards.locator('span').allTextContents()).map(t=>t.trim());
      const pairs=new Map();
      words.forEach((word,i)=>{
        if(!pairs.has(word))pairs.set(word,[]);
        pairs.get(word).push(i);
      });
      if(pairs.size!==3||[...pairs.values()].some(pair=>pair.length!==2)){
        throw Error(`Expected three matching pairs, got ${words.join(', ')}`);
      }
      for(const [left,right] of pairs.values()){
        await cards.nth(left).click({timeout});
        await cards.nth(right).click({timeout});
      }
    } else if(id==='M2'){
      for(let i=0;i<3;i++){
        await x('shake');
        await x('taste');
        const label=()=>stage.locator('.mbe-msg').innerText({timeout});
        const readOption=(s,clues)=>{
          const choice=clues.findIndex(clue=>s.includes(clue));
          if(choice===-1)throw Error(`Unrecognised taste clue: ${s}`);
          return x('flavour:'+choice);
        };
        await readOption(await label(),['甜得','酸得','舌尖']);
        await readOption(await label(),['苹果味','柠檬味','辣椒味']);
      }
    } else if(id==='M3'){
      // Use the objects in the scene, including the randomly positioned key.
      await click('[data-spot="paper"]');
      await visible(stage.locator('.fga-score').filter({hasText:'找物品'}));
      await click('[data-spot="key"]');
      await visible(stage.locator('.fga-score').filter({hasText:'送还'}));
      await click('[data-spot="house"]');
    } else if(id==='M4'){
      const map=stage.locator('.fga-air');
      for(const name of ['风车','邮筒']){
        await visible(stage.locator('.fga-goal').filter({hasText:name}));
        // The destination is a moving dashed circle. Find its visual centre
        // relative to the map rather than hard-coding model or screen pixels.
        const position=await map.evaluate(svg=>{
          const rect=svg.getBoundingClientRect();
          const target=svg.querySelector('.fga-destination circle').getBoundingClientRect();
          return {x:target.left+target.width/2-rect.left,y:target.top+target.height/2-rect.top};
        });
        await map.click({position,timeout});
      }
    } else if(id==='M5'||id==='M6'){
      const quiet=id==='M6';
      // Plan from the current visible grid. The rook may slide any distance
      // up to a rock, whereas the cloak takes one safe step at a time.
      const pathFromGrid=async()=>{
        const labels=await stage.locator('.mbe-grid button').evaluateAll(cells=>cells.map(c=>c.getAttribute('aria-label')));
        const n=Math.sqrt(labels.length);
        const player=labels.findIndex(label=>label.includes(quiet?'穿隐形衣':'，车'));
        if(n!==5||player<0)throw Error(`No valid player or board: ${JSON.stringify(labels)}`);
        const queue=[[player,[]]],seen=new Set([player]);
        for(let head=0;head<queue.length;head++){
          const [p,route]=queue[head];
          if((quiet?/灯芯|灯罩/:/信封/).test(labels[p]))return route;
          for(const d of [-n,-1,1,n]){
            for(let v=p+d;v>=0&&v<n*n;v+=d){
              if(Math.abs(d)===1&&Math.floor(v/n)!==Math.floor(p/n))break;
              if(/石块|铃铛/.test(labels[v]))break;
              if(!seen.has(v)){seen.add(v);queue.push([v,route.concat(v)]);}
              if(quiet)break;
            }
          }
        }
        throw Error(`Unreachable goal: ${labels.join(' / ')}`);
      };
      for(let i=0;i<2;i++){
        await visible(stage.locator('.mbe-grid'));
        const route=await pathFromGrid();
        for(const tile of route)await x('tile:'+tile);
        if(!quiet)await x(i?'tree':'next');
      }
    } else if(id==='M7'){
      await x('bg:2');
      await x('who:0');
      await x('who:1');
      const names=await stage.locator('.mbe-person').allTextContents();
      const centre=names.findIndex(name=>name.includes('咕噜'));
      if(centre===-1)throw Error('咕噜 is missing from the photograph');
      if(centre!==2){await x('who:'+centre);await x('who:2');}
      await x('shoot');
      await x('keep');
    } else if(id==='S3'){
      // Pausing and nudging lets this work identically on a slow machine and
      // with reduced-motion settings. No manipulation of the animation clock.
      if(!await stage.locator('[data-x="step"]').isVisible())await x('pause');
      for(let round=0;round<3;round++){
        await visible(stage.locator('.mbe-head span').filter({hasText:`${round} / 3`}));
        for(let step=0;step<40;step++){
          if(await stage.locator('.mbe-ready').isVisible())break;
          await x('step');
        }
        await visible(stage.locator('.mbe-ready'));
        await x('snap');
      }
    }
    // The activities show their completion badge before dispatching finish
    // 500/620 ms later. Wait in the same event loop, or return immediately
    // when the host has already removed the completed activity.
    await page.waitForFunction(el=>!el.isConnected||el.querySelector('.fga-score,.mbe-head span')?.textContent.trim()==='完成',initial,{timeout});
    await initial.evaluate(el=>el.isConnected?new Promise(resolve=>setTimeout(resolve,680)):null);
  } catch(error) {
    const state=await initial.evaluate(el=>el.innerText?.slice(0,420)).catch(()=>null);
    throw new Error(`[${id}] ${error.message}${state?'\nActivity: '+state:''}`,{cause:error});
  } finally {
    await initial.dispose();
  }
};

async function standalone(){
  const path=require('node:path');
  const assert=require('node:assert/strict');
  const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
  const base=path.resolve(__dirname,'..');
  const args=process.argv.slice(2);
  const ids=args.filter(x=>!x.startsWith('--'));
  if(!ids.length)ids.push('M1','M2','M3','M4','M5','M6','M7','S3');
  const width=args.includes('--mobile')?290:680;
  const browser=await chromium.launch({headless:true,channel:'chrome',args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width,height:610},reducedMotion:args.includes('--reduced-motion')?'reduce':'no-preference'});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.setContent('<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>body{margin:0;background:#fff9e9}</style><main></main></html>');
    for(const filename of ['activities','extras']){
      await page.addStyleTag({path:path.join(base,filename+'.css')});
      await page.addScriptTag({path:path.join(base,filename+'.js')});
    }
    for(const id of ids){
      await page.evaluate(key=>{
        const root=document.querySelector('main');
        const play=['M1','M3','M4'].includes(key)?window.playActivity:window.playExtra;
        window.receipts=[];
        window.cleanup=play(root,key,{
          speak(){},sfx(){},
          face:name=>`<span style="display:grid;place-items:center;width:100%;height:100%">${name}</span>`,
          finish:(label,data)=>window.receipts.push({label,data})
        });
      },id);
      await module.exports(page,id);
      const {receipts,overflow,empty}=await page.evaluate(()=>{
        const overflow=document.documentElement.scrollWidth-window.innerWidth;
        window.cleanup();
        return {receipts:window.receipts,overflow,empty:!document.querySelector('main').children.length};
      });
      assert.equal(receipts.length,1,`${id}: expected exactly one finish callback`);
      assert.ok(receipts[0].label,`${id}: no receipt`);
      assert.equal(overflow,0,`${id}: horizontal overflow`);
      assert.ok(empty,`${id}: cleanup left a mounted stage`);
      assert.deepEqual(errors,[],`${id}: ${errors.join('\n')}`);
      console.log(`PASS ${id} (${width}px) · ${receipts[0].label}`);
    }
    console.log(`${ids.length}/${ids.length} activities completed and unmounted.`);
  }finally{await browser.close();}
}
if(require.main===module){standalone().catch(e=>{console.error(e);process.exitCode=1;});}

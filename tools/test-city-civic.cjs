'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../city-rules.js');
require('../city-civic.js');
const R=StarbayRules,B=StarbayCivic,{at,catalog:C,civicIds:ids}=R;
let now=1800000000000;
const copy=value=>JSON.parse(JSON.stringify(value));
const load=raw=>R.create(raw,()=>now);
const saved=city=>copy(city.s);
const old=saved(load());delete old.civic;
const town=(overrides={})=>load({...copy(old),money:100000,peak:4000,...overrides});
const oldTown=load(old);
assert.deepEqual(oldTown.s.lots,old.lots);
assert.equal(oldTown.s.money,old.money);
assert.deepEqual(oldTown.s.civic.projects,Array(6).fill(0));
assert.equal(oldTown.s.civic.partner,-1);
assert.equal(oldTown.s.civic.rep,0);
assert(!B.create(oldTown).open());
assert(B.create(oldTown).work(0,0));assert.equal(oldTown.s.civic.rep,0);
assert(B.create(town({peak:R.levels[3]})).open());
const cleaned=town({civic:{partner:2,trust:[1,-1,'x'],prizes:50,rep:65,projects:[4,2,-1,1],album:['home','home','__proto__',null]}});
assert.equal(cleaned.s.civic.partner,-1);
assert.equal(cleaned.s.civic.prizes,2);
assert.deepEqual(cleaned.s.civic.projects,[0,2,0,1,0,0]);
assert.deepEqual(cleaned.s.civic.album,['home']);
assert.equal(ids.length,6);
for(const id of ids){
 const d=C[id];
 assert(!town({peak:R.levels[d.lv-1]-1}).unlocked(d),id);
 assert(town({peak:R.levels[d.lv-1]}).unlocked(d),id);
 const small=town({peak:160,civic:{rep:d.rep-1}});
 assert(!small.unlocked(d));assert(small.build(at(19,17),id));
 small.rewardCivic(d.host,1,0);
 assert(small.unlocked(d));
 assert.equal(small.build(at(19,17),id),'');
 assert.equal(small.s.civic.rep,d.rep);
 assert(load(saved(small)).unlocked(d));
}
console.log('PASS old saves, corrupt values, Lv.4 entry and six independent level/renown unlocks');

const plot=at(20,15),nearby=[at(19,15),at(21,15),at(20,17)];
const neighbours=[[],['home','home','home'],['market'],['tram'],['wind','sun'],['lamp','police']];
function district(){
 const lots=Array(R.size).fill(null);
 const put=(i,id)=>lots[i]={id,lv:1,rot:0};
 put(R.hall,'hall');
 for(let col=9;col<=24;col++)put(at(col,16),'road');
 put(at(9,15),'water');put(at(10,15),'power');
 return town({lots,terrain:{},inventory:R.goods.map(()=>0)})
}
for(const [k,id] of ids.entries())for(const path of [1,2]){
 const model=district(),api=B.create(model),{s}=model,d=C[id];
 assert(api.finish(k,path));
 const far=at(20,8),money=s.money;
 assert.equal(model.build(far,id),'');
 assert.equal(s.money,money-d.price);
 assert(model.build(plot,id));
 assert(api.finish(k,path));
 assert.equal(model.build(plot,id,far),'');
 assert.equal(model.existing(id),plot);
 assert.equal(s.lots[far],null);assert(api.lit(plot));
 assert(!api.fits(k,plot),id);
 assert(api.finish(k,1));assert(api.finish(k,2));
 assert.equal(s.civic.rep,0);assert.equal(s.money,money-d.price);
 const needs=B.projects[k][4];
 if(path===1){
  if(k===0)s.terrain[at(20,12)]='water';
  neighbours[k].forEach((name,j)=>{
   assert(!api.fits(k,plot),id+' accepted partial neighbourhood');
   assert.equal(model.build(nearby[j],name),'');
  });
  assert(api.fits(k,plot),id);
 }else{
  for(const [g,n] of Object.entries(needs))s.inventory[g]=n;
  const first=Object.keys(needs)[0];
  s.inventory[first]--;
  const inv=s.inventory.slice();
  assert(api.finish(k,2));
  assert.deepEqual(s.inventory,inv);
  s.inventory[first]++;
 }
 const budget=s.money;
 assert.equal(api.finish(k,path),'',id);
 assert.equal(s.money,budget+(path===1?180:350));
 assert.equal(s.civic.rep,path===1?24:18);
 assert.equal(s.civic.trust[d.host],2);
 assert.equal(s.civic.projects[k],path);
 assert.equal(s.civic.last[d.host],plot);
 assert(s.inventory.every(n=>n===0));
 const after=saved(model);
 assert(api.finish(k,1));assert(api.finish(k,2));assert.deepEqual(saved(model),after);
 assert.equal(model.build(at(22,15),id,plot),'');
 assert.equal(model.existing(id),at(22,15));
 const loaded=load(saved(model));
 assert.equal(loaded.s.civic.projects[k],path);
 assert.equal(loaded.existing(id),at(22,15));
 assert(B.create(loaded).finish(k,path));
 assert.equal(loaded.remove(at(22,15)),'');
 assert.equal(loaded.build(plot,id),'');
 assert(B.create(loaded).finish(k,path));
}
console.log('PASS all six projects, both openings, partial supplies, disconnection, relocation, reload and no repeat payout');

const city=town({peak:160}),board=B.create(city),{s}=city,c=s.civic;
assert(city.appoint(0));assert(city.prize('money'));
const coins=s.money;
assert.equal(board.work(0,0),'');assert(board.work(0,0));
assert.equal(s.money,coins+160);assert.equal(c.rep,10);assert(city.appoint(0));
assert.equal(board.work(0,1),'');
const spot=board.location(0);
assert.notEqual(spot,undefined);
assert(board.work(1,0,R.hall));
assert.equal(board.work(1,0,spot),'');assert(board.work(1,0,spot));
assert.deepEqual(c.album,[s.lots[spot].id]);assert.equal(c.last[1],spot);
const next=board.location(1);
assert.notEqual(s.lots[next].id,s.lots[spot].id);
assert.equal(board.work(1,1,next),'');
for(let i=0;i<2;i++){
 const needs=board.play(i)[2];
 assert(board.work(2,i));assert.equal(c.jobs[2],i);
 for(const [g,n] of Object.entries(needs))s.inventory[g]=n;
 assert.equal(board.work(2,i),'');assert(board.work(2,i));
 for(const g of Object.keys(needs))assert.equal(s.inventory[g],0)
}
assert.deepEqual(c.jobs,[2,2,2]);assert.deepEqual(c.trust,[2,2,2]);
assert.equal(c.rep,48);
assert.equal(s.money,coins+2*(160+70+125));
const base=city.m;
assert.equal(city.appoint(0),'');
assert.equal(city.m.water,Math.floor(base.water*1.15));
assert.equal(city.m.energy,Math.floor(base.energy*1.15));
assert.equal(city.order(0),'');
const firstEnd=s.jobs[0].end;
assert.equal(city.appoint(1),'');
assert.equal(city.m.water,base.water);assert.equal(city.m.energy,base.energy);
assert.equal(city.order(0),'');
assert.equal(s.jobs[0].end,firstEnd);
assert.equal(s.jobs[1].end-firstEnd,Math.ceil(R.goods[0].seconds*850/base.ratio));
assert.equal(city.appoint(2),'');
assert.equal(R.partnerBonus(s,1),0);assert(city.m.rate>base.rate);
const newRate=city.m.rate,tax=s.tax;
now+=60000;
assert.equal(city.appoint(-1),'');
assert.equal(s.tax,tax+newRate);
assert.equal(city.m.rate,base.rate);
for(const [trust,percent] of [[2,15],[5,20],[10,25]]){
 const host=town({civic:{trust:[trust,0,0],partner:0}});
 assert.equal(R.partnerBonus(host.s,0),percent);
}
assert(city.prize('invalid'));assert.equal(c.prizes,0);
const before=s.money;
assert.equal(city.prize('money'),'');assert.equal(s.money,before+500);assert(city.prize('kit'));
city.rewardCivic(0,42,0);
const medals=s.medals;
assert.equal(city.prize('medals'),'');assert.equal(s.medals,medals+3);
assert.equal(city.prize('kit'),'');assert.equal(c.prizes,3);
assert.deepEqual([s.inventory[1],s.inventory[2],s.inventory[12]],[5,5,3]);
assert.equal(city.appoint(0),'');
const restored=load(saved(city));
assert.deepEqual(restored.s.civic,c);assert.equal(restored.m.energy,city.m.energy);
assert(restored.prize('money'));assert(B.create(restored).work(0,1));
assert.equal(B.create(restored).work(0,2),'');
assert.notEqual(B.rank(179),B.rank(180));assert.notEqual(B.rank(180),B.rank(210));
console.log('PASS all partner jobs, clues, single-use dispatch, trust tiers, hiring, supplies, production, taxes, gifts and reload');

// One continuous city across all themes. Each round begins from the prior save.
let showCity=district();
showCity.s.inventory.fill(100);
const labSite=at(13,15),gardenSite=at(24,15),operaSite=at(18,15);
for(const [k,site] of [labSite,gardenSite,operaSite].entries()){
 assert.equal(showCity.build(site,ids[k]),'');
 assert.equal(B.create(showCity).finish(k,2),'');
}
assert.equal(showCity.build(at(10,17),'home'),'');
for(const [cycle,title] of ['灯塔初夜','双城星桥','云端巡游','星湾合奏'].entries()){
 const host=B.create(showCity),state=showCity.s,record=state.civic;
 const checkBlocked=()=>{
  const before=saved(showCity);
  assert(!host.concert().ready);
  assert(host.celebrate());
  assert.deepEqual(saved(showCity),before);
 };
 assert.equal(host.concert().title,title);
 assert.deepEqual(host.concert().jobs,[false,false,false]);
 checkBlocked();
 assert.equal(host.work(0,record.jobs[0]),'');
 assert.equal(host.work(0,record.jobs[0]),'');
 assert.deepEqual(host.concert().jobs,[true,false,false]);
 checkBlocked();
 const partner=cycle%2?1:2;
 assert.equal(host.work(partner,record.jobs[partner],partner===1?host.location(record.jobs[1]):undefined),'');
 assert.equal(host.concert().goals[2][1],2);
 checkBlocked();
 switch(cycle){
  case 0:
   state.terrain[at(13,13)]='water';
   break;
  case 1:
   assert.equal(showCity.namePlace(labSite,'area','月光区'),'');
   assert.equal(showCity.namePlace(operaSite,'area','新月区'),'');
   assert.equal(host.concert().goals[1][1],1);
   checkBlocked();
   assert.equal(showCity.namePlace(gardenSite,'area','繁花区'),'');
   break;
  case 2:
   assert.equal(showCity.upgrade(labSite),'');
   checkBlocked();
   assert.equal(showCity.upgrade(gardenSite),'');
   assert.equal(showCity.remove(at(24,16)),'');
   assert.equal(host.concert().goals[0][1],2);
   checkBlocked();
   assert.equal(showCity.build(at(24,16),'road'),'');
   break;
  case 3:
   assert(showCity.m.happy<85);
   assert.equal(showCity.build(at(11,17),'park'),'');
   assert(showCity.m.happy>=85);
   break;
 }
 const coins=state.money,rep=record.rep,stars=state.medals;
 assert(host.concert().ready,title);
 assert.equal(host.celebrate(),'');
 assert.equal(record.shows,cycle+1);
 assert.equal(state.money,coins+600);
 assert.equal(record.rep,rep+30);
 assert.equal(state.medals,stars+2);
 assert.equal(record.lights,true);
 assert.deepEqual(record.baseline,record.jobs);
 assert.deepEqual(host.concert().jobs,[false,false,false]);
 checkBlocked();
 const snapshot=saved(showCity);
 showCity=load(snapshot);
 assert.deepEqual(showCity.s.civic,snapshot.civic);
 const reloaded=B.create(showCity),prior=saved(showCity);
 assert(reloaded.celebrate());
 assert.deepEqual(saved(showCity),prior);
}
const encore=B.create(showCity).concert();
assert.equal(encore.title,'灯塔初夜');
assert.equal(encore.goals[0][2],4);
assert.equal(encore.goals[1][2],2);
console.log('PASS four civic shows, increasing targets, distinct hosts, one payment across reloads');

require('../city-safety.js');
const lightsCity=district(),tower=at(13,15),farRoad=at(17,16);
lightsCity.s.inventory.fill(100);
const patrol=createBaySafety(lightsCity);
assert.equal(lightsCity.build(tower,'beaconHall'),'');
patrol.refresh();
assert(patrol.scores[at(16,16)].lit);
assert(!patrol.scores[farRoad].lit);
assert.equal(lightsCity.upgrade(tower),'');
patrol.refresh();assert(patrol.scores[farRoad].lit);
assert.equal(lightsCity.remove(tower),'');
patrol.refresh();assert(!patrol.scores[farRoad].lit);
console.log('PASS lighthouse coverage expands with upgrades and clears after removal');

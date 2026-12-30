'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../city-rules.js');
const R=StarbayRules;
let time=1760000000000;
const create=raw=>R.create(raw,()=>time),initial=create().s;
const monuments=Object.values(R.catalog).filter(d=>d.population);
assert.equal(monuments.length,5);
for(const d of monuments){
 const atPeak=peak=>create({...initial,peak}).unlocked(d);
 assert(!atPeak(d.population-1));assert(atPeak(d.population))
}
const lots=Array(R.size).fill(null);
lots[R.hall]={id:'hall'};
for(let x=6;x<30;x++)lots[R.at(x,16)]={id:'road'};
const rich={lots,peak:4000,money:500000,inventory:R.goods.map(()=>500)};
const i=R.at(10,15),j=R.at(21,15);
let city=create(rich);
city.s.inventory[12]=0;assert.match(city.build(i,'eiffel'),/精炼金属/);assert.equal(city.s.money,rich.money);
city.s.inventory[12]=25;
assert.equal(city.build(i,'eiffel'),'');
assert.equal(city.s.inventory[12],0);
assert.match(city.build(j,'eiffel'),/限建/);
const end=city.s.lots[i].end;
assert.equal(city.build(j,'eiffel',i),'');assert.equal(city.s.lots[j].end,end);
assert.equal(city.s.money,rich.money-4200);
assert.equal(city.m.tickets,0);
time+=81000;city=create(city.s);assert.equal(R.phase(city.s.lots[j],time),1);
time+=81000;city=create(city.s);assert.equal(R.phase(city.s.lots[j],time),2);
time=end+120000;city=create(city.s);assert.equal(city.s.tax,120);
assert.equal(city.m.tickets,60);assert.equal(city.m.projects.length,0);
assert.equal(city.remove(R.at(21,16)),'');assert.equal(city.m.tickets,0);
for(const d of Object.values(R.catalog).filter(d=>d.outputs)){
 const city=create(rich);
 assert.equal(city.build(i,d.id),'');
 let total=d.price;
 for(let lv=1;lv<5;lv++){
  total+=R.cost(city.s.lots[i])[0];
  assert.equal(city.upgrade(i),'');
  assert.equal(R.facility(city.s.lots[i])[d.service],d.outputs[lv])
 }
 assert.equal(city.refund(i),Math.floor(total*.8));
 assert(city.upgrade(i));assert.equal(city.s.up,0);
 assert.equal(create(city.s).s.lots[i].lv,5)
}
console.log('PASS 5 gates, materials, relocation, offline stages and ticket timing, service levels and refunds');

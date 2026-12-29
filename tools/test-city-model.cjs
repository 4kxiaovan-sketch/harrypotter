// Deterministic, wall-clock independent checks for city progression and save loading.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../city-rules.js');
const R=StarbayRules;
let time=1770000000000;
const city=raw=>R.create(raw,()=>time),fresh=city(),clone=c=>JSON.parse(JSON.stringify(c.s));
assert.equal(fresh.m.pop,30);assert.equal(fresh.m.level,1);assert.equal(fresh.m.happy,87);
const funds=fresh.s.money;
assert.ok(fresh.build(190,'home'));assert.ok(fresh.build(-1,'road'));
assert.ok(fresh.build(0,'castle'));assert.equal(fresh.s.money,funds);
assert.equal(fresh.build(214,'road'),'');assert.equal(fresh.claim(),'');assert.ok(fresh.claim());
assert.equal(fresh.build(234,'home'),'');assert.equal(fresh.m.pop,40);assert.equal(fresh.claim(),'');
assert.equal(fresh.remove(214),'');assert.equal(fresh.m.pop,30);assert(!fresh.m.active.has(234));
assert.equal(fresh.build(214,'road'),'');assert(fresh.m.active.has(234));
assert.equal(fresh.order(0,3),'');assert.ok(fresh.remove(186));assert.ok(fresh.order(0));assert.ok(fresh.order(1));
time+=10500;assert.equal(fresh.collect(),'');assert.equal(fresh.s.inventory[0],3);assert.ok(fresh.collect());
assert.equal(fresh.claim(),'');assert.equal(fresh.order(1),'');
time+=21800;
const c=city(clone(fresh));assert.equal(c.collect(),'');assert.equal(c.s.inventory[0],7);assert.equal(c.s.inventory[1],2);
assert.ok(c.collect());assert.equal(c.claim(),'');
assert.equal(c.upgrade(188),'');assert.equal(c.s.inventory[1],0);assert.equal(c.m.pop,60);assert.equal(c.m.level,2);
assert.equal(c.claim(),'');assert.ok(c.upgrade(188));assert.equal(c.build(232,'market'),'');assert.equal(c.claim(),'');
time+=30000;assert.equal(c.tax(),'');assert.equal(c.claim(),'');assert.ok(c.tax());
const previous=c.m.happy;
assert.equal(c.build(193,'mill',187),'');assert(c.m.happy>previous);assert.equal(c.build(168,'park'),'');assert.equal(c.claim(),'');
assert.equal(c.exchange(true),'');assert.equal(c.claim(),'');assert.equal(c.s.orders,1);
time+=60000*500;
const d=city(clone(c));assert.equal(d.s.tax,d.m.rate*480);assert.equal(d.tax(),'');assert.ok(city(clone(d)).tax());
assert.equal(d.remove(191),'');assert.equal(d.m.pop,0);assert.ok(d.order(0));assert.equal(d.m.level,2);
assert.equal(d.build(191,'power'),'');assert.equal(d.m.pop,60);
const broken=clone(d);broken.lots[23]={id:'__proto__'};broken.lots[43]={id:'<tag>'};broken.jobs=[{g:0,i:-1,end:time}];broken.inventory=['x'];broken.money=-17;
const e=city(broken);assert.equal(e.s.lots[23],null);assert.equal(e.s.lots[43],null);assert.equal(e.s.jobs.length,0);assert.equal(e.s.money,520);
console.log('PASS road network, services, jobs, offline cap, tax, upgrades, tasks, invalid imports');
const max=clone(fresh);max.peak=1100;max.money=99999;
const lab=city(max);
const sites=Object.keys(R.catalog).filter(id=>!['hall','road'].includes(id));
for(let col=1;col<=17;col++){
 assert.equal(lab.build(R.at(col,5),'road'),'');
 if(col===9)assert.equal(lab.build(R.at(9,6),'road'),'');
}
for(let i=0;i<sites.length;i++)assert.equal(lab.build(R.at(i%16+1+(i>=24?1:0),i<16?4:6),sites[i]),'');
for(let i=0;i<R.goods.length;i++){
 for(const k of Object.keys(R.goods[i].needs))lab.s.inventory[k]+=R.goods[i].needs[k];
 assert.equal(lab.order(i),'');time+=900000;assert.equal(lab.collect(),'')
}
for(let i=1;i<=4;i++){
 for(const [k,n] of Object.entries(R.upgrades[i][1]))lab.s.inventory[k]+=n;
 assert.equal(lab.upgrade(188),'')
}
assert.equal(lab.s.lots[188].lv,5);assert.ok(lab.upgrade(188));assert.ok(lab.m.has('castle'));
console.log('PASS every construction type, all production lines, levels and final apartment upgrade');

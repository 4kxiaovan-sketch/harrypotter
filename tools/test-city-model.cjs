// Deterministic, wall-clock independent checks for city progression and save loading.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../city-rules.js');
const R=StarbayRules;
let time=1770000000000;
const city=raw=>R.create(raw,()=>time),fresh=city(),clone=c=>JSON.parse(JSON.stringify(c.s));
assert.equal(fresh.m.pop,30);assert.equal(fresh.m.level,1);assert.equal(fresh.m.happy,87);
const funds=fresh.s.money,lot=R.legacyLot;
assert.ok(fresh.build(lot(190),'home'));assert.ok(fresh.build(-1,'road'));
assert.ok(fresh.build(0,'castle'));assert.equal(fresh.s.money,funds);
assert.equal(fresh.build(lot(214),'road'),'');assert.equal(fresh.claim(),'');assert.ok(fresh.claim());
assert.equal(fresh.build(lot(234),'home'),'');assert.equal(fresh.m.pop,40);assert.equal(fresh.claim(),'');
assert.equal(fresh.remove(lot(214)),'');assert.equal(fresh.m.pop,30);assert(!fresh.m.active.has(lot(234)));
assert.equal(fresh.build(lot(214),'road'),'');assert(fresh.m.active.has(lot(234)));
assert.equal(fresh.order(0,3),'');assert.ok(fresh.remove(lot(186)));assert.ok(fresh.order(0));assert.ok(fresh.order(1));
time+=10500;assert.equal(fresh.collect(),'');assert.equal(fresh.s.inventory[0],3);assert.ok(fresh.collect());
assert.equal(fresh.claim(),'');assert.equal(fresh.order(1),'');
time+=21800;
const c=city(clone(fresh));assert.equal(c.collect(),'');assert.equal(c.s.inventory[0],7);assert.equal(c.s.inventory[1],2);
assert.ok(c.collect());assert.equal(c.claim(),'');
assert.equal(c.upgrade(lot(188)),'');assert.equal(c.s.inventory[1],0);assert.equal(c.m.pop,60);assert.equal(c.m.level,2);
assert.equal(c.claim(),'');assert.ok(c.upgrade(lot(188)));assert.equal(c.build(lot(232),'market'),'');assert.equal(c.claim(),'');
time+=30000;assert.equal(c.tax(),'');assert.equal(c.claim(),'');assert.ok(c.tax());
const previous=c.m.happy;
assert.equal(c.build(lot(193),'mill',lot(187)),'');assert(c.m.happy>previous);assert.equal(c.build(lot(168),'park'),'');assert.equal(c.claim(),'');
assert.equal(c.exchange(true),'');assert.equal(c.claim(),'');assert.equal(c.s.orders,1);
time+=60000*500;
const d=city(clone(c));assert.equal(d.s.tax,d.m.rate*480);assert.equal(d.tax(),'');assert.ok(city(clone(d)).tax());
assert.equal(d.remove(lot(191)),'');assert.equal(d.m.pop,0);assert.ok(d.order(0));assert.equal(d.m.level,2);
assert.equal(d.build(lot(191),'power'),'');assert.equal(d.m.pop,60);
const broken=clone(d);broken.lots[23]={id:'__proto__'};broken.lots[43]={id:'<tag>'};broken.jobs=[{g:0,i:-1,end:time}];broken.inventory=['x'];broken.money=-17;
const e=city(broken);assert.equal(e.s.lots[23],null);assert.equal(e.s.lots[43],null);assert.equal(e.s.jobs.length,0);assert.equal(e.s.money,520);
console.log('PASS road network, services, jobs, offline cap, tax, upgrades, tasks, invalid imports');
const max=clone(fresh);max.peak=4000;max.money=99999;
const lab=city(max);
const sites=Object.keys(R.catalog).filter(id=>!['hall','road','tram'].includes(id)&&!R.catalog[id].footprint);
for(let col=1;col<=23;col++){
 assert.equal(lab.build(R.at(col+6,11),'road'),'');
 if(col===9)assert.equal(lab.build(R.at(15,12),'road'),'');
}
const available=[];
for(const row of [10,12])for(let col=7;col<=29;col++){
 if(!lab.s.lots[R.at(col,row)])available.push(R.at(col,row))
}
sites.forEach((id,i)=>assert.equal(lab.build(available[i],id),''));
assert.equal(lab.build(R.at(30,11),'tram'),'');
for(let i=0;i<R.goods.length;i++){
 for(const k of Object.keys(R.goods[i].needs))lab.s.inventory[k]+=R.goods[i].needs[k];
 assert.equal(lab.order(i),'');time+=900000;assert.equal(lab.collect(),'')
}
for(let i=1;i<=4;i++){
 for(const [k,n] of Object.entries(R.upgrades[i][1]))lab.s.inventory[k]+=n;
 assert.equal(lab.upgrade(lot(188)),'')
}
assert.equal(lab.s.lots[lot(188)].lv,5);assert.ok(lab.upgrade(lot(188)));assert.ok(lab.m.has('castle'));
console.log('PASS every construction type, all production lines, levels and final apartment upgrade');

const old={...clone(fresh),lots:Array.from({length:400},(_,i)=>fresh.s.lots[lot(i)]),jobs:[{i:186,g:0,end:time+9000}]};
const migrated=city(old);
assert.equal(migrated.s.lots.length,48*48);
assert.equal(migrated.s.lots[R.hall].id,'hall');
assert.equal(migrated.s.jobs[0].i,lot(186));
assert.equal(migrated.s.money,old.money);
assert.deepEqual(city(clone(migrated)).s.lots,migrated.s.lots);
const park=R.create({...clone(city()),money:99999},()=>time,{previewAll:true});
const entrance=R.at(20,16),pad=R.at(20,15);
assert.equal(park.build(entrance,'road'),'');
assert.equal(park.build(pad,'airship'),'');
assert.equal(park.m.occupied.get(R.at(21,13)),pad);
assert(park.m.active.has(pad));
assert(park.build(R.at(21,13),'road'));
assert(park.build(R.at(31,0),'airship'));
assert.equal(park.rewardRide(pad,1),45);
assert.equal(park.rewardRide(pad,3),0);
assert.equal(park.s.rideScores.airship,3);
assert.equal(park.remove(entrance),'');assert(!park.m.active.has(pad));
assert.equal(park.rewardRide(pad,1),0);
assert.equal(park.remove(pad),'');assert(!park.m.occupied.has(R.at(21,13)));
console.log('PASS legacy save and production migration, 48×48 lots, footprints, entrances and first-visit reward');

const testCity=R.create(undefined,()=>0,{maxLevel:true});
assert.equal(testCity.m.level,R.levels.length);
assert.equal(testCity.s.peak,30);
assert(Object.values(R.catalog).every(testCity.unlocked));
assert.deepEqual([390,480,570,750,1110,1320].map(R.routine),['home','breakfast','work','lunch','leisure','home']);

const roadCity=R.create(undefined,()=>0);
const line=R.roadLine(R.at(16,16),R.at(19,19));
assert.equal(line.length,7);
assert(line.slice(1).every((tile,i)=>R.near(line[i]).includes(tile)));
const stroke=R.roadLine(R.at(15,19),R.at(15,22));
const count=roadCity.s.roads,balance=roadCity.s.money;
assert.equal(roadCity.buildRoads(stroke).error,'');
assert.equal(roadCity.s.roads,count+3);
assert.equal(roadCity.s.money,balance-9);
const before=roadCity.s.money;
const blocked=roadCity.buildRoads([R.at(14,15),R.at(13,15),R.at(13,14)]);
assert(blocked.error);
assert.equal(roadCity.s.money,before);
assert.equal(roadCity.s.lots[R.at(13,14)],null);

const named=city(),cross=R.at(15,16);
assert.equal(named.namePlace(cross,'area',' 星港区 '),'');
assert.equal(named.namePlace(cross,'east','海风路'),'');
assert.equal(named.namePlace(cross,'south','潮汐街'),'');
assert.ok(named.namePlace(cross,'east','<img>'));
assert.ok(named.namePlace(R.hall,'east','错误'));
const restored=city(clone(named)),places=restored.s.places;
assert.equal(places.area[R.zoneAt(R.hall)],'星港区');
assert.equal(Object.keys(places.east).length,8);
assert.equal(Object.keys(places.south).length,7);
assert.equal(places.east[cross],'海风路');
assert.equal(places.south[cross],'潮汐街');
assert.equal(restored.remove(cross),'');
assert.equal(places.south[cross],undefined);
assert.equal(places.east[cross],undefined);
restored.namePlace(cross-1,'east','');
assert.equal(places.east[cross-2],undefined);
assert.equal(places.east[cross+1],'海风路');
console.log('PASS district and street names, intersections, removal and save round trip');

const bay=city(),initialMoney=bay.s.money,oldTown=clone(bay);
const island=R.addIslet(bay),pier=island+R.at(5,5);
assert.notEqual(island,null);
assert.equal(bay.s.money,initialMoney);
assert.equal(bay.m.net.has(pier),true);
oldTown.lots.forEach((b,i)=>{if(b)assert.deepEqual(bay.s.lots[i],b)});
const plot=R.near(pier).find(i=>!bay.s.lots[i]);
assert.equal(bay.build(plot,'home'),'');
assert.equal(bay.m.pop,40);
assert.equal(bay.namePlace(pier,'area','白帆岛'),'');
assert.equal(bay.remove(pier),'');
const rebuilt=city(clone(bay));
assert.equal(R.addIslet(rebuilt),island);
assert.equal(rebuilt.s.places.area[island],'白帆岛');
assert.equal(rebuilt.s.lots[pier],null);
assert.equal(rebuilt.s.lots[plot].id,'home');
const full=city();
for(let i=0;i<R.size;i++)full.s.places.area[R.zoneAt(i)]='保留区';
const beforeIslet=clone(full);
assert.equal(R.addIslet(full),null);assert.deepEqual(clone(full),beforeIslet);
console.log('PASS connected islet, construction, old city protection and reload');

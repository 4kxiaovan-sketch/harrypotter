'use strict';
global.window=global;
const assert=require('node:assert/strict');
require('../city-rules.js');
const R=StarbayRules,K=R.calendar;
assert.deepEqual(Array.from({length:12},(_,i)=>K.date(i*10+1).season),[3,3,0,0,0,1,1,1,2,2,2,3]);
assert.deepEqual(K.date(121),{year:2,month:1,date:1,ordinal:1,season:3});
assert.equal(new Set(K.festivals.map(e=>e.motif)).size,18);
for(const event of K.festivals){
 const {s}=R.create();s.day=event.day;
 assert.equal(K.feast(s.day+120),event);
 assert(!K.celebrate(s));
 s.inventory.fill(6);s.friends.filter(f=>f.joined).forEach(f=>f.met=s.day);
 s.minute=1439;assert(K.celebrate(s));assert.equal(s.medals,3);
 assert(!K.celebrate(s));assert(!K.celebrate(R.create(s).s));
 assert(K.tailor(s,event.day));assert.equal(s.medals,0);assert(K.tailor(s,0));
 const again=R.create(s).s;assert(K.tailor(again,event.day));assert.equal(again.medals,0);
}
const city=R.create(),s=city.s;
const count=()=>s.friends.filter(f=>f.joined).length;
assert.equal(count(),3);
let last;
for(let j=0;j<2;j++){
 last=s.lots.findIndex((b,i)=>!b&&!city.validate(i,'home')&&R.near(i).some(a=>city.m.net.has(a)));
 assert.equal(city.build(last,'home'),'')
}
assert.equal(count(),4);assert.equal(city.m.pop,50);
assert(!K.welcome(s,2));s.inventory[0]=3;assert(K.welcome(s,2));
assert.equal(s.inventory[0],1);assert(!K.welcome(s,2));assert.equal(city.remove(last),'');
assert.equal(count(),4);assert(!K.welcome(R.create(s).s,2));
for(const [peak,n] of [[100,5],[240,6],[480,7],[850,8]]){
 const restored=R.create({...s,peak}).s;
 assert.equal(restored.friends.filter(f=>f.joined).length,n)
}
s.friends[6]={score:4};assert(R.create(s).s.friends[6].joined);
console.log('PASS all four seasons, 18 annual events, tailoring, arrivals, population decline, old friends, unique rewards')

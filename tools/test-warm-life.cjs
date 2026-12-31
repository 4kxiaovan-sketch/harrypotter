const assert=require('node:assert/strict');
global.window=global;
require('../warm-life.js');
const L=WarmLife;
const s=L.create();
L.advance(s,20);
assert.equal(L.score(s,1,2),1);
assert.equal(s.bag,2);
assert.equal(L.invite(s,1),'');
assert.match(L.invite(s,2),/紧张/);
L.meet(s,0,2);
assert.equal(L.invite(s,2),'');
L.advance(s,15);
assert.ok(s.people.slice(1,3).every(p=>p.room===0));
s.soup=1;
assert.match(L.eat(s),/小谷子、木子/);
assert.equal(s.soup,0);
assert.equal(L.score(s,0,2),2);
const loaded=JSON.parse(JSON.stringify(s));
L.advance(loaded,1440);
assert.equal(loaded.sketch,'waiting');
assert.equal(loaded.album.filter(e=>e.key==='bag').length,1);
L.advance(loaded,1440);
assert.equal(loaded.sketch,'resolved');
assert.equal(loaded.album.filter(e=>e.key==='bag').length,1);
const unattended=L.create(),seen=new Set();
for(let n=0;n<4320;n++){
 L.advance(unattended,1);
 for(const p of unattended.people.slice(1)){
  seen.add(p.task);
  assert.ok(Math.abs(p.x)<12&&Math.abs(p.z)<11);
  for(const key of ['food','company','energy','fun'])assert.ok(p[key]>=0&&p[key]<=100)
 }
}
for(const activity of ['睡觉','串门','烤面包','做木工','写生','分享晚餐'])assert.ok(seen.has(activity),activity);
assert.ok(L.score(unattended,1,2)>=3);
assert.equal(L.score(unattended,0,1),0);
console.log('PASS warm life, invitations, memories, autonomous activity over three days')
const legacy=L.create();
legacy.news.push({text:'麦粒、青梨和阿栎在聊天。'});
legacy.album.push({text:'麦粒来做客。'});
legacy.people[1].task='前往青梨家';
L.migrate(legacy);L.migrate(legacy);
assert.equal(legacy.news[0].text,'小谷子、木子和白白在聊天。');
assert.equal(legacy.album[0].text,'小谷子来做客。');
assert.equal(legacy.people[1].task,'前往木子家');

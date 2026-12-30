'use strict';
const assert=require('node:assert/strict');
global.window=global;
global.THREE=require('../vendor/three.min.js');
require('../city-rules.js');
require('../city-people.js');
const R=StarbayRules,model=R.create({...R.create().s,peak:850}),scene=new THREE.Scene();
const shapes=Object.fromEntries(['ball','box','pine','log','gem','shade'].map(k=>[k,new THREE.BoxGeometry()]));
const people=createStarbayPeople(scene,model,shapes,new THREE.MeshBasicMaterial()),actors=people.actors;
let seed=854;
Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
const visited=new Set(),moved=new Set();
function simulate(frames){
 for(let j=0;j<frames;j++){
  people.frame(.04,-1,.63,false);
  for(const a of actors){
   if(a.from<0)continue;
   assert(model.m.net.has(a.from)&&model.m.net.has(a.to));
   if(a.to!==a.from){assert(R.near(a.from).includes(a.to));moved.add(a.id)}
   assert(a.root.position.y>0);visited.add(a.from)
  }
 }
}
assert.equal(actors.length,7);
for(const actor of actors){
 const cloth=actor.root.getObjectByProperty('isSkinnedMesh',true);
 assert(cloth.skeleton.bones.length>=12);
 assert.equal(cloth.geometry.attributes.skinWeight.count,cloth.geometry.attributes.position.count)
}
const lot=R.legacyLot;
simulate(220);assert.equal(moved.size,7);
assert.equal(model.build(lot(214),'road'),'');assert.equal(model.build(lot(234),'home'),'');
simulate(1700);assert(visited.has(lot(214)));
assert.equal(model.remove(lot(214)),'');simulate(1);
for(const i of [...model.m.net])if(i!==R.hall)assert.equal(model.remove(i),'');
simulate(1);assert(!people.greet(0,.6));assert(actors.every(a=>a.from<0));
assert.equal(model.build(lot(210),'road'),'');simulate(1);assert(people.greet(0,.6));
assert.equal(actors.filter(a=>a.from>=0).length,1);
const before=actors[0].root.position.clone();people.frame(.04,0,.6,true);assert(actors[0].root.position.equals(before));
people.dispose();assert.equal(scene.children.length,0);
console.log('PASS seven visitors, rerouting, disconnection and reconnection, reduced motion and disposal');

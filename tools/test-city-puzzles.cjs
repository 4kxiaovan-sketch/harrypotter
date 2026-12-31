'use strict';
global.window=global;
const assert=require('node:assert/strict');
require('../city-rules.js');require('../city-puzzles.js');
const P=BayPuzzles,R=StarbayRules;
function solve(g){
 const actions=[];
 for(let steps=0;steps<500&&!g.won&&!g.lost;steps++){
  switch(g.id){
   case 'clinic':{
    const ij=P.pair(g);assert(ij);assert(P.match(g,...ij));actions.push(...ij);break
   }
   case 'school':{
    const i=g.board.findIndex(v=>v!=null),j=g.board.indexOf((g.board[i]+g.pairs)%(2*g.pairs));
    assert(P.match(g,i,j));actions.push(i,j);break
   }
   case 'tram':{
    const i=g.route.find(k=>g.board[k]!==g.solution[k]);assert(P.rotate(g,i));actions.push(i);break
   }
   case 'power':{
    const dir=[3,2,1,2][steps%4];if(P.slide(g,dir))actions.push(dir);break
   }
   case 'library':{
    const [i,j]=P.swaps(g)[0];assert(P.swap(g,i,j));actions.push(i,j);break
   }
  }
 }
 return actions
}
if(require.main===module){
 const town=R.referenceCity();for(const b of town.lots)if(P.ids.includes(b?.id))b.lv=5;
 let city=R.create(town),n=0;
 for(const id of P.ids){
  assert.equal(P.access(city,id).open,1);
  for(let i=1;i<=P.games[id][1];i++){
   const g=P.make(id,i);solve(g);
   assert(g.won,id+' '+i);assert.equal(P.stars(g),3,id+' '+i);
   assert(P.award(city,g).length>0);const snapshot=JSON.stringify(city.s);
   assert.deepEqual(P.award(city,g),[]);assert.equal(JSON.stringify(city.s),snapshot);
   city=R.create(city.s);const again=P.make(id,i);solve(again);
   assert.deepEqual(P.award(city,again),[]);n++
  }
 }
 assert.equal(P.total(city.s),360);
 const city2=R.create(),start=city2.m.energy;
 assert.equal(P.access(city2,'tram').open,0);assert.equal(P.access(city2,'power').limit,4);
 const gem=P.make('power',1);solve(gem);P.award(city2,gem);
 assert(city2.m.energy>start);city2.s.day++;city2.refreshServices();assert.equal(city2.m.energy,start);
 const b={id:'power',board:[2,2,2,2,...Array(12).fill(0)],seed:1,goal:8,moves:0,points:0};
 P.slide(b,3);assert.deepEqual(b.board.slice(0,2),[4,4]);
 assert.equal(n,120);console.log('PASS',n,'boards, persistent awards, unlocks, service expiry and crystal merge')
}
module.exports=solve;

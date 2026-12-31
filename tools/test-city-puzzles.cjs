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
 // A preview must survive a cancelled move and undo must restore the random stream.
 const power=P.make('power',1),first=power.board.slice(),next=power.next;
 assert(P.slide(power,3));assert.equal(power.board[power.born],next);
 const after=power.board.slice(),preview=power.next;
 assert(P.undo(power));assert.deepEqual(power.board,first);assert.equal(power.next,next);
 assert(!P.undo(power));assert(P.slide(power,3));assert.deepEqual(power.board,after);assert.equal(power.next,preview);
 const full={...P.make('power',4),board:[2,2,...Array(14).fill(0)],goal:4,beacons:[15]};
 assert(P.slide(full,3));assert(!full.won);
 for(let k=1;k<=20;k++){
  const tram=P.make('tram',k);
  assert.equal(new Set(tram.route).size,tram.route.length);
  assert(tram.route.every(i=>i>=0&&i<tram.board.length));assert(!P.track(tram).done);
  tram.board=tram.solution.slice();assert(P.track(tram).done);
  if(tram.stops.length>1){tram.stops.reverse();assert(!P.track(tram).done);tram.stops.reverse()}
  for(const i of Object.keys(tram.switches)){
   assert(P.rotate(tram,+i));assert(!P.track(tram).done);assert(P.undo(tram));assert(P.track(tram).done)
  }
 }
 const combo=(a,b)=>{
  const g=P.make('library',1);g.board[14]+=a;g.board[15]+=b;
  assert(P.swap(g,14,15));assert.equal(P.runs(g.board).length,0);return g.frames[0]
 };
 for(const [a,b,count] of [[10,20,11],[10,40,27],[40,40,25],[30,30,36],[30,20,6],[50,40,4]]){
  const frame=combo(a,b);assert(frame.combo);assert(frame.hit.length>=count);
  if(a===50)assert(frame.flights.length)
 }
 const ice=P.make('library',20);ice.ice[0]=2;
 assert(P.swap(ice,14,15));assert.equal(ice.ribbon,null);assert(ice.ice[0]<=1);
 const invalid=P.make('library',1),snapshot=JSON.stringify(invalid);
 assert(!P.swap(invalid,5,6));assert.equal(JSON.stringify(invalid),snapshot);
 assert.equal(R.create({...town,crystalPeak:64}).s.crystalPeak,64);
 assert.equal(R.create({...town,crystalPeak:undefined}).s.crystalPeak,0);
 assert.equal(n,120);console.log('PASS',n,'boards, persistent awards, unlocks, service expiry and crystal merge')
}
module.exports=solve;

'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../city-dispatch.js');
function game(seed,actions={}){
 const state={actions,won:0,back:0};
 StarbayDispatch.open({
  seed,actions,win(){state.won++},back(){state.back++},
  button(key,text,cls,disabled,label){return '<button data-bay="'+key+'" aria-label="'+label+'">'+text+'</button>'},
  modal(page,title,html){
   assert.equal(page,'dispatch');
   assert.equal(title,'星港调度');
   state.html=html
  }
 });
 return state
}
function hint(g){
 g.actions.sdHint();
 const result=g.html.match(/第 (\d+) 行、第 (\d+) 列/);
 assert(result,'a legal next move must exist');
 return String((result[1]-1)*5+Number(result[2])-1)
}
const g=game('港口 A'),original=g.html;
assert.equal((original.match(/sdMove:/g)||[]).length,25);
assert.equal(game('港口 A').html,original);
assert.notEqual(game('港口 B').html,original);
g.actions.sdMove(original.match(/sdMove:(\d+)" aria-label="[^"]*灯塔/)[1]);
assert.match(g.html,/先按顺序/);
g.actions.sdMove(hint(g));g.actions.sdUndo();assert.equal(g.html,original);
g.actions.sdMove(hint(g));g.actions.sdReset();assert.equal(g.html,original);
g.actions.sdBack();g.actions.sdBack();assert.equal(g.back,1);
const old=g.actions.sdMove;const next=game(42,g.actions);const initial=next.html;
old(hint(next));next.actions.sdReset();assert.equal(next.html,initial);
for(let seed=0;seed<250;seed++){
 const round=game(seed);
 let last;
 for(let i=0;i<25&&!round.won;i++){
  last=hint(round);round.actions.sdMove(last)
 }
 assert.equal(round.won,1);
 round.actions.sdMove(last);round.actions.sdReset();round.actions.sdBack();
 assert.equal(round.won,1);assert.equal(round.back,0)
}
console.log('PASS dispatch, 250 seeded charts, legal hints, rollback, replay, win once');

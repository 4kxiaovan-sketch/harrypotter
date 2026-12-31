global.window=global;
require('../../city-rules.js');
const {coasterFrame,ferrisAxis}=StarbayRules;
console.log(JSON.stringify({axis:ferrisAxis,track:Array.from({length:256},(_,i)=>coasterFrame(i/256))}))

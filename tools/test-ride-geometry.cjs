'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
global.window=global;
require('../city-rules.js');
const {coasterTrain,coasterFrame,ferrisAxis}=StarbayRules;
function model(id){
 const bytes=fs.readFileSync(path.join(__dirname,'../art/starbay/',id+'.glb'));
 const end=20+bytes.readUInt32LE(12),doc=JSON.parse(bytes.subarray(20,end));
 return name=>{
  const node=doc.nodes.find(n=>n.name===name);
  const a=doc.accessors[doc.meshes[node.mesh].primitives[0].attributes.POSITION];
  const data=doc.bufferViews[a.bufferView];
  const points=new Float32Array(bytes.buffer,bytes.byteOffset+end+8+(data.byteOffset||0)+(a.byteOffset||0),a.count*3);
  return {min:a.min,max:a.max,points}
 }
}
const ferris=model('ferris'),wheel=ferris('FerrisWheel');
const {radius,y}=ferrisAxis;
assert(wheel.max[0]>radius&&wheel.max[0]<radius+.09);
for(let j=0;j<5;j++){
 const {min,max}=ferris('FerrisCabin'+j);
 assert(max[1]>=0&&y-radius+min[1]>.23,'cabins hang from the pin and clear the platform');
 assert(Math.max(max[2],-min[2])<.244-.062,'cabin fits between the wheel faces')
}
const {points,min,max}=model('coaster')('Attraction');
assert(min[0]>=-.5&&max[0]<=2.5&&min[2]>=-3.5&&max[2]<=.5);
for(let j=0;j<256;j++){
 const {center,right,up}=coasterFrame(j/256);
 for(const side of [-.115,.115]){
  const [x,y,z]=center.map((p,i)=>p+side*right[i]+.023*up[i]);
  let match=false;
  for(let k=0;k<points.length;k+=3){
   if(Math.abs(points[k]-x)<1e-5&&Math.abs(points[k+1]-y)<1e-5&&Math.abs(points[k+2]-z)<1e-5){match=true;break}
  }
  assert(match,'missing rail contact at '+j+' on '+side)
 }
}
for(let i=0;i<2048;i++){
 const cars=coasterTrain(i/2048);
 for(let j=1;j<cars.length;j++){
  const gap=Math.hypot(...cars[j].anchor.map((a,k)=>a-cars[j-1].anchor[k]));
  assert(gap>.25&&gap<.29,'train spacing '+gap)
 }
}
console.log('PASS 512 rail contact samples, 2048 train poses and 5 cabin clearances')

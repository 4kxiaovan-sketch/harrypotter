import fs from 'node:fs'
import assert from 'node:assert/strict'
const names=['hall','baker','cafe']
for(const key of names){
  const bytes=fs.readFileSync(new URL(key+'.glb',import.meta.url))
  const g=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)))
  const p=g.meshes[0].primitives[0]
  const {min,max}=g.accessors[p.attributes.POSITION]
  assert(g.nodes.length===1&&!g.nodes[0].translation&&!g.nodes[0].rotation&&!g.nodes[0].scale)
  assert(Math.abs(min[1])<1e-5)
  for(const i of [0,2])assert(min[i]>=-.5&&max[i]<=.5)
  console.log(key,g.accessors[p.indices].count/3,min,max)
}

// Prepared by tools/pack-models.mjs. Geometry and clips are shared across
// the island, wardrobe portraits, duels and the city. Clones own their pose.
(()=>{
 'use strict';
 const T=THREE;
 const sources={},clips={};
 async function prepare(name,url){
  if(!window.DecompressionStream)return null;
  if(!window[name])await new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src=url;script.onload=resolve;script.onerror=reject;
   document.head.append(script)
  });
  const {models,payload,delta16}=window[name];
  delete window[name];
  let bytes;
  if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(payload);
  else{
   const raw=atob(payload);bytes=new Uint8Array(raw.length);
   for(let j=0;j<raw.length;j++)bytes[j]=raw.charCodeAt(j)
  }
  const data=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  // Each array occupies its own aligned range in the decompressed buffer.
  function restore(array,stride){
   if(delta16)for(let j=stride;j<array.length;j++)array[j]+=array[j-stride];
   return array
  }
  const palette=Float32Array.from({length:256},(_,v)=>(v/255)**2);
  const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.88});
  const statics=paint.clone();

  for(const [key,{parts,tracks,root}] of Object.entries(models)){
   const objects=parts.map(({id,mesh,p,q,s})=>{
    let o;
    if(mesh){
     const [pos,norm,color,idx]=mesh,g=new T.BufferGeometry();
     g.name=key+'/'+id;
     const coords=restore(new Int16Array(data,...pos),3),xyz=new Float32Array(coords.length);
     const packed=new Uint8Array(data,...color),rgb=new Float32Array(packed.length);
     for(let j=0;j<coords.length;j++){xyz[j]=coords[j]/4096;rgb[j]=palette[packed[j]]}
     g.setAttribute('position',new T.BufferAttribute(xyz,3));
     g.setAttribute('normal',new T.BufferAttribute(new Int8Array(data,...norm),3,true));
     g.setAttribute('color',new T.BufferAttribute(rgb,3));
     g.setIndex(new T.BufferAttribute(restore(new Uint16Array(data,...idx),1),1));
     o=new T.Mesh(g,tracks?paint:statics);
     o.castShadow=o.receiveShadow=!tracks
    }else o=new T.Group();
    o.name=id;
    if(p)o.position.fromArray(p);
    if(q)o.quaternion.fromArray(q);
    if(s&&id!=='Blink'&&id!=='HomeFloor')o.scale.fromArray(s);
    return o
   });
   parts.forEach((p,i)=>p.children?.forEach(j=>objects[i].add(objects[j])));
   sources[key]=objects[root];
   if(tracks)clips[key]=new T.AnimationClip('Walk',-1,tracks.map(({node,rot,times,values})=>{
    const Track=rot?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack;
    return new Track(node+(rot?'.quaternion':'.position'),new Float32Array(data,...times),new Float32Array(data,...values))
   }))
  }
  return true
 }
 function library(){
  const canopies=new Map();
  function tree(tone){
   const oak=sources.oak.clone(),crown=oak.getObjectByName('Crown');
   if(!canopies.has(tone)){
    const mat=crown.material.clone();mat.color.setHex([0xffffff,0xffac55,0x9ef9ed,0xff9bcd][tone]);
    if(tone===1||tone===3){
     const leaves=crown.geometry.clone(),c=leaves.attributes.color;
     for(let i=0;i<c.count;i++){
      const v=c.getY(i);c.setXYZ(i,v*1.71,v,tone===3?v*.99:v*.28)
     }
     crown.geometry=leaves
    }
    canopies.set(tone,{geometry:crown.geometry,material:mat})
   }
   Object.assign(crown,canopies.get(tone));return oak
  }
  function house(key){
   const group=sources[key].clone();
   if(key==='home'){group.getObjectByName('HomeFloor').removeFromParent();group.scale.set(5.63,4.94,4.8)}
   return group
  }
  return {tree,house,clips,clone:key=>sources[key].clone(),geometry:(key,id)=>sources[key]?.getObjectByName(id)?.geometry}
 }
 // Bound the wait for a first visit. The existing procedural assets can
 // always run the entire game without a pack, even when opened from disk.
 const ready=prepare('mistbellPack','assets/model-pack.js?v=19').then(ok=>{
  if(ok)return window.islandModels=library();
  return null
 }).catch(e=>{console.warn('使用内置岛屿模型',e);return null});
 window.loadIslandModels=async(warm=false)=>{
  if(warm&&!window.warmModelsReady){
   const buildings=prepare('mistbellWarmPack','assets/warm-pack.js?v=1')
    .catch(e=>{console.warn('使用内置暖灯岛模型',e);return null});
   window.warmModelsReady=Promise.all([ready,buildings]).then(([pack])=>pack)
  }
  let timer;
  try{await Promise.race([warm?window.warmModelsReady:ready,new Promise(resolve=>{timer=setTimeout(resolve,1600)})])}
  finally{clearTimeout(timer)}
 }
})();

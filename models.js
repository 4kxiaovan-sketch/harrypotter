// Prepared by tools/pack-models.mjs. Geometry and clips are shared across
// the island, wardrobe portraits, duels and the city. Clones own their pose.
(()=>{
 'use strict';
 const T=THREE;
 async function prepare(){
  if(!window.DecompressionStream)return null;
  if(!window.mistbellPack)await new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src='assets/model-pack.js?v=4';script.onload=resolve;script.onerror=reject;
   document.head.append(script)
  });
  const {models,payload}=window.mistbellPack;
  delete window.mistbellPack;
  const bytes=Uint8Array.from(atob(payload),c=>c.charCodeAt(0));
  const data=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.88});
  const statics=paint.clone();
  const sources={},clips={};
  for(const [key,{parts,tracks,root}] of Object.entries(models)){
   const objects=parts.map(({id,mesh,p,q,s})=>{
    let o;
    if(mesh){
     const [pos,norm,color,idx]=mesh,g=new T.BufferGeometry();
     g.name=key+'/'+id;
     g.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(data,...pos),v=>v/4096),3));
     g.setAttribute('normal',new T.BufferAttribute(new Int8Array(data,...norm),3,true));
     g.setAttribute('color',new T.BufferAttribute(Float32Array.from(new Uint8Array(data,...color),v=>(v/255)**2),3));
     g.setIndex(new T.BufferAttribute(new Uint16Array(data,...idx),1));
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
  const canopies=new Map();
  function tree(tone){
   const oak=sources.oak.clone(),crown=oak.getObjectByName('Crown');
   if(!canopies.has(tone)){
    const mat=statics.clone();mat.color.setHex([0xffffff,0xffac55,0x9ef9ed,0xff9bcd][tone]);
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
 const ready=prepare().catch(e=>{console.warn('使用内置岛屿模型',e);return null});
 window.loadIslandModels=async()=>{
  let timer;
  try{window.islandModels=await Promise.race([ready,new Promise(resolve=>{timer=setTimeout(resolve,1600)})])}
  finally{clearTimeout(timer)}
 }
})();

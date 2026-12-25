// Keep the same 3:2 atlas and crop coordinates. Compact cards display at 90-225 CSS px.
const sharp=require('sharp'),fs=require('node:fs');
(async()=>{
 fs.mkdirSync('assets/wardrobe',{recursive:true});
 for(const id of ['postfolk','costumes','ceremony']){
  const result=await sharp('assets/'+id+'.webp').resize(960,640).webp({quality:77,effort:6}).toFile('assets/wardrobe/'+id+'.webp');
  console.log(id,result.size)
 }
})().catch(e=>{console.error(e);process.exitCode=1});

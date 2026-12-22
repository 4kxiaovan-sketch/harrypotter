const fs=require('node:fs'),sharp=require('sharp'),crypto=require('node:crypto');
const window={};require('node:vm').runInNewContext(fs.readFileSync('audio-data.js','utf8'),{window});
fs.mkdirSync('assets/audio',{recursive:true});
const clips={};
for(const [key,uri] of Object.entries(window.ENGLISH_AUDIO)){
 const bytes=Buffer.from(uri.split(',')[1],'base64'),f='assets/audio/'+crypto.createHash('sha256').update(bytes).digest('hex').slice(0,16)+'.flac';
 fs.writeFileSync(f,bytes);clips[key]=f;
}
fs.writeFileSync('clips.js','window.ENGLISH_AUDIO='+JSON.stringify(clips)+';');
(async()=>{await sharp('assets/island.png').resize(768).webp({quality:72}).toFile('assets/island-mobile.webp');for(const [name,w] of [['stamps',720],['residents',896],['island',1400]])await sharp('assets/'+name+'.png').resize(w).webp({quality:name==='island'?83:78}).toFile('assets/'+name+'.webp')})().catch(e=>{console.error(e);process.exitCode=1});

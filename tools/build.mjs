// node tools/build.mjs [destination directory]
import './pack-models.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFileSync(path.join(root,p),'utf8');
const dir=path.resolve(process.argv[2]||path.join(root,'dist'));
mkdirSync(dir,{recursive:true});
const data=JSON.parse(read('data/season.json'));
if (data.questions.length!==57 || data.chapters.length!==11 || new Set(data.questions.map(q=>q.id)).size!==57)throw new Error('题库有缺失或重复');
const byId=Object.fromEntries(data.questions.map(q=>[q.id,q]));
for(const c of data.chapters)for (const id of c.questionIds){const q=byId[id];if(q?.chapter!==c.id||(!q.freeChoice&&!q.options.includes(q.answer)))throw Error('题目与章节不匹配 '+id)}
writeFileSync(path.join(root,'data/season.js'),'window.SEASON='+JSON.stringify(data)+';\n');
const img=p=>'data:image/webp;base64,'+readFileSync(path.join(root,p)).toString('base64');
let html=read('index.html').replace(/\?v=\d+(?=")/g,'').replaceAll('<script defer src=', '<script src=').replace('src="clips.js"','src="audio-data.js"');
html=html.replace('<!--ISLAND MODELS-->', '<script src="assets/model-pack.js"></script><script src="assets/warm-pack.js"></script>');
// The web game loads the city only on demand. The portable version embeds it.
html=html.replace('<!--STAR BAY-->',()=>'<style>'+['city.css','city-civic.css','city-dispatch.css'].map(read).join('\n').replace(/assets\/arcade-(?:banners|pieces)\.webp/g,img)+'</style>'+['city-rules','city-civic-art','city-civic-people','city-civic-icons','city-civic','city-dispatch','city-safety','city-people','city-weather','city-light','city-rooms','city-streets','city-harbor','city-wonders','city-view','city-play','city-life','city-calendar','city-puzzles','city-railway','city-arcade-art','city-arcade','city-voyage','city'].map(id=>'<script src="'+id+'.js"></script>').join(''));
html=html.replace(/<link rel="stylesheet"(?: media="print" data-island-style)? href="([^"]+)"\s*\/?>/g,(_,file)=>{
 let css=read(file);
 if(file==='style.css'||file==='wardrobe.css')css=css.replace(/url\("(assets\/[^"]+\.webp)"\)/g,(_,name)=>'url("'+img(name)+'")');
 return '<style>'+css+'</style>';
});
html=html.replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
 let code=read(file);
 if(file==='wardrobe.js')code=code.replace(/assets\/wardrobe\/[a-z]+\.webp/g,img);
 if(file==='game.js')code=code.replace(/assets\/island(?:-mobile)?\.webp/g,img);
 if(file==='vendor/three.min.js')code='/*\n'+read('vendor/THREE-LICENSE.txt')+'\n*/\n'+code;
 return '<script>\n'+code.replace(/<\/script/gi,'<\\/script')+'\n</script>';
});
if (/<script src=|<link rel="stylesheet"|["']assets\/[a-z]+\.webp/.test(html))throw Error('有外部依赖未嵌入');
const filename=path.join(dir,'雾铃岛-故事邮局.html');writeFileSync(filename,html);console.log(filename,Buffer.byteLength(html),'bytes');

// A separate local entry point opens a temporary waterfront tour. The normal build still starts on the chart.
const tour=html.replace('<html lang="zh-CN">','<html lang="zh-CN" data-starbay-tour>').replace(/<title>[^<]+<\/title>/,'<title>Starbay Island 2.0 · 星湾岛</title>');
writeFileSync(path.join(dir,'Starbay Island 2.0.html'),tour);

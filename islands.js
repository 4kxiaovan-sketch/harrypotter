// Illustrated sea chart. All ports are native buttons, including the shoreline.
window.islandChart=function(last,button,home,city,icon,warm){
 const use=(id,x,y,s=1)=>'<use href="#chart-'+id+'" transform="translate('+x+' '+y+') scale('+s+')"/>';
 const grove=points=>points.map(([x,y,s=1,t='pine'])=>use(t,x,y,s)).join('');
 const defs=`<svg class="chartDefs" aria-hidden="true"><defs>
 <linearGradient id="chart-grass" x2="0" y2="1"><stop stop-color="#8ac764"/><stop offset="1" stop-color="#d7e881"/></linearGradient>
 <linearGradient id="chart-roof" x2=".3" y2="1"><stop stop-color="#ff9160"/><stop offset="1" stop-color="#cc4531"/></linearGradient>
 <path id="chart-coast" d="M47 189Q21 177 44 158Q48 145 81 140Q84 122 126 121Q144 110 171 114Q194 106 219 119Q265 118 271 133Q327 134 324 155Q366 172 335 187Q331 211 281 211Q256 228 218 220Q186 239 144 222Q106 226 85 209Q48 209 47 189Z"/>
 <g id="chart-pine">
 <ellipse cx="6" rx="14" ry="5" fill="#346d4d" opacity=".32"/><path d="M0 0V-24" stroke="#935937" stroke-width="6"/>
 <path fill="#277856" d="M0-58L-16-24H-11L-20-10Q0 0 20-10L11-24H16Z"/><path fill="#57aa59" d="M0-58L-16-24L-7-25L-19-11L-4-12Z"/><path fill="#97ce60" d="M0-58L-12-34L0-37Z"/></g>
 <g id="chart-tree"><ellipse cx="6" rx="16" ry="5" fill="#346d4d" opacity=".3"/><path d="M0 0V-20" stroke="#a56432" stroke-width="6"/>
 <circle cy="-25" r="21" fill="#3c9756"/><circle cx="-5" cy="-31" r="17" fill="#84bf48"/><circle cx="-10" cy="-37" r="9" fill="#bede53"/><path d="M-12-23h1M6-35h1M10-19h1" stroke="#ff964e" stroke-width="6" stroke-linecap="round"/></g>
 <g id="chart-house" stroke-linejoin="round">
 <path fill="#ae663b" d="M-30 0V-37L-7-58 30-35V-4L7 4Z"/><path fill="#fff4cd" d="M-29-4V-37L-9-58 10-34V0Z"/><path fill="#ebba77" d="M10 0V-33L30-42V-4Z"/>
 <path d="M-10-56L13-32 37-39 16-61Z" fill="currentColor"/><path d="M-35-34L-10-57 13-32" stroke="currentColor" stroke-width="8" fill="none"/>
 <path fill="#51666b" d="M-19-2V-23H-6V-1ZM0-22H6V-12H0ZM17-25L24-27V-16L17-14Z"/><circle cx="-10" cy="-36" r="6" fill="#a86a41"/><circle cx="-10" cy="-36" r="4" fill="#ffdd87"/></g>
 <g id="chart-tower">
 <path fill="#ffe7ad" d="M-20 0V-87H22V-4L0 4Z"/><path fill="#cf8455" d="M9-85H22V-4L9 2Z"/><path fill="#477084" d="M-26-83L-4-126 27-87 10-79Z"/><path fill="#284b5d" d="M-4-126L10-79 27-87Z"/>
 <path d="M-4-124V-147" stroke="#734c31" stroke-width="3"/><path d="M-4-147L19-140 -4-133Z" fill="#ed5341"/>
 <circle cx="-6" cy="-65" r="11" fill="#fff9dd" stroke="#a85830" stroke-width="3"/><path d="M-6-72V-65L0-63" fill="none" stroke="#405870" stroke-width="2"/>
 <path d="M-13-44v12M0-44v12M-13-22v12M0-22v12" stroke="#586978" stroke-width="6"/></g>
 <g id="chart-high"><path fill="#ffebbe" d="M-20 0V-100H20V0Z"/><path fill="currentColor" d="M6-100H20V0H6ZM-23-104H23V-96H-23Z"/><path fill="#fdf7dc" d="M-23-104L-5-110H17L23-104Z"/><path d="M-12-90V-8M-1-90V-8" stroke="#55959c" stroke-width="7" stroke-dasharray="9 6"/></g>
 <g id="chart-beacon"><path fill="#fff4d2" d="M-15 0L-9-73H9L15 0Z"/><path fill="#e75937" d="M-14-13L-12-29H12L14-13ZM-11-43L-10-57H10L11-43Z"/><path fill="#385c6c" d="M-16-65V-71H-11V-89H11V-71H16V-65ZM-5 0V-10H5V0Z"/><path fill="#ffd55a" d="M-7-85H6V-73H-7Z"/><path fill="#dd492f" d="M-16-88L0-103 16-88Z"/></g>
 <g id="chart-bird"><path d="M-14-5Q-4-7 0 2Q4-7 14-5" stroke="#fffdf4" stroke-width="3.4" stroke-linecap="round" fill="none"/></g>
 </defs></svg>`;
 const shore=`<use href="#chart-coast" y="17" fill="#278fa7" stroke="#78e0db" stroke-width="25"/>
 <use href="#chart-coast" y="13" stroke="#eaffee" stroke-width="10" fill="#ba7555"/>
 <use href="#chart-coast" y="8" fill="#dfa860"/><use href="#chart-coast" fill="#ffe6a3"/>
 <use href="#chart-coast" transform="translate(16 -1) scale(.92 .96)" fill="url(#chart-grass)"/>
 <path d="M50 213q9 6 21 5m235-1q15 0 22-5M75 227h17m173 7h13" stroke="#e4ffef" stroke-width="3" stroke-linecap="round"/>`;
 const mist=shore+`
 <path d="M88 145L131 57 153 85 185 30 247 139Z" fill="#548d82"/><path d="M185 30L190 138 247 139Z" fill="#416f70"/>
 <path d="M156 79L185 30 216 85 190 68 184 80 174 66Z" fill="#fff9df"/>
 <path d="M138 132Q104 152 152 170T167 232" stroke="#79e4ee" stroke-width="18" fill="none"/>
 <path d="M152 217V234M161 220V233" stroke="#e8fff1" stroke-width="4"/>
 ${grove([[88,149,1.25],[111,144,1.6],[143,138,1.15],[208,140],[247,137,1.6],[274,143,1.15],[299,164,.88]])}
 ${use('tower',222,153,.9)}
 <path fill="none" d="M82 177Q169 201 208 169L297 180M210 170L236 211" stroke="#ffedb1" stroke-width="13"/>
 <path d="M144 185L180 190" stroke="#a56834" stroke-width="20"/><path d="M144 185L180 190" stroke="#f3bc69" stroke-width="17" stroke-dasharray="5 2"/>
 <g color="#d95532">${use('house',173,159,1.25)}</g><g color="#377794">${use('house',103,175,.77)}</g>
 <g color="#e69a32">${use('house',260,172,.87)}</g>
 ${grove([[60,180,.73,'tree'],[79,193,.72],[112,204,.8,'tree'],[133,197,.55,'tree'],[213,205,.8],[262,204,.78,'tree'],[307,185,.9,'tree']])}
 <path d="M287 195L321 220" stroke="#8b563d" stroke-width="17"/><path d="M287 193L321 218" stroke="#ebac66" stroke-dasharray="5 2" stroke-width="16"/>
 ${use('bird',75,68,.8)}${use('bird',102,45,.55)}`;
 const bay=shore+`
 <path fill="#98b6b4" stroke="#f6db9e" stroke-width="5" d="M60 166L140 137 270 146 323 181 242 208 128 205Z"/>
 <path d="M65 167L275 179M143 205L191 147M249 203L209 152" stroke="#fff5bd" stroke-width="3" stroke-dasharray="8 5"/>
 <g color="#458398">${use('high',158,151,1.13)}${use('high',235,152,.86)}</g>
 <g color="#cf6946">${use('high',124,160,.78)}${use('high',188,169,.7)}</g>
 <path fill="#875144" d="M167 170Q202 131 205 15H209Q215 134 248 170H230Q208 128 185 170Z"/>
 <path fill="#f9c471" d="M207 71L198 130H217Z"/><path d="M185 131H230M194 96H220M202 52H212" stroke="#62464a" stroke-width="6"/>
 <g transform="translate(276 122)">
 <circle r="43" fill="none" stroke="#cc513b" stroke-width="5"/>
 ${Array.from({length:10},(_,i)=>'<g transform="rotate('+i*36+')"><path d="M0 0V-43" stroke="#fff1c1" stroke-width="2"/><circle cy="-43" r="7" fill="'+['#e65237','#ffcf45','#4889ae'][i%3]+'"/></g>').join('')}
 <path d="M-20 58L0 0 21 58" fill="none" stroke="#415f73" stroke-width="6"/><circle r="8" fill="#ffb338"/></g>
 ${grove([[58,183,.7],[76,178,.8,'tree'],[147,183,.8,'tree'],[234,192,.7,'tree'],[299,195,.72,'tree'],[319,183,.58]])}
 <g color="#327991">${use('house',167,198,.7)}</g><g color="#dc5838">${use('house',264,196,.68)}</g>
 ${use('beacon',99,194,.93)}${use('bird',253,32,.7)}${use('bird',280,47,.52)}`;
 const port=(key,name,caption,art,fn,id)=>button(
  '<svg viewBox="0 0 380 258" aria-hidden="true">'+art+'</svg>'+
  '<span class="chartLabel">'+(last===key?'<em>上次停靠</em>':'')+'<strong>'+name+'</strong><small>'+caption+'</small>'+icon('arrow')+'</span>',
  fn,'chartPort '+key+(last===key?' recent':''),'id="'+id+'" aria-label="进入'+name+'"');
 const haven=shore+grove([[65,151,1.4],[107,155,1.9],[153,141,1.6,'tree'],[258,148,1.8],[294,166,1.3,'tree'],[323,168]])+
 '<path d="M88 184Q207 141 226 221" fill="none" stroke="#ffefbe" stroke-width="15"/>'+
 '<g color="#428d83">'+use('house',124,174,.85)+'</g><g color="#ed7046">'+use('house',214,171,1.5)+'</g>'+
 '<path stroke="#995c38" stroke-width="9" d="M236 176v36m-9-33h26"/><rect x="244" y="179" width="16" height="23" rx="6" fill="#ffe978" stroke="#8a4d35" stroke-width="4"/>'+
 grove([[155,201,.85,'tree'],[276,198,.9,'tree']])+use('bird',141,42,.75);
 const resume={city:['星湾岛',city],home:['雾铃岛',home],warm:['暖灯岛',warm]}[last];
 return `<section class="seaChart" role="dialog" tabindex="-1" aria-label="海岛航线">${defs}
 <div class="chartCompass" aria-hidden="true">N</div>
 <h1>海岛航线</h1>
 <div class="chartWater">
 <svg class="chartRoute" viewBox="0 0 200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 103C96 104 80 8 200 20"/></svg>
 <svg class="chartBoat" viewBox="0 0 88 76" aria-hidden="true">
 <ellipse cx="45" cy="65" rx="39" ry="6" fill="#cef9ee"/>
 <path d="M15 32H50V53H15Z" fill="#fff3bf"/><path d="M10 34V27H55V34ZM21 27V11H31V27Z" fill="#dc5236"/>
 <path d="M21 41H46" stroke="#367088" stroke-width="7" stroke-dasharray="6 4"/>
 <path d="M58 47V8" stroke="#765441" stroke-width="3"/><path d="M58 8L80 14 58 20Z" fill="#ffd052"/>
 <path d="M5 49L83 43 68 64H17Z" fill="#234e68"/><path d="M12 58L75 55 68 64H17Z" fill="#f36343"/>
 <circle cx="53" cy="50" r="7" fill="none" stroke="#fff6cd" stroke-width="4"/></svg>
 ${port('home','雾铃岛','故事邮局',mist,home,'enterMist')}
 ${port('city','星湾岛','城市建设',bay,city,'sailCity')}
 ${port('warm','暖灯岛','市长之家',haven,warm,'sailWarm')}
 </div>
 <footer>${resume?button('继续上次旅行 · '+resume[0]+icon('arrow'),resume[1],'chartResume'):'轻点岛屿，开始旅行'}</footer>
 </section>`
};

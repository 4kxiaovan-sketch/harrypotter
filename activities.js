/* Mistbell Island • standalone activities. The host owns rewards, navigation and saves. */
(function () {
  'use strict';

  const svg = (box, body, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" aria-hidden="true" ${extra}>${body}</svg>`;
  const at = (x, y, s, content) => `<g transform="translate(${x} ${y}) scale(${s})">${content}</g>`;
  const ring = (count, content) => Array.from({length: count}, (_, i) => `<g transform="rotate(${i * 360/count})">${content}</g>`).join('');
  const shuffle = list => {
    const result = list.slice();
    for (let i = result.length - 1; i > 0; --i) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  };
  const soundIcon = svg('0 0 24 24', '<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M16 8q4 4 0 8m3-11q6 7 0 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>');
  const tick = svg('0 0 24 24', '<path d="m5 12 5 5 9-11" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>');
  const gleam = '<path d="M0-11Q1-1 9 0Q1 1 0 11Q-1 1-9 0Q-1-1 0-11" fill="#fffadb"/>';
  const envelope = '<rect x="-16" y="-11" width="32" height="22" rx="4" fill="#fff8da" stroke="#975b3a" stroke-width="2"/><path d="M-15-8 0 3 15-8" fill="#ffdfa0" stroke="#975b3a" stroke-width="2"/><circle r="4" cy="2" fill="#df7255"/>';
  const flower = `<g fill="#fffdee" stroke="#c69342" stroke-width="1.8">${ring(8, '<ellipse cy="-16" rx="8.8" ry="13"/>')}<circle r="12" fill="#ffc44b"/></g>`;
  const tree = '<ellipse cy="2" rx="28" ry="9" fill="#4e986d" opacity=".3"/><path d="M-4-25h8L6 2H-6z" fill="#8a6044"/><path d="M0-10C-36-4-39-35-24-48Q-16-83 5-77Q24-75 25-50C43-23 24-6 0-10" fill="#50a875" stroke="#388369" stroke-width="2.4"/><path d="M-24-31Q-35-42-21-54Q-12-87 9-73Q29-57 11-44Q6-28-9-35Q-21-22-24-31" fill="#82c875"/><path d="M-14-55q4-11 10-11M-4-47l4-6" stroke="#c4e592" stroke-width="5" stroke-linecap="round" fill="none"/>';
  const cloud = '<path d="M-39 0Q-51-11-29-15Q-24-35-6-30Q10-52 24-22Q39-20 39-10Q53-8 45 0Z" fill="#fffdee" opacity=".85"/>';
  const bird = '<path d="m15-6 16 5-16 7" fill="#ed9f43"/><path d="M-18 1-29-5Q-30 23-5 23Q19 25 19 0C20-18 1-23-7-11Z" fill="#5ca3bd" stroke="#336c7b" stroke-width="2.4"/><path d="M-23 7Q-12-5 0 5Q-5 20-23 7" fill="#a9e1e1"/><circle cx="9" cy="-4" r="2.6" fill="#383c3b"/>';
  const butterfly = '<g stroke="#8e5251" stroke-width="2.4"><path d="M0 0C-22-38-43-20-21 4C-33 24-5 30 0 7C5 30 33 24 21 4C43-20 22-38 0 0" fill="#f6958d"/><path d="M-7-19Q0-15 0 10M7-19Q0-15 0 10" fill="none" stroke-linecap="round"/></g><g fill="#ffe196"><circle cx="-17" cy="-7" r="6"/><circle cx="17" cy="-7" r="6"/><circle cx="12" cy="11" r="4"/><circle cx="-12" cy="11" r="4"/></g>';
  const face = '<g fill="#513d35"><circle cx="-10" cy="5" r="2.6"/><circle cx="10" cy="5" r="2.6"/><path d="M-3 9Q0 7 3 9Q0 16-3 9"/></g><path d="M-17 10h2m30 0h2" stroke="#f09e89" stroke-width="5" stroke-linecap="round"/>';
  const animals = [
    ['flower','花朵','#fff0b8',flower],
    ['bird','小鸟','#dcf5ed',at(0,-3,1,bird)],
    ['butterfly','蝴蝶','#ffeadb',butterfly],
    ['rabbit','兔子','#fae0ec','<path d="M-18-8C-37-44-7-47-6-13H6C7-47 37-44 18-8C48 29-48 29-18-8Z" fill="#fffcf0" stroke="#946559" stroke-width="2.5"/><path d="m-16-26 4 11m28-11-4 11" stroke="#f9b1b0" stroke-width="5" stroke-linecap="round"/>'+face],
    ['fox','狐狸','#ffefd9','<path d="M-26 3-25-23-10-14Q0-18 10-14L25-23 26 3Q0 38-26 3" fill="#ef9252" stroke="#a95d36" stroke-linejoin="round" stroke-width="2.5"/><path d="M-25 4Q-10 0 0 12Q10 0 25 4Q0 35-25 4" fill="#fff7d9"/>'+face],
    ['leaf','树叶','#e4f3c9','<path d="M-20 18Q-33-22 24-25Q31 27-20 18" fill="#79c773" stroke="#358466" stroke-width="3"/><path d="M-25 25 14-15M-10 10V-6M0 0h13" fill="none" stroke="#358466" stroke-width="3" stroke-linecap="round"/>']
  ];

  window.playActivity = function (root, id, api) {
    const stage = document.createElement('div');
    stage.className = 'fga';
    stage.tabIndex = -1;
    stage.innerHTML = '<div class="fga-bar"><span class="fga-goal"></span><span class="fga-score"></span></div><div class="fga-board"></div><div class="fga-info" role="status" aria-live="polite"></div><div class="fga-controls"></div>';
    root.replaceChildren(stage);
    const $ = selector => stage.querySelector(selector);
    const board = $('.fga-board'), controls = $('.fga-controls');
    const ac = new AbortController();
    const on = (el, name, fn, options = {}) => el.addEventListener(name, fn, {...options, signal: ac.signal});
    const score = text => { $('.fga-score').textContent = text; };
    const goal = text => { $('.fga-goal').textContent = text; };
    const info = html => { $('.fga-info').innerHTML = html; };
    const voice = (word, label = word) => `<button type="button" class="fga-voice" data-say="${word}" aria-label="听发音 ${word}">${soundIcon}${label}</button>`;
    const action = (name, title) => `<button type="button" class="fga-action" data-fga="${name}">${title}</button>`;
    const speak = text => api.speak(text);
    const sfx = type => api.sfx(type);
    let active = true, done = false, frame = 0, timer = 0;
    const win = (receipt, message) => {
      if (!active || done) return;
      done = true;
      cancelAnimationFrame(frame);
      stage.classList.add('fga-won');
      score('完成');
      controls.replaceChildren();
      info(`<span class="fga-complete">${tick}${message}</span>`);
      sfx('win');
      timer = setTimeout(() => { if (active) api.finish(receipt); }, 500);
    };
    on(stage, 'click', e => {
      const b = e.target.closest('[data-say]');
      if (b && !done) speak(b.dataset.say);
    });

    function pairs() {
      goal('拆开巧克力盒，找出相同的画片');
      score('0 / 3');
      const frog = '<path d="M-49 8C-52-11-44-21-37-24C-38-55-1-54 0-31C2-54 39-55 37-24Q59 1 44 16C29 35-39 35-49 8Z" fill="#91cf79" stroke="#276b58" stroke-width="4"/><ellipse cy="13" rx="32" ry="14" fill="#d6e990"/><circle cx="-20" cy="-29" r="11" fill="#fff9de"/><circle cx="20" cy="-29" r="11" fill="#fff9de"/><g fill="#3e4738"><circle cx="-18" cy="-28" r="5"/><circle cx="18" cy="-28" r="5"/></g><path d="M-13-7Q0 5 13-7" fill="none" stroke="#34564a" stroke-width="4" stroke-linecap="round"/><path d="M-35-6h5m60 0h5" stroke="#f5977d" stroke-width="7" stroke-linecap="round"/>';
      board.innerHTML = `<button type="button" class="fga-box" data-fga="open" aria-label="打开巧克力盒">${svg('0 0 480 230',`
        <ellipse cx="240" cy="208" rx="122" ry="12" fill="#367c65" opacity=".17"/>
        <g class="fga-float">
        <rect x="120" y="45" width="240" height="156" rx="25" fill="#784736" stroke="#784736" stroke-width="5"/>
        <rect x="120" y="31" width="240" height="155" rx="25" fill="#369477" stroke="#634332" stroke-width="4"/>
        <rect x="130" y="41" width="220" height="135" rx="18" stroke="#f6c666" stroke-width="3" fill="none" stroke-dasharray="5 4"/>
        <path d="M228 31h24v155h-24zM120 92h240v25H120z" fill="#f7b841"/>
        <path d="M240 38C157 67 171-19 240 33C308-19 323 67 240 38" fill="#ffc554" stroke="#995b30" stroke-width="3"/>
        <circle cx="240" cy="33" r="12" fill="#f89553" stroke="#995b30" stroke-width="3"/>
        <circle cx="240" cy="108" r="59" fill="#fff7cd" stroke="#914f35" stroke-width="3"/>
        ${at(240,115,.96,frog)}${at(159,69,.7,gleam)}${at(320,151,.7,gleam)}
        ${at(174,145,.42,flower)}${at(312,71,.37,flower)}
        </g>
        ${at(79,104,1.6,gleam)}${at(402,131,1.2,gleam)}${at(386,81,.7,gleam)}
        ${at(73,169,.58,butterfly)}${at(415,54,.45,butterfly)}
      `)}<span>拆开糖盒</span></button>`;
      info(`每盒都有六张 ${voice('card')} 画片，猜猜这次会遇见谁？`);
      let selected = null, total = 0, drag = null, skipClick = false;
      function open() {
        sfx('tap');
        const choices = shuffle(animals).slice(0, 3);
        const deck = shuffle(choices.concat(choices));
        goal('把相同的两张画片配成一对');
        board.innerHTML = `<div class="fga-cards">${deck.map(([key, label, color, art], i) => `
          <button type="button" class="fga-card" data-card="${key}" aria-label="第${i+1}张，${label} ${key}" aria-pressed="false" style="--fga-paper:${color}">
          ${svg('-40 -40 80 80', art)}<span>${key}</span><b>${tick}</b></button>`).join('')}</div>`;
        info('点两张相同的画片，或把一张拖到另一张上。');
        $('.fga-card').focus({preventScroll:true});
      }
      function pick(card) {
        if (!card || card.disabled || done) return;
        const key = card.dataset.card;
        const name = animals.find(item => item[0] === key)[1];
        if (selected === card) {
          card.setAttribute('aria-pressed', 'false');
          selected = null;
          info('换一张喜欢的画片吧！');
          return;
        }
        if (!selected) {
          selected = card;
          selected.setAttribute('aria-pressed', 'true');
          speak(key);
          info(`找到另一张 ${voice(key)} ${name}。`);
          return;
        }
        if (selected.dataset.card !== key) {
          sfx('bad');
          info(`这是${name}，再找找和亮框里一样的 ${voice(selected.dataset.card)}。`);
          return;
        }
        for (const match of [card, selected]) {
          match.setAttribute('aria-pressed', 'false');
          match.disabled = true;
        }
        selected = null;
        total++;
        score(`${total} / 3`);
        if (total === 3) {
          win('集齐了三对小岛画片，把它们贴进了收藏册。', '三对画片都找到了！');
        } else {
          sfx('good');
          info(`${voice(key)} ${name}配对成功，还差 ${3-total} 对。`);
        }
      }
      on(board, 'click', e => {
        if (done) return;
        if (e.target.closest('[data-fga="open"]')) return open();
        if (skipClick && e.detail !== 0) { skipClick = false; return; }
        pick(e.target.closest('[data-card]'));
      });
      on(board, 'pointerdown', e => {
        if (!e.isPrimary || e.button !== 0 || done) return;
        skipClick = false;
        const card = e.target.closest('[data-card]');
        if (!card || card.disabled) return;
        drag = {card, x: e.clientX, y:e.clientY, id:e.pointerId, moving:false};
        card.setPointerCapture(e.pointerId);
      });
      on(board, 'pointermove', e => {
        if (!drag || e.pointerId !== drag.id) return;
        const dx = e.clientX-drag.x, dy = e.clientY-drag.y;
        if (!drag.moving && Math.hypot(dx, dy) < 7) return;
        if (!drag.moving) {
          if (selected !== drag.card) {
            if (selected) selected.setAttribute('aria-pressed', 'false');
            selected = null;
            pick(drag.card);
          }
          drag.moving = true;
          drag.card.classList.add('fga-moving');
        }
        drag.card.style.transform = `translate(${dx}px,${dy}px) rotate(-5deg) scale(.94)`;
      });
      function endDrag(e) {
        if (!drag || drag.id !== e.pointerId) return;
        const {card,moving} = drag;
        drag = null;
        if (!moving) return;
        skipClick = true;
        const target = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-card]');
        card.style.removeProperty('transform');
        card.classList.remove('fga-moving');
        if (e.type === 'pointerup' && target !== card && board.contains(target)) pick(target);
      }
      on(board, 'pointerup', endDrag);
      on(board, 'pointercancel', endDrag);
      on(board, 'lostpointercapture', endDrag);
    }

    const grass = Array.from({length:55}, (_,i) => at((i*83)%555, (i*57)%266+12, .5+(i%4)*.12, '<path d="M-5-5 0 0 4-8" fill="none" stroke="#6eaf62" stroke-width="3" stroke-linecap="round"/>')).join('');
    function garden() {
      let step = 0;
      const x = shuffle([205,268,340])[0];
      const spot = (key,label,cx,cy,width,height) => `<button type="button" data-spot="${key}" aria-label="${label}" style="left:${cx/5.6}%;top:${cy/3}%;width:${width/5.6}%;height:${height/3}%"></button>`;
      const key = '<g fill="#ffd94d" stroke="#9b581f" stroke-width="3" transform="rotate(-25)"><path d="M-9-3H20V7H14V3H9V7H3V3H-9Z"/><circle cx="-13" r="9"/><circle cx="-13" r="3" fill="#fff6c3" stroke="none"/></g>';
      const pot = `<path d="M-21-32H21L15 0H-15Z" fill="#cc6a4d"/><rect x="-25" y="-38" width="50" height="11" rx="4" fill="#f29b6c"/>${at(0,-53,.55,flower)}${at(-15,-45,.41,flower)}${at(16,-45,.35,flower)}`;
      goal('先看看花园长椅上的便条');
      score('找线索');
      board.innerHTML = svg('0 0 560 300', `
        <rect width="560" height="300" fill="#b7e5e4"/>${at(125,42,.8,cloud)}${at(360,58,1.1,cloud)}
        <path fill="#95cf88" d="M0 111Q55 22 227 110Q346 15 560 94V300H0"/>
        <path fill="#b9de88" d="M0 118H560V300H0z"/>${grass}
        <path d="M0 114H560" stroke="#f5d69a" stroke-width="15"/>
        ${Array.from({length:22},(_,i)=>at(26*i,131,1,'<path d="M-8 0V-41L0-49 8-41V0" fill="#fff1c9" stroke="#cda473" stroke-width="1.5"/>')).join('')}
        ${at(478,149,1.9,tree)}${at(548,160,1.5,tree)}${at(143,148,1.3,tree)}
        <path d="M-10 290Q-2 248 88 240L204 300H-10" fill="#ebd294"/>
        <g stroke="#905737" stroke-width="3" stroke-linejoin="round">
        <rect x="22" y="115" width="98" height="109" rx="5" fill="#ffe3a7"/>
        <path d="M10 119 70 62 132 119 123 129 70 85 18 130Z" fill="#e77756"/>
        <rect x="44" y="146" width="54" height="78" rx="13" fill="#67bdaa"/>
        <circle cx="84" cy="189" r="4" fill="#ffd760"/>
        <circle cx="71" cy="121" r="13" fill="#fffad4"/>
        <path d="M58 121H84M71 108V134" stroke-width="2"/></g>
        <ellipse cx="274" cy="233" rx="134" ry="19" fill="#76aa64" opacity=".55"/>
        <path d="M177 123V232M374 123V232M158 182V238M393 182V238" stroke="#437360" stroke-width="12" stroke-linecap="round"/>
        <g fill="#e49c5e" stroke="#985935" stroke-width="3">
        <rect x="155" y="116" width="240" height="26" rx="7"/>
        <rect x="155" y="147" width="240" height="26" rx="6"/>
        <path d="M159 176H392L407 192V205H143V192Z"/>
        <path d="M144 192H406" fill="none"/></g>
        <g fill="#9a5a3a"><circle cx="175" cy="129" r="3"/><circle cx="375" cy="129" r="3"/></g>
        ${at(362,101,.66,bird)}${at(465,235,1.2,pot)}${at(526,245,.8,pot)}${at(419,152,.8,butterfly)}
        ${at(122,258,.32,flower)}${at(425,272,.36,flower)}${at(30,263,.25,flower)}
        <g class="fga-paper">${at(242,150,1.55,envelope)}</g>
        <g class="fga-key">${at(x,235,1.04,key)}${at(x+26,220,.75,gleam)}</g>
        <g transform="translate(291 164)"><circle r="19" fill="#f9f4d2" stroke="#428671" stroke-width="3"/><path d="M-16-1Q-6-4-1 3Q8 6 16-3A16 16 0 1 1-16-1" fill="#ee776b"/><circle cx="-7" cy="-7" r="5" fill="white"/></g>
      `,'class="fga-scene"')+
      spot('paper','读便条',242,150,84,74)+spot('key','长椅下的金色小物',x,236,86,60)+spot('house','花匠的小屋',69,157,105,144)+spot('bird','蓝色小鸟',360,97,73,67)+spot('pot','一盆花',470,201,88,85)+spot('bug','蝴蝶',419,144,57,56);
      function mark(name) {
        board.querySelectorAll('button').forEach(el => el.classList.toggle('fga-here',el.dataset.spot === name));
      }
      mark('paper');
      info('记忆球变红了！花匠好像落下了什么……');
      controls.innerHTML = action('paper','打开便条');
      function choose(name) {
        if (done) return;
        if (name === 'paper' && step === 0) {
          step = 1; score('找物品'); goal('帮花匠找出便条里的东西');
          mark(null);
          speak('The key is under the bench.');
          controls.innerHTML = action('help','看中文提示');
          info(`便条上写着 ${voice('The key is under the bench.', 'The key is under the bench.')}`);
        } else if (name === 'key' && step === 1) {
          step = 2; score('送还'); goal('把钥匙送到左边的花匠小屋');
          $('.fga-key').style.display = 'none';
          mark('house'); sfx('good');
          info(`找到 ${voice('key')} 钥匙了！点一下花匠小屋的门。`);
          controls.innerHTML = action('house','送回小屋');
        } else if (name === 'house' && step === 2) {
          mark(null);
          win('在长椅下找到了金钥匙，花匠终于能回家了。','咔嗒！钥匙送回来了。');
        } else if (name === 'help') {
          info(`${voice('key')} 钥匙在 ${voice('under the bench')} 长椅下面。`);
        } else {
          sfx('tap');
          const clues = {
            bird:`${voice('bird')} 小鸟唱起了花匠最爱的歌！`,
            pot:`${voice('flower')} 花盆里藏了一颗会打嗝的种子！`,
            bug:`${voice('butterfly')} 蝴蝶绕着你的指尖跳了一支舞。`
          };
          info(clues[name] || ['先打开长椅上的便条吧。',voice('The key is under the bench.'),'花匠在左边的小屋等你。'][step]);
          if (step === 1) controls.innerHTML = action('paper','再读便条')+action('help','看中文提示');
        }
      }
      on(stage,'click',e=>{
        const b = e.target.closest('[data-spot],[data-fga]');
        if (b) choose(b.dataset.spot || b.dataset.fga);
      });
    }

    function flight() {
      const targets = [
        {x:113,y:103,word:'windmill',cn:'风车'},
        {x:465,y:210,word:'mailbox',cn:'邮筒'}
      ];
      const plane = `<path d="M-8 1Q-35 3-36-16L-14-10M8 1Q35 3 36-16L14-10" fill="#fffbea" stroke="#9a6547" stroke-width="2"/>${envelope}`;
      const flag = '<path d="M0 0V-36" stroke="#915638" stroke-width="4"/><path d="M0-36 26-29 0-21" fill="#ed6f4d"/>';
      board.innerHTML = svg('0 0 560 300',`
        <rect width="560" height="300" fill="#bce193"/>${grass}
        <path d="M257-40C145 130 480 53 337 184S270 272 243 344" stroke="#ead392" stroke-width="76" fill="none"/>
        <path d="M257-40C145 130 480 53 337 184S270 272 243 344" stroke="#79cdd3" stroke-width="57" fill="none"/>
        <path d="M243 33h17m53 63h21m-60 144h15m11-28h20" stroke="#defff7" stroke-linecap="round" stroke-width="4"/>
        <path d="M-20 270Q99 211 113 106Q232 130 300 166T475 211L586 179" fill="none" stroke="#f2dc9f" stroke-width="27"/>
        <g transform="translate(338 180) rotate(21)"><rect x="-50" y="-20" width="100" height="40" rx="5" fill="#cd8c57" stroke="#975e39" stroke-width="3"/><path d="M-34-19V19M-17-19V19M0-19V19M17-19V19M34-19V19" stroke="#975e39" stroke-width="2"/></g>
        ${[[14,105,1],[43,96,.8],[183,61,.95],[424,80,.8],[460,85,1.1],[518,104,1.3],[546,120,.8],[44,214,.8],[19,226,1.1],[143,275,.75],[195,283,1.2],[394,306,.86],[532,290,1.1]].map(t=>at(...t,tree)).join('')}
        ${at(171,192,.4,flower)}${at(188,200,.25,flower)}${at(468,273,.4,flower)}${at(420,115,.33,flower)}
        ${at(241,65,.42,bird)}${at(54,142,.5,butterfly)}
        <ellipse cx="113" cy="137" rx="52" ry="11" fill="#699557" opacity=".5"/>
        <path d="M80 134 93 78H133L146 134Z" fill="#fff0c6" stroke="#915b44" stroke-width="3"/>
        <path d="M76 81 113 46 150 81Z" fill="#de7458" stroke="#915b44" stroke-width="3"/>
        <path d="M103 134V117Q113 104 123 117V134" fill="#569686"/>
        <g transform="translate(113 83)"><g class="fga-spin">${ring(4,'<path d="M0 0V-49H14V-17Z" fill="#ffdb91" stroke="#966246" stroke-width="2.6"/>')}</g><circle r="8" fill="#dc7049" stroke="#915b44" stroke-width="3"/></g>
        <ellipse cx="465" cy="234" rx="39" ry="10" fill="#619456" opacity=".45"/>
        ${at(488,190,1.1,flag)}${at(62,100,.93,flag)}
        <rect x="460" y="196" width="11" height="43" fill="#945938"/>
        <rect x="438" y="169" rx="12" width="54" height="48" fill="#e26c4c" stroke="#934c38" stroke-width="3"/>
        <rect x="445" y="178" rx="3" width="40" height="7" fill="#633f33"/>${at(465,200,.73,envelope)}
        <g class="fga-destination"><circle r="52" fill="none" stroke="#fffddd" stroke-width="5" stroke-dasharray="9 5"/><path d="M-10-64 0-51 10-64" stroke="#925b2d" stroke-width="3" fill="#ffce41"/></g>
        <polyline class="fga-route" fill="none" stroke="#276f60" stroke-dasharray="4 8" stroke-linecap="round" stroke-width="4"/>
        <g class="fga-pilot"><ellipse cy="20" rx="20" ry="5" fill="#265845" opacity=".25"/>${plane}</g>
      `,'class="fga-scene fga-air"');
      const map = $('.fga-air'), pilot = $('.fga-pilot'), line = $('.fga-route');
      let pos = {x:209,y:186}, route = [], index = 0, draw = null, last = 0, held = null;
      const dirs = {ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1],ArrowRight:[1,0]};
      controls.innerHTML = Object.keys(dirs).map((key,i)=>`<button type="button" class="fga-dir" data-dir="${key}" aria-label="向${'左上下右'[i]}飞">${svg('0 0 24 24',`<path transform="rotate(${[180,-90,90,0][i]} 12 12)" d="M4 12H19M13 5L20 12L13 19" stroke="currentColor" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`)}</button>`).join('');
      function announce() {
        const t = targets[index];
        score(index+' / 2'); goal('投递到'+t.cn+'，点地图或画出航线');
        info(`第 ${index+1} 站　${voice(t.word)} ${t.cn} · 也可以用方向键飞行`);
        $('.fga-destination').setAttribute('transform',`translate(${t.x} ${t.y})`);
      }
      function paint() {
        pilot.setAttribute('transform',`translate(${pos.x} ${pos.y})`);
        line.setAttribute('points',[pos,...route].map(p=>p.x+','+p.y).join(' '));
      }
      const clamp = (x,y) => ({x:Math.max(20,Math.min(x,540)), y:Math.max(17,Math.min(y,279))});
      const dist = (a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
      function fly(time) {
        frame = 0;
        if (done || !active) return;
        let budget = Math.min((time-last)/1000, .045)*235;
        last = time;
        if (held) {
          const [dx,dy] = dirs[held];
          pos = clamp(pos.x+dx*budget,pos.y+dy*budget);
        } else while (budget>0 && route.length) {
          const p = route[0], d = dist(p,pos);
          if (d <= budget) { pos = route.shift(); budget -= d; }
          else { pos = {x:pos.x+(p.x-pos.x)*budget/d,y:pos.y+(p.y-pos.y)*budget/d}; budget=0; }
        }
        paint();
        if (dist(pos,targets[index]) <= 44) {
          index++;
          if (index === targets.length) {
            $('.fga-destination').style.visibility = 'hidden';
            route=[]; paint();
            return win('沿着自选航线，给风车和红邮筒各送了一封信。','两封信都安全送到了！');
          }
          sfx('good'); announce(); speak(targets[index].word);
        }
        if (route.length || held) frame=requestAnimationFrame(fly);
      }
      function start() {
        if (!frame && !done) { last=performance.now(); frame=requestAnimationFrame(fly); }
      }
      function point(e,force) {
        const rect=map.getBoundingClientRect();
        const p=clamp((e.clientX-rect.left)*560/rect.width,(e.clientY-rect.top)*300/rect.height);
        if (force || dist(p,route[route.length-1] || pos)>8) {
          route.push(p); start();
        }
      }
      on(map,'pointerdown',e=>{
        if (done || !e.isPrimary || e.button !== 0) return;
        stage.focus({preventScroll:true});
        draw=e.pointerId; map.setPointerCapture(draw);
        held=null; route=[]; point(e,true);
      });
      on(map,'pointermove',e=>{ if (draw===e.pointerId && !done) point(e,false); });
      on(map,'lostpointercapture',()=>{draw=null;});
      function steer(key) {
        if (done) return;
        const [dx,dy]=dirs[key];
        held=null; draw=null;
        const p=route.length===1?route[0]:pos;
        route=[clamp(p.x+dx*30,p.y+dy*30)];
        start();
      }
      on(controls,'click',e=>{const b=e.target.closest('[data-dir]'); if (b) steer(b.dataset.dir);});
      on(window,'keydown',e=>{
        if (!active || done || !dirs[e.key] || e.ctrlKey || e.altKey || e.metaKey) return;
        e.preventDefault(); e.stopPropagation();
        if (!e.repeat) steer(e.key);
        else { held=e.key; route=[]; start(); }
      },{capture:true});
      on(window,'keyup',e=>{if (held===e.key) held=null;});
      on(window,'blur',()=>{held=null;draw=null;});
      announce(); paint();
    }
    if (id === 'M1') pairs();
    else if (id === 'M3') garden();
    else if (id === 'M4') flight();
    return function cleanup() {
      active=false; ac.abort(); clearTimeout(timer); cancelAnimationFrame(frame); stage.remove();
    };
  };
})();

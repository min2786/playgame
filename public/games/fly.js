/* 최씨네 게임장 · 씽씽날아라 (세로 스크롤 비행기 슈팅, 10 스테이지) */
(() => {
const CSS = `
.fl{position:absolute;inset:0;overflow:hidden;background:#0b1430;font-family:Jua,sans-serif;color:#fff;user-select:none;-webkit-user-select:none}
.fl canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}
.fl .num{font-family:"Press Start 2P",monospace;color:#fff;font-size:15px;line-height:1;text-shadow:2px 0 #142060,-2px 0 #142060,0 2px #142060,0 -2px #142060,2px 2px #142060,-2px 2px #142060,2px -2px #142060,-2px -2px #142060,0 4px 0 rgba(0,0,0,.35);white-space:nowrap}
.fl .hud{position:absolute;display:flex;align-items:center;gap:6px;padding:8px 10px;pointer-events:none;z-index:2}
.fl .hud.top{top:0}.fl .hud.bot{align-items:flex-end}
.fl .hud img{display:block;image-rendering:auto}
.fl .sp{flex:1}
.fl .p1{height:20px}
.fl .lives{display:flex;align-items:center;gap:2px}.fl .lives img{height:22px}.fl .lives img.x{height:12px}
.fl .pauseB{pointer-events:auto;border:0;background:none;padding:0;cursor:pointer;margin-left:6px}.fl .pauseB img{height:34px}
.fl .stagebar{position:absolute;z-index:2;font-size:14px;color:#e8eeff;text-shadow:0 2px 0 rgba(0,0,0,.45);pointer-events:none;white-space:nowrap}
.fl .gauge{display:flex;align-items:center;gap:6px;background:rgba(10,16,48,.45);border-radius:10px;padding:4px 8px}
.fl .gauge img{height:26px}
.fl .gauge .lv{font-size:11px}
.fl .bar{display:block;width:84px;height:12px;border:2px solid #d9e2f2;border-radius:4px;background:#141a3c;box-shadow:0 2px 0 rgba(0,0,0,.35);overflow:hidden}
.fl .bar i{display:block;height:100%;background:repeating-linear-gradient(90deg,#3fe36a 0 5px,#1f9e45 5px 7px);transition:width .25s}
.fl .bombB{pointer-events:auto;border:0;background:rgba(10,16,48,.45);border-radius:16px;padding:6px 12px 6px 8px;display:flex;align-items:center;gap:6px;cursor:pointer;min-height:56px;min-width:84px;touch-action:none}
.fl .bombB img{height:40px}
.fl .bombB .num{font-size:18px}
.fl .bombB:active{transform:translateY(2px)}
.fl .bombB:disabled{filter:grayscale(1) brightness(.75)}
.fl .big{position:absolute;left:0;right:0;top:36%;text-align:center;font-size:clamp(34px,9vw,58px);text-shadow:0 4px 0 rgba(0,0,0,.45);pointer-events:none;z-index:2;line-height:1.15}
.fl .big small{display:block;font-size:clamp(17px,4.4vw,24px)}
.fl .big.warn{color:#ff5a5a;animation:flwarn .35s steps(1) 6}
@keyframes flwarn{50%{opacity:.2}}
.fl .menu{position:absolute;inset:0;z-index:3;display:grid;place-items:center;padding:14px;overflow-y:auto;background:rgba(6,12,36,.55)}
.fl .menu[hidden]{display:none}
.fl .card{background:#fff;color:#1d2340;border-radius:24px;padding:18px;max-width:440px;width:100%;text-align:center;box-shadow:0 10px 0 rgba(5,10,40,.4)}
.fl .card h3{margin:2px 0 4px;font-weight:400;font-size:clamp(30px,8vw,42px);line-height:1.05}
.fl .card p{margin:0 0 10px;font-size:15px;line-height:1.5}
.fl .hero{position:relative;height:118px;border-radius:16px;overflow:hidden;background:#3f96e0 center/cover}
.fl .hero img{position:absolute;filter:drop-shadow(8px 12px 0 rgba(10,20,48,.3))}
.fl .hero .me{left:50%;bottom:6px;width:76px;transform:translateX(-50%)}
.fl .hero .e1{left:12%;top:8px;width:44px}.fl .hero .e2{right:12%;top:18px;width:40px}.fl .hero .bs{right:-10px;top:-24px;width:120px;opacity:.9}
.fl .lab{font-size:14px;color:#5b6aa8;margin:10px 0 6px;text-align:left}
.fl .planes{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.fl .planes button{border:3px solid transparent;border-radius:14px;background:#eef4ff;padding:4px 2px;font:inherit;font-size:12px;color:#1d2340;cursor:pointer;display:grid;justify-items:center;gap:2px;line-height:1.15}
.fl .planes button[aria-pressed=true]{border-color:#2f8fdc;background:#dcecff}
.fl .planes img{width:100%;max-width:56px;aspect-ratio:1;object-fit:contain}
.fl .st{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin:0 0 12px}
.fl .st button{border:0;border-radius:12px;min-height:54px;font:inherit;font-size:12px;line-height:1.15;color:#fff;background:#2f8fdc center/cover;box-shadow:0 4px 0 #1b5f9e;cursor:pointer;padding:3px 2px;text-shadow:0 1px 2px rgba(0,0,0,.7);position:relative;overflow:hidden}
.fl .st button b{display:block;font-weight:400;font-size:19px}
.fl .st button:disabled{filter:grayscale(1) brightness(.6);cursor:default;box-shadow:0 4px 0 #8d91a0}
.fl .st button.cur{outline:4px solid #ffd447;outline-offset:2px}
.fl .acts{display:grid;gap:10px}
.fl .go{border:0;border-radius:16px;min-height:56px;font:inherit;font-size:22px;background:#EF4135;color:#fff;box-shadow:0 5px 0 #B42419;cursor:pointer}
.fl .ghost{border:0;border-radius:16px;min-height:48px;font:inherit;font-size:18px;background:#EEF1FF;color:#1d2a7a;box-shadow:0 4px 0 #c3cbf2;cursor:pointer}
.fl .tips{font-size:13px;color:#5b6aa8;margin:8px 0 0}
`;
const GW = 360, GH = 640, BGV = 30;
const ATLAS = {"boss7":[0,0,94,185,150],"bld6":[96,0,89,156,46],"boss6":[187,0,49,155,96],"boss1":[238,0,120,154,240],"bld2":[360,0,88,150,46],"boss3":[450,0,101,146,180],"def5":[553,0,119,146,56],"boss4":[674,0,78,145,160],"bld4":[754,0,88,141,48],"bld3":[844,0,113,138,62],"bld1":[959,0,108,134,64],"bld5":[1069,0,107,127,60],"mid6":[1178,0,83,126,92],"boss5":[1263,0,40,126,96],"boss2":[1305,0,170,123,280],"mid4":[1477,0,93,122,92],"mid8":[1572,0,86,122,92],"mid5":[1660,0,85,121,92],"def4":[1747,0,118,121,62],"mid2":[1867,0,79,118,92],"xc2":[1948,0,93,111,76],"sc_pines":[0,187,136,110,80],"pl5":[138,187,111,108,58],"pl3":[251,187,107,107,58],"car5":[360,187,61,107,34],"def3":[423,187,100,105,56],"pl4":[525,187,85,104,58],"mid1":[612,187,98,104,92],"pl2":[712,187,108,103,58],"sb1":[822,187,64,103,52],"pl1":[888,187,106,102,58],"mid7":[996,187,86,101,92],"car1":[1084,187,68,98,34],"car4":[1154,187,64,97,34],"car2":[1220,187,69,95,34],"sa3":[1291,187,86,95,62],"mid3":[1379,187,82,94,92],"car3":[1463,187,73,94,34],"ally1":[1538,187,87,93,38],"xa4":[1627,187,87,93,60],"ally4":[1716,187,76,92,38],"ally5":[1794,187,77,92,38],"ally3":[1873,187,73,91,38],"xc1":[1948,187,79,91,64],"ally2":[0,299,72,90,38],"def2":[74,299,100,89,56],"en9":[176,299,80,88,48],"sa2":[258,299,62,88,50],"en7":[322,299,77,87,44],"en5":[401,299,74,86,44],"en6":[477,299,76,86,44],"en1":[555,299,76,85,44],"en2":[633,299,74,85,44],"en3":[709,299,76,85,44],"en4":[787,299,74,85,44],"sa1":[863,299,59,85,50],"sb2":[924,299,43,85,46],"en8":[969,299,79,84,44],"en10":[1050,299,72,84,44],"sc_tree":[1124,299,76,83,44],"sb3":[1202,299,44,81,36],"xa3":[1248,299,73,79,46],"xb1":[1323,299,55,78,44],"def1":[1380,299,100,74,56],"xa2":[1482,299,61,70,34],"xb0":[1545,299,68,69,46],"b_green":[1615,299,22,67,9],"md4":[1639,299,60,53,26],"ui_pause":[1701,299,65,52,40],"ms1":[1768,299,18,49,7],"ui_gicon":[1788,299,30,48,30],"ui_life":[1820,299,52,46,30],"sc_barrels":[1874,299,100,46,40],"sc_rocks":[0,391,71,43,40],"md3":[73,391,54,42,26],"md5":[129,391,42,42,26],"md2":[173,391,65,41,26],"md1":[240,391,38,40,26],"eb_y":[280,391,20,40,9],"eb_r":[302,391,18,39,9],"i_shield":[322,391,31,37,24],"i_P":[355,391,35,36,26],"i_up":[392,391,28,36,24],"i_heart":[422,391,34,36,24],"eb_b":[458,391,22,36,9],"i_B":[482,391,32,34,26],"i_star":[516,391,32,34,24],"i_gem":[550,391,34,34,24],"i_med":[586,391,41,34,26],"sc_sand":[629,391,87,33,44],"ui_bomb":[718,391,23,31,30],"ui_1p":[743,391,50,29,40],"xa1":[795,391,25,24,16],"ui_x":[822,391,22,24,14]};
const PLANES = [['pl1', '은빛 별'], ['pl2', '올리브'], ['pl3', '빨간 날개'], ['pl4', '그림자'], ['pl5', '줄무늬']];
const STAGES = [
  { n: '구름 바다', bg: '01-clouds', ground: 0, en: ['en1', 'en2', 'en3'], mids: ['mid1', 'mid2'], boss: 'boss1', fog: 1 },
  { n: '푸른 바다', bg: '02-ocean', ground: 0, en: ['en4', 'en5', 'en1'], mids: ['mid3', 'mid4'], boss: 'boss7' },
  { n: '산호섬', bg: '03-island', ground: 1, en: ['en2', 'en6', 'en3'], mids: ['mid5', 'mid1'], boss: 'boss2' },
  { n: '깊은 숲', bg: '04-forest', ground: 1, en: ['en4', 'en7', 'en5'], mids: ['mid2', 'mid6'], boss: 'boss3' },
  { n: '눈 덮인 산', bg: '05-mountain', ground: 1, en: ['en3', 'en8', 'en9'], mids: ['mid7', 'mid3'], boss: 'boss4', fog: 1 },
  { n: '모래 사막', bg: '06-desert', ground: 1, en: ['en10', 'en6', 'en1'], mids: ['mid4', 'mid8'], boss: 'boss6' },
  { n: '폐허 도시', bg: '07-city', ground: 1, en: ['en7', 'en9', 'en2'], mids: ['mid5', 'mid6'], boss: 'boss5' },
  { n: '적 비행장', bg: '08-base', ground: 1, en: ['en8', 'en5', 'en10'], mids: ['mid1', 'mid7'], boss: 'boss2' },
  { n: '얼음 계곡', bg: '09-snow', ground: 1, en: ['en9', 'en4', 'en6'], mids: ['mid8', 'mid2'], boss: 'boss3' },
  { n: '하늘 요새', bg: '10-sky', ground: 0, en: ['en9', 'en7', 'en8'], mids: ['mid6', 'mid8'], boss: 'boss7', big: 1.2, fog: 1 }
];
const PHASES = ['battle', 'mid', 'battle', 'mid', 'battle', 'boss'];
const ITEM = { P: 'i_P', B: 'i_B', H: 'i_heart', S: 'i_shield', U: 'i_up', G: 'i_gem', M: 'i_star' };
let atlasImg = null;
const atlasP = new Promise(res => { const im = new Image(); im.onload = () => { atlasImg = im; res(true); }; im.onerror = () => res(false); im.src = 'assets/fly-atlas2.webp'; });
const bgCache = {};
function bgImg(name) { if (!bgCache[name]) { const im = new Image(); im.src = `assets/bg/${name}.webp`; bgCache[name] = im; } return bgCache[name]; }

function mount(el, api, vs) {
  if (!document.getElementById('fl-css')) { const s = document.createElement('style'); s.id = 'fl-css'; s.textContent = CSS; document.head.appendChild(s); }
  el.innerHTML = `<div class="fl"><canvas></canvas>
    <div class="hud top" data-k="top"><img class="p1" data-ui="ui_1p" alt="1P"><span class="num" data-k="score">0</span><span class="sp"></span><span class="lives" data-k="livesBox"><img data-ui="ui_life" alt="목숨"><img class="x" data-ui="ui_x" alt="곱하기"><span class="num" data-k="lives">3</span></span><button class="pauseB" data-a="pause" aria-label="잠깐 멈춤"><img data-ui="ui_pause" alt=""></button></div>
    <div class="stagebar" data-k="stagebar"></div>
    <div class="hud bot" data-k="bot"><div class="gauge"><img data-ui="ui_gicon" alt=""><span class="num lv" data-k="lv">Lv1</span><span class="bar"><i data-k="bar" style="width:25%"></i></span></div><span class="sp"></span><button class="bombB" data-a="bomb" aria-label="폭탄 쓰기"><img data-ui="ui_bomb" alt=""><span class="num" data-k="bombs">2</span></button></div>
    <div class="big" data-k="big"></div>
    <div class="menu" data-k="menu"><div class="card" data-k="card"></div></div></div>`;
  const root = el.firstElementChild, q = s => root.querySelector(s), K = k => q(`[data-k="${k}"]`);
  const cv = q('canvas'), ctx = cv.getContext('2d');
  const sfx = api.sfx;
  let W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1), sc = 1, ox = 0, oy = 0, R = 1;
  const A = {}, SH = {}, CL = [];

  /* ---------- 그림 ---------- */
  function cut(key) { const a = ATLAS[key]; const c = document.createElement('canvas'); c.width = a[2]; c.height = a[3]; c.getContext('2d').drawImage(atlasImg, a[0], a[1], a[2], a[3], 0, 0, a[2], a[3]); return { c, w: a[4], h: a[4] * a[3] / a[2] }; }
  function shadowOf(s) { const c = document.createElement('canvas'); c.width = s.c.width; c.height = s.c.height; const x = c.getContext('2d'); x.drawImage(s.c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#0a1430'; x.fillRect(0, 0, c.width, c.height); return { c, w: s.w, h: s.h }; }
  const pics = {};
  const pic = k => pics[k] || (pics[k] = A[k] ? A[k].c.toDataURL() : '');
  function buildAtlas() {
    Object.keys(ATLAS).forEach(k => { A[k] = cut(k); if (/^(pl|ally|en|mid|boss)/.test(k)) SH[k] = shadowOf(A[k]); });
    A.ready = true;
    root.querySelectorAll('[data-ui]').forEach(im => { im.src = pic(im.dataset.ui); });
  }
  function drawCloud(x, w, h, seed) {
    let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    try { x.filter = 'blur(3px)'; } catch (e) {}
    for (let i = 0; i < 26; i++) {
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd());
      const cx = w / 2 + Math.cos(a) * rr * w * .22, cy = h / 2 + Math.sin(a) * rr * h * .16, r = (.1 + rnd() * .1) * w;
      const g = x.createRadialGradient(cx - r * .25, cy - r * .3, r * .1, cx, cy, r);
      g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.6, 'rgba(235,241,249,.6)'); g.addColorStop(1, 'rgba(215,221,235,0)');
      x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
    }
    try { x.filter = 'none'; } catch (e) {}
  }
  function size() {
    const r = root.getBoundingClientRect(); W = r.width; H = r.height;
    cv.width = W * dpr; cv.height = H * dpr;
    sc = Math.min(W / GW, H / GH); ox = (W - GW * sc) / 2; oy = (H - GH * sc) / 2; R = sc * dpr;
    CL.length = 0;
    for (let i = 0; i < 4; i++) { const c = document.createElement('canvas'); c.width = Math.ceil(220 * R); c.height = Math.ceil(130 * R); const x = c.getContext('2d'); x.scale(R, R); drawCloud(x, 220, 130, 101 + i * 37); CL.push({ c, w: 220, h: 130 }); }
    const top = K('top'), bot = K('bot'), sb = K('stagebar');
    top.style.left = ox + 'px'; top.style.width = GW * sc + 'px'; top.style.top = oy + 'px';
    bot.style.left = ox + 'px'; bot.style.width = GW * sc + 'px'; bot.style.bottom = oy + 'px';
    sb.style.left = (ox + 12) + 'px'; sb.style.top = (oy + 48) + 'px';
  }

  /* ---------- 상태 ---------- */
  const data = () => api.data('fly');
  const planeIdx = () => { const k = data().plane; const i = PLANES.findIndex(p => p[0] === k); return i < 0 ? 0 : i; };
  let unlocked = Math.min(10, Math.max(1, data().lvl || 1));
  let stage = 0, state = 'menu', t = 0, last = 0, raf = 0, scroll = 0;
  let P, bullets, ebullets, enemies, items, fx, clouds, boss, score, runScore, lives, bombs, power, nextWave, phase, phaseT, bombFlash, invUntil, shieldUntil = 0, allyUntil = 0, allies = [];
  const diff = () => .62 + stage * .1;
  const ST = () => STAGES[stage];

  function resetStage() {
    P = { x: GW / 2, y: GH - 96, fire: 0 };
    bullets = []; ebullets = []; enemies = []; items = []; fx = []; boss = null; timers = []; allies = []; allyUntil = 0;
    clouds = []; scroll = 0;
    const n = ST().fog ? 5 : 2;
    for (let i = 0; i < n; i++) clouds.push(newCloud(Math.random() * GH));
    nextWave = 1.8; phase = 0; phaseT = 0; bombFlash = 0; invUntil = t + 2;
    bgImg(ST().bg); if (stage < 9) bgImg(STAGES[stage + 1].bg);
  }
  const newCloud = y => ({ x: Math.random() * GW, y, k: Math.floor(Math.random() * 4), s: .8 + Math.random() * .8, v: 46 + Math.random() * 26 });

  function hud() {
    K('score').textContent = String(runScore + score).padStart(6, '0');
    K('lives').textContent = vs ? '∞' : Math.max(0, lives);
    K('lv').textContent = 'Lv' + power;
    K('bar').style.width = power * 25 + '%';
    K('bombs').textContent = bombs; q('[data-a=bomb]').disabled = bombs <= 0;
    K('stagebar').textContent = vs ? `남은 ${Math.max(0, Math.ceil(90 - phaseT))}초` : `스테이지 ${stage + 1} · ${ST().n}`;
  }
  let bannerT = 0;
  function banner(a, b, ms = 1500, warn) { const el = K('big'); el.className = 'big' + (warn ? ' warn' : ''); el.innerHTML = `${a}${b ? `<small>${b}</small>` : ''}`; clearTimeout(bannerT); bannerT = setTimeout(() => el.innerHTML = '', ms); }

  /* ---------- 메뉴 ---------- */
  function menu() {
    state = 'menu'; unlocked = Math.min(10, Math.max(1, data().lvl || 1));
    const pi = planeIdx();
    K('card').innerHTML = `${A.ready ? `<div class="hero" style="background-image:url(assets/bg/01-clouds.webp)"><img class="bs" src="${pic('boss1')}" alt=""><img class="e1" src="${pic('en2')}" alt=""><img class="e2" src="${pic('en7')}" alt=""><img class="me" src="${pic(PLANES[pi][0])}" alt=""></div>` : ''}
      <h3>씽씽날아라</h3><p>10개의 하늘을 날며 중간 보스 둘과 최종 보스를 물리쳐요!</p>
      ${A.ready ? `<div class="lab">내 비행기</div><div class="planes" role="group" aria-label="내 비행기 고르기">${PLANES.map(([k, n], i) => `<button data-p="${k}" aria-pressed="${i === pi}"><img src="${pic(k)}" alt=""><span>${n}</span></button>`).join('')}</div>` : ''}
      <div class="lab">스테이지</div>
      <div class="st">${STAGES.map((s, i) => `<button data-s="${i}" ${i + 1 > unlocked ? 'disabled' : ''} class="${i + 1 === unlocked ? 'cur' : ''}" style="background-image:linear-gradient(rgba(10,30,80,.25),rgba(10,30,80,.5)),url(assets/bg/${s.bg}.webp)" aria-label="${i + 1}스테이지 ${s.n}${i + 1 > unlocked ? ' 잠김' : ''}"><b>${i + 1}</b>${s.n}</button>`).join('')}</div>
      <div class="acts"><button class="go" data-s="${unlocked - 1}">${unlocked}스테이지 출발!</button></div>
      <p class="tips">손가락으로 끌면 움직이고 총은 자동이에요. P는 파워, 화살표는 지원 편대, 방패는 6초 무적이에요.</p>`;
    K('menu').hidden = false; K('card').querySelector('.go').focus();
  }
  K('card').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.p) { api.save('fly', { plane: b.dataset.p }); sfx.tone([660, 880], .06, 'triangle', .08); menu(); return; }
    if (b.dataset.s) { startRun(+b.dataset.s); return; }
    const a = b.dataset.a;
    if (a === 'next') startStage(stage + 1);
    else if (a === 'resume') { K('menu').hidden = true; state = 'play'; last = 0; }
    else if (a === 'menu') { endRun(); menu(); }
    else if (a === 'quit') { endRun(); api.exit(); }
  });
  function startRun(s) { runScore = 0; lives = 3; bombs = 2; power = 1; startStage(s); }
  function startStage(s) {
    stage = s; score = 0; resetStage();
    K('menu').hidden = true; state = 'play'; last = 0; hud();
    banner(`스테이지 ${stage + 1}`, ST().n);
    sfx.tone([392, 523, 659], .09, 'triangle', .1);
  }
  function endRun() {
    if (vs) return;
    const total = runScore + score;
    if (total > 0) api.result('fly', total, { lvl: Math.max(data().lvl || 1, unlocked) });
    runScore = 0; score = 0;
  }

  /* ---------- 적 ---------- */
  const WAVES = ['line', 'vee', 'ground', 'sideL', 'zig', 'sideR', 'ground', 'vee', 'line', 'zig'];
  function spawnWave(kind) {
    const d = diff(), st = ST();
    const ft = st.en[Math.floor(Math.random() * st.en.length)];
    const add = o => enemies.push(Object.assign({ t0: t, hp: 1, r: 16, type: ft, shoot: 0, score: 100 }, o));
    if (kind === 'line') { const x0 = 50 + Math.random() * (GW - 100); for (let i = 0; i < 5; i++) add({ path: 'dive', x0, y0: -30 - i * 36, vy: 95 * d, amp: 0 }); }
    if (kind === 'zig') { const x0 = 80 + Math.random() * (GW - 160); for (let i = 0; i < 5; i++) add({ path: 'dive', x0, y0: -30 - i * 36, vy: 85 * d, amp: 60, f: 2.2, hp: 2 }); }
    if (kind === 'vee') { const x0 = GW / 2 + (Math.random() - .5) * 120; [[0, 0], [-32, -28], [32, -28], [-64, -56], [64, -56]].forEach(([dx, dy]) => add({ path: 'dive', x0: x0 + dx, y0: -30 + dy, vy: 80 * d, amp: 0, shootAt: .9 + Math.random() * .5 })); }
    if (kind === 'sideL' || kind === 'sideR') { const L = kind === 'sideL'; for (let i = 0; i < 4; i++) add({ path: 'arc', from: L ? -1 : 1, delay: i * .35, dur: 3.4 / d + 1, hp: 2, shootAt: 1.2 }); }
    if (kind === 'ground') {
      if (!st.ground || !A.ready) return spawnWave('line');
      const r = Math.random();
      if (r < .45) { const x0 = 60 + Math.random() * (GW - 120), car = 'car' + (1 + Math.floor(Math.random() * 5)); for (let i = 0; i < 3; i++) enemies.push({ t0: t, path: 'car', x0: x0 + (i % 2 ? 26 : -26), y0: -40 - i * 54, vy: 18, type: car, ground: true, hp: 4, r: 16, shoot: 2.8 / d, score: 300 }); }
      else { const x0 = 70 + Math.random() * (GW - 140), dk = 'def' + (1 + Math.floor(Math.random() * 5)), bk = 'bld' + (1 + Math.floor(Math.random() * 6));
        enemies.push({ t0: t, path: 'static', x0, y0: -50, type: dk, ground: true, hp: 7, r: 22, shoot: dk === 'def5' ? 0 : 2.3 / d, spread: dk === 'def4', score: 400, drop: dk === 'def5' ? 'P' : null });
        enemies.push({ t0: t, path: 'static', x0: x0 + (x0 < GW / 2 ? 80 : -80), y0: -70, type: bk, ground: true, hp: 10, r: 24, shoot: 0, score: 800, drop: 'D' }); }
    }
  }
  function enemyPos(e) {
    const a = t - e.t0 - (e.delay || 0);
    if (a < 0) return null;
    if (e.path === 'dive') return { x: e.x0 + Math.sin(a * (e.f || 0)) * (e.amp || 0), y: e.y0 + a * e.vy };
    if (e.path === 'arc') { const k = a / e.dur; const x0 = e.from < 0 ? -30 : GW + 30, x2 = e.from < 0 ? GW + 30 : -30; const x = (1 - k) * (1 - k) * x0 + 2 * k * (1 - k) * (GW / 2) + k * k * x2; const y = (1 - k) * (1 - k) * 60 + 2 * k * (1 - k) * 330 + k * k * 120; return { x, y, done: k > 1 }; }
    if (e.path === 'car') return { x: e.x0 + Math.sin(a * .8) * 6, y: e.y0 + a * (BGV + e.vy) };
    if (e.path === 'static') return { x: e.x0, y: e.y0 + a * BGV };
    return null;
  }
  function shot(x, y, a, spd, col = 'eb_r') { ebullets.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, col }); }
  function aimShot(x, y, spd, spread = 0, n = 1, col) { const base = Math.atan2(P.y - y, P.x - x); for (let i = 0; i < n; i++) shot(x, y, base + (i - (n - 1) / 2) * spread, spd, col); }

  /* ---------- 중간 보스 / 최종 보스 ---------- */
  function spawnBoss(kind) {
    const st = ST(), key = kind === 'mid' ? st.mids[(phase === 1 ? 0 : 1)] : st.boss;
    const s = A[key] || { w: 200, h: 120 };
    const k = kind === 'boss' ? (st.big || 1) : 1;
    boss = { kind, key, s, k, x: GW / 2, y: -s.h * k, ty: Math.max(110, s.h * k / 2 + 64), hp: 0, max: 0, t0: t, next: 1.5, ph: 0 };
    boss.hp = boss.max = Math.round((kind === 'mid' ? 45 + stage * 14 : 230 + stage * 75) * k);
    if (kind === 'mid') banner('중간 보스!', '', 1500, true); else banner('경고!', '최종 보스가 나타났어요', 2000, true);
    sfx.tone([220, 196, 220, 196], .18, 'square', .06);
  }
  function bossAct(dt) {
    const a = t - boss.t0, s = boss.s, w = s.w * boss.k, h = s.h * boss.k;
    boss.y = a < 2.5 ? -h + (boss.ty + h) * Math.min(1, a / 2.5) : boss.ty + Math.sin(a * .8) * 10;
    boss.x = GW / 2 + (a > 2.5 ? Math.sin(a * (boss.kind === 'mid' ? .9 : .5)) * (boss.kind === 'mid' ? 90 : 60) : 0);
    if (a < 2.5 || boss.dying) return;
    boss.next -= dt;
    if (boss.next > 0) return;
    const d = diff(), pat = boss.ph % 3, by = boss.y + h * .3;
    if (boss.kind === 'mid') {
      if (pat !== 1) { aimShot(boss.x, by, 120 * d, .25, 3, 'eb_y'); boss.next = 1.4 / d; }
      else { for (let i = 0; i < 8 + stage; i++) shot(boss.x, boss.y, i / (8 + stage) * Math.PI * 2 + a, 90 * d, 'eb_b'); boss.next = 1.8 / d; }
    } else {
      if (pat === 0) { aimShot(boss.x - w * .32, by - h * .15, 120 * d, .22, 3, 'eb_r'); aimShot(boss.x + w * .32, by - h * .15, 120 * d, .22, 3, 'eb_r'); boss.next = 1.3 / d; }
      if (pat === 1) { const n = 10 + stage * 2; for (let i = 0; i < n; i++) shot(boss.x, boss.y, i / n * Math.PI * 2 + a, 92 * d, 'eb_b'); boss.next = 1.6 / d; }
      if (pat === 2) { for (let i = 0; i < 4; i++) later(i * .14, () => { if (boss && !boss.dying) aimShot(boss.x, boss.y + h * .4, 150 * d, 0, 1, 'eb_y'); }); boss.next = 1.4 / d; }
    }
    boss.ph++;
  }
  const bossHit = (x, y) => { const w = boss.s.w * boss.k, h = boss.s.h * boss.k, dx = x - boss.x, dy = y - boss.y; return (Math.abs(dx) < w * .44 && Math.abs(dy) < h * .18) || (Math.abs(dx) < w * .16 && Math.abs(dy) < h * .45); };
  function killBoss() {
    const b = boss; b.dying = true; ebullets = [];
    const w = b.s.w * b.k, h = b.s.h * b.k;
    for (let i = 0; i < (b.kind === 'mid' ? 5 : 10); i++) later(i * .13, () => explode(b.x + (Math.random() - .5) * w * .8, b.y + (Math.random() - .5) * h * .7, true));
    score += b.kind === 'mid' ? 2000 + stage * 300 : 6000 * (stage + 1); hud();
    later(b.kind === 'mid' ? .9 : 1.4, () => {
      if (boss !== b) return;
      boss = null; dropItem(b.x, b.y, 'P'); if (b.kind === 'mid' && Math.random() < .5) dropItem(b.x + 30, b.y, Math.random() < .5 ? 'U' : 'B');
      if (vs) { V.bossDone = true; return; }
      if (b.kind === 'boss') stageClear(); else nextPhase();
    });
  }
  function nextPhase() { phase++; phaseT = 0; nextWave = phaseT + 1.5; if (PHASES[phase] === 'battle') banner('전투 계속!', `${Math.ceil(phase / 2) + 1} / 3 구역`, 1100); }

  /* ---------- 게임 시간 타이머 (멈추면 같이 멈춤) ---------- */
  let timers = [];
  function later(sec, fn) { timers.push({ at: t + sec, fn }); }
  function runTimers() { if (!timers.length) return; const due = timers.filter(x => x.at <= t); timers = timers.filter(x => x.at > t); due.forEach(x => x.fn()); }

  /* ---------- 효과 ---------- */
  function explode(x, y, big) {
    fx.push({ x, y, t0: t, life: .3, kind: 'flash', r: big ? 56 : 24 });
    if (A.ready) { fx.push({ x, y, t0: t, life: big ? .5 : .36, kind: 'boom', big, k: big ? 1.3 : .9 }); fx.push({ x, y, t0: t + (big ? .4 : .28), life: .9, kind: 'puff', big, k: big ? 1.1 : .7, v: (Math.random() - .5) * 20 }); }
    for (let i = 0; i < (big ? 14 : 6); i++) { const a = Math.random() * 7, v = (big ? 130 : 80) * (.3 + Math.random()); fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t0: t, life: .4 + Math.random() * .3, r: 2 + Math.random() * 2.5, kind: 'spark' }); }
    sfx.noise(big ? .8 : .35, big ? .45 : .22, big ? 500 : 900);
  }
  function dropItem(x, y, kind) { items.push({ x, y, kind, t0: t, vx: (Math.random() - .5) * 30, md: 'md' + (1 + Math.floor(Math.random() * 5)) }); }

  /* ---------- 폭탄 ---------- */
  function useBomb() {
    if (state !== 'play' || bombs <= 0) return;
    bombs--; bombFlash = t; invUntil = Math.max(invUntil, t + 1.6);
    ebullets = [];
    enemies.forEach(e => { const p = enemyPos(e); if (p && p.y > -20) { e.hp -= 30; e.flash = t; } });
    if (boss && !boss.dying && t - boss.t0 > 2.5) { boss.hp -= boss.kind === 'mid' ? 25 : 40; boss.flash = t; }
    sfx.noise(1.1, .5, 300); sfx.tone([196, 147], .2, 'sawtooth', .06);
    hud();
  }
  q('[data-a=bomb]').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); useBomb(); });

  /* ---------- 조작 ---------- */
  let drag = null;
  cv.addEventListener('pointerdown', e => { if (state !== 'play') return; e.preventDefault(); drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
  cv.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id || state !== 'play') return;
    const dx = (e.clientX - drag.x) / sc * 1.25, dy = (e.clientY - drag.y) / sc * 1.25;
    drag.x = e.clientX; drag.y = e.clientY;
    P.x = Math.max(16, Math.min(GW - 16, P.x + dx)); P.y = Math.max(70, Math.min(GH - 70, P.y + dy));
  });
  const endDrag = e => { if (drag && e.pointerId === drag.id) drag = null; };
  cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);
  const keys = {};
  const kd = e => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w', 's'].includes(e.key)) { keys[e.key] = true; e.preventDefault(); }
    if ((e.key === 'x' || e.key === ' ') && !e.repeat) { e.preventDefault(); useBomb(); }
    if (e.key === 'Escape' || e.key === 'p') pause();
  };
  const ku = e => { keys[e.key] = false; };
  window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
  function pause() {
    if (state !== 'play' || vs) return; state = 'pause';
    K('card').innerHTML = `<h3>잠깐 멈춤</h3><p>스테이지 ${stage + 1} · ${(runScore + score).toLocaleString('ko-KR')}점</p><div class="acts"><button class="go" data-a="resume">계속하기</button><button class="ghost" data-a="menu">스테이지 고르기</button><button class="ghost" data-a="quit">그만하기</button></div>`;
    K('menu').hidden = false;
  }
  q('[data-a=pause]').addEventListener('click', pause);

  /* ---------- 맞았을 때 / 끝 ---------- */
  function playerHit() {
    if (t < invUntil) return;
    explode(P.x, P.y, true);
    power = Math.max(1, power - 1); invUntil = t + 2.4; ebullets = []; allyUntil = 0;
    if (vs) { score = Math.max(0, score - 500); hud(); banner('으앗!', '점수 -500', 900); P.x = GW / 2; P.y = GH - 96; return; }
    lives--; hud();
    if (lives <= 0) { gameOver(); return; }
    banner('으앗!', `목숨이 ${lives}개 남았어요`, 1200);
    P.x = GW / 2; P.y = GH - 96;
  }
  function gameOver() {
    state = 'over';
    const total = runScore + score, prev = data().best || 0;
    const best = total > 0 ? api.result('fly', total, { lvl: Math.max(data().lvl || 1, unlocked) }) : prev;
    runScore = 0; score = 0;
    sfx.tone([392, 330, 262, 196], .16, 'triangle', .1);
    setTimeout(() => api.modal(total > prev && total > 0 ? '새 최고점!' : '비행 끝!', `스테이지 ${stage + 1}에서 ${total.toLocaleString('ko-KR')}점\n최고점 ${best.toLocaleString('ko-KR')}`, [
      { label: '다시 하기', primary: true, onClick: () => startRun(stage) },
      { label: '그만하기', onClick: () => api.exit() }
    ]), 900);
  }
  function stageClear() {
    state = 'clear'; runScore += score; score = 0;
    if (stage + 2 > unlocked && stage < 9) unlocked = stage + 2;
    api.save('fly', { lvl: Math.max(data().lvl || 1, unlocked) });
    sfx.tone([523, 659, 784, 1046], .12, 'triangle', .12);
    const lastSt = stage >= 9;
    setTimeout(() => {
      K('card').innerHTML = `<h3>${lastSt ? '하늘 요새 함락!' : `스테이지 ${stage + 1} 클리어!`}</h3><p>${lastSt ? '10개 스테이지를 모두 깼어요. 최고의 조종사예요!' : `다음은 「${STAGES[stage + 1].n}」이에요.`}<br>지금까지 ${runScore.toLocaleString('ko-KR')}점</p>
        <div class="acts">${lastSt ? '' : '<button class="go" data-a="next">다음 스테이지</button>'}<button class="ghost" data-a="menu">스테이지 고르기</button><button class="ghost" data-a="quit">그만하기</button></div>`;
      K('menu').hidden = false; K('card').querySelector('button').focus();
    }, 1200);
  }

  /* ---------- 한 프레임 ---------- */
  function update(dt) {
    runTimers();
    phaseT += dt; scroll += dt;
    const kx = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0), ky = (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0);
    if (kx || ky) { P.x = Math.max(16, Math.min(GW - 16, P.x + kx * 240 * dt)); P.y = Math.max(70, Math.min(GH - 70, P.y + ky * 240 * dt)); }
    // 쏘기
    P.fire -= dt;
    if (P.fire <= 0) {
      P.fire = .11;
      const sh = (x, y, vx, kind = 'b') => bullets.push({ x, y, vx, vy: -560, kind, dmg: kind === 'm' ? 3 : 1 });
      sh(P.x - 5, P.y - 22, 0); sh(P.x + 5, P.y - 22, 0);
      if (power >= 2) { sh(P.x - 10, P.y - 18, -90); sh(P.x + 10, P.y - 18, 90); }
      if (power >= 3) { sh(P.x - 15, P.y - 16, 0); sh(P.x + 15, P.y - 16, 0); }
      const tick = Math.floor(scroll / .11);
      if (power >= 4 && tick % 4 === 0) { bullets.push({ x: P.x - 20, y: P.y, vx: 0, vy: -320, kind: 'm', dmg: 3 }); bullets.push({ x: P.x + 20, y: P.y, vx: 0, vy: -320, kind: 'm', dmg: 3 }); }
      if (t < allyUntil && tick % 2 === 0) allies.forEach(a => sh(a.x, a.y - 14, 0));
      if (tick % 3 === 0) sfx.tone([1500], .02, 'square', .012);
    }
    // 지원 편대
    if (t < allyUntil) { const tgt = [[-46, 26], [46, 26]]; allies = tgt.map(([dx, dy], i) => { const a = allies[i] || { x: P.x + dx, y: GH + 40 }; a.x += (P.x + dx - a.x) * Math.min(1, dt * 6); a.y += (P.y + dy - a.y) * Math.min(1, dt * 6); return a; }); } else allies = [];
    clouds.forEach((c, i) => { c.y += c.v * dt; if (c.y > GH + 90) clouds[i] = newCloud(-90); });
    // 단계 진행
    if (vs) {
      if (!boss && !V.bossDone && phaseT >= 55 && !V.bossSpawned) { V.bossSpawned = true; spawnBoss('boss'); }
      if (!boss && phaseT >= nextWave && (phaseT < 55 || V.bossDone)) { spawnWave(WAVES[Math.floor(Math.random() * WAVES.length)]); nextWave = phaseT + Math.max(1.6, 3.4 - stage * .25); }
    } else {
      const ph = PHASES[phase], dur = 15 + stage * .7;
      if (ph === 'battle') {
        if (phaseT < dur && phaseT >= nextWave) { spawnWave(WAVES[(Math.floor(phaseT / 3) + phase + stage) % WAVES.length]); nextWave = phaseT + Math.max(1.6, 3.4 - stage * .2); }
        if (phaseT >= dur && (!enemies.some(e => !e.ground) || phaseT > dur + 5)) { phase++; phaseT = 0; spawnBoss(PHASES[phase] === 'boss' ? 'boss' : 'mid'); }
      }
    }
    // 총알
    bullets.forEach(b => {
      if (b.kind === 'm') { let near = null, nd = 1e9; enemies.forEach(e => { if (e.p && e.p.y < b.y) { const d = Math.hypot(e.p.x - b.x, e.p.y - b.y); if (d < nd) { nd = d; near = e.p; } } }); if (boss && Math.hypot(boss.x - b.x, boss.y - b.y) < nd) near = boss; if (near) b.vx += Math.sign(near.x - b.x) * 600 * dt; b.vx *= .96; }
      b.x += b.vx * dt; b.y += b.vy * dt;
    });
    bullets = bullets.filter(b => b.y > -30 && b.x > -20 && b.x < GW + 20 && !b.dead);
    ebullets.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; });
    ebullets = ebullets.filter(b => b.y < GH + 20 && b.y > -40 && b.x > -20 && b.x < GW + 20);
    // 적
    for (const e of enemies) {
      const p = enemyPos(e); if (!p) continue; e.p = p;
      if (p.done || p.y > GH + 80) { e.gone = true; continue; }
      if (e.shootAt && t - e.t0 - (e.delay || 0) > e.shootAt && !e.shot && p.y > 0 && p.y < GH * .6) { e.shot = true; aimShot(p.x, p.y + 10, 130 * diff(), 0, 1, 'eb_y'); }
      if (e.shoot) { e.cd = (e.cd ?? .9) - dt; if (e.cd <= 0 && p.y > 20 && p.y < GH * .75) { e.cd = e.shoot; aimShot(p.x, p.y, 115 * diff(), e.spread ? .3 : 0, e.spread ? 3 : 1, e.ground ? 'eb_r' : 'eb_y'); } }
      for (const b of bullets) { if (!b.dead && Math.hypot(b.x - p.x, b.y - p.y) < e.r + 4) { b.dead = true; e.hp -= b.dmg; e.flash = t; } }
      if (e.hp <= 0) { e.dead = true; explode(p.x, p.y, !!e.ground); score += e.score; if (e.drop) dropItem(p.x, p.y, e.drop); else if (Math.random() < .09) { const r = Math.random(); dropItem(p.x, p.y, r < .16 ? 'B' : r < .25 ? 'H' : r < .36 ? 'S' : r < .46 ? 'U' : r < .7 ? 'G' : 'M'); } hud(); }
      else if (!e.ground && t >= invUntil && Math.hypot(P.x - p.x, P.y - p.y) < e.r + 6) { e.hp = 0; e.dead = true; explode(p.x, p.y, false); playerHit(); }
    }
    enemies = enemies.filter(e => !e.dead && !e.gone);
    // 보스
    if (boss) {
      bossAct(dt);
      if (!boss.dying && t - boss.t0 > 2.5) {
        for (const b of bullets) if (!b.dead && bossHit(b.x, b.y)) { b.dead = true; boss.hp -= b.dmg; boss.flash = t; if (Math.random() < .25) fx.push({ x: b.x, y: b.y, t0: t, life: .2, kind: 'hit', r: 4 }); }
        if (t >= invUntil && bossHit(P.x, P.y)) playerHit();
        if (boss.hp <= 0) killBoss();
      }
    }
    if (t >= invUntil) for (const b of ebullets) { if (Math.hypot(b.x - P.x, b.y - P.y) < 6) { playerHit(); break; } }
    // 아이템
    items.forEach(it => {
      it.y += 50 * dt; it.x += it.vx * dt; if (it.x < 14 || it.x > GW - 14) it.vx *= -1;
      const d = Math.hypot(it.x - P.x, it.y - P.y);
      if (d < 70) { it.x += (P.x - it.x) * dt * 4; it.y += (P.y - it.y) * dt * 4; }
      if (d < 22) {
        it.got = true;
        if (it.kind === 'P') { if (power < 4) power++; else score += 1000; banner(power >= 4 ? '파워 최고!' : `파워 Lv${power}!`, '', 700); }
        if (it.kind === 'B') bombs = Math.min(5, bombs + 1);
        if (it.kind === 'H') { if (vs) score += 500; else lives = Math.min(5, lives + 1); banner('목숨 +1', '', 700); }
        if (it.kind === 'S') { shieldUntil = t + 6; invUntil = Math.max(invUntil, t + 6); banner('방패!', '6초 동안 무적', 800); }
        if (it.kind === 'U') { allyUntil = t + 15; banner('지원 편대!', '15초 동안 같이 싸워요', 900); }
        if (it.kind === 'G') score += 1000;
        if (it.kind === 'M') score += 300;
        if (it.kind === 'D') score += 500;
        sfx.tone([660, 880, 1100], .06, 'triangle', .1); hud();
      }
    });
    items = items.filter(it => !it.got && it.y < GH + 20);
    fx = fx.filter(f => t - f.t0 < f.life);
  }

  function spr(c, s, x, y, k = 1) { c.drawImage(s.c, x - s.w * k / 2, y - s.h * k / 2, s.w * k, s.h * k); }
  function flashSpr(c, s, x, y, k = 1) { c.globalAlpha = .5; c.globalCompositeOperation = 'lighter'; spr(c, s, x, y, k); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
  function draw() {
    const c = ctx, st = ST();
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#0b1430'; c.fillRect(0, 0, W, H);
    c.setTransform(R, 0, 0, R, ox * dpr, oy * dpr); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.save(); c.beginPath(); c.rect(0, 0, GW, GH); c.clip();
    // 배경 (위아래로 뒤집어 이어 붙여 끊김 없이 흐름)
    const im = bgImg(st.bg);
    if (im.complete && im.naturalWidth) {
      const th = GW * im.naturalHeight / im.naturalWidth, off = (scroll * BGV) % (th * 2);
      for (let k = 0; k < Math.ceil(GH / th) + 3; k++) {
        const ty = GH - th * (k + 1) + off;
        if (ty > GH || ty + th < 0) continue;
        if (k % 2) { c.save(); c.translate(0, ty + th); c.scale(1, -1); c.drawImage(im, 0, 0, GW, th + .5); c.restore(); } else c.drawImage(im, 0, ty, GW, th + .5);
      }
    } else { c.fillStyle = '#3d7cc9'; c.fillRect(0, 0, GW, GH); }
    // 땅 위 적
    enemies.forEach(e => { if (!e.p || !e.ground || !A[e.type]) return; spr(c, A[e.type], e.p.x, e.p.y); if (e.flash && t - e.flash < .06) flashSpr(c, A[e.type], e.p.x, e.p.y); });
    // 그림자
    const shadow = (key, x, y, k = 1) => { const s = SH[key]; if (!s) return; c.globalAlpha = .26; c.drawImage(s.c, x - s.w * k * .42 + 16, y - s.h * k * .42 + 26, s.w * k * .84, s.h * k * .84); c.globalAlpha = 1; };
    enemies.forEach(e => { if (e.p && !e.ground) shadow(e.type, e.p.x, e.p.y); });
    if (boss) shadow(boss.key, boss.x, boss.y, boss.k);
    allies.forEach((a, i) => shadow('ally' + (planeIdx() + 1), a.x, a.y));
    if (state !== 'over') shadow(PLANES[planeIdx()][0], P.x, P.y);
    // 아이템
    items.forEach(it => { const s = A[it.kind === 'D' ? it.md : ITEM[it.kind]]; if (!s) return; const k = 1 + Math.sin((t - it.t0) * 8) * .08; spr(c, s, it.x, it.y, k); });
    // 적기
    enemies.forEach(e => { if (!e.p || e.ground || !A[e.type]) return; spr(c, A[e.type], e.p.x, e.p.y); if (e.flash && t - e.flash < .06) flashSpr(c, A[e.type], e.p.x, e.p.y); });
    if (boss && A[boss.key]) { spr(c, A[boss.key], boss.x, boss.y, boss.k); if (boss.flash && t - boss.flash < .05) flashSpr(c, A[boss.key], boss.x, boss.y, boss.k); }
    // 내 총알
    bullets.forEach(b => { const s = b.kind === 'm' ? A.ms1 : A.b_green; if (!s) return; c.save(); c.translate(b.x, b.y); c.rotate(Math.atan2(b.vx, -b.vy)); c.drawImage(s.c, -s.w / 2, -s.h / 2, s.w, s.h); c.restore(); });
    // 내 비행기, 지원 편대
    allies.forEach(a => A['ally' + (planeIdx() + 1)] && spr(c, A['ally' + (planeIdx() + 1)], a.x, a.y));
    const blink = t < invUntil && t > shieldUntil && Math.floor(t * 12) % 2 === 0;
    const me = A[PLANES[planeIdx()][0]];
    if (state !== 'over' && !blink && me) {
      spr(c, me, P.x, P.y);
      c.fillStyle = `rgba(255,170,60,${.45 + Math.random() * .3})`; c.beginPath(); c.ellipse(P.x, P.y + me.h / 2 + 2, 2.2, 4 + Math.random() * 3, 0, 0, 7); c.fill();
      if (t < shieldUntil) { c.strokeStyle = `rgba(120,220,255,${.55 + Math.sin(t * 10) * .2})`; c.lineWidth = 3; c.beginPath(); c.arc(P.x, P.y, me.w * .62, 0, 7); c.stroke(); }
    }
    // 적 총알
    ebullets.forEach(b => { const s = A[b.col] || A.eb_r; c.fillStyle = b.col === 'eb_b' ? 'rgba(90,150,255,.3)' : 'rgba(255,140,60,.3)'; c.beginPath(); c.arc(b.x, b.y, 8, 0, 7); c.fill(); if (s) { c.save(); c.translate(b.x, b.y); c.rotate(Math.atan2(b.vx, -b.vy) + Math.PI); c.drawImage(s.c, -s.w / 2, -s.h / 2, s.w, s.h); c.restore(); } });
    // 효과
    fx.forEach(f => {
      const k = (t - f.t0) / f.life; if (k < 0 || k >= 1) return;
      if (f.kind === 'boom') { const fr = f.big ? A[['xb0', 'xb1', 'xc1', 'xc2'][Math.min(3, Math.floor(k * 4))]] : A['xa' + Math.min(4, 1 + Math.floor(k * 4))]; if (fr) { c.globalAlpha = k > .85 ? (1 - k) * 6 : 1; spr(c, fr, f.x, f.y, f.k); c.globalAlpha = 1; } return; }
      if (f.kind === 'puff') { const fr = A[(f.big ? 'sb' : 'sa') + Math.min(3, 1 + Math.floor(k * 3))]; if (fr) { c.globalAlpha = .7 * (1 - k); spr(c, fr, f.x + f.v * k, f.y + 18 * k, f.k); c.globalAlpha = 1; } return; }
      if (f.kind === 'flash') { c.globalAlpha = 1 - k; const rg = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * (.6 + k)); rg.addColorStop(0, '#fff8d0'); rg.addColorStop(.4, '#ffb020'); rg.addColorStop(1, 'rgba(255,80,20,0)'); c.fillStyle = rg; c.beginPath(); c.arc(f.x, f.y, f.r * (.6 + k), 0, 7); c.fill(); c.globalAlpha = 1; return; }
      if (f.kind === 'hit') { c.globalAlpha = 1 - k; c.fillStyle = '#fff3a0'; c.beginPath(); c.arc(f.x, f.y, f.r * (1 + k * 2), 0, 7); c.fill(); c.globalAlpha = 1; return; }
      const x = f.x + f.vx * (t - f.t0), y = f.y + f.vy * (t - f.t0); c.globalAlpha = 1 - k; c.fillStyle = k < .4 ? '#ffd447' : '#ff7a2a'; c.fillRect(x, y, f.r, f.r); c.globalAlpha = 1;
    });
    // 위로 지나가는 구름
    clouds.forEach(cl => { const s = CL[cl.k]; if (!s) return; c.globalAlpha = st.fog ? .5 : .32; c.drawImage(s.c, cl.x - s.w * cl.s / 2, cl.y - s.h * cl.s / 2, s.w * cl.s, s.h * cl.s); });
    c.globalAlpha = 1;
    if (bombFlash && t - bombFlash < .8) { const k = (t - bombFlash) / .8; c.globalAlpha = (1 - k) * .8; c.fillStyle = '#fff6d0'; c.fillRect(0, 0, GW, GH); c.globalAlpha = 1 - k; c.strokeStyle = '#ffb020'; c.lineWidth = 14 * (1 - k); c.beginPath(); c.arc(P.x, P.y, k * 520, 0, 7); c.stroke(); c.globalAlpha = 1; }
    // 보스 체력
    if (boss && !boss.dying && t - boss.t0 > 1) { const y = 76; c.fillStyle = 'rgba(10,16,48,.7)'; c.fillRect(38, y, GW - 76, 10); c.fillStyle = boss.kind === 'mid' ? '#ffb020' : '#ff4a4a'; c.fillRect(40, y + 2, (GW - 80) * Math.max(0, boss.hp / boss.max), 6); }
    c.restore();
  }

  function frame(ts) {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(.05, (ts - last) / 1000) : 0; last = ts;
    if (state === 'play' && (!document.hidden || vs)) { t += dt; update(dt); if (vs) vsTick(dt); }
    else if (state === 'menu' || state === 'clear') { t += dt * .5; fx = fx.filter(f => t - f.t0 < f.life); scroll += dt * .5; clouds.forEach((cl, i) => { cl.y += cl.v * .4 * dt; if (cl.y > GH + 90) clouds[i] = newCloud(-90); }); }
    else if (state === 'over') { t += dt; fx = fx.filter(f => t - f.t0 < f.life); }
    if (W && P) draw();
  }

  /* ---------- 1:1 대전 ---------- */
  const V = { opp: 0, oppEnd: null, over: false, sent: 0, sec: -1, bossSpawned: false, bossDone: false, waitT: 0 };
  function oppUi() { K('stagebar').textContent = `남은 ${Math.max(0, Math.ceil(90 - phaseT))}초 · 상대 ${V.opp.toLocaleString('ko-KR')}점`; }
  function vsTick(dt) {
    if (V.over) return;
    if (vs.bot) V.opp += Math.round((70 + Math.random() * 90) * dt * (1 + stage * .2));
    else if (t - V.sent > .5) { V.sent = t; vs.send({ e: 's', v: score }); }
    const sec = Math.ceil(90 - phaseT); if (sec !== V.sec) { V.sec = sec; if (sec <= 5 && sec > 0) sfx.tone([880], .05, 'square', .05); }
    oppUi();
    if (phaseT >= 90) vsFinish();
  }
  function vsFinish() {
    if (state !== 'play') return; state = 'clear';
    const mine = score; vs.send({ e: 'end', v: mine });
    K('card').innerHTML = `<h3>시간 끝!</h3><p>내 점수 ${mine.toLocaleString('ko-KR')}<br>상대 점수를 기다리고 있어요…</p>`; K('menu').hidden = false;
    const decide = () => { if (V.over) return; V.over = true; clearTimeout(V.waitT); const o = V.oppEnd ?? V.opp; vs.end(mine > o ? 'win' : mine < o ? 'lose' : 'draw', `나 ${mine.toLocaleString('ko-KR')}점 : 상대 ${o.toLocaleString('ko-KR')}점`); };
    if (vs.bot || V.oppEnd != null) setTimeout(decide, 600); else { V.decide = decide; V.waitT = setTimeout(decide, 8000); }
  }

  const ro = new ResizeObserver(() => size()); ro.observe(root);
  size(); resetStage(); score = 0; runScore = 0; lives = 3; bombs = 2; power = 1; hud();
  atlasP.then(ok => { if (!ok) return; buildAtlas(); if (state === 'menu') menu(); });
  if (vs) {
    q('[data-a=pause]').hidden = true;
    vs.on(m => {
      if (V.over) return;
      if (m.e === 'left') { V.over = true; state = 'clear'; vs.end('win', '상대가 나갔어요.'); return; }
      if (m.e === 's') V.opp = Math.max(0, m.v | 0);
      if (m.e === 'end') { V.oppEnd = Math.max(0, m.v | 0); V.opp = V.oppEnd; if (V.decide) V.decide(); }
    });
    startRun(vs.seed % 3);
  } else menu();
  raf = requestAnimationFrame(frame);
  return { pause, destroy() { V.over = true; clearTimeout(V.waitT); cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); clearTimeout(bannerT); if (state === 'play' || state === 'pause') endRun(); } };
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.fly = { mount };
})();

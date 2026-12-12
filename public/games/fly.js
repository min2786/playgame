/* 최씨네 게임장 · 캡틴인우출동 (세로 스크롤 비행기 슈팅, 10 스테이지) */
(() => {
const CSS = `
.fl{--navy:#142060;--ink:#0a1238;--line:#cfdaf0;--pan:rgba(9,15,46,.8);--y1:#ffe066;--y2:#ffad1f;position:absolute;inset:0;overflow:hidden;background:#0b1430;font-family:Jua,sans-serif;color:#fff;user-select:none;-webkit-user-select:none}
.fl canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}
.fl .num{font-family:"Press Start 2P",monospace;color:#fff;font-size:15px;line-height:1;text-shadow:2px 0 var(--navy),-2px 0 var(--navy),0 2px var(--navy),0 -2px var(--navy),2px 2px var(--navy),-2px 2px var(--navy),2px -2px var(--navy),-2px -2px var(--navy),0 4px 0 rgba(0,0,0,.35);white-space:nowrap}
.fl .hud{position:absolute;display:flex;align-items:center;gap:6px;padding:8px 10px;pointer-events:none;z-index:2}
.fl .hud.top{top:0}.fl .hud.bot{align-items:flex-end}
.fl.inmenu .hud,.fl.inmenu .stagebar{visibility:hidden}
.fl .hud img{display:block}
.fl .sp{flex:1}
.fl .p1{height:20px}
.fl .lives{display:flex;align-items:center;gap:2px}.fl .lives img{height:22px}.fl .lives img.x{height:12px}
.fl .pauseB{pointer-events:auto;border:0;background:none;padding:0;cursor:pointer;margin-left:6px;min-width:44px;min-height:44px;display:grid;place-items:center}.fl .pauseB img{height:34px}
.fl .pauseB[hidden]{display:none}
.fl .stagebar{position:absolute;z-index:2;font-size:14px;color:#e8eeff;text-shadow:0 2px 0 rgba(0,0,0,.45);pointer-events:none;white-space:nowrap}
.fl .gauge{display:flex;align-items:center;gap:7px;background:rgba(10,16,48,.5);border-radius:10px;padding:5px 9px}
.fl .gauge img{height:26px}
.fl .gauge .hp{font-size:10px}
.fl .bar{display:flex;gap:2px;width:96px;height:14px;border:2px solid var(--line);border-radius:4px;background:#141a3c;box-shadow:0 2px 0 rgba(0,0,0,.35);overflow:hidden;padding:1px}
.fl .bar i{flex:1;border-radius:1px;background:repeating-linear-gradient(90deg,#3fe36a 0 5px,#1f9e45 5px 7px);transition:background .2s,opacity .2s}
.fl .bar i.off{background:#262d55}
.fl .bar.mid i:not(.off){background:repeating-linear-gradient(90deg,#ffd447 0 5px,#d99a12 5px 7px)}
.fl .bar.low i:not(.off){background:repeating-linear-gradient(90deg,#ff5a4a 0 5px,#b9271b 5px 7px);animation:flblink .5s steps(1) infinite}
.fl .gauge.hurt{animation:flshake .3s}
@keyframes flblink{50%{opacity:.35}}
@keyframes flshake{20%{transform:translateX(-5px)}40%{transform:translateX(5px)}60%{transform:translateX(-3px)}80%{transform:translateX(3px)}}
.fl .bombB{pointer-events:auto;border:0;background:rgba(10,16,48,.5);border-radius:16px;padding:6px 12px 6px 8px;display:flex;align-items:center;gap:6px;cursor:pointer;min-height:56px;min-width:84px;touch-action:none;color:#fff}
.fl .bombB img{height:40px}
.fl .bombB .num{font-size:18px}
.fl .bombB:active{transform:translateY(2px)}
.fl .bombB:disabled{filter:grayscale(1) brightness(.75)}
.fl .big{position:absolute;left:0;right:0;top:36%;text-align:center;font-family:"Black Han Sans",Jua,sans-serif;font-size:clamp(34px,9vw,54px);text-shadow:0 0 1px var(--navy),3px 3px 0 var(--navy),-3px 3px 0 var(--navy),3px -3px 0 var(--navy),-3px -3px 0 var(--navy),0 6px 0 var(--navy);pointer-events:none;z-index:2;line-height:1.15}
.fl .big small{display:block;font-family:Jua,sans-serif;font-size:clamp(17px,4.4vw,22px);text-shadow:0 2px 0 var(--navy),2px 0 var(--navy),-2px 0 var(--navy),0 -2px var(--navy)}
.fl .big.warn{color:#ff5a5a;animation:flwarn .35s steps(1) 6}
@keyframes flwarn{50%{opacity:.2}}
/* 메뉴와 창 */
.fl .menu{position:absolute;inset:0;z-index:3;display:grid;place-items:center;padding:14px;overflow-y:auto;background:linear-gradient(rgba(6,12,40,.15),rgba(6,12,40,.55))}
.fl .menu.dim{background:rgba(6,12,40,.6)}
.fl .menu[hidden]{display:none}
.fl .pan{width:100%;max-width:360px;background:var(--pan);border:2px solid var(--line);border-radius:16px;box-shadow:0 5px 0 rgba(0,0,0,.4);padding:18px 16px 16px;text-align:center;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
.fl .ptl{font-family:"Press Start 2P",monospace;font-size:20px;line-height:1.3;margin:2px 0 6px;color:var(--y1);text-shadow:2px 2px 0 var(--navy),-2px 2px 0 var(--navy),2px -2px 0 var(--navy),-2px -2px 0 var(--navy),0 4px 0 var(--navy)}
.fl .pan p{margin:0 0 14px;font-size:16px;line-height:1.5;color:#e6ecff}
.fl .pan p b{font-family:"Press Start 2P",monospace;font-weight:400;font-size:13px;color:#fff}
.fl .acts{display:grid;gap:10px}
.fl .fb{border:3px solid var(--navy);border-radius:14px;min-height:50px;padding:0 14px;cursor:pointer;font:inherit;font-size:18px;color:#fff;background:rgba(255,255,255,.1);box-shadow:0 4px 0 var(--navy);display:flex;align-items:center;justify-content:center;gap:8px;outline-offset:3px}
.fl .fb.sub{border:2px solid var(--line);box-shadow:0 4px 0 rgba(0,0,0,.45);background:rgba(20,32,96,.78)}
.fl .fb.go{min-height:62px;font-family:"Black Han Sans",Jua,sans-serif;font-size:28px;letter-spacing:.02em;color:var(--navy);background:linear-gradient(var(--y1) 0 48%,var(--y2) 52%);box-shadow:0 6px 0 var(--navy),0 6px 18px rgba(0,0,0,.35)}
.fl .fb:active{transform:translateY(3px);box-shadow:0 1px 0 var(--navy)}
.fl .fb.sub:active{box-shadow:0 1px 0 rgba(0,0,0,.45)}
.fl .fb:focus-visible{outline:3px solid #fff}
.fl .fb img{height:30px;width:30px;object-fit:contain}
.fl .fb .num{font-size:11px}
/* 시작 화면 */
.fl .ttl{width:100%;max-width:360px;display:grid;gap:10px;text-align:center;padding:4px 2px}
.fl .best{justify-self:end;display:flex;align-items:center;gap:8px;background:rgba(10,16,48,.55);border-radius:10px;padding:6px 10px}
.fl .best .num{font-size:11px}.fl .best .num.y{color:var(--y1)}
.fl .logo{display:grid;justify-items:center;margin-top:2px;font-family:"Black Han Sans",Jua,sans-serif;font-size:clamp(40px,12.5vw,54px);line-height:1;transform:rotate(-3deg)}
.fl .logo span{grid-area:1/1;white-space:nowrap}
.fl .logo .o{color:var(--navy);-webkit-text-stroke:12px var(--navy);text-shadow:0 8px 0 var(--navy)}
.fl .logo .f{background:linear-gradient(#fff 0 30%,var(--y1) 45%,var(--y2) 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.fl .tag{margin:0;font-size:16px;color:#fff;text-shadow:0 2px 0 var(--navy),2px 0 var(--navy),-2px 0 var(--navy),0 -2px var(--navy)}
.fl .squad{position:relative;height:96px}
.fl .squad img{position:absolute;filter:drop-shadow(10px 16px 0 rgba(10,20,48,.35));animation:flbob 2.4s ease-in-out infinite}
.fl .squad .me{left:50%;top:6px;width:78px;margin-left:-39px}
.fl .squad .a1{left:50%;top:40px;width:46px;margin-left:-104px;animation-delay:-.8s}
.fl .squad .a2{left:50%;top:40px;width:46px;margin-left:58px;animation-delay:-1.6s}
@keyframes flbob{50%{transform:translateY(-7px)}}
@media (prefers-reduced-motion:reduce){.fl .squad img,.fl .big.warn,.fl .bar.low i:not(.off),.fl .gauge.hurt{animation:none}}
.fl .lab{font-size:15px;color:#fff;text-align:left;text-shadow:0 2px 0 var(--navy);margin:2px 0 -4px}
.fl .difs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.fl .difs .fb{min-height:48px;padding:0 4px;font-size:16px}
.fl .difs .fb[aria-checked=true]{background:linear-gradient(var(--y1) 0 48%,var(--y2) 52%);color:var(--navy);border:3px solid var(--navy);box-shadow:0 4px 0 var(--navy)}
.fl .dd{margin:0;min-height:20px;font-size:14px;color:#e6ecff;text-shadow:0 2px 0 var(--navy)}
.fl .opts{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.fl .opts .fb{font-size:15px;min-height:52px;padding:0 8px}
/* 고르기 창 */
.fl .planes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 0 14px}
.fl .planes button{border:2px solid var(--line);border-radius:12px;background:rgba(20,32,96,.78);padding:6px 2px 8px;font:inherit;font-size:14px;color:#fff;cursor:pointer;display:grid;justify-items:center;gap:4px;box-shadow:0 3px 0 rgba(0,0,0,.45);min-height:44px}
.fl .planes button[aria-pressed=true]{border:3px solid var(--y1);background:rgba(255,212,71,.18)}
.fl .planes img{width:56px;height:56px;object-fit:contain}
.fl .rnd{display:flex;align-items:center;gap:8px;margin:4px 0 6px;font-size:14px;color:#e6ecff;text-align:left}
.fl .rnd::after{content:"";flex:1;height:2px;background:rgba(207,218,240,.35)}
.fl .st{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin:0 0 8px}
.fl .st button{position:relative;aspect-ratio:1;border:2px solid var(--line);border-radius:10px;background:#2b4ea0 center/cover;box-shadow:0 3px 0 rgba(0,0,0,.45);cursor:pointer;padding:0;display:grid;place-items:center;overflow:hidden}
.fl .st button .num{font-size:12px}
.fl .st button:disabled{cursor:default;filter:grayscale(1) brightness(.45);box-shadow:none}
.fl .st button.cur{border:3px solid var(--y1)}
.fl .scroll{max-height:min(54vh,420px);overflow-y:auto;margin:0 -6px 12px;padding:0 6px}
`;
const GW = 360, GH = 640, BGV = 30;
const ATLAS = {"boss7":[0,0,94,185,150],"bld6":[96,0,89,156,46],"boss6":[187,0,49,155,96],"boss1":[238,0,120,154,240],"bld2":[360,0,88,150,46],"boss3":[450,0,101,146,180],"def5":[553,0,119,146,56],"boss4":[674,0,78,145,160],"bld4":[754,0,88,141,48],"bld3":[844,0,113,138,62],"bld1":[959,0,108,134,64],"bld5":[1069,0,107,127,60],"mid6":[1178,0,83,126,92],"boss5":[1263,0,40,126,96],"boss2":[1305,0,170,123,280],"mid4":[1477,0,93,122,92],"mid8":[1572,0,86,122,92],"mid5":[1660,0,85,121,92],"def4":[1747,0,118,121,62],"mid2":[1867,0,79,118,92],"xc2":[1948,0,93,111,76],"sc_pines":[0,187,136,110,80],"pl5":[138,187,111,108,58],"pl3":[251,187,107,107,58],"car5":[360,187,61,107,34],"def3":[423,187,100,105,56],"pl4":[525,187,85,104,58],"mid1":[612,187,98,104,92],"pl2":[712,187,108,103,58],"sb1":[822,187,64,103,52],"pl1":[888,187,106,102,58],"mid7":[996,187,86,101,92],"car1":[1084,187,68,98,34],"car4":[1154,187,64,97,34],"car2":[1220,187,69,95,34],"sa3":[1291,187,86,95,62],"mid3":[1379,187,82,94,92],"car3":[1463,187,73,94,34],"ally1":[1538,187,87,93,38],"xa4":[1627,187,87,93,60],"ally4":[1716,187,76,92,38],"ally5":[1794,187,77,92,38],"ally3":[1873,187,73,91,38],"xc1":[1948,187,79,91,64],"ally2":[0,299,72,90,38],"def2":[74,299,100,89,56],"en9":[176,299,80,88,48],"sa2":[258,299,62,88,50],"en7":[322,299,77,87,44],"en5":[401,299,74,86,44],"en6":[477,299,76,86,44],"en1":[555,299,76,85,44],"en2":[633,299,74,85,44],"en3":[709,299,76,85,44],"en4":[787,299,74,85,44],"sa1":[863,299,59,85,50],"sb2":[924,299,43,85,46],"en8":[969,299,79,84,44],"en10":[1050,299,72,84,44],"sc_tree":[1124,299,76,83,44],"sb3":[1202,299,44,81,36],"xa3":[1248,299,73,79,46],"xb1":[1323,299,55,78,44],"def1":[1380,299,100,74,56],"xa2":[1482,299,61,70,34],"xb0":[1545,299,68,69,46],"b_green":[1615,299,22,67,9],"md4":[1639,299,60,53,26],"ui_pause":[1701,299,65,52,40],"ms1":[1768,299,18,49,7],"ui_gicon":[1788,299,30,48,30],"ui_life":[1820,299,52,46,30],"sc_barrels":[1874,299,100,46,40],"sc_rocks":[0,391,71,43,40],"md3":[73,391,54,42,26],"md5":[129,391,42,42,26],"md2":[173,391,65,41,26],"md1":[240,391,38,40,26],"eb_y":[280,391,20,40,9],"eb_r":[302,391,18,39,9],"i_shield":[322,391,31,37,24],"i_P":[355,391,35,36,26],"i_up":[392,391,28,36,24],"i_heart":[422,391,34,36,24],"eb_b":[458,391,22,36,9],"i_B":[482,391,32,34,26],"i_star":[516,391,32,34,24],"i_gem":[550,391,34,34,24],"i_med":[586,391,41,34,26],"sc_sand":[629,391,87,33,44],"ui_bomb":[718,391,23,31,30],"ui_1p":[743,391,50,29,40],"xa1":[795,391,25,24,16],"ui_x":[822,391,22,24,14]};
const PLANES = [['pl1', '은빛 별'], ['pl2', '올리브'], ['pl3', '빨간 날개'], ['pl4', '그림자'], ['pl5', '줄무늬']];
const BASE = [
  { n: '구름 바다', bg: '01-clouds', ground: 0, en: ['en1', 'en2', 'en3'], mids: ['mid1', 'mid2'], boss: 'boss1', fog: 1 },
  { n: '푸른 바다', bg: '02-ocean', ground: 0, en: ['en4', 'en5', 'en1'], mids: ['mid3', 'mid4'], boss: 'boss2' },
  { n: '산호섬', bg: '03-island', ground: 1, en: ['en2', 'en6', 'en3'], mids: ['mid5', 'mid1'], boss: 'boss3' },
  { n: '깊은 숲', bg: '04-forest', ground: 1, en: ['en4', 'en7', 'en5'], mids: ['mid2', 'mid6'], boss: 'boss4' },
  { n: '눈 덮인 산', bg: '05-mountain', ground: 1, en: ['en3', 'en8', 'en9'], mids: ['mid7', 'mid3'], boss: 'boss5', fog: 1 },
  { n: '모래 사막', bg: '06-desert', ground: 1, en: ['en10', 'en6', 'en1'], mids: ['mid4', 'mid8'], boss: 'boss6' },
  { n: '폐허 도시', bg: '07-city', ground: 1, en: ['en7', 'en9', 'en2'], mids: ['mid5', 'mid6'], boss: 'boss1' },
  { n: '적 비행장', bg: '08-base', ground: 1, en: ['en8', 'en5', 'en10'], mids: ['mid1', 'mid7'], boss: 'boss2' },
  { n: '얼음 계곡', bg: '09-snow', ground: 1, en: ['en9', 'en4', 'en6'], mids: ['mid8', 'mid2'], boss: 'boss3' },
  { n: '하늘 요새', bg: '10-sky', ground: 0, en: ['en9', 'en7', 'en8'], mids: ['mid6', 'mid8'], boss: 'boss7', fog: 1 }
];
/* 10개 하늘을 낮, 노을, 밤으로 세 바퀴 돌아 30 스테이지 */
const ROUNDS = [{ s: '', n: '1회차 · 낮' }, { s: ' (노을)', n: '2회차 · 노을' }, { s: ' (밤)', n: '3회차 · 밤' }];
const rot = (k, pre, n, by) => pre + ((parseInt(k.slice(pre.length), 10) - 1 + by) % n + 1);
const STAGES = [];
ROUNDS.forEach((r, l) => BASE.forEach((b, i) => STAGES.push(Object.assign({}, b, {
  n: b.n + r.s, loop: l,
  en: b.en.map(k => rot(k, 'en', 10, l * 3)),
  mids: b.mids.map(k => rot(k, 'mid', 8, l * 3)),
  boss: b.boss === 'boss7' ? 'boss7' : rot(b.boss, 'boss', 6, l * 2),
  big: i === 9 ? 1.15 + l * .12 : 1
}))));
const LAST = STAGES.length - 1;
const DIFFS = [
  { n: '쉬움', s: .78, hp: .7, lives: 5, sc: .8, d: '총알이 느리고 목숨이 5개예요' },
  { n: '보통', s: 1, hp: 1, lives: 3, sc: 1, d: '처음이라면 여기서 시작해요' },
  { n: '어려움', s: 1.2, hp: 1.3, lives: 3, sc: 1.3, d: '적이 빠르고 더 단단해요 · 점수 1.3배' },
  { n: '초고수', s: 1.42, hp: 1.6, lives: 2, sc: 1.7, d: '목숨 2개, 총알이 쏟아져요 · 점수 1.7배' }
];
const HPMAX = 3;
const TINT = [null, ['rgba(255,150,60,.10)', 'rgba(150,40,90,.30)'], ['rgba(10,20,80,.50)', 'rgba(5,10,40,.62)']];
const PHASES = ['battle', 'mid', 'battle', 'mid', 'battle', 'boss'];
const ITEM = { P: 'i_P', B: 'i_B', H: 'i_heart', S: 'i_shield', U: 'i_up', G: 'i_gem', M: 'i_star' };
let atlasImg = null;
const atlasP = new Promise(res => { const im = new Image(); im.onload = () => { atlasImg = im; res(true); }; im.onerror = () => res(false); im.src = 'assets/fly-atlas2.webp'; });
const bgCache = {};
/* 친구 위치: 받은 위치를 0.12초 늦게 이어 그려서 끊김 없이 */
function snapPush(m, x, y) { const b = m.buf || (m.buf = []), now = performance.now(); b.push({ at: now, x, y }); if (b.length > 8) b.shift(); }
function snapAt(m) {
  const b = m.buf; if (!b || !b.length) return;
  const rt = performance.now() - 120;
  if (rt <= b[0].at) { m.x = b[0].x; m.y = b[0].y; return; }
  for (let i = b.length - 1; i > 0; i--) { const p = b[i - 1], q = b[i]; if (rt >= p.at && rt <= q.at) { const k = (rt - p.at) / Math.max(1, q.at - p.at); m.x = p.x + (q.x - p.x) * k; m.y = p.y + (q.y - p.y) * k; return; } }
  const q = b[b.length - 1], p = b[b.length - 2] || q, over = Math.min(100, rt - q.at), dt = Math.max(1, q.at - p.at);
  m.x = q.x + (q.x - p.x) / dt * over; m.y = q.y + (q.y - p.y) / dt * over;
}
function bgImg(name) { if (!bgCache[name]) { const im = new Image(); im.src = `assets/bg/${name}.webp`; bgCache[name] = im; } return bgCache[name]; }

function mount(el, api, vs) {
  if (!document.getElementById('fl-css')) { const s = document.createElement('style'); s.id = 'fl-css'; s.textContent = CSS; document.head.appendChild(s); }
  el.innerHTML = `<div class="fl"><canvas></canvas>
    <div class="hud top" data-k="top"><img class="p1" data-ui="ui_1p" alt="1P"><span class="num" data-k="score">0</span><span class="sp"></span><span class="lives" data-k="livesBox"><img data-ui="ui_life" alt="목숨"><img class="x" data-ui="ui_x" alt="곱하기"><span class="num" data-k="lives">3</span></span><button class="pauseB" data-a="pause" aria-label="잠깐 멈춤"><img data-ui="ui_pause" alt=""></button></div>
    <div class="stagebar" data-k="stagebar"></div>
    <div class="hud bot" data-k="bot"><div class="gauge" data-k="gauge" role="img" aria-label="체력"><img data-ui="ui_gicon" alt=""><span class="num hp">HP</span><span class="bar" data-k="bar"><i></i><i></i><i></i></span></div><span class="sp"></span><button class="bombB" data-a="bomb" aria-label="폭탄 쓰기"><img data-ui="ui_bomb" alt=""><span class="num" data-k="bombs">2</span></button></div>
    <div class="big" data-k="big"></div>
    <div class="menu" data-k="menu"><div class="card" data-k="card"></div></div></div>`;
  const root = el.firstElementChild, q = s => root.querySelector(s), K = k => q(`[data-k="${k}"]`);
  const cv = q('canvas'), ctx = cv.getContext('2d');
  const sfx = api.sfx;
  let W = 0, H = 0, dpr = Math.min(matchMedia('(pointer:coarse)').matches ? 1.5 : 2, window.devicePixelRatio || 1), sc = 1, ox = 0, oy = 0, R = 1;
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
    if (Math.abs(R - lastR) < .001 && CL.length) return sizeHud(); lastR = R;
    CL.length = 0;
    for (let i = 0; i < 4; i++) { const c = document.createElement('canvas'); c.width = Math.ceil(220 * R); c.height = Math.ceil(130 * R); const x = c.getContext('2d'); x.scale(R, R); drawCloud(x, 220, 130, 101 + i * 37); CL.push({ c, w: 220, h: 130 }); }
    sizeHud();
  }
  let lastR = 0;
  function sizeHud() {
    const top = K('top'), bot = K('bot'), sb = K('stagebar');
    top.style.left = ox + 'px'; top.style.width = GW * sc + 'px'; top.style.top = oy + 'px';
    bot.style.left = ox + 'px'; bot.style.width = GW * sc + 'px'; bot.style.bottom = oy + 'px';
    sb.style.left = (ox + 12) + 'px'; sb.style.top = (oy + 48) + 'px';
  }

  /* ---------- 상태 ---------- */
  const data = () => api.data('fly');
  const planeIdx = () => { const k = data().plane; const i = PLANES.findIndex(p => p[0] === k); return i < 0 ? 0 : i; };
  let unlocked = Math.min(STAGES.length, Math.max(1, data().lvl || 1));
  let dif = vs ? Math.min(3, Math.max(0, vs.dif ?? 1)) : Math.min(3, Math.max(0, data().dif ?? 1));
  const DF = () => DIFFS[dif];
  /* 협동 모드: 같은 방 친구들과 한 화면에서 같은 적을 상대해요 */
  const CO = vs && vs.multi ? { me: vs.me, mates: {}, n: 1, s: (vs.seed % 2147483646) + 1, eid: 0, iid: 0, wave: 0, out: {}, sendT: 0, posT: 0, sT: 0, phaseStart: 0, dead: false, bossSeq: 0, killAt: null, over: false, pend: {} } : null;
  if (CO) { (vs.players || []).forEach(p => { if (p.id !== vs.me && !p.bot) CO.mates[p.id] = { id: p.id, name: p.name, x: GW / 2, y: GH - 96, tx: GW / 2, ty: GH - 96, pl: 0, pw: 1, alive: true, inv: 0, fire: 0 }; }); CO.n = 1 + Object.keys(CO.mates).length; }
  const RND = () => { if (!CO) return Math.random(); CO.s = (CO.s * 16807) % 2147483647; return CO.s / 2147483647; };
  const coHit = (id, d) => { if (CO) CO.out[id] = (CO.out[id] || 0) + d; };
  let gbul = [];
  let stage = 0, state = 'menu', t = 0, last = 0, raf = 0, scroll = 0;
  let P, bullets, ebullets, enemies, items, fx, clouds, boss, score, runScore, lives, bombs, power, hp = HPMAX, hitFlash = 0, nextWave, phase, phaseT, bombFlash, invUntil, shieldUntil = 0, allyUntil = 0, allies = [];
  const diff = () => (.62 + stage * .034) * DF().s;
  const hpMul = () => DF().hp * (1 + ST().loop * .4) * (CO ? 1 + .35 * (CO.n - 1) : 1);
  const addScore = n => { score += Math.round(n * DF().sc); };
  const ST = () => STAGES[stage];

  function resetStage() {
    P = { x: GW / 2, y: GH - 96, fire: 0 };
    bullets = []; ebullets = []; enemies = []; items = []; fx = []; boss = null; timers = []; allies = []; allyUntil = 0;
    clouds = []; scroll = 0;
    const n = ST().fog ? 5 : 2;
    for (let i = 0; i < n; i++) clouds.push(newCloud(Math.random() * GH));
    nextWave = 1.8; phase = 0; phaseT = 0; bombFlash = 0; invUntil = t + 2;
    bgImg(ST().bg); if (stage < LAST) bgImg(STAGES[stage + 1].bg);
  }
  const newCloud = y => ({ x: Math.random() * GW, y, k: Math.floor(Math.random() * 4), s: .8 + Math.random() * .8, v: 46 + Math.random() * 26 });

  function hud() {
    K('score').textContent = String(runScore + score).padStart(6, '0');
    K('lives').textContent = vs && !CO ? '∞' : Math.max(0, lives);
    const bar = K('bar'); [...bar.children].forEach((x, i) => x.classList.toggle('off', i >= hp));
    bar.classList.toggle('mid', hp === 2); bar.classList.toggle('low', hp <= 1);
    K('gauge').setAttribute('aria-label', `체력 ${hp} / ${HPMAX}`);
    K('bombs').textContent = bombs; q('[data-a=bomb]').disabled = bombs <= 0;
    K('stagebar').textContent = CO ? `협동 ${CO.n}명 · ${ST().n}${CO.dead ? ' · 관전 중' : ''}` : vs ? `남은 ${Math.max(0, Math.ceil(90 - phaseT))}초` : `스테이지 ${stage + 1} · ${ST().n}`;
  }
  let bannerT = 0;
  function banner(a, b, ms = 1500, warn) { const el = K('big'); el.className = 'big' + (warn ? ' warn' : ''); el.innerHTML = `${a}${b ? `<small>${b}</small>` : ''}`; clearTimeout(bannerT); bannerT = setTimeout(() => el.innerHTML = '', ms); }

  /* ---------- 시작 화면과 창 ---------- */
  const pad2 = n => String(n).padStart(2, '0');
  function showMenu(cls, html) {
    root.classList.add('inmenu');
    K('menu').className = 'menu' + (cls === 'pan' ? ' dim' : '');
    const card = K('card'); card.className = cls; card.innerHTML = html;
    K('menu').hidden = false;
    (card.querySelector('[data-focus]') || card.querySelector('button:not(:disabled)'))?.focus({ preventScroll: true });
  }
  function hideMenu() { K('menu').hidden = true; root.classList.remove('inmenu'); }
  function menu() {
    state = 'menu'; unlocked = Math.min(STAGES.length, Math.max(1, data().lvl || 1));
    if (stage !== 0) { stage = 0; resetStage(); }
    const pi = planeIdx(), ally = 'ally' + (pi + 1), best = data().best || 0;
    showMenu('ttl', `
      <div class="best"><span class="num">BEST</span><span class="num y">${String(best).padStart(7, '0')}</span></div>
      <div class="logo" aria-label="캡틴인우출동"><span class="o" aria-hidden="true">캡틴인우출동</span><span class="f" aria-hidden="true">캡틴인우출동</span></div>
      <p class="tag">30개의 하늘을 날며 보스를 물리쳐요!</p>
      <div class="squad" aria-hidden="true">${A.ready ? `<img class="a1" src="${pic(ally)}" alt=""><img class="me" src="${pic(PLANES[pi][0])}" alt=""><img class="a2" src="${pic(ally)}" alt="">` : ''}</div>
      <div class="lab" id="fl-dl">난이도</div>
      <div class="difs" role="radiogroup" aria-labelledby="fl-dl">${DIFFS.map((d, i) => `<button class="fb sub" role="radio" aria-checked="${i === dif}" data-d="${i}">${d.n}</button>`).join('')}</div>
      <p class="dd" data-k="dd">${DIFFS[dif].d}</p>
      <button class="fb go" data-a="start" data-focus>게임 시작</button>
      <div class="opts">
        <button class="fb sub" data-a="planes">${A.ready ? `<img src="${pic(PLANES[pi][0])}" alt="">` : ''}비행기 바꾸기</button>
        <button class="fb sub" data-a="stages">스테이지 고르기</button>
      </div>`);
  }
  function planeMenu() {
    const pi = planeIdx();
    showMenu('pan', `<h3 class="ptl">PLANE</h3><p>함께 날아갈 비행기를 골라요</p>
      <div class="planes">${PLANES.map(([k, n], i) => `<button data-p="${k}" aria-pressed="${i === pi}" ${i === pi ? 'data-focus' : ''}>${A.ready ? `<img src="${pic(k)}" alt="">` : ''}<span>${n}</span></button>`).join('')}</div>
      <div class="acts"><button class="fb sub" data-a="back">돌아가기</button></div>`);
  }
  function stageMenu() {
    showMenu('pan', `<h3 class="ptl">STAGE</h3><p>깬 스테이지 다음까지 고를 수 있어요</p>
      <div class="scroll">${ROUNDS.map((r, l) => `<div class="rnd">${r.n}</div><div class="st">${STAGES.slice(l * 10, l * 10 + 10).map((s, j) => { const i = l * 10 + j, lock = i + 1 > unlocked;
        return `<button data-s="${i}" ${lock ? 'disabled' : ''} class="${i + 1 === unlocked ? 'cur' : ''}" ${i + 1 === unlocked ? 'data-focus' : ''} style="background-image:linear-gradient(${l === 1 ? 'rgba(255,120,50,.25),rgba(120,30,80,.5)' : l === 2 ? 'rgba(10,20,80,.55),rgba(5,10,40,.7)' : 'rgba(10,30,80,.1),rgba(10,30,80,.4)'}),url(assets/bg/${s.bg}.webp)" aria-label="${i + 1}스테이지 ${s.n}${lock ? ' 잠김' : ''}"><span class="num">${pad2(i + 1)}</span></button>`; }).join('')}</div>`).join('')}</div>
      <div class="acts"><button class="fb sub" data-a="back">돌아가기</button></div>`);
    K('card').querySelector('.cur')?.scrollIntoView({ block: 'center' });
  }
  K('card').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    sfx.tone([880], .03, 'square', .04);
    if (b.dataset.d) { dif = +b.dataset.d; api.save('fly', { dif }); K('card').querySelectorAll('[data-d]').forEach(x => x.setAttribute('aria-checked', x === b)); K('dd').textContent = DIFFS[dif].d; return; }
    if (b.dataset.p) { api.save('fly', { plane: b.dataset.p }); sfx.tone([660, 880], .06, 'triangle', .08); menu(); return; }
    if (b.dataset.s) { startRun(+b.dataset.s); return; }
    const a = b.dataset.a;
    if (a === 'start') startRun(0);
    else if (a === 'planes') planeMenu();
    else if (a === 'stages') stageMenu();
    else if (a === 'back') menu();
    else if (a === 'next') startStage(stage + 1);
    else if (a === 'retry') startRun(stage);
    else if (a === 'resume') { hideMenu(); state = 'play'; last = 0; }
    else if (a === 'menu') { endRun(); menu(); }
    else if (a === 'quit') { endRun(); api.exit(); }
  });
  function startRun(s) { runScore = 0; lives = vs && !CO ? 3 : DF().lives; bombs = 2; power = 1 + Math.min(2, Math.floor(s / 10)); hp = HPMAX; startStage(s); }
  function startStage(s) {
    if (api.round && !api.round('스테이지 ' + (s + 1))) return; 
    stage = s; score = 0; hp = HPMAX; resetStage();
    hideMenu(); state = 'play'; last = 0; hud();
    banner(`STAGE ${pad2(stage + 1)}`, `${ST().n}${vs ? '' : ' · ' + DF().n}`);
    sfx.tone([392, 523, 659], .09, 'triangle', .1);
  }
  function endRun() {
    if (vs) return;
    const total = runScore + score;
    if (total > 0) api.result('fly', total, { lvl: Math.max(data().lvl || 1, unlocked), dif });
    runScore = 0; score = 0;
  }

  /* ---------- 적 ---------- */
  const WAVES = ['line', 'vee', 'ground', 'sideL', 'zig', 'sideR', 'ground', 'vee', 'line', 'zig'];
  function spawnWave(kind, at = t) {
    const d = diff(), st = ST();
    const ft = st.en[Math.floor(RND() * st.en.length)];
    const add = o => { const e = Object.assign({ t0: at, hp: 1, r: 16, type: ft, shoot: 0, score: 100 }, o); e.hp = Math.ceil(e.hp * hpMul()); e.id = ++(CO || V).eid; if (CO && CO.pend[e.id]) { e.hp -= CO.pend[e.id]; delete CO.pend[e.id]; if (e.hp <= 0) e.rk = true; } enemies.push(e); };
    if (kind === 'line') { const x0 = 50 + RND() * (GW - 100); for (let i = 0; i < 5; i++) add({ path: 'dive', x0, y0: -30 - i * 36, vy: 95 * d, amp: 0 }); }
    if (kind === 'zig') { const x0 = 80 + RND() * (GW - 160); for (let i = 0; i < 5; i++) add({ path: 'dive', x0, y0: -30 - i * 36, vy: 85 * d, amp: 60, f: 2.2, hp: 2 }); }
    if (kind === 'vee') { const x0 = GW / 2 + (RND() - .5) * 120; [[0, 0], [-32, -28], [32, -28], [-64, -56], [64, -56]].forEach(([dx, dy]) => add({ path: 'dive', x0: x0 + dx, y0: -30 + dy, vy: 80 * d, amp: 0, shootAt: .9 + RND() * .5 })); }
    if (kind === 'sideL' || kind === 'sideR') { const L = kind === 'sideL'; for (let i = 0; i < 4; i++) add({ path: 'arc', from: L ? -1 : 1, delay: i * .35, dur: 3.4 / d + 1, hp: 2, shootAt: 1.2 }); }
    if (kind === 'ground') {
      if (!st.ground || (!A.ready && !CO)) return spawnWave('line', at);
      const r = RND();
      if (r < .45) { const x0 = 60 + RND() * (GW - 120), car = 'car' + (1 + Math.floor(RND() * 5)); for (let i = 0; i < 3; i++) add({ t0: at, path: 'car', x0: x0 + (i % 2 ? 26 : -26), y0: -40 - i * 54, vy: 18, type: car, ground: true, hp: 4, r: 16, shoot: 2.8 / d, score: 300 }); }
      else { const x0 = 70 + RND() * (GW - 140), dk = 'def' + (1 + Math.floor(RND() * 5)), bk = 'bld' + (1 + Math.floor(RND() * 6));
        add({ t0: at, path: 'static', x0, y0: -50, type: dk, ground: true, hp: 7, r: 22, shoot: dk === 'def5' ? 0 : 2.3 / d, spread: dk === 'def4', score: 400, drop: dk === 'def5' ? 'P' : null });
        add({ t0: at, path: 'static', x0: x0 + (x0 < GW / 2 ? 80 : -80), y0: -70, type: bk, ground: true, hp: 10, r: 24, shoot: 0, score: 800, drop: 'D' }); }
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
  function shot(x, y, a, spd, col = 'eb_r') { spd = Math.min(spd, 270); ebullets.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, col }); }
  function aimAt(x, y) { if (!CO) return P; let best = null, bd = 1e12; const c = CO.dead ? [] : [P]; for (const m of Object.values(CO.mates)) if (m.alive) c.push(m); for (const p of c) { const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < bd) { bd = d; best = p; } } return best || P; }
  function aimShot(x, y, spd, spread = 0, n = 1, col) { const T = aimAt(x, y), base = Math.atan2(T.y - y, T.x - x); for (let i = 0; i < n; i++) shot(x, y, base + (i - (n - 1) / 2) * spread, spd, col); }

  /* ---------- 중간 보스 / 최종 보스 ---------- */
  function spawnBoss(kind) {
    const st = ST(), key = kind === 'mid' ? st.mids[(phase === 1 ? 0 : 1)] : st.boss;
    const s = A[key] || { w: 200, h: 120 };
    const k = kind === 'boss' ? (st.big || 1) : 1;
    boss = { kind, key, s, k, x: GW / 2, y: -s.h * k, ty: Math.max(110, s.h * k / 2 + 64), hp: 0, max: 0, t0: CO ? CO.phaseStart : t, next: 1.5, ph: 0, seq: CO ? ++CO.bossSeq : 0 };
    boss.hp = boss.max = Math.round((kind === 'mid' ? 40 + stage * 2.5 : 200 + stage * 12) * k * DF().hp * (CO ? 1 + .6 * (CO.n - 1) : 1));
    if (CO && CO.pend['B' + boss.seq]) { boss.hp -= CO.pend['B' + boss.seq]; delete CO.pend['B' + boss.seq]; }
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
      else { { const n = Math.min(22, 8 + (stage >> 1) + dif * 2); for (let i = 0; i < n; i++) shot(boss.x, boss.y, i / n * Math.PI * 2 + a, 90 * d, 'eb_b'); } boss.next = 1.8 / d; }
    } else {
      if (pat === 0) { aimShot(boss.x - w * .32, by - h * .15, 120 * d, .22, 3, 'eb_r'); aimShot(boss.x + w * .32, by - h * .15, 120 * d, .22, 3, 'eb_r'); boss.next = 1.3 / d; }
      if (pat === 1) { const n = Math.min(30, 10 + stage + dif * 2); for (let i = 0; i < n; i++) shot(boss.x, boss.y, i / n * Math.PI * 2 + a, 92 * d, 'eb_b'); boss.next = 1.6 / d; }
      if (pat === 2) { for (let i = 0; i < 4; i++) later(i * .14, () => { if (boss && !boss.dying) aimShot(boss.x, boss.y + h * .4, 150 * d, 0, 1, 'eb_y'); }); boss.next = 1.4 / d; }
    }
    boss.ph++;
  }
  const bossHit = (x, y) => { const w = boss.s.w * boss.k, h = boss.s.h * boss.k, dx = x - boss.x, dy = y - boss.y; return (Math.abs(dx) < w * .44 && Math.abs(dy) < h * .18) || (Math.abs(dx) < w * .16 && Math.abs(dy) < h * .45); };
  function killBoss() {
    const b = boss; b.dying = true; ebullets = [];
    if (CO) { if (CO.killAt == null || t < CO.killAt) CO.killAt = t; vs.send({ e: 'bk', q: b.seq, at: t }); }
    const w = b.s.w * b.k, h = b.s.h * b.k;
    for (let i = 0; i < (b.kind === 'mid' ? 5 : 10); i++) later(i * .13, () => explode(b.x + (Math.random() - .5) * w * .8, b.y + (Math.random() - .5) * h * .7, true));
    addScore(b.kind === 'mid' ? 2000 + stage * 300 : 6000 * (stage % 10 + 1) * (1 + ST().loop)); hud();
    later(b.kind === 'mid' ? .9 : 1.4, () => {
      if (boss !== b) return;
      boss = null; dropItem(b.x, b.y, 'P'); if (b.kind === 'mid' && Math.random() < .5) dropItem(b.x + 30, b.y, Math.random() < .5 ? 'U' : 'B');
      if (vs && !CO) { V.bossDone = true; return; }
      if (b.kind === 'boss') { if (CO) coopEnd(true); else stageClear(); } else nextPhase();
    });
  }
  function nextPhase() { phase++; phaseT = 0; nextWave = phaseT + 1.5; if (CO) { CO.phaseStart = (CO.killAt ?? t) + .9; CO.killAt = null; } if (PHASES[phase] === 'battle') banner('전투 계속!', `${Math.ceil(phase / 2) + 1} / 3 구역`, 1100); }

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
  function dropItem(x, y, kind, share) {
    const it = { x, y, kind, t0: t, vx: (Math.random() - .5) * 30, md: 'md' + (1 + Math.floor(Math.random() * 5)) };
    if (CO && share) { it.id = CO.me + ':' + (++CO.iid); vs.send({ e: 'it', i: it.id, x: Math.round(x), y: Math.round(y), k: kind, vx: Math.round(it.vx) }); }
    items.push(it);
  }

  /* ---------- 폭탄 ---------- */
  function useBomb() {
    if (state !== 'play' || bombs <= 0 || (CO && CO.dead)) return;
    bombs--; bombFlash = t; invUntil = Math.max(invUntil, t + 1.6);
    ebullets = [];
    enemies.forEach(e => { const p = enemyPos(e); if (p && p.y > -20) { e.hp -= 30; e.flash = t; e.mine = true; coHit(e.id, 30); } });
    if (boss && !boss.dying && t - boss.t0 > 2.5) { const d = boss.kind === 'mid' ? 25 : 40; boss.hp -= d; boss.flash = t; coHit('B' + boss.seq, d); }
    if (CO) vs.send({ e: 'bomb', x: Math.round(P.x), y: Math.round(P.y) });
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
    showMenu('pan', `<h3 class="ptl">PAUSE</h3><p>STAGE <b>${pad2(stage + 1)}</b> · ${ST().n}<br>점수 <b>${runScore + score}</b></p><div class="acts"><button class="fb go" data-a="resume">계속하기</button><button class="fb sub" data-a="menu">처음 화면</button><button class="fb sub" data-a="quit">그만하기</button></div>`);
  }
  q('[data-a=pause]').addEventListener('click', pause);

  /* ---------- 맞았을 때 / 끝 ---------- */
  function playerHit() {
    if (t < invUntil || (CO && CO.dead)) return;
    hp--; hitFlash = t;
    const g = K('gauge'); g.classList.remove('hurt'); void g.offsetWidth; g.classList.add('hurt');
    if (hp > 0) {
      fx.push({ x: P.x, y: P.y, t0: t, life: .25, kind: 'flash', r: 22 });
      if (A.ready) fx.push({ x: P.x, y: P.y - 6, t0: t, life: .3, kind: 'boom', big: false, k: .6 });
      sfx.noise(.25, .25, 1400); sfx.tone([330, 220], .06, 'square', .05);
      invUntil = t + 1.1; hud();
      if (hp === 1) banner('조심!', '한 번 더 맞으면 터져요', 900, true);
      return;
    }
    explode(P.x, P.y, true);
    hp = HPMAX; power = Math.max(1, power - 1); invUntil = t + 2.4; ebullets = []; allyUntil = 0;
    if (vs && !CO) { score = Math.max(0, score - 500); hud(); banner('으앗!', '점수 -500', 900); P.x = GW / 2; P.y = GH - 96; return; }
    lives--; hud();
    if (lives <= 0) { if (CO) { coopDown(); return; } gameOver(); return; }
    banner('으앗!', `목숨이 ${lives}개 남았어요`, 1200);
    P.x = GW / 2; P.y = GH - 96;
  }
  function gameOver() {
    state = 'over';
    const total = runScore + score, prev = data().best || 0;
    const best = total > 0 ? api.result('fly', total, { lvl: Math.max(data().lvl || 1, unlocked), dif }) : prev;
    runScore = 0; score = 0;
    sfx.tone([392, 330, 262, 196], .16, 'triangle', .1);
    setTimeout(() => showMenu('pan', `<h3 class="ptl">GAME OVER</h3><p>${total > prev && total > 0 ? '새 최고점이에요!<br>' : ''}STAGE <b>${pad2(stage + 1)}</b>에서 <b>${total}</b>점<br>최고점 <b>${best}</b></p>
      <div class="acts"><button class="fb go" data-a="retry">다시 하기</button><button class="fb sub" data-a="menu">처음 화면</button><button class="fb sub" data-a="quit">그만하기</button></div>`), 900);
  }
  function stageClear() {
    state = 'clear'; runScore += score; score = 0;
    if (stage + 2 > unlocked && stage < LAST) unlocked = stage + 2;
    api.save('fly', { lvl: Math.max(data().lvl || 1, unlocked) });
    sfx.tone([523, 659, 784, 1046], .12, 'triangle', .12);
    const end = stage >= LAST, lap = stage % 10 === 9 && !end;
    if (end) api.result('fly', runScore, { lvl: unlocked, dif });
    setTimeout(() => showMenu('pan', `<h3 class="ptl">${end ? 'ALL CLEAR' : 'STAGE CLEAR'}</h3>
      <p>${end ? '30개 하늘을 모두 지켰어요. 최고의 조종사예요!' : lap ? `${ROUNDS[ST().loop].n} 완료! 이제 ${ROUNDS[ST().loop + 1].n} 하늘이에요.` : `다음은 STAGE <b>${pad2(stage + 2)}</b> · ${STAGES[stage + 1].n}`}<br>지금까지 <b>${runScore}</b>점</p>
      <div class="acts">${end ? '' : '<button class="fb go" data-a="next">다음 스테이지</button>'}<button class="fb sub" data-a="menu">처음 화면</button><button class="fb sub" data-a="quit">그만하기</button></div>`), 1200);
    if (end) runScore = 0;
  }

  /* ---------- 한 프레임 ---------- */
  function update(dt) {
    runTimers();
    phaseT += dt; scroll += dt;
    const kx = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0), ky = (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0);
    if (kx || ky) { P.x = Math.max(16, Math.min(GW - 16, P.x + kx * 240 * dt)); P.y = Math.max(70, Math.min(GH - 70, P.y + ky * 240 * dt)); }
    // 쏘기
    P.fire -= dt;
    if (P.fire <= 0 && !(CO && CO.dead)) {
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
    if (CO) {
      phaseT = t - CO.phaseStart;
      const ph = PHASES[phase], dur = 15 + (stage % 10) * .6 + ST().loop * 2, gap = Math.max(1.2, (3.4 - (stage % 10) * .2 - ST().loop * .3) / Math.sqrt(DF().s));
      if (ph === 'battle') {
        while (nextWave < dur && phaseT >= nextWave) { spawnWave(WAVES[CO.wave++ % WAVES.length], CO.phaseStart + nextWave); nextWave += gap; }
        if (phaseT >= dur + 2.5) { phase++; CO.phaseStart += dur + 2.5; phaseT = t - CO.phaseStart; spawnBoss(PHASES[phase] === 'boss' ? 'boss' : 'mid'); }
      }
      coopTick(dt);
    } else if (vs) {
      if (!boss && !V.bossDone && phaseT >= 55 && !V.bossSpawned) { V.bossSpawned = true; spawnBoss('boss'); }
      if (!boss && phaseT >= nextWave && (phaseT < 55 || V.bossDone)) { spawnWave(WAVES[Math.floor(Math.random() * WAVES.length)]); nextWave = phaseT + Math.max(1.4, 3.4 - (stage % 10) * .25); }
    } else {
      const ph = PHASES[phase], dur = 15 + (stage % 10) * .6 + ST().loop * 2;
      if (ph === 'battle') {
        if (phaseT < dur && phaseT >= nextWave) { spawnWave(WAVES[(Math.floor(phaseT / 3) + phase + stage) % WAVES.length]); nextWave = phaseT + Math.max(1.2, (3.4 - (stage % 10) * .2 - ST().loop * .3) / Math.sqrt(DF().s)); }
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
      for (const b of bullets) { if (!b.dead && !e.rk && Math.hypot(b.x - p.x, b.y - p.y) < e.r + 4) { b.dead = true; e.hp -= b.dmg; e.flash = t; coHit(e.id, b.dmg); } }
      if (CO) for (const b of gbul) { if (!b.dead && Math.hypot(b.x - p.x, b.y - p.y) < e.r + 4) b.dead = true; }
      if (e.hp <= 0) { e.dead = true; explode(p.x, p.y, !!e.ground); if (!e.rk) { addScore(e.score); if (e.drop) dropItem(p.x, p.y, e.drop, true); else if (Math.random() < .09 * (CO ? 1.4 : 1)) { const r = Math.random(); dropItem(p.x, p.y, r < .16 ? 'B' : r < .3 ? 'H' : r < .4 ? 'S' : r < .5 ? 'U' : r < .72 ? 'G' : 'M', true); } } hud(); }
      else if (!e.ground && t >= invUntil && !(CO && CO.dead) && Math.hypot(P.x - p.x, P.y - p.y) < e.r + 6) { coHit(e.id, 99); e.hp = 0; e.dead = true; explode(p.x, p.y, false); playerHit(); }
    }
    enemies = enemies.filter(e => !e.dead && !e.gone);
    // 보스
    if (boss) {
      bossAct(dt);
      if (!boss.dying && t - boss.t0 > 2.5) {
        if (CO) for (const b of gbul) if (!b.dead && bossHit(b.x, b.y)) b.dead = true;
        for (const b of bullets) if (!b.dead && bossHit(b.x, b.y)) { b.dead = true; boss.hp -= b.dmg; boss.flash = t; coHit('B' + boss.seq, b.dmg); if (Math.random() < .25) fx.push({ x: b.x, y: b.y, t0: t, life: .2, kind: 'hit', r: 4 }); }
        if (t >= invUntil && !(CO && CO.dead) && bossHit(P.x, P.y)) playerHit();
        if (boss.hp <= 0) killBoss();
      }
    }
    if (t >= invUntil && !(CO && CO.dead)) for (const b of ebullets) { if (Math.hypot(b.x - P.x, b.y - P.y) < 6) { playerHit(); break; } }
    // 아이템
    items.forEach(it => {
      it.y += 50 * dt; it.x += it.vx * dt; if (it.x < 14 || it.x > GW - 14) it.vx *= -1;
      const d = CO && CO.dead ? 1e9 : Math.hypot(it.x - P.x, it.y - P.y);
      if (d < 70) { it.x += (P.x - it.x) * dt * 4; it.y += (P.y - it.y) * dt * 4; }
      if (d < 22) {
        it.got = true; if (CO && it.id) vs.send({ e: 'got', i: it.id });
        if (it.kind === 'P') { if (power < 4) power++; else addScore(1000); banner(power >= 4 ? '파워 최고!' : `파워 Lv${power}!`, '', 700); }
        if (it.kind === 'B') bombs = Math.min(5, bombs + 1);
        if (it.kind === 'H' && CO && Object.values(CO.mates).some(m => !m.alive)) { hp = HPMAX; vs.send({ e: 'rv' }); banner('친구를 살렸어요!', '쓰러진 친구가 다시 날아요', 1100); }
        else if (it.kind === 'H') { if (hp < HPMAX) { hp = HPMAX; banner('체력 회복!', '', 700); } else if (vs && !CO) addScore(500); else { lives = Math.min(6, lives + 1); banner('목숨 +1', '', 700); } }
        if (it.kind === 'S') { shieldUntil = t + 6; invUntil = Math.max(invUntil, t + 6); banner('방패!', '6초 동안 무적', 800); }
        if (it.kind === 'U') { allyUntil = t + 15; banner('지원 편대!', '15초 동안 같이 싸워요', 900); }
        if (it.kind === 'G') addScore(1000);
        if (it.kind === 'M') addScore(300);
        if (it.kind === 'D') addScore(500);
        sfx.tone([660, 880, 1100], .06, 'triangle', .1); hud();
      }
    });
    items = items.filter(it => !it.got && it.y < GH + 20);
    fx = fx.filter(f => t - f.t0 < f.life);
  }

  function spr(c, s, x, y, k = 1) { c.drawImage(s.c, x - s.w * k / 2, y - s.h * k / 2, s.w * k, s.h * k); }
  function flashSpr(c, s, x, y, k = 1) { c.globalAlpha = .5; c.globalCompositeOperation = 'lighter'; spr(c, s, x, y, k); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
  const BGP = {};
  function bgPre(im) {
    const key = im.src + '|' + R; if (BGP.key === key) return BGP;
    const w = Math.round(GW * R), th = GW * im.naturalHeight / im.naturalWidth, h = Math.round(th * R);
    const a = document.createElement('canvas'); a.width = w; a.height = h; const x = a.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, w, h);
    const b = document.createElement('canvas'); b.width = w; b.height = h; const y = b.getContext('2d'); y.translate(0, h); y.scale(1, -1); y.drawImage(a, 0, 0);
    if (BGP.a) { BGP.a.width = 0; BGP.b.width = 0; }
    BGP.key = key; BGP.a = a; BGP.b = b; BGP.th = th; return BGP;
  }
  let tintG = null, tintK = -1;
  function draw() {
    const c = ctx, st = ST();
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#0b1430'; c.fillRect(0, 0, W, H);
    c.setTransform(R, 0, 0, R, ox * dpr, oy * dpr); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'low';
    c.save(); c.beginPath(); c.rect(0, 0, GW, GH); c.clip();
    // 배경 (위아래로 뒤집어 이어 붙여 끊김 없이 흐름)
    const im = bgImg(st.bg);
    if (im.complete && im.naturalWidth) {
      const bp = bgPre(im), th = bp.th, off = (scroll * BGV) % (th * 2);
      for (let k = 0; k < Math.ceil(GH / th) + 3; k++) {
        const ty = GH - th * (k + 1) + off;
        if (ty > GH || ty + th < 0) continue;
        c.drawImage(k % 2 ? bp.b : bp.a, 0, Math.round(ty * R) / R, GW, th + 1 / R);
      }
    } else { c.fillStyle = '#3d7cc9'; c.fillRect(0, 0, GW, GH); }
    const tn = TINT[st.loop]; if (tn) { if (tintK !== st.loop) { tintK = st.loop; tintG = c.createLinearGradient(0, 0, 0, GH); tintG.addColorStop(0, tn[0]); tintG.addColorStop(1, tn[1]); } c.fillStyle = tintG; c.fillRect(0, 0, GW, GH); }
    // 땅 위 적
    enemies.forEach(e => { if (!e.p || !e.ground || !A[e.type]) return; spr(c, A[e.type], e.p.x, e.p.y); if (e.flash && t - e.flash < .06) flashSpr(c, A[e.type], e.p.x, e.p.y); });
    // 그림자
    const shadow = (key, x, y, k = 1) => { const s = SH[key]; if (!s) return; c.globalAlpha = .26; c.drawImage(s.c, x - s.w * k * .42 + 16, y - s.h * k * .42 + 26, s.w * k * .84, s.h * k * .84); c.globalAlpha = 1; };
    enemies.forEach(e => { if (e.p && !e.ground) shadow(e.type, e.p.x, e.p.y); });
    if (boss) shadow(boss.key, boss.x, boss.y, boss.k);
    allies.forEach((a, i) => shadow('ally' + (planeIdx() + 1), a.x, a.y));
    if (state !== 'over' && state !== 'menu' && !(CO && CO.dead)) shadow(PLANES[planeIdx()][0], P.x, P.y);
    if (CO) Object.values(CO.mates).forEach(m => { if (m.alive) shadow(PLANES[m.pl][0], m.x, m.y); });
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
    if (CO) drawMates(c);
    if (state !== 'over' && state !== 'menu' && !blink && me && !(CO && CO.dead)) {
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
    clouds.forEach(cl => { const s = CL[cl.k]; if (!s) return; c.globalAlpha = (st.fog ? .5 : .32) * (st.loop === 2 ? .5 : 1); c.drawImage(s.c, cl.x - s.w * cl.s / 2, cl.y - s.h * cl.s / 2, s.w * cl.s, s.h * cl.s); });
    c.globalAlpha = 1;
    if (bombFlash && t - bombFlash < .8) { const k = (t - bombFlash) / .8; c.globalAlpha = (1 - k) * .8; c.fillStyle = '#fff6d0'; c.fillRect(0, 0, GW, GH); c.globalAlpha = 1 - k; c.strokeStyle = '#ffb020'; c.lineWidth = 14 * (1 - k); c.beginPath(); c.arc(P.x, P.y, k * 520, 0, 7); c.stroke(); c.globalAlpha = 1; }
    if (hitFlash && t - hitFlash < .3) { const k = 1 - (t - hitFlash) / .3, g = c.createRadialGradient(GW / 2, GH / 2, GH * .3, GW / 2, GH / 2, GH * .7); g.addColorStop(0, 'rgba(255,40,40,0)'); g.addColorStop(1, `rgba(255,40,40,${.45 * k})`); c.fillStyle = g; c.fillRect(0, 0, GW, GH); }
    // 보스 체력
    if (boss && !boss.dying && t - boss.t0 > 1) { const y = 76; c.fillStyle = 'rgba(10,16,48,.7)'; c.fillRect(38, y, GW - 76, 10); c.fillStyle = boss.kind === 'mid' ? '#ffb020' : '#ff4a4a'; c.fillRect(40, y + 2, (GW - 80) * Math.max(0, boss.hp / boss.max), 6); }
    c.restore();
  }


  /* ---------- 협동 모드 ---------- */
  function drawMates(c) {
    gbul.forEach(b => { if (A.b_green) { c.globalAlpha = .55; c.drawImage(A.b_green.c, b.x - A.b_green.w / 2, b.y - A.b_green.h / 2, A.b_green.w, A.b_green.h); } });
    c.globalAlpha = 1;
    Object.values(CO.mates).forEach(m => {
      if (!m.alive) return;
      const s = A[PLANES[m.pl][0]]; if (!s) return;
      if (m.inv && Math.floor(t * 12) % 2 === 0) return;
      c.globalAlpha = .85; spr(c, s, m.x, m.y); c.globalAlpha = 1;
      c.font = '13px Jua, sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = 'rgba(10,16,48,.85)';
      c.strokeText(m.name, m.x, m.y - s.h / 2 - 6); c.fillStyle = '#ffe066'; c.fillText(m.name, m.x, m.y - s.h / 2 - 6);
    });
  }
  function coopTick(dt) {
    // 친구 비행기: 받은 위치로 부드럽게, 총알은 보기용
    for (const m of Object.values(CO.mates)) {
      snapAt(m);
      if (!m.alive) continue;
      m.fire -= dt;
      if (m.fire <= 0) { m.fire = .11; const g = (x, vx) => gbul.push({ x, y: m.y - 20, vx, vy: -560 }); g(m.x - 5, 0); g(m.x + 5, 0); if (m.pw >= 2) { g(m.x - 10, -90); g(m.x + 10, 90); } if (m.pw >= 3) { g(m.x - 15, 0); g(m.x + 15, 0); } }
    }
    gbul.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; });
    gbul = gbul.filter(b => !b.dead && b.y > -30);
    // 보내기: 피해는 0.1초마다 묶어서, 위치는 0.1초마다, 점수는 0.8초마다
    if (t - CO.sendT > .1) {
      CO.sendT = t;
      const l = Object.entries(CO.out); if (l.length) { vs.send({ e: 'h', l }); CO.out = {}; }
      vs.send({ e: 'p', x: Math.round(P.x), y: Math.round(P.y), w: power, l: planeIdx(), a: CO.dead ? 0 : 1, i: t < invUntil && t > shieldUntil ? 1 : 0 });
    }
    if (t - CO.sT > .8) { CO.sT = t; vs.send({ e: 's', v: score }); }
    // 모두 격추되면 실패
    if (CO.dead && !Object.values(CO.mates).some(m => m.alive)) coopEnd(false);
  }
  function coopDown() {
    CO.dead = true; hp = 0; allyUntil = 0; hud();
    vs.send({ e: 'p', x: Math.round(P.x), y: Math.round(P.y), w: power, l: planeIdx(), a: 0, i: 0 });
    if (Object.values(CO.mates).some(m => m.alive)) banner('격추됐어요', '친구가 하트를 먹으면 다시 날 수 있어요', 2200);
  }
  function coopRevive() {
    if (!CO.dead || CO.over) return;
    CO.dead = false; lives = 1; hp = HPMAX; invUntil = t + 3; P.x = GW / 2; P.y = GH - 96; hud();
    banner('다시 출동!', '친구가 살려 줬어요', 1200); sfx.tone([523, 784, 1046], .08, 'triangle', .1);
  }
  function coopEnd(ok) {
    if (CO.over) return; CO.over = true; state = 'clear';
    const l = Object.entries(CO.out); if (l.length) vs.send({ e: 'h', l });
    vs.send({ e: 'end', v: score, ok });
    sfx.tone(ok ? [523, 659, 784, 1046] : [392, 330, 262, 196], .14, 'triangle', .12);
    setTimeout(() => showMenu('pan', `<h3 class="ptl">${ok ? 'MISSION CLEAR' : 'MISSION FAILED'}</h3><p>${ok ? '다 같이 최종 보스를 물리쳤어요!' : '모두 격추됐어요.'}<br>내 점수 <b>${score}</b><br>순위를 모으는 중이에요…</p>`), ok ? 900 : 600);
  }
  function coopMsg(m) {
    if (!CO || CO.over) return;
    const mate = CO.mates[m.from];
    if (m.e === 'gone') { delete CO.mates[m.from]; return; }
    if (!mate) return;
    if (m.e === 'p') { mate.tx = +m.x || 0; mate.ty = +m.y || 0; snapPush(mate, mate.tx, mate.ty); mate.pw = Math.max(1, Math.min(4, m.w | 0)); mate.pl = Math.max(0, Math.min(PLANES.length - 1, m.l | 0)); mate.alive = !!m.a; mate.inv = m.i | 0; return; }
    if (m.e === 'h' && Array.isArray(m.l)) {
      for (const [id, d0] of m.l) {
        const d = Math.max(0, Math.min(999, +d0 || 0));
        if (String(id)[0] === 'B') {
          if (boss && 'B' + boss.seq === id) { if (!boss.dying) { boss.hp -= d; boss.flash = t; if (boss.hp <= 0 && state === 'play') killBoss(); } }
          else if (+String(id).slice(1) > CO.bossSeq) CO.pend[id] = (CO.pend[id] || 0) + d;
        } else {
          const e = enemies.find(x => x.id === +id);
          if (e) { e.hp -= d; e.flash = t; if (e.hp <= 0) e.rk = true; }
          else if (+id > CO.eid) CO.pend[+id] = (CO.pend[+id] || 0) + d;
        }
      }
      return;
    }
    if (m.e === 'bk') { if (boss && boss.seq === (m.q | 0) && (CO.killAt == null || m.at < CO.killAt)) CO.killAt = +m.at; return; }
    if (m.e === 'it' && ITEM[m.k] || m.e === 'it' && m.k === 'D') { items.push({ id: String(m.i), x: +m.x, y: +m.y, kind: m.k, t0: t, vx: +m.vx || 0, md: 'md' + (1 + Math.floor(Math.random() * 5)) }); return; }
    if (m.e === 'got') { items.forEach(it => { if (it.id === String(m.i)) it.got = true; }); return; }
    if (m.e === 'rv') { coopRevive(); return; }
    if (m.e === 'bomb') { fx.push({ x: +m.x, y: +m.y, t0: t, life: .6, kind: 'flash', r: 120 }); return; }
  }

  function frame(ts) {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(.05, (ts - last) / 1000) : 0; last = ts;
    if (state === 'play' && CO) { const target = (Date.now() - vs.startAt) / 1000; let n = 0; while (t < target - .001 && n < 60 && state === 'play') { const d = Math.min(.033, target - t); t += d; update(d); n++; } if (t < target - 1) t = target; }
    else if (state === 'play' && (!document.hidden || vs)) { t += dt; update(dt); if (vs) vsTick(dt); }
    else if (state === 'menu' || state === 'clear') { t += dt * .5; fx = fx.filter(f => t - f.t0 < f.life); scroll += dt * .5; clouds.forEach((cl, i) => { cl.y += cl.v * .4 * dt; if (cl.y > GH + 90) clouds[i] = newCloud(-90); }); }
    else if (state === 'over') { t += dt; fx = fx.filter(f => t - f.t0 < f.life); }
    if (W && P) draw();
  }

  /* ---------- 1:1 대전 ---------- */
  const V = { eid: 0, opp: 0, oppEnd: null, over: false, sent: 0, sec: -1, bossSpawned: false, bossDone: false, waitT: 0 };
  function oppUi() { K('stagebar').textContent = vs.multi ? `남은 ${Math.max(0, Math.ceil(90 - phaseT))}초` : `남은 ${Math.max(0, Math.ceil(90 - phaseT))}초 · 상대 ${V.opp.toLocaleString('ko-KR')}점`; }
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
    showMenu('pan', `<h3 class="ptl">TIME UP</h3><p>내 점수 <b>${mine}</b><br>${vs.multi ? '다른 친구들이 끝나기를 기다리고 있어요…' : '상대 점수를 기다리고 있어요…'}</p>`);
    if (vs.multi) return;
    const decide = () => { if (V.over) return; V.over = true; clearTimeout(V.waitT); const o = V.oppEnd ?? V.opp; vs.end(mine > o ? 'win' : mine < o ? 'lose' : 'draw', `나 ${mine.toLocaleString('ko-KR')}점 : 상대 ${o.toLocaleString('ko-KR')}점`); };
    if (vs.bot || V.oppEnd != null) setTimeout(decide, 600); else { V.decide = decide; V.waitT = setTimeout(decide, 8000); }
  }

  const ro = new ResizeObserver(() => size()); ro.observe(root);
  size(); resetStage(); score = 0; runScore = 0; lives = 3; bombs = 2; power = 1; hud();
  atlasP.then(ok => { if (!ok) return; buildAtlas(); if (state === 'menu') menu(); });
  if (vs) {
    q('[data-a=pause]').hidden = true;
    if (CO) {
      vs.on(coopMsg);
      t = Math.max(0, (Date.now() - vs.startAt) / 1000);
      startRun((vs.seed % 10) + 10 * [0, 0, 1, 2][dif]);
      CO.phaseStart = 0; nextWave = 1.8; invUntil = t + 2;
      banner('다 같이 출동!', `${CO.n}명 협동 · ${DF().n}`, 1800);
    } else {
    vs.on(m => {
      if (V.over) return;
      if (m.e === 'left') { V.over = true; state = 'clear'; vs.end('win', '상대가 나갔어요.'); return; }
      if (m.e === 's') V.opp = Math.max(0, m.v | 0);
      if (m.e === 'end') { V.oppEnd = Math.max(0, m.v | 0); V.opp = V.oppEnd; if (V.decide) V.decide(); }
    });
    startRun(vs.seed % 3);
    }
  } else menu();
  raf = requestAnimationFrame(frame);
  return { pause, destroy() { V.over = true; clearTimeout(V.waitT); cancelAnimationFrame(raf); if (BGP.a) { BGP.a.width = 0; BGP.b.width = 0; } cv.width = 0; ro.disconnect(); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); clearTimeout(bannerT); if (state === 'play' || state === 'pause') endRun(); } };
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.fly = { mount };
})();

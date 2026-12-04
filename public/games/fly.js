/* 최씨네 게임장 · 씽씽날아라 (세로 스크롤 비행기 슈팅) */
(() => {
const CSS = `
.fl{position:absolute;inset:0;overflow:hidden;background:#0f1c3a;font-family:Jua,sans-serif;color:#fff;user-select:none;-webkit-user-select:none}
.fl canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}
.fl .hud{position:absolute;top:0;display:flex;align-items:center;gap:6px;padding:8px;pointer-events:none;z-index:2}
.fl .pill{background:rgba(10,20,50,.62);border-radius:999px;padding:3px 12px;font-size:17px;white-space:nowrap;font-variant-numeric:tabular-nums}
.fl .pill b{font-weight:400;color:#ffd447}
.fl .sp{flex:1}
.fl .ic{pointer-events:auto;border:0;border-radius:12px;background:rgba(10,20,50,.62);color:#fff;width:42px;height:38px;display:grid;place-items:center;cursor:pointer}
.fl .ic svg{width:20px;height:20px}
.fl .bombBtn{position:absolute;z-index:2;border:0;border-radius:50%;width:76px;height:76px;background:radial-gradient(circle at 35% 30%,#ff8a7a,#e0362a 60%,#9c1a12);color:#fff;font:inherit;font-size:16px;box-shadow:0 5px 0 #6e120c,0 0 0 4px rgba(255,255,255,.25);cursor:pointer;display:grid;place-items:center;line-height:1;touch-action:none}
.fl .bombBtn:active{transform:translateY(3px);box-shadow:0 2px 0 #6e120c,0 0 0 4px rgba(255,255,255,.25)}
.fl .bombBtn small{display:block;font-size:13px;opacity:.9}
.fl .bombBtn:disabled{filter:grayscale(1) brightness(.7)}
.fl .big{position:absolute;left:0;right:0;top:36%;text-align:center;font-size:clamp(34px,9vw,60px);text-shadow:0 4px 0 rgba(0,0,0,.4);pointer-events:none;z-index:2;line-height:1.15}
.fl .big small{display:block;font-size:clamp(17px,4.4vw,24px)}
.fl .menu{position:absolute;inset:0;z-index:3;display:grid;place-items:center;padding:16px;overflow-y:auto;background:rgba(8,18,45,.55)}
.fl .menu[hidden]{display:none}
.fl .card{background:#fff;color:#1d2340;border-radius:24px;padding:20px;max-width:430px;width:100%;text-align:center;box-shadow:0 10px 0 rgba(5,10,40,.4)}
.fl .card h3{margin:4px 0 6px;font-weight:400;font-size:clamp(30px,8vw,42px);line-height:1.05}
.fl .card p{margin:0 0 12px;font-size:16px;line-height:1.5}
.fl .logo{display:block;width:100%;height:120px}
.fl .logoW{position:relative}
.fl .logoW img{position:absolute;filter:drop-shadow(8px 12px 0 rgba(10,20,48,.28))}
.fl .logoW .hero{left:50%;top:22%;width:86px;transform:translateX(-50%)}
.fl .logoW .foe{left:16%;top:6%;width:46px}
.fl .logoW .foe.f2{left:auto;right:14%;top:12%;width:42px}
.fl .st{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin:4px 0 14px}
.fl .st button{border:0;border-radius:14px;min-height:56px;font:inherit;font-size:14px;line-height:1.15;background:#2f8fdc;color:#fff;box-shadow:0 4px 0 #1b5f9e;cursor:pointer;padding:4px 2px}
.fl .st button b{display:block;font-weight:400;font-size:20px}
.fl .st button:disabled{background:#d9dcea;color:#8b90a8;box-shadow:0 4px 0 #b9bdd3;cursor:default}
.fl .st button.cur{outline:4px solid #ffd447;outline-offset:2px}
.fl .acts{display:grid;gap:10px}
.fl .go{border:0;border-radius:16px;min-height:56px;font:inherit;font-size:22px;background:#EF4135;color:#fff;box-shadow:0 5px 0 #B42419;cursor:pointer}
.fl .ghost{border:0;border-radius:16px;min-height:48px;font:inherit;font-size:18px;background:#EEF1FF;color:#1d2a7a;box-shadow:0 4px 0 #c3cbf2;cursor:pointer}
.fl .planes{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:0 0 12px}
.fl .planes button{border:3px solid transparent;border-radius:14px;background:#eef4ff;padding:6px 2px 4px;font:inherit;font-size:13px;color:#1d2340;cursor:pointer;display:grid;justify-items:center;gap:2px}
.fl .planes button[aria-pressed=true]{border-color:#2f8fdc;background:#dcecff}
.fl .planes img{width:100%;max-width:64px;aspect-ratio:1;object-fit:contain}
.fl .tips{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;text-align:left;font-size:15px;margin:0 0 14px;color:#3b4570}
`;
const GW = 360, GH = 640;
/* 그림 묶음(fly-atlas.webp) 안의 위치: [x, y, 폭, 높이, 게임 안 폭] */
const ATLAS = {"boss_olive":[0,0,302,241,270],"boss_camo":[304,0,279,238,250],"boss_jet":[585,0,209,215,200],"mid_ger":[796,0,260,214,100],"boss_bomber":[1058,0,427,214,310],"mid_sand":[1487,0,224,195,86],"g_tank2":[1713,0,79,167,40],"boss_ufo":[1794,0,248,166,240],"s2":[0,243,110,153,54],"g_tower":[112,243,108,146,50],"g_gun":[222,243,115,144,50],"x4":[339,243,115,141,62],"s3":[456,243,82,140,44],"bg_ruins":[540,243,141,137,120],"pl_olive":[683,243,146,130,56],"g_tank1":[831,243,83,126,40],"pl_navy":[916,243,146,124,56],"pl_spit":[1064,243,146,124,56],"pl_stripe":[1212,243,151,120,58],"mid_twinboom":[1365,243,125,120,76],"en_f8":[1492,243,96,114,42],"en_green":[1590,243,120,111,46],"bg_volcano":[1712,243,125,110,120],"s1":[1839,243,112,109,56],"en_f5":[0,398,120,108,46],"en_f7":[122,398,99,108,42],"en_zero":[223,398,120,107,46],"en_camo":[345,398,120,105,46],"en_grey":[467,398,120,105,46],"x3":[589,398,82,105,46],"bg_island":[673,398,134,96,150],"en_silver":[809,398,120,95,46],"en_f3":[931,398,109,92,44],"en_f1":[1042,398,92,86,40],"en_f4":[1136,398,111,86,44],"mid_ufo":[1249,398,110,75,52],"x2":[1361,398,69,75,34],"b_green":[1432,398,22,67,9],"b_fire":[1456,398,21,67,9],"b_blue":[1479,398,19,45,8],"i_P":[1500,398,41,41,26],"i_B":[1543,398,37,41,26],"i_star":[1582,398,39,41,24],"i_shield":[1623,398,35,40,24],"i_heart":[1660,398,38,37,24],"x1":[1700,398,38,36,18],"i_gem":[1740,398,35,34,22],"b_orange":[1777,398,17,24,11]};
const PLANES = [['pl_olive', '올리브'], ['pl_navy', '네이비'], ['pl_stripe', '줄무늬'], ['pl_spit', '초록 날개']];
const ST_SMALL = [['en_zero', 'en_f1', 'en_f7'], ['en_silver', 'en_f3', 'en_f8'], ['en_camo', 'en_green', 'en_f4'], ['en_grey', 'en_f5', 'en_f3'], ['en_zero', 'en_silver', 'en_f5']];
const ST_MID = ['mid_sand', 'mid_twinboom', 'mid_ger', 'mid_sand', 'mid_ufo'];
const ST_BOSS = ['boss_bomber', 'boss_camo', 'boss_jet', 'boss_olive', 'boss_ufo'];
const ST_GROUND = [['bg_island'], ['bg_island'], ['bg_island', 'bg_volcano'], ['bg_ruins'], ['bg_ruins', 'bg_volcano']];
let atlasImg = null;
const atlasP = new Promise(res => { const im = new Image(); im.onload = () => { atlasImg = im; res(true); }; im.onerror = () => res(false); im.src = 'assets/fly-atlas.webp'; });
const STAGES = [
  { n: '아침 바다', sea: ['#2a7fc0', '#3fa3d8'], sky: '#9fd3f5', land: '#5aa557', sand: '#e9d49a', cloud: [255, 255, 255], tint: null },
  { n: '구름 위', sea: ['#7fa8cf', '#a9c8e6'], sky: '#c9def0', land: '#6f9e64', sand: '#d9cfa0', cloud: [250, 252, 255], tint: null },
  { n: '노을 바다', sea: ['#3d5b8f', '#c9746b'], sky: '#f2b28a', land: '#4f6e45', sand: '#d8b583', cloud: [255, 214, 190], tint: 'rgba(255,140,80,.10)' },
  { n: '모래 사막', sea: ['#c9a26a', '#e0c08a'], sky: '#f4ddb0', land: '#b98a52', sand: '#f1d9a6', cloud: [255, 246, 230], tint: 'rgba(255,200,120,.06)' },
  { n: '별빛 밤', sea: ['#0e1d3e', '#1d335f'], sky: '#2a3d6b', land: '#22402f', sand: '#5d6a7a', cloud: [170, 186, 220], tint: 'rgba(10,20,70,.22)' }
];
const STAR = '<svg viewBox="0 0 24 24" fill="#ffd447" aria-hidden="true"><path d="M12 2l3 7h7l-5.5 4.5L18.5 21 12 16.8 5.5 21l2-7.5L2 9h7z"/></svg>';

function mount(el, api, vs) {
  if (!document.getElementById('fl-css')) { const s = document.createElement('style'); s.id = 'fl-css'; s.textContent = CSS; document.head.appendChild(s); }
  el.innerHTML = `<div class="fl"><canvas></canvas>
    <div class="hud" data-k="hud"><span class="pill" data-k="score">0</span><span class="pill" data-k="stage">1-1</span><span class="pill" data-k="opp" hidden></span><span class="sp"></span><span class="pill" data-k="life"></span><button class="ic" data-a="pause" aria-label="잠깐 멈춤"><svg viewBox="0 0 24 24" fill="#fff"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg></button></div>
    <button class="bombBtn" data-a="bomb" aria-label="폭탄 쓰기">폭탄<small data-k="bombs">×2</small></button>
    <div class="big" data-k="big"></div>
    <div class="menu" data-k="menu"><div class="card" data-k="card"></div></div></div>`;
  const root = el.firstElementChild, q = s => root.querySelector(s), K = k => q(`[data-k="${k}"]`);
  const cv = q('canvas'), ctx = cv.getContext('2d');
  const sfx = api.sfx;
  let W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1), sc = 1, ox = 0, oy = 0, R = 1;
  const SP = {};

  /* ---------- 그림 만들기 (스프라이트) ---------- */
  function sprite(w, h, fn) { const c = document.createElement('canvas'); c.width = Math.ceil(w * R); c.height = Math.ceil(h * R); const x = c.getContext('2d'); x.scale(R, R); fn(x); return { c, w, h }; }
  function shadowOf(s) { const c = document.createElement('canvas'); c.width = s.c.width; c.height = s.c.height; const x = c.getContext('2d'); x.drawImage(s.c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#0a1430'; x.fillRect(0, 0, c.width, c.height); return { c, w: s.w, h: s.h }; }
  const lg = (x, x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  function planePath(x, pts) { x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.closePath(); }
  function drawPlayer(x) {
    x.translate(24, 24);
    // 날개
    planePath(x, [-23, 3, -7, -3, 7, -3, 23, 3, 23, 7, 7, 8, -7, 8, -23, 7]);
    x.fillStyle = lg(x, 0, -3, 0, 8, [[0, '#f4f7fb'], [.5, '#c6cfdb'], [1, '#7d899a']]); x.fill();
    x.fillStyle = '#e23d2e'; x.fillRect(-23, 3, 4, 4); x.fillRect(19, 3, 4, 4);
    x.strokeStyle = 'rgba(40,50,70,.35)'; x.lineWidth = .5; x.beginPath(); x.moveTo(-15, 1); x.lineTo(-15, 7.5); x.moveTo(15, 1); x.lineTo(15, 7.5); x.stroke();
    // 엔진 두 개
    [-11, 11].forEach(ex => { x.fillStyle = lg(x, ex - 2.5, 0, ex + 2.5, 0, [[0, '#6f7b8c'], [.5, '#e9eef5'], [1, '#6f7b8c']]); x.beginPath(); x.ellipse(ex, 0, 2.6, 9, 0, 0, 7); x.fill(); x.fillStyle = '#e23d2e'; x.beginPath(); x.arc(ex, -9, 1.6, 0, 7); x.fill(); });
    // 꼬리 날개
    planePath(x, [-10, 16, 10, 16, 9, 20, -9, 20]); x.fillStyle = lg(x, 0, 16, 0, 20, [[0, '#e9eef5'], [1, '#8a95a5']]); x.fill();
    // 동체
    x.fillStyle = lg(x, -5, 0, 5, 0, [[0, '#7d899a'], [.45, '#ffffff'], [1, '#7d899a']]); x.beginPath(); x.ellipse(0, 0, 4.6, 20, 0, 0, 7); x.fill();
    x.fillStyle = '#e23d2e'; x.fillRect(-4.2, 9, 8.4, 2.4);
    // 조종석
    x.fillStyle = lg(x, 0, -10, 0, 0, [[0, '#9fd8ff'], [1, '#1f5fae']]); x.beginPath(); x.ellipse(0, -5, 2.4, 5.2, 0, 0, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.ellipse(-.8, -7, .7, 1.8, 0, 0, 7); x.fill();
    x.fillStyle = '#ffd447'; x.beginPath(); x.arc(0, -20, 1.8, 0, 7); x.fill();
  }
  function drawFighter(x, body, dark, mark) {
    x.translate(20, 18); x.rotate(Math.PI);
    planePath(x, [-19, 1, -5, -3, 5, -3, 19, 1, 18, 6, 5, 6, -5, 6, -18, 6]);
    x.fillStyle = lg(x, 0, -3, 0, 6, [[0, body], [1, dark]]); x.fill();
    planePath(x, [-8, 12, 8, 12, 7, 15, -7, 15]); x.fillStyle = dark; x.fill();
    x.fillStyle = lg(x, -4, 0, 4, 0, [[0, dark], [.5, body], [1, dark]]); x.beginPath(); x.ellipse(0, 1, 3.8, 15, 0, 0, 7); x.fill();
    x.fillStyle = '#2b3a4a'; x.beginPath(); x.ellipse(0, -3, 2, 4, 0, 0, 7); x.fill();
    x.fillStyle = mark; [-12, 12].forEach(mx => { x.beginPath(); x.moveTo(mx, 0.5); x.lineTo(mx + 2.4, 2.8); x.lineTo(mx, 5); x.lineTo(mx - 2.4, 2.8); x.closePath(); x.fill(); });
    x.fillStyle = '#ffb020'; x.beginPath(); x.arc(0, -15, 1.6, 0, 7); x.fill();
  }
  function drawBomber(x) {
    x.translate(48, 38); x.rotate(Math.PI);
    planePath(x, [-46, 4, -12, -6, 12, -6, 46, 4, 45, 11, 12, 11, -12, 11, -45, 11]);
    x.fillStyle = lg(x, 0, -6, 0, 11, [[0, '#8f9a6c'], [1, '#4b5332']]); x.fill();
    x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = .6; for (let i = -40; i <= 40; i += 10) { x.beginPath(); x.moveTo(i, -3 + Math.abs(i) * .18); x.lineTo(i, 10); x.stroke(); }
    [-22, 22].forEach(ex => { x.fillStyle = lg(x, ex - 4, 0, ex + 4, 0, [[0, '#3e4529'], [.5, '#a3ad80'], [1, '#3e4529']]); x.beginPath(); x.ellipse(ex, -2, 4.2, 12, 0, 0, 7); x.fill(); });
    planePath(x, [-16, 26, 16, 26, 14, 32, -14, 32]); x.fillStyle = '#5b643c'; x.fill();
    x.fillStyle = lg(x, -7, 0, 7, 0, [[0, '#4b5332'], [.5, '#aab585'], [1, '#4b5332']]); x.beginPath(); x.ellipse(0, 4, 7, 30, 0, 0, 7); x.fill();
    x.fillStyle = '#28323c'; x.beginPath(); x.ellipse(0, -18, 3.5, 6, 0, 0, 7); x.fill();
    x.fillStyle = '#ff9f1c'; [-30, 30].forEach(mx => { x.beginPath(); x.arc(mx, 4, 3, 0, 7); x.fill(); });
  }
  function drawBoss(x) {
    x.translate(150, 95); x.rotate(Math.PI);
    // 큰 날개
    planePath(x, [-148, 10, -30, -14, 30, -14, 148, 10, 146, 22, 30, 24, -30, 24, -146, 22]);
    x.fillStyle = lg(x, 0, -14, 0, 24, [[0, '#d3d9df'], [.6, '#8d969e'], [1, '#5d656c']]); x.fill();
    x.strokeStyle = 'rgba(30,35,40,.3)'; x.lineWidth = .7;
    for (let i = -140; i <= 140; i += 14) { x.beginPath(); x.moveTo(i, -12 + Math.abs(i) * .15); x.lineTo(i, 23); x.stroke(); }
    x.beginPath(); x.moveTo(-146, 16); x.lineTo(146, 16); x.stroke();
    // 엔진 4개
    [-104, -62, 62, 104].forEach(ex => {
      x.fillStyle = lg(x, ex - 7, 0, ex + 7, 0, [[0, '#4b5258'], [.5, '#e2e7ec'], [1, '#4b5258']]); x.beginPath(); x.ellipse(ex, -8, 7, 20, 0, 0, 7); x.fill();
      x.fillStyle = '#2a2f35'; x.beginPath(); x.arc(ex, -27, 3, 0, 7); x.fill();
    });
    // 꼬리
    planePath(x, [-46, 72, 46, 72, 42, 84, -42, 84]); x.fillStyle = lg(x, 0, 72, 0, 84, [[0, '#c3cad1'], [1, '#6b737a']]); x.fill();
    // 동체
    x.fillStyle = lg(x, -16, 0, 16, 0, [[0, '#5d656c'], [.45, '#eef2f5'], [1, '#5d656c']]); x.beginPath(); x.ellipse(0, 18, 16, 72, 0, 0, 7); x.fill();
    x.strokeStyle = 'rgba(30,35,40,.35)'; for (let y = -40; y < 80; y += 12) { x.beginPath(); x.moveTo(-14, y); x.lineTo(14, y); x.stroke(); }
    x.fillStyle = '#c62f24'; x.fillRect(-16, 44, 32, 6); x.fillRect(-140, 12, 22, 6); x.fillRect(118, 12, 22, 6);
    // 조종석과 포탑
    x.fillStyle = lg(x, 0, -52, 0, -38, [[0, '#9fd8ff'], [1, '#1f4f8e']]); x.beginPath(); x.ellipse(0, -44, 8, 9, 0, 0, 7); x.fill();
    [[-34, 4], [34, 4], [0, 20]].forEach(([tx, ty]) => { x.fillStyle = '#3a4046'; x.beginPath(); x.arc(tx, ty, 7, 0, 7); x.fill(); x.fillStyle = '#9aa3ab'; x.beginPath(); x.arc(tx - 2, ty - 2, 3, 0, 7); x.fill(); });
  }
  function drawCloud(x, w, h, seed, rgb) {
    let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    try { x.filter = 'blur(3px)'; } catch (e) {}
    for (let i = 0; i < 26; i++) {
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd());
      const cx = w / 2 + Math.cos(a) * rr * w * .22, cy = h / 2 + Math.sin(a) * rr * h * .16, r = (.1 + rnd() * .1) * w;
      const g = x.createRadialGradient(cx - r * .25, cy - r * .3, r * .1, cx, cy, r);
      g.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},.95)`); g.addColorStop(.6, `rgba(${rgb[0] - 20},${rgb[1] - 14},${rgb[2] - 6},.6)`); g.addColorStop(1, `rgba(${rgb[0] - 40},${rgb[1] - 34},${rgb[2] - 20},0)`);
      x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
    }
    try { x.filter = 'none'; } catch (e) {}
  }
  function drawIsland(x, w, h, seed, st) {
    let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const pts = []; const n = 14;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, r = .32 + rnd() * .14; pts.push([w / 2 + Math.cos(a) * w * r, h / 2 + Math.sin(a) * h * r]); }
    const path = k => { x.beginPath(); pts.forEach(([px, py], i) => { const X = w / 2 + (px - w / 2) * k, Y = h / 2 + (py - h / 2) * k; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.closePath(); };
    x.fillStyle = 'rgba(255,255,255,.25)'; path(1.12); x.fill();
    x.fillStyle = st.sand; path(1.04); x.fill();
    x.fillStyle = st.land; path(.94); x.fill();
    for (let i = 0; i < 30; i++) { const a = rnd() * 7, r = rnd() * .3; x.fillStyle = `rgba(20,60,20,${.15 + rnd() * .25})`; x.beginPath(); x.arc(w / 2 + Math.cos(a) * w * r, h / 2 + Math.sin(a) * h * r, 2 + rnd() * 5, 0, 7); x.fill(); }
  }
  const A = {};
  function cut(key) { const a = ATLAS[key]; const c = document.createElement('canvas'); c.width = a[2]; c.height = a[3]; c.getContext('2d').drawImage(atlasImg, a[0], a[1], a[2], a[3], 0, 0, a[2], a[3]); return { c, w: a[4], h: a[4] * a[3] / a[2] }; }
  function buildAtlas() { if (!atlasImg || A.ready) return; Object.keys(ATLAS).forEach(k => { A[k] = cut(k); }); A.ready = true; }
  const planeKey = () => { const k = data().plane; return ATLAS[k] ? k : 'pl_olive'; };
  function applyAtlas() {
    if (!A.ready) return;
    SP.player = A[planeKey()]; SP.playerS = shadowOf(SP.player);
    const sm = ST_SMALL[stage];
    SP.f1 = A[sm[0]]; SP.f2 = A[sm[1]]; SP.f3 = A[sm[2] || sm[0]];
    SP.f1S = shadowOf(SP.f1); SP.f2S = shadowOf(SP.f2); SP.f3S = shadowOf(SP.f3);
    SP.bomber = A[ST_MID[stage]]; SP.bomberS = shadowOf(SP.bomber);
    SP.boss = A[ST_BOSS[stage]]; SP.bossS = shadowOf(SP.boss); SP.bossKey = ST_BOSS[stage];
  }
  function buildSprites() {
    SP.player = sprite(48, 48, drawPlayer); SP.playerS = shadowOf(SP.player);
    SP.f1 = sprite(40, 36, x => drawFighter(x, '#7d8c45', '#3f4a20', '#ff9f1c')); SP.f1S = shadowOf(SP.f1);
    SP.f2 = sprite(40, 36, x => drawFighter(x, '#8a5a8f', '#47284d', '#ffd447')); SP.f2S = shadowOf(SP.f2);
    SP.bomber = sprite(96, 76, drawBomber); SP.bomberS = shadowOf(SP.bomber);
    SP.boss = sprite(300, 190, drawBoss); SP.bossS = shadowOf(SP.boss);
    buildStageSprites();
    applyAtlas();
  }
  function buildStageSprites() {
    const st = STAGES[stage];
    SP.clouds = [0, 1, 2, 3, 4, 5].map(i => sprite(220, 130, x => drawCloud(x, 220, 130, 101 + i * 37, st.cloud)));
    SP.islands = [0, 1, 2].map(i => sprite(160, 120, x => drawIsland(x, 160, 120, 7 + i * 53, st)));
  }

  /* ---------- 크기 ---------- */
  function size() {
    const r = root.getBoundingClientRect(); W = r.width; H = r.height;
    cv.width = W * dpr; cv.height = H * dpr;
    sc = Math.min(W / GW, H / GH); ox = (W - GW * sc) / 2; oy = (H - GH * sc) / 2;
    R = sc * dpr;
    buildSprites();
    const hud = K('hud'); hud.style.left = ox + 'px'; hud.style.width = GW * sc + 'px';
    const bb = q('[data-a=bomb]'); bb.style.left = (ox + 12) + 'px'; bb.style.bottom = (oy + 14) + 'px';
  }

  /* ---------- 상태 ---------- */
  const data = () => api.data('fly');
  let unlocked = Math.min(5, Math.max(1, data().lvl || 1));
  let stage = 0, state = 'menu', t = 0, last = 0, raf = 0;
  let shieldUntil = 0, P, bullets, ebullets, enemies, items, fx, clouds, islands, boss, score, runScore, lives, bombs, power, nextWave, waveIdx, stageTime, bombFlash, invUntil, scroll;
  const diff = () => .65 + stage * .18;

  function resetStage() {
    P = { x: GW / 2, y: GH - 90, fire: 0, prop: 0 };
    bullets = []; ebullets = []; enemies = []; items = []; fx = []; boss = null;
    clouds = []; islands = []; scroll = 0;
    for (let i = 0; i < 6; i++) clouds.push(newCloud(Math.random() * GH));
    for (let i = 0; i < 2; i++) islands.push({ x: Math.random() * GW, y: Math.random() * GH, k: Math.floor(Math.random() * 3), s: .8 + Math.random() * .5 });
    nextWave = 2; waveIdx = 0; stageTime = 0; bombFlash = 0; invUntil = t + 2;
  }
  const newCloud = y => ({ x: Math.random() * GW, y, k: Math.floor(Math.random() * 6), s: .7 + Math.random() * .9, hi: Math.random() < .35, v: 40 + Math.random() * 30 });

  function hud() {
    K('score').innerHTML = `<b>점수</b> ${(runScore + score).toLocaleString('ko-KR')}`;
    K('stage').textContent = vs ? `남은 ${Math.max(0, Math.ceil(90 - (stageTime || 0)))}초` : `${stage + 1}스테이지`;
    K('life').innerHTML = `${'<svg viewBox="0 0 24 24" width="16" height="16" fill="#ff5d73" aria-hidden="true"><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/></svg>'.repeat(Math.max(0, lives))} P${power}`;
    K('life').setAttribute('aria-label', `목숨 ${lives}개, 파워 ${power}`);
    K('bombs').textContent = `×${bombs}`; q('[data-a=bomb]').disabled = bombs <= 0;
  }
  let bannerT = 0;
  function banner(a, b, ms = 1500) { K('big').innerHTML = `${a}${b ? `<small>${b}</small>` : ''}`; clearTimeout(bannerT); bannerT = setTimeout(() => K('big').innerHTML = '', ms); }

  /* ---------- 메뉴 ---------- */
  function logoSvg() { if (A.ready) return `<div class="logoW"><svg class="logo" viewBox="0 0 300 120" aria-hidden="true"><defs><linearGradient id="flsky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f96e0"/><stop offset="1" stop-color="#bfe3ff"/></linearGradient></defs><rect width="300" height="120" rx="16" fill="url(#flsky2)"/><g fill="#fff" opacity=".85"><circle cx="40" cy="96" r="22"/><circle cx="70" cy="88" r="28"/><circle cx="100" cy="98" r="20"/><circle cx="226" cy="34" r="16"/><circle cx="248" cy="28" r="22"/><circle cx="272" cy="36" r="15"/></g></svg><img class="hero" src="${pic(planeKey())}" alt=""><img class="foe" src="${pic('en_zero')}" alt=""><img class="foe f2" src="${pic('en_silver')}" alt=""></div>`;
    return `<svg class="logo" viewBox="0 0 300 120" aria-hidden="true"><defs><linearGradient id="flsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb4ff"/><stop offset="1" stop-color="#cfeaff"/></linearGradient></defs><rect width="300" height="120" rx="16" fill="url(#flsky)"/><g fill="#fff" opacity=".9"><circle cx="50" cy="90" r="22"/><circle cx="78" cy="84" r="28"/><circle cx="108" cy="92" r="20"/><circle cx="220" cy="40" r="16"/><circle cx="242" cy="34" r="22"/><circle cx="266" cy="42" r="15"/></g><g transform="translate(160 66) rotate(-18)"><path d="M-40 4 L-10 -4 L10 -4 L40 4 L40 10 L10 12 L-10 12 L-40 10Z" fill="#dfe5ec"/><rect x="-40" y="4" width="7" height="6" fill="#e23d2e"/><rect x="33" y="4" width="7" height="6" fill="#e23d2e"/><ellipse cx="0" cy="0" rx="8" ry="34" fill="#f4f7fb" stroke="#8a95a5"/><ellipse cx="0" cy="-9" rx="4" ry="9" fill="#2f7fd8"/><path d="M-16 28 L16 28 L14 34 L-14 34Z" fill="#c6cfdb"/><rect x="-7" y="16" width="14" height="4" fill="#e23d2e"/></g><g fill="#7ee08a"><rect x="148" y="8" width="4" height="16" rx="2"/><rect x="160" y="2" width="4" height="16" rx="2"/></g></svg>`; }
  const pics = {};
  const pic = k => pics[k] || (pics[k] = A[k].c.toDataURL());
  function menu() {
    state = 'menu'; unlocked = Math.min(5, Math.max(1, data().lvl || 1));
    K('card').innerHTML = `${logoSvg()}<h3>씽씽날아라</h3><p>구름 위를 날며 적 비행기를 물리쳐요!</p>
      ${A.ready ? `<div class="planes" role="group" aria-label="내 비행기 고르기">${PLANES.map(([k, n]) => `<button data-p="${k}" aria-pressed="${k === planeKey()}"><img src="${pic(k)}" alt=""><span>${n}</span></button>`).join('')}</div>` : ''}
      <div class="tips"><span>손가락으로 끌기</span><span>비행기 움직이기 (총은 자동)</span><span>P 아이템</span><span>총알이 세져요 (4단계까지)</span><span>폭탄 버튼</span><span>적 총알이 한 번에 사라져요</span></div>
      <div class="st">${STAGES.map((s, i) => `<button data-s="${i}" ${i + 1 > unlocked ? 'disabled' : ''} class="${i + 1 === unlocked ? 'cur' : ''}" aria-label="${i + 1}스테이지 ${s.n}${i + 1 > unlocked ? ' 잠김' : ''}"><b>${i + 1}</b>${s.n}</button>`).join('')}</div>
      <div class="acts"><button class="go" data-s="${unlocked - 1}">${unlocked}스테이지 출발!</button></div>`;
    K('menu').hidden = false; K('card').querySelector('.go').focus();
  }
  K('card').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.p) { api.save('fly', { plane: b.dataset.p }); applyAtlas(); sfx.tone([660, 880], .06, 'triangle', .08); menu(); return; }
    if (b.dataset.s) { startRun(+b.dataset.s); return; }
    const a = b.dataset.a;
    if (a === 'next') startStage(stage + 1);
    else if (a === 'resume') { K('menu').hidden = true; state = 'play'; last = 0; }
    else if (a === 'menu') { endRun(); menu(); }
    else if (a === 'quit') { endRun(); api.exit(); }
  });
  function startRun(s) { runScore = 0; lives = 3; bombs = 2; power = 1; startStage(s); }
  function startStage(s) {
    stage = s; score = 0; buildStageSprites(); applyAtlas(); resetStage();
    K('menu').hidden = true; state = 'play'; last = 0; hud();
    banner(`${stage + 1}스테이지`, STAGES[stage].n);
    sfx.tone([392, 523, 659], .09, 'triangle', .1);
  }
  function endRun() {
    if (vs) return;
    const total = runScore + score;
    if (total > 0) api.result('fly', total, { lvl: Math.max(data().lvl || 1, unlocked) });
    runScore = 0; score = 0;
  }

  /* ---------- 적 등장 ---------- */
  const WAVES = ['line', 'vee', 'ground', 'sideL', 'sideR', 'bomber', 'line', 'zig', 'ground', 'vee', 'bomber', 'sideL', 'sideR', 'zig'];
  function spawnWave(kind) {
    const d = diff();
    const pick = () => ['f1', 'f2', 'f3'][Math.floor(Math.random() * 3)];
    const ft = pick();
    const add = o => enemies.push(Object.assign({ t0: t, hp: 1, r: 16, type: ft, shoot: 0, score: 100 }, o));
    if (kind === 'line') { const x0 = 50 + Math.random() * (GW - 100); for (let i = 0; i < 5; i++) add({ path: 'dive', x0, y0: -30 - i * 34, vy: 95 * d, amp: 0, hp: 1 }); }
    if (kind === 'zig') { const x0 = 80 + Math.random() * (GW - 160); for (let i = 0; i < 5; i++) add({ path: 'dive', x0, y0: -30 - i * 34, vy: 85 * d, amp: 60, f: 2.2, type: ft, hp: 2 }); }
    if (kind === 'vee') { const x0 = GW / 2 + (Math.random() - .5) * 120; [[0, 0], [-30, -26], [30, -26], [-60, -52], [60, -52]].forEach(([dx, dy]) => add({ path: 'dive', x0: x0 + dx, y0: -30 + dy, vy: 80 * d, amp: 0, shootAt: .9 + Math.random() * .5 })); }
    if (kind === 'sideL' || kind === 'sideR') { const L = kind === 'sideL'; for (let i = 0; i < 4; i++) add({ path: 'arc', from: L ? -1 : 1, delay: i * .35, dur: 3.4 / d + 1, type: ft, hp: 2, shootAt: 1.2 }); }
    if (kind === 'ground' && A.ready) {
      const keys = ['g_tank1', 'g_tank2', 'g_gun', 'g_tower'], ix = 90 + Math.random() * (GW - 180), iy = -110;
      islands.push({ x: ix, y: iy, k: Math.floor(Math.random() * 3), s: 1.45, tmp: true, bare: true });
      const spots = [[-38, -6], [36, 4], [0, 26]], n = 2 + (stage > 2 ? 1 : 0);
      for (let i = 0; i < n; i++) { const k = keys[Math.floor(Math.random() * keys.length)]; enemies.push({ t0: t, path: 'ground', x0: ix + spots[i][0], y0: iy + spots[i][1], vx: 0, type: k, ground: true, hp: 5, r: 18, shoot: 2.4 / d, score: 300 }); }
    }
    if (kind === 'bomber') add({ path: 'hover', x0: 70 + Math.random() * (GW - 140), y0: -60, ty: 110 + Math.random() * 60, type: 'bomber', hp: Math.round(18 * d), r: SP.bomber ? SP.bomber.w * .34 : 34, score: 600, shoot: 1.4 / d, drop: 'P' });
  }
  function enemyPos(e) {
    const a = t - e.t0 - (e.delay || 0);
    if (a < 0) return null;
    if (e.path === 'dive') return { x: e.x0 + Math.sin(a * (e.f || 0)) * (e.amp || 0), y: e.y0 + a * e.vy };
    if (e.path === 'arc') { const k = a / e.dur; const x0 = e.from < 0 ? -30 : GW + 30, x2 = e.from < 0 ? GW + 30 : -30; const x = (1 - k) * (1 - k) * x0 + 2 * k * (1 - k) * (GW / 2) + k * k * x2; const y = (1 - k) * (1 - k) * 60 + 2 * k * (1 - k) * 330 + k * k * 120; return { x, y, done: k > 1 }; }
    if (e.path === 'ground') return { x: e.x0 + a * e.vx, y: e.y0 + a * 26 };
    if (e.path === 'hover') { const y = a < 2 ? e.y0 + (e.ty - e.y0) * Math.min(1, a / 2) : a < 9 ? e.ty + Math.sin(a) * 6 : e.ty + (a - 9) * 90; return { x: e.x0 + Math.sin(a * .7) * 30, y }; }
    return null;
  }
  function aimShot(x, y, spd, spread = 0, n = 1) {
    const base = Math.atan2(P.y - y, P.x - x);
    for (let i = 0; i < n; i++) { const a = base + (i - (n - 1) / 2) * spread; ebullets.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd }); }
  }

  /* ---------- 보스 ---------- */
  function spawnBoss() {
    boss = { x: GW / 2, y: -110, hp: Math.round(260 * (1 + stage * .45)), max: 0, t0: t, ph: 0, next: 1.5 };
    boss.max = boss.hp;
    banner('경고!', '거대 폭격기가 나타났어요', 1800);
    sfx.tone([220, 196, 220, 196], .18, 'square', .06);
  }
  function bossAct(dt) {
    const a = t - boss.t0;
    boss.y = a < 3 ? -110 + (150 + 110) * Math.min(1, a / 3) : 150 + Math.sin(a * .8) * 12;
    boss.x = GW / 2 + (a > 3 ? Math.sin(a * .5) * 70 : 0);
    if (a < 3) return;
    boss.next -= dt;
    if (boss.next <= 0) {
      const d = diff(), pat = boss.ph % 3;
      if (pat === 0) { aimShot(boss.x - 34, boss.y + 10, 120 * d, .22, 3); aimShot(boss.x + 34, boss.y + 10, 120 * d, .22, 3); boss.next = 1.3 / d; }
      if (pat === 1) { const n = 10 + stage * 2; for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2 + a; ebullets.push({ x: boss.x, y: boss.y + 20, vx: Math.cos(an) * 95 * d, vy: Math.sin(an) * 95 * d }); } boss.next = 1.6 / d; }
      if (pat === 2) { for (let i = 0; i < 4; i++) setTimeout(() => { if (boss && state === 'play') aimShot(boss.x, boss.y + 40, 150 * d); }, i * 140); boss.next = 1.4 / d; }
      boss.ph++;
    }
  }

  /* ---------- 터지기 ---------- */
  function explode(x, y, big) {
    const n = big ? 30 : 14;
    for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = (big ? 140 : 90) * (.3 + Math.random()); fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t0: t, life: .5 + Math.random() * .5, r: (big ? 6 : 4) + Math.random() * 4, kind: Math.random() < .35 ? 'smoke' : 'fire' }); }
    fx.push({ x, y, t0: t, life: .35, kind: 'flash', r: big ? 60 : 26 });
    if (A.ready) { fx.push({ x, y, t0: t, life: .4, kind: 'boom', k: big ? 1.7 : 1 }); fx.push({ x, y, t0: t + .3, life: .9, kind: 'puff', k: big ? 1.4 : .8, v: (Math.random() - .5) * 20 }); }
    sfx.noise(big ? .8 : .35, big ? .45 : .22, big ? 500 : 900);
  }
  function dropItem(x, y, kind) { items.push({ x, y, kind, t0: t, vx: (Math.random() - .5) * 30 }); }

  /* ---------- 폭탄 ---------- */
  function useBomb() {
    if (state !== 'play' || bombs <= 0) return;
    bombs--; bombFlash = t; invUntil = Math.max(invUntil, t + 1.6);
    ebullets.forEach(b => fx.push({ x: b.x, y: b.y, t0: t, life: .4, kind: 'spark', r: 5 }));
    ebullets = [];
    enemies.forEach(e => { const p = enemyPos(e); if (p && p.y > -20) e.hp -= 30; });
    if (boss && t - boss.t0 > 3) boss.hp -= 40;
    sfx.noise(1.1, .5, 300); sfx.tone([196, 147], .2, 'sawtooth', .06);
    hud();
  }
  q('[data-a=bomb]').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); useBomb(); });

  /* ---------- 조작 ---------- */
  let drag = null;
  cv.addEventListener('pointerdown', e => {
    if (state !== 'play') return; e.preventDefault();
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  });
  cv.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id || state !== 'play') return;
    const dx = (e.clientX - drag.x) / sc * 1.25, dy = (e.clientY - drag.y) / sc * 1.25;
    drag.x = e.clientX; drag.y = e.clientY;
    P.x = Math.max(16, Math.min(GW - 16, P.x + dx)); P.y = Math.max(40, Math.min(GH - 26, P.y + dy));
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
    K('card').innerHTML = `<h3>잠깐 멈춤</h3><p>${stage + 1}스테이지 · ${(runScore + score).toLocaleString('ko-KR')}점</p><div class="acts"><button class="go" data-a="resume">계속하기</button><button class="ghost" data-a="menu">스테이지 고르기</button><button class="ghost" data-a="quit">그만하기</button></div>`;
    K('menu').hidden = false;
  }
  q('[data-a=pause]').addEventListener('click', pause);

  /* ---------- 맞았을 때 ---------- */
  function playerHit() {
    if (t < invUntil) return;
    explode(P.x, P.y, true);
    if (vs) { score = Math.max(0, score - 500); power = Math.max(1, power - 1); invUntil = t + 2.4; ebullets = []; hud(); banner('으앗!', '점수 -500', 900); P.x = GW / 2; P.y = GH - 90; return; }
    lives--; power = Math.max(1, power - 1); invUntil = t + 2.4; ebullets = [];
    hud();
    if (lives <= 0) { gameOver(); return; }
    banner('으앗!', `목숨이 ${lives}개 남았어요`, 1200);
    P.x = GW / 2; P.y = GH - 90;
  }
  function gameOver() {
    state = 'over';
    const total = runScore + score, prev = data().best || 0;
    const best = total > 0 ? api.result('fly', total, { lvl: Math.max(data().lvl || 1, unlocked) }) : prev;
    runScore = 0; score = 0;
    sfx.tone([392, 330, 262, 196], .16, 'triangle', .1);
    setTimeout(() => api.modal(total > prev && total > 0 ? '새 최고점!' : '비행 끝!', `${stage + 1}스테이지에서 ${total.toLocaleString('ko-KR')}점\n최고점 ${best.toLocaleString('ko-KR')}`, [
      { label: '다시 하기', primary: true, onClick: () => startRun(stage) },
      { label: '그만하기', onClick: () => api.exit() }
    ]), 900);
  }
  function stageClear() {
    state = 'clear'; runScore += score; score = 0;
    if (stage + 2 > unlocked && stage < 4) unlocked = stage + 2;
    api.save('fly', { lvl: Math.max(data().lvl || 1, unlocked) });
    sfx.tone([523, 659, 784, 1046], .12, 'triangle', .12);
    const lastSt = stage >= 4;
    setTimeout(() => {
      K('card').innerHTML = `${logoSvg()}<h3>${lastSt ? '하늘을 지켰어요!' : `${stage + 1}스테이지 클리어!`}</h3><p>${lastSt ? '5스테이지를 모두 깼어요. 최고의 조종사예요!' : `다음은 「${STAGES[stage + 1].n}」이에요.`}<br>지금까지 ${runScore.toLocaleString('ko-KR')}점</p>
        <div class="acts">${lastSt ? '' : '<button class="go" data-a="next">다음 스테이지</button>'}<button class="ghost" data-a="menu">스테이지 고르기</button><button class="ghost" data-a="quit">그만하기</button></div>`;
      K('menu').hidden = false; K('card').querySelector('button').focus();
    }, 1400);
  }

  /* ---------- 한 프레임 ---------- */
  function update(dt) {
    stageTime += dt;
    // 키보드 이동
    const kx = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0), ky = (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0);
    if (kx || ky) { P.x = Math.max(16, Math.min(GW - 16, P.x + kx * 240 * dt)); P.y = Math.max(40, Math.min(GH - 26, P.y + ky * 240 * dt)); }
    // 쏘기
    P.fire -= dt;
    if (P.fire <= 0) {
      P.fire = .11;
      const shot = (dx, vx, kind = 'b') => bullets.push({ x: P.x + dx, y: P.y - 18, vx, vy: -560, kind, dmg: 1 });
      shot(-5, 0); shot(5, 0);
      if (power >= 2) { shot(-10, -90); shot(10, 90); }
      if (power >= 3) { shot(-14, 0); shot(14, 0); }
      if (power >= 4 && Math.floor(stageTime / .11) % 4 === 0) { bullets.push({ x: P.x - 20, y: P.y, vx: 0, vy: -320, kind: 'm', dmg: 3 }); bullets.push({ x: P.x + 20, y: P.y, vx: 0, vy: -320, kind: 'm', dmg: 3 }); }
      if (Math.floor(stageTime / .11) % 3 === 0) sfx.tone([1500], .02, 'square', .012);
    }
    // 배경
    scroll += dt;
    islands.forEach(i => { i.y += 26 * dt; if (i.y > GH + 80 && !i.tmp) { i.y = -80; i.x = Math.random() * GW; i.k = Math.floor(Math.random() * 3); } });
    islands = islands.filter(i => !i.tmp || i.y < GH + 140);
    clouds.forEach((c, i) => { c.y += c.v * (c.hi ? 1.8 : 1) * dt; if (c.y > GH + 80) clouds[i] = newCloud(-80); });
    // 적 등장
    const waveCount = vs ? (stageTime < 55 || V.bossDone ? 1e9 : 0) : 9 + stage * 2;
    if (vs && !boss && !V.bossDone && stageTime >= 55 && !V.bossSpawned) { V.bossSpawned = true; spawnBoss(); }
    if (!boss && waveIdx < waveCount && stageTime >= nextWave) { spawnWave(WAVES[(waveIdx + stage * 3) % WAVES.length]); waveIdx++; nextWave = stageTime + Math.max(1.8, 3.6 - stage * .35); }
    if (!vs && !boss && waveIdx >= waveCount && !enemies.length) spawnBoss();
    // 총알 이동
    bullets.forEach(b => {
      if (b.kind === 'm') { let near = null, nd = 1e9; enemies.forEach(e => { const p = enemyPos(e); if (p && p.y < b.y) { const d = Math.hypot(p.x - b.x, p.y - b.y); if (d < nd) { nd = d; near = p; } } }); if (boss) { const d = Math.hypot(boss.x - b.x, boss.y - b.y); if (d < nd) near = boss; } if (near) b.vx += Math.sign(near.x - b.x) * 600 * dt; b.vx *= .96; }
      b.x += b.vx * dt; b.y += b.vy * dt;
    });
    bullets = bullets.filter(b => b.y > -20 && b.x > -20 && b.x < GW + 20 && !b.dead);
    ebullets.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; });
    ebullets = ebullets.filter(b => b.y < GH + 20 && b.y > -40 && b.x > -20 && b.x < GW + 20);
    // 적
    for (const e of enemies) {
      const p = enemyPos(e); if (!p) continue; e.p = p;
      if (p.done || p.y > GH + 60) { e.gone = true; continue; }
      if (e.shootAt && t - e.t0 - (e.delay || 0) > e.shootAt && !e.shot && p.y > 0 && p.y < GH * .6) { e.shot = true; aimShot(p.x, p.y + 10, 130 * diff()); }
      if (e.shoot) { e.cd = (e.cd ?? .8) - dt; if (e.cd <= 0 && p.y > 20) { e.cd = e.shoot; aimShot(p.x, p.y + 20, 120 * diff(), .25, stage >= 2 ? 3 : 1); } }
      for (const b of bullets) { if (!b.dead && Math.hypot(b.x - p.x, b.y - p.y) < e.r + 4) { b.dead = true; e.hp -= b.dmg; e.flash = t; } }
      if (e.hp <= 0) { e.dead = true; explode(p.x, p.y, e.type === 'bomber' || e.ground); score += e.score; if (e.drop) dropItem(p.x, p.y, e.drop); else if (Math.random() < .09) { const r = Math.random(); dropItem(p.x, p.y, r < .2 ? 'B' : r < .3 ? 'H' : r < .42 ? 'S' : 'M'); } hud(); }
      else if (!e.ground && t >= invUntil && Math.hypot(P.x - p.x, P.y - p.y) < e.r + 6) { e.hp = 0; e.dead = true; explode(p.x, p.y, false); playerHit(); }
    }
    // 편대를 다 잡으면 P 아이템
    enemies = enemies.filter(e => !e.dead && !e.gone);
    // 보스
    if (boss) {
      bossAct(dt);
      const bossHit = b => { const sz = SP.boss, dx = b.x - boss.x, dy = b.y - boss.y; if (SP.bossKey === 'boss_ufo') return dx * dx / (sz.w * sz.w * .23) + dy * dy / (sz.h * sz.h * .18) < 1; if (!A.ready) return (Math.abs(dx) < 120 && Math.abs(dy) < 30) || (Math.abs(dx) < 18 && Math.abs(dy) < 80); return (Math.abs(dx) < sz.w * .47 && Math.abs(dy) < sz.h * .15) || (Math.abs(dx) < sz.w * .1 && Math.abs(dy) < sz.h * .46); };
      for (const b of bullets) { if (!b.dead && bossHit(b)) { if (t - boss.t0 > 3) { b.dead = true; boss.hp -= b.dmg; boss.flash = t; if (Math.random() < .2) fx.push({ x: b.x, y: b.y, t0: t, life: .25, kind: 'spark', r: 4 }); } } }
      if (boss.hp <= 0) {
        for (let i = 0; i < 8; i++) setTimeout(() => explode(boss ? boss.x + (Math.random() - .5) * 220 : GW / 2, boss ? boss.y + (Math.random() - .5) * 80 : 150, true), i * 140);
        score += 5000 * (stage + 1); hud(); ebullets = [];
        const bx = boss.x, by = boss.y;
        setTimeout(() => { boss = null; dropItem(bx, by, 'P'); }, 1200);
        boss.hp = 1e9; boss.dying = true;
        if (vs) setTimeout(() => { V.bossDone = true; }, 1300); else setTimeout(stageClear, 1300);
      }
    }
    // 적 총알 맞기 (판정은 작게)
    if (t >= invUntil) for (const b of ebullets) { if (Math.hypot(b.x - P.x, b.y - P.y) < 6) { playerHit(); break; } }
    // 아이템
    items.forEach(it => { it.y += 50 * dt; it.x += it.vx * dt; if (it.x < 14 || it.x > GW - 14) it.vx *= -1; const d = Math.hypot(it.x - P.x, it.y - P.y); if (d < 70) { it.x += (P.x - it.x) * dt * 4; it.y += (P.y - it.y) * dt * 4; } if (d < 20) { it.got = true; if (it.kind === 'P') { if (power < 4) power++; else score += 1000; banner(power >= 4 ? '파워 최고!' : `파워 ${power}!`, '', 700); } if (it.kind === 'B') bombs = Math.min(5, bombs + 1); if (it.kind === 'M') score += 300; if (it.kind === 'H') { if (vs) score += 500; else lives = Math.min(5, lives + 1); banner('목숨 +1', '', 700); } if (it.kind === 'S') { shieldUntil = t + 6; invUntil = Math.max(invUntil, t + 6); banner('방패!', '6초 동안 무적', 800); } sfx.tone([660, 880, 1100], .06, 'triangle', .1); hud(); } });
    items = items.filter(it => !it.got && it.y < GH + 20);
    fx = fx.filter(f => t - f.t0 < f.life);
  }

  function draw() {
    const c = ctx, st = STAGES[stage];
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#0f1c3a'; c.fillRect(0, 0, W, H);
    c.setTransform(R, 0, 0, R, ox * dpr, oy * dpr); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.save(); c.beginPath(); c.rect(0, 0, GW, GH); c.clip();
    // 바다 / 땅
    const g = c.createLinearGradient(0, 0, 0, GH); g.addColorStop(0, st.sea[0]); g.addColorStop(1, st.sea[1]); c.fillStyle = g; c.fillRect(0, 0, GW, GH);
    c.globalAlpha = .12; c.strokeStyle = '#fff'; c.lineWidth = 1;
    for (let i = 0; i < 18; i++) { const y = ((i * 41 + scroll * 26) % (GH + 40)) - 20, x = (i * 97) % GW; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, y - 3, x + 20, y); c.stroke(); }
    c.globalAlpha = 1;
    if (SP.islands) islands.forEach(i => { const s = SP.islands[i.k]; c.drawImage(s.c, i.x - s.w * i.s / 2, i.y - s.h * i.s / 2, s.w * i.s, s.h * i.s); if (A.ready && !i.bare) { const g = ST_GROUND[stage], d = A[g[i.k % g.length]], k = i.s * (d === A.bg_island ? .42 : .55); c.drawImage(d.c, i.x - d.w * k / 2, i.y - d.h * k * .62, d.w * k, d.h * k); } });
    if (false) islands.forEach(i => { const s = SP.islands[i.k]; c.drawImage(s.c, i.x - s.w * i.s / 2, i.y - s.h * i.s / 2, s.w * i.s, s.h * i.s); });
    // 땅 위 적 (구름 아래)
    enemies.forEach(e => { if (!e.p || !e.ground) return; const s = A[e.type]; c.drawImage(s.c, e.p.x - s.w / 2, e.p.y - s.h / 2, s.w, s.h); if (e.flash && t - e.flash < .06) { c.globalAlpha = .5; c.globalCompositeOperation = 'lighter'; c.drawImage(s.c, e.p.x - s.w / 2, e.p.y - s.h / 2, s.w, s.h); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; } });
    // 아래 구름
    const drawCl = hi => clouds.forEach(cl => { if (cl.hi !== hi) return; const s = SP.clouds[cl.k]; c.globalAlpha = hi ? .55 : .9; c.drawImage(s.c, cl.x - s.w * cl.s / 2, cl.y - s.h * cl.s / 2, s.w * cl.s, s.h * cl.s); });
    drawCl(false); c.globalAlpha = 1;
    // 그림자
    const shadow = (s, x, y, k = 1) => { c.globalAlpha = .28; c.drawImage(s.c, x - s.w * k * .42 + 14, y - s.h * k * .42 + 22, s.w * k * .84, s.h * k * .84); c.globalAlpha = 1; };
    enemies.forEach(e => { if (!e.p || e.ground) return; const s = SP[e.type + 'S'] || SP.f1S; shadow(s, e.p.x, e.p.y); });
    if (boss) shadow(SP.bossS, boss.x, boss.y);
    if (state !== 'over' || t - invUntil < 0) shadow(SP.playerS, P.x, P.y);
    // 아이템
    if (A.ready) items.forEach(it => { const pulse = 1 + Math.sin((t - it.t0) * 8) * .08, s = A[{ P: 'i_P', B: 'i_B', M: 'i_star', H: 'i_heart', S: 'i_shield' }[it.kind]]; c.drawImage(s.c, it.x - s.w * pulse / 2, it.y - s.h * pulse / 2, s.w * pulse, s.h * pulse); });
    else items.forEach(it => {
      const pulse = 1 + Math.sin((t - it.t0) * 8) * .08, col = it.kind === 'P' ? '#2f8fdc' : it.kind === 'B' ? '#e23d2e' : '#e0a800';
      c.save(); c.translate(it.x, it.y); c.scale(pulse, pulse);
      c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(0, 0, 12, 0, 7); c.fill();
      c.fillStyle = col; c.beginPath(); c.arc(0, 0, 10, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.font = '15px Jua, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(it.kind === 'M' ? '★' : it.kind, 0, 1);
      c.restore();
    });
    // 적
    enemies.forEach(e => { if (!e.p || e.ground) return; const s = SP[e.type]; c.drawImage(s.c, e.p.x - s.w / 2, e.p.y - s.h / 2, s.w, s.h); if (e.flash && t - e.flash < .06) { c.globalAlpha = .5; c.globalCompositeOperation = 'lighter'; c.drawImage(s.c, e.p.x - s.w / 2, e.p.y - s.h / 2, s.w, s.h); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; } if (!A.ready) propeller(c, e.p.x, e.p.y + s.h / 2 - 2, e.type === 'bomber' ? 0 : 6, e.type); });
    if (boss) {
      const s = SP.boss; c.drawImage(s.c, boss.x - s.w / 2, boss.y - s.h / 2, s.w, s.h);
      if (!A.ready) [-104, -62, 62, 104].forEach(ex => { c.globalAlpha = .35; c.fillStyle = '#ddd'; c.beginPath(); c.ellipse(boss.x - ex, boss.y + 28, 9 + Math.sin(t * 50) * 1.5, 2, 0, 0, 7); c.fill(); c.globalAlpha = 1; });
      if (boss.flash && t - boss.flash < .05) { c.globalAlpha = .35; c.globalCompositeOperation = 'lighter'; c.drawImage(s.c, boss.x - s.w / 2, boss.y - s.h / 2, s.w, s.h); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
    }
    // 내 총알
    bullets.forEach(b => {
      if (A.ready) { const s = b.kind === 'm' ? A.b_blue : A.b_green; c.save(); c.translate(b.x, b.y); c.rotate(Math.atan2(b.vx, -b.vy)); c.drawImage(s.c, -s.w / 2, -s.h / 2, s.w, s.h); c.restore(); return; }
      if (b.kind === 'm') { c.fillStyle = '#dfe5ec'; c.fillRect(b.x - 2, b.y - 8, 4, 12); c.fillStyle = '#e23d2e'; c.fillRect(b.x - 2, b.y - 9, 4, 3); c.fillStyle = 'rgba(255,190,80,.9)'; c.beginPath(); c.ellipse(b.x, b.y + 7, 2.2, 5 + Math.random() * 3, 0, 0, 7); c.fill(); return; }
      const gg = c.createLinearGradient(0, b.y - 12, 0, b.y + 10); gg.addColorStop(0, 'rgba(220,255,200,1)'); gg.addColorStop(.4, 'rgba(80,230,120,.95)'); gg.addColorStop(1, 'rgba(20,160,80,0)');
      c.fillStyle = gg; c.beginPath(); c.ellipse(b.x, b.y, 3.2, 11, Math.atan2(b.vx, -b.vy), 0, 7); c.fill();
    });
    // 내 비행기
    const blink = t < invUntil && Math.floor(t * 12) % 2 === 0;
    if (state !== 'over' && !blink) { const s = SP.player; c.drawImage(s.c, P.x - s.w / 2, P.y - s.h / 2, s.w, s.h); if (A.ready) { c.globalAlpha = .35; c.fillStyle = '#eef2f6'; c.beginPath(); c.ellipse(P.x, P.y - s.h / 2 + 3, 9 + Math.sin(t * 60) * 1.5, 1.8, 0, 0, 7); c.fill(); c.globalAlpha = 1; } else { propeller(c, P.x - 11, P.y - 33 + 24, 0, 'p'); propeller(c, P.x + 11, P.y - 33 + 24, 0, 'p'); } if (t < shieldUntil) { c.strokeStyle = `rgba(120,220,255,${.5 + Math.sin(t * 10) * .2})`; c.lineWidth = 3; c.beginPath(); c.arc(P.x, P.y, s.w * .62, 0, 7); c.stroke(); } }
    // 적 총알
    if (A.ready) ebullets.forEach(b => { const s = A.b_orange; c.fillStyle = 'rgba(255,140,60,.28)'; c.beginPath(); c.arc(b.x, b.y, 8, 0, 7); c.fill(); c.drawImage(s.c, b.x - s.w / 2, b.y - s.h / 2, s.w, s.h); });
    else ebullets.forEach(b => { c.fillStyle = 'rgba(255,90,120,.35)'; c.beginPath(); c.arc(b.x, b.y, 7, 0, 7); c.fill(); c.fillStyle = '#ff5a7a'; c.beginPath(); c.arc(b.x, b.y, 4.5, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x - 1, b.y - 1, 2, 0, 7); c.fill(); });
    // 효과
    fx.forEach(f => {
      const k = (t - f.t0) / f.life;
      if (f.kind === 'boom') { const fr = A['x' + Math.min(4, 1 + Math.floor(k * 4))]; c.globalAlpha = k > .85 ? (1 - k) * 6 : 1; c.drawImage(fr.c, f.x - fr.w * f.k / 2, f.y - fr.h * f.k / 2, fr.w * f.k, fr.h * f.k); c.globalAlpha = 1; return; }
      if (f.kind === 'puff') { if (k < 0) return; const fr = A['s' + Math.min(3, 1 + Math.floor(k * 3))]; c.globalAlpha = .75 * (1 - k); c.drawImage(fr.c, f.x + f.v * k - fr.w * f.k / 2, f.y + 20 * k - fr.h * f.k / 2, fr.w * f.k, fr.h * f.k); c.globalAlpha = 1; return; }
      if (f.kind === 'flash') { c.globalAlpha = 1 - k; const rg = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * (.6 + k)); rg.addColorStop(0, '#fff8d0'); rg.addColorStop(.4, '#ffb020'); rg.addColorStop(1, 'rgba(255,80,20,0)'); c.fillStyle = rg; c.beginPath(); c.arc(f.x, f.y, f.r * (.6 + k), 0, 7); c.fill(); }
      else if (f.kind === 'spark') { c.globalAlpha = 1 - k; c.fillStyle = '#fff3a0'; c.beginPath(); c.arc(f.x, f.y, f.r * (1 + k * 2), 0, 7); c.fill(); }
      else { const x = f.x + f.vx * (t - f.t0), y = f.y + f.vy * (t - f.t0); c.globalAlpha = (1 - k) * (f.kind === 'smoke' ? .6 : 1); c.fillStyle = f.kind === 'smoke' ? '#5d6470' : (k < .4 ? '#ffd447' : '#ff7a2a'); c.beginPath(); c.arc(x, y, f.r * (f.kind === 'smoke' ? 1 + k * 1.5 : 1 - k * .5), 0, 7); c.fill(); }
      c.globalAlpha = 1;
    });
    // 위 구름 (비행기 위로 지나감)
    drawCl(true); c.globalAlpha = 1;
    if (st.tint) { c.fillStyle = st.tint; c.fillRect(0, 0, GW, GH); }
    // 폭탄 번쩍
    if (bombFlash && t - bombFlash < .8) { const k = (t - bombFlash) / .8; c.globalAlpha = (1 - k) * .8; c.fillStyle = '#fff6d0'; c.fillRect(0, 0, GW, GH); c.globalAlpha = (1 - k); c.strokeStyle = '#ffb020'; c.lineWidth = 14 * (1 - k); c.beginPath(); c.arc(P.x, P.y, k * 520, 0, 7); c.stroke(); c.globalAlpha = 1; }
    // 보스 체력
    if (boss && !boss.dying && t - boss.t0 > 1) { c.fillStyle = 'rgba(10,20,50,.6)'; c.fillRect(40, 44, GW - 80, 10); c.fillStyle = '#ff5a5a'; c.fillRect(42, 46, (GW - 84) * Math.max(0, boss.hp / boss.max), 6); }
    c.restore();
  }
  function propeller(c, x, y, r, kind) {
    const w = kind === 'bomber' ? 0 : kind === 'p' ? 8 : 7;
    if (!w) return;
    c.globalAlpha = .45; c.fillStyle = '#e8edf2'; c.beginPath(); c.ellipse(x, y, w + Math.sin(t * 60) * 1.2, 1.6, 0, 0, 7); c.fill(); c.globalAlpha = 1;
  }

  function frame(ts) {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(.05, (ts - last) / 1000) : 0; last = ts;
    if (state === 'play' && (!document.hidden || vs)) { t += dt; update(dt); if (vs) vsTick(dt); }
    else if (state === 'menu' || state === 'clear') { t += dt * .5; scroll += dt * .5; if (clouds) clouds.forEach((cl, i) => { cl.y += cl.v * .4 * dt; if (cl.y > GH + 80) clouds[i] = newCloud(-80); }); }
    else if (state === 'over') { t += dt; fx = fx.filter(f => t - f.t0 < f.life); }
    if (W && P) draw();
  }

  /* ---------- 1:1 대전 ---------- */
  const V = { opp: 0, oppEnd: null, over: false, sent: 0, sec: -1, bossSpawned: false, bossDone: false, waitT: 0 };
  function oppUi() { const o = K('opp'); o.hidden = false; o.innerHTML = `<b>상대</b> ${V.opp.toLocaleString('ko-KR')}`; }
  function vsTick(dt) {
    if (V.over) return;
    if (vs.bot) { V.opp += Math.round((70 + Math.random() * 90) * dt * (1 + stage * .2)); oppUi(); }
    else if (t - V.sent > .5) { V.sent = t; vs.send({ e: 's', v: score }); }
    const sec = Math.ceil(90 - stageTime); if (sec !== V.sec) { V.sec = sec; hud(); if (sec <= 5 && sec > 0) sfx.tone([880], .05, 'square', .05); }
    if (stageTime >= 90) vsFinish();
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
  atlasP.then(ok => { if (!ok) return; buildAtlas(); applyAtlas(); if (state === 'menu') menu(); });
  if (vs) {
    q('[data-a=pause]').hidden = true; oppUi();
    vs.on(m => {
      if (V.over) return;
      if (m.e === 'left') { V.over = true; state = 'clear'; vs.end('win', '상대가 나갔어요.'); return; }
      if (m.e === 's') { V.opp = Math.max(0, m.v | 0); oppUi(); }
      if (m.e === 'end') { V.oppEnd = Math.max(0, m.v | 0); V.opp = V.oppEnd; oppUi(); if (V.decide) V.decide(); }
    });
    startRun(vs.seed % 3);
  } else menu();
  raf = requestAnimationFrame(frame);
  return { pause, destroy() { V.over = true; clearTimeout(V.waitT); cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); clearTimeout(bannerT); if (state === 'play' || state === 'pause') endRun(); } };
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.fly = { mount };
})();

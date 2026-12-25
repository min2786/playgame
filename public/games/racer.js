/* 꼬마 레이서 — 손가락으로 부드럽게 모는 입체 도로 경주 (V3 새로 만듦)
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const H = 640, HZ = 262, SEG = 200, RW = 640, CAMH = 1000, DEPTH = .84, DRAW = 120, PZ = CAMH * DEPTH * .72, MAXV = SEG * 52, LAPS = 2, NCAR = 5;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, ease = t => (-Math.cos(t * Math.PI) / 2) + .5;
const DIF = [{ n: '쉬움', v: .85 }, { n: '보통', v: .9 }, { n: '어려움', v: .95 }];
const TRACKS = [
  { id: 'beach', name: '바닷가 도로', sub: '부드러운 굽잇길', sky: ['#38a3f5', '#bfe6ff'], fog: [191, 230, 255], g: ['#f4dc9a', '#ecd088'], road: ['#6f747c', '#696e76'], rum: ['#ff5a5a', '#ffffff'], lane: '#f4f4f4', far: '#6cc4e8', near: '#58b77a', deco: ['palm', 'palm', 'umbrella', 'rock', 'bush'], sea: true,
    plan: [[60, 0, 0], [80, 2, 0], [50, 0, 20], [90, -3, 0], [60, 0, -20], [80, 3, 30], [70, -2, 0], [60, 0, 0], [90, 4, -30], [70, -3, 20], [60, 2, 0], [50, 0, 0]] },
  { id: 'forest', name: '숲속 언덕', sub: '오르락내리락 언덕길', sky: ['#59b9f0', '#e3f6d5'], fog: [214, 240, 214], g: ['#6fc45f', '#63b853'], road: ['#757067', '#6f6a61'], rum: ['#ffd43b', '#ffffff'], lane: '#fff6cf', far: '#6ea987', near: '#3f8f57', deco: ['pine', 'tree', 'pine', 'bush', 'flower', 'rock'],
    plan: [[50, 0, 0], [70, -3, 40], [60, 2, -40], [70, 4, 50], [50, 0, -30], [80, -4, 30], [60, 3, -50], [70, 0, 40], [80, -3, -20], [70, 5, 30], [60, -2, -40], [50, 0, 0]] },
  { id: 'city', name: '반짝 밤거리', sub: '빠르고 짜릿한 도심', sky: ['#120b3a', '#5a2a82'], fog: [58, 30, 100], g: ['#2b2456', '#27204e'], road: ['#30303c', '#2c2c38'], rum: ['#22d3ee', '#ff5fa2'], lane: '#ffe066', far: '#2a1d5e', near: '#1b143f', deco: ['build', 'lamp', 'build', 'sign', 'lamp'], night: true,
    plan: [[50, 0, 0], [70, 4, 0], [60, -5, 20], [80, 3, -20], [50, 0, 30], [80, -6, 0], [70, 5, -30], [60, 0, 0], [80, -4, 20], [70, 6, 0], [60, -3, -20], [50, 0, 0]] }
];
const CARCOL = [['#339af0', '#1864ab'], ['#ff6b6b', '#c92a2a'], ['#51cf66', '#2b8a3e'], ['#ffd43b', '#e67700'], ['#cc5de8', '#862e9c'], ['#ff922b', '#d9480f']];
const KARTS = [['파랑', 0], ['빨강', 1], ['초록', 2], ['보라', 4]];

/* ---------- 길 만들기 ---------- */
function buildTrack(T) {
  const S = []; let y = 0;
  const add = (curve, yy) => { const n = S.length; S.push({ i: n, p1: { y: y, z: n * SEG }, p2: { y: yy, z: (n + 1) * SEG }, curve, sprites: [], cars: [], alt: Math.floor(n / 3) % 2 }); y = yy; };
  for (const [len0, curve, hill] of T.plan) { const len = Math.round(len0 * 1.7), en = Math.round(len * .3), lv = en, hold = len - en - lv, y0 = y, y1 = y0 + hill * SEG, tot = len; let k = 0; const yAt = () => lerp(y0, y1, ease(++k / tot)); for (let i = 0; i < en; i++) add(curve * (i / en) * (i / en), yAt()); for (let i = 0; i < hold; i++) add(curve, yAt()); for (let i = 0; i < lv; i++) add(curve * (1 - (i / lv) * (i / lv)), yAt()); }
  // 처음과 끝 높이 잇기 (마지막 60칸에서 서서히 0으로)
  const n = S.length, ys = S.map(q => q.p1.y).concat([S[n - 1].p2.y]), y0 = ys[n - 60]; for (let q = n - 60; q <= n; q++) ys[q] = y0 * (1 - ease((q - (n - 60)) / 60)); S.forEach((q, i) => { q.p1.y = ys[i]; q.p2.y = ys[i + 1]; });
  let r = 12345; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 8; i < n; i += 2) { const side = rnd() < .5 ? -1 : 1, d = T.deco[Math.floor(rnd() * T.deco.length)]; S[i].sprites.push({ src: d, off: side * (1.35 + rnd() * (d === 'build' ? .5 : 1.6)) }); if (rnd() < .45) { const d2 = T.deco[Math.floor(rnd() * T.deco.length)]; S[i].sprites.push({ src: d2, off: -side * (1.4 + rnd() * 2) }); } }
  for (let i = 40; i < n - 30; i += 17 + Math.floor(rnd() * 14)) { const lane = [-.62, 0, .62][Math.floor(rnd() * 3)], kind = rnd(); if (kind < .62) { for (let j = 0; j < 4; j++) S[i + j * 4].sprites.push({ src: 'star', off: lane, pick: 1 }); } else if (kind < .82) S[i].pad = lane; else S[i].sprites.push({ src: 'cone', off: lane, hit: 1 }); }
  for (let i = 0; i < n; i++) if (Math.abs(S[i].curve) > 2.5 && i % 6 === 0) S[i].sprites.push({ src: S[i].curve > 0 ? 'arrowR' : 'arrowL', off: S[i].curve > 0 ? -1.25 : 1.25 });
  return S;
}

/* ---------- 그림 조각 ---------- */
function mk(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2; const g = cv.getContext('2d'); g.scale(2, 2); g.lineJoin = 'round'; g.lineCap = 'round'; draw(g, w, h); return { cv, w, h }; }
function carSprite(col, me) { return mk(150, 118, (g) => {
  const [c0, c1] = col;
  g.fillStyle = '#1b1d24'; window.ChoiMini.rr(g, 6, 58, 34, 52, 11); g.fill(); window.ChoiMini.rr(g, 110, 58, 34, 52, 11); g.fill(); g.strokeStyle = '#3a3f4b'; g.lineWidth = 2.5; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(9, 66 + i * 9); g.lineTo(37, 66 + i * 9); g.moveTo(113, 66 + i * 9); g.lineTo(141, 66 + i * 9); g.stroke(); }
  g.fillStyle = '#495057'; window.ChoiMini.rr(g, 48, 92, 14, 14, 5); g.fill(); window.ChoiMini.rr(g, 88, 92, 14, 14, 5); g.fill(); g.fillStyle = '#16181d'; g.beginPath(); g.arc(55, 99, 4, 0, 7); g.arc(95, 99, 4, 0, 7); g.fill();
  const bg = g.createLinearGradient(0, 40, 0, 104); bg.addColorStop(0, c0); bg.addColorStop(1, c1); g.fillStyle = bg; g.beginPath(); g.moveTo(34, 96); g.quadraticCurveTo(26, 96, 28, 84); g.lineTo(38, 54); g.quadraticCurveTo(42, 44, 54, 44); g.lineTo(96, 44); g.quadraticCurveTo(108, 44, 112, 54); g.lineTo(122, 84); g.quadraticCurveTo(124, 96, 116, 96); g.closePath(); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2.5; g.stroke();
  g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(44, 52); g.quadraticCurveTo(75, 46, 106, 52); g.lineTo(108, 60); g.quadraticCurveTo(75, 54, 42, 60); g.closePath(); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(75, 76, 13, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 2; g.stroke(); g.fillStyle = c1; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .6283 - 1.571, r = i % 2 ? 4 : 9; g.lineTo(75 + Math.cos(a) * r, 76 + Math.sin(a) * r); } g.closePath(); g.fill();
  g.fillStyle = '#ff3b3b'; window.ChoiMini.rr(g, 34, 84, 16, 7, 3); g.fill(); window.ChoiMini.rr(g, 100, 84, 16, 7, 3); g.fill();
  // 날개
  g.fillStyle = '#343a40'; g.fillRect(44, 30, 5, 18); g.fillRect(101, 30, 5, 18); const wg = g.createLinearGradient(0, 22, 0, 36); wg.addColorStop(0, c0); wg.addColorStop(1, c1); g.fillStyle = wg; window.ChoiMini.rr(g, 26, 22, 98, 13, 6); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; g.stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; window.ChoiMini.rr(g, 32, 24, 86, 4, 2); g.fill();
  // 운전자
  g.fillStyle = me ? '#ffd43b' : '#f1f3f5'; g.beginPath(); g.arc(75, 26, 19, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2.5; g.stroke(); g.fillStyle = c1; g.beginPath(); g.moveTo(70, 8); g.lineTo(80, 8); g.lineTo(82, 44); g.lineTo(68, 44); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(66, 17, 6, 3.5, -.6, 0, 7); g.fill();
}); }
const SPR = {};
function sprites() {
  if (SPR.star) return; const R = window.ChoiMini.rr;
  SPR.palm = mk(130, 220, g => { g.strokeStyle = '#8a5a22'; g.lineWidth = 13; g.beginPath(); g.moveTo(62, 216); g.quadraticCurveTo(52, 130, 70, 62); g.stroke(); g.strokeStyle = '#6e4420'; g.lineWidth = 2; for (let y = 80; y < 210; y += 16) { g.beginPath(); g.moveTo(55, y); g.lineTo(71, y - 4); g.stroke(); } [[-58, 24, '#2f9e44'], [58, 20, '#37b24d'], [-44, -22, '#40c057'], [46, -26, '#2f9e44'], [0, -46, '#51cf66'], [-20, 40, '#2b8a3e'], [26, 42, '#2b8a3e']].forEach(([dx, dy, c]) => { g.fillStyle = c; g.beginPath(); g.moveTo(70, 60); g.quadraticCurveTo(70 + dx * .5, 60 + dy - 26, 70 + dx, 60 + dy); g.quadraticCurveTo(70 + dx * .5, 60 + dy * .4 + 6, 70, 60); g.fill(); }); g.fillStyle = '#7a4a1c'; g.beginPath(); g.arc(64, 66, 6, 0, 7); g.arc(76, 68, 6, 0, 7); g.fill(); });
  SPR.pine = mk(120, 210, g => { g.fillStyle = '#7a4a1c'; g.fillRect(52, 160, 16, 50); [['#2b8a3e', 0], ['#2f9e44', 46], ['#37b24d', 92]].forEach(([c, y], i) => { g.fillStyle = c; g.beginPath(); g.moveTo(60, 4 + y * .7); g.lineTo(14 - i * 4 + 14, 90 + y * .8); g.lineTo(106 + i * 4 - 14, 90 + y * .8); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(60, 4 + y * .7); g.lineTo(40, 60 + y * .8); g.lineTo(60, 52 + y * .8); g.closePath(); g.fill(); }); });
  SPR.tree = mk(140, 190, g => { g.fillStyle = '#8a5a22'; g.fillRect(60, 110, 20, 80); g.fillStyle = '#2f9e44'; g.beginPath(); g.arc(70, 70, 56, 0, 7); g.fill(); g.fillStyle = '#40c057'; g.beginPath(); g.arc(52, 52, 34, 0, 7); g.arc(92, 66, 30, 0, 7); g.fill(); g.fillStyle = '#ff6b6b'; [[40, 84], [84, 40], [100, 92], [62, 104]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }); });
  SPR.bush = mk(110, 64, g => { g.fillStyle = '#2f9e44'; g.beginPath(); g.arc(30, 40, 26, 0, 7); g.arc(60, 30, 30, 0, 7); g.arc(86, 42, 24, 0, 7); g.fill(); g.fillStyle = '#51cf66'; g.beginPath(); g.arc(52, 24, 16, 0, 7); g.arc(26, 34, 12, 0, 7); g.fill(); g.fillRect(6, 44, 100, 20); });
  SPR.rock = mk(100, 66, g => { g.fillStyle = '#868e96'; g.beginPath(); g.moveTo(4, 66); g.lineTo(16, 26); g.lineTo(44, 6); g.lineTo(80, 20); g.lineTo(96, 66); g.fill(); g.fillStyle = '#adb5bd'; g.beginPath(); g.moveTo(22, 30); g.lineTo(44, 12); g.lineTo(58, 30); g.lineTo(34, 42); g.fill(); });
  SPR.flower = mk(100, 50, g => { [[18, '#ff8fb1'], [50, '#ffd43b'], [82, '#fff']].forEach(([x, c], i) => { g.strokeStyle = '#2f9e44'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 50); g.lineTo(x, 22); g.stroke(); g.fillStyle = c; for (let p = 0; p < 5; p++) { g.beginPath(); g.arc(x + Math.cos(p * 1.257) * 7, 18 + Math.sin(p * 1.257) * 7, 5.5, 0, 7); g.fill(); } g.fillStyle = '#f08c00'; g.beginPath(); g.arc(x, 18, 4, 0, 7); g.fill(); }); });
  SPR.umbrella = mk(130, 150, g => { g.strokeStyle = '#f1f3f5'; g.lineWidth = 5; g.beginPath(); g.moveTo(65, 30); g.lineTo(65, 148); g.stroke(); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#ff6b6b' : '#fff'; g.beginPath(); g.moveTo(65, 6); g.quadraticCurveTo(8 + i * 19 + 9, 10, 8 + i * 19, 60); g.lineTo(8 + (i + 1) * 19, 60); g.quadraticCurveTo(8 + (i + 1) * 19 - 4, 10, 65, 6); g.fill(); } g.fillStyle = '#4dabf7'; R(g, 24, 128, 82, 14, 6); g.fill(); });
  SPR.build = mk(170, 300, g => { const cs = ['#3b2f7a', '#2a2260']; g.fillStyle = cs[0]; g.fillRect(10, 40, 150, 260); g.fillStyle = cs[1]; g.fillRect(110, 40, 50, 260); g.fillStyle = '#5a48b0'; g.fillRect(10, 34, 150, 10); for (let y = 58; y < 290; y += 28) for (let x = 22; x < 150; x += 26) { g.fillStyle = (x * 7 + y * 3) % 5 < 2 ? '#ffe066' : (x + y) % 3 ? '#74c0fc' : '#241b55'; g.fillRect(x, y, 15, 17); } g.fillStyle = '#ff5fa2'; g.shadowColor = '#ff5fa2'; g.shadowBlur = 12; R(g, 46, 6, 78, 24, 6); g.fill(); g.shadowBlur = 0; g.fillStyle = '#fff'; R(g, 58, 14, 54, 8, 4); g.fill(); });
  SPR.lamp = mk(70, 230, g => { g.strokeStyle = '#495057'; g.lineWidth = 7; g.beginPath(); g.moveTo(18, 230); g.lineTo(18, 30); g.quadraticCurveTo(18, 14, 46, 16); g.stroke(); const gl = g.createRadialGradient(48, 24, 2, 48, 24, 26); gl.addColorStop(0, 'rgba(255,240,170,1)'); gl.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = gl; g.fillRect(20, 0, 50, 52); g.fillStyle = '#fff3bf'; g.beginPath(); g.ellipse(48, 22, 12, 7, 0, 0, 7); g.fill(); });
  SPR.sign = mk(130, 180, g => { g.fillStyle = '#495057'; g.fillRect(60, 80, 10, 100); g.shadowColor = '#22d3ee'; g.shadowBlur = 14; g.fillStyle = '#0b7285'; R(g, 6, 8, 118, 76, 12); g.fill(); g.shadowBlur = 0; g.strokeStyle = '#66d9e8'; g.lineWidth = 4; R(g, 10, 12, 110, 68, 10); g.stroke(); g.fillStyle = '#ffe066'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .6283 - 1.571, r = i % 2 ? 11 : 25; g.lineTo(65 + Math.cos(a) * r, 46 + Math.sin(a) * r); } g.fill(); });
  const arrow = dir => mk(90, 110, g => { g.fillStyle = '#495057'; g.fillRect(40, 60, 9, 50); g.fillStyle = '#ffd43b'; R(g, 6, 6, 78, 58, 8); g.fill(); g.strokeStyle = '#212529'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#212529'; g.save(); g.translate(45, 35); g.scale(dir, 1); for (let i = -1; i <= 0; i++) { g.beginPath(); g.moveTo(i * 22 + 2, -16); g.lineTo(i * 22 + 20, 0); g.lineTo(i * 22 + 2, 16); g.lineTo(i * 22 - 6, 16); g.lineTo(i * 22 + 10, 0); g.lineTo(i * 22 - 6, -16); g.fill(); } g.restore(); });
  SPR.arrowR = arrow(1); SPR.arrowL = arrow(-1);
  SPR.star = mk(60, 60, g => { g.fillStyle = 'rgba(255,224,90,.35)'; g.beginPath(); g.arc(30, 30, 28, 0, 7); g.fill(); g.fillStyle = '#ffd43b'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .6283 - 1.571, r = i % 2 ? 10 : 22; g.lineTo(30 + Math.cos(a) * r, 30 + Math.sin(a) * r); } g.closePath(); g.fill(); g.strokeStyle = '#b07a00'; g.lineWidth = 3; g.stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(24, 22, 5, 3, -.6, 0, 7); g.fill(); });
  SPR.cone = mk(50, 60, g => { g.fillStyle = '#e8590c'; g.beginPath(); g.moveTo(25, 2); g.lineTo(42, 50); g.lineTo(8, 50); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(17, 24); g.lineTo(33, 24); g.lineTo(36, 34); g.lineTo(14, 34); g.fill(); g.fillStyle = '#d9480f'; R(g, 2, 48, 46, 10, 4); g.fill(); });
  CARCOL.forEach((c, i) => { SPR['car' + i] = carSprite(c, false); SPR['me' + i] = carSprite(c, true); });
}
const WORLDW = { palm: 620, pine: 560, tree: 640, bush: 420, rock: 380, flower: 380, umbrella: 520, build: 900, lamp: 260, sign: 520, arrowR: 330, arrowL: 330, star: 190, cone: 170 };

const CSS = `
.rc .mk-ctl{pointer-events:none;justify-content:center;padding-bottom:calc(12px + env(safe-area-inset-bottom,0px))}
.rc .bst{pointer-events:auto;min-width:150px;height:60px;border-radius:30px;border:3px solid rgba(255,255,255,.7);background:linear-gradient(180deg,#868e96,#495057);color:#fff;font:inherit;font-size:19px;cursor:pointer;touch-action:none;box-shadow:0 5px 0 rgba(0,0,0,.35)}
.rc .bst.rdy{background:linear-gradient(180deg,#ffd43b,#f76707);color:#3b1d00;animation:rcp .7s infinite alternate}
@keyframes rcp{to{transform:scale(1.06)}}
@media (orientation:landscape) and (max-height:520px){.rc .mk-ctl{justify-content:flex-end}.rc .bst{min-width:118px;height:50px;font-size:16px}}
@media (prefers-reduced-motion:reduce){.rc .bst.rdy{animation:none}}
`;

function mount(el, api) {
  if (!document.getElementById('rc-css')) { const s = document.createElement('style'); s.id = 'rc-css'; s.textContent = CSS; document.head.appendChild(s); }
  const M = window.ChoiMini, data = () => api.data('racer');
  const k = M.make(el, api, { cls: 'rc', W: 360, H, flexW: 1500, bg: '#0e1a33', ctl: '<button class="bst" data-k="bst" data-b="1">부스터 🚀</button>',
    on(a, t) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); else if (a === 'opt') { cfg[t.dataset.n] = +t.dataset.v; api.save('racer', { cfg }); } },
    key(e, down) { if (e.key === 'ArrowLeft' || e.key === 'a') hold.l = down; else if (e.key === 'ArrowRight' || e.key === 'd') hold.r = down; else if (down && e.key === ' ') { e.preventDefault(); boost(); } } });
  const c = k.c, K = k.K, hold = { l: false, r: false }, cfg = Object.assign({ t: 0, d: 0, k: 0 }, data().cfg || {}); let G = null, ptr = null, demo = null;
  sprites();

  function menu() { G = null; k.play(false); const d = data(), b = d.bestRank || {};
    k.card(`<h3>꼬마 레이서</h3><p>손가락으로 차를 몰아 1등으로 들어와요!</p><div class="lab">어디서 달릴까요?</div>${k.opts('t', TRACKS.map((t, i) => [i, t.name, b[t.id] ? `최고 ${b[t.id]}등` : t.sub]), cfg.t)}<div class="lab">내 차</div>${k.opts('k', KARTS.map((x, i) => [i, x[0]]), cfg.k)}<div class="lab">상대 실력</div>${k.opts('d', DIF.map((x, i) => [i, x.n]), cfg.d)}<div class="how">· 화면을 누른 채 <b>좌우로 움직이면</b> 차가 손가락을 따라와요.<br>· <b>별</b> 3개를 모으면 부스터! 파란 화살표 판을 밟아도 빨라져요.<br>· 길 밖으로 나가거나 고깔에 부딪히면 느려져요.<br>· 두 바퀴를 먼저 돌면 이겨요.</div><button class="go" data-a="start">시작하기</button><p>완주 ${d.completed || 0}번 · 모은 별 ${d.stars || 0}개</p>`); }
  function start() {
    if (api.round && !api.round('한 판')) return; k.audio(); const T = TRACKS[cfg.t], S = buildTrack(T), len = S.length * SEG, me = KARTS[cfg.k][1], others = [0, 1, 2, 3, 4, 5].filter(i => i !== me);
    G = { T, S, len, pos: 0, x: 0, tx: 0, v: 0, lap: 0, time: 0, stars: 0, gauge: 0, boost: 0, state: 'count', count: 3.6, sky: 0, steer: 0, bump: 0, shake: 0, off: false, fx: [], rank: NCAR + 1, me, done: false, got: 0,
      cars: others.map((ci, i) => ({ z: PZ + SEG * (3 + i * 2.5), x: [-.62, .62, 0, -.62, .62][i], bx: [-.62, .62, 0, -.62, .62][i], v: 0, base: MAXV * (DIF[cfg.d].v + i * .022), col: ci, lap: 0, ph: i * 1.7, fin: 0 })) };
    k.card(null); k.play(true); bstDraw(); }
  function bstDraw() { const b = K('bst'); b.classList.toggle('rdy', G && G.gauge >= 3); b.textContent = G && G.gauge >= 3 ? '부스터 🚀' : `별 ${G ? G.gauge : 0}/3`; }
  function boost() { if (!G || G.state !== 'race' || G.gauge < 3 || k.paused) return; G.gauge = 0; G.boost = 2.4; bstDraw(); k.blip('sawtooth', 200, 900, .5, .12); k.noise(.8, .2, 900, 0, .5); }
  K('bst').addEventListener('pointerdown', e => { e.preventDefault(); k.audio(); boost(); });
  const total = o => o.lap * G.len + o.z;
  function finish() { G.state = 'done'; G.done = true; const d = data(), rank = G.rank, st = rank === 1 ? 3 : rank === 2 ? 2 : rank === 3 ? 1 : 0, pts = (NCAR + 2 - rank) * 400 + G.stars * 20 + Math.max(0, Math.round(110 - G.time)) * 10, br = Object.assign({}, d.bestRank || {}); br[G.T.id] = Math.min(br[G.T.id] || 9, rank);
    api.save('racer', { bestRank: br }); const best = api.result('racer', pts, { completed: (d.completed || 0) + 1, stars: (d.stars || 0) + G.stars }); if (rank <= 3) k.tune([523, 659, 784, 1047, 1319], .1, 'square', .08); else k.tune([392, 440, 523], .14);
    k.msg(rank === 1 ? '1등!' : rank + '등!', '결승선 통과', 1700); k.later(() => { k.play(false); k.result(rank === 1 ? '우승이에요! 🏆' : rank <= 3 ? `${rank}등! 시상대에 올랐어요` : `${rank}등으로 들어왔어요`, `${G.T.name} · ${'★'.repeat(st)}${'☆'.repeat(3 - st)}`, [[rank + '등', `${NCAR + 1}대 가운데`], [G.time.toFixed(1) + '초', '걸린 시간'], [k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수']]); }, 2000); }

  k.cv.addEventListener('pointerdown', e => { if (!G) return; k.audio(); ptr = e.pointerId; try { k.cv.setPointerCapture(ptr); } catch (x) {} G.tx = (k.pt(e).x / k.W - .5) * 2.7; });
  k.cv.addEventListener('pointermove', e => { if (G && (e.pointerId === ptr || e.pointerType === 'mouse')) G.tx = (k.pt(e).x / k.W - .5) * 2.7; });
  const up = e => { if (e.pointerId === ptr) ptr = null; }; k.cv.addEventListener('pointerup', up); k.cv.addEventListener('pointercancel', up);

  function update(dt) {
    const S = G.S, N = S.length;
    if (G.state === 'count') { const b = Math.ceil(G.count - .6); G.count -= dt; const a = Math.ceil(G.count - .6); if (a !== b) { if (a > 0) k.blip('square', 440, 440, .15, .09); else { k.blip('square', 880, 880, .4, .1); G.state = 'race'; k.msg('출발!', '', 800); } } }
    const racing = G.state === 'race', sp = G.v / MAXV, pseg = S[Math.floor((G.pos + PZ) / SEG) % N];
    if (racing || G.state === 'done') {
      const kd = (hold.r ? 1 : 0) - (hold.l ? 1 : 0); if (kd) G.tx = clamp(G.tx + kd * 2.6 * dt, -1.35, 1.35); if (G.state === 'done') G.tx = clamp(G.tx, -.5, .5);
      const want = clamp(G.tx, -1.45, 1.45), dx = want - G.x, mv = clamp(dx, -3.4 * dt, 3.4 * dt) * (.35 + .65 * Math.min(1, sp * 1.6)); G.x += mv; G.steer += (clamp(dx * 2.2, -1, 1) - G.steer) * Math.min(1, dt * 10);
      G.x -= pseg.curve * sp * sp * dt * .46; G.x = clamp(G.x, -1.9, 1.9);
      G.off = Math.abs(G.x) > 1.08; G.boost = Math.max(0, G.boost - dt); const top = MAXV * (G.state === 'done' ? .5 : G.boost > 0 ? 1.32 : 1) * (G.off ? .42 : 1);
      if (G.v < top) G.v = Math.min(top, G.v + MAXV * (G.boost > 0 ? 1.4 : .42) * dt); else G.v = Math.max(top, G.v - MAXV * (G.off ? 1.5 : .5) * dt);
      G.pos += G.v * dt; G.sky += pseg.curve * sp * dt * .12; if (racing) G.time += dt; G.bump = Math.max(0, G.bump - dt);
      if (G.pos >= G.len) { G.pos -= G.len; G.lap++; if (racing) { if (G.lap >= LAPS) { finish(); } else { k.msg('마지막 바퀴!', '', 1100); k.tune([659, 784, 1047], .08); } } }
      // 별·고깔·화살표 판
      const cur = Math.floor((G.pos + PZ) / SEG) % N; let from = G.lastSeg == null ? cur : G.lastSeg; if ((cur - from + N) % N > 6) from = cur; G.lastSeg = cur;
      for (let q = from; ; q = (q + 1) % N) { const ps = S[q];
      for (const s of ps.sprites) { if (s.pick && !s.gone && Math.abs(s.off - G.x) < .36) { s.gone = true; G.stars++; G.got = .3; if (G.gauge < 3) { G.gauge++; bstDraw(); if (G.gauge === 3) k.msg('부스터 준비!', '아래 단추를 눌러요', 900); } k.blip('triangle', 880 + G.gauge * 120, 1500, .09, .08); } else if (s.hit && !s.gone && Math.abs(s.off - G.x) < .3 && G.boost <= 0) { s.gone = true; G.v *= .45; G.shake = .3; k.noise(.2, .25, 500); k.blip('square', 200, 90, .2, .1); } }
      if (ps.pad != null && Math.abs(ps.pad - G.x) < .4 && G.boost < 1) { G.boost = 1.5; k.blip('sawtooth', 300, 1000, .35, .1); }
      if (q === cur) break; }
      if (G.off && sp > .2 && Math.random() < .5) G.fx.push({ x: k.W / 2 + (Math.random() - .5) * 60, y: 520, vx: (Math.random() - .5) * 120, vy: -40 - Math.random() * 60, t: 0, col: G.T.night ? 'rgba(160,140,220,' : 'rgba(210,180,120,' });
    }
    // 상대 차
    const mt = G.lap * G.len + G.pos + PZ; let ahead = 0;
    G.cars.forEach((o, i) => { if (G.state !== 'count') { const gap = (mt - total(o)) / (SEG * 260), tv = o.fin ? MAXV * .5 : o.base * (1 + clamp(gap, -.08, .14)); o.v += (tv - o.v) * Math.min(1, dt * 1.2); o.z += o.v * dt; if (o.z >= G.len) { o.z -= G.len; o.lap++; if (o.lap >= LAPS && !o.fin) o.fin = 1; } o.x = o.bx + Math.sin(G.time * .5 + o.ph) * .16; }
      if (total(o) > mt) ahead++;
      const dz = total(o) - mt; if (racing && Math.abs(dz) < SEG * 1.3 && Math.abs(o.x - G.x) < .44 && G.bump <= 0 && G.boost <= 0) { if (dz > 0 && G.v > o.v) G.v = o.v * .82; G.tx = G.x + (G.x < o.x ? -.3 : .3); G.bump = .5; G.shake = .2; k.noise(.12, .22, 700); k.blip('square', 260, 140, .12, .09); } });
    if (!G.done) G.rank = ahead + 1;
    G.shake = Math.max(0, G.shake - dt); G.got = Math.max(0, G.got - dt);
  }

  function render(now, pos, px, T, S, cars, me) {
    const Wd = k.W, N = S.length, len = N * SEG, base = S[Math.floor(pos / SEG) % N], bp = (pos % SEG) / SEG, ps = S[Math.floor((pos + PZ) / SEG) % N], pp = ((pos + PZ) % SEG) / SEG, py = lerp(ps.p1.y, ps.p2.y, pp), camY = py + CAMH, half = Wd / 2, cs = RW / 2000 * 1.5;
    // 하늘
    const sk = c.createLinearGradient(0, 0, 0, HZ + 40); sk.addColorStop(0, T.sky[0]); sk.addColorStop(1, T.sky[1]); c.fillStyle = sk; c.fillRect(0, 0, Wd, H); const so = (G ? G.sky : now * .01);
    if (T.night) { for (let i = 0; i < 50; i++) { c.fillStyle = `rgba(255,255,255,${.4 + .5 * Math.sin(now * 2 + i)})`; c.fillRect(((i * 97.3 - so * 60) % Wd + Wd) % Wd, (i * 41.7) % (HZ - 30), 1.6, 1.6); } c.fillStyle = '#fff3bf'; c.beginPath(); c.arc(Wd * .76, 84, 24, 0, 7); c.fill(); c.fillStyle = T.sky[0]; c.beginPath(); c.arc(Wd * .76 + 10, 78, 20, 0, 7); c.fill(); }
    else { const gl = c.createRadialGradient(Wd * .74, 86, 6, Wd * .74, 86, 80); gl.addColorStop(0, 'rgba(255,250,200,.9)'); gl.addColorStop(1, 'rgba(255,250,200,0)'); c.fillStyle = gl; c.fillRect(Wd * .74 - 80, 6, 160, 160); c.fillStyle = '#fff7c2'; c.beginPath(); c.arc(Wd * .74, 86, 26, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 5; i++) { const x = ((i * 190 - so * 90) % (Wd + 200) + Wd + 200) % (Wd + 200) - 100, y = 60 + (i * 53) % 110, s = .7 + (i % 3) * .25; c.beginPath(); c.ellipse(x, y, 40 * s, 13 * s, 0, 0, 7); c.ellipse(x - 20 * s, y - 8 * s, 20 * s, 13 * s, 0, 0, 7); c.ellipse(x + 14 * s, y - 12 * s, 24 * s, 16 * s, 0, 0, 7); c.fill(); } }
    const ridge = (par, baseY, amp, wl, col, city) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, HZ + 20); for (let x = 0; x <= Wd + 12; x += 12) { const wx = x + so * par; let y = baseY - Math.abs(Math.sin(wx / wl)) * amp - Math.sin(wx / wl * 2.3 + 1) * amp * .3; if (city) y = baseY - (Math.floor(wx / 26) * 37 % 5) * amp * .22 - amp * .2; c.lineTo(x, y); } c.lineTo(Wd, HZ + 20); c.fill(); };
    ridge(160, HZ - 4, 56, 90, T.far, T.night); ridge(320, HZ + 4, 30, 60, T.near, T.night);
    if (T.night) { for (let i = 0; i < 40; i++) { const x = ((i * 23.7 - so * 160) % Wd + Wd) % Wd; c.fillStyle = i % 3 ? '#ffe066' : '#74c0fc'; c.fillRect(x, HZ - 8 - (i * 13) % 40, 2, 3); } }
    if (T.sea) { c.fillStyle = '#2f9be0'; c.fillRect(0, HZ - 6, Wd, 30); c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 8; i++) c.fillRect(((i * 70 - so * 200 + now * 8) % Wd + Wd) % Wd, HZ + 2 + (i % 3) * 5, 22, 1.6); }
    c.fillStyle = T.g[0]; c.fillRect(0, HZ + 18, Wd, H);
    // 길
    let maxy = H, x = 0, dx = -(base.curve * bp) * cs; const proj = (p, wx, cz, out) => { const zz = p.z - cz, sc = DEPTH / zz; out.sc = sc; out.z = zz; out.x = half + sc * (wx - px * RW) * 180; out.y = HZ - sc * (p.y - camY) * 180; out.w = sc * RW * 180; return out; }, a = {}, b = {}, drawn = [];
    for (let n = 0; n < DRAW; n++) { const s = S[(base.i + n) % N], loop = s.i < base.i ? len : 0; proj(s.p1, x, pos - loop, a); proj(s.p2, x + dx, pos - loop, b); const sx = x; x += dx; dx += s.curve * cs; s.clip = maxy; s.sx = a.x; s.sy = a.y; s.ssc = a.sc; s.vis = a.z > DEPTH * 40;
      if (a.z <= DEPTH * 60 || b.y >= a.y || b.y >= maxy) { drawn.push(s); continue; }
      const y1 = Math.min(a.y, H), y2 = b.y, f = n / DRAW, fog = f * f; c.fillStyle = T.g[s.alt]; c.fillRect(0, y2, Wd, y1 - y2 + 1);
      const quad = (x1, w1, x2, w2, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x1 - w1, a.y); c.lineTo(x1 + w1, a.y); c.lineTo(x2 + w2, b.y); c.lineTo(x2 - w2, b.y); c.fill(); };
      quad(a.x, a.w * 1.13, b.x, b.w * 1.13, T.rum[s.alt]); quad(a.x, a.w, b.x, b.w, T.road[s.alt]);
      if (s.alt) { c.fillStyle = T.lane; [-1 / 3, 1 / 3].forEach(l => { c.beginPath(); c.moveTo(a.x + a.w * l - a.w * .014, a.y); c.lineTo(a.x + a.w * l + a.w * .014, a.y); c.lineTo(b.x + b.w * l + b.w * .014, b.y); c.lineTo(b.x + b.w * l - b.w * .014, b.y); c.fill(); }); }
      if (s.i < 3) { const cw = a.w / 5; for (let q = 0; q < 10; q++) { c.fillStyle = (q + s.i) % 2 ? '#fff' : '#111'; c.beginPath(); c.moveTo(a.x - a.w + q * cw, a.y); c.lineTo(a.x - a.w + (q + 1) * cw, a.y); c.lineTo(b.x - b.w + (q + 1) * b.w / 5, b.y); c.lineTo(b.x - b.w + q * b.w / 5, b.y); c.fill(); } }
      if (s.pad != null) { const pxa = a.x + a.w * s.pad, pxb = b.x + b.w * s.pad; c.fillStyle = '#22d3ee'; c.beginPath(); c.moveTo(pxa - a.w * .26, a.y); c.lineTo(pxa + a.w * .26, a.y); c.lineTo(pxb + b.w * .26, b.y); c.lineTo(pxb - b.w * .26, b.y); c.fill(); c.fillStyle = `rgba(255,255,255,${.6 + .4 * Math.sin(now * 12)})`; c.beginPath(); c.moveTo(pxa - a.w * .16, a.y); c.lineTo(pxb, b.y); c.lineTo(pxa + a.w * .16, a.y); c.lineTo(pxa, (a.y + b.y) / 2 + (a.y - b.y) * .2); c.fill(); }
      if (fog > .02) { c.fillStyle = `rgba(${T.fog[0]},${T.fog[1]},${T.fog[2]},${fog * .9})`; c.fillRect(0, y2, Wd, y1 - y2 + 1); }
      maxy = b.y; drawn.push(s); }
    // 길가 물건과 차 (먼 것부터)
    cars.forEach(o => { S[Math.floor(o.z / SEG) % N].cars.length = 0; }); cars.forEach(o => { S[Math.floor(o.z / SEG) % N].cars.push(o); });
    for (let n = drawn.length - 1; n >= 0; n--) { const s = drawn[n]; if (!s.vis) { s.cars.length = 0; continue; } const sc = s.ssc, f = n / DRAW;
      const put = (spr, off, ww, bob) => { const dw = ww * sc * 180, dh = dw * spr.h / spr.w, dx2 = s.sx + sc * off * RW * 180 - dw / 2, dy = s.sy - dh - (bob || 0) * sc * 180; if (dx2 > Wd || dx2 + dw < 0 || dy >= s.clip) return; const vis = Math.min(dh, s.clip - dy); if (vis <= 0) return; c.globalAlpha = f > .75 ? Math.max(0, 1 - (f - .75) * 4) : 1; c.drawImage(spr.cv, 0, 0, spr.cv.width, spr.cv.height * vis / dh, dx2, dy, dw, vis); c.globalAlpha = 1; };
      for (const sp of s.sprites) { if (sp.gone) continue; put(SPR[sp.src], sp.off, WORLDW[sp.src], sp.pick ? 90 + Math.sin(now * 5 + s.i) * 30 : 0); }
      for (const o of s.cars) put(SPR['car' + o.col], o.x, 330, 0); s.cars.length = 0; }
    if (me != null) { // 내 차
      const sp = G ? G.v / MAXV : .6, st = G ? G.steer : Math.sin(now) * .4, bob = Math.sin(now * 40) * sp * 1.4 + (G && G.off ? Math.sin(now * 70) * 2.5 : 0), cx = half, cy = 520 + bob, spr = SPR['me' + me], w = 96, h = w * spr.h / spr.w;
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(cx, cy + 4, 50, 10, 0, 0, 7); c.fill();
      if (G && G.boost > 0) { for (let i = 0; i < 2; i++) { const fx = cx + (i ? 13 : -13) + st * 8, fl = 22 + Math.random() * 22; const gr = c.createLinearGradient(0, cy - 8, 0, cy + fl); gr.addColorStop(0, '#fff'); gr.addColorStop(.4, '#ffd43b'); gr.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(fx - 6, cy - 10); c.quadraticCurveTo(fx, cy + fl * 1.4, fx + 6, cy - 10); c.fill(); } }
      c.save(); c.translate(cx, cy); c.transform(1, 0, -st * .16, 1, st * 5, 0); c.rotate(st * .07); c.drawImage(spr.cv, -w / 2, -h + 6, w, h); c.restore();
      if (G && G.boost > 0) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; for (let i = 0; i < 14; i++) { const an = (i * 2.4 + now * 3) % 6.28, r0 = 150 + (i * 37) % 90, r1 = r0 + 60; c.beginPath(); c.moveTo(half + Math.cos(an) * r0, 420 + Math.sin(an) * r0 * 1.2); c.lineTo(half + Math.cos(an) * r1, 420 + Math.sin(an) * r1 * 1.2); c.stroke(); } }
    }
  }

  k.loop((dt, now) => {
    const Wd = k.W;
    if (!G) { if (!demo) demo = { T: TRACKS[cfg.t], S: buildTrack(TRACKS[cfg.t]), i: cfg.t, pos: 0 }; if (demo.i !== cfg.t) demo = { T: TRACKS[cfg.t], S: buildTrack(TRACKS[cfg.t]), i: cfg.t, pos: 0 }; demo.pos = (demo.pos + MAXV * .5 * .016) % (demo.S.length * SEG); render(now, demo.pos, 0, demo.T, demo.S, [], KARTS[cfg.k][1]); return; }
    if (dt) update(dt);
    c.save(); if (G.shake > 0) c.translate((Math.random() - .5) * 9, (Math.random() - .5) * 6);
    render(now, G.pos, G.x, G.T, G.S, G.cars, G.me);
    for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; if (f.t > .5) { G.fx.splice(i, 1); continue; } f.x += f.vx * dt; f.y += f.vy * dt; c.fillStyle = f.col + (1 - f.t / .5) * .7 + ')'; c.beginPath(); c.arc(f.x, f.y, 5 + f.t * 16, 0, 7); c.fill(); }
    c.restore();
    // 알림판
    c.fillStyle = 'rgba(8,18,38,.8)'; M.rr(c, 8, 8, 86, 54, 16); c.fill(); M.text(c, k, String(G.rank), 36, 36, 36, G.rank === 1 ? '#ffd43b' : '#fff'); M.text(c, k, '등', 62, 42, 16, '#fff'); M.text(c, k, `/ ${NCAR + 1}`, 76, 22, 11, '#b9c6e0');
    c.fillStyle = 'rgba(8,18,38,.8)'; M.rr(c, 102, 8, Wd - 102 - 60, 54, 16); c.fill(); const bw = Wd - 102 - 60 - 24; M.text(c, k, `${Math.min(LAPS, G.lap + 1)}/${LAPS}바퀴`, 114, 23, 13, '#fff', 'left'); M.text(c, k, G.time.toFixed(1) + '초', 114 + bw, 23, 13, '#ffd43b', 'right');
    c.fillStyle = 'rgba(255,255,255,.2)'; M.rr(c, 114, 38, bw, 10, 5); c.fill(); const prog = o => clamp(o / (G.len * LAPS), 0, 1); G.cars.forEach(o => { c.fillStyle = CARCOL[o.col][0]; c.beginPath(); c.arc(114 + bw * prog(total(o) - PZ), 43, 4, 0, 7); c.fill(); }); c.fillStyle = '#fff'; c.beginPath(); c.arc(114 + bw * prog(G.lap * G.len + G.pos), 43, 6.5, 0, 7); c.fill(); c.fillStyle = CARCOL[G.me][0]; c.beginPath(); c.arc(114 + bw * prog(G.lap * G.len + G.pos), 43, 4.5, 0, 7); c.fill();
    c.fillStyle = 'rgba(8,18,38,.8)'; M.rr(c, 8, 70, 96, 30, 12); c.fill(); for (let i = 0; i < 3; i++) { c.fillStyle = i < G.gauge ? '#ffd43b' : 'rgba(255,255,255,.22)'; c.beginPath(); for (let q = 0; q < 10; q++) { const an = q * .6283 - 1.571, r = (q % 2 ? 4.5 : 10) * (i < G.gauge && G.got > 0 && i === G.gauge - 1 ? 1.3 : 1); c.lineTo(28 + i * 28 + Math.cos(an) * r, 85 + Math.sin(an) * r); } c.fill(); }
    if (G.state === 'count') { const n = Math.ceil(G.count - .6); if (n > 0) { const fr = (G.count - .6) % 1; c.globalAlpha = Math.min(1, fr * 3); M.text(c, k, String(n), Wd / 2, 250, 110 + (1 - fr) * 30, '#ffd43b', 'center', '#0a1830'); c.globalAlpha = 1; } M.text(c, k, '화면을 누른 채 좌우로 움직여요', Wd / 2, 380, 15, '#fff', 'center', 'rgba(8,18,38,.85)'); }
    if (G.off && G.state === 'race') M.text(c, k, '길 안으로!', Wd / 2, 430, 18, '#fff', 'center', '#e03131');
  });
  menu();
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.racer = { mount, _t: { buildTrack, TRACKS } };
})();

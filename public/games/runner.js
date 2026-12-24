/* 최씨네 달려라 멍멍 — 장애물을 뛰어넘는 달리기
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const H = 640, GY = 500, PX = 96, G0 = 1900, GH = 1250, JV = 640, JV2 = 570, M2PX = 40;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const THEMES = [
  { n: '풀밭', sky: [[120, 200, 255], [214, 241, 255]], sun: [255, 244, 180], far: [142, 206, 150], near: [92, 180, 104], grass: [112, 204, 92], dirt: [150, 100, 58], dirt2: [124, 80, 44], tree: [52, 140, 78], night: 0 },
  { n: '노을 언덕', sky: [[255, 150, 110], [255, 222, 160]], sun: [255, 236, 170], far: [214, 140, 120], near: [176, 104, 96], grass: [222, 170, 80], dirt: [150, 88, 60], dirt2: [118, 66, 46], tree: [150, 84, 70], night: 0 },
  { n: '별밤 숲', sky: [[18, 24, 70], [64, 70, 140]], sun: [240, 244, 255], far: [44, 62, 120], near: [30, 50, 98], grass: [60, 140, 120], dirt: [58, 62, 100], dirt2: [42, 46, 80], tree: [22, 40, 84], night: 1 },
  { n: '눈 마을', sky: [[150, 196, 240], [232, 244, 255]], sun: [255, 255, 255], far: [206, 224, 244], near: [176, 204, 234], grass: [244, 250, 255], dirt: [150, 170, 200], dirt2: [124, 146, 180], tree: [96, 150, 150], night: 0 }
];
const rgb = (a, al) => al == null ? `rgb(${a[0] | 0},${a[1] | 0},${a[2] | 0})` : `rgba(${a[0] | 0},${a[1] | 0},${a[2] | 0},${al})`;
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

const CSS = `
.rn .mk-ctl{pointer-events:none;justify-content:space-between;padding-bottom:calc(14px + env(safe-area-inset-bottom,0px))}
.rn .rb{pointer-events:auto;width:104px;height:68px;border-radius:22px;border:3px solid rgba(255,255,255,.6);background:rgba(8,18,38,.55);color:#fff;font:inherit;font-size:19px;cursor:pointer;touch-action:none}
.rn .rb.dn{background:#ffd43b;color:#0a1830}
.rn .rb.j{background:rgba(232,89,12,.8)}
`;

function mount(el, api) {
  if (!document.getElementById('rn-css')) { const s = document.createElement('style'); s.id = 'rn-css'; s.textContent = CSS; document.head.appendChild(s); }
  const M = window.ChoiMini, data = () => api.data('runner');
  const k = M.make(el, api, { cls: 'rn', W: 360, H, flexW: 980, bg: '#0e1a33',
    ctl: '<button class="rb" data-h="d" aria-label="숙이기">숙이기 ▼</button><button class="rb j" data-h="j" aria-label="점프">점프 ▲</button>',
    on(a) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); },
    key(e, down) { if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') { e.preventDefault(); if (down && !e.repeat) jump(); hold.j = down; } else if (e.key === 'ArrowDown' || e.key === 's') { e.preventDefault(); hold.d = down; } } });
  const c = k.c, hold = { j: false, d: false }; let G = null, idleT = 0;

  /* ---------- 흐름 ---------- */
  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>달려라 멍멍</h3><p>강아지와 함께 끝까지 달려요!</p><div class="how">· 화면이나 <b>점프</b>를 누르면 뛰어요. 길게 누르면 더 높이!<br>· 공중에서 한 번 더 누르면 <b>두 번 점프</b>.<br>· 벌이 낮게 날아오면 <b>숙이기</b>로 피해요.<br>· 별을 모으고, 구덩이는 뛰어넘어요. 하트 3개가 다 없어지면 끝나요.</div><button class="go" data-a="start">시작하기</button><p>가장 멀리 ${d.far || 0}m · 모은 별 ${k.fmt(d.stars || 0)}개</p>`); }
  function start() {
    if (api.round && !api.round('한 판')) return; k.audio();
    G = { dist: 0, speed: 250, y: GY, vy: 0, ground: true, jumps: 0, slide: 0, hearts: 3, inv: 0, stars: 0, combo: 0, comboT: 0, obs: [], stars_: [], pits: [], next: 700, run: 0, theme: 0, themeT: 1, prev: 0, over: false, fall: false, fx: [], n: 0, tip: 3.5, spin: 0, face: 0 };
    k.card(null); k.play(true); k.msg('출발!', '화면을 누르면 점프', 1300);
  }
  function jump() { if (!G || G.over || k.paused || G.fall) return; k.audio();
    if (G.ground) { G.vy = -JV; G.ground = false; G.jumps = 1; G.slide = 0; k.blip('square', 380, 760, .12, .06); puff(PX, GY, 5); }
    else if (G.jumps < 2) { G.vy = -JV2; G.jumps = 2; G.spin = 1; k.blip('square', 560, 1100, .12, .06); puff(PX, G.y, 4); } }
  function puff(x, y, n) { for (let i = 0; i < n; i++) G.fx.push({ x: x - 8 + Math.random() * 10, y: y - 2, vx: -40 - Math.random() * 60, vy: -20 - Math.random() * 40, t: 0, life: .4, r: 4 + Math.random() * 4, col: 'rgba(255,255,255,' }); }
  function hurt(pit) { if (G.inv > 0 && !pit) return; G.hearts--; G.inv = 1.6; G.combo = 0; G.speed = Math.max(230, G.speed * .82); k.blip('sawtooth', 300, 90, .3, .14); k.noise(.15, .2, 400); G.shake = .3; if (G.hearts <= 0) return over(); k.msg(pit ? '앗, 구덩이!' : '아야!', `하트 ${G.hearts}개 남았어요`, 900); }
  function over() { G.over = true; G.fall = false; G.y = GY; G.spin = 0; const m = Math.floor(G.dist / M2PX), d = data(), pts = m + G.stars * 10; api.save('runner', { far: Math.max(d.far || 0, m), stars: (d.stars || 0) + G.stars }); const best = api.result('runner', pts); k.tune([392, 330, 262], .16, 'sine');
    k.later(() => { k.play(false); k.result(m >= (d.far || 0) && m > 30 ? '새 기록이에요!' : '수고했어요!', `${THEMES[G.theme].n}까지 달렸어요.`, [[m + 'm', '달린 거리'], [G.stars + '개', '모은 별'], [k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수']]); }, 1100); }

  /* ---------- 길 만들기 ---------- */
  function arc(x, w, top) { for (let i = 0; i < 5; i++) { const t = i / 4; G.stars_.push({ x: x - w / 2 + w * t, y: GY - 34 - top * 4 * t * (1 - t) }); } }
  function line(x, n, y) { for (let i = 0; i < n; i++) G.stars_.push({ x: x + i * 34, y: GY - (y || 30) }); }
  function spawn() {
    const m = G.dist / M2PX, L = m < 60 ? 0 : m < 220 ? 1 : 2, x = G.next, opts = L === 0 ? 'AABJG' : L === 1 ? 'ABCEFGJGE' : 'ABCDEFGHIKDHIK', t = opts[Math.floor(Math.random() * opts.length)]; let len = 60; G.n++;
    const ob = (type, dx, w, h, y) => G.obs.push({ type, x: x + dx, w, h, y: y == null ? GY : y, seed: Math.random() * 9 });
    if (t === 'A') { ob('rock', 0, 36, 30); if (Math.random() < .6) arc(x + 18, 150, 96); }
    else if (t === 'B') { ob('log', 0, 54, 38); arc(x + 27, 170, 110); len = 80; }
    else if (t === 'C') { ob('bush', 0, 34, 60); arc(x + 17, 170, 128); }
    else if (t === 'D') { ob('rock', 0, 36, 30); ob('rock', 210 + G.speed * .25, 36, 30); len = 250 + G.speed * .25; }
    else if (t === 'E') { ob('bee', 0, 38, 26, GY - 34); line(x - 40, 4, 14); len = 90; }
    else if (t === 'F') { G.pits.push([x, x + 96]); arc(x + 48, 190, 112); len = 110; }
    else if (t === 'G') { line(x, 5, 30); len = 150; if (Math.random() < .5) ob('rock', 200, 36, 30), len = 240; }
    else if (t === 'H') { G.pits.push([x, x + 128]); arc(x + 64, 230, 136); len = 140; }
    else if (t === 'I') { ob('bee', 0, 38, 26, GY - 34); ob('rock', 250 + G.speed * .3, 36, 30); len = 300 + G.speed * .3; }
    else if (t === 'J') { line(x, 6, 30); if (G.hearts < 3 && Math.random() < .35) G.stars_.push({ x: x + 240, y: GY - 96, heart: 1 }); len = 220; }
    else if (t === 'K') { ob('bird', 0, 40, 24, GY - 104); line(x - 50, 5, 26); len = 110; }
    G.next = x + len + G.speed * (L === 0 ? 1.5 : L === 1 ? 1.2 : 1.0) + Math.random() * 120;
  }

  /* ---------- 그리기 ---------- */
  function dog(x, y, t, pose, blink) { // pose: run / air / slide / sit
    c.save(); c.translate(x, y); if (G && G.spin > 0) { c.translate(0, -28); c.rotate((1 - G.spin) * 6.283); c.translate(0, 28); }
    const sl = pose === 'slide', air = pose === 'air', run = pose === 'run', ph = t * 16, bob = run ? Math.abs(Math.sin(ph)) * 3 : 0, O = '#5a3415';
    c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = O; c.lineWidth = 2.4;
    const by = sl ? -14 : -24 - bob, bw = sl ? 25 : 21, bh = sl ? 11 : 14;
    // 꼬리
    c.save(); c.translate(-bw + 3, by - 4); c.rotate(-.9 + Math.sin(t * 22) * .35 + (sl ? .9 : 0)); c.fillStyle = '#f3c47c'; c.beginPath(); c.ellipse(-7, 0, 9, 4.2, 0, 0, 7); c.fill(); c.stroke(); c.restore();
    // 다리
    const leg = (lx, a, back) => { c.save(); c.translate(lx, by + bh - 4); c.rotate(a); c.fillStyle = back ? '#dba55c' : '#f3c47c'; M.rr(c, -4, 0, 8, sl ? 8 : 15, 4); c.fill(); c.stroke(); c.fillStyle = '#fff'; M.rr(c, -4.5, (sl ? 8 : 15) - 5, 9, 6, 3); c.fill(); c.stroke(); c.restore(); };
    if (sl) { leg(-14, 1.35, 1); leg(12, -1.35, 1); } else if (air) { leg(-12, .9, 1); leg(10, -.9, 1); leg(-8, .6); leg(14, -.6); } else if (run) { leg(-11, Math.sin(ph) * .8, 1); leg(11, -Math.sin(ph) * .8, 1); leg(-9, -Math.sin(ph) * .8); leg(13, Math.sin(ph) * .8); } else { leg(-11, 0, 1); leg(11, 0, 1); }
    // 몸
    c.fillStyle = '#f3c47c'; c.beginPath(); c.ellipse(0, by, bw, bh, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#fff3dd'; c.beginPath(); c.ellipse(3, by + bh * .45, bw * .6, bh * .42, 0, 0, 7); c.fill();
    // 목도리
    c.fillStyle = '#e03131'; c.beginPath(); c.ellipse(bw - 8, by - 5, 7, 9, .5, 0, 7); c.fill(); c.stroke(); c.save(); c.translate(bw - 13, by - 2); c.rotate(-.5 + Math.sin(t * 18) * .25); c.beginPath(); c.moveTo(0, 0); c.lineTo(-17, -3); c.lineTo(-15, 5); c.closePath(); c.fill(); c.stroke(); c.restore();
    // 머리
    const hx = bw - 2, hy = by - (sl ? 6 : 15) + (air ? -2 : 0); c.fillStyle = '#f3c47c'; c.beginPath(); c.arc(hx, hy, 14, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#fff3dd'; c.beginPath(); c.ellipse(hx + 9, hy + 5, 9, 7, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#3a2210'; c.beginPath(); c.ellipse(hx + 16, hy + 2, 3.4, 2.8, 0, 0, 7); c.fill();
    c.save(); c.translate(hx - 7, hy - 9); c.rotate(-.5 + (air ? -.9 : run ? Math.sin(ph) * .3 : 0)); c.fillStyle = '#a86a2c'; c.beginPath(); c.ellipse(-3, 6, 6, 11, .2, 0, 7); c.fill(); c.stroke(); c.restore();
    if (blink) { c.beginPath(); c.moveTo(hx + 2, hy - 3); c.lineTo(hx + 8, hy - 1); c.moveTo(hx + 8, hy - 5); c.lineTo(hx + 2, hy - 1); c.stroke(); } else { c.fillStyle = '#2a1608'; c.beginPath(); c.ellipse(hx + 5, hy - 3, 2.6, 3.4, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(hx + 6, hy - 4.4, 1.1, 0, 7); c.fill(); }
    c.lineWidth = 1.8; c.beginPath(); if (air || run) { c.fillStyle = '#ff8fa3'; c.ellipse(hx + 11, hy + 9, 3.2, 4, 0, 0, 3.14); c.fill(); } c.moveTo(hx + 6, hy + 8); c.quadraticCurveTo(hx + 11, hy + 11, hx + 16, hy + 7); c.stroke();
    c.restore();
  }
  function star(x, y, r, rot) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * .6283 - 1.571, rr = i % 2 ? r * .46 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); }
  function heart(x, y, s, on) { c.beginPath(); c.moveTo(x, y + s * .9); c.bezierCurveTo(x - s * 1.5, y - s * .1, x - s * .75, y - s * 1.1, x, y - s * .35); c.bezierCurveTo(x + s * .75, y - s * 1.1, x + s * 1.5, y - s * .1, x, y + s * .9); c.fillStyle = on ? '#ff4d6d' : 'rgba(255,255,255,.25)'; c.fill(); c.strokeStyle = on ? '#8a1230' : 'rgba(255,255,255,.4)'; c.lineWidth = 2; c.stroke(); }
  function obstacle(o, sx, now) {
    c.lineJoin = 'round'; c.lineWidth = 2.4; c.strokeStyle = '#3a2a1a'; const y = o.y;
    if (o.type === 'rock') { c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(sx + 18, y + 2, 22, 5, 0, 0, 7); c.fill(); c.fillStyle = '#8d949e'; c.beginPath(); c.moveTo(sx, y); c.lineTo(sx + 5, y - 20); c.lineTo(sx + 17, y - 30); c.lineTo(sx + 31, y - 22); c.lineTo(sx + 36, y); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#b8bec7'; c.beginPath(); c.moveTo(sx + 8, y - 19); c.lineTo(sx + 17, y - 26); c.lineTo(sx + 22, y - 17); c.lineTo(sx + 12, y - 12); c.closePath(); c.fill(); }
    else if (o.type === 'log') { c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(sx + 27, y + 2, 32, 5, 0, 0, 7); c.fill(); c.fillStyle = '#9a6332'; M.rr(c, sx, y - 38, 54, 38, 12); c.fill(); c.stroke(); c.fillStyle = '#e2b77a'; c.beginPath(); c.ellipse(sx + 45, y - 19, 8, 16, 0, 0, 7); c.fill(); c.stroke(); c.lineWidth = 1.5; c.beginPath(); c.ellipse(sx + 45, y - 19, 4, 9, 0, 0, 7); c.stroke(); c.strokeStyle = '#6e4420'; c.beginPath(); c.moveTo(sx + 8, y - 28); c.lineTo(sx + 30, y - 28); c.moveTo(sx + 12, y - 12); c.lineTo(sx + 34, y - 12); c.stroke(); }
    else if (o.type === 'bush') { c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(sx + 17, y + 2, 22, 5, 0, 0, 7); c.fill(); c.fillStyle = '#2f9e55'; M.rr(c, sx + 9, y - 60, 16, 60, 8); c.fill(); c.stroke(); M.rr(c, sx - 2, y - 40, 11, 22, 5); c.fill(); c.stroke(); M.rr(c, sx + 25, y - 48, 11, 24, 5); c.fill(); c.stroke(); c.fillStyle = '#ff8fb1'; c.beginPath(); c.arc(sx + 17, y - 60, 4.5, 0, 7); c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.4; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(sx + 14, y - 50 + i * 12); c.lineTo(sx + 11, y - 53 + i * 12); c.moveTo(sx + 20, y - 46 + i * 12); c.lineTo(sx + 23, y - 49 + i * 12); c.stroke(); } }
    else if (o.type === 'bee') { const yy = y + Math.sin(now * 6 + o.seed) * 4 - 13, fl = Math.sin(now * 60) > 0; c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(sx + 17, yy - 12, 8, fl ? 10 : 5, -.4, 0, 7); c.ellipse(sx + 25, yy - 12, 8, fl ? 10 : 5, .4, 0, 7); c.fill(); c.fillStyle = '#ffd43b'; c.beginPath(); c.ellipse(sx + 19, yy, 19, 13, 0, 0, 7); c.fill(); c.stroke(); c.save(); c.beginPath(); c.ellipse(sx + 19, yy, 19, 13, 0, 0, 7); c.clip(); c.fillStyle = '#3a2a1a'; c.fillRect(sx + 14, yy - 14, 6, 28); c.fillRect(sx + 26, yy - 14, 6, 28); c.restore(); c.fillStyle = '#3a2a1a'; c.beginPath(); c.arc(sx + 6, yy - 2, 2.4, 0, 7); c.fill(); c.beginPath(); c.moveTo(sx + 38, yy); c.lineTo(sx + 45, yy); c.stroke(); }
    else if (o.type === 'bird') { const yy = y + Math.sin(now * 4 + o.seed) * 5 - 12, wg = Math.sin(now * 14); c.fillStyle = '#5c7cfa'; c.beginPath(); c.ellipse(sx + 20, yy, 20, 12, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#91a7ff'; c.beginPath(); c.moveTo(sx + 14, yy - 4); c.lineTo(sx + 30, yy - 4); c.lineTo(sx + 26, yy - 4 - 20 * wg); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffa94d'; c.beginPath(); c.moveTo(sx, yy - 3); c.lineTo(sx - 9, yy + 1); c.lineTo(sx + 1, yy + 4); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(sx + 9, yy - 3, 4, 0, 7); c.fill(); c.fillStyle = '#222'; c.beginPath(); c.arc(sx + 8, yy - 3, 1.8, 0, 7); c.fill(); }
  }
  function scene(now, dist, T, night) {
    const Wd = k.W, sg = c.createLinearGradient(0, 0, 0, GY); sg.addColorStop(0, rgb(T.sky[0])); sg.addColorStop(1, rgb(T.sky[1])); c.fillStyle = sg; c.fillRect(0, 0, Wd, H);
    if (night > .02) for (let i = 0; i < 46; i++) { const x = (i * 97.3 + 13) % Wd, y = (i * 53.7) % 330, tw = .5 + .5 * Math.sin(now * 2 + i); c.fillStyle = `rgba(255,255,255,${night * (.35 + .55 * tw)})`; c.fillRect(x, y, i % 5 ? 1.6 : 2.6, i % 5 ? 1.6 : 2.6); }
    const sx = Wd * .78, sy = 128; const gl = c.createRadialGradient(sx, sy, 8, sx, sy, 90); gl.addColorStop(0, rgb(T.sun, .5)); gl.addColorStop(1, rgb(T.sun, 0)); c.fillStyle = gl; c.fillRect(sx - 90, sy - 90, 180, 180); c.fillStyle = rgb(T.sun); c.beginPath(); c.arc(sx, sy, 30, 0, 7); c.fill(); if (night > .5) { c.fillStyle = rgb(T.sky[0]); c.beginPath(); c.arc(sx + 12, sy - 8, 25, 0, 7); c.fill(); }
    // 구름
    c.fillStyle = `rgba(255,255,255,${.85 - night * .6})`; for (let i = 0; i < 5; i++) { const cx = ((i * 260 - dist * .06) % (Wd + 300) + Wd + 300) % (Wd + 300) - 150, cy = 70 + (i * 67) % 150, s = .8 + (i % 3) * .3; c.beginPath(); c.ellipse(cx, cy, 44 * s, 15 * s, 0, 0, 7); c.ellipse(cx - 22 * s, cy - 9 * s, 22 * s, 15 * s, 0, 0, 7); c.ellipse(cx + 16 * s, cy - 13 * s, 26 * s, 18 * s, 0, 0, 7); c.fill(); }
    // 먼 언덕, 가까운 언덕
    const hill = (par, base, amp, wl, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, GY); for (let x = 0; x <= Wd + 20; x += 20) { const wx = x + dist * par; c.lineTo(x, base - Math.sin(wx / wl) * amp - Math.sin(wx / wl * 2.7 + 1) * amp * .35); } c.lineTo(Wd, GY); c.closePath(); c.fill(); };
    hill(.12, 352, 46, 170, rgb(T.far)); hill(.3, 420, 30, 110, rgb(T.near));
    // 나무
    for (let i = -1; i < Wd / 150 + 2; i++) { const wx = Math.floor((dist * .5) / 150) + i, tx = wx * 150 - dist * .5 + ((wx * 37) % 60), hh = 58 + (wx * 53 % 40 + 40) % 40, ty = GY - 2; c.fillStyle = rgb(mix(T.tree, [70, 40, 20], .6)); c.fillRect(tx - 4, ty - hh * .5, 8, hh * .5); c.fillStyle = rgb(T.tree); if ((wx % 2 + 2) % 2) { c.beginPath(); c.arc(tx, ty - hh * .72, hh * .34, 0, 7); c.arc(tx - hh * .22, ty - hh * .52, hh * .26, 0, 7); c.arc(tx + hh * .22, ty - hh * .52, hh * .26, 0, 7); c.fill(); } else { for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(tx, ty - hh + j * hh * .22 - 8); c.lineTo(tx - hh * (.2 + j * .08), ty - hh * .62 + j * hh * .2); c.lineTo(tx + hh * (.2 + j * .08), ty - hh * .62 + j * hh * .2); c.closePath(); c.fill(); } } }
  }
  function ground(dist, T, pits) {
    const Wd = k.W; let segs = [[-10, Wd + 10]]; pits.forEach(p => { const a = p[0] - dist + PX, b = p[1] - dist + PX; if (b < -10 || a > Wd + 10) return; const n = []; segs.forEach(s => { if (b <= s[0] || a >= s[1]) n.push(s); else { if (a > s[0]) n.push([s[0], a]); if (b < s[1]) n.push([b, s[1]]); } }); segs = n; });
    c.fillStyle = rgb(mix(T.dirt2, [0, 0, 0], .55)); c.fillRect(0, GY + 6, Wd, H - GY);
    segs.forEach(s => { const w = s[1] - s[0]; c.fillStyle = rgb(T.dirt); c.fillRect(s[0], GY, w, H - GY); c.save(); c.beginPath(); c.rect(s[0], GY, w, H - GY); c.clip(); c.fillStyle = rgb(T.dirt2); for (let i = -1; i < Wd / 46 + 2; i++) { const x = i * 46 - (dist % 46); c.beginPath(); c.ellipse(x + 10, GY + 44 + (i & 1) * 30, 9, 5, 0, 0, 7); c.ellipse(x + 30, GY + 92 - (i & 1) * 18, 6, 4, 0, 0, 7); c.fill(); } c.restore();
      c.fillStyle = rgb(mix(T.grass, [0, 0, 0], .22)); M.rr(c, s[0] - 2, GY - 4, w + 4, 22, 7); c.fill(); c.fillStyle = rgb(T.grass); M.rr(c, s[0] - 2, GY - 6, w + 4, 16, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(s[0] + 4, GY - 4, w - 8, 3); });
  }

  /* ---------- 조작 ---------- */
  let sw = null;
  k.cv.addEventListener('pointerdown', e => { if (!G) return; sw = { id: e.pointerId, y: e.clientY, t: performance.now(), used: false }; hold.j = true; jump(); });
  k.cv.addEventListener('pointermove', e => { if (sw && e.pointerId === sw.id && !sw.used && e.clientY - sw.y > 34) { sw.used = true; if (G) G.swipe = .55; } });
  const cup = e => { if (sw && e.pointerId === sw.id) { sw = null; hold.j = false; } }; k.cv.addEventListener('pointerup', cup); k.cv.addEventListener('pointercancel', cup);
  k.root.querySelectorAll('[data-h]').forEach(b => { const h = b.dataset.h; b.addEventListener('pointerdown', e => { e.preventDefault(); hold[h] = true; b.classList.add('dn'); try { b.setPointerCapture(e.pointerId); } catch (x) {} if (h === 'j') jump(); }); const up = () => { hold[h] = false; b.classList.remove('dn'); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); });

  /* ---------- 한 프레임 ---------- */
  k.loop((dt, now) => {
    const Wd = k.W;
    if (!G) { idleT += .016; scene(now, idleT * 60, THEMES[0], 0); ground(idleT * 60, THEMES[0], []); dog(PX, GY, idleT, 'run'); return; }
    const A = THEMES[G.prev], B = THEMES[G.theme], tt = G.themeT, T = tt >= 1 ? B : { sky: [mix(A.sky[0], B.sky[0], tt), mix(A.sky[1], B.sky[1], tt)], sun: mix(A.sun, B.sun, tt), far: mix(A.far, B.far, tt), near: mix(A.near, B.near, tt), grass: mix(A.grass, B.grass, tt), dirt: mix(A.dirt, B.dirt, tt), dirt2: mix(A.dirt2, B.dirt2, tt), tree: mix(A.tree, B.tree, tt) }, night = lerp(A.night, B.night, tt);
    if (dt && !G.over) {
      const m = G.dist / M2PX; G.speed += (250 + Math.min(270, m * .45) - G.speed) * Math.min(1, dt * .6); G.dist += G.speed * dt; G.run += dt * (G.speed / 250);
      G.inv = Math.max(0, G.inv - dt); G.themeT = Math.min(1, G.themeT + dt / 3); G.spin = Math.max(0, G.spin - dt * 2.6); G.swipe = Math.max(0, (G.swipe || 0) - dt); G.comboT -= dt; if (G.comboT <= 0) G.combo = 0; G.tip -= dt;
      const th = Math.floor(m / 250) % THEMES.length; if (th !== G.theme && G.themeT >= 1) { G.prev = G.theme; G.theme = th; G.themeT = 0; k.msg(THEMES[th].n, `${Math.floor(m)}m 돌파!`, 1500); k.tune([523, 659, 784], .09); }
      // 몸 움직임
      const down = hold.d || G.swipe > 0, inPit = G.pits.some(p => G.dist > p[0] + 6 && G.dist < p[1] - 6);
      if (G.fall) { G.vy += G0 * dt; G.y += G.vy * dt; if (G.y > H + 80) { const p = G.pits.find(q => G.dist < q[1] + 40 && G.dist > q[0] - 40); if (p) G.dist = p[1] + 50; G.fall = false; G.y = GY - 120; G.vy = 0; G.ground = false; G.jumps = 1; hurt(true); } }
      else if (!G.ground) { G.vy += (G.vy < 0 && hold.j ? GH : G0) * dt + (down ? 2600 * dt : 0); G.y += G.vy * dt; if (G.y >= GY) { if (inPit) { G.fall = true; k.blip('sine', 500, 120, .5, .1); } else { G.y = GY; G.vy = 0; G.ground = true; G.jumps = 0; puff(PX, GY, 3); } } }
      else if (inPit) { G.ground = false; G.fall = true; G.vy = 60; k.blip('sine', 500, 120, .5, .1); }
      G.slide = G.ground && down ? 1 : 0;
      while (G.next - G.dist < Wd + 200) spawn();
      // 부딪힘
      const top = G.y - (G.slide ? 24 : 50), bot = G.y, l = G.dist - 13, r = G.dist + 15;
      if (!G.fall) for (const o of G.obs) { if (o.hit) continue; const ox0 = o.x + 5, ox1 = o.x + o.w - 5, oy1 = o.y - 3, oy0 = o.y - o.h + 5; if (r > ox0 && l < ox1 && bot > oy0 && top < oy1) { o.hit = true; hurt(false); break; } }
      for (const s of G.stars_) { if (s.got) continue; if (Math.abs(s.x - G.dist) < 26 && s.y > top - 14 && s.y < bot + 12) { s.got = 1; if (s.heart) { G.hearts = Math.min(3, G.hearts + 1); k.tune([659, 880, 1175], .07); } else { G.stars++; G.combo++; G.comboT = 1.2; k.blip('triangle', 880 + Math.min(G.combo, 12) * 60, 1400 + Math.min(G.combo, 12) * 60, .09, .07); } for (let i = 0; i < 5; i++) G.fx.push({ x: s.x - G.dist + PX, y: s.y, vx: (Math.random() - .5) * 160, vy: (Math.random() - .7) * 160, t: 0, life: .45, r: 3, col: s.heart ? 'rgba(255,120,150,' : 'rgba(255,224,90,' }); } }
      G.obs = G.obs.filter(o => o.x - G.dist > -PX - 120); G.stars_ = G.stars_.filter(s => !s.got && s.x - G.dist > -PX - 60); G.pits = G.pits.filter(p => p[1] - G.dist > -PX - 300);
    }
    c.save(); if (G.shake > 0) { G.shake -= dt; c.translate((Math.random() - .5) * 8, (Math.random() - .5) * 6); }
    scene(now, G.dist, T, night); ground(G.dist, T, G.pits);
    for (const s of G.stars_) { const x = s.x - G.dist + PX; if (x < -30 || x > Wd + 30) continue; const y = s.y + Math.sin(now * 4 + s.x * .02) * 3; if (s.heart) heart(x, y - 2, 11, true); else { c.fillStyle = 'rgba(255,224,90,.3)'; c.beginPath(); c.arc(x, y, 15, 0, 7); c.fill(); star(x, y, 11, Math.sin(now * 3 + s.x) * .3); c.fillStyle = '#ffd43b'; c.fill(); c.strokeStyle = '#b07a00'; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke(); } }
    for (const o of G.obs) { const x = o.x - G.dist + PX; if (x < -80 || x > Wd + 60) continue; obstacle(o, x, now); }
    if (!(G.inv > 0 && !G.over && Math.floor(now * 14) % 2)) { c.fillStyle = 'rgba(0,0,0,.2)'; if (!G.fall && G.y <= GY) { const sh = clamp(1 - (GY - G.y) / 200, .3, 1); c.beginPath(); c.ellipse(PX, GY + 2, 24 * sh, 5 * sh, 0, 0, 7); c.fill(); } dog(PX, Math.min(G.y, H + 100), G.run, G.over ? 'sit' : G.slide ? 'slide' : G.ground ? 'run' : 'air', G.over || G.inv > 1.2); }
    for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; if (f.t > f.life) { G.fx.splice(i, 1); continue; } f.x += f.vx * dt - G.speed * dt * .3; f.y += f.vy * dt; c.fillStyle = f.col + (1 - f.t / f.life) * .8 + ')'; c.beginPath(); c.arc(f.x, f.y, f.r * (1 - f.t / f.life * .5), 0, 7); c.fill(); }
    c.restore();
    // 알림판
    c.fillStyle = 'rgba(8,18,38,.72)'; M.rr(c, 8, 8, 112, 38, 14); c.fill(); for (let i = 0; i < 3; i++) heart(30 + i * 34, 26, 10, i < G.hearts);
    c.fillStyle = 'rgba(8,18,38,.72)'; M.rr(c, 128, 8, Math.min(170, Wd - 190), 38, 14); c.fill(); M.text(c, k, Math.floor(G.dist / M2PX) + 'm', 140, 28, 19, '#fff', 'left'); star(128 + Math.min(170, Wd - 190) - 62, 27, 9, 0); c.fillStyle = '#ffd43b'; c.fill(); M.text(c, k, String(G.stars), 128 + Math.min(170, Wd - 190) - 12, 28, 18, '#ffd43b', 'right');
    if (G.combo >= 3 && !G.over) M.text(c, k, `별 ${G.combo}개 연속!`, PX + 30, Math.max(90, G.y - 86), 16, '#ffd43b', 'center', '#0a1830');
    if (!G.over && G.tip <= 0) { const o = G.obs.find(q => !q.hit && q.type === 'bee' && q.x - G.dist > 40 && q.x - G.dist < 330); if (o && G.n < 30) M.text(c, k, '숙이기!', o.x - G.dist + PX, o.y - 60, 18, '#fff', 'center', '#e03131'); }
  });
  menu();
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.runner = { mount };
})();

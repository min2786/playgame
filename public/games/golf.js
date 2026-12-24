/* 최씨네 미니골프 — 위에서 내려다보는 9홀
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, BR = 6.5, HR = 11, WR = 5, DT = 1 / 240, MAXV = 640, MAXS = 8;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const HOLES = [
  { name: '곧은 길', par: 2, out: rect(115, 110, 245, 585), tee: [180, 545], cup: [180, 160] },
  { name: '꺾인 길', par: 3, out: [[60, 330], [200, 330], [200, 110], [300, 110], [300, 430], [160, 430], [160, 585], [60, 585]], tee: [110, 545], cup: [250, 160] },
  { name: '가운데 바위', par: 3, out: rect(80, 110, 280, 585), blocks: [[[180, 255], [228, 310], [180, 365], [132, 310]]], tee: [180, 545], cup: [180, 160] },
  { name: '모래밭 문', par: 3, out: rect(70, 110, 290, 585), blocks: [rect(70, 325, 158, 337), rect(204, 325, 290, 337)], sand: [[122, 225, 40, 26], [245, 440, 34, 24]], tee: [180, 545], cup: [225, 160] },
  { name: '움직이는 막대', par: 3, out: rect(90, 110, 270, 585), mov: [[102, 340, 162, 340, 96, 0, 2.8]], bump: [[180, 230, 13]], tee: [180, 545], cup: [180, 155] },
  { name: '연못 사이', par: 3, out: rect(60, 110, 300, 585), water: [[118, 345, 56, 44], [266, 345, 32, 44]], tee: [180, 545], cup: [130, 165] },
  { name: '기울어진 언덕', par: 3, out: rect(60, 110, 300, 585), slope: [[66, 265, 228, 150, 150, 0]], sand: [[272, 340, 20, 62]], tee: [180, 545], cup: [105, 165] },
  { name: '통통 버섯', par: 3, out: rect(50, 110, 310, 585), bump: [[130, 390, 16], [230, 390, 16], [180, 305, 16], [108, 235, 14], [252, 235, 14]], tee: [180, 545], cup: [180, 155] },
  { name: '마지막 한 바퀴', par: 4, out: [[50, 110], [310, 110], [310, 585], [210, 585], [210, 250], [150, 250], [150, 585], [50, 585]], bump: [[180, 175, 13]], sand: [[262, 330, 30, 20]], mov: [[222, 440, 258, 440, 40, 0, 2.3]], tee: [100, 545], cup: [260, 545] }
];
const PAR = HOLES.reduce((s, h) => s + h.par, 0);

/* ---------- 물리 ---------- */
function build(h) { const seg = []; const add = poly => poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length]; seg.push([p[0], p[1], q[0], q[1]]); }); add(h.out); (h.blocks || []).forEach(add); return seg; }
function movSeg(m, t) { const k = (Math.sin(t * 6.2832 / m[6]) + 1) / 2; return [m[0] + m[4] * k, m[1] + m[5] * k, m[2] + m[4] * k, m[3] + m[5] * k]; }
function hitSeg(b, s, rest) { const ax = s[0], ay = s[1], dx = s[2] - ax, dy = s[3] - ay, l2 = dx * dx + dy * dy, t = l2 ? clamp(((b.x - ax) * dx + (b.y - ay) * dy) / l2, 0, 1) : 0, px = ax + dx * t, py = ay + dy * t, ex = b.x - px, ey = b.y - py, d2 = ex * ex + ey * ey, rr = BR + WR; if (d2 >= rr * rr || d2 === 0) return 0; const d = Math.sqrt(d2), nx = ex / d, ny = ey / d; b.x = px + nx * rr; b.y = py + ny * rr; const vn = b.vx * nx + b.vy * ny; if (vn >= 0) return 0; b.vx -= (1 + rest) * vn * nx; b.vy -= (1 + rest) * vn * ny; return -vn; }
const inEll = (e, x, y) => ((x - e[0]) / e[2]) ** 2 + ((y - e[1]) / e[3]) ** 2 < 1;
function step(w, dt, ev) { // w: {h, seg, b:{x,y,vx,vy}, t}
  const b = w.b, h = w.h; w.t += dt; if (b.sunk) return;
  const sp = Math.hypot(b.vx, b.vy);
  if (sp > 0) { const sand = (h.sand || []).some(e => inEll(e, b.x, b.y)); let ns = sp - (sand ? 900 : 120) * dt - sp * (sand ? 2.2 : .55) * dt; if (ns < 0) ns = 0; b.vx *= ns / sp; b.vy *= ns / sp; }
  for (const z of h.slope || []) if (b.x > z[0] && b.x < z[0] + z[2] && b.y > z[1] && b.y < z[1] + z[3]) { b.vx += z[4] * dt; b.vy += z[5] * dt; }
  b.x += b.vx * dt; b.y += b.vy * dt;
  for (const s of w.seg) { const v = hitSeg(b, s, .78); if (v > 30) ev && ev('wall', v); }
  for (const m of h.mov || []) { const v = hitSeg(b, movSeg(m, w.t), .9); if (v) { b.vx += Math.cos(w.t * 6.2832 / m[6]) * m[4] * 3.1416 / m[6] * .5; ev && ev('wall', Math.max(v, 120)); } }
  for (const p of h.bump || []) { const dx = b.x - p[0], dy = b.y - p[1], rr = BR + p[2], d2 = dx * dx + dy * dy; if (d2 < rr * rr && d2 > 0) { const d = Math.sqrt(d2), nx = dx / d, ny = dy / d; b.x = p[0] + nx * rr; b.y = p[1] + ny * rr; const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 2 * vn * nx; b.vy -= 2 * vn * ny; const s2 = Math.max(Math.hypot(b.vx, b.vy), 230) * 1.08; const s1 = Math.hypot(b.vx, b.vy) || 1; b.vx *= Math.min(s2, MAXV) / s1; b.vy *= Math.min(s2, MAXV) / s1; ev && ev('bump', p); } } }
  if ((h.water || []).some(e => inEll(e, b.x, b.y))) { ev && ev('water'); return; }
  const cx = b.x - h.cup[0], cy = b.y - h.cup[1], cd = Math.hypot(cx, cy), v = Math.hypot(b.vx, b.vy);
  if (cd < HR - 1) { if (v < 300) { b.sunk = true; ev && ev('sink'); } else { b.vx -= cx / (cd || 1) * 500 * dt; b.vy -= cy / (cd || 1) * 500 * dt; } }
  else if (cd < HR + 6 && v < 120) { b.vx -= cx / cd * 260 * dt; b.vy -= cy / cd * 260 * dt; }
}
const moving = b => !b.sunk && (b.vx || b.vy);

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('golf');
  const k = M.make(el, api, { cls: 'gf', W, H, bg: '#1d4a2c', on(a) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); } });
  const c = k.c; let G = null, drag = null, bgc = null;

  /* ---------- 홀 그림 (홀마다 한 번) ---------- */
  function poly(g, pts) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); }
  function paint(h, idx) {
    bgc = document.createElement('canvas'); bgc.width = W * 2; bgc.height = H * 2; const g = bgc.getContext('2d'); g.scale(2, 2);
    const rg = g.createLinearGradient(0, 0, 0, H); rg.addColorStop(0, '#2f7d46'); rg.addColorStop(1, '#1f5c33'); g.fillStyle = rg; g.fillRect(0, 0, W, H);
    let s = idx * 977 + 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 260; i++) { const x = rnd() * W, y = rnd() * H; g.strokeStyle = `rgba(${rnd() < .5 ? '255,255,255' : '0,40,10'},.09)`; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y - 5); g.stroke(); }
    for (let i = 0; i < 14; i++) { const x = rnd() * W, y = 70 + rnd() * (H - 90); if (inside(h.out, x, y, 26)) continue; if (i % 3 === 0) { g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(x + 3, y + 5, 15, 11, 0, 0, 7); g.fill(); g.fillStyle = '#2a8a4a'; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); g.fillStyle = '#3aa85c'; g.beginPath(); g.arc(x - 4, y - 4, 8, 0, 7); g.fill(); } else { const col = ['#ff8fb1', '#ffd43b', '#fff'][i % 3]; for (let p = 0; p < 5; p++) { g.fillStyle = col; g.beginPath(); g.arc(x + Math.cos(p * 1.257) * 3.4, y + Math.sin(p * 1.257) * 3.4, 2.4, 0, 7); g.fill(); } g.fillStyle = '#f08c00'; g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill(); } }
    // 나무 테두리 + 그림자
    g.lineJoin = 'round'; g.save(); g.translate(3, 6); poly(g, h.out); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 22; g.stroke(); g.restore();
    poly(g, h.out); g.strokeStyle = '#7a4a1c'; g.lineWidth = 22; g.stroke(); g.strokeStyle = '#b5762f'; g.lineWidth = 16; g.stroke(); g.strokeStyle = '#d99a4a'; g.lineWidth = 6; g.stroke();
    // 잔디
    g.save(); poly(g, h.out); g.clip(); g.fillStyle = '#5fc46a'; g.fillRect(0, 0, W, H); for (let y = 60; y < H; y += 44) { g.fillStyle = 'rgba(255,255,255,.09)'; g.fillRect(0, y, W, 22); }
    const vg = g.createRadialGradient(h.cup[0], h.cup[1], 5, h.cup[0], h.cup[1], 110); vg.addColorStop(0, 'rgba(255,255,255,.2)'); vg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    (h.slope || []).forEach(z => { g.fillStyle = 'rgba(20,90,40,.3)'; M.rr(g, z[0], z[1], z[2], z[3], 12); g.fill(); });
    (h.sand || []).forEach(e => { g.fillStyle = '#c9a45a'; g.beginPath(); g.ellipse(e[0], e[1] + 2, e[2], e[3], 0, 0, 7); g.fill(); g.fillStyle = '#f0d596'; g.beginPath(); g.ellipse(e[0], e[1], e[2] - 1, e[3] - 2, 0, 0, 7); g.fill(); for (let i = 0; i < e[2] * e[3] / 14; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()); g.fillStyle = 'rgba(150,110,40,.35)'; g.fillRect(e[0] + Math.cos(a) * r * (e[2] - 4), e[1] + Math.sin(a) * r * (e[3] - 4), 1.3, 1.3); } });
    (h.water || []).forEach(e => { g.fillStyle = '#2b6fb0'; g.beginPath(); g.ellipse(e[0], e[1] + 2, e[2], e[3], 0, 0, 7); g.fill(); const wg = g.createRadialGradient(e[0] - e[2] * .3, e[1] - e[3] * .3, 4, e[0], e[1], Math.max(e[2], e[3])); wg.addColorStop(0, '#8fd3ff'); wg.addColorStop(1, '#3d8bd9'); g.fillStyle = wg; g.beginPath(); g.ellipse(e[0], e[1], e[2] - 2, e[3] - 3, 0, 0, 7); g.fill(); });
    // 출발 자리
    g.fillStyle = 'rgba(0,0,0,.15)'; M.rr(g, h.tee[0] - 17, h.tee[1] - 9, 34, 22, 5); g.fill(); g.fillStyle = '#2f9e55'; M.rr(g, h.tee[0] - 18, h.tee[1] - 11, 36, 22, 5); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(h.tee[0] - 11, h.tee[1], 2, 0, 7); g.arc(h.tee[0] + 11, h.tee[1], 2, 0, 7); g.fill();
    g.restore();
    (h.blocks || []).forEach(b => { g.save(); g.translate(2, 4); poly(g, b); g.fillStyle = 'rgba(0,0,0,.25)'; g.fill(); g.lineWidth = 10; g.strokeStyle = 'rgba(0,0,0,.25)'; g.stroke(); g.restore(); poly(g, b); g.fillStyle = '#b5762f'; g.fill(); g.strokeStyle = '#7a4a1c'; g.lineWidth = 10; g.stroke(); g.strokeStyle = '#d99a4a'; g.lineWidth = 4; g.stroke(); });
    // 구멍
    g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.arc(h.cup[0], h.cup[1], HR + 2.5, 0, 7); g.fill(); const cg = g.createRadialGradient(h.cup[0], h.cup[1] + 3, 1, h.cup[0], h.cup[1], HR); cg.addColorStop(0, '#000'); cg.addColorStop(1, '#1c1208'); g.fillStyle = cg; g.beginPath(); g.arc(h.cup[0], h.cup[1], HR, 0, 7); g.fill();
  }
  function inside(pts, x, y, pad) { let inn = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inn = !inn; } if (inn) return true; if (!pad) return false; return pts.some((a, i) => { const b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) < pad; }); }

  /* ---------- 흐름 ---------- */
  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>최씨네 미니골프</h3><p>아홉 개의 재미있는 길에서 공을 구멍에 쏙!</p><div class="how">· 화면을 누른 채 <b>뒤로 당겼다 놓으면</b> 공을 쳐요. 멀리 당길수록 세게 가요.<br>· 벽에 튕겨서 넣어도 돼요.<br>· 연못에 빠지면 한 번 더 친 걸로 세고 제자리에서 다시 쳐요.<br>· 적게 칠수록 점수가 높아요. (모두 ${PAR}번이 기준)</div><button class="go" data-a="start">시작하기</button><p>${d.best ? `가장 적게 친 기록 ${d.best}번` : '아직 기록이 없어요'} · 한 번에 넣기 ${d.ace || 0}번</p>`); }
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); G = { i: 0, total: 0, aces: 0, card: [], fx: [] }; k.card(null); k.play(true); load(0); }
  function load(i) { const h = HOLES[i]; G.i = i; G.w = { h, seg: build(h), b: { x: h.tee[0], y: h.tee[1], vx: 0, vy: 0, sunk: false }, t: 0 }; G.n = 0; G.state = 'aim'; G.from = h.tee.slice(); G.sink = 0; G.trail = []; paint(h, i); k.msg(`${i + 1}번 길`, `${h.name} · ${h.par}번 안에 넣어 봐요`, 1500); }
  function ev(type, v) {
    if (type === 'wall') { k.blip('triangle', 420 + Math.random() * 120, 240, .06, clamp(v / 900, .03, .14)); k.noise(.04, clamp(v / 1400, .03, .16), 900); }
    else if (type === 'bump') { k.blip('sine', 700, 1300, .12, .13); G.fx.push({ x: v[0], y: v[1], r: v[2], t: 0, bump: v }); }
    else if (type === 'water') { const b = G.w.b; k.noise(.4, .25, 1200, 0, .6); k.blip('sine', 500, 160, .3, .1); for (let i = 0; i < 10; i++) G.fx.push({ x: b.x, y: b.y, vx: (Math.random() - .5) * 90, vy: -40 - Math.random() * 90, t: 0, drop: 1 }); b.x = G.from[0]; b.y = G.from[1]; b.vx = b.vy = 0; G.n++; G.total++; k.msg('퐁당!', '제자리에서 다시 쳐요 (+1번)', 1300); }
    else if (type === 'sink') { G.state = 'sunk'; G.sink = 0; k.blip('sine', 300, 180, .12, .16); k.tune([784, 988, 1175, 1568], .08, 'triangle', .1); }
  }
  function holeDone(giveUp) {
    const h = G.w.h, n = G.n; G.card.push(n); if (n === 1) G.aces++;
    k.msg(giveUp ? '다음 길로!' : n === 1 ? '한 번에 쏙!' : n < h.par ? '훌륭해요!' : n === h.par ? '잘했어요!' : '성공!', `${n}번 만에 ${giveUp ? '끝' : '넣었어요'} (기준 ${h.par}번)`, 1700);
    k.later(() => { if (!G) return; if (G.i + 1 < HOLES.length) load(G.i + 1); else finish(); }, 1900);
  }
  function finish() { const d = data(), t = G.total, pts = Math.max(0, 62 - t) * 50 + G.aces * 300, diff = t - PAR; api.save('golf', { best: d.best ? Math.min(d.best, t) : t, ace: (d.ace || 0) + G.aces }); const best = api.result('golf', pts); G.state = 'over'; k.tune([523, 659, 784, 1047, 1319], .1); k.play(false);
    k.result('아홉 길 완주!', diff < 0 ? `기준보다 ${-diff}번이나 적게 쳤어요!` : diff === 0 ? '기준과 똑같이 쳤어요. 멋져요!' : '끝까지 해냈어요!', [[t + '번', `모두 친 횟수 (기준 ${PAR})`], [G.aces + '번', '한 번에 넣기'], [k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수']]); }
  function shoot(ang, pw) { const b = G.w.b, sp = MAXV * clamp(pw, .06, 1); G.from = [b.x, b.y]; b.vx = Math.cos(ang) * sp; b.vy = Math.sin(ang) * sp; G.state = 'roll'; G.rt = 0; G.n++; G.total++; k.blip('triangle', 520, 200, .07, .08 + pw * .1); k.noise(.05, .12 + pw * .15, 1600); }

  /* ---------- 조작 ---------- */
  k.cv.addEventListener('pointerdown', e => { if (!G || G.state !== 'aim' || k.paused) return; k.audio(); const p = k.pt(e); drag = { id: e.pointerId, sx: p.x, sy: p.y, x: p.x, y: p.y }; try { k.cv.setPointerCapture(e.pointerId); } catch (x) {} });
  k.cv.addEventListener('pointermove', e => { if (drag && e.pointerId === drag.id) { const p = k.pt(e); drag.x = p.x; drag.y = p.y; } });
  const up = e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (e.type !== 'pointerup' || !G || G.state !== 'aim') return; const dx = d.sx - d.x, dy = d.sy - d.y, l = Math.hypot(dx, dy); if (l < 10) return; shoot(Math.atan2(dy, dx), l / 120); };
  k.cv.addEventListener('pointerup', up); k.cv.addEventListener('pointercancel', up);

  /* ---------- 한 프레임 ---------- */
  k.loop((dt, now) => {
    if (!G) { c.fillStyle = '#1d4a2c'; c.fillRect(0, 0, W, H); return; }
    const w = G.w, h = w.h, b = w.b;
    if (dt) {
      if (G.state === 'roll') { let rem = dt; while (rem > 0 && G.state === 'roll') { step(w, Math.min(DT, rem), ev); rem -= DT; } G.rt += dt; G.trail.push([b.x, b.y]); if (G.trail.length > 14) G.trail.shift();
        G.slow = Math.hypot(b.vx, b.vy) < 9 ? (G.slow || 0) + dt : 0;
        if (G.state === 'roll' && (!moving(b) || G.slow > .4 || G.rt > 14)) { G.slow = 0; b.vx = b.vy = 0; G.trail = []; if (G.n >= MAXS) { G.state = 'wait'; holeDone(true); } else G.state = 'aim'; } }
      else w.t += dt;
      if (G.state === 'sunk') { G.sink += dt * 3.2; b.x += (h.cup[0] - b.x) * Math.min(1, dt * 14); b.y += (h.cup[1] - b.y) * Math.min(1, dt * 14); if (G.sink >= 1) { G.state = 'wait'; holeDone(false); } }
    }
    c.drawImage(bgc, 0, 0, W, H);
    // 움직이는 것들
    (h.slope || []).forEach(z => { const a = Math.atan2(z[5], z[4]); c.save(); c.beginPath(); c.rect(z[0], z[1], z[2], z[3]); c.clip(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round'; const off = (now * 40) % 38; for (let y = z[1] + 20; y < z[1] + z[3]; y += 36) for (let x = z[0] - 38 + off; x < z[0] + z[2] + 20; x += 38) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(-5, -7); c.lineTo(3, 0); c.lineTo(-5, 7); c.stroke(); c.restore(); } c.restore(); });
    (h.water || []).forEach((e, i) => { c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.6; for (let j = 0; j < 3; j++) { const yy = e[1] + (j - 1) * e[3] * .45, ww = e[2] * (.5 - Math.abs(j - 1) * .12), ox = Math.sin(now * 1.5 + j * 2 + i) * 6; c.beginPath(); c.moveTo(e[0] - ww + ox, yy); c.quadraticCurveTo(e[0] + ox, yy - 4, e[0] + ww + ox, yy); c.stroke(); } });
    (h.mov || []).forEach(m => { const s = movSeg(m, w.t); c.lineCap = 'round'; c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 12; c.beginPath(); c.moveTo(s[0] + 2, s[1] + 4); c.lineTo(s[2] + 2, s[3] + 4); c.stroke(); c.strokeStyle = '#c92a2a'; c.lineWidth = 11; c.beginPath(); c.moveTo(s[0], s[1]); c.lineTo(s[2], s[3]); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 11; c.setLineDash([8, 8]); c.lineCap = 'butt'; c.beginPath(); c.moveTo(s[0], s[1]); c.lineTo(s[2], s[3]); c.stroke(); c.setLineDash([]); });
    (h.bump || []).forEach(p => { const f = G.fx.find(x => x.bump === p), sq = f ? 1 + .25 * Math.sin(f.t * 30) * (1 - f.t / .35) : 1; c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(p[0] + 2, p[1] + 5, p[2], p[2] * .85, 0, 0, 7); c.fill(); const g = c.createRadialGradient(p[0] - p[2] * .3, p[1] - p[2] * .35, 1, p[0], p[1], p[2] * sq); g.addColorStop(0, '#ff9a9a'); g.addColorStop(.7, '#e03131'); g.addColorStop(1, '#a51111'); c.fillStyle = g; c.beginPath(); c.arc(p[0], p[1], p[2] * sq, 0, 7); c.fill(); c.fillStyle = '#fff'; [[-.4, -.3, .22], [.35, -.1, .18], [-.05, .45, .16], [.1, -.55, .13]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(p[0] + dx * p[2] * sq, p[1] + dy * p[2] * sq, r * p[2], 0, 7); c.fill(); }); });
    // 깃발
    const fx = h.cup[0], fy = h.cup[1]; c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 3; c.beginPath(); c.moveTo(fx + 2, fy + 2); c.lineTo(fx + 20, fy + 12); c.stroke(); c.strokeStyle = '#f4f4f4'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx, fy - 40); c.stroke(); const wv = Math.sin(now * 5) * 3; c.fillStyle = '#ff5a4d'; c.beginPath(); c.moveTo(fx + 1, fy - 40); c.quadraticCurveTo(fx + 13, fy - 38 + wv, fx + 24, fy - 32 + wv * .6); c.quadraticCurveTo(fx + 12, fy - 27 + wv, fx + 1, fy - 25); c.closePath(); c.fill(); M.text(c, k, String(G.i + 1), fx + 9, fy - 32 + wv * .4, 9, '#fff');
    // 조준
    if (G.state === 'aim' && drag) { const dx = drag.sx - drag.x, dy = drag.sy - drag.y, l = Math.hypot(dx, dy); if (l >= 10) { const pw = clamp(l / 120, .06, 1), a = Math.atan2(dy, dx), col = pw > .8 ? '#ff5a4d' : pw > .5 ? '#ffd43b' : '#fff';
        // 예상 길 (첫 번째 튕김까지)
        const sim = { h, seg: w.seg, b: { x: b.x, y: b.y, vx: Math.cos(a) * MAXV * pw, vy: Math.sin(a) * MAXV * pw }, t: w.t }; let hits = 0; c.fillStyle = col; for (let i = 0; i < 150 && hits < 1; i++) { step(sim, DT * 2, t => { if (t === 'wall' || t === 'bump') hits++; else if (t === 'water' || t === 'sink') hits = 9; }); if (i % 6 === 5) { c.globalAlpha = 1 - i / 190; c.beginPath(); c.arc(sim.b.x, sim.b.y, 2.6, 0, 7); c.fill(); } if (!moving(sim.b)) break; } c.globalAlpha = 1;
        c.strokeStyle = 'rgba(40,20,5,.5)'; c.lineWidth = 3; c.lineCap = 'round'; const pl = Math.min(l, 120) * .5; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - Math.cos(a) * pl, b.y - Math.sin(a) * pl); c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(b.x - Math.cos(a) * pl, b.y - Math.sin(a) * pl, 7, 0, 7); c.fill(); c.strokeStyle = '#2a1d12'; c.lineWidth = 2; c.stroke(); } }
    else if (G.state === 'aim') { c.strokeStyle = `rgba(255,255,255,${.5 + .4 * Math.sin(now * 5)})`; c.lineWidth = 2.5; c.beginPath(); c.arc(b.x, b.y, BR + 6 + Math.sin(now * 5) * 2, 0, 7); c.stroke(); }
    // 공
    G.trail.forEach((p, i) => { c.fillStyle = `rgba(255,255,255,${i / G.trail.length * .25})`; c.beginPath(); c.arc(p[0], p[1], BR * (i / G.trail.length), 0, 7); c.fill(); });
    const br = G.state === 'sunk' || (G.state === 'wait' && b.sunk) ? BR * Math.max(0, 1 - G.sink) : BR; if (br > .3) { c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(b.x + 2, b.y + 3.5, br, br * .85, 0, 0, 7); c.fill(); const g = c.createRadialGradient(b.x - 2, b.y - 2.5, .5, b.x, b.y, br); g.addColorStop(0, '#fff'); g.addColorStop(1, '#cfd6e6'); c.fillStyle = g; c.beginPath(); c.arc(b.x, b.y, br, 0, 7); c.fill(); }
    for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; if (f.t > (f.drop ? .6 : .35)) { G.fx.splice(i, 1); continue; } if (f.drop) { f.vy += 300 * dt; f.x += f.vx * dt; f.y += f.vy * dt; c.fillStyle = `rgba(160,215,255,${1 - f.t / .6})`; c.beginPath(); c.arc(f.x, f.y, 2.5, 0, 7); c.fill(); } else { c.strokeStyle = `rgba(255,255,255,${1 - f.t / .35})`; c.lineWidth = 3; c.beginPath(); c.arc(f.x, f.y, f.r + f.t * 40, 0, 7); c.stroke(); } }
    // 위쪽 알림판
    c.fillStyle = 'rgba(8,18,38,.82)'; M.rr(c, 8, 8, 292, 46, 14); c.fill(); M.text(c, k, `${G.i + 1}번 길 · ${h.name}`, 20, 22, 15, '#fff', 'left'); M.text(c, k, `기준 ${h.par}번`, 20, 41, 12, '#b9c6e0', 'left');
    M.text(c, k, `${G.n}번`, 226, 31, 22, G.n > h.par ? '#ffb3a8' : '#ffd43b', 'right'); M.text(c, k, `모두 ${G.total}`, 290, 31, 13, '#b9c6e0', 'right');
    for (let i = 0; i < HOLES.length; i++) { const done = i < G.card.length; c.fillStyle = i === G.i ? '#ffd43b' : done ? (G.card[i] <= HOLES[i].par ? '#7dff9a' : '#ffb3a8') : 'rgba(255,255,255,.25)'; c.beginPath(); c.arc(24 + i * 14, 66, i === G.i ? 5 : 4, 0, 7); c.fill(); }
    if (G.state === 'aim' && G.n === 0 && !drag) M.text(c, k, '화면을 뒤로 당겼다 놓아요', W / 2, H - 22, 15, '#fff', 'center', 'rgba(8,18,38,.8)');
  });
  window.ChoiGames.golf._t.skip = () => { if (G && G.state === 'aim') { if (!G.n) { G.n = 1; G.total++; } G.state = 'wait'; holeDone(true); } }; // 점검용: 지금 길을 넘기기
  menu();
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.golf = { mount, _t: { HOLES, build, step, moving, MAXV, DT } };
})();

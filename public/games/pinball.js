/* 최씨네 핀볼 — 양쪽 채로 공을 튕겨 반짝이는 판을 누벼요
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, BR = 8, GR = 1000, FL = 60, FR = 6.5, LX = 106, RX = 254, FY = 548, SUB = 8;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const ARC = { x: 181, y: 176, r: 165 };
const WALLS = [], seg = (x1, y1, x2, y2, kind) => WALLS.push({ x1, y1, x2, y2, kind: kind || 0 });
for (let i = 0; i < 24; i++) { const a = Math.PI + i * Math.PI / 24, b = Math.PI + (i + 1) * Math.PI / 24; seg(ARC.x + Math.cos(a) * ARC.r, ARC.y + Math.sin(a) * ARC.r, ARC.x + Math.cos(b) * ARC.r, ARC.y + Math.sin(b) * ARC.r); }
seg(16, 176, 16, 452); seg(16, 452, 104, 540); seg(346, 176, 346, 610); seg(312, 196, 312, 610); seg(312, 452, 256, 540); seg(312, 604, 346, 604);
seg(50, 400, 88, 494, 1); seg(50, 400, 50, 468); seg(50, 468, 88, 494); seg(278, 400, 240, 494, 1); seg(278, 400, 278, 468); seg(278, 468, 240, 494);
const GATE = { x1: 312, y1: 196, x2: 337, y2: 120, kind: 0 };
const BUMP = [[120, 236, 21], [242, 236, 21], [181, 310, 21]], POST = [[156, 150, 5], [206, 150, 5]];
const TARG = [[34, 300], [34, 356], [294, 300], [294, 356]], ROLL = [[131, 150], [181, 150], [231, 150]];

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('pinball');
  const k = M.make(el, api, { cls: 'pb', W, H, bg: '#0a0620', on(a) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); },
    key(e, down) { if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'z') flip(0, down); else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === '/') flip(1, down); else if (e.key === ' ') { e.preventDefault(); if (!e.repeat) plunge(down); } } });
  const c = k.c; let G = null, bg = null; const ptr = new Map();

  function paintBg() {
    bg = document.createElement('canvas'); bg.width = W * 2; bg.height = H * 2; const g = bg.getContext('2d'); g.scale(2, 2);
    const b = g.createLinearGradient(0, 0, 0, H); b.addColorStop(0, '#1c0f4a'); b.addColorStop(.6, '#0d0a2e'); b.addColorStop(1, '#06051a'); g.fillStyle = b; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${.15 + (i % 5) * .12})`; g.fillRect((i * 97.3) % W, (i * 53.9) % H, i % 7 ? 1.2 : 2, i % 7 ? 1.2 : 2); }
    const neb = g.createRadialGradient(181, 300, 20, 181, 300, 220); neb.addColorStop(0, 'rgba(160,80,255,.28)'); neb.addColorStop(1, 'rgba(160,80,255,0)'); g.fillStyle = neb; g.fillRect(0, 60, W, 480);
    // 행성 장식
    g.fillStyle = '#3b2a8c'; g.beginPath(); g.arc(181, 420, 46, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 3; g.beginPath(); g.ellipse(181, 420, 70, 16, -.3, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.arc(168, 406, 18, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(316, 196, 28, 410);
    const glow = (col, w, f) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = 12; g.lineWidth = w; g.beginPath(); f(); g.stroke(); g.shadowBlur = 0; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.2; g.beginPath(); f(); g.stroke(); };
    glow('#7c5cff', 5, () => { g.moveTo(16, 452); g.lineTo(16, 176); g.arc(ARC.x, ARC.y, ARC.r, Math.PI, 0); g.lineTo(346, 610); });
    glow('#22d3ee', 5, () => { g.moveTo(16, 452); g.lineTo(104, 540); g.moveTo(312, 196); g.lineTo(312, 610); g.moveTo(312, 452); g.lineTo(256, 540); });
    [[50, 400, 50, 468, 88, 494], [278, 400, 278, 468, 240, 494]].forEach(t => { g.fillStyle = 'rgba(255,95,162,.25)'; g.beginPath(); g.moveTo(t[0], t[1]); g.lineTo(t[2], t[3]); g.lineTo(t[4], t[5]); g.closePath(); g.fill(); glow('#ff5fa2', 4, () => { g.moveTo(t[0], t[1]); g.lineTo(t[2], t[3]); g.lineTo(t[4], t[5]); g.closePath(); }); });
    POST.forEach(p => { g.fillStyle = '#e9ecef'; g.beginPath(); g.arc(p[0], p[1], p[2], 0, 7); g.fill(); });
    g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 4; i++) { const y = 560 - i * 34; g.beginPath(); g.moveTo(330, y - 12); g.lineTo(323, y); g.lineTo(337, y); g.fill(); }
    g.fillStyle = '#0a0620'; g.fillRect(0, 610, W, 30); g.fillStyle = 'rgba(255,60,90,.4)'; g.fillRect(104, 606, 152, 4);
  }
  function menu() { G = null; ptr.clear(); k.play(false); const d = data();
    k.card(`<h3>최씨네 핀볼</h3><p>양쪽 채로 공을 튕겨 점수를 모아요!</p><div class="how">· 화면 <b>왼쪽</b>을 누르면 왼쪽 채, <b>오른쪽</b>을 누르면 오른쪽 채가 올라가요.<br>· 처음에는 화면을 꾹 눌렀다 떼면 공이 발사돼요. 오래 누를수록 세게!<br>· 동그란 별 버섯에 맞으면 점수, 별 표시 4개를 모두 켜면 점수가 배로 늘어요.<br>· 공은 3개예요.</div><button class="go" data-a="start">시작하기</button><p>최고 ${k.fmt(d.best || 0)}점</p>`); }
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); if (!bg) paintBg(); G = { score: 0, balls: 3, mult: 1, fl: [{ a: .5, on: false }, { a: .5, on: false }], lit: [0, 0, 0, 0], roll: [0, 0, 0], bf: [0, 0, 0], sf: [0, 0], fx: [], over: false, shake: 0, hits: 0, b: null, charge: 0, charging: false, saveT: 0, trail: [] }; ptr.clear(); k.card(null); k.play(true); newBall(false); k.msg('공 1번!', '꾹 눌렀다 떼면 발사', 1400); }
  function newBall(saved) { G.b = { x: 330, y: 592, vx: 0, vy: 0 }; G.state = 'lane'; G.gate = false; G.charge = 0; G.charging = false; G.trail = []; if (saved) { k.msg('한 번 더!', '공을 지켜 줬어요', 1000); } }
  function flip(i, on) { if (!G || G.over) return; if (on && !G.fl[i].on) k.blip('square', 180, 120, .05, .07); G.fl[i].on = on; }
  function plunge(on) { if (!G || G.over || G.state !== 'lane') return; if (on) { G.charging = true; } else if (G.charging) { G.charging = false; const b = G.b; b.vy = -(1040 + 520 * G.charge); b.vx = 0; G.state = 'play'; G.saveT = 9; G.charge = 0; k.blip('sawtooth', 120, 500, .25, .12); k.noise(.2, .15, 500); } }
  function add(n, x, y) { const v = n * G.mult; G.score += v; G.fx.push({ txt: '+' + v, x, y, t: 0 }); }
  function lose() { if (G.saveT > 0) return newBall(true); G.balls--; G.mult = 1; G.lit = [0, 0, 0, 0]; k.blip('sawtooth', 300, 60, .6, .12); G.shake = .3; if (G.balls <= 0) return over(); newBall(false); k.msg(`공 ${4 - G.balls}번!`, `${G.balls}개 남았어요`, 1200); }
  function over() { G.over = true; G.b = null; const d = data(), pts = G.score; api.save('pinball', { best: Math.max(d.best || 0, pts) }); const best = api.result('pinball', pts); k.tune([392, 330, 262], .16, 'sine'); k.msg('끝!', '', 1000);
    k.later(() => { k.play(false); k.result(pts >= (d.best || 0) && pts > 0 ? '새 기록이에요!' : '끝났어요!', '멋지게 튕겼어요.', [[k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수'], [G.hits + '번', '별 버섯 맞히기'], ['×' + G.maxMult, '가장 높은 배수']]); }, 1200); }

  function hitSeg(b, s, e, flipper) { const dx = s.x2 - s.x1, dy = s.y2 - s.y1, l2 = dx * dx + dy * dy, t = clamp(((b.x - s.x1) * dx + (b.y - s.y1) * dy) / l2, 0, 1), qx = s.x1 + dx * t, qy = s.y1 + dy * t, ex = b.x - qx, ey = b.y - qy, rr = BR + (flipper ? FR : 2), d2 = ex * ex + ey * ey; if (d2 >= rr * rr || d2 === 0) return false;
    const d = Math.sqrt(d2), nx = ex / d, ny = ey / d; b.x = qx + nx * rr; b.y = qy + ny * rr; let svx = 0, svy = 0; if (flipper) { svx = -flipper.w * (qy - s.y1); svy = flipper.w * (qx - s.x1); }
    const vn = (b.vx - svx) * nx + (b.vy - svy) * ny; if (vn >= 0) return false; b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; return { nx, ny, vn: -vn }; }
  function step(dt) { const b = G.b;
    G.fl.forEach((f, i) => { const tgt = f.on ? -.58 : .5, pa = f.a; f.a = clamp(f.a + (f.on ? -1 : 1) * 24 * dt, -.58, .5); f.w = (f.a - pa) / dt * (i ? -1 : 1); if (f.a === tgt) f.w = 0; });
    if (!b) return;
    if (G.state === 'lane') { b.x = 330; b.y = 592 + G.charge * 10; return; }
    b.vy += GR * dt; const sp = Math.hypot(b.vx, b.vy); if (sp > 1500) { b.vx *= 1500 / sp; b.vy *= 1500 / sp; } b.x += b.vx * dt; b.y += b.vy * dt;
    if (!G.gate && b.x < 296) G.gate = true;
    for (const s of WALLS) { const h = hitSeg(b, s, s.kind ? .2 : .5); if (h && s.kind && h.vn > 60) { b.vx += h.nx * 420; b.vy += h.ny * 420; const i = s.x1 < 180 ? 0 : 1; G.sf[i] = .18; add(50, b.x, b.y); k.blip('square', 500, 900, .07, .09); } else if (h && h.vn > 220) k.blip('triangle', 300, 200, .03, .04); }
    if (G.gate) hitSeg(b, GATE, .5);
    G.fl.forEach((f, i) => { const ang = i ? Math.PI - f.a : f.a, px = i ? RX : LX, s = { x1: px, y1: FY, x2: px + Math.cos(ang) * FL, y2: FY + Math.sin(ang) * FL }; hitSeg(b, s, .25, { w: f.w }); });
    BUMP.forEach((p, i) => { const dx = b.x - p[0], dy = b.y - p[1], rr = BR + p[2], d2 = dx * dx + dy * dy; if (d2 >= rr * rr) return; const d = Math.sqrt(d2) || 1, nx = dx / d, ny = dy / d; b.x = p[0] + nx * rr; b.y = p[1] + ny * rr; const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 2 * vn * nx; b.vy -= 2 * vn * ny; } const s2 = Math.max(Math.hypot(b.vx, b.vy), 560), s1 = Math.hypot(b.vx, b.vy) || 1; b.vx *= s2 / s1; b.vy *= s2 / s1; if (G.bf[i] <= 0) { G.bf[i] = .2; G.hits++; add(100, p[0], p[1] - 26); k.blip('sine', 700 + i * 120, 1300, .1, .12); k.noise(.05, .1, 2400); G.shake = .08; } });
    POST.concat(TARG.map(t => [t[0], t[1], 10])).forEach((p, i) => { const dx = b.x - p[0], dy = b.y - p[1], rr = BR + p[2], d2 = dx * dx + dy * dy; if (d2 >= rr * rr) return; const d = Math.sqrt(d2) || 1, nx = dx / d, ny = dy / d; b.x = p[0] + nx * rr; b.y = p[1] + ny * rr; const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 1.8 * vn * nx; b.vy -= 1.8 * vn * ny; } const ti = i - POST.length; if (ti >= 0 && !G.lit[ti]) { G.lit[ti] = 1; add(300, p[0], p[1] - 16); k.blip('triangle', 880, 1320, .12, .1); if (G.lit.every(x => x)) { G.mult = Math.min(5, G.mult + 1); G.lit = [0, 0, 0, 0]; add(2000 / G.mult, 181, 380); k.msg(`점수 ${G.mult}배!`, '별을 모두 켰어요', 1300); k.tune([523, 659, 784, 1047, 1319], .07, 'square', .08); } } });
    ROLL.forEach((r, i) => { if (!G.roll[i] && Math.hypot(b.x - r[0], b.y - r[1]) < 15) { G.roll[i] = 1; add(150, r[0], r[1]); k.blip('sine', 1000 + i * 200, 1400, .08, .08); if (G.roll.every(x => x)) { G.roll = [0, 0, 0]; add(1000, 181, 190); k.msg('삼총사 불 켜기!', '+' + 1000 * G.mult, 1000); } } });
    if (b.x > 314 && b.y > 588 && Math.abs(b.vy) < 80 && b.vy >= 0) { G.state = 'lane'; G.gate = false; b.vx = b.vy = 0; }
    if (b.y > H + 20) lose();
  }

  const sideOf = e => (k.pt(e).x < W / 2 ? 0 : 1);
  k.cv.addEventListener('pointerdown', e => { if (!G || G.over || k.paused) return; k.audio(); const s = sideOf(e); ptr.set(e.pointerId, s); try { k.cv.setPointerCapture(e.pointerId); } catch (x) {} flip(s, true); if (G.state === 'lane') plunge(true); });
  const up = e => { const s = ptr.get(e.pointerId); if (s == null) return; ptr.delete(e.pointerId); if (![...ptr.values()].includes(s)) flip(s, false); if (G && G.state === 'lane' && !ptr.size) plunge(false); };
  k.cv.addEventListener('pointerup', up); k.cv.addEventListener('pointercancel', up);

  function flipper(i) { const f = G.fl[i], ang = i ? Math.PI - f.a : f.a, px = i ? RX : LX; c.save(); c.translate(px, FY); c.rotate(ang); c.shadowColor = '#ffb3d1'; c.shadowBlur = f.on ? 16 : 6; const g = c.createLinearGradient(0, -9, 0, 9); g.addColorStop(0, '#ff8fbd'); g.addColorStop(1, '#d6336c'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 9.5, 1.571, 4.712); c.lineTo(FL, -5); c.arc(FL, 0, 5, -1.571, 1.571); c.closePath(); c.fill(); c.shadowBlur = 0; c.fillStyle = 'rgba(255,255,255,.5)'; M.rr(c, 4, -5.5, FL - 10, 3, 1.5); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 4, 0, 7); c.fill(); c.restore(); }

  k.loop((dt, now) => {
    if (!bg) paintBg(); c.save(); if (G && G.shake > 0) { G.shake -= dt; c.translate((Math.random() - .5) * 6, (Math.random() - .5) * 6); } c.drawImage(bg, 0, 0, W, H);
    if (!G) { c.restore(); return; }
    if (dt && !G.over) { if (G.charging) G.charge = Math.min(1, G.charge + dt * 1.1); G.saveT -= G.state === 'play' ? dt : 0; for (let i = 0; i < SUB && G.b; i++) step(dt / SUB); G.maxMult = Math.max(G.maxMult || 1, G.mult); for (let i = 0; i < 3; i++) G.bf[i] -= dt; G.sf[0] -= dt; G.sf[1] -= dt; if (G.b && G.state === 'play') { G.trail.push([G.b.x, G.b.y]); if (G.trail.length > 10) G.trail.shift(); } }
    // 불빛들
    ROLL.forEach((r, i) => { const on = G.roll[i]; c.fillStyle = on ? '#ffd43b' : 'rgba(255,255,255,.14)'; c.shadowColor = '#ffd43b'; c.shadowBlur = on ? 14 : 0; c.beginPath(); c.arc(r[0], r[1], 9, 0, 7); c.fill(); c.shadowBlur = 0; });
    TARG.forEach((t, i) => { const on = G.lit[i]; c.save(); c.shadowColor = '#ffd43b'; c.shadowBlur = on ? 16 : 0; c.fillStyle = on ? '#ffd43b' : '#4a3f8a'; c.beginPath(); c.arc(t[0], t[1], 10, 0, 7); c.fill(); c.restore(); c.fillStyle = on ? '#fff' : 'rgba(255,255,255,.5)'; c.beginPath(); for (let q = 0; q < 10; q++) { const a = q * .6283 - 1.571, r = q % 2 ? 2.6 : 6; c.lineTo(t[0] + Math.cos(a) * r, t[1] + Math.sin(a) * r); } c.fill(); });
    BUMP.forEach((p, i) => { const f = Math.max(0, G.bf[i]) / .2, r = p[2] * (1 + f * .18), col = ['#22d3ee', '#ff5fa2', '#ffd43b'][i]; c.save(); c.shadowColor = col; c.shadowBlur = 14 + f * 20; c.fillStyle = col; c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fill(); c.restore(); const g = c.createRadialGradient(p[0] - 6, p[1] - 7, 2, p[0], p[1], r); g.addColorStop(0, '#fff'); g.addColorStop(.5, col); g.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = g; c.beginPath(); c.arc(p[0], p[1], r - 2, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); for (let q = 0; q < 10; q++) { const a = q * .6283 - 1.571 + now, rr = q % 2 ? 4 : 9.5; c.lineTo(p[0] + Math.cos(a) * rr, p[1] + Math.sin(a) * rr); } c.fill(); });
    [0, 1].forEach(i => { if (G.sf[i] > 0) { const t = i ? [278, 400, 240, 494] : [50, 400, 88, 494]; c.strokeStyle = `rgba(255,255,255,${G.sf[i] / .18})`; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(t[0], t[1]); c.lineTo(t[2], t[3]); c.stroke(); } });
    if (G.gate) { c.strokeStyle = '#ffd43b'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(GATE.x1, GATE.y1); c.lineTo(GATE.x2, GATE.y2); c.stroke(); }
    // 발사대
    const py = 604 + G.charge * 14; c.fillStyle = '#868e96'; c.fillRect(326, py + 2, 8, 40); c.fillStyle = '#ff6b6b'; M.rr(c, 318, py - 2, 24, 8, 3); c.fill(); if (G.state === 'lane') { c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(350, 470, 6, 120); c.fillStyle = G.charge > .8 ? '#ff6b6b' : '#ffd43b'; c.fillRect(350, 590 - 120 * G.charge, 6, 120 * G.charge); }
    flipper(0); flipper(1);
    if (G.b) { const b = G.b; G.trail.forEach((t, i) => { c.fillStyle = `rgba(160,220,255,${i / 10 * .3})`; c.beginPath(); c.arc(t[0], t[1], BR * (i / 10), 0, 7); c.fill(); }); c.save(); c.shadowColor = '#bfe9ff'; c.shadowBlur = 12; const g = c.createRadialGradient(b.x - 3, b.y - 3, 1, b.x, b.y, BR); g.addColorStop(0, '#fff'); g.addColorStop(.6, '#cfd8e6'); g.addColorStop(1, '#7b8798'); c.fillStyle = g; c.beginPath(); c.arc(b.x, b.y, BR, 0, 7); c.fill(); c.restore(); }
    for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; if (f.t > .8) { G.fx.splice(i, 1); continue; } c.globalAlpha = Math.min(1, (0.8 - f.t) * 3); M.text(c, k, f.txt, clamp(f.x, 34, 300), f.y - f.t * 36, 15, '#ffd43b', 'center', '#1c0f4a'); c.globalAlpha = 1; }
    c.restore();
    // 알림판
    c.fillStyle = 'rgba(10,6,32,.88)'; M.rr(c, 8, 8, 292, 46, 14); c.fill(); c.strokeStyle = 'rgba(124,92,255,.7)'; c.lineWidth = 2; c.stroke(); M.text(c, k, k.fmt(G.score), 22, 32, 24, '#ffd43b', 'left'); M.text(c, k, `×${G.mult}`, 196, 32, 18, G.mult > 1 ? '#ff5fa2' : '#8f86c9'); for (let i = 0; i < 3; i++) { c.fillStyle = i < G.balls ? '#cfd8e6' : 'rgba(255,255,255,.18)'; c.beginPath(); c.arc(244 + i * 20, 31, 7, 0, 7); c.fill(); }
    if (G.state === 'lane' && !G.over) M.text(c, k, G.charging ? '손을 떼면 발사!' : '화면을 꾹 눌렀다 떼요', 172, 520, 15, '#fff', 'center', 'rgba(10,6,32,.9)'); else if (G.saveT > 0 && !G.over) M.text(c, k, '공 지킴이 켜짐', 181, 596, 12, '#7dff9a');
  });
  menu();
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.pinball = { mount };
})();

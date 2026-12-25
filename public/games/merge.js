/* 최씨네 과일 합치기 — 같은 과일끼리 붙으면 더 큰 과일로!
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, X0 = 22, X1 = 338, FLOOR = 604, LINE = 176, DROPY = 128, GR = 1500;
const R = [14, 19, 25, 31, 38, 46, 55, 65, 76, 88];
const NAME = ['체리', '딸기', '포도', '귤', '사과', '배', '복숭아', '파인애플', '멜론', '수박'];
const PTS = [0, 30, 60, 100, 150, 210, 280, 360, 450, 550];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

/* ---------- 물리 (위치 기반) ---------- */
function step(B, dt, onMerge) {
  const sub = 3, h = dt / sub;
  for (let s = 0; s < sub; s++) {
    for (const b of B) { let vx = (b.x - b.px) * .995, vy = (b.y - b.py) * .995; const sp = Math.hypot(vx, vy); if (sp > 9) { vx *= 9 / sp; vy *= 9 / sp; } b.px = b.x; b.py = b.y; b.x += vx; b.y += vy + GR * h * h; b.a += vx / b.r * .85; if (b.g < 1) { b.g = Math.min(1, b.g + h * 7); b.r = b.r0 + (R[b.l] - b.r0) * b.g; } b.age += h; }
    for (let it = 0; it < 6; it++) {
      for (let i = 0; i < B.length; i++) { const a = B[i]; for (let j = i + 1; j < B.length; j++) { const b = B[j], dx = b.x - a.x, dy = b.y - a.y, rr = a.r + b.r, d2 = dx * dx + dy * dy; if (d2 >= rr * rr) continue; const d = Math.sqrt(d2) || .01, ov = rr - d, nx = dx / d, ny = dy / d, ma = a.r * a.r, mb = b.r * b.r, t = ma + mb; a.x -= nx * ov * mb / t; a.y -= ny * ov * mb / t; b.x += nx * ov * ma / t; b.y += ny * ov * ma / t; if (a.l === b.l && !a.dead && !b.dead && a.g >= 1 && b.g >= 1) { a.dead = b.dead = true; onMerge(a, b); } } }
      for (const b of B) { if (b.x < X0 + b.r) b.x = X0 + b.r; else if (b.x > X1 - b.r) b.x = X1 - b.r; if (b.y > FLOOR - b.r) { b.y = FLOOR - b.r; b.px += (b.x - b.px) * .12; } }
    }
  }
}

/* ---------- 과일 그림 (한 번 그려 두고 돌려 쓴다) ---------- */
const COL = [['#ff6b81', '#d6304a'], ['#ff8787', '#e03131'], ['#b197fc', '#7048e8'], ['#ffc078', '#f76707'], ['#ff8787', '#c92a2a'], ['#e9f79a', '#a9c934'], ['#ffc9c9', '#ff8fa3'], ['#ffe066', '#f0a500'], ['#c0eb75', '#74b816'], ['#69db7c', '#2b8a3e']];
function paintFruit(l) {
  const r = R[l], S = 3, pad = Math.ceil(r * .5) + 4, n = (r + pad) * 2, cv = document.createElement('canvas'); cv.width = cv.height = n * S; const g = cv.getContext('2d'); g.scale(S, S); g.translate(n / 2, n / 2); g.lineJoin = 'round'; g.lineCap = 'round';
  const [c0, c1] = COL[l], out = 'rgba(70,30,10,.55)', lw = Math.max(1.6, r * .06);
  const leaf = (x, y, s, rot) => { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = '#51cf66'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * .6, -s * .7, s * 1.3, 0); g.quadraticCurveTo(s * .6, s * .5, 0, 0); g.fill(); g.strokeStyle = '#2b8a3e'; g.lineWidth = lw * .8; g.stroke(); g.restore(); };
  // 꼭지
  if (l === 0) { g.strokeStyle = '#5c940d'; g.lineWidth = lw * 1.3; g.beginPath(); g.moveTo(0, -r * .8); g.quadraticCurveTo(r * .2, -r * 1.35, r * .7, -r * 1.3); g.stroke(); leaf(r * .5, -r * 1.3, r * .5, -.3); }
  else if (l === 1) { for (let i = -2; i <= 2; i++) leaf(0, -r * .82, r * .55, -1.57 + i * .55); }
  else if (l === 7) { for (let i = -2; i <= 2; i++) { g.save(); g.translate(i * r * .14, -r * .85); g.rotate(i * .32); g.fillStyle = i % 2 ? '#40c057' : '#69db7c'; g.beginPath(); g.moveTo(-r * .13, 0); g.quadraticCurveTo(0, -r * .7, 0, -r * .62); g.quadraticCurveTo(0, -r * .7, r * .13, 0); g.closePath(); g.fill(); g.strokeStyle = '#2b8a3e'; g.lineWidth = lw * .8; g.stroke(); g.restore(); } }
  else if (l !== 2) { g.strokeStyle = '#7a4a1c'; g.lineWidth = lw * 1.5; g.beginPath(); g.moveTo(0, -r * .86); g.lineTo(r * .06, -r * 1.14); g.stroke(); if (l !== 9 && l !== 8) leaf(r * .06, -r * 1.02, r * .42, -.35); }
  // 몸
  const bg = g.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r); bg.addColorStop(0, c0); bg.addColorStop(1, c1); g.fillStyle = bg; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip();
  if (l === 1) { g.fillStyle = '#fff3bf'; for (let i = 0; i < 16; i++) { const a = i * 2.4, d = r * (.3 + (i % 4) * .17); g.beginPath(); g.ellipse(Math.cos(a) * d, Math.sin(a) * d * .9 + r * .1, r * .05, r * .075, 0, 0, 7); g.fill(); } }
  else if (l === 2) { g.fillStyle = 'rgba(255,255,255,.16)'; [[-.45, -.2], [.4, -.35], [.05, .5], [-.5, .5], [.55, .35]].forEach(([x, y]) => { g.beginPath(); g.arc(x * r, y * r, r * .3, 0, 7); g.fill(); }); }
  else if (l === 3) { g.fillStyle = 'rgba(180,80,0,.25)'; for (let i = 0; i < 22; i++) { const a = i * 2.4, d = r * (.2 + (i % 5) * .16); g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, r * .028, 0, 7); g.fill(); } }
  else if (l === 6) { g.strokeStyle = 'rgba(230,80,110,.5)'; g.lineWidth = lw * 1.2; g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(-r * .3, 0, 0, r); g.stroke(); }
  else if (l === 7) { g.strokeStyle = 'rgba(160,90,0,.4)'; g.lineWidth = lw; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(i * r * .34 - r, -r); g.lineTo(i * r * .34 + r, r); g.moveTo(i * r * .34 + r, -r); g.lineTo(i * r * .34 - r, r); g.stroke(); } }
  else if (l === 8) { g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = lw * .9; for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(i * r * .36 - r * .6, -r); g.quadraticCurveTo(i * r * .36 + r * .2, 0, i * r * .36 - r * .5, r); g.stroke(); g.beginPath(); g.moveTo(-r, i * r * .36 - r * .3); g.quadraticCurveTo(0, i * r * .36 + r * .2, r, i * r * .36 - r * .2); g.stroke(); } }
  else if (l === 9) { g.fillStyle = '#1e6b30'; for (let i = -3; i <= 3; i++) { g.beginPath(); const x = i * r * .34; g.moveTo(x - r * .06, -r); for (let y = -r; y <= r; y += r * .2) g.lineTo(x + Math.sin(y * .12 + i) * r * .07 - r * .07, y); for (let y = r; y >= -r; y -= r * .2) g.lineTo(x + Math.sin(y * .12 + i + 1) * r * .07 + r * .07, y); g.closePath(); g.fill(); } }
  g.fillStyle = 'rgba(0,0,0,.1)'; g.beginPath(); g.arc(r * .12, r * .16, r * .98, 0, 7); g.arc(0, 0, r * .98, 0, 7, true); g.fill('evenodd'); g.restore();
  g.strokeStyle = out; g.lineWidth = lw; g.beginPath(); g.arc(0, 0, r - lw / 2, 0, 7); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(-r * .42, -r * .5, r * .24, r * .12, -.7, 0, 7); g.fill();
  // 얼굴
  const ey = r * .02, ex = r * .3, er = Math.max(1.8, r * .085); g.fillStyle = '#3a1d0a'; g.beginPath(); g.arc(-ex, ey, er, 0, 7); g.arc(ex, ey, er, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-ex + er * .3, ey - er * .35, er * .38, 0, 7); g.arc(ex + er * .3, ey - er * .35, er * .38, 0, 7); g.fill();
  g.strokeStyle = '#3a1d0a'; g.lineWidth = Math.max(1.3, r * .05); g.beginPath(); g.arc(0, ey + r * .1, r * .16, .25, 2.9); g.stroke(); g.fillStyle = 'rgba(255,90,110,.4)'; g.beginPath(); g.ellipse(-ex - r * .16, ey + r * .2, r * .13, r * .08, 0, 0, 7); g.ellipse(ex + r * .16, ey + r * .2, r * .13, r * .08, 0, 0, 7); g.fill();
  return { cv, n };
}

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('merge');
  const k = M.make(el, api, { cls: 'mg', W, H, bg: '#3b2a5c', on(a) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); },
    key(e, down) { if (!G || G.over) return; if (e.key === 'ArrowLeft') hold.l = down; else if (e.key === 'ArrowRight') hold.r = down; else if (down && (e.key === ' ' || e.key === 'ArrowDown') && !e.repeat) { e.preventDefault(); drop(); } } });
  const c = k.c, hold = { l: false, r: false }, SP = R.map((_, l) => paintFruit(l)); let G = null, bg = null, down = null;
  const fruit = (l, x, y, rot, sc, al) => { const s = SP[l], n = s.n * (sc || 1); c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (al != null) c.globalAlpha = al; c.drawImage(s.cv, -n / 2, -n / 2, n, n); c.restore(); };
  const pick = () => { const m = G ? Math.min(4, 2 + Math.floor(G.n / 6)) : 2, r = Math.random(); return Math.floor(r * r * (m + 1)); };

  function paintBg() {
    bg = document.createElement('canvas'); bg.width = W * 2; bg.height = H * 2; const g = bg.getContext('2d'); g.scale(2, 2);
    const sk = g.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#5f3dc4'); sk.addColorStop(.5, '#9775fa'); sk.addColorStop(1, '#fcc2d7'); g.fillStyle = sk; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,255,255,${.05 + (i % 4) * .03})`; g.beginPath(); g.arc((i * 83) % W, (i * 139) % H, 8 + (i * 7) % 22, 0, 7); g.fill(); }
    // 유리 상자
    g.fillStyle = 'rgba(40,20,80,.28)'; M.rr(g, X0 - 6, LINE - 44, X1 - X0 + 12, FLOOR - LINE + 56, 18); g.fill();
    const gl = g.createLinearGradient(X0, 0, X1, 0); gl.addColorStop(0, 'rgba(255,255,255,.3)'); gl.addColorStop(.12, 'rgba(255,255,255,.1)'); gl.addColorStop(.88, 'rgba(255,255,255,.1)'); gl.addColorStop(1, 'rgba(255,255,255,.26)'); g.fillStyle = gl; M.rr(g, X0, LINE - 38, X1 - X0, FLOOR - LINE + 38, 12); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 4; g.beginPath(); g.moveTo(X0 - 2, LINE - 40); g.lineTo(X0 - 2, FLOOR - 8); g.quadraticCurveTo(X0 - 2, FLOOR + 2, X0 + 10, FLOOR + 2); g.lineTo(X1 - 10, FLOOR + 2); g.quadraticCurveTo(X1 + 2, FLOOR + 2, X1 + 2, FLOOR - 8); g.lineTo(X1 + 2, LINE - 40); g.stroke();
    g.fillStyle = '#7048e8'; M.rr(g, X0 - 12, FLOOR + 4, X1 - X0 + 24, 22, 10); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; M.rr(g, X0 - 6, FLOOR + 7, X1 - X0 + 12, 5, 3); g.fill();
  }
  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>최씨네 과일 합치기</h3><p>같은 과일 둘이 만나면 더 큰 과일이 돼요!</p><div class="how">· 손가락을 좌우로 움직여 자리를 잡고, <b>떼면 떨어져요</b>.<br>· 체리 → 딸기 → 포도 … 마지막은 <b>수박</b>!<br>· 과일이 맨 위 줄을 넘은 채로 있으면 끝나요.</div><button class="go" data-a="start">시작하기</button><p>최고 ${k.fmt(d.best || 0)}점 · 가장 큰 과일 ${d.top != null ? NAME[d.top] : '아직 없음'}</p>`); }
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); if (!bg) paintBg(); G = { B: [], x: W / 2, cur: 0, next: 0, cool: 0, score: 0, top: 0, n: 0, over: false, warn: 0, fx: [], pop: [], combo: 0, comboT: 0 }; G.cur = pick(); G.next = pick(); k.card(null); k.play(true); k.msg('시작!', '손을 떼면 과일이 떨어져요', 1300); }
  function drop() { if (!G || G.over || G.cool > 0 || k.paused) return; const r = R[G.cur], x = clamp(G.x, X0 + r, X1 - r); G.B.push({ x, y: DROPY, px: x, py: DROPY - 1.5, l: G.cur, r, r0: r, g: 1, a: 0, age: 0 }); G.cur = G.next; G.next = pick(); G.cool = .5; G.n++; k.blip('sine', 520, 300, .09, .08); }
  function onMerge(a, b) { const l = a.l, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2; G.combo = G.comboT > 0 ? G.combo + 1 : 1; G.comboT = 1.1; const mul = Math.min(5, G.combo);
    if (l < 9) { G.add.push({ x, y, px: x, py: y, l: l + 1, r: R[l], r0: R[l], g: 0, a: (a.a + b.a) / 2, age: 0 }); G.score += PTS[l + 1] * mul; G.top = Math.max(G.top, l + 1); if (l + 1 >= 7 && !G['seen' + (l + 1)]) { G['seen' + (l + 1)] = 1; k.msg(NAME[l + 1] + '!', '큰 과일이 나왔어요', 1200); } }
    else { G.score += 2000 * mul; k.msg('수박 두 통!', '+' + k.fmt(2000 * mul), 1500); k.tune([523, 659, 784, 1047, 1319], .08, 'square', .08); }
    k.blip('triangle', 300 + l * 70 + mul * 40, 600 + l * 90 + mul * 40, .13, .1); k.noise(.07, .08, 1500 + l * 100);
    G.pop.push({ x, y, t: 0, txt: '+' + PTS[Math.min(9, l + 1)] * mul, big: mul > 1 }); for (let i = 0; i < 9 + l; i++) { const an = Math.random() * 6.28, sp = 60 + Math.random() * (120 + l * 14); G.fx.push({ x, y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 40, t: 0, col: COL[Math.min(9, l + 1)][i % 2], r: 3 + Math.random() * 3 }); } G.fx.push({ x, y, ring: R[l], t: 0 }); }
  function over() { G.over = true; const d = data(), pts = G.score; api.save('merge', { best: Math.max(d.best || 0, pts), top: Math.max(d.top == null ? 0 : d.top, G.top) }); const best = api.result('merge', pts); k.tune([392, 330, 262], .16, 'sine'); k.msg('가득 찼어요!', '', 1300);
    k.later(() => { k.play(false); k.result(pts >= (d.best || 0) && pts > 0 ? '새 기록이에요!' : '끝났어요!', `${NAME[G.top]}까지 만들었어요.`, [[k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수'], [NAME[G.top], '가장 큰 과일'], [G.n + '개', '떨어뜨린 과일']]); }, 1500); }

  k.cv.addEventListener('pointerdown', e => { if (!G || G.over) return; k.audio(); down = e.pointerId; try { k.cv.setPointerCapture(down); } catch (x) {} G.x = k.pt(e).x; });
  k.cv.addEventListener('pointermove', e => { if (G && (e.pointerId === down || e.pointerType === 'mouse')) G.x = k.pt(e).x; });
  k.cv.addEventListener('pointerup', e => { if (e.pointerId !== down) return; down = null; if (G) { G.x = k.pt(e).x; drop(); } });
  k.cv.addEventListener('pointercancel', e => { if (e.pointerId === down) down = null; });

  k.loop((dt, now) => {
    if (!bg) paintBg(); c.drawImage(bg, 0, 0, W, H);
    if (!G) { for (let i = 0; i < 10; i++) fruit(i, 36 + (i % 5) * 72, 250 + Math.floor(i / 5) * 190 + Math.sin(now * 1.5 + i) * 6, Math.sin(now + i) * .15, i > 6 ? .55 : .8); return; }
    if (dt && !G.over) {
      G.cool -= dt; G.comboT -= dt; const d = (hold.r ? 1 : 0) - (hold.l ? 1 : 0); if (d) G.x = clamp(G.x + d * 220 * dt, X0, X1);
      G.add = []; step(G.B, dt, onMerge); if (G.add.length) { G.B = G.B.filter(b => !b.dead).concat(G.add); } else if (G.B.some(b => b.dead)) G.B = G.B.filter(b => !b.dead);
      const hi = G.B.some(b => b.age > 1.3 && b.y - b.r < LINE); G.warn = hi ? G.warn + dt : Math.max(0, G.warn - dt * 2); if (G.warn > 2.6) over();
    }
    // 위험선
    c.setLineDash([10, 8]); c.lineDashOffset = -now * 20; c.strokeStyle = G.warn > .5 ? `rgba(255,80,80,${.6 + .4 * Math.sin(now * 12)})` : 'rgba(255,255,255,.55)'; c.lineWidth = G.warn > .5 ? 4 : 2.5; c.beginPath(); c.moveTo(X0 + 4, LINE); c.lineTo(X1 - 4, LINE); c.stroke(); c.setLineDash([]);
    for (const b of G.B) { c.fillStyle = 'rgba(40,10,70,.16)'; c.beginPath(); c.ellipse(b.x + b.r * .1, b.y + b.r * .14, b.r, b.r, 0, 0, 7); c.fill(); }
    for (const b of G.B) fruit(b.l, b.x, b.y, b.a, b.r / R[b.l] * (b.g < 1 ? 1 + .18 * Math.sin(b.g * 3.14) : 1));
    // 떨어뜨릴 과일과 안내선
    if (!G.over) { const r = R[G.cur], x = clamp(G.x, X0 + r, X1 - r), rdy = G.cool <= 0; c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2; c.setLineDash([3, 9]); c.beginPath(); c.moveTo(x, DROPY + r); c.lineTo(x, FLOOR); c.stroke(); c.setLineDash([]); fruit(G.cur, x, DROPY + (rdy ? Math.sin(now * 4) * 2 : -8), 0, rdy ? 1 : .7, rdy ? 1 : .5);
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x - 16, DROPY - r - 14, 16, 10, 0, 0, 7); c.ellipse(x + 2, DROPY - r - 20, 18, 13, 0, 0, 7); c.ellipse(x + 20, DROPY - r - 13, 14, 9, 0, 0, 7); c.fill(); }
    for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; if (f.t > .5) { G.fx.splice(i, 1); continue; } const al = 1 - f.t / .5; if (f.ring) { c.strokeStyle = `rgba(255,255,255,${al})`; c.lineWidth = 4 * al; c.beginPath(); c.arc(f.x, f.y, f.ring + f.t * 90, 0, 7); c.stroke(); } else { f.vy += 500 * dt; f.x += f.vx * dt; f.y += f.vy * dt; c.globalAlpha = al; c.fillStyle = f.col; c.beginPath(); c.arc(f.x, f.y, f.r * al, 0, 7); c.fill(); c.globalAlpha = 1; } }
    for (let i = G.pop.length - 1; i >= 0; i--) { const p = G.pop[i]; p.t += dt; if (p.t > .9) { G.pop.splice(i, 1); continue; } c.globalAlpha = Math.min(1, (0.9 - p.t) * 3); M.text(c, k, p.txt, p.x, p.y - p.t * 46, p.big ? 24 : 18, p.big ? '#ffd43b' : '#fff', 'center', '#3b1d6e'); c.globalAlpha = 1; }
    // 알림판
    c.fillStyle = 'rgba(40,20,80,.6)'; M.rr(c, 8, 8, 150, 50, 16); c.fill(); M.text(c, k, '점수', 22, 22, 12, '#d0bfff', 'left'); M.text(c, k, k.fmt(G.score), 22, 41, 22, '#fff', 'left');
    c.fillStyle = 'rgba(40,20,80,.6)'; M.rr(c, 166, 8, 134, 50, 16); c.fill(); M.text(c, k, '다음', 180, 22, 12, '#d0bfff', 'left'); fruit(G.next, 270, 33, 0, Math.min(1, 20 / R[G.next])); M.text(c, k, NAME[G.next], 180, 41, 16, '#fff', 'left');
    if (G.comboT > 0 && G.combo > 1) M.text(c, k, `${G.combo}번 연속!`, W / 2, 86, 20, '#ffd43b', 'center', '#3b1d6e');
    for (let i = 0; i < 10; i++) { const x = 30 + i * 33.3; c.globalAlpha = i <= G.top ? 1 : .35; fruit(i, x, 626, 0, 12 / R[i]); c.globalAlpha = 1; }
  });
  menu();
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.merge = { mount, _t: { step, R } };
})();

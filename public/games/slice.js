/* 최씨네 과일 자르기 — 날아오르는 과일을 손가락으로 쓱! 폭탄은 조심
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, GV = 640, TIME = 60;
const FR = [
  { skin: '#2f9e44', dark: '#1b5e20', rim: '#d8f5a2', flesh: '#ff6b6b', seed: '#3b1d0f', r: 31 },   // 수박
  { skin: '#fd7e14', dark: '#d9480f', rim: '#fff4e6', flesh: '#ffb057', seed: null, r: 24 },        // 오렌지
  { skin: '#e03131', dark: '#a61e1e', rim: '#fff9db', flesh: '#fff3bf', seed: '#7a4a1c', r: 23 },   // 사과
  { skin: '#9c7a45', dark: '#6f5327', rim: '#f4fce3', flesh: '#94d82d', seed: '#2b2b2b', r: 21 },   // 키위
  { skin: '#ff8fa3', dark: '#e64980', rim: '#fff3bf', flesh: '#ffd43b', seed: null, r: 23 },        // 복숭아
  { skin: '#7048e8', dark: '#4c2fb0', rim: '#e5dbff', flesh: '#b197fc', seed: null, r: 19 }         // 자두
];

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('slice');
  const k = M.make(el, api, { cls: 'sl', W, H, bg: '#3b2414', on(a) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); } });
  const c = k.c; let G = null, bg = null, ptr = null, last = null, trail = [];

  function paintBg() { bg = document.createElement('canvas'); bg.width = W * 2; bg.height = H * 2; const g = bg.getContext('2d'); g.scale(2, 2);
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#7a4a22'); gr.addColorStop(1, '#4a2a12'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) { const x = i * 60; g.fillStyle = i % 2 ? 'rgba(255,220,160,.05)' : 'rgba(0,0,0,.07)'; g.fillRect(x, 0, 60, H); g.strokeStyle = 'rgba(30,14,4,.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke();
      for (let j = 0; j < 7; j++) { const y = (j * 97 + i * 53) % H; g.strokeStyle = 'rgba(40,20,6,.22)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x + 10, y); g.bezierCurveTo(x + 22, y + 26, x + 36, y - 8, x + 50, y + 34); g.stroke(); } }
    const v = g.createRadialGradient(180, 300, 120, 180, 320, 420); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = v; g.fillRect(0, 0, W, H); }

  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>최씨네 과일 자르기</h3><p>날아오르는 과일을 손가락으로 쓱 그어요!</p><div class="how">· 과일 위로 손가락을 <b>쓱 그으면</b> 반으로 잘려요.<br>· 한 번에 여러 개를 자르면 <b>콤보 점수</b>를 더 받아요.<br>· <b>폭탄</b>을 자르면 하트가 줄어요. 하트는 3개!<br>· 시간은 ${TIME}초예요.</div><button class="go" data-a="start">시작하기</button><p>최고 ${k.fmt(d.best || 0)}점 · 최고 콤보 ${d.combo || 0}개</p>`); }
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); if (!bg) paintBg();
    G = { items: [], halves: [], fx: [], splats: [], score: 0, hearts: 3, time: TIME, next: .8, t: 0, cut: 0, combo: 0, comboT: 0, best: 0, over: false, shake: 0, flash: 0 }; trail = []; last = null;
    k.card(null); k.play(true); k.msg('쓱싹쓱싹!', '과일을 그어서 잘라요', 1200); }
  function toss() { const lv = Math.min(1, G.t / 45), n = 1 + (Math.random() < .35 + lv * .4 ? 1 : 0) + (Math.random() < lv * .45 ? 1 : 0);
    for (let i = 0; i < n; i++) { const bomb = G.t > 7 && Math.random() < .1 + lv * .08 && !G.items.some(q => q.bomb && q.y > 300), x = 50 + Math.random() * 260, vy = -(600 + Math.random() * 150), kind = Math.floor(Math.random() * FR.length);
      G.items.push({ x, y: H + 36 + i * 22, vx: (180 - x) * (.35 + Math.random() * .5) + (Math.random() - .5) * 60, vy, rot: Math.random() * 6.28, vr: (Math.random() - .5) * 5, bomb, kind, r: bomb ? 23 : FR[kind].r }); }
    k.blip('sine', 240, 460, .12, .04); }
  function slice(it, ang) { it.dead = true;
    if (it.bomb) { G.hearts--; G.shake = .45; G.flash = .35; G.combo = 0; k.noise(.4, .35, 300); k.blip('sawtooth', 200, 50, .4, .16); for (let i = 0; i < 22; i++) { const a = Math.random() * 6.28, s = 80 + Math.random() * 260; G.fx.push({ x: it.x, y: it.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: .7, col: i % 2 ? '#ffd43b' : '#ff6b35', r: 3 + Math.random() * 4 }); }
      if (G.hearts <= 0) return over('펑! 폭탄을 건드렸어요'); k.msg('펑!', `폭탄은 피해요 · 하트 ${G.hearts}개`, 900); return; }
    const f = FR[it.kind], nx = Math.cos(ang + 1.571), ny = Math.sin(ang + 1.571);
    for (const s of [-1, 1]) G.halves.push({ x: it.x + nx * s * 4, y: it.y + ny * s * 4, vx: it.vx + nx * s * 95, vy: it.vy * .35 + ny * s * 95 - 60, rot: ang + (s > 0 ? 0 : Math.PI), vr: s * (3 + Math.random() * 3), kind: it.kind });
    for (let i = 0; i < 9; i++) { const a = Math.random() * 6.28, s = 60 + Math.random() * 170; G.fx.push({ x: it.x, y: it.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, t: 0, life: .55, col: f.flesh, r: 2 + Math.random() * 3.5 }); }
    G.splats.push({ x: it.x, y: it.y, col: f.flesh, t: 0, r: f.r * 1.2, a: Math.random() * 6.28 });
    G.cut++; G.combo++; G.comboT = .32; G.score += 10; G.fx.push({ txt: '+10', x: it.x, y: it.y - 16, t: 0, life: .7 });
    k.noise(.07, .16, 2400, 0, 1.2); k.blip('triangle', 520 + Math.min(G.combo, 8) * 70, 900, .08, .07); }
  function over(why) { if (G.over) return; G.over = true; const d = data(), pts = G.score, prev = d.best || 0; api.save('slice', { best: Math.max(d.best || 0, pts), combo: Math.max(d.combo || 0, G.best) }); const best = api.result('slice', pts); k.tune(G.hearts > 0 ? [523, 659, 784, 1047] : [392, 330, 262], .13, 'triangle');
    k.later(() => { k.play(false); k.result(pts > prev ? '새 기록이에요!' : G.hearts > 0 ? '시간 끝!' : '수고했어요!', why, [[k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수'], [G.cut + '개', '자른 과일'], [G.best + '개', '최고 콤보']]); }, 1100); }

  k.cv.addEventListener('pointerdown', e => { k.audio(); ptr = e.pointerId; try { k.cv.setPointerCapture(ptr); } catch (x) {} last = k.pt(e); trail = [{ x: last.x, y: last.y, t: 0 }]; });
  k.cv.addEventListener('pointermove', e => { if (e.pointerId !== ptr || !last) return; const p = k.pt(e), d = Math.hypot(p.x - last.x, p.y - last.y); if (d < 3) return; trail.push({ x: p.x, y: p.y, t: 0 }); if (trail.length > 14) trail.shift();
    if (G && !G.over && !k.paused) { const ang = Math.atan2(p.y - last.y, p.x - last.x), dx = p.x - last.x, dy = p.y - last.y;
      for (const it of G.items) { if (it.dead) continue; const u = M.clamp(((it.x - last.x) * dx + (it.y - last.y) * dy) / (d * d), 0, 1); if (Math.hypot(last.x + dx * u - it.x, last.y + dy * u - it.y) < it.r + 3) slice(it, ang); } }
    last = p; });
  const up = e => { if (e.pointerId === ptr) { ptr = null; last = null; } }; k.cv.addEventListener('pointerup', up); k.cv.addEventListener('pointercancel', up);

  function whole(it) { const f = FR[it.kind], r = it.r; c.save(); c.translate(it.x, it.y); c.rotate(it.rot); const g = c.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r); g.addColorStop(0, f.skin); g.addColorStop(1, f.dark); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; c.stroke();
    if (it.kind === 0) { c.strokeStyle = 'rgba(10,60,20,.55)'; c.lineWidth = 3.4; for (let i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(0, 0, Math.abs(i) * r * .42 + 1, r - 2, 0, i < 0 ? 1.571 : -1.571, i < 0 ? 4.712 : 1.571); c.stroke(); } }
    else { c.strokeStyle = '#5b3a1a'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -r + 2); c.lineTo(2, -r - 6); c.stroke(); c.fillStyle = '#51cf66'; c.beginPath(); c.ellipse(8, -r - 4, 7, 3.4, -.5, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.38)'; c.beginPath(); c.ellipse(-r * .38, -r * .42, r * .3, r * .16, -.7, 0, 7); c.fill(); c.restore(); }
  function half(h) { const f = FR[h.kind], r = f.r; c.save(); c.translate(h.x, h.y); c.rotate(h.rot); c.fillStyle = f.dark; c.beginPath(); c.arc(0, 0, r, 0, Math.PI); c.closePath(); c.fill(); c.fillStyle = f.skin; c.beginPath(); c.arc(0, 0, r - 1.5, 0, Math.PI); c.closePath(); c.fill();
    c.fillStyle = f.rim; c.beginPath(); c.ellipse(0, 0, r - 1, r * .3, 0, 0, 7); c.fill(); c.fillStyle = f.flesh; c.beginPath(); c.ellipse(0, 0, r - 5, r * .3 - 3, 0, 0, 7); c.fill();
    if (f.seed) { c.fillStyle = f.seed; for (let i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(i * (r - 9) / 2.6, (i % 2) * 1.5, 1.6, 2.4, 0, 0, 7); c.fill(); } } else { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i * 1.047) * (r - 7), Math.sin(i * 1.047) * (r * .3 - 4)); c.stroke(); } }
    c.restore(); }
  function bomb(it, now) { c.save(); c.translate(it.x, it.y); c.rotate(it.rot); const r = it.r, g = c.createRadialGradient(-7, -8, 2, 0, 0, r); g.addColorStop(0, '#5c6470'); g.addColorStop(1, '#14171c'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.strokeStyle = '#000'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#2b3038'; M.rr(c, -6, -r - 6, 12, 9, 2); c.fill();
    c.strokeStyle = '#c9a26b'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -r - 5); c.quadraticCurveTo(10, -r - 16, 16, -r - 10); c.stroke(); const s = 4 + Math.sin(now * 30) * 2; c.fillStyle = '#ffd43b'; c.shadowColor = '#ff922b'; c.shadowBlur = 12; c.beginPath(); c.arc(16, -r - 10, s, 0, 7); c.fill(); c.shadowBlur = 0;
    c.strokeStyle = '#ff6b6b'; c.lineWidth = 4; c.beginPath(); c.moveTo(-8, -6); c.lineTo(8, 10); c.moveTo(8, -6); c.lineTo(-8, 10); c.stroke(); c.restore(); }

  k.loop((dt, now) => {
    if (!bg) paintBg(); c.save(); if (G && G.shake > 0) { G.shake -= dt; c.translate((Math.random() - .5) * 10, (Math.random() - .5) * 8); } c.drawImage(bg, 0, 0, W, H);
    if (!G) { c.restore(); return; }
    if (dt && !G.over) { G.t += dt; G.time -= dt; G.next -= dt; if (G.next <= 0 && G.time > 1.2) { toss(); G.next = 1.25 - Math.min(.5, G.t / 90); }
      if (G.comboT > 0) { G.comboT -= dt; if (G.comboT <= 0) { if (G.combo >= 3) { const b = G.combo * 5; G.score += b; G.fx.push({ txt: `${G.combo} 콤보! +${b}`, x: 180, y: 250, t: 0, life: 1, big: true }); k.tune([784, 988, 1319], .06, 'square', .07); } G.best = Math.max(G.best, G.combo); G.combo = 0; } }
      if (G.time <= 0) { G.time = 0; G.best = Math.max(G.best, G.combo); over(`과일을 ${G.cut}개 잘랐어요.`); } }
    if (dt) { for (const it of G.items) { it.vy += GV * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.vr * dt; if (it.y > H + 60 && it.vy > 0) it.dead = true; } G.items = G.items.filter(q => !q.dead);
      for (const h of G.halves) { h.vy += GV * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.rot += h.vr * dt; } G.halves = G.halves.filter(h => h.y < H + 60);
      for (const s of G.splats) s.t += dt; G.splats = G.splats.filter(s => s.t < 2.2); for (const p of trail) p.t += dt; trail = trail.filter(p => p.t < .22); }
    for (const s of G.splats) { c.globalAlpha = .34 * (1 - s.t / 2.2); c.fillStyle = s.col; for (let i = 0; i < 7; i++) { const a = s.a + i * .9, d = i ? s.r * (.5 + (i % 3) * .28) : 0; c.beginPath(); c.arc(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d, i ? s.r * .22 : s.r * .7, 0, 7); c.fill(); } c.globalAlpha = 1; }
    G.halves.forEach(half); for (const it of G.items) it.bomb ? bomb(it, now) : whole(it);
    for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; if (f.t > f.life) { G.fx.splice(i, 1); continue; } const a = 1 - f.t / f.life; if (f.txt) { c.globalAlpha = Math.min(1, a * 2); M.text(c, k, f.txt, f.x, f.y - f.t * 46, f.big ? 30 : 17, f.big ? '#ffd43b' : '#fff', 'center', '#2b1608'); c.globalAlpha = 1; continue; } f.vy += 500 * dt; f.x += f.vx * dt; f.y += f.vy * dt; c.globalAlpha = a; c.fillStyle = f.col; c.beginPath(); c.arc(f.x, f.y, f.r, 0, 7); c.fill(); c.globalAlpha = 1; }
    if (trail.length > 1) { c.lineCap = 'round'; c.lineJoin = 'round'; for (let i = 1; i < trail.length; i++) { const a = trail[i - 1], b = trail[i], w = (i / trail.length) * (1 - b.t / .22); c.strokeStyle = `rgba(140,220,255,${.5 * w})`; c.lineWidth = 16 * w; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); c.strokeStyle = `rgba(255,255,255,${w})`; c.lineWidth = 6 * w; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); } }
    if (G.flash > 0) { G.flash -= dt; c.fillStyle = `rgba(255,255,255,${Math.max(0, G.flash) * 2})`; c.fillRect(-10, -10, W + 20, H + 20); }
    c.restore();
    c.fillStyle = 'rgba(30,14,4,.86)'; M.rr(c, 8, 8, 292, 44, 14); c.fill(); M.text(c, k, k.fmt(G.score), 22, 31, 22, '#ffd43b', 'left');
    c.fillStyle = 'rgba(255,255,255,.16)'; M.rr(c, 108, 25, 110, 10, 5); c.fill(); c.fillStyle = G.time < 10 ? '#ff6b6b' : '#69db7c'; M.rr(c, 108, 25, Math.max(10, 110 * G.time / TIME), 10, 5); c.fill(); M.text(c, k, Math.ceil(G.time) + '초', 163, 17, 11, '#fff');
    for (let i = 0; i < 3; i++) M.text(c, k, '♥', 286 - i * 20, 32, 19, i < G.hearts ? '#ff6b6b' : 'rgba(255,255,255,.25)');
  });
  menu();
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.slice = { mount };
})();

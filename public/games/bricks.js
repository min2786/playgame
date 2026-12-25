/* 최씨네 벽돌 깨기 — 공을 튕겨 반짝이는 벽돌을 모두 깨요
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, X0 = 12, X1 = 348, TOP = 66, BW = 42, BH = 22, BY0 = 100, PY = 572, PH = 14, BR = 6.5;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const COL = { 1: ['#ff8787', '#e03131'], 2: ['#ffc078', '#f76707'], 3: ['#ffe066', '#f0a500'], 4: ['#8ce99a', '#2f9e44'], 5: ['#74c0fc', '#1c7ed6'], 6: ['#f783ac', '#d6336c'], S: ['#e9ecef', '#868e96'], X: ['#5c6370', '#2b2f38'] };
const LEVELS = [
  ['........', '11111111', '22222222', '33333333', '44444444'],
  ['...11...', '..2222..', '.333333.', '44444444', '.555555.', '..6666..'],
  ['1.1.1.1.', '.2.2.2.2', 'S.S.S.S.', '.4.4.4.4', '5.5.5.5.'],
  ['.66..66.', '66666666', '66666666', '.666666.', '..6666..', '...66...'],
  ['33333333', '3XX33XX3', '33333333', 'S......S', '44444444', '4X4444X4'],
  ['1.......', '21......', '321.....', '4321....', '54321...', '654321..', 'S654321.'],
  ['..3333..', '.3....3.', '3.5..5.3', '3......3', '3.6..6.3', '3..66..3', '.3....3.', '..3333..'],
  ['SSSSSSSS', 'S222222S', 'S2X22X2S', 'S222222S', 'S2XXXX2S', 'S222222S', 'SSSSSSSS']
];
const PUP = { W: ['넓게', '#22b8cf'], M: ['공 3개', '#be4bdb'], S: ['천천히', '#40c057'], H: ['하트', '#fa5252'], F: ['불공', '#fd7e14'] };

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('bricks');
  const k = M.make(el, api, { cls: 'bk', W, H, bg: '#0b1030', on(a) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); },
    key(e, down) { if (!G) return; if (e.key === 'ArrowLeft') hold.l = down; else if (e.key === 'ArrowRight') hold.r = down; else if (down && e.key === ' ') { e.preventDefault(); launch(); } } });
  const c = k.c, hold = { l: false, r: false }; let G = null, down = null, stars = null;

  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>최씨네 벽돌 깨기</h3><p>공을 튕겨서 벽돌을 모두 깨요!</p><div class="how">· 손가락을 좌우로 움직이면 받침대가 따라와요.<br>· 화면을 누르면 공이 출발해요.<br>· 떨어지는 <b>선물</b>을 받으면 받침대가 넓어지거나 공이 늘어나요.<br>· 공을 놓치면 하트가 줄어요. 하트는 3개!</div><button class="go" data-a="start">시작하기</button><p>최고 ${k.fmt(d.best || 0)}점 · 가장 멀리 ${d.lv || 1}단계</p>`); }
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); G = { lv: 0, score: 0, lives: 3, px: W / 2, pw: 78, balls: [], bricks: [], pups: [], fx: [], wide: 0, slow: 0, fire: 0, combo: 0, over: false, state: 'ready', flash: 0 }; k.card(null); k.play(true); load(0); }
  function load(n) { const L = LEVELS[n % LEVELS.length]; G.lv = n; G.bricks = []; L.forEach((row, r) => [...row].forEach((ch, i) => { if (ch !== '.') G.bricks.push({ x: X0 + i * BW, y: BY0 + r * BH, t: ch, hp: ch === 'S' ? 2 : 1, hit: 0 }); })); G.pups = []; G.wide = G.slow = G.fire = 0; G.pw = 78; stick(); k.msg(`${n + 1}단계`, '화면을 누르면 출발!', 1300); }
  const speed = () => (300 + Math.min(180, G.lv * 14)) * (G.slow > 0 ? .68 : 1);
  function stick() { G.balls = [{ x: G.px, y: PY - BR - 1, vx: 0, vy: 0, stuck: true, trail: [] }]; G.state = 'ready'; G.combo = 0; }
  function launch() { if (!G || G.over || k.paused || G.state !== 'ready') return; const b = G.balls.find(q => q.stuck); if (!b) return; const a = -Math.PI / 2 + (Math.random() - .5) * .5; b.stuck = false; b.vx = Math.cos(a) * speed(); b.vy = Math.sin(a) * speed(); G.state = 'play'; k.blip('square', 440, 880, .08, .06); }
  function burst(x, y, col, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 50 + Math.random() * 180; G.fx.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, t: 0, col, r: 2 + Math.random() * 3 }); } }
  function hitBrick(br, ball) { if (br.t === 'X' && !(G.fire > 0)) { br.hit = .2; k.blip('square', 180, 150, .05, .05); return; } br.hp -= G.fire > 0 ? 9 : 1; br.hit = .2;
    if (br.hp <= 0) { br.dead = true; G.combo++; G.score += 10 + Math.min(G.combo, 20) * 2; burst(br.x + BW / 2, br.y + BH / 2, COL[br.t][0], 9); k.blip('triangle', 500 + Math.min(G.combo, 14) * 50, 900 + Math.min(G.combo, 14) * 50, .07, .08);
      if (Math.random() < .17 && br.t !== 'X') { const ks = 'WWMMSSFH'; G.pups.push({ x: br.x + BW / 2, y: br.y + BH / 2, t: ks[Math.floor(Math.random() * ks.length)] }); } }
    else { k.blip('square', 320, 260, .05, .06); } }
  function take(t) { k.tune([660, 880, 1100], .06, 'square', .07); k.msg(PUP[t][0] + '!', '', 700); if (t === 'W') { G.wide = 12; } else if (t === 'S') { G.slow = 8; G.balls.forEach(b => { const s = Math.hypot(b.vx, b.vy) || 1; b.vx *= speed() / s; b.vy *= speed() / s; }); } else if (t === 'H') G.lives = Math.min(5, G.lives + 1); else if (t === 'F') G.fire = 6;
    else if (t === 'M') { const add = []; G.balls.filter(b => !b.stuck).forEach(b => { if (G.balls.length + add.length >= 9) return; const a = Math.atan2(b.vy, b.vx), s = Math.hypot(b.vx, b.vy); [-.45, .45].forEach(d => add.push({ x: b.x, y: b.y, vx: Math.cos(a + d) * s, vy: Math.sin(a + d) * s, trail: [] })); }); G.balls.push(...add); } }
  function lose() { G.lives--; G.shake = .3; k.blip('sawtooth', 300, 80, .4, .12); if (G.lives <= 0) return over(false); G.wide = G.slow = G.fire = 0; G.pups = []; stick(); k.msg('아이쿠!', `하트 ${G.lives}개 남았어요`, 1000); }
  function over() { G.over = true; const d = data(), pts = G.score; api.save('bricks', { best: Math.max(d.best || 0, pts), lv: Math.max(d.lv || 1, G.lv + 1) }); const best = api.result('bricks', pts); k.tune([392, 330, 262], .16, 'sine');
    k.later(() => { k.play(false); k.result(pts >= (d.best || 0) && pts > 0 ? '새 기록이에요!' : '끝났어요!', `${G.lv + 1}단계까지 갔어요.`, [[k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수'], [(G.lv + 1) + '단계', '도착한 단계'], [G.lives + '개', '남은 하트']]); }, 1000); }

  function stepBall(b, dt) {
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.x < X0 + BR) { b.x = X0 + BR; b.vx = Math.abs(b.vx); k.blip('sine', 300, 300, .03, .03); } else if (b.x > X1 - BR) { b.x = X1 - BR; b.vx = -Math.abs(b.vx); k.blip('sine', 300, 300, .03, .03); }
    if (b.y < TOP + BR) { b.y = TOP + BR; b.vy = Math.abs(b.vy); }
    // 받침대
    if (b.vy > 0 && b.y + BR >= PY && b.y - BR < PY + PH && Math.abs(b.x - G.px) < G.pw / 2 + BR) { const off = clamp((b.x - G.px) / (G.pw / 2), -1, 1), a = -Math.PI / 2 + off * 1.05, s = speed(); b.vx = Math.cos(a) * s; b.vy = Math.sin(a) * s; b.y = PY - BR; G.combo = 0; G.pbounce = .15; k.blip('square', 260, 420, .05, .06); }
    // 벽돌 (한 번에 하나)
    for (const br of G.bricks) { if (br.dead) continue; const nx = clamp(b.x, br.x + 1, br.x + BW - 1), ny = clamp(b.y, br.y + 1, br.y + BH - 1), dx = b.x - nx, dy = b.y - ny; if (dx * dx + dy * dy >= BR * BR) continue; hitBrick(br, b);
      if (!(G.fire > 0 && br.dead)) { const ox = (BW / 2 + BR) - Math.abs(b.x - (br.x + BW / 2)), oy = (BH / 2 + BR) - Math.abs(b.y - (br.y + BH / 2)); if (ox < oy) { b.vx = Math.abs(b.vx) * (b.x < br.x + BW / 2 ? -1 : 1); b.x += b.vx > 0 ? ox : -ox; } else { b.vy = Math.abs(b.vy) * (b.y < br.y + BH / 2 ? -1 : 1); b.y += b.vy > 0 ? oy : -oy; } }
      break; }
    if (Math.abs(b.vy) < 60) b.vy = (b.vy < 0 ? -1 : 1) * 60; // 옆으로만 도는 공 방지
  }

  k.cv.addEventListener('pointerdown', e => { if (!G || G.over) return; k.audio(); down = e.pointerId; try { k.cv.setPointerCapture(down); } catch (x) {} G.px = k.pt(e).x; G.moved = 0; G.sx = e.clientX; });
  k.cv.addEventListener('pointermove', e => { if (G && (e.pointerId === down || e.pointerType === 'mouse')) { G.px = k.pt(e).x; if (e.pointerId === down) G.moved = Math.max(G.moved || 0, Math.abs(e.clientX - G.sx)); } });
  k.cv.addEventListener('pointerup', e => { if (e.pointerId !== down) return; down = null; launch(); });
  k.cv.addEventListener('pointercancel', e => { if (e.pointerId === down) down = null; });

  function brick(br, now) { const [c0, c1] = COL[br.t], x = br.x + 1.5, y = br.y + 1.5, w = BW - 3, h = BH - 3, sc = br.hit > 0 ? 1 - br.hit * .4 : 1; c.save(); if (sc !== 1) { c.translate(x + w / 2, y + h / 2); c.scale(sc, sc); c.translate(-x - w / 2, -y - h / 2); }
    c.fillStyle = 'rgba(0,0,0,.3)'; M.rr(c, x + 1, y + 3, w, h, 6); c.fill(); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, c0); g.addColorStop(1, c1); c.fillStyle = g; M.rr(c, x, y, w, h, 6); c.fill();
    c.fillStyle = 'rgba(255,255,255,.45)'; M.rr(c, x + 3, y + 2.5, w - 6, 5, 2.5); c.fill(); c.fillStyle = 'rgba(0,0,0,.16)'; M.rr(c, x + 2, y + h - 5, w - 4, 3.5, 2); c.fill();
    if (br.t === 'S') { c.strokeStyle = br.hp > 1 ? 'rgba(255,255,255,.9)' : 'rgba(60,60,70,.8)'; c.lineWidth = 1.5; c.beginPath(); if (br.hp > 1) { c.moveTo(x + 8, y + h - 5); c.lineTo(x + 16, y + 5); c.moveTo(x + 15, y + h - 5); c.lineTo(x + 23, y + 5); } else { c.moveTo(x + 10, y + 3); c.lineTo(x + 17, y + 10); c.lineTo(x + 14, y + 12); c.lineTo(x + 24, y + h - 2); } c.stroke(); }
    else if (br.t === 'X') { c.fillStyle = 'rgba(255,255,255,.35)'; [[5, 5], [w - 5, 5], [5, h - 5], [w - 5, h - 5]].forEach(([dx, dy]) => { c.beginPath(); c.arc(x + dx, y + dy, 1.6, 0, 7); c.fill(); }); }
    if (br.hit > .12) { c.fillStyle = `rgba(255,255,255,${br.hit * 3})`; M.rr(c, x, y, w, h, 6); c.fill(); } c.restore(); }

  k.loop((dt, now) => {
    if (!stars) stars = Array.from({ length: 70 }, (_, i) => [(i * 137.5) % W, (i * 71.3) % H, .4 + (i % 5) * .25, i]);
    const hue = G ? (G.lv * 47) % 360 : 220, bgG = c.createLinearGradient(0, 0, 0, H); bgG.addColorStop(0, `hsl(${hue},55%,16%)`); bgG.addColorStop(1, `hsl(${(hue + 50) % 360},60%,8%)`); c.fillStyle = bgG; c.fillRect(0, 0, W, H);
    stars.forEach(s => { c.fillStyle = `rgba(255,255,255,${.25 + .35 * Math.sin(now * s[2] * 2 + s[3])})`; c.fillRect(s[0], (s[1] + now * s[2] * 6) % H, s[2] * 1.6, s[2] * 1.6); });
    c.fillStyle = 'rgba(255,255,255,.05)'; M.rr(c, X0 - 4, TOP - 4, X1 - X0 + 8, H, 12); c.fill(); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(X0 - 3, H); c.lineTo(X0 - 3, TOP + 8); c.quadraticCurveTo(X0 - 3, TOP - 3, X0 + 8, TOP - 3); c.lineTo(X1 - 8, TOP - 3); c.quadraticCurveTo(X1 + 3, TOP - 3, X1 + 3, TOP + 8); c.lineTo(X1 + 3, H); c.stroke();
    if (!G) { LEVELS[6].forEach((row, r) => [...row].forEach((ch, i) => { if (ch !== '.') brick({ x: X0 + i * BW, y: BY0 + r * BH, t: ch, hp: 2, hit: 0 }, now); })); return; }
    if (dt && !G.over) {
      const d = (hold.r ? 1 : 0) - (hold.l ? 1 : 0); if (d) G.px += d * 380 * dt; G.wide -= dt; G.slow -= dt; G.fire -= dt; G.pbounce = Math.max(0, (G.pbounce || 0) - dt);
      const tw = G.wide > 0 ? 118 : 78; G.pw += (tw - G.pw) * Math.min(1, dt * 10); G.px = clamp(G.px, X0 + G.pw / 2, X1 - G.pw / 2);
      for (const b of G.balls) { if (b.stuck) { b.x = G.px; b.y = PY - BR - 1; continue; } for (let i = 0; i < 3; i++) stepBall(b, dt / 3); b.trail.push([b.x, b.y]); if (b.trail.length > 8) b.trail.shift(); }
      G.bricks.forEach(b => { if (b.hit > 0) b.hit -= dt; }); G.bricks = G.bricks.filter(b => !b.dead);
      G.balls = G.balls.filter(b => b.y < H + 20); if (!G.balls.length) lose();
      for (const p of G.pups) { p.y += 130 * dt; if (p.y > PY - 8 && p.y < PY + PH + 10 && Math.abs(p.x - G.px) < G.pw / 2 + 14) { p.got = true; take(p.t); } } G.pups = G.pups.filter(p => !p.got && p.y < H + 20);
      if (!G.over && G.state !== 'clear' && !G.bricks.some(b => b.t !== 'X')) { G.score += 500; k.tune([523, 659, 784, 1047, 1319], .09, 'square', .08); k.msg('모두 깼어요!', '+500', 1200); G.state = 'clear'; const n = G.lv + 1; k.later(() => { if (G && !G.over) load(n); }, 1400); G.balls = [{ x: G.px, y: PY - BR - 1, vx: 0, vy: 0, stuck: true, trail: [], hold: true }]; }
    }
    c.save(); if (G.shake > 0) { G.shake -= dt; c.translate((Math.random() - .5) * 8, (Math.random() - .5) * 6); }
    G.bricks.forEach(b => brick(b, now));
    for (const p of G.pups) { const col = PUP[p.t][1]; c.save(); c.shadowColor = col; c.shadowBlur = 12; c.fillStyle = col; M.rr(c, p.x - 17, p.y - 10, 34, 20, 10); c.fill(); c.shadowBlur = 0; c.fillStyle = 'rgba(255,255,255,.4)'; M.rr(c, p.x - 13, p.y - 8, 26, 6, 3); c.fill(); c.restore(); M.text(c, k, p.t === 'H' ? '♥' : p.t === 'W' ? '↔' : p.t === 'M' ? '●●' : p.t === 'S' ? '느림' : '불', p.x, p.y + 1, p.t === 'S' ? 10 : 13, '#fff'); }
    // 받침대
    const pw = G.pw, py = PY + (G.pbounce || 0) * 20, pg = c.createLinearGradient(0, py, 0, py + PH); pg.addColorStop(0, '#f8f9fa'); pg.addColorStop(1, '#adb5bd'); c.save(); c.shadowColor = G.wide > 0 ? '#22b8cf' : '#74c0fc'; c.shadowBlur = 14; c.fillStyle = pg; M.rr(c, G.px - pw / 2, py, pw, PH, 7); c.fill(); c.restore(); c.fillStyle = G.wide > 0 ? '#22b8cf' : '#ff6b6b'; M.rr(c, G.px - pw / 2, py, 14, PH, 7); c.fill(); M.rr(c, G.px + pw / 2 - 14, py, 14, PH, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; M.rr(c, G.px - pw / 2 + 16, py + 2.5, pw - 32, 3, 1.5); c.fill();
    for (const b of G.balls) { const fire = G.fire > 0; b.trail.forEach((t, i) => { c.fillStyle = fire ? `rgba(255,140,40,${i / 8 * .5})` : `rgba(255,255,255,${i / 8 * .3})`; c.beginPath(); c.arc(t[0], t[1], BR * (i / 8), 0, 7); c.fill(); }); c.save(); c.shadowColor = fire ? '#ff922b' : '#fff'; c.shadowBlur = 12; const g = c.createRadialGradient(b.x - 2, b.y - 2, 1, b.x, b.y, BR); g.addColorStop(0, '#fff'); g.addColorStop(1, fire ? '#ff922b' : '#a5d8ff'); c.fillStyle = g; c.beginPath(); c.arc(b.x, b.y, BR, 0, 7); c.fill(); c.restore(); }
    for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; if (f.t > .5) { G.fx.splice(i, 1); continue; } f.vy += 420 * dt; f.x += f.vx * dt; f.y += f.vy * dt; c.globalAlpha = 1 - f.t / .5; c.fillStyle = f.col; c.fillRect(f.x - f.r / 2, f.y - f.r / 2, f.r, f.r); c.globalAlpha = 1; }
    c.restore();
    // 알림판
    c.fillStyle = 'rgba(8,12,34,.8)'; M.rr(c, 8, 8, 292, 44, 14); c.fill(); M.text(c, k, k.fmt(G.score), 22, 31, 22, '#fff', 'left'); M.text(c, k, `${G.lv + 1}단계`, 154, 31, 15, '#ffd43b'); for (let i = 0; i < Math.max(3, G.lives); i++) M.text(c, k, '♥', 286 - i * 19, 32, 18, i < G.lives ? '#ff6b6b' : 'rgba(255,255,255,.25)');
    let ty = 600; [['wide', '넓게', '#22b8cf', 12], ['slow', '천천히', '#40c057', 8], ['fire', '불공', '#fd7e14', 6]].forEach(([key, nm, col, mx]) => { if (G[key] > 0) { c.fillStyle = 'rgba(8,12,34,.7)'; M.rr(c, 14, ty, 74, 16, 8); c.fill(); c.fillStyle = col; M.rr(c, 14, ty, 74 * G[key] / mx, 16, 8); c.fill(); M.text(c, k, nm, 51, ty + 9, 11, '#fff'); ty -= 20; } });
    if (G.state === 'ready' && !G.over) M.text(c, k, '화면을 누르면 출발!', W / 2, PY - 60 + Math.sin(now * 4) * 3, 16, '#fff', 'center', 'rgba(8,12,34,.8)');
  });
  menu();
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.bricks = { mount };
})();

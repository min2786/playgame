/* 최씨네 지렁이 키우기 — 손가락을 따라 꼬물꼬물, 과일을 먹고 쑥쑥
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, TOP = 60, R = 11, GAP = 5;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const SKIN = [['#8ce99a', '#2f9e44'], ['#ffc078', '#e8590c'], ['#b197fc', '#6741d9'], ['#74c0fc', '#1c7ed6']];

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('snake');
  const k = M.make(el, api, { cls: 'sn', W, H, bg: '#1f5c33', on(a, t) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); else if (a === 'opt') { skin = +t.dataset.v; api.save('snake', { skin }); } },
    key(e, down) { if (e.key === 'ArrowLeft' || e.key === 'a') hold.l = down; else if (e.key === 'ArrowRight' || e.key === 'd') hold.r = down; } });
  const c = k.c, hold = { l: false, r: false }; let G = null, bg = null, ptr = null, skin = data().skin || 0;

  function paintBg() { bg = document.createElement('canvas'); bg.width = W * 2; bg.height = H * 2; const g = bg.getContext('2d'); g.scale(2, 2);
    for (let y = 0; y < H; y += 40) for (let x = 0; x < W; x += 40) { g.fillStyle = (x / 40 + y / 40) % 2 ? '#7ccf6a' : '#86d674'; g.fillRect(x, y, 40, 40); }
    for (let i = 0; i < 120; i++) { const x = (i * 97.3) % W, y = TOP + (i * 61.7) % (H - TOP); g.strokeStyle = i % 2 ? 'rgba(255,255,255,.2)' : 'rgba(30,110,50,.25)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y - 6); g.moveTo(x + 4, y); g.lineTo(x + 5, y - 5); g.stroke(); }
    for (let i = 0; i < 9; i++) { const x = 30 + (i * 83) % 300, y = TOP + 40 + (i * 139) % 500, col = ['#fff', '#ffd43b', '#ff8fb1'][i % 3]; for (let p = 0; p < 5; p++) { g.fillStyle = col; g.beginPath(); g.arc(x + Math.cos(p * 1.257) * 4, y + Math.sin(p * 1.257) * 4, 3, 0, 7); g.fill(); } g.fillStyle = '#f08c00'; g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill(); }
    g.strokeStyle = '#8a5a22'; g.lineWidth = 8; g.strokeRect(4, TOP + 4, W - 8, H - TOP - 8); g.strokeStyle = '#d9a253'; g.lineWidth = 3; g.strokeRect(4, TOP + 4, W - 8, H - TOP - 8); }
  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>지렁이 키우기</h3><p>과일을 먹고 지렁이를 길게 길게 키워요!</p><div class="lab">지렁이 색</div>${k.opts('skin', [[0, '초록'], [1, '주황'], [2, '보라'], [3, '파랑']], skin)}<div class="how">· 화면을 누르면 지렁이가 <b>손가락 쪽으로</b> 기어가요.<br>· 과일을 먹으면 몸이 길어지고, 별은 점수가 더 많아요.<br>· <b>선인장</b>과 <b>내 몸</b>에 부딪히면 하트가 줄어요. 하트는 3개!</div><button class="go" data-a="start">시작하기</button><p>최고 ${k.fmt(d.best || 0)}점 · 가장 길게 ${d.len || 0}마디</p>`); }
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); if (!bg) paintBg(); G = { x: 180, y: 380, a: -Math.PI / 2, tx: 180, ty: 200, len: 8, trail: [], foods: [], cacti: [], fx: [], score: 0, hearts: 3, inv: 0, eaten: 0, over: false, t: 0, star: null, maxLen: 8, dist: 0 };
    for (let i = 0; i < 80; i++) G.trail.push([180, 380 + i * GAP]); for (let i = 0; i < 3; i++) food(); k.card(null); k.play(true); k.msg('꼬물꼬물!', '손가락 쪽으로 기어가요', 1300); }
  function free(pad) { for (let i = 0; i < 40; i++) { const x = 30 + Math.random() * (W - 60), y = TOP + 34 + Math.random() * (H - TOP - 68); if (Math.hypot(x - G.x, y - G.y) < 90) continue; if (G.cacti.some(q => Math.hypot(q.x - x, q.y - y) < pad + 24) || G.foods.some(q => Math.hypot(q.x - x, q.y - y) < pad)) continue; return { x, y }; } return { x: 60, y: TOP + 60 }; }
  function food() { const p = free(34); G.foods.push({ x: p.x, y: p.y, k: Math.floor(Math.random() * 3), t: 0 }); }
  function hurt(why) { if (G.inv > 0) return; G.hearts--; G.inv = 1.8; G.len = Math.max(6, Math.floor(G.len * .7)); k.blip('sawtooth', 300, 90, .3, .13); k.noise(.15, .2, 400); G.shake = .3; if (G.hearts <= 0) return over(); k.msg(why, `하트 ${G.hearts}개 남았어요`, 900); }
  function over() { G.over = true; const d = data(), pts = G.score; api.save('snake', { best: Math.max(d.best || 0, pts), len: Math.max(d.len || 0, G.maxLen) }); const best = api.result('snake', pts); k.tune([392, 330, 262], .16, 'sine');
    k.later(() => { k.play(false); k.result(pts >= (d.best || 0) && pts > 0 ? '새 기록이에요!' : '수고했어요!', `지렁이가 ${G.maxLen}마디까지 자랐어요.`, [[k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수'], [G.maxLen + '마디', '가장 긴 길이'], [G.eaten + '개', '먹은 과일']]); }, 1100); }

  k.cv.addEventListener('pointerdown', e => { if (!G) return; k.audio(); ptr = e.pointerId; try { k.cv.setPointerCapture(ptr); } catch (x) {} const p = k.pt(e); G.tx = p.x; G.ty = p.y; G.aim = true; });
  k.cv.addEventListener('pointermove', e => { if (G && (e.pointerId === ptr || e.pointerType === 'mouse')) { const p = k.pt(e); G.tx = p.x; G.ty = p.y; G.aim = true; } });
  const up = e => { if (e.pointerId === ptr) ptr = null; }; k.cv.addEventListener('pointerup', up); k.cv.addEventListener('pointercancel', up);

  function fruit(f, now) { const y = f.y + Math.sin(now * 4 + f.x) * 2, s = Math.min(1, f.t * 5); c.save(); c.translate(f.x, y); c.scale(s, s); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(1, 12, 10, 3.5, 0, 0, 7); c.fill(); c.lineJoin = 'round'; c.strokeStyle = '#6b2b12'; c.lineWidth = 2;
    if (f.k === 0) { c.fillStyle = '#ff6b6b'; c.beginPath(); c.arc(0, 1, 10.5, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#7a4a1c'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, -8); c.lineTo(2, -14); c.stroke(); c.fillStyle = '#51cf66'; c.beginPath(); c.ellipse(6, -12, 5, 2.6, -.5, 0, 7); c.fill(); }
    else if (f.k === 1) { c.fillStyle = '#ff5a6e'; c.beginPath(); c.moveTo(0, 13); c.bezierCurveTo(-15, 3, -11, -10, 0, -7); c.bezierCurveTo(11, -10, 15, 3, 0, 13); c.fill(); c.stroke(); c.fillStyle = '#40c057'; c.beginPath(); c.moveTo(-7, -7); c.lineTo(0, -12); c.lineTo(7, -7); c.lineTo(0, -4); c.fill(); c.fillStyle = '#fff3bf'; [[-4, 0], [4, 1], [0, 6]].forEach(([a, b]) => { c.beginPath(); c.arc(a, b, 1.2, 0, 7); c.fill(); }); }
    else { c.fillStyle = '#ffd43b'; c.beginPath(); c.moveTo(-11, -3); c.quadraticCurveTo(-5, 13, 11, 5); c.quadraticCurveTo(12, 2, 10, 1); c.quadraticCurveTo(-2, 6, -8, -6); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-4, -3, 3, 1.6, -.6, 0, 7); c.fill(); c.restore(); }
  function cactus(q) { const s = Math.min(1, q.t / .8); c.save(); c.translate(q.x, q.y); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(1, 13, 13, 4, 0, 0, 7); c.fill(); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = '#1b5e20'; c.lineWidth = 2.2; c.fillStyle = '#c97a2b'; M.rr(c, -9, 6, 18, 9, 3); c.fill(); c.stroke(); c.fillStyle = '#2f9e44'; M.rr(c, -6, -15, 12, 23, 6); c.fill(); c.stroke(); M.rr(c, -14, -6, 7, 11, 3.5); c.fill(); c.stroke(); M.rr(c, 7, -10, 7, 12, 3.5); c.fill(); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 1.4; [[-2, -10], [2, -4], [-1, 2], [-11, -2], [10, -5]].forEach(([a, b]) => { c.beginPath(); c.moveTo(a - 2, b); c.lineTo(a + 2, b); c.stroke(); }); c.fillStyle = '#ff8fb1'; c.beginPath(); c.arc(0, -16, 3.4, 0, 7); c.fill(); c.restore(); }

  k.loop((dt, now) => {
    if (!bg) paintBg(); c.save(); if (G && G.shake > 0) { G.shake -= dt; c.translate((Math.random() - .5) * 7, (Math.random() - .5) * 6); } c.drawImage(bg, 0, 0, W, H);
    if (!G) { c.restore(); return; }
    if (dt && !G.over) {
      G.t += dt; G.inv = Math.max(0, G.inv - dt); const sp = 108 + Math.min(70, G.eaten * 1.6);
      if (hold.l || hold.r) { G.a += ((hold.r ? 1 : 0) - (hold.l ? 1 : 0)) * 4 * dt; G.aim = false; } else if (G.aim) { const want = Math.atan2(G.ty - G.y, G.tx - G.x); let d = want - G.a; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; if (Math.hypot(G.tx - G.x, G.ty - G.y) > 14) G.a += clamp(d, -4.6 * dt, 4.6 * dt); }
      G.x += Math.cos(G.a) * sp * dt; G.y += Math.sin(G.a) * sp * dt;
      if (G.x < 8 + R) { G.x = 8 + R; G.a = Math.sin(G.a) < 0 ? -1.571 : 1.571; } else if (G.x > W - 8 - R) { G.x = W - 8 - R; G.a = Math.sin(G.a) < 0 ? -1.571 : 1.571; } if (G.y < TOP + 8 + R) { G.y = TOP + 8 + R; G.a = Math.cos(G.a) < 0 ? 3.1416 : 0; } else if (G.y > H - 8 - R) { G.y = H - 8 - R; G.a = Math.cos(G.a) < 0 ? 3.1416 : 0; }
      G.dist += sp * dt; while (G.dist >= GAP) { G.dist -= GAP; G.trail.unshift([G.x, G.y]); } const need = G.len * 3 + 4; if (G.trail.length > need) G.trail.length = need;
      for (const f of G.foods) { f.t += dt; if (Math.hypot(f.x - G.x, f.y - G.y) < R + 12) { f.got = true; G.len += 2; G.eaten++; G.score += 10 + Math.floor(G.len / 5); G.maxLen = Math.max(G.maxLen, G.len); k.blip('triangle', 700 + Math.min(G.eaten, 20) * 20, 1200, .09, .09); for (let i = 0; i < 6; i++) G.fx.push({ x: f.x, y: f.y, vx: (Math.random() - .5) * 150, vy: (Math.random() - .5) * 150, t: 0, col: ['#ff6b6b', '#ff5a6e', '#ffd43b'][f.k] }); } }
      const ate = G.foods.filter(f => f.got).length; G.foods = G.foods.filter(f => !f.got); for (let i = 0; i < ate; i++) { food(); if (G.eaten % 5 === 0 && G.cacti.length < 9) { const p = free(46); G.cacti.push({ x: p.x, y: p.y, t: 0 }); k.blip('square', 200, 160, .12, .05); } if (G.eaten % 7 === 0 && !G.star) { const p = free(30); G.star = { x: p.x, y: p.y, t: 0, a: Math.random() * 6.28 }; } }
      if (G.star) { const s = G.star; s.t += dt; s.x += Math.cos(s.a) * 30 * dt; s.y += Math.sin(s.a) * 30 * dt; if (s.x < 30 || s.x > W - 30) s.a = Math.PI - s.a; if (s.y < TOP + 30 || s.y > H - 30) s.a = -s.a; if (Math.hypot(s.x - G.x, s.y - G.y) < R + 14) { G.score += 50; G.len += 3; G.maxLen = Math.max(G.maxLen, G.len); G.fx.push({ txt: '+50', x: s.x, y: s.y, t: 0 }); k.tune([784, 988, 1175, 1568], .06, 'square', .08); G.star = null; } else if (s.t > 9) G.star = null; }
      for (const q of G.cacti) { q.t += dt; if (q.t > .8 && Math.hypot(q.x - G.x, q.y - G.y) < R + 12) hurt('따가워요!'); }
      for (let i = 20; i < G.trail.length; i += 2) if (Math.hypot(G.trail[i][0] - G.x, G.trail[i][1] - G.y) < R * 1.25) { hurt('내 몸에 부딪혔어요!'); break; }
    }
    G.cacti.forEach(cactus); G.foods.forEach(f => fruit(f, now));
    if (G.star) { const s = G.star; c.save(); c.translate(s.x, s.y); c.rotate(now * 2); c.shadowColor = '#ffd43b'; c.shadowBlur = 14; c.fillStyle = '#ffd43b'; c.beginPath(); for (let q = 0; q < 10; q++) { const a = q * .6283 - 1.571, r = q % 2 ? 6 : 13; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.shadowBlur = 0; c.strokeStyle = '#b07a00'; c.lineWidth = 2; c.stroke(); c.restore(); }
    // 지렁이 (꼬리부터)
    const col = SKIN[skin], tr = G.trail, blink = G.inv > 0 && Math.floor(now * 12) % 2;
    if (!blink) { for (let i = Math.min(tr.length - 1, G.len * 3); i >= 0; i -= 3) { const p = tr[i], n = i / 3, rr = R * (i > G.len * 3 - 12 ? .6 + .4 * (G.len * 3 - i) / 12 : 1); c.fillStyle = 'rgba(0,0,0,.14)'; c.beginPath(); c.arc(p[0] + 2, p[1] + 4, rr, 0, 7); c.fill(); }
      for (let i = Math.min(tr.length - 1, G.len * 3); i >= 0; i -= 3) { const p = tr[i], n = Math.round(i / 3), rr = R * (i > G.len * 3 - 12 ? .6 + .4 * (G.len * 3 - i) / 12 : 1); const g = c.createRadialGradient(p[0] - 3, p[1] - 4, 1, p[0], p[1], rr); g.addColorStop(0, n % 2 ? '#fff3bf' : col[0]); g.addColorStop(1, n % 2 ? '#fcc419' : col[1]); c.fillStyle = g; c.beginPath(); c.arc(p[0], p[1], rr, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1.4; c.stroke(); }
      c.save(); c.translate(G.x, G.y); c.rotate(G.a); c.fillStyle = '#ff6b81'; c.fillRect(R - 1, -1.5, 8 + Math.sin(now * 14) * 3, 3); const g = c.createRadialGradient(-3, -4, 1, 0, 0, R + 3); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R + 3, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 1.6; c.stroke(); [-1, 1].forEach(s => { c.fillStyle = '#fff'; c.beginPath(); c.arc(5, s * 6, 4.6, 0, 7); c.fill(); c.fillStyle = '#222'; c.beginPath(); c.arc(6.6, s * 6, 2.3, 0, 7); c.fill(); }); c.fillStyle = 'rgba(255,120,140,.5)'; c.beginPath(); c.arc(-2, 9, 3, 0, 7); c.arc(-2, -9, 3, 0, 7); c.fill(); c.restore(); }
    for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; if (f.t > .6) { G.fx.splice(i, 1); continue; } if (f.txt) { M.text(c, k, f.txt, f.x, f.y - f.t * 40, 18, '#ffd43b', 'center', '#1f5c33'); continue; } f.x += f.vx * dt; f.y += f.vy * dt; c.globalAlpha = 1 - f.t / .6; c.fillStyle = f.col; c.beginPath(); c.arc(f.x, f.y, 3, 0, 7); c.fill(); c.globalAlpha = 1; }
    c.restore();
    c.fillStyle = 'rgba(8,38,18,.85)'; M.rr(c, 8, 8, 292, 44, 14); c.fill(); M.text(c, k, k.fmt(G.score), 22, 31, 22, '#fff', 'left'); M.text(c, k, `${G.len}마디`, 150, 31, 15, '#b2f2bb'); for (let i = 0; i < 3; i++) M.text(c, k, '♥', 286 - i * 20, 32, 19, i < G.hearts ? '#ff6b6b' : 'rgba(255,255,255,.25)');
  });
  menu();
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.snake = { mount };
})();

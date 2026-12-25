/* 최씨네 점프 점프 탑 — 토끼가 발판을 밟고 하늘 끝까지!
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, GR = 1500, JV = 730, SV = 1180, PW = 64, PH = 14;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const SKY = [[[126, 205, 255], [226, 246, 255]], [[255, 160, 122], [255, 228, 170]], [[60, 40, 120], [150, 90, 170]], [[10, 10, 40], [40, 24, 90]]];

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('hop');
  const k = M.make(el, api, { cls: 'hp', W, H, bg: '#0e1a33', on(a) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); },
    key(e, down) { if (e.key === 'ArrowLeft' || e.key === 'a') hold.l = down; else if (e.key === 'ArrowRight' || e.key === 'd') hold.r = down; } });
  const c = k.c, hold = { l: false, r: false }; let G = null, ptr = null, idle = 0;

  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>점프 점프 탑</h3><p>토끼가 발판을 밟고 하늘 끝까지 올라가요!</p><div class="how">· 토끼는 저절로 뛰어요. 손가락을 <b>좌우로 움직여</b> 발판 위로 데려가요.<br>· 화면 옆으로 나가면 반대쪽에서 나와요.<br>· <b>분홍 스프링</b>은 높이 뛰고, <b>갈색 발판</b>은 한 번 밟으면 부서져요.<br>· 당근을 모으고, 아래로 떨어지지 않게 조심!</div><button class="go" data-a="start">시작하기</button><p>가장 높이 ${d.best || 0}m · 당근 ${k.fmt(d.carrots || 0)}개</p>`); }
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); G = { x: 180, y: 520, vy: -JV, tx: 180, cam: 0, top: 520, pl: [], items: [], fx: [], carrots: 0, over: false, face: 1, sq: 0, nextY: 600, n: 0, t: 0 };
    G.pl.push({ x: 180, y: 590, t: 'n', w: W + 60 }); G.nextY = 590; while (G.nextY > -200) gen(); k.card(null); k.play(true); k.msg('출발!', '손가락을 좌우로', 1200); }
  const height = () => Math.max(0, Math.round((520 - G.top) / 10));
  function gen() { const h = (520 - G.nextY) / 10, dif = clamp(h / 900, 0, 1), gap = 58 + Math.random() * (40 + dif * 62); G.nextY -= gap; G.n++; const r = Math.random(); let t = 'n';
    if (h > 60 && r < .1 + dif * .14) t = 'b'; else if (h > 120 && r < .3 + dif * .28) t = 'm'; else if (r > .93) t = 's';
    const p = { x: 40 + Math.random() * (W - 80), y: G.nextY, t, w: PW - dif * 10, vx: t === 'm' ? (Math.random() < .5 ? -1 : 1) * (50 + dif * 60) : 0 }; G.pl.push(p);
    if (t === 'b') { G.nextY += gap * .45; }             // 부서지는 발판 근처엔 꼭 다른 발판도
    if (t !== 'b' && Math.random() < .28) G.items.push({ x: p.x, y: p.y - 30, p });
  }
  function over() { G.over = true; const d = data(), m = height(), pts = m * 10 + G.carrots * 50; api.save('hop', { best: Math.max(d.best || 0, m), carrots: (d.carrots || 0) + G.carrots }); const best = api.result('hop', pts); k.blip('sawtooth', 500, 80, .6, .1);
    k.later(() => { k.play(false); k.result(m > (d.best || 0) && m > 20 ? '새 기록이에요!' : '수고했어요!', m >= 600 ? '우주까지 올라갔어요!' : m >= 250 ? '구름 위까지 올라갔어요!' : '다음엔 더 높이 올라가요.', [[m + 'm', '올라간 높이'], [G.carrots + '개', '모은 당근'], [k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수']]); }, 1000); }

  k.cv.addEventListener('pointerdown', e => { if (!G) return; k.audio(); ptr = e.pointerId; try { k.cv.setPointerCapture(ptr); } catch (x) {} G.tx = k.pt(e).x; });
  k.cv.addEventListener('pointermove', e => { if (G && (e.pointerId === ptr || e.pointerType === 'mouse')) G.tx = k.pt(e).x; });
  const up = e => { if (e.pointerId === ptr) ptr = null; }; k.cv.addEventListener('pointerup', up); k.cv.addEventListener('pointercancel', up);

  function bunny(x, y, vy, face, sq, t) { c.save(); c.translate(x, y); const st = clamp(-vy / 900, -.25, .3), sx = 1 - st * .4 + sq * .5, sy = 1 + st * .5 - sq * .5; c.scale(face * sx, sy); c.lineJoin = 'round'; c.strokeStyle = '#6b4a5a'; c.lineWidth = 2.4;
    const ear = (ex, r) => { c.save(); c.translate(ex, -40); c.rotate(r + (vy > 0 ? .25 : -.1) * (ex < 0 ? -1 : 1)); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -15, 6.5, 18, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#ffc2d4'; c.beginPath(); c.ellipse(0, -14, 3, 12, 0, 0, 7); c.fill(); c.restore(); };
    ear(-7, -.18); ear(8, .22);
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-12, -2, 7, 5, 0, 0, 7); c.ellipse(10, -2, 8, 5, 0, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(0, -20, 18, 19, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(-17, -12, 5, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#ff8fb1'; c.beginPath(); c.moveTo(-9, -8); c.quadraticCurveTo(2, -1, 13, -8); c.lineTo(11, -3); c.quadraticCurveTo(2, 3, -8, -3); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#3a2230'; c.beginPath(); c.ellipse(5, -25, 2.4, 3.2, 0, 0, 7); c.ellipse(13, -25, 2, 2.8, 0, 0, 7); c.fill(); c.fillStyle = '#ff7a9c'; c.beginPath(); c.ellipse(10.5, -19.5, 2.2, 1.6, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,140,170,.5)'; c.beginPath(); c.ellipse(2, -17, 3.6, 2.4, 0, 0, 7); c.fill(); c.restore(); }
  function carrot(x, y, t) { c.save(); c.translate(x, y + Math.sin(t * 4 + x) * 2.5); c.rotate(.5); c.lineJoin = 'round'; c.strokeStyle = '#7a3c08'; c.lineWidth = 2; c.fillStyle = '#51cf66'; [[-4, -.4], [0, 0], [4, .4]].forEach(([dx, r]) => { c.beginPath(); c.ellipse(dx, -11, 2.6, 6, r, 0, 7); c.fill(); c.stroke(); }); c.fillStyle = '#ff922b'; c.beginPath(); c.moveTo(-7, -7); c.quadraticCurveTo(0, -11, 7, -7); c.lineTo(1, 14); c.quadraticCurveTo(0, 15, -1, 14); c.closePath(); c.fill(); c.stroke(); c.restore(); }
  function plat(p, y) { const w = p.w, x = p.x - w / 2; if (p.gone) return; c.save(); if (p.brk > 0) { c.globalAlpha = Math.max(0, 1 - p.brk * 3); c.translate(0, p.brk * 120); }
    const col = p.t === 'm' ? ['#74c0fc', '#1c7ed6', '#1864ab'] : p.t === 'b' ? ['#d9a066', '#a8703a', '#7a4a1c'] : ['#8ce99a', '#40c057', '#2b8a3e'];
    c.fillStyle = 'rgba(0,0,0,.18)'; M.rr(c, x + 2, y + 4, w, PH, 7); c.fill(); const g = c.createLinearGradient(0, y, 0, y + PH); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); c.fillStyle = g; M.rr(c, x, y, w, PH, 7); c.fill(); c.strokeStyle = col[2]; c.lineWidth = 2; c.stroke(); c.fillStyle = 'rgba(255,255,255,.45)'; M.rr(c, x + 5, y + 2.5, w - 10, 3, 1.5); c.fill();
    if (p.t === 'b') { c.strokeStyle = col[2]; c.lineWidth = 1.6; c.beginPath(); c.moveTo(p.x - 4, y + 1); c.lineTo(p.x + 2, y + 7); c.lineTo(p.x - 3, y + 13); c.stroke(); }
    if (p.t === 's') { const up = p.spr > 0 ? 8 : 0; c.strokeStyle = '#868e96'; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(p.x - 9, y - 2 - i * (3 + up / 4)); c.lineTo(p.x + 9, y - 4 - i * (3 + up / 4)); } c.stroke(); c.fillStyle = '#ff6b9d'; M.rr(c, p.x - 12, y - 17 - up, 24, 7, 3); c.fill(); c.strokeStyle = '#c2255c'; c.lineWidth = 2; c.stroke(); } c.restore(); }
  function scene(now, cam) { const h = -cam / 10, zone = clamp(h / 300, 0, 2.999), zi = Math.floor(zone), zf = zone - zi, A = SKY[zi], B = SKY[zi + 1], e = zf < .7 ? 0 : (zf - .7) / .3, mix = (a, b) => `rgb(${lerp(a[0], b[0], e) | 0},${lerp(a[1], b[1], e) | 0},${lerp(a[2], b[2], e) | 0})`, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mix(A[0], B[0])); g.addColorStop(1, mix(A[1], B[1])); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const night = clamp((zone - 1.6) / .8, 0, 1); if (night > 0) for (let i = 0; i < 60; i++) { const y = ((i * 71.3 - cam * .08) % H + H) % H; c.fillStyle = `rgba(255,255,255,${night * (.3 + .6 * Math.abs(Math.sin(now * 1.5 + i)))})`; c.fillRect((i * 97.7) % W, y, i % 6 ? 1.6 : 2.6, i % 6 ? 1.6 : 2.6); }
    if (night > .5) { const y = ((300 - cam * .05) % (H + 200) + H + 200) % (H + 200) - 100; c.fillStyle = '#ffd8a8'; c.beginPath(); c.arc(280, y, 34, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 4; c.beginPath(); c.ellipse(280, y, 54, 12, -.3, 0, 7); c.stroke(); }
    c.fillStyle = `rgba(255,255,255,${.85 - night * .7})`; for (let i = 0; i < 6; i++) { const y = ((i * 190 - cam * .3) % (H + 160) + H + 160) % (H + 160) - 80, x = (i * 137) % W, s = .8 + (i % 3) * .3; c.beginPath(); c.ellipse(x, y, 44 * s, 15 * s, 0, 0, 7); c.ellipse(x - 22 * s, y - 9 * s, 22 * s, 15 * s, 0, 0, 7); c.ellipse(x + 16 * s, y - 13 * s, 26 * s, 18 * s, 0, 0, 7); c.fill(); }
    if (cam > -700) { const gy = 600 - cam; c.fillStyle = '#74c476'; c.beginPath(); c.moveTo(0, gy + 40); for (let x = 0; x <= W; x += 20) c.lineTo(x, gy - 14 - Math.sin(x / 50) * 12); c.lineTo(W, H + 800); c.lineTo(0, H + 800); c.fill(); c.fillStyle = '#5bb85e'; c.fillRect(0, gy + 30, W, 900); } }

  k.loop((dt, now) => {
    if (!G) { idle += .016; scene(now, 0); const by = 470 - Math.abs(Math.sin(idle * 3.4)) * 130; plat({ x: 180, y: 0, t: 'n', w: PW }, 486); bunny(180, by + 16, Math.cos(idle * 3.4) * -500, 1, 0, now); return; }
    if (dt && !G.over) {
      G.t += dt; const kd = (hold.r ? 1 : 0) - (hold.l ? 1 : 0); if (kd) G.tx = G.x + kd * 80; const dx = G.tx - G.x; if (Math.abs(dx) > 2) G.face = dx > 0 ? 1 : -1; G.x += clamp(dx * 12 * dt, -460 * dt, 460 * dt);
      if (G.x < -14) { G.x += W + 28; G.tx += W + 28; } else if (G.x > W + 14) { G.x -= W + 28; G.tx -= W + 28; }
      const py = G.y; G.vy += GR * dt; G.y += G.vy * dt; G.sq = Math.max(0, G.sq - dt * 4);
      for (const p of G.pl) { if (p.t === 'm') { p.x += p.vx * dt; if (p.x < p.w / 2 + 4 || p.x > W - p.w / 2 - 4) p.vx *= -1; } if (p.brk > 0) { p.brk += dt; if (p.brk > .4) p.gone = true; } if (p.spr > 0) p.spr -= dt;
        if (G.vy > 0 && !p.gone && !(p.brk > 0) && py <= p.y && G.y >= p.y && Math.abs(G.x - p.x) < p.w / 2 + 11) { G.y = p.y; G.sq = .5; if (p.t === 's') { G.vy = -SV; p.spr = .25; k.blip('sine', 300, 1200, .25, .12); } else { G.vy = -JV; k.blip('sine', 420 + Math.random() * 60, 700, .09, .08); if (p.t === 'b') { p.brk = .001; k.noise(.15, .15, 700); } } for (let i = 0; i < 4; i++) G.fx.push({ x: G.x + (Math.random() - .5) * 26, y: p.y, vx: (Math.random() - .5) * 90, vy: -20 - Math.random() * 50, t: 0, col: 'rgba(255,255,255,' }); } }
      for (const it of G.items) { if (it.p.t === 'm') it.x = it.p.x; if (!it.got && Math.abs(it.x - G.x) < 24 && Math.abs(it.y - (G.y - 22)) < 30) { it.got = true; G.carrots++; k.blip('triangle', 900, 1500, .1, .09); for (let i = 0; i < 6; i++) G.fx.push({ x: it.x, y: it.y, vx: (Math.random() - .5) * 160, vy: (Math.random() - .7) * 160, t: 0, col: 'rgba(255,160,60,' }); } }
      G.top = Math.min(G.top, G.y); const want = G.y - 300; if (want < G.cam) G.cam += (want - G.cam) * Math.min(1, dt * 10);
      while (G.nextY > G.cam - 120) gen(); G.pl = G.pl.filter(p => p.y < G.cam + H + 60 && !p.gone); G.items = G.items.filter(i => !i.got && i.y < G.cam + H + 60);
      if (G.y > G.cam + H + 50) over();
    }
    scene(now, G.cam); c.save(); c.translate(0, -G.cam);
    G.pl.forEach(p => plat(p, p.y)); G.items.forEach(i => carrot(i.x, i.y, now));
    for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; if (f.t > .45) { G.fx.splice(i, 1); continue; } f.x += f.vx * dt; f.y += f.vy * dt; c.fillStyle = f.col + (1 - f.t / .45) * .8 + ')'; c.beginPath(); c.arc(f.x, f.y, 4 * (1 - f.t / .45) + 1, 0, 7); c.fill(); }
    [0, -W - 28, W + 28].forEach(o => { if (G.x + o > -30 && G.x + o < W + 30) bunny(G.x + o, G.y, G.vy, G.face, G.sq, now); }); c.restore();
    c.fillStyle = 'rgba(8,18,38,.72)'; M.rr(c, 8, 8, 120, 40, 14); c.fill(); M.text(c, k, height() + 'm', 22, 29, 21, '#fff', 'left'); c.fillStyle = 'rgba(8,18,38,.72)'; M.rr(c, 136, 8, 84, 40, 14); c.fill(); carrot(156, 28, 0); M.text(c, k, String(G.carrots), 206, 29, 19, '#ffd43b', 'right');
  });
  menu();
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.hop = { mount };
})();

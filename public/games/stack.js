/* 최씨네 블록 쌓기 탑 — 흔들흔들 움직이는 층을 딱 맞춰 내려놓아 하늘까지
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, BH = 30, BASE = 560, W0 = 170;
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))})`;

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('stack');
  const k = M.make(el, api, { cls: 'st', W, H, bg: '#74c0fc', on(a) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); }, key(e, down) { if (down && (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown')) drop(); } });
  const c = k.c; let G = null;

  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>최씨네 블록 쌓기 탑</h3><p>움직이는 층을 딱 맞춰 내려놓아요!</p><div class="how">· 화면을 <b>톡</b> 누르면 층이 내려와요.<br>· 삐져나온 부분은 잘려서 층이 점점 좁아져요.<br>· <b>딱 맞게</b> 놓으면 좁아지지 않고, 계속 맞히면 다시 넓어져요.<br>· 완전히 빗나가면 하트가 줄어요. 하트는 3개!</div><button class="go" data-a="start">시작하기</button><p>가장 높이 ${d.floors || 0}층 · 최고 ${k.fmt(d.best || 0)}점</p>`); }
  function start() { if (api.round && !api.round('한 판')) return; k.audio();
    G = { blocks: [{ x: 180, w: W0, hue: 200 }], mv: null, cam: 0, hearts: 3, perfect: 0, streak: 0, score: 0, bits: [], fx: [], over: false, t: 0, wob: 0 }; spawn(); k.card(null); k.play(true); k.msg('톡!', '딱 맞을 때 눌러요', 1200); }
  const top = () => G.blocks[G.blocks.length - 1];
  function spawn() { const n = G.blocks.length, t = top(); G.mv = { w: t.w, ph: Math.random() < .5 ? -1.571 : 1.571, sp: Math.min(3.3, 1.45 + n * .035), hue: (200 + n * 17) % 360, x: 0, fall: -1 }; }
  function drop() { if (!G || G.over || k.paused || !G.mv || G.mv.fall >= 0) return; k.audio(); G.mv.fall = 0; k.blip('sine', 500, 300, .08, .05); }
  function land() { const m = G.mv, t = top(), n = G.blocks.length, off = m.x - t.x, l = Math.max(m.x - m.w / 2, t.x - t.w / 2), r = Math.min(m.x + m.w / 2, t.x + t.w / 2), ov = r - l, y = BASE - n * BH;
    if (ov <= 6) { G.bits.push({ x: m.x, y, w: m.w, hue: m.hue, vx: off > 0 ? 60 : -60, vy: 0, rot: 0, vr: off > 0 ? 2 : -2 }); G.hearts--; G.streak = 0; G.shake = .3; k.blip('sawtooth', 260, 80, .3, .12);
      if (G.hearts <= 0) return over(); k.msg('앗, 빗나갔어요', `하트 ${G.hearts}개 남았어요`, 900); return spawn(); }
    if (Math.abs(off) <= 6) { G.streak++; G.perfect++; let w = t.w; if (G.streak >= 3 && w < W0) { w = Math.min(W0, w + 10); G.fx.push({ txt: '넓어졌어요!', x: t.x, y: y - 44, t: 0 }); } G.blocks.push({ x: t.x, w, hue: m.hue, glow: .5 }); G.score += 15; G.fx.push({ txt: G.streak > 1 ? `딱! ×${G.streak}` : '딱!', x: t.x, y: y - 20, t: 0 }); k.tune([659 + G.streak * 40, 988 + G.streak * 40], .06, 'triangle', .1); }
    else { G.streak = 0; G.blocks.push({ x: (l + r) / 2, w: ov, hue: m.hue, glow: 0 }); const cw = m.w - ov; G.bits.push({ x: off > 0 ? r + cw / 2 : l - cw / 2, y, w: cw, hue: m.hue, vx: off > 0 ? 70 : -70, vy: -40, rot: 0, vr: off > 0 ? 3 : -3 }); G.score += 10; k.blip('square', 220, 180, .07, .06); k.noise(.06, .12, 900); }
    G.wob = .25; if (G.blocks.length % 10 === 1 && G.blocks.length > 1) k.msg(`${G.blocks.length - 1}층!`, '쭉쭉 올라가요', 900); spawn(); }
  function over() { G.over = true; G.mv = null; const d = data(), fl = G.blocks.length - 1, pts = G.score, prev = d.floors || 0; api.save('stack', { best: Math.max(d.best || 0, pts), floors: Math.max(d.floors || 0, fl) }); const best = api.result('stack', pts); k.tune([392, 330, 262], .16, 'sine');
    k.later(() => { k.play(false); k.result(fl > prev ? '새 기록이에요!' : '수고했어요!', `${fl}층짜리 탑을 쌓았어요.`, [[fl + '층', '쌓은 높이'], [G.perfect + '번', '딱 맞춘 횟수'], [k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수']]); }, 1200); }
  k.cv.addEventListener('pointerdown', e => { e.preventDefault(); drop(); });

  function floor(x, y, w, hue, glow) { const l = x - w / 2; c.fillStyle = 'rgba(0,0,0,.16)'; M.rr(c, l + 3, y + 4, w, BH, 5); c.fill();
    const g = c.createLinearGradient(0, y, 0, y + BH); g.addColorStop(0, `hsl(${hue},78%,${66 + glow * 20}%)`); g.addColorStop(1, `hsl(${hue},70%,48%)`); c.fillStyle = g; M.rr(c, l, y, w, BH - 1, 5); c.fill(); c.strokeStyle = `hsl(${hue},60%,30%)`; c.lineWidth = 2; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.4)'; M.rr(c, l + 3, y + 2.5, Math.max(2, w - 6), 4, 2); c.fill();
    const n = Math.floor((w - 10) / 22); if (n > 0) { const s = (w - n * 22) / 2; for (let i = 0; i < n; i++) { const wx = l + s + i * 22 + 5; c.fillStyle = (i * 7 + Math.round(hue)) % 3 ? '#fff3bf' : '#a5d8ff'; M.rr(c, wx, y + 10, 12, 13, 2.5); c.fill(); c.strokeStyle = `hsl(${hue},60%,30%)`; c.lineWidth = 1.4; c.stroke(); c.beginPath(); c.moveTo(wx + 6, y + 10); c.lineTo(wx + 6, y + 23); c.stroke(); } } }

  k.loop((dt, now) => {
    const n = G ? G.blocks.length : 1, t = Math.min(1, (G ? G.cam : 0) / (BH * 55));
    const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, mix([92, 178, 250], [24, 18, 84], t)); sky.addColorStop(1, mix([214, 238, 255], [255, 158, 128], Math.min(1, t * 1.6) * (1 - Math.max(0, t - .6) * 1.6))); c.fillStyle = sky; c.fillRect(0, 0, W, H);
    const cam = G ? G.cam : 0;
    if (t > .25) { c.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { const x = (i * 83.7) % W, y = ((i * 131.3) % H + cam * .08) % H; c.globalAlpha = (t - .25) * 1.3 * (.4 + .6 * Math.abs(Math.sin(now * 1.5 + i))); c.beginPath(); c.arc(x, y, i % 5 ? 1.1 : 1.9, 0, 7); c.fill(); } c.globalAlpha = 1; }
    c.fillStyle = `rgba(255,255,255,${.85 - t * .45})`; for (let i = 0; i < 7; i++) { const x = ((i * 137 + now * (6 + i % 3 * 4)) % (W + 160)) - 80, y = ((H - 150 - i * 210 + cam * .55) % (H + 200) + H + 200) % (H + 200) - 100; c.beginPath(); c.arc(x, y, 20, 0, 7); c.arc(x + 24, y - 9, 26, 0, 7); c.arc(x + 52, y, 21, 0, 7); c.arc(x + 26, y + 7, 24, 0, 7); c.fill(); }
    if (!G) return;
    if (dt) { G.t += dt; const want = Math.max(0, (n - 7) * BH); G.cam += (want - G.cam) * Math.min(1, dt * 5); if (G.wob > 0) G.wob -= dt;
      const m = G.mv; if (m) { if (m.fall < 0) { m.ph += m.sp * dt; m.x = 180 + Math.sin(m.ph) * Math.min(150 - m.w * .18, 174 - m.w / 2); } else { m.fall += dt * 9; if (m.fall >= 1) land(); } }
      for (const b of G.blocks) if (b.glow > 0) b.glow -= dt; for (const b of G.bits) { b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vr * dt; } G.bits = G.bits.filter(b => b.y - G.cam < H + 300); }
    c.save(); if (G.shake > 0) { G.shake -= dt; c.translate((Math.random() - .5) * 8, 0); } c.translate(0, G.cam);
    // 땅
    c.fillStyle = '#40a94f'; c.fillRect(-20, BASE + BH, W + 40, 300); c.fillStyle = '#69db7c'; c.fillRect(-20, BASE + BH, W + 40, 9); c.fillStyle = '#2b8a3e'; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(i * 34 + 6, BASE + BH + 46 + (i % 3) * 30, 5, 0, 7); c.fill(); }
    c.fillStyle = '#868e96'; M.rr(c, 180 - W0 / 2 - 12, BASE + BH - 4, W0 + 24, 12, 4); c.fill();
    const lo = Math.max(0, Math.floor((G.cam - 80) / BH) - 1); for (let i = lo; i < n; i++) { const b = G.blocks[i], sway = i === n - 1 && G.wob > 0 ? Math.sin(G.wob * 40) * 2 * G.wob * 4 : 0; floor(b.x + sway, BASE - i * BH, b.w, b.hue, Math.max(0, b.glow || 0)); }
    c.fillStyle = '#7a4a22'; M.rr(c, 180 - 13, BASE + 6, 26, 24, 4); c.fill(); c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(187, BASE + 19, 2.2, 0, 7); c.fill();
    for (const b of G.bits) { c.save(); c.translate(b.x, b.y + BH / 2); c.rotate(b.rot); floor(0, -BH / 2, b.w, b.hue, 0); c.restore(); }
    const m = G.mv; if (m) { const ty = BASE - n * BH, sy = ty - 96, y = m.fall < 0 ? sy : lerp(sy, ty, Math.min(1, m.fall * m.fall)); const top0 = -G.cam - 10;
      c.strokeStyle = 'rgba(40,40,60,.7)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(m.x, top0); c.lineTo(m.x, sy - 12); c.stroke(); c.fillStyle = '#495057'; M.rr(c, m.x - 12, sy - 16, 24, 8, 3); c.fill();
      if (m.fall < 0) { const tb = top(); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(tb.x - tb.w / 2, ty - 3, tb.w, 3); }
      floor(m.x, y, m.w, m.hue, 0); }
    for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; if (f.t > .9) { G.fx.splice(i, 1); continue; } c.globalAlpha = Math.min(1, (0.9 - f.t) * 3); M.text(c, k, f.txt, M.clamp(f.x, 70, 290), f.y - f.t * 40, 22, '#ffd43b', 'center', '#16264a'); c.globalAlpha = 1; }
    c.restore();
    c.fillStyle = 'rgba(12,24,52,.82)'; M.rr(c, 8, 8, 292, 44, 14); c.fill(); M.text(c, k, `${n - 1}층`, 22, 31, 22, '#fff', 'left'); M.text(c, k, k.fmt(G.score) + '점', 150, 31, 15, '#ffd43b'); for (let i = 0; i < 3; i++) M.text(c, k, '♥', 286 - i * 20, 32, 19, i < G.hearts ? '#ff6b6b' : 'rgba(255,255,255,.25)');
  });
  menu();
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.stack = { mount };
})();

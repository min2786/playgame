/* 최씨네 양궁장 — 바람을 읽고 과녁 한가운데를 맞혀요
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, TX = 180, TY = 268;
const STAGE = [{ m: 30, r: 100, wind: 1.2 }, { m: 50, r: 78, wind: 3 }, { m: 70, r: 58, wind: 5 }];
const DIF = [{ n: '쉬움', s: .34 }, { n: '보통', s: .2 }, { n: '어려움', s: .11 }];
const RING = ['#fff', '#fff', '#343a40', '#343a40', '#339af0', '#339af0', '#fa5252', '#fa5252', '#ffd43b', '#ffd43b'];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('archery');
  const k = M.make(el, api, { cls: 'ar', W, H, bg: '#8fd3ff', on(a, t) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); else if (a === 'opt') { cfg[t.dataset.n] = isNaN(+t.dataset.v) ? t.dataset.v : +t.dataset.v; api.save('archery', { cfg }); } } });
  const c = k.c, cfg = Object.assign({ who: 'solo', dif: 0 }, data().cfg || {}); let G = null, bg = null, drag = null;

  function paintBg() {
    bg = document.createElement('canvas'); bg.width = W * 2; bg.height = H * 2; const g = bg.getContext('2d'); g.scale(2, 2);
    const sk = g.createLinearGradient(0, 0, 0, 380); sk.addColorStop(0, '#4dabf7'); sk.addColorStop(1, '#d0ebff'); g.fillStyle = sk; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,.9)'; [[60, 96, 1], [270, 130, .8], [170, 70, .6]].forEach(([x, y, s]) => { g.beginPath(); g.ellipse(x, y, 40 * s, 14 * s, 0, 0, 7); g.ellipse(x - 20 * s, y - 9 * s, 20 * s, 14 * s, 0, 0, 7); g.ellipse(x + 14 * s, y - 13 * s, 24 * s, 17 * s, 0, 0, 7); g.fill(); });
    g.fillStyle = '#74b88a'; g.beginPath(); g.moveTo(0, 360); for (let x = 0; x <= W; x += 20) g.lineTo(x, 330 - Math.sin(x / 60) * 22 - Math.sin(x / 23) * 6); g.lineTo(W, 400); g.lineTo(0, 400); g.fill();
    g.fillStyle = '#4c9a63'; for (let x = -10; x < W + 20; x += 22) { const hh = 26 + ((x * 7) % 18); g.beginPath(); g.moveTo(x, 362); g.lineTo(x + 11, 362 - hh); g.lineTo(x + 22, 362); g.fill(); }
    const gr = g.createLinearGradient(0, 350, 0, H); gr.addColorStop(0, '#8ce99a'); gr.addColorStop(1, '#2f9e44'); g.fillStyle = gr; g.fillRect(0, 356, W, H - 356);
    for (let i = 0; i < 9; i++) { const y = 366 + i * i * 3.6; g.fillStyle = `rgba(255,255,255,${.05 + i * .008})`; g.fillRect(0, y, W, 6 + i * 2.4); }
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(TX - 8, 372); g.lineTo(TX + 8, 372); g.lineTo(TX + 60, H); g.lineTo(TX - 60, H); g.fill();
    g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { const x = (i * 97) % W, y = 380 + (i * 53) % 250; if (Math.abs(x - TX) < 70) continue; g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill(); }
  }
  function target(r, now) {
    const sy = TY + r * .98; c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(TX, 374, r * .75, 8, 0, 0, 7); c.fill();
    c.strokeStyle = '#8a5a22'; c.lineWidth = Math.max(4, r * .07); c.lineCap = 'round'; c.beginPath(); c.moveTo(TX - r * .5, sy - r * .4); c.lineTo(TX - r * .7, 372); c.moveTo(TX + r * .5, sy - r * .4); c.lineTo(TX + r * .7, 372); c.moveTo(TX, TY); c.lineTo(TX, 366); c.stroke();
    c.fillStyle = '#d9a253'; c.beginPath(); c.arc(TX, TY, r + 6, 0, 7); c.fill(); c.strokeStyle = '#8a5a22'; c.lineWidth = 2; c.stroke();
    for (let i = 0; i < 10; i++) { c.fillStyle = RING[i]; c.beginPath(); c.arc(TX, TY, r * (10 - i) / 10, 0, 7); c.fill(); c.strokeStyle = i === 2 || i === 3 ? 'rgba(255,255,255,.5)' : 'rgba(0,0,0,.3)'; c.lineWidth = .8; c.stroke(); }
    c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(TX - 3, TY); c.lineTo(TX + 3, TY); c.moveTo(TX, TY - 3); c.lineTo(TX, TY + 3); c.stroke();
    const sh = c.createLinearGradient(TX - r, TY - r, TX + r, TY + r); sh.addColorStop(0, 'rgba(255,255,255,.22)'); sh.addColorStop(.5, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,.12)'); c.fillStyle = sh; c.beginPath(); c.arc(TX, TY, r, 0, 7); c.fill();
  }
  function stuck(a, r) { const x = TX + a.x * r, y = TY + a.y * r, wob = a.t < .5 ? Math.sin(a.t * 60) * (1 - a.t * 2) * .12 : 0, L = Math.max(16, r * .36); c.save(); c.translate(x, y); c.rotate(.5 + wob); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 3; c.beginPath(); c.moveTo(2, 2); c.lineTo(L * .5 + 2, L + 2); c.stroke(); c.strokeStyle = '#e8c07a'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(L * .5, L); c.stroke(); c.fillStyle = a.col; c.beginPath(); c.moveTo(L * .5, L); c.lineTo(L * .5 - 6, L - 3); c.lineTo(L * .36, L * .72); c.closePath(); c.fill(); c.beginPath(); c.moveTo(L * .5, L); c.lineTo(L * .5 + 5, L - 7); c.lineTo(L * .36, L * .72); c.closePath(); c.fill(); c.fillStyle = '#222'; c.beginPath(); c.arc(0, 0, 2.2, 0, 7); c.fill(); c.restore(); }
  function bow(pull, aimX, col) { const bx = 180 + (aimX - TX) * .12, by = 566; c.save(); c.translate(bx, by); c.rotate((aimX - TX) * .0016);
    c.strokeStyle = '#3b2412'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-104, 30); c.quadraticCurveTo(0, -60 - pull * 6, 104, 30); c.stroke(); c.strokeStyle = col; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#3b2412'; c.lineWidth = 13; c.beginPath(); c.moveTo(-14, -15 - pull * 3); c.quadraticCurveTo(0, -19 - pull * 3, 14, -15 - pull * 3); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-104, 30); c.lineTo(0, 34 + pull * 44); c.lineTo(104, 30); c.stroke();
    if (pull >= 0) { c.strokeStyle = '#e8c07a'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 34 + pull * 44); c.lineTo(0, -64 + pull * 44); c.stroke(); c.fillStyle = '#868e96'; c.beginPath(); c.moveTo(0, -78 + pull * 44); c.lineTo(-5, -62 + pull * 44); c.lineTo(5, -62 + pull * 44); c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo(0, 14 + pull * 44); c.lineTo(-8, 36 + pull * 44); c.lineTo(0, 30 + pull * 44); c.lineTo(8, 36 + pull * 44); c.fill(); } c.restore(); }

  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>최씨네 양궁장</h3><p>바람을 읽고 과녁 한가운데를 맞혀요!</p><div class="lab">누구와 할까요?</div>${k.opts('who', [['solo', '혼자'], ['bot', '컴퓨터와'], ['duo', '둘이서']], cfg.who)}<div class="lab">컴퓨터 실력</div>${k.opts('dif', DIF.map((x, i) => [i, x.n]), cfg.dif)}<div class="how">· 화면을 누른 채 움직여 <b>조준점</b>을 맞추고, 손을 떼면 쏴요.<br>· 오래 들고 있으면 손이 떨려요.<br>· <b>바람</b>이 부는 쪽으로 화살이 밀려요. 반대쪽을 겨눠요.<br>· 30m → 50m → 70m, 모두 9발!</div><button class="go" data-a="start">시작하기</button><p>혼자 최고 ${d.best || 0}점 (90점 만점) · 10점 ${d.tens || 0}번</p>`); }
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); if (!bg) paintBg(); const me = (api.player() && api.player().name) || '나', pl = [{ name: me, sc: [], col: '#1c7ed6' }]; if (cfg.who === 'bot') pl.push({ name: '컴퓨터', bot: true, sc: [], col: '#e03131' }); else if (cfg.who === 'duo') pl.push({ name: '친구', sc: [], col: '#e03131' });
    G = { pl, cur: 0, end: 0, shot: 0, state: 'aim', arrows: [], wind: 0, ax: 0, ay: .5, hold: 0, t: 0, tens: 0, botT: 1.2, R: STAGE[0].r, pops: [], over: false }; newWind(); k.card(null); k.play(true); k.msg('30m', '과녁이 가까워요', 1200); }
  function newWind() { const S = STAGE[G.end]; G.wind = (Math.random() < .5 ? -1 : 1) * Math.round((.3 + Math.random() * .7) * S.wind * 10) / 10; if (G.end === 0 && G.shot === 0) G.wind = 0; G.ax = 0; G.ay = .55; G.hold = 0; G.botT = 1.1 + Math.random() * .6; }
  function shoot() { const S = STAGE[G.end], p = G.pl[G.cur], sw = sway(); const hx = G.ax + sw[0] + G.wind * .075 + gauss() * .015, hy = G.ay + sw[1] + gauss() * .015; G.fly = { x: hx, y: hy, t: 0 }; G.state = 'fly'; k.blip('sawtooth', 220, 90, .12, .1); k.noise(.3, .12, 2800, .02, .5); }
  function sway() { const a = (.03 + G.end * .014) + Math.max(0, G.hold - 2.5) * .03; return [Math.sin(G.t * 2.3) * a + Math.sin(G.t * 5.1) * a * .3, Math.sin(G.t * 3.1 + 1) * a + Math.cos(G.t * 4.3) * a * .3]; }
  function land() { const f = G.fly, p = G.pl[G.cur], d = Math.hypot(f.x, f.y), pts = d >= 1 ? 0 : 10 - Math.floor(d * 10); p.sc.push(pts); G.arrows.push({ x: f.x, y: f.y, t: 0, col: p.col, miss: d >= 1.06 }); G.state = 'show'; if (pts === 10 && G.cur === 0) G.tens++;
    k.noise(.08, .3, pts ? 700 : 300, 0, 1); k.blip('triangle', 180, 90, .1, .14); if (pts >= 9) k.tune([784, 988, 1175, 1568], .07, 'square', .07); else if (pts) k.blip('triangle', 440 + pts * 40, 440 + pts * 40, .15, .08);
    k.msg(pts === 10 ? (d < .05 ? '정중앙!' : '10점!') : pts ? pts + '점' : '빗나갔어요', pts >= 9 ? '멋져요!' : '', 1100); G.pops.push({ x: TX + f.x * G.R, y: TY + f.y * G.R, t: 0 });
    k.later(() => { if (!G) return; G.cur = (G.cur + 1) % G.pl.length; if (G.cur === 0) { G.shot++; if (G.shot >= 3) { G.shot = 0; G.end++; G.arrows = []; if (G.end >= 3) return finish(); k.msg(STAGE[G.end].m + 'm', G.end === 2 ? '바람이 세졌어요' : '과녁이 멀어졌어요', 1300); } } newWind(); G.state = 'aim'; if (G.pl.length > 1) k.msg(G.pl[G.cur].name + ' 차례', '', 700); }, 1300); }
  function finish() { G.over = true; G.state = 'over'; const P = G.pl, sum = p => p.sc.reduce((a, b) => a + b, 0), sc = P.map(sum), solo = P.length === 1, win = !solo && sc[0] > sc[1], draw = !solo && sc[0] === sc[1], d = data(), pts = sc[0] * 20 + G.tens * 100 + (win && P[1].bot ? 400 * (cfg.dif + 1) : 0);
    api.save('archery', Object.assign({ tens: (d.tens || 0) + G.tens }, solo ? { best: Math.max(d.best || 0, sc[0]) } : {})); const best = api.result('archery', pts); if (solo || win) k.tune([523, 659, 784, 1047], .12); else k.tune([392, 330, 262], .16, 'sine'); k.play(false);
    k.result(solo ? '9발을 모두 쐈어요!' : draw ? '비겼어요' : `${P[win ? 0 : 1].name} 승리!`, solo ? (sc[0] >= 75 ? '국가대표 같아요!' : sc[0] >= 50 ? '훌륭한 솜씨예요.' : '바람을 잘 보면 더 잘할 수 있어요.') : '즐거운 한 판이었어요.', (solo ? [[sc[0] + '점', '내 점수 (90점 만점)'], [G.tens + '번', '10점']] : [[`${sc[0]} : ${sc[1]}`, `${P[0].name} : ${P[1].name}`], [G.tens + '번', '내 10점']]).concat([[k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수']])); }

  const human = () => G && G.state === 'aim' && !G.pl[G.cur].bot && !k.paused;
  k.cv.addEventListener('pointerdown', e => { if (!human()) return; k.audio(); const p = k.pt(e); drag = { id: e.pointerId, x: p.x, y: p.y }; G.holding = true; G.hold = 0; try { k.cv.setPointerCapture(e.pointerId); } catch (x) {} k.blip('sine', 140, 220, .2, .05); });
  k.cv.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id || !G) return; const p = k.pt(e); G.ax = clamp(G.ax + (p.x - drag.x) / G.R * .9, -1.5, 1.5); G.ay = clamp(G.ay + (p.y - drag.y) / G.R * .9, -1.5, 1.5); drag.x = p.x; drag.y = p.y; });
  const up = e => { if (!drag || e.pointerId !== drag.id) return; drag = null; if (!G || !G.holding) return; G.holding = false; if (e.type === 'pointerup' && human() && G.hold > .15) shoot(); };
  k.cv.addEventListener('pointerup', up); k.cv.addEventListener('pointercancel', up);

  k.loop((dt, now) => {
    if (!bg) paintBg(); c.drawImage(bg, 0, 0, W, H);
    if (!G) { target(86, now); bow(0, TX, '#1c7ed6'); return; }
    const S = STAGE[Math.min(2, G.end)], p = G.pl[G.cur]; G.R += (S.r - G.R) * Math.min(1, dt * 4); G.t += dt; const R = G.R;
    if (dt && G.state === 'aim') { if (G.holding) G.hold += dt; if (p.bot) { G.botT -= dt; G.holding = G.botT < .8; if (G.holding) { G.hold += dt; const e = DIF[cfg.dif].s; G.bx = G.bx == null ? gauss() * e : G.bx; G.by = G.by == null ? gauss() * e : G.by; const tx = -G.wind * .075 + G.bx, ty = G.by; G.ax += (tx - G.ax) * dt * 5; G.ay += (ty - G.ay) * dt * 5; } if (G.botT <= 0) { G.holding = false; G.bx = G.by = null; shoot(); } } }
    target(R, now); G.arrows.forEach(a => { a.t += dt; if (!a.miss) stuck(a, R); });
    // 깃발과 바람
    const wv = G.wind, fx = 44, fy = 300; c.strokeStyle = '#f1f3f5'; c.lineWidth = 3; c.beginPath(); c.moveTo(fx, 372); c.lineTo(fx, fy); c.stroke(); const dir = wv < 0 ? -1 : 1, len = 12 + Math.abs(wv) * 7, droop = 16 - Math.min(14, Math.abs(wv) * 3.4); c.fillStyle = '#ff6b6b'; c.beginPath(); c.moveTo(fx, fy); for (let i = 0; i <= 6; i++) { const t = i / 6; c.lineTo(fx + dir * len * t, fy + 2 + droop * t * t + Math.sin(now * (4 + Math.abs(wv) * 2) + t * 5) * 2.5 * t); } for (let i = 6; i >= 0; i--) { const t = i / 6; c.lineTo(fx + dir * len * t, fy + 14 + droop * t * t + Math.sin(now * (4 + Math.abs(wv) * 2) + t * 5 + .6) * 2.5 * t); } c.closePath(); c.fill();
    c.fillStyle = 'rgba(8,18,38,.78)'; M.rr(c, 8, 64, 138, 36, 12); c.fill(); if (Math.abs(wv) < .05) M.text(c, k, '바람 없음', 77, 83, 15, '#fff'); else { M.text(c, k, '바람', 20, 83, 13, '#b9c6e0', 'left'); const n = Math.min(4, Math.ceil(Math.abs(wv) / 1.3)); M.text(c, k, (wv < 0 ? '◀' : '▶').repeat(n), 82, 83, 14, '#ffd43b'); M.text(c, k, Math.abs(wv).toFixed(1), 136, 83, 16, '#fff', 'right'); }
    // 조준점
    if (G.state === 'aim' && G.holding) { const sw = sway(), x = TX + (G.ax + sw[0]) * R, y = TY + (G.ay + sw[1]) * R, tired = G.hold > 2.5; c.strokeStyle = tired ? '#ff6b6b' : '#fff'; c.lineWidth = 2.5; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 4; c.beginPath(); c.arc(x, y, 13, 0, 7); c.moveTo(x - 22, y); c.lineTo(x - 6, y); c.moveTo(x + 6, y); c.lineTo(x + 22, y); c.moveTo(x, y - 22); c.lineTo(x, y - 6); c.moveTo(x, y + 6); c.lineTo(x, y + 22); c.stroke(); c.shadowBlur = 0; c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(x, y, 2.2, 0, 7); c.fill(); if (tired) M.text(c, k, '손이 떨려요!', x, y - 34, 13, '#fff', 'center', '#e03131'); }
    if (G.state === 'fly') { const f = G.fly; f.t += dt / .42; const t = Math.min(1, f.t), e = 1 - (1 - t) * (1 - t), sx = 180, sy = 500, ex = TX + f.x * R, ey = TY + f.y * R, x = sx + (ex - sx) * e, y = sy + (ey - sy) * e - Math.sin(t * 3.14) * 46, s = 1 - e * .72; c.save(); c.translate(x, y); c.rotate(Math.atan2(ey - sy, ex - sx) + 1.571); c.scale(s, s); c.strokeStyle = '#e8c07a'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -40); c.lineTo(0, 40); c.stroke(); c.fillStyle = '#868e96'; c.beginPath(); c.moveTo(0, -52); c.lineTo(-5, -38); c.lineTo(5, -38); c.fill(); c.fillStyle = p.col; c.beginPath(); c.moveTo(0, 24); c.lineTo(-8, 44); c.lineTo(0, 38); c.lineTo(8, 44); c.fill(); c.restore(); if (f.t >= 1) land(); }
    for (let i = G.pops.length - 1; i >= 0; i--) { const q = G.pops[i]; q.t += dt; if (q.t > .4) { G.pops.splice(i, 1); continue; } c.strokeStyle = `rgba(255,255,255,${1 - q.t / .4})`; c.lineWidth = 3; c.beginPath(); c.arc(q.x, q.y, 6 + q.t * 70, 0, 7); c.stroke(); }
    bow(G.state === 'aim' && G.holding ? Math.min(1, G.hold * 3) : G.state === 'aim' ? 0 : -1, TX + G.ax * R, p.col);
    // 점수판
    const n = G.pl.length; c.fillStyle = 'rgba(8,18,38,.82)'; M.rr(c, 8, 8, 292, 50, 14); c.fill();
    G.pl.forEach((q, i) => { const y = n > 1 ? 21 + i * 23 : 33, on = i === G.cur && !G.over, sum = q.sc.reduce((a, b) => a + b, 0); c.fillStyle = q.col; c.beginPath(); c.arc(22, y, 5, 0, 7); c.fill(); M.text(c, k, q.name, 34, y + 1, n > 1 ? 14 : 16, on ? '#ffd43b' : '#fff', 'left'); const last = q.sc.slice(-3 + (q.sc.length % 3 ? 3 - q.sc.length % 3 : 0)); q.sc.slice(Math.floor((q.sc.length - 1) / 3) * 3).forEach((v, j) => { if (q.sc.length && Math.floor((q.sc.length - 1) / 3) === Math.min(2, G.end)) M.text(c, k, String(v), 150 + j * 24, y + 1, 14, v >= 9 ? '#ffd43b' : '#dee2e6'); }); M.text(c, k, sum + '점', 290, y + 1, n > 1 ? 16 : 22, '#fff', 'right'); });
    c.fillStyle = 'rgba(8,18,38,.78)'; M.rr(c, 214, 64, 138, 36, 12); c.fill(); M.text(c, k, `${S.m}m · ${Math.min(3, G.shot + 1)}/3발`, 283, 83, 15, '#fff');
    if (G.state === 'aim' && !G.holding && !p.bot) M.text(c, k, '화면을 누른 채 조준하고, 떼면 쏴요', W / 2, 470 + Math.sin(now * 4) * 2, 14, '#fff', 'center', 'rgba(8,18,38,.8)');
  });
  menu();
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.archery = { mount };
})();

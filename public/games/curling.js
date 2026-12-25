/* 최씨네 컬링장 — 돌을 밀어 과녁 가운데에 가깝게!
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, X0 = 58, X1 = 302, Y0 = 62, HX = 180, HY = 178, HR = 84, SR = 13, HOG = 372, SY = 584, FR = 95, FRS = 56, VM = 410, DT = 1 / 120, ENDS = 3, NST = 4;
const DIF = [{ n: '쉬움', err: .1 }, { n: '보통', err: .045 }, { n: '어려움', err: .015 }];
const TEAM = [['#ff6b6b', '#c92a2a'], ['#ffd43b', '#e67700']];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;

function step(st, dt, sweepIdx, ev) {
  for (let i = 0; i < st.length; i++) { const s = st[i]; if (s.out) continue; const sp = Math.hypot(s.vx, s.vy); if (sp > 0) { const ns = Math.max(0, sp - (i === sweepIdx ? FRS : FR) * dt); s.vx *= ns / sp; s.vy *= ns / sp; s.a += sp * dt * .01 * (s.t ? 1 : -1); } s.x += s.vx * dt; s.y += s.vy * dt; if (s.x < X0 + 5 || s.x > X1 - 5 || s.y < Y0 + 4) { s.out = true; ev && ev('out', s); } }
  for (let i = 0; i < st.length; i++) { const a = st[i]; if (a.out) continue; for (let j = i + 1; j < st.length; j++) { const b = st[j]; if (b.out) continue; const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy; if (d2 >= 4 * SR * SR || d2 === 0) continue; const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, ov = (2 * SR - d) / 2; a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov; const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv >= 0) continue; const jj = -1.9 * rv / 2; a.vx -= jj * nx; a.vy -= jj * ny; b.vx += jj * nx; b.vy += jj * ny; ev && ev('hit', -rv); } }
}
const moving = st => st.some(s => !s.out && (s.vx || s.vy));
function endScore(st) { const inn = st.filter(s => !s.out).map(s => ({ t: s.t, d: Math.hypot(s.x - HX, s.y - HY) })).filter(s => s.d <= HR + SR).sort((a, b) => a.d - b.d); if (!inn.length) return [0, 0]; const w = inn[0].t, o = inn.find(s => s.t !== w), n = inn.filter(s => s.t === w && (!o || s.d < o.d)).length; return w === 0 ? [n, 0] : [0, n]; }
function plan(st, team, dif) { let best = null; for (let ax = -60; ax <= 60; ax += 10) for (let pw = .6; pw <= 1.001; pw += .04) { const c = st.map(s => Object.assign({}, s)), tx = HX + ax, ang = Math.atan2(HY - SY, tx - HX); c.push({ x: HX, y: SY, vx: Math.cos(ang) * VM * pw, vy: Math.sin(ang) * VM * pw, t: team, a: 0 }); let t = 0; while (t < 9 && moving(c)) { step(c, DT * 2, -1); t += DT * 2; } const me = c[c.length - 1]; if (!me.out && me.y > HOG) continue; const sc = endScore(c), diff = sc[team] - sc[1 - team], mine = c.filter(s => !s.out && s.t === team).reduce((m, s) => Math.min(m, Math.hypot(s.x - HX, s.y - HY)), 999), v = diff * 100 - mine * .2; if (!best || v > best.v) best = { v, ang, pw }; }
  const e = DIF[dif].err; return best ? { ang: best.ang + gauss() * e, pw: clamp(best.pw * (1 + gauss() * e * 1.4), .3, 1) } : { ang: -Math.PI / 2 + gauss() * e, pw: .72 }; }

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('curling');
  const k = M.make(el, api, { cls: 'cl', W, H, bg: '#123a5e', on(a, t) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); else if (a === 'opt') { cfg[t.dataset.n] = isNaN(+t.dataset.v) ? t.dataset.v : +t.dataset.v; api.save('curling', { cfg }); } } });
  const c = k.c, cfg = Object.assign({ who: 'bot', dif: 0 }, data().cfg || {}); let G = null, bg = null, drag = null;

  function paintBg() {
    bg = document.createElement('canvas'); bg.width = W * 2; bg.height = H * 2; const g = bg.getContext('2d'); g.scale(2, 2);
    const b = g.createLinearGradient(0, 0, W, H); b.addColorStop(0, '#16507f'); b.addColorStop(1, '#0c2c4a'); g.fillStyle = b; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${.03 + (i % 3) * .02})`; const x = (i * 71) % W, y = (i * 113) % H; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x + 2, y - 2); g.lineTo(x + 6, y); g.lineTo(x + 2, y + 2); g.lineTo(x, y + 6); g.lineTo(x - 2, y + 2); g.lineTo(x - 6, y); g.lineTo(x - 2, y - 2); g.fill(); }
    g.fillStyle = 'rgba(0,0,0,.3)'; M.rr(g, X0 - 8, Y0 - 6, X1 - X0 + 22, H - Y0 + 10, 14); g.fill(); g.fillStyle = '#2b5f8f'; M.rr(g, X0 - 10, Y0 - 10, X1 - X0 + 20, H - Y0 + 20, 14); g.fill();
    const ice = g.createLinearGradient(X0, 0, X1, 0); ice.addColorStop(0, '#dff3ff'); ice.addColorStop(.5, '#f6fcff'); ice.addColorStop(1, '#d7eefc'); g.fillStyle = ice; M.rr(g, X0, Y0, X1 - X0, H - Y0 + 10, 8); g.fill();
    g.save(); M.rr(g, X0, Y0, X1 - X0, H - Y0 + 10, 8); g.clip();
    for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(120,170,210,${.08 + Math.random() * .1})`; g.lineWidth = .6; const x = X0 + Math.random() * (X1 - X0), y = Y0 + Math.random() * (H - Y0); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - .5) * 30, y + 20 + Math.random() * 50); g.stroke(); }
    [[HR, '#4dabf7'], [HR * .67, '#f8fbff'], [HR * .36, '#ff6b6b'], [HR * .12, '#f8fbff']].forEach(([r, col]) => { g.fillStyle = col; g.beginPath(); g.arc(HX, HY, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(30,60,90,.25)'; g.lineWidth = 1; g.stroke(); });
    g.strokeStyle = 'rgba(40,70,110,.45)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(HX, Y0); g.lineTo(HX, H); g.moveTo(X0, HY); g.lineTo(X1, HY); g.stroke();
    g.strokeStyle = '#e03131'; g.lineWidth = 4; g.beginPath(); g.moveTo(X0, HOG); g.lineTo(X1, HOG); g.stroke(); g.strokeStyle = 'rgba(40,70,110,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(X0, HY - HR); g.lineTo(X1, HY - HR); g.stroke();
    g.fillStyle = '#343a40'; M.rr(g, HX - 16, SY + 20, 12, 22, 3); g.fill(); M.rr(g, HX + 4, SY + 20, 12, 22, 3); g.fill();
    const sh = g.createLinearGradient(X0, Y0, X1, H); sh.addColorStop(0, 'rgba(255,255,255,.35)'); sh.addColorStop(.3, 'rgba(255,255,255,0)'); sh.addColorStop(.7, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(255,255,255,.2)'); g.fillStyle = sh; g.fillRect(X0, Y0, X1 - X0, H); g.restore();
  }
  function stone(x, y, t, a, al, sc) { c.save(); c.translate(x, y); if (al != null) c.globalAlpha = al; if (sc) c.scale(sc, sc); c.fillStyle = 'rgba(20,50,80,.28)'; c.beginPath(); c.ellipse(2.5, 4, SR, SR * .95, 0, 0, 7); c.fill(); const g = c.createRadialGradient(-4, -5, 1, 0, 0, SR); g.addColorStop(0, '#dee2e6'); g.addColorStop(.6, '#868e96'); g.addColorStop(1, '#495057'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, SR, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, SR - 1.5, 0, 7); c.stroke(); const h = c.createRadialGradient(-2, -3, 1, 0, 0, SR * .68); h.addColorStop(0, TEAM[t][0]); h.addColorStop(1, TEAM[t][1]); c.fillStyle = h; c.beginPath(); c.arc(0, 0, SR * .66, 0, 7); c.fill(); c.rotate(a || 0); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-5, 0); c.lineTo(5, 0); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-5, -.6); c.lineTo(5, -.6); c.stroke(); c.restore(); }

  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>최씨네 컬링장</h3><p>얼음 위로 돌을 밀어 과녁 가운데에 가깝게!</p><div class="lab">누구와 할까요?</div>${k.opts('who', [['bot', '컴퓨터와'], ['duo', '둘이서']], cfg.who)}<div class="lab">컴퓨터 실력</div>${k.opts('dif', DIF.map((x, i) => [i, x.n]), cfg.dif)}<div class="how">· 화면을 <b>뒤로 당겼다 놓으면</b> 돌이 미끄러져요. 동그란 표시가 멈출 자리예요.<br>· 돌이 가는 동안 화면을 <b>쓱쓱 문지르면</b> 더 멀리 가요.<br>· 상대 돌을 쳐서 밀어내도 돼요.<br>· 가운데에 더 가까운 편이 점수를 얻어요. 모두 ${ENDS}판!</div><button class="go" data-a="start">시작하기</button><p>컴퓨터에게 ${d.wins || 0}번 이겼어요</p>`); }
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); if (!bg) paintBg(); const me = (api.player() && api.player().name) || '나';
    G = { nm: [me, cfg.who === 'bot' ? '컴퓨터' : '친구'], bot: cfg.who === 'bot', sc: [0, 0], ends: [], end: 0, first: 0, st: [], left: [NST, NST], turn: 0, state: 'aim', sweep: 0, brush: 0, botT: 1.2, fx: [], over: false, swept: 0 }; k.card(null); k.play(true); k.msg('1번째 판', `${G.nm[0]}부터 밀어요`, 1300); }
  const human = () => G && !(G.bot && G.turn === 1);
  function shoot(ang, pw) { const sp = VM * clamp(pw, .2, 1); G.st.push({ x: HX, y: SY, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, t: G.turn, a: 0 }); G.left[G.turn]--; G.state = 'slide'; G.cur = G.st.length - 1; G.sweep = 0; k.noise(1.4, .1, 500, 0, .5); k.blip('sine', 200, 120, .2, .08); }
  function ev(type, v) { if (type === 'hit') { const s = Math.min(1, v / 300); k.blip('sine', 900, 500, .06, .08 + .14 * s); k.noise(.05, .12 + .2 * s, 2200, 0, 2); } else k.blip('sine', 400, 150, .25, .08); }
  function settle() { const me = G.st[G.cur]; if (me && !me.out && me.y > HOG) { me.out = true; k.msg('선을 못 넘었어요', '빨간 선을 넘어야 해요', 1200); }
    if (G.left[0] + G.left[1] === 0) return endDone(); G.turn = G.left[1 - G.turn] > 0 ? 1 - G.turn : G.turn; G.state = 'aim'; G.botT = 1 + Math.random() * .5; }
  function endDone() { G.state = 'score'; const s = endScore(G.st); G.sc[0] += s[0]; G.sc[1] += s[1]; G.ends.push(s); const w = s[0] ? 0 : s[1] ? 1 : -1; k.msg(w < 0 ? '점수 없음' : `${G.nm[w]} +${s[w]}점`, `${G.sc[0]} : ${G.sc[1]}`, 1900); if (w === 0) k.tune([523, 659, 784, 1047], .1); else if (w === 1) k.tune([392, 349, 294], .12, 'sine'); G.glow = w;
    k.later(() => { if (!G) return; G.end++; if (G.end >= ENDS) return finish(); G.st = []; G.left = [NST, NST]; G.first = w < 0 ? 1 - G.first : w; G.turn = G.first; G.state = 'aim'; G.glow = -1; G.botT = 1.2; k.msg(`${G.end + 1}번째 판`, `${G.nm[G.turn]}부터 밀어요`, 1300); }, 2300); }
  function finish() { G.over = true; const d = data(), win = G.sc[0] > G.sc[1], draw = G.sc[0] === G.sc[1], pts = !G.bot ? 200 : win ? 500 * (cfg.dif + 1) + (G.sc[0] - G.sc[1]) * 80 : draw ? 200 : 50 + G.sc[0] * 30; if (G.bot && win) api.save('curling', { wins: (d.wins || 0) + 1 }); const best = api.result('curling', pts); k.play(false);
    k.result(draw ? '비겼어요' : `${G.nm[win ? 0 : 1]} 승리!`, G.bot ? (win ? '얼음 위의 명수예요!' : draw ? '팽팽한 승부였어요.' : '다시 도전해 봐요.') : '즐거운 한 판이었어요.', [[`${G.sc[0]} : ${G.sc[1]}`, `${G.nm[0]} : ${G.nm[1]}`], [G.swept + '번', '쓱쓱 문지르기'], [k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수']]); }

  k.cv.addEventListener('pointerdown', e => { if (!G || G.over || k.paused) return; k.audio(); const p = k.pt(e); drag = { id: e.pointerId, sx: p.x, sy: p.y, x: p.x, y: p.y, aim: G.state === 'aim' && human() }; try { k.cv.setPointerCapture(e.pointerId); } catch (x) {} });
  k.cv.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id || !G) return; const p = k.pt(e); if (G.state === 'slide' && human()) { const d = Math.hypot(p.x - drag.x, p.y - drag.y); if (d > 2) { if (G.sweep <= 0) { G.swept++; } G.sweep = .3; G.brush += d; if (Math.random() < .3) k.noise(.06, .06, 3200, 0, .6); } } drag.x = p.x; drag.y = p.y; });
  const up = e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (e.type !== 'pointerup' || !G || !d.aim || G.state !== 'aim' || !human()) return; const dx = d.sx - d.x, dy = d.sy - d.y, l = Math.hypot(dx, dy); if (l < 12 || dy > -4) return; shoot(Math.atan2(dy, dx), l / 150); };
  k.cv.addEventListener('pointerup', up); k.cv.addEventListener('pointercancel', up);

  k.loop((dt, now) => {
    if (!bg) paintBg(); c.drawImage(bg, 0, 0, W, H); if (!G) { stone(HX - 20, HY + 10, 0, .4); stone(HX + 34, HY - 30, 1, 1); stone(HX + 6, HY + 52, 0, 2); return; }
    if (dt && !G.over) {
      if (G.state === 'aim' && !human()) { G.botT -= dt; if (G.botT <= 0) { const p = plan(G.st, 1, cfg.dif); shoot(p.ang, p.pw); } }
      if (G.state === 'slide') { G.sweep -= dt; let rem = dt; while (rem > 0) { step(G.st, Math.min(DT, rem), G.sweep > 0 ? G.cur : -1, ev); rem -= DT; } if (!moving(G.st)) settle(); }
    }
    if (G.glow >= 0 && G.state === 'score') { c.strokeStyle = TEAM[G.glow][0]; c.globalAlpha = .5 + .4 * Math.sin(now * 8); c.lineWidth = 6; c.beginPath(); c.arc(HX, HY, HR + 4, 0, 7); c.stroke(); c.globalAlpha = 1; }
    // 조준선과 멈출 자리
    if (G.state === 'aim' && drag && drag.aim && human()) { const dx = drag.sx - drag.x, dy = drag.sy - drag.y, l = Math.hypot(dx, dy); if (l >= 12 && dy < -4) { const pw = clamp(l / 150, .2, 1), a = Math.atan2(dy, dx), v = VM * pw, dist = v * v / (2 * FR), ex = HX + Math.cos(a) * dist, ey = SY + Math.sin(a) * dist; c.setLineDash([4, 9]); c.strokeStyle = 'rgba(30,60,100,.7)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(HX, SY); c.lineTo(ex, Math.max(Y0, ey)); c.stroke(); c.setLineDash([]); if (ey > Y0 + 6) { c.strokeStyle = TEAM[G.turn][1]; c.lineWidth = 2.5; c.beginPath(); c.arc(ex, ey, SR, 0, 7); c.stroke(); c.fillStyle = TEAM[G.turn][0]; c.globalAlpha = .35; c.fill(); c.globalAlpha = 1; } c.strokeStyle = 'rgba(30,60,100,.5)'; c.lineWidth = 3; const pl = Math.min(l, 150) * .45; c.beginPath(); c.moveTo(HX, SY); c.lineTo(HX - Math.cos(a) * pl, SY - Math.sin(a) * pl); c.stroke(); } }
    G.st.forEach(s => { if (!s.out) stone(s.x, s.y, s.t, s.a); });
    if (G.state === 'aim') stone(HX, SY, G.turn, 0, 1, 1 + Math.sin(now * 5) * .04);
    // 빗자루
    if (G.state === 'slide' && G.sweep > 0) { const s = G.st[G.cur]; if (s && !s.out) { const sp = Math.hypot(s.vx, s.vy) || 1, bx = s.x + s.vx / sp * 30 + Math.sin(G.brush * .12) * 16, by = s.y + s.vy / sp * 30; c.save(); c.translate(bx, by); c.rotate(.3); c.strokeStyle = '#8a5a22'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(26, 34); c.stroke(); c.fillStyle = '#e03131'; M.rr(c, -15, -6, 30, 11, 4); c.fill(); c.fillStyle = '#ffe8a1'; c.fillRect(-13, 4, 26, 5); c.restore(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(bx - 18 + i * 14, by - 10); c.lineTo(bx - 12 + i * 14, by - 18); c.stroke(); } } }
    // 남은 돌
    [0, 1].forEach(t => { for (let i = 0; i < G.left[t] - (G.state === 'aim' && G.turn === t ? 1 : 0); i++) stone(t ? X1 + 28 : X0 - 28, 560 - i * 32, t, 0, 1, .85); });
    // 점수판
    c.fillStyle = 'rgba(8,18,38,.85)'; M.rr(c, 8, 8, 292, 44, 14); c.fill(); stone(26, 30, 0, 0, 1, .7); M.text(c, k, G.nm[0], 42, 31, 15, G.turn === 0 && G.state === 'aim' ? '#ffd43b' : '#fff', 'left'); M.text(c, k, `${G.sc[0]}  :  ${G.sc[1]}`, 154, 31, 24, '#ffd43b'); M.text(c, k, G.nm[1], 264, 31, 15, G.turn === 1 && G.state === 'aim' ? '#ffd43b' : '#fff', 'right'); stone(282, 30, 1, 0, 1, .7);
    M.text(c, k, `${Math.min(ENDS, G.end + 1)} / ${ENDS}판`, 30, 78, 12, '#cfe8ff');
    if (!G.over) { const txt = G.state === 'aim' ? (human() ? `${G.nm[G.turn]} 차례 · 뒤로 당겼다 놓아요` : '컴퓨터가 생각하고 있어요…') : G.state === 'slide' && human() ? '쓱쓱 문지르면 더 멀리 가요!' : ''; if (txt) M.text(c, k, txt, W / 2, 626, 14, '#fff', 'center', 'rgba(8,18,38,.85)'); }
  });
  menu();
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.curling = { mount, _t: { step, moving, endScore, plan } };
})();

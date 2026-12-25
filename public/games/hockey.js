/* 최씨네 에어하키 — 둘이 동시에 하는 빛나는 하키
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, X0 = 18, X1 = 342, Y0 = 70, Y1 = 606, CY = (Y0 + Y1) / 2, CX = 180, GW = 124, PR = 15, MR = 27, VMAX = 980, GOAL = 7;
const DIF = [{ n: '쉬움', sp: 230, hit: .55 }, { n: '보통', sp: 380, hit: .8 }, { n: '어려움', sp: 560, hit: 1 }];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const COLS = ['#22d3ee', '#ff5fa2'];

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('hockey');
  const k = M.make(el, api, { cls: 'hk', W, H, bg: '#070b1f', on(a, t) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); else if (a === 'opt') { cfg[t.dataset.n] = isNaN(+t.dataset.v) ? t.dataset.v : +t.dataset.v; api.save('hockey', { cfg }); } } });
  const c = k.c, cfg = Object.assign({ who: 'bot', dif: 0 }, data().cfg || {}); let G = null, bg = null; const ptr = new Map();

  function paintBg() {
    bg = document.createElement('canvas'); bg.width = W * 2; bg.height = H * 2; const g = bg.getContext('2d'); g.scale(2, 2);
    const b = g.createLinearGradient(0, 0, 0, H); b.addColorStop(0, '#1a0b2e'); b.addColorStop(.5, '#070b1f'); b.addColorStop(1, '#03182b'); g.fillStyle = b; g.fillRect(0, 0, W, H);
    const tg = g.createLinearGradient(0, Y0, 0, Y1); tg.addColorStop(0, '#1d1140'); tg.addColorStop(.5, '#0c1230'); tg.addColorStop(1, '#0a2440'); g.fillStyle = tg; M.rr(g, X0, Y0, X1 - X0, Y1 - Y0, 26); g.fill();
    g.save(); M.rr(g, X0, Y0, X1 - X0, Y1 - Y0, 26); g.clip(); g.fillStyle = 'rgba(255,255,255,.035)'; for (let y = Y0 + 10; y < Y1; y += 18) for (let x = X0 + 10 + ((y / 18 | 0) % 2) * 9; x < X1; x += 18) { g.beginPath(); g.arc(x, y, 1.1, 0, 7); g.fill(); }
    const glow = (col, draw, w) => { g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = 14; g.lineWidth = w || 3; draw(); g.stroke(); g.shadowBlur = 0; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1; draw(); g.stroke(); };
    glow('#a78bfa', () => { g.beginPath(); g.moveTo(X0, CY); g.lineTo(X1, CY); }); glow('#a78bfa', () => { g.beginPath(); g.arc(CX, CY, 52, 0, 7); });
    glow(COLS[1], () => { g.beginPath(); g.arc(CX, Y0, 84, 0, Math.PI); }); glow(COLS[0], () => { g.beginPath(); g.arc(CX, Y1, 84, Math.PI, 0); }); g.restore();
    // 테두리 (골문 자리는 비워 둔다)
    const rim = (col, top) => { g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = 18; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); const y = top ? Y0 : Y1, s = top ? 1 : -1; g.moveTo(CX - GW / 2, y); g.lineTo(X0 + 26, y); g.arcTo(X0, y, X0, y + s * 26, 26); g.lineTo(X0, CY); g.moveTo(CX + GW / 2, y); g.lineTo(X1 - 26, y); g.arcTo(X1, y, X1, y + s * 26, 26); g.lineTo(X1, CY); g.stroke(); g.shadowBlur = 0; g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.4; g.stroke(); };
    rim(COLS[1], true); rim(COLS[0], false);
    [[Y0, -1, COLS[1]], [Y1, 1, COLS[0]]].forEach(([y, s, col]) => { g.fillStyle = '#02040c'; M.rr(g, CX - GW / 2, s < 0 ? y - 26 : y, GW, 26, 8); g.fill(); g.strokeStyle = col; g.globalAlpha = .5; g.lineWidth = 2; M.rr(g, CX - GW / 2, s < 0 ? y - 26 : y, GW, 26, 8); g.stroke(); g.globalAlpha = 1; });
  }
  function menu() { G = null; ptr.clear(); k.play(false); const d = data();
    k.card(`<h3>최씨네 에어하키</h3><p>동그란 채로 퍽을 쳐서 상대 골문에 쏙!</p><div class="lab">누구와 할까요?</div>${k.opts('who', [['bot', '컴퓨터와'], ['duo', '둘이서', '마주 보고 같이']], cfg.who)}<div class="lab">컴퓨터 실력</div>${k.opts('dif', DIF.map((x, i) => [i, x.n]), cfg.dif)}<div class="how">· 내 쪽(아래) 판을 누르면 채가 손가락을 따라와요.<br>· 세게 밀면 퍽도 빨라져요.<br>· 먼저 <b>${GOAL}골</b>을 넣으면 이겨요.<br>· 둘이서 할 때는 한 사람이 위쪽을 맡아요.</div><button class="go" data-a="start">시작하기</button><p>컴퓨터에게 ${d.wins || 0}번 이겼어요</p>`); }
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); if (!bg) paintBg(); const me = (api.player() && api.player().name) || '나';
    G = { sc: [0, 0], nm: [me, cfg.who === 'bot' ? '컴퓨터' : '친구'], bot: cfg.who === 'bot', m: [{ x: CX, y: Y1 - 80, tx: CX, ty: Y1 - 80, vx: 0, vy: 0 }, { x: CX, y: Y0 + 80, tx: CX, ty: Y0 + 80, vx: 0, vy: 0 }], p: { x: CX, y: CY + 60, vx: 0, vy: 0 }, trail: [], fx: [], state: 'play', wait: 1, shake: 0, flash: 0, flashCol: 0, hits: 0, botT: 0, stuck: 0, over: false };
    ptr.clear(); k.card(null); k.play(true); k.msg('시작!', `먼저 ${GOAL}골`, 1100); }
  function reset(to) { const p = G.p; p.x = CX; p.y = CY + (to === 0 ? 70 : -70); p.vx = p.vy = 0; G.trail = []; G.wait = 1; G.state = 'play'; }
  function goal(who) { G.sc[who]++; G.state = 'goal'; G.shake = .45; G.flash = 1; G.flashCol = who; k.tune(who === 0 ? [523, 659, 784, 1047] : [392, 349, 294], .09, who === 0 ? 'square' : 'sawtooth', .08); k.noise(.4, .2, 600);
    for (let i = 0; i < 26; i++) { const a = Math.random() * 6.28, s = 80 + Math.random() * 300; G.fx.push({ x: G.p.x, y: who === 0 ? Y0 : Y1, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, col: COLS[who] }); }
    if (G.sc[who] >= GOAL) { G.over = true; k.msg(`${G.nm[who]} 승리!`, `${G.sc[0]} : ${G.sc[1]}`, 1700); k.later(() => finish(who), 1800); } else { k.msg('골!', `${G.sc[0]} : ${G.sc[1]}`, 1000); k.later(() => { if (G && !G.over) reset(1 - who); }, 1100); } }
  function finish(who) { const d = data(), win = who === 0, pts = !G.bot ? 200 : win ? 500 * (cfg.dif + 1) + (GOAL - G.sc[1]) * 60 : G.sc[0] * 40; if (G.bot && win) api.save('hockey', { wins: (d.wins || 0) + 1 }); const best = api.result('hockey', pts); k.play(false);
    k.result(`${G.nm[who]} 승리!`, G.bot ? (win ? '멋진 솜씨예요!' : '다시 도전해 봐요.') : '즐거운 한 판이었어요.', [[`${G.sc[0]} : ${G.sc[1]}`, `${G.nm[0]} : ${G.nm[1]}`], [G.hits + '번', '내가 친 횟수'], [k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수']]); }

  /* 조작: 누른 쪽 절반의 채를 움직인다 (손가락 여러 개) */
  const side = p => (p.y > CY ? 0 : 1);
  k.cv.addEventListener('pointerdown', e => { if (!G || G.over) return; k.audio(); const p = k.pt(e), s = G.bot ? 0 : side(p); ptr.set(e.pointerId, s); try { k.cv.setPointerCapture(e.pointerId); } catch (x) {} G.m[s].tx = p.x; G.m[s].ty = p.y - (e.pointerType === 'touch' ? (s ? -34 : 34) : 0); });
  k.cv.addEventListener('pointermove', e => { if (!G) return; let s = ptr.get(e.pointerId); if (s == null) { if (e.pointerType !== 'mouse') return; s = 0; } const p = k.pt(e); G.m[s].tx = p.x; G.m[s].ty = p.y - (e.pointerType === 'touch' ? (s ? -34 : 34) : 0); });
  const up = e => ptr.delete(e.pointerId); k.cv.addEventListener('pointerup', up); k.cv.addEventListener('pointercancel', up);

  function bot(dt) { const m = G.m[1], p = G.p, D = DIF[cfg.dif]; let tx, ty; G.botT -= dt;
    if (p.y < CY + 10 && G.wait <= 0) { G.stuck += dt; const behind = p.y - 34; if (m.y < p.y - 8 || G.stuck > 2.5) { tx = p.x + clamp(p.x - CX, -60, 60) * -.12; ty = p.y + (Math.abs(m.x - p.x) < 40 ? 26 * D.hit : -30); } else { tx = p.x + (p.x < CX ? 50 : -50); ty = behind - 20; } }
    else { G.stuck = 0; const t = p.vy < -20 ? (Y0 + 90 - p.y) / p.vy : 0; let px = p.x + p.vx * clamp(t, 0, 1.2) * D.hit; while (px < X0 || px > X1) px = px < X0 ? 2 * X0 - px : 2 * X1 - px; tx = clamp(px, CX - 80, CX + 80); ty = Y0 + 78; }
    const dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy), s = Math.min(d, D.sp * dt); if (d > .5) { m.tx = m.x + dx / d * s; m.ty = m.y + dy / d * s; } }
  function physics(dt) { const p = G.p;
    G.m.forEach((m, i) => { const nx = clamp(m.tx, X0 + MR, X1 - MR), ny = i === 0 ? clamp(m.ty, CY + MR, Y1 - MR) : clamp(m.ty, Y0 + MR, CY - MR); m.vx = (nx - m.x) / dt; m.vy = (ny - m.y) / dt; const sp = Math.hypot(m.vx, m.vy); if (sp > 1500) { m.vx *= 1500 / sp; m.vy *= 1500 / sp; } m.x += m.vx * dt; m.y += m.vy * dt; });
    if (G.state !== 'play') return; if (G.wait > 0) { G.wait -= dt; }
    const f = Math.pow(.72, dt); p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt;
    G.m.forEach((m, i) => { const dx = p.x - m.x, dy = p.y - m.y, rr = PR + MR, d2 = dx * dx + dy * dy; if (d2 >= rr * rr) return; const d = Math.sqrt(d2) || .01, nx = dx / d, ny = dy / d; p.x = m.x + nx * rr; p.y = m.y + ny * rr; const rv = (p.vx - m.vx) * nx + (p.vy - m.vy) * ny; if (rv < 0) { p.vx -= 1.9 * rv * nx; p.vy -= 1.9 * rv * ny; const pow = Math.min(1, -rv / 900); k.blip('square', 240 + pow * 300, 120, .06, .06 + pow * .1); k.noise(.05, .1 + pow * .2, 2600); for (let j = 0; j < 5 + pow * 8; j++) { const a = Math.atan2(ny, nx) + (Math.random() - .5) * 1.6, s = 80 + Math.random() * 260 * pow; G.fx.push({ x: p.x - nx * PR, y: p.y - ny * PR, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, col: COLS[i] }); } if (i === 0) G.hits++; G.wait = 0; } });
    const sp = Math.hypot(p.vx, p.vy); if (sp > VMAX) { p.vx *= VMAX / sp; p.vy *= VMAX / sp; }
    const wall = () => { k.blip('triangle', 500, 300, .04, .05); };
    if (p.x < X0 + PR) { p.x = X0 + PR; p.vx = Math.abs(p.vx) * .94; wall(); } else if (p.x > X1 - PR) { p.x = X1 - PR; p.vx = -Math.abs(p.vx) * .94; wall(); }
    const inGoal = Math.abs(p.x - CX) < GW / 2 - PR * .4;
    if (p.y < Y0 + PR) { if (inGoal) { if (p.y < Y0 - 4) goal(0); } else { p.y = Y0 + PR; p.vy = Math.abs(p.vy) * .94; wall(); } } else if (p.y > Y1 - PR) { if (inGoal) { if (p.y > Y1 + 4) goal(1); } else { p.y = Y1 - PR; p.vy = -Math.abs(p.vy) * .94; wall(); } }
  }
  function mallet(m, i) { c.save(); c.shadowColor = COLS[i]; c.shadowBlur = 22; c.fillStyle = COLS[i]; c.beginPath(); c.arc(m.x, m.y, MR, 0, 7); c.fill(); c.shadowBlur = 0; const g = c.createRadialGradient(m.x - 8, m.y - 9, 2, m.x, m.y, MR); g.addColorStop(0, '#fff'); g.addColorStop(.35, COLS[i]); g.addColorStop(1, i ? '#7a1048' : '#075e73'); c.fillStyle = g; c.beginPath(); c.arc(m.x, m.y, MR - 2, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); c.arc(m.x, m.y, MR - 9, 0, 7); c.stroke(); const g2 = c.createRadialGradient(m.x - 3, m.y - 4, 1, m.x, m.y, 12); g2.addColorStop(0, '#fff'); g2.addColorStop(1, i ? '#c2255c' : '#0c8599'); c.fillStyle = g2; c.beginPath(); c.arc(m.x, m.y, 11, 0, 7); c.fill(); c.restore(); }

  k.loop((dt, now) => {
    if (!bg) paintBg(); c.save(); if (G && G.shake > 0) { G.shake -= dt; c.translate((Math.random() - .5) * 10 * G.shake * 2, (Math.random() - .5) * 10 * G.shake * 2); }
    c.drawImage(bg, 0, 0, W, H);
    if (!G) { c.restore(); return; }
    if (dt && !G.over) { if (G.bot) bot(dt); const n = 4; for (let i = 0; i < n; i++) physics(dt / n); G.trail.push([G.p.x, G.p.y]); if (G.trail.length > 12) G.trail.shift(); }
    // 큰 점수
    c.globalAlpha = .16; M.text(c, k, String(G.sc[1]), CX, CY - 120, 120, COLS[1]); M.text(c, k, String(G.sc[0]), CX, CY + 130, 120, COLS[0]); c.globalAlpha = 1;
    if (G.flash > 0) { G.flash -= dt * 1.6; const y = G.flashCol === 0 ? Y0 : Y1, gr = c.createRadialGradient(CX, y, 10, CX, y, 260); gr.addColorStop(0, COLS[G.flashCol]); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = Math.max(0, G.flash) * .7; c.fillStyle = gr; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    G.trail.forEach((t, i) => { c.fillStyle = `rgba(255,255,255,${i / G.trail.length * .22})`; c.beginPath(); c.arc(t[0], t[1], PR * (i / G.trail.length), 0, 7); c.fill(); });
    if (G.state === 'play') { const p = G.p; c.save(); c.shadowColor = '#fff'; c.shadowBlur = 18; c.fillStyle = '#fff'; c.beginPath(); c.arc(p.x, p.y, PR, 0, 7); c.fill(); c.shadowBlur = 0; const g = c.createRadialGradient(p.x - 4, p.y - 5, 1, p.x, p.y, PR); g.addColorStop(0, '#fff'); g.addColorStop(1, '#ffd43b'); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, PR - 1.5, 0, 7); c.fill(); c.strokeStyle = '#e8590c'; c.lineWidth = 2; c.beginPath(); c.arc(p.x, p.y, PR - 6, 0, 7); c.stroke(); c.restore(); if (G.wait > 0) { c.strokeStyle = `rgba(255,255,255,${.4 + .4 * Math.sin(now * 8)})`; c.lineWidth = 2; c.beginPath(); c.arc(p.x, p.y, PR + 8, 0, 7); c.stroke(); } }
    mallet(G.m[1], 1); mallet(G.m[0], 0);
    for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; if (f.t > .45) { G.fx.splice(i, 1); continue; } f.x += f.vx * dt; f.y += f.vy * dt; c.globalAlpha = 1 - f.t / .45; c.fillStyle = f.col; c.beginPath(); c.arc(f.x, f.y, 2.6, 0, 7); c.fill(); c.globalAlpha = 1; }
    c.restore();
    // 위쪽 알림판
    c.fillStyle = 'rgba(8,12,34,.85)'; M.rr(c, 8, 8, 292, 44, 14); c.fill(); c.fillStyle = COLS[0]; c.beginPath(); c.arc(26, 30, 7, 0, 7); c.fill(); M.text(c, k, G.nm[0], 40, 31, 15, '#fff', 'left'); M.text(c, k, `${G.sc[0]}  :  ${G.sc[1]}`, 154, 31, 24, '#ffd43b'); M.text(c, k, G.nm[1], 268, 31, 15, '#fff', 'right'); c.fillStyle = COLS[1]; c.beginPath(); c.arc(282, 30, 7, 0, 7); c.fill();
  });
  menu();
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.hockey = { mount };
})();

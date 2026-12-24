/* 최씨네 바둑판 놀이 — 알까기와 오목
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, BX = 16, BY = 152, BS = 328, SR = 13.5, FR = 430, REST = .93, DT = 1 / 120, N = 11, CELL = BS / (N + 1);
const DIF = [{ n: '쉬움', err: .13, pick: .55 }, { n: '보통', err: .055, pick: .15 }, { n: '어려움', err: .02, pick: 0 }];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;

/* ---------- 알까기 물리 ---------- */
function mkStones() { const s = []; for (let t = 0; t < 2; t++) for (let i = 0; i < 6; i++) { const r = i < 3 ? 0 : 1, c = i % 3, x = BX + BS / 2 + (c - 1) * 78 + (r ? 39 : 0) - 19, y0 = 52 + r * 56; s.push({ x, y: t ? BY + BS - y0 : BY + y0, vx: 0, vy: 0, t: t ? 0 : 1, out: false, fall: 0 }); } return s; } // t=0 검은 돌(아래), 1 흰 돌(위)
function stepA(st, dt, ev) {
  for (const s of st) { if (s.out) { if (s.fall < 1) { s.fall = Math.min(1, s.fall + dt * 3); s.x += s.vx * dt * .5; s.y += s.vy * dt * .5; } continue; }
    const sp = Math.hypot(s.vx, s.vy); if (sp > 0) { const ns = Math.max(0, sp - FR * dt); s.vx *= ns / sp; s.vy *= ns / sp; } s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.x < BX || s.x > BX + BS || s.y < BY || s.y > BY + BS) { s.out = true; ev && ev('out', s); } }
  for (let i = 0; i < st.length; i++) { const a = st[i]; if (a.out) continue; for (let j = i + 1; j < st.length; j++) { const b = st[j]; if (b.out) continue; const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy; if (d2 >= 4 * SR * SR || d2 === 0) continue; const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, ov = (2 * SR - d) / 2; a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov; const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv >= 0) continue; const jj = -(1 + REST) * rv / 2; a.vx -= jj * nx; a.vy -= jj * ny; b.vx += jj * nx; b.vy += jj * ny; ev && ev('hit', -rv); } }
}
const movingA = st => st.some(s => !s.out && (s.vx || s.vy));
function planA(st, team, dif) { // 컴퓨터가 튕길 돌과 방향 고르기
  const D = DIF[dif], mine = st.filter(s => !s.out && s.t === team), foes = st.filter(s => !s.out && s.t !== team), opts = [];
  for (const m of mine) for (const f of foes) for (const pw of [.45, .65, .85, 1]) for (const off of [-.07, 0, .07]) {
    const ang = Math.atan2(f.y - m.y, f.x - m.x) + off, c = st.map(s => Object.assign({}, s)), me = c[st.indexOf(m)], sp = 760 * pw; me.vx = Math.cos(ang) * sp; me.vy = Math.sin(ang) * sp;
    let t = 0; while (t < 2.5) { stepA(c, DT * 2); t += DT * 2; if (!movingA(c)) break; }
    let sc = 0; c.forEach((s, i) => { if (s.out && !st[i].out) sc += s.t === team ? -13 : 10; else if (!s.out) { const edge = Math.min(s.x - BX, BX + BS - s.x, s.y - BY, BY + BS - s.y); sc += s.t === team ? Math.min(edge, 60) * .02 : -Math.min(edge, 60) * .02; } });
    opts.push({ m, ang, pw, sc });
  }
  opts.sort((a, b) => b.sc - a.sc); const o = Math.random() < D.pick ? opts[Math.floor(Math.random() * Math.min(opts.length, 40))] : opts[Math.floor(Math.random() * Math.min(3, opts.length))];
  return { i: st.indexOf(o.m), ang: o.ang + gauss() * D.err, pw: o.pw };
}

/* ---------- 오목 ---------- */
const DIRS = [[1, 0], [0, 1], [1, 1], [1, -1]];
const at = (b, x, y) => x < 0 || y < 0 || x >= N || y >= N ? 3 : b[y * N + x];
function lineInfo(b, x, y, dx, dy, who) { let n = 1, open = 0; for (const s of [1, -1]) { let i = 1; while (at(b, x + dx * i * s, y + dy * i * s) === who) { n++; i++; } if (at(b, x + dx * i * s, y + dy * i * s) === 0) open++; } return [n, open]; }
function winAt(b, x, y, who) { return DIRS.some(([dx, dy]) => lineInfo(b, x, y, dx, dy, who)[0] >= 5); }
function winLine(b, x, y, who) { for (const [dx, dy] of DIRS) { if (lineInfo(b, x, y, dx, dy, who)[0] < 5) continue; let i = 0; while (at(b, x - dx * (i + 1), y - dy * (i + 1)) === who) i++; const out = []; let j = -i; while (at(b, x + dx * j, y + dy * j) === who) { out.push([x + dx * j, y + dy * j]); j++; } return out; } return null; }
function val(n, open) { if (n >= 5) return 1e6; if (n === 4) return open === 2 ? 5e4 : open ? 6e3 : 0; if (n === 3) return open === 2 ? 4e3 : open ? 300 : 0; if (n === 2) return open === 2 ? 220 : open ? 30 : 0; return open === 2 ? 12 : open ? 3 : 0; }
function scoreAt(b, x, y, who) { let s = 0; for (const [dx, dy] of DIRS) { const [n, o] = lineInfo(b, x, y, dx, dy, who); s += val(n, o); } return s; }
function planO(b, who, dif) {
  const foe = who === 1 ? 2 : 1, c = []; let any = false;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (b[y * N + x]) { any = true; continue; } let near = false; for (let j = -2; j <= 2 && !near; j++) for (let i = -2; i <= 2; i++) { const v = at(b, x + i, y + j); if (v === 1 || v === 2) { near = true; break; } } if (!near) continue;
    const a = scoreAt(b, x, y, who), d = scoreAt(b, x, y, foe); c.push({ x, y, a, d, s: a * 1.05 + d + (5 - Math.abs(x - 5) - Math.abs(y - 5)) * .5 }); }
  if (!any) return { x: 5, y: 5 }; if (!c.length) return null;
  c.sort((p, q) => q.s - p.s); const top = c[0];
  if (top.a >= 1e6 || top.d >= 1e6) return top;                       // 이기는 수와 꼭 막아야 하는 수는 놓치지 않는다
  if (dif === 0) { if (top.d >= 5e4 && Math.random() < .75) return top; return c[Math.floor(Math.random() * Math.min(c.length, 6))]; }
  if (dif === 1) { if (top.s >= 4e3) return Math.random() < .9 ? top : c[Math.min(1, c.length - 1)]; return c[Math.floor(Math.random() * Math.min(c.length, 3))]; }
  const best = c.filter(p => p.s >= top.s * .97); return best[Math.floor(Math.random() * best.length)];
}

const CSS = `
.bd .mk-ctl{justify-content:center}
.bd .hint{flex:1;text-align:center;font-size:15px;background:rgba(8,18,38,.7);border-radius:14px;padding:10px 8px;line-height:1.25}
.bd .put{background:#e8590c;border-color:#ffb37a;font-size:18px;min-width:120px}
`;

function mount(el, api) {
  if (!document.getElementById('bd-css')) { const s = document.createElement('style'); s.id = 'bd-css'; s.textContent = CSS; document.head.appendChild(s); }
  const M = window.ChoiMini, data = () => api.data('baduk');
  const k = M.make(el, api, { cls: 'bd', W, H, ctlH: 66, bg: '#16382c',
    ctl: '<span class="hint" data-k="hint"></span><button class="mk-btn put" data-a="put" data-k="put" hidden>여기에 놓기</button>',
    on(a, t) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); else if (a === 'opt') { cfg[t.dataset.n] = isNaN(+t.dataset.v) ? t.dataset.v : +t.dataset.v; api.save('baduk', { cfg }); } else if (a === 'put') put(); },
    key(e, down) { if (down && (e.key === 'Enter' || e.key === ' ') && G && G.game === 'omok') { e.preventDefault(); put(); } } });
  const c = k.c, K = k.K, cfg = Object.assign({ game: 'alk', who: 'bot', dif: 0 }, data().cfg || {});
  let G = null, board = null, drag = null;
  const names = () => { const me = (api.player() && api.player().name) || '나'; return [me, cfg.who === 'bot' ? '컴퓨터' : '친구']; };

  function paintBoard() {
    board = document.createElement('canvas'); board.width = W * 2; board.height = H * 2; const g = board.getContext('2d'); g.scale(2, 2);
    const bg = g.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 420); bg.addColorStop(0, '#2c6a52'); bg.addColorStop(1, '#12332a'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .03})`; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
    g.fillStyle = 'rgba(0,0,0,.35)'; M.rr(g, BX - 6, BY - 2, BS + 16, BS + 18, 10); g.fill();
    g.fillStyle = '#8a5a22'; M.rr(g, BX - 8, BY - 8, BS + 16, BS + 22, 9); g.fill();
    const wd = g.createLinearGradient(BX, BY, BX + BS, BY + BS); wd.addColorStop(0, '#f2cd86'); wd.addColorStop(.5, '#e9bd6e'); wd.addColorStop(1, '#dfae5c'); g.fillStyle = wd; M.rr(g, BX - 8, BY - 8, BS + 16, BS + 16, 9); g.fill();
    g.save(); g.beginPath(); g.rect(BX - 8, BY - 8, BS + 16, BS + 16); g.clip(); for (let i = 0; i < 46; i++) { g.strokeStyle = `rgba(140,90,30,${.05 + Math.random() * .07})`; g.lineWidth = .6 + Math.random(); g.beginPath(); const y = BY - 8 + Math.random() * (BS + 16); g.moveTo(BX - 8, y); g.bezierCurveTo(BX + 90, y + (Math.random() - .5) * 14, BX + 230, y + (Math.random() - .5) * 14, BX + BS + 8, y + (Math.random() - .5) * 8); g.stroke(); } g.restore();
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; M.rr(g, BX - 7, BY - 7, BS + 14, BS + 14, 8); g.stroke();
    g.strokeStyle = '#4a3212'; g.lineWidth = 1; g.beginPath(); for (let i = 1; i <= N; i++) { g.moveTo(BX + CELL, BY + i * CELL); g.lineTo(BX + BS - CELL, BY + i * CELL); g.moveTo(BX + i * CELL, BY + CELL); g.lineTo(BX + i * CELL, BY + BS - CELL); } g.stroke();
    g.lineWidth = 2; g.strokeRect(BX + CELL, BY + CELL, BS - 2 * CELL, BS - 2 * CELL); g.fillStyle = '#4a3212'; [[3, 3], [3, 9], [9, 3], [9, 9], [6, 6]].forEach(([x, y]) => { g.beginPath(); g.arc(BX + x * CELL, BY + y * CELL, 3, 0, 7); g.fill(); });
  }
  function stone(x, y, white, r, alpha, glow) {
    c.save(); if (alpha != null) c.globalAlpha = alpha; r = r || SR;
    c.fillStyle = 'rgba(0,0,0,.33)'; c.beginPath(); c.ellipse(x + 2.5, y + 4, r, r * .92, 0, 0, 7); c.fill();
    if (glow) { c.strokeStyle = glow; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r + 3, 0, 7); c.stroke(); }
    const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); if (white) { g.addColorStop(0, '#fff'); g.addColorStop(.7, '#eeeae0'); g.addColorStop(1, '#bfb8a8'); } else { g.addColorStop(0, '#6b6f7a'); g.addColorStop(.45, '#2a2c33'); g.addColorStop(1, '#0c0d10'); }
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = white ? 'rgba(255,255,255,.9)' : 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(x - r * .32, y - r * .42, r * .3, r * .16, -.6, 0, 7); c.fill(); c.restore();
  }
  function badge(y, name, white, on, info) {
    c.fillStyle = on ? 'rgba(255,250,240,.96)' : 'rgba(8,18,38,.6)'; M.rr(c, 16, y, 328, 46, 14); c.fill(); if (on) { c.strokeStyle = '#ffd43b'; c.lineWidth = 3; c.stroke(); }
    stone(42, y + 22, white, 12); M.text(c, k, name, 62, y + 24, 18, on ? '#2a1d12' : '#fff', 'left'); M.text(c, k, info, 332, y + 24, 16, on ? '#a63d05' : '#ffd43b', 'right');
  }

  /* ---------- 흐름 ---------- */
  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>최씨네 바둑판 놀이</h3><p>바둑돌로 하는 두 가지 놀이!</p><div class="lab">무슨 놀이를 할까요?</div>${k.opts('game', [['alk', '알까기', '돌을 튕겨 밀어내기'], ['omok', '오목', '다섯 개 나란히']], cfg.game)}<div class="lab">누구와 할까요?</div>${k.opts('who', [['bot', '컴퓨터와'], ['duo', '둘이서']], cfg.who)}<div class="lab">컴퓨터 실력</div>${k.opts('dif', DIF.map((x, i) => [i, x.n]), cfg.dif)}<div class="how">· <b>알까기</b>: 내 돌을 뒤로 당겼다 놓으면 튕겨요. 상대 돌을 판 밖으로 모두 밀어내면 이겨요.<br>· <b>오목</b>: 자리를 누르고 ‘여기에 놓기’. 다섯 개를 먼저 나란히 놓으면 이겨요.</div><button class="go" data-a="start">시작하기</button><p>알까기 ${d.aw || 0}승 · 오목 ${d.ow || 0}승</p>`); }
  function start() {
    if (api.round && !api.round('한 판')) return; k.audio(); if (!board) paintBoard();
    G = { game: cfg.game, turn: 0, state: 'turn', t: 0, botT: 1, moves: 0, nm: names(), bot: cfg.who === 'bot' };
    if (G.game === 'alk') G.st = mkStones(); else { G.b = new Uint8Array(N * N); G.ghost = null; G.last = null; G.line = null; }
    k.card(null); k.play(true); hint(); k.msg(G.game === 'alk' ? '알까기 시작!' : '오목 시작!', G.nm[0] + '부터 해요', 1200);
  }
  const myTurn = () => G && G.state === 'turn' && !(G.bot && G.turn === 1) && !k.paused;
  function hint() { const bot = G.bot && G.turn === 1; K('put').hidden = !(G.game === 'omok' && G.ghost && !bot); K('hint').textContent = G.state === 'over' ? '' : bot ? '컴퓨터가 생각하고 있어요…' : G.game === 'alk' ? `${G.nm[G.turn]} 차례 · ${G.turn ? '흰' : '검은'} 돌을 뒤로 당겼다 놓아요` : G.ghost ? '' : `${G.nm[G.turn]} 차례 · 놓을 자리를 눌러요`; K('hint').hidden = !K('hint').textContent; }
  function next() { G.turn = 1 - G.turn; G.state = 'turn'; G.botT = .9 + Math.random() * .5; hint(); }
  function finish(winner) { // 0 나, 1 상대, -1 비김
    G.state = 'over'; hint(); const d = data(), win = winner === 0, draw = winner < 0, alk = G.game === 'alk', m = cfg.dif + 1;
    const left = alk ? G.st.filter(s => !s.out && s.t === 0).length : 0, pts = !G.bot ? 200 : win ? (alk ? 600 * m + left * 100 : 800 * m + Math.max(0, 40 - G.moves) * 10) : draw ? 200 : 50;
    if (G.bot) api.save('baduk', win ? (alk ? { aw: (d.aw || 0) + 1 } : { ow: (d.ow || 0) + 1 }) : {}); const best = api.result('baduk', pts);
    if (win || !G.bot) k.tune([523, 659, 784, 1047], .12); else k.tune([392, 330, 262], .16, 'sine');
    k.msg(draw ? '비겼어요' : `${G.nm[winner]} 승리!`, '', 1500);
    k.later(() => { k.play(false); k.result(draw ? '비겼어요' : `${G.nm[winner]} 승리!`, G.bot ? (win ? '멋진 솜씨예요!' : draw ? '팽팽한 승부였어요.' : '다시 도전해 봐요.') : '즐거운 한 판이었어요.', (alk ? [[left + '개', '남은 내 돌'], [G.moves + '번', '튕긴 횟수']] : [[G.moves + '수', '둔 돌'], [DIF[cfg.dif].n, '컴퓨터 실력']]).concat([[k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수']])); }, 1700);
  }
  /* 알까기 */
  function flick(i, ang, pw) { const s = G.st[i], sp = 760 * clamp(pw, .12, 1); s.vx = Math.cos(ang) * sp; s.vy = Math.sin(ang) * sp; G.state = 'move'; G.t = 0; G.moves += G.turn === 0 ? 1 : 0; k.blip('triangle', 700, 300, .08, .12); k.noise(.06, .2, 2400); hint(); }
  function evA(type, v) { if (type === 'hit') { const s = Math.min(1, v / 500); k.blip('sine', 1500 + Math.random() * 500, 900, .05, .05 + .12 * s); k.noise(.04, .08 + .2 * s, 3200, 0, 2); } else { k.blip('sine', 500, 120, .35, .12); } }
  function endMoveA() { const a = G.st.filter(s => !s.out && s.t === 0).length, b = G.st.filter(s => !s.out && s.t === 1).length; if (!a || !b) return finish(!a && !b ? -1 : a ? 0 : 1); next(); }
  /* 오목 */
  const cellOf = p => { const x = Math.round((p.x - BX) / CELL) - 1, y = Math.round((p.y - BY) / CELL) - 1; return x >= 0 && y >= 0 && x < N && y < N ? { x, y } : null; };
  function place(x, y) { const who = G.turn + 1; G.b[y * N + x] = who; G.last = { x, y, t: 0 }; G.ghost = null; G.moves += G.turn === 0 ? 1 : 0; k.blip('sine', 1100, 500, .07, .16); k.noise(.05, .25, 1800, 0, 1.5);
    if (winAt(G.b, x, y, who)) { G.line = winLine(G.b, x, y, who); return finish(G.turn); } if (!G.b.includes(0)) return finish(-1); next(); }
  function put() { if (!myTurn() || G.game !== 'omok' || !G.ghost) return; place(G.ghost.x, G.ghost.y); }

  /* ---------- 조작 ---------- */
  k.cv.addEventListener('pointerdown', e => { if (!myTurn()) return; k.audio(); const p = k.pt(e);
    if (G.game === 'alk') { let best = null, bd = 34; G.st.forEach((s, i) => { if (s.out || s.t !== G.turn) return; const d = Math.hypot(s.x - p.x, s.y - p.y); if (d < bd) { bd = d; best = i; } }); if (best == null) return; drag = { id: e.pointerId, i: best, x: p.x, y: p.y }; try { k.cv.setPointerCapture(e.pointerId); } catch (x) {} }
    else { const cl = cellOf(p); if (!cl || G.b[cl.y * N + cl.x]) return; if (G.ghost && G.ghost.x === cl.x && G.ghost.y === cl.y) return put(); G.ghost = cl; k.blip('square', 600, 600, .03, .04); hint(); } });
  k.cv.addEventListener('pointermove', e => { if (drag && e.pointerId === drag.id) { const p = k.pt(e); drag.x = p.x; drag.y = p.y; } });
  const up = e => { if (!drag || e.pointerId !== drag.id) return; const s = G && G.st && G.st[drag.i], d = drag; drag = null; if (!s || e.type !== 'pointerup' || !myTurn()) return; const dx = s.x - d.x, dy = s.y - d.y, l = Math.hypot(dx, dy); if (l < 12) return; flick(d.i, Math.atan2(dy, dx), l / 95); };
  k.cv.addEventListener('pointerup', up); k.cv.addEventListener('pointercancel', up);

  /* ---------- 한 프레임 ---------- */
  k.loop((dt, now) => {
    if (!board) paintBoard(); c.drawImage(board, 0, 0, W, H); if (!G) return;
    const alk = G.game === 'alk', bot = G.bot && G.turn === 1;
    if (G.state === 'turn' && bot && dt) { G.botT -= dt; if (G.botT <= 0) { if (alk) { const p = planA(G.st, 1, cfg.dif); G.aimShow = { i: p.i, ang: p.ang, pw: p.pw, t: .55 }; G.state = 'botaim'; } else { const m = planO(G.b, 2, cfg.dif); if (m) place(m.x, m.y); else finish(-1); } } }
    if (G.state === 'botaim' && dt) { G.aimShow.t -= dt; if (G.aimShow.t <= 0) { const a = G.aimShow; G.aimShow = null; flick(a.i, a.ang, a.pw); } }
    if (alk) {
      if (dt) { let rem = dt; while (rem > 0) { stepA(G.st, Math.min(DT, rem), evA); rem -= DT; } if (G.state === 'move') { G.t += dt; if (!movingA(G.st) && G.st.every(s => !s.out || s.fall >= 1)) endMoveA(); } }
      G.st.forEach(s => { if (s.out && s.fall < 1) stone(s.x, s.y, s.t === 1, SR * (1 - s.fall * .6), 1 - s.fall); });
      G.st.forEach((s, i) => { if (!s.out) stone(s.x, s.y, s.t === 1, SR, 1, G.state === 'turn' && s.t === G.turn && !bot ? `rgba(255,212,59,${.55 + .35 * Math.sin(now * 5)})` : null); });
      const aim = drag ? (() => { const s = G.st[drag.i], dx = s.x - drag.x, dy = s.y - drag.y, l = Math.hypot(dx, dy); return l < 12 ? null : { s, ang: Math.atan2(dy, dx), pw: clamp(l / 95, .12, 1), pull: Math.min(l, 95) }; })() : G.aimShow ? { s: G.st[G.aimShow.i], ang: G.aimShow.ang, pw: G.aimShow.pw, pull: 0 } : null;
      if (aim) { const s = aim.s, L = 40 + aim.pw * 120, ex = s.x + Math.cos(aim.ang) * L, ey = s.y + Math.sin(aim.ang) * L; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4; c.lineCap = 'round'; c.setLineDash([2, 9]); c.beginPath(); c.moveTo(s.x + Math.cos(aim.ang) * SR, s.y + Math.sin(aim.ang) * SR); c.lineTo(ex, ey); c.stroke(); c.setLineDash([]);
        c.fillStyle = aim.pw > .8 ? '#ff5a4d' : aim.pw > .5 ? '#ffd43b' : '#7dff9a'; c.beginPath(); c.moveTo(ex + Math.cos(aim.ang) * 10, ey + Math.sin(aim.ang) * 10); c.lineTo(ex + Math.cos(aim.ang + 2.4) * 9, ey + Math.sin(aim.ang + 2.4) * 9); c.lineTo(ex + Math.cos(aim.ang - 2.4) * 9, ey + Math.sin(aim.ang - 2.4) * 9); c.closePath(); c.fill();
        if (aim.pull) { c.strokeStyle = 'rgba(40,20,5,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x - Math.cos(aim.ang) * aim.pull, s.y - Math.sin(aim.ang) * aim.pull); c.stroke(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(s.x - Math.cos(aim.ang) * aim.pull, s.y - Math.sin(aim.ang) * aim.pull, 9, 0, 7); c.fill(); } }
      const n0 = G.st.filter(s => !s.out && s.t === 0).length, n1 = G.st.filter(s => !s.out && s.t === 1).length;
      badge(BY - 62, G.nm[1], true, G.turn === 1 && G.state !== 'over', `남은 돌 ${n1}`); badge(BY + BS + 24, G.nm[0], false, G.turn === 0 && G.state !== 'over', `남은 돌 ${n0}`);
    } else {
      const R = CELL * .46; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = G.b[y * N + x]; if (!v) continue; const L = G.last && G.last.x === x && G.last.y === y ? G.last : null; let r = R; if (L) { L.t = Math.min(1, L.t + dt * 6); r = R * (1.35 - .35 * L.t); } stone(BX + (x + 1) * CELL, BY + (y + 1) * CELL, v === 2, r); if (L) { c.fillStyle = '#ff5a4d'; c.beginPath(); c.arc(BX + (x + 1) * CELL, BY + (y + 1) * CELL, 3, 0, 7); c.fill(); } }
      if (G.ghost && G.state === 'turn') { const gx = BX + (G.ghost.x + 1) * CELL, gy = BY + (G.ghost.y + 1) * CELL; stone(gx, gy, G.turn === 1, R, .55 + .2 * Math.sin(now * 6)); c.strokeStyle = '#ffd43b'; c.lineWidth = 2.5; c.beginPath(); c.arc(gx, gy, R + 4, 0, 7); c.stroke(); }
      if (G.line) { const a = G.line[0], z = G.line[G.line.length - 1]; c.strokeStyle = `rgba(255,90,77,${.6 + .4 * Math.sin(now * 8)})`; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(BX + (a[0] + 1) * CELL, BY + (a[1] + 1) * CELL); c.lineTo(BX + (z[0] + 1) * CELL, BY + (z[1] + 1) * CELL); c.stroke(); }
      badge(BY - 62, G.nm[1], true, G.turn === 1 && G.state !== 'over', '흰 돌'); badge(BY + BS + 24, G.nm[0], false, G.turn === 0 && G.state !== 'over', '검은 돌');
    }
  });
  menu();
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.baduk = { mount, _t: { mkStones, stepA, movingA, planA, planO, winAt, N, BX, BY, BS } };
})();

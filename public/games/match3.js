/* 최씨네 젤리 맞추기 — 같은 젤리 셋을 나란히!
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, NC = 7, NR = 8, CS = 46, BX = (W - NC * CS) / 2, BY = 172, NT = 6, MOVES = 22;
const COL = [['#ff8787', '#e03131', '#a61e1e'], ['#74c0fc', '#1c7ed6', '#124e8c'], ['#8ce99a', '#2f9e44', '#1b6b2c'], ['#ffe066', '#f59f00', '#a86b00'], ['#d0bfff', '#7950f2', '#4c2fb0'], ['#ffa8c5', '#e64980', '#a0204f']];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

/* ---------- 판 논리 ---------- */
const rnd = () => Math.floor(Math.random() * NT);
function runs(g) { // 나란히 셋 이상인 줄 찾기
  const out = [];
  for (let r = 0; r < NR; r++) for (let c = 0; c < NC;) { const t = g[r][c] && g[r][c].t; let n = 1; while (c + n < NC && g[r][c + n] && t != null && g[r][c + n].t === t) n++; if (t != null && n >= 3) out.push({ h: 1, cells: Array.from({ length: n }, (_, i) => [r, c + i]) }); c += n; }
  for (let c = 0; c < NC; c++) for (let r = 0; r < NR;) { const t = g[r][c] && g[r][c].t; let n = 1; while (r + n < NR && g[r + n][c] && t != null && g[r + n][c].t === t) n++; if (t != null && n >= 3) out.push({ h: 0, cells: Array.from({ length: n }, (_, i) => [r + i, c]) }); r += n; }
  return out;
}
function fresh() { const g = []; for (let r = 0; r < NR; r++) { g.push([]); for (let c = 0; c < NC; c++) { let t; do t = rnd(); while ((c >= 2 && g[r][c - 1].t === t && g[r][c - 2].t === t) || (r >= 2 && g[r - 1][c].t === t && g[r - 2][c].t === t)); g[r].push({ t, sp: 0 }); } } return g; }
function findMove(g) { for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) for (const [dr, dc] of [[0, 1], [1, 0]]) { const r2 = r + dr, c2 = c + dc; if (r2 >= NR || c2 >= NC) continue; const a = g[r][c], b = g[r2][c2]; g[r][c] = b; g[r2][c2] = a; const ok = runs(g).length > 0; g[r][c] = a; g[r2][c2] = b; if (ok) return [r, c, r2, c2]; } return null; }

/* ---------- 젤리 그림 ---------- */
function paintGem(t) {
  const S = 3, n = CS, cv = document.createElement('canvas'); cv.width = cv.height = n * S; const g = cv.getContext('2d'); g.scale(S, S); g.translate(n / 2, n / 2); g.lineJoin = 'round'; const [c0, c1, c2] = COL[t], R = 18;
  const shape = () => { g.beginPath(); if (t === 0) g.arc(0, 0, R, 0, 7); else if (t === 1) window.ChoiMini.rr(g, -R + 1, -R + 1, 2 * R - 2, 2 * R - 2, 9); else if (t === 2) { g.moveTo(0, -R); g.quadraticCurveTo(4, -R, R, R - 6); g.quadraticCurveTo(R + 1, R - 1, R - 5, R - 1); g.lineTo(-R + 5, R - 1); g.quadraticCurveTo(-R - 1, R - 1, -R, R - 6); g.quadraticCurveTo(-4, -R, 0, -R); } else if (t === 3) { for (let i = 0; i < 10; i++) { const a = i * .6283 - 1.571, rr = i % 2 ? R * .58 : R + 1; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); } else if (t === 4) { for (let i = 0; i < 6; i++) { const a = i * 1.0472 - 1.571; g.lineTo(Math.cos(a) * (R + 1), Math.sin(a) * (R + 1)); } g.closePath(); } else { g.moveTo(0, R - 1); g.bezierCurveTo(-R * 1.5, 2, -R * .9, -R * 1.25, 0, -R * .45); g.bezierCurveTo(R * .9, -R * 1.25, R * 1.5, 2, 0, R - 1); } };
  g.save(); g.translate(0, 2.5); shape(); g.fillStyle = 'rgba(40,10,60,.3)'; g.fill(); g.restore();
  const gr = g.createLinearGradient(0, -R, 0, R); gr.addColorStop(0, c0); gr.addColorStop(1, c1); shape(); g.fillStyle = gr; g.fill(); g.lineWidth = 2.2; g.strokeStyle = c2; g.stroke();
  g.save(); shape(); g.clip(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(-4, -R * .62, R * .7, R * .34, -.25, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(-R - 2, R * .5, 2 * R + 4, R); g.restore();
  const ey = t === 2 ? 4 : t === 5 ? -1 : 1; g.fillStyle = '#2a1030'; g.beginPath(); g.arc(-5.5, ey, 2.3, 0, 7); g.arc(5.5, ey, 2.3, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-4.8, ey - .9, .9, 0, 7); g.arc(6.2, ey - .9, .9, 0, 7); g.fill(); g.strokeStyle = '#2a1030'; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.arc(0, ey + 2.5, 3.4, .3, 2.84); g.stroke();
  return cv;
}

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('match3');
  const k = M.make(el, api, { cls: 'm3', W, H, bg: '#5f2a8a', on(a) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); } });
  const c = k.c, SP = Array.from({ length: NT }, (_, t) => paintGem(t)); let G = null, bg = null, sel = null, down = null;
  const px = col => BX + col * CS + CS / 2, py = row => BY + row * CS + CS / 2;

  function paintBg() { bg = document.createElement('canvas'); bg.width = W * 2; bg.height = H * 2; const g = bg.getContext('2d'); g.scale(2, 2);
    const b = g.createLinearGradient(0, 0, W, H); b.addColorStop(0, '#ff8fb8'); b.addColorStop(.5, '#b06ee8'); b.addColorStop(1, '#5f3dc4'); g.fillStyle = b; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(255,255,255,${.05 + (i % 4) * .035})`; g.beginPath(); g.arc((i * 89) % W, (i * 151) % H, 10 + (i * 13) % 34, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(50,15,90,.3)'; M.rr(g, BX - 6, BY - 2, NC * CS + 12, NR * CS + 12, 20); g.fill(); g.fillStyle = 'rgba(60,20,110,.55)'; M.rr(g, BX - 8, BY - 8, NC * CS + 16, NR * CS + 16, 20); g.fill(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2.5; g.stroke();
    for (let r = 0; r < NR; r++) for (let q = 0; q < NC; q++) { g.fillStyle = (r + q) % 2 ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.13)'; M.rr(g, BX + q * CS + 1.5, BY + r * CS + 1.5, CS - 3, CS - 3, 9); g.fill(); } }
  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>최씨네 젤리 맞추기</h3><p>젤리를 옆 칸과 바꿔서 같은 젤리 셋을 나란히!</p><div class="how">· 젤리를 누른 채 옆으로 밀면 자리가 바뀌어요.<br>· <b>넷</b>을 맞추면 한 줄을 지우는 줄무늬 젤리, <b>다섯</b>이나 ㄱ자로 맞추면 펑 터지는 반짝 젤리가 생겨요.<br>· ${MOVES}번 안에 목표 점수를 넘으면 다음 단계로 가요.</div><button class="go" data-a="start">시작하기</button><p>최고 ${k.fmt(d.best || 0)}점 · 가장 멀리 ${d.lv || 1}단계</p>`); }
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); if (!bg) paintBg(); G = { lv: 0, score: 0, lvScore: 0, moves: MOVES, state: 'idle', combo: 0, idle: 0, hint: null, fx: [], pops: [], over: false, dying: [], t: 0 }; board(); k.card(null); k.play(true); k.msg('1단계', `목표 ${k.fmt(target())}점`, 1300); }
  const target = () => 1500 + G.lv * 600;
  function board() { G.g = fresh(); while (!findMove(G.g)) G.g = fresh(); for (let r = 0; r < NR; r++) for (let q = 0; q < NC; q++) { const m = G.g[r][q]; m.x = px(q); m.y = py(r) - 420 - (NR - r) * 22; m.vy = 0; } G.state = 'fall'; }
  function settled() { let ok = true; for (let r = 0; r < NR; r++) for (let q = 0; q < NC; q++) { const m = G.g[r][q]; if (m && (Math.abs(m.x - px(q)) > .5 || Math.abs(m.y - py(r)) > .5)) ok = false; } return ok; }
  function trySwap(r, q, r2, q2) { if (G.state !== 'idle' || r2 < 0 || q2 < 0 || r2 >= NR || q2 >= NC) return; const a = G.g[r][q], b = G.g[r2][q2]; G.g[r][q] = b; G.g[r2][q2] = a; G.sw = [r, q, r2, q2]; G.state = 'swap'; G.hint = null; G.idle = 0; sel = null; k.blip('sine', 500, 700, .06, .06); }
  function resolve() { // 맞은 줄을 지우고 특별 젤리 만들기
    const rs = runs(G.g); if (!rs.length) return false; G.combo++; const kill = new Set(), make = [], key = (r, q) => r * NC + q, cnt = {};
    rs.forEach(run => run.cells.forEach(([r, q]) => { cnt[key(r, q)] = (cnt[key(r, q)] || 0) + 1; }));
    rs.forEach(run => { run.cells.forEach(([r, q]) => kill.add(key(r, q))); const cross = run.cells.find(([r, q]) => cnt[key(r, q)] > 1), n = run.cells.length; let at = null, sp = 0; if (cross) { at = cross; sp = 3; } else if (n >= 5) { at = run.cells[2]; sp = 3; } else if (n === 4) { at = run.cells[1]; sp = run.h ? 1 : 2; }
      if (sp) { if (G.sw) { const m = run.cells.find(([r, q]) => (r === G.sw[0] && q === G.sw[1]) || (r === G.sw[2] && q === G.sw[3])); if (m && !cross) at = m; } if (!make.some(x => x.at[0] === at[0] && x.at[1] === at[1])) make.push({ at, sp, t: G.g[at[0]][at[1]].t }); } });
    // 특별 젤리가 지워지면 연달아 터진다
    const q0 = [...kill]; const done = new Set(); while (q0.length) { const id = q0.pop(); if (done.has(id)) continue; done.add(id); const r = Math.floor(id / NC), q = id % NC, m = G.g[r][q]; if (!m || !m.sp) continue; const add = []; if (m.sp === 1) for (let i = 0; i < NC; i++) add.push(key(r, i)); else if (m.sp === 2) for (let i = 0; i < NR; i++) add.push(key(i, q)); else for (let dr = -1; dr <= 1; dr++) for (let dq = -1; dq <= 1; dq++) { const rr = r + dr, qq = q + dq; if (rr >= 0 && qq >= 0 && rr < NR && qq < NC) add.push(key(rr, qq)); }
      G.fx.push({ sp: m.sp, x: px(q), y: py(r), t: 0 }); k.noise(.25, .22, m.sp === 3 ? 300 : 1400, 0, .7); add.forEach(a => { if (!kill.has(a)) { kill.add(a); q0.push(a); } }); }
    let n = 0; kill.forEach(id => { const r = Math.floor(id / NC), q = id % NC, m = G.g[r][q]; if (!m) return; n++; m.die = 0; G.dying.push(m); G.g[r][q] = null; for (let i = 0; i < 5; i++) { const a = Math.random() * 6.28, s = 40 + Math.random() * 130; G.pops.push({ x: m.x, y: m.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, col: COL[m.t][0] }); } });
    make.forEach(x => { const [r, q] = x.at; G.g[r][q] = { t: x.t, sp: x.sp, x: px(q), y: py(r), vy: 0, born: 0 }; });
    const gain = n * 30 * Math.min(6, G.combo); G.score += gain; G.lvScore += gain; const mid = [...kill][0]; G.fx.push({ txt: '+' + gain, x: px(mid % NC), y: py(Math.floor(mid / NC)), t: 0, big: G.combo > 1 });
    k.blip('triangle', 440 + G.combo * 90, 880 + G.combo * 90, .12, .09); if (G.combo === 3) k.msg('멋져요!', '', 700); else if (G.combo === 5) k.msg('대단해요!', '', 800); G.sw = null; G.state = 'clear'; G.t = 0; return true; }
  function drop() { for (let q = 0; q < NC; q++) { let w = NR - 1; for (let r = NR - 1; r >= 0; r--) { const m = G.g[r][q]; if (m) { if (w !== r) { G.g[w][q] = m; G.g[r][q] = null; } w--; } } for (let r = w, i = 0; r >= 0; r--, i++) G.g[r][q] = { t: rnd(), sp: 0, x: px(q), y: BY - CS / 2 - i * CS - 6, vy: 0 }; } G.state = 'fall'; }
  function afterSettle() { if (resolve()) return; G.combo = 0; G.state = 'idle'; G.idle = 0;
    if (G.lvScore >= target()) { const bonus = G.moves * 60; G.score += bonus; k.tune([523, 659, 784, 1047, 1319], .09, 'square', .08); k.msg('단계 성공!', bonus ? `남은 횟수 보너스 +${bonus}` : '', 1500); G.state = 'wait'; k.later(() => { if (!G || G.over) return; G.lv++; G.lvScore = 0; G.moves = MOVES; board(); k.msg(`${G.lv + 1}단계`, `목표 ${k.fmt(target())}점`, 1300); }, 1600); return; }
    if (G.moves <= 0) return over(); if (!findMove(G.g)) { k.msg('섞어요!', '바꿀 곳이 없어서 다시 섞어요', 1100); board(); } }
  function over() { G.over = true; G.state = 'over'; const d = data(), pts = G.score; api.save('match3', { best: Math.max(d.best || 0, pts), lv: Math.max(d.lv || 1, G.lv + 1) }); const best = api.result('match3', pts); k.tune([392, 330, 262], .16, 'sine'); k.msg('횟수를 다 썼어요', '', 1200);
    k.later(() => { k.play(false); k.result(pts >= (d.best || 0) && pts > 0 ? '새 기록이에요!' : '끝났어요!', `${G.lv + 1}단계까지 갔어요.`, [[k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수'], [(G.lv + 1) + '단계', '도착한 단계'], [k.fmt(target() - G.lvScore), '목표까지 남은 점수']]); }, 1400); }

  const cellAt = p => { const q = Math.floor((p.x - BX) / CS), r = Math.floor((p.y - BY) / CS); return r >= 0 && q >= 0 && r < NR && q < NC ? [r, q] : null; };
  k.cv.addEventListener('pointerdown', e => { if (!G || G.state !== 'idle' || k.paused) return; k.audio(); const p = k.pt(e), cl = cellAt(p); if (!cl) { sel = null; return; }
    if (sel && Math.abs(sel[0] - cl[0]) + Math.abs(sel[1] - cl[1]) === 1) { trySwap(sel[0], sel[1], cl[0], cl[1]); return; } sel = cl; down = { id: e.pointerId, x: p.x, y: p.y, cl }; try { k.cv.setPointerCapture(e.pointerId); } catch (x) {} k.blip('square', 700, 700, .03, .03); });
  k.cv.addEventListener('pointermove', e => { if (!down || e.pointerId !== down.id || !G) return; const p = k.pt(e), dx = p.x - down.x, dy = p.y - down.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return; const [r, q] = down.cl; down = null; if (Math.abs(dx) > Math.abs(dy)) trySwap(r, q, r, q + (dx > 0 ? 1 : -1)); else trySwap(r, q, r + (dy > 0 ? 1 : -1), q); });
  const up = e => { if (down && e.pointerId === down.id) down = null; }; k.cv.addEventListener('pointerup', up); k.cv.addEventListener('pointercancel', up);

  function gem(m, now, extra) { const s = (m.die != null ? Math.max(0, 1 - m.die / .2) : 1) * (m.born != null && m.born < 1 ? .4 + .6 * m.born : 1) * (extra || 1), n = CS * s; c.drawImage(SP[m.t], m.x - n / 2, m.y - n / 2, n, n);
    if (m.sp && m.die == null) { c.save(); c.translate(m.x, m.y); if (m.sp === 3) { c.strokeStyle = `rgba(255,255,255,${.7 + .3 * Math.sin(now * 8)})`; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, 20 + Math.sin(now * 6) * 1.5, 0, 7); c.stroke(); for (let i = 0; i < 4; i++) { const a = now * 2 + i * 1.571; c.fillStyle = '#fff'; c.beginPath(); c.arc(Math.cos(a) * 20, Math.sin(a) * 20, 2.4, 0, 7); c.fill(); } } else { if (m.sp === 2) c.rotate(1.571); c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = -1; i <= 1; i++) c.fillRect(-13, i * 7 - 1.4 + 9 * 0, 26, 2.8); c.beginPath(); c.moveTo(-21, 0); c.lineTo(-15, -5); c.lineTo(-15, 5); c.moveTo(21, 0); c.lineTo(15, -5); c.lineTo(15, 5); c.fill(); } c.restore(); } }

  k.loop((dt, now) => {
    if (!bg) paintBg(); c.drawImage(bg, 0, 0, W, H);
    if (!G) { for (let i = 0; i < NT; i++) { const x = 70 + (i % 3) * 110, y = 330 + Math.floor(i / 3) * 110 + Math.sin(now * 2 + i) * 6, n = CS * 1.5; c.drawImage(SP[i], x - n / 2, y - n / 2, n, n); } return; }
    if (dt) {
      let fallMoving = false;
      for (let r = 0; r < NR; r++) for (let q = 0; q < NC; q++) { const m = G.g[r][q]; if (!m) continue; if (m.born != null && m.born < 1) m.born = Math.min(1, m.born + dt * 6); const tx = px(q), ty = py(r); m.x += (tx - m.x) * Math.min(1, dt * 18); if (Math.abs(tx - m.x) < .5) m.x = tx; if (G.state === 'fall') { if (m.y < ty) { m.vy = (m.vy || 0) + 2600 * dt; m.y += m.vy * dt; if (m.y >= ty) { m.y = ty; if (m.vy > 300) m.land = .12; m.vy = 0; } else fallMoving = true; } } else { m.y += (ty - m.y) * Math.min(1, dt * 18); if (Math.abs(ty - m.y) < .5) m.y = ty; } if (m.land > 0) m.land -= dt; }
      G.dying.forEach(m => m.die += dt); G.dying = G.dying.filter(m => m.die < .2);
      if (G.state === 'swap' && settled()) { if (!resolve()) { const [r, q, r2, q2] = G.sw; const a = G.g[r][q]; G.g[r][q] = G.g[r2][q2]; G.g[r2][q2] = a; G.sw = null; G.state = 'back'; k.blip('sawtooth', 220, 160, .1, .06); } else G.moves--; }
      else if (G.state === 'back' && settled()) G.state = 'idle';
      else if (G.state === 'clear') { G.t += dt; if (G.t > .22) drop(); }
      else if (G.state === 'fall' && !fallMoving && settled()) afterSettle();
      else if (G.state === 'idle') { G.idle += dt; if (G.idle > 6 && !G.hint) G.hint = findMove(G.g); }
    }
    for (let r = 0; r < NR; r++) for (let q = 0; q < NC; q++) { const m = G.g[r][q]; if (!m || m.y < BY - CS) continue; const isSel = sel && sel[0] === r && sel[1] === q && G.state === 'idle', isHint = G.hint && ((G.hint[0] === r && G.hint[1] === q) || (G.hint[2] === r && G.hint[3] === q)); if (isSel) { c.fillStyle = 'rgba(255,255,255,.35)'; M.rr(c, BX + q * CS + 1.5, BY + r * CS + 1.5, CS - 3, CS - 3, 9); c.fill(); } gem(m, now, isSel ? 1.12 : isHint ? 1 + .1 * Math.sin(now * 8) : m.land > 0 ? 1 - m.land * .6 : 1); }
    G.dying.forEach(m => gem(m, now));
    for (let i = G.pops.length - 1; i >= 0; i--) { const f = G.pops[i]; f.t += dt; if (f.t > .45) { G.pops.splice(i, 1); continue; } f.x += f.vx * dt; f.y += f.vy * dt; c.globalAlpha = 1 - f.t / .45; c.fillStyle = f.col; c.beginPath(); c.arc(f.x, f.y, 3.5 * (1 - f.t / .45) + 1, 0, 7); c.fill(); c.globalAlpha = 1; }
    for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; const life = f.txt ? .8 : .35; if (f.t > life) { G.fx.splice(i, 1); continue; } const al = 1 - f.t / life; if (f.txt) { c.globalAlpha = Math.min(1, al * 2.5); M.text(c, k, f.txt, clamp(f.x, 40, W - 40), f.y - f.t * 40, f.big ? 24 : 18, f.big ? '#ffd43b' : '#fff', 'center', '#4c1d95'); c.globalAlpha = 1; } else { c.fillStyle = `rgba(255,255,255,${al * .8})`; if (f.sp === 1) c.fillRect(BX, f.y - 10 * al, NC * CS, 20 * al); else if (f.sp === 2) c.fillRect(f.x - 10 * al, BY, 20 * al, NR * CS); else { c.beginPath(); c.arc(f.x, f.y, CS * 1.5 * (1 - al * .5), 0, 7); c.fill(); } } }
    // 알림판
    c.fillStyle = 'rgba(50,15,90,.6)'; M.rr(c, 8, 8, 292, 50, 16); c.fill(); M.text(c, k, `${G.lv + 1}단계`, 22, 22, 13, '#e5dbff', 'left'); M.text(c, k, k.fmt(G.score), 22, 42, 20, '#fff', 'left'); M.text(c, k, '남은 횟수', 286, 22, 12, '#e5dbff', 'right'); M.text(c, k, String(G.moves), 286, 42, 22, G.moves <= 5 ? '#ffa8a8' : '#ffd43b', 'right');
    const pr = clamp(G.lvScore / target(), 0, 1); c.fillStyle = 'rgba(50,15,90,.6)'; M.rr(c, 20, 84, 320, 26, 13); c.fill(); if (pr > 0) { const pg = c.createLinearGradient(20, 0, 340, 0); pg.addColorStop(0, '#ffd43b'); pg.addColorStop(1, '#ff922b'); c.fillStyle = pg; M.rr(c, 23, 87, Math.max(20, 314 * pr), 20, 10); c.fill(); } M.text(c, k, `목표 ${k.fmt(G.lvScore)} / ${k.fmt(target())}`, 180, 98, 13, '#fff', 'center', 'rgba(50,15,90,.9)');
    c.fillStyle = '#ffd43b'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .6283 - 1.571, rr = i % 2 ? 6 : 13; c.lineTo(340 + Math.cos(a) * rr, 97 + Math.sin(a) * rr); } c.closePath(); c.fill(); c.strokeStyle = '#a86b00'; c.lineWidth = 1.5; c.stroke();
    if (G.state === 'idle' && G.score === 0 && G.moves === MOVES) M.text(c, k, '젤리를 누른 채 옆으로 밀어요', W / 2, 580, 15, '#fff', 'center', 'rgba(50,15,90,.9)');
  });
  menu();
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.match3 = { mount, _t: { runs, fresh, findMove } };
})();

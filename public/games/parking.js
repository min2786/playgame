/* 최씨네 주차장 탈출 — 길을 막은 차들을 밀어서 빨간 차를 밖으로
   mount(el, api) -> { pause, onMute, destroy }   차: { x, y, len, h(가로?) }, 0번이 빨간 차 */
(function () {
'use strict';
const W = 360, H = 640, N = 6, CS = 52, BX = 24, BY = 150, ROW = 2, ROUNDS = 3;
const SIZE = [{ n: '쉬움', s: '몇 번만 밀면 돼요', lo: 3, hi: 6 }, { n: '보통', s: '조금 생각해요', lo: 7, hi: 11 }, { n: '어려움', s: '꼼꼼히 생각해요', lo: 11, hi: 30 }];
const COL = ['#e03131', '#1c7ed6', '#2f9e44', '#f08c00', '#7950f2', '#0c8599', '#d6336c', '#5c940d', '#e8590c', '#3b5bdb', '#868e96', '#099268'];

const grid = cars => { const g = new Int8Array(N * N).fill(-1); cars.forEach((v, i) => { for (let q = 0; q < v.len; q++) g[(v.y + (v.h ? 0 : q)) * N + v.x + (v.h ? q : 0)] = i; }); return g; };
const key = cars => cars.map(v => v.h ? v.x : v.y).join('');
function range(cars, i, g) { const v = cars[i]; let lo = v.h ? v.x : v.y, hi = lo; g = g || grid(cars);
  if (v.h) { while (lo > 0 && g[v.y * N + lo - 1] < 0) lo--; while (hi + v.len < N && g[v.y * N + hi + v.len] < 0) hi++; } else { while (lo > 0 && g[(lo - 1) * N + v.x] < 0) lo--; while (hi + v.len < N && g[(hi + v.len) * N + v.x] < 0) hi++; } return [lo, hi]; }
// 가장 적게 미는 방법을 찾는다 → [[차 번호, 새 위치], ...] 또는 null
function solve(cars, cap) { const n = cars.length, HZ = cars.map(v => v.h), L = cars.map(v => v.len), F = cars.map(v => v.h ? v.y : v.x), start = cars.map(v => v.h ? v.x : v.y), seen = new Map([[start.join(''), null]]), q = [start], g = new Int8Array(N * N);
  for (let h = 0; h < q.length && h < (cap || 60000); h++) { const cur = q[h], ck = cur.join(''); if (cur[0] + L[0] === N) { const out = []; let kk = ck; for (let p = seen.get(kk); p; p = seen.get(kk)) { out.push(p.mv); kk = p.from; } return out.reverse(); }
    g.fill(-1); for (let i = 0; i < n; i++) for (let w = 0; w < L[i]; w++) g[HZ[i] ? F[i] * N + cur[i] + w : (cur[i] + w) * N + F[i]] = i;
    const push = (i, p) => { const nx = cur.slice(); nx[i] = p; const nk = nx.join(''); if (!seen.has(nk)) { seen.set(nk, { from: ck, mv: [i, p] }); q.push(nx); } };
    for (let i = 0; i < n; i++) { for (let p = cur[i] - 1; p >= 0; p--) { if (g[HZ[i] ? F[i] * N + p : p * N + F[i]] >= 0) break; push(i, p); } for (let p = cur[i] + 1; p + L[i] <= N; p++) { const e = p + L[i] - 1; if (g[HZ[i] ? F[i] * N + e : e * N + F[i]] >= 0) break; push(i, p); } } }
  return null; }
function gen(dif, rnd, budget) { const z = SIZE[dif], t0 = Date.now(); let best = null, bestLen = -1;
  for (let tries = 0; tries < 4000 && Date.now() - t0 < (budget || 600); tries++) { const cars = [{ x: Math.floor(rnd() * 2), y: ROW, len: 2, h: true }], g = new Int8Array(N * N).fill(-1); g[ROW * N + cars[0].x] = g[ROW * N + cars[0].x + 1] = 0; const want = 7 + dif * 2 + Math.floor(rnd() * 3);
    for (let a = 0; a < 80 && cars.length < want; a++) { const h = rnd() < .5, len = rnd() < .28 ? 3 : 2, x = Math.floor(rnd() * (h ? N - len + 1 : N)), y = Math.floor(rnd() * (h ? N : N - len + 1)); if (h && y === ROW) continue; let ok = true; for (let q = 0; q < len; q++) if (g[(y + (h ? 0 : q)) * N + x + (h ? q : 0)] >= 0) ok = false; if (!ok) continue; for (let q = 0; q < len; q++) g[(y + (h ? 0 : q)) * N + x + (h ? q : 0)] = cars.length; cars.push({ x, y, len, h }); }
    const sol = solve(cars, 20000); if (!sol) continue; const n = sol.length; if (n >= z.lo && n <= z.hi) return { cars, min: n }; if (n < z.lo && n > bestLen) { best = cars; bestLen = n; } }
  return best ? { cars: best, min: bestLen } : { cars: [{ x: 0, y: ROW, len: 2, h: true }, { x: 3, y: 1, len: 3, h: false }, { x: 2, y: 4, len: 2, h: true }], min: 2 }; }

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('parking');
  if (!document.getElementById('pkCss')) { const st = document.createElement('style'); st.id = 'pkCss'; st.textContent = '.pk .mk-ctl{justify-content:center}'; document.head.appendChild(st); }
  let size = M.clamp(data().size || 0, 0, 2), G = null, drag = null;
  const k = M.make(el, api, { cls: 'pk', W, H, bg: '#2b2f36', ctlH: 62, ctl: '<button class="mk-btn" data-a="hint" data-k="hint" style="flex:1;max-width:150px;font-size:15px">힌트</button><button class="mk-btn" data-a="reset" style="flex:1;max-width:150px;font-size:15px">처음부터</button>',
    on(a, t) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); else if (a === 'opt') { size = +t.dataset.v; api.save('parking', { size }); } else if (a === 'hint') hint(); else if (a === 'reset' && G && !G.done) { G.cars = G.first.map(v => ({ ...v, px: v.x, py: v.y })); G.hintMv = null; k.blip('sine', 400, 200, .12, .06); } } });
  const c = k.c;

  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>최씨네 주차장 탈출</h3><p>빨간 차가 나갈 수 있게 길을 터 줘요!</p><div class="lab">어려운 정도</div>${k.opts('size', SIZE.map((x, i) => [i, x.n, x.s]), size)}<div class="how">· 차를 <b>손가락으로 밀어요</b>. 차는 앞뒤로만 움직여요.<br>· 길을 막은 차들을 비켜서 <b>빨간 차</b>를 오른쪽 문으로 보내요.<br>· 막히면 <b>힌트</b>를 눌러요. 문제마다 3번!<br>· 한 판에 ${ROUNDS}문제, 시간 제한은 없어요.</div><button class="go" data-a="start">시작하기</button><p>최고 ${k.fmt(d.best || 0)}점 · 탈출 ${d.done || 0}번</p>`); }
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); G = { round: 0, score: 0, total: 0, over: false }; build(); k.card(null); k.play(true); k.msg('출발!', '빨간 차를 문으로 보내요', 1200); }
  function build() { const p = gen(size, Math.random), hues = COL.slice(1).sort(() => Math.random() - .5); Object.assign(G, { cars: p.cars.map((v, i) => ({ ...v, px: v.x, py: v.y, col: i ? hues[(i - 1) % hues.length] : COL[0] })), min: p.min, moves: 0, done: false, hints: 3, hintMv: null, out: 0, t: 0 }); G.first = G.cars.map(v => ({ ...v })); const hb = k.K('hint'); if (hb) { hb.disabled = false; hb.textContent = '힌트 (3번)'; } }
  function hint() { if (!G || G.done || G.hints <= 0 || drag) return; const sol = solve(G.cars.map(v => ({ x: v.x, y: v.y, len: v.len, h: v.h }))); if (!sol || !sol.length) return; G.hints--; G.hintMv = { i: sol[0][0], to: sol[0][1], t: 0 }; k.tune([660, 880], .07, 'sine', .08); const hb = k.K('hint'); if (hb) { hb.textContent = G.hints ? `힌트 (${G.hints}번)` : '힌트 (다 썼어요)'; hb.disabled = !G.hints; } }
  function win() { G.done = true; G.out = .001; const bonus = 100 + size * 60 + Math.max(0, G.min * 2 + 8 - G.moves) * 6 + G.hints * 10; G.score += bonus; G.total += G.moves; G.round++; k.tune([523, 659, 784, 1047], .1, 'triangle', .1); k.blip('sawtooth', 120, 260, .6, .05); k.msg('빠져나왔어요!', `+${bonus}점`, 1300);
    k.later(() => { if (G.round >= ROUNDS) return over(); build(); k.msg(`문제 ${G.round + 1}`, `${ROUNDS}개 중 ${G.round + 1}번째`, 1000); }, 1700); }
  function over() { G.over = true; const d = data(), pts = G.score, prev = d.best || 0; api.save('parking', { best: Math.max(prev, pts), done: (d.done || 0) + ROUNDS }); const best = api.result('parking', pts);
    k.play(false); k.result(pts > prev ? '새 기록이에요!' : '모두 탈출했어요!', `${SIZE[size].n} 문제 ${ROUNDS}개를 다 풀었어요.`, [[k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수'], [`${G.total}번`, '민 횟수'], [`${ROUNDS}개`, '푼 문제']]); }

  k.cv.addEventListener('pointerdown', e => { k.audio(); if (!G || G.done || G.over || k.paused) return; const p = k.pt(e), gx = Math.floor((p.x - BX) / CS), gy = Math.floor((p.y - BY) / CS); if (gx < 0 || gy < 0 || gx >= N || gy >= N) return; const i = grid(G.cars)[gy * N + gx]; if (i < 0) return; const v = G.cars[i], [lo, hi] = range(G.cars, i);
    drag = { id: e.pointerId, i, lo, hi, off: (v.h ? p.x : p.y) - (v.h ? v.x : v.y) * CS, from: v.h ? v.x : v.y }; try { k.cv.setPointerCapture(e.pointerId); } catch (x) {} G.hintMv = null; });
  k.cv.addEventListener('pointermove', e => { if (!drag || drag.id !== e.pointerId || !G) return; const p = k.pt(e), v = G.cars[drag.i], pos = M.clamp(((v.h ? p.x : p.y) - drag.off) / CS, drag.lo, drag.hi); if (v.h) v.px = pos; else v.py = pos; });
  const up = e => { if (!drag || drag.id !== e.pointerId) return; const v = G.cars[drag.i], to = Math.round(v.h ? v.px : v.py); if (v.h) v.x = to; else v.y = to; if (to !== drag.from) { G.moves++; k.blip('square', 200, 160, .05, .06); k.noise(.05, .08, 700); } drag = null; if (G.cars[0].x + G.cars[0].len === N && !G.done) win(); };
  k.cv.addEventListener('pointerup', up); k.cv.addEventListener('pointercancel', up);

  function car(v, i, now) { const x = BX + v.px * CS + 4, y = BY + v.py * CS + 4, w = (v.h ? v.len : 1) * CS - 8, h = (v.h ? 1 : v.len) * CS - 8; c.fillStyle = 'rgba(0,0,0,.3)'; M.rr(c, x + 2, y + 4, w, h, 12); c.fill();
    const g = v.h ? c.createLinearGradient(0, y, 0, y + h) : c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, v.col); g.addColorStop(.5, v.col); g.addColorStop(1, 'rgba(0,0,0,.25)'); c.fillStyle = v.col; M.rr(c, x, y, w, h, 12); c.fill(); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.22)'; if (v.h) M.rr(c, x + 6, y + 4, w - 12, 5, 3); else M.rr(c, x + 4, y + 6, 5, h - 12, 3); c.fill();
    // 창문 (앞쪽은 오른쪽/아래쪽)
    c.fillStyle = 'rgba(200,235,255,.9)'; const L = v.h ? w : h, wa = L * (v.len === 3 ? .3 : .26), wb = L * .62; if (v.h) { M.rr(c, x + wb, y + 7, L * .16, h - 14, 5); c.fill(); M.rr(c, x + wa - L * .12, y + 7, L * .1, h - 14, 4); c.fill(); } else { M.rr(c, x + 7, y + wb, w - 14, L * .16, 5); c.fill(); M.rr(c, x + 7, y + wa - L * .12, w - 14, L * .1, 4); c.fill(); }
    c.fillStyle = '#fff3bf'; if (v.h) { c.fillRect(x + w - 5, y + 6, 3, 7); c.fillRect(x + w - 5, y + h - 13, 3, 7); } else { c.fillRect(x + 6, y + h - 5, 7, 3); c.fillRect(x + w - 13, y + h - 5, 7, 3); }
    if (!i) { c.fillStyle = '#fff'; c.beginPath(); const sx = x + w * .4, sy = y + h / 2; for (let q = 0; q < 10; q++) { const a = q * .6283 - 1.571, r = q % 2 ? 3.4 : 8; c.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); } c.fill(); } }

  k.loop((dt, now) => {
    c.fillStyle = '#3a3f47'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,.03)'; for (let i = 0; i < 60; i++) c.fillRect((i * 73) % W, (i * 149) % H, 3, 3);
    if (!G) return; if (dt && !G.done && !G.over) G.t += dt;
    const bs = N * CS; c.fillStyle = '#1e2126'; M.rr(c, BX - 12, BY - 12, bs + 24, bs + 24, 16); c.fill(); c.fillStyle = '#565d68'; M.rr(c, BX - 4, BY - 4, bs + 8, bs + 8, 10); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 2; c.setLineDash([6, 8]); for (let i = 1; i < N; i++) { c.beginPath(); c.moveTo(BX + i * CS, BY); c.lineTo(BX + i * CS, BY + bs); c.moveTo(BX, BY + i * CS); c.lineTo(BX + bs, BY + i * CS); c.stroke(); } c.setLineDash([]);
    // 나가는 문
    const ey = BY + ROW * CS; c.fillStyle = '#565d68'; c.fillRect(BX + bs, ey + 2, 16, CS - 4); c.fillStyle = '#ffd43b'; for (let i = 0; i < 3; i++) { const ax = BX + bs - 34 + i * 14 + (now * 20 % 14); c.globalAlpha = .35 + i * .2; c.beginPath(); c.moveTo(ax, ey + CS / 2 - 8); c.lineTo(ax + 9, ey + CS / 2); c.lineTo(ax, ey + CS / 2 + 8); c.fill(); } c.globalAlpha = 1; c.fillStyle = '#ffd43b'; c.fillRect(BX + bs + 2, ey - 14, 12, 10); c.fillRect(BX + bs + 2, ey + CS + 4, 12, 10);
    for (let i = 0; i < G.cars.length; i++) { const v = G.cars[i]; if (!drag || drag.i !== i) { v.px += (v.x - v.px) * Math.min(1, dt * 22); v.py += (v.y - v.py) * Math.min(1, dt * 22); } if (!i && G.out > 0) { G.out += dt * 3.2; v.px = v.x + G.out * G.out; } }
    c.save(); c.beginPath(); c.rect(BX - 4, BY - 4, bs + 60, bs + 8); c.clip(); for (let i = G.cars.length - 1; i >= 0; i--) car(G.cars[i], i, now); c.restore();
    if (G.hintMv) { const hm = G.hintMv, v = G.cars[hm.i]; hm.t += dt; const cur = v.h ? v.x : v.y, dir = Math.sign(hm.to - cur), cx = BX + (v.x + (v.h ? v.len / 2 : .5)) * CS, cy = BY + (v.y + (v.h ? .5 : v.len / 2)) * CS, o = (hm.t * 40) % 16; c.save(); c.translate(cx + (v.h ? dir * o : 0), cy + (v.h ? 0 : dir * o)); c.rotate(v.h ? (dir > 0 ? 0 : Math.PI) : (dir > 0 ? Math.PI / 2 : -Math.PI / 2)); c.fillStyle = '#fff'; c.strokeStyle = '#0b0e14'; c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-14, -6); c.lineTo(2, -6); c.lineTo(2, -14); c.lineTo(18, 0); c.lineTo(2, 14); c.lineTo(2, 6); c.lineTo(-14, 6); c.closePath(); c.fill(); c.stroke(); c.restore(); if (cur === hm.to || hm.t > 6) G.hintMv = null; }
    c.fillStyle = 'rgba(8,10,14,.86)'; M.rr(c, 8, 8, 292, 44, 14); c.fill(); M.text(c, k, k.fmt(G.score), 22, 31, 22, '#ffd43b', 'left'); M.text(c, k, `문제 ${Math.min(ROUNDS, G.round + (G.done ? 0 : 1))}/${ROUNDS}`, 160, 31, 15, '#ced4da'); M.text(c, k, `${G.moves}번`, 268, 31, 15, '#fff');
    M.text(c, k, `가장 빠른 길은 ${G.min}번이에요`, 180, 96, 15, 'rgba(255,255,255,.7)'); M.text(c, k, '차를 앞뒤로 밀어요', 180, BY + bs + 44, 14, 'rgba(255,255,255,.55)');
  });
  menu(); window.ChoiGames.parking._t.cur = () => G;
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.parking = { mount, _t: { gen, solve, grid, range } };
})();

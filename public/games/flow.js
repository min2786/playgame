/* 최씨네 점 잇기 — 같은 색 점끼리 선으로 이어요. 선끼리 겹치면 안 돼요
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, AX = 14, AY = 120, AW = 332, ROUNDS = 3;
const SIZE = [{ n: '쉬움', s: '5칸', g: 5 }, { n: '보통', s: '6칸', g: 6 }, { n: '어려움', s: '7칸', g: 7 }];
const COL = ['#ff6b6b', '#4dabf7', '#ffd43b', '#51cf66', '#cc5de8', '#ff922b', '#22b8cf', '#f783ac'];

// 판을 꽉 채우는 길들을 만든다: 줄마다 한 길로 시작해 끝 칸을 이웃 길에 넘겨주며 섞는다
function gen(n, rnd) { const adj = (a, b) => Math.abs(a % n - b % n) + Math.abs(Math.floor(a / n) - Math.floor(b / n)) === 1;
  for (let tries = 0; tries < 40; tries++) { const paths = []; for (let r = 0; r < n; r++) { const p = []; for (let q = 0; q < n; q++) p.push(r * n + (r % 2 ? n - 1 - q : q)); paths.push(p); }
    const owner = new Int16Array(n * n); paths.forEach((p, i) => p.forEach(cell => { owner[cell] = i; }));
    for (let it = 0; it < n * n * 30; it++) { const i = Math.floor(rnd() * paths.length), p = paths[i], head = rnd() < .5, end = head ? p[0] : p[p.length - 1], x = end % n, y = Math.floor(end / n), nb = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(rnd() * 4)], nx = x + nb[0], ny = y + nb[1];
      if (nx < 0 || ny < 0 || nx >= n || ny >= n) continue; const cell = ny * n + nx, j = owner[cell]; if (j === i) continue; const o = paths[j]; if (o.length <= 3) continue; const oh = o[0] === cell, ot = o[o.length - 1] === cell; if (!oh && !ot) continue;
      // 받은 칸이 내 길의 다른 칸과 붙으면 지름길이 생기므로 건너뛴다
      let touch = 0; for (const q of p) if (adj(q, cell)) touch++; if (touch > 1) continue;
      if (oh) o.shift(); else o.pop(); if (head) p.unshift(cell); else p.push(cell); owner[cell] = i; }
    if (paths.every(p => p.length >= 3) && paths.filter(p => { const a = p[0], b = p[p.length - 1]; return adj(a, b); }).length === 0) return paths; }
  const paths = []; for (let r = 0; r < n; r++) { const p = []; for (let q = 0; q < n; q++) p.push(r * n + q); paths.push(p); } return paths; }

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('flow');
  if (!document.getElementById('fwCss')) { const st = document.createElement('style'); st.id = 'fwCss'; st.textContent = '.fw .mk-ctl{justify-content:center}'; document.head.appendChild(st); }
  let size = M.clamp(data().size || 0, 0, 2), G = null, ptr = null;
  const k = M.make(el, api, { cls: 'fw', W, H, bg: '#101426', ctlH: 62, ctl: '<button class="mk-btn" data-a="clear" style="flex:1;max-width:200px;font-size:15px">선 모두 지우기</button>',
    on(a, t) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); else if (a === 'opt') { size = +t.dataset.v; api.save('flow', { size }); } else if (a === 'clear' && G && !G.done) { G.paths = G.dots.map(() => []); G.act = -1; k.blip('sine', 400, 200, .12, .06); } } });
  const c = k.c;

  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>최씨네 점 잇기</h3><p>같은 색 점 두 개를 선으로 이어요!</p><div class="lab">판 크기</div>${k.opts('size', SIZE.map((x, i) => [i, x.n, x.s]), size)}<div class="how">· 점에서 손가락을 떼지 않고 <b>같은 색 점</b>까지 그어요.<br>· 선은 <b>서로 겹칠 수 없어요</b>. 겹치면 먼저 그은 선이 끊겨요.<br>· 모든 색을 이으면 성공! <b>빈칸 없이</b> 채우면 보너스예요.<br>· 한 판에 ${ROUNDS}문제, 시간 제한은 없어요.</div><button class="go" data-a="start">시작하기</button><p>최고 ${k.fmt(d.best || 0)}점 · 푼 문제 ${d.done || 0}개</p>`); }
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); G = { round: 0, score: 0, secs: 0, full: 0, over: false }; build(); k.card(null); k.play(true); k.msg('이어요!', '같은 색끼리 선을 그어요', 1200); }
  function build() { const n = SIZE[size].g, sol = gen(n, Math.random), cs = AW / n; const order = sol.map((_, i) => i).sort(() => Math.random() - .5);
    Object.assign(G, { n, cs, sol, dots: sol.map((p, i) => ({ a: p[0], b: p[p.length - 1], col: COL[order[i] % COL.length] })), paths: sol.map(() => []), act: -1, t: 0, done: false, glow: 0 }); }
  const dotOf = cell => G.dots.findIndex(d => d.a === cell || d.b === cell);
  const linked = i => { const p = G.paths[i], d = G.dots[i]; return p.length > 1 && ((p[0] === d.a && p[p.length - 1] === d.b) || (p[0] === d.b && p[p.length - 1] === d.a)); };
  const cellAt = p => { const x = Math.floor((p.x - AX) / G.cs), y = Math.floor((p.y - AY) / G.cs); return x < 0 || y < 0 || x >= G.n || y >= G.n ? -1 : y * G.n + x; };
  function begin(cell) { if (cell < 0) return; const di = dotOf(cell); if (di >= 0) { G.paths[di] = [cell]; G.act = di; k.blip('sine', 440 + di * 40, 520 + di * 40, .06, .06); return; }
    for (let i = 0; i < G.paths.length; i++) { const at = G.paths[i].indexOf(cell); if (at >= 0) { G.paths[i].length = at + 1; G.act = i; return; } } }
  function extend(cell) { const i = G.act, p = G.paths[i], d = G.dots[i]; if (!p.length) return false; const last = p[p.length - 1]; if (cell === last) return false;
    const at = p.indexOf(cell); if (at >= 0) { p.length = at + 1; return true; }                       // 되돌아가기
    if (linked(i)) return false; const od = dotOf(cell); if (od >= 0 && od !== i) return false;           // 다른 색 점은 못 지나감
    for (let j = 0; j < G.paths.length; j++) { if (j === i) continue; const q = G.paths[j].indexOf(cell); if (q >= 0) G.paths[j].length = q; }
    p.push(cell); k.blip('sine', 360 + p.length * 22, 380 + p.length * 22, .03, .04); if (linked(i)) { k.tune([660, 880], .06, 'triangle', .09); G.act = -1; check(); } return true; }
  function drag(p) { if (G.act < 0) return; const target = cellAt(p); if (target < 0) return; for (let guard = 0; guard < 14 && G.act >= 0; guard++) { const path = G.paths[G.act], last = path[path.length - 1]; if (last === target) break; const lx = last % G.n, ly = Math.floor(last / G.n), tx = target % G.n, ty = Math.floor(target / G.n), dx = tx - lx, dy = ty - ly;
      const stepX = ly * G.n + lx + Math.sign(dx), stepY = (ly + Math.sign(dy)) * G.n + lx, first = Math.abs(dx) >= Math.abs(dy) ? [dx ? stepX : -1, dy ? stepY : -1] : [dy ? stepY : -1, dx ? stepX : -1];
      if (!(first[0] >= 0 && extend(first[0])) && !(first[1] >= 0 && extend(first[1]))) break; } }
  function check() { if (!G.dots.every((_, i) => linked(i))) return; G.done = true; G.glow = 1; const used = G.paths.reduce((s, p) => s + p.length, 0), full = used === G.n * G.n, sec = Math.floor(G.t), bonus = 100 + size * 40 + (full ? 60 : 0) + Math.max(0, 60 + size * 40 - sec); G.score += bonus; G.secs += sec; if (full) G.full++; G.round++;
    k.tune([523, 659, 784, 1047], .1, 'triangle', .1); k.msg(full ? '빈칸 없이 완성!' : '모두 이었어요!', `+${bonus}점`, 1300); k.later(() => { if (G.round >= ROUNDS) return over(); build(); k.msg(`문제 ${G.round + 1}`, `${ROUNDS}개 중 ${G.round + 1}번째`, 1000); }, 1600); }
  function over() { G.over = true; const d = data(), pts = G.score, prev = d.best || 0; api.save('flow', { best: Math.max(prev, pts), done: (d.done || 0) + ROUNDS }); const best = api.result('flow', pts);
    k.play(false); k.result(pts > prev ? '새 기록이에요!' : '모두 풀었어요!', `${SIZE[size].n} 문제 ${ROUNDS}개를 다 이었어요.`, [[k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수'], [`${G.full}번`, '빈칸 없이 완성'], [`${G.secs}초`, '걸린 시간']]); }

  k.cv.addEventListener('pointerdown', e => { k.audio(); if (!G || G.done || G.over || k.paused) return; ptr = e.pointerId; try { k.cv.setPointerCapture(ptr); } catch (x) {} begin(cellAt(k.pt(e))); });
  k.cv.addEventListener('pointermove', e => { if (e.pointerId !== ptr || !G || G.done || k.paused) return; drag(k.pt(e)); });
  const up = e => { if (e.pointerId === ptr) { ptr = null; if (G) G.act = -1; } }; k.cv.addEventListener('pointerup', up); k.cv.addEventListener('pointercancel', up);

  k.loop((dt, now) => {
    const g0 = c.createLinearGradient(0, 0, 0, H); g0.addColorStop(0, '#1b2140'); g0.addColorStop(1, '#0b0e1c'); c.fillStyle = g0; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 12; i++) { c.fillStyle = COL[i % 8]; c.globalAlpha = .08; c.beginPath(); c.arc((i * 113) % W, 60 + (i * 211) % 560, 16 + (i % 4) * 9, 0, 7); c.fill(); } c.globalAlpha = 1;
    if (!G) return; const { n, cs } = G; if (dt && !G.done && !G.over) G.t += dt; if (G.glow > 0) G.glow -= dt * .7;
    c.fillStyle = '#060814'; M.rr(c, AX - 6, AY - 6, AW + 12, AW + 12, 16); c.fill();
    for (let i = 0; i < n * n; i++) { const x = AX + (i % n) * cs, y = AY + Math.floor(i / n) * cs; c.fillStyle = '#1a2038'; M.rr(c, x + 2, y + 2, cs - 4, cs - 4, 8); c.fill(); }
    G.paths.forEach((p, i) => { const col = G.dots[i].col; for (const cell of p) { c.globalAlpha = .22 + (G.glow > 0 ? G.glow * .3 : 0); c.fillStyle = col; M.rr(c, AX + (cell % n) * cs + 2, AY + Math.floor(cell / n) * cs + 2, cs - 4, cs - 4, 8); c.fill(); } c.globalAlpha = 1;
      if (p.length > 1) { c.strokeStyle = col; c.lineWidth = cs * .34; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); p.forEach((cell, q) => { const x = AX + (cell % n + .5) * cs, y = AY + (Math.floor(cell / n) + .5) * cs; q ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); } });
    G.dots.forEach((d, i) => { for (const cell of [d.a, d.b]) { const x = AX + (cell % n + .5) * cs, y = AY + (Math.floor(cell / n) + .5) * cs, r = cs * .31 + (G.act === i ? Math.sin(now * 10) * 2 : 0); if (linked(i)) { c.shadowColor = d.col; c.shadowBlur = 14; } c.fillStyle = d.col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.shadowBlur = 0; c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(x - r * .3, y - r * .32, r * .28, 0, 7); c.fill(); if (linked(i)) { c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r * .4, y); c.lineTo(x - r * .1, y + r * .3); c.lineTo(x + r * .42, y - r * .3); c.stroke(); } } });
    const ok = G.dots.filter((_, i) => linked(i)).length, used = G.paths.reduce((s, p) => s + p.length, 0);
    c.fillStyle = 'rgba(6,8,20,.86)'; M.rr(c, 8, 8, 292, 44, 14); c.fill(); M.text(c, k, k.fmt(G.score), 22, 31, 22, '#ffd43b', 'left'); M.text(c, k, `문제 ${Math.min(ROUNDS, G.round + (G.done ? 0 : 1))}/${ROUNDS}`, 160, 31, 15, '#a5b4fc'); M.text(c, k, `${Math.floor(G.t)}초`, 268, 31, 15, '#fff');
    M.text(c, k, `이은 색 ${ok}/${G.dots.length}`, 100, 86, 16, '#fff'); M.text(c, k, `채운 칸 ${used}/${n * n}`, 260, 86, 16, used === n * n ? '#69db7c' : '#a5b4fc');
    M.text(c, k, '점에서 같은 색 점까지 쭉 그어요', 180, AY + AW + 40, 14, 'rgba(255,255,255,.6)');
  });
  menu(); window.ChoiGames.flow._t.cur = () => G;
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.flow = { mount, _t: { gen } };
})();

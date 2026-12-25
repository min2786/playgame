/* 최씨네 숫자 합치기 — 밀어서 같은 숫자를 합쳐 큰 숫자를 만들어요 (2048)
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, N = 4, BX = 20, BY = 150, CS = 80, GAP = 8;
const COL = { 2: ['#fff4d6', '#6b4a1f'], 4: ['#ffe8a8', '#6b4a1f'], 8: ['#ffc078', '#fff'], 16: ['#ff922b', '#fff'], 32: ['#ff6b6b', '#fff'], 64: ['#e03131', '#fff'], 128: ['#ffd43b', '#5c3d00'], 256: ['#fab005', '#fff'], 512: ['#51cf66', '#fff'], 1024: ['#22b8cf', '#fff'], 2048: ['#7950f2', '#fff'] };

// 한 줄을 앞으로 민다: [{v,id}] -> { out, gain, moves:[{id,to,into}] }
function slideLine(line) { const src = line.map((t, i) => t ? { t, i } : null).filter(Boolean), out = new Array(line.length).fill(null), moves = []; let gain = 0, p = 0;
  for (let i = 0; i < src.length; i++) { const a = src[i], b = src[i + 1]; if (b && b.t.v === a.t.v) { const v = a.t.v * 2; out[p] = { v, id: a.t.id, merged: true }; moves.push({ id: a.t.id, from: a.i, to: p }, { id: b.t.id, from: b.i, to: p, gone: true }); gain += v; i++; } else { out[p] = { v: a.t.v, id: a.t.id }; moves.push({ id: a.t.id, from: a.i, to: p }); } p++; }
  return { out, gain, moves }; }
const idx = (dir, n, i) => dir === 0 ? [i, n] : dir === 1 ? [n, N - 1 - i] : dir === 2 ? [N - 1 - i, n] : [n, i];   // dir: 0 위 1 오른쪽 2 아래 3 왼쪽 → [r,c]
function move(grid, dir) { const next = Array.from({ length: N }, () => new Array(N).fill(null)), anims = []; let gain = 0, changed = false;
  for (let n = 0; n < N; n++) { const line = []; for (let i = 0; i < N; i++) { const [r, c] = idx(dir, n, i); line.push(grid[r][c]); } const res = slideLine(line); gain += res.gain;
    res.out.forEach((t, i) => { const [r, c] = idx(dir, n, i); next[r][c] = t; }); for (const m of res.moves) { const f = idx(dir, n, m.from), t = idx(dir, n, m.to); if (m.from !== m.to) changed = true; anims.push({ id: m.id, fr: f[0], fc: f[1], tr: t[0], tc: t[1], gone: !!m.gone }); } }
  return { next, gain, changed, anims }; }
const canMove = grid => { for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const t = grid[r][c]; if (!t) return true; if (c < N - 1 && grid[r][c + 1] && grid[r][c + 1].v === t.v) return true; if (r < N - 1 && grid[r + 1][c] && grid[r + 1][c].v === t.v) return true; } return false; };

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('n2048');
  if (!document.getElementById('n2Css')) { const st = document.createElement('style'); st.id = 'n2Css'; st.textContent = '.n2 .mk-ctl{justify-content:center}'; document.head.appendChild(st); }
  const k = M.make(el, api, { cls: 'n2', W, H, bg: '#3d2c1e', on(a) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); else if (a === 'end') finish('여기까지 할게요.'); },
    ctlH: 62, ctl: '<button class="mk-btn" data-a="end" style="flex:1;max-width:200px;font-size:15px">그만하고 점수 받기</button>',
    key(e, down) { if (!down) return; const d = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3 }[e.key]; if (d != null) go(d); } });
  const c = k.c; let G = null, sw = null, uid = 1;

  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>최씨네 숫자 합치기</h3><p>같은 숫자끼리 만나면 하나로 합쳐져요!</p><div class="how">· 화면을 <b>위·아래·왼쪽·오른쪽</b>으로 밀어요.<br>· 숫자들이 한꺼번에 그쪽으로 미끄러져요.<br>· <b>같은 숫자</b> 두 개가 부딪히면 두 배가 돼요. 2+2=4, 4+4=8!<br>· 판이 꽉 차서 더 못 밀면 끝나요.</div><button class="go" data-a="start">시작하기</button><p>최고 ${k.fmt(d.best || 0)}점 · 가장 큰 숫자 ${d.top || 0}</p>`); }
  function put() { const free = []; for (let r = 0; r < N; r++) for (let q = 0; q < N; q++) if (!G.grid[r][q]) free.push([r, q]); if (!free.length) return; const [r, q] = free[Math.floor(Math.random() * free.length)]; G.grid[r][q] = { v: Math.random() < .9 ? 2 : 4, id: uid++, born: 0 }; }
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); G = { grid: Array.from({ length: N }, () => new Array(N).fill(null)), score: 0, top: 2, anim: null, over: false, moves: 0, fx: [], said: {} }; put(); put(); k.card(null); k.play(true); k.msg('밀어요!', '같은 숫자를 합쳐요', 1100); }
  function go(dir) { if (!G || G.over || k.paused || G.anim) return; const res = move(G.grid, dir); if (!res.changed) { G.bump = { dir, t: .16 }; k.blip('square', 150, 130, .05, .04); return; }
    G.anim = { t: 0, list: res.anims, old: G.grid, next: res.next, gain: res.gain }; G.moves++; k.blip('sine', 300, 380, .06, .05); }
  function settle() { const a = G.anim; G.grid = a.next; G.anim = null; if (a.gain) { G.score += a.gain; G.fx.push({ txt: '+' + a.gain, t: 0 }); k.blip('triangle', 440 + Math.min(900, a.gain * 3), 700 + Math.min(900, a.gain * 3), .1, .09); }
    for (let r = 0; r < N; r++) for (let q = 0; q < N; q++) { const t = G.grid[r][q]; if (t && t.merged) { t.pop = .18; t.merged = false; if (t.v > G.top) { G.top = t.v; if (t.v >= 64 && !G.said[t.v]) { G.said[t.v] = 1; k.msg(t.v + '!', t.v >= 2048 ? '2048 완성! 대단해요' : '큰 숫자를 만들었어요', 1000); k.tune([659, 784, 988, 1319], .07, 'triangle', .09); } } } }
    put(); if (!canMove(G.grid)) finish('더 밀 수 있는 곳이 없어요.'); }
  function finish(why) { if (!G || G.over) return; G.over = true; const d = data(), pts = G.score, prev = d.best || 0; api.save('n2048', { best: Math.max(prev, pts), top: Math.max(d.top || 0, G.top) }); const best = api.result('n2048', pts); k.tune(pts > prev ? [523, 659, 784, 1047] : [392, 330, 262], .13, 'triangle');
    k.later(() => { k.play(false); k.result(pts > prev ? '새 기록이에요!' : '수고했어요!', why, [[k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수'], [String(G.top), '가장 큰 숫자'], [G.moves + '번', '민 횟수']]); }, 900); }
  k.cv.addEventListener('pointerdown', e => { k.audio(); sw = { id: e.pointerId, p: k.pt(e), done: false }; });
  k.cv.addEventListener('pointermove', e => { if (!sw || sw.id !== e.pointerId || sw.done) return; const p = k.pt(e), dx = p.x - sw.p.x, dy = p.y - sw.p.y; if (Math.hypot(dx, dy) < 24) return; sw.done = true; go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0)); });
  const up = () => { sw = null; }; k.cv.addEventListener('pointerup', up); k.cv.addEventListener('pointercancel', up);

  const px = q => BX + GAP + q * CS, py = r => BY + GAP + r * CS;
  function tile(x, y, v, sc) { const col = COL[v] || ['#343a40', '#fff'], s = CS - GAP, cx = x + s / 2, cy = y + s / 2; c.save(); c.translate(cx, cy); c.scale(sc, sc); c.fillStyle = 'rgba(0,0,0,.22)'; M.rr(c, -s / 2, -s / 2 + 4, s, s, 12); c.fill(); c.fillStyle = col[0]; M.rr(c, -s / 2, -s / 2, s, s, 12); c.fill(); c.fillStyle = 'rgba(255,255,255,.28)'; M.rr(c, -s / 2 + 5, -s / 2 + 4, s - 10, 7, 4); c.fill();
    if (v >= 128) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2.5; M.rr(c, -s / 2 + 2, -s / 2 + 2, s - 4, s - 4, 10); c.stroke(); } M.text(c, k, String(v), 0, 2, v < 100 ? 34 : v < 1000 ? 28 : 22, col[1]); c.restore(); }

  k.loop((dt, now) => {
    const g0 = c.createLinearGradient(0, 0, 0, H); g0.addColorStop(0, '#5a3f28'); g0.addColorStop(1, '#2e1f13'); c.fillStyle = g0; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,220,160,.05)'; for (let i = 0; i < 7; i++) M.text(c, k, String(2 << i), 30 + (i * 97) % 300, 90 + (i * 173) % 520, 44, 'rgba(255,220,160,.05)');
    if (!G) return;
    if (dt && G.anim) { G.anim.t += dt / .11; if (G.anim.t >= 1) settle(); } if (G.bump && (G.bump.t -= dt) <= 0) G.bump = null;
    let ox = 0, oy = 0; if (G.bump) { const a = Math.sin(G.bump.t / .16 * Math.PI) * 5; ox = [0, a, 0, -a][G.bump.dir]; oy = [-a, 0, a, 0][G.bump.dir]; }
    c.save(); c.translate(ox, oy); const bs = N * CS + GAP; c.fillStyle = 'rgba(0,0,0,.3)'; M.rr(c, BX, BY + 6, bs, bs, 18); c.fill(); c.fillStyle = '#8a6a48'; M.rr(c, BX, BY, bs, bs, 18); c.fill();
    for (let r = 0; r < N; r++) for (let q = 0; q < N; q++) { c.fillStyle = 'rgba(40,24,10,.32)'; M.rr(c, px(q), py(r), CS - GAP, CS - GAP, 12); c.fill(); }
    if (G.anim) { const t = Math.min(1, G.anim.t), e = 1 - (1 - t) * (1 - t), byId = {}; for (let r = 0; r < N; r++) for (let q = 0; q < N; q++) { const o = G.anim.old[r][q]; if (o) byId[o.id] = o; }
      for (const pass of [true, false]) for (const m of G.anim.list) { if (m.gone !== pass) continue; const o = byId[m.id]; if (o) tile(px(m.fc) + (px(m.tc) - px(m.fc)) * e, py(m.fr) + (py(m.tr) - py(m.fr)) * e, o.v, 1); } }
    else for (let r = 0; r < N; r++) for (let q = 0; q < N; q++) { const t = G.grid[r][q]; if (!t) continue; let sc = 1; if (t.born != null) { t.born += dt / .14; sc = Math.min(1, t.born); if (t.born >= 1) t.born = null; } else if (t.pop > 0) { t.pop -= dt; sc = 1 + Math.sin(Math.max(0, t.pop) / .18 * Math.PI) * .16; } tile(px(q), py(r), t.v, sc); }
    c.restore();
    for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; if (f.t > .8) { G.fx.splice(i, 1); continue; } c.globalAlpha = Math.min(1, (.8 - f.t) * 3); M.text(c, k, f.txt, 180, 132 - f.t * 30, 22, '#ffd43b', 'center', '#2e1f13'); c.globalAlpha = 1; }
    c.fillStyle = 'rgba(30,16,6,.86)'; M.rr(c, 8, 8, 292, 44, 14); c.fill(); M.text(c, k, k.fmt(G.score), 22, 31, 22, '#ffd43b', 'left'); M.text(c, k, `가장 큰 숫자 ${G.top}`, 290, 31, 14, '#ffe8a8', 'right');
    M.text(c, k, '손가락으로 밀어요', 180, BY + bs + 40, 15, 'rgba(255,232,168,.75)'); c.strokeStyle = 'rgba(255,232,168,.5)'; c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round'; for (let d = 0; d < 4; d++) { c.save(); c.translate(180, BY + bs + 82); c.rotate(d * 1.5708); c.beginPath(); c.moveTo(0, -12); c.lineTo(0, -28); c.moveTo(-6, -22); c.lineTo(0, -28); c.lineTo(6, -22); c.stroke(); c.restore(); }
  });
  menu();
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.n2048 = { mount, _t: { slideLine, move, canMove } };
})();

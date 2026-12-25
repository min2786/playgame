/* 최씨네 짝 맞추기 패 — 같은 그림 두 개를 세 번 안에 꺾어 이어요 (사천성)
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, CW = 48, CH = 56, BY = 92;
const LV = [{ n: '쉬움', c: 6, r: 6, k: 9 }, { n: '보통', c: 6, r: 8, k: 12 }, { n: '어려움', c: 7, r: 8, k: 14 }];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

/* 길 찾기: 빈칸(판 밖 한 줄 포함)만 지나고 두 번까지 꺾을 수 있다 */
function findPath(g, C, R, a, b) { // g: (C+2)x(R+2) 0=빈칸
  const Wd = C + 2, Hd = R + 2, D = [[1, 0], [-1, 0], [0, 1], [0, -1]], best = new Map(), q = [];
  for (let d = 0; d < 4; d++) q.push({ x: a[0], y: a[1], d, t: 0, prev: null });
  while (q.length) { const s = q.shift(), nx = s.x + D[s.d][0], ny = s.y + D[s.d][1]; if (nx < 0 || ny < 0 || nx >= Wd || ny >= Hd) continue;
    if (nx === b[0] && ny === b[1]) { const pts = [[nx, ny]]; let p = s; while (p) { pts.push([p.x, p.y]); p = p.prev; } return pts.reverse(); }
    if (g[ny * Wd + nx]) continue; const key = (ny * Wd + nx) * 4 + s.d; if (best.has(key) && best.get(key) <= s.t) continue; best.set(key, s.t);
    const node = { x: nx, y: ny, d: s.d, t: s.t, prev: s }; q.unshift(node); if (s.t < 2) for (let d = 0; d < 4; d++) if (d !== s.d && (d ^ 1) !== s.d) q.push({ x: nx, y: ny, d, t: s.t + 1, prev: s }); }
  return null; }
function findPair(g, C, R) { const Wd = C + 2, by = {}; for (let y = 1; y <= R; y++) for (let x = 1; x <= C; x++) { const v = g[y * Wd + x]; if (v) (by[v] = by[v] || []).push([x, y]); } for (const v in by) { const l = by[v]; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const p = findPath(g, C, R, l[i], l[j]); if (p) return [l[i], l[j], p]; } } return null; }

function icon(g, kd) { g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 2; const star = (r, r2, n) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - 1.571, q = i % 2 ? r2 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); }, F = (f, s) => { g.fillStyle = f; g.fill(); g.strokeStyle = s; g.stroke(); };
  if (kd === 0) { star(15, 6.6, 5); F('#ffd43b', '#b07a00'); }
  else if (kd === 1) { g.beginPath(); g.moveTo(0, 14); g.bezierCurveTo(-22, -2, -11, -18, 0, -6); g.bezierCurveTo(11, -18, 22, -2, 0, 14); F('#ff6b6b', '#a61e1e'); }
  else if (kd === 2) { g.beginPath(); g.arc(0, 0, 14, .6, 5.2); g.quadraticCurveTo(-2, 0, 11.5, 8); g.closePath(); F('#ffe066', '#b07a00'); }
  else if (kd === 3) { g.strokeStyle = '#f76707'; g.lineWidth = 3; for (let i = 0; i < 8; i++) { const a = i * .785; g.beginPath(); g.moveTo(Math.cos(a) * 11, Math.sin(a) * 11); g.lineTo(Math.cos(a) * 16, Math.sin(a) * 16); g.stroke(); } g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 8.5, 0, 7); F('#ffa94d', '#d9480f'); }
  else if (kd === 4) { for (let i = 0; i < 5; i++) { const a = i * 1.257 - 1.57; g.beginPath(); g.arc(Math.cos(a) * 8.5, Math.sin(a) * 8.5, 6.5, 0, 7); F('#ff8fb1', '#c2255c'); } g.beginPath(); g.arc(0, 0, 4.6, 0, 7); F('#ffd43b', '#b07a00'); }
  else if (kd === 5) { g.beginPath(); g.moveTo(-12, 12); g.quadraticCurveTo(-14, -12, 12, -13); g.quadraticCurveTo(13, 12, -12, 12); F('#51cf66', '#2b8a3e'); g.beginPath(); g.moveTo(-12, 12); g.lineTo(8, -9); g.stroke(); }
  else if (kd === 6) { g.beginPath(); g.moveTo(0, -15); g.bezierCurveTo(14, 2, 12, 14, 0, 14); g.bezierCurveTo(-12, 14, -14, 2, 0, -15); F('#4dabf7', '#1864ab'); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-4, 4, 2.4, 4.4, .4, 0, 7); g.fill(); }
  else if (kd === 7) { g.beginPath(); g.moveTo(4, -15); g.lineTo(-10, 2); g.lineTo(-1, 2); g.lineTo(-5, 15); g.lineTo(10, -3); g.lineTo(1, -3); g.closePath(); F('#fcc419', '#b07a00'); }
  else if (kd === 8) { g.beginPath(); g.arc(-7, 3, 8, 1.6, 4.9); g.arc(0, -5, 9, 3.6, 6); g.arc(8, 3, 7.5, 4.6, 1.5); g.closePath(); F('#e7f5ff', '#4dabf7'); }
  else if (kd === 9) { g.beginPath(); M_rr(g, -5, 0, 10, 13, 4); F('#fff3dd', '#a0703a'); g.beginPath(); g.arc(0, 1, 14, Math.PI, 0); g.closePath(); F('#fa5252', '#a61e1e'); g.fillStyle = '#fff'; [[-7, -5, 2.6], [4, -8, 3], [8, -2, 1.8]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); }
  else if (kd === 10) { g.beginPath(); g.moveTo(8, 0); g.lineTo(16, -8); g.lineTo(16, 8); g.closePath(); F('#ff922b', '#d9480f'); g.beginPath(); g.ellipse(-2, 0, 12, 8.5, 0, 0, 7); F('#ffa94d', '#d9480f'); g.fillStyle = '#222'; g.beginPath(); g.arc(-8, -2, 1.8, 0, 7); g.fill(); }
  else if (kd === 11) { g.beginPath(); g.moveTo(-12, 9); g.quadraticCurveTo(-10, -13, 0, -13); g.quadraticCurveTo(10, -13, 12, 9); g.closePath(); F('#ffd43b', '#b07a00'); g.beginPath(); g.arc(0, 12, 3.4, 0, 7); F('#f08c00', '#b07a00'); g.beginPath(); g.arc(0, -14, 2.4, 0, 7); g.stroke(); }
  else if (kd === 12) { g.beginPath(); g.moveTo(0, -15); g.lineTo(12, -3); g.lineTo(0, 15); g.lineTo(-12, -3); g.closePath(); F('#66d9e8', '#0b7285'); g.beginPath(); g.moveTo(-12, -3); g.lineTo(12, -3); g.moveTo(-5, -3); g.lineTo(0, 15); g.lineTo(5, -3); g.lineTo(0, -15); g.closePath(); g.stroke(); }
  else { g.strokeStyle = '#2b8a3e'; g.beginPath(); g.moveTo(-7, 5); g.quadraticCurveTo(-2, -10, 6, -14); g.moveTo(8, 6); g.quadraticCurveTo(8, -6, 6, -14); g.stroke(); g.beginPath(); g.arc(-7, 8, 6.5, 0, 7); F('#e03131', '#8a1010'); g.beginPath(); g.arc(8, 9, 6.5, 0, 7); F('#fa5252', '#8a1010'); g.beginPath(); g.ellipse(11, -13, 5, 2.6, .4, 0, 7); F('#51cf66', '#2b8a3e'); } }
let M_rr = null;

const CSS = `.tl .mk-ctl{justify-content:center}.tl .mk-ctl .mk-btn{flex:1;max-width:150px;font-size:16px}`;
function mount(el, api) {
  if (!document.getElementById('tl-css')) { const s = document.createElement('style'); s.id = 'tl-css'; s.textContent = CSS; document.head.appendChild(s); }
  const M = window.ChoiMini, data = () => api.data('tiles'); M_rr = M.rr;
  const k = M.make(el, api, { cls: 'tl', W, H, ctlH: 66, bg: '#0f3d3a', ctl: '<button class="mk-btn" data-a="hint" data-k="hint">💡 힌트</button><button class="mk-btn" data-a="mix" data-k="mix">🔀 섞기</button>',
    on(a, t) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); else if (a === 'opt') { lv = +t.dataset.v; api.save('tiles', { lv }); } else if (a === 'hint') hint(); else if (a === 'mix') mix(true); } });
  const c = k.c, K = k.K, SP = []; let G = null, bg = null, lv = data().lv || 0;
  const tile = kd => { if (!SP[kd]) { const cv = document.createElement('canvas'); cv.width = CW * 3; cv.height = (CH + 4) * 3; const g = cv.getContext('2d'); g.scale(3, 3); g.fillStyle = 'rgba(0,0,0,.3)'; M.rr(g, 3, 6, CW - 4, CH - 4, 8); g.fill(); g.fillStyle = '#c9b38a'; M.rr(g, 2, 4, CW - 4, CH - 4, 8); g.fill(); const tg = g.createLinearGradient(0, 0, 0, CH); tg.addColorStop(0, '#fffdf6'); tg.addColorStop(1, '#f4ead4'); g.fillStyle = tg; M.rr(g, 2, 1, CW - 4, CH - 5, 8); g.fill(); g.strokeStyle = '#b79f73'; g.lineWidth = 1.2; g.stroke(); g.strokeStyle = 'rgba(183,159,115,.45)'; g.lineWidth = 1; M.rr(g, 6, 5, CW - 12, CH - 13, 5); g.stroke(); g.translate(CW / 2, CH / 2 - 1); g.scale(1.05, 1.05); icon(g, kd); SP[kd] = cv; } return SP[kd]; };

  function paintBg() { bg = document.createElement('canvas'); bg.width = W * 2; bg.height = H * 2; const g = bg.getContext('2d'); g.scale(2, 2); const b = g.createRadialGradient(180, 300, 40, 180, 300, 460); b.addColorStop(0, '#1f7a70'); b.addColorStop(1, '#0b302e'); g.fillStyle = b; g.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(255,255,255,.04)'; g.lineWidth = 1.5; g.beginPath(); g.arc((i * 97) % W, (i * 151) % H, 14 + (i % 4) * 8, 0, 7); g.stroke(); } }
  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>짝 맞추기 패</h3><p>같은 그림 패 두 개를 찾아 모두 없애요!</p><div class="lab">얼마나 많이?</div>${k.opts('lv', LV.map((x, i) => [i, x.n, `${x.c * x.r}개`]), lv)}<div class="how">· 같은 그림 두 개를 차례로 눌러요.<br>· 두 패 사이를 <b>빈칸으로만</b> 지나서, <b>두 번까지 꺾어</b> 이을 수 있어야 없어져요.<br>· 판 바깥쪽으로 돌아가도 돼요.<br>· 막히면 <b>힌트</b>나 <b>섞기</b>를 눌러요.</div><button class="go" data-a="start">시작하기</button><p>모두 없앤 판 ${d.clear || 0}번 · 최고 ${k.fmt(d.best || 0)}점</p>`); }
  const pos = (x, y) => ({ x: G.ox + (x - 1) * CW + CW / 2, y: BY + (y - 1) * CH + CH / 2 });
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); if (!bg) paintBg(); const L = LV[lv], C = L.c, R = L.r, n = C * R, kinds = []; for (let i = 0; i < n; i++) kinds.push(1 + Math.floor(i / 4) % L.k); kinds.sort(() => Math.random() - .5);
    G = { C, R, g: new Uint8Array((C + 2) * (R + 2)), ox: (W - C * CW) / 2, sel: null, left: n, score: 0, t: 0, combo: 0, comboT: 0, hints: 3, mixes: 2, path: null, fx: [], gone: [], hintPair: null, over: false, shake: null };
    let i = 0; for (let y = 1; y <= R; y++) for (let x = 1; x <= C; x++) G.g[y * (C + 2) + x] = kinds[i++]; if (!findPair(G.g, C, R)) mix(false); btns(); k.card(null); k.play(true); k.msg('시작!', '같은 그림 두 개를 눌러요', 1200); }
  function btns() { K('hint').textContent = `💡 힌트 ${G.hints}`; K('hint').disabled = G.hints <= 0; K('mix').textContent = `🔀 섞기 ${G.mixes}`; K('mix').disabled = G.mixes <= 0; }
  function mix(byUser) { if (!G || G.over) return; if (byUser) { if (G.mixes <= 0) return; G.mixes--; btns(); } const Wd = G.C + 2, cells = [], vals = []; for (let i = 0; i < G.g.length; i++) if (G.g[i]) { cells.push(i); vals.push(G.g[i]); } for (let tries = 0; tries < 60; tries++) { vals.sort(() => Math.random() - .5); cells.forEach((ci, n) => { G.g[ci] = vals[n]; }); if (findPair(G.g, G.C, G.R)) break; } G.sel = null; G.hintPair = null; G.mixT = .4; k.noise(.3, .12, 1600, 0, .5); k.blip('triangle', 400, 800, .2, .06); }
  function hint() { if (!G || G.over || G.hints <= 0) return; const p = findPair(G.g, G.C, G.R); if (!p) return; G.hints--; btns(); G.hintPair = [p[0], p[1]]; G.hintT = 3; k.blip('sine', 900, 1300, .15, .08); }
  function tap(x, y) { const Wd = G.C + 2, v = G.g[y * Wd + x]; if (!v) { G.sel = null; return; } if (!G.sel) { G.sel = [x, y]; k.blip('square', 600, 600, .04, .05); return; } if (G.sel[0] === x && G.sel[1] === y) { G.sel = null; return; }
    const a = G.sel; if (G.g[a[1] * Wd + a[0]] !== v) { G.sel = [x, y]; k.blip('square', 600, 600, .04, .05); return; }
    const p = findPath(G.g, G.C, G.R, a, [x, y]); if (!p) { G.shake = { a, b: [x, y], t: .3 }; G.sel = null; G.combo = 0; k.blip('sawtooth', 220, 160, .14, .07); k.msg('길이 막혔어요', '두 번까지만 꺾을 수 있어요', 800); return; }
    G.gone.push({ x: a[0], y: a[1], v, t: 0 }, { x, y, v, t: 0 }); G.g[a[1] * Wd + a[0]] = 0; G.g[y * Wd + x] = 0; G.path = { pts: p.map(q => pos(q[0], q[1])), t: .35 }; G.sel = null; G.hintPair = null; G.left -= 2; G.combo = G.comboT > 0 ? G.combo + 1 : 1; G.comboT = 3.5; const gain = 20 + Math.min(G.combo - 1, 8) * 5; G.score += gain; const pp = pos(x, y); G.fx.push({ txt: '+' + gain, x: pp.x, y: pp.y, t: 0 }); k.blip('triangle', 600 + Math.min(G.combo, 10) * 70, 1100 + Math.min(G.combo, 10) * 70, .12, .09); k.noise(.06, .1, 2200);
    if (!G.left) return finish(); if (!findPair(G.g, G.C, G.R)) k.later(() => { if (G && !G.over) { mix(false); k.msg('섞어요!', '이을 수 있는 짝이 없어서 다시 섞었어요', 1200); } }, 500); }
  function finish() { G.over = true; const d = data(), bonus = Math.max(0, Math.round(LV[lv].c * LV[lv].r * 6 - G.t)) * 3, pts = G.score + bonus + (lv + 1) * 200; api.save('tiles', { clear: (d.clear || 0) + 1, best: Math.max(d.best || 0, pts) }); const best = api.result('tiles', pts); k.tune([523, 659, 784, 1047, 1319], .1, 'triangle', .09); k.msg('모두 없앴어요!', '', 1500);
    k.later(() => { k.play(false); k.result('모두 없앴어요! 🎉', `${LV[lv].n} 판을 깨끗이 치웠어요.`, [[Math.round(G.t) + '초', '걸린 시간'], ['+' + bonus, '빠르기 점수'], [k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수']]); }, 1700); }
  k.cv.addEventListener('pointerdown', e => { if (!G || G.over || k.paused) return; k.audio(); const p = k.pt(e), x = Math.floor((p.x - G.ox) / CW) + 1, y = Math.floor((p.y - BY) / CH) + 1; if (x < 1 || y < 1 || x > G.C || y > G.R) { G.sel = null; return; } tap(x, y); });

  k.loop((dt, now) => {
    if (!bg) paintBg(); c.drawImage(bg, 0, 0, W, H);
    if (!G) { for (let i = 0; i < 14; i++) { const x = 44 + (i % 5) * 62 + (Math.floor(i / 5) % 2) * 20, y = 250 + Math.floor(i / 5) * 90 + Math.sin(now * 1.5 + i) * 5; c.drawImage(tile(i), x - CW / 2, y - CH / 2, CW, CH + 4); } return; }
    if (dt && !G.over) { G.t += dt; G.comboT -= dt; if (G.hintT > 0) { G.hintT -= dt; if (G.hintT <= 0) G.hintPair = null; } } if (G.mixT > 0) G.mixT -= dt; if (G.shake) { G.shake.t -= dt; if (G.shake.t <= 0) G.shake = null; }
    const Wd = G.C + 2;
    for (let y = 1; y <= G.R; y++) for (let x = 1; x <= G.C; x++) { const v = G.g[y * Wd + x]; if (!v) continue; const p = pos(x, y), sel = G.sel && G.sel[0] === x && G.sel[1] === y, hi = G.hintPair && G.hintPair.some(q => q[0] === x && q[1] === y), sh = G.shake && [G.shake.a, G.shake.b].some(q => q[0] === x && q[1] === y) ? Math.sin(G.shake.t * 50) * 4 : 0, mz = G.mixT > 0 ? 1 - G.mixT * .6 : 1, z = (sel ? 1.08 : 1) * mz;
      c.drawImage(tile(v - 1), p.x - CW * z / 2 + sh, p.y - CH * z / 2 - (sel ? 3 : 0), CW * z, (CH + 4) * z);
      if (sel || hi) { c.strokeStyle = sel ? '#ff922b' : `rgba(64,192,87,${.5 + .5 * Math.sin(now * 9)})`; c.lineWidth = 3.5; M.rr(c, p.x - CW * z / 2 + 2, p.y - CH * z / 2 + 1 - (sel ? 3 : 0), CW * z - 4, CH * z - 5, 8); c.stroke(); } }
    for (let i = G.gone.length - 1; i >= 0; i--) { const t = G.gone[i]; t.t += dt; if (t.t > .4) { G.gone.splice(i, 1); continue; } const p = pos(t.x, t.y), z = 1 + t.t * .8; c.globalAlpha = 1 - t.t / .4; c.drawImage(tile(t.v - 1), p.x - CW * z / 2, p.y - CH * z / 2, CW * z, (CH + 4) * z); c.globalAlpha = 1; }
    if (G.path) { G.path.t -= dt; const al = clamp(G.path.t / .35, 0, 1); c.strokeStyle = `rgba(255,212,59,${al})`; c.shadowColor = '#ffd43b'; c.shadowBlur = 12; c.lineWidth = 6; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); G.path.pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke(); c.shadowBlur = 0; if (G.path.t <= 0) G.path = null; }
    for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; if (f.t > .8) { G.fx.splice(i, 1); continue; } c.globalAlpha = Math.min(1, (.8 - f.t) * 3); M.text(c, k, f.txt, f.x, f.y - f.t * 40, 18, '#ffd43b', 'center', '#0b302e'); c.globalAlpha = 1; }
    c.fillStyle = 'rgba(6,30,28,.88)'; M.rr(c, 8, 8, 292, 44, 14); c.fill(); M.text(c, k, k.fmt(G.score), 22, 31, 22, '#fff', 'left'); M.text(c, k, `남은 패 ${G.left}`, 160, 31, 14, '#96f2d7'); M.text(c, k, `${Math.floor(G.t)}초`, 290, 31, 15, '#ffd43b', 'right');
    if (G.comboT > 0 && G.combo > 1 && !G.over) M.text(c, k, `${G.combo}번 연속!`, 180, 70, 16, '#ffd43b', 'center', '#0b302e');
  });
  menu();
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.tiles = { mount, _t: { findPath, findPair } };
})();

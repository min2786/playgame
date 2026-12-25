/* 최씨네 보물섬 땅파기 — 숫자 힌트를 보고 꽃게 구멍을 피해 모래를 모두 파요 (쉬운 지뢰찾기)
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, AX = 12, AY = 108, AW = 336, AH = 448;
const SIZE = [{ n: '쉬움', s: '꽃게 6마리', c: 6, r: 8, m: 6 }, { n: '보통', s: '꽃게 10마리', c: 7, r: 9, m: 10 }, { n: '어려움', s: '꽃게 15마리', c: 8, r: 10, m: 15 }];
const NUM = ['', '#1c7ed6', '#2f9e44', '#e03131', '#7048e8', '#a61e4d', '#0c8599', '#212529', '#868e96'];

function around(i, cols, rows) { const x = i % cols, y = Math.floor(i / cols), out = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < cols && ny < rows) out.push(ny * cols + nx); } return out; }
function lay(cols, rows, mines, safe, rnd) { const n = cols * rows, mine = new Uint8Array(n), ban = new Set([safe, ...around(safe, cols, rows)]), pool = []; for (let i = 0; i < n; i++) if (!ban.has(i)) pool.push(i);
  for (let q = 0; q < mines && pool.length; q++) mine[pool.splice(Math.floor(rnd() * pool.length), 1)[0]] = 1; const num = new Uint8Array(n); for (let i = 0; i < n; i++) num[i] = around(i, cols, rows).reduce((s, j) => s + mine[j], 0); return { mine, num }; }
function flood(i, cols, rows, num, mine, open) { const out = [], st = [i]; while (st.length) { const cur = st.pop(); if (open[cur] || mine[cur]) continue; open[cur] = 1; out.push(cur); if (!num[cur]) for (const j of around(cur, cols, rows)) if (!open[j]) st.push(j); } return out; }

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('dig');
  if (!document.getElementById('dgCss')) { const st = document.createElement('style'); st.id = 'dgCss'; st.textContent = '.dg .mk-ctl{justify-content:center}'; document.head.appendChild(st); }
  let size = M.clamp(data().size || 0, 0, 2), G = null, press = null, mode = 'dig';
  const k = M.make(el, api, { cls: 'dg', W, H, bg: '#2a9fd6', ctlH: 62, ctl: '<button class="mk-btn on" data-a="mode" data-v="dig" data-k="mdig" style="flex:1;max-width:150px;font-size:15px">땅 파기</button><button class="mk-btn" data-a="mode" data-v="flag" data-k="mflag" style="flex:1;max-width:150px;font-size:15px">깃발 꽂기</button>',
    on(a, t) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); else if (a === 'opt') { size = +t.dataset.v; api.save('dig', { size }); } else if (a === 'mode') setMode(t.dataset.v); } });
  const c = k.c;
  function setMode(m) { mode = m; const a = k.K('mdig'), b = k.K('mflag'); if (a) a.classList.toggle('on', m === 'dig'); if (b) b.classList.toggle('on', m === 'flag'); }

  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>최씨네 보물섬 땅파기</h3><p>꽃게를 건드리지 않고 모래를 모두 파요!</p><div class="lab">섬 크기</div>${k.opts('size', SIZE.map((x, i) => [i, x.n, x.s]), size)}<div class="how">· 모래를 누르면 땅을 파요. 나온 <b>숫자</b>는 바로 옆 여덟 칸에 숨은 꽃게 수예요.<br>· 꽃게가 있을 것 같은 칸에는 <b>깃발 꽂기</b>로 표시해요. 꾹 눌러도 돼요.<br>· 꽃게를 파면 하트가 줄어요. 하트는 3개!<br>· 꽃게 없는 칸을 <b>모두 파면</b> 성공이에요.</div><button class="go" data-a="start">시작하기</button><p>최고 ${k.fmt(d.best || 0)}점 · 성공 ${d.wins || 0}번</p>`); }
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); const z = SIZE[size], cs = Math.min(AW / z.c, AH / z.r), n = z.c * z.r;
    G = { cols: z.c, rows: z.r, mines: z.m, cs, ox: AX + (AW - cs * z.c) / 2, oy: AY + (AH - cs * z.r) / 2, mine: null, num: null, open: new Uint8Array(n), flag: new Uint8Array(n), boom: new Uint8Array(n), gem: new Uint8Array(n), pop: new Float32Array(n), hearts: 3, score: 0, gems: 0, dug: 0, t: 0, over: false, fx: [], shake: 0 }; setMode('dig'); k.card(null); k.play(true); k.msg('파 보자!', '아무 모래나 눌러요', 1200); }
  const cellAt = p => { const x = Math.floor((p.x - G.ox) / G.cs), y = Math.floor((p.y - G.oy) / G.cs); return x < 0 || y < 0 || x >= G.cols || y >= G.rows ? -1 : y * G.cols + x; };
  const center = i => [G.ox + (i % G.cols + .5) * G.cs, G.oy + (Math.floor(i / G.cols) + .5) * G.cs];
  function toggleFlag(i) { if (G.open[i] || G.boom[i]) return; G.flag[i] ^= 1; G.pop[i] = .2; k.blip('triangle', G.flag[i] ? 700 : 500, G.flag[i] ? 900 : 380, .07, .07); }
  function dig(i) { if (G.open[i] || G.boom[i] || G.flag[i]) return; if (!G.mine) { const m = lay(G.cols, G.rows, G.mines, i, Math.random); G.mine = m.mine; G.num = m.num; for (let q = 0; q < G.mine.length; q++) if (!G.mine[q] && !G.num[q] && q !== i && Math.random() < .3) G.gem[q] = 1; }
    if (G.mine[i]) { G.boom[i] = 1; G.hearts--; G.shake = .35; G.pop[i] = .3; k.blip('sawtooth', 240, 70, .35, .13); k.noise(.2, .2, 400); if (G.hearts <= 0) return finish(false); k.msg('앗, 꽃게다!', `하트 ${G.hearts}개 남았어요`, 900); return check(); }
    const got = flood(i, G.cols, G.rows, G.num, G.mine, G.open); got.forEach((q, n) => { G.pop[q] = .2 + Math.min(.5, n * .015); G.flag[q] = 0; if (G.gem[q]) { G.gems++; G.score += 25; const [x, y] = center(q); G.fx.push({ txt: '+25', x, y, t: -Math.min(.5, n * .015) }); } }); G.dug += got.length; G.score += got.length * 5;
    k.noise(.08, .14, 1200, 0, .7); k.blip('triangle', 300 + Math.min(600, got.length * 30), 500 + Math.min(600, got.length * 30), .08, .07); if (got.some(q => G.gem[q])) k.tune([988, 1319], .06, 'triangle', .09); check(); }
  function check() { const safe = G.cols * G.rows - G.mines; if (G.dug >= safe) finish(true); }
  function finish(win) { if (G.over) return; G.over = true; G.win = win; if (G.mine) for (let i = 0; i < G.mine.length; i++) if (G.mine[i] && !G.boom[i]) { G.show = 1; } const sec = Math.floor(G.t), bonus = win ? 100 + size * 80 + G.hearts * 40 + Math.max(0, 90 + size * 60 - sec) : 0; G.score += bonus;
    const d = data(), pts = G.score, prev = d.best || 0; api.save('dig', { best: Math.max(prev, pts), wins: (d.wins || 0) + (win ? 1 : 0) }); const best = api.result('dig', pts); k.tune(win ? [523, 659, 784, 1047] : [392, 330, 262], .13, 'triangle');
    k.later(() => { k.play(false); k.result(win ? (pts > prev ? '새 기록이에요!' : '보물섬 탐험 성공!') : '수고했어요!', win ? '꽃게를 피해 모래를 모두 팠어요.' : '꽃게를 세 번 만났어요. 다시 해 봐요!', [[k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수'], [G.gems + '개', '찾은 보석'], [sec + '초', '걸린 시간']]); }, 1500); }
  k.cv.addEventListener('pointerdown', e => { k.audio(); if (!G || G.over || k.paused) return; const i = cellAt(k.pt(e)); if (i < 0) return; press = { id: e.pointerId, i, t: 0, done: false }; });
  k.cv.addEventListener('pointermove', e => { if (press && press.id === e.pointerId && G && cellAt(k.pt(e)) !== press.i) press = null; });
  k.cv.addEventListener('pointerup', e => { if (!press || press.id !== e.pointerId) return; const p = press; press = null; if (p.done || !G || G.over) return; if (mode === 'flag') toggleFlag(p.i); else dig(p.i); });
  k.cv.addEventListener('pointercancel', () => { press = null; });

  function crab(x, y, s, now) { c.save(); c.translate(x, y); c.strokeStyle = '#c92a2a'; c.lineWidth = s * .07; c.lineCap = 'round'; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * s * .2, s * .06); c.lineTo(q * s * .36, -s * .14); c.stroke(); c.fillStyle = '#fa5252'; c.beginPath(); c.arc(q * s * .36, -s * .2, s * .09, 0, 7); c.fill(); for (let l = 0; l < 2; l++) { c.beginPath(); c.moveTo(q * s * .18, s * (.14 + l * .08)); c.lineTo(q * s * .34, s * (.22 + l * .1)); c.stroke(); } }
    c.fillStyle = '#fa5252'; c.beginPath(); c.ellipse(0, s * .08, s * .25, s * .18, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-s * .08, -s * .06, s * .06, 0, 7); c.arc(s * .08, -s * .06, s * .06, 0, 7); c.fill(); c.fillStyle = '#212529'; c.beginPath(); c.arc(-s * .08, -s * .06, s * .03, 0, 7); c.arc(s * .08, -s * .06, s * .03, 0, 7); c.fill(); c.restore(); }
  function flagAt(x, y, s) { c.strokeStyle = '#5c3d1e'; c.lineWidth = s * .07; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - s * .1, y + s * .28); c.lineTo(x - s * .1, y - s * .3); c.stroke(); c.fillStyle = '#fa5252'; c.strokeStyle = '#c92a2a'; c.lineWidth = 1.5; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - s * .1, y - s * .3); c.lineTo(x + s * .26, y - s * .15); c.lineTo(x - s * .1, y); c.closePath(); c.fill(); c.stroke(); }
  function gemAt(x, y, s, now) { c.fillStyle = '#66d9e8'; c.strokeStyle = '#0c8599'; c.lineWidth = 1.5; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, y + s * .22); c.lineTo(x - s * .2, y - s * .04); c.lineTo(x - s * .1, y - s * .18); c.lineTo(x + s * .1, y - s * .18); c.lineTo(x + s * .2, y - s * .04); c.closePath(); c.fill(); c.stroke(); c.fillStyle = `rgba(255,255,255,${.5 + .4 * Math.sin(now * 5 + x)})`; c.beginPath(); c.moveTo(x - s * .1, y - s * .14); c.lineTo(x, y - s * .14); c.lineTo(x - s * .08, y - s * .02); c.fill(); }

  k.loop((dt, now) => {
    const sea = c.createLinearGradient(0, 0, 0, H); sea.addColorStop(0, '#4dc3f0'); sea.addColorStop(1, '#1a7fb8'); c.fillStyle = sea; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 2; c.lineCap = 'round'; for (let i = 0; i < 14; i++) { const x = ((i * 67 + now * 9) % (W + 40)) - 20, y = 70 + (i * 131) % 560; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 8, y - 5, x + 16, y); c.stroke(); }
    if (!G) return; const { cols, rows, cs, ox, oy } = G; if (dt && !G.over) { G.t += dt; if (press && !press.done) { press.t += dt; if (press.t > .45) { press.done = true; toggleFlag(press.i); } } }
    c.save(); if (G.shake > 0) { G.shake -= dt; c.translate((Math.random() - .5) * 8, (Math.random() - .5) * 6); }
    c.fillStyle = 'rgba(255,255,255,.35)'; M.rr(c, ox - 16, oy - 16, cs * cols + 32, cs * rows + 32, 30); c.fill(); c.fillStyle = '#f7e3b0'; M.rr(c, ox - 10, oy - 10, cs * cols + 20, cs * rows + 20, 24); c.fill();
    for (let i = 0; i < cols * rows; i++) { const x = ox + (i % cols) * cs, y = oy + Math.floor(i / cols) * cs, cx = x + cs / 2, cy = y + cs / 2; if (G.pop[i] > 0) G.pop[i] -= dt; const pp = G.pop[i] > 0 && G.pop[i] < .2 ? Math.sin(G.pop[i] / .2 * Math.PI) : 0, hidden = G.pop[i] >= .2;
      if ((G.open[i] && !hidden) || G.boom[i]) { c.fillStyle = G.boom[i] ? '#ffc9c9' : '#d9b37a'; M.rr(c, x + 1.5, y + 1.5, cs - 3, cs - 3, 6); c.fill(); c.fillStyle = 'rgba(90,60,20,.16)'; c.fillRect(x + 3, y + 2, cs - 6, 3);
        if (G.boom[i]) crab(cx, cy, cs * (1 + pp * .2), now); else if (G.num[i]) M.text(c, k, String(G.num[i]), cx, cy + 1, cs * (.52 + pp * .12), NUM[G.num[i]]); else if (G.gem[i]) gemAt(cx, cy, cs * (1 + pp * .3), now); }
      else { c.fillStyle = '#c99a55'; M.rr(c, x + 1.5, y + 3, cs - 3, cs - 3.5, 7); c.fill(); c.fillStyle = press && press.i === i ? '#ffe9b8' : '#f2d08f'; M.rr(c, x + 1.5, y + 1, cs - 3, cs - 5, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.45)'; M.rr(c, x + 5, y + 4, cs - 10, 4, 2); c.fill(); c.fillStyle = 'rgba(160,110,50,.35)'; for (let q = 0; q < 3; q++) { c.beginPath(); c.arc(x + cs * (.28 + q * .22), y + cs * (.5 + ((i + q) % 3) * .13), 1.4, 0, 7); c.fill(); }
        if (G.flag[i]) flagAt(cx, cy, cs * (1 + pp * .25)); else if (G.over && G.mine && G.mine[i]) { c.globalAlpha = .9; crab(cx, cy, cs * .9, now); c.globalAlpha = 1; } } }
    c.restore();
    for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; if (f.t < 0) continue; if (f.t > .8) { G.fx.splice(i, 1); continue; } M.text(c, k, f.txt, f.x, f.y - 10 - f.t * 30, 16, '#fff', 'center', '#0c6a8a'); }
    let flags = 0, booms = 0; for (let i = 0; i < cols * rows; i++) { flags += G.flag[i]; booms += G.boom[i]; }
    c.fillStyle = 'rgba(6,50,80,.86)'; M.rr(c, 8, 8, 292, 44, 14); c.fill(); M.text(c, k, k.fmt(G.score), 22, 31, 22, '#ffd43b', 'left'); crab(138, 28, 30, now); M.text(c, k, `${Math.max(0, G.mines - flags - booms)}`, 160, 31, 16, '#fff', 'left'); for (let i = 0; i < 3; i++) M.text(c, k, '♥', 286 - i * 20, 32, 19, i < G.hearts ? '#ff6b6b' : 'rgba(255,255,255,.25)');
    M.text(c, k, mode === 'flag' ? '꽃게가 있을 칸에 깃발을 꽂아요' : '숫자는 옆 칸에 숨은 꽃게 수예요', 180, 80, 14, '#fff', 'center', '#0c6a8a');
  });
  menu(); window.ChoiGames.dig._t.cur = () => G;
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.dig = { mount, _t: { lay, flood, around } };
})();

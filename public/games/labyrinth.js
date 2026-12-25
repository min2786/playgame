/* 최씨네 미로 탈출 — 꼬마 생쥐가 울타리 미로를 지나 치즈까지
   mount(el, api) -> { pause, onMute, destroy }   벽 비트: 1 위, 2 오른쪽, 4 아래, 8 왼쪽 */
(function () {
'use strict';
const W = 360, H = 640, AX = 12, AY = 66, AW = 336, AH = 500, ROUNDS = 3;
const SIZE = [{ n: '쉬움', s: '작은 미로', c: 6, r: 8 }, { n: '보통', s: '중간 미로', c: 8, r: 11 }, { n: '어려움', s: '큰 미로', c: 11, r: 15 }];
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];

function gen(cols, rows, rnd) { const w = new Uint8Array(cols * rows).fill(15), seen = new Uint8Array(cols * rows), st = [0]; seen[0] = 1;
  while (st.length) { const cur = st[st.length - 1], x = cur % cols, y = (cur - x) / cols, opt = [];
    for (let d = 0; d < 4; d++) { const nx = x + DX[d], ny = y + DY[d]; if (nx >= 0 && ny >= 0 && nx < cols && ny < rows && !seen[ny * cols + nx]) opt.push(d); }
    if (!opt.length) { st.pop(); continue; } const d = opt[Math.floor(rnd() * opt.length)], nx = x + DX[d], ny = y + DY[d], ni = ny * cols + nx; w[cur] &= ~(1 << d); w[ni] &= ~(1 << ((d + 2) % 4)); seen[ni] = 1; st.push(ni); }
  // 길을 조금 더 뚫어 막다른 길을 줄인다
  for (let i = 0; i < Math.floor(cols * rows * .06); i++) { const x = 1 + Math.floor(rnd() * (cols - 2)), y = 1 + Math.floor(rnd() * (rows - 2)), d = Math.floor(rnd() * 4), a = y * cols + x, b = (y + DY[d]) * cols + x + DX[d]; w[a] &= ~(1 << d); w[b] &= ~(1 << ((d + 2) % 4)); }
  return w; }
function path(w, cols, rows, from, to) { const prev = new Int32Array(cols * rows).fill(-1), q = [from]; prev[from] = from;
  for (let h = 0; h < q.length; h++) { const cur = q[h]; if (cur === to) break; const x = cur % cols, y = (cur - x) / cols; for (let d = 0; d < 4; d++) { if (w[cur] & (1 << d)) continue; const ni = (y + DY[d]) * cols + x + DX[d]; if (prev[ni] < 0) { prev[ni] = cur; q.push(ni); } } }
  const out = []; if (prev[to] < 0) return out; for (let p = to; p !== from; p = prev[p]) out.push(p); out.push(from); return out.reverse(); }

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('labyrinth');
  if (!document.getElementById('lbCss')) { const s = document.createElement('style'); s.id = 'lbCss'; s.textContent = '.lb .mk-ctl{justify-content:center}.lb .mk-ctl .mk-btn{flex:1;max-width:220px;font-size:16px}'; document.head.appendChild(s); }
  let size = M.clamp(data().size || 0, 0, 2), G = null, ptr = null, keyDir = -1;
  const k = M.make(el, api, { cls: 'lb', W, H, ctlH: 66, bg: '#2b6e3a', ctl: '<button class="mk-btn" data-a="hint" data-k="hint">길 보기</button>',
    on(a, t) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); else if (a === 'opt') { size = +t.dataset.v; api.save('labyrinth', { size }); } else if (a === 'hint') hint(); },
    key(e, down) { const d = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3 }[e.key]; if (d == null) return; if (down) keyDir = d; else if (keyDir === d) keyDir = -1; } });
  const c = k.c;

  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>최씨네 미로 탈출</h3><p>꼬마 생쥐를 치즈까지 데려다줘요!</p><div class="lab">미로 크기</div>${k.opts('size', SIZE.map((x, i) => [i, x.n, x.s]), size)}<div class="how">· 화면을 누르고 있으면 생쥐가 <b>손가락 쪽으로</b> 걸어가요.<br>· 가는 길에 <b>별</b>을 모으면 점수가 올라요.<br>· 길이 헷갈리면 <b>길 보기</b>를 눌러요. 미로마다 한 번!<br>· 미로 ${ROUNDS}개를 지나면 끝나요. 시간 제한은 없어요.</div><button class="go" data-a="start">시작하기</button><p>최고 ${k.fmt(d.best || 0)}점 · 탈출한 미로 ${d.done || 0}개</p>`); }
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); G = { round: 0, score: 0, stars: 0, secs: 0, over: false }; build(); k.card(null); k.play(true); k.msg('출발!', '치즈를 찾아가요', 1200); }
  function build() { const z = SIZE[size], cols = z.c, rows = z.r, cs = Math.min(AW / cols, AH / rows), w = gen(cols, rows, Math.random);
    Object.assign(G, { cols, rows, cs, ox: AX + (AW - cs * cols) / 2, oy: AY + (AH - cs * rows) / 2, w, cx: 0, cy: 0, px: 0, py: 0, mv: null, dir: 2, goal: cols * rows - 1, t: 0, hintT: 0, hintLeft: 1, sol: null, seen: new Uint8Array(cols * rows), items: [], fx: [], tx: null, ty: null, walk: 0, done: false });
    G.seen[0] = 1; const dead = []; for (let i = 1; i < cols * rows - 1; i++) { const b = w[i]; if ((b & 1 ? 1 : 0) + (b & 2 ? 1 : 0) + (b & 4 ? 1 : 0) + (b & 8 ? 1 : 0) === 3) dead.push(i); }
    while (G.items.length < 3) { const pool = dead.length ? dead : null, i = pool ? pool.splice(Math.floor(Math.random() * pool.length), 1)[0] : 1 + Math.floor(Math.random() * (cols * rows - 2)); if (!G.items.some(q => q.i === i)) G.items.push({ i, got: false }); }
    const hb = k.K('hint'); if (hb) { hb.disabled = false; hb.textContent = '길 보기 (1번)'; } }
  function hint() { if (!G || G.over || G.done || G.hintLeft <= 0) return; G.hintLeft--; G.sol = path(G.w, G.cols, G.rows, G.cy * G.cols + G.cx, G.goal); G.hintT = 3.2; k.tune([660, 880], .07, 'sine', .08); const hb = k.K('hint'); if (hb) { hb.disabled = true; hb.textContent = '길 보기 (다 썼어요)'; } }
  function step(d) { if (G.w[G.cy * G.cols + G.cx] & (1 << d)) return false; G.mv = { fx: G.cx, fy: G.cy, t: 0 }; G.cx += DX[d]; G.cy += DY[d]; G.dir = d; return true; }
  function arrive() { const i = G.cy * G.cols + G.cx; G.seen[i] = 1; k.blip('sine', 300 + (G.cx + G.cy) % 5 * 30, 340, .03, .025);
    const it = G.items.find(q => q.i === i && !q.got); if (it) { it.got = true; G.stars++; G.score += 30; G.fx.push({ txt: '+30', x: G.ox + (G.cx + .5) * G.cs, y: G.oy + (G.cy + .2) * G.cs, t: 0 }); k.tune([784, 1047, 1319], .06, 'triangle', .09); }
    if (i === G.goal) clear(); }
  function clear() { G.done = true; const sec = Math.floor(G.t), bonus = 100 + Math.max(0, (60 + size * 45) - sec) * 2; G.score += bonus; G.secs += sec; G.round++; k.tune([523, 659, 784, 1047], .1, 'triangle', .1); k.msg('치즈다! 냠냠', `+${bonus}점`, 1300);
    k.later(() => { if (G.round >= ROUNDS) return over(); build(); k.msg(`미로 ${G.round + 1}`, `${ROUNDS}개 중 ${G.round + 1}번째`, 1100); }, 1500); }
  function over() { G.over = true; const d = data(), pts = G.score, prev = d.best || 0; api.save('labyrinth', { best: Math.max(d.best || 0, pts), done: (d.done || 0) + ROUNDS }); const best = api.result('labyrinth', pts);
    k.play(false); k.result(pts > prev ? '새 기록이에요!' : '미로 탈출 성공!', `${SIZE[size].n} 미로 ${ROUNDS}개를 모두 지났어요.`, [[k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수'], [`${G.stars}개`, '모은 별'], [`${G.secs}초`, '걸린 시간']]); }

  const aim = e => { const p = k.pt(e); if (G) { G.tx = p.x; G.ty = p.y; } };
  k.cv.addEventListener('pointerdown', e => { k.audio(); ptr = e.pointerId; try { k.cv.setPointerCapture(ptr); } catch (x) {} aim(e); });
  k.cv.addEventListener('pointermove', e => { if (e.pointerId === ptr) aim(e); });
  const up = e => { if (e.pointerId === ptr) { ptr = null; if (G) G.tx = null; } }; k.cv.addEventListener('pointerup', up); k.cv.addEventListener('pointercancel', up);

  function pick() { if (keyDir >= 0) { if (step(keyDir)) return; }
    if (G.tx == null) return; const dx = (G.tx - G.ox) / G.cs - (G.cx + .5), dy = (G.ty - G.oy) / G.cs - (G.cy + .5); if (Math.abs(dx) < .45 && Math.abs(dy) < .45) return;
    const hd = dx > 0 ? 1 : 3, vd = dy > 0 ? 2 : 0, first = Math.abs(dx) > Math.abs(dy) ? [hd, vd] : [vd, hd], amt = Math.abs(dx) > Math.abs(dy) ? [Math.abs(dx), Math.abs(dy)] : [Math.abs(dy), Math.abs(dx)];
    if (amt[0] >= .45 && step(first[0])) return; if (amt[1] >= .45) step(first[1]); }
  function mouse(x, y, s, dir, walk) { c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, s * .34, s * .32, s * .1, 0, 0, 7); c.fill(); c.rotate([0, 1.571, 3.1416, -1.571][dir]); const b = Math.sin(walk * 18) * s * .03;
    c.strokeStyle = '#f783ac'; c.lineWidth = s * .07; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, s * .26); c.quadraticCurveTo(s * .2 + b * 4, s * .42, s * .02, s * .5); c.stroke();
    c.fillStyle = '#adb5bd'; c.strokeStyle = '#495057'; c.lineWidth = Math.max(1.2, s * .05); c.beginPath(); c.ellipse(0, s * .04, s * .25, s * .31, 0, 0, 7); c.fill(); c.stroke();
    for (const q of [-1, 1]) { c.fillStyle = '#adb5bd'; c.beginPath(); c.arc(q * s * .2, -s * .1 + b, s * .13, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#ffc9de'; c.beginPath(); c.arc(q * s * .2, -s * .1 + b, s * .07, 0, 7); c.fill(); }
    c.fillStyle = '#ced4da'; c.beginPath(); c.ellipse(0, -s * .2, s * .15, s * .19, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#212529'; c.beginPath(); c.arc(-s * .07, -s * .24, s * .03, 0, 7); c.arc(s * .07, -s * .24, s * .03, 0, 7); c.fill(); c.fillStyle = '#f06595'; c.beginPath(); c.arc(0, -s * .38, s * .04, 0, 7); c.fill(); c.restore(); }
  function cheese(x, y, s, now) { c.save(); c.translate(x, y + Math.sin(now * 3) * s * .04); c.shadowColor = '#ffe066'; c.shadowBlur = 12 + Math.sin(now * 5) * 5; c.fillStyle = '#ffd43b'; c.strokeStyle = '#b07a00'; c.lineWidth = Math.max(1.4, s * .05); c.lineJoin = 'round'; c.beginPath(); c.moveTo(-s * .32, s * .22); c.lineTo(s * .32, s * .22); c.lineTo(s * .32, -s * .04); c.lineTo(-s * .32, -s * .26); c.closePath(); c.fill(); c.shadowBlur = 0; c.stroke(); c.fillStyle = '#f08c00'; c.beginPath(); c.arc(-s * .1, s * .06, s * .07, 0, 7); c.arc(s * .14, s * .1, s * .05, 0, 7); c.arc(s * .06, -s * .04, s * .04, 0, 7); c.fill(); c.restore(); }
  function star(x, y, r, now) { c.save(); c.translate(x, y); c.rotate(Math.sin(now * 2 + x) * .3); c.fillStyle = '#ffd43b'; c.strokeStyle = '#b07a00'; c.lineWidth = 1.5; c.beginPath(); for (let q = 0; q < 10; q++) { const a = q * .6283 - 1.571, rr = q % 2 ? r * .45 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill(); c.stroke(); c.restore(); }

  k.loop((dt, now) => {
    const g0 = c.createLinearGradient(0, 0, 0, H); g0.addColorStop(0, '#3f9950'); g0.addColorStop(1, '#236b34'); c.fillStyle = g0; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc((i * 97) % W, (i * 173) % H, 3 + i % 4, 0, 7); c.fill(); }
    if (!G) return; const { cols, rows, cs, ox, oy, w } = G;
    if (dt && !G.over && !G.done) { G.t += dt; if (G.hintT > 0) G.hintT -= dt;
      if (G.mv) { G.mv.t += dt * 7.5; G.walk += dt; if (G.mv.t >= 1) { G.mv = null; arrive(); if (!G.done && !G.over) pick(); } } else pick(); }
    const mt = G.mv ? Math.min(1, G.mv.t) : 1; G.px = G.mv ? G.mv.fx + (G.cx - G.mv.fx) * mt : G.cx; G.py = G.mv ? G.mv.fy + (G.cy - G.mv.fy) * mt : G.cy;
    c.fillStyle = 'rgba(0,0,0,.22)'; M.rr(c, ox - 4, oy, cs * cols + 12, cs * rows + 10, 12); c.fill(); c.fillStyle = '#fff4d6'; M.rr(c, ox - 6, oy - 6, cs * cols + 12, cs * rows + 12, 12); c.fill();
    for (let i = 0; i < cols * rows; i++) { const x = i % cols, y = (i - x) / cols; if ((x + y) % 2) { c.fillStyle = 'rgba(214,170,100,.13)'; c.fillRect(ox + x * cs, oy + y * cs, cs, cs); } if (G.seen[i]) { c.fillStyle = 'rgba(255,146,43,.3)'; c.beginPath(); c.arc(ox + (x + .5) * cs, oy + (y + .5) * cs, cs * .09, 0, 7); c.fill(); } }
    if (G.hintT > 0 && G.sol) { c.strokeStyle = `rgba(255,107,107,${Math.min(1, G.hintT) * .75})`; c.lineWidth = cs * .2; c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash([cs * .05, cs * .36]); c.lineDashOffset = -now * 40; c.beginPath(); G.sol.forEach((p, n) => { const x = ox + (p % cols + .5) * cs, y = oy + (Math.floor(p / cols) + .5) * cs; n ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); c.setLineDash([]); }
    // 울타리
    for (const [col, lw] of [['#1f6f33', Math.max(5, cs * .2)], ['#51cf66', Math.max(2, cs * .08)]]) { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath();
      for (let i = 0; i < cols * rows; i++) { const x = i % cols, y = (i - x) / cols, l = ox + x * cs, t = oy + y * cs; if (w[i] & 1) { c.moveTo(l, t); c.lineTo(l + cs, t); } if (w[i] & 8) { c.moveTo(l, t); c.lineTo(l, t + cs); } if (y === rows - 1 && (w[i] & 4)) { c.moveTo(l, t + cs); c.lineTo(l + cs, t + cs); } if (x === cols - 1 && (w[i] & 2)) { c.moveTo(l + cs, t); c.lineTo(l + cs, t + cs); } } c.stroke(); }
    for (const it of G.items) if (!it.got) star(ox + (it.i % cols + .5) * cs, oy + (Math.floor(it.i / cols) + .5) * cs, cs * .28, now);
    if (!G.done) cheese(ox + (cols - .5) * cs, oy + (rows - .5) * cs, cs, now);
    mouse(ox + (G.px + .5) * cs, oy + (G.py + .5) * cs, cs, G.dir, G.mv ? G.walk : 0);
    for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; if (f.t > .8) { G.fx.splice(i, 1); continue; } M.text(c, k, f.txt, f.x, f.y - f.t * 30, 17, '#ffd43b', 'center', '#1f5c33'); }
    c.fillStyle = 'rgba(8,38,18,.85)'; M.rr(c, 8, 8, 292, 44, 14); c.fill(); M.text(c, k, k.fmt(G.score), 22, 31, 22, '#fff', 'left'); M.text(c, k, `미로 ${Math.min(ROUNDS, G.round + 1)}/${ROUNDS}`, 160, 31, 15, '#b2f2bb'); M.text(c, k, `${Math.floor(G.t)}초`, 268, 31, 15, '#ffd43b');
  });
  menu(); window.ChoiGames.labyrinth._t.cur = () => G;
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.labyrinth = { mount, _t: { gen, path } };
})();

/* 최씨네 길 건너기 — 병아리가 찻길과 강을 건너 멀리멀리
   mount(el, api) -> { pause, onMute, destroy }   줄 번호는 위로 갈수록 커진다 */
(function () {
'use strict';
const W = 360, H = 640, CS = 40, COLS = 9, FOOT = 520;   // FOOT: 병아리가 서는 화면 높이
const CARS = ['#e03131', '#1c7ed6', '#f08c00', '#7950f2', '#0c8599', '#d6336c', '#fff'];

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('cross');
  const k = M.make(el, api, { cls: 'cx', W, H, bg: '#69b34c', ctlH: 70, ctl: '<button class="mk-btn" data-a="mv" data-v="3" style="flex:1;font-size:22px">◀</button><button class="mk-btn" data-a="mv" data-v="0" style="flex:1.4;font-size:17px">▲ 앞으로</button><button class="mk-btn" data-a="mv" data-v="1" style="flex:1;font-size:22px">▶</button>',
    on(a, t) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); else if (a === 'mv') hop(+t.dataset.v); },
    key(e, down) { if (!down) return; const d = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3, ' ': 0 }[e.key]; if (d != null) hop(d); } });
  const c = k.c; let G = null, sw = null;

  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>최씨네 길 건너기</h3><p>병아리를 멀리멀리 데려가요!</p><div class="how">· 화면을 <b>톡</b> 누르면 앞으로 한 칸 가요.<br>· 옆으로 가려면 <b>옆으로 밀거나</b> 아래 화살표를 눌러요.<br>· <b>찻길</b>에서는 차를 피하고, <b>강</b>에서는 통나무를 타요.<br>· 부딪히거나 물에 빠지면 하트가 줄어요. 하트는 3개!</div><button class="go" data-a="start">시작하기</button><p>가장 멀리 ${d.far || 0}칸 · 최고 ${k.fmt(d.best || 0)}점</p>`); }
  function lane(r) { if (r < 3) return { type: 'grass', deco: r === 0 ? [] : mkDeco(r) }; const L = G.lanes, prev = L[r - 1], lv = Math.min(1, r / 90);
    if (G.plan <= 0) { G.kind = G.kind === 'grass' ? (Math.random() < .62 || r < 8 ? 'road' : 'river') : 'grass'; G.plan = G.kind === 'grass' ? (Math.random() < .3 ? 2 : 1) : 1 + Math.floor(Math.random() * (2 + lv * 2)); if (G.kind === 'river') G.plan = Math.min(G.plan, 2); }
    G.plan--; const dir = prev && prev.type === G.kind ? -prev.dir : (Math.random() < .5 ? 1 : -1);
    if (G.kind === 'grass') return { type: 'grass', deco: mkDeco(r), coin: Math.random() < .45 ? Math.floor(Math.random() * COLS) : -1 };
    if (G.kind === 'road') { const sp = 46 + Math.random() * 44 + lv * 50, n = 2 + (Math.random() < .35 + lv * .3 ? 1 : 0), items = []; let x = Math.random() * 80; for (let i = 0; i < n; i++) { const w = Math.random() < .25 ? 76 : 52; items.push({ x, w, col: CARS[Math.floor(Math.random() * CARS.length)] }); x += w + 96 + Math.random() * 70; } return { type: 'road', dir, sp, items, span: Math.max(W + 280, x + 40), coin: Math.random() < .25 ? Math.floor(Math.random() * COLS) : -1 }; }
    const sp = 30 + Math.random() * 22 + lv * 22, items = []; let x = Math.random() * 40; for (let i = 0; i < 4; i++) { const w = 96 + Math.floor(Math.random() * 2) * 34; items.push({ x, w }); x += w + 54 + Math.random() * 34; } return { type: 'river', dir, sp, items, span: Math.max(W + 280, x) }; }
  function mkDeco(r) { const out = []; for (let i = 0; i < 3; i++) if (Math.random() < .55) out.push({ x: Math.random() * W, k: Math.floor(Math.random() * 3) }); return out; }
  const L = r => { while (G.lanes.length <= r) G.lanes.push(lane(G.lanes.length)); return G.lanes[r]; };
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); G = { lanes: [], plan: 0, kind: 'grass', row: 1, x: 4 * CS + CS / 2, hopT: 1, fromX: 0, fromRow: 1, face: 0, far: 1, safe: 1, hearts: 3, coins: 0, cam: 1, dead: 0, over: false, fx: [], t: 0, inv: 0 }; G.fromX = G.x; L(24); k.card(null); k.play(true); k.msg('출발!', '톡 눌러 앞으로 가요', 1200); }
  const itemX = (ln, it, t) => { const v = ((it.x + ln.dir * ln.sp * t) % ln.span + ln.span) % ln.span; return v - 140; };
  function hop(d) { if (!G || G.over || k.paused || G.hopT < 1 || G.dead > 0) return; k.audio(); let row = G.row, x = G.x; if (d === 0) row++; else if (d === 2) { if (row <= Math.max(0, G.far - 4)) return; row--; } else x += d === 1 ? CS : -CS;
    if ((d === 1 || d === 3) && (x < CS / 2 - 1 || x > W - CS / 2 + 1)) return; if (L(row).type !== 'river' && d !== 1 && d !== 3) x = Math.round((x - CS / 2) / CS) * CS + CS / 2; x = M.clamp(x, CS / 2, W - CS / 2);
    G.fromX = G.x; G.fromRow = G.row; G.x = x; G.row = row; G.hopT = 0; G.face = d; k.blip('sine', 420, 640, .07, .06); }
  function die(why) { if (G.dead > 0 || G.inv > 0) return; G.hearts--; G.dead = 1; G.why = why; k.blip('sawtooth', 300, 70, .35, .13); if (why === 'water') k.noise(.3, .2, 900); else k.noise(.15, .25, 300);
    for (let i = 0; i < 12; i++) { const a = Math.random() * 6.28, s = 50 + Math.random() * 130; G.fx.push({ x: G.x, row: G.row, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, col: why === 'water' ? '#a5d8ff' : '#ffe066' }); } }
  function land() { const ln = L(G.row); if (G.row > G.far) { G.far = G.row; if (G.far % 25 === 0) { k.msg(`${G.far}칸!`, '아주 멀리 왔어요', 900); k.tune([659, 784, 988], .07, 'triangle', .09); } } if (ln.type === 'grass') { G.safe = G.row; G.x = Math.round((G.x - CS / 2) / CS) * CS + CS / 2; }
    if (ln.coin >= 0 && Math.abs(ln.coin * CS + CS / 2 - G.x) < CS * .6) { ln.coin = -1; G.coins++; G.fx.push({ txt: '+20', x: G.x, row: G.row, t: 0 }); k.tune([988, 1319], .05, 'triangle', .09); } L(G.row + 22); }
  function over() { G.over = true; const d = data(), pts = G.far * 10 + G.coins * 20, prev = d.far || 0; api.save('cross', { best: Math.max(d.best || 0, pts), far: Math.max(prev, G.far) }); const best = api.result('cross', pts); k.tune([392, 330, 262], .16, 'sine');
    k.later(() => { k.play(false); k.result(G.far > prev ? '새 기록이에요!' : '수고했어요!', `${G.far}칸까지 건너갔어요.`, [[G.far + '칸', '건너간 거리'], [G.coins + '개', '모은 동전'], [k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수']]); }, 900); }
  k.cv.addEventListener('pointerdown', e => { k.audio(); sw = { id: e.pointerId, p: k.pt(e), done: false }; });
  k.cv.addEventListener('pointermove', e => { if (!sw || sw.id !== e.pointerId || sw.done) return; const p = k.pt(e), dx = p.x - sw.p.x, dy = p.y - sw.p.y; if (Math.hypot(dx, dy) < 26) return; sw.done = true; hop(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0)); });
  k.cv.addEventListener('pointerup', e => { if (sw && sw.id === e.pointerId) { if (!sw.done) hop(0); sw = null; } }); k.cv.addEventListener('pointercancel', () => { sw = null; });

  function chick(x, y, face, hopA, now) { c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 13, 13 - hopA * 4, 5 - hopA * 2, 0, 0, 7); c.fill(); c.translate(0, -hopA * 14); const sq = 1 + hopA * .12; c.scale(1 / sq, sq);
    c.fillStyle = '#ffd43b'; c.strokeStyle = '#b07a00'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 14, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#ffe066'; c.beginPath(); c.arc(-4, -5, 5, 0, 7); c.fill();
    const fx = face === 1 ? 5 : face === 3 ? -5 : 0, fy = face === 2 ? 4 : face === 0 ? -4 : 0; c.fillStyle = '#ff922b'; c.beginPath(); c.moveTo(fx - 4, fy + 2); c.lineTo(fx + 4, fy + 2); c.lineTo(fx + (face === 1 ? 7 : face === 3 ? -7 : 0), fy + (face === 2 ? 8 : face === 0 ? -5 : 7)); c.closePath(); c.fill();
    c.fillStyle = '#212529'; c.beginPath(); c.arc(fx - 5, fy - 3, 2.2, 0, 7); c.arc(fx + 5, fy - 3, 2.2, 0, 7); c.fill(); c.fillStyle = '#ff6b6b'; c.beginPath(); c.arc(0, -14, 3.5, 0, 7); c.arc(-4, -13, 2.5, 0, 7); c.arc(4, -13, 2.5, 0, 7); c.fill(); c.restore(); }
  function drawCar(x, y, w, col, dir) { c.fillStyle = 'rgba(0,0,0,.25)'; M.rr(c, x + 2, y - 11, w, 28, 8); c.fill(); c.fillStyle = col; M.rr(c, x, y - 14, w, 28, 8); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1.5; c.stroke(); const fr = dir > 0 ? x + w * .56 : x + w * .22; c.fillStyle = 'rgba(190,230,255,.95)'; M.rr(c, fr, y - 10, w * .22, 20, 4); c.fill(); c.fillStyle = 'rgba(0,0,0,.2)'; M.rr(c, dir > 0 ? x + w * .16 : x + w * .6, y - 10, w * .22, 20, 4); c.fill(); c.fillStyle = '#fff3bf'; const hx = dir > 0 ? x + w - 4 : x + 1; c.fillRect(hx, y - 11, 3, 6); c.fillRect(hx, y + 5, 3, 6); c.fillStyle = '#212529'; for (const wx of [x + 8, x + w - 16]) { c.fillRect(wx, y - 17, 9, 4); c.fillRect(wx, y + 13, 9, 4); } }

  k.loop((dt, now) => {
    c.fillStyle = '#69b34c'; c.fillRect(0, 0, W, H); if (!G) return;
    if (dt && !G.over) { G.t += dt; if (G.inv > 0) G.inv -= dt;
      if (G.dead > 0) { G.dead -= dt * 1.4; if (G.dead <= 0) { G.dead = 0; if (G.hearts <= 0) over(); else { G.row = G.safe; G.x = 4 * CS + CS / 2; G.fromX = G.x; G.fromRow = G.row; G.hopT = 1; G.inv = 1.4; k.msg(G.why === 'water' ? '풍덩!' : '쿵!', `하트 ${G.hearts}개 남았어요`, 900); } } }
      else { if (G.hopT < 1) { G.hopT = Math.min(1, G.hopT + dt / .13); if (G.hopT >= 1) land(); }
        const ln = L(G.row); if (G.hopT >= 1) { if (ln.type === 'river') { let on = null; for (const it of ln.items) { const x = itemX(ln, it, G.t); if (G.x > x - 4 && G.x < x + it.w + 4) on = it; } if (!on) die('water'); else { G.x += ln.dir * ln.sp * dt; if (G.x < 4 || G.x > W - 4) die('water'); } }
          else if (ln.type === 'road') for (const it of ln.items) { const x = itemX(ln, it, G.t); if (G.x + 10 > x && G.x - 10 < x + it.w) die('car'); } }
        else { const a = L(G.fromRow), b = ln; if (b.type === 'road' && G.hopT > .5) for (const it of b.items) { const x = itemX(b, it, G.t); if (G.x + 9 > x && G.x - 9 < x + it.w) die('car'); } } }
      G.cam += (Math.max(G.row, 1) - G.cam) * Math.min(1, dt * 6); }
    const yOf = r => FOOT - (r - G.cam) * CS, lo = Math.max(0, Math.floor(G.cam - 4)), hi = Math.ceil(G.cam + 14);
    for (let r = lo; r <= hi; r++) { const ln = L(r), y = yOf(r), t = y - CS / 2;
      if (ln.type === 'grass') { c.fillStyle = r % 2 ? '#74c15a' : '#69b34c'; c.fillRect(0, t, W, CS + .5); for (const d of ln.deco) { if (d.k === 0) { c.fillStyle = '#fff'; for (let q = 0; q < 5; q++) { c.beginPath(); c.arc(d.x + Math.cos(q * 1.257) * 4, y + 6 + Math.sin(q * 1.257) * 4, 2.6, 0, 7); c.fill(); } c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(d.x, y + 6, 2.4, 0, 7); c.fill(); } else if (d.k === 1) { c.strokeStyle = '#4a9a38'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(d.x, y + 12); c.lineTo(d.x - 4, y + 2); c.moveTo(d.x, y + 12); c.lineTo(d.x + 1, y); c.moveTo(d.x, y + 12); c.lineTo(d.x + 5, y + 3); c.stroke(); } else { c.fillStyle = '#adb5bd'; c.beginPath(); c.ellipse(d.x, y + 8, 7, 5, 0, 0, 7); c.fill(); } } }
      else if (ln.type === 'road') { c.fillStyle = '#4a4f57'; c.fillRect(0, t, W, CS + .5); const up = L(r + 1).type === 'road'; if (up) { c.fillStyle = 'rgba(255,255,255,.55)'; for (let x = 8; x < W; x += 44) c.fillRect(x, t - 1.5, 22, 3); } else { c.fillStyle = '#dee2e6'; c.fillRect(0, t, W, 3); } if (r === 0 || L(r - 1).type !== 'road') { c.fillStyle = '#dee2e6'; c.fillRect(0, t + CS - 3, W, 3); } }
      else { c.fillStyle = '#3b9ae0'; c.fillRect(0, t, W, CS + .5); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 2; for (let q = 0; q < 4; q++) { const wx = ((q * 110 + r * 37 + now * 18 * ln.dir) % (W + 40) + W + 40) % (W + 40) - 20; c.beginPath(); c.moveTo(wx, y + (q % 2 ? 8 : -8)); c.quadraticCurveTo(wx + 8, y + (q % 2 ? 4 : -12), wx + 16, y + (q % 2 ? 8 : -8)); c.stroke(); } }
      if (r === 0) { c.fillStyle = '#4a9a38'; c.fillRect(0, t + CS, W, 200); }
      if (ln.coin >= 0) { const cx = ln.coin * CS + CS / 2, sx = Math.abs(Math.cos(now * 3 + r)); c.fillStyle = '#ffd43b'; c.strokeStyle = '#b07a00'; c.lineWidth = 2; c.beginPath(); c.ellipse(cx, y, 9 * sx + 1.5, 9, 0, 0, 7); c.fill(); c.stroke(); } }
    for (let r = lo; r <= hi; r++) { const ln = L(r), y = yOf(r); if (ln.type === 'river') for (const it of ln.items) { const x = itemX(ln, it, G.t); c.fillStyle = 'rgba(0,0,0,.2)'; M.rr(c, x + 2, y - 11, it.w, 28, 12); c.fill(); c.fillStyle = '#a0683a'; M.rr(c, x, y - 14, it.w, 28, 12); c.fill(); c.strokeStyle = '#6b4220'; c.lineWidth = 2; c.stroke(); c.strokeStyle = 'rgba(70,40,16,.5)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 14, y - 5); c.lineTo(x + it.w - 22, y - 5); c.moveTo(x + 24, y + 5); c.lineTo(x + it.w - 12, y + 5); c.stroke(); c.fillStyle = '#d9a066'; c.beginPath(); c.ellipse(x + it.w - 7, y, 5, 10, 0, 0, 7); c.fill(); } }
    const hp = G.hopT, e = hp < 1 ? hp : 1, px = G.fromX + (G.x - G.fromX) * (hp < 1 ? e : 1), prow = G.fromRow + (G.row - G.fromRow) * e, py = yOf(hp < 1 ? prow : G.row);
    if (G.dead > 0) { c.globalAlpha = Math.max(0, G.dead); c.save(); c.translate(hp < 1 ? px : G.x, py); c.rotate((1 - G.dead) * 5); c.translate(-(hp < 1 ? px : G.x), -py); chick(hp < 1 ? px : G.x, py, G.face, 0, now); c.restore(); c.globalAlpha = 1; }
    else if (!(G.inv > 0 && Math.floor(now * 12) % 2)) chick(hp < 1 ? px : G.x, py, G.face, hp < 1 ? Math.sin(hp * Math.PI) : 0, now);
    for (let r = lo; r <= hi; r++) { const ln = L(r), y = yOf(r); if (ln.type === 'road') for (const it of ln.items) drawCar(itemX(ln, it, G.t), y, it.w, it.col, ln.dir); }
    for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; if (f.t > .8) { G.fx.splice(i, 1); continue; } const y = yOf(f.row); if (f.txt) { M.text(c, k, f.txt, f.x, y - 20 - f.t * 30, 17, '#ffd43b', 'center', '#2b5a1c'); continue; } c.globalAlpha = 1 - f.t / .8; c.fillStyle = f.col; c.beginPath(); c.arc(f.x + f.vx * f.t, y + f.vy * f.t, 4, 0, 7); c.fill(); c.globalAlpha = 1; }
    c.fillStyle = 'rgba(14,40,10,.86)'; M.rr(c, 8, 8, 292, 44, 14); c.fill(); M.text(c, k, `${G.far}칸`, 22, 31, 22, '#fff', 'left'); M.text(c, k, `동전 ${G.coins}`, 160, 31, 15, '#ffd43b'); for (let i = 0; i < 3; i++) M.text(c, k, '♥', 286 - i * 20, 32, 19, i < G.hearts ? '#ff6b6b' : 'rgba(255,255,255,.25)');
  });
  menu();
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.cross = { mount };
})();

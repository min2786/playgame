/* 최씨네 게임장 · 테트리스 어드벤처 (8×8 블록 맞추기, 케이크 블록) */
(() => {
const CSS = `
.tb{position:absolute;inset:0;overflow:hidden;background:radial-gradient(120% 80% at 50% 0%,#fff3f1,#f6dcd8 60%,#efcfcb);font-family:Jua,sans-serif;color:#6b4a3e;user-select:none;-webkit-user-select:none;touch-action:none}
.tb canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.tb .top{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;padding:10px 14px;z-index:2;pointer-events:none}
.tb .best{display:flex;align-items:center;gap:6px;font-size:18px;color:#a88b5c}
.tb .best svg{width:24px;height:18px}
.tb .sp{flex:1}
.tb .ic{pointer-events:auto;width:46px;height:46px;border:0;border-radius:14px;background:rgba(255,255,255,.7);display:grid;place-items:center;cursor:pointer;color:#8a6a5c;box-shadow:0 3px 0 rgba(150,100,90,.25)}
.tb .ic svg{width:24px;height:24px}
.tb .score{position:absolute;left:0;right:0;text-align:center;z-index:2;pointer-events:none;font:400 64px/1 "Black Han Sans",Jua,sans-serif;background:linear-gradient(90deg,#8fd3ff,#c79bff,#ff9fd8,#ffd36b,#8fe8c8,#8fd3ff);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 rgba(255,255,255,.9)) drop-shadow(0 6px 10px rgba(160,110,200,.35));animation:tbrb 6s linear infinite}
.tb .score.bump{animation:tbrb 6s linear infinite,tbbump .25s ease-out}
@keyframes tbrb{to{background-position:200% 0}}
@keyframes tbbump{40%{transform:scale(1.14)}}
.tb .combo{position:absolute;left:0;right:0;text-align:center;z-index:3;pointer-events:none;font:400 46px/1.1 "Black Han Sans",Jua,sans-serif;color:#fff;-webkit-text-stroke:3px #9b5de5;paint-order:stroke fill;text-shadow:0 0 18px rgba(190,120,255,.9),0 5px 0 #6a2fb8;opacity:0;transform:scale(.6);transition:opacity .18s,transform .18s}
.tb .combo.on{opacity:1;transform:none}
.tb .combo small{display:block;font:400 22px/1.3 Jua,sans-serif;-webkit-text-stroke:2px #9b5de5}
.tb .card{position:absolute;inset:0;z-index:4;display:grid;place-items:center;padding:16px;background:rgba(120,70,60,.35)}
.tb .card[hidden]{display:none}
.tb .pan{background:#fff8f4;border-radius:26px;padding:22px 20px;max-width:360px;width:100%;text-align:center;box-shadow:0 8px 0 rgba(150,90,80,.35);display:grid;gap:12px}
.tb .pan h3{margin:0;font:400 34px/1.1 "Black Han Sans",Jua,sans-serif;color:#e0638f}
.tb .pan p{margin:0;font-size:17px;line-height:1.5}
.tb .go{border:0;border-radius:16px;min-height:54px;font:inherit;font-size:21px;color:#fff;background:linear-gradient(#ff9fc4,#f06a9c);box-shadow:0 5px 0 #c2456f;cursor:pointer}
.tb .ghost{border:0;border-radius:16px;min-height:48px;font:inherit;font-size:18px;color:#8a6a5c;background:#f3e4de;box-shadow:0 4px 0 #dcc4bb;cursor:pointer}
.tb .go:active,.tb .ghost:active{transform:translateY(3px)}
`;
const N = 8;
const FLAVORS = [
  { top: '#ffd1dc', drip: '#ff9fbd', dot: ['#fff', '#ff6f9c', '#ffd36b'] },   // 딸기
  { top: '#c9f2e0', drip: '#86d9b7', dot: ['#fff', '#ff8fb5', '#7cc6ff'] },   // 민트
  { top: '#fff0b8', drip: '#ffd36b', dot: ['#fff', '#ff8fb5', '#9fd8ff'] },   // 바닐라
  { top: '#c99a7a', drip: '#8a5a44', dot: ['#fff', '#ffd36b', '#ff8fb5'] },   // 초코
  { top: '#d9ccff', drip: '#a98cf0', dot: ['#fff', '#ffd36b', '#ff8fb5'] }    // 블루베리
];
// 조각 모양 (블록 맞추기에서 자주 나오는 것들)
const SHAPES = [
  [[1]], [[1, 1]], [[1], [1]], [[1, 1, 1]], [[1], [1], [1]], [[1, 1, 1, 1]], [[1], [1], [1], [1]], [[1, 1, 1, 1, 1]], [[1], [1], [1], [1], [1]],
  [[1, 1], [1, 1]], [[1, 1, 1], [1, 1, 1], [1, 1, 1]], [[1, 1, 1], [1, 1, 1]], [[1, 1], [1, 1], [1, 1]],
  [[1, 0], [1, 1]], [[0, 1], [1, 1]], [[1, 1], [1, 0]], [[1, 1], [0, 1]],
  [[1, 0, 0], [1, 1, 1]], [[0, 0, 1], [1, 1, 1]], [[1, 1, 1], [1, 0, 0]], [[1, 1, 1], [0, 0, 1]],
  [[1, 1], [1, 0], [1, 0]], [[1, 1], [0, 1], [0, 1]], [[1, 0], [1, 0], [1, 1]], [[0, 1], [0, 1], [1, 1]],
  [[1, 1, 1], [0, 1, 0]], [[0, 1, 0], [1, 1, 1]], [[1, 0], [1, 1], [1, 0]], [[0, 1], [1, 1], [0, 1]],
  [[1, 1, 0], [0, 1, 1]], [[0, 1, 1], [1, 1, 0]], [[1, 0], [1, 1], [0, 1]], [[0, 1], [1, 1], [1, 0]],
  [[1, 0, 0], [1, 0, 0], [1, 1, 1]], [[0, 0, 1], [0, 0, 1], [1, 1, 1]], [[1, 1, 1], [1, 0, 0], [1, 0, 0]], [[1, 1, 1], [0, 0, 1], [0, 0, 1]]
];
const W8 = SHAPES.map(s => { const n = s.flat().filter(Boolean).length; return n === 1 ? 2 : n <= 3 ? 5 : n <= 5 ? 6 : n === 6 ? 2 : 1; });
const CROWN = '<svg viewBox="0 0 24 18" aria-hidden="true"><path d="M2 16 L3 5 L8 9 L12 2 L16 9 L21 5 L22 16Z" fill="#f2c14e" stroke="#c8962a" stroke-width="1.4" stroke-linejoin="round"/></svg>';
const GEAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19.4 13a7.5 7.5 0 0 0 0-2l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-1.7-1L15 3.5h-4l-.4 2.5a7.6 7.6 0 0 0-1.7 1l-2.4-1-2 3.4L6.6 11a7.5 7.5 0 0 0 0 2l-2 1.6 2 3.4 2.4-1a7.6 7.6 0 0 0 1.7 1l.4 2.5h4l.4-2.5a7.6 7.6 0 0 0 1.7-1l2.4 1 2-3.4zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z"/></svg>';

function mount(el, api, opts = {}) {
  if (!document.getElementById('tb-css')) { const s = document.createElement('style'); s.id = 'tb-css'; s.textContent = CSS; document.head.appendChild(s); }
  el.innerHTML = `<div class="tb"><canvas aria-label="블록 맞추기 판"></canvas>
    <div class="top"><span class="best">${CROWN}<span data-k="best">0</span></span><span class="sp"></span><button class="ic" data-a="pause" aria-label="잠깐 멈춤">${GEAR}</button></div>
    <div class="score" data-k="score" aria-live="polite">0</div><div class="combo" data-k="combo"></div>
    <div class="card" data-k="card" hidden><div class="pan" data-k="pan"></div></div></div>`;
  const root = el.firstElementChild, q = s => root.querySelector(s), K = k => q(`[data-k="${k}"]`);
  const cv = q('canvas'), ctx = cv.getContext('2d'), sfx = api.sfx;
  let W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1), cell = 40, bx = 0, by = 0, trayY = 0, slotW = 0;
  let grid, tray, score, shown, streak, sinceClear, state = 'play', drag = null, fx = [], pops = [], raf = 0, last = 0, t = 0, comboT = 0, tiles = [];
  const data = () => api.data('tetris');

  /* ---------- 케이크 블록 한 칸 (미리 그려 두기) ---------- */
  function makeTile(f, s) {
    const c = document.createElement('canvas'); c.width = c.height = Math.ceil(s * dpr); const x = c.getContext('2d'); x.scale(dpr, dpr);
    const r = s * .16, p = s * .04, w = s - p * 2;
    rr(x, p, p, w, w, r); x.fillStyle = '#f4e3cf'; x.fill();                               // 빵
    const g = x.createLinearGradient(0, p, 0, s - p); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(180,130,90,.25)'); x.fillStyle = g; rr(x, p, p, w, w, r); x.fill();
    x.fillStyle = '#e7cfb3'; x.fillRect(p + r * .4, s * .62, w - r * .8, s * .06);           // 크림 층
    x.save(); rr(x, p, p, w, w, r); x.clip();                                               // 위쪽 크림과 흘러내림
    x.fillStyle = f.drip; x.beginPath(); x.moveTo(p, p); x.lineTo(s - p, p); x.lineTo(s - p, s * .44);
    for (let i = 4; i >= 0; i--) { const cx = p + w * (i + .5) / 5, d = s * (.44 + (i % 2 ? .1 : .02)); x.quadraticCurveTo(cx + w * .1, d + s * .08, cx, d); x.quadraticCurveTo(cx - w * .1, d - s * .06, p + w * i / 5, s * .42); }
    x.closePath(); x.fill();
    x.fillStyle = f.top; x.fillRect(p, p, w, s * .3);
    x.fillStyle = 'rgba(255,255,255,.65)'; rr(x, p + s * .1, p + s * .06, w * .5, s * .08, s * .04); x.fill();
    const seed = f.top.length * 7; for (let i = 0; i < 5; i++) { x.fillStyle = f.dot[i % 3]; x.save(); x.translate(p + w * ((i * 37 + seed) % 90 / 100 + .05), p + s * (.1 + ((i * 53) % 18) / 100)); x.rotate(i); x.fillRect(-s * .035, -s * .012, s * .07, s * .024); x.restore(); }
    x.restore();
    x.strokeStyle = 'rgba(120,80,60,.25)'; x.lineWidth = 1; rr(x, p + .5, p + .5, w - 1, w - 1, r); x.stroke();
    return c;
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  function size() {
    const r = root.getBoundingClientRect(); W = r.width; H = r.height; if (!W) return;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const topH = Math.min(150, H * .2), trayH = Math.min(170, H * .24);
    cell = Math.floor(Math.min((W - 36) / N, (H - topH - trayH - 20) / N));
    bx = Math.round((W - cell * N) / 2); by = Math.round(topH + (H - topH - trayH - cell * N) / 2);
    trayY = by + cell * N + 18; slotW = W / 3;
    K('score').style.top = Math.max(46, topH * .42) + 'px'; K('score').style.fontSize = Math.min(72, Math.max(40, cell * 1.4)) + 'px';
    K('combo').style.top = (by + cell * N * .36) + 'px';
    tiles = FLAVORS.map(f => makeTile(f, cell));
    draw();
  }

  /* ---------- 조각 ---------- */
  const fits = (sh, gx, gy) => sh.every((row, r) => row.every((v, c) => !v || (gx + c >= 0 && gx + c < N && gy + r >= 0 && gy + r < N && !grid[gy + r][gx + c])));
  const anyFit = sh => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (fits(sh, x, y)) return true; return false; };
  function pickShape() { const tot = W8.reduce((a, b) => a + b, 0); let r = Math.random() * tot; for (let i = 0; i < SHAPES.length; i++) { r -= W8[i]; if (r <= 0) return SHAPES[i]; } return SHAPES[0]; }
  function deal() {
    for (let tries = 0; tries < 30; tries++) {
      tray = [0, 1, 2].map(() => ({ sh: pickShape(), f: Math.floor(Math.random() * FLAVORS.length) }));
      if (tray.some(p => anyFit(p.sh))) return;
    }
    tray = [0, 1, 2].map(() => ({ sh: [[1]], f: 0 }));
  }

  /* ---------- 놓기와 줄 지우기 ---------- */
  function place(p, gx, gy) {
    let n = 0;
    p.sh.forEach((row, r) => row.forEach((v, c) => { if (v) { grid[gy + r][gx + c] = p.f + 1; n++; } }));
    tray[tray.indexOf(p)] = null; addScore(n);
    sfx.tone([523, 659], .04, 'triangle', .07);
    const rows = [], cols = [];
    for (let y = 0; y < N; y++) if (grid[y].every(Boolean)) rows.push(y);
    for (let x = 0; x < N; x++) if (grid.every(r => r[x])) cols.push(x);
    const lines = rows.length + cols.length;
    if (lines) {
      streak++; sinceClear = 0;
      const cells = new Set(); rows.forEach(y => { for (let x = 0; x < N; x++) cells.add(y * N + x); }); cols.forEach(x => { for (let y = 0; y < N; y++) cells.add(y * N + x); });
      cells.forEach(k => { const x = k % N, y = (k / N) | 0, f = grid[y][x] - 1; fx.push({ x: bx + (x + .5) * cell, y: by + (y + .5) * cell, f, t0: t, d: (Math.abs(x - gx) + Math.abs(y - gy)) * .025 }); for (let i = 0; i < 3; i++) { const a = Math.random() * 6.28, v = 80 + Math.random() * 160; fx.push({ sp: 1, x: bx + (x + .5) * cell, y: by + (y + .5) * cell, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t0: t, col: FLAVORS[f].dot[i] }); } grid[y][x] = 0; });
      const gain = lines * N * 2 * lines + (streak > 1 ? streak * 10 * lines : 0);
      addScore(gain);
      pops.push({ x: bx + (gx + p.sh[0].length / 2) * cell, y: by + gy * cell, txt: '+' + (gain + n), t0: t });
      const word = lines >= 4 || streak >= 5 ? 'Mega Combo' : lines >= 3 || streak >= 3 ? 'Great!' : lines === 2 || streak === 2 ? 'Good!' : '';
      if (word) showCombo(word, streak > 1 ? `${streak}연속 콤보` : `${lines}줄 한 번에!`);
      sfx.tone(lines >= 3 ? [784, 988, 1175, 1568] : [784, 988, 1175], .07, 'triangle', .1); sfx.noise(.12, .12, 3000);
    } else if (++sinceClear >= 3) streak = 0;
    if (tray.every(x => !x)) deal();
    if (!tray.some(p => p && anyFit(p.sh))) setTimeout(gameOver, 700);
  }
  function addScore(n) { score += n; const s = K('score'); s.textContent = score.toLocaleString('ko-KR'); s.classList.remove('bump'); void s.offsetWidth; s.classList.add('bump'); }
  function showCombo(w, sub) { const c = K('combo'); c.innerHTML = `${w}<small>${sub}</small>`; c.classList.add('on'); clearTimeout(comboT); comboT = setTimeout(() => c.classList.remove('on'), 1100); }

  /* ---------- 끌어서 놓기 ---------- */
  const lift = () => cell * 1.6;
  function slotOf(x, y) { if (y < trayY - 10) return -1; return Math.min(2, Math.floor(x / slotW)); }
  function dropAt(p, px, py) {
    const w = p.sh[0].length, h = p.sh.length;
    const gx = Math.round((px - w * cell / 2 - bx) / cell), gy = Math.round((py - lift() - h * cell / 2 - by) / cell);
    return { gx, gy, ok: fits(p.sh, gx, gy) };
  }
  cv.addEventListener('pointerdown', e => {
    if (state !== 'play' || drag) return;
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, i = slotOf(x, y);
    if (i < 0 || !tray[i]) return;
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    drag = { i, p: tray[i], id: e.pointerId, x, y };
    sfx.tone([660], .03, 'square', .04); draw();
  });
  cv.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const r = cv.getBoundingClientRect(); drag.x = e.clientX - r.left; drag.y = e.clientY - r.top; });
  const end = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = dropAt(drag.p, drag.x, drag.y), p = drag.p; drag = null;
    if (d.ok) place(p, d.gx, d.gy); else sfx.tone([220], .05, 'triangle', .05);
    draw();
  };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);

  /* ---------- 그리기 ---------- */
  function drawPiece(c, p, x, y, s, alpha = 1) {
    c.globalAlpha = alpha;
    p.sh.forEach((row, r) => row.forEach((v, k) => { if (v) c.drawImage(tiles[p.f], x + k * s, y + r * s, s, s); }));
    c.globalAlpha = 1;
  }
  function draw() {
    if (!tiles.length || !W) return;
    const c = ctx; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    // 판 테두리와 초콜릿 바닥
    const pad = Math.max(8, cell * .22);
    c.fillStyle = 'rgba(160,100,90,.25)'; rr(c, bx - pad, by - pad + 6, cell * N + pad * 2, cell * N + pad * 2, 22); c.fill();
    c.fillStyle = '#fbe9e4'; rr(c, bx - pad, by - pad, cell * N + pad * 2, cell * N + pad * 2, 22); c.fill();
    const g = c.createLinearGradient(0, by, 0, by + cell * N); g.addColorStop(0, '#4b2e27'); g.addColorStop(1, '#3a221d'); c.fillStyle = g; rr(c, bx, by, cell * N, cell * N, 10); c.fill();
    c.strokeStyle = 'rgba(255,220,200,.08)'; c.lineWidth = 1;
    for (let i = 1; i < N; i++) { c.beginPath(); c.moveTo(bx + i * cell, by); c.lineTo(bx + i * cell, by + cell * N); c.moveTo(bx, by + i * cell); c.lineTo(bx + cell * N, by + i * cell); c.stroke(); }
    // 놓을 자리 미리 보기, 지워질 줄 빛내기
    let ghost = null, hiR = new Set(), hiC = new Set();
    if (drag) {
      const d = dropAt(drag.p, drag.x, drag.y);
      if (d.ok) {
        ghost = d; const tmp = grid.map(r => r.slice()); drag.p.sh.forEach((row, r) => row.forEach((v, k) => { if (v) tmp[d.gy + r][d.gx + k] = 1; }));
        for (let y = 0; y < N; y++) if (tmp[y].every(Boolean)) hiR.add(y);
        for (let x = 0; x < N; x++) if (tmp.every(r => r[x])) hiC.add(x);
      }
    }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const v = grid[y][x]; if (!v) continue;
      c.drawImage(tiles[v - 1], bx + x * cell, by + y * cell, cell, cell);
      if (hiR.has(y) || hiC.has(x)) { c.fillStyle = 'rgba(255,255,255,.35)'; rr(c, bx + x * cell + 2, by + y * cell + 2, cell - 4, cell - 4, cell * .16); c.fill(); }
    }
    if (ghost) {
      drawPiece(c, drag.p, bx + ghost.gx * cell, by + ghost.gy * cell, cell, .38);
      [...hiR].forEach(y => { c.fillStyle = 'rgba(255,240,200,.18)'; c.fillRect(bx, by + y * cell, cell * N, cell); });
      [...hiC].forEach(x => { c.fillStyle = 'rgba(255,240,200,.18)'; c.fillRect(bx + x * cell, by, cell, cell * N); });
    }
    // 지워지는 블록: 톡 튀며 사라짐
    for (const f of fx) {
      const a = t - f.t0 - (f.d || 0); if (a < 0) { if (!f.sp) c.drawImage(tiles[f.f], f.x - cell / 2, f.y - cell / 2, cell, cell); continue; }
      if (f.sp) { const k = a / .7; c.globalAlpha = Math.max(0, 1 - k); c.fillStyle = f.col; c.fillRect(f.x + f.vx * a - 3, f.y + f.vy * a + 380 * a * a - 3, 6, 6); continue; }
      const k = Math.min(1, a / .28), s = cell * (1 + k * .35); c.globalAlpha = 1 - k; c.drawImage(tiles[f.f], f.x - s / 2, f.y - s / 2, s, s);
    }
    c.globalAlpha = 1;
    // 받침 (조각 3개)
    for (let i = 0; i < 3; i++) {
      const p = tray && tray[i]; if (!p || (drag && drag.i === i)) continue;
      const s = Math.min(cell * .74, (slotW - 14) / Math.max(3, p.sh[0].length, p.sh.length), (Math.min(150, H - trayY - 10) - 10) / Math.max(3, p.sh.length)), w = p.sh[0].length * s, h = p.sh.length * s, cx = slotW * (i + .5), cy = trayY + Math.min(150, H - trayY - 10) / 2;
      drawPiece(c, p, cx - w / 2, cy - h / 2, s, anyFit(p.sh) ? 1 : .35);
    }
    if (drag) { const p = drag.p, w = p.sh[0].length * cell, h = p.sh.length * cell; drawPiece(c, p, drag.x - w / 2, drag.y - lift() - h / 2, cell, .95); }
    for (const p of pops) { const k = (t - p.t0) / .9; c.globalAlpha = Math.max(0, 1 - k); c.font = `${Math.round(cell * .62)}px Jua, sans-serif`; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = 'rgba(120,60,140,.8)'; c.strokeText(p.txt, p.x, p.y - k * 40); c.fillStyle = '#fff'; c.fillText(p.txt, p.x, p.y - k * 40); }
    c.globalAlpha = 1;
  }
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(.05, (ts - last) / 1000) : 0; last = ts; t += dt;
    fx = fx.filter(f => t - f.t0 - (f.d || 0) < .75); pops = pops.filter(p => t - p.t0 < .9);
    if (W && (drag || fx.length || pops.length)) draw();
  }

  /* ---------- 시작, 멈춤, 끝 ---------- */
  function start() {
    grid = Array.from({ length: N }, () => Array(N).fill(0)); score = 0; streak = 0; sinceClear = 0; fx = []; pops = [];
    K('score').textContent = '0'; K('best').textContent = (data().advBest || 0).toLocaleString('ko-KR');
    deal(); state = 'play'; K('card').hidden = true; draw();
    sfx.tone([523, 659, 784], .08, 'triangle', .1);
  }
  function card(html) { K('pan').innerHTML = html; K('card').hidden = false; K('pan').querySelector('button')?.focus(); }
  function pause() {
    if (state !== 'play') return; state = 'pause';
    card(`<h3>잠깐 멈춤</h3><p>점수 ${score.toLocaleString('ko-KR')}</p><button class="go" data-a="resume">계속하기</button><button class="ghost" data-a="restart">처음부터</button>${opts.onBack ? '<button class="ghost" data-a="back">놀이 방법 고르기</button>' : ''}<button class="ghost" data-a="quit">그만하기</button>`);
  }
  function gameOver() {
    if (state !== 'play') return; state = 'over';
    const g = data(), prev = g.advBest || 0, best = Math.max(prev, score);
    api.save('tetris', { advBest: best, advPlays: (g.advPlays || 0) + 1 });
    sfx.tone([523, 440, 349, 262], .14, 'triangle', .1);
    card(`<h3>${score > prev && score > 0 ? '새 최고점!' : '더 놓을 곳이 없어요'}</h3><p>점수 ${score.toLocaleString('ko-KR')}<br>최고점 ${best.toLocaleString('ko-KR')}</p><button class="go" data-a="restart">다시 하기</button>${opts.onBack ? '<button class="ghost" data-a="back">놀이 방법 고르기</button>' : ''}<button class="ghost" data-a="quit">그만하기</button>`);
  }
  K('pan').addEventListener('click', e => {
    const a = e.target.closest('button')?.dataset.a; if (!a) return;
    if (a === 'resume') { K('card').hidden = true; state = 'play'; }
    if (a === 'restart') start();
    if (a === 'back') opts.onBack();
    if (a === 'quit') api.exit();
  });
  q('[data-a=pause]').addEventListener('click', pause);
  const ro = new ResizeObserver(size); ro.observe(root);
  start(); size();
  raf = requestAnimationFrame(frame);
  return { pause, destroy() { cancelAnimationFrame(raf); ro.disconnect(); clearTimeout(comboT); if (state === 'play' && score > 0) { const g = data(); api.save('tetris', { advBest: Math.max(g.advBest || 0, score) }); } } };
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.tblock = { mount };
})();

/* 최씨네 버블팡 — 오락실 방울 쏘기 (도트 그림)
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const LW = 176, LH = 320, FX = 24, FW = 128, FT = 30, R = 8, RH = 14, COLS = 8, LX = 88, LY = 262, MAXR = 12, DEAD = FT + MAXR * RH + 6, SPEED = 330;
const PAL = [['#ff4d4d', '#a50f0f', '#ffb3b3'], ['#3d8bff', '#0b3fa8', '#b9d6ff'], ['#3ccf5a', '#0e7a28', '#b4f3c1'], ['#ffd43b', '#b07a00', '#fff3b0'], ['#b45cff', '#5c1ea8', '#e3c4ff'], ['#ff9d2e', '#a85200', '#ffd8a8'], ['#f4f7ff', '#8f9bbd', '#ffffff'], ['#454a5e', '#15171f', '#9aa3c2']];
const THEMES = [{ wall: ['#3a3f8f', '#333781', '#4a50a8', '#262a66', '#5c63c4'], floor: ['#14335c', '#1d4479', '#19396a', '#2a5a9c'], frame: ['#d98f2b', '#f6c453', '#9a5a12', '#7a430c'] },
  { wall: ['#2f7a6b', '#286b5e', '#3c9584', '#1d5348', '#58b8a5'], floor: ['#3a1f55', '#4b2a6e', '#42245f', '#6a3f96'], frame: ['#c9ccd6', '#f4f6fb', '#7d8597', '#5b6273'] },
  { wall: ['#8f3a4f', '#813345', '#a84a62', '#662636', '#c4637c'], floor: ['#12403a', '#19564d', '#154a43', '#27766a'], frame: ['#d98f2b', '#f6c453', '#9a5a12', '#7a430c'] },
  { wall: ['#4a4f5e', '#424655', '#5b6173', '#2f323d', '#767d94'], floor: ['#4a2a12', '#5e3718', '#533015', '#7d4c22'], frame: ['#3d8bff', '#9cc4ff', '#0b3fa8', '#082c75'] }];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const colsOf = r => (r % 2 ? COLS - 1 : COLS);
const cellX = (r, c) => FX + R + c * 16 + (r % 2 ? 8 : 0);
function neigh(r, c) { const o = r % 2, a = [[r, c - 1], [r, c + 1], [r - 1, c - 1 + o], [r - 1, c + o], [r + 1, c - 1 + o], [r + 1, c + o]]; return a.filter(([y, x]) => y >= 0 && x >= 0 && x < colsOf(y)); }

/* ---------- 단계 만들기 ---------- */
function makeRound(n) {
  let s = n * 7919 + 13; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, ri = k => Math.floor(rnd() * k);
  const nc = clamp(3 + Math.floor((n - 1) / 3), 3, 7), rows = clamp(4 + Math.floor((n - 1) / 2), 4, 9), type = (n - 1) % 6, g = [], perm = [0, 1, 2, 3, 4, 5, 6].sort(() => rnd() - .5).slice(0, nc);
  for (let r = 0; r < rows; r++) { const row = []; for (let c = 0; c < colsOf(r); c++) { let k;
      if (type === 0) k = perm[Math.floor(r / 2) % nc]; else if (type === 1) k = perm[Math.floor(c / 2) % nc]; else if (type === 2) k = perm[Math.floor((r + c) / 2) % nc];
      else if (type === 3) { const m = Math.min(c, colsOf(r) - 1 - c); k = perm[(m + Math.floor(r / 2)) % nc]; } else if (type === 4) k = perm[(Math.floor(c / 2) + r) % nc]; else { const m = Math.abs(c - (colsOf(r) - 1) / 2) + r * .5; k = perm[Math.floor(m) % nc]; }
      if (n > 3 && rnd() < .12 + Math.min(.12, n * .008)) k = perm[ri(nc)];
      let hole = false; if (type === 5 && r > 1 && Math.abs(c - (colsOf(r) - 1) / 2) > rows - r + .5) hole = true; if (type === 3 && r >= rows - 2 && (c === 0 || c === colsOf(r) - 1)) hole = true; if (n > 8 && type === 1 && r === rows - 1 && c % 4 === 3) hole = true;
      row.push(hole ? -1 : k); } g.push(row); }
  if (n >= 10) for (let i = 0; i < Math.min(4, Math.floor(n / 5)); i++) { const r = ri(Math.max(1, rows - 3)), c = ri(colsOf(r)); if (g[r][c] >= 0) g[r][c] = 7; } // 단단한 검은 방울(터지지 않고 떨어뜨려야 해요)
  return { g, every: n < 4 ? 10 : n < 10 ? 8 : 7 };
}

const CSS = `
.bb{position:absolute;inset:0;overflow:hidden;background:#0a1830;color:#fff;font-family:inherit;touch-action:none;user-select:none;-webkit-user-select:none}
.bb [hidden]{display:none!important}
.bb canvas{position:absolute;image-rendering:pixelated;image-rendering:crisp-edges;display:block}
.bb .top{position:absolute;left:0;right:0;top:0;display:flex;align-items:flex-start;gap:6px;padding:6px 8px;pointer-events:none}
.bb .pill{background:rgba(10,24,48,.9);border:2px solid #f6c453;border-radius:12px;padding:3px 10px;font-size:13px;line-height:1.2;text-align:center}
.bb .pill b{display:block;font-weight:400;font-size:19px;color:#ffd43b}
.bb .pill.r b{color:#7dff9a}.bb .sp{flex:1}
.bb .pz{pointer-events:auto;width:44px;height:44px;border:2px solid #f6c453;border-radius:12px;background:rgba(10,24,48,.9);color:#fff;font:inherit;font-size:16px;cursor:pointer}
.bb .msg{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%) scale(.5);opacity:0;pointer-events:none;text-align:center;white-space:nowrap;transition:opacity .18s,transform .25s cubic-bezier(.2,1.5,.4,1)}
.bb .msg.on{opacity:1;transform:translate(-50%,-50%) scale(1)}
.bb .msg b{display:block;font-weight:400;font-size:min(12vw,52px);color:#ffd43b;-webkit-text-stroke:2px #0a1830;text-shadow:0 4px 0 #0a1830}
.bb .msg small{display:inline-block;margin-top:6px;font-size:16px;background:rgba(10,24,48,.9);border-radius:99px;padding:3px 14px}
.bb .ctl{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:flex-end;gap:8px;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px));pointer-events:none}
.bb .cb{pointer-events:auto;min-width:56px;height:56px;border:2px solid #f6c453;border-radius:16px;background:rgba(10,24,48,.86);color:#fff;font:inherit;font-size:22px;cursor:pointer;touch-action:none}
.bb .cb:active,.bb .cb.dn{background:#f6c453;color:#0a1830}
.bb .cb.fire{min-width:92px;font-size:19px;border-color:#ff7b7b}
.bb .menu{position:absolute;inset:0;display:grid;place-items:center;padding:12px;background:rgba(6,12,28,.74);overflow:auto}
.bb .card{width:min(100%,380px);background:#fffaf0;color:#2a1d12;border-radius:22px;padding:16px;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.5);border:4px solid #f6c453}
.bb .card h3{font-weight:400;font-size:28px;margin:0 0 4px}.bb .card p{font-size:15px;line-height:1.45;margin:6px 0;color:#5b4632}
.bb .how{text-align:left;background:#fff;border-radius:12px;padding:8px 12px;font-size:14px;line-height:1.55;color:#5b4632;margin:8px 0}
.bb .go{width:100%;min-height:52px;border:0;border-radius:16px;background:#e8590c;color:#fff;font:inherit;font-size:20px;cursor:pointer;box-shadow:0 4px 0 #a63d05;margin-top:6px}
.bb .go.sub{background:#efe5d2;color:#2a1d12;box-shadow:0 4px 0 #d8c9ac;font-size:17px;min-height:46px;margin-top:9px}
.bb .rows{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:10px 0}.bb .rows div{background:#fff;border-radius:12px;padding:8px 4px;font-size:13px;color:#7a654e}.bb .rows b{display:block;font-weight:400;font-size:21px;color:#2a1d12}
@media (prefers-reduced-motion:reduce){.bb .msg{transition:none}}
`;

function mount(el, api) {
  if (!document.getElementById('bb-css')) { const s = document.createElement('style'); s.id = 'bb-css'; s.textContent = CSS; document.head.appendChild(s); }
  el.innerHTML = `<div class="bb"><canvas></canvas>
    <div class="top" data-k="top" hidden><div class="pill"><span>점수</span><b data-k="score">0</b></div><div class="pill r"><span>단계</span><b data-k="round">1</b></div><span class="sp"></span><div class="pill"><span>최고</span><b data-k="best">0</b></div><button class="pz" data-a="pause" aria-label="잠깐 멈춤">Ⅱ</button></div>
    <div class="msg" data-k="msg"><b data-k="msgB"></b><small data-k="msgS"></small></div>
    <div class="ctl" data-k="ctl" hidden><button class="cb" data-h="l" aria-label="왼쪽으로">◀</button><button class="cb" data-h="r" aria-label="오른쪽으로">▶</button><span class="sp" style="flex:1"></span><button class="cb fire" data-a="fire">쏘기</button></div>
    <div class="menu" data-k="menu"><div class="card" data-k="card"></div></div></div>`;
  const root = el.firstElementChild, K = k => root.querySelector(`[data-k="${k}"]`), cv = root.querySelector('canvas'), ctx = cv.getContext('2d'), sfx = api.sfx, data = () => api.data('bubble');
  const lo = document.createElement('canvas'); lo.width = LW; lo.height = LH; const c = lo.getContext('2d'); c.imageSmoothingEnabled = false;
  let W = 0, H = 0, scale = 2, ox = 0, oy = 0, raf = 0, last = 0, dead = false, paused = false, state = 'menu', G = null, bgc = null, bgTheme = -1, msgT = 0;
  const hold = { l: false, r: false }; let drag = null;

  /* ---------- 소리 ---------- */
  let ac = null, master = null;
  function audio() { if (master) return; try { ac = sfx.ctx(); if (!ac) return; master = ac.createGain(); master.gain.value = sfx.on ? 1 : 0; master.connect(ac.destination); } catch (e) { ac = null; } }
  function blip(type, f0, f1, dur, vol, when) { if (!master) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (when || 0); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02); }

  /* ---------- 그림 조각 ---------- */
  const SPR = [];
  function makeSprites() {
    for (let k = 0; k < 8; k++) { const s = document.createElement('canvas'); s.width = s.height = 16; const x = s.getContext('2d'), [m, d, l] = PAL[k];
      const disc = (r, col, dx, dy) => { x.fillStyle = col; for (let py = 0; py < 16; py++) for (let px = 0; px < 16; px++) { const ux = px + .5 - 8 - (dx || 0), uy = py + .5 - 8 - (dy || 0); if (ux * ux + uy * uy <= r * r) x.fillRect(px, py, 1, 1); } };
      disc(8, '#0a1830'); disc(7.1, d); disc(6.2, m, -.5, -.6); x.fillStyle = d;
      if (k === 0) { x.fillRect(5, 8, 2, 3); x.fillRect(9, 8, 2, 3); x.fillRect(6, 10, 4, 2); } else if (k === 1) { x.fillRect(5, 8, 6, 3); x.fillRect(11, 9, 2, 2); x.fillRect(6, 7, 2, 1); } else if (k === 2) { x.fillRect(5, 9, 7, 2); x.fillRect(6, 7, 1, 2); x.fillRect(10, 7, 1, 2); x.fillRect(8, 8, 1, 1); }
      else if (k === 3) { x.fillRect(7, 6, 2, 6); x.fillRect(5, 8, 6, 2); } else if (k === 4) { x.fillRect(6, 7, 4, 4); x.fillRect(5, 11, 6, 1); x.fillRect(7, 6, 2, 1); } else if (k === 5) { x.fillRect(5, 10, 6, 2); x.fillRect(7, 6, 2, 4); } else if (k === 6) { x.fillRect(6, 8, 1, 2); x.fillRect(9, 8, 1, 2); x.fillRect(6, 11, 4, 1); } else { x.fillRect(5, 6, 6, 1); x.fillRect(5, 11, 6, 1); x.fillRect(5, 6, 1, 6); x.fillRect(10, 6, 1, 6); }
      x.fillStyle = l; x.fillRect(3, 3, 3, 2); x.fillRect(3, 5, 2, 2); x.fillStyle = '#fff'; x.fillRect(4, 3, 2, 1); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(10, 11, 2, 1); x.fillRect(11, 10, 1, 1);
      SPR.push(s); }
  }
  function paintBg(theme) {
    bgTheme = theme; bgc = document.createElement('canvas'); bgc.width = LW; bgc.height = LH; const b = bgc.getContext('2d'), T = THEMES[theme % THEMES.length], [w0, w1, w2, w3, w4] = T.wall, [f0, f1, f2, f3] = T.floor, [m0, m1, m2, m3] = T.frame;
    for (let y = 0; y < LH; y += 16) for (let x = 0; x < LW; x += 16) { b.fillStyle = ((x + y) / 16) % 2 ? w0 : w1; b.fillRect(x, y, 16, 16); b.fillStyle = w2; b.fillRect(x, y, 16, 1); b.fillRect(x, y, 1, 16); b.fillStyle = w3; b.fillRect(x + 15, y, 1, 16); b.fillRect(x, y + 15, 16, 1); b.fillStyle = w4; b.fillRect(x + 7, y + 7, 2, 2); }
    // 굵은 배관
    b.fillStyle = w3; b.fillRect(4, 0, 10, LH); b.fillRect(LW - 14, 0, 10, LH); b.fillStyle = w2; b.fillRect(6, 0, 3, LH); b.fillRect(LW - 12, 0, 3, LH); for (let y = 20; y < LH; y += 48) { b.fillStyle = w4; b.fillRect(2, y, 14, 6); b.fillRect(LW - 16, y, 14, 6); b.fillStyle = w3; b.fillRect(2, y + 5, 14, 1); b.fillRect(LW - 16, y + 5, 14, 1); }
    const fy = FT - 2, fh = LH - FT - 16;
    b.fillStyle = m0; b.fillRect(FX - 7, fy - 7, FW + 14, fh + 14); b.fillStyle = m1; b.fillRect(FX - 7, fy - 7, FW + 14, 2); b.fillRect(FX - 7, fy - 7, 2, fh + 14); b.fillStyle = m2; b.fillRect(FX - 7, fy + fh + 5, FW + 14, 2); b.fillRect(FX + FW + 5, fy - 7, 2, fh + 14);
    for (let y = fy; y < fy + fh; y += 22) { b.fillStyle = m3; b.fillRect(FX - 5, y, 3, 3); b.fillRect(FX + FW + 2, y, 3, 3); b.fillStyle = m1; b.fillRect(FX - 5, y, 1, 1); b.fillRect(FX + FW + 2, y, 1, 1); }
    b.fillStyle = f0; b.fillRect(FX, fy, FW, fh); b.save(); b.beginPath(); b.rect(FX, fy, FW, fh); b.clip();
    for (let y = -1; y < 24; y++) for (let x = -1; x < 10; x++) { const px = FX + x * 16 + (y % 2 ? 8 : 0), py = fy + y * 8; b.fillStyle = (x + y) % 2 ? f1 : f2; b.beginPath(); b.moveTo(px + 8, py); b.lineTo(px + 16, py + 8); b.lineTo(px + 8, py + 16); b.lineTo(px, py + 8); b.fill(); b.fillStyle = f3; b.fillRect(px + 8, py + 1, 1, 1); }
    b.restore();
    for (let x = FX; x < FX + FW; x += 6) { b.fillStyle = (x / 6) % 2 ? '#ffd43b' : '#e03131'; b.fillRect(x, DEAD, 6, 2); }
    b.fillStyle = '#5b3a12'; b.fillRect(LX - 40, LY + 16, 80, 20); b.fillStyle = '#8a5a1e'; b.fillRect(LX - 40, LY + 16, 80, 3); b.fillStyle = '#3d2609'; b.fillRect(LX - 40, LY + 34, 80, 2);
  }
  function pal(x, y, flip, kind, o) { // 강아지(pup) · 토끼(bun)
    c.save(); c.translate(Math.round(x), Math.round(y - (o.jump || 0))); if (flip) c.scale(-1, 1); const ol = '#0a1830', B = kind === 'bun' ? '#f4f7ff' : '#ffd27a', D = kind === 'bun' ? '#b9c6ee' : '#e09a3a', P2 = kind === 'bun' ? '#ffb3c7' : '#fff3d6';
    const el2 = (cx, cy, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.fill(); };
    if (kind === 'bun') { const e = o.sad ? 5 : 0; el2(-4, -25 + e, 3.6, 8.6 - e * .6, ol); el2(4, -26 + e, 3.6, 8.6 - e * .6, ol); el2(-4, -25 + e, 2.4, 7.4 - e * .6, B); el2(4, -26 + e, 2.4, 7.4 - e * .6, B); el2(-4, -25 + e, 1, 5 - e * .5, P2); el2(4, -26 + e, 1, 5 - e * .5, P2); }
    else { el2(-9, -13, 4.6, 6.6, ol); el2(9, -13, 4.6, 6.6, ol); el2(-9, -13, 3.4, 5.4, D); el2(9, -13, 3.4, 5.4, D); }
    el2(0, 3, 9.6, 8.6, ol); el2(0, 3, 8.4, 7.4, B); el2(1, 5, 5, 4.4, P2); el2(-5, 10.5, 4.2, 2.8, ol); el2(5, 10.5, 4.2, 2.8, ol); el2(-5, 10.2, 3, 1.8, D); el2(5, 10.2, 3, 1.8, D);
    el2(0, -11, 11.6, 10.6, ol); el2(0, -11, 10.4, 9.4, B);
    if (o.happy) { c.fillStyle = ol; c.fillRect(2, -13, 5, 1); c.fillRect(3, -14, 3, 1); c.fillRect(-5, -13, 4, 1); c.fillRect(-4, -14, 2, 1); c.fillRect(-1, -6, 5, 2); c.fillStyle = '#ff7b9c'; c.fillRect(0, -5, 3, 1); }
    else if (o.sad) { c.fillStyle = ol; c.fillRect(2, -12, 5, 1); c.fillRect(-5, -12, 4, 1); c.fillRect(0, -5, 3, 1); c.fillRect(-1, -4, 1, 1); c.fillRect(3, -4, 1, 1); c.fillStyle = '#7dd3ff'; c.fillRect(6, -10, 1, 3); c.fillRect(-4, -10, 1, 3); }
    else { el2(4.5, -12, 4, 4.6, ol); el2(4.5, -12, 3, 3.6, '#fff'); el2(5.6 + (o.look || 0), -11.6, 1.7, 2.3, ol); c.fillStyle = '#fff'; c.fillRect(5 + (o.look || 0), -13.4, 1, 1); el2(-3.2, -12, 3.2, 3.8, ol); el2(-3.2, -12, 2.3, 2.9, '#fff'); el2(-2.4 + (o.look || 0), -11.6, 1.3, 1.9, ol); el2(1.2, -6.6, 1.5, 1, kind === 'bun' ? '#ff7b9c' : ol); c.fillStyle = ol; c.fillRect(0, -5, 3, 1); }
    el2(8, -7, 2, 1.4, '#ff9db5'); el2(-7.6, -7, 1.6, 1.2, '#ff9db5');
    const ay = o.arm || 0; el2(10, 2 - ay, 3.2, 2.6, ol); el2(10, 2 - ay, 2.1, 1.6, B); if (o.happy) { el2(-10, -2, 3.2, 2.6, ol); el2(-10, -2, 2.1, 1.6, B); }
    c.restore();
  }

  /* ---------- 화면 ---------- */
  function size() { const r = root.getBoundingClientRect(); W = r.width; H = r.height; if (!W || !H) return; let s = Math.min(W / LW, H / LH); if (s >= 2) s = Math.floor(s * 2) / 2; scale = s; const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(LW * s * dpr); cv.height = Math.round(LH * s * dpr); cv.style.width = LW * s + 'px'; cv.style.height = LH * s + 'px'; ox = (W - LW * s) / 2; oy = (H - LH * s) / 2; cv.style.left = ox + 'px'; cv.style.top = oy + 'px'; }
  function msg(big, small, ms) { const m = K('msg'); K('msgB').textContent = big; const s = K('msgS'); s.textContent = small || ''; s.hidden = !small; m.classList.add('on'); clearTimeout(msgT); msgT = setTimeout(() => m.classList.remove('on'), ms || 1400); }

  /* ---------- 게임 ---------- */
  const colorsOn = () => { const s = new Set(); G.g.forEach(r => r.forEach(k => { if (k >= 0 && k < 7) s.add(k); })); return [...s]; };
  const pickColor = () => { const a = colorsOn(); return a.length ? a[Math.floor(Math.random() * a.length)] : 0; };
  const topY = () => FT + G.drop * RH, cellY = r => topY() + R + r * RH;
  function newRound(n) {
    const rd = makeRound(n); G.round = n; G.g = rd.g; { const ok = new Set(), q = []; G.g[0].forEach((v, x) => { if (v >= 0) { ok.add('0,' + x); q.push([0, x]); } }); while (q.length) { const [y, x] = q.pop(); for (const [ny, nx] of neigh(y, x)) { const key = ny + ',' + nx; if (!ok.has(key) && G.g[ny] && G.g[ny][nx] >= 0) { ok.add(key); q.push([ny, nx]); } } } G.g.forEach((row, y) => row.forEach((v, x) => { if (v >= 0 && !ok.has(y + ',' + x)) row[x] = -1; })); } G.every = rd.every; G.drop = 0; G.shots = 0; G.cur = pickColor(); G.next = pickColor(); G.shot = null; G.pops = []; G.falls = []; G.t0 = performance.now(); G.busy = 0; G.shake = 0; G.mood = null;
    if (bgTheme !== Math.floor((n - 1) / 4) % THEMES.length) paintBg(Math.floor((n - 1) / 4) % THEMES.length);
    K('round').textContent = n; msg(n + '단계', '시작!', 1100); blip('square', 660, 660, .08, .08); blip('square', 880, 880, .12, .08, .1);
  }
  function start() {
    if (api.round && !api.round('한 판')) return; audio(); if (!SPR.length) makeSprites();
    G = { score: 0, ang: 0, crank: 0, look: 0 }; state = 'play'; K('menu').hidden = true; K('top').hidden = false; K('ctl').hidden = false; K('score').textContent = '0'; K('best').textContent = (data().best || 0).toLocaleString('ko-KR'); newRound(1);
  }
  function fire() { if (state !== 'play' || paused || G.shot || G.busy > 0) return; audio(); const a = G.ang; G.shot = { x: LX, y: LY, vx: Math.sin(a) * SPEED, vy: -Math.cos(a) * SPEED, k: G.cur }; G.cur = G.next; G.next = pickColor(); G.crank = 1; blip('square', 520, 900, .09, .09); }
  function land(sx, sy, k) {
    // 가장 가까운 빈 칸 찾기
    let best = null, bd = 1e9; const r0 = Math.round((sy - topY() - R) / RH);
    for (let r = Math.max(0, r0 - 1); r <= r0 + 1; r++) { while (G.g.length <= r) G.g.push(new Array(colsOf(G.g.length)).fill(-1)); for (let cc = 0; cc < colsOf(r); cc++) { if (G.g[r][cc] >= 0) continue; if (r > 0 && !neigh(r, cc).some(([y, x]) => G.g[y] && G.g[y][x] >= 0)) continue; const d = (cellX(r, cc) - sx) ** 2 + (cellY(r) - sy) ** 2; if (d < bd) { bd = d; best = [r, cc]; } } }
    if (!best) { best = [Math.max(0, r0), clamp(Math.round((sx - FX - R) / 16), 0, colsOf(Math.max(0, r0)) - 1)]; }
    const [r, cc] = best; G.g[r][cc] = k; blip('triangle', 300, 180, .05, .12);
    // 같은 색 3개 이상
    const seen = new Set([r + ',' + cc]), q = [[r, cc]]; while (q.length) { const [y, x] = q.pop(); for (const [ny, nx] of neigh(y, x)) { const key = ny + ',' + nx; if (!seen.has(key) && G.g[ny] && G.g[ny][nx] === k) { seen.add(key); q.push([ny, nx]); } } }
    let popped = 0, dropped = 0;
    if (seen.size >= 3 && k < 7) { let i = 0; for (const key of seen) { const [y, x] = key.split(',').map(Number); G.pops.push({ x: cellX(y, x), y: cellY(y), k, t: -i * .04 }); G.g[y][x] = -1; blip('square', 520 + i * 70, 900 + i * 70, .07, .07, i * .04); i++; } popped = seen.size;
      // 매달리지 못한 방울 떨어뜨리기
      const ok = new Set(), st2 = []; (G.g[0] || []).forEach((v, x) => { if (v >= 0) { ok.add('0,' + x); st2.push([0, x]); } }); while (st2.length) { const [y, x] = st2.pop(); for (const [ny, nx] of neigh(y, x)) { const key = ny + ',' + nx; if (!ok.has(key) && G.g[ny] && G.g[ny][nx] >= 0) { ok.add(key); st2.push([ny, nx]); } } }
      G.g.forEach((row, y) => row.forEach((v, x) => { if (v >= 0 && !ok.has(y + ',' + x)) { G.falls.push({ x: cellX(y, x), y: cellY(y), vx: (Math.random() - .5) * 40, vy: -30 - Math.random() * 40, k: v }); row[x] = -1; dropped++; } }));
      let pts = popped * 10; if (dropped) { pts += 20 * (Math.pow(2, Math.min(dropped, 8)) - 1); blip('sawtooth', 500, 120, .35, .06, .15); }
      G.score += pts; K('score').textContent = G.score.toLocaleString('ko-KR'); G.pts = { x: cellX(r, cc), y: cellY(r), v: pts, t: 0 }; G.mood = 'happy'; G.moodT = .9; G.busy = .25 + popped * .04;
    }
    while (G.g.length && G.g[G.g.length - 1].every(v => v < 0)) G.g.pop();
    if (!G.g.some(row => row.some(v => v >= 0 && v < 7))) { G.g.forEach((row, y) => row.forEach((v, x) => { if (v >= 0) { G.falls.push({ x: cellX(y, x), y: cellY(y), vx: 0, vy: -20, k: v }); row[x] = -1; } })); return clear(); }
    G.shots++; if (!popped && G.shots % G.every === 0) { G.drop++; G.shake = .3; blip('sawtooth', 90, 50, .25, .16); }
    else if (G.shots % G.every === G.every - 1) { G.warn = 1.2; blip('square', 180, 180, .08, .06); blip('square', 180, 180, .08, .06, .16); }
    if (lowest() + R > DEAD) over();
    else { const a = colorsOn(); if (a.length) { if (!a.includes(G.cur)) G.cur = pickColor(); if (!a.includes(G.next)) G.next = pickColor(); } }
  }
  const lowest = () => { for (let r = G.g.length - 1; r >= 0; r--) if (G.g[r].some(v => v >= 0)) return cellY(r); return 0; };
  function clear() {
    const sec = (performance.now() - G.t0) / 1000, bonus = 1000 + Math.max(0, Math.round((60 - sec) * 50)); G.score += bonus; K('score').textContent = G.score.toLocaleString('ko-KR'); state = 'clear'; G.mood = 'happy'; G.moodT = 9; G.ct = 2.2;
    msg('단계 통과!', `보너스 +${bonus.toLocaleString('ko-KR')}`, 2000); [523, 659, 784, 1047, 1319].forEach((f, i) => blip('square', f, f, .12, .08, i * .1));
  }
  function over() {
    state = 'over'; G.mood = 'sad'; G.moodT = 99; blip('sawtooth', 400, 80, .7, .12); const d = data(), best = api.result('bubble', G.score, { round: Math.max(d.round || 0, G.round) });
    G.g.forEach((row, y) => row.forEach((v, x) => { if (v >= 0) row[x] = 7; }));
    setTimeout(() => { if (dead) return; K('ctl').hidden = true; K('menu').hidden = false; K('card').innerHTML = `<h3>아쉬워요!</h3><p>방울이 빨간 줄까지 내려왔어요.</p><div class="rows"><div><b>${G.round}단계</b>도착한 곳</div><div><b>${G.score.toLocaleString('ko-KR')}</b>점수</div><div><b>${Math.max(d.round || 0, G.round)}단계</b>가장 멀리</div><div><b>${best.toLocaleString('ko-KR')}</b>최고 점수</div></div><button class="go" data-a="retry">다시 하기</button><button class="go sub" data-a="exit">그만하기</button>`; }, 1300);
  }
  function menu() { state = 'menu'; const d = data(); K('top').hidden = true; K('ctl').hidden = true; K('menu').hidden = false;
    K('card').innerHTML = `<h3>최씨네 버블팡</h3><p>강아지와 토끼가 방울을 쏴요!</p><div class="how">· 화면을 누른 채 끌어서 방향을 잡고, 손을 떼면 쏴요.<br>· <b>같은 색 3개</b>가 붙으면 팡! 터져요.<br>· 매달린 방울을 한꺼번에 떨어뜨리면 점수가 커져요.<br>· 방울이 빨간 줄까지 내려오면 끝나요.</div><button class="go" data-a="start">시작하기</button><p>최고 ${(d.best || 0).toLocaleString('ko-KR')}점 · 가장 멀리 ${d.round || 0}단계</p>`; }

  /* ---------- 조작 ---------- */
  const toLo = e => { const r = root.getBoundingClientRect(); return [(e.clientX - r.left - ox) / scale, (e.clientY - r.top - oy) / scale]; };
  const aimAt = (x, y) => { const dx = x - LX, dy = Math.min(-6, y - LY); G.ang = clamp(Math.atan2(dx, -dy), -1.36, 1.36); };
  root.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b) { if (b.dataset.h) { hold[b.dataset.h] = true; b.classList.add('dn'); try { b.setPointerCapture(e.pointerId); } catch (x) {} audio(); } return; } if (state !== 'play' || paused) return; e.preventDefault(); audio(); const [x, y] = toLo(e); drag = e.pointerId; aimAt(x, y); });
  root.addEventListener('pointermove', e => { if (e.pointerId !== drag || state !== 'play') return; const [x, y] = toLo(e); aimAt(x, y); });
  const pup = e => { const b = e.target.closest && e.target.closest('button[data-h]'); if (b) { hold[b.dataset.h] = false; b.classList.remove('dn'); } if (e.pointerId === drag) { drag = null; if (e.type === 'pointerup') fire(); } };
  root.addEventListener('pointerup', pup); root.addEventListener('pointercancel', pup);
  root.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (!t) return; const a = t.dataset.a; if (a === 'start' || a === 'retry') start(); else if (a === 'fire') fire(); else if (a === 'exit') api.exit(); else if (a === 'pause') pause(); else if (a === 'resume') { paused = false; last = 0; K('menu').hidden = true; } else if (a === 'menu') { paused = false; menu(); } });
  const keys = {};
  function key(e) { if (state !== 'play') return; if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { keys[e.key] = true; e.preventDefault(); } else if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); if (!e.repeat) fire(); } else if (e.key === 'Escape') pause(); }
  function keyUp(e) { keys[e.key] = false; }
  window.addEventListener('keydown', key); window.addEventListener('keyup', keyUp);
  function pause() { if (state !== 'play' || paused) return; paused = true; K('menu').hidden = false; K('card').innerHTML = '<h3>잠깐 멈춤</h3><p>준비되면 이어서 해요.</p><button class="go" data-a="resume">이어서 하기</button><button class="go sub" data-a="menu">처음으로</button>'; }

  /* ---------- 한 프레임 ---------- */
  function frame(now) {
    raf = requestAnimationFrame(frame); if (!W) return; let dt = last ? Math.min(.04, (now - last) / 1000) : 0; last = now; if (paused) dt = 0;
    if (!bgc) paintBg(0); c.drawImage(bgc, 0, 0);
    if (G && state !== 'menu') {
      if (state === 'play' && dt) { const d = (hold.r || keys.ArrowRight ? 1 : 0) - (hold.l || keys.ArrowLeft ? 1 : 0); if (d) { G.ang = clamp(G.ang + d * dt * 1.5, -1.36, 1.36); G.crank += dt * 6; } G.busy = Math.max(0, G.busy - dt); }
      if (state === 'clear' && dt) { G.ct -= dt; if (G.ct <= 0) { state = 'play'; newRound(G.round + 1); } }
      const sh = G.shot;
      if (sh && dt) { let rem = dt; while (rem > 0 && G.shot) { const st = Math.min(rem, .004); rem -= st; sh.x += sh.vx * st; sh.y += sh.vy * st; if (sh.x < FX + R) { sh.x = FX + R; sh.vx = -sh.vx; blip('square', 240, 240, .03, .04); } else if (sh.x > FX + FW - R) { sh.x = FX + FW - R; sh.vx = -sh.vx; blip('square', 240, 240, .03, .04); }
          let hit = sh.y <= topY() + R; if (!hit) { const r0 = Math.round((sh.y - topY() - R) / RH); for (let r = Math.max(0, r0 - 1); r <= r0 + 1 && !hit; r++) { const row = G.g[r]; if (!row) continue; for (let cc = 0; cc < row.length; cc++) if (row[cc] >= 0 && (cellX(r, cc) - sh.x) ** 2 + (cellY(r) - sh.y) ** 2 < 13.2 * 13.2) { hit = true; break; } } }
          if (hit) { G.shot = null; land(sh.x, sh.y, sh.k); } } }
      // 천장
      const ty = topY() + (G.shake > 0 ? Math.round(Math.sin(now / 18) * 1.5) : 0); G.shake = Math.max(0, G.shake - dt); G.warn = Math.max(0, (G.warn || 0) - dt);
      c.fillStyle = '#7d8597'; c.fillRect(FX, FT - 2, FW, ty - FT + 2); for (let x = FX; x < FX + FW; x += 12) { c.fillStyle = '#9aa3b5'; c.fillRect(x, FT - 2, 6, ty - FT + 2); c.fillStyle = '#5b6273'; c.fillRect(x + 11, FT - 2, 1, ty - FT + 2); } c.fillStyle = '#4a5060'; c.fillRect(FX, ty - 4, FW, 4); c.fillStyle = '#c9d1e0'; c.fillRect(FX, ty - 5, FW, 1); for (let x = FX + 5; x < FX + FW; x += 14) { c.fillStyle = '#22252e'; c.fillRect(x, ty - 3, 2, 2); }
      const wob = G.warn > 0 ? Math.round(Math.sin(now / 30)) : 0;
      G.g.forEach((row, r) => row.forEach((k, cc) => { if (k >= 0) c.drawImage(SPR[k], cellX(r, cc) - 8 + wob, cellY(r) - 8 + (ty - topY())); }));
      // 터짐 · 떨어짐
      for (let i = G.pops.length - 1; i >= 0; i--) { const p = G.pops[i]; p.t += dt; if (p.t < 0) { c.drawImage(SPR[p.k], p.x - 8, p.y - 8); continue; } const k = p.t / .28; if (k >= 1) { G.pops.splice(i, 1); continue; } const rr = 6 + k * 8; c.strokeStyle = PAL[p.k][2]; c.lineWidth = 1; c.beginPath(); c.arc(p.x, p.y, rr, 0, 7); c.stroke(); c.fillStyle = k < .5 ? '#fff' : PAL[p.k][0]; for (let a = 0; a < 6; a++) c.fillRect(Math.round(p.x + Math.cos(a * 1.05 + i) * (rr + 2)), Math.round(p.y + Math.sin(a * 1.05 + i) * (rr + 2)), 2, 2); }
      for (let i = G.falls.length - 1; i >= 0; i--) { const f = G.falls[i]; f.vy += 520 * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.y > LH + 10) { G.falls.splice(i, 1); continue; } c.drawImage(SPR[f.k], Math.round(f.x - 8), Math.round(f.y - 8)); }
      if (G.pts) { G.pts.t += dt; if (G.pts.t > .9) G.pts = null; else { const y = Math.round(G.pts.y - G.pts.t * 18); c.font = 'bold 9px monospace'; c.textAlign = 'center'; c.fillStyle = '#0a1830'; c.fillText(G.pts.v, G.pts.x + 1, y + 1); c.fillStyle = '#7dff9a'; c.fillText(G.pts.v, G.pts.x, y); } }
      // 조준 점선 (한 번 튕기는 곳까지)
      if (state === 'play' && !G.shot) { let x = LX, y = LY, vx = Math.sin(G.ang), vy = -Math.cos(G.ang), n = 0, b = 0; while (n < 26) { x += vx * 11; y += vy * 11; if (x < FX + R) { x = FX + R; vx = -vx; b++; } else if (x > FX + FW - R) { x = FX + FW - R; vx = -vx; b++; } if (b > 1 || y < topY() + R) break; let hit = false; const r0 = Math.round((y - topY() - R) / RH); for (let r = Math.max(0, r0 - 1); r <= r0 + 1 && !hit; r++) { const row = G.g[r]; if (!row) continue; for (let cc = 0; cc < row.length; cc++) if (row[cc] >= 0 && (cellX(r, cc) - x) ** 2 + (cellY(r) - y) ** 2 < 150) { hit = true; break; } } if (hit) break; n++; if (n > 0) { c.fillStyle = (n + Math.floor(now / 120)) % 2 ? '#fff' : '#ffd43b'; c.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2); } } }
      // 발사대
      c.fillStyle = '#0a1830'; c.beginPath(); c.arc(LX, LY + 6, 19, Math.PI, 0); c.fill(); c.fillStyle = '#c98a2b'; c.beginPath(); c.arc(LX, LY + 6, 17.5, Math.PI, 0); c.fill(); c.fillStyle = '#f6c453'; c.beginPath(); c.arc(LX, LY + 6, 14, Math.PI, 0); c.fill(); c.fillStyle = '#14335c'; c.beginPath(); c.arc(LX, LY + 6, 10, Math.PI, 0); c.fill();
      for (let a = 0; a < 7; a++) { const an = Math.PI + a * Math.PI / 6 + G.ang * .5; c.fillStyle = '#7a430c'; c.fillRect(Math.round(LX + Math.cos(an) * 16) - 1, Math.round(LY + 6 + Math.sin(an) * 16) - 1, 2, 2); }
      c.save(); c.translate(LX, LY); c.rotate(G.ang); c.fillStyle = '#0a1830'; c.fillRect(-3, -30, 6, 22); c.beginPath(); c.moveTo(0, -38); c.lineTo(-7, -28); c.lineTo(7, -28); c.fill(); c.fillStyle = '#f6c453'; c.fillRect(-1.5, -29, 3, 20); c.beginPath(); c.moveTo(0, -36); c.lineTo(-5, -29); c.lineTo(5, -29); c.fill(); c.restore();
      if (!G.shot || state !== 'play') { if (state !== 'over') c.drawImage(SPR[G.cur], LX - 8, LY - 8); } if (sh && G.shot) c.drawImage(SPR[sh.k], Math.round(sh.x - 8), Math.round(sh.y - 8));
      c.fillStyle = '#0a1830'; c.fillRect(FX + 3, LY - 30, 27, 10); c.fillStyle = '#7dd3ff'; c.font = 'bold 8px monospace'; c.textAlign = 'left'; c.fillText('NEXT', FX + 5, LY - 22); if (state !== 'over') c.drawImage(SPR[G.next], FX + 8, LY - 18);
      // 친구들
      if (G.moodT > 0) { G.moodT -= dt; if (G.moodT <= 0) G.mood = null; } G.crank = Math.max(0, G.crank - dt * 4);
      const happy = G.mood === 'happy', sad = G.mood === 'sad', j = happy ? Math.abs(Math.sin(now / 110)) * 5 : 0, look = Math.round(G.ang * 1.2);
      pal(LX - 31, LY + 21, false, 'pup', { happy, sad, jump: j, look, arm: Math.round(Math.sin(G.crank * 3 + now / 90 * (G.crank > 0 ? 1 : 0)) * 2) }); pal(LX + 31, LY + 21, true, 'bun', { happy, sad, jump: happy ? Math.abs(Math.cos(now / 110)) * 5 : 0, look: -look, arm: G.shot ? 3 : 0 });
    } else { if (!SPR.length) makeSprites(); const t = now / 1000; for (let i = 0; i < 9; i++) { const k = i % 6, x = FX + 12 + (i * 37) % (FW - 24), y = FT + 30 + ((i * 53 + t * 18 * (1 + i % 3)) % 190); c.drawImage(SPR[k], Math.round(x), Math.round(y)); } pal(LX - 31, LY + 21, false, 'pup', { look: 0, jump: Math.abs(Math.sin(t * 3)) * 3 }); pal(LX + 31, LY + 21, true, 'bun', { look: 0, jump: Math.abs(Math.cos(t * 3)) * 3 }); }
    ctx.imageSmoothingEnabled = false; ctx.drawImage(lo, 0, 0, cv.width, cv.height);
  }
  const ro = new ResizeObserver(size); ro.observe(root); size(); menu(); raf = requestAnimationFrame(frame);
  return { pause, onMute(on) { if (master) master.gain.value = on ? 1 : 0; }, destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); clearTimeout(msgT); window.removeEventListener('keydown', key); window.removeEventListener('keyup', keyUp); if (master) { try { master.disconnect(); } catch (e) {} master = null; } }, _debug: () => ({ get G() { return G; }, get state() { return state; }, fire, setAng(a) { G.ang = a; } }) };
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.bubble = { mount, _t: { makeRound, neigh, colsOf } };
})();

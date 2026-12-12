/* 최씨네 게임장 · 테트리스 (터치용, 큰 블록) */
(() => {
const CSS = `
.tt{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;background:radial-gradient(120% 80% at 50% 0%,#2a2f6b 0%,#141225 70%);color:#fff;font-family:Jua,sans-serif;user-select:none;-webkit-user-select:none}
.tt-info{display:flex;align-items:center;gap:10px;padding:8px 12px;width:100%;max-width:560px;flex:none}
.tt-box{background:rgba(255,255,255,.08);border-radius:12px;padding:3px 10px;text-align:center;line-height:1.15;min-width:62px}
.tt-box small{display:block;font-size:12px;color:#b9b4e0}
.tt-box b{font-weight:400;font-size:20px;font-variant-numeric:tabular-nums}
.tt-next{width:60px;height:44px;background:rgba(255,255,255,.08);border-radius:12px}
.tt-sp{flex:1}
.tt-ic{border:0;background:rgba(255,255,255,.12);color:#fff;border-radius:12px;width:46px;height:44px;display:grid;place-items:center;cursor:pointer}
.tt-ic svg{width:22px;height:22px}
.tt-mid{flex:1;display:flex;align-items:center;justify-content:center;width:100%;min-height:0;position:relative}
.tt-board{display:block;border-radius:10px;box-shadow:0 0 0 3px #3a3f86,0 10px 30px rgba(0,0,0,.5);touch-action:none}
.tt-ctl{flex:none;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;width:100%;max-width:560px;padding:10px 12px;padding-bottom:max(12px,env(safe-area-inset-bottom))}
.tt-ctl button{border:0;border-radius:18px;height:70px;background:#3a3f86;color:#fff;box-shadow:0 5px 0 #23275a;display:grid;place-items:center;cursor:pointer;touch-action:none;font:inherit;font-size:14px}
.tt-ctl button:active,.tt-ctl button.on{transform:translateY(3px);box-shadow:0 2px 0 #23275a;background:#4a50a6}
.tt-ctl svg{width:30px;height:30px}
.tt-ctl .drop{background:#e23d2e;box-shadow:0 5px 0 #9c2014}
.tt-ctl .rot{background:#2f9e7a;box-shadow:0 5px 0 #1d6a51}
.tt-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(10,8,30,.55);z-index:2}
.tt-over[hidden]{display:none}
.tt-card{background:#fff;color:#3b2414;border-radius:24px;padding:22px;text-align:center;max-width:320px;width:calc(100% - 40px)}
.tt-card h3{margin:0 0 6px;font-weight:400;font-size:32px}
.tt-card p{margin:0 0 14px;font-size:16px;line-height:1.45}
.tt-go{border:0;border-radius:999px;background:#e23d2e;color:#fff;font:inherit;font-size:22px;min-height:56px;padding:0 34px;box-shadow:0 5px 0 #9c2014;cursor:pointer}
.tt-opp{width:50px;height:88px;background:rgba(255,255,255,.08);border-radius:8px}
.tt-gb{width:8px;height:88px;background:rgba(255,255,255,.08);border-radius:4px;position:relative;overflow:hidden}
.tt-gb i{position:absolute;left:0;right:0;bottom:0;background:#ff5a5a;transition:height .2s}
.tt-help{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;text-align:left;font-size:15px;margin:0 0 16px}
`;
const ICON = {
  left: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  rot: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v5h-5"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9l7 7 7-7"/></svg>',
  drop: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 5l6 6 6-6M6 12l6 6 6-6"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="#fff"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>'
};
const COLS = 10, ROWS = 18;
const COLORS = ['', '#4fd1ff', '#ffd23f', '#b07cff', '#4cd4a0', '#ff5d73', '#4f7dff', '#ff9a3c', '#8a8fb0'];
const SHAPES = {
  1: [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],
  2: [[1,1],[1,1]],
  3: [[0,1,0],[1,1,1],[0,0,0]],
  4: [[0,1,1],[1,1,0],[0,0,0]],
  5: [[1,1,0],[0,1,1],[0,0,0]],
  6: [[1,0,0],[1,1,1],[0,0,0]],
  7: [[0,0,1],[1,1,1],[0,0,0]]
};
const rotate = m => m[0].map((_, i) => m.map(r => r[i]).reverse());

function mountClassic(el, api, vs, opts = {}) {
  if (!document.getElementById('tt-css')) { const s = document.createElement('style'); s.id = 'tt-css'; s.textContent = CSS; document.head.appendChild(s); }
  el.innerHTML = `<div class="tt">
    <div class="tt-info">
      <div class="tt-box"><small>점수</small><b data-k="score">0</b></div>
      <div class="tt-box"><small>줄</small><b data-k="lines">0</b></div>
      <div class="tt-box"><small>단계</small><b data-k="level">1</b></div>
      <span class="tt-sp"></span>
      ${vs ? '<span class="tt-gb" aria-label="받을 방해 줄"><i data-k="gb" style="height:0"></i></span><canvas class="tt-opp" width="100" height="176" aria-label="상대 판"></canvas>' : ''}
      <canvas class="tt-next" width="120" height="88" aria-label="다음 블록"></canvas>
      <button class="tt-ic" data-a="pause" aria-label="잠깐 멈춤">${ICON.pause}</button>
    </div>
    <div class="tt-mid"><canvas class="tt-board" aria-label="테트리스 판"></canvas>
      <div class="tt-over" data-k="over"><div class="tt-card"><h3 data-k="otitle">테트리스</h3><div data-k="obody"></div><button class="tt-go" data-a="start">시작!</button><button class="tt-back" data-a="back" hidden>놀이 방법 고르기</button></div></div>
    </div>
    <div class="tt-ctl">
      <button data-b="left" aria-label="왼쪽">${ICON.left}</button>
      <button data-b="rot" class="rot" aria-label="돌리기">${ICON.rot}</button>
      <button data-b="down" aria-label="천천히 내리기">${ICON.down}</button>
      <button data-b="drop" class="drop" aria-label="바로 떨어뜨리기">${ICON.drop}</button>
      <button data-b="right" aria-label="오른쪽">${ICON.right}</button>
    </div></div>`;
  const root = el.firstElementChild;
  const q = s => root.querySelector(s);
  const cv = q('.tt-board'), ctx = cv.getContext('2d');
  const nv = q('.tt-next'), nctx = nv.getContext('2d');
  const over = q('[data-k=over]');
  const sfx = api.sfx;
  let cell = 30, dpr = Math.min(2, window.devicePixelRatio || 1);
  let grid, cur, nextT, bag, score, lines, level, dropMs, acc, last, raf, state = 'ready', lockT = 0, lockMoves = 0, flash = null;
  const best = () => api.data('tetris').best || 0;

  q('[data-k=obody]').innerHTML = `<p>최고점 ${best().toLocaleString('ko-KR')}</p><div class="tt-help"><span>판 위를 톡</span><span>블록 돌리기</span><span>좌우로 쓱</span><span>옆으로 옮기기</span><span>아래로 휙</span><span>바로 떨어뜨리기</span></div>`;

  function size() {
    const mid = q('.tt-mid'); const W = mid.clientWidth - 16, H = mid.clientHeight - 16;
    cell = Math.max(16, Math.min(52, Math.floor(Math.min(W / COLS, H / ROWS))));
    cv.width = COLS * cell * dpr; cv.height = ROWS * cell * dpr;
    cv.style.width = COLS * cell + 'px'; cv.style.height = ROWS * cell + 'px';
    draw();
  }
  const ro = new ResizeObserver(size); ro.observe(q('.tt-mid'));

  let rand = Math.random;
  if (vs) { let sd = vs.seed; rand = () => (sd = (sd * 16807) % 2147483647) / 2147483647; }
  function newBag() { const b = [1,2,3,4,5,6,7]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  function take() { if (!bag.length) bag = newBag(); return bag.pop(); }
  function spawn() {
    const t = nextT; nextT = take();
    const m = SHAPES[t].map(r => r.slice());
    cur = { t, m, x: Math.floor((COLS - m[0].length) / 2), y: t === 1 ? -1 : 0 };
    lockT = 0; lockMoves = 0;
    if (collide(cur.m, cur.x, cur.y)) { gameOver(); return; }
    drawNext();
  }
  function collide(m, x, y) {
    for (let r = 0; r < m.length; r++) for (let c = 0; c < m[r].length; c++) {
      if (!m[r][c]) continue;
      const gx = x + c, gy = y + r;
      if (gx < 0 || gx >= COLS || gy >= ROWS) return true;
      if (gy >= 0 && grid[gy][gx]) return true;
    }
    return false;
  }
  function move(dx) { if (state !== 'play' || flash) return false; if (!collide(cur.m, cur.x + dx, cur.y)) { cur.x += dx; touchLock(); sfx.tone([330], .03, 'square', .04); draw(); return true; } return false; }
  function rot() {
    if (state !== 'play' || flash || cur.t === 2) return;
    const m = rotate(cur.m);
    for (const k of [0, -1, 1, -2, 2]) { if (!collide(m, cur.x + k, cur.y)) { cur.m = m; cur.x += k; touchLock(); sfx.tone([520, 660], .04, 'triangle', .07); draw(); return; } }
    if (!collide(m, cur.x, cur.y - 1)) { cur.m = m; cur.y -= 1; draw(); }
  }
  function touchLock() { if (lockT && lockMoves < 12) { lockT = performance.now(); lockMoves++; } }
  function soft() { if (state !== 'play' || flash) return; if (!collide(cur.m, cur.x, cur.y + 1)) { cur.y++; score += 1; acc = 0; ui(); draw(); } else if (!lockT) lockT = performance.now(); }
  function hard() {
    if (state !== 'play' || flash) return;
    let n = 0; while (!collide(cur.m, cur.x, cur.y + 1)) { cur.y++; n++; }
    score += n * 2; sfx.noise(.12, .25, 500); lock();
  }
  function lock() {
    cur.m.forEach((row, r) => row.forEach((v, c) => { if (v && cur.y + r >= 0) grid[cur.y + r][cur.x + c] = cur.t; }));
    const full = []; grid.forEach((row, r) => { if (row.every(v => v)) full.push(r); });
    if (vs && !full.length && pending > 0) { addGarbage(pending); pending = 0; gbUi(); }
    if (vs && full.length >= 2) { let send = [0, 0, 1, 2, 4][full.length]; const cancel = Math.min(pending, send); pending -= cancel; send -= cancel; gbUi(); if (send > 0) { vs.send({ e: 'g', n: send }); if (vs.bot) bot.h = Math.min(18, bot.h + send); } }
    if (full.length) {
      flash = { rows: full, t: performance.now() };
      const pts = [0, 100, 300, 500, 800][full.length] * level;
      score += pts; lines += full.length;
      sfx.tone(full.length === 4 ? [523, 659, 784, 1046, 1318] : [523, 659, 784].slice(0, full.length + 1), .07, 'triangle', .12);
      const nl = 1 + Math.floor(lines / 10);
      if (nl > level) { level = nl; dropMs = Math.max(110, 850 - (level - 1) * 75); setTimeout(() => sfx.tone([392, 523, 659, 784], .09, 'square', .07), 300); }
      ui(); cur = null; draw();
      return;
    }
    sfx.tone([140], .05, 'sine', .12);
    ui(); spawn(); draw();
  }
  function clearRows() {
    const rows = flash.rows; flash = null;
    grid = grid.filter((_, r) => !rows.includes(r));
    while (grid.length < ROWS) grid.unshift(Array(COLS).fill(0));
    spawn(); draw();
  }
  function ui() { q('[data-k=score]').textContent = score.toLocaleString('ko-KR'); q('[data-k=lines]').textContent = lines; q('[data-k=level]').textContent = level; }

  function block(c, x, y, s, color, alpha = 1) {
    c.globalAlpha = alpha;
    const r = Math.max(3, s * .18), p = Math.max(1, s * .05);
    c.fillStyle = color; rr(c, x + p, y + p, s - 2 * p, s - 2 * p, r); c.fill();
    c.fillStyle = 'rgba(255,255,255,.32)'; rr(c, x + p + s * .12, y + p + s * .08, s - 2 * p - s * .24, s * .2, r * .6); c.fill();
    c.fillStyle = 'rgba(0,0,0,.18)'; rr(c, x + p, y + s - p - s * .16, s - 2 * p, s * .16, r * .6); c.fill();
    c.globalAlpha = 1;
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function draw() {
    if (!grid) { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = '#1b1c42'; ctx.fillRect(0, 0, COLS * cell, ROWS * cell); return; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#1b1c42'; ctx.fillRect(0, 0, COLS * cell, ROWS * cell);
    ctx.strokeStyle = 'rgba(255,255,255,.05)'; ctx.lineWidth = 1;
    for (let c = 1; c < COLS; c++) { ctx.beginPath(); ctx.moveTo(c * cell + .5, 0); ctx.lineTo(c * cell + .5, ROWS * cell); ctx.stroke(); }
    for (let r = 1; r < ROWS; r++) { ctx.beginPath(); ctx.moveTo(0, r * cell + .5); ctx.lineTo(COLS * cell, r * cell + .5); ctx.stroke(); }
    grid.forEach((row, r) => row.forEach((v, c) => { if (v) block(ctx, c * cell, r * cell, cell, COLORS[v]); }));
    if (flash) {
      const k = Math.min(1, (performance.now() - flash.t) / 220);
      ctx.fillStyle = `rgba(255,255,255,${.85 * (1 - k) + .15})`;
      flash.rows.forEach(r => ctx.fillRect(0, r * cell, COLS * cell, cell));
    }
    if (cur && state !== 'over') {
      let gy = cur.y; while (!collide(cur.m, cur.x, gy + 1)) gy++;
      cur.m.forEach((row, r) => row.forEach((v, c) => {
        if (!v) return;
        if (gy + r >= 0) { ctx.strokeStyle = COLORS[cur.t]; ctx.globalAlpha = .55; ctx.lineWidth = 2; rr(ctx, (cur.x + c) * cell + 3, (gy + r) * cell + 3, cell - 6, cell - 6, cell * .15); ctx.stroke(); ctx.globalAlpha = 1; }
        if (cur.y + r >= 0) block(ctx, (cur.x + c) * cell, (cur.y + r) * cell, cell, COLORS[cur.t]);
      }));
    }
  }
  function drawNext() {
    nctx.setTransform(1, 0, 0, 1, 0, 0); nctx.clearRect(0, 0, 120, 88);
    if (!nextT) return;
    const m = SHAPES[nextT]; const s = 22;
    const cells = []; m.forEach((row, r) => row.forEach((v, c) => { if (v) cells.push([c, r]); }));
    const minx = Math.min(...cells.map(a => a[0])), maxx = Math.max(...cells.map(a => a[0])), miny = Math.min(...cells.map(a => a[1])), maxy = Math.max(...cells.map(a => a[1]));
    const ox = (120 - (maxx - minx + 1) * s) / 2 - minx * s, oy = (88 - (maxy - miny + 1) * s) / 2 - miny * s;
    cells.forEach(([c, r]) => block(nctx, ox + c * s, oy + r * s, s, COLORS[nextT]));
  }

  /* ---------- 1:1 대전 ---------- */
  let pending = 0, oppBoard = '', vsTimer = 0, vsOverFlag = false;
  const bot = { h: 0, next: 0, deadAt: 0 };
  function gbUi() { const g = q('[data-k=gb]'); if (g) g.style.height = Math.min(100, pending / 10 * 100) + '%'; }
  function addGarbage(n) {
    const hole = Math.floor(rand() * COLS);
    for (let i = 0; i < n; i++) {
      if (grid[0].some(v => v)) { gameOver(); return; }
      grid.shift(); const row = Array(COLS).fill(8); row[hole] = 0; grid.push(row);
    }
    if (cur && collide(cur.m, cur.x, cur.y)) cur.y = Math.max(-2, cur.y - n);
    sfx.noise(.2, .2, 300);
  }
  function drawOpp() {
    const c = q('.tt-opp'); if (!c) return; const x = c.getContext('2d'); x.clearRect(0, 0, 100, 176);
    const cs = 10, s2 = oppBoard;
    for (let i = 0; i < Math.min(s2.length, COLS * ROWS); i++) { const v = +s2[i]; if (!v) continue; x.fillStyle = COLORS[v] || '#8a8fb0'; x.fillRect((i % COLS) * cs, Math.floor(i / COLS) * 9.7 + 1, cs - 1, 8.7); }
  }
  function boardStr() { const g = grid.map(r => r.slice()); if (cur) cur.m.forEach((row, r) => row.forEach((v, c) => { if (v && cur.y + r >= 0 && cur.y + r < ROWS) g[cur.y + r][cur.x + c] = cur.t; })); return g.map(r => r.map(v => Math.min(8, v)).join('')).join(''); }
  function vsDone(r, txt) { if (vsOverFlag) return; vsOverFlag = true; clearInterval(vsTimer); state = 'over'; setTimeout(() => vs.end(r, txt), 700); }
  function vsInit() {
    q('[data-a=pause]').hidden = true; over.hidden = true;
    vs.on(m => {
      if (vsOverFlag) return;
      if (m.e === 'left') return vsDone('win', '상대가 나갔어요.');
      if (m.e === 'dead') { sfx.tone([523, 659, 784], .1, 'triangle', .1); return vsDone('win', `상대 판이 꽉 찼어요! 나는 ${lines}줄 지웠어요.`); }
      if (m.e === 'g') { pending = Math.min(20, pending + (m.n | 0)); gbUi(); sfx.tone([196], .08, 'sawtooth', .06); }
      if (m.e === 'b' && typeof m.s === 'string') { oppBoard = m.s.slice(0, 200); drawOpp(); }
    });
    vsTimer = setInterval(() => {
      if (state !== 'play') return;
      if (!vs.bot) { vs.send({ e: 'b', s: boardStr() }); return; }
      const now = performance.now();
      if (!bot.next) { bot.next = now + 14000; bot.deadAt = now + 100000 + Math.random() * 100000; }
      if (Math.random() < .2) bot.h = Math.min(18, bot.h + 1);
      if (Math.random() < .12 && bot.h > 2) bot.h -= 2;
      if (now > bot.next) { bot.next = now + 14000 + Math.random() * 9000; pending = Math.min(20, pending + 1 + (Math.random() < .3 ? 1 : 0)); gbUi(); }
      let str = ''; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) str += (ROWS - r <= bot.h && (c * 7 + r * 3) % 9) ? String(1 + ((c + r) % 7)) : '0';
      oppBoard = str; drawOpp();
      if (bot.h >= 18 || now > bot.deadAt) { sfx.tone([523, 659, 784], .1, 'triangle', .1); vsDone('win', `컴퓨터 친구 판이 꽉 찼어요! 나는 ${lines}줄 지웠어요.`); }
    }, 600);
    start();
  }

  function loop(t) {
    raf = requestAnimationFrame(loop);
    if (state !== 'play') { last = t; return; }
    const dt = t - (last || t); last = t;
    if (flash) { if (t - flash.t > 230) clearRows(); else draw(); return; }
    if (!cur) return;
    if (held.down) { held.downAcc = (held.downAcc || 0) + dt; while (held.downAcc > 45) { held.downAcc -= 45; soft(); } }
    acc += dt;
    if (acc >= dropMs) {
      acc = 0;
      if (!collide(cur.m, cur.x, cur.y + 1)) { cur.y++; draw(); }
      else if (!lockT) lockT = performance.now();
    }
    if (lockT && collide(cur.m, cur.x, cur.y + 1) && performance.now() - lockT > 420) lock();
    else if (lockT && !collide(cur.m, cur.x, cur.y + 1)) lockT = 0;
  }

  function start() {
    if (api.round && !api.round('새 판')) return; 
    grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    bag = newBag(); nextT = take(); score = 0; lines = 0; level = 1; dropMs = 850; acc = 0; flash = null;
    ui(); over.hidden = true; state = 'play'; spawn(); draw();
    sfx.tone([392, 523, 659], .08, 'triangle', .1);
  }
  function gameOver() {
    if (vs) { if (state === 'over') return; state = 'over'; draw(); vs.send({ e: 'dead' }); sfx.tone([392, 330, 262, 196], .14, 'triangle', .12); vsDone('lose', `${lines}줄 지웠어요.`); return; }
    state = 'over'; draw();
    sfx.tone([392, 330, 262, 196], .14, 'triangle', .12);
    const g = api.data('tetris');
    const prev = g.best || 0;
    const b = api.result('tetris', score, { lines: (g.lines || 0) + lines });
    api.modal(score > prev && score > 0 ? '새 최고점!' : '게임 끝!', `점수 ${score.toLocaleString('ko-KR')} · ${lines}줄\n최고점 ${b.toLocaleString('ko-KR')}`, [
      { label: '다시 하기', primary: true, onClick: start },
      ...(opts.onBack ? [{ label: '놀이 방법 고르기', onClick: () => opts.onBack() }] : []),
      { label: '그만하기', onClick: () => api.exit() }
    ]);
  }
  function pause() {
    if (state !== 'play' || vs) return;
    state = 'pause';
    q('[data-k=otitle]').textContent = '잠깐 멈춤';
    q('[data-k=obody]').innerHTML = `<p>점수 ${score.toLocaleString('ko-KR')}</p>`;
    q('[data-a=start]').textContent = '계속하기';
    over.hidden = false;
  }
  q('[data-a=start]').onclick = () => { if (state === 'pause') { state = 'play'; over.hidden = true; last = 0; } else start(); };
  q('[data-a=pause]').onclick = pause;
  if (opts.onBack) { const bb = q('[data-a=back]'); bb.hidden = false; bb.onclick = () => opts.onBack(); }

  /* 버튼: 누르고 있으면 반복 */
  const held = {};
  const timers = {};
  root.querySelectorAll('.tt-ctl button').forEach(b => {
    const k = b.dataset.b;
    const down = e => {
      e.preventDefault(); b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch (_) {}
      if (k === 'left' || k === 'right') {
        const dx = k === 'left' ? -1 : 1; move(dx);
        timers[k] = setTimeout(function rep() { move(dx); timers[k] = setTimeout(rep, 55); }, 170);
      } else if (k === 'rot') rot();
      else if (k === 'drop') hard();
      else if (k === 'down') { soft(); held.down = true; held.downAcc = -120; }
    };
    const up = () => { b.classList.remove('on'); clearTimeout(timers[k]); if (k === 'down') held.down = false; };
    b.addEventListener('pointerdown', down);
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
  });

  /* 판 위 손가락 동작 */
  let g0 = null;
  cv.addEventListener('pointerdown', e => { e.preventDefault(); g0 = { x: e.clientX, y: e.clientY, t: performance.now(), mx: 0, my: 0, moved: false }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
  cv.addEventListener('pointermove', e => {
    if (!g0) return;
    const dx = e.clientX - g0.x, dy = e.clientY - g0.y;
    const stepX = Math.trunc(dx / (cell * .9)) - g0.mx;
    if (stepX) { for (let i = 0; i < Math.abs(stepX); i++) move(Math.sign(stepX)); g0.mx += stepX; g0.moved = true; }
    const stepY = Math.trunc(dy / cell) - g0.my;
    if (stepY > 0 && Math.abs(dx) < cell * 1.5) { for (let i = 0; i < stepY; i++) soft(); g0.my += stepY; g0.moved = true; }
  });
  cv.addEventListener('pointerup', e => {
    if (!g0) return;
    const dt = performance.now() - g0.t, dy = e.clientY - g0.y, dx = e.clientX - g0.x;
    if (dy > cell * 2 && dy / dt > .9 && Math.abs(dx) < dy * .6) hard();
    else if (!g0.moved && dt < 300 && Math.hypot(dx, dy) < 12) rot();
    g0 = null;
  });
  cv.addEventListener('pointercancel', () => { g0 = null; });

  const key = e => {
    if (state !== 'play') { if ((e.key === 'Enter' || e.key === ' ') && !over.hidden) { e.preventDefault(); q('[data-a=start]').click(); } return; }
    const m = { ArrowLeft: () => move(-1), ArrowRight: () => move(1), ArrowUp: rot, x: rot, z: rot, ArrowDown: soft, ' ': hard, p: pause, Escape: pause };
    const f = m[e.key]; if (f) { e.preventDefault(); f(); }
  };
  window.addEventListener('keydown', key);

  size();
  raf = requestAnimationFrame(loop);
  if (vs) vsInit();
  return {
    pause: vs ? () => {} : pause,
    destroy() { clearInterval(vsTimer); vsOverFlag = true; cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('keydown', key); Object.values(timers).forEach(clearTimeout); }
  };
}
/* ---------- 놀이 방법 고르기: 클래식(떨어지는 블록) / 어드벤처(케이크 블록 맞추기) ---------- */
const MCSS = `
.tm{position:absolute;inset:0;display:grid;place-items:center;padding:18px;background:linear-gradient(#0f6e66,#0b4f49);font-family:Jua,sans-serif;color:#fff;overflow:auto}
.tm .in{width:100%;max-width:520px;display:grid;gap:14px;text-align:center}
.tm h2{margin:0;font:400 clamp(30px,8vw,40px)/1.1 "Black Han Sans",Jua,sans-serif}
.tm p{margin:0;color:#c8f1ec;font-size:16px}
.tm .modes{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.tm .modes button{border:0;border-radius:22px;padding:14px 10px 16px;cursor:pointer;font:inherit;display:grid;justify-items:center;gap:6px;box-shadow:0 6px 0 rgba(0,0,0,.25);min-height:200px}
.tm .modes button:active{transform:translateY(4px);box-shadow:0 2px 0 rgba(0,0,0,.25)}
.tm .modes .c{background:#12B5A6;color:#fff}
.tm .modes .a{background:linear-gradient(#fff2ef,#f6d7d2);color:#7a4e40}
.tm .modes svg{width:92px;height:92px}
.tm .modes b{font:400 24px/1.1 "Black Han Sans",Jua,sans-serif}
.tm .modes small{font-size:14px;line-height:1.35;opacity:.9}
.tm .modes em{font-style:normal;font-size:14px;padding:3px 10px;border-radius:999px;background:rgba(0,0,0,.15)}
.tm .modes .a em{background:rgba(160,90,70,.15)}
.tt-back{margin-top:8px;border:0;border-radius:14px;min-height:44px;padding:0 16px;font:inherit;font-size:16px;color:#0b4f49;background:#e4f7f4;cursor:pointer}
@media (max-width:380px){.tm .modes{grid-template-columns:1fr}.tm .modes button{min-height:150px}}
`;
const ICON_C = '<svg viewBox="0 0 92 92" aria-hidden="true"><rect x="10" y="58" width="16" height="16" rx="4" fill="#ffd23f"/><rect x="26" y="58" width="16" height="16" rx="4" fill="#ffd23f"/><rect x="26" y="42" width="16" height="16" rx="4" fill="#ff5d73"/><rect x="42" y="58" width="16" height="16" rx="4" fill="#4cd4a0"/><rect x="58" y="58" width="16" height="16" rx="4" fill="#4cd4a0"/><rect x="58" y="42" width="16" height="16" rx="4" fill="#4cd4a0"/><rect x="34" y="10" width="16" height="16" rx="4" fill="#b07cff"/><rect x="34" y="26" width="16" height="16" rx="4" fill="#b07cff"/><rect x="50" y="26" width="16" height="16" rx="4" fill="#b07cff"/><path d="M58 12v10m-4-4 4 4 4-4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
const ICON_A = '<svg viewBox="0 0 92 92" aria-hidden="true"><rect x="8" y="8" width="76" height="76" rx="12" fill="#4b2e27"/>' + [[1,1,'#ffd1dc','#ff9fbd'],[2,1,'#ffd1dc','#ff9fbd'],[1,2,'#c9f2e0','#86d9b7'],[3,3,'#fff0b8','#ffd36b'],[2,3,'#fff0b8','#ffd36b'],[0,3,'#d9ccff','#a98cf0']].map(([x,y,a,b])=>`<g transform="translate(${12+x*18} ${12+y*18})"><rect width="16" height="16" rx="3" fill="#f4e3cf"/><path d="M0 3a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v5q-2 3-4 0t-4 1-4-1-4 1z" fill="${b}"/><rect width="16" height="5" rx="3" fill="${a}"/></g>`).join('') + '</svg>';
function mount(el, api, vs) {
  if (vs) return mountClassic(el, api, vs);
  if (!document.getElementById('tm-css')) { const s = document.createElement('style'); s.id = 'tm-css'; s.textContent = MCSS; document.head.appendChild(s); }
  let inst = null;
  const choose = () => {
    try { inst?.destroy?.(); } catch (e) {} inst = null;
    const g = api.data('tetris'), last = g.mode === 'adv' ? 'a' : 'c';
    el.innerHTML = `<div class="tm"><div class="in"><h2>테트리스</h2><p>어떤 방법으로 놀까요?</p><div class="modes">
      <button class="c" data-m="classic">${ICON_C}<b>클래식</b><small>떨어지는 블록을 돌려서<br>가로줄을 채워요</small><em>최고점 ${(g.best || 0).toLocaleString('ko-KR')}</em></button>
      <button class="a" data-m="adv">${ICON_A}<b>어드벤처</b><small>케이크 블록을 끌어다 놓아<br>가로·세로 줄을 채워요</small><em>최고점 ${(g.advBest || 0).toLocaleString('ko-KR')}</em></button>
    </div></div></div>`;
    el.querySelector(`.${last}`).focus();
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
      const m = b.dataset.m; api.save('tetris', { mode: m === 'adv' ? 'adv' : 'classic' }); api.sfx.tone([523, 659], .06, 'triangle', .08);
      inst = m === 'adv' && window.ChoiGames.tblock ? window.ChoiGames.tblock.mount(el, api, { onBack: choose }) : mountClassic(el, api, null, { onBack: choose });
    });
  };
  choose();
  return { pause() { inst?.pause?.(); }, destroy() { try { inst?.destroy?.(); } catch (e) {} } };
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.tetris = { mount };
})();

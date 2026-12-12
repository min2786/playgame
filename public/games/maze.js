/* 최씨네 게임장 · 보물섬 미로 탐험 (뼈대 V1: 그림은 나중에 시트 2장으로 교체) */
(() => {
'use strict';
/* 그림 시트: tiles(4×2: 모래길·덤불벽·바다·야자수·열쇠·닫힌 보물상자·열린 보물상자·깃발), heroes(2칸: 남자아이·여자아이 해적) */
const READY = false, AV = 1;
const STAGES = 12;
const CSS = `.mz-pad{position:absolute;right:12px;bottom:12px;z-index:3;display:grid;grid-template-columns:repeat(3,62px);grid-template-rows:repeat(3,62px);gap:4px}
.mz-pad button{border:4px solid #fff;border-radius:18px;background:linear-gradient(180deg,#6cc8ff,#2f86e0);color:#fff;font-size:26px;box-shadow:0 4px 0 #1d5aa3;padding:0;touch-action:none;font-family:system-ui}
.mz-pad button:active{transform:translateY(3px);box-shadow:0 1px 0 #1d5aa3}
.mz-pad .u{grid-column:2;grid-row:1}.mz-pad .l{grid-column:1;grid-row:2}.mz-pad .r{grid-column:3;grid-row:2}.mz-pad .d{grid-column:2;grid-row:3}
.mz-stg{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;max-width:560px}
.mz-stg button{aspect-ratio:1;border:4px solid #fff;border-radius:18px;background:linear-gradient(180deg,#ffe08a,#ffb52e);box-shadow:0 4px 0 #c97700;font-size:22px;color:#7a4700;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1}
.mz-stg button small{font-size:11px}.mz-stg button:disabled{filter:grayscale(1);opacity:.55}
@container (max-aspect-ratio:1/1){.mz-pad{left:50%;right:auto;transform:translateX(-50%);grid-template-columns:repeat(3,70px);grid-template-rows:repeat(3,70px)}}`;
function mount(el, api) {
  const kit = window.KidKit; if (!document.getElementById('mz-css')) { const s = document.createElement('style'); s.id = 'mz-css'; s.textContent = CSS; document.head.appendChild(s); }
  const sh = kit.shell(el, { bg: '#2fb5e8', menuBg: 'linear-gradient(180deg,#5ccaf5,#fff1c9)' }), root = sh.root;
  const cv = document.createElement('canvas'); root.appendChild(cv);
  const img = kit.images('maze', ['tiles', 'heroes'], READY, AV);
  root.insertAdjacentHTML('beforeend', '<div class="kk-hud" data-k="hud" hidden><button class="kk-ib" data-a="pause" aria-label="일시정지">Ⅱ</button><span class="kk-chip" data-k="stg">1단계</span><span class="kk-chip" data-k="key">🗝️ 0/1</span><span class="sp"></span><span class="kk-chip" data-k="time">⏱ 0</span></div>' +
    '<div class="mz-pad" data-k="pad" hidden><button class="u" data-d="0,-1" aria-label="위">▲</button><button class="l" data-d="-1,0" aria-label="왼쪽">◀</button><button class="r" data-d="1,0" aria-label="오른쪽">▶</button><button class="d" data-d="0,1" aria-label="아래">▼</button></div>' + (READY ? '' : '<div class="kk-ph">임시 그림 · 에셋 준비 중</div>'));
  const Q = k => root.querySelector('[data-k="' + k + '"]');
  const W = 1600, H = 900, vw = kit.fitCanvas(cv, W, H, () => draw()), ctx = vw.ctx;
  const sfx = (f, d, w, v) => kit.tone(api, f, d, w, v);
  const data = () => api.data('maze');
  let stage = 1, grid = [], gw = 0, gh = 0, pl = { x: 1, y: 1, fx: 1, fy: 1 }, keys = [], got = 0, chest = { x: 1, y: 1 }, state = 'menu', raf = 0, last = 0, t = 0, el0 = 0, hold = null, holdT = 0, hero = 0, fog = false, face = 1, trail = [];
  function menu() {
    state = 'menu'; stop(); sh.clear(); Q('hud').hidden = true; Q('pad').hidden = true;
    const g = data(), unl = Math.max(1, g.unl || 1), st = g.st || [];
    sh.layer('kk-menu', '<h1 class="kk-logo">보물섬 미로</h1><p class="kk-sub">열쇠를 모두 찾아 보물상자를 열어요!</p><div class="mz-stg">' +
      Array.from({ length: STAGES }, (_, i) => '<button data-a="stage" data-i="' + (i + 1) + '"' + (i + 1 > unl ? ' disabled' : '') + '>' + (i + 1) + '<small>' + (st[i] ? '⭐'.repeat(st[i]) : i + 1 > unl ? '🔒' : '') + '</small></button>').join('') + '</div>' +
      '<div class="kk-row"><button class="kk-btn" data-a="stage" data-i="' + Math.min(STAGES, unl) + '">🏴‍☠️ ' + Math.min(STAGES, unl) + '단계 출발</button><button class="kk-btn green" data-a="hero">' + (hero ? '👧 아인' : '👦 인우') + ' 바꾸기</button></div>');
  }
  function gen(cols, rows) {
    gw = cols * 2 + 1; gh = rows * 2 + 1; grid = Array.from({ length: gh }, () => Array(gw).fill(1));
    const st = [[0, 0]], seen = new Set(['0,0']); grid[1][1] = 0;
    while (st.length) {
      const [cx, cy] = st[st.length - 1], nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [cx + dx, cy + dy, dx, dy]).filter(([x, y]) => x >= 0 && y >= 0 && x < cols && y < rows && !seen.has(x + ',' + y));
      if (!nb.length) { st.pop(); continue; }
      const [nx, ny, dx, dy] = nb[Math.floor(Math.random() * nb.length)]; seen.add(nx + ',' + ny);
      grid[cy * 2 + 1 + dy][cx * 2 + 1 + dx] = 0; grid[ny * 2 + 1][nx * 2 + 1] = 0; st.push([nx, ny]);
    }
    // 고리 몇 개 뚫어서 길을 여러 갈래로
    for (let i = 0; i < cols * rows / 8; i++) { const x = 1 + Math.floor(Math.random() * (gw - 2)), y = 1 + Math.floor(Math.random() * (gh - 2)); if (grid[y][x] === 1 && ((grid[y][x - 1] === 0 && grid[y][x + 1] === 0) || (grid[y - 1][x] === 0 && grid[y + 1][x] === 0))) grid[y][x] = 0; }
  }
  function far(from) {
    const d = Array.from({ length: gh }, () => Array(gw).fill(-1)), q = [from]; d[from.y][from.x] = 0; let best = from;
    while (q.length) { const c = q.shift(); if (d[c.y][c.x] > d[best.y][best.x]) best = c; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = c.x + dx, y = c.y + dy; if (grid[y] && grid[y][x] === 0 && d[y][x] < 0) { d[y][x] = d[c.y][c.x] + 1; q.push({ x, y }); } } }
    return { best, d };
  }
  function start(s) {
    if (api.round && !api.round(s + '단계')) return;
    stage = s; sh.clear(); Q('hud').hidden = false; Q('pad').hidden = false;
    gen(4 + s, 3 + Math.ceil(s * .6)); fog = s >= 7;
    pl = { x: 1, y: 1, fx: 1, fy: 1 }; trail = [];
    const f = far(pl); chest = f.best;
    const cells = []; for (let y = 1; y < gh; y += 2) for (let x = 1; x < gw; x += 2) if (f.d[y][x] > 4 && !(x === chest.x && y === chest.y)) cells.push({ x, y, d: f.d[y][x] });
    cells.sort(() => Math.random() - .5); const need = Math.min(3, 1 + Math.floor((s - 1) / 3)); keys = cells.slice(0, need).map(c => ({ x: c.x, y: c.y, got: false })); got = 0;
    state = 'play'; t = 0; el0 = 0; hud(); last = performance.now(); raf = requestAnimationFrame(frame); sfx([523, 659], .08, 'triangle', .05);
    sh.toast('열쇠 ' + keys.length + '개를 찾아요!');
  }
  function hud() { Q('stg').textContent = stage + '단계'; Q('key').textContent = '🗝️ ' + got + '/' + keys.length; Q('time').textContent = '⏱ ' + Math.floor(el0); }
  function step(dx, dy) {
    if (state !== 'play' || pl.fx !== pl.x || pl.fy !== pl.y) return;
    const nx = pl.x + dx, ny = pl.y + dy; if (!grid[ny] || grid[ny][nx] !== 0) { return; }
    if (dx) face = dx; trail.push({ x: pl.x, y: pl.y, l: 1 }); pl.x = nx; pl.y = ny; sfx([300 + Math.random() * 60], .025, 'sine', .02);
  }
  function arrive() {
    for (const k of keys) if (!k.got && k.x === pl.x && k.y === pl.y) { k.got = true; got++; hud(); sfx([880, 1175], .1, 'triangle', .06); sh.toast(got < keys.length ? '열쇠 찾았다! 남은 열쇠 ' + (keys.length - got) + '개' : '열쇠 다 모았어요! 보물상자로!'); }
    if (pl.x === chest.x && pl.y === chest.y) { if (got >= keys.length) clear(); else sh.toast('열쇠가 ' + (keys.length - got) + '개 더 필요해요!'); }
  }
  function clear() {
    state = 'clear'; draw(); stop(); Q('pad').hidden = true;
    const par = (gw + gh) * 1.1 + keys.length * 6, stars = el0 <= par ? 3 : el0 <= par * 1.6 ? 2 : 1;
    const g = data(), st = (g.st || []).slice(); st[stage - 1] = Math.max(st[stage - 1] || 0, stars);
    api.result('maze', stars * 100 + stage * 50, { unl: Math.max(g.unl || 1, Math.min(STAGES, stage + 1)), st, completed: (g.completed || 0) + 1 });
    sfx([523, 659, 784, 1046], .15, 'triangle', .06);
    sh.panel('<h2>보물 발견!</h2><div class="kk-big">' + '⭐'.repeat(stars) + '<span style="opacity:.25">' + '⭐'.repeat(3 - stars) + '</span></div><p>' + stage + '단계 · ' + Math.floor(el0) + '초</p><div class="kk-acts"><button class="kk-btn blue" data-a="menu">지도 보기</button><button class="kk-btn pink" data-a="retry">다시 하기</button>' + (stage < STAGES ? '<button class="kk-btn" data-a="next">다음 단계</button>' : '') + '</div>');
  }
  function frame(now) {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
    if (state !== 'play') return;
    el0 += dt; if (Math.floor(el0) !== Math.floor(el0 - dt)) hud();
    const sp = 9 * dt; pl.fx += Math.sign(pl.x - pl.fx) * Math.min(sp, Math.abs(pl.x - pl.fx)); pl.fy += Math.sign(pl.y - pl.fy) * Math.min(sp, Math.abs(pl.y - pl.fy));
    if (pl.fx === pl.x && pl.fy === pl.y) { if (!frame.at || frame.at.x !== pl.x || frame.at.y !== pl.y) { frame.at = { x: pl.x, y: pl.y }; arrive(); if (state !== 'play') return; } if (hold) { holdT -= dt; if (holdT <= 0) { step(hold[0], hold[1]); holdT = 0; } } }
    for (const tr of trail) tr.l -= dt * .6; trail = trail.filter(x => x.l > 0);
    draw(); raf = requestAnimationFrame(frame);
  }
  function tile(i, x, y, s) { const ts = img.get('tiles'); if (ts) { const cw = ts.naturalWidth / 4, ch = ts.naturalHeight / 2; ctx.drawImage(ts, (i % 4) * cw, Math.floor(i / 4) * ch, cw, ch, x, y, s, s); return true; } return false; }
  function draw() {
    if (!ctx) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#2fb5e8'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 12; i++) ctx.fillRect(((i * 173 + t * 20) % 1800) - 100, (i * 97) % 900, 60, 5);
    if (!grid.length) return;
    const s = Math.floor(Math.min((W - 80) / gw, (H - 130) / gh)), ox = (W - s * gw) / 2, oy = 100 + (H - 110 - s * gh) / 2;
    ctx.fillStyle = '#f3dc9b'; kit.rr(ctx, ox - s * .4, oy - s * .4, s * (gw + .8), s * (gh + .8), s * .8); ctx.fill();
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
      const px = ox + x * s, py = oy + y * s;
      if (fog && Math.hypot(x - pl.fx, y - pl.fy) > 3.6) { ctx.fillStyle = '#1c5a86'; ctx.fillRect(px, py, s + 1, s + 1); continue; }
      if (grid[y][x]) { if (!tile(1, px, py, s)) { ctx.fillStyle = '#3fae5a'; kit.rr(ctx, px + 2, py + 2, s - 4, s - 4, s * .35); ctx.fill(); ctx.fillStyle = '#5bcc6f'; ctx.beginPath(); ctx.arc(px + s * .38, py + s * .38, s * .22, 0, 7); ctx.fill(); } }
      else tile(0, px, py, s);
    }
    for (const tr of trail) { ctx.fillStyle = 'rgba(160,110,60,' + tr.l * .35 + ')'; ctx.beginPath(); ctx.arc(ox + (tr.x + .5) * s, oy + (tr.y + .6) * s, s * .1, 0, 7); ctx.fill(); }
    const icon = (ix, ch, x, y, k) => { if (fog && Math.hypot(x - pl.fx, y - pl.fy) > 3.6) return; const b = Math.sin(t * 4 + x) * s * .06; if (!tile(ix, ox + x * s, oy + y * s + b, s)) { ctx.font = s * (k || .8) + 'px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ch, ox + (x + .5) * s, oy + (y + .52) * s + b); } };
    for (const k of keys) if (!k.got) icon(4, '🗝️', k.x, k.y);
    icon(got >= keys.length ? 6 : 5, got >= keys.length ? '💰' : '🧰', chest.x, chest.y, .85);
    const hs = img.get('heroes'), hx = ox + (pl.fx + .5) * s, hy = oy + (pl.fy + .5) * s, hop = Math.abs(Math.sin(t * 14)) * (pl.fx !== pl.x || pl.fy !== pl.y ? s * .12 : 0);
    if (hs) kit.cell(ctx, hs, 2, 1, hero, hx, hy - hop - s * .1, s * 1.1, face < 0);
    else { ctx.save(); ctx.translate(hx, hy - hop); ctx.scale(face < 0 ? 1 : -1, 1); ctx.font = s * .85 + 'px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(hero ? '👧' : '👦', 0, 0); ctx.restore(); }
  }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  const DIRS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };
  function key(e) { const d = DIRS[e.code]; if (!d || state !== 'play') return; e.preventDefault(); if (e.type === 'keydown') { if (!hold || hold[0] !== d[0] || hold[1] !== d[1]) { hold = d; holdT = 0; step(d[0], d[1]); } } else if (hold && hold[0] === d[0] && hold[1] === d[1]) hold = null; }
  const pad = Q('pad');
  pad.addEventListener('pointerdown', e => { const b = e.target.closest('[data-d]'); if (!b) return; e.preventDefault(); const d = b.dataset.d.split(',').map(Number); hold = d; holdT = .18; step(d[0], d[1]); });
  const release = () => { hold = null; }; window.addEventListener('pointerup', release); pad.addEventListener('pointercancel', release);
  let sw = null; cv.addEventListener('pointerdown', e => { sw = { x: e.clientX, y: e.clientY }; }); cv.addEventListener('pointerup', e => { if (!sw) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; Math.abs(dx) > Math.abs(dy) ? step(Math.sign(dx), 0) : step(0, Math.sign(dy)); });
  function click(e) {
    const b = e.target.closest('button[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a;
    if (a === 'stage') start(+b.dataset.i); else if (a === 'retry') start(stage); else if (a === 'next') start(Math.min(STAGES, stage + 1)); else if (a === 'menu') menu();
    else if (a === 'hero') { hero = hero ? 0 : 1; menu(); }
    else if (a === 'pause' && state === 'play') { state = 'pause'; stop(); sh.panel('<h2>잠깐 쉬어요</h2><div class="kk-acts"><button class="kk-btn blue" data-a="menu">지도 보기</button><button class="kk-btn" data-a="resume">계속하기</button></div>'); }
    else if (a === 'resume') { b.closest('.kk-layer').remove(); state = 'play'; last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  root.addEventListener('click', click); window.addEventListener('keydown', key); window.addEventListener('keyup', key); menu(); draw();
  return { pause() { if (state === 'play') { state = 'pause'; stop(); sh.panel('<h2>잠깐 쉬어요</h2><div class="kk-acts"><button class="kk-btn blue" data-a="menu">지도 보기</button><button class="kk-btn" data-a="resume">계속하기</button></div>'); } }, destroy() { stop(); vw.stop(); window.removeEventListener('keydown', key); window.removeEventListener('keyup', key); window.removeEventListener('pointerup', release); } };
}
window.ChoiGames = window.ChoiGames || {}; window.ChoiGames.maze = { mount };
})();

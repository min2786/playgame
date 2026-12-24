/* 최씨네 볼링장 — 위에서 내려다보는 볼링
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, LX0 = 60, LX1 = 300, CX = 180, FOUL = 560, HEAD = 262, ROW = 54, GAP = 62, PR = 12, BR = 22, PIT = 56, BM = 6, PM = 1.25, DT = 1 / 240;
const SPOTS = []; for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) SPOTS.push([CX + (i - r / 2) * GAP, HEAD - r * ROW]);
const DIF = [{ n: '쉬움', err: 30 }, { n: '보통', err: 17 }, { n: '어려움', err: 8 }];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const CFG = { fr: 110, lr: 8, rest: .85, bm: 6 };
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;

/* ---------- 점수 계산 ---------- */
function frameScores(rolls, N) { // 판마다 쌓인 점수(아직 모르면 null)
  const out = []; let i = 0, sum = 0;
  for (let f = 0; f < N; f++) {
    if (i >= rolls.length) { out.push(null); continue; }
    if (f === N - 1) { const a = rolls[i], b = rolls[i + 1], c = rolls[i + 2]; const done = b != null && (a === 10 || a + b === 10 ? c != null : true); if (!done) { out.push(null); i = rolls.length; continue; } sum += a + b + (c || 0); out.push(sum); i += 3; continue; }
    if (rolls[i] === 10) { if (rolls[i + 2] == null) { out.push(null); i += 1; if (rolls[i] == null) i = rolls.length; continue; } sum += 10 + rolls[i + 1] + rolls[i + 2]; out.push(sum); i += 1; }
    else { if (rolls[i + 1] == null) { out.push(null); i = rolls.length; continue; } const s = rolls[i] + rolls[i + 1]; if (s === 10) { if (rolls[i + 2] == null) { out.push(null); i += 2; continue; } sum += 10 + rolls[i + 2]; } else sum += s; out.push(sum); i += 2; }
  }
  return out;
}
function total(rolls, N) { // 지금까지 확정된 점수 + 진행 중인 판의 쓰러뜨린 수
  const fs = frameScores(rolls, N); let last = 0; fs.forEach(v => { if (v != null) last = v; }); return last;
}
function marks(rolls, N) { // 판마다 표시할 글자
  const out = []; let i = 0;
  for (let f = 0; f < N; f++) {
    const m = [];
    if (f === N - 1) { const a = rolls[i], b = rolls[i + 1], c2 = rolls[i + 2]; if (a != null) m.push(a === 10 ? 'X' : a || '-'); if (b != null) m.push(a === 10 ? (b === 10 ? 'X' : b || '-') : a + b === 10 ? '/' : b || '-'); if (c2 != null) m.push(c2 === 10 ? 'X' : (a === 10 && b !== 10 && b + c2 === 10) ? '/' : c2 || '-'); i += 3; }
    else if (rolls[i] === 10) { m.push('X'); i += 1; }
    else { if (rolls[i] != null) m.push(rolls[i] || '-'); if (rolls[i + 1] != null) m.push(rolls[i] + rolls[i + 1] === 10 ? '/' : rolls[i + 1] || '-'); i += 2; }
    out.push(m);
  }
  return out;
}

/* ---------- 물리 ---------- */
function mkPins(mask) { return SPOTS.map(([x, y], i) => ({ i, x, y, vx: 0, vy: 0, up: true, gone: !(mask == null || mask[i]), a: 0, va: 0, wob: 0, fade: 1 })); }
function step(w, dt, ev) {
  const b = w.ball;
  if (b && !b.out) {
    if (!b.gutter && b.y < 470 && b.y > HEAD + 30) b.vx += b.spin * 150 * dt;
    b.x += b.vx * dt; b.y += b.vy * dt; b.roll += Math.hypot(b.vx, b.vy) * dt;
    if (!b.gutter && (b.x < LX0 + 2 || b.x > LX1 - 2) && b.y > PIT + 20) { b.gutter = b.x < CX ? -1 : 1; b.vx = 0; b.vy = -Math.max(120, Math.abs(b.vy) * .8); ev && ev('gutter'); }
    if (b.gutter) b.x += ((b.gutter < 0 ? LX0 - 12 : LX1 + 12) - b.x) * Math.min(1, dt * 14);
    if (b.y < PIT) { b.out = true; ev && ev('pit'); }
  }
  for (const p of w.pins) {
    if (p.gone) { if (p.fade > 0 && !p.up) p.fade = Math.max(0, p.fade - dt * 3); continue; }
    p.wob = Math.max(0, p.wob - dt * 2.2);
    if (p.up) continue;
    const sp = Math.hypot(p.vx, p.vy); if (sp > 0) { const ns = Math.max(0, sp - CFG.fr * dt); p.vx *= ns / sp; p.vy *= ns / sp; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; p.va *= 1 - Math.min(1, dt * 1.6);
    if (p.x < LX0 - 4 || p.x > LX1 + 4 || p.y < PIT + 2) p.gone = true;
    if (p.y > HEAD + 150 && p.vy > 0) { p.vy *= .9; }
  }
  // 공과 핀
  if (b && !b.out && !b.gutter) for (const p of w.pins) { if (p.gone) continue; hit(b, BR, CFG.bm, p, ev); }
  // 핀과 핀
  for (let i = 0; i < w.pins.length; i++) { const p = w.pins[i]; if (p.gone || p.up) continue; for (let j = 0; j < w.pins.length; j++) { const q = w.pins[j]; if (i === j || q.gone || (!q.up && j < i)) continue; hit(p, PR + CFG.lr, PM, q, ev); } }
}
function hit(a, ar, am, p, ev) { // a: 움직이는 것(공이나 쓰러진 핀), p: 핀
  const dx = p.x - a.x, dy = p.y - a.y, rr = ar + (p.up ? PR : PR + CFG.lr), d2 = dx * dx + dy * dy; if (d2 >= rr * rr || d2 === 0) return;
  const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, rv = (p.vx - a.vx) * nx + (p.vy - a.vy) * ny, ov = rr - d;
  if (p.up) { a.x -= nx * ov; a.y -= ny * ov; } else { const t = am + PM; a.x -= nx * ov * PM / t; a.y -= ny * ov * PM / t; p.x += nx * ov * am / t; p.y += ny * ov * am / t; }
  if (rv >= 0) return;
  if (p.up && -rv < 16) { p.wob = 1; return; } // 살짝 스친 핀은 흔들리기만
  const j = -(1 + CFG.rest) * rv / (1 / am + 1 / PM); a.vx -= j / am * nx; a.vy -= j / am * ny; p.vx += j / PM * nx; p.vy += j / PM * ny;
  if (p.up) { p.up = false; p.a = Math.atan2(p.vy, p.vx); p.va = (Math.random() - .5) * 9 + (nx * a.vy - ny * a.vx) * .02; ev && ev('pin', Math.min(1, -rv / 240)); }
  else { p.va += (Math.random() - .5) * 5; if (-rv > 60) ev && ev('pin', Math.min(1, -rv / 400)); }
}
function throwBall(w, x, aimX, power, spin) { const dx = aimX - x, dy = HEAD - (FOUL + 20), l = Math.hypot(dx, dy), sp = 190 + 250 * power; w.ball = { x, y: FOUL + 20, vx: dx / l * sp, vy: dy / l * sp, spin, roll: 0, gutter: 0, out: false }; }
function settle(w) { let t = 0; while (t < 7) { step(w, DT); t += DT; if (w.ball.out && !w.pins.some(p => !p.gone && !p.up && Math.hypot(p.vx, p.vy) > 6)) break; } return w.pins.filter(p => !p.up).length; }

const CSS = `
.bw .pw{flex:1;position:relative;height:52px;border-radius:16px;background:rgba(8,18,38,.82);border:2px solid rgba(255,255,255,.3);overflow:hidden;touch-action:none;cursor:pointer}
.bw .pw i{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,#3ccf5a,#ffd43b 60%,#ff5a4d)}
.bw .pw span{position:absolute;inset:0;display:grid;place-items:center;font-size:14px;text-shadow:0 1px 2px #000;pointer-events:none;padding:0 6px;text-align:center;line-height:1.2}
.bw .mk-ctl.off{opacity:.35;pointer-events:none}
.bw .spin{min-width:66px;font-size:14px;line-height:1.15}
.bw .mk-ctl{left:50%;right:auto;width:max(100%,340px);transform:translateX(-50%)}
`;

function mount(el, api) {
  if (!document.getElementById('bw-css')) { const s = document.createElement('style'); s.id = 'bw-css'; s.textContent = CSS; document.head.appendChild(s); }
  const M = window.ChoiMini, data = () => api.data('bowling');
  const k = M.make(el, api, { cls: 'bw', W, H, ctlH: 72, bg: '#1b1410',
    ctl: '<button class="mk-btn" data-h="l" aria-label="공을 왼쪽으로">◀</button><button class="mk-btn" data-h="r" aria-label="공을 오른쪽으로">▶</button><div class="pw" data-k="pw" role="slider" aria-label="굴리는 힘" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i data-k="pwFill"></i><span data-k="pwTxt"></span></div><button class="mk-btn spin" data-a="spin" data-k="spin">곧게</button>',
    on(a, t) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); else if (a === 'opt') { if (t.dataset.n === 'mode') mode = t.dataset.v; else dif = +t.dataset.v; api.save('bowling', { mode, dif }); } else if (a === 'spin' && canAim()) { G.spin = G.spin === 0 ? -1 : G.spin === -1 ? 1 : 0; drawSpin(); k.blip('square', 500, 500, .04, .04); } },
    key(e, down) { if (e.key === 'ArrowLeft') hold.l = down; else if (e.key === 'ArrowRight') hold.r = down; else if (down && (e.key === ' ' || e.key === 'ArrowUp') && !e.repeat && canAim()) { e.preventDefault(); roll(.75); } } });
  const c = k.c, K = k.K, hold = { l: false, r: false };
  let d0 = data(), mode = d0.mode || 'solo', dif = d0.dif == null ? 0 : d0.dif, G = null, lane = null, power = 0, pwId = null, aimId = null, zoom = 0;

  /* ---------- 레인 그림 (한 번만) ---------- */
  function paintLane() {
    lane = document.createElement('canvas'); lane.width = W * 2; lane.height = H * 2; const g = lane.getContext('2d'); g.scale(2, 2);
    g.fillStyle = '#231a14'; g.fillRect(0, 0, W, H);
    // 옆 벽과 뒤 장식
    const wg = g.createLinearGradient(0, 0, W, 0); wg.addColorStop(0, '#3a2a55'); wg.addColorStop(.12, '#241a38'); wg.addColorStop(.88, '#241a38'); wg.addColorStop(1, '#3a2a55'); g.fillStyle = wg; g.fillRect(0, 0, W, H);
    for (let y = 80; y < H; y += 46) { g.fillStyle = 'rgba(255,212,59,.5)'; g.beginPath(); g.arc(14, y, 3, 0, 7); g.arc(W - 14, y, 3, 0, 7); g.fill(); }
    // 도랑
    g.fillStyle = '#0d0a10'; g.fillRect(LX0 - 26, PIT - 20, 26, H); g.fillRect(LX1, PIT - 20, 26, H);
    const gg = g.createLinearGradient(LX0 - 26, 0, LX0, 0); gg.addColorStop(0, 'rgba(255,255,255,.14)'); gg.addColorStop(.5, 'rgba(0,0,0,0)'); gg.addColorStop(1, 'rgba(255,255,255,.1)'); g.fillStyle = gg; g.fillRect(LX0 - 26, PIT - 20, 26, H); g.save(); g.translate(LX1 + LX0, 0); g.scale(-1, 1); g.fillRect(LX0 - 26, PIT - 20, 26, H); g.restore();
    // 나무 바닥
    const lg = g.createLinearGradient(0, PIT, 0, H); lg.addColorStop(0, '#f1cf8e'); lg.addColorStop(.45, '#e7b96c'); lg.addColorStop(1, '#d9a253'); g.fillStyle = lg; g.fillRect(LX0, PIT - 20, LX1 - LX0, H);
    for (let i = 0; i < 20; i++) { const x = LX0 + i * 12; g.fillStyle = i % 2 ? 'rgba(120,70,20,.07)' : 'rgba(255,255,255,.05)'; g.fillRect(x, PIT - 20, 12, H); g.fillStyle = 'rgba(90,50,10,.16)'; g.fillRect(x, PIT - 20, .7, H); }
    // 핀 자리(밝은 판)
    g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(LX0, PIT - 20, LX1 - LX0, HEAD + 40 - PIT + 20);
    SPOTS.forEach(([x, y]) => { g.fillStyle = 'rgba(90,50,10,.28)'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); });
    // 화살표와 점
    g.fillStyle = 'rgba(140,60,20,.6)'; for (let i = -3; i <= 3; i++) { const x = CX + i * 30, y = 400 + Math.abs(i) * 14; g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x - 5, y + 6); g.lineTo(x + 5, y + 6); g.closePath(); g.fill(); }
    for (let i = -3; i <= 3; i++) { g.beginPath(); g.arc(CX + i * 30, 520, 2.4, 0, 7); g.fill(); }
    // 반칙선과 서는 곳
    g.fillStyle = 'rgba(60,30,10,.2)'; g.fillRect(LX0, FOUL, LX1 - LX0, H - FOUL); g.fillStyle = '#2a1d12'; g.fillRect(LX0, FOUL - 2, LX1 - LX0, 3);
    // 반짝임
    const sh = g.createLinearGradient(LX0, 0, LX1, 0); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(.5, 'rgba(255,255,255,.2)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(LX0, PIT, LX1 - LX0, FOUL - PIT);
    // 뒤쪽 구덩이와 가림판
    g.fillStyle = '#07060a'; g.fillRect(LX0 - 26, 0, LX1 - LX0 + 52, PIT); const mg = g.createLinearGradient(0, 0, 0, 34); mg.addColorStop(0, '#e8590c'); mg.addColorStop(1, '#a63d05'); g.fillStyle = mg; g.fillRect(LX0 - 26, 0, LX1 - LX0 + 52, 30); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(LX0 - 26, 30, LX1 - LX0 + 52, 8);
  }

  /* ---------- 그리기 ---------- */
  function drawPin(p) {
    const wx = p.wob ? Math.sin(p.wob * 22) * p.wob * 2.2 : 0;
    if (p.up) {
      c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(p.x + 5, p.y + 7, PR, PR * .8, 0, 0, 7); c.fill();
      const g = c.createRadialGradient(p.x + wx - 4, p.y - 4, 1, p.x + wx, p.y, PR); g.addColorStop(0, '#fff'); g.addColorStop(.75, '#f2efe8'); g.addColorStop(1, '#c9c2b4'); c.fillStyle = g; c.beginPath(); c.arc(p.x + wx, p.y, PR, 0, 7); c.fill();
      c.strokeStyle = '#e03131'; c.lineWidth = 2.4; c.beginPath(); c.arc(p.x + wx * 1.6, p.y - 1, 6.2, 0, 7); c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(p.x + wx * 2, p.y - 1.5, 4.2, 0, 7); c.fill(); c.fillStyle = 'rgba(0,0,0,.08)'; c.beginPath(); c.arc(p.x + wx * 2 + 1, p.y - .5, 4.2, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(p.x + wx * 2, p.y - 2, 3.4, 0, 7); c.fill();
    } else {
      if (p.fade <= 0) return; c.save(); c.globalAlpha = p.fade; c.translate(p.x, p.y);
      c.fillStyle = 'rgba(0,0,0,.25)'; c.save(); c.translate(3, 5); c.rotate(p.a); c.beginPath(); c.ellipse(0, 0, 19, 9, 0, 0, 7); c.fill(); c.restore();
      c.rotate(p.a); const g = c.createLinearGradient(0, -9, 0, 9); g.addColorStop(0, '#fff'); g.addColorStop(.6, '#f1ede4'); g.addColorStop(1, '#bdb5a5'); c.fillStyle = g;
      c.beginPath(); c.moveTo(-18, -5); c.bezierCurveTo(-18, -11, -2, -11, 3, -6); c.bezierCurveTo(7, -3.5, 9, -4, 11, -5); c.bezierCurveTo(16, -7, 20, -4, 20, 0); c.bezierCurveTo(20, 4, 16, 7, 11, 5); c.bezierCurveTo(9, 4, 7, 3.5, 3, 6); c.bezierCurveTo(-2, 11, -18, 11, -18, 5); c.closePath(); c.fill();
      c.fillStyle = '#e03131'; c.fillRect(6, -4.6, 2, 9.2); c.fillRect(9.4, -4.4, 1.6, 8.8); c.restore();
    }
  }
  function drawBall(b) {
    const x = b.x, y = b.y, col = G.cur === 0 ? ['#6ea8ff', '#1c4fd1', '#0b2a80'] : ['#ff8a8a', '#d12b2b', '#7a0f0f'];
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x + 6, y + 9, BR, BR * .82, 0, 0, 7); c.fill();
    const g = c.createRadialGradient(x - 8, y - 9, 2, x, y, BR); g.addColorStop(0, col[0]); g.addColorStop(.6, col[1]); g.addColorStop(1, col[2]); c.fillStyle = g; c.beginPath(); c.arc(x, y, BR, 0, 7); c.fill();
    // 손가락 구멍 (굴러가며 돌아요)
    c.save(); c.beginPath(); c.arc(x, y, BR, 0, 7); c.clip(); const ph = (b.roll / (BR * 2 * Math.PI)) % 1, oy = (ph * 2 - 1) * BR * 1.5; c.fillStyle = 'rgba(0,0,0,.55)';
    [[-5, -4], [5, -4], [0, 5]].forEach(([hx, hy]) => { c.beginPath(); c.ellipse(x + hx, y - oy + hy, 3, 3 * Math.max(.2, Math.cos(oy / (BR * 1.5) * 1.3)), 0, 0, 7); c.fill(); }); c.restore();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x - 8, y - 10, 6, 3.4, -.6, 0, 7); c.fill();
  }
  function drawBoard() {
    const P = G.pl, n = P.length, N = G.N, bw = 300, x0 = 6, rh = n > 1 ? 28 : 40, fw = bw / N;
    P.forEach((p, r) => {
      const y = 4 + r * (rh + 2), ms = marks(p.rolls, N), fs = frameScores(p.rolls, N), on = r === G.cur && G.state !== 'over';
      c.fillStyle = on ? 'rgba(255,250,240,.96)' : 'rgba(255,250,240,.72)'; M.rr(c, x0, y, bw, rh, 8); c.fill(); if (on) { c.strokeStyle = '#e8590c'; c.lineWidth = 2; c.stroke(); }
      for (let f = 0; f < N; f++) { const fx = x0 + f * fw; if (f) { c.fillStyle = 'rgba(42,29,18,.18)'; c.fillRect(fx, y + 3, 1, rh - 6); }
        if (on && f === p.f) { c.fillStyle = 'rgba(232,89,12,.14)'; c.fillRect(fx + 1, y + 1, fw - 2, rh - 2); }
        M.text(c, k, ms[f].join(' '), fx + fw / 2, y + (n > 1 ? 8 : 11), n > 1 ? 10 : 12, '#a63d05'); if (fs[f] != null) M.text(c, k, String(fs[f]), fx + fw / 2, y + (n > 1 ? 20 : 28), n > 1 ? 12 : 15, '#2a1d12'); }
      if (n > 1) { c.fillStyle = r ? '#d12b2b' : '#1c4fd1'; c.beginPath(); c.arc(x0 + 2, y + rh / 2, 4, 0, 7); c.fill(); }
    });
  }
  const canAim = () => G && G.state === 'aim' && !G.pl[G.cur].bot && !k.paused;
  function drawSpin() { K('spin').innerHTML = G.spin === 0 ? '곧게<br>↑' : G.spin < 0 ? '왼쪽 휨<br>↰' : '오른쪽 휨<br>↱'; K('spin').classList.toggle('on', G.spin !== 0); }
  function drawPower() { K('pwFill').style.width = Math.round(power * 100) + '%'; K('pw').setAttribute('aria-valuenow', Math.round(power * 100)); K('pwTxt').textContent = power > .04 ? `힘 ${Math.round(power * 100)} · 놓으면 굴려요` : '밀었다 놓으면 굴려요 →'; }
  function ev(type, v) { if (type === 'pin') { k.noise(.16, .1 + .22 * v, 1700 + Math.random() * 900, 0, 1.2); k.blip('triangle', 900 + Math.random() * 500, 300, .07, .05 + .08 * v); } else if (type === 'gutter') { k.blip('sawtooth', 160, 70, .4, .1); G.gut = true; } else if (type === 'pit') k.noise(.25, .2, 220, 0, .7); }

  /* ---------- 흐름 ---------- */
  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>최씨네 볼링장</h3><p>공을 굴려서 핀 10개를 쓰러뜨려요!</p><div class="lab">누구와 할까요?</div>${k.opts('mode', [['solo', '혼자', '10판'], ['bot', '컴퓨터와', '5판'], ['duo', '둘이서', '5판']], mode)}<div class="lab">컴퓨터 실력</div>${k.opts('dif', DIF.map((x, i) => [i, x.n]), dif)}<div class="how">· ◀ ▶ 로 공 자리를 옮기고, 레인을 눌러 방향을 잡아요.<br>· 힘 막대를 오른쪽으로 밀었다 놓으면 굴러가요.<br>· 한 번에 다 쓰러뜨리면 <b>스트라이크!</b></div><button class="go" data-a="start">시작하기</button><p>혼자 최고 ${d.best || 0}점 · 스트라이크 ${d.strikes || 0}번</p>`); }
  function start() {
    if (api.round && !api.round('한 판')) return; k.audio(); if (!lane) paintLane();
    const me = (api.player() && api.player().name) || '나', pl = [{ name: me, rolls: [], f: 0, fr: [] }];
    if (mode === 'bot') pl.push({ name: '컴퓨터', bot: true, rolls: [], f: 0, fr: [] }); else if (mode === 'duo') pl.push({ name: '친구', rolls: [], f: 0, fr: [] });
    G = { pl, N: mode === 'solo' ? 10 : 5, cur: 0, state: 'aim', w: { pins: mkPins(), ball: null }, bx: CX, aim: CX, spin: 0, t: 0, strikes: 0, gut: false, botT: 0 };
    k.card(null); k.play(true); power = 0; drawPower(); drawSpin(); turnMsg();
  }
  function turnMsg() { const p = G.pl[G.cur]; K('ctl').classList.toggle('off', !!p.bot); if (G.pl.length > 1) k.msg(p.name + ' 차례', `${p.f + 1}번째 판`, 1100); G.botT = 1.3; }
  function roll(pw) {
    if (G.state !== 'aim') return; const p = G.pl[G.cur]; throwBall(G.w, G.bx, G.aim, clamp(pw, .12, 1), G.spin); G.state = 'roll'; G.t = 0; G.gut = false; G.before = G.w.pins.filter(q => !q.up).length; K('ctl').classList.add('off'); power = 0; drawPower(); k.noise(1.6, .12, 140, 0, .6); k.blip('sine', 90, 60, .5, .12);
  }
  function botRoll() { const e = DIF[dif].err, ups = G.w.pins.filter(p => p.up && !p.gone); let tx = CX + 22; if (ups.length < 10 && ups.length) { ups.sort((a, b) => b.y - a.y); tx = ups[0].x + (ups.length > 1 ? Math.sign(ups.reduce((s, p) => s + p.x, 0) / ups.length - ups[0].x) * 5 : 0); } G.bx = clamp(CX + gauss() * 20, LX0 + 30, LX1 - 30); G.aim = tx + gauss() * e; G.spin = 0; drawSpin(); roll(.7 + Math.random() * .2); }
  function done() { // 공이 지나가고 핀이 멈췄을 때
    const p = G.pl[G.cur], down = G.w.pins.filter(q => !q.up).length, got = down - G.before, last = p.f === G.N - 1, standing = G.w.pins.some(q => q.up && !q.gone); p.rolls.push(got); p.fr.push(got); G.state = 'show';
    const first = p.fr.length === 1 || (last && G.before === 0), all = !standing;
    if (all && first) { k.msg('스트라이크!', '한 번에 모두 쓰러졌어요', 1700); k.tune([523, 659, 784, 1047, 1319], .09, 'square', .08); G.strikes += p === G.pl[0] ? 1 : 0; G.flash = 1; }
    else if (all) { k.msg('스페어!', '남은 핀을 모두 쓰러뜨렸어요', 1500); k.tune([523, 659, 784, 1047], .1); }
    else if (got === 0) { k.msg(G.gut ? '도랑에 빠졌어요' : '아깝다!', '', 1200); k.blip('sine', 300, 200, .3, .08); }
    else { k.msg(got + '개!', '', 1000); k.blip('triangle', 660, 660, .12, .08); }
    let end = false, reset = false;
    if (!last) { if (all || p.fr.length === 2) end = true; }
    else { const a = p.fr[0], b2 = p.fr[1]; if (p.fr.length === 1) { if (a === 10) reset = true; } else if (p.fr.length === 2) { if (a === 10 || a + b2 === 10) { if (all) reset = true; } else end = true; } else end = true; }
    k.later(() => {
      if (!G) return;
      if (end) { p.f++; p.fr = []; let n = G.cur; for (let i = 0; i < G.pl.length; i++) { n = (n + 1) % G.pl.length; if (G.pl[n].f < G.N) break; } if (G.pl.every(q => q.f >= G.N)) return finish(); G.cur = n; G.w.pins = mkPins(); }
      else if (reset) G.w.pins = mkPins(); else G.w.pins = mkPins(G.w.pins.map(q => q.up && !q.gone));
      G.w.ball = null; G.state = 'aim'; G.bx = CX; G.aim = CX; zoom = 0; turnMsg();
    }, all ? 1900 : 1400);
  }
  function finish() {
    G.state = 'over'; const P = G.pl, sc = P.map(p => total(p.rolls, G.N)), d = data(), solo = P.length === 1, win = !solo && sc[0] > sc[1], draw = !solo && sc[0] === sc[1];
    const pts = solo ? sc[0] * 10 : sc[0] * 20 + (win && P[1].bot ? 500 * (dif + 1) : 0);
    api.save('bowling', Object.assign({ strikes: (d.strikes || 0) + G.strikes }, solo ? { best: Math.max(d.best || 0, sc[0]) } : {})); const best = api.result('bowling', pts);
    if (solo || win) k.tune([523, 659, 784, 1047], .12); else k.tune([392, 330, 262], .16, 'sine');
    k.later(() => { k.play(false); k.result(solo ? '끝났어요!' : draw ? '비겼어요' : win ? `${P[0].name} 승리!` : `${P[1].name} 승리!`, solo ? (sc[0] >= 150 ? '대단한 솜씨예요!' : sc[0] >= 80 ? '멋지게 굴렸어요.' : '다음엔 더 잘할 수 있어요.') : '즐거운 한 판이었어요.',
      (solo ? [[sc[0] + '점', '내 점수'], [G.strikes + '번', '스트라이크']] : [[`${sc[0]} : ${sc[1]}`, `${P[0].name} : ${P[1].name}`], [G.strikes + '번', '내 스트라이크']]).concat([[k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수']])); }, 900);
  }

  /* ---------- 조작 ---------- */
  k.cv.addEventListener('pointerdown', e => { if (!canAim()) return; k.audio(); aimId = e.pointerId; try { k.cv.setPointerCapture(aimId); } catch (x) {} aimMove(e); });
  function aimMove(e) { const p = k.pt(e); if (p.y > FOUL - 6) G.bx = clamp(p.x, LX0 + BR + 4, LX1 - BR - 4); else G.aim = clamp(p.x, LX0 - 10, LX1 + 10); }
  k.cv.addEventListener('pointermove', e => { if (e.pointerId === aimId && canAim()) aimMove(e); });
  const aimUp = e => { if (e.pointerId === aimId) aimId = null; }; k.cv.addEventListener('pointerup', aimUp); k.cv.addEventListener('pointercancel', aimUp);
  const pw = K('pw'), setPw = e => { const r = pw.getBoundingClientRect(); power = clamp((e.clientX - r.left - 10) / (r.width - 24), 0, 1); drawPower(); };
  pw.addEventListener('pointerdown', e => { if (!canAim()) return; k.audio(); pwId = e.pointerId; try { pw.setPointerCapture(pwId); } catch (x) {} setPw(e); });
  pw.addEventListener('pointermove', e => { if (e.pointerId === pwId) setPw(e); });
  pw.addEventListener('pointerup', e => { if (e.pointerId !== pwId) return; pwId = null; if (power > .06 && canAim()) roll(power); else { power = 0; drawPower(); } });
  pw.addEventListener('pointercancel', e => { if (e.pointerId === pwId) { pwId = null; power = 0; drawPower(); } });
  k.root.querySelectorAll('[data-h]').forEach(b => { const h = b.dataset.h; b.addEventListener('pointerdown', e => { hold[h] = true; b.classList.add('dn'); try { b.setPointerCapture(e.pointerId); } catch (x) {} }); const up = () => { hold[h] = false; b.classList.remove('dn'); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); });

  /* ---------- 한 프레임 ---------- */
  k.loop((dt, now) => {
    c.fillStyle = '#1b1410'; c.fillRect(0, 0, W, H); if (!lane) paintLane();
    const b = G && G.w.ball; const zt = b && !b.out && b.y < 430 ? 1 : G && G.state === 'show' ? 1 : 0; zoom += (zt - zoom) * Math.min(1, dt * 3);
    const z = 1 + .16 * zoom; c.save(); c.translate(CX, 170); c.scale(z, z); c.translate(-CX, -170 + 22 * zoom);
    c.drawImage(lane, 0, 0, W, H);
    if (G) {
      if (G.state === 'aim' && dt) { const p = G.pl[G.cur]; if (p.bot) { G.botT -= dt; if (G.botT <= 0) botRoll(); } else { const d = (hold.r ? 1 : 0) - (hold.l ? 1 : 0); if (d) G.bx = clamp(G.bx + d * 130 * dt, LX0 + BR + 4, LX1 - BR - 4); } }
      if (G.state === 'roll' && dt) { G.t += dt; let rem = dt; while (rem > 0) { step(G.w, Math.min(DT, rem), ev); rem -= DT; } const moving = G.w.pins.some(p => !p.gone && !p.up && Math.hypot(p.vx, p.vy) > 6); if ((G.w.ball.out && !moving && G.t > .6) || G.t > 8) done(); }
      else if (dt) step({ pins: G.w.pins, ball: null }, dt);
      // 조준선
      if (G.state === 'aim' && !G.pl[G.cur].bot) { const sx = G.bx, sy = FOUL + 20; c.setLineDash([7, 8]); c.lineDashOffset = -now * 30; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx, sy - BR);
        const dx = G.aim - sx, dy = HEAD - sy, l = Math.hypot(dx, dy); let x = sx, y = sy, vx = dx / l * 300, vy = dy / l * 300; for (let i = 0; i < 70 && y > HEAD - 20; i++) { if (y < 470 && y > HEAD + 30) vx += G.spin * 150 * .02; x += vx * .02; y += vy * .02; if (y < sy - BR) c.lineTo(x, y); } c.stroke(); c.setLineDash([]);
        c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); c.strokeStyle = '#0a1830'; c.lineWidth = 2; c.stroke(); }
      G.w.pins.filter(p => !p.up).forEach(drawPin); G.w.pins.filter(p => p.up && !p.gone).sort((a, q) => a.y - q.y).forEach(drawPin);
      if (b && !b.out) drawBall(b); else if (G.state === 'aim') drawBall({ x: G.bx, y: FOUL + 20, roll: 0 });
    }
    if (!G) mkPins().forEach(drawPin);
    c.restore();
    if (G) { if (G.flash > 0) { c.fillStyle = `rgba(255,255,255,${G.flash * .5})`; c.fillRect(0, 0, W, H); G.flash -= dt * 2.5; } drawBoard(); }
  });
  menu();
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.bowling = { mount, _t: { CFG, frameScores, total, marks, mkPins, step, throwBall, settle } };
})();

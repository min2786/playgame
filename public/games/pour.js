/* 최씨네 색깔 물 정리 — 섞인 색깔 물을 옮겨 담아 병마다 한 가지 색으로
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, CAP = 4, ROUNDS = 3, TW = 46, UH = 30;
const SIZE = [{ n: '쉬움', s: '색 3~4개', k: [3, 3, 4] }, { n: '보통', s: '색 4~5개', k: [4, 5, 5] }, { n: '어려움', s: '색 6~7개', k: [6, 6, 7] }];
const COL = ['#ff6b6b', '#4dabf7', '#ffd43b', '#51cf66', '#cc5de8', '#ff922b', '#f783ac'];

const top = t => t.length ? t[t.length - 1] : -1;
const run = t => { let n = 0; for (let i = t.length - 1; i >= 0 && t[i] === top(t); i--) n++; return n; };
const canPour = (a, b) => a.length > 0 && b.length < CAP && (b.length === 0 || top(b) === top(a));
const tubeDone = t => t.length === 0 || (t.length === CAP && t.every(v => v === t[0]));
const solved = ts => ts.every(tubeDone);
function pour(ts, i, j) { const a = ts[i], b = ts[j], n = Math.min(run(a), CAP - b.length); for (let q = 0; q < n; q++) b.push(a.pop()); return n; }
function solve(ts, limit) { const seen = new Set(), key = s => s.map(t => t.join('')).sort().join('|'); let nodes = 0;
  const rec = (s, path) => { if (solved(s)) return path; const kk = key(s); if (seen.has(kk) || ++nodes > limit) return null; seen.add(kk);
    for (let i = 0; i < s.length; i++) { if (!s[i].length || (tubeDone(s[i]) && s[i].length)) continue; let usedEmpty = false; for (let j = 0; j < s.length; j++) { if (i === j || !canPour(s[i], s[j])) continue; if (!s[j].length) { if (usedEmpty || run(s[i]) === s[i].length) continue; usedEmpty = true; }
        const nx = s.map(t => t.slice()); pour(nx, i, j); const r = rec(nx, path.concat([[i, j]])); if (r) return r; } } return null; };
  return rec(ts.map(t => t.slice()), []); }
function gen(colors, rnd) { for (let tries = 0; tries < 60; tries++) { const bag = []; for (let q = 0; q < colors; q++) for (let i = 0; i < CAP; i++) bag.push(q); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    const ts = []; for (let q = 0; q < colors; q++) ts.push(bag.slice(q * CAP, q * CAP + CAP)); ts.push([], []); if (ts.some(t => t.length && t.every(v => v === t[0]))) continue; const sol = solve(ts, 30000); if (sol && sol.length >= colors * 2) return ts; }
  const ts = []; for (let q = 0; q < colors; q++) ts.push([q, (q + 1) % colors, q, (q + 1) % colors]); ts.push([], []); return ts; }

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('pour');
  if (!document.getElementById('prCss')) { const st = document.createElement('style'); st.id = 'prCss'; st.textContent = '.pr .mk-ctl{justify-content:center}'; document.head.appendChild(st); }
  let size = M.clamp(data().size || 0, 0, 2), G = null;
  const k = M.make(el, api, { cls: 'pr', W, H, bg: '#0f2a3d', ctlH: 62, ctl: '<button class="mk-btn" data-a="undo" style="flex:1;max-width:150px;font-size:15px">되돌리기</button><button class="mk-btn" data-a="reset" style="flex:1;max-width:150px;font-size:15px">처음부터</button>',
    on(a, t) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); else if (a === 'opt') { size = +t.dataset.v; api.save('pour', { size }); } else if (a === 'undo') undo(); else if (a === 'reset' && G && !G.done && !G.fly) { G.ts = G.first.map(t => t.slice()); G.hist = []; G.sel = -1; G.resets++; k.blip('sine', 400, 200, .12, .06); } } });
  const c = k.c;

  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>최씨네 색깔 물 정리</h3><p>병마다 한 가지 색만 담기게 정리해요!</p><div class="lab">어려운 정도</div>${k.opts('size', SIZE.map((x, i) => [i, x.n, x.s]), size)}<div class="how">· 병을 누르고 <b>다른 병</b>을 누르면 맨 위 물이 옮겨 가요.<br>· 물은 <b>빈 병</b>이나 <b>같은 색 위</b>에만 부을 수 있어요.<br>· 잘못 부었으면 <b>되돌리기</b>를 눌러요.<br>· 한 판에 ${ROUNDS}문제, 시간 제한은 없어요.</div><button class="go" data-a="start">시작하기</button><p>최고 ${k.fmt(d.best || 0)}점 · 푼 문제 ${d.done || 0}개</p>`); }
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); G = { round: 0, score: 0, total: 0, over: false }; build(); k.card(null); k.play(true); k.msg('정리해요!', '같은 색끼리 모아요', 1200); }
  function build() { const colors = SIZE[size].k[G.round], ts = gen(colors, Math.random), n = ts.length, per = n <= 5 ? n : Math.ceil(n / 2), pos = [];
    for (let i = 0; i < n; i++) { const row = i < per ? 0 : 1, cnt = row ? n - per : per, col = row ? i - per : i, gap = Math.min(64, 330 / cnt); pos.push({ x: 180 + (col - (cnt - 1) / 2) * gap, y: n <= 5 ? 250 : 150 + row * 210 }); }
    Object.assign(G, { ts, first: ts.map(t => t.slice()), pos, hist: [], sel: -1, moves: 0, resets: 0, done: false, fly: null, t: 0, lift: ts.map(() => 0), shakeT: -1, shake: 0, spark: [] }); }
  function undo() { if (!G || G.done || G.fly || !G.hist.length) return; const h = G.hist.pop(); for (let q = 0; q < h.n; q++) G.ts[h.i].push(G.ts[h.j].pop()); G.sel = -1; k.blip('sine', 500, 300, .1, .06); }
  function tap(i) { if (G.done || G.fly) return; if (G.sel < 0) { if (!G.ts[i].length) return; G.sel = i; k.blip('sine', 520, 620, .06, .06); return; }
    if (G.sel === i) { G.sel = -1; return; } const a = G.sel; if (!canPour(G.ts[a], G.ts[i])) { if (G.ts[i].length) { G.sel = i; k.blip('sine', 520, 620, .06, .06); } else { G.sel = -1; } G.shakeT = i; G.shake = .3; k.blip('square', 170, 140, .08, .05); return; }
    const col = top(G.ts[a]), n = Math.min(run(G.ts[a]), CAP - G.ts[i].length); for (let q = 0; q < n; q++) G.ts[a].pop(); G.fly = { from: a, to: i, col, n, t: 0 }; G.sel = -1; G.moves++; k.blip('sine', 700, 420, .22, .06); k.noise(.2, .05, 1400, .05, .6); }
  function landed() { const f = G.fly; for (let q = 0; q < f.n; q++) G.ts[f.to].push(f.col); G.hist.push({ i: f.from, j: f.to, n: f.n }); G.fly = null; const t = G.ts[f.to];
    if (t.length === CAP && t.every(v => v === t[0])) { k.tune([784, 1047, 1319], .06, 'triangle', .09); const p = G.pos[f.to]; for (let q = 0; q < 14; q++) G.spark.push({ x: p.x + (Math.random() - .5) * 30, y: p.y + Math.random() * 100, vy: -40 - Math.random() * 60, t: 0, col: COL[t[0]] }); }
    if (solved(G.ts)) { G.done = true; const base = 100 + size * 50, bonus = base + Math.max(0, 40 + size * 25 - G.moves) * 3; G.score += bonus; G.total += G.moves; G.round++; k.tune([523, 659, 784, 1047], .1, 'triangle', .1); k.msg('깔끔하게 정리!', `+${bonus}점`, 1300);
      k.later(() => { if (G.round >= ROUNDS) return over(); build(); k.msg(`문제 ${G.round + 1}`, `${ROUNDS}개 중 ${G.round + 1}번째`, 1000); }, 1600); } }
  function over() { G.over = true; const d = data(), pts = G.score, prev = d.best || 0; api.save('pour', { best: Math.max(prev, pts), done: (d.done || 0) + ROUNDS }); const best = api.result('pour', pts);
    k.play(false); k.result(pts > prev ? '새 기록이에요!' : '모두 정리했어요!', `${SIZE[size].n} 문제 ${ROUNDS}개를 다 풀었어요.`, [[k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수'], [`${G.total}번`, '옮긴 횟수'], [`${ROUNDS}개`, '푼 문제']]); }
  k.cv.addEventListener('pointerdown', e => { k.audio(); if (!G || G.over || k.paused) return; const p = k.pt(e); let best = -1, bd = 1e9; G.pos.forEach((q, i) => { const dx = Math.abs(p.x - q.x), dy = p.y - q.y; if (dx < 31 && dy > -40 && dy < CAP * UH + 30 && dx < bd) { bd = dx; best = i; } }); if (best >= 0) tap(best); else G.sel = -1; });

  function tubePath(x, y) { const h = CAP * UH + 14, w = TW; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y + h - w / 2); c.arc(x, y + h - w / 2, w / 2, Math.PI, 0, true); c.lineTo(x + w / 2, y); }
  function tube(i, now) { const p = G.pos[i], t = G.ts[i], lift = G.lift[i], x = p.x + (G.shakeT === i && G.shake > 0 ? Math.sin(G.shake * 50) * 4 : 0), y = p.y - lift * 22, h = CAP * UH + 14, bottom = y + h;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(p.x, p.y + h + 8, TW * .55, 6, 0, 0, 7); c.fill();
    c.save(); tubePath(x, y); c.closePath(); c.clip(); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x - TW / 2, y, TW, h);
    for (let q = 0; q < t.length; q++) { const yy = bottom - (q + 1) * UH - 4; c.fillStyle = COL[t[q]]; c.fillRect(x - TW / 2, yy, TW, UH + (q === 0 ? 8 : .6)); if (q === t.length - 1) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x - TW / 2, yy, TW, 3 + Math.sin(now * 3 + i) * 1); } }
    c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(x - TW / 2 + 5, y, 6, h); c.restore();
    tubePath(x, y); c.strokeStyle = G.sel === i ? '#ffd43b' : 'rgba(220,240,255,.85)'; c.lineWidth = G.sel === i ? 4 : 3; c.lineCap = 'round'; c.stroke(); c.strokeStyle = G.sel === i ? '#ffd43b' : 'rgba(220,240,255,.85)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - TW / 2 - 4, y); c.lineTo(x + TW / 2 + 4, y); c.stroke();
    if (t.length === CAP && t.every(v => v === t[0])) { c.fillStyle = '#fff'; c.strokeStyle = COL[t[0]]; c.lineWidth = 2; c.beginPath(); c.arc(x, y - 14, 10, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#2f9e44'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 5, y - 14); c.lineTo(x - 1, y - 10); c.lineTo(x + 5, y - 18); c.stroke(); } }

  k.loop((dt, now) => {
    const g0 = c.createLinearGradient(0, 0, 0, H); g0.addColorStop(0, '#1c4966'); g0.addColorStop(1, '#0a1c2b'); c.fillStyle = g0; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 16; i++) { const y = (H - ((now * (14 + i * 3) + i * 97) % (H + 40))); c.beginPath(); c.arc((i * 71) % W, y, 4 + i % 5 * 2, 0, 7); c.fill(); }
    if (!G) return; if (dt && !G.done && !G.over) G.t += dt; if (G.shake > 0) G.shake -= dt;
    c.fillStyle = '#3a2817'; M.rr(c, 6, G.pos.length <= 5 ? 392 : 292, 348, 12, 5); c.fill(); if (G.pos.length > 5) { M.rr(c, 6, 502, 348, 12, 5); c.fill(); }
    for (let i = 0; i < G.ts.length; i++) { const want = G.sel === i || (G.fly && G.fly.from === i) ? 1 : 0; G.lift[i] += (want - G.lift[i]) * Math.min(1, dt * 14); tube(i, now); }
    if (G.fly) { const f = G.fly; f.t += dt / .28; const a = G.pos[f.from], b = G.pos[f.to], t = Math.min(1, f.t), x = a.x + (b.x - a.x) * t, y = a.y - 40 + (b.y - a.y) * t - Math.sin(t * Math.PI) * 46; c.fillStyle = COL[f.col]; for (let q = 0; q < f.n; q++) { c.beginPath(); c.arc(x - q * (b.x - a.x) * .04, y + q * 9 - Math.sin(t * Math.PI) * q * 5, 11 - q, 0, 7); c.fill(); } c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(x - 3, y - 4, 3, 0, 7); c.fill(); if (f.t >= 1) landed(); }
    for (let i = G.spark.length - 1; i >= 0; i--) { const s = G.spark[i]; s.t += dt; if (s.t > .8) { G.spark.splice(i, 1); continue; } s.y += s.vy * dt; c.globalAlpha = 1 - s.t / .8; c.fillStyle = '#fff'; c.beginPath(); c.arc(s.x, s.y, 2.5, 0, 7); c.fill(); c.globalAlpha = 1; }
    c.fillStyle = 'rgba(4,16,26,.86)'; M.rr(c, 8, 8, 292, 44, 14); c.fill(); M.text(c, k, k.fmt(G.score), 22, 31, 22, '#ffd43b', 'left'); M.text(c, k, `문제 ${Math.min(ROUNDS, G.round + (G.done ? 0 : 1))}/${ROUNDS}`, 160, 31, 15, '#a5d8ff'); M.text(c, k, `${G.moves}번`, 268, 31, 15, '#fff');
    M.text(c, k, G.sel >= 0 ? '부을 병을 눌러요' : '옮길 병을 눌러요', 180, 86, 16, 'rgba(255,255,255,.8)');
  });
  menu(); window.ChoiGames.pour._t.cur = () => G;
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.pour = { mount, _t: { gen, solve, solved, pour, canPour } };
})();

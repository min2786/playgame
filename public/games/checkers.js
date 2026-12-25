/* 최씨네 체커 — 대각선으로 움직여 상대 말을 뛰어넘어 따내요
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, BX = 16, BY = 152, CS = 41, N = 8;
const DIF = [{ n: '쉬움', d: 2, rnd: .3 }, { n: '보통', d: 4, rnd: .06 }, { n: '어려움', d: 6, rnd: 0 }];

/* ---------- 규칙 ---------- */
// 판: 64칸. 1 내 말(위로 감), 2 내 왕, -1 상대 말(아래로 감), -2 상대 왕
function fresh() { const b = new Int8Array(64); for (let r = 0; r < 8; r++) for (let q = 0; q < 8; q++) if ((r + q) % 2) { if (r < 3) b[r * 8 + q] = -1; else if (r > 4) b[r * 8 + q] = 1; } return b; }
const dirs = v => Math.abs(v) === 2 ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : v > 0 ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]];
function jumps(b, sq, v, path, caps, out) { const r = sq >> 3, q = sq & 7; let any = false;
  for (const [dr, dq] of dirs(v)) { const mr = r + dr, mq = q + dq, tr = r + 2 * dr, tq = q + 2 * dq; if (tr < 0 || tq < 0 || tr > 7 || tq > 7) continue; const mid = mr * 8 + mq, to = tr * 8 + tq; if (b[to] !== 0 || b[mid] === 0 || (b[mid] > 0) === (v > 0) || caps.includes(mid)) continue; any = true;
    const crown = Math.abs(v) === 1 && (v > 0 ? tr === 0 : tr === 7); const keep = b[mid], from = b[sq]; b[sq] = 0; b[mid] = 0; b[to] = v; if (crown) out.push({ path: path.concat([to]), caps: caps.concat([mid]) }); else jumps(b, to, v, path.concat([to]), caps.concat([mid]), out); b[sq] = from; b[mid] = keep; b[to] = 0; }
  if (!any && caps.length) out.push({ path, caps }); }
function moves(b, side) { const cap = [], plain = [];
  for (let sq = 0; sq < 64; sq++) { const v = b[sq]; if (!v || (v > 0) !== (side > 0)) continue; jumps(b, sq, v, [sq], [], cap); if (cap.length) continue; const r = sq >> 3, q = sq & 7; for (const [dr, dq] of dirs(v)) { const tr = r + dr, tq = q + dq; if (tr < 0 || tq < 0 || tr > 7 || tq > 7 || b[tr * 8 + tq]) continue; plain.push({ path: [sq, tr * 8 + tq], caps: [] }); } }
  return cap.length ? cap : plain; }
function apply(b, m) { const n = b.slice(), from = m.path[0], to = m.path[m.path.length - 1]; let v = n[from]; n[from] = 0; m.caps.forEach(c => { n[c] = 0; }); if (v === 1 && to < 8) v = 2; else if (v === -1 && to >= 56) v = -2; n[to] = v; return n; }
function evalB(b) { let s = 0; for (let sq = 0; sq < 64; sq++) { const v = b[sq]; if (!v) continue; const r = sq >> 3, q = sq & 7, cen = 3.5 - Math.abs(q - 3.5); if (v === -1) s += 100 + r * 6 + cen * 2; else if (v === -2) s += 180 + cen * 3; else if (v === 1) s -= 100 + (7 - r) * 6 + cen * 2; else s -= 180 + cen * 3; } return s; } // 상대(컴퓨터) 기준
function search(b, side, d, a, be) { const ms = moves(b, side); if (!ms.length) return side < 0 ? -9999 - d : 9999 + d; if (d === 0) return evalB(b);
  if (side < 0) { let v = -1e9; for (const m of ms) { v = Math.max(v, search(apply(b, m), 1, d - 1, a, be)); a = Math.max(a, v); if (a >= be) break; } return v; }
  let v = 1e9; for (const m of ms) { v = Math.min(v, search(apply(b, m), -1, d - 1, a, be)); be = Math.min(be, v); if (a >= be) break; } return v; }
function botMove(b, dif) { const D = DIF[dif], ms = moves(b, -1); if (!ms.length) return null; if (Math.random() < D.rnd) return ms[Math.floor(Math.random() * ms.length)]; let best = [], bv = -1e9; for (const m of ms) { const v = search(apply(b, m), 1, D.d - 1, -1e9, 1e9) + Math.random() * 3; if (v > bv + .01) { bv = v; best = [m]; } else if (Math.abs(v - bv) <= .01) best.push(m); } return best[Math.floor(Math.random() * best.length)]; }

const CSS = `.ck .mk-ctl{justify-content:center}.ck .hint{flex:1;text-align:center;font-size:15px;background:rgba(8,18,38,.7);border-radius:14px;padding:10px 8px;line-height:1.25}`;
function mount(el, api) {
  if (!document.getElementById('ck-css')) { const s = document.createElement('style'); s.id = 'ck-css'; s.textContent = CSS; document.head.appendChild(s); }
  const M = window.ChoiMini, data = () => api.data('checkers');
  const k = M.make(el, api, { cls: 'ck', W, H, ctlH: 62, bg: '#3a2412', ctl: '<span class="hint" data-k="hint"></span>', on(a, t) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); else if (a === 'opt') { cfg[t.dataset.n] = isNaN(+t.dataset.v) ? t.dataset.v : +t.dataset.v; api.save('checkers', { cfg }); } } });
  const c = k.c, K = k.K, cfg = Object.assign({ who: 'bot', dif: 0 }, data().cfg || {}); let G = null, bg = null;
  const cx = sq => BX + (sq & 7) * CS + CS / 2, cy = sq => BY + (sq >> 3) * CS + CS / 2;

  function paintBg() { bg = document.createElement('canvas'); bg.width = W * 2; bg.height = H * 2; const g = bg.getContext('2d'); g.scale(2, 2); const b = g.createLinearGradient(0, 0, 0, H); b.addColorStop(0, '#5a3a1e'); b.addColorStop(1, '#2e1c0e'); g.fillStyle = b; g.fillRect(0, 0, W, H); for (let i = 0; i < 50; i++) { g.strokeStyle = `rgba(255,220,170,${.03 + Math.random() * .04})`; g.lineWidth = 1 + Math.random(); const y = Math.random() * H; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(120, y + (Math.random() - .5) * 18, 240, y + (Math.random() - .5) * 18, 360, y); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.35)'; M.rr(g, BX - 8, BY - 4, N * CS + 20, N * CS + 20, 12); g.fill(); g.fillStyle = '#8a5a22'; M.rr(g, BX - 10, BY - 10, N * CS + 20, N * CS + 20, 12); g.fill(); g.strokeStyle = '#d9a253'; g.lineWidth = 2; M.rr(g, BX - 7, BY - 7, N * CS + 14, N * CS + 14, 9); g.stroke();
    for (let r = 0; r < 8; r++) for (let q = 0; q < 8; q++) { const dark = (r + q) % 2; g.fillStyle = dark ? '#2f8f6b' : '#f6e7c8'; g.fillRect(BX + q * CS, BY + r * CS, CS, CS); if (dark) { g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(BX + q * CS, BY + r * CS, CS, 3); g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(BX + q * CS, BY + (r + 1) * CS - 3, CS, 3); } } }
  function piece(x, y, v, lift, al) { const mine = v > 0, col = mine ? ['#ff8787', '#e03131', '#a61e1e'] : ['#ffffff', '#e9e2d0', '#b5a98a'], r = CS * .39; c.save(); if (al != null) c.globalAlpha = al; c.translate(x, y - (lift || 0)); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(1.5, 5 + (lift || 0) * .7, r, r * .9, 0, 0, 7); c.fill(); c.fillStyle = col[2]; c.beginPath(); c.arc(0, 3, r, 0, 7); c.fill(); const g = c.createRadialGradient(-4, -5, 2, 0, 0, r); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.strokeStyle = col[2]; c.lineWidth = 1.5; c.stroke(); c.beginPath(); c.arc(0, 0, r * .68, 0, 7); c.stroke();
    if (Math.abs(v) === 2) { c.fillStyle = '#ffd43b'; c.strokeStyle = '#b07a00'; c.lineWidth = 1.4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-8, 5); c.lineTo(-9, -5); c.lineTo(-4, 0); c.lineTo(0, -7); c.lineTo(4, 0); c.lineTo(9, -5); c.lineTo(8, 5); c.closePath(); c.fill(); c.stroke(); } else { c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-4, -6, 5, 2.6, -.5, 0, 7); c.fill(); } c.restore(); }
  function badge(y, name, v, on, info) { c.fillStyle = on ? 'rgba(255,250,240,.96)' : 'rgba(8,18,38,.6)'; M.rr(c, 16, y, 328, 46, 14); c.fill(); if (on) { c.strokeStyle = '#ffd43b'; c.lineWidth = 3; c.stroke(); } piece(42, y + 22, v, 0); M.text(c, k, name, 66, y + 24, 18, on ? '#2a1d12' : '#fff', 'left'); M.text(c, k, info, 332, y + 24, 16, on ? '#a63d05' : '#ffd43b', 'right'); }

  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>최씨네 체커</h3><p>상대 말을 뛰어넘어 모두 따내면 이겨요!</p><div class="lab">누구와 할까요?</div>${k.opts('who', [['bot', '컴퓨터와'], ['duo', '둘이서']], cfg.who)}<div class="lab">컴퓨터 실력</div>${k.opts('dif', DIF.map((x, i) => [i, x.n]), cfg.dif)}<div class="how">· 말은 <b>대각선 앞으로</b> 한 칸씩 가요.<br>· 바로 앞에 상대 말이 있고 그 뒤가 비었으면 <b>뛰어넘어 따내요</b>. 따낼 수 있으면 꼭 따내야 해요.<br>· 끝줄에 닿으면 <b>왕</b>이 되어 뒤로도 갈 수 있어요.<br>· 빛나는 말을 누르고, 갈 곳을 눌러요.</div><button class="go" data-a="start">시작하기</button><p>컴퓨터에게 ${d.wins || 0}번 이겼어요</p>`); }
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); if (!bg) paintBg(); const me = (api.player() && api.player().name) || '나'; G = { b: fresh(), turn: 1, nm: [me, cfg.who === 'bot' ? '컴퓨터' : '친구'], bot: cfg.who === 'bot', sel: -1, ms: [], anim: null, botT: 0, over: false, n: 0, quiet: 0, dead: [], last: null }; G.ms = moves(G.b, 1); k.card(null); k.play(true); hint(); k.msg('시작!', `${G.nm[0]}부터 해요`, 1200); }
  const human = () => G && !G.over && !G.anim && !(G.bot && G.turn < 0);
  function hint() { const cap = G.ms.length && G.ms[0].caps.length; K('hint').textContent = G.over ? '' : G.bot && G.turn < 0 ? '컴퓨터가 생각하고 있어요…' : `${G.nm[G.turn > 0 ? 0 : 1]} 차례 · ${cap ? '따낼 수 있어요! 빛나는 말을 눌러요' : G.sel >= 0 ? '갈 곳을 눌러요' : '빛나는 말을 눌러요'}`; K('hint').hidden = G.over; }
  function play(m) { G.anim = { m, i: 0, t: 0, v: G.b[m.path[0]] }; G.sel = -1; G.b[m.path[0]] = 0; hint(); }
  function landed() { const a = G.anim, m = a.m, to = m.path[m.path.length - 1]; let v = a.v; if (v === 1 && to < 8) v = 2; else if (v === -1 && to >= 56) v = -2; G.b[to] = v; if (v !== a.v) { k.tune([659, 880, 1175], .07, 'square', .08); k.msg('왕이 됐어요!', '', 900); } G.anim = null; G.last = m; G.n += G.turn > 0 ? 1 : 0; G.quiet = m.caps.length ? 0 : G.quiet + 1; G.turn = -G.turn; G.ms = moves(G.b, G.turn); G.botT = .7 + Math.random() * .4;
    if (!G.ms.length) return finish(G.turn > 0 ? 1 : 0); if (G.quiet >= 60) return finish(-1); hint(); }
  function finish(w) { G.over = true; hint(); const d = data(), win = w === 0, draw = w < 0, left = G.b.reduce((s, v) => s + (v > 0 ? 1 : 0), 0), pts = !G.bot ? 200 : win ? 600 * (cfg.dif + 1) + left * 60 : draw ? 200 : 50; if (G.bot && win) api.save('checkers', { wins: (d.wins || 0) + 1 }); const best = api.result('checkers', pts); if (win || !G.bot) k.tune([523, 659, 784, 1047], .12); else k.tune([392, 330, 262], .16, 'sine'); k.msg(draw ? '비겼어요' : `${G.nm[w]} 승리!`, '', 1500);
    k.later(() => { k.play(false); k.result(draw ? '비겼어요' : `${G.nm[w]} 승리!`, G.bot ? (win ? '멋진 솜씨예요!' : draw ? '팽팽한 승부였어요.' : '다시 도전해 봐요.') : '즐거운 한 판이었어요.', [[left + '개', '남은 내 말'], [G.n + '번', '내가 둔 횟수'], [k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수']]); }, 1700); }
  k.cv.addEventListener('pointerdown', e => { if (!human() || k.paused) return; k.audio(); const p = k.pt(e), q = Math.floor((p.x - BX) / CS), r = Math.floor((p.y - BY) / CS); if (q < 0 || r < 0 || q > 7 || r > 7) { G.sel = -1; hint(); return; } const sq = r * 8 + q;
    if (G.sel >= 0) { const cand = G.ms.filter(m => m.path[0] === G.sel && m.path[m.path.length - 1] === sq).sort((a, b) => b.caps.length - a.caps.length)[0]; if (cand) return play(cand); }
    if (G.ms.some(m => m.path[0] === sq)) { G.sel = sq; k.blip('square', 600, 600, .04, .05); } else { if (G.b[sq] && (G.b[sq] > 0) === (G.turn > 0)) { k.blip('sine', 260, 220, .1, .06); k.msg('앗!', G.ms[0].caps.length ? '따낼 수 있는 말을 먼저 움직여요' : '이 말은 갈 곳이 없어요', 900); } G.sel = -1; } hint(); });

  k.loop((dt, now) => {
    if (!bg) paintBg(); c.drawImage(bg, 0, 0, W, H);
    if (!G) { const b = fresh(); for (let sq = 0; sq < 64; sq++) if (b[sq]) piece(cx(sq), cy(sq), b[sq], 0); return; }
    if (dt && !G.over) { if (G.bot && G.turn < 0 && !G.anim) { G.botT -= dt; if (G.botT <= 0) { const m = botMove(G.b, cfg.dif); if (m) play(m); } }
      if (G.anim) { const a = G.anim; a.t += dt / .2; if (a.t >= 1) { a.t = 0; a.i++; const cap = a.m.caps[a.i - 1]; if (cap != null) { G.dead.push({ sq: cap, v: G.b[cap], t: 0 }); G.b[cap] = 0; k.blip('triangle', 500, 900, .1, .1); k.noise(.08, .16, 1500); } else { k.blip('sine', 500, 380, .06, .08); k.noise(.04, .1, 900); } if (a.i >= a.m.path.length - 1) landed(); } } }
    // 지난 수, 갈 수 있는 말, 갈 곳
    if (G.last && !G.anim) { c.fillStyle = 'rgba(255,212,59,.22)'; [G.last.path[0], G.last.path[G.last.path.length - 1]].forEach(sq => c.fillRect(BX + (sq & 7) * CS, BY + (sq >> 3) * CS, CS, CS)); }
    const canMove = human() ? new Set(G.ms.map(m => m.path[0])) : new Set();
    if (G.sel >= 0) { c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(BX + (G.sel & 7) * CS, BY + (G.sel >> 3) * CS, CS, CS); G.ms.filter(m => m.path[0] === G.sel).forEach(m => { const to = m.path[m.path.length - 1]; c.strokeStyle = 'rgba(255,212,59,.7)'; c.lineWidth = 3; c.setLineDash([3, 6]); c.lineCap = 'round'; c.beginPath(); m.path.forEach((sq, i) => i ? c.lineTo(cx(sq), cy(sq)) : c.moveTo(cx(sq), cy(sq))); c.stroke(); c.setLineDash([]); c.fillStyle = `rgba(255,212,59,${.75 + .25 * Math.sin(now * 8)})`; c.beginPath(); c.arc(cx(to), cy(to), 9 + Math.sin(now * 8) * 1.5, 0, 7); c.fill(); c.strokeStyle = '#a86b00'; c.lineWidth = 2; c.stroke(); }); }
    for (let sq = 0; sq < 64; sq++) { const v = G.b[sq]; if (!v) continue; piece(cx(sq), cy(sq), v, G.sel === sq ? 5 : 0); if (canMove.has(sq) && G.sel !== sq) { c.strokeStyle = `rgba(255,212,59,${.6 + .4 * Math.sin(now * 6)})`; c.lineWidth = 3.5; c.beginPath(); c.arc(cx(sq), cy(sq), CS * .45, 0, 7); c.stroke(); } }
    for (let i = G.dead.length - 1; i >= 0; i--) { const d = G.dead[i]; d.t += dt; if (d.t > .35) { G.dead.splice(i, 1); continue; } piece(cx(d.sq), cy(d.sq) - d.t * 40, d.v, 0, 1 - d.t / .35); }
    if (G.anim) { const a = G.anim, f = a.m.path[a.i], t = a.m.path[a.i + 1], e = a.t * a.t * (3 - 2 * a.t); piece(cx(f) + (cx(t) - cx(f)) * e, cy(f) + (cy(t) - cy(f)) * e, a.v, Math.sin(a.t * Math.PI) * (a.m.caps.length ? 16 : 7)); }
    const n0 = G.b.reduce((s, v) => s + (v > 0 ? 1 : 0), 0), n1 = G.b.reduce((s, v) => s + (v < 0 ? 1 : 0), 0); badge(BY - 70, G.nm[1], -1, G.turn < 0 && !G.over, `남은 말 ${n1}`); badge(BY + N * CS + 22, G.nm[0], 1, G.turn > 0 && !G.over, `남은 말 ${n0}`);
  });
  menu();
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.checkers = { mount, _t: { fresh, moves, apply, botMove } };
})();

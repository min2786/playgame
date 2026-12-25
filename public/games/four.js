/* 최씨네 4목 — 위에서 말을 떨어뜨려 가로·세로·대각선으로 4개를 먼저 이으면 승리
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, C = 7, R = 6, CS = 46, BX = 19, BY = 196;
const DIF = [{ n: '쉬움', d: 1, rnd: .5, pts: 100 }, { n: '보통', d: 3, rnd: .08, pts: 200 }, { n: '어려움', d: 5, rnd: 0, pts: 300 }];
const ORDER = [3, 2, 4, 1, 5, 0, 6];
const LINES = (() => { const out = []; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) for (const [dc, dr] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const ec = c + dc * 3, er = r + dr * 3; if (ec < C && er < R && er >= 0) out.push([0, 1, 2, 3].map(i => (r + dr * i) * C + c + dc * i)); } return out; })();

const rowFor = (b, col) => { for (let r = R - 1; r >= 0; r--) if (!b[r * C + col]) return r; return -1; };
function winLine(b) { for (const l of LINES) { const v = b[l[0]]; if (v && b[l[1]] === v && b[l[2]] === v && b[l[3]] === v) return l; } return null; }
function score(b, me) { let s = 0; for (const l of LINES) { let a = 0, o = 0; for (const i of l) { if (b[i] === me) a++; else if (b[i]) o++; } if (a && o) continue; if (a === 4) s += 10000; else if (a === 3) s += 50; else if (a === 2) s += 8; if (o === 4) s -= 10000; else if (o === 3) s -= 60; else if (o === 2) s -= 8; }
  for (let r = 0; r < R; r++) if (b[r * C + 3] === me) s += 4; return s; }
function search(b, depth, alpha, beta, turn, me) { const wl = winLine(b); if (wl) return b[wl[0]] === me ? 100000 + depth : -100000 - depth; if (!depth) return score(b, me);
  let any = false, best = turn === me ? -Infinity : Infinity;
  for (const col of ORDER) { const r = rowFor(b, col); if (r < 0) continue; any = true; b[r * C + col] = turn; const v = search(b, depth - 1, alpha, beta, 3 - turn, me); b[r * C + col] = 0;
    if (turn === me) { if (v > best) best = v; if (best > alpha) alpha = best; } else { if (v < best) best = v; if (best < beta) beta = best; } if (alpha >= beta) break; }
  return any ? best : 0; }
function botMove(b, me, dif) { const z = DIF[dif], cols = ORDER.filter(col => rowFor(b, col) >= 0); if (!cols.length) return -1;
  for (const who of [me, 3 - me]) for (const col of cols) { const r = rowFor(b, col); b[r * C + col] = who; const w = winLine(b); b[r * C + col] = 0; if (w && (who === me || dif > 0 || Math.random() < .45)) return col; }
  if (Math.random() < z.rnd) return cols[Math.floor(Math.random() * cols.length)];
  let best = -Infinity, pick = []; for (const col of cols) { const r = rowFor(b, col); b[r * C + col] = me; const v = search(b, z.d - 1, -Infinity, Infinity, 3 - me, me); b[r * C + col] = 0; if (v > best + .5) { best = v; pick = [col]; } else if (Math.abs(v - best) <= .5) pick.push(col); }
  return pick[Math.floor(Math.random() * Math.min(pick.length, 2))]; }

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('four'), d0 = data();
  const cfg = { who: d0.who === 'duo' ? 'duo' : 'bot', dif: M.clamp(d0.dif || 0, 0, 2) }; let G = null, hover = 3, bg = null;
  const k = M.make(el, api, { cls: 'c4', W, H, bg: '#12305c', on(a, t) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); else if (a === 'opt') { cfg[t.dataset.n] = isNaN(+t.dataset.v) ? t.dataset.v : +t.dataset.v; api.save('four', { who: cfg.who, dif: cfg.dif }); } },
    key(e, down) { if (!down || !G) return; if (e.key === 'ArrowLeft') hover = Math.max(0, hover - 1); else if (e.key === 'ArrowRight') hover = Math.min(C - 1, hover + 1); else if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown') play(hover); } });
  const c = k.c, me = () => (api.player() && api.player().name) || '나';
  const COL = [null, ['#ff8787', '#e03131', '#8f1d1d'], ['#ffe066', '#fab005', '#a66a00']];

  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>최씨네 4목</h3><p>말 4개를 먼저 한 줄로 이으면 이겨요!</p><div class="lab">누구와 할까요?</div>${k.opts('who', [['bot', '컴퓨터와'], ['duo', '둘이서']], cfg.who)}<div class="lab">컴퓨터 실력</div>${k.opts('dif', DIF.map((x, i) => [i, x.n]), cfg.dif)}<div class="how">· 줄을 누르면 말이 <b>맨 아래로</b> 떨어져요.<br>· <b>가로, 세로, 대각선</b> 어느 쪽이든 4개를 이으면 승리!<br>· 상대가 3개를 이으면 얼른 막아요.</div><button class="go" data-a="start">시작하기</button><p>이긴 판 ${d.wins || 0}번 · 최고 ${k.fmt(d.best || 0)}점</p>`); }
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); G = { b: new Uint8Array(C * R), turn: 1, drop: null, win: null, over: false, moves: [0, 0, 0], think: 0, t: 0, last: -1, names: [null, me(), cfg.who === 'duo' ? '친구' : '컴퓨터'] }; hover = 3; k.card(null); k.play(true); k.msg('시작!', `${G.names[1]} 먼저 해요`, 1100); }
  function play(col) { if (!G || G.over || G.drop || k.paused) return false; const r = rowFor(G.b, col); if (r < 0) { k.blip('square', 160, 120, .1, .06); return false; } G.drop = { col, row: r, y: -CS, vy: 0, who: G.turn, bounced: false }; G.moves[G.turn]++; k.blip('sine', 520, 260, .12, .05); return true; }
  function landed() { const d = G.drop; G.b[d.row * C + d.col] = d.who; G.last = d.row * C + d.col; G.drop = null; k.noise(.05, .2, 500); k.blip('triangle', 180, 120, .08, .1);
    const wl = winLine(G.b); if (wl) return finish(d.who, wl); if (G.b.every(v => v)) return finish(0, null); G.turn = 3 - G.turn; if (cfg.who === 'bot' && G.turn === 2) G.think = .55 + Math.random() * .4; }
  function finish(who, wl) { G.over = true; G.win = wl; G.winner = who; const d = data(), bot = cfg.who === 'bot', pts = !who ? 50 : !bot ? 60 : who === 1 ? DIF[cfg.dif].pts + Math.max(0, 21 - G.moves[1]) * 5 : 10, won = who === 1 && bot;
    api.save('four', { best: Math.max(d.best || 0, pts), wins: (d.wins || 0) + (won ? 1 : 0) }); const best = api.result('four', pts); k.tune(!who ? [440, 440] : won || !bot ? [523, 659, 784, 1047] : [392, 330, 262], .13, 'triangle');
    k.later(() => { k.play(false); k.result(!who ? '비겼어요!' : `${G.names[who]} 승리!`, !who ? '판이 꽉 찼어요. 정말 팽팽했어요.' : won || !bot ? '4개를 멋지게 이었어요.' : '다음엔 꼭 막아 봐요.', [[`${G.moves[1]}개`, `${G.names[1]} 말`], [`${G.moves[2]}개`, `${G.names[2]} 말`], [k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수']]); }, wl ? 1900 : 1200); }

  const colAt = e => { const p = k.pt(e); return M.clamp(Math.floor((p.x - BX) / CS), 0, C - 1); };
  k.cv.addEventListener('pointermove', e => { if (G) hover = colAt(e); });
  k.cv.addEventListener('pointerdown', e => { if (!G) return; k.audio(); hover = colAt(e); const p = k.pt(e); if (p.y < 110 || p.y > BY + R * CS + 40) return; if (cfg.who === 'bot' && G.turn === 2) return; play(hover); });

  function disc(x, y, who, r, a) { const col = COL[who]; c.globalAlpha = a == null ? 1 : a; const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = col[2]; c.lineWidth = 2; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, r * .62, 0, 7); c.stroke(); c.globalAlpha = 1; }
  function paintBoard() { bg = document.createElement('canvas'); bg.width = W * 2; bg.height = H * 2; const g = bg.getContext('2d'); g.scale(2, 2); const bw = C * CS + 14, bh = R * CS + 14, x = BX - 7, y = BY - 7;
    g.beginPath(); M.rr(g, x, y, bw, bh, 18); for (let r = 0; r < R; r++) for (let col = 0; col < C; col++) { const cx = BX + (col + .5) * CS, cy = BY + (r + .5) * CS; g.moveTo(cx + 18, cy); g.arc(cx, cy, 18, 0, 6.2832, true); }
    const gr = g.createLinearGradient(0, y, 0, y + bh); gr.addColorStop(0, '#4c8dff'); gr.addColorStop(1, '#1b55c9'); g.fillStyle = gr; g.fill('evenodd');
    g.strokeStyle = 'rgba(8,30,90,.55)'; g.lineWidth = 2.5; for (let r = 0; r < R; r++) for (let col = 0; col < C; col++) { g.beginPath(); g.arc(BX + (col + .5) * CS, BY + (r + .5) * CS, 18.6, 0, 7); g.stroke(); }
    g.strokeStyle = '#0f3a94'; g.lineWidth = 3; g.beginPath(); M.rr(g, x, y, bw, bh, 18); g.stroke(); g.fillStyle = 'rgba(255,255,255,.22)'; M.rr(g, x + 10, y + 3, bw - 20, 4, 2); g.fill();
    g.fillStyle = '#0f3a94'; M.rr(g, x + 14, y + bh - 2, 26, 30, 6); g.fill(); M.rr(g, x + bw - 40, y + bh - 2, 26, 30, 6); g.fill(); g.fillStyle = '#1b55c9'; M.rr(g, x - 10, y + bh + 22, bw + 20, 12, 6); g.fill(); }
  function panel(y, who) { const on = G.turn === who && !G.over; c.fillStyle = on ? '#fff8e6' : 'rgba(6,18,44,.7)'; M.rr(c, 14, y, 286, 44, 14); c.fill(); if (on) { c.strokeStyle = '#ffd43b'; c.lineWidth = 3; c.stroke(); } disc(38, y + 22, who, 13); M.text(c, k, G.names[who], 60, y + 23, 17, on ? '#3b2412' : '#fff', 'left'); M.text(c, k, on ? (cfg.who === 'bot' && who === 2 ? '생각 중…' : '차례예요') : `${G.moves[who]}개`, 286, y + 23, 14, on ? '#e8590c' : '#a5c4ff', 'right'); }

  k.loop((dt, now) => {
    const g0 = c.createLinearGradient(0, 0, 0, H); g0.addColorStop(0, '#1d4a8c'); g0.addColorStop(1, '#0c2247'); c.fillStyle = g0; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc((i * 131) % W, 80 + (i * 197) % 520, 30 + (i % 3) * 18, 0, 7); c.fill(); }
    if (!G) return; if (!bg) paintBoard();
    if (dt) { G.t += dt; if (G.think > 0 && !G.over && !G.drop) { G.think -= dt; if (G.think <= 0) { const col = botMove(G.b, 2, cfg.dif); if (col >= 0) { hover = col; play(col); } } }
      const d = G.drop; if (d) { const ty = (d.row + .5) * CS; d.vy += 2600 * dt; d.y += d.vy * dt; if (d.y >= ty) { if (!d.bounced && d.vy > 300) { d.y = ty; d.vy = -d.vy * .22; d.bounced = true; } else { d.y = ty; landed(); } } } }
    const human = !G.over && !G.drop && !(cfg.who === 'bot' && G.turn === 2);
    if (human) { const x = BX + (hover + .5) * CS; c.fillStyle = 'rgba(255,255,255,.09)'; M.rr(c, BX + hover * CS + 2, BY - 2, CS - 4, R * CS + 4, 14); c.fill(); disc(x, BY - 34 + Math.sin(now * 5) * 3, G.turn, 18); const r = rowFor(G.b, hover); if (r >= 0) disc(x, BY + (r + .5) * CS, G.turn, 18, .28); c.fillStyle = COL[G.turn][0]; c.beginPath(); c.moveTo(x - 7, BY - 12); c.lineTo(x + 7, BY - 12); c.lineTo(x, BY - 4); c.fill(); }
    for (let i = 0; i < C * R; i++) if (G.b[i]) disc(BX + (i % C + .5) * CS, BY + (Math.floor(i / C) + .5) * CS, G.b[i], 19.5);
    if (G.drop) disc(BX + (G.drop.col + .5) * CS, BY + G.drop.y, G.drop.who, 19.5);
    c.drawImage(bg, 0, 0, W, H);
    if (G.last >= 0 && !G.win) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; c.beginPath(); c.arc(BX + (G.last % C + .5) * CS, BY + (Math.floor(G.last / C) + .5) * CS, 6, 0, 7); c.stroke(); }
    if (G.win) { const a = G.win[0], b = G.win[3], p = .6 + .4 * Math.sin(now * 8); c.strokeStyle = `rgba(255,255,255,${p})`; c.lineWidth = 8; c.lineCap = 'round'; c.shadowColor = '#fff'; c.shadowBlur = 14; c.beginPath(); c.moveTo(BX + (a % C + .5) * CS, BY + (Math.floor(a / C) + .5) * CS); c.lineTo(BX + (b % C + .5) * CS, BY + (Math.floor(b / C) + .5) * CS); c.stroke(); c.shadowBlur = 0; for (const i of G.win) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(BX + (i % C + .5) * CS, BY + (Math.floor(i / C) + .5) * CS, 21, 0, 7); c.stroke(); } }
    panel(62, 2); panel(BY + R * CS + 52, 1);
    M.text(c, k, human ? '놓고 싶은 줄을 눌러요' : G.over ? '' : cfg.who === 'bot' && G.turn === 2 && !G.drop ? '컴퓨터가 생각하고 있어요' : '', 180, BY + R * CS + 122, 14, 'rgba(255,255,255,.75)');
  });
  menu();
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.four = { mount, _t: { rowFor, winLine, botMove, LINES } };
})();

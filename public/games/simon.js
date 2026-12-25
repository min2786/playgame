/* 최씨네 불빛 따라 하기 — 반짝이는 순서를 잘 보고 똑같이 눌러요
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, CX = 180, CY = 330, R = 150;
const PAD = [{ c: '#e03131', l: '#ff8787', f: 330, n: '빨강' }, { c: '#1c7ed6', l: '#74c0fc', f: 415, n: '파랑' }, { c: '#f08c00', l: '#ffe066', f: 494, n: '노랑' }, { c: '#2f9e44', l: '#8ce99a', f: 587, n: '초록' }];

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('simon');
  const k = M.make(el, api, { cls: 'sm', W, H, bg: '#1a1033', on(a) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); },
    key(e, down) { if (!down) return; const i = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 3, ArrowLeft: 2, '1': 0, '2': 1, '3': 2, '4': 3 }[e.key]; if (i != null) press(i); } });
  const c = k.c; let G = null;

  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>최씨네 불빛 따라 하기</h3><p>불빛이 켜지는 순서를 기억해요!</p><div class="how">· 먼저 불빛이 <b>차례로 반짝</b>여요. 잘 보고 들어요.<br>· 내 차례가 되면 <b>같은 순서</b>로 눌러요.<br>· 맞히면 불빛이 하나씩 <b>더 길어져요</b>.<br>· 틀리면 하트가 줄고 다시 보여 줘요. 하트는 3개!</div><button class="go" data-a="start">시작하기</button><p>가장 길게 ${d.len || 0}개 · 최고 ${k.fmt(d.best || 0)}점</p>`); }
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); G = { seq: [], pos: 0, phase: 'wait', t: .9, show: -1, lit: [0, 0, 0, 0], hearts: 3, score: 0, done: 0, over: false, fx: [], ok: 0 }; k.card(null); k.play(true); k.msg('잘 봐요!', '불빛 순서를 기억해요', 1100); }
  function add() { let n; do n = Math.floor(Math.random() * 4); while (G.seq.length > 1 && n === G.seq[G.seq.length - 1] && n === G.seq[G.seq.length - 2]); G.seq.push(n); }
  const gap = () => Math.max(.26, .56 - G.seq.length * .018);
  function flash(i, dur) { G.lit[i] = dur || .32; k.blip('triangle', PAD[i].f, PAD[i].f, dur || .3, .14); }
  function press(i) { if (!G || G.over || k.paused || G.phase !== 'input') return; k.audio();
    if (i === G.seq[G.pos]) { flash(i, .22); G.pos++; if (G.pos >= G.seq.length) { const pts = 10 + G.seq.length * 5; G.score += pts; G.done = Math.max(G.done, G.seq.length); G.ok = .7; G.fx.push({ txt: '+' + pts, t: 0 }); k.tune([784, 1047], .08, 'triangle', .08); G.phase = 'wait'; G.t = 1; add(); } return; }
    G.hearts--; G.bad = .5; G.lit[i] = .3; k.blip('sawtooth', 160, 90, .4, .14); if (G.hearts <= 0) return over(); k.msg('앗, 틀렸어요', `다시 보여 줄게요 · 하트 ${G.hearts}개`, 1100); G.phase = 'wait'; G.t = 1.5; }
  function over() { G.over = true; G.phase = 'end'; const d = data(), pts = G.score, prev = d.len || 0; api.save('simon', { best: Math.max(d.best || 0, pts), len: Math.max(prev, G.done) }); const best = api.result('simon', pts); k.tune([392, 330, 262], .16, 'sine');
    k.later(() => { k.play(false); k.result(G.done > prev ? '새 기록이에요!' : '수고했어요!', `불빛 ${G.done}개까지 기억했어요.`, [[G.done + '개', '기억한 불빛'], [Math.max(prev, G.done) + '개', '최고 기록'], [k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수']]); }, 1200); }
  const padAt = p => { const dx = p.x - CX, dy = p.y - CY, d = Math.hypot(dx, dy); if (d < 46 || d > R + 10) return -1; return (dy < 0 ? 0 : 2) + (dx < 0 ? 0 : 1) === 0 ? 0 : dy < 0 ? 1 : dx < 0 ? 2 : 3; };
  k.cv.addEventListener('pointerdown', e => { k.audio(); const i = padAt(k.pt(e)); if (i >= 0) press(i); });

  function pad(i, lit, now) { const a0 = [Math.PI, -Math.PI / 2, Math.PI / 2, 0][i], p = PAD[i], g = .05; c.save(); c.beginPath(); c.arc(CX, CY, R, a0 + g, a0 + Math.PI / 2 - g); c.arc(CX, CY, 52, a0 + Math.PI / 2 - g * 2.6, a0 + g * 2.6, true); c.closePath();
    const mx = CX + Math.cos(a0 + Math.PI / 4) * 100, my = CY + Math.sin(a0 + Math.PI / 4) * 100, gr = c.createRadialGradient(mx, my, 5, mx, my, 110); gr.addColorStop(0, lit ? '#fff' : p.c); gr.addColorStop(lit ? .45 : 1, lit ? p.l : p.c); if (lit) gr.addColorStop(1, p.l); c.fillStyle = gr; if (lit) { c.shadowColor = p.l; c.shadowBlur = 36; } c.fill(); c.shadowBlur = 0; c.globalAlpha = lit ? 1 : .55; c.strokeStyle = lit ? '#fff' : 'rgba(0,0,0,.5)'; c.lineWidth = 3; c.stroke(); c.globalAlpha = 1;
    if (!lit) { c.fillStyle = 'rgba(0,0,0,.28)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 5; c.beginPath(); c.arc(CX, CY, R - 12, a0 + .2, a0 + Math.PI / 2 - .2); c.stroke(); } c.restore(); }

  k.loop((dt, now) => {
    const bg = c.createRadialGradient(CX, CY, 40, CX, CY, 420); bg.addColorStop(0, '#3b2a78'); bg.addColorStop(1, '#120a2a'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { c.globalAlpha = .25 + .5 * Math.abs(Math.sin(now * 1.3 + i * 1.7)); c.beginPath(); c.arc((i * 89.3) % W, (i * 151.7) % H, i % 6 ? 1 : 1.8, 0, 7); c.fill(); } c.globalAlpha = 1;
    if (!G) return;
    if (dt && !G.over) { for (let i = 0; i < 4; i++) if (G.lit[i] > 0) G.lit[i] -= dt; if (G.ok > 0) G.ok -= dt; if (G.bad > 0) G.bad -= dt;
      if (G.phase === 'wait') { G.t -= dt; if (G.t <= 0) { if (!G.seq.length) add(); G.phase = 'show'; G.show = 0; G.t = 0; } }
      else if (G.phase === 'show') { G.t -= dt; if (G.t <= 0) { if (G.show >= G.seq.length) { G.phase = 'input'; G.pos = 0; } else { flash(G.seq[G.show], gap() * .7); G.show++; G.t = gap(); } } } }
    c.save(); if (G.bad > 0) c.translate(Math.sin(G.bad * 60) * 6, 0);
    c.fillStyle = '#0c0620'; c.beginPath(); c.arc(CX, CY + 6, R + 20, 0, 7); c.fill(); c.fillStyle = '#241a4d'; c.beginPath(); c.arc(CX, CY, R + 16, 0, 7); c.fill(); c.strokeStyle = '#4c3d99'; c.lineWidth = 3; c.stroke();
    for (let i = 0; i < 4; i++) pad(i, G.lit[i] > 0, now);
    c.fillStyle = G.ok > 0 ? '#2f9e44' : '#160d33'; c.beginPath(); c.arc(CX, CY, 44, 0, 7); c.fill(); c.strokeStyle = '#6f5bd6'; c.lineWidth = 3; c.stroke(); M.text(c, k, String(G.seq.length || 1), CX, CY - 4, 30, '#fff'); M.text(c, k, '개', CX, CY + 21, 12, '#b9aef5');
    c.restore();
    const you = G.phase === 'input'; c.fillStyle = you ? '#fff8e6' : 'rgba(10,6,30,.75)'; M.rr(c, 60, 92, 240, 46, 16); c.fill(); if (you) { c.strokeStyle = '#ffd43b'; c.lineWidth = 3; c.stroke(); } M.text(c, k, you ? `내 차례! ${G.pos}/${G.seq.length}` : G.over ? '끝!' : '잘 보고 기억해요', CX, 116, 18, you ? '#3b2412' : '#d0c7ff');
    for (let i = 0; i < G.seq.length && i < 16; i++) { c.fillStyle = you && i < G.pos ? '#ffd43b' : 'rgba(255,255,255,.22)'; c.beginPath(); c.arc(CX - (Math.min(16, G.seq.length) - 1) * 9 + i * 18, 530, 5.5, 0, 7); c.fill(); }
    for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; if (f.t > .9) { G.fx.splice(i, 1); continue; } c.globalAlpha = Math.min(1, (.9 - f.t) * 3); M.text(c, k, f.txt, CX, 200 - f.t * 40, 26, '#ffd43b', 'center', '#120a2a'); c.globalAlpha = 1; }
    c.fillStyle = 'rgba(10,6,30,.82)'; M.rr(c, 8, 8, 292, 44, 14); c.fill(); M.text(c, k, k.fmt(G.score), 22, 31, 22, '#ffd43b', 'left'); M.text(c, k, `불빛 ${G.seq.length || 1}개`, 160, 31, 15, '#d0c7ff'); for (let i = 0; i < 3; i++) M.text(c, k, '♥', 286 - i * 20, 32, 19, i < G.hearts ? '#ff6b6b' : 'rgba(255,255,255,.25)');
  });
  menu(); window.ChoiGames.simon._t.cur = () => G;
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.simon = { mount, _t: {} };
})();

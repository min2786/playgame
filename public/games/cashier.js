/* 최씨네 꼬마 마트 — 계산대에서 물건값을 더하고 거스름돈을 내줘요
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, GUESTS = 6;
const SIZE = [{ n: '쉬움', s: '물건 2개 · 1000원까지', step: 100 }, { n: '보통', s: '물건 2~3개', step: 100 }, { n: '어려움', s: '물건 3개 · 50원 단위', step: 50 }];
const ITEM = ['사과', '우유', '빵', '사탕', '당근', '과자', '주스', '달걀', '치즈', '생선'];
const ANI = [{ n: '곰', f: '#b07a4a', e: 'round' }, { n: '토끼', f: '#f1f3f5', e: 'long' }, { n: '고양이', f: '#ffa94d', e: 'point' }, { n: '개구리', f: '#69db7c', e: 'eye' }, { n: '돼지', f: '#ffa8c5', e: 'point' }, { n: '판다', f: '#f8f9fa', e: 'dark' }];
const won = v => v.toLocaleString('ko-KR') + '원';
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

function makeGuest(dif) { for (;;) { const n = dif === 0 ? 2 : dif === 1 ? ri(2, 3) : 3, kinds = [], prices = []; while (kinds.length < n) { const q = ri(0, ITEM.length - 1); if (!kinds.includes(q)) kinds.push(q); }
    for (let i = 0; i < n; i++) prices.push(dif === 0 ? ri(1, 5) * 100 : dif === 1 ? ri(1, 9) * 100 : ri(3, 39) * 50); const sum = prices.reduce((a, b) => a + b, 0); if (dif === 0 && sum > 900) continue;
    const pay = dif === 0 ? 1000 : dif === 1 ? (Math.floor(sum / 1000) + 1) * 1000 : sum < 5000 ? 5000 : 10000; if (pay === sum) continue; return { kinds, prices, sum, pay, change: pay - sum }; } }
function choices(ans, step) { const set = new Set([ans]), deltas = [step, -step, step * 2, -step * 2, 1000, -1000, step * 3, step * 5, -step * 3].sort(() => Math.random() - .5); for (const d of deltas) { if (set.size >= 3) break; if (ans + d > 0) set.add(ans + d); } return [...set].sort(() => Math.random() - .5); }

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('cashier');
  let size = M.clamp(data().size || 0, 0, 2), G = null;
  const k = M.make(el, api, { cls: 'mt', W, H, bg: '#ffe8cc', on(a, t) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); else if (a === 'opt') { size = +t.dataset.v; api.save('cashier', { size }); } },
    key(e, down) { if (down && G && ['1', '2', '3'].includes(e.key)) pick(+e.key - 1); } });
  const c = k.c;

  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>최씨네 꼬마 마트</h3><p>오늘은 내가 계산대 점원이에요!</p><div class="lab">어려운 정도</div>${k.opts('size', SIZE.map((x, i) => [i, x.n, x.s]), size)}<div class="how">· 손님이 물건을 가져오면 <b>모두 얼마인지</b> 더해요.<br>· 손님이 돈을 내면 <b>거스름돈</b>이 얼마인지 골라요.<br>· 손님은 ${GUESTS}명! 연달아 맞히면 점수를 더 받아요.<br>· 시간 제한은 없으니 천천히 계산해요.</div><button class="go" data-a="start">시작하기</button><p>최고 ${k.fmt(d.best || 0)}점 · 맞힌 문제 ${d.right || 0}개</p>`); }
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); G = { n: 0, score: 0, right: 0, streak: 0, over: false, fx: [], t: 0 }; next(); k.card(null); k.play(true); k.msg('어서 오세요!', '물건값을 계산해요', 1200); }
  function next() { G.guest = makeGuest(size); G.ani = ANI[(G.n + (G.seed = G.seed == null ? ri(0, 5) : G.seed)) % ANI.length]; G.step = 'sum'; G.opts = choices(G.guest.sum, SIZE[size].step); G.picked = -1; G.wait = 0; G.enter = 0; }
  function pick(i) { if (!G || G.over || k.paused || G.picked >= 0 || G.enter < 1 || i >= G.opts.length) return; k.audio(); const ans = G.step === 'sum' ? G.guest.sum : G.guest.change, ok = G.opts[i] === ans; G.picked = i; G.ok = ok; G.wait = ok ? .9 : 1.9;
    if (ok) { G.right++; G.streak++; const pts = 30 + size * 10 + Math.min(25, (G.streak - 1) * 5); G.score += pts; G.fx.push({ txt: '+' + pts, t: 0 }); k.tune([784, 1047, 1319], .06, 'triangle', .1); k.noise(.05, .08, 3000, .1, 2); } else { G.streak = 0; k.blip('sawtooth', 220, 140, .25, .1); } }
  function advance() { if (G.step === 'sum') { G.step = 'change'; G.opts = choices(G.guest.change, SIZE[size].step); G.picked = -1; return; } G.n++; if (G.n >= GUESTS) return over(); next(); }
  function over() { G.over = true; const d = data(), pts = G.score, prev = d.best || 0; api.save('cashier', { best: Math.max(prev, pts), right: (d.right || 0) + G.right }); const best = api.result('cashier', pts); k.tune([523, 659, 784, 1047], .12, 'triangle');
    k.play(false); k.result(pts > prev ? '새 기록이에요!' : G.right === GUESTS * 2 ? '모두 맞혔어요!' : '오늘 장사 끝!', `손님 ${GUESTS}명을 계산해 줬어요.`, [[k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수'], [`${G.right}/${GUESTS * 2}`, '맞힌 문제'], [SIZE[size].n, '어려운 정도']]); }
  const BTN = i => ({ x: 24, y: 418 + i * 68, w: 312, h: 58 });
  k.cv.addEventListener('pointerdown', e => { k.audio(); if (!G) return; const p = k.pt(e); for (let i = 0; i < 3; i++) { const b = BTN(i); if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) pick(i); } });

  function icon(kind, x, y, s) { c.save(); c.translate(x, y); c.lineWidth = 2; c.lineJoin = 'round'; c.lineCap = 'round'; const fs = (col, st) => { c.fillStyle = col; c.fill(); c.strokeStyle = st; c.stroke(); };
    if (kind === 0) { c.beginPath(); c.arc(0, 2, s * .36, 0, 7); fs('#fa5252', '#a61e1e'); c.beginPath(); c.moveTo(0, -s * .3); c.lineTo(3, -s * .48); c.strokeStyle = '#5c3d1e'; c.stroke(); c.beginPath(); c.ellipse(9, -s * .42, 7, 3.5, -.5, 0, 7); fs('#51cf66', '#2b8a3e'); }
    else if (kind === 1) { c.beginPath(); c.moveTo(-s * .26, -s * .2); c.lineTo(0, -s * .46); c.lineTo(s * .26, -s * .2); c.lineTo(s * .26, s * .42); c.lineTo(-s * .26, s * .42); c.closePath(); fs('#f8f9fa', '#495057'); c.fillStyle = '#4dabf7'; c.fillRect(-s * .26 + 1, 0, s * .52 - 2, s * .2); c.beginPath(); c.moveTo(-s * .26, -s * .2); c.lineTo(s * .26, -s * .2); c.strokeStyle = '#495057'; c.stroke(); }
    else if (kind === 2) { c.beginPath(); c.ellipse(0, 0, s * .44, s * .28, 0, 0, 7); fs('#e8a05a', '#8a4f1d'); c.strokeStyle = '#8a4f1d'; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * s * .18 - 4, -s * .14); c.lineTo(i * s * .18 + 4, s * .06); c.stroke(); } }
    else if (kind === 3) { c.beginPath(); c.moveTo(-s * .2, 0); c.lineTo(-s * .46, -s * .2); c.lineTo(-s * .46, s * .2); c.closePath(); fs('#f783ac', '#a61e4d'); c.beginPath(); c.moveTo(s * .2, 0); c.lineTo(s * .46, -s * .2); c.lineTo(s * .46, s * .2); c.closePath(); fs('#f783ac', '#a61e4d'); c.beginPath(); c.arc(0, 0, s * .24, 0, 7); fs('#ff8fb3', '#a61e4d'); c.strokeStyle = '#fff'; c.beginPath(); c.arc(0, 0, s * .12, .5, 3.6); c.stroke(); }
    else if (kind === 4) { c.beginPath(); c.moveTo(-s * .2, -s * .22); c.lineTo(s * .2, -s * .22); c.lineTo(0, s * .46); c.closePath(); fs('#ff922b', '#c2410c'); c.strokeStyle = '#2b8a3e'; c.lineWidth = 3; for (const q of [-1, 0, 1]) { c.beginPath(); c.moveTo(0, -s * .22); c.lineTo(q * s * .16, -s * .46); c.stroke(); } }
    else if (kind === 5) { c.beginPath(); c.arc(0, 0, s * .36, 0, 7); fs('#d9a066', '#8a5a2b'); c.fillStyle = '#5c3d1e'; for (const [px, py] of [[-.14, -.1], [.12, -.16], [.02, .12], [-.2, .16], [.2, .1]]) { c.beginPath(); c.arc(px * s, py * s, 2.6, 0, 7); c.fill(); } }
    else if (kind === 6) { c.beginPath(); c.rect(-s * .22, -s * .26, s * .44, s * .68); fs('#ffd43b', '#b07a00'); c.fillStyle = '#ff922b'; c.beginPath(); c.arc(0, s * .1, s * .13, 0, 7); c.fill(); c.strokeStyle = '#e03131'; c.lineWidth = 3; c.beginPath(); c.moveTo(s * .06, -s * .26); c.lineTo(s * .16, -s * .5); c.stroke(); }
    else if (kind === 7) { c.beginPath(); c.ellipse(0, 2, s * .28, s * .37, 0, 0, 7); fs('#fff9e6', '#b8a27a'); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(-s * .1, -s * .12, 4, 7, -.4, 0, 7); c.fill(); }
    else if (kind === 8) { c.beginPath(); c.moveTo(-s * .42, s * .28); c.lineTo(s * .42, s * .28); c.lineTo(s * .42, -s * .04); c.lineTo(-s * .42, -s * .3); c.closePath(); fs('#ffd43b', '#b07a00'); c.fillStyle = '#f08c00'; c.beginPath(); c.arc(-s * .14, s * .08, 4, 0, 7); c.arc(s * .18, s * .14, 3, 0, 7); c.arc(s * .1, -s * .02, 2.5, 0, 7); c.fill(); }
    else { c.beginPath(); c.moveTo(s * .2, 0); c.lineTo(s * .46, -s * .2); c.lineTo(s * .46, s * .2); c.closePath(); fs('#74c0fc', '#1864ab'); c.beginPath(); c.ellipse(-s * .06, 0, s * .34, s * .2, 0, 0, 7); fs('#74c0fc', '#1864ab'); c.fillStyle = '#212529'; c.beginPath(); c.arc(-s * .24, -s * .04, 2.4, 0, 7); c.fill(); }
    c.restore(); }
  function face(a, x, y, r, mood, now) { c.save(); c.translate(x, y + Math.sin(now * 2.5) * 2); c.lineWidth = 2.5; c.strokeStyle = 'rgba(60,40,20,.7)'; const ear = (ex, ey, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, 7); c.fill(); c.stroke(); };
    if (a.e === 'round' || a.e === 'dark') for (const q of [-1, 1]) ear(q * r * .72, -r * .7, r * .3, r * .3, a.e === 'dark' ? '#343a40' : a.f); else if (a.e === 'long') for (const q of [-1, 1]) ear(q * r * .36, -r * 1.25, r * .2, r * .56, a.f); else if (a.e === 'eye') for (const q of [-1, 1]) ear(q * r * .5, -r * .82, r * .28, r * .28, a.f);
    else for (const q of [-1, 1]) { c.fillStyle = a.f; c.beginPath(); c.moveTo(q * r * .88, -r * .3); c.lineTo(q * r * .78, -r * 1.12); c.lineTo(q * r * .26, -r * .8); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = a.f; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.stroke(); if (a.e === 'dark') { c.fillStyle = '#343a40'; for (const q of [-1, 1]) { c.beginPath(); c.ellipse(q * r * .38, -r * .1, r * .22, r * .28, q * .4, 0, 7); c.fill(); } }
    const ey = a.e === 'eye' ? -r * .82 : -r * .12, ex = a.e === 'eye' ? r * .5 : r * .38; c.fillStyle = a.e === 'dark' ? '#fff' : '#212529'; for (const q of [-1, 1]) { c.beginPath(); c.arc(q * ex, ey, r * .1, 0, 7); c.fill(); }
    if (a.n === '돼지') { c.fillStyle = '#f783ac'; c.beginPath(); c.ellipse(0, r * .22, r * .28, r * .2, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#a61e4d'; c.beginPath(); c.arc(-r * .1, r * .22, 2.4, 0, 7); c.arc(r * .1, r * .22, 2.4, 0, 7); c.fill(); } else if (a.e !== 'eye') { c.fillStyle = '#212529'; c.beginPath(); c.ellipse(0, r * .14, r * .1, r * .07, 0, 0, 7); c.fill(); }
    c.strokeStyle = '#212529'; c.lineWidth = 2.5; c.lineCap = 'round'; c.beginPath(); if (mood > 0) c.arc(0, r * .32, r * .3, .25, Math.PI - .25); else if (mood < 0) c.arc(0, r * .72, r * .24, Math.PI + .5, -.5); else c.arc(0, r * .36, r * .18, .3, Math.PI - .3); c.stroke();
    c.fillStyle = 'rgba(255,120,150,.4)'; for (const q of [-1, 1]) { c.beginPath(); c.arc(q * r * .62, r * .26, r * .13, 0, 7); c.fill(); } c.restore(); }

  k.loop((dt, now) => {
    c.fillStyle = '#ffe8cc'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffd8a8'; for (let x = 0; x < W; x += 40) c.fillRect(x, 0, 20, 250);
    c.fillStyle = '#e03131'; c.fillRect(0, 56, W, 26); for (let x = 0, i = 0; x < W; x += 30, i++) { c.fillStyle = i % 2 ? '#fff' : '#e03131'; c.beginPath(); c.moveTo(x, 82); c.quadraticCurveTo(x + 15, 100, x + 30, 82); c.fill(); } M.text(c, k, '최씨네 마트', 180, 70, 15, '#fff');
    c.fillStyle = '#c98a4b'; c.fillRect(0, 214, W, 8);
    if (!G) return; if (dt && !G.over) { G.t += dt; if (G.enter < 1) G.enter = Math.min(1, G.enter + dt * 2.2); if (G.picked >= 0) { G.wait -= dt; if (G.wait <= 0) advance(); } }
    if (G.over) return; const g = G.guest, e = 1 - Math.pow(1 - G.enter, 3);
    face(G.ani, 74 - (1 - e) * 160, 172, 44, G.picked >= 0 ? (G.ok ? 1 : -1) : 0, now);
    // 계산대
    c.fillStyle = '#5c3d1e'; c.fillRect(0, 236, W, 12); c.fillStyle = '#495057'; M.rr(c, 12, 248, 336, 78, 10); c.fill(); c.fillStyle = '#343a40'; for (let x = 20 - (now * 14 % 24); x < 340; x += 24) if (x > 14) c.fillRect(x, 252, 3, 70); c.fillStyle = '#868e96'; c.fillRect(12, 248, 336, 4);
    const n = g.kinds.length, gap = 300 / n; g.kinds.forEach((kd, i) => { const x = 30 + gap * (i + .5) + (1 - e) * 200, y = 276; c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, y + 22, 22, 6, 0, 0, 7); c.fill(); icon(kd, x, y, 44); c.fillStyle = '#fff'; M.rr(c, x - 40, 330, 80, 40, 8); c.fill(); c.strokeStyle = '#e03131'; c.lineWidth = 2; c.stroke(); M.text(c, k, ITEM[kd], x, 342, 12, '#868e96'); M.text(c, k, won(g.prices[i]), x, 358, 15, '#c92a2a'); });
    // 물음
    const sum = G.step === 'sum', q = sum ? '모두 얼마일까요?' : `${won(g.pay)}을 냈어요. 거스름돈은?`, hint = sum ? g.prices.map(v => v.toLocaleString('ko-KR')).join(' + ') : `${g.pay.toLocaleString('ko-KR')} − ${g.sum.toLocaleString('ko-KR')}`;
    c.fillStyle = '#fff'; M.rr(c, 132, 108, 216, 96, 16); c.fill(); c.strokeStyle = '#ffa94d'; c.lineWidth = 3; c.stroke(); c.beginPath(); c.moveTo(134, 160); c.lineTo(118, 172); c.lineTo(134, 182); c.closePath(); c.fillStyle = '#fff'; c.fill(); M.text(c, k, sum ? '이거 주세요!' : '여기 돈이요!', 240, 130, 15, '#e8590c'); M.text(c, k, sum ? `물건 ${n}개` : won(g.pay), 240, 158, 22, '#3b2412'); M.text(c, k, sum ? '값을 모두 더해요' : `물건값은 ${won(g.sum)}`, 240, 184, 13, '#868e96');
    M.text(c, k, q, 180, 388, 18, '#3b2412'); M.text(c, k, hint + ' = ?', 180, 408, 14, '#e8590c');
    for (let i = 0; i < G.opts.length; i++) { const b = BTN(i), ans = sum ? g.sum : g.change, right = G.opts[i] === ans, sel = G.picked === i; let col = '#fff', st = '#ffa94d', tx = '#3b2412'; if (G.picked >= 0) { if (right) { col = '#d3f9d8'; st = '#2f9e44'; tx = '#2b8a3e'; } else if (sel) { col = '#ffe3e3'; st = '#e03131'; tx = '#c92a2a'; } else { col = '#f1f3f5'; st = '#ced4da'; tx = '#adb5bd'; } }
      const bx = b.x + (sel && !G.ok ? Math.sin(G.wait * 40) * 4 * Math.max(0, G.wait - 1.4) : 0); c.fillStyle = 'rgba(120,70,20,.25)'; M.rr(c, bx, b.y + 5, b.w, b.h, 16); c.fill(); c.fillStyle = col; M.rr(c, bx, b.y, b.w, b.h, 16); c.fill(); c.strokeStyle = st; c.lineWidth = 3; c.stroke(); M.text(c, k, won(G.opts[i]), bx + b.w / 2, b.y + b.h / 2 + 1, 24, tx); if (G.picked >= 0 && right) M.text(c, k, '정답', bx + b.w - 40, b.y + b.h / 2 + 1, 14, '#2b8a3e'); }
    for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; if (f.t > .9) { G.fx.splice(i, 1); continue; } c.globalAlpha = Math.min(1, (.9 - f.t) * 3); M.text(c, k, f.txt, 300, 386 - f.t * 30, 22, '#f08c00', 'center', '#fff'); c.globalAlpha = 1; }
    c.fillStyle = 'rgba(60,30,8,.86)'; M.rr(c, 8, 8, 292, 44, 14); c.fill(); M.text(c, k, k.fmt(G.score), 22, 31, 22, '#ffd43b', 'left'); M.text(c, k, `손님 ${Math.min(GUESTS, G.n + 1)}/${GUESTS}`, 160, 31, 15, '#ffe8cc'); M.text(c, k, G.streak > 1 ? `${G.streak}연속` : '', 290, 31, 14, '#ffc078', 'right');
  });
  menu(); window.ChoiGames.cashier._t.cur = () => G;
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.cashier = { mount, _t: { makeGuest, choices } };
})();

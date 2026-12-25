/* 최씨네 풍선 터뜨리기 — 둥실둥실 올라오는 풍선을 톡톡! 먹구름 풍선만 조심
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, TIME = 50;
const COL = [['#ff8787', '#e03131'], ['#ffa94d', '#e8590c'], ['#ffe066', '#f08c00'], ['#8ce99a', '#2f9e44'], ['#74c0fc', '#1c7ed6'], ['#b197fc', '#6741d9'], ['#faa2c1', '#d6336c']];

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('balloon');
  const k = M.make(el, api, { cls: 'bl', W, H, bg: '#8fd3ff', on(a) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); } });
  const c = k.c; let G = null;

  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>최씨네 풍선 터뜨리기</h3><p>올라오는 풍선을 톡톡 눌러 터뜨려요!</p><div class="how">· 풍선을 누르면 <b>펑!</b> 하고 터져요.<br>· 작은 풍선과 <b>별 풍선</b>은 점수를 더 줘요.<br>· 쉬지 않고 터뜨리면 <b>연속 점수</b>가 붙어요.<br>· 찡그린 <b>먹구름 풍선</b>은 누르면 점수가 깎여요.<br>· 시간은 ${TIME}초예요.</div><button class="go" data-a="start">시작하기</button><p>최고 ${k.fmt(d.best || 0)}점 · 지금까지 ${k.fmt(d.pop || 0)}개</p>`); }
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); G = { list: [], fx: [], score: 0, time: TIME, next: .3, t: 0, pop: 0, streak: 0, best: 0, over: false }; k.card(null); k.play(true); k.msg('톡톡!', '풍선을 눌러요', 1100); }
  function spawn() { const lv = Math.min(1, G.t / 40), q = Math.random(), kind = G.t > 6 && q < .1 + lv * .05 ? 'cloud' : q > .93 ? 'star' : q > .72 ? 'small' : 'norm', r = kind === 'small' ? 21 : kind === 'star' ? 26 : 30 + Math.random() * 6;
    G.list.push({ x: 36 + Math.random() * 288, y: H + 50, r, kind, col: COL[Math.floor(Math.random() * COL.length)], vy: (kind === 'small' ? 120 : 82) + lv * 50 + Math.random() * 30, ph: Math.random() * 6.28, sw: 10 + Math.random() * 14 }); }
  function hit(b) { b.dead = true; const n = b.kind === 'cloud' ? 14 : 12;
    for (let i = 0; i < n; i++) { const a = i / n * 6.28 + Math.random() * .4, s = 90 + Math.random() * 170; G.fx.push({ x: b.x, y: b.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: .5, col: b.kind === 'cloud' ? '#868e96' : b.kind === 'star' ? '#ffd43b' : b.col[i % 2], r: 3 + Math.random() * 4 }); }
    if (b.kind === 'cloud') { G.score = Math.max(0, G.score - 20); G.streak = 0; G.shake = .3; G.fx.push({ txt: '-20', x: b.x, y: b.y, t: 0, life: .8, col: '#ff6b6b' }); k.blip('sawtooth', 220, 70, .3, .12); k.noise(.2, .2, 300); return; }
    G.streak++; G.best = Math.max(G.best, G.streak); G.pop++; const base = b.kind === 'star' ? 50 : b.kind === 'small' ? 20 : 10, bonus = Math.min(10, Math.floor(G.streak / 5) * 2), pts = base + bonus; G.score += pts;
    G.fx.push({ txt: '+' + pts, x: b.x, y: b.y, t: 0, life: .7, col: b.kind === 'star' ? '#ffd43b' : '#fff' }); if (G.streak % 10 === 0) { G.fx.push({ txt: `${G.streak}개 연속!`, x: 180, y: 240, t: 0, life: 1, big: true, col: '#ffd43b' }); k.tune([784, 988, 1319], .06, 'square', .07); }
    k.noise(.06, .22, 1800, 0, .8); k.blip('triangle', 500 + Math.random() * 300, 900, .07, .08); if (b.kind === 'star') k.tune([988, 1319, 1568], .05, 'triangle', .09); }
  function over() { G.over = true; const d = data(), pts = G.score, prev = d.best || 0; api.save('balloon', { best: Math.max(prev, pts), pop: (d.pop || 0) + G.pop }); const best = api.result('balloon', pts); k.tune([523, 659, 784, 1047], .12, 'triangle');
    k.later(() => { k.play(false); k.result(pts > prev ? '새 기록이에요!' : '시간 끝!', `풍선을 ${G.pop}개 터뜨렸어요.`, [[k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수'], [G.pop + '개', '터뜨린 풍선'], [G.best + '개', '최고 연속']]); }, 1000); }
  k.cv.addEventListener('pointerdown', e => { k.audio(); if (!G || G.over || k.paused) return; const p = k.pt(e); let pick = null;
    for (const b of G.list) { if (b.dead) continue; const dx = (p.x - b.bx) / (b.r + 9), dy = (p.y - b.y) / (b.r * 1.18 + 9); if (dx * dx + dy * dy <= 1) pick = b; }
    if (pick) hit(pick); else if (G.streak) { G.streak = 0; } });

  function draw(b, now) { const x = b.bx, y = b.y, r = b.r; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y + r * 1.2 + 5); c.bezierCurveTo(x + 8, y + r * 1.2 + 22, x - 8, y + r * 1.2 + 38, x + Math.sin(now * 3 + b.ph) * 5, y + r * 1.2 + 56); c.stroke();
    const dark = b.kind === 'cloud', a = dark ? ['#adb5bd', '#495057'] : b.kind === 'star' ? ['#fff3bf', '#f59f00'] : b.col, g = c.createRadialGradient(x - r * .35, y - r * .45, r * .1, x, y, r * 1.25); g.addColorStop(0, a[0]); g.addColorStop(1, a[1]); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, r, r * 1.18, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = a[1]; c.beginPath(); c.moveTo(x, y + r * 1.16); c.lineTo(x - 5, y + r * 1.16 + 8); c.lineTo(x + 5, y + r * 1.16 + 8); c.fill();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x - r * .38, y - r * .5, r * .2, r * .32, -.5, 0, 7); c.fill();
    if (dark) { c.strokeStyle = '#212529'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 12, y - 8); c.lineTo(x - 4, y - 4); c.moveTo(x + 12, y - 8); c.lineTo(x + 4, y - 4); c.stroke(); c.fillStyle = '#212529'; c.beginPath(); c.arc(x - 7, y, 2.6, 0, 7); c.arc(x + 7, y, 2.6, 0, 7); c.fill(); c.beginPath(); c.arc(x, y + 15, 7, 3.5, 5.9); c.stroke(); }
    else if (b.kind === 'star') { c.fillStyle = '#fff'; c.strokeStyle = '#e67700'; c.lineWidth = 1.5; c.beginPath(); for (let q = 0; q < 10; q++) { const an = q * .6283 - 1.571 + Math.sin(now * 2) * .2, rr = q % 2 ? 5 : 12; c.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } c.closePath(); c.fill(); c.stroke(); } }

  k.loop((dt, now) => {
    const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#5db8ff'); sky.addColorStop(1, '#d8f1ff'); c.fillStyle = sky; c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff3bf'; c.beginPath(); c.arc(300, 96, 34, 0, 7); c.fill(); c.fillStyle = 'rgba(255,243,191,.35)'; c.beginPath(); c.arc(300, 96, 48 + Math.sin(now * 2) * 3, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 4; i++) { const x = ((i * 130 + now * (5 + i * 2)) % (W + 140)) - 70, y = 120 + i * 105; c.beginPath(); c.arc(x, y, 18, 0, 7); c.arc(x + 22, y - 9, 24, 0, 7); c.arc(x + 48, y, 19, 0, 7); c.arc(x + 24, y + 6, 22, 0, 7); c.fill(); }
    c.fillStyle = '#8ce99a'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, 590); c.quadraticCurveTo(90, 540, 190, 588); c.quadraticCurveTo(280, 625, 360, 575); c.lineTo(360, H); c.fill(); c.fillStyle = '#51cf66'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, 615); c.quadraticCurveTo(120, 585, 230, 618); c.quadraticCurveTo(300, 636, 360, 606); c.lineTo(360, H); c.fill();
    if (!G) return;
    if (dt && !G.over) { G.t += dt; G.time -= dt; G.next -= dt; if (G.next <= 0) { spawn(); if (Math.random() < .25 + G.t / 120) spawn(); G.next = Math.max(.34, .78 - G.t / 110); } if (G.time <= 0) { G.time = 0; over(); } }
    c.save(); if (G.shake > 0) { G.shake -= dt; c.translate((Math.random() - .5) * 8, (Math.random() - .5) * 6); }
    for (const b of G.list) { if (dt) b.y -= b.vy * dt; b.bx = b.x + Math.sin(now * 1.6 + b.ph) * b.sw; if (b.y < -90) b.dead = true; else draw(b, now); } G.list = G.list.filter(b => !b.dead);
    for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; if (f.t > f.life) { G.fx.splice(i, 1); continue; } const a = 1 - f.t / f.life; if (f.txt) { c.globalAlpha = Math.min(1, a * 2); M.text(c, k, f.txt, f.x, f.y - f.t * 50, f.big ? 30 : 19, f.col, 'center', '#16406b'); c.globalAlpha = 1; continue; } f.vy += 420 * dt; f.x += f.vx * dt; f.y += f.vy * dt; c.globalAlpha = a; c.fillStyle = f.col; c.beginPath(); c.arc(f.x, f.y, f.r * a + 1, 0, 7); c.fill(); c.globalAlpha = 1; }
    c.restore();
    c.fillStyle = 'rgba(10,40,84,.84)'; M.rr(c, 8, 8, 292, 44, 14); c.fill(); M.text(c, k, k.fmt(G.score), 22, 31, 22, '#ffd43b', 'left'); c.fillStyle = 'rgba(255,255,255,.18)'; M.rr(c, 112, 25, 120, 10, 5); c.fill(); c.fillStyle = G.time < 10 ? '#ff6b6b' : '#69db7c'; M.rr(c, 112, 25, Math.max(10, 120 * G.time / TIME), 10, 5); c.fill(); M.text(c, k, Math.ceil(G.time) + '초', 172, 17, 11, '#fff'); M.text(c, k, G.streak > 1 ? `${G.streak}연속` : '', 290, 31, 14, '#a5d8ff', 'right');
  });
  menu();
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.balloon = { mount };
})();

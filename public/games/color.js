/* 최씨네 색칠 놀이 — 그림을 눌러 마음대로 색칠해요
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640;
const PAL = ['#ff6b6b', '#ff922b', '#ffd43b', '#a9e34b', '#40c057', '#15aabf', '#74c0fc', '#4263eb', '#9775fa', '#f783ac', '#a0703a', '#343a40', '#ced4da', '#ffffff'];
const BG = ['r', 20, 100, 320, 360, 18], FLOOR = y => ['d', `M20 ${y} Q180 ${y - 30} 340 ${y} V442 Q340 460 322 460 H38 Q20 460 20 442Z`];
const star = (x, y, r) => ['d', `M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z`];
const cloud = (x, y) => ['d', `M${x} ${y + 20} Q${x} ${y} ${x + 20} ${y} Q${x + 28} ${y - 20} ${x + 48} ${y - 12} Q${x + 70} ${y - 18} ${x + 72} ${y + 4} Q${x + 90} ${y + 6} ${x + 88} ${y + 22} Q${x + 86} ${y + 34} ${x + 70} ${y + 34} H${x + 14} Q${x} ${y + 34} ${x} ${y + 20}Z`];
const PICS = [
  { name: '나비', s: [BG, ['e', 118, 235, 62, 74, -.35], ['e', 242, 235, 62, 74, .35], ['e', 128, 340, 46, 56, .5], ['e', 232, 340, 46, 56, -.5], ['c', 112, 225, 24], ['c', 248, 225, 24], ['c', 126, 345, 16], ['c', 234, 345, 16], ['c', 142, 272, 10], ['c', 218, 272, 10], ['e', 180, 290, 13, 70], ['c', 180, 212, 18]],
    l: ['M172 198 Q150 160 138 150', 'M188 198 Q210 160 222 150', 'M174 218 Q180 224 186 218'], d: [[174, 209, 2.2], [186, 209, 2.2], [138, 150, 4], [222, 150, 4]] },
  { name: '물고기', s: [BG, FLOOR(420), ['d', 'M60 430 Q40 380 62 340 Q76 380 70 430Z'], ['d', 'M300 425 Q322 370 298 320 Q282 372 290 425Z'], ['p', [262, 270, 318, 222, 306, 270, 318, 318]], ['d', 'M150 222 Q185 168 225 228Z'], ['d', 'M165 320 Q190 362 222 316Z'], ['e', 170, 270, 100, 56], ['d', 'M150 217 Q172 270 150 323 Q128 270 150 217Z'], ['d', 'M205 224 Q227 270 205 316 Q183 270 205 224Z'], ['c', 108, 256, 15], ['c', 70, 180, 12], ['c', 94, 146, 8], ['c', 62, 128, 6]],
    l: ['M78 284 Q90 294 102 286'], d: [[105, 257, 6]] },
  { name: '우리 집', s: [BG, FLOOR(388), ['c', 290, 150, 26], cloud(52, 150), ['r', 276, 330, 16, 62, 4], ['c', 284, 300, 40], ['r', 196, 200, 22, 50, 3], ['r', 90, 270, 150, 122, 4], ['p', [70, 274, 165, 190, 260, 274]], ['r', 148, 328, 36, 64, 6], ['r', 104, 292, 32, 30, 4], ['r', 194, 292, 32, 30, 4]],
    l: ['M120 292 V322 M104 307 H136', 'M210 292 V322 M194 307 H226'], d: [[176, 362, 2.6]] },
  { name: '로켓', s: [BG, ['c', 80, 170, 34], star(290, 140, 14), star(58, 330, 11), star(302, 350, 12), ['d', 'M150 388 Q180 480 210 388Z'], ['d', 'M165 388 Q180 438 195 388Z'], ['d', 'M142 326 Q98 350 104 404 L142 382Z'], ['d', 'M218 326 Q262 350 256 404 L218 382Z'], ['d', 'M180 150 Q232 220 220 390 H140 Q128 220 180 150Z'], ['d', 'M180 150 Q208 186 214 226 H146 Q152 186 180 150Z'], ['r', 141, 346, 78, 18, 2], ['c', 180, 280, 25], ['c', 180, 280, 15]],
    l: ['M52 176 Q80 196 110 164'], d: [] },
  { name: '아이스크림', s: [BG, ['p', [126, 300, 234, 300, 180, 448]], ['c', 150, 268, 44], ['c', 210, 268, 44], ['c', 180, 210, 46], ['c', 180, 158, 16], star(70, 160, 13), star(292, 190, 13), star(288, 400, 11), star(64, 380, 11)],
    l: ['M180 144 Q190 120 208 118', 'M146 318 L196 404 M166 310 L210 366 M214 318 L164 404 M194 310 L150 366', 'M160 196 l8 -6 M196 200 l6 8 M176 232 l10 2'], d: [] },
  { name: '강아지', s: [BG, ['e', 100, 224, 34, 64, .3], ['e', 260, 224, 34, 64, -.3], ['c', 180, 270, 96], ['e', 224, 236, 34, 40, .2], ['e', 180, 312, 54, 40], ['e', 180, 292, 16, 11], ['d', 'M167 334 Q180 376 193 334Z'], ['d', 'M110 350 Q180 392 250 350 L246 372 Q180 414 114 372Z'], ['c', 180, 396, 12]],
    l: ['M158 328 Q169 338 180 326 Q191 338 202 328'], d: [[146, 250, 7], [214, 250, 7]] },
  { name: '꽃 화분', s: [BG, ['c', 72, 152, 24], ['r', 175, 262, 10, 122, 4], ['d', 'M178 340 Q130 318 110 350 Q146 368 178 350Z'], ['d', 'M182 318 Q230 296 252 328 Q216 346 182 328Z'], ...[0, 1, 2, 3, 4, 5].map(i => ['e', 180 + Math.sin(i * 1.0472) * 44, 206 - Math.cos(i * 1.0472) * 44, 24, 38, i * 1.0472]), ['c', 180, 206, 27], ['d', 'M138 398 H222 L212 452 H148Z'], ['r', 130, 380, 100, 20, 6]],
    l: ['M170 212 Q180 222 190 212'], d: [[172, 201, 2.4], [188, 201, 2.4]] },
  { name: '자동차', s: [BG, ['d', 'M20 384 H340 V442 Q340 460 322 460 H38 Q20 460 20 442Z'], ['c', 70, 160, 26], cloud(210, 140), ['d', 'M110 302 Q120 244 160 244 H214 Q244 244 258 302Z'], ['d', 'M60 330 Q60 300 90 300 H270 Q300 300 300 330 V360 Q300 372 288 372 H72 Q60 372 60 360Z'], ['d', 'M126 296 Q134 258 162 258 H176 V296Z'], ['d', 'M186 258 H212 Q234 258 242 296 H186Z'], ['c', 112, 372, 28], ['c', 248, 372, 28], ['c', 112, 372, 12], ['c', 248, 372, 12], ['e', 291, 326, 7, 10]],
    l: ['M40 424 H80 M120 424 H160 M200 424 H240 M280 424 H320', 'M180 306 V360'], d: [[166, 322, 2.4]] }
];
function toPath(s) { const p = new Path2D(); if (s[0] === 'r') { const [, x, y, w, h, r] = s; if (r) { p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); } else p.rect(x, y, w, h); } else if (s[0] === 'c') p.arc(s[1], s[2], s[3], 0, 7); else if (s[0] === 'e') p.ellipse(s[1], s[2], s[3], s[4], s[5] || 0, 0, 7); else if (s[0] === 'p') { const a = s[1]; p.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) p.lineTo(a[i], a[i + 1]); p.closePath(); } else return new Path2D(s[1]); return p; }

const CSS = `.co .mk-ctl{justify-content:center}.co .mk-ctl .mk-btn{flex:1;font-size:15px;max-width:124px}`;

function mount(el, api) {
  if (!document.getElementById('co-css')) { const s = document.createElement('style'); s.id = 'co-css'; s.textContent = CSS; document.head.appendChild(s); }
  const M = window.ChoiMini, data = () => api.data('color');
  const k = M.make(el, api, { cls: 'co', W, H, ctlH: 66, bg: '#ffe8cc',
    ctl: '<button class="mk-btn" data-a="prev">◀ 이전</button><button class="mk-btn" data-a="wipe">모두 지우기</button><button class="mk-btn" data-a="next">다음 ▶</button>',
    on(a) { if (a === 'start') start(); else if (a === 'menu') menu(); else if (a === 'prev' || a === 'next') go(a === 'next' ? 1 : -1); else if (a === 'wipe' && G) { G.col = P().s.map(() => '#ffffff'); G.anim = []; G.celebrated = false; save(); k.blip('sine', 500, 200, .2, .08); } } });
  const c = k.c, paths = PICS.map(p => p.s.map(toPath)), lines = PICS.map(p => p.l.map(d => new Path2D(d))); let G = null;
  const P = () => PICS[G.i];

  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>최씨네 색칠 놀이</h3><p>마음에 드는 색으로 그림을 칠해요. 정답은 없어요!</p><div class="how">· 아래에서 <b>색</b>을 고르고, 그림에서 칠할 곳을 눌러요.<br>· 흰색을 고르면 지울 수 있어요.<br>· 그림은 ${PICS.length}장! ◀ ▶ 로 바꿔요. 칠한 그림은 그대로 남아요.</div><button class="go" data-a="start">시작하기</button><p>다 칠한 그림 ${(d.done || []).length}장</p>`); }
  function start() { if (api.round && !api.round('색칠 놀이')) return; k.audio(); const d = data(); G = { i: d.last || 0, pick: 0, col: [], anim: [], fx: [], celebrated: false, slide: 0 }; if (G.i >= PICS.length) G.i = 0; load(); k.card(null); k.play(true); }
  function load() { const d = data(), sv = (d.art || {})[G.i]; G.col = P().s.map((_, j) => (sv && sv[j]) || '#ffffff'); G.anim = []; G.celebrated = G.col.every(x => x !== '#ffffff'); }
  function save() { const d = data(), art = Object.assign({}, d.art || {}); art[G.i] = G.col.slice(); api.save('color', { art, last: G.i }); }
  function go(dir) { if (!G) return; save(); G.i = (G.i + dir + PICS.length) % PICS.length; G.slide = dir; load(); k.blip('triangle', 500, 700, .08, .06); }
  function tap(p) {
    for (let j = 0; j < PAL.length; j++) { const x = 30 + (j % 7) * 50, y = 500 + Math.floor(j / 7) * 48; if (Math.hypot(p.x - x, p.y - y) < 23) { G.pick = j; k.blip('sine', 500 + j * 40, 500 + j * 40, .06, .06); return; } }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const ps = paths[G.i]; let hit = -1; for (let j = ps.length - 1; j >= 0; j--) if (c.isPointInPath(ps[j], p.x, p.y)) { hit = j; break; } c.restore(); if (hit < 0) return;
    const col = PAL[G.pick]; if (G.col[hit] === col) return; G.anim.push({ j: hit, from: G.col[hit], x: p.x, y: p.y, t: 0 }); G.col[hit] = col; save(); k.blip('triangle', 600, 900, .1, .08); k.noise(.08, .06, 2000);
    for (let i = 0; i < 6; i++) { const a = Math.random() * 6.28, s = 40 + Math.random() * 90; G.fx.push({ x: p.x, y: p.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, col: col === '#ffffff' ? '#ced4da' : col }); }
    if (!G.celebrated && G.col.every(x => x !== '#ffffff')) { G.celebrated = true; const d = data(), done = (d.done || []).slice(); if (!done.includes(G.i)) done.push(G.i); api.save('color', { done }); api.result('color', done.length * 100); k.msg('완성!', `${P().name} 그림을 다 칠했어요`, 1800); k.tune([523, 659, 784, 1047, 1319], .1, 'triangle', .09); for (let i = 0; i < 60; i++) G.fx.push({ x: 40 + Math.random() * 280, y: 90 + Math.random() * 60, vx: (Math.random() - .5) * 80, vy: 60 + Math.random() * 160, t: -Math.random() * .5, col: PAL[i % 10], conf: 1 }); } }
  k.cv.addEventListener('pointerdown', e => { if (!G || k.paused) return; k.audio(); tap(k.pt(e)); });

  k.loop((dt, now) => {
    const bgG = c.createLinearGradient(0, 0, 0, H); bgG.addColorStop(0, '#ffe8cc'); bgG.addColorStop(1, '#ffd8a8'); c.fillStyle = bgG; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 18; i++) { c.fillStyle = `rgba(255,255,255,${.25 + (i % 3) * .1})`; c.beginPath(); c.arc((i * 97 + 20) % W, (i * 61 + 10) % H, 5 + (i % 4) * 3, 0, 7); c.fill(); }
    const i = G ? G.i : Math.floor(now / 2.5) % PICS.length, ps = paths[i], pic = PICS[i], cols = G ? G.col : pic.s.map((_, j) => j ? PAL[(j * 3 + i) % 10] : '#e7f5ff');
    // 도화지
    c.fillStyle = 'rgba(160,90,20,.25)'; M.rr(c, 16, 100, 328, 368, 22); c.fill(); c.fillStyle = '#fff'; M.rr(c, 12, 92, 336, 376, 22); c.fill();
    c.save(); if (G && G.slide) { G.slide *= Math.max(0, 1 - dt * 10); if (Math.abs(G.slide) < .01) G.slide = 0; c.translate(G.slide * 40, 0); c.globalAlpha = 1 - Math.abs(G.slide) * .6; }
    c.lineJoin = 'round'; c.lineCap = 'round';
    ps.forEach((p, j) => { c.fillStyle = cols[j]; const an = G && G.anim.find(a => a.j === j); if (an) { c.fillStyle = an.from; c.fill(p); c.save(); c.clip(p); c.fillStyle = cols[j]; c.beginPath(); c.arc(an.x, an.y, an.t * 900, 0, 7); c.fill(); c.restore(); } else c.fill(p); c.strokeStyle = '#4a2f1a'; c.lineWidth = j ? 3 : 0; if (j) c.stroke(p); });
    c.strokeStyle = '#4a2f1a'; c.lineWidth = 3; lines[i].forEach(l => c.stroke(l)); c.fillStyle = '#4a2f1a'; pic.d.forEach(d => { c.beginPath(); c.arc(d[0], d[1], d[2], 0, 7); c.fill(); }); c.lineWidth = 3.5; c.stroke(ps[0]); c.restore();
    if (!G) { return; }
    G.anim.forEach(a => a.t += dt); G.anim = G.anim.filter(a => a.t < .45);
    // 제목
    c.fillStyle = 'rgba(74,47,26,.88)'; M.rr(c, 8, 8, 292, 44, 14); c.fill(); M.text(c, k, P().name, 22, 31, 20, '#fff', 'left'); const n = G.col.filter(x => x !== '#ffffff').length; M.text(c, k, `${G.i + 1} / ${PICS.length}장 · ${n}/${G.col.length}칸`, 290, 31, 13, '#ffe8cc', 'right');
    if ((data().done || []).includes(G.i)) { c.fillStyle = '#ffd43b'; c.beginPath(); for (let q = 0; q < 10; q++) { const a = q * .6283 - 1.571, rr = q % 2 ? 7 : 15; c.lineTo(322 + Math.cos(a) * rr, 76 + Math.sin(a) * rr); } c.closePath(); c.fill(); c.strokeStyle = '#a86b00'; c.lineWidth = 2; c.stroke(); }
    // 물감
    c.fillStyle = 'rgba(74,47,26,.16)'; M.rr(c, 6, 474, 348, 100, 22); c.fill();
    PAL.forEach((col, j) => { const x = 30 + (j % 7) * 50, y = 500 + Math.floor(j / 7) * 48, on = j === G.pick, r = on ? 21 : 17; c.fillStyle = 'rgba(74,47,26,.3)'; c.beginPath(); c.arc(x + 1, y + 3, r, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = on ? '#4a2f1a' : 'rgba(74,47,26,.45)'; c.lineWidth = on ? 4 : 2; c.stroke(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(x - r * .3, y - r * .4, r * .32, r * .18, -.6, 0, 7); c.fill(); if (j === 13) M.text(c, k, '지우개', x, y + 1, 9, '#868e96'); });
    for (let q = G.fx.length - 1; q >= 0; q--) { const f = G.fx[q]; f.t += dt; const life = f.conf ? 2.2 : .45; if (f.t > life) { G.fx.splice(q, 1); continue; } if (f.t < 0) continue; f.x += f.vx * dt; f.y += f.vy * dt; c.globalAlpha = Math.min(1, (life - f.t) * 3); c.fillStyle = f.col; if (f.conf) { c.save(); c.translate(f.x, f.y); c.rotate(f.t * 6 + q); c.fillRect(-4, -2.5, 8, 5); c.restore(); } else { c.beginPath(); c.arc(f.x, f.y, 3, 0, 7); c.fill(); } c.globalAlpha = 1; }
    if (n === 0) M.text(c, k, '색을 고르고 그림을 눌러요', W / 2, 606, 15, '#4a2f1a');
  });
  menu();
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.color = { mount };
})();

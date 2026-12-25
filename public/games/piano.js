/* 최씨네 꼬마 피아노 — 마음대로 치거나, 빛나는 건반을 따라 동요를 연주해요
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, KX = 8, KW = 43, KY = 400, KH = 230, BW = 27, BH = 140, HIT = 384;
const WHITE = [60, 62, 64, 65, 67, 69, 71, 72], BLACK = [[61, 1], [63, 2], [66, 4], [68, 5], [70, 6]], NAME = ['도', '레', '미', '파', '솔', '라', '시', '도'];
const LANE = ['#ff6b6b', '#ff922b', '#ffd43b', '#51cf66', '#22b8cf', '#4c6ef5', '#be4bdb', '#ff6b6b'];
const SONGS = [
  { n: '작은 별', s: 'C C G G A A G- F F E E D D C- G G F F E E D- G G F F E E D- C C G G A A G- F F E E D D C-' },
  { n: '나비야', s: 'G E E- F D D- C D E F G G G- G E E E F D D- C E G G E E E- D D D D D E F- E E E E E F G- G E E- F D D- C E G G E E E-' },
  { n: '비행기', s: 'E D C D E E E- D D D- E G G- E D C D E E E E D D E D C-' },
  { n: '징글벨', s: 'E E E- E E E- E G C D E- F F F F F E E E E D D E D- G- E E E- E E E- E G C D E- F F F F F E E E G G F D C-' },
  { n: '기쁨의 노래', s: 'E E F G G F E D C C D E E D D- E E F G G F E D C C D E D C C-' }
];
const INST = [['피아노', '🎹'], ['실로폰', '🎶'], ['오르골', '🎵']];
const parse = s => s.split(' ').map(t => ({ k: 'CDEFGAB'.indexOf(t[0]), len: t.length > 1 ? 2 : 1 }));
const freq = m => 440 * Math.pow(2, (m - 69) / 12);

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('piano');
  const k = M.make(el, api, { cls: 'pn', W, H, bg: '#2b1b4a', on(a, t) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); else if (a === 'opt') { cfg[t.dataset.n] = +t.dataset.v; api.save('piano', { cfg }); } },
    key(e, down) { const i = 'asdfghjk'.indexOf(e.key), b = 'wetyu'.indexOf(e.key); if (e.repeat) return; if (i >= 0) { if (down) press(WHITE[i], 'k' + i); else release('k' + i); } else if (b >= 0) { if (down) press(BLACK[b][0], 'b' + b); else release('b' + b); } } });
  const c = k.c, cfg = Object.assign({ song: -1, inst: 0 }, data().cfg || {}); let G = null; const held = new Map();

  function tone(m, vol) { const f = freq(m), v = vol || .16, i = cfg.inst; if (i === 0) { k.blip('triangle', f, f, .9, v); k.blip('sine', f * 2, f * 2, .35, v * .3); k.blip('sine', f * 3, f * 3, .12, v * .12); } else if (i === 1) { k.blip('sine', f * 2, f * 2, .45, v); k.blip('sine', f * 8, f * 8, .05, v * .35); k.blip('triangle', f * 4, f * 4, .12, v * .25); } else { k.blip('sine', f * 2, f * 2, 1.3, v * .8); k.blip('sine', f * 6, f * 6, .5, v * .16); k.blip('sine', f * 4.01, f * 4.01, .8, v * .2); } }
  function menu() { G = null; held.clear(); k.play(false); const d = data(), st = d.stars || {};
    k.card(`<h3>꼬마 피아노</h3><p>건반을 눌러 예쁜 소리를 내 봐요!</p><div class="lab">무엇을 할까요?</div>${k.opts('song', [[-1, '마음대로', '자유 연주']].concat(SONGS.slice(0, 2).map((s, i) => [i, s.n, '★'.repeat(st[i] || 0) || '따라 치기'])), cfg.song)}<div style="height:6px"></div>${k.opts('song', SONGS.slice(2).map((s, i) => [i + 2, s.n, '★'.repeat(st[i + 2] || 0) || '따라 치기']), cfg.song)}<div class="lab">소리</div>${k.opts('inst', INST.map((x, i) => [i, x[0]]), cfg.inst)}<div class="how">· <b>마음대로</b>: 아무 건반이나 눌러요. 여러 개를 같이 눌러도 돼요.<br>· <b>따라 치기</b>: 빛나는 건반을 차례로 눌러요. 천천히 해도 기다려 줘요.</div><button class="go" data-a="start">시작하기</button><p>끝까지 연주한 곡 ${d.played || 0}번</p>`); k.root.querySelectorAll('.mk-card .opt[data-n=song]').forEach(b => b.addEventListener('click', () => k.root.querySelectorAll('.mk-card .opt[data-n=song]').forEach(o => o.setAttribute('aria-pressed', o === b)))); }
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); const si = cfg.song; G = { song: si, notes: si >= 0 ? parse(SONGS[si].s) : null, i: 0, scroll: 0, miss: 0, combo: 0, maxCombo: 0, fx: [], lit: {}, done: false, t: 0, played: 0, shake: 0 }; held.clear(); k.card(null); k.play(true); k.msg(si >= 0 ? SONGS[si].n : '자유 연주', si >= 0 ? '빛나는 건반을 눌러요' : '아무 건반이나 눌러요', 1400); }
  function press(m, id) { if (!G || G.done || k.paused) return; k.audio(); if (held.get(id) === m) return; held.set(id, m); G.lit[m] = .25; G.played++; const wi = WHITE.indexOf(m), bx = wi >= 0 ? KX + wi * KW + KW / 2 : KX + BLACK.find(b => b[0] === m)[1] * KW; G.fx.push({ x: bx, y: KY - 6, t: 0, col: wi >= 0 ? LANE[wi] : '#fff', vy: -70 - Math.random() * 50, vx: (Math.random() - .5) * 30, note: 1 });
    if (!G.notes) return tone(m); const n = G.notes[G.i]; if (wi === n.k) { tone(m); G.i++; G.combo++; G.maxCombo = Math.max(G.maxCombo, G.combo); G.scroll = 1; for (let q = 0; q < 6; q++) { const a = Math.random() * 6.28; G.fx.push({ x: bx, y: HIT - 14, t: 0, col: LANE[wi], vx: Math.cos(a) * 90, vy: Math.sin(a) * 90 }); } if (G.i >= G.notes.length) finish(); } else { tone(m, .07); G.miss++; G.combo = 0; G.shake = .2; } }
  function release(id) { held.delete(id); }
  function finish() { G.done = true; const d = data(), st = G.miss <= 2 ? 3 : G.miss <= 7 ? 2 : 1, pts = G.notes.length * 10 + G.maxCombo * 5 + st * 100, stars = Object.assign({}, d.stars || {}); stars[G.song] = Math.max(stars[G.song] || 0, st); api.save('piano', { stars, played: (d.played || 0) + 1 }); const best = api.result('piano', pts);
    k.later(() => { k.tune([523, 659, 784, 1047], .12, 'triangle', .1); k.msg('연주 끝!', '★'.repeat(st) + '☆'.repeat(3 - st), 1700); }, 500); k.later(() => { k.play(false); k.result('멋진 연주였어요! 🎵', `${SONGS[G.song].n}을(를) 끝까지 쳤어요.`, [['★'.repeat(st) + '☆'.repeat(3 - st), '별'], [G.miss + '번', '틀린 건반'], [k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수']]); }, 2400); }

  const keyAt = p => { if (p.y < KY - 4 || p.y > KY + KH + 6) return null; if (p.y < KY + BH) for (const [m, bi] of BLACK) if (Math.abs(p.x - (KX + bi * KW)) < BW / 2 + 2) return m; const i = Math.floor((p.x - KX) / KW); return i >= 0 && i < 8 ? WHITE[i] : null; };
  k.cv.addEventListener('pointerdown', e => { if (!G) return; const m = keyAt(k.pt(e)); try { k.cv.setPointerCapture(e.pointerId); } catch (x) {} if (m != null) press(m, e.pointerId); else held.set(e.pointerId, null); });
  k.cv.addEventListener('pointermove', e => { if (!G || !held.has(e.pointerId)) return; const m = keyAt(k.pt(e)); if (m != null && held.get(e.pointerId) !== m) press(m, e.pointerId); });
  const up = e => release(e.pointerId); k.cv.addEventListener('pointerup', up); k.cv.addEventListener('pointercancel', up);

  k.loop((dt, now) => {
    const bgG = c.createLinearGradient(0, 0, 0, KY); bgG.addColorStop(0, '#3b2a8c'); bgG.addColorStop(1, '#1c1240'); c.fillStyle = bgG; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${.2 + .3 * Math.sin(now * 1.3 + i)})`; c.fillRect((i * 97.3) % W, (i * 53.1) % (KY - 20), 1.6, 1.6); }
    const next = G && G.notes && !G.done ? G.notes[G.i] : null, down = new Set(held.values());
    if (G) { G.t += dt; G.scroll = Math.max(0, G.scroll - dt * 7); G.shake = Math.max(0, G.shake - dt); for (const m in G.lit) { G.lit[m] -= dt; if (G.lit[m] <= 0) delete G.lit[m]; } }
    // 내려오는 음표
    if (G && G.notes) { c.save(); c.beginPath(); c.rect(0, 58, W, HIT - 50); c.clip(); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.035)' : 'rgba(255,255,255,.07)'; c.fillRect(KX + i * KW, 58, KW, HIT - 58); }
      let y = HIT + (G.scroll > 0 && G.i > 0 ? -G.scroll * 46 * G.notes[G.i - 1].len : 0); for (let i = G.i; i < G.notes.length && y > 40; i++) { const n = G.notes[i], h = 40 * n.len + (n.len - 1) * 6, x = KX + n.k * KW + 3, first = i === G.i; c.save(); if (first) { c.shadowColor = LANE[n.k]; c.shadowBlur = 16; } const g = c.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, LANE[n.k]); g.addColorStop(1, 'rgba(255,255,255,.9)'); c.fillStyle = first ? g : LANE[n.k]; c.globalAlpha = first ? 1 : .78; M.rr(c, x + (first && G.shake > 0 ? Math.sin(G.shake * 60) * 3 : 0), y - h, KW - 6, h - 4, 10); c.fill(); c.restore(); M.text(c, k, NAME[n.k], x + (KW - 6) / 2, y - h / 2 - 2, 15, '#fff', 'center', 'rgba(0,0,0,.35)'); y -= 46 * n.len; }
      c.restore(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(KX, HIT - 2, 344, 3);
      const pr = G.i / G.notes.length; c.fillStyle = 'rgba(255,255,255,.18)'; M.rr(c, 20, 62, 320, 8, 4); c.fill(); if (pr > 0) { c.fillStyle = '#ffd43b'; M.rr(c, 20, 62, Math.max(8, 320 * pr), 8, 4); c.fill(); } }
    else if (G) { M.text(c, k, '♪  ♫  ♪', 180, 200 + Math.sin(now * 2) * 8, 54, 'rgba(255,255,255,.18)'); M.text(c, k, `${G.played}번 눌렀어요`, 180, 300, 16, 'rgba(255,255,255,.6)'); }
    else M.text(c, k, '♪  ♫  ♪', 180, 220 + Math.sin(now * 2) * 8, 54, 'rgba(255,255,255,.25)');
    // 건반
    c.fillStyle = '#12092e'; c.fillRect(0, KY - 12, W, H); c.fillStyle = '#c92a2a'; c.fillRect(0, KY - 12, W, 8);
    for (let i = 0; i < 8; i++) { const m = WHITE[i], x = KX + i * KW, on = down.has(m) || (G && G.lit[m] > 0), hint = next && next.k === i, d = on ? 5 : 0; c.fillStyle = '#8a8fa3'; M.rr(c, x + 1.5, KY + 6, KW - 3, KH, 8); c.fill(); const g = c.createLinearGradient(0, KY, 0, KY + KH); g.addColorStop(0, on ? '#ffe9b0' : '#fff'); g.addColorStop(1, on ? '#ffd27a' : '#e9ecf5'); c.fillStyle = g; M.rr(c, x + 1.5, KY + d - 6, KW - 3, KH, 8); c.fill();
      if (hint) { c.fillStyle = `rgba(255,212,59,${.35 + .3 * Math.sin(now * 8)})`; M.rr(c, x + 1.5, KY + d - 6, KW - 3, KH, 8); c.fill(); c.strokeStyle = '#f08c00'; c.lineWidth = 3; c.stroke(); const ay = KY + 150 + Math.sin(now * 8) * 6; c.fillStyle = '#e8590c'; c.beginPath(); c.moveTo(x + KW / 2, ay + 16); c.lineTo(x + KW / 2 - 11, ay); c.lineTo(x + KW / 2 + 11, ay); c.fill(); }
      c.fillStyle = LANE[i]; c.beginPath(); c.arc(x + KW / 2, KY + KH - 30 + d, 13, 0, 7); c.fill(); M.text(c, k, NAME[i], x + KW / 2, KY + KH - 29 + d, 14, '#fff'); }
    BLACK.forEach(([m, bi]) => { const x = KX + bi * KW - BW / 2, on = down.has(m) || (G && G.lit[m] > 0), d = on ? 4 : 0; c.fillStyle = '#000'; M.rr(c, x, KY - 6, BW, BH + 6, 6); c.fill(); const g = c.createLinearGradient(0, KY, 0, KY + BH); g.addColorStop(0, on ? '#5a4a8a' : '#3a3550'); g.addColorStop(1, on ? '#3a2f66' : '#17152a'); c.fillStyle = g; M.rr(c, x + 2, KY - 6 + d, BW - 4, BH - 6, 5); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; M.rr(c, x + 5, KY + d, BW - 10, 6, 3); c.fill(); });
    if (G) for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; const life = f.note ? 1.4 : .45; if (f.t > life) { G.fx.splice(i, 1); continue; } f.x += f.vx * dt; f.y += f.vy * dt; c.globalAlpha = 1 - f.t / life; if (f.note) { if (!G.notes) M.text(c, k, '♪', f.x + Math.sin(f.t * 5) * 8, f.y, 26, f.col); } else { c.fillStyle = f.col; c.beginPath(); c.arc(f.x, f.y, 3.4, 0, 7); c.fill(); } c.globalAlpha = 1; }
    if (G) { c.fillStyle = 'rgba(18,9,46,.85)'; M.rr(c, 8, 8, 292, 44, 14); c.fill(); M.text(c, k, G.notes ? SONGS[G.song].n : '자유 연주', 22, 31, 18, '#fff', 'left'); M.text(c, k, G.notes ? `${G.i}/${G.notes.length}` + (G.combo > 2 ? ` · ${G.combo}번 연속` : '') : INST[cfg.inst][0], 290, 31, 14, '#ffd43b', 'right'); }
  });
  menu();
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.piano = { mount };
})();

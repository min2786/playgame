/* 최씨네 탱크 대결 — 한 화면에서 둘이 동시에! 벽에 튕기는 공으로 맞혀요
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, AX = 8, AY = 104, AW = 344, AH = 432, TR = 13, BRAD = 4, SPD = 96, BSPD = 215, WIN = 5;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const DIF = [{ n: '쉬움', cd: 1.7, err: .34, sp: .7 }, { n: '보통', cd: 1.1, err: .16, sp: .85 }, { n: '어려움', cd: .7, err: .05, sp: 1 }];
const MAPS = [
  [[60, 96, 76, 14], [208, 96, 76, 14], [60, 322, 76, 14], [208, 322, 76, 14], [165, 150, 14, 132], [100, 209, 144, 14]],
  [[0, 138, 112, 14], [232, 138, 112, 14], [118, 56, 14, 96], [212, 280, 14, 96], [0, 280, 112, 14], [232, 280, 112, 14], [150, 209, 44, 14]],
  [[62, 78, 40, 40], [242, 78, 40, 40], [152, 136, 40, 40], [62, 196, 40, 40], [242, 196, 40, 40], [152, 256, 40, 40], [62, 314, 40, 40], [242, 314, 40, 40]]
];
const COL = [['#4dabf7', '#1864ab', '#a5d8ff'], ['#ff6b6b', '#c92a2a', '#ffc9c9']];

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('tanks');
  const k = M.make(el, api, { cls: 'tk', W, H, bg: '#1c2b1a', on(a, t) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); else if (a === 'opt') { cfg[t.dataset.n] = isNaN(+t.dataset.v) ? t.dataset.v : +t.dataset.v; api.save('tanks', { cfg }); } },
    key(e, down) { const m = { ArrowLeft: [0, 'l'], ArrowRight: [0, 'r'], ArrowUp: [0, 'u'], ArrowDown: [0, 'd'], a: [1, 'l'], d: [1, 'r'], w: [1, 'u'], s: [1, 'd'] }[e.key]; if (m) { e.preventDefault(); keys[m[0]][m[1]] = down; } else if (down && !e.repeat && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); fire(0); } else if (down && !e.repeat && e.key === 'f') fire(1); } });
  const c = k.c, cfg = Object.assign({ who: 'bot', dif: 0 }, data().cfg || {}), keys = [{}, {}], ptr = new Map(); let G = null, bg = null, bgMap = -1;

  function paintBg(mi) { bg = document.createElement('canvas'); bg.width = W * 2; bg.height = H * 2; bgMap = mi; const g = bg.getContext('2d'); g.scale(2, 2);
    g.fillStyle = '#22331f'; g.fillRect(0, 0, W, H); [[0, 0, COL[1]], [540, 1, COL[0]]].forEach(([y, i, col]) => { const zg = g.createLinearGradient(0, y, 0, y + 100); zg.addColorStop(0, i ? '#12324f' : '#4f1515'); zg.addColorStop(1, i ? '#0c2238' : '#3a0f0f'); g.fillStyle = zg; g.fillRect(0, y, W, 100); });
    const gr = g.createLinearGradient(0, AY, 0, AY + AH); gr.addColorStop(0, '#d9c58c'); gr.addColorStop(1, '#c9b276'); g.fillStyle = gr; g.fillRect(AX, AY, AW, AH);
    for (let i = 0; i < 260; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.12)' : 'rgba(120,90,40,.14)'; g.fillRect(AX + (i * 97.3) % AW, AY + (i * 61.9) % AH, 2, 2); }
    for (let i = 0; i < 7; i++) { g.strokeStyle = 'rgba(120,90,40,.16)'; g.lineWidth = 9; g.setLineDash([3, 5]); g.beginPath(); const y = AY + 30 + i * 62; g.moveTo(AX, y); g.bezierCurveTo(AX + 110, y + 20, AX + 230, y - 20, AX + AW, y + 6); g.stroke(); g.setLineDash([]); }
    MAPS[mi].forEach(([x, y, w, h]) => { g.fillStyle = 'rgba(0,0,0,.28)'; M.rr(g, AX + x + 3, AY + y + 5, w, h, 4); g.fill(); const wg = g.createLinearGradient(0, AY + y, 0, AY + y + h); wg.addColorStop(0, '#8d949e'); wg.addColorStop(1, '#5c636e'); g.fillStyle = wg; M.rr(g, AX + x, AY + y, w, h, 4); g.fill(); g.strokeStyle = '#3d434c'; g.lineWidth = 2; g.stroke(); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(AX + x + 3, AY + y + 2, w - 6, 2.5); g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 1; for (let q = x + 20; q < x + w - 4; q += 20) { g.beginPath(); g.moveTo(AX + q, AY + y + 2); g.lineTo(AX + q, AY + y + h - 2); g.stroke(); } });
    g.strokeStyle = '#5c636e'; g.lineWidth = 8; g.strokeRect(AX - 2, AY - 2, AW + 4, AH + 4); g.strokeStyle = '#adb5bd'; g.lineWidth = 2; g.strokeRect(AX - 4, AY - 4, AW + 8, AH + 8); }
  function menu() { G = null; ptr.clear(); k.play(false); const d = data();
    k.card(`<h3>최씨네 탱크 대결</h3><p>벽에 튕기는 공을 쏴서 상대 탱크를 맞혀요!</p><div class="lab">누구와 할까요?</div>${k.opts('who', [['bot', '컴퓨터와'], ['duo', '둘이서', '마주 보고 같이']], cfg.who)}<div class="lab">컴퓨터 실력</div>${k.opts('dif', DIF.map((x, i) => [i, x.n]), cfg.dif)}<div class="how">· 내 쪽(파랑은 아래) 칸의 <b>왼쪽을 누른 채 끌면</b> 탱크가 그쪽으로 가요.<br>· <b>오른쪽 발사 단추</b>를 누르면 공이 나가요. 공은 벽에 두 번 튕겨요.<br>· 내가 쏜 공에 내가 맞을 수도 있어요!<br>· 먼저 ${WIN}번 맞히면 이겨요.</div><button class="go" data-a="start">시작하기</button><p>컴퓨터에게 ${d.wins || 0}번 이겼어요</p>`); }
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); const me = (api.player() && api.player().name) || '나'; G = { sc: [0, 0], nm: [me, cfg.who === 'bot' ? '컴퓨터' : '친구'], bot: cfg.who === 'bot', map: Math.floor(Math.random() * MAPS.length), fx: [], over: false, shots: 0 }; ptr.clear(); k.card(null); k.play(true); round(); k.msg('시작!', `먼저 ${WIN}번`, 1100); }
  function round() { if (bgMap !== G.map) paintBg(G.map); G.rects = MAPS[G.map].map(([x, y, w, h]) => [AX + x, AY + y, w, h]); G.t = [{ x: AX + AW / 2, y: AY + AH - 30, a: -Math.PI / 2, cd: 0, sx: 0, sy: 0, alive: true, tr: 0 }, { x: AX + AW / 2, y: AY + 30, a: Math.PI / 2, cd: 0, sx: 0, sy: 0, alive: true, tr: 0 }]; G.bul = []; G.state = 'play'; G.wait = .8; G.bt = { cd: 1, wx: 180, wy: 300, wt: 0, stuck: 0, px: 0, py: 0 }; }
  function fire(i) { if (!G || G.over || G.state !== 'play' || G.wait > 0 || k.paused) return; const t = G.t[i]; if (!t.alive || t.cd > 0 || G.bul.filter(b => b.o === i).length >= 3) return; t.cd = .35; G.bul.push({ x: t.x + Math.cos(t.a) * (TR + 6), y: t.y + Math.sin(t.a) * (TR + 6), vx: Math.cos(t.a) * BSPD, vy: Math.sin(t.a) * BSPD, o: i, n: 0, t: 0, tr: [] }); t.kick = .12; if (i === 0) G.shots++; k.blip('square', 300, 120, .1, .1); k.noise(.08, .18, 900); }
  const inRect = (x, y, r, R) => x > R[0] - r && x < R[0] + R[2] + r && y > R[1] - r && y < R[1] + R[3] + r;
  function moveTank(t, vx, vy, dt) { const sp = Math.hypot(vx, vy); if (sp > .12) { const want = Math.atan2(vy, vx); let d = want - t.a; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; t.a += clamp(d, -9 * dt, 9 * dt); t.tr += sp * SPD * dt; }
    let nx = clamp(t.x + vx * SPD * dt, AX + TR, AX + AW - TR), ny = t.y; if (G.rects.some(R => inRect(nx, ny, TR - 1, R))) nx = t.x; ny = clamp(t.y + vy * SPD * dt, AY + TR, AY + AH - TR); if (G.rects.some(R => inRect(nx, ny, TR - 1, R))) ny = t.y; t.x = nx; t.y = ny; }
  function sight(a, b) { for (let i = 1; i < 12; i++) { const x = a.x + (b.x - a.x) * i / 12, y = a.y + (b.y - a.y) * i / 12; if (G.rects.some(R => inRect(x, y, 3, R))) return false; } return true; }
  function bot(dt) { const D = DIF[cfg.dif], me = G.t[1], foe = G.t[0], b = G.bt; if (!me.alive) return; b.cd -= dt; b.wt -= dt; const see = foe.alive && sight(me, foe), dist = Math.hypot(foe.x - me.x, foe.y - me.y);
    // 날아오는 공 피하기
    let dvx = 0, dvy = 0; for (const q of G.bul) { const dx = me.x - q.x, dy = me.y - q.y, d = Math.hypot(dx, dy); if (d < 70 && (q.vx * dx + q.vy * dy) > 0) { dvx += -q.vy / BSPD * (dx * -q.vy + dy * q.vx > 0 ? 1 : -1) * (cfg.dif + 1) * .5; dvy += q.vx / BSPD * (dx * -q.vy + dy * q.vx > 0 ? 1 : -1) * (cfg.dif + 1) * .5; } }
    if (Math.hypot(me.x - b.px, me.y - b.py) < 4 * dt * 30) b.stuck += dt; else b.stuck = 0; b.px = me.x; b.py = me.y;
    if (b.wt <= 0 || b.stuck > .5) { b.wt = 1.2 + Math.random(); b.stuck = 0; if (see && dist > 150) { b.wx = foe.x; b.wy = foe.y; } else { b.wx = AX + 30 + Math.random() * (AW - 60); b.wy = AY + 30 + Math.random() * (AH - 60); } }
    let vx = b.wx - me.x, vy = b.wy - me.y; const l = Math.hypot(vx, vy) || 1; vx = vx / l * D.sp + dvx; vy = vy / l * D.sp + dvy; const l2 = Math.hypot(vx, vy); if (l2 > 1) { vx /= l2; vy /= l2; }
    if (see && b.cd <= 0) { const want = Math.atan2(foe.y - me.y, foe.x - me.x) + (Math.random() - .5) * 2 * D.err; let d = want - me.a; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; me.a += clamp(d, -9 * dt, 9 * dt); if (Math.abs(d) < .12) { fire(1); b.cd = D.cd * (.7 + Math.random() * .6); } return; }
    if (l > 14) moveTank(me, vx, vy, dt); }
  function hit(i) { const t = G.t[i]; t.alive = false; G.state = 'boom'; G.sc[1 - i]++; G.shake = .4; k.noise(.5, .35, 300, 0, .5); k.blip('sawtooth', 200, 40, .5, .14); for (let q = 0; q < 26; q++) { const a = Math.random() * 6.28, s = 40 + Math.random() * 220; G.fx.push({ x: t.x, y: t.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, col: q % 3 ? '#ffd43b' : q % 2 ? '#ff922b' : COL[i][0], r: 3 + Math.random() * 4 }); }
    const w = 1 - i; if (G.sc[w] >= WIN) { G.over = true; k.msg(`${G.nm[w]} 승리!`, `${G.sc[0]} : ${G.sc[1]}`, 1700); k.later(() => finish(w), 1800); } else { k.msg(`${G.nm[w]} 한 점!`, `${G.sc[0]} : ${G.sc[1]}`, 1000); k.later(() => { if (G && !G.over) { G.map = (G.map + 1) % MAPS.length; round(); } }, 1300); } }
  function finish(w) { const d = data(), win = w === 0, pts = !G.bot ? 200 : win ? 500 * (cfg.dif + 1) + (WIN - G.sc[1]) * 80 : G.sc[0] * 50; if (G.bot && win) api.save('tanks', { wins: (d.wins || 0) + 1 }); const best = api.result('tanks', pts); if (win || !G.bot) k.tune([523, 659, 784, 1047], .12); else k.tune([392, 330, 262], .16, 'sine'); k.play(false);
    k.result(`${G.nm[w]} 승리!`, G.bot ? (win ? '명사수예요!' : '다시 도전해 봐요.') : '즐거운 한 판이었어요.', [[`${G.sc[0]} : ${G.sc[1]}`, `${G.nm[0]} : ${G.nm[1]}`], [G.shots + '발', '내가 쏜 공'], [k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수']]); }

  /* 조작: 아래 칸은 파랑, 위 칸은 빨강. 칸의 넓은 쪽이 조종, 좁은 쪽이 발사 */
  const zone = p => p.y > 540 ? 0 : p.y < 100 ? 1 : -1, isFire = (i, p) => (i === 0 ? p.x > 232 : p.x < 128);
  k.cv.addEventListener('pointerdown', e => { if (!G || G.over || k.paused) return; k.audio(); const p = k.pt(e); let i = zone(p); if (i < 0) i = G.bot ? 0 : (p.y > AY + AH / 2 ? 0 : 1); if (i === 1 && G.bot) return; try { k.cv.setPointerCapture(e.pointerId); } catch (x) {} if (zone(p) >= 0 && isFire(i, p)) { fire(i); ptr.set(e.pointerId, { i, fire: true }); return; } ptr.set(e.pointerId, { i, ox: p.x, oy: p.y }); });
  k.cv.addEventListener('pointermove', e => { const s = ptr.get(e.pointerId); if (!s || s.fire || !G) return; const p = k.pt(e), dx = p.x - s.ox, dy = p.y - s.oy, l = Math.hypot(dx, dy), m = Math.min(1, l / 30); if (l > 34) { s.ox = p.x - dx / l * 34; s.oy = p.y - dy / l * 34; } const t = G.t[s.i]; t.sx = l > 4 ? dx / l * m : 0; t.sy = l > 4 ? dy / l * m : 0; s.cx = p.x; s.cy = p.y; });
  const up = e => { const s = ptr.get(e.pointerId); if (!s) return; ptr.delete(e.pointerId); if (!s.fire && G) { G.t[s.i].sx = 0; G.t[s.i].sy = 0; } }; k.cv.addEventListener('pointerup', up); k.cv.addEventListener('pointercancel', up);

  function tank(t, i) { const col = COL[i], kb = t.kick > 0 ? -3 : 0; c.save(); c.translate(t.x, t.y); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(2, 5, 16, 14, 0, 0, 7); c.fill(); c.rotate(t.a); c.translate(kb, 0);
    c.fillStyle = '#343a40'; M.rr(c, -15, -15, 30, 8, 3); c.fill(); M.rr(c, -15, 7, 30, 8, 3); c.fill(); c.strokeStyle = '#868e96'; c.lineWidth = 1.5; const off = (t.tr % 6); for (let q = -14 + off; q < 14; q += 6) { c.beginPath(); c.moveTo(q, -15); c.lineTo(q, -7); c.moveTo(q, 7); c.lineTo(q, 15); c.stroke(); }
    const g = c.createLinearGradient(0, -10, 0, 10); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); c.fillStyle = g; M.rr(c, -12, -10, 24, 20, 5); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = '#495057'; M.rr(c, 2, -3.2, 20, 6.4, 2); c.fill(); c.stroke(); c.fillStyle = col[2]; c.beginPath(); c.arc(0, 0, 7.5, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); for (let q = 0; q < 10; q++) { const a = q * .6283, r = q % 2 ? 1.8 : 4.2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.restore(); }
  function zoneUi(i, now) { const y = i ? 0 : 540, col = COL[i], on = G.bot && i === 1; M.text(c, k, G.nm[i], i ? 348 : 12, y + (i ? 84 : 16), 13, col[2], i ? 'right' : 'left'); for (let q = 0; q < WIN; q++) { c.fillStyle = q < G.sc[i] ? '#ffd43b' : 'rgba(255,255,255,.2)'; c.beginPath(); const sx = i ? 348 - 70 - q * 16 : 82 + q * 16, sy = y + (i ? 84 : 16); for (let w = 0; w < 10; w++) { const a = w * .6283 - 1.571, r = w % 2 ? 3 : 6.5; c.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); } c.fill(); }
    if (on) { M.text(c, k, '컴퓨터 탱크', 180, 40, 16, 'rgba(255,255,255,.55)'); return; }
    const fx = i ? 64 : 296, fy = y + (i ? 46 : 58), rdy = G.t[i].cd <= 0 && G.bul.filter(b => b.o === i).length < 3; c.fillStyle = rdy ? col[0] : 'rgba(255,255,255,.2)'; c.beginPath(); c.arc(fx, fy, 34, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.stroke(); c.save(); c.translate(fx, fy); if (i) c.rotate(Math.PI); M.text(c, k, '발사', 0, 1, 18, '#fff'); c.restore();
    const s = [...ptr.values()].find(q => q.i === i && !q.fire), jx = s ? s.ox : (i ? 240 : 120), jy = s ? s.oy : y + (i ? 46 : 58); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3; c.beginPath(); c.arc(jx, jy, 34, 0, 7); c.stroke(); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(s && s.cx != null ? jx + clamp(s.cx - jx, -34, 34) : jx, s && s.cy != null ? jy + clamp(s.cy - jy, -34, 34) : jy, 16, 0, 7); c.fill(); if (!s) { c.save(); c.translate(jx, jy + (i ? 0 : 0)); if (i) c.rotate(Math.PI); M.text(c, k, '끌어서 이동', 0, i ? -48 : -48, 11, 'rgba(255,255,255,.6)'); c.restore(); } }

  k.loop((dt, now) => {
    if (!bg) paintBg(0); c.save(); if (G && G.shake > 0) { G.shake -= dt; c.translate((Math.random() - .5) * 8, (Math.random() - .5) * 8); } c.drawImage(bg, 0, 0, W, H);
    if (!G) { c.restore(); return; }
    if (dt && !G.over) { G.wait -= dt;
      if (G.state === 'play') { G.t.forEach((t, i) => { t.cd -= dt; t.kick = (t.kick || 0) - dt; if (!t.alive || (G.bot && i === 1)) return; const kk = keys[i]; let vx = t.sx + ((kk.r ? 1 : 0) - (kk.l ? 1 : 0)), vy = t.sy + ((kk.d ? 1 : 0) - (kk.u ? 1 : 0)); const l = Math.hypot(vx, vy); if (l > 1) { vx /= l; vy /= l; } if (l > .05 && G.wait <= 0) moveTank(t, vx, vy, dt); }); if (G.bot && G.wait <= 0) bot(dt); }
      for (const b of G.bul) { b.t += dt; b.tr.push([b.x, b.y]); if (b.tr.length > 7) b.tr.shift(); const steps = 3; for (let s = 0; s < steps && !b.dead; s++) { const px = b.x, py = b.y; b.x += b.vx * dt / steps; b.y += b.vy * dt / steps; let bounced = false;
          if (b.x < AX + BRAD) { b.x = AX + BRAD; b.vx = Math.abs(b.vx); bounced = true; } else if (b.x > AX + AW - BRAD) { b.x = AX + AW - BRAD; b.vx = -Math.abs(b.vx); bounced = true; } if (b.y < AY + BRAD) { b.y = AY + BRAD; b.vy = Math.abs(b.vy); bounced = true; } else if (b.y > AY + AH - BRAD) { b.y = AY + AH - BRAD; b.vy = -Math.abs(b.vy); bounced = true; }
          for (const R of G.rects) if (inRect(b.x, b.y, BRAD, R)) { const wasX = px > R[0] - BRAD && px < R[0] + R[2] + BRAD; if (wasX) b.vy *= -1; else b.vx *= -1; b.x = px; b.y = py; bounced = true; break; }
          if (bounced) { b.n++; k.blip('triangle', 700, 500, .04, .05); if (b.n > 2) b.dead = true; }
          if (G.state === 'play') G.t.forEach((t, i) => { if (t.alive && !b.dead && (b.o !== i || b.t > .25) && Math.hypot(b.x - t.x, b.y - t.y) < TR + BRAD) { b.dead = true; hit(i); } }); }
        if (b.t > 5) b.dead = true; } G.bul = G.bul.filter(b => !b.dead); }
    for (const b of G.bul) { b.tr.forEach((p, i) => { c.fillStyle = `rgba(255,255,255,${i / 7 * .35})`; c.beginPath(); c.arc(p[0], p[1], BRAD * (i / 7), 0, 7); c.fill(); }); c.save(); c.shadowColor = COL[b.o][0]; c.shadowBlur = 10; c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x, b.y, BRAD, 0, 7); c.fill(); c.restore(); c.fillStyle = COL[b.o][0]; c.beginPath(); c.arc(b.x, b.y, BRAD - 1.6, 0, 7); c.fill(); }
    G.t.forEach((t, i) => { if (t.alive) tank(t, i); });
    for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; if (f.t > .6) { G.fx.splice(i, 1); continue; } f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= .96; f.vy *= .96; c.globalAlpha = 1 - f.t / .6; c.fillStyle = f.col; c.beginPath(); c.arc(f.x, f.y, f.r * (1 - f.t / .6 * .5), 0, 7); c.fill(); c.globalAlpha = 1; }
    c.restore(); zoneUi(0, now); zoneUi(1, now);
    if (G.wait > 0 && G.state === 'play') M.text(c, k, '준비…', 180, AY + AH / 2, 30, '#fff', 'center', '#22331f');
  });
  menu();
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.tanks = { mount };
})();

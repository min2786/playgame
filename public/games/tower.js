/* 최씨네 게임장 · 블록 쌓기 탑 (뼈대 V1: 그림은 나중에 시트 2장으로 교체) */
(() => {
'use strict';
/* 그림 시트: bg(배경), blocks(4×2: 장난감 블록 8가지 무늬) */
const READY = false, AV = 1;
const COLS = [['#ff6b6b', '#c94141'], ['#ffd23f', '#d49b00'], ['#5ee07a', '#2f9e4c'], ['#5ab0ff', '#2f6fcf'], ['#ff9ad5', '#d1569c'], ['#c084fc', '#8b4fd0'], ['#ffa94d', '#d0701a'], ['#7dd3fc', '#3a9bd0']];
const W = 1200, H = 900, BH = 64;
function mount(el, api) {
  const kit = window.KidKit, sh = kit.shell(el, { bg: '#9fdcff', menuBg: 'linear-gradient(180deg,#9fdcff,#e8f8ff)' }), root = sh.root;
  const cv = document.createElement('canvas'); root.appendChild(cv);
  const img = kit.images('tower', ['bg', 'blocks'], READY, AV);
  root.insertAdjacentHTML('beforeend', '<div class="kk-hud" data-k="hud" hidden><button class="kk-ib" data-a="pause" aria-label="일시정지">Ⅱ</button><span class="kk-chip" data-k="h">🧱 0층</span><span class="sp"></span><span class="kk-chip" data-k="who" hidden></span><span class="kk-chip" data-k="best">🏆 0</span></div>' + (READY ? '' : '<div class="kk-ph">임시 그림 · 에셋 준비 중</div>'));
  const Q = k => root.querySelector('[data-k="' + k + '"]');
  const vw = kit.fitCanvas(cv, W, H, () => draw()), ctx = vw.ctx;
  const sfx = (f, d, w, v) => kit.tone(api, f, d, w, v);
  const data = () => api.data('tower');
  let stack = [], cur = null, bits = [], state = 'menu', cam = 0, camT = 0, combo = 0, raf = 0, last = 0, t = 0, two = false, turn = 0, sc = [0, 0], spark = [];
  function menu() {
    state = 'menu'; stop(); sh.clear(); Q('hud').hidden = true;
    sh.layer('kk-menu', '<h1 class="kk-logo">블록 쌓기 탑</h1><p class="kk-sub">움직이는 블록을 딱 맞춰 떨어뜨려요! 최고 ' + (data().best || 0) + '층</p>' +
      '<div class="kk-row"><button class="kk-btn" data-a="solo">🧱 혼자 쌓기</button><button class="kk-btn pink" data-a="duo">👫 둘이 번갈아</button></div>');
    reset(); draw();
  }
  function reset() { stack = [{ x: W / 2 - 180, w: 360, y: 0, c: 0 }]; bits = []; spark = []; cam = 0; camT = 0; combo = 0; cur = null; }
  function start(d) {
    if (api.round && !api.round(d ? '둘이 번갈아' : '혼자 쌓기')) return;
    two = d; turn = 0; sc = [0, 0]; sh.clear(); Q('hud').hidden = false; Q('who').hidden = !two;
    reset(); state = 'play'; spawn(); hud(); last = performance.now(); raf = requestAnimationFrame(frame);
    sh.toast(two ? '인우 차례! 화면을 톡!' : '화면을 톡 누르면 떨어져요!');
  }
  const top = () => stack[stack.length - 1];
  function spawn() { const p = top(), lvl = stack.length, sp = Math.min(520, 200 + lvl * 12); cur = { x: Math.random() < .5 ? 40 : W - p.w - 40, w: p.w, y: p.y + 1, c: lvl % 8, dir: 1, sp, fall: 0, vy: 0 }; cur.dir = cur.x < W / 2 ? 1 : -1; }
  function drop() {
    if (state !== 'play' || !cur || cur.fall) return;
    const p = top(); let dx = cur.x - p.x;
    if (Math.abs(dx) < 9) { cur.x = p.x; dx = 0; combo++; sfx([660 + combo * 60, 880 + combo * 60], .08, 'triangle', .05); for (let i = 0; i < 14; i++) spark.push({ x: cur.x + Math.random() * cur.w, y: p.y + 1, vx: (Math.random() - .5) * 300, vy: 200 + Math.random() * 200, l: .8 }); if (combo >= 3 && cur.w < 360) { cur.w = Math.min(360, cur.w + 24); cur.x -= 12; } }
    else combo = 0;
    const L = Math.max(cur.x, p.x), Rr = Math.min(cur.x + cur.w, p.x + p.w), ov = Rr - L;
    if (ov <= 0) { cur.fall = 1; cur.vy = 0; bits.push({ x: cur.x, w: cur.w, y: cur.y, c: cur.c, vy: 0, rot: 0, vr: cur.dir * 2 }); cur = null; sfx([300, 200, 120], .2, 'sawtooth', .05); return over(); }
    if (ov < cur.w) { const cutX = cur.x < p.x ? cur.x : Rr, cutW = cur.w - ov; bits.push({ x: cutX, w: cutW, y: cur.y, c: cur.c, vy: 0, rot: 0, vr: (cur.x < p.x ? -1 : 1) * 3 }); sfx([420], .06, 'square', .04); }
    stack.push({ x: L, w: ov, y: p.y + 1, c: cur.c, sq: 1 }); cur = null;
    if (two) { sc[turn]++; turn = 1 - turn; } hud();
    camT = Math.max(0, stack.length - 6); spawn();
  }
  function over() {
    state = 'over'; const h = stack.length - 1;
    setTimeout(() => {
      if (!root.isConnected) return; stop(); Q('hud').hidden = true; const g = data();
      const bestNow = api.result('tower', h, { completed: (g.completed || 0) + 1 });
      if (two) sh.panel('<h2>' + (turn === 0 ? '아인' : '인우') + ' 승리!</h2><p>' + (turn === 0 ? '인우' : '아인') + '가 블록을 놓쳤어요</p><div class="kk-big">🧱 ' + h + '층</div><div class="kk-acts"><button class="kk-btn blue" data-a="menu">처음으로</button><button class="kk-btn" data-a="retry">다시 하기</button></div>');
      else sh.panel('<h2>' + (h >= bestNow && h > 0 ? '신기록!' : '와르르!') + '</h2><div class="kk-big">🧱 ' + h + '층</div><p>최고 기록 ' + bestNow + '층</p><div class="kk-acts"><button class="kk-btn blue" data-a="menu">처음으로</button><button class="kk-btn" data-a="retry">다시 하기</button></div>');
    }, 1100);
  }
  function hud() { Q('h').textContent = '🧱 ' + (stack.length - 1) + '층'; Q('best').textContent = '🏆 ' + (data().best || 0); if (two) Q('who').textContent = (turn ? '👧 아인' : '👦 인우') + ' 차례'; }
  function frame(now) {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
    if (state === 'pause' || state === 'menu') return;
    if (cur && !cur.fall) { cur.x += cur.dir * cur.sp * dt; if (cur.x > W - cur.w - 20) cur.dir = -1; if (cur.x < 20) cur.dir = 1; }
    for (const b of bits) { b.vy += 1600 * dt; b.y -= b.vy * dt / BH; b.rot += b.vr * dt; }
    bits = bits.filter(b => b.y > cam - 20);
    for (const s of spark) { s.x += s.vx * dt; s.y += s.vy * dt / BH * .02; s.l -= dt; }
    spark = spark.filter(s => s.l > 0);
    for (const s of stack) if (s.sq) s.sq = Math.max(0, s.sq - dt * 4);
    cam += (camT - cam) * Math.min(1, dt * 4);
    draw(); if (state === 'play' || state === 'over') raf = requestAnimationFrame(frame);
  }
  const sy = lv => H - 120 - (lv - cam) * BH;
  function block(x, lv, w, c, sq) {
    const y = sy(lv), s = img.get('blocks'), k = 1 + (sq || 0) * .12;
    ctx.save(); ctx.translate(x + w / 2, y - BH / 2); ctx.scale(k, 2 - k);
    if (s) { const cw = s.naturalWidth / 4, ch = s.naturalHeight / 2; ctx.drawImage(s, (c % 4) * cw, Math.floor(c / 4) * ch, cw, ch, -w / 2, -BH / 2, w, BH); }
    else { ctx.fillStyle = COLS[c][0]; kit.rr(ctx, -w / 2, -BH / 2, w, BH, 12); ctx.fill(); ctx.strokeStyle = COLS[c][1]; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.35)'; kit.rr(ctx, -w / 2 + 8, -BH / 2 + 6, w - 16, 12, 6); ctx.fill(); ctx.fillStyle = COLS[c][1]; for (let i = -w / 2 + 30; i < w / 2 - 10; i += 50) { ctx.beginPath(); ctx.arc(i, 4, 7, 0, 7); ctx.fill(); } }
    ctx.restore();
  }
  function draw() {
    if (!ctx) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const sky = Math.min(1, cam / 60); ctx.fillStyle = `rgb(${159 - sky * 120},${220 - sky * 160},${255 - sky * 120})`; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore();
    const bg = img.get('bg');
    if (bg) ctx.drawImage(bg, -200, H - 900 + cam * BH * .25, W + 400, 900);
    else {
      ctx.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 6; i++) { const y = ((i * 260 + cam * BH * .4) % 1300) - 300, x = (i * 337) % W; ctx.beginPath(); ctx.arc(x, y, 40, 0, 7); ctx.arc(x + 46, y - 14, 50, 0, 7); ctx.arc(x + 96, y, 38, 0, 7); ctx.fill(); }
      const gy = sy(0) + 6; ctx.fillStyle = '#6fcf6a'; ctx.fillRect(-300, gy, W + 600, 600); ctx.fillStyle = '#58b456'; ctx.beginPath(); ctx.ellipse(W / 2, gy, 520, 40, 0, Math.PI, 0); ctx.fill();
    }
    for (let i = 1; i < stack.length; i++) { if (sy(stack[i].y) < -BH || sy(stack[i].y) > H + BH) continue; block(stack[i].x, stack[i].y, stack[i].w, stack[i].c, stack[i].sq); }
    block(stack[0].x, 0, stack[0].w, 3, 0);
    if (cur) { ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.setLineDash([10, 10]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cur.x + cur.w / 2, 0); ctx.lineTo(cur.x + cur.w / 2, sy(cur.y) - BH); ctx.stroke(); ctx.setLineDash([]); block(cur.x, cur.y, cur.w, cur.c, 0); }
    for (const b of bits) { ctx.save(); ctx.translate(b.x + b.w / 2, sy(b.y) - BH / 2); ctx.rotate(b.rot); ctx.translate(-(b.x + b.w / 2), -(sy(b.y) - BH / 2)); block(b.x, b.y, b.w, b.c, 0); ctx.restore(); }
    for (const s of spark) { ctx.globalAlpha = Math.max(0, s.l); ctx.fillStyle = '#fff6a8'; ctx.beginPath(); ctx.arc(s.x, sy(s.y) - BH, 6, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    if (combo >= 2 && state === 'play') { ctx.font = '52px Jua,sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 10; ctx.strokeStyle = '#23407e'; ctx.strokeText('딱 맞았어! ×' + combo, W / 2, 140); ctx.fillStyle = '#ffe14f'; ctx.fillText('딱 맞았어! ×' + combo, W / 2, 140); }
  }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  function click(e) {
    const b = e.target.closest('button[data-a]'); if (!b) return; const a = b.dataset.a;
    if (a === 'solo') start(false); else if (a === 'duo') start(true); else if (a === 'retry') start(two); else if (a === 'menu') menu();
    else if (a === 'pause' && state === 'play') { state = 'pause'; stop(); sh.panel('<h2>잠깐 쉬어요</h2><div class="kk-acts"><button class="kk-btn blue" data-a="menu">처음으로</button><button class="kk-btn" data-a="resume">계속하기</button></div>'); }
    else if (a === 'resume') { b.closest('.kk-layer').remove(); state = 'play'; last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  cv.addEventListener('pointerdown', e => { e.preventDefault(); drop(); });
  const key = e => { if (e.code === 'Space' || e.code === 'Enter') { if (state === 'play') { e.preventDefault(); drop(); } } };
  root.addEventListener('click', click); window.addEventListener('keydown', key); menu();
  return { pause() { if (state === 'play') { state = 'pause'; stop(); sh.panel('<h2>잠깐 쉬어요</h2><div class="kk-acts"><button class="kk-btn blue" data-a="menu">처음으로</button><button class="kk-btn" data-a="resume">계속하기</button></div>'); } }, destroy() { stop(); vw.stop(); window.removeEventListener('keydown', key); } };
}
window.ChoiGames = window.ChoiGames || {}; window.ChoiGames.tower = { mount };
})();

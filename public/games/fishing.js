/* 최씨네 게임장 · 꼬마 낚시왕 (뼈대 V1: 그림은 나중에 시트 3장으로 교체) */
(() => {
'use strict';
const K = () => window.KidKit;
/* 그림 시트: bg(배경 1장), kids(2칸: 남자아이·여자아이), fish(4×4칸) — 준비되면 READY=true */
const READY = true, AV = 1, FILES = ['bg', 'kids', 'fish'];
const FISH = [
  { id: 'goldfish', n: '금붕어', e: '🐠', c: '#ff8a3d', spot: ['lake'], r: 1, p: 60 },
  { id: 'crucian', n: '붕어', e: '🐟', c: '#a9b3c4', spot: ['lake'], r: 1, p: 50 },
  { id: 'carp', n: '비단잉어', e: '🐟', c: '#ff7a5c', spot: ['lake'], r: 2, p: 120 },
  { id: 'bluegill', n: '블루길', e: '🐟', c: '#4f8fd8', spot: ['lake'], r: 1, p: 70 },
  { id: 'catfish', n: '메기', e: '🐟', c: '#7d6a55', spot: ['lake'], r: 2, p: 140 },
  { id: 'clown', n: '흰동가리', e: '🐠', c: '#ff7b2e', spot: ['sea'], r: 1, p: 80 },
  { id: 'tang', n: '블루탱', e: '🐠', c: '#2f7cf0', spot: ['sea'], r: 1, p: 90 },
  { id: 'puffer', n: '복어', e: '🐡', c: '#e8c25a', spot: ['sea'], r: 2, p: 150 },
  { id: 'squid', n: '오징어', e: '🦑', c: '#ff9db1', spot: ['sea'], r: 2, p: 160 },
  { id: 'shark', n: '아기 상어', e: '🦈', c: '#7f9bb8', spot: ['sea'], r: 3, p: 300 },
  { id: 'salmon', n: '연어', e: '🐟', c: '#ff8e7a', spot: ['ice'], r: 2, p: 150 },
  { id: 'icefish', n: '얼음 물고기', e: '🐟', c: '#9fe3ff', spot: ['ice'], r: 2, p: 170 },
  { id: 'penguin', n: '펭귄 물고기', e: '🐧', c: '#38405c', spot: ['ice'], r: 2, p: 180 },
  { id: 'rainbow', n: '무지개 전설어', e: '🐠', c: '#c77dff', spot: ['lake', 'sea', 'ice'], r: 3, p: 500 },
  { id: 'king', n: '황금 물고기 왕', e: '👑', c: '#ffcc2e', spot: ['lake', 'sea', 'ice'], r: 3, p: 800 },
  { id: 'boot', n: '낡은 장화', e: '🥾', c: '#8a6a4a', spot: ['lake', 'sea', 'ice'], r: 1, p: 5 }
];
const SPOTS = [
  { id: 'lake', n: '맑은 호수', e: '🏞️', need: 0, sky: ['#7fd0ff', '#d9f3ff'], water: ['#45b6e8', '#1d5f99'], tint: '' },
  { id: 'sea', n: '열대 바다', e: '🏝️', need: 4, sky: ['#5ec8ff', '#c8f2ff'], water: ['#2fa5e8', '#0f4c8f'], tint: 'hue-rotate(-12deg) saturate(1.2)' },
  { id: 'ice', n: '얼음 낚시터', e: '❄️', need: 8, sky: ['#b9dcff', '#f3f9ff'], water: ['#5f8fc8', '#1b2f66'], tint: 'hue-rotate(20deg) saturate(.7) brightness(1.08)' }
];
const W = 1600, H = 900, WL = 360, DOCK_X = 380, ROUND = 90;
const RAR = ['', '흔해요', '귀해요', '전설!'];
function mount(el, api) {
  const kit = K(), sh = kit.shell(el, { bg: '#7fd0ff', menuBg: 'linear-gradient(180deg,#7fd0ff,#c9f0ff 55%,#4cb3e6 56%,#1f6fae)' });
  const root = sh.root, cv = document.createElement('canvas'); root.appendChild(cv);
  const img = kit.images('fishing', FILES, READY, AV);
  root.insertAdjacentHTML('beforeend', '<div class="kk-hud" data-k="hud" hidden><button class="kk-ib" data-a="pause" aria-label="일시정지">Ⅱ</button><span class="kk-chip" data-k="time">⏱ 90</span><span class="sp"></span><span class="kk-chip" data-k="score">⭐ 0</span><span class="kk-chip" data-k="cnt">🐟 0</span></div>' +
    '<button class="kk-btn pink" data-a="reel" data-k="reelBtn" hidden style="position:absolute;right:16px;bottom:16px;z-index:3;min-height:84px;font-size:26px">🎣 당기기</button>' +
    (FILES.includes('fish') ? '' : '<div class="kk-ph">물고기 그림 준비 중</div>'));
  const Q = k => root.querySelector('[data-k="' + k + '"]');
  const vw = kit.fitCanvas(cv, W, H, () => draw()), ctx = vw.ctx;
  const data = () => api.data('fishing');
  let spot = SPOTS[0], driver = 0, state = 'menu', t = 0, left = ROUND, score = 0, catches = [], fish = [], raf = 0, last = 0;
  let hook = { x: 900, y: WL, tx: 900, ty: 600, k: 0 }, biter = null, biteT = 0, tension = .3, prog = 0, holding = false, lowT = 0, surgeT = 1, show = null, particles = [];
  const sfx = (f, d, w, v) => kit.tone(api, f, d, w, v);
  const book = () => data().book || {};
  const kinds = () => Object.keys(book()).filter(k => k !== 'boot').length;
  const kidY = () => img.ok('bg') ? 300 : WL - 22;
  const hand = () => img.ok('kids') ? { x: 250 + 31, y: kidY() - 147 } : { x: 300, y: 236 + kidY() - (WL - 22) };
  const tipPos = () => { const lean = state === 'reel' ? -.25 : state === 'cast' ? .25 : 0, h = hand(); return { x: h.x + 170 * Math.cos(-.75 + lean), y: h.y + 170 * Math.sin(-.75 + lean) }; };

  /* ---------- 메뉴 ---------- */
  function menu() {
    state = 'menu'; stop(); sh.clear(); Q('hud').hidden = true; Q('reelBtn').hidden = true;
    const n = kinds();
    sh.layer('kk-menu', '<h1 class="kk-logo">꼬마 낚시왕</h1><p class="kk-sub">물을 콕 찍어 던지고, 물면 당겨요! 도감 ' + n + '/' + (FISH.length - 1) + '</p>' +
      '<div class="kk-cards">' + SPOTS.map(s => '<button class="kk-card' + (s === spot ? ' on' : '') + '" data-a="spot" data-id="' + s.id + '"' + (n < s.need ? ' disabled' : '') + '><b>' + s.e + '</b>' + s.n + '<small>' + (n < s.need ? '물고기 ' + s.need + '종 모으면 열려요' : '물고기 ' + FISH.filter(f => f.spot.includes(s.id) && f.id !== 'boot' && f.r < 3).length + '종') + '</small></button>').join('') + '</div>' +
      '<div class="kk-row"><button class="kk-btn" data-a="start">🎣 낚시 시작</button><button class="kk-btn blue" data-a="book">📘 물고기 도감</button><button class="kk-btn green" data-a="kid">' + (driver ? '👧 아인' : '👦 인우') + ' 바꾸기</button></div>');
    draw();
  }
  function bookView() {
    const b = book(), url = 'games/assets/fishing/fish.webp?v=' + AV;
    const p = sh.panel('<h2>물고기 도감</h2><p>' + kinds() + ' / ' + (FISH.length - 1) + '종을 찾았어요</p><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">' +
      FISH.map((f, i) => { const got = b[f.id]; return '<div style="border-radius:14px;background:' + (got ? '#fff' : '#dfe7f5') + ';border:3px solid ' + (f.r === 3 && got ? '#ffcf3a' : '#fff') + ';padding:6px 2px;font-size:13px"><div style="height:46px;' + (FILES.includes('fish') && got ? kit.cellStyle(url, 4, 4, i) : 'display:grid;place-items:center;font-size:34px;font-family:system-ui;' + (got ? '' : 'filter:brightness(0) opacity(.25)')) + '">' + (FILES.includes('fish') && got ? '' : f.e) + '</div>' + (got ? f.n + '<br><small style="color:#8a93ad">' + got + '마리</small>' : '???') + '</div>'; }).join('') +
      '</div><div class="kk-acts"><button class="kk-btn blue" data-a="menu">돌아가기</button></div>');
    return p;
  }
  /* ---------- 경기 ---------- */
  function start() {
    if (api.round && !api.round(spot.n)) return;
    sh.clear(); Q('hud').hidden = false; Q('reelBtn').hidden = true;
    state = 'ready'; t = 0; left = ROUND; score = 0; catches = []; fish = []; particles = []; show = null; biter = null;
    for (let i = 0; i < 6; i++) spawn(true);
    hud(); sh.toast('물을 콕 찍으면 그쪽으로 던져요!'); sfx([523, 784], .08, 'triangle', .05);
    last = performance.now(); raf = requestAnimationFrame(frame);
  }
  function pool() { return FISH.filter(f => f.spot.includes(spot.id)); }
  function pickDef() {
    const ps = pool(), w = ps.map(f => f.id === 'boot' ? .7 : f.r === 3 ? .35 : f.r === 2 ? 1.2 : 2.4), sum = w.reduce((a, b) => a + b, 0);
    let r = Math.random() * sum; for (let i = 0; i < ps.length; i++) { r -= w[i]; if (r <= 0) return ps[i]; } return ps[0];
  }
  function spawn(anywhere) {
    const d = pickDef(), dir = Math.random() < .5 ? 1 : -1, deep = d.r === 3 ? .8 : d.r === 2 ? .6 : .35;
    fish.push({ d, dir, x: anywhere ? 520 + Math.random() * 1000 : (dir > 0 ? 330 : 1680), y: WL + 80 + (deep + (Math.random() - .5) * .4) * (H - WL - 140), sp: 60 + Math.random() * 60, ph: Math.random() * 6, sz: d.id === 'boot' ? 70 : 80 + d.r * 18 + Math.random() * 20, cool: 0, want: 0 });
  }
  function cast(x, y) {
    if (state !== 'ready') return;
    hook.tx = Math.max(560, Math.min(1500, x)); hook.ty = Math.max(WL + 70, Math.min(H - 50, y));
    state = 'cast'; t = 0; sfx([380, 620], .1, 'sine', .05);
  }
  function setHook() {
    if (state !== 'bite' || !biter) return;
    state = 'reel'; tension = .45; prog = 0; lowT = 0; surgeT = .6; holding = true; Q('reelBtn').hidden = false;
    sfx([700, 900], .08, 'square', .05); sh.toast('꾹 눌러서 당기고, 빨간색이 되면 손을 떼요!');
  }
  function lose(msg) { if (biter) { biter.cool = 3; biter.dir *= -1; biter.sp = 220; } biter = null; state = 'ready'; Q('reelBtn').hidden = true; holding = false; hook.y = WL; sh.toast(msg); sfx([300, 200], .15, 'sawtooth', .04); }
  function caught() {
    const f = biter, size = Math.round((f.sz / 4) * (0.8 + Math.random() * .5)), pts = Math.round(f.d.p * (size / 25));
    score += pts; catches.push({ id: f.d.id, size, pts });
    fish.splice(fish.indexOf(f), 1); biter = null; state = 'show'; t = 0; Q('reelBtn').hidden = true; holding = false;
    show = { d: f.d, size, pts };
    for (let i = 0; i < 26; i++) particles.push({ x: hook.tx, y: WL, vx: (Math.random() - .5) * 600, vy: -200 - Math.random() * 500, life: 1, c: ['#ffd84a', '#fff', '#7fd8ff', '#ff9ad5'][i % 4] });
    sfx(f.d.r === 3 ? [660, 880, 1100, 1320] : [660, 880, 1100], .14, 'triangle', .06); hud();
  }
  function frame(now) {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (state === 'pause' || state === 'menu' || state === 'end') return;
    t += dt; left -= dt;
    // 물고기 헤엄
    for (const f of fish) {
      if (f === biter) continue;
      f.ph += dt * 3; f.cool = Math.max(0, f.cool - dt);
      const near = state === 'wait' && !f.cool && Math.abs(f.x - hook.x) < 260 && Math.abs(f.y - hook.y) < 110;
      if (near) { f.want += dt; const dx = hook.x - f.x, dy = hook.y - f.y, d = Math.hypot(dx, dy) || 1; f.dir = dx > 0 ? 1 : -1; f.x += dx / d * 70 * dt; f.y += dy / d * 50 * dt; if (d < 26 && f.want > .6 && Math.random() < dt * 2.5) { biter = f; state = 'bite'; biteT = 1.15; sfx([980], .05, 'square', .05); } }
      else { f.want = 0; f.x += f.dir * f.sp * dt; f.y += Math.sin(f.ph) * 10 * dt; f.sp += (75 - f.sp) * dt * .5; }
      if (f.x < 300 && f.dir < 0 || f.x > 1700 && f.dir > 0) f.dead = true;
    }
    fish = fish.filter(f => !f.dead); while (fish.length < 6) spawn(false);
    // 상태
    const tip = tipPos();
    if (state === 'cast') { const k = Math.min(1, t / .5); hook.x = tip.x + (hook.tx - tip.x) * k; hook.y = tip.y + (WL - tip.y) * k - Math.sin(k * Math.PI) * 140; if (k >= 1) { state = 'sink'; t = 0; burst(hook.tx, WL, '#ffffff', 10); sfx([260], .08, 'sine', .04); } }
    else if (state === 'sink') { hook.x = hook.tx; hook.y = Math.min(hook.ty, WL + (hook.ty - WL) * Math.min(1, t / .8)); if (t >= .8) state = 'wait'; }
    else if (state === 'bite') { biteT -= dt; biter.x = hook.x - biter.dir * biter.sz * .35; biter.y = hook.y; if (biteT <= 0) lose('앗, 도망갔어요! "!"가 뜨면 바로 눌러요'); }
    else if (state === 'reel') {
      const r = biter.d.r; surgeT -= dt;
      if (surgeT <= 0) { surgeT = .7 + Math.random() * .9; tension += .12 + r * .07; }
      tension += (holding ? .55 : -.75) * dt; if (holding) prog += dt * (.34 - r * .06) * (tension > .2 ? 1 : .3);
      tension = Math.max(0, tension);
      if (tension >= 1) lose('줄이 끊어졌어요! 빨간색일 땐 손을 떼요');
      else { if (tension < .08) { lowT += dt; if (lowT > 1.4) lose('물고기가 도망갔어요! 계속 당겨요'); } else lowT = 0;
        hook.y = hook.ty + (WL + 20 - hook.ty) * prog; hook.x = hook.tx + Math.sin(t * 7) * 18 * (1 - prog); biter.x = hook.x - biter.dir * biter.sz * .3; biter.y = hook.y + 10; biter.ph += dt * 12;
        if (prog >= 1) caught(); }
    } else if (state === 'show') { if (t > 1.6) { state = 'ready'; show = null; hook.y = WL; } }
    for (const p of particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 1200 * dt; p.life -= dt * 1.2; }
    particles = particles.filter(p => p.life > 0);
    if (left <= 0 && state !== 'reel' && state !== 'bite' && state !== 'show') return end();
    if (left <= -6) return end();
    hud(); draw(); raf = requestAnimationFrame(frame);
  }
  function burst(x, y, c, n) { for (let i = 0; i < n; i++) particles.push({ x, y, vx: (Math.random() - .5) * 300, vy: -100 - Math.random() * 250, life: .7, c }); }
  function hud() { Q('time').textContent = '⏱ ' + Math.max(0, Math.ceil(left)); Q('score').textContent = '⭐ ' + score.toLocaleString('ko-KR'); Q('cnt').textContent = '🐟 ' + catches.length; }
  function end() {
    state = 'end'; stop(); Q('hud').hidden = true; Q('reelBtn').hidden = true;
    const b = Object.assign({}, book()); let fresh = 0; catches.forEach(c => { if (!b[c.id]) fresh++; b[c.id] = (b[c.id] || 0) + 1; });
    const g = data(); api.result('fishing', score, { book: b, completed: (g.completed || 0) + 1, total: (g.total || 0) + catches.length });
    const list = catches.length ? catches.map(c => { const f = FISH.find(x => x.id === c.id); return '<span class="kk-chip" style="margin:3px">' + f.e + ' ' + f.n + ' ' + c.size + 'cm</span>'; }).join('') : '<p>이번엔 못 잡았어요. 다음엔 꼭!</p>';
    sh.panel('<h2>낚시 끝!</h2><div class="kk-big">⭐ ' + score.toLocaleString('ko-KR') + '</div><p>' + catches.length + '마리 잡았어요' + (fresh ? ' · 새 물고기 ' + fresh + '종!' : '') + '</p><div>' + list + '</div><div class="kk-acts"><button class="kk-btn blue" data-a="menu">처음으로</button><button class="kk-btn" data-a="retry">다시 낚시</button></div>');
    sfx([523, 659, 784, 1046], .16, 'triangle', .06);
  }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  function pause() { if (!['ready', 'cast', 'sink', 'wait', 'bite', 'reel', 'show'].includes(state)) return; const prev = state; state = 'pause'; stop(); holding = false; const p = sh.panel('<h2>잠깐 쉬어요</h2><div class="kk-acts"><button class="kk-btn blue" data-a="menu">처음으로</button><button class="kk-btn" data-a="resume">계속하기</button></div>'); p.dataset.prev = prev; }

  /* ---------- 그리기 ---------- */
  function drawKid(x, y) {
    const k = img.get('kids'), lean = state === 'reel' ? -.12 : state === 'cast' ? .1 : state === 'show' ? 0 : 0, hop = state === 'show' ? -Math.abs(Math.sin(t * 9)) * 26 : 0;
    ctx.save(); ctx.translate(x, y + hop); ctx.rotate(lean);
    if (k) kit.cell(ctx, k, 2, 1, driver, 0, -148, 180);
    else {
      const coat = driver ? '#ff8fc4' : '#ffd23f', hat = driver ? '#ffe14f' : '#2f7cf0';
      ctx.fillStyle = '#e04a4a'; kit.rr(ctx, -34, -40, 26, 40, 8); ctx.fill(); kit.rr(ctx, 6, -40, 26, 40, 8); ctx.fill();
      ctx.fillStyle = coat; kit.rr(ctx, -46, -150, 92, 120, 34); ctx.fill(); ctx.strokeStyle = '#1d2b4f'; ctx.lineWidth = 5; ctx.stroke();
      ctx.fillStyle = '#ffd9bf'; ctx.beginPath(); ctx.arc(0, -190, 50, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6b4226'; ctx.beginPath(); ctx.arc(0, -205, 50, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
      ctx.fillStyle = hat; ctx.beginPath(); ctx.ellipse(4, -232, 54, 22, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(10, -236, 60, 12);
      ctx.fillStyle = '#1d2b4f'; ctx.beginPath(); ctx.arc(18, -188, 6, 0, 7); ctx.arc(38, -188, 6, 0, 7); ctx.fill();
      ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(28, -172, 10, .2, Math.PI - .2); ctx.stroke();
      if (driver) { ctx.fillStyle = '#6b4226'; ctx.beginPath(); ctx.arc(-52, -170, 16, 0, 7); ctx.arc(52, -170, 16, 0, 7); ctx.fill(); }
      ctx.fillStyle = coat; ctx.strokeStyle = '#1d2b4f'; ctx.lineWidth = 5; kit.rr(ctx, 10, -125, 80, 26, 13); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
  function drawFish(f) {
    const s = img.get('fish'), i = FISH.indexOf(f.d), wob = Math.sin(f.ph * 2) * .08;
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(wob * f.dir);
    if (s) kit.cell(ctx, s, 4, 4, i, 0, 0, f.sz, f.dir < 0);
    else { ctx.scale(f.dir > 0 ? -1 : 1, 1); ctx.font = f.sz * .8 + 'px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(f.d.e, 0, 0); }
    ctx.restore();
  }
  function draw() {
    if (!ctx) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = spot.water[1]; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore();
    const bg = img.get('bg');
    if (bg) { ctx.save(); ctx.filter = spot.tint || 'none'; ctx.drawImage(bg, 0, 0, W, H); ctx.restore(); }
    else {
      let g = ctx.createLinearGradient(0, 0, 0, WL); g.addColorStop(0, spot.sky[0]); g.addColorStop(1, spot.sky[1]); ctx.fillStyle = g; ctx.fillRect(-400, -200, W + 800, WL + 200);
      ctx.fillStyle = spot.id === 'ice' ? '#e9f4ff' : spot.id === 'sea' ? '#ffe2a6' : '#7cc96a'; ctx.beginPath(); ctx.ellipse(1250, WL, 420, 90, 0, Math.PI, 0); ctx.ellipse(700, WL, 300, 60, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.9)'; [[300, 90], [900, 60], [1350, 120]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 34, 0, 7); ctx.arc(x + 40, y - 12, 42, 0, 7); ctx.arc(x + 85, y, 32, 0, 7); ctx.fill(); });
      g = ctx.createLinearGradient(0, WL, 0, H + 200); g.addColorStop(0, spot.water[0]); g.addColorStop(1, spot.water[1]); ctx.fillStyle = g; ctx.fillRect(-400, WL, W + 800, H - WL + 300);
      ctx.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 9; i++) { ctx.fillRect(((i * 197 + t * 30) % (W + 200)) - 100, WL + 18 + (i % 3) * 14, 80, 4); }
      ctx.fillStyle = spot.id === 'ice' ? '#c7d9f0' : '#e8cf8f'; ctx.beginPath(); ctx.moveTo(-400, H); for (let x = -400; x <= W + 400; x += 80) ctx.lineTo(x, H - 30 - Math.sin(x * .01) * 14); ctx.lineTo(W + 400, H + 300); ctx.lineTo(-400, H + 300); ctx.fill();
      ctx.strokeStyle = '#3fa86a'; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) { const x = 460 + i * 170; ctx.beginPath(); ctx.moveTo(x, H - 30); ctx.quadraticCurveTo(x + Math.sin(t * 1.4 + i) * 22, H - 110, x + 6, H - 170 - (i % 3) * 30); ctx.stroke(); }
      // 선착장 (얼음 낚시터는 얼음판)
      if (spot.id === 'ice') { ctx.fillStyle = '#eef7ff'; ctx.strokeStyle = '#9cc3e8'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-400, WL - 20); ctx.lineTo(DOCK_X + 40, WL - 20); ctx.lineTo(DOCK_X + 70, WL + 30); ctx.lineTo(-400, WL + 30); ctx.fill(); ctx.stroke(); }
      else { ctx.fillStyle = '#7a4f2c'; for (const x of [60, 200, 340]) ctx.fillRect(x, WL - 20, 26, 330); ctx.fillStyle = '#b07842'; ctx.strokeStyle = '#5c3a1e'; ctx.lineWidth = 5; kit.rr(ctx, -400, WL - 26, DOCK_X + 400, 34, 8); ctx.fill(); ctx.stroke(); }
    }
    for (const f of fish) drawFish(f);
    // 낚싯대와 줄
    const play = !['menu'].includes(state), tip = tipPos();
    drawKid(250, kidY()); const hd = hand();
    if (play) {
      ctx.strokeStyle = '#2f5fd0'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hd.x, hd.y);
      if (state === 'reel') ctx.quadraticCurveTo(tip.x - 10, tip.y - 40, tip.x + 20, tip.y + 30 * tension); else ctx.lineTo(tip.x, tip.y); ctx.stroke();
      ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(hd.x, hd.y, 12, 0, 7); ctx.fill();
      const tipE = state === 'reel' ? { x: tip.x + 20, y: tip.y + 30 * tension } : tip;
      if (['cast', 'sink', 'wait', 'bite', 'reel'].includes(state)) {
        const bob = { x: state === 'cast' ? hook.x : hook.tx, y: state === 'cast' ? hook.y : WL + (state === 'bite' ? 10 + Math.sin(t * 30) * 6 : Math.sin(t * 3) * 3) };
        ctx.strokeStyle = state === 'reel' && tension > .8 ? '#ff4d4d' : 'rgba(255,255,255,.9)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(tipE.x, tipE.y); ctx.quadraticCurveTo((tipE.x + bob.x) / 2, Math.max(tipE.y, bob.y) - (state === 'reel' ? 0 : 40), bob.x, bob.y); if (state !== 'cast') ctx.lineTo(hook.x, hook.y); ctx.stroke();
        if (state !== 'cast') { ctx.strokeStyle = '#c9d2e3'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(hook.x, hook.y + 8, 9, 0, Math.PI); ctx.stroke(); ctx.fillStyle = '#ff8fb0'; ctx.beginPath(); ctx.arc(hook.x - 9, hook.y + 6, 6, 0, 7); ctx.fill(); }
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(bob.x, bob.y + 6, 15, 0, Math.PI); ctx.fill(); ctx.fillStyle = '#ff3b4a'; ctx.beginPath(); ctx.arc(bob.x, bob.y + 6, 15, Math.PI, 0); ctx.fill(); ctx.fillRect(bob.x - 2, bob.y - 26, 4, 18);
        if (state === 'bite') { ctx.font = 'bold 90px Jua,sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 12; ctx.strokeStyle = '#fff'; ctx.strokeText('!', bob.x, bob.y - 50); ctx.fillStyle = '#ff3b4a'; ctx.fillText('!', bob.x, bob.y - 50); }
      }
      if (biter && (state === 'bite' || state === 'reel')) drawFish(biter);
      if (state === 'reel') { const gx = 600, gy = 40, gw = 400, gh = 34; ctx.fillStyle = 'rgba(20,35,80,.55)'; kit.rr(ctx, gx - 8, gy - 8, gw + 16, gh + 54, 20); ctx.fill();
        const gr = ctx.createLinearGradient(gx, 0, gx + gw, 0); gr.addColorStop(0, '#7be07a'); gr.addColorStop(.7, '#ffd84a'); gr.addColorStop(.9, '#ff4d4d'); ctx.fillStyle = gr; kit.rr(ctx, gx, gy, gw, gh, 17); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(gx + gw * Math.min(1, tension), gy + gh / 2, 20, 0, 7); ctx.fill(); ctx.strokeStyle = '#1d2b4f'; ctx.lineWidth = 4; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.35)'; kit.rr(ctx, gx, gy + gh + 10, gw, 14, 7); ctx.fill(); ctx.fillStyle = '#7fd8ff'; kit.rr(ctx, gx, gy + gh + 10, gw * prog, 14, 7); ctx.fill(); }
    }
    for (const p of particles) { ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    if (show) { const k = Math.min(1, t / .25); ctx.save(); ctx.translate(800, 330); ctx.scale(k, k); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#ffcf3a'; ctx.lineWidth = 10; kit.rr(ctx, -230, -150, 460, 290, 40); ctx.fill(); ctx.stroke();
      drawFish({ d: show.d, x: 0, y: -40, dir: 1, ph: t * 3, sz: 190 }); ctx.fillStyle = '#23407e'; ctx.font = '44px Jua,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(show.d.n + '!', 0, 75); ctx.font = '28px Jua,sans-serif'; ctx.fillStyle = '#e8871a'; ctx.fillText(show.size + 'cm · +' + show.pts + '점 · ' + RAR[show.d.r], 0, 118); ctx.restore(); }
  }

  /* ---------- 입력 ---------- */
  function onDown(e) {
    const p = vw.toWorld(e.clientX, e.clientY);
    if (state === 'ready' && p.y > WL + 20 && p.x > DOCK_X) cast(p.x, p.y);
    else if (state === 'bite') setHook();
    else if (state === 'reel') holding = true;
  }
  function onUp() { if (state === 'reel') holding = false; }
  function key(e) { if (e.code !== 'Space') return; e.preventDefault(); if (e.type === 'keydown') { if (state === 'ready') cast(700 + Math.random() * 600, 500 + Math.random() * 300); else if (state === 'bite') setHook(); else if (state === 'reel') holding = true; } else onUp(); }
  function click(e) {
    const b = e.target.closest('button[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a;
    if (a === 'start' || a === 'retry') start();
    else if (a === 'spot') { spot = SPOTS.find(s => s.id === b.dataset.id) || spot; sfx([600], .05, 'sine', .04); menu(); }
    else if (a === 'kid') { driver = driver ? 0 : 1; menu(); }
    else if (a === 'book') bookView();
    else if (a === 'menu') menu();
    else if (a === 'pause') pause();
    else if (a === 'resume') { const pl = b.closest('.kk-layer'); state = pl.dataset.prev || 'ready'; pl.remove(); last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  const rb = Q('reelBtn');
  rb.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (state === 'bite') setHook(); else holding = true; });
  rb.addEventListener('pointerup', onUp); rb.addEventListener('pointercancel', onUp); rb.addEventListener('pointerleave', onUp);
  cv.addEventListener('pointerdown', onDown); window.addEventListener('pointerup', onUp);
  root.addEventListener('click', click); window.addEventListener('keydown', key); window.addEventListener('keyup', key);
  menu();
  return { pause, destroy() { stop(); vw.stop(); window.removeEventListener('pointerup', onUp); window.removeEventListener('keydown', key); window.removeEventListener('keyup', key); } };
}
window.ChoiGames = window.ChoiGames || {}; window.ChoiGames.fishing = { mount };
})();

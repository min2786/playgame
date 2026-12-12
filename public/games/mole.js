/* 최씨네 게임장 · 두더지잡기 */
(() => {
const CSS = `
.ml{position:absolute;inset:0;overflow:hidden;background:#8fd4ff;font-family:Jua,sans-serif;color:#fff;user-select:none;-webkit-user-select:none}
.ml canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}
.ml .hud{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;gap:8px;padding:10px 12px;pointer-events:none;z-index:2}
.ml .hud[hidden]{display:none}
.ml .pill{background:rgba(24,60,30,.72);border-radius:999px;padding:4px 14px;font-size:18px;white-space:nowrap;font-variant-numeric:tabular-nums}
.ml .pill.opp{background:rgba(120,30,60,.75)}
.ml .time{flex:1;height:14px;border-radius:999px;background:rgba(24,60,30,.55);overflow:hidden;border:2px solid rgba(255,255,255,.75)}
.ml .time i{display:block;height:100%;width:100%;background:linear-gradient(#ffe46b,#ffb020);transform-origin:left;transition:background .3s}
.ml .time.low i{background:linear-gradient(#ff8a7a,#ff4a3a)}
.ml .pbtn{pointer-events:auto;border:0;border-radius:12px;background:rgba(24,60,30,.72);color:#fff;width:44px;height:44px;display:grid;place-items:center;cursor:pointer}
.ml .pbtn svg{width:20px;height:20px}
.ml .big{position:absolute;left:0;right:0;top:30%;text-align:center;font-size:clamp(38px,10vw,64px);text-shadow:0 4px 0 rgba(20,60,30,.5);pointer-events:none;z-index:2;line-height:1.1}
.ml .big small{display:block;font-size:clamp(17px,4.5vw,24px)}
.ml .menu{position:absolute;inset:0;z-index:3;display:grid;place-items:center;padding:16px;overflow-y:auto;background:rgba(20,60,30,.35)}
.ml .menu[hidden]{display:none}
.ml .card{background:#fff;color:#2a1c10;border-radius:24px;padding:20px 18px;max-width:420px;width:100%;text-align:center;box-shadow:0 10px 0 rgba(20,60,30,.35)}
.ml .card h3{margin:4px 0 4px;font-weight:400;font-size:clamp(30px,8vw,42px);line-height:1.05}
.ml .card p{margin:0 0 14px;font-size:16px;line-height:1.5;color:#4a3a2a}
.ml .card svg.hero{width:150px;height:110px;display:block;margin:0 auto}
.ml .lv{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin:0 0 14px}
.ml .lv button{border:0;border-radius:14px;min-height:58px;font:inherit;font-size:21px;line-height:1;background:#3dbb5c;color:#fff;box-shadow:0 4px 0 #23843c;cursor:pointer;display:grid;place-items:center;gap:2px;padding:6px 0}
.ml .lv button small{font-size:11px;color:#ffe46b;letter-spacing:1px}
.ml .lv button:disabled{background:#cfd6cf;box-shadow:0 4px 0 #a9b2a9;color:#fff;cursor:default}
.ml .lv button.cur{outline:4px solid #ffb020;outline-offset:2px}
.ml .stars{display:flex;justify-content:center;gap:6px;margin:4px 0 8px}
.ml .stars svg{width:48px;height:48px}
.ml .acts{display:grid;gap:10px}
.ml .go{border:0;border-radius:16px;min-height:54px;font:inherit;font-size:21px;background:#3dbb5c;color:#fff;box-shadow:0 5px 0 #23843c;cursor:pointer}
.ml .ghost{border:0;border-radius:16px;min-height:48px;font:inherit;font-size:18px;background:#EEF1FF;color:#1d2a7a;box-shadow:0 4px 0 #c3cbf2;cursor:pointer}
.ml .go:active,.ml .ghost:active,.ml .lv button:active{transform:translateY(3px)}
.ml .legend{display:flex;justify-content:center;gap:14px;margin:0 0 14px;font-size:14px;color:#4a3a2a;flex-wrap:wrap}
.ml .legend span{display:flex;align-items:center;gap:4px}
.ml .legend i{display:inline-block;width:14px;height:14px;border-radius:50%}
`;
const GW = 360, GH = 640;
const PTS = { mole: 100, helmet: 150, gold: 300, bunny: -150 };
const starSvg = on => `<svg viewBox="0 0 40 40" aria-hidden="true"><polygon points="20,3 25,15 38,15 27.5,23 31.5,36 20,28 8.5,36 12.5,23 2,15 15,15" fill="${on ? '#ffd23f' : 'none'}" stroke="${on ? '#f59e0b' : '#c9c3d8'}" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
const HERO = `<svg class="hero" viewBox="0 0 150 110" aria-hidden="true"><ellipse cx="75" cy="92" rx="56" ry="15" fill="#4a2c18"/><path d="M45 92 V52 a30 30 0 0 1 60 0 V92Z" fill="#8a5a3c"/><ellipse cx="75" cy="74" rx="18" ry="20" fill="#c99a72"/><circle cx="64" cy="50" r="5" fill="#2a1a10"/><circle cx="86" cy="50" r="5" fill="#2a1a10"/><circle cx="65.5" cy="48.5" r="1.6" fill="#fff"/><circle cx="87.5" cy="48.5" r="1.6" fill="#fff"/><ellipse cx="75" cy="62" rx="8" ry="6" fill="#ff8fa3"/><rect x="71" y="67" width="4" height="6" rx="1" fill="#fff"/><rect x="75.5" y="67" width="4" height="6" rx="1" fill="#fff"/><path d="M19 96 Q75 80 131 96 Q75 110 19 96Z" fill="#7a4a26"/><g transform="rotate(-30 120 30)"><rect x="116" y="26" width="8" height="52" rx="3" fill="#b07a4a"/><rect x="100" y="12" width="40" height="22" rx="8" fill="#ef4135"/><rect x="116" y="12" width="8" height="22" fill="#fff" opacity=".85"/></g></svg>`;

/* 단계 설정 */
function cfg(L) {
  return {
    dur: 30,
    every: Math.max(.42, 1.12 - L * .07),
    up: Math.max(.62, 1.5 - L * .09),
    burst: L >= 3 ? .18 + L * .02 : 0,
    bunny: L >= 2 ? .08 + L * .012 : 0,
    helmet: L >= 4 ? .16 : 0,
    gold: .06,
    rows: L >= 6 ? 4 : 3
  };
}
function holesFor(rows) {
  const ys = rows === 4 ? [262, 360, 462, 570] : [290, 410, 540], ss = rows === 4 ? [.72, .81, .9, 1] : [.8, .9, 1];
  const H = [];
  ys.forEach((y, r) => [-1, 0, 1].forEach(c => H.push({ x: 180 + c * 112 * (0.86 + ss[r] * .14), y, s: ss[r], row: r })));
  return H;
}
/* 미리 정해 둔 두더지 시간표 (대전에서는 같은 씨앗이라 두 사람이 같은 두더지를 봐요) */
function schedule(c, seed, holes) {
  let sd = seed % 2147483646 + 1; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const busy = holes.map(() => 0), out = []; let t = 1.2;
  while (t < c.dur - .6) {
    const n = rnd() < c.burst ? 2 : 1;
    for (let k = 0; k < n; k++) {
      const free = holes.map((h, i) => i).filter(i => busy[i] < t);
      if (!free.length) break;
      const i = free[Math.floor(rnd() * free.length)], r = rnd();
      const type = r < c.bunny ? 'bunny' : r < c.bunny + c.helmet ? 'helmet' : r < c.bunny + c.helmet + c.gold ? 'gold' : 'mole';
      const up = c.up * (type === 'gold' ? .75 : 1) * (.85 + rnd() * .3);
      out.push({ t, hole: i, type, up, hp: type === 'helmet' ? 2 : 1 });
      busy[i] = t + up + .5;
    }
    t += c.every * (.7 + rnd() * .6);
  }
  return out;
}

function mount(el, api, vs) {
  if (!document.getElementById('ml-css')) { const s = document.createElement('style'); s.id = 'ml-css'; s.textContent = CSS; document.head.appendChild(s); }
  el.innerHTML = `<div class="ml"><canvas></canvas>
    <div class="hud" data-k="hud" hidden><span class="pill" data-k="lvl"></span><span class="time" data-k="time"><i data-k="tbar"></i></span><span class="pill opp" data-k="opp" hidden></span><span class="pill" data-k="score">0</span><button class="pbtn" data-a="pause" aria-label="잠깐 멈춤"><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="3" width="4" height="14" rx="1.5" fill="currentColor"/><rect x="12" y="3" width="4" height="14" rx="1.5" fill="currentColor"/></svg></button></div>
    <div class="big" data-k="big"></div>
    <div class="menu" data-k="menu"><div class="card" data-k="card"></div></div></div>`;
  const root = el.firstElementChild, q = s => root.querySelector(s), K = k => q(`[data-k="${k}"]`);
  const cv = q('canvas'), ctx = cv.getContext('2d'), sfx = api.sfx;
  let W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1), sc = 1, ox = 0, oy = 0, bgc = null;

  /* ---------- 배경 (한 번 그려 두기) ---------- */
  function paintBg() {
    bgc = document.createElement('canvas'); bgc.width = Math.ceil(W * dpr); bgc.height = Math.ceil(H * dpr);
    const c = bgc.getContext('2d'); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.setTransform(sc * dpr, 0, 0, sc * dpr, ox * dpr, oy * dpr);
    const L = -ox / sc, T = -oy / sc, Rr = (W - ox) / sc, B = (H - oy) / sc;
    let g = c.createLinearGradient(0, T, 0, 200); g.addColorStop(0, '#5ec4ff'); g.addColorStop(1, '#c9efff'); c.fillStyle = g; c.fillRect(L, T, Rr - L, 220 - T);
    c.fillStyle = 'rgba(255,240,170,.9)'; c.beginPath(); c.arc(300, 92, 26, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,240,170,.3)'; c.beginPath(); c.arc(300, 92, 40, 0, 7); c.fill();
    const cloud = (x, y, k) => { c.fillStyle = '#fff'; [[0, 0, 18], [18, -8, 22], [40, 0, 18], [20, 6, 18]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(x + dx * k, y + dy * k, r * k, 0, 7); c.fill(); }); };
    cloud(40, 120, 1); cloud(170, 80, .8); cloud(L + 10, 70, .9); cloud(Rr - 60, 150, .7);
    c.fillStyle = '#7fcf6a'; c.beginPath(); c.moveTo(L, 210); c.quadraticCurveTo(60, 150, 160, 196); c.quadraticCurveTo(260, 150, Rr, 196); c.lineTo(Rr, 260); c.lineTo(L, 260); c.fill();
    c.fillStyle = '#5bb84f'; c.beginPath(); c.moveTo(L, 228); c.quadraticCurveTo(120, 182, 220, 222); c.quadraticCurveTo(300, 196, Rr, 214); c.lineTo(Rr, 260); c.lineTo(L, 260); c.fill();
    g = c.createLinearGradient(0, 220, 0, B); g.addColorStop(0, '#66c455'); g.addColorStop(1, '#3f9e3c'); c.fillStyle = g; c.fillRect(L, 222, Rr - L, B - 222);
    c.fillStyle = 'rgba(255,255,255,.07)';
    for (let i = -6; i < 12; i++) { c.beginPath(); c.moveTo(i * 60, 222); c.lineTo(i * 60 + 30, 222); c.lineTo(i * 110 + 40, B); c.lineTo(i * 110 - 15, B); c.fill(); }
    // 울타리
    c.fillStyle = '#f5e2c0'; c.strokeStyle = '#d9bf93'; c.lineWidth = 2;
    for (let x = Math.floor(L / 26) * 26; x < Rr; x += 26) { c.beginPath(); c.moveTo(x, 236); c.lineTo(x + 7, 226); c.lineTo(x + 14, 236); c.lineTo(x + 14, 262); c.lineTo(x, 262); c.closePath(); c.fill(); c.stroke(); }
    c.fillRect(L, 240, Rr - L, 5); c.fillRect(L, 252, Rr - L, 5);
    // 꽃과 풀
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 70; i++) {
      const x = L + rnd() * (Rr - L), y = 270 + rnd() * (B - 270);
      if (rnd() < .55) { c.strokeStyle = 'rgba(30,100,30,.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3, y - 8); c.moveTo(x, y); c.lineTo(x + 3, y - 9); c.stroke(); }
      else { const col = ['#fff', '#ffd23f', '#ff8fb5', '#b9a6ff'][Math.floor(rnd() * 4)]; c.fillStyle = col; for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28; c.beginPath(); c.arc(x + Math.cos(a) * 3.4, y + Math.sin(a) * 3.4, 2.6, 0, 7); c.fill(); } c.fillStyle = '#ffb020'; c.beginPath(); c.arc(x, y, 2, 0, 7); c.fill(); }
    }
  }
  function size() {
    const r = root.getBoundingClientRect(); W = r.width; H = r.height;
    cv.width = Math.ceil(W * dpr); cv.height = Math.ceil(H * dpr);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    sc = Math.min(W / GW, H / GH); ox = (W - GW * sc) / 2; oy = (H - GH * sc) / 2;
    if (W && H) paintBg();
  }

  /* ---------- 상태 ---------- */
  const data = () => api.data('mole');
  let unlocked = Math.min(10, Math.max(1, data().lvl || 1));
  let state = 'menu', L = 1, C = cfg(1), holes = holesFor(3), plan = [], live = [], t = 0, last = 0, raf = 0;
  let score = 0, combo = 0, best = 0, hits = 0, missed = 0, bunnies = 0, potential = 1, pi = 0;
  let hammers = [], pops = [], parts = [], shake = 0;

  function hud() {
    K('score').textContent = score.toLocaleString('ko-KR');
    K('lvl').textContent = vs ? (vs.multi ? '다같이' : '대전') : `${L}단계`;
    const left = Math.max(0, C.dur - t);
    K('tbar').style.transform = `scaleX(${left / C.dur})`; K('time').classList.toggle('low', left < 6);
  }
  let bannerT = 0;
  function banner(a, b, ms = 1300) { const e = K('big'); e.innerHTML = `${a}${b ? `<small>${b}</small>` : ''}`; clearTimeout(bannerT); bannerT = setTimeout(() => e.innerHTML = '', ms); }

  function menu() {
    state = 'menu'; K('hud').hidden = true; unlocked = Math.min(10, Math.max(1, data().lvl || 1));
    const st = data().st || [];
    K('card').innerHTML = `${HERO}<h3>두더지잡기</h3><p>구멍에서 쏙 나오는 두더지를 콩! 때려요.<br>토끼는 때리면 안 돼요!</p>
      <div class="legend"><span><i style="background:#8a5a3c"></i>두더지 100</span><span><i style="background:#ffc61a"></i>헬멧 두 번</span><span><i style="background:#ffd700;box-shadow:0 0 6px #ffb020"></i>황금 300</span><span><i style="background:#fff;border:2px solid #f2a7c0"></i>토끼 금지</span></div>
      <div class="lv">${Array.from({ length: 10 }, (_, i) => `<button data-l="${i + 1}" ${i + 1 > unlocked ? 'disabled' : ''} class="${i + 1 === unlocked ? 'cur' : ''}" aria-label="${i + 1}단계${i + 1 > unlocked ? ' 잠김' : ''}">${i + 1}<small>${'★'.repeat(st[i] || 0)}</small></button>`).join('')}</div>
      <div class="acts"><button class="go" data-l="${unlocked}">${unlocked}단계 시작!</button></div>`;
    K('menu').hidden = false; q('.go').focus();
  }
  K('card').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.l) return startLevel(+b.dataset.l);
    const a = b.dataset.a;
    if (a === 'retry') startLevel(L);
    else if (a === 'next') startLevel(L + 1);
    else if (a === 'menu') menu();
    else if (a === 'resume') { K('menu').hidden = true; state = 'play'; last = 0; }
    else if (a === 'quit') api.exit();
  });
  function startLevel(l, seed) {
    if (api.round && !api.round(l + '단계')) return; 
    L = l; C = vs ? (vs.multi ? Object.assign(cfg([3, 5, 7, 9][vs.dif ?? 1]), { dur: 45 }) : Object.assign(cfg(5), { dur: 45, rows: 3 })) : cfg(L);
    holes = holesFor(C.rows);
    plan = schedule(C, seed || (L * 7919 + Math.floor(Math.random() * 1e6)), holes);
    potential = plan.reduce((a, m) => a + Math.max(0, PTS[m.type]), 0) || 1;
    live = []; hammers = []; pops = []; parts = []; pi = 0; t = -1.6;
    score = 0; combo = 0; best = 0; hits = 0; missed = 0; bunnies = 0;
    K('menu').hidden = true; K('hud').hidden = false; state = 'play'; last = 0; hud();
    banner(vs ? '대전 시작!' : `${L}단계`, vs ? '45초 동안 많이 잡기' : C.rows === 4 ? '구멍이 12개로 늘었어요!' : '준비… 시작!', 1500);
    sfx.tone([523, 659, 784], .08, 'triangle', .1);
  }

  /* ---------- 때리기 ---------- */
  function rise(m) {
    const a = t - m.t;
    if (a < 0) return 0;
    if (m.hitAt != null) { const b = t - m.hitAt; return b < .28 ? 1 : Math.max(0, 1 - (b - .28) / .18); }
    if (a < .16) return a / .16;
    if (a < m.up) return 1;
    return Math.max(0, 1 - (a - m.up) / .18);
  }
  function whack(px, py) {
    if (state !== 'play' || t < 0) return;
    const x = (px - ox) / sc, y = (py - oy) / sc;
    hammers.push({ x, y, t0: t });
    // 앞줄(아래쪽)부터 확인
    const cands = live.filter(m => m.hitAt == null || m.hp > 0).map(m => ({ m, h: holes[m.hole], r: rise(m) })).filter(o => o.r > .25)
      .filter(o => Math.abs(x - o.h.x) < 46 * o.h.s && y < o.h.y + 16 * o.h.s && y > o.h.y - (40 + 76 * o.r) * o.h.s)
      .sort((a, b) => b.h.row - a.h.row);
    if (!cands.length) { if (combo >= 3) pops.push({ x, y: y - 30, t0: t, txt: '헛방! 콤보 끝', col: '#d8ffd0' }); combo = 0; sfx.tone([180], .05, 'triangle', .05); dust(x, y, 4); return; }
    const { m, h } = cands[0];
    if (m.hitAt != null) return;
    if (m.type === 'helmet' && m.hp > 1) { m.hp--; m.ding = t; sfx.tone([1400, 1100], .05, 'square', .07); pops.push({ x: h.x, y: h.y - 90 * h.s, t0: t, txt: '띵! 한 번 더', col: '#ffe46b' }); return; }
    m.hitAt = t; m.hp = 0;
    if (m.type === 'bunny') {
      combo = 0; bunnies++; score = Math.max(0, score - 150);
      pops.push({ x: h.x, y: h.y - 90 * h.s, t0: t, txt: '토끼는 안 돼요! -150', col: '#ff6b8a' });
      sfx.tone([440, 330], .12, 'sawtooth', .06); shake = t;
    } else {
      combo++; best = Math.max(best, combo); hits++;
      const mul = combo >= 10 ? 3 : combo >= 5 ? 2 : 1, pts = PTS[m.type] * mul;
      score += pts;
      pops.push({ x: h.x, y: h.y - 95 * h.s, t0: t, txt: `+${pts}${mul > 1 ? ` 콤보 ×${mul}` : ''}`, col: m.type === 'gold' ? '#ffd700' : '#fff' });
      if (combo === 5 || combo === 10) banner(`${combo} 콤보!`, `점수 ×${mul}`, 800);
      sfx.tone(m.type === 'gold' ? [880, 1175, 1568] : [660, 990], .06, 'square', .08); sfx.noise(.08, .14, 1600);
      for (let i = 0; i < (m.type === 'gold' ? 16 : 8); i++) { const a = Math.random() * 6.28, v = 60 + Math.random() * 90; parts.push({ x: h.x, y: h.y - 50 * h.s, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t0: t, life: .6, col: m.type === 'gold' ? '#ffd700' : ['#fff', '#ffe46b', '#ffb020'][i % 3], star: true }); }
    }
    if (vs && !vs.bot) vs.send({ e: 's', v: score });
    hud();
  }
  function dust(x, y, n) { for (let i = 0; i < n; i++) { const a = Math.PI + Math.random() * Math.PI, v = 30 + Math.random() * 40; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t0: t, life: .4, col: 'rgba(120,80,40,.6)' }); } }
  cv.addEventListener('pointerdown', e => { if (state !== 'play') return; e.preventDefault(); const r = cv.getBoundingClientRect(); whack(e.clientX - r.left, e.clientY - r.top); });
  const key = e => {
    if (e.key === 'Escape' || e.key === 'p') { pause(); return; }
    const k = '789456123'.indexOf(e.key); if (k < 0 || state !== 'play' || C.rows !== 3) return;
    const h = holes[k]; whack(ox + h.x * sc, oy + (h.y - 40 * h.s) * sc);
  };
  window.addEventListener('keydown', key);
  function pause() {
    if (state !== 'play' || vs) return; state = 'pause';
    K('card').innerHTML = `<h3>잠깐 멈춤</h3><p>${L}단계 · ${score.toLocaleString('ko-KR')}점</p><div class="acts"><button class="go" data-a="resume">계속하기</button><button class="ghost" data-a="menu">단계 고르기</button><button class="ghost" data-a="quit">그만하기</button></div>`;
    K('menu').hidden = false;
  }
  q('[data-a=pause]').addEventListener('click', pause);
  const onVis = () => { if (document.hidden) pause(); };
  document.addEventListener('visibilitychange', onVis);

  /* ---------- 끝 ---------- */
  function finish() {
    state = 'over';
    if (vs) return vsFinish();
    const ratio = score / potential, stars = ratio >= .85 ? 3 : ratio >= .6 ? 2 : ratio >= .35 ? 1 : 0;
    const st = (data().st || []).slice(); st[L - 1] = Math.max(st[L - 1] || 0, stars);
    if (stars > 0 && L >= unlocked && L < 10) unlocked = L + 1;
    const prev = data().best || 0;
    const top = score > 0 ? api.result('mole', score, { lvl: Math.max(data().lvl || 1, unlocked), st }) : prev;
    api.save('mole', { lvl: Math.max(data().lvl || 1, unlocked), st });
    sfx.tone(stars ? [523, 659, 784, 1046] : [392, 330, 262], .12, 'triangle', .1);
    K('hud').hidden = true;
    K('card').innerHTML = `<h3>${stars ? (L >= 10 ? '두더지 대장 등극!' : `${L}단계 성공!`) : '조금만 더!'}</h3>
      <div class="stars">${[1, 2, 3].map(i => starSvg(i <= stars)).join('')}</div>
      <p>${score.toLocaleString('ko-KR')}점 · ${hits}마리 잡았어요 · 최고 콤보 ${best}${bunnies ? `<br>토끼를 ${bunnies}번 때렸어요` : ''}${score > prev && score > 0 ? '<br>새 최고점!' : `<br>최고점 ${top.toLocaleString('ko-KR')}`}</p>
      <div class="acts">${stars && L < 10 ? '<button class="go" data-a="next">다음 단계</button>' : ''}<button class="${stars && L < 10 ? 'ghost' : 'go'}" data-a="retry">다시 하기</button><button class="ghost" data-a="menu">단계 고르기</button><button class="ghost" data-a="quit">그만하기</button></div>`;
    K('menu').hidden = false; q('.card button').focus();
  }

  /* ---------- 진행 ---------- */
  function update(dt) {
    t += dt;
    while (pi < plan.length && plan[pi].t <= t) { live.push(Object.assign({}, plan[pi], { id: pi })); pi++; }
    for (const m of live) {
      if (m.gone) continue;
      if (m.hitAt == null && t - m.t > m.up + .2) {
        m.gone = true;
        if (m.type !== 'bunny') { missed++; if (combo >= 3) pops.push({ x: holes[m.hole].x, y: holes[m.hole].y - 40, t0: t, txt: '놓쳤어요', col: '#d8ffd0' }); combo = 0; }
        if (vs && vs.bot) botLook(m, true);
      } else if (m.hitAt != null && t - m.hitAt > .5) m.gone = true;
      if (vs && vs.bot) botLook(m);
    }
    live = live.filter(m => !m.gone);
    hammers = hammers.filter(h => t - h.t0 < .3);
    pops = pops.filter(p => t - p.t0 < .9);
    parts = parts.filter(p => t - p.t0 < p.life);
    if (t >= C.dur && !live.length) finish();
    else if (t >= C.dur + 1) finish();
    hud();
    if (vs) vsTick();
  }

  /* ---------- 그리기 ---------- */
  function drawMole(c, m, h, r) {
    const s = h.s, hit = m.hitAt != null && m.type !== 'bunny', dizzy = m.hitAt != null;
    const lift = (r * 86 - 10) * s, squash = hit ? 1 - Math.min(.12, (t - m.hitAt) * .8) : 1;
    c.save(); c.translate(h.x, h.y - lift); c.scale(s * 1.15, s * 1.15 * squash);
    const bunny = m.type === 'bunny', gold = m.type === 'gold';
    if (bunny) {
      // 토끼: 긴 귀, 하얀 털
      [-1, 1].forEach(d => { c.save(); c.translate(d * 12, -52); c.rotate(d * .18); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -26, 9, 28, 0, 0, 7); c.fill(); c.fillStyle = '#ffc2d4'; c.beginPath(); c.ellipse(0, -24, 4.5, 20, 0, 0, 7); c.fill(); c.restore(); });
    }
    let body = bunny ? '#ffffff' : '#8a5a3c', belly = bunny ? '#ffeef4' : '#c99a72';
    if (gold) { const g = c.createLinearGradient(-30, -70, 30, 20); g.addColorStop(0, '#fff2a0'); g.addColorStop(.5, '#ffd700'); g.addColorStop(1, '#e0a000'); body = g; belly = '#fff0a8'; }
    c.fillStyle = body; c.beginPath(); c.moveTo(-32, 30); c.lineTo(-32, -32); c.arc(0, -32, 32, Math.PI, 0); c.lineTo(32, 30); c.closePath(); c.fill();
    if (bunny) { c.strokeStyle = '#f2c3d2'; c.lineWidth = 2; c.stroke(); }
    c.fillStyle = belly; c.beginPath(); c.ellipse(0, -6, 19, 26, 0, 0, 7); c.fill();
    // 눈
    if (hit) { c.strokeStyle = '#2a1a10'; c.lineWidth = 3; c.lineCap = 'round'; [-12, 12].forEach(x => { c.beginPath(); c.moveTo(x - 5, -45); c.lineTo(x + 5, -37); c.moveTo(x + 5, -45); c.lineTo(x - 5, -37); c.stroke(); }); }
    else { [-12, 12].forEach(x => { c.fillStyle = '#2a1a10'; c.beginPath(); c.arc(x, -41, 5.5, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 1.8, -43, 1.8, 0, 7); c.fill(); }); }
    c.fillStyle = bunny ? 'rgba(255,130,160,.45)' : 'rgba(255,120,120,.35)'; [-22, 22].forEach(x => { c.beginPath(); c.ellipse(x, -28, 6, 4, 0, 0, 7); c.fill(); });
    c.fillStyle = '#ff8fa3'; c.beginPath(); c.ellipse(0, -30, bunny ? 5 : 8.5, bunny ? 4 : 6.5, 0, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.fillRect(-4.5, -24, 4, 6); c.fillRect(.5, -24, 4, 6);
    c.strokeStyle = bunny ? 'rgba(180,140,150,.8)' : 'rgba(60,30,15,.6)'; c.lineWidth = 1.4;
    [-1, 1].forEach(d => { c.beginPath(); c.moveTo(d * 10, -30); c.lineTo(d * 28, -34); c.moveTo(d * 10, -27); c.lineTo(d * 28, -26); c.stroke(); });
    if (m.type === 'helmet') {
      const dinged = m.ding && t - m.ding < .15;
      c.fillStyle = dinged ? '#fff6b0' : '#ffc61a'; c.beginPath(); c.arc(0, -52, 30, Math.PI, 0); c.fill();
      c.fillRect(-38, -54, 76, 7); c.fillStyle = '#e09a00'; c.fillRect(-4, -82, 8, 28);
      if (m.hp < 2) { c.strokeStyle = '#7a5200'; c.lineWidth = 2; c.beginPath(); c.moveTo(-10, -76); c.lineTo(-2, -64); c.lineTo(-12, -58); c.stroke(); }
    }
    if (gold) { c.fillStyle = '#fff'; const k = (t * 3) % 1; c.globalAlpha = 1 - k; c.beginPath(); c.arc(22, -62, 3 + k * 4, 0, 7); c.fill(); c.globalAlpha = 1; }
    // 손
    if (r > .55) { c.fillStyle = bunny ? '#fff' : '#f4b8a0'; [-20, 20].forEach(x => { c.beginPath(); c.ellipse(x, 6, 9, 6, 0, 0, 7); c.fill(); }); }
    c.restore();
    if (dizzy && !bunny) { // 빙글빙글 별
      for (let i = 0; i < 3; i++) { const a = (t - m.hitAt) * 8 + i * 2.09; star(c, h.x + Math.cos(a) * 26 * s, h.y - lift - 74 * s + Math.sin(a) * 7 * s, 5 * s, '#ffd23f'); }
    }
  }
  function star(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); }
  function drawHole(c, h, m) {
    const s = h.s;
    c.fillStyle = '#3a2210'; c.beginPath(); c.ellipse(h.x, h.y, 50 * s, 19 * s, 0, 0, 7); c.fill();
    c.fillStyle = '#24140a'; c.beginPath(); c.ellipse(h.x, h.y + 2 * s, 42 * s, 14 * s, 0, 0, 7); c.fill();
    if (m) {
      const r = rise(m);
      if (r > 0) { c.save(); c.beginPath(); c.rect(h.x - 70 * s, h.y - 200 * s, 140 * s, 200 * s); c.ellipse(h.x, h.y, 44 * s, 15 * s, 0, 0, Math.PI); c.clip(); drawMole(c, m, h, r); c.restore(); }
    }
    // 앞쪽 흙둔덕
    const g = c.createLinearGradient(0, h.y, 0, h.y + 26 * s); g.addColorStop(0, '#9a6236'); g.addColorStop(1, '#6e4220');
    c.fillStyle = g; c.beginPath(); c.ellipse(h.x, h.y + 4 * s, 58 * s, 22 * s, 0, 0, Math.PI); c.ellipse(h.x, h.y + 2 * s, 46 * s, 12 * s, 0, Math.PI, 0, true); c.fill();
    c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(h.x - 22 * s, h.y + 12 * s, 10 * s, 3 * s, -.2, 0, 7); c.fill();
  }
  function drawHammer(c, hm) {
    const k = (t - hm.t0) / .3, sw = k < .35 ? -1.1 + k / .35 * 1.25 : .15;
    c.save(); c.translate(hm.x + 34, hm.y + 40); c.rotate(sw); c.globalAlpha = k > .75 ? (1 - k) * 4 : 1;
    c.fillStyle = '#b07a4a'; c.fillRect(-4, -60, 8, 62);
    c.fillStyle = '#ef4135'; c.beginPath(); c.roundRect ? c.roundRect(-30, -78, 46, 26, 9) : c.rect(-30, -78, 46, 26); c.fill();
    c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(-10, -78, 8, 26);
    c.restore();
    if (k > .3 && k < .6) { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; for (let i = 0; i < 5; i++) { const a = i * 1.26 + .3, r1 = 12 + (k - .3) * 40, r2 = r1 + 8; c.beginPath(); c.moveTo(hm.x + Math.cos(a) * r1, hm.y + Math.sin(a) * r1); c.lineTo(hm.x + Math.cos(a) * r2, hm.y + Math.sin(a) * r2); c.stroke(); } }
  }
  function draw() {
    const c = ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (bgc) c.drawImage(bgc, 0, 0); else { c.fillStyle = '#8fd4ff'; c.fillRect(0, 0, cv.width, cv.height); }
    let sx = 0; if (shake && t - shake < .3) sx = Math.sin((t - shake) * 60) * 6 * (1 - (t - shake) / .3);
    c.setTransform(sc * dpr, 0, 0, sc * dpr, (ox + sx) * dpr, oy * dpr);
    const byHole = {}; live.forEach(m => { if (rise(m) > 0) byHole[m.hole] = m; });
    holes.forEach((h, i) => drawHole(c, h, state === 'menu' ? null : byHole[i]));
    parts.forEach(p => { const a = t - p.t0, k = a / p.life; const x = p.x + p.vx * a, y = p.y + p.vy * a + 160 * a * a; c.globalAlpha = 1 - k; if (p.star) star(c, x, y, 5, p.col); else { c.fillStyle = p.col; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); } });
    c.globalAlpha = 1;
    hammers.forEach(hm => drawHammer(c, hm));
    pops.forEach(p => { const k = (t - p.t0) / .9; c.globalAlpha = k > .7 ? (1 - k) / .3 : 1; c.font = `${p.txt.length > 8 ? 17 : 22}px Jua, sans-serif`; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = 'rgba(30,60,30,.8)'; c.strokeText(p.txt, p.x, p.y - k * 34); c.fillStyle = p.col; c.fillText(p.txt, p.x, p.y - k * 34); });
    c.globalAlpha = 1;
    if (state === 'play' && t < 0) { c.font = '44px Jua, sans-serif'; c.textAlign = 'center'; c.lineWidth = 8; c.strokeStyle = 'rgba(30,60,30,.8)'; const n = String(Math.ceil(-t)); c.strokeText(n, 180, 200); c.fillStyle = '#fff'; c.fillText(n, 180, 200); }
  }
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(.05, (ts - last) / 1000) : 0; last = ts;
    if (state === 'play') update(dt);
    if (W) draw();
  }

  /* ---------- 1:1 대전 ---------- */
  const V = { opp: 0, oppEnd: null, over: false, waitT: 0, sent: 0, seen: new Set() };
  function oppUi() { if (vs.multi) return; const o = K('opp'); o.hidden = false; o.textContent = `상대 ${V.opp.toLocaleString('ko-KR')}`; }
  function botLook(m, gone) {
    if (V.seen.has(m.id)) return;
    if (!gone && t - m.t < .45 + (m.id % 5) * .09) return;
    V.seen.add(m.id);
    if (m.type === 'bunny') { if (m.id % 6 === 0) V.opp = Math.max(0, V.opp - 150); }
    else if ((m.id * 37) % 100 < 70 && !gone) V.opp += PTS[m.type];
    oppUi();
  }
  function vsTick() { if (!vs.bot && t - V.sent > .6) { V.sent = t; vs.send({ e: 's', v: score }); } }
  function vsFinish() {
    const mine = score; vs.send({ e: 'end', v: mine });
    K('hud').hidden = true;
    K('card').innerHTML = `<h3>시간 끝!</h3><p>내 점수 ${mine.toLocaleString('ko-KR')}<br>${vs.multi ? '다른 친구들이 끝나기를 기다리고 있어요…' : '상대 점수를 기다리고 있어요…'}</p>`; K('menu').hidden = false;
    const decide = () => { if (V.over) return; V.over = true; clearTimeout(V.waitT); const o = V.oppEnd ?? V.opp; vs.end(mine > o ? 'win' : mine < o ? 'lose' : 'draw', `나 ${mine.toLocaleString('ko-KR')}점 : 상대 ${o.toLocaleString('ko-KR')}점`); };
    if (vs.multi) return;
    if (vs.bot || V.oppEnd != null) setTimeout(decide, 600); else { V.decide = decide; V.waitT = setTimeout(decide, 8000); }
  }

  const ro = new ResizeObserver(size); ro.observe(root); size();
  if (vs) {
    q('[data-a=pause]').hidden = true;
    vs.on(m => {
      if (V.over) return;
      if (m.e === 'left') { V.over = true; state = 'over'; vs.end('win', '상대가 나갔어요.'); return; }
      if (m.e === 's') { V.opp = Math.max(0, m.v | 0); oppUi(); }
      if (m.e === 'end') { V.oppEnd = Math.max(0, m.v | 0); V.opp = V.oppEnd; oppUi(); if (V.decide) V.decide(); }
    });
    oppUi(); startLevel(5, vs.seed);
  } else menu();
  raf = requestAnimationFrame(frame);
  return { pause, destroy() { V.over = true; clearTimeout(V.waitT); clearTimeout(bannerT); cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('keydown', key); document.removeEventListener('visibilitychange', onVis); } };
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.mole = { mount };
})();

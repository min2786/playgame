/* 최씨네 게임장 · 폭탄을 막아라 (엉클붐) */
(() => {
const CSS = `
.bm{position:absolute;inset:0;overflow:hidden;background:#7fc8ff;font-family:Jua,sans-serif;color:#fff;user-select:none;-webkit-user-select:none}
.bm canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}
.bm canvas+canvas{pointer-events:none}
.bm .shake{position:absolute;inset:0}
.bm .hud{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;gap:8px;padding:10px 12px;pointer-events:none;z-index:2}
.bm .pill{background:rgba(20,22,70,.72);border-radius:999px;padding:4px 14px;font-size:18px;white-space:nowrap;font-variant-numeric:tabular-nums}
.bm .sp{flex:1}
.bm .shields{display:flex;gap:4px;background:rgba(20,22,70,.72);border-radius:999px;padding:5px 10px}
.bm .shields svg{width:24px;height:24px}
.bm .flash{position:absolute;inset:0;background:#ff3b2f;opacity:0;pointer-events:none;z-index:1;transition:opacity .35s}
.bm .big{position:absolute;left:0;right:0;top:38%;text-align:center;font-size:clamp(38px,10vw,72px);text-shadow:0 4px 0 rgba(0,0,0,.35);pointer-events:none;z-index:2;line-height:1.1}
.bm .big small{display:block;font-size:clamp(18px,4.5vw,26px)}
.bm .menu{position:absolute;inset:0;z-index:3;display:grid;place-items:center;background:rgba(20,22,70,.55);padding:16px;overflow-y:auto}
.bm .menu[hidden]{display:none}
.bm .card{background:#fff;color:#2a1c10;border-radius:24px;padding:20px;max-width:440px;width:100%;text-align:center;box-shadow:0 10px 0 rgba(10,20,90,.35)}
.bm .card h3{margin:4px 0 6px;font-weight:400;font-size:clamp(28px,7vw,36px);line-height:1.1}
.bm .card p{margin:0 0 14px;font-size:16px;line-height:1.5}
.bm .lv{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin-bottom:14px}
.bm .lv button{border:0;border-radius:14px;min-height:52px;font:inherit;font-size:20px;background:#7B3FE4;color:#fff;box-shadow:0 4px 0 #5323A8;cursor:pointer}
.bm .lv button:disabled{background:#d9dcea;color:#8b90a8;box-shadow:0 4px 0 #b9bdd3;cursor:default}
.bm .lv button.cur{outline:4px solid #FFD447;outline-offset:2px}
.bm .acts{display:grid;gap:10px}
.bm .go{border:0;border-radius:16px;min-height:54px;font:inherit;font-size:21px;background:#EF4135;color:#fff;box-shadow:0 5px 0 #B42419;cursor:pointer}
.bm .ghost{border:0;border-radius:16px;min-height:48px;font:inherit;font-size:18px;background:#EEF1FF;color:#1d2a7a;box-shadow:0 4px 0 #c3cbf2;cursor:pointer}
.bm .card svg.boom{width:120px;height:120px}
`;
const SHIELD = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" fill="${on ? '#9fe3ff' : 'none'}" stroke="${on ? '#fff' : '#ff8a80'}" stroke-width="2"/>${on ? '<path d="M7 8l4-3M8 13l7-6" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>' : '<path d="M5 6l6 6-3 5M12 12l7-4M12 12l3 8" stroke="#ff8a80" stroke-width="1.6" fill="none" stroke-linecap="round"/>'}</svg>`;
const BOOM_SVG = `<svg class="boom" viewBox="0 0 120 120" aria-hidden="true"><rect x="34" y="70" width="52" height="46" rx="14" fill="#e23d2e"/><rect x="44" y="70" width="8" height="30" fill="#ffd447"/><rect x="68" y="70" width="8" height="30" fill="#ffd447"/><circle cx="60" cy="48" r="30" fill="#f2c9a0"/><path d="M28 44 Q60 4 92 44 Z" fill="#ffd447"/><rect x="24" y="40" width="72" height="8" rx="4" fill="#f2b705"/><circle cx="49" cy="52" r="3.5" fill="#2a1c10"/><circle cx="71" cy="52" r="3.5" fill="#2a1c10"/><path d="M42 46 l12 -3 M66 43 l12 3" stroke="#2a1c10" stroke-width="3.5" stroke-linecap="round"/><circle cx="60" cy="60" r="5" fill="#e0a57a"/><path d="M36 66 Q48 58 60 66 Q72 58 84 66 Q80 76 70 70 Q64 68 60 72 Q56 68 50 70 Q40 76 36 66Z" fill="#2a1c10"/><path d="M52 75 Q60 82 68 75" stroke="#2a1c10" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`;

const SND = {};
const BGM_LEN = 32; // 원래 음악 길이(초): mp3 앞뒤 여백을 빼고 이만큼만 이어서 반복
function loadSnd(ac) {
  if (SND.p || !ac) return SND.p;
  const one = (k, u) => fetch(u).then(r => r.arrayBuffer()).then(b => new Promise((res, rej) => ac.decodeAudioData(b, res, rej))).then(buf => { SND[k] = buf; }).catch(() => {});
  SND.p = Promise.all([one('bgm', 'assets/sound/bomb-bgm.mp3'), one('throw', 'assets/sound/bomb-throw.mp3'), one('boom', 'assets/sound/bomb-boom.mp3')]);
  return SND.p;
}
function mount(el, api, vs) {
  if (!document.getElementById('bm-css')) { const s = document.createElement('style'); s.id = 'bm-css'; s.textContent = CSS; document.head.appendChild(s); }
  el.innerHTML = `<div class="bm"><div class="shake"><canvas></canvas><canvas></canvas></div><div class="flash"></div>
    <div class="hud"><span class="pill" data-k="lv">1단계</span><span class="pill" data-k="left">막은 폭탄 0/10</span><span class="sp"></span><span class="pill" data-k="score">0점</span><span class="shields" data-k="shields" aria-label="버틸 수 있는 횟수"></span></div>
    <div class="big" data-k="big"></div>
    <div class="menu" data-k="menu"><div class="card" data-k="card"></div></div></div>`;
  const root = el.firstElementChild, q = s => root.querySelector(s), K = k => q(`[data-k="${k}"]`);
  const [cv, ccv] = root.querySelectorAll('canvas'); const ctx = cv.getContext('2d'), cctx = ccv.getContext('2d');
  const shakeEl = q('.shake'), flash = q('.flash');
  const sfx = api.sfx;
  let bgm = null;
  try { loadSnd(sfx.ctx()); } catch (e) {}
  function play(k, vol) {
    if (!sfx.on || !SND[k]) return false;
    try { const ac = sfx.ctx(), src = ac.createBufferSource(), g = ac.createGain(); src.buffer = SND[k]; g.gain.value = vol; src.connect(g); g.connect(ac.destination); src.start(); return true; } catch (e) { return false; }
  }
  function bgmOn() {
    if (bgm || !SND.bgm || !sfx.on) return;
    try {
      const ac = sfx.ctx(), b = SND.bgm, src = ac.createBufferSource(), g = ac.createGain();
      const extra = Math.max(0, b.duration - BGM_LEN), lead = Math.min(extra, .026);
      src.buffer = b; src.loop = true; if (extra > .005) { src.loopStart = lead; src.loopEnd = lead + BGM_LEN; }
      g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(.38, ac.currentTime + .6);
      src.connect(g); g.connect(ac.destination); src.start(0, lead);
      bgm = { src, g };
    } catch (e) {}
  }
  function bgmOff() {
    if (!bgm) return; const b = bgm; bgm = null;
    try { const ac = sfx.ctx(); b.g.gain.cancelScheduledValues(ac.currentTime); b.g.gain.setValueAtTime(b.g.gain.value, ac.currentTime); b.g.gain.linearRampToValueAtTime(0, ac.currentTime + .3); b.src.stop(ac.currentTime + .35); } catch (e) {}
  }
  let W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1), S = 1, bg = null;

  const data = () => api.data('bomb');
  let unlocked = Math.max(1, data().lvl || 1);

  /* ---------- 단계 설정 ---------- */
  const P = L => ({
    count: 8 + L * 2,
    dur: 3.4 - L * .2,
    gap: Math.max(.55, 2.3 - L * .18),
    maxActive: 1 + Math.floor(L / 3),
    iron: L >= 4 ? .1 + .03 * (L - 4) : 0,
    zig: L >= 6 ? .28 : 0,
    heart: L >= 3 ? .12 : 0,
    rad: L >= 8 ? .82 : 1
  });

  /* ---------- 크기 ---------- */
  function size() {
    const r = root.getBoundingClientRect(); W = r.width; H = r.height;
    [cv, ccv].forEach(c => { c.width = W * dpr; c.height = H * dpr; });
    S = Math.min(W, H) / 600;
    bg = drawBg();
    redrawCracks();
  }
  const ro = new ResizeObserver(size); ro.observe(root);

  function drawBg() {
    const off = document.createElement('canvas'); off.width = W * dpr; off.height = H * dpr;
    const c = off.getContext('2d'); c.scale(dpr, dpr);
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5fb4ff'); g.addColorStop(.6, '#bfe6ff'); g.addColorStop(1, '#e9f6ff');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // 구름
    c.fillStyle = 'rgba(255,255,255,.85)';
    [[.15, .1, 1], [.72, .07, .8], [.45, .15, .6]].forEach(([x, y, k]) => { const cx = W * x, cy = H * y, r = 26 * S * k; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.arc(cx + r, cy - r * .4, r * 1.2, 0, 7); c.arc(cx + r * 2.2, cy, r, 0, 7); c.fill(); });
    // 먼 건물
    let x = 0; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    while (x < W) { const w = (50 + rnd() * 70) * S, h = H * (.25 + rnd() * .25); c.fillStyle = '#9cc7ea'; c.fillRect(x, H - h - H * .2, w, h + H * .2); x += w + 4 * S; }
    // 맞은편 건물 (엉클붐이 서 있는 옥상)
    const roof = roofY();
    c.fillStyle = '#d9785a'; c.fillRect(W * .08, roof, W * .84, H - roof);
    c.fillStyle = '#b85c40'; c.fillRect(W * .06, roof - 8 * S, W * .88, 12 * S);
    const ww = 34 * S, wh = 42 * S;
    for (let y = roof + 30 * S; y < H; y += wh + 28 * S) for (let xx = W * .12; xx < W * .88 - ww; xx += ww + 30 * S) {
      c.fillStyle = '#ffe9a8'; c.fillRect(xx, y, ww, wh); c.fillStyle = '#7a3d2a'; c.fillRect(xx + ww / 2 - 1.5 * S, y, 3 * S, wh); c.fillRect(xx, y + wh / 2 - 1.5 * S, ww, 3 * S);
    }
    // 우리 창문 틀
    const f = Math.max(10, 16 * S);
    c.fillStyle = '#8a5a33'; c.fillRect(0, 0, W, f); c.fillRect(0, H - f, W, f); c.fillRect(0, 0, f, H); c.fillRect(W - f, 0, f, H);
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(f, f, W - 2 * f, 4); c.fillRect(f, f, 4, H - 2 * f);
    // 유리 반사
    c.fillStyle = 'rgba(255,255,255,.12)';
    c.beginPath(); c.moveTo(W * .62, f); c.lineTo(W * .72, f); c.lineTo(W * .42, H - f); c.lineTo(W * .32, H - f); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(W * .76, f); c.lineTo(W * .79, f); c.lineTo(W * .49, H - f); c.lineTo(W * .46, H - f); c.closePath(); c.fill();
    return off;
  }
  const roofY = () => H * .2 + 88 * S;

  /* ---------- 엉클붐 ---------- */
  function drawBoom(c, x, y, s, arm, holding, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    // 다리
    c.fillStyle = '#2b2f6b'; c.fillRect(-22, 58, 16, 30); c.fillRect(6, 58, 16, 30);
    c.fillStyle = '#3b2414'; c.fillRect(-26, 84, 22, 8); c.fillRect(4, 84, 22, 8);
    // 몸
    c.fillStyle = '#fff'; rr(c, -34, 0, 68, 40, 16); c.fill();
    c.fillStyle = '#e23d2e'; rr(c, -34, 18, 68, 48, 16); c.fill();
    c.fillStyle = '#ffd447'; c.fillRect(-22, 4, 7, 26); c.fillRect(15, 4, 7, 26);
    c.beginPath(); c.arc(-18, 28, 4, 0, 7); c.arc(18, 28, 4, 0, 7); c.fill();
    // 안 던지는 팔
    c.strokeStyle = '#f2c9a0'; c.lineWidth = 12; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-32, 10); c.lineTo(-44, 40); c.stroke();
    // 머리
    c.fillStyle = '#f2c9a0'; c.beginPath(); c.arc(0, -22, 30, 0, 7); c.fill();
    c.fillStyle = '#ffd447'; c.beginPath(); c.arc(0, -30, 31, Math.PI, 0); c.fill();
    c.fillStyle = '#f2b705'; rr(c, -38, -34, 76, 9, 4); c.fill();
    c.fillStyle = '#2a1c10';
    const blink = (t % 3.2) < .12;
    if (blink) { c.fillRect(-15, -19, 9, 3); c.fillRect(6, -19, 9, 3); } else { c.beginPath(); c.arc(-11, -18, 3.6, 0, 7); c.arc(11, -18, 3.6, 0, 7); c.fill(); }
    c.lineWidth = 4; c.strokeStyle = '#2a1c10'; c.beginPath(); c.moveTo(-18, -25); c.lineTo(-6, -27); c.moveTo(6, -27); c.lineTo(18, -25); c.stroke();
    c.fillStyle = '#e0a57a'; c.beginPath(); c.arc(0, -10, 5.5, 0, 7); c.fill();
    // 콧수염
    c.fillStyle = '#2a1c10'; c.beginPath();
    c.moveTo(0, -4); c.bezierCurveTo(-10, -10, -22, -8, -28, -2); c.bezierCurveTo(-24, 2, -26, 8, -32, 6); c.bezierCurveTo(-24, 14, -10, 6, 0, 2);
    c.bezierCurveTo(10, 6, 24, 14, 32, 6); c.bezierCurveTo(26, 8, 24, 2, 28, -2); c.bezierCurveTo(22, -8, 10, -10, 0, -4); c.fill();
    c.strokeStyle = '#2a1c10'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 5, 7, .2, Math.PI - .2); c.stroke();
    // 던지는 팔
    const ax = 30, ay = 8, len = 34, hx = ax + Math.cos(arm) * len, hy = ay + Math.sin(arm) * len;
    c.strokeStyle = '#f2c9a0'; c.lineWidth = 12; c.beginPath(); c.moveTo(ax, ay); c.lineTo(hx, hy); c.stroke();
    if (holding) drawBomb(c, hx, hy - 6, 14, .9, 'normal', t, 0);
    c.restore();
    return { hx: x + hx * s, hy: y + (hy - 6) * s };
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  /* ---------- 폭탄 ---------- */
  function drawBomb(c, x, y, r, fuse, type, t, hp) {
    const g = c.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r);
    if (type === 'iron') { g.addColorStop(0, '#9fb3c8'); g.addColorStop(1, '#3b4a5c'); }
    else { g.addColorStop(0, '#5a5f73'); g.addColorStop(1, '#151726'); }
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    if (type === 'iron') { c.strokeStyle = '#ffd447'; c.lineWidth = r * .14; c.beginPath(); c.arc(x, y, r * .78, 0, 7); c.stroke(); if (hp < 2) { c.strokeStyle = '#fff'; c.lineWidth = r * .08; c.beginPath(); c.moveTo(x - r * .4, y - r * .2); c.lineTo(x, y + r * .1); c.lineTo(x + r * .3, y - r * .3); c.stroke(); } }
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(x - r * .38, y - r * .4, r * .22, r * .14, -.6, 0, 7); c.fill();
    c.fillStyle = '#6b6f80'; c.fillRect(x - r * .25, y - r * 1.12, r * .5, r * .26);
    const fl = r * (.25 + .55 * fuse);
    const ex = x + fl * .7, ey = y - r * 1.1 - fl * .6;
    c.strokeStyle = '#c9a77c'; c.lineWidth = Math.max(2, r * .09); c.beginPath(); c.moveTo(x, y - r * 1.1); c.quadraticCurveTo(x + fl * .1, y - r * 1.1 - fl * .7, ex, ey); c.stroke();
    const fl2 = r * (.22 + .06 * Math.sin(t * 40));
    c.fillStyle = '#ffd447'; c.beginPath(); c.arc(ex, ey, fl2, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(ex, ey, fl2 * .45, 0, 7); c.fill();
    for (let i = 0; i < 4; i++) { const a = t * 13 + i * 1.6; c.fillStyle = i % 2 ? '#ff9f1c' : '#ffd447'; c.fillRect(ex + Math.cos(a) * r * .38, ey + Math.sin(a) * r * .38, 2.5, 2.5); }
    return { ex, ey };
  }
  function drawHeart(c, x, y, r, t) {
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y + r); c.quadraticCurveTo(x + Math.sin(t * 3) * 8, y + r * 2, x, y + r * 3); c.stroke();
    c.fillStyle = '#ff4f7a'; c.beginPath(); c.moveTo(x, y + r * .9);
    c.bezierCurveTo(x - r * 1.4, y - r * .1, x - r * .6, y - r * 1.2, x, y - r * .4);
    c.bezierCurveTo(x + r * .6, y - r * 1.2, x + r * 1.4, y - r * .1, x, y + r * .9); c.fill();
    c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(x - r * .45, y - r * .35, r * .18, r * .12, -.6, 0, 7); c.fill();
  }

  /* ---------- 유리 금 ---------- */
  let cracks = [];
  function crackAt(x, y, seed, big) {
    cracks.push({ x: x / W, y: y / H, seed, big });
    paintCrack(cracks[cracks.length - 1]);
  }
  function paintCrack(k) {
    const x = k.x * W, y = k.y * H; let sd = k.seed; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const c = cctx; c.save(); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const R = (k.big ? 260 : 150) * S;
    const n = 10 + Math.floor(rnd() * 5), rays = [];
    const line = (pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => c.lineTo(p[0], p[1])); c.stroke(); };
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + rnd() * .4, len = R * (.45 + rnd() * .6);
      const pts = [[x, y]]; let px = x, py = y, aa = a;
      for (let d = 0; d < len; d += 12 * S) { aa += (rnd() - .5) * .35; px += Math.cos(aa) * 12 * S; py += Math.sin(aa) * 12 * S; pts.push([px, py]); }
      rays.push(pts);
      line(pts.map(p => [p[0] + 1, p[1] + 1]), 2.2, 'rgba(0,0,30,.35)');
      line(pts, 1.6, 'rgba(255,255,255,.92)');
      if (rnd() < .5) { const s = pts[Math.floor(pts.length * (.3 + rnd() * .4))]; if (s) { const b = [[s[0], s[1]]]; let bx = s[0], by = s[1], ba = a + (rnd() < .5 ? .7 : -.7); for (let j = 0; j < 4; j++) { ba += (rnd() - .5) * .4; bx += Math.cos(ba) * 12 * S; by += Math.sin(ba) * 12 * S; b.push([bx, by]); } line(b, 1.2, 'rgba(255,255,255,.8)'); } }
    }
    [.22, .45].forEach(f => {
      for (let i = 0; i < rays.length; i++) {
        if (rnd() < .3) continue;
        const A = rays[i], B = rays[(i + 1) % rays.length];
        const pa = A[Math.min(A.length - 1, Math.floor(A.length * f))], pb = B[Math.min(B.length - 1, Math.floor(B.length * f))];
        line([pa, [(pa[0] + pb[0]) / 2 + (rnd() - .5) * 6, (pa[1] + pb[1]) / 2 + (rnd() - .5) * 6], pb], 1.1, 'rgba(255,255,255,.75)');
      }
    });
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(x, y, 8 * S, 0, 7); c.fill();
    c.restore();
  }
  function redrawCracks() { cctx.setTransform(1, 0, 0, 1, 0, 0); cctx.clearRect(0, 0, ccv.width, ccv.height); cracks.forEach(paintCrack); }

  /* ---------- 상태 ---------- */
  let L = 1, cfg = P(1), bombs = [], hearts = [], parts = [], pops = [], thrown = 0, stopped = 0, shields = 3, score = 0, runScore = 0;
  let state = 'menu', tNow = 0, nextThrow = 0, throwAnim = -1, boomX = .5, boomDir = 1, raf = 0, last = 0, bannerT = 0;
  /* 협동 모드: 모두에게 같은 폭탄이 같은 때 날아오고, 먼저 누른 사람이 막아요. 유리창 방패는 팀이 같이 써요 */
  const CO = vs && vs.multi ? { n: 1 + (vs.players || []).filter(p => p.id !== vs.me && !p.bot).length, ev: [], ei: 0, over: false, sT: 0, start: [1, 3, 5, 6][Math.min(3, Math.max(0, vs.dif ?? 1))] } : null;
  function coSchedule() {
    let sd = (vs.seed % 2147483646) + 1; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const ev = [], k = 1 + .3 * (CO.n - 1); let t = 2.5, id = 0;
    for (let lv = CO.start; lv < CO.start + 5; lv++) {
      const c = P(lv), cnt = Math.round(c.count * k), gap = c.gap / k;
      ev.push({ k: 'lv', t, L: lv, cnt });
      for (let i = 0; i < cnt; i++) {
        const type = r() < c.iron ? 'iron' : 'normal';
        ev.push({ k: 'b', t, id: ++id, type, tx: .14 + r() * .72, ty: .45 + r() * .42, dur: c.dur * (type === 'iron' ? 1.12 : 1) * (.9 + r() * .2), zig: r() < c.zig ? (r() < .5 ? -1 : 1) : 0, seed: Math.floor(r() * 1e9) + 1 });
        if (r() < c.heart) ev.push({ k: 'h', t: t + .2, id: 'h' + id, x: .15 + r() * .7 });
        t += gap * (.8 + r() * .4);
      }
      t += c.dur * 1.25 + 2.5;
    }
    ev.push({ k: 'end', t });
    return ev.sort((a, b) => a.t - b.t);
  }

  function hud() {
    K('lv').textContent = `${L}단계`;
    K('left').textContent = CO ? `협동 ${CO.n}명 · 막은 폭탄 ${stopped}` : `막은 폭탄 ${stopped}/${cfg.count}`;
    K('score').textContent = `${(runScore + score).toLocaleString('ko-KR')}점`;
    K('shields').innerHTML = [0, 1, 2].map(i => SHIELD(i < shields)).join('');
  }
  function banner(t, sub, ms = 1400) { K('big').innerHTML = `${t}${sub ? `<small>${sub}</small>` : ''}`; clearTimeout(bannerT); bannerT = setTimeout(() => { K('big').innerHTML = ''; }, ms); }

  function menu() {
    state = 'menu'; unlocked = Math.max(1, data().lvl || 1);
    K('card').innerHTML = `${BOOM_SVG}<h3>폭탄을 막아라!</h3><p>엉클붐 아저씨가 폭탄을 던져요.<br>터지기 전에 폭탄을 콕 눌러서 막아 주세요.<br>유리창은 3번까지 맞아도 괜찮아요.</p>
      <div class="lv">${Array.from({ length: 10 }, (_, i) => `<button data-l="${i + 1}" ${i + 1 > unlocked ? 'disabled aria-label="' + (i + 1) + '단계 잠김"' : ''} class="${i + 1 === unlocked ? 'cur' : ''}">${i + 1}</button>`).join('')}</div>
      <div class="acts"><button class="go" data-l="${unlocked}">${unlocked}단계 시작</button></div>`;
    K('menu').hidden = false;
    K('card').querySelector('.go').focus();
  }
  K('card').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.l) { startRun(+b.dataset.l); return; }
    const a = b.dataset.a;
    if (a === 'next') { startLevel(L + 1); }
    else if (a === 'retry') { startRun(L); }
    else if (a === 'quit') { finishRun(); api.exit(); }
    else if (a === 'menu') { finishRun(); menu(); }
    else if (a === 'resume') { K('menu').hidden = true; state = 'play'; last = 0; }
  });

  function startRun(level) { runScore = 0; shields = 3; cracks = []; redrawCracks(); startLevel(level); }
  function startLevel(level) {
    if (api.round && !api.round(level + '단계')) return; 
    L = level; cfg = P(L); bombs = []; hearts = []; parts = []; pops = []; thrown = 0; stopped = 0; score = 0;
    K('menu').hidden = true; state = 'play'; nextThrow = tNow + 1.6; throwAnim = -1; last = 0; hud();
    banner(`${L}단계`, `폭탄 ${cfg.count}개를 막아요!`);
    sfx.tone([392, 523], .1, 'triangle', .1);
  }
  function finishRun() {
    const total = runScore + score;
    if (total > 0) api.result('bomb', total, { lvl: Math.max(data().lvl || 1, unlocked) });
    runScore = 0; score = 0;
  }

  /* ---------- 던지기 ---------- */
  function spawnBomb(from) {
    const type = Math.random() < cfg.iron ? 'iron' : 'normal';
    bombs.push({ x0: from.hx, y0: from.hy, tx: W * (.14 + Math.random() * .72), ty: H * (.45 + Math.random() * .42), t0: tNow, dur: cfg.dur * (type === 'iron' ? 1.12 : 1) * (.9 + Math.random() * .2), type, hp: type === 'iron' ? 2 : 1, zig: Math.random() < cfg.zig ? (Math.random() < .5 ? -1 : 1) : 0, seed: Math.floor(Math.random() * 1e9) + 1 });
    thrown++;
    if (!play('throw', .75)) sfx.noise(.22, .1, 1400);
  }
  function bombPos(b) {
    const p = Math.min(1, (tNow - b.t0) / b.dur);
    const e = p * p * (3 - 2 * p) * .4 + p * .6;
    let x = b.x0 + (b.tx - b.x0) * e, y = b.y0 + (b.ty - b.y0) * e - Math.sin(Math.PI * p) * H * .16;
    if (b.zig) x += Math.sin(p * Math.PI * 3) * W * .08 * b.zig * (1 - p * .5);
    const sc = .2 + .8 * Math.pow(p, 1.6);
    return { x, y, r: Math.min(W, H) * .085 * cfg.rad * sc, p };
  }

  /* ---------- 누르기 ---------- */
  cv.addEventListener('pointerdown', e => {
    if (state !== 'play') return;
    e.preventDefault();
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    for (const h of hearts) { if (!h.dead && Math.hypot(h.x - x, h.y - y) < h.r * 2) { h.dead = true; if (CO) vs.send({ e: 'hh', i: h.id }); if (shields < 3) { shields++; cracks.pop(); redrawCracks(); } score += 30; sfx.tone([660, 880, 1100], .07, 'triangle', .12); pops.push({ x, y, t: tNow, txt: '하트!', col: '#ff4f7a' }); hud(); return; } }
    const hits = bombs.map(b => ({ b, ...bombPos(b) })).filter(o => Math.hypot(o.x - x, o.y - y) <= o.r * 1.35 + 14).sort((a, b) => b.r - a.r);
    if (!hits.length) return;
    const o = hits[0], b = o.b;
    b.hp--;
    if (b.hp > 0) { if (CO) vs.send({ e: 't', i: b.id }); sfx.tone([1250, 900], .04, 'square', .08); pops.push({ x: o.x, y: o.y - o.r, t: tNow, txt: '한 번 더!', col: '#9fe3ff' }); return; }
    bombs.splice(bombs.indexOf(b), 1); stopped++; if (CO) vs.send({ e: 'd', i: b.id });
    const pts = 10 * L + Math.round((1 - o.p) * 6 * L) + (b.type === 'iron' ? 10 * L : 0);
    score += pts;
    for (let i = 0; i < 16; i++) { const a = Math.random() * 7, v = (80 + Math.random() * 160) * S; parts.push({ x: o.x, y: o.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: tNow, col: ['#ffd447', '#ff9f1c', '#fff', '#9fe3ff'][i % 4] }); }
    pops.push({ x: o.x, y: o.y, t: tNow, txt: o.p < .45 ? '멋져요!' : '펑!', col: '#fff', pts });
    sfx.tone([880, 1320], .05, 'square', .07); sfx.noise(.12, .12, 2500);
    hud();
    if (!CO && stopped + (thrown - stopped - bombs.length) >= cfg.count && !bombs.length) levelDone();
  });

  function hit(b, o) {
    bombs.splice(bombs.indexOf(b), 1);
    shields--;
    if (!play('boom', .95)) { sfx.noise(.7, .5, 380); sfx.noise(.25, .25, 5000, .7, .05); }
    shakeEl.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-10px,6px)' }, { transform: 'translate(8px,-6px)' }, { transform: 'translate(-6px,4px)' }, { transform: 'translate(0,0)' }], { duration: 380 });
    flash.style.transition = 'none'; flash.style.opacity = '.45'; requestAnimationFrame(() => { flash.style.transition = 'opacity .45s'; flash.style.opacity = '0'; });
    for (let i = 0; i < 26; i++) { const a = Math.random() * 7, v = (120 + Math.random() * 260) * S; parts.push({ x: o.x, y: o.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: tNow, col: ['#ff3b2f', '#ff9f1c', '#ffd447', '#555'][i % 4], big: true }); }
    crackAt(o.x, o.y, b.seed, shields < 0);
    hud();
    if (shields < 0) { shields = 0; hud(); if (CO) { coopEnd(false); return; } gameOver(); return; }
    banner('쨍그랑!', shields === 0 ? '이제 한 번만 더 맞으면 끝나요!' : `${shields}번 더 버틸 수 있어요`, 1100);
    if (!CO && thrown >= cfg.count && !bombs.length) levelDone();
  }
  function levelDone() {
    if (state !== 'play') return;
    state = 'clear'; runScore += score; score = 0;
    if (L >= unlocked && L < 10) unlocked = L + 1;
    api.save('bomb', { lvl: Math.max(data().lvl || 1, unlocked) });
    sfx.tone([523, 659, 784, 1046], .12, 'triangle', .12);
    const last = L >= 10;
    setTimeout(() => {
      K('card').innerHTML = `${BOOM_SVG}<h3>${last ? '엉클붐 항복!' : L + '단계 클리어!'}</h3><p>${last ? '10단계까지 모두 막았어요. 최고예요!' : `다음은 ${L + 1}단계예요. 폭탄이 더 빨라져요!`}<br>지금까지 ${runScore.toLocaleString('ko-KR')}점</p>
        <div class="acts">${last ? '' : '<button class="go" data-a="next">다음 단계</button>'}<button class="ghost" data-a="menu">단계 고르기</button><button class="ghost" data-a="quit">그만하기</button></div>`;
      K('menu').hidden = false; K('card').querySelector('button').focus();
    }, 700);
  }
  function gameOver() {
    state = 'over';
    const total = runScore + score;
    const prev = data().best || 0;
    const best = total > 0 ? api.result('bomb', total, { lvl: Math.max(data().lvl || 1, unlocked) }) : prev;
    runScore = 0; score = 0;
    sfx.tone([392, 330, 262, 196], .16, 'triangle', .12);
    setTimeout(() => api.modal(total > prev && total > 0 ? '새 최고점! 그런데 펑!' : '펑! 유리창이 다 깨졌어요', `${L}단계에서 ${total.toLocaleString('ko-KR')}점\n최고점 ${best.toLocaleString('ko-KR')}`, [
      { label: '다시 하기', primary: true, onClick: () => startRun(L) },
      { label: '그만하기', onClick: () => api.exit() }
    ]), 600);
  }


  /* ---------- 협동 ---------- */
  function coopEvents(hand) {
    const nx = CO.ev[CO.ei];
    if (nx && nx.k === 'b' && throwAnim < 0 && nx.t - tNow < .35) throwAnim = tNow;
    while (CO.ei < CO.ev.length && CO.ev[CO.ei].t <= tNow) {
      const e = CO.ev[CO.ei];
      if (e.k === 'lv') { L = e.L; cfg = P(L); hud(); banner(`${L}단계`, `${e.cnt}개가 날아와요! 다 같이 막아요`, 1600); sfx.tone([392, 523], .1, 'triangle', .1); }
      if (e.k === 'b') { lastFired = throwAnim; bombs.push({ id: e.id, x0: hand.hx, y0: hand.hy, tx: W * e.tx, ty: H * e.ty, t0: e.t, dur: e.dur, type: e.type, hp: e.type === 'iron' ? 2 : 1, zig: e.zig, seed: e.seed }); thrown++; if (!play('throw', .75)) sfx.noise(.22, .1, 1400); }
      if (e.k === 'h') hearts.push({ id: e.id, x: W * e.x, y: H + 30, r: 20 * S, t0: e.t, sway: e.t * 7 % 7 });
      if (e.k === 'end') { if (!bombs.length) { coopEnd(true); return; } break; }
      CO.ei++;
    }
    if (tNow - CO.sT > .8) { CO.sT = tNow; vs.send({ e: 's', v: score }); }
  }
  function coopEnd(ok) {
    if (CO.over) return; CO.over = true; state = ok ? 'clear' : 'over';
    vs.send({ e: 'end', v: score, ok });
    sfx.tone(ok ? [523, 659, 784, 1046] : [392, 330, 262, 196], .14, 'triangle', .12);
    setTimeout(() => { K('card').innerHTML = `${BOOM_SVG}<h3>${ok ? '다 같이 막아 냈어요!' : '유리창이 다 깨졌어요'}</h3><p>내가 막은 폭탄 점수 ${score.toLocaleString('ko-KR')}점<br>순위를 모으는 중이에요…</p>`; K('menu').hidden = false; }, 600);
  }
  function coopMsg(m) {
    if (!CO || CO.over || state !== 'play') return;
    if (m.e === 't' || m.e === 'd') {
      const b = bombs.find(x => x.id === m.i); if (!b) return;
      if (m.e === 't') { b.hp--; if (b.hp > 0) return; }
      const o = bombPos(b); bombs.splice(bombs.indexOf(b), 1); stopped++;
      for (let i = 0; i < 10; i++) { const a = Math.random() * 7, v = (60 + Math.random() * 120) * S; parts.push({ x: o.x, y: o.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: tNow, col: ['#ffd447', '#9fe3ff', '#fff'][i % 3] }); }
      pops.push({ x: o.x, y: o.y, t: tNow, txt: `${m.who || '친구'}!`, col: '#9fe3ff' });
      sfx.tone([700], .04, 'triangle', .05); hud(); return;
    }
    if (m.e === 'hh') { const h = hearts.find(x => x.id === m.i && !x.dead); if (h) { h.dead = true; if (shields < 3) { shields++; cracks.pop(); redrawCracks(); } pops.push({ x: h.x, y: h.y, t: tNow, txt: `${m.who || '친구'} 하트!`, col: '#ff4f7a' }); hud(); } }
  }

  /* ---------- 그리기 ---------- */
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(.05, (ts - last) / 1000) : 0; last = ts;
    if (state === 'play' && CO) tNow = (Date.now() - vs.startAt) / 1000;
    else if (state === 'play' && !document.hidden) tNow += dt; else if (state !== 'play') tNow += dt * .3;
    const wantBgm = (state === 'play' || state === 'clear') && sfx.on && !document.hidden;
    if (wantBgm && !bgm) bgmOn(); else if (!wantBgm && bgm) bgmOff();
    if (!W) return;
    const c = ctx; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.drawImage(bg, 0, 0, W, H);
    // 엉클붐 이동
    if (state === 'play') { boomX += boomDir * dt * (.05 + L * .012); if (boomX > .78) boomDir = -1; if (boomX < .22) boomDir = 1; }
    let arm = -.6 + Math.sin(tNow * 3) * .08, holding = state === 'play' && thrown < cfg.count;
    if (throwAnim >= 0) { const k = (tNow - throwAnim) / .35; if (k < 1) { arm = -.6 - k * 1.1; } else { arm = -1.7 + Math.min(1, (k - 1) * 2) * 2.3; holding = false; if (k > 1.6) throwAnim = -1; } }
    const bs = 1.15 * S;
    const hand = drawBoom(c, W * boomX, H * .2, bs, arm, holding, tNow);
    if (state === 'play' && CO) coopEvents(hand);
    else if (state === 'play') {
      if (throwAnim < 0 && thrown < cfg.count && bombs.length < cfg.maxActive && tNow >= nextThrow) { throwAnim = tNow; }
      if (throwAnim >= 0 && tNow - throwAnim >= .35 && throwAnim !== lastFired) { lastFired = throwAnim; spawnBomb(hand); nextThrow = tNow + cfg.gap * (.8 + Math.random() * .4); if (Math.random() < cfg.heart && shields < 3) hearts.push({ x: W * (.15 + Math.random() * .7), y: H + 30, r: 20 * S, t0: tNow, sway: Math.random() * 7 }); }
    }
    // 하트 풍선
    hearts.forEach(h => { h.y -= dt * 60 * S; h.x += Math.sin(tNow * 2 + h.sway) * .6; if (!h.dead) drawHeart(c, h.x, h.y, h.r, tNow); });
    hearts = hearts.filter(h => !h.dead && h.y > -60);
    // 폭탄 (먼 것부터)
    const list = bombs.map(b => ({ b, ...bombPos(b) })).sort((a, b) => a.r - b.r);
    for (const o of list) {
      if (o.p >= 1) { if (CO) { if (o.b.hitAt == null) o.b.hitAt = tNow; if (tNow - o.b.hitAt < .25) { drawBomb(c, o.x, o.y, o.r, 0, o.b.type, tNow, o.b.hp); continue; } } if (state === 'play') hit(o.b, o); continue; }
      c.fillStyle = 'rgba(0,0,0,.15)'; c.beginPath(); c.ellipse(o.x, o.y + o.r * 1.3, o.r * .8, o.r * .2, 0, 0, 7); c.fill();
      drawBomb(c, o.x, o.y, o.r, 1 - o.p, o.b.type, tNow, o.b.hp);
      if (o.p > .75) { c.strokeStyle = `rgba(255,59,47,${(o.p - .75) * 3})`; c.lineWidth = 4; c.beginPath(); c.arc(o.x, o.y, o.r * 1.25, 0, 7); c.stroke(); }
    }
    // 조각
    parts = parts.filter(p => tNow - p.t < .7);
    parts.forEach(p => { const k = tNow - p.t; c.globalAlpha = 1 - k / .7; c.fillStyle = p.col; const s = p.big ? 7 : 5; c.fillRect(p.x + p.vx * k, p.y + p.vy * k + 200 * k * k * S, s, s); });
    c.globalAlpha = 1;
    pops = pops.filter(p => tNow - p.t < .8);
    pops.forEach(p => { const k = tNow - p.t; c.globalAlpha = 1 - k / .8; c.font = `${Math.round(28 * S + 10)}px Jua, sans-serif`; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = 'rgba(20,22,70,.8)'; c.strokeText(p.txt, p.x, p.y - k * 50); c.fillStyle = p.col; c.fillText(p.txt, p.x, p.y - k * 50); if (p.pts) { c.font = `${Math.round(18 * S + 8)}px Jua, sans-serif`; c.strokeText('+' + p.pts, p.x, p.y + 28 * S - k * 50); c.fillStyle = '#ffd447'; c.fillText('+' + p.pts, p.x, p.y + 28 * S - k * 50); } });
    c.globalAlpha = 1;
    if (!CO && state === 'play' && thrown >= cfg.count && !bombs.length && !hearts.length) levelDone();
  }
  let lastFired = -9;

  const key = e => { if (e.key === 'Escape' && state === 'play' && !CO) pause(); };
  window.addEventListener('keydown', key);
  function pause() {
    if (state !== 'play' || CO) return; state = 'pause';
    K('card').innerHTML = `<h3>잠깐 멈춤</h3><p>${L}단계 · 막은 폭탄 ${stopped}/${cfg.count}</p><div class="acts"><button class="go" data-a="resume">계속하기</button><button class="ghost" data-a="quit">그만하기</button></div>`;
    K('menu').hidden = false;
  }
  size(); hud();
  if (CO) {
    vs.on(coopMsg); CO.ev = coSchedule();
    L = CO.start; cfg = P(L); shields = 3; cracks = []; redrawCracks(); score = 0; runScore = 0; stopped = 0; thrown = 0;
    K('menu').hidden = true; state = 'play'; tNow = (Date.now() - vs.startAt) / 1000; hud();
    banner('다 같이 막아요!', `${CO.n}명 협동 · ${CO.start}~${CO.start + 4}단계`, 1800);
  } else menu();
  raf = requestAnimationFrame(frame);
  return { pause, onMute(on) { if (!on) bgmOff(); }, destroy() { bgmOff(); cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('keydown', key); clearTimeout(bannerT); if (!CO && (state === 'play' || state === 'pause')) finishRun(); } };
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.bomb = { mount };
})();

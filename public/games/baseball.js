/* 최씨네 게임장 · 4번타자인우 (야구 타격 게임) */
(() => {
const CSS = `
.bb{position:absolute;inset:0;overflow:hidden;background:#1d6b3a;font-family:Jua,sans-serif;color:#fff;user-select:none;-webkit-user-select:none}
.bb canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}
.bb .hud{position:absolute;left:0;right:0;top:0;display:flex;align-items:flex-start;gap:8px;padding:10px 12px;pointer-events:none;z-index:2}
.bb .hud[hidden]{display:none}
.bb .sbd{background:rgba(14,32,58,.86);border:2px solid rgba(255,255,255,.35);border-radius:14px;padding:6px 10px;display:grid;gap:3px;min-width:0}
.bb .sbd .tm{font-size:14px;color:#ffe27a;white-space:nowrap}
.bb .sbd .rs{font-size:24px;line-height:1;font-variant-numeric:tabular-nums;white-space:nowrap}
.bb .sbd .rs small{font-size:14px;color:#c8d6ff}
.bb .bcnt{background:rgba(14,32,58,.86);border:2px solid rgba(255,255,255,.35);border-radius:14px;padding:6px 10px;display:grid;grid-template-columns:auto auto;gap:2px 6px;align-items:center;font-size:14px}
.bb .bcnt i{display:inline-block;width:11px;height:11px;border-radius:50%;background:rgba(255,255,255,.22);margin-right:3px}
.bb .bcnt .b i.on{background:#5ee07a}.bb .bcnt .s i.on{background:#ffd23f}.bb .bcnt .o i.on{background:#ff5a5a}
.bb .sp{flex:1}
.bb .pbtn{pointer-events:auto;border:0;border-radius:12px;background:rgba(14,32,58,.86);color:#fff;width:44px;height:44px;display:grid;place-items:center;cursor:pointer}
.bb .pbtn svg{width:20px;height:20px}
.bb .big{position:absolute;left:0;right:0;top:34%;text-align:center;font-size:clamp(40px,11vw,68px);text-shadow:0 4px 0 rgba(10,30,60,.55),0 0 18px rgba(0,0,0,.25);pointer-events:none;z-index:2;line-height:1.1}
.bb .big small{display:block;font-size:clamp(17px,4.6vw,24px)}
.bb .tip{position:absolute;left:0;right:0;bottom:18px;text-align:center;font-size:17px;pointer-events:none;z-index:2;text-shadow:0 2px 0 rgba(0,0,0,.4);opacity:.95}
.bb .menu{position:absolute;inset:0;z-index:3;display:grid;place-items:center;padding:16px;overflow-y:auto;background:rgba(8,24,44,.45)}
.bb .menu[hidden]{display:none}
.bb .card{background:#fff;color:#1c2333;border-radius:24px;padding:20px 18px;max-width:420px;width:100%;text-align:center;box-shadow:0 10px 0 rgba(8,24,44,.35)}
.bb .card h3{margin:4px 0 6px;font-weight:400;font-size:clamp(30px,8vw,42px);line-height:1.05}
.bb .card p{margin:0 0 14px;font-size:16px;line-height:1.5;color:#3b4560}
.bb .card .logo{display:block;margin:0 auto 4px;width:220px;max-width:100%}
.bb .lv{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin:0 0 14px}
.bb .lv button{border:0;border-radius:14px;min-height:58px;font:inherit;font-size:21px;line-height:1;background:#1f5fae;color:#fff;box-shadow:0 4px 0 #123d73;cursor:pointer;display:grid;place-items:center;gap:2px;padding:6px 0}
.bb .lv button small{font-size:11px;color:#ffe27a;letter-spacing:1px}
.bb .lv button:disabled{background:#cfd5df;box-shadow:0 4px 0 #a9b1bf;cursor:default}
.bb .lv button.cur{outline:4px solid #ffb020;outline-offset:2px}
.bb .stars{display:flex;justify-content:center;gap:6px;margin:4px 0 8px}
.bb .stars svg{width:48px;height:48px}
.bb .acts{display:grid;gap:10px}
.bb .go{border:0;border-radius:16px;min-height:54px;font:inherit;font-size:21px;background:#e8433b;color:#fff;box-shadow:0 5px 0 #a8261f;cursor:pointer}
.bb .ghost{border:0;border-radius:16px;min-height:48px;font:inherit;font-size:18px;background:#EEF1FF;color:#1d2a7a;box-shadow:0 4px 0 #c3cbf2;cursor:pointer}
.bb .go:active,.bb .ghost:active,.bb .lv button:active{transform:translateY(3px)}
.bb .rule{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0 0 14px;font-size:14px;color:#3b4560;text-align:left}
.bb .rule span{background:#f2f5fb;border-radius:10px;padding:6px 8px}
.bb .rule b{color:#e8433b;font-weight:400}
`;
const GW = 360, GH = 640;
/* 상대 팀 10개 */
const TEAMS = [
  { n: '토끼팀', c: '#ff8fb8', d: '#d14f86', ear: 'rabbit' }, { n: '펭귄팀', c: '#3a4a66', d: '#1e2a40', ear: 0 },
  { n: '곰돌이팀', c: '#9a6a44', d: '#6a4428', ear: 'bear' }, { n: '여우팀', c: '#ff8a3a', d: '#c65a12', ear: 'fox' },
  { n: '판다팀', c: '#2a2a2a', d: '#111', ear: 'bear' }, { n: '부엉이팀', c: '#7a5cc8', d: '#4e3596', ear: 'owl' },
  { n: '고래팀', c: '#2f8fdc', d: '#1b5f9e', ear: 0 }, { n: '상어팀', c: '#5f7f9a', d: '#3a556c', ear: 'fin' },
  { n: '늑대팀', c: '#6b7280', d: '#3f4651', ear: 'fox' }, { n: '드래곤팀', c: '#d93a3a', d: '#8f1f1f', ear: 'horn' }
];
const TARGET = [1, 2, 2, 3, 3, 4, 4, 5, 5, 6];
const PTS = { 1: 100, 2: 200, 3: 300, 4: 500 };
const HIT_NAME = { 1: '안타!', 2: '2루타!', 3: '3루타!', 4: '홈런!!' };
const PLATE = { x: 180, y: 566 }, ZONE = { x0: 150, x1: 210, y0: 470, y1: 538 };
const MOUND = { x: 180, y: 318 };
const starSvg = on => `<svg viewBox="0 0 40 40" aria-hidden="true"><polygon points="20,3 25,15 38,15 27.5,23 31.5,36 20,28 8.5,36 12.5,23 2,15 15,15" fill="${on ? '#ffd23f' : 'none'}" stroke="${on ? '#f59e0b' : '#c9c3d8'}" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
const LOGO = `<svg class="logo" viewBox="0 0 220 120" aria-hidden="true"><circle cx="160" cy="58" r="40" fill="#fff" stroke="#d9dde6" stroke-width="3"/><path d="M132 30 q14 28 0 56 M188 30 q-14 28 0 56" fill="none" stroke="#e8433b" stroke-width="3" stroke-dasharray="5 4"/><rect x="14" y="40" width="118" height="15" rx="7.5" transform="rotate(-22 74 48)" fill="#c98a4a" stroke="#8a5528" stroke-width="3"/><text x="62" y="112" text-anchor="middle" font-family="Jua,sans-serif" font-size="30" fill="#1f5fae">4번타자</text><text x="160" y="72" text-anchor="middle" font-family="Jua,sans-serif" font-size="34" fill="#e8433b">인우</text></svg>`;

/* 단계 설정: 공 빠르기·변화구·볼 비율·타이밍 여유 */
function cfg(L) {
  return {
    T: Math.max(.52, 1.05 - (L - 1) * .055), // 던진 공이 홈까지 오는 시간(초)
    win: Math.max(.07, .135 - (L - 1) * .007), // 맞힐 수 있는 타이밍 폭(앞뒤, 초)
    ball: Math.min(.32, .12 + L * .02), // 볼(스트라이크 밖) 비율
    curve: L >= 3 ? Math.min(.45, .12 + L * .04) : 0, // 휘는 공
    change: L >= 5 ? Math.min(.3, .08 + (L - 5) * .05) : 0, // 느린 공
    help: L <= 3, // 타이밍 동그라미 도움
    glove: Math.min(.4, .05 + L * .035) // 수비가 잘 잡는 정도
  };
}

function mount(el, api) {
  if (!document.getElementById('bb-css')) { const s = document.createElement('style'); s.id = 'bb-css'; s.textContent = CSS; document.head.appendChild(s); }
  el.innerHTML = `<div class="bb"><canvas></canvas>
    <div class="hud" data-k="hud" hidden>
      <div class="sbd"><span class="tm" data-k="tm"></span><span class="rs" data-k="rs"></span></div>
      <div class="bcnt"><span>B</span><span class="b" data-k="cb"></span><span>S</span><span class="s" data-k="cs"></span><span>O</span><span class="o" data-k="co"></span></div>
      <span class="sp"></span>
      <button class="pbtn" data-a="pause" aria-label="잠깐 멈춤"><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="3" width="4" height="14" rx="1.5" fill="currentColor"/><rect x="12" y="3" width="4" height="14" rx="1.5" fill="currentColor"/></svg></button></div>
    <div class="big" data-k="big" aria-live="polite"></div>
    <div class="tip" data-k="tip" hidden>공이 오면 화면을 톡! 눌러 방망이를 휘둘러요</div>
    <div class="menu" data-k="menu"><div class="card" data-k="card"></div></div></div>`;
  const root = el.firstElementChild, q = s => root.querySelector(s), K = k => q(`[data-k="${k}"]`);
  const cv = q('canvas'), ctx = cv.getContext('2d'), sfx = api.sfx;
  let W = 0, H = 0, dpr = Math.min(matchMedia('(pointer:coarse)').matches ? 1.5 : 2, window.devicePixelRatio || 1), sc = 1, ox = 0, oy = 0, bgc = null;
  const data = () => api.data('baseball');
  let state = 'menu', L = 1, C = cfg(1), unlocked = 1, t = 0, last = 0, raf = 0;
  let runs = 0, outs = 0, balls = 0, strikes = 0, bases = [0, 0, 0], score = 0, hits = 0, homers = 0;
  let ph = 'idle', phT = 0, pitch = null, swing = null, fly = null, parts = [], pops = [], runners = [], flash = 0, shake = 0, crowd = 0, waitNext = 0;
  const team = () => TEAMS[L - 1];

  /* ---------- 배경 (한 번 그려 두기) ---------- */
  function paintBg() {
    bgc = document.createElement('canvas'); bgc.width = Math.ceil(W * dpr); bgc.height = Math.ceil(H * dpr);
    const c = bgc.getContext('2d'); c.setTransform(sc * dpr, 0, 0, sc * dpr, ox * dpr, oy * dpr);
    const Lx = -ox / sc, T = -oy / sc, R = (W - ox) / sc, B = (H - oy) / sc;
    // 하늘
    let g = c.createLinearGradient(0, T, 0, 120); g.addColorStop(0, '#4aa8ff'); g.addColorStop(1, '#bfe6ff'); c.fillStyle = g; c.fillRect(Lx, T, R - Lx, 140 - T);
    const cloud = (x, y, k) => { c.fillStyle = 'rgba(255,255,255,.95)'; [[0, 0, 14], [15, -7, 18], [33, 0, 14], [16, 5, 14]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(x + dx * k, y + dy * k, r * k, 0, 7); c.fill(); }); };
    cloud(40, 40, 1); cloud(250, 26, .8); cloud(150, 70, .6);
    // 관중석
    c.fillStyle = '#2c3e66'; c.beginPath(); c.moveTo(Lx, 150); c.lineTo(Lx, 70); c.quadraticCurveTo(180, 30, R, 70); c.lineTo(R, 150); c.fill();
    const cols = ['#ff6b6b', '#ffd23f', '#5ee07a', '#5ab0ff', '#ff9ad5', '#fff', '#ffa94d'];
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let row = 0; row < 7; row++) for (let x = Lx + 4; x < R; x += 9) {
      const y = 82 + row * 9 - Math.cos((x - 180) / 260) * 30 + 24;
      c.fillStyle = cols[Math.floor(rnd() * cols.length)]; c.beginPath(); c.arc(x + (row % 2) * 4, y, 3.2, 0, 7); c.fill();
    }
    // 전광판
    c.fillStyle = '#16233d'; c.fillRect(140, 44, 80, 30); c.fillStyle = '#ffd23f'; c.font = '15px Jua, sans-serif'; c.textAlign = 'center'; c.fillText('최씨네 구장', 180, 64);
    // 외야 담장
    c.fillStyle = '#1b4f8f'; c.beginPath(); c.moveTo(Lx, 172); c.quadraticCurveTo(180, 120, R, 172); c.lineTo(R, 186); c.quadraticCurveTo(180, 134, Lx, 186); c.fill();
    c.strokeStyle = '#ffd23f'; c.lineWidth = 2; c.beginPath(); c.moveTo(Lx, 172); c.quadraticCurveTo(180, 120, R, 172); c.stroke();
    // 잔디 (줄무늬)
    g = c.createLinearGradient(0, 150, 0, B); g.addColorStop(0, '#3fae5a'); g.addColorStop(1, '#2a8a45'); c.fillStyle = g;
    c.beginPath(); c.moveTo(Lx, 186); c.quadraticCurveTo(180, 134, R, 186); c.lineTo(R, B); c.lineTo(Lx, B); c.fill();
    c.save(); c.globalAlpha = .08; c.fillStyle = '#fff';
    for (let i = -6; i < 8; i += 2) { c.beginPath(); c.moveTo(PLATE.x, PLATE.y); c.lineTo(180 + i * 60, 150); c.lineTo(180 + (i + 1) * 60, 150); c.fill(); }
    c.restore();
    // 내야 흙
    c.fillStyle = '#d99a5b'; c.beginPath(); c.moveTo(PLATE.x, PLATE.y + 30); c.lineTo(330, 372); c.quadraticCurveTo(180, 214, 30, 372); c.closePath(); c.fill();
    c.fillStyle = '#3fae5a'; c.beginPath(); c.moveTo(PLATE.x, 512); c.lineTo(278, 372); c.lineTo(180, 290); c.lineTo(82, 372); c.closePath(); c.fill();
    // 파울 라인
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(PLATE.x, PLATE.y); c.lineTo(R + 40, 120); c.moveTo(PLATE.x, PLATE.y); c.lineTo(Lx - 40, 120); c.stroke();
    // 마운드
    c.fillStyle = '#d99a5b'; c.beginPath(); c.ellipse(MOUND.x, MOUND.y + 6, 30, 10, 0, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.fillRect(MOUND.x - 7, MOUND.y + 3, 14, 3);
    // 베이스
    const base = (x, y, k) => { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x, y - 5 * k); c.lineTo(x + 8 * k, y); c.lineTo(x, y + 5 * k); c.lineTo(x - 8 * k, y); c.fill(); };
    base(278, 372, 1); base(180, 290, .8); base(82, 372, 1);
    // 타석 흙과 홈플레이트
    c.fillStyle = '#d99a5b'; c.beginPath(); c.ellipse(PLATE.x, PLATE.y + 8, 92, 34, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.strokeRect(PLATE.x - 74, PLATE.y - 16, 46, 46); c.strokeRect(PLATE.x + 28, PLATE.y - 16, 46, 46);
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(PLATE.x - 18, PLATE.y); c.lineTo(PLATE.x + 18, PLATE.y); c.lineTo(PLATE.x + 18, PLATE.y + 8); c.lineTo(PLATE.x, PLATE.y + 16); c.lineTo(PLATE.x - 18, PLATE.y + 8); c.closePath(); c.fill();
  }
  function size() {
    const r = root.getBoundingClientRect(); W = r.width; H = r.height; if (!W || !H) return;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    sc = Math.min(W / GW, H / GH); ox = (W - GW * sc) / 2; oy = (H - GH * sc) / 2;
    paintBg();
  }

  /* ---------- HUD ---------- */
  const dots = (n, max) => Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
  function hud() {
    K('tm').textContent = `${L}단계 · ${team().n}`;
    K('rs').innerHTML = `${runs}점 <small>/ 목표 ${TARGET[L - 1]}점</small>`;
    K('cb').innerHTML = dots(balls, 3); K('cs').innerHTML = dots(strikes, 2); K('co').innerHTML = dots(outs, 2);
  }
  let bannerT = 0;
  function banner(a, b, ms = 1300) { const e = K('big'); e.innerHTML = `${a}${b ? `<small>${b}</small>` : ''}`; clearTimeout(bannerT); bannerT = setTimeout(() => e.innerHTML = '', ms); }

  /* ---------- 메뉴 ---------- */
  function menu() {
    state = 'menu'; K('hud').hidden = true; K('tip').hidden = true; unlocked = Math.min(10, Math.max(1, data().lvl || 1));
    const st = data().st || [];
    K('card').innerHTML = `${LOGO}<p>상대 투수의 공을 보고 딱 맞춰 톡! 휘둘러요.<br>아웃 3개가 되기 전에 목표 점수를 내면 이겨요.</p>
      <div class="rule"><span><b>스트라이크</b> 3개면 아웃</span><span><b>볼</b> 4개면 1루로</span><span>너무 일찍·늦게 치면 <b>파울</b></span><span>딱 맞으면 <b>홈런!</b></span></div>
      <div class="lv">${Array.from({ length: 10 }, (_, i) => `<button data-l="${i + 1}" ${i + 1 > unlocked ? 'disabled' : ''} class="${i + 1 === unlocked ? 'cur' : ''}" aria-label="${i + 1}단계 ${TEAMS[i].n}${i + 1 > unlocked ? ' 잠김' : ''}">${i + 1}<small>${'★'.repeat(st[i] || 0)}</small></button>`).join('')}</div>
      <div class="acts"><button class="go" data-l="${unlocked}">${unlocked}단계 ${TEAMS[unlocked - 1].n}와 경기 시작!</button></div>`;
    K('menu').hidden = false; q('.go').focus({ preventScroll: true });
  }
  K('card').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    sfx.tone([880], .03, 'square', .04);
    if (b.dataset.l) return startLevel(+b.dataset.l);
    const a = b.dataset.a;
    if (a === 'retry') startLevel(L);
    else if (a === 'next') startLevel(L + 1);
    else if (a === 'menu') menu();
    else if (a === 'resume') { K('menu').hidden = true; state = 'play'; last = 0; }
    else if (a === 'quit') api.exit();
  });
  function startLevel(l) {
    L = l; C = cfg(L); won = false; runs = 0; outs = 0; balls = 0; strikes = 0; bases = [0, 0, 0]; score = 0; hits = 0; homers = 0;
    parts = []; pops = []; runners = []; fly = null; pitch = null; swing = null;
    K('menu').hidden = true; K('hud').hidden = false; K('tip').hidden = !C.help; state = 'play'; t = 0; last = 0;
    hud(); banner(`${L}단계`, `${team().n}와 경기! 목표 ${TARGET[L - 1]}점`, 1700);
    sfx.tone([523, 659, 784], .09, 'triangle', .1);
    setPhase('wait', 1.8);
  }
  function setPhase(p, wait = 0) { ph = p; phT = t; waitNext = wait; }
  function pause() {
    if (state !== 'play') return; state = 'pause';
    K('card').innerHTML = `<h3>잠깐 멈춤</h3><p>${L}단계 · ${runs}점 / 목표 ${TARGET[L - 1]}점</p><div class="acts"><button class="go" data-a="resume">계속하기</button><button class="ghost" data-a="menu">단계 고르기</button><button class="ghost" data-a="quit">그만하기</button></div>`;
    K('menu').hidden = false; q('.go').focus({ preventScroll: true });
  }
  q('[data-a=pause]').addEventListener('click', pause);
  const onVis = () => { if (document.hidden) pause(); };
  document.addEventListener('visibilitychange', onVis);

  /* ---------- 투구 ---------- */
  function newPitch() {
    const r = Math.random();
    let kind = 'fast';
    if (r < C.change) kind = 'change'; else if (r < C.change + C.curve) kind = 'curve';
    const isBall = Math.random() < C.ball;
    let tx = ZONE.x0 + 8 + Math.random() * (ZONE.x1 - ZONE.x0 - 16), ty = ZONE.y0 + 8 + Math.random() * (ZONE.y1 - ZONE.y0 - 16);
    if (isBall) { const side = Math.random(); if (side < .4) tx = ZONE.x0 - 26 - Math.random() * 20; else if (side < .8) tx = ZONE.x1 + 26 + Math.random() * 20; else ty = ZONE.y1 + 34; }
    const T = C.T * (kind === 'change' ? 1.35 : kind === 'curve' ? 1.08 : 1) * (.94 + Math.random() * .12);
    const bend = kind === 'curve' ? (Math.random() < .5 ? -1 : 1) * (36 + L * 3) : 0;
    pitch = { kind, isBall, tx, ty, T, bend, rel: 0, done: false, swung: false };
  }
  function ballPos(p) {
    // p: 0 손을 떠남 → 1 홈플레이트 도착. 가까워질수록 빨라 보이게
    const e = Math.pow(p, 1.7), rx = MOUND.x + 10, ry = MOUND.y - 30;
    const x = rx + (pitch.tx - rx) * e - pitch.bend * (1 - p) * p * 1.2 + pitch.bend * Math.pow(p, 3) * 0;
    const y = ry + (pitch.ty - ry) * e - Math.sin(Math.PI * p) * 18;
    return { x, y, r: 2.4 + 8.5 * e };
  }
  /* ---------- 스윙 ---------- */
  function doSwing() {
    if (state !== 'play' || swing && t - swing.t0 < .45) return;
    swing = { t0: t };
    sfx.noise(.12, .12, 1800);
    if (ph !== 'pitch' || !pitch || pitch.swung || pitch.done) return;
    pitch.swung = true;
    const hitT = t + .07, arrive = pitch.rel + pitch.T, diff = hitT - arrive, w = C.win;
    const ad = Math.abs(diff);
    if (ad > w * 1.55) return; // 헛스윙: 공이 오면 스트라이크로 처리
    pitch.contact = { diff, ad };
  }
  cv.addEventListener('pointerdown', e => { e.preventDefault(); doSwing(); });
  const key = e => { if ((e.key === ' ' || e.key === 'Enter') && state === 'play') { e.preventDefault(); if (!e.repeat) doSwing(); } if (e.key === 'Escape' || e.key === 'p') pause(); };
  window.addEventListener('keydown', key);

  /* ---------- 결과 처리 ---------- */
  function resolveContact() {
    const { diff, ad } = pitch.contact, w = C.win, qual = 1 - Math.min(1, ad / w);
    pitch.done = true;
    // 맞은 방향: 일찍 치면 왼쪽(당겨 치기), 늦으면 오른쪽
    const ang = Math.max(-1, Math.min(1, diff / (w * 1.4))) * .95;
    sfx.noise(.08, .35, 3200); sfx.tone([1568], .03, 'square', .05); flash = t; shake = t;
    if (ad > w) { // 파울
      if (strikes < 2) strikes++;
      startFly({ ang: ang > 0 ? 1.35 : -1.35, dist: .55 + Math.random() * .3, h: .8, res: 'foul' });
      return;
    }
    if (pitch.isBall && qual < .6) { startFly({ ang, dist: .25, h: .2, res: 'out', how: '땅볼' }); return; }
    const luck = Math.random();
    let bases_ = 0;
    if (qual > .82) bases_ = luck < .62 + L * .01 ? 4 : 3;
    else if (qual > .6) bases_ = luck < .45 ? 2 : luck < .55 ? 3 : luck < .92 ? 1 : 0;
    else if (qual > .3) bases_ = luck < .55 - C.glove * .5 ? 1 : 0;
    else bases_ = luck < .18 ? 1 : 0;
    if (bases_ === 0) { const hi = Math.random() < .55; startFly({ ang, dist: hi ? .55 + qual * .3 : .3, h: hi ? 1 : .15, res: 'out', how: hi ? '뜬공' : '땅볼' }); return; }
    startFly({ ang, dist: bases_ === 4 ? 1.25 : bases_ === 3 ? .95 : bases_ === 2 ? .82 : .58, h: bases_ === 4 ? 1.3 : bases_ === 1 ? .35 : .7, res: 'hit', n: bases_ });
  }
  function startFly(f) {
    f.t0 = t; f.dur = f.res === 'hit' && f.n === 4 ? 2.1 : f.res === 'foul' ? 1.1 : 1.4;
    // 땅 위 도착점
    const D = f.dist * 470, a = -Math.PI / 2 + f.ang * .78;
    f.ex = PLATE.x + Math.cos(a) * D * .78; f.ey = PLATE.y - 40 + Math.sin(a) * D * .9;
    if (f.res === 'hit' && f.n === 4) { f.ex = PLATE.x + Math.cos(a) * 250; f.ey = 96; }
    if (f.res === 'out') { f.fx = f.ex; f.fy = f.ey; }
    fly = f; setPhase('fly');
  }
  function endFly() {
    const f = fly; fly = null;
    if (f.res === 'foul') { banner('파울!', strikes >= 2 ? '스트라이크 2개에서는 아웃이 안 돼요' : '', 1000); hud(); return nextPitch(1); }
    if (f.res === 'out') { strikes = 0; balls = 0; out(`${f.how} 아웃`); return; }
    // 안타
    const n = f.n; hits++; if (n === 4) homers++;
    score += PTS[n]; strikes = 0; balls = 0;
    const scored = advance(n, false);
    if (n === 4) { crowd = t; for (let i = 0; i < 40; i++) { const a = Math.random() * 6.28, v = 80 + Math.random() * 200; parts.push({ x: 180, y: 160, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t0: t, life: 1.4, star: 1, col: ['#ffd23f', '#ff6b6b', '#5ab0ff', '#fff', '#ff9ad5'][i % 5] }); } sfx.tone([523, 659, 784, 1046, 1318], .09, 'triangle', .13); }
    else sfx.tone([659, 880], .07, 'triangle', .1);
    banner(HIT_NAME[n], scored ? `${scored}점 들어왔어요!` : '', n === 4 ? 1900 : 1300);
    hud(); afterPlay();
  }
  function advance(n, walk) {
    let scored = 0;
    if (walk) { // 밀어내기
      if (bases[0]) { if (bases[1]) { if (bases[2]) scored++; bases[2] = 1; } bases[1] = 1; } bases[0] = 1;
    } else {
      for (let b = 2; b >= 0; b--) if (bases[b]) { bases[b] = 0; const to = b + n; if (to >= 3) scored++; else bases[to] = 1; }
      if (n >= 4) scored++; else bases[n - 1] = 1;
    }
    if (scored) { runs += scored; score += scored * 200; for (let i = 0; i < scored; i++) pops.push({ x: 300, y: 120 + i * 24, txt: '+1점', col: '#ffe27a', t0: t + i * .15 }); }
    return scored;
  }
  function out(how) {
    outs++; sfx.tone([392, 330], .1, 'triangle', .08);
    banner(how, outs >= 3 ? '' : `아웃 ${outs}개`, 1200); hud();
    if (outs >= 3) { setPhase('end', 1.4); return; }
    afterPlay();
  }
  function afterPlay() {
    if (runs >= TARGET[L - 1] && !won) { won = true; banner('목표 달성!', '아웃 3개까지 점수를 더 낼 수 있어요', 1800); sfx.tone([784, 988, 1175], .08, 'triangle', .1); }
    nextPitch(1.5);
  }
  let won = false;
  function nextPitch(wait) { pitch = null; setPhase('wait', wait); }
  function noSwingResult() {
    pitch.done = true;
    sfx.noise(.06, .25, 500);
    if (pitch.isBall && !pitch.swung) {
      balls++;
      if (balls >= 4) { balls = 0; strikes = 0; const s = advance(1, true); banner('볼넷!', s ? '밀어내기 1점!' : '1루로 걸어가요', 1200); hud(); return afterPlay(); }
      banner('볼', '', 600); hud(); return nextPitch(1);
    }
    strikes++;
    if (strikes >= 3) { strikes = 0; balls = 0; hud(); return out(pitch.swung ? '헛스윙 삼진' : '삼진 아웃'); }
    banner(pitch.swung ? '헛스윙!' : '스트라이크!', '', 700); hud(); nextPitch(1);
  }

  /* ---------- 끝 ---------- */
  function finish() {
    state = 'over'; K('tip').hidden = true;
    const tg = TARGET[L - 1], stars = runs >= tg + 4 ? 3 : runs >= tg + 2 ? 2 : runs >= tg ? 1 : 0;
    const st = (data().st || []).slice(); st[L - 1] = Math.max(st[L - 1] || 0, stars);
    if (stars > 0 && L >= unlocked && L < 10) unlocked = L + 1;
    const lvl = Math.max(data().lvl || 1, unlocked);
    if (score > 0) api.result('baseball', score, { lvl, st, hr: (data().hr || 0) + homers }); else api.save('baseball', { lvl, st });
    sfx.tone(stars ? [523, 659, 784, 1046] : [392, 330, 262], .12, 'triangle', .1);
    K('hud').hidden = true;
    K('card').innerHTML = `<h3>${stars ? (L >= 10 ? '최고의 4번 타자!' : `${team().n}에 이겼어요!`) : '아깝게 졌어요'}</h3>
      <div class="stars">${[1, 2, 3].map(i => starSvg(i <= stars)).join('')}</div>
      <p>${runs}점 (목표 ${tg}점) · 안타 ${hits}개${homers ? ` · 홈런 ${homers}개` : ''}<br>점수 ${score.toLocaleString('ko-KR')}</p>
      <div class="acts">${stars && L < 10 ? `<button class="go" data-a="next">${L + 1}단계 ${TEAMS[L].n}와 경기</button>` : `<button class="go" data-a="retry">다시 도전</button>`}
      ${stars && L < 10 ? '<button class="ghost" data-a="retry">이 단계 다시</button>' : ''}<button class="ghost" data-a="menu">단계 고르기</button></div>`;
    K('menu').hidden = false; q('.go').focus({ preventScroll: true });
  }

  /* ---------- 진행 ---------- */
  function update(dt) {
    t += dt;
    if (ph === 'wait' && t - phT > waitNext) { newPitch(); setPhase('windup'); }
    else if (ph === 'windup' && t - phT > .75) { pitch.rel = t; setPhase('pitch'); sfx.noise(.18, .08, 900); }
    else if (ph === 'pitch') {
      const p = (t - pitch.rel) / pitch.T;
      if (pitch.contact && t >= pitch.rel + pitch.T + pitch.contact.diff - .005) resolveContact();
      else if (p >= 1.08 && !pitch.done) noSwingResult();
    } else if (ph === 'fly' && fly && t - fly.t0 > fly.dur) endFly();
    else if (ph === 'end' && t - phT > waitNext) { ph = 'idle'; finish(); }
    parts = parts.filter(p => t - p.t0 < p.life);
    pops = pops.filter(p => t - p.t0 < 1.1);
  }

  /* ---------- 그리기 ---------- */
  function star(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); }
  function drawPitcher(c) {
    const tm = team(), x = MOUND.x, y = MOUND.y;
    let k = 0; if (ph === 'windup') k = (t - phT) / .75; else if (ph === 'pitch') k = 1 + Math.min(1, (t - pitch.rel) / .25);
    const lean = k < 1 ? -Math.sin(k * Math.PI) * .18 : (2 - k) * .25;
    c.save(); c.translate(x, y); c.rotate(lean);
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, 2, 13, 4, 0, 0, 7); c.fill();
    c.fillStyle = '#f2f2f2'; c.fillRect(-7, -16, 5, 16); c.fillRect(2, -16, 5, 16); // 다리
    c.fillStyle = tm.c; c.beginPath(); c.roundRect(-10, -36, 20, 22, 6); c.fill(); // 몸통
    // 팔
    const armA = k < 1 ? -2.6 + k * 1.2 : -1.4 + (k - 1) * 2.4;
    c.strokeStyle = tm.c; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(8, -32); c.lineTo(8 + Math.cos(armA) * 13, -32 + Math.sin(armA) * 13); c.stroke();
    c.beginPath(); c.moveTo(-8, -32); c.lineTo(-15, -24); c.stroke();
    c.fillStyle = '#7a4a22'; c.beginPath(); c.arc(-16, -23, 4.5, 0, 7); c.fill(); // 글러브
    if (ph === 'windup' || (ph === 'wait' && pitch == null)) { c.fillStyle = '#fff'; c.beginPath(); c.arc(8 + Math.cos(armA) * 14, -32 + Math.sin(armA) * 14, 2.2, 0, 7); c.fill(); }
    c.fillStyle = '#ffd9b8'; c.beginPath(); c.arc(0, -44, 9, 0, 7); c.fill(); // 얼굴
    c.fillStyle = '#2a1c10'; c.beginPath(); c.arc(-3, -44, 1.3, 0, 7); c.arc(3, -44, 1.3, 0, 7); c.fill();
    c.fillStyle = tm.d; c.beginPath(); c.arc(0, -48, 9.5, Math.PI, 0); c.fill(); c.fillRect(-1, -49, 13, 3); // 모자
    if (tm.ear === 'rabbit') { c.fillStyle = tm.d; c.beginPath(); c.ellipse(-5, -62, 3, 8, -.2, 0, 7); c.ellipse(5, -62, 3, 8, .2, 0, 7); c.fill(); }
    if (tm.ear === 'bear' || tm.ear === 'owl') { c.fillStyle = tm.d; c.beginPath(); c.arc(-8, -55, 3.6, 0, 7); c.arc(8, -55, 3.6, 0, 7); c.fill(); }
    if (tm.ear === 'fox') { c.fillStyle = tm.d; c.beginPath(); c.moveTo(-10, -53); c.lineTo(-6, -64); c.lineTo(-2, -55); c.moveTo(10, -53); c.lineTo(6, -64); c.lineTo(2, -55); c.fill(); }
    if (tm.ear === 'fin') { c.fillStyle = tm.d; c.beginPath(); c.moveTo(-4, -56); c.lineTo(2, -68); c.lineTo(6, -56); c.fill(); }
    if (tm.ear === 'horn') { c.fillStyle = '#ffe27a'; c.beginPath(); c.moveTo(-8, -54); c.lineTo(-6, -64); c.lineTo(-3, -55); c.moveTo(8, -54); c.lineTo(6, -64); c.lineTo(3, -55); c.fill(); }
    c.restore();
  }
  function drawFielders(c) {
    const tm = team(), spots = [[278, 352], [228, 312], [132, 312], [86, 352], [70, 210], [180, 190], [290, 210]];
    spots.forEach(([x, y], i) => {
      let fx = x, fy = y;
      if (fly && fly.res === 'out') { const near = spots.reduce((b, s, j) => Math.hypot(s[0] - fly.fx, s[1] - fly.fy) < Math.hypot(spots[b][0] - fly.fx, spots[b][1] - fly.fy) ? j : b, 0); if (near === i) { const k = Math.min(1, (t - fly.t0) / (fly.dur * .9)); fx = x + (fly.fx - x) * k; fy = y + (fly.fy - y) * k; } }
      const s = .55 + (fy - 180) / 400 * .4;
      c.save(); c.translate(fx, fy); c.scale(s, s);
      c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, 1, 10, 3, 0, 0, 7); c.fill();
      c.fillStyle = '#eee'; c.fillRect(-5, -11, 4, 11); c.fillRect(1, -11, 4, 11);
      c.fillStyle = tm.c; c.beginPath(); c.roundRect(-7, -26, 14, 16, 5); c.fill();
      c.fillStyle = '#ffd9b8'; c.beginPath(); c.arc(0, -31, 6.5, 0, 7); c.fill();
      c.fillStyle = tm.d; c.beginPath(); c.arc(0, -34, 7, Math.PI, 0); c.fill();
      c.restore();
    });
  }
  /* 인우: 뒤에서 본 모습, 등번호 4 */
  function drawBatter(c) {
    const x = PLATE.x - 52, y = PLATE.y + 26;
    let sw = 0; if (swing) { const a = t - swing.t0; sw = a < .16 ? a / .16 : a < .45 ? 1 : Math.max(0, 1 - (a - .45) / .3); }
    c.save(); c.translate(x, y);
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, 4, 30, 8, 0, 0, 7); c.fill();
    // 다리
    c.fillStyle = '#e9edf3'; c.beginPath(); c.roundRect(-16, -38, 12, 38, 5); c.roundRect(4, -38, 12, 38, 5); c.fill();
    c.fillStyle = '#1f2f5a'; c.beginPath(); c.roundRect(-19, -6, 16, 9, 4); c.roundRect(3, -6, 16, 9, 4); c.fill();
    // 몸통 (스윙하면 돌아감)
    const tw = 1 - sw * .25;
    c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(-22 * tw, -82, 44 * tw, 48, 12); c.fill();
    c.strokeStyle = '#1f5fae'; c.lineWidth = 3; c.beginPath(); c.roundRect(-22 * tw, -82, 44 * tw, 48, 12); c.stroke();
    if (sw < .5) { c.fillStyle = '#1f5fae'; c.font = '26px Jua, sans-serif'; c.textAlign = 'center'; c.fillText('4', 0, -48); c.font = '11px Jua, sans-serif'; c.fillText('인우', 0, -68); }
    c.fillStyle = '#e8433b'; c.fillRect(-22 * tw, -40, 44 * tw, 5);
    // 방망이와 팔: 어깨 위 → 앞으로 휘둘러 감
    const ang = -2.25 + sw * 3.4, hx = 14 - sw * 18, hy = -70 + sw * 12;
    c.strokeStyle = '#ffd9b8'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14 * tw, -74); c.lineTo(hx, hy); c.moveTo(14 * tw, -74); c.lineTo(hx + 2, hy + 3); c.stroke();
    c.save(); c.translate(hx, hy); c.rotate(ang);
    const g = c.createLinearGradient(0, 0, 70, 0); g.addColorStop(0, '#8a5528'); g.addColorStop(.3, '#c98a4a'); g.addColorStop(1, '#e0a868'); c.fillStyle = g;
    c.beginPath(); c.moveTo(0, -3); c.lineTo(62, -6.5); c.quadraticCurveTo(70, 0, 62, 6.5); c.lineTo(0, 3); c.closePath(); c.fill();
    c.fillStyle = '#2a1c10'; c.fillRect(-3, -3.5, 6, 7);
    c.restore();
    if (sw > .2 && sw < 1 && swing && t - swing.t0 < .2) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 10; c.beginPath(); c.arc(hx, hy, 58, -2.2, -2.2 + sw * 3.2); c.stroke(); }
    // 머리 (헬멧, 뒤에서)
    c.fillStyle = '#ffd9b8'; c.beginPath(); c.arc(0, -96, 15, 0, 7); c.fill();
    c.fillStyle = '#1f5fae'; c.beginPath(); c.arc(0, -99, 17, Math.PI * 1.02, Math.PI * 1.98); c.lineTo(17, -92); c.lineTo(-17, -92); c.closePath(); c.fill();
    c.fillStyle = '#16447e'; c.beginPath(); c.ellipse(15, -92, 7, 9, 0, 0, 7); c.fill(); // 귀 덮개
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-6, -108, 6, 3, -.4, 0, 7); c.fill();
    c.restore();
  }
  function draw() {
    const c = ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (bgc) c.drawImage(bgc, 0, 0); else { c.fillStyle = '#2a8a45'; c.fillRect(0, 0, cv.width, cv.height); }
    let sx = 0; if (shake && t - shake < .2) sx = Math.sin((t - shake) * 70) * 4 * (1 - (t - shake) / .2);
    c.setTransform(sc * dpr, 0, 0, sc * dpr, (ox + sx) * dpr, oy * dpr);
    // 홈런 때 관중 들썩
    if (crowd && t - crowd < 2) { c.fillStyle = `rgba(255,230,120,${.25 * (1 - (t - crowd) / 2) * (1 + Math.sin(t * 20)) / 2})`; c.fillRect(-ox / sc, 70, GW + 2 * ox / sc, 90); }
    // 미니 다이아몬드(주자)
    const dx = 312, dy = 104, bs = 12;
    const bpos = [[dx + bs, dy], [dx, dy - bs], [dx - bs, dy]];
    c.fillStyle = 'rgba(14,32,58,.75)'; c.beginPath(); c.roundRect(dx - 30, dy - 28, 60, 48, 10); c.fill();
    bpos.forEach(([x, y], i) => { c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillStyle = bases[i] ? '#ffd23f' : 'rgba(255,255,255,.3)'; c.fillRect(-5, -5, 10, 10); c.restore(); });
    c.save(); c.translate(dx, dy + bs); c.rotate(Math.PI / 4); c.fillStyle = '#fff'; c.fillRect(-4, -4, 8, 8); c.restore();
    drawFielders(c);
    if (state !== 'menu') drawPitcher(c);
    // 스트라이크 존과 타이밍 도움
    if (ph === 'pitch' && pitch && !pitch.done) {
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.setLineDash([6, 5]); c.strokeRect(ZONE.x0, ZONE.y0, ZONE.x1 - ZONE.x0, ZONE.y1 - ZONE.y0); c.setLineDash([]);
      const p = (t - pitch.rel) / pitch.T;
      if (C.help && p < 1) { const b = ballPos(1); c.strokeStyle = `rgba(255,226,122,${.4 + p * .5})`; c.lineWidth = 3; c.beginPath(); c.arc(b.x, b.y, 10 + (1 - p) * 46, 0, 7); c.stroke(); c.fillStyle = 'rgba(255,226,122,.35)'; c.beginPath(); c.arc(b.x, b.y, 10, 0, 7); c.fill(); }
    }
    // 던진 공
    if (ph === 'pitch' && pitch && !pitch.done) {
      const p = Math.min(1.08, (t - pitch.rel) / pitch.T), b = ballPos(p);
      c.fillStyle = 'rgba(0,0,0,.15)'; c.beginPath(); c.ellipse(b.x, Math.min(PLATE.y + 10, b.y + 30 * p + 8), b.r, b.r * .35, 0, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fill();
      c.strokeStyle = '#e8433b'; c.lineWidth = Math.max(1, b.r * .16); c.beginPath(); c.arc(b.x - b.r * .55, b.y, b.r * .6, -.9, .9); c.arc(b.x + b.r * .55, b.y, b.r * .6, Math.PI - .9, Math.PI + .9); c.stroke();
    }
    // 맞은 공
    if (fly) {
      const k = Math.min(1, (t - fly.t0) / fly.dur), e = fly.res === 'out' && fly.how === '땅볼' ? k : 1 - Math.pow(1 - k, 1.6);
      const x = PLATE.x - 20 + (fly.ex - PLATE.x + 20) * e, gy = PLATE.y - 40 + (fly.ey - PLATE.y + 40) * e, hgt = Math.sin(Math.PI * Math.min(1, k * (fly.n === 4 ? .8 : 1))) * 190 * fly.h;
      const r = Math.max(2, 9 - e * 6.5);
      c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(x, gy, r, r * .4, 0, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x, gy - hgt, r, 0, 7); c.fill();
      if (k < .5) { c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = r * .9; c.beginPath(); c.moveTo(x, gy - hgt); const k2 = Math.max(0, k - .08), e2 = 1 - Math.pow(1 - k2, 1.6); c.lineTo(PLATE.x - 20 + (fly.ex - PLATE.x + 20) * e2, PLATE.y - 40 + (fly.ey - PLATE.y + 40) * e2 - Math.sin(Math.PI * k2) * 190 * fly.h); c.stroke(); }
    }
    drawBatter(c);
    if (flash && t - flash < .12) { c.fillStyle = `rgba(255,255,255,${.5 * (1 - (t - flash) / .12)})`; c.beginPath(); c.arc(PLATE.x - 6, PLATE.y - 44, 46, 0, 7); c.fill(); star(c, PLATE.x - 6, PLATE.y - 44, 26, 'rgba(255,226,122,.9)'); }
    parts.forEach(p => { const a = t - p.t0, k = a / p.life; c.globalAlpha = 1 - k; star(c, p.x + p.vx * a, p.y + p.vy * a + 140 * a * a, 6, p.col); });
    c.globalAlpha = 1;
    pops.forEach(p => { if (t < p.t0) return; const k = (t - p.t0) / 1.1; c.globalAlpha = k > .7 ? (1 - k) / .3 : 1; c.font = '22px Jua, sans-serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = 'rgba(14,32,58,.85)'; c.strokeText(p.txt, p.x, p.y - k * 30); c.fillStyle = p.col; c.fillText(p.txt, p.x, p.y - k * 30); });
    c.globalAlpha = 1;
  }
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(.05, (ts - last) / 1000) : 0; last = ts;
    if (state === 'play') update(dt); else if (state === 'menu' || state === 'over') t += dt;
    if (W) draw();
  }

  const ro = new ResizeObserver(size); ro.observe(root); size();
  menu();
  raf = requestAnimationFrame(frame);
  return { pause, destroy() { clearTimeout(bannerT); cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('keydown', key); document.removeEventListener('visibilitychange', onVis); } };
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.baseball = { mount };
})();

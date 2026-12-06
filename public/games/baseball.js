/* 최씨네 게임장 · 4번타자인우 (야구 타격 게임, 옆에서 보는 가로 화면) */
(() => {
const CSS = `
html[data-game=baseball] #play .pbar{display:none}
html[data-game=baseball] #play{background:#0d1b3d}
.bb{position:absolute;left:0;top:0;overflow:hidden;background:#0d1b3d;font-family:Jua,sans-serif;color:#fff;user-select:none;-webkit-user-select:none;--u:3.6px}
.bb canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}
.bb .hud{position:absolute;inset:0;pointer-events:none;z-index:2}
.bb .hud[hidden]{display:none}
.bb .sbd{position:absolute;left:calc(var(--u)*2.6);top:calc(var(--u)*2.6);display:flex;gap:calc(var(--u)*1.2);align-items:stretch;background:linear-gradient(#1a2f66,#0f1f48);border:2px solid rgba(140,180,255,.55);border-radius:calc(var(--u)*2.6);padding:calc(var(--u)*1.2) calc(var(--u)*1.8);box-shadow:0 4px 14px rgba(0,0,0,.35)}
.bb .inn{display:grid;align-content:center;font-size:calc(var(--u)*3.6);color:#ffe27a;padding-right:calc(var(--u)*1.2);border-right:1px solid rgba(255,255,255,.2);white-space:nowrap}
.bb .tms{display:grid;gap:calc(var(--u)*.6)}
.bb .tms div{display:flex;align-items:center;gap:calc(var(--u)*1.4);font-size:calc(var(--u)*4.4);line-height:1;font-variant-numeric:tabular-nums;white-space:nowrap}
.bb .tms b{display:inline-grid;place-items:center;min-width:calc(var(--u)*6.4);height:calc(var(--u)*5.2);border-radius:calc(var(--u)*1.2);font-weight:400;font-size:calc(var(--u)*3.2);padding:0 calc(var(--u)*1)}
.bb .tms .me b{background:linear-gradient(#ff5a4e,#c8231a)}.bb .tms .op b{background:linear-gradient(#5b8cff,#2a4fc4)}
.bb .tms small{font-size:calc(var(--u)*2.8);color:#c8d6ff}
.bb .bso{display:grid;grid-template-columns:auto auto;gap:calc(var(--u)*.5) calc(var(--u)*1);align-content:center;font-size:calc(var(--u)*3);padding-left:calc(var(--u)*1.2);border-left:1px solid rgba(255,255,255,.2)}
.bb .bso span{white-space:nowrap}
.bb .bso i{display:inline-block;width:calc(var(--u)*2.6);height:calc(var(--u)*2.6);border-radius:50%;background:rgba(255,255,255,.2);margin-right:calc(var(--u)*.6);vertical-align:middle}
.bb .bso .b i.on{background:#43e06b;box-shadow:0 0 6px #43e06b}.bb .bso .s i.on{background:#ffd23f;box-shadow:0 0 6px #ffd23f}.bb .bso .o i.on{background:#ff4a4a;box-shadow:0 0 6px #ff4a4a}
.bb .dia{width:calc(var(--u)*12);height:calc(var(--u)*12);align-self:center}
.bb .pz{position:absolute;right:calc(var(--u)*2.6);top:calc(var(--u)*2.6);pointer-events:auto;border:2px solid rgba(140,180,255,.55);border-radius:50%;background:linear-gradient(#1a2f66,#0f1f48);color:#fff;width:calc(var(--u)*11);height:calc(var(--u)*11);display:grid;place-items:center;cursor:pointer}
.bb .pz svg{width:42%;height:42%}
.bb .pt{position:absolute;left:50%;top:calc(var(--u)*3);transform:translateX(-50%);font-size:calc(var(--u)*4.4);padding:calc(var(--u)*.8) calc(var(--u)*3.6);border-radius:999px;background:rgba(10,24,60,.75);border:2px solid rgba(255,255,255,.35);opacity:0;transition:opacity .2s;white-space:nowrap}
.bb .pt.on{opacity:1}
.bb .btns{position:absolute;right:calc(var(--u)*3);bottom:calc(var(--u)*3);display:flex;align-items:flex-end;gap:calc(var(--u)*2.4);pointer-events:auto}
.bb .rb{border:0;padding:0;border-radius:50%;cursor:pointer;color:#fff;font:inherit;display:grid;place-items:center;align-content:center;gap:0;touch-action:none;-webkit-tap-highlight-color:transparent;position:relative}
.bb .rb svg{width:52%;height:52%;display:block}
.bb .rb.sw svg{width:58%;height:58%}
.bb .rb span{font-size:calc(var(--u)*3.8);line-height:1;margin-top:calc(var(--u)*.4);text-shadow:0 2px 0 rgba(0,0,0,.35)}
.bb .rb.sw{width:calc(var(--u)*25);height:calc(var(--u)*25);background:radial-gradient(circle at 50% 35%,#3e64c8,#1a2f73 70%);border:calc(var(--u)*.9) solid #8fb4ff;box-shadow:0 0 calc(var(--u)*4) rgba(110,160,255,.7),inset 0 calc(var(--u)*-1.6) 0 rgba(0,0,0,.3)}
.bb .rb.sw span{font-size:calc(var(--u)*5.4)}
.bb .rb.pw{width:calc(var(--u)*16);height:calc(var(--u)*16);background:radial-gradient(circle at 50% 35%,#ff6a3a,#b11f17 70%);border:calc(var(--u)*.7) solid #ffb38a;box-shadow:0 0 calc(var(--u)*3) rgba(255,110,60,.7),inset 0 calc(var(--u)*-1.2) 0 rgba(0,0,0,.3)}
.bb .rb.bt{width:calc(var(--u)*13);height:calc(var(--u)*13);background:radial-gradient(circle at 50% 35%,#33478a,#16224d 70%);border:calc(var(--u)*.6) solid #8fa6dc}
.bb .rb.bt span,.bb .rb.pw span{font-size:calc(var(--u)*3.2)}
.bb .rb:active{transform:scale(.93)}
.bb .rb[disabled]{filter:grayscale(.7) brightness(.7)}
.bb .tip{position:absolute;left:0;right:calc(var(--u)*60);bottom:calc(var(--u)*4);text-align:center;font-size:calc(var(--u)*4);text-shadow:0 2px 0 rgba(0,0,0,.5);pointer-events:none}
.bb .menu{position:absolute;inset:0;z-index:3;display:grid;place-items:center;padding:calc(var(--u)*3);overflow-y:auto;background:radial-gradient(ellipse at 50% 30%,rgba(60,90,190,.55),rgba(6,14,40,.85))}
.bb .menu[hidden]{display:none}
.bb .card{position:relative;background:linear-gradient(#22408f,#132760);border:3px solid #8fb4ff;color:#fff;border-radius:calc(var(--u)*5);padding:calc(var(--u)*4) calc(var(--u)*5);max-width:calc(var(--u)*150);width:100%;text-align:center;box-shadow:0 calc(var(--u)*2) 0 #0b173d,0 0 calc(var(--u)*8) rgba(90,140,255,.45)}
.bb .card h3{margin:0 0 calc(var(--u)*1.5);font:400 calc(var(--u)*10)/1 "Black Han Sans",Jua,sans-serif;color:#ffd23f;-webkit-text-stroke:calc(var(--u)*.5) #0b1d55;text-shadow:0 calc(var(--u)*1) 0 #0b1d55,0 0 calc(var(--u)*4) rgba(255,210,63,.5)}
.bb .card h3 small{display:block;font:400 calc(var(--u)*4)/1.2 Jua,sans-serif;color:#cfe0ff;-webkit-text-stroke:0;text-shadow:none;margin-top:calc(var(--u)*1)}
.bb .card p{margin:0 0 calc(var(--u)*2.5);font-size:calc(var(--u)*3.8);line-height:1.45;color:#dbe6ff}
.bb .hero{display:flex;justify-content:center;align-items:flex-end;gap:calc(var(--u)*6);height:calc(var(--u)*30);margin-bottom:calc(var(--u)*1)}
.bb .hero img{height:100%;filter:drop-shadow(0 calc(var(--u)*1) calc(var(--u)*1.4) rgba(0,0,0,.45))}
.bb .hero img+img{height:88%}
.bb .vs{font:400 calc(var(--u)*7)/1 "Black Han Sans",Jua,sans-serif;color:#fff;align-self:center;text-shadow:0 0 calc(var(--u)*3) #5b8cff}
.bb .lay{display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--u)*4);align-items:center}
.bb .lv{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:calc(var(--u)*1.6);margin:0 0 calc(var(--u)*3)}
.bb .lv button{border:2px solid #9cc0ff;border-radius:calc(var(--u)*2.6);min-height:calc(var(--u)*12);font:inherit;font-size:calc(var(--u)*5);line-height:1;background:linear-gradient(#4f7ee6,#2a4fb8);color:#fff;box-shadow:0 calc(var(--u)*.9) 0 #142a6e;cursor:pointer;display:grid;place-items:center;gap:2px;padding:calc(var(--u)*1) 0}
.bb .lv button small{font-size:calc(var(--u)*2.6);color:#ffe27a;letter-spacing:1px;min-height:1em}
.bb .lv button:disabled{background:#3a4566;border-color:#56628a;box-shadow:0 calc(var(--u)*.9) 0 #222b47;color:#8d97b8;cursor:default}
.bb .lv button.cur{outline:calc(var(--u)*.9) solid #ffd23f;outline-offset:2px}
.bb .stars{display:flex;justify-content:center;gap:6px;margin:0 0 calc(var(--u)*1.5)}
.bb .stars svg{width:calc(var(--u)*11);height:calc(var(--u)*11)}
.bb .acts{display:grid;gap:calc(var(--u)*2)}
.bb .go{border:0;border-radius:calc(var(--u)*3.4);min-height:calc(var(--u)*13);font:inherit;font-size:calc(var(--u)*5.4);background:linear-gradient(#ffd84a,#f2a91a);color:#5a2a00;box-shadow:0 calc(var(--u)*1.2) 0 #b0700c;cursor:pointer}
.bb .ghost{border:2px solid #8fb4ff;border-radius:calc(var(--u)*3.4);min-height:calc(var(--u)*11);font:inherit;font-size:calc(var(--u)*4.4);background:rgba(255,255,255,.08);color:#fff;cursor:pointer}
.bb .go:active,.bb .ghost:active,.bb .lv button:active{transform:translateY(3px)}
.bb .rule{display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--u)*1.2);margin:0 0 calc(var(--u)*2.5);font-size:calc(var(--u)*3.2);color:#dbe6ff;text-align:left}
.bb .rule span{background:rgba(255,255,255,.08);border-radius:calc(var(--u)*2);padding:calc(var(--u)*1.2) calc(var(--u)*1.8)}
.bb .rule b{color:#ffd23f;font-weight:400}
`;
const META = {"fx":{"burst":[0,0,274,140],"fw_r":[276,0,198,140],"fw_p":[476,0,154,140],"hit_y":[632,0,198,134],"sparks":[832,0,188,134],"ring2":[0,142,168,134],"homerun":[170,142,368,130],"reticle":[540,142,138,128],"fw_b":[680,142,86,124],"tr_fork":[0,278,270,120],"arc_b":[272,278,260,120],"arc_o":[534,278,250,120],"arc_p":[0,400,310,120],"ring":[312,400,170,120],"tr_fast":[484,400,250,104],"tr_curve":[736,400,250,104],"tr_slider":[0,522,260,104],"tr_change":[262,522,270,104]},"ch":{"p01":[0,0,118,220,65,219],"p02":[120,0,117,220,62,219],"p03":[475,0,117,207,60,206],"p04":[357,0,116,208,63,207],"p05":[239,0,116,218,61,217],"p06":[594,0,118,206,67,205],"p07":[1372,0,133,199,46,198],"p08":[1671,0,164,198,119,197],"p09":[1192,0,178,200,142,199],"p10":[1013,0,177,202,139,201],"p11":[714,0,168,206,123,205],"p12":[1507,0,162,199,93,198],"p13":[0,222,180,197,82,196],"p14":[1837,0,206,198,98,197],"p15":[884,0,127,205,29,204],"b01":[1002,222,138,180,71,178],"b02":[1142,222,136,180,83,178],"b03":[716,222,148,184,94,182],"b04":[866,222,134,184,89,182],"b05":[182,222,118,190,66,188],"b06":[302,222,140,190,79,188],"b07":[444,222,122,190,78,188],"b08":[568,222,146,188,98,186],"b09":[1450,222,160,178,114,176],"b10":[1280,222,168,180,87,178],"b11":[1778,222,148,176,76,174],"b12":[0,421,164,176,107,174],"b13":[1612,222,164,178,137,176],"b14":[166,421,166,176,125,174],"b15":[334,421,162,176,85,174]}};
const GH = 360, GROUND = 304;
const TEAMS = [
  { n: '토끼팀', c: '#ff8fb8' }, { n: '펭귄팀', c: '#7d8fb3' }, { n: '곰돌이팀', c: '#b07a50' }, { n: '여우팀', c: '#ff8a3a' }, { n: '판다팀', c: '#9aa0a8' },
  { n: '부엉이팀', c: '#9a7ce0' }, { n: '고래팀', c: '#3aa0f0' }, { n: '상어팀', c: '#6f93b0' }, { n: '늑대팀', c: '#8a93a0' }, { n: '드래곤팀', c: '#ff5a5a' }
];
const TARGET = [1, 2, 2, 3, 3, 4, 4, 5, 5, 6];
const PTS = { 1: 100, 2: 200, 3: 300, 4: 500 };
/* 구종: 이름, 꼬리 효과, 빠르기 배수, 떨어짐 */
const PITCH = {
  fast: { n: '직구', fx: 'tr_fast', sp: 1, drop: -6, pow: 1 },
  curve: { n: '커브', fx: 'tr_curve', sp: 1.16, drop: 34, pow: 1 },
  change: { n: '체인지업', fx: 'tr_change', sp: 1.38, drop: 10, pow: 1 },
  slider: { n: '슬라이더', fx: 'tr_slider', sp: 1.05, drop: 18, pow: 1 },
  fork: { n: '포크', fx: 'tr_fork', sp: 1.08, drop: 40, pow: 3 }
};
const starSvg = on => `<svg viewBox="0 0 40 40" aria-hidden="true"><polygon points="20,3 25,15 38,15 27.5,23 31.5,36 20,28 8.5,36 12.5,23 2,15 15,15" fill="${on ? '#ffd23f' : 'none'}" stroke="${on ? '#f59e0b' : '#7d8ab3'}" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
const BAT = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="16" y="2" width="9" height="34" rx="4.5" transform="rotate(38 20 20)" fill="#f2c27a" stroke="#8a5528" stroke-width="2"/><circle cx="31" cy="31" r="5.5" fill="#fff" stroke="#d33" stroke-width="1.6"/></svg>';
const FIRE = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3c3 7 11 11 11 21a11 11 0 0 1-22 0c0-6 4-9 5-14 2 3 3 5 3 8 2-5 3-9 3-15z" fill="#ffd23f"/><path d="M20 17c2 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 2 3 2 4 1-3 1-5 1-8z" fill="#fff3b0"/></svg>';
const BUNT = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="4" y="16" width="32" height="8" rx="4" fill="#f2c27a" stroke="#8a5528" stroke-width="2"/><circle cx="20" cy="31" r="5" fill="#fff" stroke="#d33" stroke-width="1.5"/></svg>';

function cfg(L) {
  const kinds = ['fast']; if (L >= 3) kinds.push('curve'); if (L >= 4) kinds.push('change'); if (L >= 6) kinds.push('slider'); if (L >= 8) kinds.push('fork');
  return {
    T: Math.max(.56, 1.08 - (L - 1) * .055),
    win: Math.max(.075, .14 - (L - 1) * .007),
    ball: Math.min(.3, .1 + L * .02),
    kinds, help: L <= 3, glove: Math.min(.4, .05 + L * .035)
  };
}

function mount(el, api) {
  if (!document.getElementById('bb-css')) { const s = document.createElement('style'); s.id = 'bb-css'; s.textContent = CSS; document.head.appendChild(s); }
  el.innerHTML = `<div class="bb"><canvas></canvas>
    <div class="hud" data-k="hud" hidden>
      <div class="sbd"><div class="inn" data-k="inn">1회 ▲</div><div class="tms"><div class="me"><b>인우</b><span data-k="rs">0</span></div><div class="op"><b data-k="tn">토끼</b><small data-k="tg">목표 1점</small></div></div>
        <div class="bso"><span>B</span><span class="b" data-k="cb"></span><span>S</span><span class="s" data-k="cs"></span><span>O</span><span class="o" data-k="co"></span></div>
        <svg class="dia" viewBox="0 0 40 40" aria-hidden="true" data-k="dia"></svg></div>
      <button class="pz" data-a="pause" aria-label="잠깐 멈춤"><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="3" width="4" height="14" rx="1.5" fill="currentColor"/><rect x="12" y="3" width="4" height="14" rx="1.5" fill="currentColor"/></svg></button>
      <div class="pt" data-k="pt"></div>
      <div class="tip" data-k="tip" hidden>공이 노란 동그라미에 닿을 때 스윙!</div>
      <div class="btns"><button class="rb bt" data-s="bunt" aria-label="번트">${BUNT}<span>번트</span></button><button class="rb pw" data-s="power" aria-label="파워스윙">${FIRE}<span>파워스윙</span></button><button class="rb sw" data-s="swing" aria-label="스윙">${BAT}<span>스윙</span></button></div>
    </div>
    <div class="menu" data-k="menu"><div class="card" data-k="card"></div></div></div>`;
  const root = el.firstElementChild, q = s => root.querySelector(s), K = k => q(`[data-k="${k}"]`);
  const cv = q('canvas'), ctx = cv.getContext('2d'), sfx = api.sfx;
  let sw = 0, sh = 0, iw = 0, ih = 0, rot = false, sc = 1, GW = 640, dpr = Math.min(matchMedia('(pointer:coarse)').matches ? 1.6 : 2, window.devicePixelRatio || 1);
  const chImg = new Image(), fxImg = new Image(); let loaded = 0;
  chImg.onload = fxImg.onload = () => { loaded++; if (loaded === 2) { paintBg(); if (state === 'menu') menu(); } };
  chImg.src = 'assets/bb-chars.webp?v=1'; fxImg.src = 'assets/bb-fx.webp?v=1';
  const pics = {};
  function pic(k) { if (pics[k]) return pics[k]; const a = META.ch[k]; if (!a || loaded < 2) return ''; const c = document.createElement('canvas'); c.width = a[2]; c.height = a[3]; c.getContext('2d').drawImage(chImg, a[0], a[1], a[2], a[3], 0, 0, a[2], a[3]); return pics[k] = c.toDataURL(); }

  /* ---------- 가로 고정 ---------- */
  let X = {};
  function layout() {
    const r = el.getBoundingClientRect(); sw = r.width; sh = r.height; if (!sw || !sh) return;
    rot = sh > sw * 1.05; iw = rot ? sh : sw; ih = rot ? sw : sh;
    root.style.width = iw + 'px'; root.style.height = ih + 'px';
    root.style.transformOrigin = '0 0'; root.style.transform = rot ? `translateX(${sw}px) rotate(90deg)` : 'none';
    root.style.setProperty('--u', (ih / 100) + 'px');
    sc = ih / GH; GW = iw / sc;
    cv.width = Math.round(iw * dpr); cv.height = Math.round(ih * dpr);
    // 화면 너비에 따라 자리 잡기 (투수 왼쪽, 타자 오른쪽)
    const plate = Math.min(GW - 200, GW * .6), pit = Math.max(100, plate - 320);
    X = { pit, plate, bat: plate + 40, rel: { x: pit + 34, y: GROUND - 100 } };
    X.zone = { x: plate, y0: GROUND - 102, y1: GROUND - 50 };
    paintBg();
  }
  function tryLandscape() {
    if (!rot || !matchMedia('(pointer:coarse)').matches) return;
    const de = document.documentElement;
    try { (de.requestFullscreen ? de.requestFullscreen({ navigationUI: 'hide' }) : Promise.reject()).then(() => screen.orientation && screen.orientation.lock ? screen.orientation.lock('landscape') : null).catch(() => {}); } catch (e) {}
  }

  /* ---------- 경기장 그림 (미리 그려 두기) ---------- */
  let farC = null, nearC = null; const FAR_W = 2.2, NEAR_W = 1200;
  function paintBg() {
    if (!iw) return;
    const k = sc * dpr;
    // 먼 배경: 하늘·관중석·조명 (넓게 그려서 천천히 움직임)
    const fw = Math.ceil(GW * FAR_W);
    farC = document.createElement('canvas'); farC.width = Math.ceil(fw * k); farC.height = Math.ceil(GH * k);
    let c = farC.getContext('2d'); c.scale(k, k);
    let g = c.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, '#2d6fe0'); g.addColorStop(.6, '#7cc2ff'); g.addColorStop(1, '#ffd9a8'); c.fillStyle = g; c.fillRect(0, 0, fw, 220);
    const cloud = (x, y, s) => { c.fillStyle = 'rgba(255,255,255,.9)'; [[0, 0, 16], [18, -8, 20], [38, 0, 16], [18, 6, 16]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, 7); c.fill(); }); };
    for (let x = 40; x < fw; x += 230) cloud(x + (x * 7) % 60, 30 + (x * 13) % 40, .7 + (x % 3) * .15);
    // 도시 실루엣
    c.fillStyle = 'rgba(70,110,180,.5)';
    for (let x = 0; x < fw; x += 34) { const h = 30 + ((x * 37) % 50); c.fillRect(x, 150 - h, 28, h + 10); }
    // 관중석 (계단식) + 관중
    let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    c.fillStyle = '#23376e'; c.beginPath(); c.moveTo(0, 210); c.lineTo(0, 120); for (let x = 0; x <= fw; x += 40) c.lineTo(x, 118 + Math.sin(x / 160) * 4); c.lineTo(fw, 210); c.fill();
    const cols = ['#ff6b6b', '#ffd23f', '#5ee07a', '#5ab0ff', '#ff9ad5', '#ffffff', '#ffa94d', '#c084fc'];
    for (let row = 0; row < 9; row++) for (let x = 3; x < fw; x += 7.2) { c.fillStyle = cols[Math.floor(rnd() * cols.length)]; c.globalAlpha = .75 + rnd() * .25; c.beginPath(); c.arc(x + (row % 2) * 3.6, 128 + row * 8.4, 2.7, 0, 7); c.fill(); }
    c.globalAlpha = 1;
    c.fillStyle = 'rgba(10,20,50,.35)'; for (let row = 0; row < 9; row += 3) c.fillRect(0, 131 + row * 8.4, fw, 1.4);
    // 조명탑
    for (let x = 120; x < fw; x += 420) {
      c.fillStyle = '#5a6788'; c.fillRect(x, 40, 4, 90);
      c.fillStyle = '#e8eefc'; c.fillRect(x - 18, 26, 40, 16); c.fillStyle = '#fffbe0';
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) c.fillRect(x - 15 + i * 9.5, 28 + j * 7, 7, 5);
      const gg = c.createRadialGradient(x + 2, 34, 2, x + 2, 34, 60); gg.addColorStop(0, 'rgba(255,250,210,.55)'); gg.addColorStop(1, 'rgba(255,250,210,0)'); c.fillStyle = gg; c.fillRect(x - 60, -26, 124, 120);
    }
    // 전광판
    const bx = fw * .42; c.fillStyle = '#0d1b3d'; c.fillRect(bx, 50, 120, 52); c.strokeStyle = '#8fb4ff'; c.lineWidth = 2; c.strokeRect(bx, 50, 120, 52);
    c.fillStyle = '#ffd23f'; c.font = '20px "Black Han Sans", Jua, sans-serif'; c.textAlign = 'center'; c.fillText('4번타자 인우', bx + 60, 78); c.fillStyle = '#8fdcff'; c.font = '11px Jua, sans-serif'; c.fillText('최씨네 구장', bx + 60, 94);
    // 가까운 배경: 외야 담장·잔디·흙 (공을 따라 움직임, 왼쪽으로 길게)
    const nw = Math.ceil(GW + NEAR_W);
    nearC = document.createElement('canvas'); nearC.width = Math.ceil(nw * k); nearC.height = Math.ceil(GH * k);
    c = nearC.getContext('2d'); c.scale(k, k);
    const o = NEAR_W; // 월드 x=0 이 캔버스 x=o
    // 담장
    c.fillStyle = '#1b4f8f'; c.fillRect(0, 196, nw, 26); c.fillStyle = '#ffd23f'; c.fillRect(0, 196, nw, 3);
    for (let x = 0; x < nw; x += 90) { c.fillStyle = ['#e8433b', '#2fa8e0', '#f2a91a', '#3dbb5c'][(x / 90) % 4]; c.fillRect(x + 8, 202, 70, 14); c.fillStyle = '#fff'; c.font = '9px Jua, sans-serif'; c.textAlign = 'center'; c.fillText(['인우 화이팅', '최씨네', '홈런!', '야구왕'][(x / 90) % 4], x + 43, 212); }
    // 홈런 담장 표시
    c.fillStyle = '#ffd23f'; c.fillRect(o - FENCE - 2, 180, 4, 42); c.font = '12px Jua, sans-serif'; c.fillText('홈런 라인', o - FENCE, 176);
    // 잔디 줄무늬
    g = c.createLinearGradient(0, 222, 0, GH); g.addColorStop(0, '#46b35e'); g.addColorStop(1, '#2b8c45'); c.fillStyle = g; c.fillRect(0, 222, nw, GH - 222);
    for (let x = 0; x < nw; x += 80) { c.fillStyle = 'rgba(255,255,255,.06)'; c.beginPath(); c.moveTo(x, 222); c.lineTo(x + 40, 222); c.lineTo(x + 60, GH); c.lineTo(x + 20, GH); c.fill(); }
    // 내야 흙 (투수~홈)
    c.fillStyle = '#d99a5b'; c.beginPath(); c.ellipse(o + X.pit, GROUND - 2, 60, 12, 0, 0, 7); c.fill();
    c.fillStyle = '#d99a5b'; c.fillRect(o + X.pit - 40, GROUND - 8, X.plate - X.pit + 130, 26);
    c.beginPath(); c.ellipse(o + X.plate + 20, GROUND + 4, 110, 18, 0, 0, 7); c.fill();
    c.fillStyle = '#c48446'; c.beginPath(); c.ellipse(o + X.pit, GROUND - 4, 34, 6, 0, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.fillRect(o + X.pit - 8, GROUND - 6, 16, 3);
    // 홈플레이트와 타석
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(o + X.plate, GROUND + 6, 16, 4, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.5; c.strokeRect(o + X.plate + 20, GROUND - 2, 50, 14);
    // 1루·2루 표시(멀리)
    c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(o + X.pit - 210, GROUND - 4, 12, 5);
    c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(0, GROUND + 20, nw, GH);
  }
  const FENCE = 760; // 홈에서 왼쪽으로 이만큼 가면 담장

  /* ---------- 상태 ---------- */
  const data = () => api.data('baseball');
  let state = 'menu', L = 1, C = cfg(1), unlocked = 1, t = 0, last = 0, raf = 0;
  let runs = 0, outs = 0, balls = 0, strikes = 0, bases = [0, 0, 0], score = 0, hits = 0, homers = 0, won = false;
  let ph = 'idle', phT = 0, waitNext = 0, pitch = null, swing = null, fly = null, fx = [], pops = [], badge = null, camX = 0, shake = 0;
  const team = () => TEAMS[L - 1];

  const dots = (n, max) => Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
  function hud() {
    K('inn').textContent = `${L}단계`; K('rs').textContent = runs; K('tn').textContent = team().n.replace('팀', ''); K('tg').textContent = `목표 ${TARGET[L - 1]}점`;
    K('cb').innerHTML = dots(balls, 3); K('cs').innerHTML = dots(strikes, 2); K('co').innerHTML = dots(outs, 2);
    const b = (x, y, on) => `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" transform="rotate(45 ${x} ${y})" fill="${on ? '#ffd23f' : 'rgba(255,255,255,.25)'}" stroke="${on ? '#fff3b0' : 'none'}"/>`;
    K('dia').innerHTML = b(31, 20, bases[0]) + b(20, 9, bases[1]) + b(9, 20, bases[2]) + `<rect x="16" y="27" width="8" height="8" transform="rotate(45 20 31)" fill="#fff"/>`;
  }
  function say(txt, col, big) { badge = { txt, col, t0: t, big }; }
  function pitchTag(txt) { const e = K('pt'); e.textContent = txt; e.classList.add('on'); clearTimeout(pitchTag.t); pitchTag.t = setTimeout(() => e.classList.remove('on'), 1100); }

  /* ---------- 메뉴 ---------- */
  function menu() {
    state = 'menu'; K('hud').hidden = true; unlocked = Math.min(10, Math.max(1, data().lvl || 1));
    const st = data().st || [];
    K('card').innerHTML = `<div class="lay"><div><div class="hero">${loaded === 2 ? `<img src="${pic('b01')}" alt="인우"><span class="vs">VS</span><img src="${pic('p01')}" alt="투수">` : ''}</div>
      <h3>4번타자 인우<small>공을 보고 딱 맞춰 스윙! 아웃 3개 전에 목표 점수를 내요</small></h3></div>
      <div><div class="rule"><span><b>스윙</b> 타이밍 맞추기</span><span><b>파워스윙</b> 어렵지만 멀리!</span><span><b>번트</b> 주자를 한 칸 앞으로</span><span><b>볼</b>은 참으면 4개에 1루</span></div>
      <div class="lv">${Array.from({ length: 10 }, (_, i) => `<button data-l="${i + 1}" ${i + 1 > unlocked ? 'disabled' : ''} class="${i + 1 === unlocked ? 'cur' : ''}" aria-label="${i + 1}단계 ${TEAMS[i].n}${i + 1 > unlocked ? ' 잠김' : ''}">${i + 1}<small>${'★'.repeat(st[i] || 0)}</small></button>`).join('')}</div>
      <div class="acts"><button class="go" data-l="${unlocked}">${unlocked}단계 ${TEAMS[unlocked - 1].n}와 경기 시작!</button><button class="ghost" data-a="quit">게임장으로</button></div></div></div>`;
    K('menu').hidden = false;
  }
  K('card').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    sfx.tone([880], .03, 'square', .04);
    if (b.dataset.l) { tryLandscape(); return startLevel(+b.dataset.l); }
    const a = b.dataset.a;
    if (a === 'retry') startLevel(L);
    else if (a === 'next') startLevel(L + 1);
    else if (a === 'menu') menu();
    else if (a === 'resume') { K('menu').hidden = true; state = 'play'; last = 0; }
    else if (a === 'quit') api.exit();
  });
  function startLevel(l) {
    L = l; C = cfg(L); won = false; runs = 0; outs = 0; balls = 0; strikes = 0; bases = [0, 0, 0]; score = 0; hits = 0; homers = 0;
    fx = []; pops = []; fly = null; pitch = null; swing = null; badge = null; camX = 0;
    K('menu').hidden = true; K('hud').hidden = false; K('tip').hidden = !C.help; state = 'play'; t = 0; last = 0;
    hud(); say(`${team().n}와 경기!`, '#fff'); pitchTag(`목표 ${TARGET[L - 1]}점`);
    sfx.tone([523, 659, 784], .09, 'triangle', .1);
    setPhase('wait', 1.8);
  }
  function setPhase(p, wait = 0) { ph = p; phT = t; waitNext = wait; }
  function pause() {
    if (state !== 'play') return; state = 'pause';
    K('card').innerHTML = `<h3>잠깐 멈춤<small>${L}단계 · ${runs}점 / 목표 ${TARGET[L - 1]}점</small></h3><div class="acts"><button class="go" data-a="resume">계속하기</button><button class="ghost" data-a="menu">단계 고르기</button><button class="ghost" data-a="quit">게임장으로</button></div>`;
    K('menu').hidden = false;
  }
  q('[data-a=pause]').addEventListener('click', pause);
  const onVis = () => { if (document.hidden) pause(); };
  document.addEventListener('visibilitychange', onVis);

  /* ---------- 투구 ---------- */
  function newPitch() {
    const kind = C.kinds[Math.floor(Math.random() * C.kinds.length)], P = PITCH[kind];
    const isBall = Math.random() < C.ball, z = X.zone;
    let ty = z.y0 + 6 + Math.random() * (z.y1 - z.y0 - 12);
    if (isBall) ty = Math.random() < .5 ? z.y0 - 22 - Math.random() * 16 : z.y1 + 20 + Math.random() * 12;
    const T = C.T * P.sp * (.95 + Math.random() * .1);
    pitch = { kind, P, isBall, ty, T, rel: 0, done: false, swung: false };
  }
  function ballAt(p) {
    const r = X.rel, d = pitch.P.drop;
    const x = r.x + (X.zone.x - r.x) * p;
    const y = r.y + (pitch.ty - r.y) * p + d * (Math.pow(p, pitch.P.pow + 1) - p) * (pitch.P.pow === 3 ? 1.4 : 1) - Math.sin(Math.PI * p) * 10;
    return { x, y };
  }
  /* ---------- 스윙 ---------- */
  function doSwing(type = 'swing') {
    if (state !== 'play' || (swing && t - swing.t0 < .5)) return;
    swing = { t0: t, type };
    sfx.noise(.12, type === 'bunt' ? .05 : .13, type === 'power' ? 1200 : 1800);
    if (ph !== 'pitch' || !pitch || pitch.swung || pitch.done) return;
    pitch.swung = true; pitch.type = type;
    const hitT = t + (type === 'bunt' ? .03 : .08), arrive = pitch.rel + pitch.T, diff = hitT - arrive;
    const w = C.win * (type === 'power' ? .65 : type === 'bunt' ? 1.7 : 1), ad = Math.abs(diff);
    if (ad > w * 1.5) return; // 헛스윙
    pitch.contact = { diff, ad, w };
  }
  q('.btns').addEventListener('pointerdown', e => { const b = e.target.closest('[data-s]'); if (!b) return; e.preventDefault(); doSwing(b.dataset.s); });
  cv.addEventListener('pointerdown', e => { e.preventDefault(); doSwing('swing'); });
  const key = e => {
    if (state !== 'play') return;
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'j') { e.preventDefault(); if (!e.repeat) doSwing('swing'); }
    else if (e.key === 'k') { if (!e.repeat) doSwing('power'); } else if (e.key === 'b') { if (!e.repeat) doSwing('bunt'); }
    else if (e.key === 'Escape' || e.key === 'p') pause();
  };
  window.addEventListener('keydown', key);

  /* ---------- 결과 ---------- */
  function addFx(k, x, y, s, life, rot = 0) { fx.push({ k, x, y, s, life, t0: t, rot }); }
  function resolveContact() {
    const { diff, ad, w } = pitch.contact, qual = 1 - Math.min(1, ad / w), type = pitch.type, b = ballAt(1);
    pitch.done = true; shake = t;
    sfx.noise(.08, .35, 3200); sfx.tone([1568], .03, 'square', .05);
    addFx('burst', b.x, b.y, type === 'power' ? .75 : .55, .35); addFx(type === 'power' ? 'arc_o' : 'arc_b', b.x + 10, b.y + 4, .5, .25);
    if (type === 'bunt') {
      if (ad > w) { if (strikes < 2) strikes++; return startFly({ res: 'foul', land: X.plate + 90, h: 30, dur: .7 }); }
      const safe = qual > .75 && Math.random() < .35;
      return startFly({ res: 'bunt', land: X.plate - 70 - Math.random() * 40, h: 14, dur: .9, safe });
    }
    if (ad > w) { if (strikes < 2) strikes++; return startFly({ res: 'foul', land: X.plate + (diff > 0 ? 160 : -40), h: diff > 0 ? 120 : 70, dur: 1, back: diff > 0 }); }
    if (pitch.isBall && qual < .6) return startFly({ res: 'out', how: '땅볼', land: X.plate - 120, h: 6, dur: .9 });
    const luck = Math.random(), pw = type === 'power';
    let n = 0;
    if (qual > (pw ? .6 : .82)) n = luck < (pw ? .9 : .6) + L * .01 ? 4 : 3;
    else if (qual > .6) n = luck < .45 ? 2 : luck < .55 ? 3 : luck < .92 ? 1 : 0;
    else if (qual > .3) n = luck < .55 - C.glove * .5 ? 1 : 0;
    else n = luck < .18 ? 1 : 0;
    if (pw && n > 0 && n < 4 && Math.random() < .35) n++;
    if (n === 0) { const hi = Math.random() < .55; return startFly({ res: 'out', how: hi ? '뜬공' : '땅볼', land: X.plate - (hi ? 330 + qual * 260 : 150 + Math.random() * 60), h: hi ? 150 + qual * 60 : 6, dur: hi ? 1.7 : 1 }); }
    const land = { 1: X.plate - 300 - Math.random() * 120, 2: X.plate - 520 - Math.random() * 80, 3: X.plate - FENCE + 60, 4: X.plate - FENCE - 260 }[n];
    startFly({ res: 'hit', n, land, h: n === 4 ? 230 : n === 1 ? 60 : 120, dur: n === 4 ? 2.4 : n === 3 ? 2 : 1.6 });
  }
  function startFly(f) { const b = ballAt(1); f.t0 = t; f.x0 = b.x; f.y0 = b.y; fly = f; setPhase('fly'); }
  function flyPos(f, k) {
    const e = f.res === 'hit' || f.res === 'out' ? 1 - Math.pow(1 - k, 1.3) : k;
    const x = f.x0 + (f.land - f.x0) * e;
    const base = f.y0 + (GROUND - 4 - f.y0) * Math.min(1, k * 1.25);
    let y = base - Math.sin(Math.PI * Math.min(1, k)) * f.h;
    if (f.h < 20) y = GROUND - 4 - Math.abs(Math.sin(k * 9)) * 14 * (1 - k); // 땅볼은 통통
    return { x, y };
  }
  function endFly() {
    const f = fly; fly = null; camGoal = 0;
    if (f.res === 'foul') { say('파울!', '#ffe27a'); hud(); return nextPitch(1.1); }
    if (f.res === 'bunt') {
      strikes = 0; balls = 0;
      if (f.safe) { advance(1, false); say('SAFE!', '#43e06b'); hud(); return afterPlay(); }
      const s = advanceBunt(); say(s ? '번트 성공!' : '번트 아웃', '#ffe27a'); outs++; hud(); sfx.tone([523, 392], .08, 'triangle', .08);
      if (outs >= 3) return setPhase('end', 1.4);
      return afterPlay();
    }
    if (f.res === 'out') { strikes = 0; balls = 0; return out(`${f.how} 아웃`); }
    const n = f.n; hits++; if (n === 4) homers++;
    score += PTS[n]; strikes = 0; balls = 0;
    const scored = advance(n, false);
    if (n !== 4) { say({ 1: '안타!', 2: '2루타!', 3: '3루타!' }[n], '#5ab0ff'); sfx.tone([659, 880], .07, 'triangle', .1); }
    if (scored) pitchTag(`${scored}점 들어왔어요!`);
    hud(); afterPlay();
  }
  function advance(n, walk) {
    let s = 0;
    if (walk) { if (bases[0]) { if (bases[1]) { if (bases[2]) s++; bases[2] = 1; } bases[1] = 1; } bases[0] = 1; }
    else { for (let b = 2; b >= 0; b--) if (bases[b]) { bases[b] = 0; const to = b + n; if (to >= 3) s++; else bases[to] = 1; } if (n >= 4) s++; else bases[n - 1] = 1; }
    if (s) { runs += s; score += s * 200; for (let i = 0; i < s; i++) pops.push({ txt: '+1점', t0: t + i * .15 }); }
    return s;
  }
  function advanceBunt() { // 타자는 아웃, 주자는 한 칸씩
    let s = 0; if (bases[2]) { s++; bases[2] = 0; } if (bases[1]) { bases[2] = 1; bases[1] = 0; } if (bases[0]) { bases[1] = 1; bases[0] = 0; }
    if (s) { runs += s; score += 200; pops.push({ txt: '+1점', t0: t }); }
    return s || bases[1] || bases[2];
  }
  function out(how) {
    outs++; sfx.tone([392, 330], .1, 'triangle', .08);
    say('OUT!', '#ff5a4e'); pitchTag(how); hud();
    if (outs >= 3) return setPhase('end', 1.4);
    afterPlay();
  }
  function afterPlay() {
    if (runs >= TARGET[L - 1] && !won) { won = true; setTimeout(() => { if (state === 'play') pitchTag('목표 달성! 아웃 3개까지 더 쳐요'); }, 900); sfx.tone([784, 988, 1175], .08, 'triangle', .1); }
    nextPitch(1.5);
  }
  function nextPitch(w) { pitch = null; setPhase('wait', w); }
  function noSwing() {
    pitch.done = true; sfx.noise(.06, .25, 500);
    if (pitch.isBall && !pitch.swung) {
      balls++;
      if (balls >= 4) { balls = 0; strikes = 0; const s = advance(1, true); say('볼넷!', '#43e06b'); if (s) pitchTag('밀어내기 1점!'); hud(); return afterPlay(); }
      say('BALL!', '#5ab0ff'); hud(); return nextPitch(1);
    }
    strikes++;
    if (strikes >= 3) { strikes = 0; balls = 0; hud(); return out(pitch.swung ? '헛스윙 삼진' : '삼진'); }
    say('STRIKE!', '#ffd23f'); hud(); nextPitch(1);
  }
  function finish() {
    state = 'over'; K('hud').hidden = true;
    const tg = TARGET[L - 1], stars = runs >= tg + 4 ? 3 : runs >= tg + 2 ? 2 : runs >= tg ? 1 : 0;
    const st = (data().st || []).slice(); st[L - 1] = Math.max(st[L - 1] || 0, stars);
    if (stars > 0 && L >= unlocked && L < 10) unlocked = L + 1;
    const lvl = Math.max(data().lvl || 1, unlocked);
    if (score > 0) api.result('baseball', score, { lvl, st, hr: (data().hr || 0) + homers }); else api.save('baseball', { lvl, st });
    sfx.tone(stars ? [523, 659, 784, 1046] : [392, 330, 262], .12, 'triangle', .1);
    K('card').innerHTML = `<div class="hero" style="height:calc(var(--u)*24)">${loaded === 2 ? `<img src="${pic(stars ? 'b15' : 'b05')}" alt="">` : ''}</div>
      <h3>${stars ? (L >= 10 ? '최고의 4번 타자!' : `${team().n}에 이겼어요!`) : '아깝게 졌어요'}<small>${runs}점 (목표 ${tg}점) · 안타 ${hits}개${homers ? ` · 홈런 ${homers}개` : ''} · 점수 ${score.toLocaleString('ko-KR')}</small></h3>
      <div class="stars">${[1, 2, 3].map(i => starSvg(i <= stars)).join('')}</div>
      <div class="acts">${stars && L < 10 ? `<button class="go" data-a="next">${L + 1}단계 ${TEAMS[L].n}와 경기</button><button class="ghost" data-a="retry">이 단계 다시</button>` : `<button class="go" data-a="retry">다시 도전</button>`}<button class="ghost" data-a="menu">단계 고르기</button></div>`;
    K('menu').hidden = false;
  }

  /* ---------- 진행 ---------- */
  let camGoal = 0;
  function update(dt) {
    t += dt;
    if (ph === 'wait' && t - phT > waitNext) { newPitch(); setPhase('windup'); }
    else if (ph === 'windup' && t - phT > .86) { pitch.rel = t; setPhase('pitch'); sfx.noise(.18, .08, 900); pitchTag(pitch.P.n); }
    else if (ph === 'pitch') {
      const p = (t - pitch.rel) / pitch.T;
      if (pitch.contact && t >= pitch.rel + pitch.T + pitch.contact.diff - .005) resolveContact();
      else if (p >= 1.12 && !pitch.done) noSwing();
    } else if (ph === 'fly' && fly) {
      const k = (t - fly.t0) / fly.dur, b = flyPos(fly, Math.min(1, k));
      camGoal = Math.min(0, b.x - GW * .45);
      if (fly.res === 'hit' && fly.n === 4 && !fly.hr && b.x < X.plate - FENCE) { fly.hr = 1; homerShow(b); }
      if (k >= 1) endFly();
    } else if (ph === 'end' && t - phT > waitNext) { ph = 'idle'; finish(); }
    camX += (camGoal - camX) * Math.min(1, dt * (camGoal < camX ? 4 : 2.6));
    fx = fx.filter(f => t - f.t0 < f.life);
    pops = pops.filter(p => t - p.t0 < 1.2);
  }
  function homerShow(b) {
    say('HOME RUN!', '#ffd23f', 1); sfx.tone([523, 659, 784, 1046, 1318], .09, 'triangle', .13); sfx.noise(1.2, .08, 600);
    for (let i = 0; i < 6; i++) setTimeout(() => { if (state === 'play') { addFx(['fw_r', 'fw_p', 'fw_b'][i % 3], camX + 80 + Math.random() * (GW - 160), 60 + Math.random() * 80, .8 + Math.random() * .5, 1.1); sfx.noise(.25, .1, 2400); } }, i * 260);
  }

  /* ---------- 그리기 ---------- */
  function spr(c, key, x, y, H, a = 1, flip = false) {
    const m = META.ch[key]; if (!m || loaded < 2) return;
    const s = H / (key[0] === 'p' ? 220 : 180), w = m[2] * s, h = m[3] * s;
    c.globalAlpha = a;
    if (flip) { c.save(); c.translate(x, 0); c.scale(-1, 1); c.drawImage(chImg, m[0], m[1], m[2], m[3], -m[4] * s, y - m[5] * s, w, h); c.restore(); }
    else c.drawImage(chImg, m[0], m[1], m[2], m[3], x - m[4] * s, y - m[5] * s, w, h);
    c.globalAlpha = 1;
  }
  function fxd(c, k, x, y, s, a = 1, rot = 0) {
    const m = META.fx[k]; if (!m || loaded < 2) return;
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.translate(x, y); if (rot) c.rotate(rot);
    c.drawImage(fxImg, m[0], m[1], m[2], m[3], -m[2] * s / 2, -m[3] * s / 2, m[2] * s, m[3] * s); c.restore();
  }
  function pitcherFrame() {
    if (ph === 'windup') return 1 + Math.min(10, Math.floor((t - phT) / .86 * 11)); // 1~11
    if (ph === 'pitch') { const a = t - pitch.rel; return Math.min(15, 12 + Math.floor(a / .09)); }
    return 1 + (Math.floor(t * 1.6) % 2);
  }
  function batterFrame() {
    if (swing) {
      const a = t - swing.t0;
      if (swing.type === 'bunt') return a < .55 ? 9 : 0;
      const seq = [10, 11, 12, 13, 14, 15], i = Math.floor(a / .042);
      if (i < seq.length) return seq[i];
      if (a < .62) return 15;
    }
    if (ph === 'windup' || ph === 'pitch') return 4;
    return [1, 2, 3, 2][Math.floor(t * 2.2) % 4];
  }
  function draw() {
    const c = ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#2b8c45'; c.fillRect(0, 0, cv.width, cv.height);
    let sx = 0; if (shake && t - shake < .18) sx = Math.sin((t - shake) * 80) * 3 * (1 - (t - shake) / .18);
    const k = sc * dpr;
    // 먼 배경 (천천히), 가까운 배경 (그대로)
    if (farC) { const fx0 = Math.max(0, Math.min(farC.width - cv.width, (GW * (FAR_W - 1) + camX * .3) * k)); c.drawImage(farC, fx0, 0, cv.width, cv.height, 0, 0, cv.width, cv.height); }
    if (nearC) { const nx = Math.max(0, (NEAR_W + camX) * k); c.drawImage(nearC, nx, 0, Math.min(cv.width, nearC.width - nx), cv.height, 0, 0, Math.min(cv.width, nearC.width - nx), cv.height); }
    c.setTransform(k, 0, 0, k, sx * k - camX * k, 0);
    // 수비수(외야·내야): 투수 그림을 작게
    const fielders = [X.pit - 210, X.plate - 420, X.plate - 640];
    fielders.forEach((fx0, i) => {
      let x = fx0;
      if (fly && fly.res === 'out') { const near = fielders.reduce((b, f, j) => Math.abs(f - fly.land) < Math.abs(fielders[b] - fly.land) ? j : b, 0); if (near === i) x = fx0 + (fly.land - fx0) * Math.min(1, (t - fly.t0) / (fly.dur * .85)); }
      c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(x, GROUND - 46 + 2, 14, 3, 0, 0, 7); c.fill();
      spr(c, i === 0 ? 'p02' : 'p15', x, GROUND - 46, 64, .95);
    });
    // 투수
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(X.pit, GROUND, 34, 6, 0, 0, 7); c.fill();
    spr(c, 'p' + String(state === 'menu' ? 1 : pitcherFrame()).padStart(2, '0'), X.pit, GROUND, 132);
    // 스트라이크 존 + 도움 표시
    if (state === 'play' && (ph === 'pitch' || ph === 'windup')) {
      const z = X.zone;
      c.fillStyle = 'rgba(140,180,255,.12)'; c.strokeStyle = 'rgba(180,210,255,.7)'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(z.x - 14, z.y0, 28, z.y1 - z.y0, 6); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(180,210,255,.35)'; c.beginPath(); c.moveTo(z.x - 14, (z.y0 + z.y1) / 2); c.lineTo(z.x + 14, (z.y0 + z.y1) / 2); c.stroke();
      if (C.help && ph === 'pitch' && pitch && !pitch.done) {
        const p = (t - pitch.rel) / pitch.T; if (p < 1) { const e = ballAt(1); c.strokeStyle = `rgba(255,226,122,${.45 + p * .5})`; c.lineWidth = 2.5; c.beginPath(); c.arc(e.x, e.y, 7 + (1 - p) * 40, 0, 7); c.stroke(); fxd(c, 'reticle', e.x, e.y, .28, .8); }
      }
    }
    // 던진 공 (구종별 꼬리)
    if (ph === 'pitch' && pitch && !pitch.done) {
      const p = Math.min(1.12, (t - pitch.rel) / pitch.T), b = ballAt(p), b0 = ballAt(Math.max(0, p - .04));
      const ang = Math.atan2(b.y - b0.y, b.x - b0.x);
      fxd(c, pitch.P.fx, b.x - 22, b.y, .3, .95, ang);
      c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x, b.y, 4.2, 0, 7); c.fill(); c.strokeStyle = '#e8433b'; c.lineWidth = .9; c.beginPath(); c.arc(b.x - 2.4, b.y, 2.6, -.9, .9); c.stroke();
      c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(b.x, GROUND + 2, 4, 1.4, 0, 0, 7); c.fill();
    }
    // 타자 인우
    c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(X.bat, GROUND + 2, 30, 6, 0, 0, 7); c.fill();
    const bf = state === 'menu' ? 1 : batterFrame();
    if (bf) spr(c, 'b' + String(bf).padStart(2, '0'), X.bat, GROUND + 2, 148);
    // 맞은 공
    if (fly) {
      const kk = Math.min(1, (t - fly.t0) / fly.dur), b = flyPos(fly, kk), bp = flyPos(fly, Math.max(0, kk - .03));
      c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(b.x, GROUND + 2, 5, 1.6, 0, 0, 7); c.fill();
      if (fly.res === 'hit' && kk < .9) fxd(c, fly.n === 4 ? 'tr_curve' : 'tr_fast', b.x + 20, b.y, .3, .9, Math.atan2(b.y - bp.y, b.x - bp.x) + Math.PI);
      c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x, b.y, 4.6, 0, 7); c.fill();
    }
    // 효과
    fx.forEach(f => { const a = (t - f.t0) / f.life; fxd(c, f.k, f.x, f.y, f.s * (.7 + a * .5), 1 - a * a, f.rot); });
    // 화면 고정 글자
    c.setTransform(k, 0, 0, k, sx * k, 0);
    if (badge && t - badge.t0 < 1.3) {
      const a = t - badge.t0, pop = a < .15 ? .6 + a / .15 * .5 : a < .25 ? 1.1 - (a - .15) : 1, fade = a > 1 ? 1 - (a - 1) / .3 : 1;
      c.save(); c.globalAlpha = Math.max(0, fade); c.translate(GW / 2, 132); c.scale(pop, pop); c.rotate(-.06);
      if (badge.big) { fxd(c, 'homerun', 0, 0, 1.15, 1); }
      else {
        c.font = `${badge.txt.length > 6 ? 46 : 56}px "Black Han Sans", Jua, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = '#0b1d55'; c.strokeText(badge.txt, 0, 0);
        const g = c.createLinearGradient(0, -24, 0, 24); g.addColorStop(0, '#fff'); g.addColorStop(.45, badge.col); g.addColorStop(1, badge.col); c.fillStyle = g; c.fillText(badge.txt, 0, 0);
      }
      c.restore();
    }
    pops.forEach(p => { if (t < p.t0) return; const a = (t - p.t0) / 1.2; c.globalAlpha = a > .7 ? (1 - a) / .3 : 1; c.font = '24px "Black Han Sans", Jua, sans-serif'; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = '#0b1d55'; c.strokeText(p.txt, 150, 112 - a * 30); c.fillStyle = '#ffe27a'; c.fillText(p.txt, 150, 112 - a * 30); c.globalAlpha = 1; });
  }
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(.05, (ts - last) / 1000) : 0; last = ts;
    if (state === 'play') update(dt); else t += dt;
    if (iw) draw();
  }

  const ro = new ResizeObserver(layout); ro.observe(el); layout();
  menu();
  raf = requestAnimationFrame(frame);
  return { pause, destroy() { clearTimeout(pitchTag.t); cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('keydown', key); document.removeEventListener('visibilitychange', onVis); try { if (document.fullscreenElement) document.exitFullscreen(); if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {} } };
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.baseball = { mount };
})();

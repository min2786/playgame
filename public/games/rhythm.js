/* 리듬앤브루스 v2 — 클래식 원곡 악보 그대로의 음원 + 멜로디에 맞춘 노트
   mount(el, api, vs) -> { pause, onMute, destroy } */
(function () {
'use strict';
const BASE = 'assets/rhythm/v2/';
const LANE = ['#ff5fa2', '#ffd447', '#4be3a4', '#5fb2ff'];
const LANE_RGB = ['255,95,162', '255,212,71', '75,227,164', '95,178,255'];
const KEYS = { d: 0, f: 1, j: 2, k: 3, D: 0, F: 1, J: 2, K: 3, ㅇ: 0, ㄹ: 1, ㅓ: 2, ㅏ: 3 };
const LEVELS = [{ k: 'e', n: '쉬움', win: 1.4 }, { k: 'n', n: '보통', win: 1.18 }, { k: 'h', n: '어려움', win: 1 }];
const JUDGE = [{ n: '완벽해요!', w: .055, pts: 1000, acc: 1, c: '#8dffd0', rgb: '141,255,208' }, { n: '좋아요!', w: .105, pts: 700, acc: .75, c: '#ffe27a', rgb: '255,226,122' }, { n: '괜찮아요', w: .16, pts: 400, acc: .45, c: '#9cc8ff', rgb: '156,200,255' }, { n: '놓쳤어요', w: 0, pts: 0, acc: 0, c: '#ff9a9a', rgb: '255,154,154' }];
const SPEEDS = [{ n: '천천히', t: 2.1 }, { n: '보통', t: 1.6 }, { n: '빠르게', t: 1.2 }];
const TINT = { elise: ['#ff8fb8', '#7b5cff'], turkish: ['#ffb347', '#ff5f6d'], ode: ['#ffd447', '#ff7a45'], nacht: ['#6fa8ff', '#3b3fbf'], hallelujah: ['#ffe27a', '#d9488b'], king: ['#59e0b0', '#1f6f8b'], air: ['#a6d8ff', '#6a7dff'], lullaby: ['#ffc6e0', '#9a7bff'], waltz: ['#ffcf8f', '#c4577a'], canon: ['#b7f0c2', '#2f9e8f'] };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const fmt = n => Math.round(n).toLocaleString('ko-KR');

const CSS = `
.rb2{position:absolute;inset:0;overflow:hidden;background:#070a1c;color:#fff;font-family:inherit;touch-action:none;user-select:none;-webkit-user-select:none}
.rb2 [hidden]{display:none!important}
.rb2 canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.rb2 .hud{position:absolute;left:8px;right:8px;top:8px;pointer-events:none}
.rb2 .hc{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:16px;background:rgba(8,10,30,.78);border:1.5px solid rgba(185,166,255,.45)}
.rb2 .cov{width:42px;height:42px;flex:none;border-radius:11px;display:grid;place-items:center;font-size:22px;color:#1a1040}
.rb2 .ti{flex:1;min-width:0}.rb2 .ti b{display:block;font-weight:400;font-size:17px;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rb2 .ti small{display:block;font-size:12px;opacity:.72;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rb2 .sc{text-align:right;flex:none}.rb2 .sc b{display:block;font-weight:400;font-size:20px;color:#ffd447;line-height:1.1}.rb2 .sc small{font-size:11.5px;opacity:.75}
.rb2 .pz{pointer-events:auto;width:44px;height:44px;flex:none;border:0;border-radius:12px;background:rgba(255,255,255,.14);color:#fff;font:inherit;font-size:18px;cursor:pointer}
.rb2 .bar{height:7px;border-radius:4px;background:rgba(255,255,255,.14);margin:7px 2px 0;overflow:hidden}.rb2 .bar i{display:block;height:100%;width:0;border-radius:4px;background:linear-gradient(90deg,#5fb2ff,#ff5fa2)}
.rb2 .opp{display:inline-block;margin:6px 2px 0;padding:3px 10px;border-radius:99px;background:rgba(8,10,30,.8);border:1.5px solid #ff9a9a;font-size:13px}
.rb2 .menu{position:absolute;inset:0;overflow:auto;-webkit-overflow-scrolling:touch;padding:14px 12px 24px;background:radial-gradient(120% 80% at 50% 0%,#2a1c66 0%,#0d0c2c 55%,#070a1c 100%);touch-action:pan-y}
.rb2 .menu.dim{background:rgba(6,8,24,.78);display:grid;place-items:center;touch-action:none}
.rb2 .box{max-width:520px;margin:0 auto}
.rb2 h3{font-weight:400;font-size:30px;margin:4px 0 2px;text-align:center}
.rb2 .lead{text-align:center;font-size:14px;opacity:.8;margin:0 0 12px;line-height:1.4}
.rb2 .opts{display:grid;gap:8px;margin:0 0 12px}
.rb2 .seg{display:flex;align-items:center;gap:6px;background:rgba(255,255,255,.07);border-radius:14px;padding:5px}
.rb2 .seg span{flex:none;width:68px;text-align:center;font-size:13px;opacity:.8}
.rb2 .seg button{flex:1;min-height:44px;border:0;border-radius:10px;background:transparent;color:#fff;font:inherit;font-size:16px;cursor:pointer}
.rb2 .seg button.on{background:#fff;color:#1a1040}
.rb2 .seg b{flex:1;text-align:center;font-weight:400;font-size:15px}
.rb2 .songs{display:grid;gap:9px}
.rb2 .song{display:flex;align-items:center;gap:12px;width:100%;border:0;border-radius:18px;padding:10px 12px;background:rgba(255,255,255,.96);color:#1a1040;font:inherit;text-align:left;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.28)}
.rb2 .song:active{transform:translateY(2px);box-shadow:0 2px 0 rgba(0,0,0,.28)}
.rb2 .song .cov{width:52px;height:52px;border-radius:14px;font-size:26px}
.rb2 .song .ti b{font-size:19px}.rb2 .song .ti small{font-size:13px;opacity:.7}
.rb2 .song .best{flex:none;text-align:right;font-size:12.5px;color:#6b5f8f;line-height:1.3}.rb2 .song .best b{display:block;font-weight:400;font-size:15px;color:#1a1040}
.rb2 .stars{letter-spacing:1px;color:#ffb300}.rb2 .stars i{font-style:normal;color:#d5cfe6}
.rb2 .card{width:min(100%,400px);margin:0 auto;background:#fffaf0;color:#2a1d12;border-radius:22px;padding:18px 16px;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.5)}
.rb2 .card h3{font-size:28px;margin:0 0 2px}.rb2 .card p{font-size:15px;line-height:1.45;margin:6px 0;color:#5b4632}
.rb2 .card .big{font-size:40px;letter-spacing:4px;color:#ffb300;margin:4px 0}.rb2 .card .big i{font-style:normal;color:#e6dcc8}
.rb2 .rows{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin:10px 0}.rb2 .rows.two{grid-template-columns:1fr 1fr}
.rb2 .rows div{background:#fff;border-radius:12px;padding:8px 4px;font-size:12.5px;color:#7a654e}.rb2 .rows b{display:block;font-weight:400;font-size:20px;color:#2a1d12}
.rb2 .go{width:100%;min-height:52px;border:0;border-radius:16px;background:#7b5cff;color:#fff;font:inherit;font-size:20px;cursor:pointer;box-shadow:0 4px 0 #4f37c4;margin-top:6px}
.rb2 .go.sub{background:#efe5d2;color:#2a1d12;box-shadow:0 4px 0 #d8c9ac;font-size:17px;min-height:46px;margin-top:9px}
.rb2 .new{display:inline-block;background:#ff5fa2;color:#fff;border-radius:99px;padding:2px 12px;font-size:14px;margin-bottom:4px}
.rb2 .ld{height:10px;border-radius:5px;background:#eadfca;overflow:hidden;margin:12px 0 4px}.rb2 .ld i{display:block;height:100%;width:8%;background:#7b5cff;border-radius:5px;transition:width .2s}
`;

function mount(el, api, vs) {
  if (!document.getElementById('rb2-css')) { const s = document.createElement('style'); s.id = 'rb2-css'; s.textContent = CSS; document.head.appendChild(s); }
  el.innerHTML = `<div class="rb2"><canvas></canvas>
    <div class="hud" data-k="hud" hidden><div class="hc"><span class="cov" data-k="cov">♬</span><span class="ti"><b data-k="song"></b><small data-k="sub"></small></span><span class="sc"><b data-k="score">0</b><small data-k="acc">정확도 100%</small></span><button class="pz" data-a="pause" aria-label="잠깐 멈춤">Ⅱ</button></div><div class="bar"><i data-k="prog"></i></div><span class="opp" data-k="opp" hidden></span></div>
    <div class="menu" data-k="menu"><div class="box" data-k="box"></div></div></div>`;
  const root = el.firstElementChild, q = s => root.querySelector(s), K = k => q(`[data-k="${k}"]`);
  const cv = q('canvas'), c = cv.getContext('2d'), sfx = api.sfx;
  const data = () => api.data('rhythm');
  let W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1), bg = null, raf = 0, dead = false;
  let SONGS = null, state = 'menu', cur = null;
  const cache = {};
  const opt = { lv: clamp(data().lv | 0, 0, 2), sp: data().sp == null ? 1 : clamp(data().sp | 0, 0, 2), off: clamp(Number(data().off) || 0, -200, 200) };

  /* ---------- 소리 ---------- */
  let ac = null, master = null, src = null;
  function audio() { if (!ac) { try { ac = sfx.ctx(); } catch (e) { ac = null; } } if (ac && !master) { master = ac.createGain(); master.gain.value = sfx.on ? .95 : 0; master.connect(ac.destination); } return ac; }
  function stopAudio() { if (src) { try { src.stop(); } catch (e) {} try { src.disconnect(); } catch (e) {} src = null; } }
  function tick(f, vol, when) { if (!master) return; const o = ac.createOscillator(), g = ac.createGain(), t = when || ac.currentTime; o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .55, t + .05); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + .07); o.connect(g); g.connect(master); o.start(t); o.stop(t + .09); }
  let nbuf = null;
  function tap(ji) { // 타격음: 짧고 가벼운 '탁' — 음악을 가리지 않게
    if (!master) return; const t = ac.currentTime;
    if (!nbuf) { const n = Math.floor(ac.sampleRate * .05); nbuf = ac.createBuffer(1, n, ac.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nbuf; f.type = 'bandpass'; f.frequency.value = ji === 0 ? 3600 : 2400; f.Q.value = .9; g.gain.value = ji === 0 ? .34 : .24; s.connect(f); f.connect(g); g.connect(master); s.start(t);
    if (ji === 0) tick(1760, .07, t);
  }
  const lat = () => (ac && (ac.outputLatency || ac.baseLatency)) || 0;
  const songT = () => ac.currentTime - cur.t0 - lat() - opt.off / 1000;

  /* ---------- 불러오기 ---------- */
  function loadList() { return SONGS ? Promise.resolve(SONGS) : fetch(BASE + 'manifest.json').then(r => { if (!r.ok) throw new Error('manifest'); return r.json(); }).then(m => (SONGS = m.songs)); }
  function loadSong(s, onProg) {
    if (cache[s.id]) return Promise.resolve(cache[s.id]);
    audio(); if (!ac) return Promise.reject(new Error('audio'));
    onProg && onProg(.1);
    return Promise.all([fetch(BASE + s.id + '.json').then(r => { if (!r.ok) throw new Error('chart'); return r.json(); }), fetch(BASE + s.id + '.mp3').then(r => { if (!r.ok) throw new Error('mp3'); onProg && onProg(.45); return r.arrayBuffer(); }).then(b => { onProg && onProg(.75); return new Promise((res, rej) => ac.decodeAudioData(b, res, rej)); })])
      .then(([chart, buf]) => { onProg && onProg(1); return (cache[s.id] = { chart, buf }); });
  }

  /* ---------- 화면 배치 ---------- */
  function size() {
    const r = root.getBoundingClientRect(); W = r.width; H = r.height; if (!W || !H) return;
    cv.width = Math.ceil(W * dpr); cv.height = Math.ceil(H * dpr); paintBg();
  }
  function geom() {
    const padH = clamp(H * .1, 54, 82), hitY = H - padH - 26, topY = clamp(H * .2, 104, 170);
    const botW = Math.min(W - 16, 470), topW = botW * .4;
    return { padH, hitY, topY, botW, topW, cx: W / 2 };
  }
  const PK = 2.4;
  const proj = p => (1 / (1 + PK * (1 - p)) - 1 / (1 + PK)) / (1 - 1 / (1 + PK)); // 0(멀리)…1(판정선)
  function paintBg() {
    bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height; const b = bg.getContext('2d'); b.scale(dpr, dpr);
    let g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#070a1c'); g.addColorStop(.6, '#131040'); g.addColorStop(1, '#2a0f45'); b.fillStyle = g; b.fillRect(0, 0, W, H);
    let s = 9; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 90; i++) { b.fillStyle = `rgba(255,255,255,${.15 + rnd() * .55})`; b.beginPath(); b.arc(rnd() * W, rnd() * H * .5, rnd() * 1.4, 0, 7); b.fill(); }
  }

  /* ---------- 곡 고르기 ---------- */
  const stars = n => `<span class="stars">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span>`;
  const cov = id => { const t = TINT[id] || ['#ffd447', '#ff5fa2']; return `background:linear-gradient(135deg,${t[0]},${t[1]})`; };
  function saveOpt() { api.save('rhythm', { lv: opt.lv, sp: opt.sp, off: opt.off }); }
  function menu() {
    state = 'menu'; cur = null; stopAudio(); K('hud').hidden = true; const m = K('menu'); m.hidden = false; m.className = 'menu';
    if (!SONGS) { K('box').innerHTML = '<h3>리듬앤브루스</h3><p class="lead">곡 목록을 불러오고 있어요…</p>'; loadList().then(() => { if (!dead && state === 'menu') menu(); }).catch(() => { K('box').innerHTML = '<div class="card"><h3>곡을 불러오지 못했어요</h3><p>인터넷 연결을 확인하고 다시 눌러 주세요.</p><button class="go" data-a="menu">다시 불러오기</button></div>'; }); return; }
    const rec = data().songs || {}, lk = LEVELS[opt.lv].k;
    K('box').innerHTML = `<h3>리듬앤브루스</h3><p class="lead">클래식 명곡을 원곡 그대로!<br>멜로디에 맞춰 내려오는 음표를 톡 눌러요.</p>
      <div class="opts"><div class="seg" role="group" aria-label="난이도"><span>난이도</span>${LEVELS.map((l, i) => `<button data-lv="${i}" class="${opt.lv === i ? 'on' : ''}" aria-pressed="${opt.lv === i}">${l.n}</button>`).join('')}</div>
      <div class="seg" role="group" aria-label="음표 속도"><span>음표 속도</span>${SPEEDS.map((l, i) => `<button data-sp="${i}" class="${opt.sp === i ? 'on' : ''}" aria-pressed="${opt.sp === i}">${l.n}</button>`).join('')}</div>
      <div class="seg"><span>박자 맞춤</span><button data-off="-10" aria-label="음표를 더 일찍">◀ 일찍</button><b>${opt.off === 0 ? '기본' : (opt.off > 0 ? '+' : '') + opt.off}</b><button data-off="10" aria-label="음표를 더 늦게">늦게 ▶</button></div></div>
      <div class="songs">${SONGS.map(s => { const r = (rec[s.id] && rec[s.id].lv && rec[s.id].lv[lk]) || null; return `<button class="song" data-s="${s.id}"><span class="cov" style="${cov(s.id)}">♬</span><span class="ti"><b>${s.title}</b><small>${s.by} · ${s.lead} · 음표 ${s.notes[opt.lv]}개</small></span><span class="best">${r ? `<b>${fmt(r.best)}</b>${stars(r.stars)}` : '처음'}</span></button>`; }).join('')}</div>`;
  }
  function choose(id, lv) {
    const s = SONGS.find(x => x.id === id); if (!s) return;
    if (!audio()) { api.modal('소리를 낼 수 없어요', '이 브라우저에서는 소리를 쓸 수 없어서 리듬 게임을 할 수 없어요.', [{ label: '알겠어요', primary: true }]); return; }
    state = 'load'; const m = K('menu'); m.hidden = false; m.className = 'menu dim';
    K('box').innerHTML = `<div class="card"><h3>${s.title}</h3><p>${s.by} · ${s.sub}</p><div class="ld"><i data-k="ld"></i></div><p>음악을 준비하고 있어요…</p></div>`;
    loadSong(s, p => { const e = K('ld'); if (e) e.style.width = Math.round(p * 100) + '%'; }).then(d => { if (dead || state !== 'load') return; start(s, d, lv); })
      .catch(() => { if (dead) return; K('box').innerHTML = `<div class="card"><h3>음악을 불러오지 못했어요</h3><p>인터넷 연결을 확인하고 다시 눌러 주세요.</p><button class="go" data-a="${vs ? 'again' : 'menu'}">${vs ? '다시 불러오기' : '곡 고르기로'}</button></div>`; });
  }

  /* ---------- 연주 ---------- */
  function start(s, d, lv) {
    if (api.round && !api.round('곡')) { if (!vs) menu(); return; }
    audio(); if (ac.state === 'suspended') ac.resume();
    stopAudio();
    const L = LEVELS[lv], notes = d.chart.levels[L.k].map(a => ({ t: a[0], lane: a[1], hold: a[2] || 0, st: 0 })); // st 0 대기 1 맞음 2 놓침 3 누르는 중
    const t0 = ac.currentTime + 2.6;
    src = ac.createBufferSource(); src.buffer = d.buf; src.connect(master); src.start(t0);
    for (let i = 0; i < 3; i++) tick(i === 2 ? 1320 : 880, .12, t0 - 1.8 + i * .6);
    const total = notes.reduce((a, n) => a + 1 + (n.hold ? 1 : 0), 0);
    cur = { s, lv, L, notes, t0, end: d.chart.dur, beat: 60 / d.chart.bpm, lead: d.chart.lead, ap: SPEEDS[opt.sp].t, win: L.win, score: 0, combo: 0, maxCombo: 0, cnt: [0, 0, 0, 0], accSum: 0, judged: 0, total, head: 0, fx: [], rings: [], beams: [0, 0, 0, 0], down: [0, 0, 0, 0], holdOf: [null, null, null, null], judge: null, comboAt: 0, gauge: .5, sent: 0, bot: 0 };
    K('song').textContent = s.title; K('sub').textContent = `${s.by} · ${L.n}`; K('cov').style.cssText = cov(s.id); K('score').textContent = '0'; K('acc').textContent = '정확도 100%'; K('prog').style.width = '0';
    K('menu').hidden = true; K('hud').hidden = false; state = 'play';
  }
  function addScore(ji, lane, isTail) {
    const J = JUDGE[ji]; cur.cnt[ji]++; cur.judged++; cur.accSum += J.acc;
    if (ji < 3) { cur.combo++; cur.maxCombo = Math.max(cur.maxCombo, cur.combo); cur.score += Math.round(J.pts * (isTail ? .5 : 1) * (1 + Math.min(cur.combo, 50) * .01)); cur.gauge = Math.min(1, cur.gauge + (ji === 0 ? .03 : .018)); cur.comboAt = performance.now(); }
    else { cur.combo = 0; cur.gauge = Math.max(0, cur.gauge - .06); }
    cur.judge = { ji, at: performance.now() };
    K('score').textContent = fmt(cur.score); K('acc').textContent = '정확도 ' + (cur.judged ? Math.round(cur.accSum / cur.judged * 1000) / 10 : 100) + '%';
    if (ji < 3 && lane != null) burst(lane, ji);
    if (vs && !vs.bot && performance.now() - cur.sent > 300) { cur.sent = performance.now(); vs.send({ e: 's', v: cur.score }); }
  }
  function burst(lane, ji) {
    const now = performance.now(); cur.rings.push({ lane, at: now, ji });
    const n = ji === 0 ? 14 : 8; for (let i = 0; i < n; i++) { const a = -Math.PI * Math.random(), sp = 120 + Math.random() * 260; cur.fx.push({ lane, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, at: now, life: 380 + Math.random() * 220, w: i % 2 }); }
  }
  function press(lane) {
    if (state !== 'play' || !cur) return;
    const now = performance.now(); cur.down[lane] = now; cur.beams[lane] = now;
    const t = songT(), win = JUDGE[2].w * cur.win; let best = null, bd = 9;
    for (let i = cur.head; i < cur.notes.length; i++) { const n = cur.notes[i]; if (n.t - t > win) break; if (n.st || n.lane !== lane) continue; const d = Math.abs(n.t - t); if (d <= win && d < bd) { bd = d; best = n; } }
    if (!best) { tap(2); return; }
    const ji = bd <= JUDGE[0].w * cur.win ? 0 : bd <= JUDGE[1].w * cur.win ? 1 : 2;
    tap(ji);
    if (best.hold) { best.st = 3; best.ji = ji; cur.holdOf[lane] = best; } else best.st = 1;
    addScore(ji, lane);
  }
  function release(lane) {
    if (!cur) return; cur.down[lane] = 0;
    const n = cur.holdOf[lane]; if (!n || state !== 'play') return;
    cur.holdOf[lane] = null;
    if (songT() >= n.t + n.hold - .2) { n.st = 1; addScore(n.ji, lane, true); tap(n.ji); } else { n.st = 2; addScore(3, null); }
  }
  // 터치: 손가락마다 레인을 기억 (길게 누르기)
  const touches = new Map();
  const laneAt = e => { const r = cv.getBoundingClientRect(), g = geom(), x = e.clientX - r.left; return clamp(Math.floor((x - (g.cx - g.botW / 2)) / (g.botW / 4)), 0, 3); };
  cv.addEventListener('pointerdown', e => { if (state !== 'play') return; e.preventDefault(); audio(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} const l = laneAt(e); touches.set(e.pointerId, l); press(l); });
  const up = e => { if (!touches.has(e.pointerId)) return; const l = touches.get(e.pointerId); touches.delete(e.pointerId); if (![...touches.values()].includes(l)) release(l); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const kd = new Set();
  function key(e) { const l = KEYS[e.key]; if (l == null) { if (e.key === 'Escape' && state === 'play') pause(); return; } e.preventDefault(); if (kd.has(l)) return; kd.add(l); press(l); }
  function keyUp(e) { const l = KEYS[e.key]; if (l == null) return; kd.delete(l); release(l); }
  window.addEventListener('keydown', key); window.addEventListener('keyup', keyUp);

  function pause() {
    if (state !== 'play' || vs) return; state = 'pause'; try { ac.suspend(); } catch (e) {}
    for (let l = 0; l < 4; l++) { cur.down[l] = 0; } touches.clear(); kd.clear();
    const m = K('menu'); m.hidden = false; m.className = 'menu dim';
    K('box').innerHTML = '<div class="card"><h3>잠깐 멈춤</h3><p>준비되면 이어서 연주해요.</p><button class="go" data-a="resume">이어서 하기</button><button class="go sub" data-a="menu">곡 고르기</button><button class="go sub" data-a="exit">그만하기</button></div>';
  }
  function resume() { if (state !== 'pause') return; K('menu').hidden = true; state = 'play'; try { ac.resume(); } catch (e) {} for (let l = 0; l < 4; l++) { const n = cur.holdOf[l]; if (n) { cur.holdOf[l] = null; n.st = 2; addScore(3, null); } } }
  function finish() {
    state = 'result'; stopAudio();
    if (vs) return vsFinish();
    const acc = cur.judged ? cur.accSum / cur.judged : 0, st = acc >= .9 ? 3 : acc >= .7 ? 2 : acc >= .4 ? 1 : 0, lk = cur.L.k;
    const d = data(), songs = Object.assign({}, d.songs || {}), rec = Object.assign({ best: 0, stars: 0, lv: {} }, songs[cur.s.id] || {}); rec.lv = Object.assign({}, rec.lv || {});
    const old = rec.lv[lk] || { best: 0, stars: 0 }, isNew = cur.score > old.best;
    rec.lv[lk] = { best: Math.max(old.best, cur.score), stars: Math.max(old.stars, st) }; rec.best = Math.max(rec.best || 0, cur.score); rec.stars = Math.max(rec.stars || 0, st); songs[cur.s.id] = rec;
    api.result('rhythm', cur.score, { songs });
    if (st >= 2) sfx.tone([523, 659, 784, 1047], .11, 'triangle', .1); else sfx.tone([440, 523], .14, 'sine', .09);
    K('hud').hidden = true; const m = K('menu'); m.hidden = false; m.className = 'menu dim';
    K('box').innerHTML = `<div class="card">${isNew && old.best ? '<span class="new">새 최고점!</span>' : ''}<h3>${st === 3 ? '최고의 연주!' : st === 2 ? '멋진 연주예요!' : st === 1 ? '잘했어요!' : '다시 도전해요!'}</h3><p>${cur.s.title} · ${cur.L.n}</p>
      <div class="big">${'★'.repeat(st)}<i>${'★'.repeat(3 - st)}</i></div>
      <div class="rows"><div><b>${cur.cnt[0]}</b>완벽해요</div><div><b>${cur.cnt[1]}</b>좋아요</div><div><b>${cur.cnt[2]}</b>괜찮아요</div><div><b>${cur.cnt[3]}</b>놓쳤어요</div><div><b>${cur.maxCombo}</b>최대 연속</div><div><b>${Math.round(acc * 1000) / 10}%</b>정확도</div></div>
      <div class="rows two"><div><b>${fmt(cur.score)}</b>점수</div><div><b>${fmt(rec.lv[lk].best)}</b>이 곡 최고점</div></div>
      <button class="go" data-a="retry">다시 하기</button><button class="go sub" data-a="menu">다른 곡</button><button class="go sub" data-a="exit">그만하기</button></div>`;
  }
  root.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.lv != null) { opt.lv = +t.dataset.lv; saveOpt(); menu(); return; }
    if (t.dataset.sp != null) { opt.sp = +t.dataset.sp; saveOpt(); menu(); return; }
    if (t.dataset.off != null) { opt.off = clamp(opt.off + (+t.dataset.off), -200, 200); saveOpt(); menu(); return; }
    if (t.dataset.s) { audio(); choose(t.dataset.s, opt.lv); return; }
    const a = t.dataset.a;
    if (a === 'pause') pause(); else if (a === 'resume') resume();
    else if (a === 'retry') { const s = cur.s, lv = cur.lv; try { if (ac.state === 'suspended') ac.resume(); } catch (x) {} choose(s.id, lv); }
    else if (a === 'menu') { try { if (ac && ac.state === 'suspended') ac.resume(); } catch (x) {} menu(); }
    else if (a === 'again') vsStart();
    else if (a === 'exit') api.exit();
  });

  /* ---------- 그리기 ---------- */
  function rr(x, y, w, h, r) { r = Math.min(r, h / 2, w / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function frame() {
    raf = requestAnimationFrame(frame); if (!W || !H) return;
    c.setTransform(1, 0, 0, 1, 0, 0); if (bg) c.drawImage(bg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!cur || state === 'menu' || state === 'load') return;
    const now = performance.now(), t = songT(), g = geom(), { hitY, topY, botW, topW, cx, padH } = g;
    const yAt = f => topY + (hitY - topY) * f, wAt = f => topW + (botW - topW) * f, X = (lane, f) => cx - wAt(f) / 2 + wAt(f) * lane / 4;
    const fEnd = 1 + (H - hitY) / (hitY - topY);
    const beatPh = t > 0 ? ((t - cur.lead) / cur.beat % 1 + 1) % 1 : 0, pulse = Math.pow(1 - beatPh, 3);
    // 무대 조명 (박자에 맞춰 숨 쉬기)
    [[.16, '255,120,200'], [.5, '120,170,255'], [.84, '255,210,110']].forEach(([fx, col], i) => { const x = W * fx, a = .2 + .16 * pulse * (i === 1 ? 1 : .7); const gr = c.createLinearGradient(x, 0, x, H * .7); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`); c.fillStyle = gr; c.beginPath(); c.moveTo(x - 8, 0); c.lineTo(x + 8, 0); c.lineTo(x + W * .28, H * .7); c.lineTo(x - W * .28, H * .7); c.fill(); });
    // 트랙
    c.fillStyle = 'rgba(10,8,40,.8)'; c.beginPath(); c.moveTo(X(0, 0), topY); c.lineTo(X(4, 0), topY); c.lineTo(X(4, fEnd), H); c.lineTo(X(0, fEnd), H); c.fill();
    for (let l = 0; l < 4; l++) { const gr = c.createLinearGradient(0, topY, 0, hitY); gr.addColorStop(0, `rgba(${LANE_RGB[l]},0)`); gr.addColorStop(1, `rgba(${LANE_RGB[l]},.2)`); c.fillStyle = gr; c.beginPath(); c.moveTo(X(l, 0), topY); c.lineTo(X(l + 1, 0), topY); c.lineTo(X(l + 1, 1), hitY); c.lineTo(X(l, 1), hitY); c.fill(); }
    // 박자 선 (음악과 함께 다가와요)
    c.lineWidth = 1; const b0 = Math.ceil((t - cur.lead) / cur.beat);
    for (let b = b0; b < b0 + Math.ceil(cur.ap / cur.beat) + 1; b++) { const bt = cur.lead + b * cur.beat, p = 1 - (bt - t) / cur.ap; if (p < 0 || p > 1) continue; const f = proj(p), y = yAt(f); c.strokeStyle = `rgba(255,255,255,${(b % 4 === 0 ? .26 : .1) * Math.min(1, p * 4)})`; c.beginPath(); c.moveTo(X(0, f), y); c.lineTo(X(4, f), y); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 1.2; for (let l = 1; l < 4; l++) { c.beginPath(); c.moveTo(X(l, 0), topY); c.lineTo(X(l, fEnd), H); c.stroke(); }
    c.strokeStyle = '#b9a6ff'; c.lineWidth = 3; c.shadowColor = '#b9a6ff'; c.shadowBlur = 10 + 10 * pulse; c.beginPath(); c.moveTo(X(0, 0), topY); c.lineTo(X(0, fEnd), H); c.moveTo(X(4, 0), topY); c.lineTo(X(4, fEnd), H); c.stroke(); c.shadowBlur = 0;
    // 누름 빛기둥
    for (let l = 0; l < 4; l++) { const k = cur.down[l] ? 1 : Math.max(0, 1 - (now - cur.beams[l]) / 260); if (k <= 0) continue; const gr = c.createLinearGradient(0, topY, 0, hitY); gr.addColorStop(0, `rgba(${LANE_RGB[l]},0)`); gr.addColorStop(1, `rgba(${LANE_RGB[l]},${.5 * k})`); c.fillStyle = gr; c.beginPath(); c.moveTo(X(l, .25), yAt(.25)); c.lineTo(X(l + 1, .25), yAt(.25)); c.lineTo(X(l + 1, 1), hitY); c.lineTo(X(l, 1), hitY); c.fill(); }
    // 놓친 음표 처리 + 음표 그리기
    const missW = JUDGE[2].w * cur.win;
    while (cur.head < cur.notes.length && cur.notes[cur.head].st && cur.notes[cur.head].st !== 3 && cur.notes[cur.head].t + cur.notes[cur.head].hold < t - .6) cur.head++;
    for (let i = cur.head; i < cur.notes.length; i++) {
      const n = cur.notes[i]; if (n.t - t > cur.ap) break;
      if (state === 'play') {
        if (!n.st && t - n.t > missW) { n.st = 2; addScore(3, null); if (n.hold) addScore(3, null); }
        if (n.st === 3 && t >= n.t + n.hold) { n.st = 1; if (cur.holdOf[n.lane] === n) cur.holdOf[n.lane] = null; addScore(n.ji, n.lane, true); }
        if (n.st === 3 && state === 'play' && Math.random() < .35) cur.fx.push({ lane: n.lane, vx: (Math.random() - .5) * 160, vy: -120 - Math.random() * 160, at: now, life: 300, w: 1 });
      }
      if (n.st === 1) continue;
      const p = 1 - (n.t - t) / cur.ap, l = n.lane, dim = n.st === 2 ? .3 : 1;
      if (n.hold) {
        const pa = clamp(n.st === 3 ? 1 : p, 0, 1.25), pb = clamp(1 - (n.t + n.hold - t) / cur.ap, 0, 1.25); if (pb < pa) {
          const fa = proj(pa), fb = proj(pb), ya = yAt(fa), yb = yAt(fb), ia = wAt(fa) / 4 * .2, ib = wAt(fb) / 4 * .2;
          const gr = c.createLinearGradient(0, yb, 0, ya); gr.addColorStop(0, `rgba(${LANE_RGB[l]},${.35 * dim})`); gr.addColorStop(1, `rgba(${LANE_RGB[l]},${(n.st === 3 ? .95 : .75) * dim})`); c.fillStyle = gr;
          c.beginPath(); c.moveTo(X(l, fa) + ia, ya); c.lineTo(X(l + 1, fa) - ia, ya); c.lineTo(X(l + 1, fb) - ib, yb); c.lineTo(X(l, fb) + ib, yb); c.fill();
          c.fillStyle = `rgba(255,255,255,${.8 * dim})`; const hb = 3 + 5 * fb; rr(X(l, fb) + ib, yb - hb / 2, X(l + 1, fb) - X(l, fb) - ib * 2, hb, hb / 2); c.fill();
        }
      }
      if (n.st === 3) continue;
      if (p < 0 || p > 1.3) continue;
      const f = proj(p), y = yAt(f), h = 7 + 17 * f, x0 = X(l, f) + 2 + 3 * f, x1 = X(l + 1, f) - 2 - 3 * f;
      c.globalAlpha = dim * Math.min(1, p * 5);
      c.shadowColor = LANE[l]; c.shadowBlur = n.st ? 0 : 14;
      const gr = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); gr.addColorStop(0, '#fff'); gr.addColorStop(.35, LANE[l]); gr.addColorStop(1, LANE[l]); c.fillStyle = gr; rr(x0, y - h / 2, x1 - x0, h, h / 2); c.fill(); c.shadowBlur = 0;
      c.fillStyle = 'rgba(255,255,255,.75)'; rr(x0 + 6 * f + 2, y - h / 2 + 2, x1 - x0 - 12 * f - 4, h * .26, h * .13); c.fill();
      c.globalAlpha = 1;
    }
    // 판정선
    c.shadowColor = '#fff'; c.shadowBlur = 14 + 8 * pulse; c.strokeStyle = '#fff'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(X(0, 1), hitY); c.lineTo(X(4, 1), hitY); c.stroke(); c.shadowBlur = 0;
    // 타격 고리
    cur.rings = cur.rings.filter(r => now - r.at < 380);
    for (const r of cur.rings) { const k = (now - r.at) / 380, x = (X(r.lane, 1) + X(r.lane + 1, 1)) / 2, lw = botW / 4, J = JUDGE[r.ji];
      const gr = c.createRadialGradient(x, hitY, 2, x, hitY, lw * (.55 + k * .5)); gr.addColorStop(0, `rgba(255,255,255,${.9 * (1 - k)})`); gr.addColorStop(.35, `rgba(${LANE_RGB[r.lane]},${.6 * (1 - k)})`); gr.addColorStop(1, `rgba(${LANE_RGB[r.lane]},0)`); c.fillStyle = gr; c.beginPath(); c.arc(x, hitY, lw * (.55 + k * .5), 0, 7); c.fill();
      c.strokeStyle = `rgba(255,255,255,${1 - k})`; c.lineWidth = 3 * (1 - k) + .5; c.beginPath(); c.ellipse(x, hitY, lw * (.35 + k * .55), lw * (.12 + k * .2), 0, 0, 7); c.stroke();
      if (r.ji === 0) { c.strokeStyle = `rgba(${J.rgb},${.7 * (1 - k)})`; c.beginPath(); c.ellipse(x, hitY, lw * (.5 + k * .8), lw * (.17 + k * .28), 0, 0, 7); c.stroke(); } }
    cur.fx = cur.fx.filter(p => now - p.at < p.life);
    for (const p of cur.fx) { const k = (now - p.at) / 1000, a = 1 - (now - p.at) / p.life, x = (X(p.lane, 1) + X(p.lane + 1, 1)) / 2 + p.vx * k, y = hitY + p.vy * k + 520 * k * k; c.save(); c.translate(x, y); c.rotate(Math.atan2(p.vy + 1040 * k, p.vx)); c.fillStyle = p.w ? `rgba(255,255,255,${a})` : `rgba(${LANE_RGB[p.lane]},${a})`; c.fillRect(-5, -1.5, 10, 3); c.restore(); }
    // 키 패드
    for (let l = 0; l < 4; l++) { const x0 = X(l, 1) + 4, x1 = X(l + 1, 1) - 4, on = cur.down[l] || now - cur.beams[l] < 110, y = hitY + 12; c.fillStyle = on ? LANE[l] : 'rgba(255,255,255,.07)'; rr(x0, y + (on ? 2 : 0), x1 - x0, padH, 14); c.fill(); c.strokeStyle = LANE[l]; c.lineWidth = 2.5; c.stroke(); c.fillStyle = on ? '#0b1020' : LANE[l]; c.font = `400 ${Math.round(padH * .42)}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('♪', (x0 + x1) / 2, y + padH / 2 + (on ? 2 : 0)); }
    // 시작 카운트
    if (t < 0) { const left = -t, n = Math.ceil(left / .6), k = 1 - (left / .6 % 1); if (n <= 3 && n >= 1) { c.globalAlpha = Math.min(1, (1 - k) * 2.2); c.font = `${Math.round(96 + 30 * (1 - k))}px ${fontFam}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 8; c.strokeStyle = 'rgba(20,10,60,.9)'; c.strokeText(String(n), cx, H * .42); c.fillStyle = '#fff'; c.fillText(String(n), cx, H * .42); c.globalAlpha = 1; } else { c.font = `20px ${fontFam}`; c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText('준비!', cx, H * .42); } }
    const ff = fontFam;
    // 연속 성공
    if (cur.combo >= 3) { const k = Math.max(0, 1 - (now - cur.comboAt) / 160), s = 1 + .22 * k, y = topY + (hitY - topY) * .34; c.save(); c.translate(cx, y); c.scale(s, s); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = `${Math.round(clamp(W * .16, 46, 70))}px ${ff}`; c.lineWidth = 8; c.strokeStyle = 'rgba(20,10,60,.9)'; c.strokeText(cur.combo, 0, 0); const gr = c.createLinearGradient(0, -52, 0, 4); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#ffd447'); c.fillStyle = gr; c.fillText(cur.combo, 0, 0); c.restore(); c.font = `15px ${ff}`; c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText('연속 성공', cx, y + 22); }
    // 판정 글자
    if (cur.judge && now - cur.judge.at < 520) { const k = (now - cur.judge.at) / 520, J = JUDGE[cur.judge.ji], s = k < .18 ? .7 + k / .18 * .45 : 1.15 - Math.min(1, (k - .18) / .2) * .15, y = topY + (hitY - topY) * .56 - k * 10; c.save(); c.translate(cx, y); c.scale(s, s); c.globalAlpha = k > .7 ? 1 - (k - .7) / .3 : 1; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${Math.round(clamp(W * .085, 26, 36))}px ${ff}`; c.shadowColor = J.c; c.shadowBlur = cur.judge.ji === 0 ? 18 : 6; c.lineWidth = 6; c.strokeStyle = '#0b1020'; c.strokeText(J.n, 0, 0); c.fillStyle = J.c; c.fillText(J.n, 0, 0); c.restore(); c.shadowBlur = 0; c.globalAlpha = 1; }
    // 신나는 정도 막대
    { const x = Math.min(W - 14, X(4, 1) + 8), y0 = topY + 10, hh = hitY - topY - 20; if (x + 8 <= W) { rr(x, y0, 8, hh, 4); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); const gh = hh * cur.gauge; const gr = c.createLinearGradient(0, y0 + hh, 0, y0); gr.addColorStop(0, '#4be3a4'); gr.addColorStop(1, '#ffd447'); c.fillStyle = gr; rr(x, y0 + hh - gh, 8, Math.max(8, gh), 4); c.fill(); } }
    if (state === 'play') {
      K('prog').style.width = clamp(t / cur.end * 100, 0, 100) + '%';
      if (vs && vs.bot) { while (cur.bot < cur.notes.length && cur.notes[cur.bot].t <= t) { cur.bot++; const r = Math.random(), ji = r < .45 ? 0 : r < .72 ? 1 : r < .86 ? 2 : 3; if (ji < 3) { V.botCombo++; V.opp += Math.round(JUDGE[ji].pts * (1 + Math.min(V.botCombo, 50) * .01)); } else V.botCombo = 0; } oppUi(); }
      if (t > cur.end) finish();
    }
  }
  let fontFam = 'sans-serif';

  /* ---------- 1:1 · 다 같이 ---------- */
  const V = { opp: 0, oppEnd: null, botCombo: 0, over: false, waitT: 0, decide: null };
  function oppUi() { if (!vs || vs.multi) return; const o = K('opp'); o.hidden = false; o.textContent = `상대 ${fmt(V.opp)}`; }
  function vsFinish() {
    const mine = cur.score; vs.send({ e: 'end', v: mine });
    K('hud').hidden = true; const m = K('menu'); m.hidden = false; m.className = 'menu dim';
    K('box').innerHTML = `<div class="card"><h3>연주 끝!</h3><p>내 점수 ${fmt(mine)}<br>${vs.multi ? '다른 친구들이 끝나기를 기다리고 있어요…' : '상대 점수를 기다리고 있어요…'}</p></div>`;
    if (vs.multi) return;
    const decide = () => { if (V.over) return; V.over = true; clearTimeout(V.waitT); const o = V.oppEnd ?? V.opp, r = mine > o ? 'win' : mine < o ? 'lose' : 'draw'; stopAudio(); vs.end(r, `나 ${fmt(mine)}점 : 상대 ${fmt(o)}점`); };
    if (vs.bot || V.oppEnd != null) setTimeout(decide, 600); else { V.decide = decide; V.waitT = setTimeout(decide, 8000); }
  }
  function vsStart() {
    loadList().then(() => { if (dead) return; const d = vs.multi ? (vs.dif ?? 1) : 1, lv = clamp(d, 0, 2), s = SONGS[(vs.seed >>> 0) % SONGS.length]; choose(s.id, lv); })
      .catch(() => { K('box').innerHTML = '<div class="card"><h3>곡을 불러오지 못했어요</h3><p>인터넷 연결을 확인하고 다시 눌러 주세요.</p><button class="go" data-a="again">다시 불러오기</button></div>'; });
  }

  const ro = new ResizeObserver(size); ro.observe(root); size();
  try { fontFam = getComputedStyle(root).fontFamily || 'sans-serif'; } catch (e) {}
  if (vs) {
    vs.on(m => {
      if (V.over) return;
      if (m.e === 'left') { V.over = true; stopAudio(); vs.end('win', '상대가 나갔어요.'); return; }
      if (m.e === 's') { V.opp = Math.max(0, m.v | 0); oppUi(); }
      if (m.e === 'end') { V.oppEnd = Math.max(0, m.v | 0); V.opp = V.oppEnd; oppUi(); if (V.decide) V.decide(); }
    });
    oppUi(); K('menu').className = 'menu dim'; K('box').innerHTML = '<div class="card"><h3>리듬앤브루스</h3><p>곡을 준비하고 있어요…</p></div>'; vsStart();
  } else menu();
  raf = requestAnimationFrame(frame);
  return {
    pause,
    onMute(on) { if (master) master.gain.value = on ? .95 : 0; },
    destroy() { dead = true; V.over = true; clearTimeout(V.waitT); cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('keydown', key); window.removeEventListener('keyup', keyUp); stopAudio(); if (master) { try { master.disconnect(); } catch (e) {} master = null; } try { if (ac && ac.state === 'suspended') ac.resume(); } catch (e) {} },
    _debug: () => ({ get cur() { return cur; }, get state() { return state; }, songT: () => (cur ? songT() : 0), press, release })
  };
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.rhythm = { mount };
})();

/* 최씨네 게임장 · 동물 친구 돌보기 (뼈대 V1: 그림은 나중에 시트 3장으로 교체) */
(() => {
'use strict';
/* 그림 시트: bg(방 배경), pets(3×2: 강아지·고양이·토끼 / 윗줄 기본, 아랫줄 잠자기), items(4×2 물건 8개) */
const READY = false, AV = 1;
const PETS = [{ id: 'dog', n: '강아지', e: '🐶', z: '🐕', fav: 0 }, { id: 'cat', n: '고양이', e: '🐱', z: '🐈', fav: 3 }, { id: 'bunny', n: '토끼', e: '🐰', z: '🐇', fav: 2 }];
const FOODS = [['사료', '🦴'], ['우유', '🥛'], ['당근', '🥕'], ['생선', '🐟']];
const ITEMS = ['🦴', '🥛', '🥕', '🐟', '🧼', '⚽', '🎩', '🎀'];
const DECO = [{ lv: 2, i: 6, n: '모자' }, { lv: 3, i: 7, n: '리본' }];
const STATS = [['food', '배부름', '🍚', '#ffb547'], ['clean', '깨끗함', '🫧', '#5cc8ff'], ['fun', '기분', '💖', '#ff7ab6'], ['energy', '기운', '⚡', '#8be05a']];
const CSS = `
.pt-room{position:absolute;inset:0;background:linear-gradient(180deg,#ffe9f3 0 62%,#f6c48f 62% 100%)}
.pt-room:before{content:'';position:absolute;left:8%;top:10%;width:22%;aspect-ratio:1.3;border:8px solid #fff;border-radius:16px;background:linear-gradient(180deg,#9fe0ff,#dff6ff)}
.pt-stats{position:absolute;left:62px;right:10px;top:8px;z-index:3;display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.pt-bar{display:flex;align-items:center;gap:4px;padding:4px 8px;border-radius:99px;background:rgba(255,255,255,.92);border:3px solid #fff;box-shadow:0 3px 0 rgba(30,50,90,.18);font-size:min(2.6cqh,2.4cqw);min-width:0}
.pt-bar i{font-style:normal;font-family:system-ui}.pt-bar span{flex:1;height:10px;border-radius:99px;background:#e8edf6;overflow:hidden;min-width:20px}.pt-bar span b{display:block;height:100%;border-radius:99px;transition:width .4s}
.pt-lv{position:absolute;left:10px;top:64px;z-index:3}
.pt-pet{position:absolute;left:50%;bottom:20%;transform:translateX(-50%);width:min(46cqh,46cqw);aspect-ratio:1;display:grid;place-items:center;font-family:system-ui;font-size:min(36cqh,34cqw);line-height:1;cursor:pointer;touch-action:none;animation:ptIdle 2.4s ease-in-out infinite}
.pt-pet .deco{position:absolute;font-size:.35em;top:-2%;left:56%}
.pt-pet.eat{animation:ptEat .35s ease-in-out 4}.pt-pet.hop{animation:ptHop .45s ease 2}.pt-pet.sleep{animation:ptSleep 3s ease-in-out infinite;filter:brightness(.8)}
@keyframes ptIdle{0%,100%{transform:translateX(-50%) scale(1,1)}50%{transform:translateX(-50%) scale(1.03,.97)}}
@keyframes ptEat{50%{transform:translateX(-50%) rotate(8deg) translateY(3%)}}
@keyframes ptHop{50%{transform:translateX(-50%) translateY(-18%)}}
@keyframes ptSleep{50%{transform:translateX(-50%) scale(1.02,.96)}}
.pt-say{position:absolute;left:50%;bottom:calc(20% + min(46cqh,46cqw));transform:translateX(-50%);padding:6px 14px;border-radius:18px;background:#fff;border:3px solid #ffd0e4;font-size:min(3.2cqh,3.4cqw);white-space:nowrap;z-index:2}
.pt-acts{position:absolute;left:0;right:0;bottom:12px;z-index:3;display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.pt-acts .kk-btn{min-height:52px;font-size:19px;padding:0 16px}
.pt-fx{position:absolute;inset:0;pointer-events:none;z-index:4;overflow:hidden}
.pt-fx i{position:absolute;font-style:normal;font-family:system-ui;font-size:min(6cqh,6cqw);animation:ptUp 1s ease-out forwards}
@keyframes ptUp{from{opacity:1;transform:translateY(0)}to{opacity:0;transform:translateY(-12cqh) scale(1.3)}}
.pt-ball{position:absolute;z-index:4;width:min(13cqh,13cqw);aspect-ratio:1;border:0;background:none;font-family:system-ui;font-size:min(10cqh,10cqw);padding:0;animation:ptPop .3s ease-out}
@keyframes ptPop{from{transform:scale(0)}to{transform:scale(1)}}
.pt-night{position:absolute;inset:0;z-index:2;background:rgba(20,25,70,.62);pointer-events:none;transition:opacity .6s}
.pt-foods{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.pt-foods button{width:96px;height:96px;border-radius:22px;border:4px solid #fff;background:#fff6e8;box-shadow:0 4px 0 #f0c98f;font-family:system-ui;font-size:46px;display:grid;place-items:center}
@container (max-aspect-ratio:1/1){.pt-stats{grid-template-columns:repeat(2,1fr)}.pt-lv{top:96px}.pt-bar{font-size:3.4cqw}}
`;
function mount(el, api) {
  const kit = window.KidKit; if (!document.getElementById('pt-css')) { const s = document.createElement('style'); s.id = 'pt-css'; s.textContent = CSS; document.head.appendChild(s); }
  const sh = kit.shell(el, { bg: '#ffe9f3', menuBg: 'linear-gradient(180deg,#ffd6e8,#fff3f8)' }), root = sh.root;
  const IMG = n => 'games/assets/pet/' + n + '.webp?v=' + AV;
  const sfx = (f, d, w, v) => kit.tone(api, f, d, w, v);
  const data = () => api.data('pet');
  let P = null, mode = 'idle', timers = [], loop = 0;
  function load() {
    const g = data(); if (!g.pet) return null;
    const p = g.pet, mins = Math.min(600, Math.max(0, (Date.now() - (p.ts || Date.now())) / 60000));
    p.s.food = Math.max(0, p.s.food - mins * 1.1); p.s.clean = Math.max(0, p.s.clean - mins * .7); p.s.fun = Math.max(0, p.s.fun - mins * .9); p.s.energy = Math.max(0, p.s.energy - mins * .5);
    p.ts = Date.now(); return p;
  }
  function save() { if (!P) return; P.ts = Date.now(); api.save('pet', { pet: P, best: Math.max(data().best || 0, P.lv * 100 + P.xp) }); }
  function menu() {
    clearAll(); sh.clear(); root.querySelectorAll('.pt-room,.pt-stats,.pt-lv,.pt-pet,.pt-say,.pt-acts,.pt-fx,.pt-night,.kk-hud').forEach(n => n.remove());
    P = load();
    if (!P) {
      sh.layer('kk-menu', '<h1 class="kk-logo">동물 친구 돌보기</h1><p class="kk-sub">함께 살 친구를 골라요!</p><div class="kk-cards">' + PETS.map((p, i) => '<button class="kk-card" data-a="adopt" data-i="' + i + '"><b' + (READY ? ' style="width:90px;height:90px;' + kit.cellStyle(IMG('pets'), 3, 2, i) + '">' : '>' + p.e) + '</b>' + p.n + '</button>').join('') + '</div>');
      return;
    }
    const pd = PETS[P.k];
    sh.layer('kk-menu', '<h1 class="kk-logo">동물 친구 돌보기</h1><p class="kk-sub">' + pd.n + ' 「' + P.name + '」 · Lv.' + P.lv + '</p><div style="font-family:system-ui;font-size:min(26cqh,30cqw);line-height:1">' + (READY ? '' : pd.e) + '</div>' +
      '<div class="kk-row"><button class="kk-btn pink" data-a="play">🏠 놀러 가기</button></div>');
  }
  function enter() {
    if (api.round && !api.round('돌보기')) return;
    sh.clear(); mode = 'idle';
    const pd = PETS[P.k];
    root.insertAdjacentHTML('beforeend', '<div class="pt-room"' + (READY ? ' style="background:url(' + IMG('bg') + ') center/cover"' : '') + '></div><div class="kk-hud"><button class="kk-ib" data-a="home" aria-label="처음으로">⌂</button></div><div class="pt-stats"></div><div class="pt-lv kk-chip"></div>' +
      '<div class="pt-say" hidden></div><div class="pt-pet" data-a="pet"></div><div class="pt-acts"><button class="kk-btn" data-a="feed">🍚 밥 주기</button><button class="kk-btn blue" data-a="wash">🫧 씻기기</button><button class="kk-btn pink" data-a="ball">⚽ 놀아주기</button><button class="kk-btn purple" data-a="sleep">🌙 재우기</button><button class="kk-btn green" data-a="deco">🎀 꾸미기</button></div><div class="pt-fx"></div>');
    paint(); say(P.name + '! 왔구나!'); sfx([660, 880], .1, 'triangle', .05);
    loop = setInterval(() => { if (mode === 'idle') { P.s.food = Math.max(0, P.s.food - .3); P.s.fun = Math.max(0, P.s.fun - .25); paint(); save(); } }, 15000);
  }
  const R = s => root.querySelector(s);
  function paint() {
    const st = R('.pt-stats'); if (!st) return;
    st.innerHTML = STATS.map(([k, n, ic, c]) => '<div class="pt-bar" title="' + n + '"><i>' + ic + '</i><span><b style="width:' + Math.round(P.s[k]) + '%;background:' + c + '"></b></span></div>').join('');
    R('.pt-lv').textContent = 'Lv.' + P.lv + ' · ' + P.xp + '/100';
    const pet = R('.pt-pet'), pd = PETS[P.k], low = STATS.find(([k]) => P.s[k] < 25);
    const deco = P.deco != null ? '<span class="deco">' + ITEMS[DECO[P.deco].i] + '</span>' : '';
    pet.innerHTML = READY ? '<div style="width:100%;height:100%;' + kit.cellStyle(IMG('pets'), 3, 2, P.k + (mode === 'sleep' ? 3 : 0)) + '"></div>' + deco : (mode === 'sleep' ? pd.z : pd.e) + deco;
    if (mode === 'idle' && low) say({ food: '배고파요…', clean: '씻고 싶어요!', fun: '심심해요~', energy: '졸려요…' }[low[0]]);
  }
  function say(m) { const s = R('.pt-say'); if (!s) return; s.textContent = m; s.hidden = false; clearTimeout(say.t); say.t = setTimeout(() => { s.hidden = true; }, 2200); }
  function fx(ch, x, y) { const f = R('.pt-fx'); if (!f) return; const i = document.createElement('i'); i.textContent = ch; i.style.left = (x != null ? x : 40 + Math.random() * 20) + '%'; i.style.top = (y != null ? y : 40 + Math.random() * 20) + '%'; f.appendChild(i); setTimeout(() => i.remove(), 1000); }
  function gain(k, v, xp) {
    P.s[k] = Math.min(100, P.s[k] + v); P.xp += xp;
    if (P.xp >= 100) { P.xp -= 100; P.lv++; sfx([523, 659, 784, 1046], .15, 'triangle', .06); for (let i = 0; i < 8; i++) setTimeout(() => fx('✨'), i * 80); const d = DECO.find(x => x.lv === P.lv); sh.toast('레벨 업! Lv.' + P.lv + (d ? ' · ' + d.n + ' 얻었어요!' : '')); api.result('pet', P.lv * 100, { lv: P.lv }); }
    paint(); save();
  }
  function anim(cls, ms) { const p = R('.pt-pet'); p.classList.remove('eat', 'hop'); void p.offsetWidth; p.classList.add(cls); timers.push(setTimeout(() => p.classList.remove(cls), ms)); }
  function clearAll() { timers.forEach(clearTimeout); timers = []; clearInterval(loop); loop = 0; root.querySelectorAll('.pt-ball,.pt-night').forEach(n => n.remove()); mode = 'idle'; }
  function feed() {
    const p = sh.panel('<h2>무엇을 줄까요?</h2><div class="pt-foods">' + FOODS.map((f, i) => '<button data-a="food" data-i="' + i + '" aria-label="' + f[0] + '">' + f[1] + '</button>').join('') + '</div><div class="kk-acts"><button class="kk-btn gray" data-a="close">닫기</button></div>');
    return p;
  }
  function wash() {
    mode = 'wash'; say('문질문질 해 주세요!'); let acc = 0, lastP = null;
    const pet = R('.pt-pet');
    const mv = e => { if (!lastP) { lastP = e; return; } const d = Math.hypot(e.clientX - lastP.clientX, e.clientY - lastP.clientY); lastP = e; acc += d; if (acc > 40) { acc = 0; const r = root.getBoundingClientRect(); fx('🫧', (e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100); P.s.clean = Math.min(100, P.s.clean + 3); paint(); sfx([900 + Math.random() * 300], .03, 'sine', .02); if (P.s.clean >= 100) end(); } };
    const up = () => { lastP = null; };
    const end = () => { pet.removeEventListener('pointermove', mv); pet.removeEventListener('pointerup', up); if (mode !== 'wash') return; mode = 'idle'; gain('clean', 0, 6); anim('hop', 900); say('반짝반짝 깨끗해!'); };
    pet.addEventListener('pointermove', mv); pet.addEventListener('pointerup', up);
    timers.push(setTimeout(end, 8000));
  }
  function ball() {
    mode = 'ball'; say('공을 잡아 봐요!'); let n = 0;
    const spawnBall = () => { if (mode !== 'ball') return; const b = document.createElement('button'); b.className = 'pt-ball'; b.textContent = '⚽'; b.style.left = 8 + Math.random() * 78 + '%'; b.style.top = 22 + Math.random() * 46 + '%'; b.dataset.a = 'hit'; root.appendChild(b); timers.push(setTimeout(() => b.remove(), 1300)); };
    for (let i = 0; i < 10; i++) timers.push(setTimeout(spawnBall, i * 900));
    timers.push(setTimeout(() => { if (mode !== 'ball') return; mode = 'idle'; gain('fun', 0, 2); say('재밌었다!'); anim('hop', 900); }, 10 * 900 + 1200));
    ball.hit = b => { b.remove(); n++; P.s.fun = Math.min(100, P.s.fun + 7); P.s.energy = Math.max(0, P.s.energy - 2); P.xp += 1; fx('💖'); sfx([700 + n * 30], .05, 'triangle', .04); anim('hop', 450); paint(); };
  }
  function sleep() {
    if (P.s.energy > 85) { say('아직 안 졸려요!'); return; }
    mode = 'sleep'; paint(); root.insertAdjacentHTML('beforeend', '<div class="pt-night"></div>'); R('.pt-pet').classList.add('sleep');
    for (let i = 0; i < 4; i++) timers.push(setTimeout(() => fx('💤', 56, 30), i * 900));
    timers.push(setTimeout(() => { R('.pt-pet').classList.remove('sleep'); const n = R('.pt-night'); if (n) n.remove(); mode = 'idle'; P.s.energy = 100; gain('energy', 0, 4); say('푹 잤다! 좋은 아침!'); }, 4200));
  }
  function decoMenu() {
    sh.panel('<h2>꾸미기</h2><div class="pt-foods">' + DECO.map((d, i) => '<button data-a="wear" data-i="' + i + '"' + (P.lv < d.lv ? ' disabled style="filter:grayscale(1);opacity:.5"' : '') + '>' + ITEMS[d.i] + '</button>').join('') + '<button data-a="wear" data-i="-1">✖️</button></div><p>' + DECO.map(d => d.n + ' Lv.' + d.lv).join(' · ') + '에 열려요</p><div class="kk-acts"><button class="kk-btn gray" data-a="close">닫기</button></div>');
  }
  function click(e) {
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a;
    if (a === 'adopt') { const k = +b.dataset.i; P = { k, name: ['몽이', '나비', '깡총이'][k], lv: 1, xp: 0, s: { food: 70, clean: 70, fun: 70, energy: 80 }, ts: Date.now() }; save(); menu(); }
    else if (a === 'play') enter();
    else if (a === 'home') { save(); menu(); }
    else if (mode !== 'idle' && a !== 'hit' && a !== 'pet') return sh.toast('조금만 기다려요!');
    else if (a === 'feed') feed();
    else if (a === 'food') { b.closest('.kk-layer').remove(); const i = +b.dataset.i, fav = i === PETS[P.k].fav; anim('eat', 1400); for (let k = 0; k < 4; k++) timers.push(setTimeout(() => fx(FOODS[i][1]), k * 300)); sfx([440, 520], .06, 'square', .03); gain('food', fav ? 35 : 22, fav ? 8 : 5); say(fav ? '이거 제일 좋아!! 💕' : '냠냠 맛있다!'); }
    else if (a === 'close') b.closest('.kk-layer').remove();
    else if (a === 'wash') wash();
    else if (a === 'ball') ball();
    else if (a === 'hit') ball.hit(b);
    else if (a === 'sleep') sleep();
    else if (a === 'deco') decoMenu();
    else if (a === 'wear') { const i = +b.dataset.i; P.deco = i < 0 ? null : i; b.closest('.kk-layer').remove(); paint(); save(); anim('hop', 900); }
    else if (a === 'pet' && mode === 'idle') { anim('hop', 900); fx('💗'); P.s.fun = Math.min(100, P.s.fun + 2); paint(); sfx([880], .05, 'sine', .03); }
  }
  root.addEventListener('click', click); menu();
  return { pause() { save(); }, destroy() { save(); clearAll(); root.removeEventListener('click', click); } };
}
window.ChoiGames = window.ChoiGames || {}; window.ChoiGames.pet = { mount };
})();

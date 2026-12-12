/* 최씨네 게임장 · 우아한 마트 (뼈대 V1: 그림은 나중에 시트 3장으로 교체) */
(() => {
'use strict';
/* 그림 시트: bg(가게 배경), goods(4×4 상품 16개), guests(4칸: 손님 4명) */
const READY = false, AV = 1;
const GOODS = [
  ['사과', '🍎'], ['바나나', '🍌'], ['딸기', '🍓'], ['수박', '🍉'], ['당근', '🥕'], ['우유', '🥛'], ['빵', '🍞'], ['달걀', '🥚'],
  ['치즈', '🧀'], ['쿠키', '🍪'], ['아이스크림', '🍦'], ['사탕', '🍬'], ['주스', '🧃'], ['생선', '🐟'], ['도넛', '🍩'], ['케이크', '🍰']
];
const GUESTS = [['토끼 손님', '🐰'], ['곰 손님', '🐻'], ['고양이 손님', '🐱'], ['펭귄 손님', '🐧']];
const LV = [
  { n: '쉬움', d: '물건만 담아요', items: [1, 2], kinds: 8, maxP: 3, pay: 'exact', guests: 4 },
  { n: '보통', d: '10원으로 계산하고 거스름돈', items: [2, 3], kinds: 12, maxP: 4, pay: 10, guests: 5 },
  { n: '어려움', d: '20원·50원, 개수도 많아요', items: [2, 4], kinds: 16, maxP: 9, pay: 'big', guests: 5 }
];
const CSS = `
.mt-shop{position:absolute;inset:0;display:grid;grid-template-columns:1fr 1.25fr;grid-template-rows:minmax(0,1fr) auto;gap:1.6cqh 1.6cqw;padding:62px 1.6cqw 1.6cqh}
.mt-guest{grid-row:1/3;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:2cqh}
.mt-face{font-family:system-ui;font-size:min(30cqh,22cqw);line-height:1;transition:transform .3s}
.mt-face.happy{animation:mtHop .5s ease 2}@keyframes mtHop{50%{transform:translateY(-6cqh)}}
.mt-face.sad{transform:rotate(-8deg)}
.mt-bub{position:relative;max-width:96%;margin-bottom:2cqh;padding:1.6cqh 2cqh;border-radius:26px;background:#fff;border:4px solid #ffcf3a;box-shadow:0 5px 0 rgba(40,50,90,.18);font-size:min(3.8cqh,3cqw);text-align:center}
.mt-bub:after{content:'';position:absolute;left:50%;bottom:-18px;margin-left:-12px;border:12px solid transparent;border-top-color:#ffcf3a}
.mt-want{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:6px}
.mt-want span{display:inline-flex;align-items:center;gap:3px;padding:3px 10px;border-radius:99px;background:#fff6d1;border:2px solid #ffe08a;font-size:min(3.6cqh,2.8cqw)}
.mt-want span.ok{background:#d9f7d6;border-color:#7be07a}
.mt-want i{font-style:normal;font-family:system-ui}
.mt-counter{position:absolute;left:0;right:0;bottom:0;height:22%;background:linear-gradient(180deg,#ffb86b,#e98a3c);border-top:6px solid #fff;border-radius:22px 22px 0 0;z-index:-1}
.mt-shelf{min-height:0;display:grid;grid-template-columns:repeat(4,1fr);gap:1.2cqh;align-content:start;padding:1.6cqh;border-radius:24px;background:linear-gradient(180deg,#fff7e8,#ffe7c2);border:4px solid #fff;box-shadow:0 6px 0 rgba(150,90,30,.25);overflow:auto}
.mt-item{position:relative;min-height:min(15cqh,110px);border:3px solid #fff;border-radius:18px;background:#fff;box-shadow:0 4px 0 #f0c98f;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2px;font-size:min(2.6cqh,1.7cqw)}
.mt-item b{font-weight:400;font-family:system-ui;font-size:min(8cqh,5.4cqw);line-height:1.1;width:80%;flex:1;display:grid;place-items:center;background-size:contain!important}
.mt-item em{position:absolute;right:4px;top:4px;font-style:normal;padding:1px 7px;border-radius:99px;background:#ffd23f;color:#7a4700;font-size:min(2.6cqh,1.8cqw)}
.mt-item:active{transform:scale(.94)}
.mt-side{display:flex;flex-direction:column;gap:1.2cqh;min-height:0}
.mt-basket{display:flex;flex-wrap:wrap;gap:6px;align-content:flex-start;min-height:min(14cqh,90px);padding:1.2cqh 1.4cqh;border-radius:22px;background:rgba(255,255,255,.9);border:4px dashed #8fb8e8;font-size:min(3.2cqh,2.4cqw)}
.mt-basket button{border:2px solid #cfe0f5;border-radius:99px;background:#fff;padding:2px 10px;font-size:inherit}
.mt-basket button i{font-style:normal;font-family:system-ui}
.mt-pay{display:flex;flex-direction:column;gap:1cqh;padding:1.4cqh;border-radius:22px;background:#fff;border:4px solid #7be07a;font-size:min(3.4cqh,2.6cqw);text-align:center}
.mt-coins{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
.mt-coin{width:min(12cqh,9cqw);height:min(12cqh,9cqw);border-radius:50%;border:4px solid #fff;background:radial-gradient(circle at 35% 30%,#fff3a8,#ffc21a 60%,#d98a00);box-shadow:0 4px 0 #b06d00;font-size:min(4.4cqh,3.2cqw);color:#7a4700;display:grid;place-items:center}
.mt-coin.c5{background:radial-gradient(circle at 35% 30%,#fff,#d7dde8 60%,#9aa6bd);box-shadow:0 4px 0 #6f7a93;color:#38405c}
.mt-coin.c10{background:radial-gradient(circle at 35% 30%,#ffd9b0,#e08a4a 60%,#a85a20);box-shadow:0 4px 0 #7a3d10;color:#fff}
.mt-tray{min-height:min(9cqh,60px);display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;padding:6px;border-radius:16px;background:#f2f7ff;border:3px dashed #b8c8e4}
.mt-tray .mt-coin{width:min(8cqh,6cqw);height:min(8cqh,6cqw);font-size:min(3cqh,2.2cqw)}
@container (max-aspect-ratio:1/1){.mt-shop{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr) auto;padding-top:58px}.mt-shop>.mt-shelf,.mt-shop>.mt-side,.mt-shop>.mt-pay{grid-column:1!important}.mt-shop>.mt-shelf{grid-row:2!important}.mt-shop>.mt-side{grid-row:3!important}.mt-shop>.mt-pay{grid-row:2/4!important}.mt-guest{grid-row:auto;flex-direction:row;align-items:flex-end;gap:2cqw;padding-bottom:0}.mt-face{font-size:18cqw}.mt-bub{font-size:3.8cqw;margin:0}.mt-want span{font-size:3.6cqw}.mt-item{font-size:2.8cqw}.mt-item b{font-size:8cqw}.mt-item em{font-size:2.8cqw}.mt-basket,.mt-pay{font-size:3.8cqw}.mt-coin{width:13cqw;height:13cqw;font-size:4.6cqw}.mt-tray .mt-coin{width:9cqw;height:9cqw;font-size:3.4cqw}.mt-counter{display:none}}
`;
function mount(el, api) {
  const kit = window.KidKit; if (!document.getElementById('mt-css')) { const s = document.createElement('style'); s.id = 'mt-css'; s.textContent = CSS; document.head.appendChild(s); }
  const sh = kit.shell(el, { bg: '#ffe9c9', menuBg: 'linear-gradient(180deg,#ffe0b0,#fff4e0)' }), root = sh.root;
  const IMG = n => 'games/assets/mart/' + n + '.webp?v=' + AV;
  if (READY) root.style.background = 'url(' + IMG('bg') + ') center/cover';
  root.insertAdjacentHTML('beforeend', '<div class="kk-hud" data-k="hud" hidden><button class="kk-ib" data-a="pause" aria-label="그만하기">⌂</button><span class="kk-chip" data-k="no">손님 1/5</span><span class="sp"></span><span class="kk-chip" data-k="score">🪙 0</span></div>' + (READY ? '' : '<div class="kk-ph">임시 그림 · 에셋 준비 중</div>'));
  const Q = k => root.querySelector('[data-k="' + k + '"]');
  const sfx = (f, d, w, v) => kit.tone(api, f, d, w, v);
  const data = () => api.data('mart');
  let lv = LV[0], lvi = 0, n = 0, score = 0, good = 0, want = [], basket = [], prices = [], step = 'pick', paid = 0, tray = [], guest = 0, t0 = 0;
  const icon = (i, big) => READY ? '<b style="' + kit.cellStyle(IMG('goods'), 4, 4, i) + '"></b>' : (big ? '<b>' + GOODS[i][1] + '</b>' : '<i>' + GOODS[i][1] + '</i>');
  function menu() {
    sh.clear(); Q('hud').hidden = true; const g = data();
    sh.layer('kk-menu', '<h1 class="kk-logo">우아한 마트</h1><p class="kk-sub">손님이 원하는 물건을 담고, 돈을 계산해요! 최고 ' + (g.best || 0) + '점</p>' +
      '<div class="kk-cards">' + LV.map((l, i) => '<button class="kk-card' + (i === lvi ? ' on' : '') + '" data-a="lv" data-i="' + i + '"><b>' + ['🛒', '🪙', '💰'][i] + '</b>' + l.n + '<small>' + l.d + '</small></button>').join('') + '</div>' +
      '<div class="kk-row"><button class="kk-btn" data-a="start">🏪 가게 열기</button></div>');
  }
  function start() {
    if (api.round && !api.round('우아한 마트 ' + lv.n)) return;
    sh.clear(); Q('hud').hidden = false; n = 0; score = 0; good = 0; t0 = performance.now();
    prices = GOODS.map((_, i) => 1 + ((i * 7 + 3) % lv.maxP));
    next();
  }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function next() {
    n++; if (n > lv.guests) return end();
    guest = rnd(0, GUESTS.length - 1); basket = []; tray = []; step = 'pick';
    const k = rnd(lv.items[0], lv.items[1]); want = [];
    while (want.length < k) { const i = rnd(0, lv.kinds - 1); if (!want.some(w => w.i === i)) want.push({ i, c: lvi === 2 ? rnd(1, 3) : lvi === 1 ? rnd(1, 2) : 1 }); }
    render(); sfx([660, 880], .08, 'triangle', .05);
  }
  const total = () => basket.reduce((s, i) => s + prices[i], 0);
  const cnt = i => basket.filter(x => x === i).length;
  const done = () => want.every(w => cnt(w.i) === w.c) && basket.length === want.reduce((s, w) => s + w.c, 0);
  function render(mood) {
    sh.clear('.mt-shop'); Q('no').textContent = '손님 ' + n + '/' + lv.guests; Q('score').textContent = '🪙 ' + score;
    const gs = READY ? '<div class="mt-face' + (mood ? ' ' + mood : '') + '" style="width:min(36cqh,26cqw);aspect-ratio:1;' + kit.cellStyle(IMG('guests'), 2, 2, guest) + '"></div>' : '<div class="mt-face' + (mood ? ' ' + mood : '') + '">' + GUESTS[guest][1] + '</div>';
    let bub;
    if (step === 'pick') bub = GUESTS[guest][0] + ': 이거 주세요!<div class="mt-want">' + want.map(w => '<span class="' + (cnt(w.i) === w.c ? 'ok' : '') + '">' + (READY ? GOODS[w.i][0] : '<i>' + GOODS[w.i][1] + '</i>' + GOODS[w.i][0]) + ' ×' + w.c + '</span>').join('') + '</div>';
    else if (step === 'change') bub = '모두 <b>' + total() + '원</b>이죠? 여기 <b>' + paid + '원</b>이요!<br>거스름돈을 주세요';
    else bub = mood === 'happy' ? '고마워요! 또 올게요 💖' : '어? 다시 해 볼까요?';
    const shop = document.createElement('div'); shop.className = 'mt-shop';
    shop.innerHTML = '<div class="mt-guest"><div class="mt-counter"></div><div class="mt-bub">' + bub + '</div>' + gs + '</div>' +
      (step === 'pick' ? '<div class="mt-shelf" style="grid-column:2;grid-row:1">' + GOODS.slice(0, lv.kinds).map((g, i) => '<button class="mt-item" data-a="add" data-i="' + i + '">' + icon(i, true) + g[0] + '<em>' + prices[i] + '원</em></button>').join('') + '</div>' +
        '<div class="mt-side" style="grid-column:2;grid-row:2"><div class="mt-basket">🧺 ' + (basket.length ? basket.map((i, k) => '<button data-a="rm" data-k="' + k + '">' + (READY ? GOODS[i][0] : '<i>' + GOODS[i][1] + '</i>') + ' ✕</button>').join('') : '<span style="color:#8a9ab8">물건을 눌러 담아요</span>') + '</div>' +
        '<div class="kk-row"><span class="kk-chip">합계 ' + total() + '원</span><button class="kk-btn green" data-a="ok">' + (lv.pay === 'exact' ? '드릴게요!' : '계산하기') + '</button></div></div>'
      : step === 'change' ? '<div class="mt-pay" style="grid-row:1/3"><div>거스름돈: <b>' + paid + ' − ' + total() + ' = ?</b></div><div class="mt-tray">' + (tray.length ? tray.map((c, k) => '<button class="mt-coin c' + c + '" data-a="untray" data-k="' + k + '">' + c + '</button>').join('') : '<span style="color:#8a9ab8">동전을 눌러 올려요</span>') + '</div><div>올린 돈 <b>' + tray.reduce((a, b) => a + b, 0) + '원</b></div>' +
        '<div class="mt-coins">' + [1, 5, 10].map(c => '<button class="mt-coin c' + c + '" data-a="coin" data-c="' + c + '">' + c + '</button>').join('') + '</div><div class="kk-row"><button class="kk-btn green" data-a="give">거스름돈 드리기</button></div></div>'
      : '<div></div>');
    root.appendChild(shop);
  }
  function finishGuest(ok) {
    step = 'bye'; if (ok) { good++; score += 100 + Math.max(0, 50 - Math.round((performance.now() - t0) / 1000) * 2); sfx([660, 880, 1100], .1, 'triangle', .06); } else sfx([300, 220], .14, 'sawtooth', .04);
    render(ok ? 'happy' : 'sad'); t0 = performance.now();
    setTimeout(() => { if (root.isConnected && step === 'bye') { if (ok) next(); else { step = want.length ? 'pick' : 'pick'; basket = []; tray = []; render(); } } }, ok ? 1300 : 1100);
  }
  function end() {
    sh.clear('.mt-shop'); Q('hud').hidden = true; const g = data();
    api.result('mart', score, { completed: (g.completed || 0) + 1, served: (g.served || 0) + good });
    sh.panel('<h2>오늘 장사 끝!</h2><div class="kk-big">🪙 ' + score + '</div><p>손님 ' + good + '명을 웃게 했어요</p><div class="kk-acts"><button class="kk-btn blue" data-a="menu">처음으로</button><button class="kk-btn" data-a="retry">다시 하기</button></div>');
  }
  function click(e) {
    const b = e.target.closest('button[data-a]'); if (!b) return; const a = b.dataset.a;
    if (a === 'lv') { lvi = +b.dataset.i; lv = LV[lvi]; menu(); }
    else if (a === 'start' || a === 'retry') start();
    else if (a === 'menu') menu();
    else if (a === 'pause') menu();
    else if (a === 'add' && step === 'pick') { basket.push(+b.dataset.i); sfx([520 + basket.length * 40], .05, 'sine', .04); render(); }
    else if (a === 'rm' && step === 'pick') { basket.splice(+b.dataset.k, 1); render(); }
    else if (a === 'ok' && step === 'pick') {
      if (!done()) { sh.toast('손님이 말한 물건과 개수를 다시 봐요!'); sfx([300], .1, 'square', .03); return; }
      if (lv.pay === 'exact') return finishGuest(true);
      const tt = total(); paid = lv.pay === 10 ? Math.max(10, Math.ceil(tt / 10) * 10 + (tt % 10 ? 0 : 10)) : ([20, 50].find(v => v > tt) || 100);
      step = 'change'; tray = []; render(); sfx([700], .06, 'triangle', .04);
    }
    else if (a === 'coin' && step === 'change') { tray.push(+b.dataset.c); sfx([880], .04, 'square', .03); render(); }
    else if (a === 'untray' && step === 'change') { tray.splice(+b.dataset.k, 1); render(); }
    else if (a === 'give' && step === 'change') { const ch = paid - total(), got = tray.reduce((x, y) => x + y, 0); if (got === ch) finishGuest(true); else { sh.toast(got < ch ? '조금 모자라요! 거스름돈은 ' + paid + '−' + total() : '너무 많이 줬어요!'); sfx([300], .1, 'square', .03); } }
  }
  root.addEventListener('click', click); menu();
  return { pause() {}, destroy() { root.removeEventListener('click', click); } };
}
window.ChoiGames = window.ChoiGames || {}; window.ChoiGames.mart = { mount };
})();

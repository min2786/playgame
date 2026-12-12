/* 최씨네 게임장 · 메모리팡 V2 (6~9세, 터치 최적화)
   화면: 동화풍 배경 + 이미지 에셋(games/assets/memory). 가로/세로 화면 모두 대응(컨테이너 쿼리).
   모드: 일반 · 도전(제한 시간) · 2인 번갈아. 테마: 동물 · 과일 · 바다. */
(() => {
'use strict';
const A = "games/assets/memory/";
const IMG = n => A + n + ".webp?v=5";
const CSS = [
".mp{position:absolute;inset:0;overflow:hidden;container-type:size;font-family:Jua,sans-serif;color:#3d2a6e;user-select:none;-webkit-user-select:none;background:#8fd3ff url('" + IMG("bg") + "') center/cover no-repeat}",
".mp [hidden]{display:none!important}",
".mp button{font:inherit;-webkit-tap-highlight-color:transparent;touch-action:manipulation}",
".mp img{-webkit-user-drag:none;user-select:none}",
/* 공통 이미지 버튼 */
".mp-ib{display:block;border:0;padding:0;background:none;cursor:pointer;transition:transform .14s ease,filter .14s ease;filter:drop-shadow(0 6px 8px rgba(60,40,120,.25))}",
".mp-ib img{display:block;width:100%;height:auto}",
".mp-ib:hover{transform:translateY(-2px) scale(1.03);filter:drop-shadow(0 8px 12px rgba(60,40,120,.32)) brightness(1.06)}",
".mp-ib:active{transform:translateY(2px) scale(.98)}",
".mp-ib:focus-visible{outline:4px solid #fff;outline-offset:4px;border-radius:30px}",
/* 상단 바 */
".mp-topbar{position:absolute;top:2cqh;left:2cqw;right:2cqw;display:flex;align-items:center;justify-content:space-between;gap:8px;z-index:4;pointer-events:none}",
".mp-topbar>*{pointer-events:auto}",
".mp-starbar span{position:absolute;left:32%;right:9%;top:0;bottom:0;display:grid;place-items:center;font-variant-numeric:tabular-nums}",
".mp-starbar{position:relative;--h:clamp(34px,7cqh,58px);height:var(--h);width:calc(var(--h) * 3.16);flex:none;background:url('" + IMG("bar_star") + "') center/100% 100% no-repeat;display:block;box-sizing:border-box;color:#fff;font-size:clamp(14px,3.2cqh,24px);text-shadow:0 2px 0 rgba(20,20,70,.5);margin-left:auto}",
/* 메뉴 */
".mp-menu{position:absolute;inset:0;z-index:2}",
".mp-col{position:absolute;left:50%;transform:translateX(-50%);top:2cqh;width:min(32cqw,500px);display:flex;flex-direction:column;align-items:center;gap:1.1cqh;z-index:3}",
".mp-logo-img{width:100%;max-height:27cqh;object-fit:contain;animation:mp-bob 3.2s ease-in-out infinite;filter:drop-shadow(0 8px 10px rgba(80,40,130,.25))}",
".mp-start-btn{width:min(78%,40cqh*3.1);margin-top:.5cqh;animation:mp-pulse 1.8s ease-in-out infinite}",
".mp-sub-btn{width:min(62%,8.4cqh*4.3)}",
".mp-char{position:absolute;bottom:16cqh;height:min(54cqh,44cqw);z-index:1;filter:drop-shadow(0 10px 10px rgba(40,60,40,.25));pointer-events:none}",
".mp-char.boy{left:7cqw;animation:mp-bob 2.6s ease-in-out infinite}.mp-char.girl{right:7cqw;animation:mp-bob 2.6s ease-in-out .4s infinite}",
".mp-tray{position:absolute;left:50%;bottom:2.5cqh;transform:translateX(-50%);width:min(66cqw,900px);display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1.6cqw;padding:2.4cqh 2cqw 1.6cqh;box-sizing:border-box;border-radius:28px;background:rgba(255,255,255,.42);border:3px solid rgba(255,255,255,.85);box-shadow:0 10px 24px rgba(60,80,40,.18);backdrop-filter:blur(4px);z-index:3}",
".mp-diff{position:relative;border:0;padding:0;background:none;cursor:pointer;transition:transform .15s ease,filter .15s ease;filter:drop-shadow(0 4px 4px rgba(60,40,120,.18))}",
".mp-diff img{display:block;width:100%;height:auto}",
".mp-diff[aria-pressed=true]{transform:translateY(-6px) scale(1.06);filter:drop-shadow(0 0 10px #fff6a8) drop-shadow(0 0 4px #ffd24a) drop-shadow(0 6px 6px rgba(60,40,120,.25))}",
".mp-diff[aria-pressed=true]:after{content:'✓';position:absolute;top:-8px;right:-6px;width:26px;height:26px;border-radius:50%;background:#3fcf7a;color:#fff;font-size:17px;display:grid;place-items:center;border:3px solid #fff;box-shadow:0 2px 4px rgba(0,0,0,.2)}",
".mp-mode-tag{position:absolute;left:50%;top:-15px;transform:translateX(-50%);white-space:nowrap;background:#fff;color:#8a4fd8;border-radius:12px;padding:3px 12px;font-size:clamp(12px,2.4cqh,16px);box-shadow:0 3px 0 #d9c8ff;z-index:4}",
/* 세로 화면 배치 */
".mp-ib{position:relative}.mp-ib .pr{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:contain;opacity:0}.mp-ib:active .pr{opacity:1}.mp-ib:active img:not(.pr){opacity:0}",
".mp-pet{position:absolute;bottom:14cqh;height:min(21cqh,16cqw);z-index:2;pointer-events:none;filter:drop-shadow(0 8px 8px rgba(40,60,40,.22));animation:mp-bob 2.2s ease-in-out infinite}.mp-pet.bunny{left:max(20cqw,calc(7cqw + 22cqh))}.mp-pet.cat{right:max(20cqw,calc(7cqw + 22cqh));animation-delay:.7s}",
"@container (max-aspect-ratio: 1/1){",
" .mp-pet{display:none}",
" .mp-col{top:9cqh;width:82cqw;gap:1.1cqh}",
" .mp-logo-img{max-height:22cqh}",
" .mp-start-btn{width:72%}.mp-sub-btn{width:58%}",
" .mp-char{height:25cqh;bottom:15cqh;z-index:2}",
" .mp-char.boy{left:-7cqw}.mp-char.girl{right:-7cqw}",
" .mp-tray{width:94cqw;gap:2cqw;padding:2.6cqh 2.4cqw 1.4cqh;bottom:2cqh}",
" .mp-topbar{top:1.4cqh}",
"}",
/* 플레이 화면 */
".mp-play{position:absolute;inset:0;display:flex;flex-direction:column;z-index:2;background:rgba(255,255,255,.18);backdrop-filter:blur(2px)}",
".mp-hud{flex:none;display:flex;align-items:center;gap:clamp(6px,1.4cqw,12px);padding:1.6cqh 2cqw 1cqh}",
".mp-back-btn{width:clamp(44px,8cqh,62px);flex:none}",
".mp-pill{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:clamp(62px,11cqw,110px);padding:4px 12px;border-radius:18px;background:#2c2f73;color:#fff;border:3px solid #fff;box-shadow:0 4px 0 rgba(30,30,90,.35);line-height:1.05}",
".mp-pill small{font-size:clamp(10px,1.9cqh,13px);color:#c8ccff}.mp-pill b{font-weight:400;font-size:clamp(16px,3.4cqh,24px);font-variant-numeric:tabular-nums}",
".mp-pill.warn{background:#e0405f;animation:mp-pulse .6s ease-in-out infinite}",
".mp-hud-gap{flex:1}",
".mp-round{width:clamp(44px,8cqh,62px);aspect-ratio:1;border-radius:50%;border:4px solid #fff;background:#8a4fd8;color:#fff;font-size:clamp(16px,3cqh,22px);box-shadow:0 5px 0 #5b2fa6,0 6px 10px rgba(40,20,90,.25);cursor:pointer;flex:none}",
".mp-round:active{transform:translateY(3px);box-shadow:0 2px 0 #5b2fa6}",
".mp-board-wrap{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:1cqh 2cqw 2cqh}",
".mp-board{display:grid;gap:var(--gap,10px);padding:clamp(8px,1.6cqh,16px);border-radius:26px;background:rgba(255,255,255,.5);border:4px solid rgba(255,255,255,.9);box-shadow:0 12px 28px rgba(50,60,120,.2);backdrop-filter:blur(3px)}",
".mp-card{position:relative;width:var(--cw,80px);height:var(--ch,84px);padding:0;border:0;background:none;perspective:700px;cursor:pointer}",
".mp-card-inner{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .36s cubic-bezier(.18,.78,.22,1)}",
".mp-card.is-open .mp-card-inner,.mp-card.is-matched .mp-card-inner{transform:rotateY(180deg)}",
".mp-face{position:absolute;inset:0;border-radius:16%;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:grid;place-items:center}",
".mp-back{background:url('" + IMG("card_back") + "') center/100% 100% no-repeat;filter:drop-shadow(0 4px 3px rgba(40,50,130,.3))}",
".mp-card:not(:disabled):hover .mp-back{filter:drop-shadow(0 0 8px #fff3a0) drop-shadow(0 4px 3px rgba(40,50,130,.3))}",
".mp-front{transform:rotateY(180deg);background:#fff8fb;border:4px solid #ffb3d2;box-shadow:inset 0 -5px 0 #ffe1ee,0 5px 0 #e889b2,0 7px 10px rgba(120,40,90,.2);box-sizing:border-box}",
".mp-emoji{font-family:'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif;font-size:calc(var(--cw,80px)*.52);line-height:1;filter:drop-shadow(0 4px 2px rgba(80,40,90,.18))}",
".mp-card.is-matched .mp-front{background:#effff5;border-color:#56d68f;box-shadow:inset 0 -5px 0 #c9f5da,0 5px 0 #2fae6a,0 0 16px rgba(90,230,150,.6)}",
".mp-card.is-matched{animation:mp-match .42s ease-out}",
".mp-card.is-miss .mp-front{animation:mp-shake .36s ease-in-out}",
".mp-card:focus-visible{outline:4px solid #ffd24a;outline-offset:3px;border-radius:14px}",
".mp-burst{position:absolute;left:50%;top:50%;width:160%;transform:translate(-50%,-50%) scale(.2);opacity:0;pointer-events:none;z-index:3;animation:mp-burst .6s ease-out forwards}",
".mp-plus{position:absolute;left:50%;top:10%;transform:translateX(-50%);color:#fff;font-size:calc(var(--cw,80px)*.3);text-shadow:0 2px 0 #e0569a,0 0 8px #ff7fbf;pointer-events:none;z-index:4;animation:mp-up .8s ease-out forwards}",
".mp-bottom{flex:none;display:flex;align-items:center;justify-content:center;gap:10px;padding:0 2cqw 1.6cqh}",
".mp-turn{background:#fff;color:#7a45c9;border-radius:18px;padding:6px 16px;font-size:clamp(14px,2.8cqh,20px);box-shadow:0 4px 0 #d9c8ff}",
".mp-score{display:flex;align-items:center;gap:6px;padding:6px 14px;border-radius:18px;color:#fff;border:3px solid #fff;font-size:clamp(14px,2.8cqh,20px);box-shadow:0 4px 0 rgba(30,30,90,.3);opacity:.75}",
".mp-score.p1{background:#3d8bff}.mp-score.p2{background:#ff5fa2}.mp-score.on{opacity:1;transform:scale(1.08);box-shadow:0 0 0 3px #ffd24a,0 4px 0 rgba(30,30,90,.3)}",
".mp-score b{font-weight:400;font-size:1.25em}",
".mp-combo{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);z-index:6;pointer-events:none;background:#ffd24a;color:#7a3c00;border:4px solid #fff;border-radius:22px;padding:6px 22px;font-size:clamp(20px,5cqh,34px);box-shadow:0 6px 0 #d18a10;animation:mp-combo 1s ease-out forwards;white-space:nowrap}",
/* 팝업 */
".mp-overlay{position:absolute;inset:0;z-index:8;display:grid;place-items:center;padding:3cqh 3cqw;background:rgba(60,40,120,.38);backdrop-filter:blur(5px);overflow:auto}",
".mp-panel{position:relative;width:min(480px,100%);max-height:100%;overflow:auto;box-sizing:border-box;border:6px solid #fff;border-radius:30px;padding:22px 20px 18px;background:#fff8ee;box-shadow:0 0 0 4px #ffb3d2,0 18px 40px rgba(60,30,110,.35);text-align:center}",
".mp-panel h2{margin:0 0 4px;font-size:clamp(26px,5cqh,36px);font-weight:400;color:#e0569a;text-shadow:0 3px 0 #ffd6e8}",
".mp-panel p{margin:4px 0 12px;color:#7d6a99;font-family:system-ui,sans-serif;font-size:14px;line-height:1.5}",
".mp-panel-img{width:58%;max-width:220px;margin:-6px auto 4px;display:block}",
".mp-label{display:block;text-align:left;font-size:16px;color:#8a4fd8;margin:12px 0 7px}",
".mp-opts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}",
".mp-opt{min-height:62px;border:3px solid #eadcff;border-radius:16px;background:#fff;color:#5b4a86;font-size:17px;cursor:pointer;padding:6px 4px;box-shadow:0 4px 0 #eadcff}",
".mp-opt span{display:block;font-family:'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif;font-size:24px;line-height:1.1}",
".mp-opt small{display:block;font-size:12px;color:#9b8bb8}",
".mp-opt[aria-pressed=true]{border-color:#ffb02e;background:#fff3c9;color:#8a4a00;box-shadow:0 4px 0 #f2b54a}",
".mp-big{width:100%;min-height:58px;margin-top:14px;border:4px solid #fff;border-radius:22px;background:#ffb51f;color:#fff;font-size:24px;text-shadow:0 2px 0 #c46d00;box-shadow:0 6px 0 #d97f00,0 0 0 3px #ffcf5a;cursor:pointer}",
".mp-big:active{transform:translateY(3px);box-shadow:0 3px 0 #d97f00,0 0 0 3px #ffcf5a}",
".mp-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}",
".mp-act{min-height:52px;border:4px solid #fff;border-radius:20px;background:#8a6cf0;color:#fff;font-size:18px;box-shadow:0 5px 0 #5f44c4,0 0 0 3px #c9b8ff;cursor:pointer}",
".mp-act.pink{background:#ff6aa8;box-shadow:0 5px 0 #d2417f,0 0 0 3px #ffbfd9}",
".mp-act:active{transform:translateY(3px)}",
".mp-rec{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;text-align:left}",
".mp-rec div{background:#fff;border-radius:16px;padding:10px 12px;border:3px solid #f1e6ff}",
".mp-rec small{display:block;color:#9b8bb8;font-size:12px}.mp-rec b{font-weight:400;font-size:20px;color:#5b4a86}",
".mp-result-score{font-size:22px;color:#8a4fd8;margin:6px 0}.mp-result-score b{font-size:34px;color:#ff8a00;font-weight:400}",
".mp-result-line{background:#fff;border-radius:16px;padding:10px;margin:8px 0;color:#7d6a99;font-family:system-ui,sans-serif;font-size:14px;line-height:1.5;border:3px solid #f1e6ff}",
".mp-close{position:absolute;top:8px;right:10px;width:40px;height:40px;border-radius:50%;border:3px solid #fff;background:#c9b8ff;color:#fff;font-size:18px;cursor:pointer;box-shadow:0 3px 0 #9c86e8}",
".mp-confetti{position:absolute;inset:0;pointer-events:none;z-index:9;overflow:hidden}",
".mp-confetti img{position:absolute;width:22%;animation:mp-fall 2.4s ease-in forwards}",
"@keyframes mp-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.4cqh)}}",
".mp-col .mp-logo-img{animation-name:mp-bob}",
"@keyframes mp-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}}",
"@keyframes mp-match{0%{transform:scale(1)}40%{transform:scale(1.12)}100%{transform:scale(1)}}",
"@keyframes mp-shake{0%,100%{transform:rotateY(180deg) translateX(0)}25%{transform:rotateY(180deg) translateX(-6px)}75%{transform:rotateY(180deg) translateX(6px)}}",
"@keyframes mp-burst{0%{transform:translate(-50%,-50%) scale(.2) rotate(0);opacity:1}100%{transform:translate(-50%,-50%) scale(1.1) rotate(40deg);opacity:0}}",
"@keyframes mp-up{0%{transform:translate(-50%,0);opacity:1}100%{transform:translate(-50%,-80%);opacity:0}}",
"@keyframes mp-combo{0%{transform:translate(-50%,-50%) scale(.4);opacity:0}20%{transform:translate(-50%,-50%) scale(1.12);opacity:1}70%{transform:translate(-50%,-50%) scale(1);opacity:1}100%{transform:translate(-50%,-80%) scale(.9);opacity:0}}",
"@keyframes mp-fall{0%{transform:translateY(-20cqh) rotate(0);opacity:1}100%{transform:translateY(120cqh) rotate(220deg);opacity:.9}}",
"@media(prefers-reduced-motion:reduce){.mp *{animation:none!important;transition:none!important}}"
].join("\n");

const THEMES = {
  animal: { n:"동물 친구", icon:"🐼", set:[["🐼","판다"],["🦊","여우"],["🐸","개구리"],["🐰","토끼"],["🐻","곰"],["🐱","고양이"],["🐧","펭귄"],["🦁","사자"],["🐯","호랑이"],["🐨","코알라"],["🐵","원숭이"],["🦄","유니콘"]] },
  fruit:  { n:"과일 바구니", icon:"🍓", set:[["🍓","딸기"],["🍎","사과"],["🍌","바나나"],["🍇","포도"],["🍉","수박"],["🍑","복숭아"],["🍒","체리"],["🍍","파인애플"],["🥝","키위"],["🍋","레몬"],["🍐","배"],["🍊","귤"]] },
  sea:    { n:"바다 탐험", icon:"🐳", set:[["🐳","고래"],["🐙","문어"],["🐠","열대어"],["🦀","게"],["🐬","돌고래"],["🦈","상어"],["🐡","복어"],["🐚","소라"],["🦞","가재"],["🐢","거북이"],["🦑","오징어"],["⭐","불가사리"]] }
};
/* 난이도: 에셋에 적힌 배치(가로×세로) 그대로 */
const DIFFS = [
  { id:"easy", img:"diff_easy", n:"쉬움", cols:4, rows:3, time:70 },
  { id:"normal", img:"diff_normal", n:"보통", cols:4, rows:4, time:95 },
  { id:"hard", img:"diff_hard", n:"어려움", cols:5, rows:4, time:125 },
  { id:"challenge", img:"diff_challenge", n:"챌린지", cols:6, rows:4, time:160 }
];
const shuffle = list => {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
};
const fmtTime = sec => { sec = Math.max(0, Math.floor(sec)); const m = Math.floor(sec / 60), s = sec % 60; return m + ":" + String(s).padStart(2, "0"); };
const fmtLong = sec => { const m = Math.floor(sec / 60), s = sec % 60; return m ? m + "분 " + s + "초" : s + "초"; };

function mount(el, api) {
  if (!document.getElementById("mp-css")) {
    const style = document.createElement("style"); style.id = "mp-css"; document.head.appendChild(style);
  }
  document.getElementById("mp-css").textContent = CSS;
  el.innerHTML = '<div class="mp"><div class="mp-menu" data-k="menu"></div><div class="mp-play" data-k="play" hidden></div><div class="mp-overlay" data-k="overlay" hidden></div></div>';
  const root = el.firstElementChild;
  const K = k => root.querySelector('[data-k="' + k + '"]');
  const sfx = api.sfx;
  let diffIdx = 0, players = 1, theme = "animal", mode = "normal";
  let state = "menu", deck = [], opened = [], matched = new Set(), moves = 0, turn = 0, scores = [0, 0], combo = 0;
  let lock = false, resolveAt = 0, resolveLeft = 0, elapsedMs = 0, lastAt = 0, clockTimer = 0, resizeObs = null;
  let playerName = "1P", secondName = "친구";
  const stats = () => api.data("memory") || {};
  const D = () => DIFFS[diffIdx];
  const pairs = () => D().cols * D().rows / 2;
  function tone(freq, dur, wave, volume) { try { sfx.tone(freq, dur, wave || "sine", volume == null ? .07 : volume); } catch (e) {} }

  /* ── 메뉴 ── */
  function renderMenu() {
    state = "menu"; clearInterval(clockTimer); clockTimer = 0;
    K("play").hidden = true; K("overlay").hidden = true; K("menu").hidden = false;
    const best = stats().best ? Number(stats().best).toLocaleString("ko-KR") : "0";
    const tag = (players === 2 ? "둘이 하기 · " : "혼자 하기 · ") + THEMES[theme].n;
    K("menu").innerHTML =
      '<div class="mp-topbar"><div class="mp-starbar" title="최고 점수" aria-label="최고 점수 ' + best + '"><span>' + best + '</span></div></div>' +
      '<img class="mp-char boy" src="' + IMG("boy") + '" alt="">' +
      '<img class="mp-char girl" src="' + IMG("girl") + '" alt="">' +
      '<img class="mp-pet bunny" src="' + IMG("bunny") + '" alt=""><img class="mp-pet cat" src="' + IMG("cat") + '" alt="">' +
      '<div class="mp-col">' +
        '<img class="mp-logo-img" src="' + IMG("logo") + '" alt="메모리팡">' +
        '<button class="mp-ib mp-start-btn" type="button" data-a="start"><img src="' + IMG("btn_start") + '" alt="게임 시작"><img class="pr" src="' + IMG("btn_start_p") + '" alt=""></button>' +
        '<button class="mp-ib mp-sub-btn" type="button" data-a="stage"><img src="' + IMG("btn_stage") + '" alt="스테이지 선택"><img class="pr" src="' + IMG("btn_stage_p") + '" alt=""></button>' +
        '<button class="mp-ib mp-sub-btn" type="button" data-a="challenge"><img src="' + IMG("btn_challenge") + '" alt="도전 모드"><img class="pr" src="' + IMG("btn_challenge_p") + '" alt=""></button>' +
        '<button class="mp-ib mp-sub-btn" type="button" data-a="records"><img src="' + IMG("btn_records") + '" alt="기록 보기"><img class="pr" src="' + IMG("btn_records_p") + '" alt=""></button>' +
      '</div>' +
      '<div class="mp-tray" role="group" aria-label="난이도"><span class="mp-mode-tag">' + tag + '</span>' +
        DIFFS.map((d, i) => '<button class="mp-diff" type="button" data-a="diff" data-i="' + i + '" aria-pressed="' + (i === diffIdx) + '"><img src="' + IMG(d.img) + '" alt="' + d.n + ' ' + d.cols + '×' + d.rows + '"></button>').join("") +
      '</div>';
  }
  function panel(html) { K("overlay").hidden = false; K("overlay").innerHTML = '<section class="mp-panel">' + html + '</section>'; }
  function renderStage() {
    const opt = (a, val, cur, label, small, icon) => '<button class="mp-opt" type="button" data-a="' + a + '" data-v="' + val + '" aria-pressed="' + (val === cur) + '">' + (icon ? '<span>' + icon + '</span>' : '') + label + (small ? '<small>' + small + '</small>' : '') + '</button>';
    panel('<button class="mp-close" type="button" data-a="close" aria-label="닫기">✕</button><h2>스테이지 선택</h2><p>카드 그림과 함께할 친구를 골라요.</p>' +
      '<span class="mp-label">카드 그림</span><div class="mp-opts">' + Object.keys(THEMES).map(k => opt("theme", k, theme, THEMES[k].n, "", THEMES[k].icon)).join("") + '</div>' +
      '<span class="mp-label">누구랑 할까요?</span><div class="mp-opts" style="grid-template-columns:repeat(2,minmax(0,1fr))">' + opt("players", "1", String(players), "혼자 하기", "기록에 도전") + opt("players", "2", String(players), "둘이 하기", "번갈아 뒤집기") + '</div>' +
      '<button class="mp-big" type="button" data-a="start-normal">이대로 시작!</button>');
  }
  function renderChallenge() {
    const d = D();
    panel('<button class="mp-close" type="button" data-a="close" aria-label="닫기">✕</button><h2>도전 모드</h2><p>제한 시간 안에 모든 짝을 찾아요!<br>' + d.n + ' (' + d.cols + '×' + d.rows + ') · ' + fmtLong(d.time) + '</p>' +
      '<img class="mp-panel-img" src="' + IMG(d.img) + '" alt="">' +
      '<span class="mp-label">난이도</span><div class="mp-opts" style="grid-template-columns:repeat(4,minmax(0,1fr))">' + DIFFS.map((x, i) => '<button class="mp-opt" type="button" data-a="cdiff" data-v="' + i + '" aria-pressed="' + (i === diffIdx) + '">' + x.n + '<small>' + fmtLong(x.time) + '</small></button>').join("") + '</div>' +
      '<button class="mp-big" type="button" data-a="start-challenge">도전 시작!</button>');
  }
  function renderRecords() {
    const s = stats(), bm = s.bestMoves || {}, cb = s.challengeBest || {};
    panel('<button class="mp-close" type="button" data-a="close" aria-label="닫기">✕</button><h2>기록 보기</h2><p>지금까지 쌓은 메모리팡 기록이에요.</p>' +
      '<div class="mp-rec"><div><small>최고 점수</small><b>' + (s.best ? Number(s.best).toLocaleString("ko-KR") + "점" : "-") + '</b></div><div><small>완료한 판</small><b>' + (s.completed || 0) + '판</b></div>' +
      DIFFS.map(d => '<div><small>' + d.n + ' 최소 뒤집기</small><b>' + (bm[d.cols * d.rows / 2] ? bm[d.cols * d.rows / 2] + "번" : "-") + '</b></div>').join("") +
      DIFFS.map(d => '<div><small>' + d.n + ' 도전 최단 시간</small><b>' + (cb[d.id] ? fmtLong(cb[d.id]) : "-") + '</b></div>').join("") +
      '</div><button class="mp-big" type="button" data-a="close">확인</button>');
  }

  /* ── 플레이 ── */
  function layoutBoard() {
    const wrap = K("play").querySelector(".mp-board-wrap"), board = K("board");
    if (!wrap || !board) return;
    const d = D(), W = wrap.clientWidth - 24, H = wrap.clientHeight - 24;
    // 세로 화면이면 행·열을 바꿔 카드를 크게
    const portrait = H > W * 1.05;
    const cols = portrait ? Math.min(d.cols, d.rows) : d.cols, rows = d.cols * d.rows / cols;
    const gap = Math.max(6, Math.min(14, W * .014));
    const cw = Math.min((W - 24 - gap * (cols - 1)) / cols, ((H - 24 - gap * (rows - 1)) / rows) / 1.06, 150);
    board.style.gridTemplateColumns = "repeat(" + cols + ", " + Math.floor(cw) + "px)";
    board.style.setProperty("--gap", gap + "px");
    board.style.setProperty("--cw", Math.floor(cw) + "px");
    board.style.setProperty("--ch", Math.floor(cw * 1.06) + "px");
  }
  function startGame(m) {
    if (api.round && !api.round('새 판')) return; 
    mode = m || mode;
    clearInterval(clockTimer);
    const set = THEMES[theme].set.slice(0, pairs());
    deck = shuffle(set.flatMap(([e, n]) => [{ e, n }, { e, n }]));
    opened = []; matched = new Set(); moves = 0; turn = 0; scores = [0, 0]; combo = 0; lock = false; resolveAt = 0; resolveLeft = 0; elapsedMs = 0;
    if (mode === "challenge") players = 1;
    const p = api.player && api.player();
    playerName = p && p.name ? String(p.name).slice(0, 8) : "1P";
    K("menu").hidden = true; K("overlay").hidden = true; K("play").hidden = false;
    K("play").innerHTML =
      '<div class="mp-hud"><button class="mp-ib mp-back-btn" type="button" data-a="menu" aria-label="메뉴로"><img src="' + IMG("btn_back") + '" alt=""></button>' +
      '<span class="mp-pill"><small>찾은 짝</small><b data-k="found">0/' + pairs() + '</b></span>' +
      '<span class="mp-pill"><small>뒤집기</small><b data-k="moves">0</b></span>' +
      '<span class="mp-pill" data-k="timebox"><small>' + (mode === "challenge" ? "남은 시간" : "시간") + '</small><b data-k="time">0:00</b></span>' +
      '<span class="mp-hud-gap"></span><button class="mp-round" type="button" data-a="pause" aria-label="잠깐 멈추기">❚❚</button></div>' +
      '<div class="mp-board-wrap"><div class="mp-board" data-k="board">' + deck.map((c, i) => '<button class="mp-card" type="button" data-card="' + i + '" aria-label="카드 뒤집기"><span class="mp-card-inner"><span class="mp-face mp-back"></span><span class="mp-face mp-front"><span class="mp-emoji">' + c.e + '</span></span></span></button>').join("") + '</div></div>' +
      '<div class="mp-bottom">' + (players === 2
        ? '<span class="mp-score p1" data-k="s1">' + playerName + ' <b data-k="score1">0</b></span><span class="mp-score p2" data-k="s2">' + secondName + ' <b data-k="score2">0</b></span>'
        : '<span class="mp-turn" data-k="turn">' + (mode === "challenge" ? "시간 안에 모두 찾아요!" : "천천히 기억하며 찾아봐요!") + '</span>') + '</div>';
    layoutBoard();
    if (window.ResizeObserver) { if (resizeObs) resizeObs.disconnect(); resizeObs = new ResizeObserver(layoutBoard); resizeObs.observe(root); }
    updateHud(); state = "play"; lastAt = performance.now();
    clockTimer = window.setInterval(tick, 150);
    tone([520, 660, 880], .07, "triangle", .07);
  }
  function updateHud() {
    if (state === "menu") return;
    const f = K("found"); if (!f) return;
    f.textContent = matched.size / 2 + "/" + pairs();
    K("moves").textContent = moves;
    const sec = elapsedMs / 1000;
    if (mode === "challenge") { const left = D().time - sec; K("time").textContent = fmtTime(Math.ceil(left)); K("timebox").classList.toggle("warn", left <= 10); }
    else K("time").textContent = fmtTime(sec);
    if (players === 2) { K("score1").textContent = scores[0]; K("score2").textContent = scores[1]; K("s1").classList.toggle("on", turn === 0); K("s2").classList.toggle("on", turn === 1); }
  }
  function cardEl(i) { return K("board") && K("board").querySelector('[data-card="' + i + '"]'); }
  function popFx(card, text) {
    const b = document.createElement("img"); b.className = "mp-burst"; b.src = IMG("fx_burst"); b.alt = ""; card.appendChild(b);
    const t = document.createElement("span"); t.className = "mp-plus"; t.textContent = text; card.appendChild(t);
    setTimeout(() => { b.remove(); t.remove(); }, 900);
  }
  function showCombo(text) {
    const c = document.createElement("div"); c.className = "mp-combo"; c.textContent = text; K("play").appendChild(c);
    setTimeout(() => c.remove(), 1000);
  }
  function flip(index) {
    if (state !== "play" || lock || matched.has(index) || opened.indexOf(index) >= 0) return;
    const card = cardEl(index); if (!card) return;
    card.classList.add("is-open"); card.setAttribute("aria-label", deck[index].n);
    opened.push(index); tone([430, 590], .045, "sine", .055);
    if (opened.length < 2) return;
    moves++;
    const a = opened[0], b = opened[1];
    lock = true;
    if (deck[a].e === deck[b].e) {
      matched.add(a); matched.add(b); combo++;
      const gain = 100 + (combo > 1 ? (combo - 1) * 20 : 0);
      scores[turn] += gain;
      [a, b].forEach(i => { const c = cardEl(i); if (c) { c.classList.add("is-matched"); c.disabled = true; } });
      popFx(card, "+" + gain);
      if (combo >= 2) showCombo(deck[a].n + " 짝꿍! 콤보 ×" + combo);
      resolveAt = performance.now() + 420;
      tone([660, 830, 1040], .1, "triangle", .075);
    } else {
      combo = 0;
      [a, b].forEach(i => { const c = cardEl(i); if (c) { c.classList.add("is-miss"); setTimeout(() => c.classList.remove("is-miss"), 400); } });
      resolveAt = performance.now() + 820;
      tone([240, 190], .12, "sine", .045);
    }
    updateHud();
  }
  function settlePair() {
    resolveAt = 0;
    if (opened.length === 2 && matched.has(opened[0])) {
      opened = [];
      if (matched.size === deck.length) { finish(true); return; }
    } else {
      opened.forEach(i => { const c = cardEl(i); if (c) { c.classList.remove("is-open"); c.setAttribute("aria-label", "카드 뒤집기"); } });
      opened = [];
      if (players === 2) turn = 1 - turn;
    }
    lock = false; updateHud();
  }
  function tick() {
    if (state !== "play") return;
    const now = performance.now(); elapsedMs += Math.max(0, now - lastAt); lastAt = now;
    if (resolveAt && now >= resolveAt) settlePair();
    if (state === "play" && mode === "challenge" && elapsedMs / 1000 >= D().time) { finish(false); return; }
    updateHud();
  }
  function pauseGame() {
    if (state !== "play") return;
    const now = performance.now(); elapsedMs += Math.max(0, now - lastAt); lastAt = 0;
    if (resolveAt) { resolveLeft = Math.max(0, resolveAt - now); resolveAt = 0; }
    clearInterval(clockTimer); clockTimer = 0; state = "paused";
    panel('<img class="mp-panel-img" src="' + IMG("logo") + '" alt=""><h2>잠깐 쉬어 가요!</h2><p>준비되면 다시 이어서 해요.</p><button class="mp-big" type="button" data-a="resume">계속하기</button><div class="mp-actions"><button class="mp-act" type="button" data-a="menu">처음 화면</button><button class="mp-act pink" type="button" data-a="retry">처음부터</button></div>');
  }
  function resumeGame() {
    if (state !== "paused") return;
    state = "play"; lastAt = performance.now();
    if (resolveLeft) { resolveAt = lastAt + resolveLeft; resolveLeft = 0; }
    K("overlay").hidden = true; clockTimer = window.setInterval(tick, 150); updateHud();
  }
  function confetti() {
    const box = document.createElement("div"); box.className = "mp-confetti";
    for (let i = 0; i < 7; i++) { const im = document.createElement("img"); im.src = IMG("fx_confetti"); im.alt = ""; im.style.left = (i * 14 - 4) + "%"; im.style.animationDelay = (i * .12) + "s"; box.appendChild(im); }
    root.appendChild(box); setTimeout(() => box.remove(), 3200);
  }
  function finish(cleared) {
    clearInterval(clockTimer); clockTimer = 0; state = "done";
    const seconds = Math.floor(elapsedMs / 1000), d = D(), p = pairs();
    const old = stats();
    if (!cleared) {
      panel('<h2>시간이 끝났어요!</h2><p>' + (matched.size / 2) + '쌍 / ' + p + '쌍을 찾았어요. 조금만 더 하면 돼요!</p><img class="mp-panel-img" src="' + IMG(d.img) + '" alt=""><div class="mp-actions"><button class="mp-act" type="button" data-a="menu">처음 화면</button><button class="mp-act pink" type="button" data-a="retry">다시 도전!</button></div>');
      tone([330, 262, 196], .16, "sine", .06);
      return;
    }
    const efficiency = Math.max(0, p * 2 - moves) * 20;
    const timeBonus = mode === "challenge" ? Math.max(0, Math.round((d.time - seconds) * 5)) : 0;
    const score = scores[0] + scores[1] + efficiency + timeBonus;
    const bestMoves = Object.assign({}, old.bestMoves || {}); bestMoves[p] = bestMoves[p] ? Math.min(bestMoves[p], moves) : moves;
    const challengeBest = Object.assign({}, old.challengeBest || {});
    if (mode === "challenge") challengeBest[d.id] = challengeBest[d.id] ? Math.min(challengeBest[d.id], seconds) : seconds;
    api.result("memory", score, { pairs: p, moves, seconds, players, mode, bestMoves, challengeBest, completed: (old.completed || 0) + 1 });
    let title = mode === "challenge" ? "도전 성공!" : "모두 찾았어요!";
    let line = p + "쌍을 " + moves + "번 만에 찾았어요 · " + fmtLong(seconds);
    if (players === 2) {
      title = scores[0] === scores[1] ? "비겼어요!" : (scores[0] > scores[1] ? playerName : secondName) + " 승리!";
      line = playerName + " " + scores[0] + "점 · " + secondName + " " + scores[1] + "점";
    }
    panel('<img class="mp-panel-img" src="' + IMG("logo") + '" alt=""><h2>' + title + '</h2><div class="mp-result-score">점수 <b>' + score.toLocaleString("ko-KR") + '</b>점</div><div class="mp-result-line">' + line + (timeBonus ? '<br>남은 시간 보너스 +' + timeBonus : '') + '</div><div class="mp-actions"><button class="mp-act" type="button" data-a="menu">처음 화면</button><button class="mp-act pink" type="button" data-a="retry">한 판 더!</button></div>');
    confetti();
    tone([523, 659, 784, 1046], .13, "triangle", .08);
  }

  function onClick(event) {
    const card = event.target.closest("button[data-card]");
    if (card) { flip(Number(card.dataset.card)); return; }
    const b = event.target.closest("button[data-a]");
    if (!b || b.disabled) return;
    const a = b.dataset.a;
    if (a === "diff") { diffIdx = Number(b.dataset.i) || 0; tone([520, 700], .05, "triangle", .05); renderMenu(); }
    else if (a === "start") startGame("normal");
    else if (a === "stage") renderStage();
    else if (a === "challenge") renderChallenge();
    else if (a === "records") renderRecords();
    else if (a === "theme") { theme = b.dataset.v; renderStage(); }
    else if (a === "players") { players = Number(b.dataset.v) === 2 ? 2 : 1; renderStage(); }
    else if (a === "cdiff") { diffIdx = Number(b.dataset.v) || 0; renderChallenge(); }
    else if (a === "start-normal") startGame("normal");
    else if (a === "start-challenge") startGame("challenge");
    else if (a === "close") { K("overlay").hidden = true; renderMenu(); }
    else if (a === "retry") startGame(mode);
    else if (a === "pause") pauseGame();
    else if (a === "resume") resumeGame();
    else if (a === "menu") { if (resizeObs) { resizeObs.disconnect(); resizeObs = null; } renderMenu(); }
  }
  root.addEventListener("click", onClick);
  renderMenu();
  return {
    pause() { pauseGame(); },
    destroy() { clearInterval(clockTimer); clockTimer = 0; if (resizeObs) resizeObs.disconnect(); root.removeEventListener("click", onClick); }
  };
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.memory = { mount: mount };
})();

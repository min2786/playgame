/* 최씨네 게임장 · 메모리팡 (6~9세, 터치 최적화) */
(() => {
'use strict';
const CSS = [
".mp{position:absolute;inset:0;overflow:hidden;display:flex;flex-direction:column;background:radial-gradient(120% 90% at 50% 0%,#f5f3ff 0%,#e5f5ff 56%,#d7f0ff 100%);color:#25365d;font-family:Jua,sans-serif;user-select:none;-webkit-user-select:none}",
".mp [hidden]{display:none!important}",
".mp-top{flex:none;display:flex;align-items:center;gap:10px;padding:10px 14px 8px;background:rgba(255,255,255,.76);border-bottom:1px solid rgba(81,108,176,.12)}",
".mp-brand{display:flex;align-items:center;gap:9px;min-width:0;flex:1}",
".mp-logo{width:40px;height:40px;display:grid;place-items:center;border-radius:14px;background:linear-gradient(145deg,#9175f5,#5e79db);color:#fff;font-size:25px;box-shadow:0 4px 0 #4c5fb5}",
".mp-brand b{display:block;font-size:21px;line-height:1.05}.mp-brand small{display:block;color:#6e7fa8;font-size:12px;margin-top:3px}",
".mp-hud{display:flex;align-items:center;gap:7px;flex:none}",
".mp-stat{min-width:58px;padding:5px 10px;border-radius:12px;background:#f1f3ff;text-align:center;line-height:1.05}",
".mp-stat small{display:block;font-size:11px;color:#7885a9;margin-bottom:3px}.mp-stat b{font-size:17px;font-weight:400;font-variant-numeric:tabular-nums}",
".mp-pause{width:42px;height:42px;border:0;border-radius:13px;background:#536bc5;color:#fff;font:inherit;font-size:19px;box-shadow:0 3px 0 #354b9b;cursor:pointer}",
".mp-board-wrap{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:8px 12px 4px}",
".mp-board{width:min(100%,680px);display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(7px,1.6vw,13px);align-content:center}",
".mp-card{position:relative;display:block;width:100%;height:min(clamp(76px,calc((100dvh - 210px)/4),142px),calc((100vw - 58px)/4 * 1.05));min-width:0;max-height:142px;padding:0;border:0;border-radius:17px;background:transparent;perspective:700px;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}",
".mp-card-inner{position:absolute;inset:0;display:block;transform-style:preserve-3d;transition:transform .28s cubic-bezier(.2,.75,.25,1)}",
".mp-card.is-open .mp-card-inner,.mp-card.is-matched .mp-card-inner{transform:rotateY(180deg)}",
".mp-face{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:17px;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden}",
".mp-back{background:linear-gradient(145deg,#8877ef 0%,#657ee4 54%,#4ca4d8 100%);border:3px solid rgba(255,255,255,.8);box-shadow:0 5px 0 #5361b8,0 8px 14px rgba(58,86,157,.16);color:#fff}",
".mp-back:before{content:'';position:absolute;width:70%;height:70%;border:2px solid rgba(255,255,255,.22);border-radius:15px;transform:rotate(45deg)}",
".mp-back-mark{font-size:clamp(25px,5vw,46px);text-shadow:0 3px 0 rgba(43,57,130,.2);z-index:1}",
".mp-front{transform:rotateY(180deg);background:linear-gradient(160deg,#fff 0%,#f7faff 100%);border:3px solid #fff;box-shadow:0 5px 0 #c9d9f2,0 8px 14px rgba(58,86,157,.13);color:#33456f}",
".mp-emoji{font-family:system-ui,sans-serif;font-size:clamp(30px,7vw,64px);line-height:1.1;filter:drop-shadow(0 3px 2px rgba(25,45,90,.1))}",
".mp-front small{font-size:clamp(11px,2.2vw,16px);margin-top:5px;color:#68799d}",
".mp-card.is-matched .mp-front{background:linear-gradient(145deg,#e1f8ed,#f5fff9);border-color:#8bd5af;box-shadow:0 5px 0 #79bd9d}",
".mp-card:focus-visible{outline:4px solid #ffbf45;outline-offset:3px}.mp-card:disabled{cursor:default}",
".mp-bottom{flex:none;min-height:48px;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 14px max(8px,env(safe-area-inset-bottom));background:rgba(255,255,255,.72);border-top:1px solid rgba(81,108,176,.12);font-size:14px;color:#5c6d97}",
".mp-turn{font-size:16px;color:#41568e}.mp-scores{display:flex;align-items:center;gap:6px}.mp-score{padding:5px 10px;border-radius:11px;background:#eef2ff}.mp-score b{font-size:17px;color:#394f9c;font-weight:400;margin-left:4px}",
".mp-overlay{position:absolute;inset:0;z-index:5;display:grid;place-items:center;padding:14px;background:rgba(40,52,103,.28);backdrop-filter:blur(5px);overflow:auto}",
".mp-panel{width:min(470px,100%);max-height:100%;overflow:auto;border:3px solid #fff;border-radius:26px;padding:20px;background:linear-gradient(160deg,#fff 0%,#f4f8ff 100%);box-shadow:0 16px 38px rgba(39,55,112,.2);text-align:center}",
".mp-hero{display:flex;justify-content:center;align-items:center;gap:7px;margin:0 auto 8px}.mp-hero span{display:grid;place-items:center;width:52px;height:58px;border-radius:16px;background:#eef3ff;font-family:system-ui,sans-serif;font-size:34px;box-shadow:0 4px 0 #d7e2fa}",
".mp-panel h2{margin:0;color:#394f9c;font-size:clamp(30px,7vw,39px);line-height:1.12}.mp-panel p{margin:7px 0 14px;color:#7180a2;font-size:15px;line-height:1.45}",
".mp-best{display:inline-flex;align-items:center;gap:6px;padding:5px 13px;border-radius:999px;background:#fff5d8;color:#89621d;font-size:13px;margin-bottom:13px}",
".mp-label{display:block;text-align:left;font-size:14px;color:#66779d;margin:10px 0 7px}",
".mp-options{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}",
".mp-option{min-height:60px;border:2px solid #dbe4f8;border-radius:14px;background:#fff;color:#52658f;font:inherit;font-size:16px;cursor:pointer;padding:7px 4px}",
".mp-option small{display:block;font-size:11px;color:#8795b4;margin-top:3px}",
".mp-option[aria-pressed=true]{border-color:#7187e2;background:#eef1ff;color:#3b519e;box-shadow:0 3px 0 #d2dcff}",
".mp-start{width:100%;min-height:56px;margin-top:16px;border:0;border-radius:16px;background:linear-gradient(135deg,#ffb64e,#ff8e52);color:#fff;font:inherit;font-size:23px;box-shadow:0 5px 0 #df7140;cursor:pointer}",
".mp-start:active,.mp-action:active{transform:translateY(2px);box-shadow:none}",
".mp-result{font-size:clamp(28px,7vw,38px);color:#465ba5;margin:0 0 6px}.mp-result-score{font-size:19px;color:#5168ad;margin:10px 0}",
".mp-result-line{background:#f1f4ff;border-radius:14px;padding:10px;margin:9px 0;color:#52658f;font-size:15px;line-height:1.5}",
".mp-actions{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:14px}",
".mp-action{min-height:50px;border:0;border-radius:14px;background:#eaf0ff;color:#425a9c;font:inherit;font-size:17px;box-shadow:0 4px 0 #cbd8f4;cursor:pointer}",
".mp-action.primary{background:#5f79d7;color:#fff;box-shadow:0 4px 0 #4058ac}",
"@media(max-height:620px){.mp-top{padding:5px 10px}.mp-logo{width:34px;height:34px}.mp-brand b{font-size:18px}.mp-stat{padding:4px 7px}.mp-stat small{font-size:10px}.mp-card{height:clamp(58px,calc((100dvh - 150px)/4),96px);border-radius:13px}.mp-face{border-radius:13px}.mp-bottom{min-height:38px;padding-top:3px}.mp-panel{padding:14px}.mp-hero span{width:42px;height:45px;font-size:28px}}",
"@media(max-width:390px){.mp-top{gap:6px;padding-left:8px;padding-right:8px}.mp-brand{gap:6px}.mp-logo{width:34px;height:34px}.mp-brand b{font-size:18px}.mp-stat{min-width:48px;padding:5px 6px}.mp-stat b{font-size:15px}.mp-pause{width:38px;height:38px}.mp-card{border-radius:13px}.mp-face{border-radius:13px}}",
"@media(orientation:landscape) and (max-height:520px){.mp-board-wrap{padding-top:3px}.mp-card{height:clamp(50px,calc((100dvh - 132px)/4),82px)}.mp-panel{width:min(520px,90%);padding:12px 18px}.mp-hero{display:none}.mp-panel p{margin:4px 0 8px}.mp-label{margin:6px 0 4px}.mp-option{min-height:48px}.mp-start{min-height:46px;margin-top:10px}}",
"@media(prefers-reduced-motion:reduce){.mp-card-inner{transition:none}.mp-start:active,.mp-action:active{transform:none}}",
".mp{background:radial-gradient(110% 65% at 50% 0%,#fff9ff 0%,#f8eaff 34%,#dceaff 72%,#b9d9fa 100%)}",
".mp-top{background:linear-gradient(110deg,#403d91 0%,#6257bd 55%,#537dc8 100%);border-bottom:3px solid rgba(255,255,255,.55);box-shadow:0 5px 14px rgba(43,50,126,.24);color:#fff}",
".mp-logo{background:linear-gradient(145deg,#ffe17c,#ff9a69);color:#7b4a83;border:2px solid #fff;box-shadow:0 4px 0 #bf6c81,0 0 14px rgba(255,208,106,.3)}",
".mp-brand b{color:#fff;text-shadow:0 2px 0 rgba(25,24,90,.25)}.mp-brand small{color:#e2e2ff}",
".mp-stat{background:linear-gradient(160deg,rgba(255,255,255,.98),rgba(222,228,255,.92));border:1px solid rgba(255,255,255,.7);box-shadow:0 3px 0 rgba(27,34,103,.22),inset 0 1px 0 #fff}",
".mp-pause{border:2px solid #fff;background:linear-gradient(145deg,#ffcb67,#ff8a69);box-shadow:0 4px 0 #b95a68,0 0 12px rgba(255,181,90,.25)}",
".mp-board-wrap{padding:clamp(8px,2vw,16px);background:radial-gradient(ellipse at 50% 48%,rgba(255,255,255,.5),rgba(255,255,255,0) 68%)}",
".mp-board{padding:clamp(9px,2vw,15px);border:3px solid rgba(255,255,255,.9);border-radius:25px;background:linear-gradient(145deg,rgba(255,255,255,.62),rgba(226,231,255,.72));box-shadow:0 9px 0 rgba(100,86,173,.17),0 18px 36px rgba(65,67,145,.16),inset 0 1px 0 #fff;backdrop-filter:blur(4px)}",
".mp-card{filter:drop-shadow(0 2px 1px rgba(50,55,116,.12));transition:transform .16s ease,filter .16s ease}",
".mp-card:not(:disabled):active{transform:translateY(3px) scale(.985);filter:drop-shadow(0 1px 0 rgba(50,55,116,.12))}",
".mp-back{background:radial-gradient(circle at 28% 20%,rgba(255,255,255,.35),transparent 35%),linear-gradient(145deg,#ff91c3 0%,#c07be9 48%,#688be9 100%);border:3px solid #fff;box-shadow:0 6px 0 #7357b7,0 10px 16px rgba(72,66,151,.22),inset 0 1px 0 rgba(255,255,255,.8)}",
".mp-back:before{width:72%;height:72%;border:3px solid rgba(255,255,255,.3);border-radius:19px;transform:rotate(45deg);box-shadow:0 0 0 5px rgba(255,255,255,.08)}",
".mp-back-mark{font-size:clamp(30px,5.5vw,50px);color:#fff8d9;text-shadow:0 3px 0 #9859a9,0 0 12px rgba(255,255,255,.55)}",
".mp-front{background:radial-gradient(circle at 50% 17%,#fff 0%,#fff8ff 48%,#e7edff 100%);border:3px solid #fff;box-shadow:0 6px 0 #b7c4ec,0 10px 16px rgba(70,77,143,.18),inset 0 1px 0 #fff}",
".mp-emoji{filter:drop-shadow(0 5px 3px rgba(42,54,104,.18));transform:translateY(-2px)}",
".mp-card.is-matched .mp-front{background:radial-gradient(circle at 50% 12%,#fff 0%,#e5fff2 65%,#bcebd5 100%);border-color:#9be4c3;box-shadow:0 6px 0 #64b991,0 0 18px rgba(111,226,173,.34)}",
".mp-bottom{background:linear-gradient(110deg,#403d91,#6257bd 60%,#537dc8);border-top:3px solid rgba(255,255,255,.55);color:#f7f3ff;box-shadow:0 -4px 12px rgba(42,43,116,.13)}",
".mp-turn{color:#fff;text-shadow:0 1px 0 rgba(20,20,70,.25)}.mp-score{background:rgba(255,255,255,.92);box-shadow:0 3px 0 rgba(31,34,95,.2)}",
".mp-overlay{background:rgba(42,30,106,.42);backdrop-filter:blur(7px)}.mp-panel{border:4px solid #fff;background:linear-gradient(150deg,#fff 0%,#fff3fb 46%,#e7f1ff 100%);box-shadow:0 18px 44px rgba(36,35,105,.32),inset 0 1px 0 #fff}",
".mp-hero span{border:2px solid #fff;background:linear-gradient(145deg,#fff,#e8edff);box-shadow:0 5px 0 #c9d4f0,0 8px 15px rgba(72,79,146,.12)}",
".mp-start{border:2px solid #fff;background:linear-gradient(135deg,#ffcf5b,#ff9a55 58%,#ff7e88);box-shadow:0 6px 0 #cb654c,0 9px 16px rgba(196,93,75,.2);text-shadow:0 2px 0 rgba(130,65,40,.2)}",
".mp-option{background:linear-gradient(150deg,#fff,#eef2ff);box-shadow:0 4px 0 #d2dcf2,inset 0 1px 0 #fff}",
".mp-option[aria-pressed=true]{background:linear-gradient(145deg,#fff5d7,#ffe4a4);border-color:#ffb957;color:#875626;box-shadow:0 4px 0 #e9bd6d,0 0 14px rgba(255,198,93,.2)}",
".mp-action{border:1px solid #fff;background:linear-gradient(145deg,#fff,#e3eaff);box-shadow:0 4px 0 #c1cdef}",
".mp-action.primary{background:linear-gradient(145deg,#8993f2,#536fce);box-shadow:0 4px 0 #4054a4}",
".mp-card:focus-visible{outline:4px solid #ffbf45;outline-offset:4px}",
".mp-card-inner{transition:transform .34s cubic-bezier(.18,.78,.22,1)}",
".mp-card.is-matched{animation:mp-match-pop .32s ease-out}",
"@keyframes mp-match-pop{0%{transform:scale(1)}45%{transform:scale(1.07)}100%{transform:scale(1)}}",
"@media(prefers-reduced-motion:reduce){.mp-card,.mp-card-inner{transition:none;animation:none!important}}"
].join("\n");
const SET = [
  { e:"🐼", n:"판다" }, { e:"🦊", n:"여우" }, { e:"🐸", n:"개구리" }, { e:"🐰", n:"토끼" },
  { e:"🐻", n:"곰" }, { e:"🐱", n:"고양이" }, { e:"🐧", n:"펭귄" }, { e:"🦁", n:"사자" },
  { e:"🐯", n:"호랑이" }, { e:"🐨", n:"코알라" }, { e:"🐵", n:"원숭이" }, { e:"🦄", n:"유니콘" },
  { e:"🐙", n:"문어" }, { e:"🐳", n:"고래" }, { e:"🦋", n:"나비" }, { e:"🐞", n:"무당벌레" }
];
const shuffle = list => {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};
const fmtTime = seconds => {
  const m = Math.floor(seconds / 60), s = seconds % 60;
  return m ? m + "분 " + s + "초" : s + "초";
};
function mount(el, api) {
  if (!document.getElementById("mp-css")) {
    const style = document.createElement("style");
    style.id = "mp-css"; style.textContent = CSS; document.head.appendChild(style);
  }
  el.innerHTML = '<div class="mp"><div class="mp-top"><div class="mp-brand"><span class="mp-logo">✦</span><span><b>메모리팡</b><small>기억력 대모험</small></span></div><div class="mp-hud" data-k="hud" hidden><span class="mp-stat"><small>찾은 짝</small><b data-k="found">0/4</b></span><span class="mp-stat"><small>뒤집은 횟수</small><b data-k="moves">0</b></span><span class="mp-stat"><small>시간</small><b data-k="time">0초</b></span><button class="mp-pause" type="button" data-a="pause" aria-label="잠깐 멈추기">Ⅱ</button></div></div><div class="mp-board-wrap"><div class="mp-board" data-k="board"></div></div><div class="mp-bottom" data-k="bottom" hidden><span class="mp-turn" data-k="turn">혼자서 짝을 찾아봐요!</span><span class="mp-scores"><span class="mp-score">1P <b data-k="score1">0</b></span><span class="mp-score" data-k="score2box" hidden>2P <b data-k="score2">0</b></span></span></div><div class="mp-overlay" data-k="overlay"></div></div>';
  const root = el.firstElementChild;
  const q = s => root.querySelector(s), K = k => q('[data-k="' + k + '"]');
  const sfx = api.sfx;
  let pairs = 4, players = 1, state = "menu", deck = [], opened = [], matched = new Set();
  let moves = 0, turn = 0, scores = [0, 0], lock = false, resolution = "";
  let clock = 0, lastAt = 0, resolveAt = 0, resolveLeft = 0, elapsedMs = 0, clockTimer = 0;
  let playerName = "1P", secondName = "친구";
  const stats = () => api.data("memory");
  function tone(freq, dur, wave, volume) {
    try { sfx.tone(freq, dur, wave || "sine", volume == null ? .07 : volume); } catch (e) {}
  }
  function renderMenu() {
    state = "menu"; clearInterval(clockTimer); clockTimer = 0;
    K("hud").hidden = true; K("bottom").hidden = true; K("board").innerHTML = "";
    const d = stats();
    const best = d.best ? Number(d.best).toLocaleString("ko-KR") : "아직 기록이 없어요";
    K("overlay").hidden = false;
    K("overlay").innerHTML = '<section class="mp-panel"><div class="mp-hero"><span>🐼</span><span>🦊</span><span>🐸</span></div><h2>메모리팡</h2><p>카드를 뒤집어 같은 동물 친구를 찾아보세요!</p><div class="mp-best">🏆 최고 점수 <b>' + best + '</b></div><span class="mp-label">카드 난이도</span><div class="mp-options"><button class="mp-option" type="button" data-a="diff" data-pairs="4" aria-pressed="' + (pairs === 4) + '">쉬움<small>4쌍 · 8장</small></button><button class="mp-option" type="button" data-a="diff" data-pairs="6" aria-pressed="' + (pairs === 6) + '">보통<small>6쌍 · 12장</small></button><button class="mp-option" type="button" data-a="diff" data-pairs="8" aria-pressed="' + (pairs === 8) + '">도전<small>8쌍 · 16장</small></button></div><span class="mp-label">플레이 방법</span><div class="mp-options" style="grid-template-columns:repeat(2,minmax(0,1fr))"><button class="mp-option" type="button" data-a="players" data-players="1" aria-pressed="' + (players === 1) + '">혼자 하기<small>1인 플레이</small></button><button class="mp-option" type="button" data-a="players" data-players="2" aria-pressed="' + (players === 2) + '">친구와 하기<small>2인 번갈아</small></button></div><button class="mp-start" type="button" data-a="start">게임 시작!</button></section>';
  }
  function updateHud() {
    K("found").textContent = matched.size / 2 + "/" + pairs;
    K("moves").textContent = moves;
    K("time").textContent = fmtTime(Math.floor(elapsedMs / 1000));
    K("score1").textContent = scores[0];
    K("score2").textContent = scores[1];
    K("score2box").hidden = players !== 2;
    K("turn").textContent = players === 2 ? (turn === 0 ? playerName : secondName) + " 차례예요" : "천천히 기억하며 찾아봐요!";
  }
  function cardMarkup(card, index) {
    return '<button class="mp-card" type="button" data-card="' + index + '" aria-label="카드 뒤집기"><span class="mp-card-inner"><span class="mp-face mp-back"><span class="mp-back-mark">✦</span></span><span class="mp-face mp-front"><span class="mp-emoji">' + card.e + '</span><small>' + card.n + '</small></span></span></button>';
  }
  function startGame() {
    clearInterval(clockTimer);
    deck = shuffle(SET.slice(0, pairs).flatMap(item => [{ e:item.e, n:item.n }, { e:item.e, n:item.n }]));
    opened = []; matched = new Set(); moves = 0; turn = 0; scores = [0, 0]; lock = false; resolution = "";
    elapsedMs = 0; resolveAt = 0; resolveLeft = 0;
    const p = api.player && api.player();
    playerName = p && p.name ? String(p.name).slice(0, 8) : "1P";
    K("hud").hidden = false; K("bottom").hidden = false; K("overlay").hidden = true;
    K("board").innerHTML = deck.map(cardMarkup).join("");
    updateHud(); state = "play"; lastAt = performance.now();
    clockTimer = window.setInterval(tick, 180);
    tone([520, 660], .07, "triangle", .07);
  }
  function flip(index) {
    if (state !== "play" || lock || matched.has(index) || opened.indexOf(index) >= 0) return;
    const card = K("board").querySelector('[data-card="' + index + '"]');
    if (!card) return;
    card.classList.add("is-open"); card.setAttribute("aria-pressed", "true"); card.setAttribute("aria-label", deck[index].n);
    opened.push(index); tone([430, 590], .045, "sine", .055);
    if (opened.length < 2) return;
    moves++;
    const a = opened[0], b = opened[1], same = deck[a].e === deck[b].e;
    lock = true;
    if (same) {
      matched.add(a); matched.add(b);
      scores[turn] += 100;
      card.classList.add("is-matched");
      const first = K("board").querySelector('[data-card="' + a + '"]');
      if (first) first.classList.add("is-matched");
      resolution = "match"; resolveAt = performance.now() + 430;
      tone([660, 830, 1040], .1, "triangle", .075);
    } else {
      resolution = "miss"; resolveAt = performance.now() + 820;
      tone([240, 190], .12, "sine", .045);
    }
    updateHud();
  }
  function settlePair() {
    resolveAt = 0; resolution = "";
    if (opened.length === 2 && matched.has(opened[0]) && matched.has(opened[1])) {
      opened = [];
      if (matched.size === deck.length) { finish(); return; }
    } else {
      opened.forEach(index => {
        const card = K("board").querySelector('[data-card="' + index + '"]');
        if (card) { card.classList.remove("is-open"); card.setAttribute("aria-pressed", "false"); card.setAttribute("aria-label", "카드 뒤집기"); }
      });
      opened = [];
      if (players === 2) turn = 1 - turn;
    }
    lock = false; updateHud();
  }
  function tick() {
    if (state !== "play") return;
    const now = performance.now();
    elapsedMs += Math.max(0, now - lastAt); lastAt = now;
    if (resolveAt && now >= resolveAt) settlePair();
    updateHud();
  }
  function pauseGame() {
    if (state !== "play") return;
    const now = performance.now();
    elapsedMs += Math.max(0, now - lastAt); lastAt = 0;
    if (resolveAt) { resolveLeft = Math.max(0, resolveAt - now); resolveAt = 0; }
    clearInterval(clockTimer); clockTimer = 0; state = "paused";
    K("overlay").hidden = false;
    K("overlay").innerHTML = '<section class="mp-panel"><div class="mp-hero"><span>🐼</span><span>💤</span><span>🦊</span></div><h2>잠깐 쉬어 가요!</h2><p>준비되면 다시 이어서 해요.</p><button class="mp-start" type="button" data-a="resume">계속하기</button><div class="mp-actions"><button class="mp-action" type="button" data-a="menu">난이도 선택</button><button class="mp-action" type="button" data-a="resume">계속하기</button></div></section>';
  }
  function resumeGame() {
    if (state !== "paused") return;
    state = "play"; lastAt = performance.now();
    if (resolveLeft) { resolveAt = lastAt + resolveLeft; resolveLeft = 0; }
    K("overlay").hidden = true; clockTimer = window.setInterval(tick, 180); updateHud();
  }
  function finish() {
    clearInterval(clockTimer); clockTimer = 0; state = "done";
    const seconds = Math.floor(elapsedMs / 1000);
    const efficiency = Math.max(0, pairs * 2 - moves) * 20;
    const score = scores[0] + scores[1] + efficiency;
    const old = stats(), bestMoves = Object.assign({}, old.bestMoves || {});
    bestMoves[pairs] = bestMoves[pairs] ? Math.min(bestMoves[pairs], moves) : moves;
    api.result("memory", score, {
      pairs: pairs, moves: moves, seconds: seconds, players: players,
      bestMoves: bestMoves, completed: (old.completed || 0) + 1
    });
    let resultTitle = "모두 찾았어요!";
    let summary = pairs + "쌍을 " + moves + "번 만에 찾았어요. 시간 " + fmtTime(seconds);
    if (players === 2) {
      const winner = scores[0] === scores[1] ? "비겼어요!" : (scores[0] > scores[1] ? playerName : secondName) + " 승리!";
      resultTitle = winner;
      summary = playerName + " " + scores[0] + "점 · " + secondName + " " + scores[1] + "점";
    }
    K("overlay").hidden = false;
    K("overlay").innerHTML = '<section class="mp-panel"><div class="mp-hero"><span>🏆</span><span>🌟</span><span>🎉</span></div><h2 class="mp-result">' + resultTitle + '</h2><p>' + (players === 2 ? "친구와 함께 즐겼어요!" : "기억력이 반짝반짝 빛나요!") + '</p><div class="mp-result-score">점수 <b>' + score.toLocaleString("ko-KR") + '점</b></div><div class="mp-result-line">' + summary + '</div><div class="mp-actions"><button class="mp-action" type="button" data-a="menu">난이도 선택</button><button class="mp-action primary" type="button" data-a="retry">한 판 더!</button></div></section>';
    tone([523, 659, 784, 1046], .13, "triangle", .08);
  }
  function onClick(event) {
    const card = event.target.closest("button[data-card]");
    if (card) { flip(Number(card.dataset.card)); return; }
    const button = event.target.closest("button[data-a]");
    if (!button || button.disabled) return;
    const action = button.dataset.a;
    if (action === "diff") { pairs = Number(button.dataset.pairs) || 4; renderMenu(); }
    else if (action === "players") { players = Number(button.dataset.players) === 2 ? 2 : 1; renderMenu(); }
    else if (action === "start" || action === "retry") startGame();
    else if (action === "pause") pauseGame();
    else if (action === "resume") resumeGame();
    else if (action === "menu") renderMenu();
  }
  root.addEventListener("click", onClick);
  renderMenu();
  return {
    pause() { pauseGame(); },
    destroy() { clearInterval(clockTimer); clockTimer = 0; root.removeEventListener("click", onClick); }
  };
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.memory = { mount: mount };
})();
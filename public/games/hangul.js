/* 최씨네 한글 낱말 맞추기 — 그림을 보고 글자를 차례로 골라 낱말을 완성해요
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const W = 360, H = 640, WORDS_PER = 10;
const SIZE = [{ n: '쉬움', s: '빈칸 하나', tray: 4 }, { n: '보통', s: '모두 빈칸', tray: 6 }, { n: '어려움', s: '긴 낱말 · 헷갈리는 글자', tray: 8 }];
const WORDS = ('사과🍎 포도🍇 수박🍉 딸기🍓 당근🥕 나비🦋 토끼🐰 기차🚂 우산☂️ 모자🧢 시계⏰ 연필✏️ 가방🎒 양말🧦 나무🌳 돼지🐷 사자🦁 기린🦒 펭귄🐧 고래🐳 문어🐙 로켓🚀 피자🍕 우유🥛 버섯🍄 오리🦆 풍선🎈 선물🎁 꿀벌🐝 열쇠🔑 안경👓 버스🚌 트럭🚚 기타🎸 사탕🍬 도넛🍩 쿠키🍪 달걀🥚 치즈🧀 레몬🍋 체리🍒 감자🥔 고추🌶️ 가지🍆 오이🥒 호박🎃 장미🌹 튤립🌷 상어🦈 개미🐜 공룡🦖 여우🦊 늑대🐺 판다🐼 악어🐊 낙타🐫 ' +
  '바나나🍌 강아지🐶 고양이🐱 호랑이🐯 코끼리🐘 자동차🚗 비행기✈️ 자전거🚲 무지개🌈 눈사람⛄ 병아리🐥 거북이🐢 개구리🐸 원숭이🐵 피아노🎹 축구공⚽ 햄버거🍔 옥수수🌽 케이크🎂 소방차🚒 구급차🚑 경찰차🚓 복숭아🍑 토마토🍅 선인장🌵 물고기🐟 달팽이🐌 유니콘🦄 코알라🐨 다람쥐🐿️ 부엉이🦉 독수리🦅 얼룩말🦓 ' +
  '해바라기🌻 파인애플🍍 헬리콥터🚁 무당벌레🐞 아이스크림🍦').split(' ').map(s => { const m = s.match(/^([가-힣]+)(.+)$/); return { w: m[1], e: m[2] }; });
const EMO = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Twemoji Mozilla",sans-serif';
const JUNG = [0, 4, 8, 13, 18, 20, 1, 5, 2, 6, 12, 17], CHO = [0, 2, 3, 5, 6, 7, 9, 11, 12, 14, 15, 16, 17, 18];
function alike(ch, rnd) { const code = ch.charCodeAt(0) - 0xAC00; if (code < 0 || code > 11171) return ch; const cho = Math.floor(code / 588), jung = Math.floor(code % 588 / 28), jong = code % 28;
  return rnd() < .55 ? String.fromCharCode(0xAC00 + (cho * 21 + JUNG[Math.floor(rnd() * JUNG.length)]) * 28 + jong) : String.fromCharCode(0xAC00 + (CHO[Math.floor(rnd() * CHO.length)] * 21 + jung) * 28 + jong); }
function makeTray(word, need, total, hard, rnd) { const tiles = need.slice(), ban = new Set(word.split('')); let guard = 0;
  while (tiles.length < total && guard++ < 400) { let ch; if (hard && rnd() < .7) ch = alike(need[Math.floor(rnd() * need.length)], rnd); else { const o = WORDS[Math.floor(rnd() * WORDS.length)].w; ch = o[Math.floor(rnd() * o.length)]; } if (ban.has(ch) || tiles.includes(ch)) continue; tiles.push(ch); }
  for (let i = tiles.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [tiles[i], tiles[j]] = [tiles[j], tiles[i]]; } return tiles; }

function mount(el, api) {
  const M = window.ChoiMini, data = () => api.data('hangul');
  let size = M.clamp(data().size || 0, 0, 2), G = null;
  const k = M.make(el, api, { cls: 'hg', W, H, bg: '#fff4e0', on(a, t) { if (a === 'start' || a === 'retry') start(); else if (a === 'menu') menu(); else if (a === 'opt') { size = +t.dataset.v; api.save('hangul', { size }); } } });
  const c = k.c;

  function menu() { G = null; k.play(false); const d = data();
    k.card(`<h3>최씨네 한글 낱말 맞추기</h3><p>그림을 보고 낱말을 완성해요!</p><div class="lab">어려운 정도</div>${k.opts('size', SIZE.map((x, i) => [i, x.n, x.s]), size)}<div class="how">· 그림이 무엇인지 생각해요.<br>· 아래 글자 중에서 <b>빈칸에 들어갈 글자</b>를 차례로 눌러요.<br>· 틀려도 괜찮아요. 다시 고르면 돼요.<br>· 낱말 ${WORDS_PER}개를 완성하면 끝나요. 시간 제한은 없어요.</div><button class="go" data-a="start">시작하기</button><p>최고 ${k.fmt(d.best || 0)}점 · 완성한 낱말 ${d.words || 0}개</p>`); }
  function start() { if (api.round && !api.round('한 판')) return; k.audio(); const pool = WORDS.filter(x => size === 0 ? x.w.length <= 2 : size === 1 ? x.w.length <= 3 : x.w.length >= 3).sort(() => Math.random() - .5);
    G = { list: pool.slice(0, WORDS_PER), n: 0, score: 0, clean: 0, miss: 0, over: false, fx: [], conf: [], t: 0 }; next(); k.card(null); k.play(true); k.msg('무엇일까요?', '글자를 차례로 눌러요', 1200); }
  function next() { const it = G.list[G.n], chars = it.w.split(''), blank = size === 0 ? [Math.floor(Math.random() * chars.length)] : chars.map((_, i) => i), need = blank.map(i => chars[i]);
    Object.assign(G, { word: it.w, emoji: it.e, chars, blank, fill: chars.map((ch, i) => blank.includes(i) ? null : ch), at: 0, tiles: makeTray(it.w, need, Math.max(SIZE[size].tray, need.length + 2), size === 2, Math.random).map(ch => ({ ch, used: false, bad: 0, pop: 0 })), wrong: 0, done: 0, enter: 0, slotPop: chars.map(() => 0) }); }
  function say(text) { try { if (!window.speechSynthesis || (api.sfx && api.sfx.on === false)) return; const u = new SpeechSynthesisUtterance(text); u.lang = 'ko-KR'; u.rate = .85; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u); } catch (e) {} }
  function tap(i) { const t = G.tiles[i]; if (!t || t.used || G.done > 0 || G.over || k.paused) return; k.audio(); const idx = G.blank[G.at], want = G.chars[idx];
    if (t.ch !== want) { t.bad = .4; G.wrong++; G.miss++; k.blip('sawtooth', 200, 140, .18, .09); return; }
    t.used = true; G.fill[idx] = want; G.slotPop[idx] = .25; G.at++; k.blip('triangle', 520 + G.at * 90, 700 + G.at * 90, .1, .1);
    if (G.at >= G.blank.length) { const pts = Math.max(5, 20 + size * 10 - G.wrong * 5) + (G.wrong ? 0 : 10); G.score += pts; if (!G.wrong) G.clean++; G.done = 1.5; G.fx.push({ txt: '+' + pts, t: 0 }); k.tune([659, 784, 1047, 1319], .07, 'triangle', .1); say(G.word);
      for (let q = 0; q < 26; q++) G.conf.push({ x: 180 + (Math.random() - .5) * 120, y: 170, vx: (Math.random() - .5) * 260, vy: -120 - Math.random() * 220, t: 0, col: ['#ff6b6b', '#ffd43b', '#51cf66', '#4dabf7', '#cc5de8'][q % 5], r: Math.random() * 6 }); } }
  function over() { G.over = true; const d = data(), pts = G.score, prev = d.best || 0; api.save('hangul', { best: Math.max(prev, pts), words: (d.words || 0) + WORDS_PER }); const best = api.result('hangul', pts); k.tune([523, 659, 784, 1047], .12, 'triangle');
    k.play(false); k.result(pts > prev ? '새 기록이에요!' : '낱말 박사!', `낱말 ${WORDS_PER}개를 모두 완성했어요.`, [[k.fmt(pts), '이번 점수'], [k.fmt(best), '최고 점수'], [`${G.clean}개`, '한 번에 맞힌 낱말'], [`${G.miss}번`, '틀린 횟수']]); }
  const tilePos = i => { const n = G.tiles.length, per = n <= 4 ? n : Math.ceil(n / 2), row = i < per ? 0 : 1, cnt = row ? n - per : per, col = row ? i - per : i, tw = 74, gap = 10, x0 = 180 - (cnt * tw + (cnt - 1) * gap) / 2; return { x: x0 + col * (tw + gap), y: (n <= 4 ? 478 : 440) + row * 84, w: tw, h: 72 }; };
  const slotPos = i => { const n = G.chars.length, sw = Math.min(64, (324 - (n - 1) * 8) / n), x0 = 180 - (n * sw + (n - 1) * 8) / 2; return { x: x0 + i * (sw + 8), y: 318, w: sw, h: 70 }; };
  k.cv.addEventListener('pointerdown', e => { k.audio(); if (!G || G.over) return; const p = k.pt(e); for (let i = 0; i < G.tiles.length; i++) { const b = tilePos(i); if (p.x >= b.x - 3 && p.x <= b.x + b.w + 3 && p.y >= b.y - 3 && p.y <= b.y + b.h + 3) return tap(i); } });

  k.loop((dt, now) => {
    const g0 = c.createLinearGradient(0, 0, 0, H); g0.addColorStop(0, '#fff8e8'); g0.addColorStop(1, '#ffe3b8'); c.fillStyle = g0; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,170,80,.12)'; const deco = 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'; for (let i = 0; i < 14; i++) M.text(c, k, deco[i], 26 + (i * 83) % 320, 80 + (i * 151) % 540, 34, 'rgba(255,150,60,.13)');
    if (!G) return; if (dt && !G.over) { G.t += dt; if (G.enter < 1) G.enter = Math.min(1, G.enter + dt * 3); if (G.done > 0) { G.done -= dt; if (G.done <= 0) { G.n++; if (G.n >= WORDS_PER) over(); else next(); } } }
    if (G.over) return; const e = 1 - Math.pow(1 - G.enter, 3), bob = G.done > 0 ? Math.abs(Math.sin(G.done * 9)) * 10 : Math.sin(now * 2) * 3;
    c.fillStyle = 'rgba(180,110,40,.2)'; M.rr(c, 60, 82, 240, 214, 28); c.fill(); c.fillStyle = '#fff'; M.rr(c, 60, 76, 240, 214, 28); c.fill(); c.strokeStyle = '#ffc078'; c.lineWidth = 4; c.stroke();
    c.save(); c.translate(180, 190 - bob); c.scale(.5 + e * .5, .5 + e * .5); c.font = `118px ${EMO}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; c.fillText(G.emoji, 0, 6); c.restore();
    for (let i = 0; i < G.chars.length; i++) { const b = slotPos(i), filled = G.fill[i], cur = G.done <= 0 && G.blank[G.at] === i; if (G.slotPop[i] > 0) G.slotPop[i] -= dt; const sc = 1 + Math.max(0, G.slotPop[i]) * 1.2; c.save(); c.translate(b.x + b.w / 2, b.y + b.h / 2); c.scale(sc, sc);
      c.fillStyle = 'rgba(150,90,30,.22)'; M.rr(c, -b.w / 2, -b.h / 2 + 5, b.w, b.h, 14); c.fill(); c.fillStyle = filled ? (G.blank.includes(i) ? '#d3f9d8' : '#fff') : '#fff9ef'; M.rr(c, -b.w / 2, -b.h / 2, b.w, b.h, 14); c.fill(); c.strokeStyle = cur ? '#ff922b' : filled ? (G.blank.includes(i) ? '#2f9e44' : '#ffc078') : '#e8c9a0'; c.lineWidth = cur ? 4 : 3; if (!filled) c.setLineDash([7, 6]); c.stroke(); c.setLineDash([]);
      if (filled) M.text(c, k, filled, 0, 2, Math.min(40, b.w * .68), '#3b2412'); else if (cur) M.text(c, k, '?', 0, 2, 30, `rgba(255,146,43,${.5 + .4 * Math.sin(now * 6)})`); c.restore(); }
    G.tiles.forEach((t, i) => { const b = tilePos(i); if (t.bad > 0) t.bad -= dt; const sx = t.bad > 0 ? Math.sin(t.bad * 50) * 5 : 0, x = b.x + sx, y = b.y + (1 - e) * 60; c.globalAlpha = t.used ? .22 : e;
      c.fillStyle = '#c2410c'; M.rr(c, x, y + 6, b.w, b.h, 16); c.fill(); c.fillStyle = t.bad > 0 ? '#ffc9c9' : '#ffa94d'; M.rr(c, x, y, b.w, b.h, 16); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; M.rr(c, x + 6, y + 5, b.w - 12, 7, 4); c.fill(); M.text(c, k, t.ch, x + b.w / 2, y + b.h / 2 + 2, 38, '#fff', 'center', '#9a3412'); c.globalAlpha = 1; });
    for (let i = G.conf.length - 1; i >= 0; i--) { const p = G.conf[i]; p.t += dt; if (p.t > 1.2) { G.conf.splice(i, 1); continue; } p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; c.save(); c.translate(p.x, p.y); c.rotate(p.r + p.t * 8); c.globalAlpha = Math.min(1, (1.2 - p.t) * 2); c.fillStyle = p.col; c.fillRect(-4, -2.5, 8, 5); c.restore(); }
    for (let i = G.fx.length - 1; i >= 0; i--) { const f = G.fx[i]; f.t += dt; if (f.t > 1) { G.fx.splice(i, 1); continue; } c.globalAlpha = Math.min(1, (1 - f.t) * 3); M.text(c, k, f.txt, 300, 110 - f.t * 30, 24, '#f08c00', 'center', '#fff'); c.globalAlpha = 1; }
    M.text(c, k, G.done > 0 ? `${G.word}! 잘했어요` : size === 0 ? '빈칸에 들어갈 글자는?' : '글자를 차례로 눌러요', 180, 412, 16, '#9a3412');
    c.fillStyle = 'rgba(90,40,8,.86)'; M.rr(c, 8, 8, 292, 44, 14); c.fill(); M.text(c, k, k.fmt(G.score), 22, 31, 22, '#ffd43b', 'left'); M.text(c, k, `낱말 ${Math.min(WORDS_PER, G.n + 1)}/${WORDS_PER}`, 170, 31, 15, '#ffe8cc');
  });
  menu(); window.ChoiGames.hangul._t.cur = () => G;
  return k.handle;
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.hangul = { mount, _t: { WORDS, makeTray, alike } };
})();

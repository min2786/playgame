/* 공부방 문제 은행: 유형(type) x 난이도(lv 1~4)로 문제를 만들어 줘요. */
(function () {
  'use strict';
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const uniq = a => a.filter((v, i) => a.indexOf(v) === i);
  /* 보기 만들기: 정답과 다른 보기를 섞어요 */
  function mc(ans, wrongs, n) {
    n = n || 4;
    const w = uniq(wrongs.map(String)).filter(x => x !== String(ans));
    return shuf([String(ans)].concat(shuf(w).slice(0, n - 1)));
  }
  function numCh(ans, lo, hi, n, sp) {
    n = n || 4; sp = sp || 3; const s = new Set();
    let guard = 0;
    while (s.size < n - 1 && guard++ < 60) {
      let v = ans + R(-sp, sp); if (v === ans || v < lo || v > hi) continue; s.add(v);
    }
    let k = 1; while (s.size < n - 1 && k < 40) { [ans + k, ans - k].forEach(v => { if (s.size < n - 1 && v !== ans && v >= lo && v <= hi) s.add(v); }); k++; }
    return shuf([String(ans)].concat([...s].map(String)));
  }
  /* 한글 초성 */
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const first = w => { const c = w.charCodeAt(0) - 0xAC00; return c >= 0 && c < 11172 ? CHO[Math.floor(c / 588)] : w[0]; };
  const bank = (arr, lv) => { let c = arr.filter(e => e.lv === lv); if (!c.length) c = arr.filter(e => e.lv <= lv); if (!c.length) c = arr; return pick(c); };

  /* 그림 낱말: [그림, 우리말, 영어, 난이도] */
  const PICS = [
    ['🍎', '사과', 'apple', 1], ['🐶', '강아지', 'dog', 1], ['🐱', '고양이', 'cat', 1], ['🌞', '해', 'sun', 1], ['🐟', '물고기', 'fish', 1],
    ['🚌', '버스', 'bus', 1], ['📖', '책', 'book', 1], ['🥚', '달걀', 'egg', 1], ['🐷', '돼지', 'pig', 1], ['🥛', '우유', 'milk', 1], ['🐦', '새', 'bird', 1],
    ['🍌', '바나나', 'banana', 2], ['✏️', '연필', 'pencil', 2], ['🐰', '토끼', 'rabbit', 2], ['🌸', '꽃', 'flower', 2], ['🍊', '귤', 'orange', 2],
    ['🪑', '의자', 'chair', 2], ['🏫', '학교', 'school', 2], ['🐯', '호랑이', 'tiger', 2], ['🚗', '자동차', 'car', 2], ['🌙', '달', 'moon', 2], ['⭐', '별', 'star', 2], ['🏠', '집', 'house', 2],
    ['🐘', '코끼리', 'elephant', 3], ['✈️', '비행기', 'airplane', 3], ['☂️', '우산', 'umbrella', 3], ['🍉', '수박', 'watermelon', 3], ['🍓', '딸기', 'strawberry', 3], ['🚲', '자전거', 'bicycle', 3]
  ].map(a => ({ e: a[0], k: a[1], en: a[2], lv: a[3] }));
  const OPP = [
    ['크다', '작다', 1], ['높다', '낮다', 1], ['길다', '짧다', 1], ['많다', '적다', 1], ['위', '아래', 1], ['앞', '뒤', 1], ['안', '밖', 1], ['덥다', '춥다', 1], ['열다', '닫다', 1],
    ['빠르다', '느리다', 2], ['무겁다', '가볍다', 2], ['밝다', '어둡다', 2], ['깊다', '얕다', 2], ['넓다', '좁다', 2], ['두껍다', '얇다', 2], ['기쁘다', '슬프다', 2], ['쉽다', '어렵다', 2], ['이기다', '지다', 2], ['오르다', '내리다', 2],
    ['깨끗하다', '더럽다', 3], ['단단하다', '부드럽다', 3], ['밀다', '당기다', 3], ['부지런하다', '게으르다', 3], ['들어가다', '나오다', 3]
  ].map(a => ({ a: a[0], b: a[1], lv: a[2] }));
  const SPELL = [
    ['안녕하세요', '안녕하세여', 1], ['고맙습니다', '고맙읍니다', 1], ['괜찮아요', '괜찬아요', 1], ['학교', '핵교', 1],
    ['며칠', '몇일', 2], ['어떻게', '어떻해', 2], ['깨끗이', '깨끗히', 2], ['설거지', '설겆이', 2], ['오랜만', '오랫만', 2], ['금세', '금새', 2], ['웬일', '왠일', 2],
    ['희한하다', '희안하다', 3], ['일부러', '일부로', 3], ['곰곰이', '곰곰히', 3], ['어이없다', '어의없다', 3]
  ].map(a => ({ r: a[0], w: a[1], lv: a[2] }));
  const KFILL = [
    ['나는 학교(  ) 가요.', '에', ['를', '이'], 1], ['엄마(  ) 사과를 먹어요.', '가', ['를', '에'], 1], ['친구(  ) 놀이터에서 놀아요.', '와', ['를', '에'], 1], ['동생(  ) 책을 읽어요.', '이', ['을', '에'], 1],
    ['토끼는 깡충깡충 (  ).', '뛰어요', ['날아요', '헤엄쳐요'], 2], ['물고기는 물속에서 (  ).', '헤엄쳐요', ['날아요', '달려요'], 2], ['새가 하늘을 (  ).', '날아요', ['헤엄쳐요', '기어가요'], 2],
    ['아침에 일어나서 이를 (  ).', '닦아요', ['신어요', '입어요'], 2], ['비가 오면 (  )을 써요.', '우산', ['장갑', '모자'], 2],
    ['어제 동생과 놀이터에서 (  ).', '놀았어요', ['놀 거예요', '놀아요'], 3], ['내일 학교에 (  ).', '갈 거예요', ['갔어요', '갔습니다'], 3],
    ['“이거 뭐야(  )” 알맞은 문장 부호는?', '?', ['.', ','], 3], ['“오늘 날씨가 참 좋다(  )” 알맞은 문장 부호는?', '.', ['?', ','], 3]
  ].map(a => ({ q: a[0], a: a[1], w: a[2], lv: a[3] }));
  const EFILL = [
    ['I (  ) a boy.', 'am', ['is', 'are'], 1], ['You (  ) my friend.', 'are', ['am', 'is'], 1], ['She (  ) a girl.', 'is', ['am', 'are'], 1], ['It (  ) a cat.', 'is', ['am', 'are'], 1],
    ['We (  ) students.', 'are', ['am', 'is'], 2], ['This is (  ) apple.', 'an', ['a', 'the'], 2], ['This is (  ) dog.', 'a', ['an', 'two'], 2], ['I like (  ).', 'apples', ['apple a', 'an apples'], 2],
    ['Two (  ) are on the desk.', 'books', ['book', 'a book'], 3], ['He (  ) a ball.', 'has', ['have', 'haves'], 3], ['I (  ) milk every day.', 'drink', ['drinks', 'drinking'], 3], ['(  ) is your name?', 'What', ['Who', 'Where'], 3]
  ].map(a => ({ q: a[0], a: a[1], w: a[2], lv: a[3] }));
  const FEEL = [
    ['생일 선물을 받았어요.', '기뻐요', 1], ['아이스크림을 떨어뜨렸어요.', '슬퍼요', 1], ['친구가 내 장난감을 빼앗았어요.', '화나요', 1], ['깜깜한 밤에 혼자 있어요.', '무서워요', 1],
    ['엄마가 꼭 안아 주었어요.', '기뻐요', 1], ['넘어져서 무릎이 아파요.', '슬퍼요', 1], ['갑자기 큰 소리가 났어요.', '놀랐어요', 2], ['친구들 앞에서 발표해요.', '부끄러워요', 2]
  ].map(a => ({ s: a[0], a: a[1], lv: a[2] }));
  const FEELS = ['기뻐요', '슬퍼요', '화나요', '무서워요', '놀랐어요', '부끄러워요'];
  const OBJ = [['사탕', '개'], ['구슬', '개'], ['연필', '자루'], ['색종이', '장'], ['사과', '개'], ['스티커', '장']];
  const NAMES = ['서윤', '하준', '민지', '도윤', '지우', '유나'];
  const EM = ['🍎', '🍓', '⭐', '🐟', '🍪', '🌼'];
  const SHAPES = [['🔴', '동그라미'], ['🔺', '세모'], ['🟦', '네모'], ['⭐', '별'], ['❤️', '하트'], ['💎', '마름모']];
  const N1 = ['하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
  const N2 = ['열하나', '열둘', '열셋', '열넷', '열다섯', '열여섯', '열일곱', '열여덟', '열아홉', '스물'];
  const ALPHA = 'abcdefghijklmnopqrstuvwxyz';

  const jong = w => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c % 28 !== 0; };
  const iga = w => w + (jong(w) ? '이' : '가'), eul = w => w + (jong(w) ? '을' : '를');
  const GEN = [];
  const G = (id, subj, aud, min, name, make) => GEN.push({ id, subj, aud, min, name, make });
  const IN = (q, ans, o) => Object.assign({ q, kind: 'in', ans: String(ans) }, o || {});
  const MC = (q, ans, ch, o) => Object.assign({ q, kind: 'mc', ans: String(ans), ch }, o || {});
  const dots = (n, e) => (e || pick(EM)).repeat(n).replace(/(.{5})(?=.)/gu, '$1 ');
  const rep = (e, n) => { let s = ''; for (let i = 0; i < n; i++) s += e + (i % 5 === 4 && i < n - 1 ? ' ' : ''); return s; };

  /* ===== 수학 (초등 1~2) ===== */
  G('m_add', 'mat', 'i', 1, '덧셈', lv => {
    let a, b;
    if (lv === 1) { a = R(1, 8); b = R(1, 10 - a); } else if (lv === 2) { const s = R(11, 18); a = R(s - 9, 9); b = s - a; } else if (lv === 3) { a = R(10, 60); b = R(10, 39); } else { a = R(25, 79); b = R(15, 70); }
    return IN(`${a} + ${b} = ?`, a + b, { dg: 'add', p: { a, b }, hint: lv < 3 ? `${a}에서 시작해서 ${b}만큼 더 세어 봐요.` : '일의 자리끼리, 십의 자리끼리 나누어 더해 봐요.' });
  });
  G('m_sub', 'mat', 'i', 1, '뺄셈', lv => {
    let a, b;
    if (lv === 1) { a = R(2, 10); b = R(1, a - 1); } else if (lv === 2) { a = R(11, 18); b = R(2, 9); } else if (lv === 3) { a = R(30, 99); b = R(10, Math.min(50, a - 5)); } else { a = R(50, 99); b = R(15, a - 3); }
    return IN(`${a} − ${b} = ?`, a - b, { dg: 'sub', p: { a, b }, hint: lv < 3 ? `${a}에서 ${b}만큼 거꾸로 세어 봐요.` : '일의 자리끼리, 십의 자리끼리 나누어 빼 봐요.' });
  });
  G('m_cmp', 'mat', 'i', 1, '크기 비교', lv => {
    if (lv === 4) {
      const x1 = R(3, 9), y1 = R(3, 9), x2 = R(3, 9), y2 = R(3, 9), l = x1 + y1, r = x2 + y2;
      return MC(`${x1} + ${y1}  ○  ${x2} + ${y2}\n○ 안에 알맞은 기호는?`, l > r ? '>' : l < r ? '<' : '=', ['>', '<', '='], { dg: 'cmp', p: { ask: '' }, hint: '양쪽을 먼저 계산한 다음 크기를 비교해요.' });
    }
    const hi = lv === 1 ? 20 : lv === 2 ? 99 : 999; let a = R(1, hi), b = R(1, hi); while (a === b) b = R(1, hi);
    const big = Math.random() < .6;
    return MC(`${a} 와 ${b} 중에서 더 ${big ? '큰' : '작은'} 수는?`, big ? Math.max(a, b) : Math.min(a, b), shuf([String(a), String(b)]), { dg: 'cmp', p: { ask: big ? '큰' : '작은' }, hint: lv === 1 ? '수를 순서대로 세면 뒤에 있는 수가 더 커요.' : '자리 수가 같으면 높은 자리 숫자부터 비교해요.' });
  });
  G('m_blank', 'mat', 'i', 1, '빈칸 채우기', lv => {
    let a, b, c;
    if (lv <= 3) { const hi = lv === 1 ? 10 : lv === 2 ? 20 : 99; c = R(Math.min(5, hi), hi); b = R(1, c - 1); a = c - b; return IN(`□ + ${b} = ${c}\n□ 에 들어갈 수는?`, a, { dg: 'blank', p: { b, c }, hint: `전체 ${c}에서 아는 수 ${b}를 빼면 □가 나와요.` }); }
    c = R(10, 60); b = R(5, 30); a = c + b; return IN(`□ − ${b} = ${c}\n□ 에 들어갈 수는?`, a, { dg: 'blank2', p: { b, c }, hint: `빼기에서 줄어들기 전 수는 ${c}와 ${b}를 더하면 나와요.` });
  });
  G('m_place', 'mat', 'i', 1, '자리 값', lv => {
    if (lv === 4) { const a = R(1, 9), b = R(0, 9), c = R(1, 9); return IN(`100이 ${a}개, 10이 ${b}개, 1이 ${c}개이면 얼마일까요?`, a * 100 + b * 10 + c, { dg: 'place', hint: '백의 자리, 십의 자리, 일의 자리에 개수를 차례로 써요.' }); }
    if (lv === 1) { const n = R(10, 19); return MC(`${n}에서 십의 자리 숫자는?`, 1, numCh(1, 0, 9, 4, 4), { dg: 'place', hint: '왼쪽 숫자가 십의 자리예요.' }); }
    if (lv === 2) { const n = R(21, 98), t = Math.random() < .5; const ans = t ? Math.floor(n / 10) : n % 10; return MC(`${n}에서 ${t ? '십' : '일'}의 자리 숫자는?`, ans, numCh(ans, 0, 9, 4, 5), { dg: 'place', hint: '오른쪽부터 일의 자리, 십의 자리예요.' }); }
    const n = R(101, 998), k = R(0, 2), ans = [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10][k];
    return MC(`${n}에서 ${['백', '십', '일'][k]}의 자리 숫자는?`, ans, numCh(ans, 0, 9, 4, 5), { dg: 'place', hint: '오른쪽부터 일, 십, 백의 자리예요.' });
  });
  G('m_seq', 'mat', 'i', 1, '규칙 찾기', lv => {
    let st, d;
    if (lv === 1) { d = 1; st = R(1, 8); } else if (lv === 2) { d = pick([2, 5, 10]); st = d * R(0, 3) + (d === 2 ? R(0, 1) : 0); if (!st) st = d; } else if (lv === 3) { d = pick([3, 4, -1, -2]); st = d > 0 ? R(1, 10) : R(20, 30); } else { d = pick([20, 25, 100, -5, -10]); st = d > 0 ? d : 100; }
    const arr = [0, 1, 2, 3, 4].map(i => st + d * i), bi = R(1, 4), ans = arr[bi];
    return IN(arr.map((v, i) => i === bi ? '□' : v).join(', ') + '\n□ 에 들어갈 수는?', ans, { dg: 'seq', p: { d }, hint: `수가 ${Math.abs(d)}씩 ${d > 0 ? '커지는' : '작아지는'} 규칙이에요. 앞의 수에서 ${Math.abs(d)}만큼 ${d > 0 ? '더해' : '빼'} 봐요.` });
  });
  G('m_mul', 'mat', 'i', 2, '곱셈', lv => {
    let a, b, c = 0;
    if (lv === 2) { a = pick([2, 5]); b = R(1, 5); } else if (lv === 3) { a = R(2, 9); b = R(2, 9); } else { a = R(3, 9); b = R(3, 9); c = R(1, 9); }
    return IN(c ? `${a} × ${b} + ${c} = ?` : `${a} × ${b} = ?`, a * b + c, { dg: 'mul', p: { a, b }, hint: `${a}를 ${b}번 더하는 거예요. ${a} + ${a} + …` });
  });
  G('m_word', 'mat', 'i', 1, '이야기 문제', lv => {
    const [o, u] = pick(OBJ), n = pick(NAMES), add = Math.random() < .5;
    let a, b, c;
    if (lv === 1) { a = R(2, 8); b = R(1, 10 - a); if (!add) { a = R(3, 10); b = R(1, a - 1); } } else if (lv === 2) { a = R(8, 15); b = R(3, 9); if (add && a + b > 20) a = 20 - b; } else if (lv === 3) { a = R(20, 70); b = R(5, 25); } else { a = R(15, 40); b = R(5, 20); c = R(3, 12); }
    if (lv === 4) return IN(`${n}에게 ${o} ${a}${u} 있었어요. ${b}${u} 더 받고, ${c}${u} 친구에게 주었어요. 지금 몇 ${u}일까요?`, a + b - c, { dg: 'word', p: { a, b, op: 'two' }, hint: '먼저 더하고, 그다음에 빼요. 두 번에 나누어 계산해 봐요.' });
    return IN(add ? `${n}에게 ${o} ${a}${u} 있었는데 ${b}${u} 더 받았어요. 모두 몇 ${u}일까요?` : `${n}에게 ${o} ${a}${u} 있었는데 ${b}${u} 친구에게 주었어요. 남은 ${o}${jong(o) ? '은' : '는'} 몇 ${u}일까요?`, add ? a + b : a - b, { dg: 'word', p: { a, b, op: add ? 'add' : 'sub' }, hint: add ? '더 받았으니 모두 합치면 돼요. 더하기!' : '주었으니 줄어들어요. 빼기!' });
  });
  G('m_oddeven', 'mat', 'i', 2, '홀수 짝수', lv => {
    const hi = lv === 2 ? 20 : lv === 3 ? 60 : 99, ev = Math.random() < .5, ans = R(1, hi);
    const want = v => (v % 2 === 0) === ev; let a = ans; while (!want(a)) a = R(1, hi);
    const ws = []; while (ws.length < 3) { const v = R(1, hi); if (!want(v) && !ws.includes(v)) ws.push(v); }
    return MC(`다음 중 ${ev ? '짝수' : '홀수'}는 어느 것일까요?`, a, mc(a, ws), { dg: 'oe', hint: '짝수는 둘씩 짝지을 수 있어요. 일의 자리가 0, 2, 4, 6, 8이면 짝수예요.' });
  });

  /* ===== 국어 (초등 1~2) ===== */
  G('k_opp', 'kor', 'i', 1, '반대말', lv => {
    const e = bank(OPP, lv), sw = Math.random() < .5, q = sw ? e.b : e.a, ans = sw ? e.a : e.b;
    const pool = OPP.filter(x => x.lv <= Math.max(lv, 2)).map(x => (sw ? x.a : x.b)).filter(x => x !== ans);
    return MC(`‘${q}’의 반대말은?`, ans, mc(ans, pool), { dg: 'opp', hint: `‘${q}’와 정반대 뜻이에요. 그 반대를 머릿속에 그려 봐요.` });
  });
  G('k_spell', 'kor', 'i', 1, '맞춤법', lv => {
    const e = bank(SPELL, lv);
    return MC('맞춤법이 맞는 낱말을 골라요.', e.r, shuf([e.r, e.w]), { dg: 'spell', hint: '소리 내어 천천히 읽고, 책에서 본 모양을 떠올려 봐요.' });
  });
  G('k_fill', 'kor', 'i', 1, '알맞은 말', lv => {
    const e = bank(KFILL, lv);
    return MC(e.q, e.a, mc(e.a, e.w, 3), { dg: 'fill', hint: '문장을 소리 내어 읽으며 어울리는 말을 넣어 봐요.' });
  });
  G('k_init', 'kor', 'i', 1, '초성 퀴즈', lv => {
    const e = bank(PICS, lv), ch = CHO.indexOf(first(e.k)) >= 0 ? first(e.k) : e.k[0];
    const ini = [...e.k].map(c => first(c)).join('');
    const others = PICS.filter(x => x.k !== e.k).map(x => x.k);
    return MC(`${e.e}  초성이 ‘${ini}’인 낱말은?`, e.k, mc(e.k, others), { dg: 'init', hint: `그림을 보고 이름을 말해 봐요. ‘${ch}’ 소리로 시작해요.` });
  });
  G('k_miss', 'kor', 'i', 1, '빠진 글자', lv => {
    const c = PICS.filter(x => (lv === 1 ? x.k.length === 2 : x.k.length >= 2) && x.lv <= Math.max(lv, 1) + 1), e = pick(c), i = R(0, e.k.length - 1);
    const s = [...e.k].map((x, j) => j === i ? '□' : x).join('');
    return IN(`${e.e}  빠진 글자를 써요: ${s}`, e.k[i], { dg: 'miss', hint: `그림은 ‘${e.k[0]}…’ 로 시작하는 낱말이에요. 소리 내어 읽어 봐요.` });
  });
  G('k_count', 'kor', 'i', 2, '글자 수', lv => {
    const c = PICS.filter(x => x.k.length >= (lv >= 3 ? 3 : 2)), e = pick(c), n = e.k.length;
    return MC(`‘${e.k}’는 몇 글자일까요?`, n, numCh(n, 1, 6, 4, 2), { dg: 'syl', hint: '글자를 손가락으로 하나씩 짚으며 세어 봐요.' });
  });

  /* ===== 영어 (초등 1~2) ===== */
  G('e_alpha', 'eng', 'i', 1, '알파벳', lv => {
    const t = lv === 1 ? 0 : lv === 2 ? R(0, 1) : lv === 3 ? R(1, 2) : R(2, 3);
    if (t === 0) { const i = R(0, 24), a = ALPHA[i]; return MC(`${a.toUpperCase()} 다음에 오는 알파벳은?`, ALPHA[i + 1].toUpperCase(), mc(ALPHA[i + 1].toUpperCase(), [ALPHA[(i + 5) % 26], ALPHA[(i + 9) % 26], ALPHA[(i + 14) % 26]].map(x => x.toUpperCase())), { dg: 'alpha', hint: 'ABC 노래를 떠올려 봐요.' }); }
    if (t === 1) { const i = R(0, 25), a = ALPHA[i]; return MC(`대문자 ${a.toUpperCase()}의 소문자는?`, a, mc(a, [ALPHA[(i + 3) % 26], ALPHA[(i + 7) % 26], ALPHA[(i + 11) % 26]]), { dg: 'alpha', hint: '큰 글자의 작은 모양이에요.' }); }
    if (t === 2) { const i = R(0, 25), a = ALPHA[i]; return MC(`소문자 ${a}의 대문자는?`, a.toUpperCase(), mc(a.toUpperCase(), [ALPHA[(i + 3) % 26], ALPHA[(i + 7) % 26], ALPHA[(i + 11) % 26]].map(x => x.toUpperCase())), { dg: 'alpha', hint: '작은 글자의 큰 모양이에요.' }); }
    const i = R(1, 23); return MC(`알파벳 ${ALPHA[i - 1]} 와 ${ALPHA[i + 1]} 사이에 있는 글자는?`, ALPHA[i], mc(ALPHA[i], [ALPHA[i + 2] || 'a', ALPHA[i - 2] || 'z', ALPHA[(i + 6) % 26]]), { dg: 'alpha', hint: 'a b c d … 순서를 한 칸씩 짚어 봐요.' });
  });
  G('e_pic', 'eng', 'i', 1, '그림 낱말', lv => {
    const e = bank(PICS, lv), others = PICS.filter(x => x.en !== e.en).map(x => x.en);
    return MC(`${e.e}  영어로 무엇일까요?`, e.en, mc(e.en, others), { dg: 'vocab', hint: `우리말로 ‘${e.k}’이에요. ‘${e.en[0]}’ 로 시작해요.` });
  });
  G('e_kor', 'eng', 'i', 1, '낱말 뜻', lv => {
    const e = bank(PICS, lv), others = PICS.filter(x => x.k !== e.k).map(x => x.k);
    return MC(`${e.en} 은 우리말로 무엇일까요?`, e.k, mc(e.k, others), { dg: 'vocab', hint: `${e.e} 이 그림을 떠올려 봐요.` });
  });
  G('e_spell', 'eng', 'i', 1, '철자 쓰기', lv => {
    const c = PICS.filter(x => (lv === 1 ? x.en.length <= 4 : lv === 2 ? x.en.length <= 6 : x.en.length >= 5) && x.lv <= lv + 1), e = pick(c.length ? c : PICS), visible = lv === 1 ? 2 : 1, m = e.en.slice(0, visible) + e.en.slice(visible).replace(/./g, ' _');
    return IN(`${e.e}  영어로 써 보세요.\n${m}`, e.en, { dg: 'spellEn', hint: `첫 글자는 ‘${e.en[0]}’ 이고 모두 ${e.en.length}글자예요.` });
  });
  G('e_fill', 'eng', 'i', 1, '빈칸 문장', lv => {
    const e = bank(EFILL, lv);
    return MC(e.q, e.a, mc(e.a, e.w, 3), { dg: 'efill', hint: 'I는 am, You와 We, They는 are, He와 She와 It은 is와 짝이에요.' });
  });
  G('e_num', 'eng', 'i', 1, '숫자 영어', lv => {
    const w = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], hi = lv === 1 ? 5 : 10, i = R(1, hi);
    return Math.random() < .5 ? MC(`숫자 ${i} 을 영어로 하면?`, w[i - 1], mc(w[i - 1], w.slice(0, hi)), { dg: 'enum', hint: 'one, two, three … 순서대로 세어 봐요.' }) : MC(`${w[i - 1]} 은 숫자로 얼마일까요?`, i, numCh(i, 1, 10, 4, 3), { dg: 'enum', hint: 'one, two, three … 순서대로 세어 봐요.' });
  });

  /* ===== 6~7살 수학 ===== */
  G('a_count', 'mat', 'a', 1, '수 세기', lv => {
    const hi = [0, 5, 10, 15, 20][lv], n = R(lv === 1 ? 1 : hi - 4, hi), e = pick(EM);
    return MC('모두 몇 개일까요?', n, numCh(n, 1, 25, 4, 2), { art: rep(e, n), dg: 'cnt', hint: '손가락으로 하나씩 짚으며 소리 내어 세어 봐요.' });
  });
  G('a_big', 'mat', 'a', 1, '크기 비교', lv => {
    const hi = [0, 5, 10, 20, 30][lv]; let a = R(1, hi), b = R(1, hi); while (a === b) b = R(1, hi);
    const big = Math.random() < .6;
    return MC(`더 ${big ? '큰' : '작은'} 수를 골라요.`, big ? Math.max(a, b) : Math.min(a, b), shuf([String(a), String(b)]), { dg: 'cmp', p: { ask: big ? '큰' : '작은' }, hint: '수를 순서대로 세면 뒤에 있는 수가 더 커요.' });
  });
  G('a_more', 'mat', 'a', 1, '더 많은 쪽', lv => {
    const hi = [0, 5, 10, 15, 15][lv], [e1, e2] = shuf(EM).slice(0, 2); let a = R(1, hi), b = R(1, hi); while (a === b) b = R(1, hi);
    return MC('어느 쪽이 더 많을까요?', a > b ? e1 : e2, shuf([e1, e2]), { art: rep(e1, a) + '\n' + rep(e2, b), dg: 'more', hint: '한 줄씩 세어서 어느 쪽이 더 긴지 비교해 봐요.' });
  });
  G('a_add', 'mat', 'a', 1, '더하기', lv => {
    const hi = [0, 5, 10, 15, 20][lv], s = R(2, hi), a = R(1, s - 1), b = s - a, e = pick(EM);
    return MC(lv === 1 ? `${a}개와 ${b}개를 합치면 모두 몇 개일까요?` : `${a} + ${b} = ?`, s, numCh(s, 1, 25, 4, 2), { art: lv === 1 ? rep(e, a) + '  +  ' + rep(e, b) : '', dg: 'add', p: { a, b }, hint: `${a}에서 시작해서 ${b}만큼 이어서 세어 봐요.` });
  });
  G('a_sub', 'mat', 'a', 1, '빼기', lv => {
    const hi = [0, 5, 10, 15, 15][lv], a = R(2, hi), b = R(1, a - 1), e = pick(EM);
    return MC(lv === 1 ? `${a}개 중에서 ${b}개를 먹었어요. 몇 개가 남았을까요?` : `${a} − ${b} = ?`, a - b, numCh(a - b, 0, 25, 4, 2), { art: lv === 1 ? rep(e, a) : '', dg: 'sub', p: { a, b }, hint: `${a}에서 ${b}만큼 거꾸로 세어 봐요.` });
  });
  G('a_seq', 'mat', 'a', 1, '수 순서', lv => {
    let st, d; if (lv === 1) { d = 1; st = R(1, 2); } else if (lv === 2) { d = 1; st = R(1, 6); } else if (lv === 3) { d = pick([2, -1]); st = d > 0 ? R(1, 4) : R(8, 10); } else { d = pick([5, 10]); st = d; }
    const arr = [0, 1, 2, 3, 4].map(i => st + d * i), bi = R(1, 3), ans = arr[bi];
    return MC(arr.map((v, i) => i === bi ? '□' : v).join(', '), ans, numCh(ans, 0, 60, 4, Math.max(2, Math.abs(d))), { dg: 'seq', p: { d }, hint: `수가 ${Math.abs(d)}씩 ${d > 0 ? '커져요' : '작아져요'}. 앞의 수를 보고 다음 수를 찾아 봐요.` });
  });
  G('a_shape', 'mat', 'a', 1, '도형', lv => {
    const n = lv === 1 ? 3 : lv === 2 ? 5 : 6, pool = SHAPES.slice(0, n), s = pick(pool);
    if (lv <= 2) return MC('이 모양의 이름은 무엇일까요?', s[1], mc(s[1], pool.map(x => x[1]), 3), { art: s[0], hint: '동그란지, 뾰족한 곳이 있는지 살펴봐요.' });
    return MC(`‘${s[1]}’는 어느 것일까요?`, s[0], mc(s[0], pool.map(x => x[0]), 4), { hint: `${s[1]} 모양을 머릿속에 그려 봐요.` });
  });
  G('a_numname', 'mat', 'a', 1, '숫자 읽기', lv => {
    const hi = lv === 1 ? 5 : 10, i = R(1, hi);
    if (lv <= 2) return MC(`‘${N1[i - 1]}’은 숫자로 얼마일까요?`, i, numCh(i, 1, 10, 4, 3), { hint: '하나, 둘, 셋 … 소리 내어 세어 봐요.' });
    if (lv === 3) return MC(`숫자 ${i} 을 한글로 읽으면?`, N1[i - 1], mc(N1[i - 1], N1), { hint: '하나, 둘, 셋 … 소리 내어 세어 봐요.' });
    const j = R(1, 10); return MC(`‘${N2[j - 1]}’은 숫자로 얼마일까요?`, 10 + j, numCh(10 + j, 11, 20, 4, 3), { hint: '열, 열하나, 열둘 … 이어서 세어 봐요.' });
  });

  /* ===== 6~7살 국어 ===== */
  G('a_name', 'kor', 'a', 1, '그림 이름', lv => {
    const e = bank(PICS, lv), others = PICS.filter(x => x.k !== e.k).map(x => x.k);
    return MC('이 그림의 이름은 무엇일까요?', e.k, mc(e.k, others, 3), { art: e.e, hint: '그림을 보고 이름을 소리 내어 말해 봐요.' });
  });
  G('a_first', 'kor', 'a', 1, '첫 글자', lv => {
    const e = bank(PICS, lv), at = lv >= 3 ? e.k.length - 1 : 0, ans = e.k[at];
    const others = PICS.map(x => x.k[lv >= 3 ? x.k.length - 1 : 0]);
    return MC(`${e.k} 의 ${lv >= 3 ? '마지막' : '첫'} 글자는 무엇일까요?`, ans, mc(ans, others, 3), { art: e.e, hint: `‘${e.k}’ 을 천천히 소리 내어 읽어 봐요.` });
  });
  G('a_jamo', 'kor', 'a', 1, '첫소리', lv => {
    const e = bank(PICS, lv), ini = first(e.k), same = PICS.filter(x => first(x.k) === ini && x.k !== e.k);
    const diff = shuf(PICS.filter(x => first(x.k) !== ini)).slice(0, 2);
    return MC(`‘${ini}’ 소리로 시작하는 낱말은?`, e.e + ' ' + e.k, shuf([e].concat(diff)).map(x => x.e + ' ' + x.k), { hint: `그림 이름을 말해 보고 첫 소리가 ‘${ini}’ 인지 들어 봐요.` });
  });
  G('a_same', 'kor', 'a', 1, '같은 글자', lv => {
    const S = ['가나다라', '마바사아', '자차카타', '파하거너', '더러머버'].map(s => [...s]).reduce((a, b) => a.concat(b)), t = pick(S);
    return MC(`‘${t}’ 와 똑같은 글자는?`, t, mc(t, S, 4), { art: t, hint: '모양을 자세히 비교해 봐요.' });
  });
  G('a_feel', 'kor', 'a', 1, '마음 알기', lv => {
    const e = bank(FEEL, lv);
    return MC(`${e.s}\n어떤 기분일까요?`, e.a, mc(e.a, FEELS, 3), { hint: '내가 그런 일이 생기면 어떤 마음일지 떠올려 봐요.' });
  });
  G('a_opp', 'kor', 'a', 1, '반대말', lv => {
    const e = bank(OPP.filter(x => x.lv <= 2), Math.min(lv, 2)), sw = Math.random() < .5, q = sw ? e.b : e.a, ans = sw ? e.a : e.b;
    return MC(`‘${q}’의 반대말은?`, ans, mc(ans, OPP.filter(x => x.lv <= 2).map(x => sw ? x.a : x.b), 3), { hint: `‘${q}’와 정반대 뜻이에요.` });
  });
  G('a_syl', 'kor', 'a', 1, '글자 수', lv => {
    const c = PICS.filter(x => lv <= 2 ? x.k.length <= 3 : x.k.length >= 3), e = pick(c), n = e.k.length;
    return MC(`‘${e.k}’ 은 몇 글자일까요?`, n, numCh(n, 1, 5, 3, 1), { art: e.e, hint: '글자를 손가락으로 하나씩 짚으며 세어 봐요.' });
  });

  /* 문제 하나를 완성해요: 고유 번호(id), 유형(type), 난이도(lv)를 붙여요 */
  function make(gen, lv) {
    const l = Math.max(gen.min, Math.min(4, lv)), o = gen.make(l);
    return Object.assign(o, { type: gen.id, lv: l, subj: gen.subj, id: gen.id + '@' + l + ':' + o.q + '|' + o.ans });
  }
  window.StudyBank = { GEN, make, R, pick, shuf };
})();

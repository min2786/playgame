/* 공부방: 학습지 풀이, 채점, 오답체크, 포인트 정산 */
(function () {
  'use strict';
  const B = window.StudyBank, R = B.R, pick = B.pick, shuf = B.shuf;
  let A = null, root = null, studyRoot = null, adminRoot = null, ttsAudio = null, ttsUrl = null, ttsRun = 0;
  const SUBS = { kor: { n: '국어', c: '#D93025', d: '#9c1f17' }, eng: { n: '영어', c: '#2E4BD6', d: '#1b2f9a' }, mat: { n: '수학', c: '#0B7F75', d: '#075a53' } };
  const AUD = { inwoo: { key: 'i', name: '인우', mode: '인우 모드', desc: '초등 1~2학년 · 국어 영어 수학', subs: ['kor', 'eng', 'mat'] }, ain: { key: 'a', name: '아인이', mode: '아인이 모드', desc: '6~7살 · 국어 수학', subs: ['kor', 'mat'] } };
  const BOOKS = 30, PER = 6, PAGES = 5, NQ = 15;
  const V = { s: 'home', subj: null, page: 0, info: null, busy: false, archive: null };
  const norm = s => String(s == null ? '' : s).trim().replace(/\s+/g, '').toLowerCase();
  const isOk = (q, g) => norm(g) !== '' && norm(g) === norm(q.ans);
  const esc = s => A.esc(s);
  const CHEV = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const GEARI = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2" fill="none" stroke="#fff" stroke-width="2.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>';
  const LOCKI = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10.5" width="16" height="11" rx="2.5" fill="currentColor"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>';
  const XI = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="#D93025" stroke-width="3.4" stroke-linecap="round"/></svg>';
  const OKI = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke="#0B7F75" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const ensure = s => {
    if (!s.lv) { s.lv = { kor: 1, eng: 1, mat: 1 }; s.books = {}; s.h = {}; s.qs = {}; }
    if (!('cur' in s)) s.cur = null;
    if (!s.hist) s.hist = [];
    if (!s.pat) s.pat = {};
    return s;
  };
  const S = () => ensure(A.Pts.st());
  const audOf = () => AUD[S().mode] || null;
  const questionCount = (aud = audOf()) => aud && aud.key === 'a' ? 10 : NQ;
  const scoreStars = (score, total) => score / Math.max(1, total) >= 13 / 15 ? '★★★' : score / Math.max(1, total) >= 9 / 15 ? '★★' : '★';
  const gensOf = subj => B.GEN.filter(g => g.subj === subj && g.aud.includes(audOf().key));
  const save = full => { full ? A.Store.touch(A.Store.cur) : A.Store.saveLocal(); };
  const doneCount = subj => Object.keys(S().books).filter(k => k.indexOf(subj + '-') === 0).length;
  const nextNo = subj => { let n = 1; while (S().books[subj + '-' + n]) n++; return n; };

  /* ===== 출제 ===== */
  const levelFor = (g, lv) => audOf()?.key === 'i' && g.subj === 'eng' ? Math.max(1, lv - 1) : lv;
  function fresh(g, lv, used) { const level = levelFor(g, lv); for (let i = 0; i < 25; i++) { const q = B.make(g, level); if (!used.has(q.id)) return q; } return null; }
  function typeScore(st, g) { let n = 0, w = 0; for (let l = 1; l <= 4; l++) { const h = st.h[g.id + '@' + l]; if (h) { n += h.n; w += h.w; } } return n ? w / n : 0; }
  function buildBook(subj) {
    const st = S(), lv = st.lv[subj] || 1, gs = gensOf(subj), used = new Set(), out = [], count = questionCount();
    const add = (q, src) => { if (!q || used.has(q.id)) return; used.add(q.id); out.push(Object.assign({}, q, { src })); };
    /* 약점 5: 전에 틀린 문제를 다시, 모자라면 자주 틀리는 유형으로 */
    Object.values(st.qs).filter(e => e.open && e.q.subj === subj).sort((a, b) => (a.t || 0) - (b.t || 0)).slice(0, 5).forEach(e => { add(e.q, 'w'); if (out.length && out[out.length - 1].id === e.q.id) out[out.length - 1].re = true; });
    const weakG = gs.map(g => [g, typeScore(st, g)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    for (let i = 0; out.length < 5 && weakG.length && i < 20; i++) add(fresh(weakG[i % weakG.length], lv, used), 'w');
    /* 새 문제 5: 아직 안 해 본 유형 */
    const seenK = g => st.h[g.id + '@' + Math.max(g.min, levelFor(g, lv))];
    shuf(gs.filter(g => !seenK(g))).forEach(g => { if (out.length < 10) add(fresh(g, lv, used), 'n'); });
    /* 기존 문제 5: 풀어 본 유형 */
    const seen = shuf(gs.filter(g => seenK(g)));
    for (let i = 0; out.length < count && seen.length && i < 30; i++) add(fresh(seen[i % seen.length], lv, used), 'o');
    for (let i = 0; out.length < count && i < 80; i++) { const g = pick(gs); add(fresh(g, lv, used) || fresh(g, Math.min(4, lv + 1), used), 'n'); }
    return shuf(out).slice(0, count);
  }
  function buildChal() {
    const st = S(), a = audOf(), used = new Set(), out = [], types = new Set(), count = questionCount(a);
    const base = g => st.lv[g.subj] || 1;
    const all = [].concat(...a.subs.map(gensOf));
    const add = (q, src) => { if (!q || used.has(q.id)) return false; used.add(q.id); out.push(Object.assign({}, q, { src })); return true; };
    shuf(all.filter(g => !st.h[g.id + '@' + Math.max(g.min, levelFor(g, base(g)))] )).forEach(g => { if (out.length < 10) { add(fresh(g, base(g), used), 'c'); types.add(g.id); } });
    for (let i = 0; out.length < 10 && i < 80; i++) { const g = pick(all); add(fresh(g, Math.min(4, base(g) + 1), used), 'c'); }
    for (let i = 0; out.length < count && i < 120; i++) { const g = pick(all); add(fresh(g, Math.min(4, base(g) + R(1, 2)), used), 'h'); }
    return shuf(out).slice(0, count);
  }
  const revPool = () => Object.values(S().qs).filter(e => e.q && audOf() && a2(e.q));
  const a2 = q => B.GEN.some(g => g.id === q.type && g.aud.includes(audOf().key));
  function buildRev() { return shuf(revPool().map(e => e.q)).slice(0, questionCount()).map(q => Object.assign({}, q, { src: 'r' })); }

  const genName = q => { const g = B.GEN.find(x => x.id === q.type); return g ? g.name : q.type; };
  const uniqNames = a => a.filter((v, i) => a.indexOf(v) === i);
  function metaOf(qs, lv) {
    const by = k => qs.filter(q => q.src === k), nm = a => uniqNames(a.map(genName));
    return { lv: lv || null, re: qs.filter(q => q.re).length, cnt: { w: by('w').length, n: by('n').length, o: by('o').length, c: by('c').length, h: by('h').length, r: by('r').length },
      w: nm(by('w').filter(q => !q.re)), n: nm(by('n')), o: nm(by('o')), c: nm(by('c')), h: nm(by('h')) };
  }
  /* ===== 오답 분석: 어떤 실수를 했는지 짐작하고 힌트를 줘요 ===== */
  function analyze(q, g) {
    const gs = norm(g), gn = Number(gs), an = Number(q.ans), isn = gs !== '' && !isNaN(gn), p = q.p || {};
    let why = '';
    if (!gs) why = '답을 쓰지 않았어요.';
    else switch (q.dg) {
      case 'add': why = isn && gn === Math.abs(p.a - p.b) ? '더하기 문제인데 빼기를 했나 봐요.' : isn && Math.abs(gn - an) === 1 ? '거의 맞았어요! 딱 하나 차이가 나요. 세다가 하나 놓쳤을 수 있어요.' : isn && Math.abs(gn - an) === 10 ? '십의 자리를 계산하다가 헷갈렸나 봐요.' : '더하기를 하는 문제예요. 두 수를 합쳐야 해요.'; break;
      case 'sub': why = isn && gn === p.a + p.b ? '빼기 문제인데 더하기를 했네요.' : isn && Math.abs(gn - an) === 1 ? '거의 맞았어요! 딱 하나 차이가 나요. 거꾸로 세다가 하나 놓쳤을 수 있어요.' : isn && Math.abs(gn - an) === 10 ? '십의 자리를 계산하다가 헷갈렸나 봐요.' : '빼기를 하는 문제예요. 큰 수에서 작은 수만큼 덜어 내요.'; break;
      case 'cmp': why = `‘${p.ask || '기호'}’ 쪽을 찾는 문제인데 반대로 골랐나 봐요. 문제를 끝까지 다시 읽어 봐요.`; break;
      case 'blank': why = isn && gn === p.c + p.b ? '전체에서 아는 수를 빼야 하는데 더했나 봐요.' : '□를 구하려면 전체에서 아는 수를 빼야 해요.'; break;
      case 'blank2': why = isn && gn === p.c - p.b ? '줄어들기 전 수를 구하는 거예요. 빼는 게 아니라 더해야 해요.' : '□ − 수 = 결과 이면 □ = 결과 + 수 예요.'; break;
      case 'place': why = '자리 이름이 헷갈렸나 봐요. 오른쪽부터 일, 십, 백의 자리예요.'; break;
      case 'seq': why = isn && Math.abs(gn - an) === Math.abs(p.d) ? '규칙은 맞는데 앞뒤 순서를 헷갈렸나 봐요.' : `수가 몇씩 커지는지(작아지는지) 먼저 찾아야 해요. 이 문제는 ${Math.abs(p.d)}씩이에요.`; break;
      case 'mul': why = isn && gn === p.a + p.b ? '곱하기인데 더하기를 했네요.' : '곱하기는 같은 수를 여러 번 더하는 거예요.'; break;
      case 'word': why = p.op === 'add' && isn && gn === Math.abs(p.a - p.b) ? '합치는 이야기인데 빼기를 했네요.' : p.op === 'sub' && isn && gn === p.a + p.b ? '덜어 내는 이야기인데 더하기를 했네요.' : p.op === 'two' ? '두 번 계산해야 하는 문제예요. 먼저 더하고 그다음에 빼야 해요.' : '이야기 속 말에서 ‘더 받았다’면 더하기, ‘주었다·먹었다’면 빼기예요.'; break;
      case 'cnt': case 'more': why = isn && Math.abs(gn - an) === 1 ? '하나 차이예요. 세다가 하나를 빼먹거나 두 번 센 것 같아요.' : '하나씩 짚으면서 천천히 세어 봐요.'; break;
      case 'oe': why = '홀수와 짝수가 헷갈렸나 봐요. 짝수는 둘씩 짝지을 수 있어요.'; break;
      case 'spell': why = `‘${g}’ 모양으로 쓰기 쉬워서 헷갈렸나 봐요. 맞춤법은 눈으로 자주 보면 익숙해져요.`; break;
      case 'opp': why = `‘${g}’은 문제의 낱말과 뜻이 반대가 아니에요. 비슷한 말과 반대말이 헷갈렸나 봐요.`; break;
      case 'vocab': case 'enum': case 'alpha': why = `‘${g}’ 은 이 문제의 답이 아니에요. 비슷하게 생긴 글자나 소리와 헷갈렸나 봐요.`; break;
      case 'spellEn': why = gs.length !== String(q.ans).length ? '글자 수가 달라요. 빠진 글자나 더 쓴 글자가 있나 봐요.' : '글자 하나가 달라요. 한 글자씩 짚어서 다시 써 봐요.'; break;
      case 'miss': case 'init': case 'syl': case 'fill': case 'efill': why = '문장과 그림을 천천히 소리 내어 읽으면 알맞은 말을 찾을 수 있어요.'; break;
      default: why = `‘${g}’ 은 이 문제와 맞지 않아요. 문제를 천천히 다시 읽어 봐요.`;
    }
    return { why, hint: q.hint || '문제를 천천히 한 번 더 읽어 봐요.' };
  }
  /* 정답이 아닐 때 한 번 더 도와줘요 */
  function extraHint(q, tries) {
    const a = String(q.ans);
    if (q.kind === 'in') return tries >= 2 ? `답은 ${a.length}${/^-?\d+$/.test(a) ? '자리 수' : '글자'}예요. 첫 ${/^-?\d+$/.test(a) ? '숫자' : '글자'}는 ‘${a[0]}’ 이에요.` : '';
    return tries >= 2 ? '틀린 보기는 흐리게 바꿔 놓았어요. 남은 보기에서 골라 봐요.' : '';
  }

  /* ===== 화면 만들기 ===== */
  const bar = (title, back, right) => `<div class="sbar"><button class="sbk" data-a="${back}" aria-label="뒤로">${CHEV}</button><div class="stt">${title}</div>${right || ''}</div>`;
  const chipR = () => A.ptChip();
  function draw() {
    if (!root) return;
    stopTts();
    const s = V.s;
    root.innerHTML = s === 'adminReports' ? vAdminReports() : s === 'report' ? vReport() : s === 'home' ? vHome() : s === 'shelf' ? vShelf() : s === 'archive' ? vArchive() : s === 'solve' ? vSolve() : s === 'result' ? vResult() : s === 'review' ? vReview() : vSettle();
    window.scrollTo(0, 0);
    if (s === 'solve') updCount();
    A.Pts.draw();
  }
  function vHome() {
    const st = S(), a = audOf(), count = questionCount(a);
    const gear = `<button class="sbk" data-a="admin" aria-label="관리자 설정">${GEARI}</button>`;
    if (!a) return bar('공부방', 'back', gear) + `<div class="sbody"><div class="scard"><h3>아직 모드가 없어요</h3><p>부모님이 관리자 설정에서 인우 모드나 아인이 모드를 골라 주면 공부방을 쓸 수 있어요.</p><button class="sbt pri" data-a="admin">관리자 설정 열기</button></div></div>`;
    const cur = st.cur ? `<button class="sresume" data-a="resume"><b>풀던 학습지가 있어요</b><span>${esc(st.cur.title)} · 이어서 하기</span></button>` : '';
    const sc = a.subs.map(k => { const d = doneCount(k), c = SUBS[k]; return `<button class="ssub" data-a="subj" data-s="${k}" style="--c:${c.c};--d:${c.d}"><span class="sic">${c.n[0]}</span><span class="sin"><b>${c.n}</b><small>${d}권 완료 · 전체 ${BOOKS}권</small><i class="sbar2"><i style="width:${Math.round(d * 100 / BOOKS)}%"></i></i></span></button>`; }).join('');
    const nrev = revPool().length;
    const rev = nrev >= count ? `<button class="sspec" data-a="rev" style="--c:#e07a14;--d:#a85608"><b>복습왕 ${a.name}</b><span>지금까지 푼 문제 ${count}개를 다시 풀어요</span><em>최대 2P · 틀릴 때마다 −1P</em></button>` : `<button class="sspec off" data-a="revlock"><b>복습왕 ${a.name}</b><span>문제를 ${count}개 이상 풀면 열려요 (${nrev}/${count})</span><em>${LOCKI}</em></button>`;
    const log = (st.log || []).slice(-4).reverse().map(l => `<div class="slog"><span>${esc(l.why)}</span><b class="${l.d > 0 ? 'up' : 'dn'}">${l.d > 0 ? '+' : ''}${l.d}P</b></div>`).join('') || '<div class="slog"><span>아직 내역이 없어요</span></div>';
    return bar('공부방', 'back', chipR() + gear) + `<div class="sbody">
<div class="smode"><span class="tag">${a.mode}</span><small>${a.desc}</small></div>
<div class="spt"><div><small>내 포인트</small><b class="ptv2">${A.Pts.n()} P</b></div><div class="r">게임 1판 = 1포인트<br>목숨이 다하면 끝!</div></div>
${cur}<h3 class="sh">학습지 풀기</h3><div class="sgrid1">${sc}</div>
${a.key === 'i' ? '<h3 class="sh">학습 코너</h3><button class="sspec off" type="button" disabled aria-disabled="true"><b>구구단</b><span>구구단 연습 페이지를 준비하고 있어요.</span><em>현재 비활성화</em></button>' : ''}
<h3 class="sh">특별 도전</h3><div class="sgrid2"><button class="sspec" data-a="chal" style="--c:#7a3fd1;--d:#522594"><b>도전 ${a.name}</b><span>${a.key === 'a' ? '새로운 유형 10개' : '새로운 유형 10개와 어려운 문제 5개'}</span><em>만점 시 +2P</em></button>${rev}</div>
<div class="scard log"><h4>포인트 내역</h4>${log}</div></div>`;
  }
  function vShelf() {
    const st = S(), k = V.subj, c = SUBS[k], nx = nextNo(k), p = V.page;
    let g = '';
    for (let i = 0; i < PER; i++) {
      const n = p * PER + i + 1, d = st.books[k + '-' + n], isCur = n === nx, mid = st.cur && st.cur.kind === 'book' && st.cur.subj === k && st.cur.no === n;
      const state = d ? 'done' : isCur ? 'cur' : 'lock';
      const dTotal = d && (d.total || NQ);
      g += `<button class="sbook ${state}" data-a="book" data-n="${n}" style="--c:${c.c};--d:${c.d}"><span class="bt">${c.n} 문제집</span><span class="bn">${n}</span><span class="bs">${d ? `${d.s}/${dTotal} 맞았어요 · 다시 보기` : mid ? '이어서 풀어요' : isCur ? '지금 풀 차례!' : LOCKI + ' 잠겨 있어요'}</span><span class="bstar">${d ? scoreStars(d.s, dTotal) : ''}</span></button>`;
    }
    const dots = Array.from({ length: PAGES }, (_, i) => `<i class="${i === p ? 'on' : ''}"></i>`).join('');
    return bar(c.n + ' 문제집', 'tohome', chipR()) + `<div class="sbody"><div class="spgh"><small>한 쪽에 ${PER}권 · 모두 ${PAGES}쪽</small><b>${p + 1} / ${PAGES} 쪽</b></div><div class="sgrid-b">${g}</div><div class="spager"><button class="sbt" data-a="prev" ${p === 0 ? 'disabled' : ''}>이전 쪽</button><span class="dots" aria-hidden="true">${dots}</span><button class="sbt" data-a="next" ${p === PAGES - 1 ? 'disabled' : ''}>다음 쪽</button></div></div>`;
  }
  function vArchive() {
    const a = V.archive || {}, items = Array.isArray(a.review) ? a.review : [];
    const detail = items.length ? items.map((q, i) => `<section class="qc archiveQ"><div class="qh"><span class="qn">${i + 1}</span><span class="qq">${esc(q.q)}</span></div>${q.art ? `<div class="qa">${esc(q.art)}</div>` : ''}${q.ch && q.ch.length ? `<div class="archiveChoices">보기: ${q.ch.map(esc).join(' · ')}</div>` : ''}<div class="tags"><span class="${q.ok ? 'g' : 'r'}">${q.ok ? '정답' : '다시 볼 문제'}</span><span class="r">내 답: ${esc(q.given == null || q.given === '' ? '(답하지 않음)' : q.given)}</span><span class="g">정답: ${esc(q.ans)}</span></div></section>`).join('') : `<div class="scard"><h3>이전 문제의 원본은 보관되어 있지 않아요.</h3><p>이 문제집이 완료될 당시에는 문제별 내용과 답안을 저장하지 않아, 예전 문항을 그대로 복원할 수 없습니다.</p><p>완료 점수와 포인트 기록은 아래에서 확인할 수 있고, 이번 버전부터 완료하는 문제집은 원래 문제와 답을 다시 볼 수 있도록 저장됩니다.</p></div>`;
    const score = a.score == null ? a.book?.s : a.score, total = a.total || a.book?.total || NQ, pts = a.pts == null ? a.book?.p : a.pts;
    return bar('문제집 다시 보기', 'toshelf', chipR()) + `<div class="sbody"><div class="scard"><h3>${esc(a.title || '완료 문제집')}</h3><p>${score == null ? '완료 기록' : `점수 ${score}/${total}점 · 보상 ${pts || 0}P`}</p><p class="rtxt sm">${items.length ? '완료 당시의 문항과 내가 쓴 답, 정답을 확인할 수 있어요.' : '보관된 요약 기록입니다.'}</p></div>${detail}</div>`;
  }
  const qCard = (q, i, mode, extra) => {
    const num = /^-?\d+$/.test(String(q.ans)) ? 'inputmode="numeric"' : '';
    const wide = q.ch && q.ch.some(c => String(c).length > 7) ? ' ch1' : '';
    const body = q.kind === 'mc' ? `<div class="chs${wide}">${q.ch.map(c => `<button class="ch" data-v="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join('')}</div>` : `<div class="qin"><input class="qi" ${num} autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${i + 1}번 답" placeholder="답을 써요"></div>`;
    const tts = audOf()?.key === 'a' ? `<button class="stts" type="button" data-tts="${i}" aria-label="${i + 1}번 문제 읽기">🔊 듣기</button>` : '';
    return `<section class="qc" data-i="${i}"><div class="qh"><span class="qn">${i + 1}</span>${q.src === 'w' ? '<em class="qt">다시 도전!</em>' : ''}<span class="qq">${esc(q.q)}</span>${tts}</div>${q.art ? `<div class="qa">${esc(q.art)}</div>` : ''}${body}</section>`;
  };
  function resetTtsButtons() {
    if (root) root.querySelectorAll('.stts').forEach(b => { b.disabled = false; b.textContent = '🔊 듣기'; });
  }
  function stopTts() {
    ttsRun++;
    if (ttsAudio) { try { ttsAudio.pause(); ttsAudio.src = ''; } catch (e) {} ttsAudio = null; }
    if (ttsUrl) { try { URL.revokeObjectURL(ttsUrl); } catch (e) {} ttsUrl = null; }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    resetTtsButtons();
  }
  function openTtsCache() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('IndexedDB unavailable'));
      const req = indexedDB.open('choi-arcade-tts-v1', 1);
      req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains('audio')) req.result.createObjectStore('audio'); };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('TTS cache unavailable'));
    });
  }
  async function getTtsCache(key) {
    let db;
    try {
      db = await openTtsCache();
      const value = await new Promise((resolve, reject) => {
        const req = db.transaction('audio', 'readonly').objectStore('audio').get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
      return value;
    } catch (e) { return null; }
    finally { if (db) db.close(); }
  }
  async function putTtsCache(key, blob) {
    let db;
    try {
      db = await openTtsCache();
      await new Promise((resolve, reject) => {
        const tx = db.transaction('audio', 'readwrite');
        tx.objectStore('audio').put(blob, key);
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
    } catch (e) {}
    finally { if (db) db.close(); }
  }
  function speakWithBrowser(text, run, button) {
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      if (button) { button.disabled = false; button.textContent = '음성 미지원'; }
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ko-KR'; utterance.rate = 0.9; utterance.pitch = 1.03;
    const voices = window.speechSynthesis.getVoices();
    utterance.voice = voices.find(v => /^ko[-_]KR$/i.test(v.lang) && /female|yuna|sun.?hi|seo.?hyeon/i.test(v.name)) || voices.find(v => /^ko[-_]KR$/i.test(v.lang)) || null;
    utterance.onend = () => { if (run === ttsRun) resetTtsButtons(); };
    utterance.onerror = () => { if (run === ttsRun) resetTtsButtons(); };
    window.speechSynthesis.speak(utterance);
  }
  async function speakQuestion(i, button) {
    stopTts();
    const run = ttsRun, c = S().cur, q = c && c.qs[i];
    if (!q) return;
    const text = String(q.q || '').replace(/\s+/g, ' ').trim();
    if (button) { button.disabled = true; button.textContent = '⏳ 읽는 중'; }
    const cacheKey = 'ko-KR-SunHiNeural|' + text;
    let blob = await getTtsCache(cacheKey);
    if (run !== ttsRun) return;
    if (!blob) {
      let family = null;
      try { family = JSON.parse(localStorage.getItem('choi-arcade-family') || 'null'); } catch (e) {}
      const profileId = A && A.Store && A.Store.cur;
      if (family && family.token && profileId) {
        try {
          const response = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'content-type': 'application/json', authorization: 'Bearer ' + family.token },
            body: JSON.stringify({ text, profileId })
          });
          if (response.ok) {
            blob = await response.blob();
            await putTtsCache(cacheKey, blob);
          }
        } catch (e) {}
      }
    }
    if (run !== ttsRun) return;
    if (blob) {
      try {
        ttsUrl = URL.createObjectURL(blob);
        const audio = new Audio(ttsUrl);
        ttsAudio = audio;
        audio.onended = () => { if (run === ttsRun) { stopTts(); } };
        audio.onerror = () => { if (run === ttsRun) { ttsAudio = null; if (ttsUrl) URL.revokeObjectURL(ttsUrl); ttsUrl = null; speakWithBrowser(text, run, button); } };
        await audio.play();
        return;
      } catch (e) {
        if (ttsUrl) { URL.revokeObjectURL(ttsUrl); ttsUrl = null; }
        ttsAudio = null;
      }
    }
    if (run === ttsRun) speakWithBrowser(text, run, button);
  }
  function vSolve() {
    const c = S().cur;
    return bar(esc(c.title), 'tohome2', '<span class="scnt" id="sCnt"></span>') + `<div class="sprog"><i id="sProg"></i></div><div class="sbody sheet">${c.qs.map((q, i) => qCard(q, i)).join('')}<div class="sdots">· · ·</div><button class="ssubmit" id="sSubmit" data-a="submit" disabled>제출하기</button></div>`;
  }
  const answered = () => { const c = S().cur; return c.qs.filter((q, i) => norm(c.a[i]) !== '').length; };
  function updCount() {
    const c = S().cur, n = answered(), t = c.qs.length, b = document.getElementById('sSubmit');
    const cnt = document.getElementById('sCnt'); if (cnt) cnt.textContent = `${n} / ${t}`;
    const pg = document.getElementById('sProg'); if (pg) pg.style.width = Math.round(n * 100 / t) + '%';
    if (b) { b.disabled = n < t; b.innerHTML = n < t ? `제출하기<small>아직 ${t - n}문제 남았어요</small>` : '제출하기<small>다 풀었어요! 눌러서 보내요</small>'; }
    root.querySelectorAll('.qc').forEach(el => {
      const i = +el.dataset.i, q = c.qs[i], v = c.a[i];
      if (q.kind === 'mc') el.querySelectorAll('.ch').forEach(b2 => { const on = v != null && b2.dataset.v === String(v); b2.classList.toggle('on', on); b2.setAttribute('aria-pressed', on); });
      else { const inp = el.querySelector('.qi'); if (inp && document.activeElement !== inp && inp.value !== (v || '')) inp.value = v || ''; }
    });
  }
  function vResult() {
    const c = S().cur, wr = c.wr.length, sc = c.qs.length - wr;
    const msg = wr === 0 ? '만점이에요! 정말 대단해요!' : wr <= 2 ? `아깝다! ${wr}개만 고치면 완벽해져요` : wr <= 6 ? '잘했어요! 틀린 문제를 같이 살펴봐요' : '괜찮아요! 틀린 문제를 알면 더 잘할 수 있어요';
    const nb = c.res.map((r, i) => `<span class="nb ${r.ok ? 'ok' : 'no'}">${i + 1}${r.ok ? '' : ' ' + XI.replace('width="22" height="22"', 'width="14" height="14"')}</span>`).join('');
    return bar('채점 결과', 'tohome', chipR()) + `<div class="sbody sres"><div class="stamp"><b>${sc}</b><small>/ ${c.qs.length}점</small></div><p class="smsg">${msg}</p><div class="ngrid">${nb}</div><div class="slegend"><span><i class="ok"></i>맞았어요</span><span><i class="no"></i>다시 볼 문제</span></div>${wr ? `<button class="sbig" data-a="review">오답체크 하기 (${wr}문제)</button><p class="snote">오답체크까지 끝내면 포인트를 받아요.</p>` : `<button class="sbig" data-a="settle">포인트 정산 받기</button>`}</div>`;
  }
  function vReview() {
    const c = S().cur, qi = c.wr[c.ri], q = c.qs[qi], r = c.res[qi], tries = (c.tries || {})[qi] || 0, fixed = c.fixed === qi;
    const an = (c.an = c.an || {})[qi] = (c.an[qi] || analyze(q, r.given));
    const rep = c.rep.find(x => x.i === qi), el = ((c.elim || {})[qi]) || [];
    const myAns = norm(r.given) ? esc(r.given) : '(안 썼어요)';
    const repLine = rep ? `<div class="bub rep"><b>같은 실수예요</b>지난번에도 ‘${esc(rep.prev == null || rep.prev === '' ? '(안 쓴 답)' : rep.prev)}’ 라고 썼어요. 이번에도 ‘${esc(norm(r.given) ? r.given : '(안 쓴 답)')}’ 라서 같은 모양으로 틀렸어요.</div>` : '';
    const ex = !fixed && tries ? extraHint(q, tries) : '';
    let ans;
    if (q.kind === 'mc') ans = `<div class="chs${q.ch.some(x => String(x).length > 7) ? ' ch1' : ''}">${q.ch.map(x => `<button class="ch rv${el.includes(x) ? ' gone' : ''}${fixed && x === String(q.ans) ? ' good' : ''}" data-v="${esc(x)}" ${el.includes(x) || fixed ? 'disabled' : ''}>${esc(x)}</button>`).join('')}</div>`;
    else ans = `<div class="qin"><input class="qi" id="rvIn" ${/^-?\d+$/.test(String(q.ans)) ? 'inputmode="numeric"' : ''} autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="다시 쓴 답" placeholder="다시 써 봐요" ${fixed ? 'disabled value="' + esc(q.ans) + '"' : ''}>${fixed ? '' : '<button class="sbt pri" data-a="recheck">정답 확인</button>'}</div>`;
    const dots = c.wr.map((_, i) => `<i class="${i < c.ri ? 'dn' : i === c.ri ? 'on' : ''}"></i>`).join('');
    const last = c.ri === c.wr.length - 1;
    return bar('오답체크', 'tohome', `<span class="scnt">${c.ri + 1} / ${c.wr.length}</span>`) + `<div class="sbody"><section class="qc big"><div class="qh"><span class="qn">${qi + 1}</span><span class="qq">${esc(q.q)}</span></div>${q.art ? `<div class="qa">${esc(q.art)}</div>` : ''}<div class="mine"><span>내가 쓴 답</span><b>${myAns}${XI}</b></div></section>
<div class="coach"><span class="who">인</span><div class="bubs"><div class="bub"><b>살펴봤어요</b>${esc(an.why)}</div>${repLine}<div class="bub hint"><b>힌트</b>${esc(an.hint)}</div></div></div>
<section class="qc"><div class="qlab">${fixed ? '정답이에요!' : '다시 정답을 체크해 봐요'}</div>${ans}</section>
${fixed ? `<div class="fb good" role="status">${OKI}<span>정답이에요! 잘 고쳤어요.</span></div><button class="sbig" data-a="${last ? 'settle' : 'nextwrong'}">${last ? '포인트 정산 받기' : '다음 오답 문제'}</button>` : tries ? `<div class="fb bad" role="alert">${XI}<span>정답이 아니에요. 다시 한번 생각해 봐요!${ex ? '<br><small>' + esc(ex) + '</small>' : ''}</span></div>` : ''}
<div class="rdots" aria-hidden="true">${dots}</div></div>`;
  }
  function vSettle() {
    const f = V.info;
    const rep = f.rep.length ? `<div class="scard why"><h4>다시 확인할 문제</h4><p>전에 틀렸던 유형이에요. 이번 풀이에서 다시 한번 살펴봐요.</p>${f.rep.map(x => `<div class="wq"><small>${x.n}번 문제</small><div class="wqq">${esc(x.q)}</div><div class="tags"><span class="r">지난번 쓴 답 ${esc(x.prev == null || x.prev === '' ? '(안 씀)' : x.prev)}</span><span class="r">이번에 쓴 답 ${esc(x.now == null || x.now === '' ? '(안 씀)' : x.now)}</span><span class="g">정답 ${esc(x.ans)}</span></div></div>`).join('')}<p class="sm">같은 문제는 다음 학습지에서 또 만나요. 이번엔 꼭 맞혀 봐요!</p></div>` : '';
    const extra = f.note ? `<div class="scard"><p>${esc(f.note)}</p></div>` : '';
    return bar('포인트 정산', 'tohome', '') + `<div class="sbody"><h2 class="sset">${esc(f.title)}<br>끝!</h2><div class="sgot"><small>이번에 받은 포인트</small><b>${f.pts > 0 ? '+' : ''}${f.pts} P</b><span>${esc(f.line)}</span></div>${rep}${extra}<div class="spt2"><span>내 포인트</span><span>${f.before}P → <b class="${f.after >= 0 ? 'up' : 'dn'}">${f.after}P</b></span></div><button class="sbig" data-a="tohome">공부방으로 돌아가기</button></div>`;
  }

  /* ===== 진행 ===== */
  function startBook(subj, no) {
    const st = S();
    const go = () => { { const qs = buildBook(subj); st.cur = { kind: 'book', subj, no, title: `${SUBS[subj].n} ${no}번째 문제집`, qs, meta: metaOf(qs, st.lv[subj] || 1), a: {}, phase: 'solve' }; } V.s = 'solve'; save(true); draw(); };
    if (st.cur && !(st.cur.kind === 'book' && st.cur.subj === subj && st.cur.no === no)) { A.modal('풀던 학습지가 있어요', '새로 시작하면 풀던 학습지는 지워져요. 그래도 새로 할까요?', [{ label: '새로 시작', primary: true, onClick: go }, { label: '이어서 하기', onClick: resume }]); return; }
    if (st.cur) return resume();
    go();
  }
  function startSpecial(kind) {
    const st = S(), a = audOf();
    const go = () => { const qs = kind === 'chal' ? buildChal() : buildRev(); st.cur = { kind, subj: null, no: 0, title: (kind === 'chal' ? '도전 ' : '복습왕 ') + a.name, qs, meta: metaOf(qs, null), a: {}, phase: 'solve' }; V.s = 'solve'; save(true); draw(); };
    if (st.cur && st.cur.kind !== kind) { A.modal('풀던 학습지가 있어요', '새로 시작하면 풀던 학습지는 지워져요. 그래도 새로 할까요?', [{ label: '새로 시작', primary: true, onClick: go }, { label: '이어서 하기', onClick: resume }]); return; }
    if (st.cur) return resume();
    go();
  }
  function resume() { const st = S(), c = st.cur; if (!c) return; const count = questionCount(); if (c.phase === 'solve' && Array.isArray(c.qs) && c.qs.length > count) { c.qs = c.qs.slice(0, count); if (c.a) Object.keys(c.a).forEach(k => { if (+k >= count) delete c.a[k]; }); save(true); } V.s = c.phase === 'solve' ? 'solve' : c.phase === 'result' ? 'result' : 'review'; draw(); }
  function grade() {
    const st = S(), c = st.cur; c.res = []; c.wr = []; c.rep = [];
    c.qs.forEach((q, i) => {
      const g = c.a[i], ok = isOk(q, g); c.res.push({ ok, given: g == null ? '' : String(g) });
      if (!ok) { c.wr.push(i); const why = analyze(q, g).why; st.pat[why] = (st.pat[why] || 0) + 1; }
      const key = q.type + '@' + q.lv, h = st.h[key] || (st.h[key] = { n: 0, w: 0 }); h.n++; if (!ok) h.w++;
      const old = st.qs[q.id];
      if (!ok && old && old.w > 0) c.rep.push({ i, n: i + 1, q: q.q, prev: old.last, now: g == null ? '' : String(g), ans: q.ans });
      const core = Object.assign({}, q); delete core.src;
      const e = old || { q: core, n: 0, w: 0 }; e.n++; e.t = Date.now();
      if (!ok) { e.w++; e.open = true; e.last = g == null ? '' : String(g); } else if (old && old.open) e.open = false;
      st.qs[q.id] = e;
    });
    const pk = Object.keys(st.pat); if (pk.length > 14) pk.sort((a, b) => st.pat[a] - st.pat[b]).slice(0, pk.length - 12).forEach(k => delete st.pat[k]);
    const ks = Object.keys(st.qs); if (ks.length > 120) { ks.filter(k => !st.qs[k].open).sort((a, b) => st.qs[a].t - st.qs[b].t).slice(0, ks.length - 100).forEach(k => delete st.qs[k]); }
    c.phase = 'result'; c.ri = 0; c.tries = {}; c.elim = {}; c.fixed = null; c.an = {};
    save(true);
    root.innerHTML = '<div class="sgrad"><div class="pen"></div><b>채점 중이에요…</b></div>';
    A.Sfx.tone([392, 392, 523], .1, 'triangle', .1);
    setTimeout(() => { V.s = 'result'; draw(); const sc = c.qs.length - c.wr.length; A.Sfx.tone(sc === c.qs.length ? [523, 659, 784, 1046] : sc >= 10 ? [523, 659, 784] : [440, 392], .12, 'triangle', .12); }, 1400);
  }
  function settle() {
    const st = S(), c = st.cur, a = audOf(), wrong = c.wr.length, score = c.qs.length - wrong, before = A.Pts.n();
    let pts = 0, line = '', title = c.title, note = '';
    if (c.kind === 'book') {
      pts = 1; line = '한 권을 끝까지 풀어 1포인트를 받았어요!';
      st.books[c.subj + '-' + c.no] = { s: score, total: c.qs.length, p: pts, t: Date.now(), review: c.qs.map((q, i) => ({ q: q.q, ans: String(q.ans), given: c.res?.[i]?.given ?? c.a?.[i] ?? '', ok: !!c.res?.[i]?.ok, kind: q.kind, ch: Array.isArray(q.ch) ? q.ch.slice() : null, art: q.art || '' })) };
      const lv = st.lv[c.subj] || 1, upScore = Math.ceil(c.qs.length * 13 / 15), downScore = Math.floor(c.qs.length * 7 / 15);
      if (score >= upScore && lv < 3) { st.lv[c.subj] = lv + 1; note = '점수가 아주 좋아요! 다음 학습지부터 조금 더 어려운 문제가 나와요.'; }
      else if (score <= downScore && lv > 1) { st.lv[c.subj] = lv - 1; note = '다음 학습지는 조금 더 쉬운 문제로 천천히 다져 봐요.'; }
    } else if (c.kind === 'chal') { pts = wrong ? 0 : 2; line = wrong ? `${wrong}개를 틀려서 이번에는 포인트가 없어요` : '모두 맞혀서 2포인트를 받았어요! 정말 대단해요'; if (wrong) note = '틀린 문제는 다음 학습지에서 다시 만나요. 다시 도전해 봐요!'; }
    else { pts = Math.max(0, Math.min(2, 3 - wrong)); line = wrong === 0 ? '하나도 안 틀렸어요! 복습왕 보상 2포인트를 받았어요' : wrong === 1 ? '1개 틀렸지만 최대 보상인 2포인트를 받았어요' : `${wrong}개 틀려서 ${pts}포인트를 받았어요`; }
    A.Pts.add(pts, c.title);
    st.hist.push({ t: Date.now(), title: c.title, kind: c.kind, subj: c.subj, score, total: c.qs.length, pts, rep: c.rep.length, meta: c.meta || null }); if (st.hist.length > 20) st.hist.shift();
    V.info = { title, pts, line, note, before, after: A.Pts.n(), rep: c.rep.map(x => ({ n: x.n, q: x.q, prev: x.prev, now: x.now, ans: x.ans })) };
    st.cur = null; V.s = 'settle'; save(true); A.Sfx.tone(pts > 0 ? [523, 659, 784, 1046] : [392, 330], .13, 'triangle', .12); draw();
  }
  function recheck(val) {
    const c = S().cur, qi = c.wr[c.ri], q = c.qs[qi];
    if (norm(val) === '') { A.Sfx.tone([330], .1, 'square', .05); return; }
    c.tries = c.tries || {}; c.tries[qi] = (c.tries[qi] || 0) + 1;
    if (isOk(q, val)) { c.fixed = qi; A.Sfx.tone([523, 659, 784], .1, 'triangle', .12); }
    else { A.Sfx.tone([330, 262], .12, 'square', .07); if (q.kind === 'mc') { c.elim = c.elim || {}; (c.elim[qi] = c.elim[qi] || []).push(String(val)); } }
    save(); draw();
    const i = root.querySelector('#rvIn'); if (i && c.fixed !== qi) i.focus();
  }


  /* ===== 관리자 학습 리포트 ===== */
  const LVN = ['', '기초', '보통', '도전', '심화'];
  const dstr = t => { const d = new Date(t); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일'; };
  const pc = (w, n) => n ? Math.round((n - w) * 100 / n) : 0;
  function typeStats(st, subj, aud) {
    return B.GEN.filter(g => g.subj === subj && g.aud.includes(aud)).map(g => {
      let n = 0, w = 0; for (let l = 1; l <= 4; l++) { const h = st.h[g.id + '@' + l]; if (h) { n += h.n; w += h.w; } }
      return { id: g.id, name: g.name, n, w, acc: pc(w, n) };
    });
  }
  function introLine(m) {
    if (!m) return '';
    const cn = m.cnt || {}, out = [];
    if (cn.w || m.re) out.push(`약점 보강 ${cn.w}문제 — ${m.re ? `전에 틀린 문제 ${m.re}개를 그대로 다시 내고` : '전에 틀린 문제가 없어서'}${m.w.length ? ` 자주 틀리는 유형(${m.w.join(', ')})을 보충` : ''}`);
    if (cn.n) out.push(`새로운 유형 ${cn.n}문제 — ${m.n.join(', ')}`);
    if (cn.o) out.push(`익숙한 유형 ${cn.o}문제 — 배운 것이 굳었는지 확인`);
    if (cn.c) out.push(`새로운 유형 ${cn.c}문제 + 한 단계 어려운 ${cn.h}문제 — 실력 한계 확인`);
    if (cn.r) out.push(`지금까지 푼 문제 ${cn.r}개 다시 풀기 — 기억이 남았는지 확인`);
    return out.map(x => `<li>${esc(x)}</li>`).join('');
  }
  function planFor(st, subj, aud) {
    const lv = st.lv[subj] || 1, ts = typeStats(st, subj, aud), seen = ts.filter(t => t.n), count = questionCount({ key: aud });
    const open = Object.values(st.qs).filter(e => e.open && e.q.subj === subj).length;
    const weak = seen.filter(t => t.n >= 2 && t.acc < 70).sort((x, y) => x.acc - y.acc).slice(0, 3);
    const unseen = ts.length - seen.length;
    const items = [];
    items.push(`다음 문제집은 <b>${LVN[lv]}</b> 단계로 나와요.`);
    if (open) items.push(`아직 못 고친 오답 <b>${Math.min(open, 5)}문제</b>를 그대로 다시 내서 확인해요.`);
    if (weak.length) items.push(`약점 유형 <b>${weak.map(t => esc(t.name)).join(', ')}</b>을(를) 보충해서 내요.`);
    items.push(unseen ? `아직 안 풀어 본 유형이 <b>${unseen}개</b> 남아서 새로운 문제 5개로 넓혀 가요.` : '모든 유형을 한 번씩 만나서 새로운 문제는 난이도를 올려 내요.');
    const upScore = Math.ceil(count * 13 / 15), downScore = Math.floor(count * 7 / 15);
    items.push(lv < 3 ? `${upScore}점 이상이면 다음 단계로 올라가고, ${downScore}점 이하면 한 단계 내려가요.` : `최고 단계예요. ${downScore}점 이하로 내려가면 한 단계 낮춰요.`);
    if (aud === 'i' && subj === 'eng') items.push('인우 모드 영어는 기존 설정 난이도보다 한 단계 낮춰 출제해요.');
    return items;
  }
  function analysis(st, a) {
    const hs = st.hist.filter(h => h.kind === 'book'), tot = Object.values(st.h).reduce((x, h) => x + h.n, 0), wr = Object.values(st.h).reduce((x, h) => x + h.w, 0);
    if (!tot) return '아직 푼 문제가 없어서 분석할 내용이 없어요. 첫 문제집을 풀고 나면 이곳에 분석이 채워져요.';
    const acc = pc(wr, tot), recent = hs.slice(-3), ra = recent.length ? Math.round(recent.reduce((x, h) => x + h.score, 0) / recent.length) : null;
    const out = [`지금까지 ${tot}문제를 풀어 ${acc}%를 맞혔어요.`];
    if (ra != null) { const avgTotal = Math.round(recent.reduce((x, h) => x + (h.total || NQ), 0) / recent.length); out.push(`최근 문제집 ${recent.length}권 평균은 ${ra} / ${avgTotal}점이에요${hs.length >= 4 ? (ra > (hs.slice(-6, -3).reduce((x, h) => x + h.score, 0) / Math.max(1, hs.slice(-6, -3).length)) ? ' (이전보다 올랐어요).' : '.') : '.'}`); }
    const pats = Object.keys(st.pat).sort((x, y) => st.pat[y] - st.pat[x]).slice(0, 1);
    if (pats.length) out.push(`가장 자주 나온 실수는 “${st.pat[pats[0]] > 1 ? pats[0] : pats[0]}”(${st.pat[pats[0]]}번)이에요.`);
    const open = Object.values(st.qs).filter(e => e.open).length;
    out.push(open ? `아직 고치지 못한 오답이 ${open}개 있어서 다음 문제집에서 다시 나와요.` : '고치지 못한 오답은 없어요.');
    return out.join(' ');
  }
  function vAdminReports() {
    const profiles = Object.keys(A.Store.profiles || {}).map(k => {
      const p = A.Store.profiles[k], st = ensure(A.stOf(k)), mode = AUD[st.mode];
      if (!mode) return null;
      const total = Object.values(st.h || {}).reduce((sum, h) => sum + (h.n || 0), 0);
      const wrong = Object.values(st.h || {}).reduce((sum, h) => sum + (h.w || 0), 0);
      const books = Object.keys(st.books || {}).length;
      const last = st.hist && st.hist.length ? dstr(st.hist[st.hist.length - 1].t) : '아직 학습 기록 없음';
      return { k, p, st, mode, modeKey: st.mode, total, wrong, books, last };
    }).filter(Boolean);
    const modeSections = ['inwoo', 'ain'].map(modeKey => {
      const mode = AUD[modeKey], members = profiles.filter(x => x.modeKey === modeKey);
      const cards = members.map(x => `<button type="button" class="ssub" data-k="${esc(x.k)}" style="--c:#2E4BD6;--d:#1b2f9a">
        <span class="sic">${A.avSvg(x.p.av)}</span><span class="sin"><b>${esc(x.p.name)}</b>
        <small>학습 ${x.total}문제 · 정답률 ${x.total ? pc(x.wrong,x.total) : 0}% · 완료 ${x.books}권</small>
        <small>최근 학습: ${esc(x.last)}</small></span><span aria-hidden="true">›</span></button>`).join('');
      return `<section class="scard"><h3>${mode ? mode.mode : (modeKey === 'inwoo' ? '인우 모드' : '아인이 모드')} · ${members.length}명</h3>
        <div class="sgrid1">${cards || '<p>이 모드로 설정된 회원이 없습니다.</p>'}</div></section>`;
    }).join('');
    return `<div class="sbar"><button class="sbk" data-a="adminback" aria-label="관리자 메뉴로 돌아가기">${CHEV}</button><div class="stt">공부방 관리 · 모드별 학습 리포트</div></div>
      <div class="sbody"><div class="scard"><h3>모드별 학습 리포트</h3><p>인우 모드와 아인이 모드가 분리되어 있어요. 회원을 선택하면 기존 학습 분석, 과목별 성취도, 오답 및 학습 이력을 확인할 수 있어요.</p></div>
      ${modeSections}</div>`;
  }
  function vReport() {
    const k = V.rk, p = A.Store.profiles[k], st = p && ensure(A.stOf(k));
    if (!p) return bar('학습 리포트', 'repback') + '<div class="sbody"><div class="scard"><h3>아이를 찾을 수 없어요</h3></div></div>';
    const a = AUD[st.mode];
    const head = `<div class="rhead"><span class="rav">${A.avSvg(p.av)}</span><div><b>${esc(p.name)}</b><small>${a ? a.mode : '모드 없음'} · ${st.pts || 0}P</small></div></div>`;
    if (!a) return bar('학습 리포트', 'repback') + `<div class="sbody rep">${head}<div class="scard"><h3>공부방 모드가 꺼져 있어요</h3><p>관리자 설정에서 인우 모드나 아인이 모드를 켜면 리포트가 만들어져요.</p></div></div>`;
    const tot = Object.values(st.h).reduce((x, h) => x + h.n, 0), wr = Object.values(st.h).reduce((x, h) => x + h.w, 0);
    const done = Object.keys(st.books).length, last = st.hist.length ? dstr(st.hist[st.hist.length - 1].t) : '—';
    const sum = `<div class="rsum"><div><b>${tot}</b><small>푼 문제</small></div><div><b>${tot ? pc(wr, tot) + '%' : '—'}</b><small>정답률</small></div><div><b>${done}</b><small>끝낸 문제집</small></div><div><b>${last}</b><small>마지막 학습</small></div></div>`;
    const ana = `<section class="rsec"><h3>지금 학습 상태</h3><p class="rtxt">${esc(analysis(st, a))}</p></section>`;
    const subs = a.subs.map(sj => {
      const c = SUBS[sj], ts = typeStats(st, sj, a.key), n = ts.reduce((x, t) => x + t.n, 0), w = ts.reduce((x, t) => x + t.w, 0), seen = ts.filter(t => t.n);
      const sc = st.hist.filter(h => h.kind === 'book' && h.subj === sj).slice(-5).map(h => h.score);
      const weak = seen.filter(t => t.n >= 2 && t.acc < 70).sort((x, y) => x.acc - y.acc).slice(0, 3), strong = seen.filter(t => t.n >= 3 && t.acc >= 85).sort((x, y) => y.acc - x.acc).slice(0, 3);
      const lab = n < 5 ? '아직 시작 단계' : pc(w, n) >= 85 ? '아주 잘하고 있어요' : pc(w, n) >= 65 ? '차근차근 늘고 있어요' : '도와 주면 좋아요';
      return `<section class="rsec" style="--c:${c.c}"><h3><i class="rdot"></i>${c.n} <span class="rlv">${LVN[st.lv[sj] || 1]} 단계</span></h3>
<div class="rbar" role="img" aria-label="${c.n} 정답률 ${pc(w, n)}%"><i style="width:${pc(w, n)}%"></i></div>
<p class="rtxt"><b>${n ? pc(w, n) + '%' : '—'}</b> · ${lab} · ${doneCount2(st, sj)}권 완료${sc.length ? ' · 최근 점수 ' + sc.join(', ') + '점' : ''}</p>
${weak.length ? `<p class="rtag r"><b>보충이 필요해요</b> ${weak.map(t => `${esc(t.name)} ${t.acc}%`).join(' · ')}</p>` : ''}${strong.length ? `<p class="rtag g"><b>잘해요</b> ${strong.map(t => `${esc(t.name)} ${t.acc}%`).join(' · ')}</p>` : ''}</section>`;
    }).join('');
    const pats = Object.keys(st.pat).sort((x, y) => st.pat[y] - st.pat[x]).slice(0, 4);
    const pat = pats.length ? `<section class="rsec"><h3>자주 나온 실수</h3><ul class="rlist">${pats.map(x => `<li>${esc(x)} <b>${st.pat[x]}번</b></li>`).join('')}</ul></section>` : '';
    const past = st.hist.slice(-5).reverse().map(h => `<div class="rpast"><div class="rph"><b>${esc(h.title)}</b><span>${dstr(h.t)} · ${h.score}/${h.total}점 · ${h.pts > 0 ? '+' : ''}${h.pts}P</span></div>${h.meta ? `<ul class="rlist">${introLine(h.meta)}</ul>` : '<p class="rtxt sm">이 학습지는 출제 기록이 없어요.</p>'}</div>`).join('') || '<p class="rtxt">아직 끝낸 학습지가 없어요.</p>';
    const fut = a.subs.map(sj => `<div class="rpast"><div class="rph"><b style="color:${SUBS[sj].c}">${SUBS[sj].n}</b></div><ul class="rlist">${planFor(st, sj, a.key).map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('');
    const rv = Object.keys(st.qs).length;
    const count = questionCount(a), challengeText = a.key === 'a' ? '도전: 새로운 유형 10문제로 실력을 재요.' : '도전: 새로운 유형 10문제 + 어려운 문제 5문제로 실력을 재요.';
    const futS = `<div class="rpast"><div class="rph"><b>특별 도전</b></div><ul class="rlist"><li>${challengeText} 만점 시 +2P.</li><li>${rv >= count ? `복습왕: 지금까지 푼 문제 ${count}개를 다시 풀어요.` : `복습왕: 푼 문제가 ${count}개가 되면 열려요 (지금 ${rv}개).`}</li></ul></div>`;
    const mg = `<section class="rsec"><h3>관리</h3>${a.subs.map(sj => `<div class="rmg"><span>${SUBS[sj].n} 단계</span><span class="step"><button type="button" data-a="rlv" data-s="${sj}" data-d="-1" aria-label="${SUBS[sj].n} 단계 낮추기">−</button><b>${LVN[st.lv[sj] || 1]}</b><button type="button" data-a="rlv" data-s="${sj}" data-d="1" aria-label="${SUBS[sj].n} 단계 높이기">+</button></span></div>`).join('')}
<div class="rbtns">${st.cur ? '<button type="button" class="sbt" data-a="rcur">풀던 학습지 지우기</button>' : ''}<button type="button" class="sbt dn" data-a="rreset">학습 기록 처음부터</button></div><p class="rtxt sm">단계를 바꾸면 다음 문제집부터 적용돼요. 포인트는 그대로예요.</p></section>`;
    return bar('학습 리포트', 'repback') + `<div class="sbody rep">${head}${sum}${ana}${subs}${pat}<section class="rsec"><h3>지난 출제 의도</h3>${past}</section><section class="rsec"><h3>앞으로 출제 의도</h3>${fut}${futS}</section>${mg}</div>`;
  }
  const doneCount2 = (st, subj) => Object.keys(st.books).filter(k => k.indexOf(subj + '-') === 0).length;
  function repAct(a, t) {
    const k = V.rk, st = ensure(A.stOf(k));
    if (a === 'repback') { V.s = 'adminReports'; A.show('admin-study'); draw(); return; }
    if (a === 'rlv') { const sj = t.dataset.s; st.lv[sj] = Math.max(1, Math.min(3, (st.lv[sj] || 1) + (+t.dataset.d))); A.Store.touch(k); draw(); return; }
    if (a === 'rcur') { st.cur = null; A.Store.touch(k); draw(); return; }
    if (a === 'rreset') A.modal('학습 기록을 지울까요?', '푼 문제집, 오답, 출제 기록이 모두 처음으로 돌아가요.\n포인트는 그대로예요. 되돌릴 수 없어요.', [{ label: '지우기', primary: true, onClick: () => { st.lv = { kor: 1, eng: 1, mat: 1 }; st.books = {}; st.h = {}; st.qs = {}; st.cur = null; st.hist = []; st.pat = {}; A.Store.touch(k); draw(); } }, { label: '그만두기' }]);
  }

  /* ===== 눌렀을 때 ===== */
  function onClick(e) {
    const t = e.target.closest('button'); if (!t || t.disabled) return;
    if (V.s === 'adminReports') {
      if (t.dataset.k) { V.rk = t.dataset.k; V.s = 'report'; draw(); return; }
      if (t.dataset.a === 'adminback') { V.s = 'home'; A.show('home'); A.Adm.back(); return; }
    }
    if (V.s === 'report') { repAct(t.dataset.a, t); return; }
    if (t.dataset.tts != null) { speakQuestion(+t.dataset.tts, t); return; }
    stopTts();
    const st = S(), c = st.cur, a = t.dataset.a;
    if (t.classList.contains('ch') && !t.classList.contains('rv')) { const qc = t.closest('.qc'), i = +qc.dataset.i; c.a[i] = t.dataset.v; save(); updCount(); A.Sfx.tone([660], .04, 'sine', .06); return; }
    if (t.classList.contains('rv')) { recheck(t.dataset.v); return; }
    switch (a) {
      case 'back': A.show('home'); break;
      case 'tohome': V.s = 'home'; draw(); break;
      case 'tohome2': V.s = 'home'; draw(); break;
      case 'toshelf': V.s = 'shelf'; draw(); break;
      case 'admin': A.Adm.open(() => draw()); break;
      case 'subj': V.subj = t.dataset.s; V.page = Math.min(PAGES - 1, Math.floor((nextNo(V.subj) - 1) / PER)); V.s = 'shelf'; draw(); break;
      case 'prev': V.page = Math.max(0, V.page - 1); draw(); break;
      case 'next': V.page = Math.min(PAGES - 1, V.page + 1); draw(); break;
      case 'book': { const n = +t.dataset.n, d = st.books[V.subj + '-' + n]; if (d) { V.archive = { title: `${SUBS[V.subj].n} ${n}번째 문제집`, book: d, score: d.s, total: d.total || NQ, pts: d.p, review: Array.isArray(d.review) ? d.review : [] }; V.s = 'archive'; draw(); break; } if (n !== nextNo(V.subj)) { A.modal('아직 잠겨 있어요', '앞의 문제집을 먼저 풀어야 열려요.', [{ label: '알겠어요', primary: true }]); break; } startBook(V.subj, n); break; }
      case 'chal': startSpecial('chal'); break;
      case 'rev': startSpecial('rev'); break;
      case 'revlock': A.modal('아직 잠겨 있어요', `지금까지 푼 문제가 ${revPool().length}개예요. ${questionCount()}개 이상 풀면 복습왕에 도전할 수 있어요.`, [{ label: '알겠어요', primary: true }]); break;
      case 'resume': resume(); break;
      case 'submit': A.modal('제출할까요?', '답지를 보내면 취소할수없어용~', [{ label: '확인', primary: true, onClick: grade }, { label: '더 볼래요' }]); break;
      case 'review': c.phase = 'review'; V.s = 'review'; save(true); draw(); break;
      case 'recheck': recheck(root.querySelector('#rvIn') && root.querySelector('#rvIn').value); break;
      case 'nextwrong': c.ri++; c.fixed = null; save(); draw(); break;
      case 'settle': settle(); break;
    }
  }
  function onInput(e) {
    const el = e.target; if (!el.classList.contains('qi') || el.id === 'rvIn') return;
    const i = +el.closest('.qc').dataset.i, c = S().cur; c.a[i] = el.value; save(); updCount();
  }
  function onKey(e) { if (e.key === 'Enter' && e.target.id === 'rvIn') { e.preventDefault(); recheck(e.target.value); } }

  window.Study = {
    init(app) {
      A = app; studyRoot = document.getElementById('study'); adminRoot = document.getElementById('admin-study'); root = studyRoot;
      [studyRoot, adminRoot].forEach(node => { if (node) node.addEventListener('click', onClick); });
      studyRoot.addEventListener('input', onInput); studyRoot.addEventListener('keydown', onKey);
    },
    open() { if (!A.Store.me()) return; root = studyRoot; V.s = 'home'; A.show('study'); draw(); },
    openAdminReports() { root = adminRoot; V.s = 'adminReports'; A.show('admin-study'); draw(); },
    openReport(k) { root = adminRoot; V.rk = k; V.s = 'report'; A.show('admin-study'); draw(); },
    redraw() { if (root && !root.closest('.view').hidden) draw(); }
  };
})();

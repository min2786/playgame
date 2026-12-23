/* 최씨네 당구장 — 위에서 내려다보는 2D 당구 (포켓볼 · 4구)
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const TW = 254, TH = 127, RW = 13, CU = 3.6;
const ROLL = 16, DRAG = .28, E_BALL = .96, E_CUSH = .8, DT = 1 / 240;
const VMAX = 500, VMIN = 55;
const CARO_TIME = 300;
const COLS = { 1: [242, 183, 5], 2: [30, 86, 200], 3: [217, 52, 43], 4: [106, 59, 168], 5: [240, 127, 26], 6: [23, 131, 74], 7: [138, 42, 42], 8: [26, 26, 30] };
const hex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
const DIFS = [{ n: '쉬움', sig: 2.6, guide: 70 }, { n: '보통', sig: 1.0, guide: 42 }, { n: '어려움', sig: .3, guide: 22 }];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const gauss = () => { let s = 0; for (let i = 0; i < 6; i++) s += Math.random(); return (s - 3) / .707; };

/* ---------- 세계 만들기 ---------- */
function ball(id, kind, x, y, num, col) {
  const t = Math.random() * 6.283, p = Math.acos(2 * Math.random() - 1);
  const a = [Math.sin(p) * Math.cos(t), Math.sin(p) * Math.sin(t), Math.cos(p)];
  let n = Math.abs(a[2]) < .9 ? [0, 0, 1] : [1, 0, 0];
  const d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2]; n = [n[0] - d * a[0], n[1] - d * a[1], n[2] - d * a[2]];
  const l = Math.hypot(n[0], n[1], n[2]); n = [n[0] / l, n[1] / l, n[2] / l];
  return { id, kind, x, y, vx: 0, vy: 0, on: true, num: num || 0, col: col || [250, 247, 238], a, n, sf: 0, ss: 0, hitDone: true, dirty: true, pot: null, cv: null };
}
function newEv() { return { first: null, hits: [], cush: 0, potted: [], scratch: false, snd: [] }; }
function mkWorld(mode) {
  const pool = mode === 'pool', R = pool ? 3.6 : 4.1, balls = [];
  const w = { pool, R, balls, pockets: [], jaws: [], cueId: 0, ev: newEv(), quiet: false, cg: 9.2, sg: 6.6 };
  if (pool) {
    balls.push(ball(0, 'cue', TW * .25, TH / 2));
    // 삼각형 배치: 8번은 가운데, 양 끝은 색깔 공과 줄무늬 공
    const order = [1, 9, 2, 10, 8, 3, 11, 4, 12, 5, 13, 6, 14, 15, 7];
    const pool1 = [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15].sort(() => Math.random() - .5);
    let k = 0; const dx = R * 2 * .868 + .02, ax = TW * .72;
    for (let row = 0; row < 5; row++) for (let i = 0; i <= row; i++) {
      const slot = k++; let num;
      if (slot === 4) num = 8; else num = pool1.pop();
      const x = ax + row * dx, y = TH / 2 + (i - row / 2) * (R * 2 + .04);
      balls.push(ball(num, num === 8 ? 'eight' : num < 8 ? 'solid' : 'stripe', x, y, num, COLS[num > 8 ? num - 8 : num]));
    }
    void order;
    const o = 1.3;
    w.pockets = [{ x: -o, y: -o, r: 7.6 }, { x: TW + o, y: -o, r: 7.6 }, { x: -o, y: TH + o, r: 7.6 }, { x: TW + o, y: TH + o, r: 7.6 }, { x: TW / 2, y: -3.4, r: 6.4 }, { x: TW / 2, y: TH + 3.4, r: 6.4 }];
    const cg = w.cg, sg = w.sg;
    w.jaws = [[cg, 0], [TW / 2 - sg, 0], [TW / 2 + sg, 0], [TW - cg, 0], [cg, TH], [TW / 2 - sg, TH], [TW / 2 + sg, TH], [TW - cg, TH], [0, cg], [0, TH - cg], [TW, cg], [TW, TH - cg]].map(p => ({ x: p[0], y: p[1] }));
  } else {
    balls.push(ball(0, 'cue', TW * .2, TH / 2 + 14));
    balls.push(ball(1, 'yel', TW * .86, TH / 2, 0, [244, 196, 48]));
    balls.push(ball(2, 'red', TW * .3, TH / 2 - 6, 0, [214, 48, 44]));
    balls.push(ball(3, 'red', TW * .72, TH / 2, 0, [214, 48, 44]));
  }
  w.byId = {}; balls.forEach(b => w.byId[b.id] = b);
  return w;
}
function cloneWorld(w) {
  const c = { pool: w.pool, R: w.R, pockets: w.pockets, jaws: w.jaws, cueId: w.cueId, ev: newEv(), quiet: true, cg: w.cg, sg: w.sg, byId: {} };
  c.balls = w.balls.map(b => ({ id: b.id, kind: b.kind, x: b.x, y: b.y, vx: 0, vy: 0, on: b.on, sf: 0, ss: 0, hitDone: true }));
  c.balls.forEach(b => c.byId[b.id] = b);
  return c;
}

/* ---------- 물리 ---------- */
function rollBall(b, dx, dy, R) {
  const len = Math.hypot(dx, dy); if (len < 1e-6) return;
  const ang = len / R, kx = -dy / len, ky = dx / len, c = Math.cos(ang), s = Math.sin(ang);
  for (const v of [b.a, b.n]) {
    const kd = kx * v[0] + ky * v[1], cx = ky * v[2], cy = -kx * v[2], cz = kx * v[1] - ky * v[0];
    v[0] = v[0] * c + cx * s + kx * kd * (1 - c); v[1] = v[1] * c + cy * s + ky * kd * (1 - c); v[2] = v[2] * c + cz * s;
  }
  b.dirty = true;
}
function wallHit(w, b, nx, ny) {
  const vn = b.vx * nx + b.vy * ny; if (vn >= 0) return;
  const tx = -ny, ty = nx; let vt = (b.vx * tx + b.vy * ty) * .985;
  if (b.ss) { vt -= b.ss * Math.abs(vn) * .45; b.ss *= .4; }
  const on = -E_CUSH * vn; b.vx = vt * tx + on * nx; b.vy = vt * ty + on * ny;
  if (b.id === w.cueId) w.ev.cush++;
  if (!w.quiet) w.ev.snd.push(['c', -vn]);
}
function potBall(w, b, p) {
  b.on = false; b.vx = b.vy = 0; w.ev.potted.push(b.id);
  if (b.id === w.cueId) w.ev.scratch = true;
  if (!w.quiet) { b.pot = { x: p.x, y: p.y, fx: b.x, fy: b.y, t: 0 }; w.ev.snd.push(['p', 1]); }
}
function step(w, dt) {
  const bs = w.balls, R = w.R, n = bs.length; let moving = false;
  for (let i = 0; i < n; i++) {
    const b = bs[i]; if (!b.on) continue;
    const sp = Math.hypot(b.vx, b.vy); if (sp === 0) continue;
    if (sp < 1.4) { b.vx = b.vy = 0; continue; }
    moving = true;
    const mx = b.vx * dt, my = b.vy * dt; b.x += mx; b.y += my;
    if (!w.quiet) rollBall(b, mx, my, R);
    const k = Math.max(0, sp - (ROLL + DRAG * sp) * dt) / sp; b.vx *= k; b.vy *= k;
  }
  if (!moving) return false;
  const D2 = 4 * R * R;
  for (let i = 0; i < n; i++) {
    const a = bs[i]; if (!a.on) continue;
    for (let j = i + 1; j < n; j++) {
      const b = bs[j]; if (!b.on) continue;
      if (a.vx === 0 && a.vy === 0 && b.vx === 0 && b.vy === 0) continue;
      const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy;
      if (d2 >= D2 || d2 === 0) continue;
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, ov = (2 * R - d) / 2;
      a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
      const rv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (rv <= 0) continue;
      const cue = a.id === w.cueId ? a : b.id === w.cueId ? b : null;
      let px = 0, py = 0, ps = 0;
      if (cue && !cue.hitDone) { ps = Math.hypot(cue.vx, cue.vy); if (ps > 0) { px = cue.vx / ps; py = cue.vy / ps; } }
      const J = (1 + E_BALL) / 2 * rv;
      a.vx -= J * nx; a.vy -= J * ny; b.vx += J * nx; b.vy += J * ny;
      if (cue) {
        const o = cue === a ? b.id : a.id;
        if (w.ev.first === null) w.ev.first = o;
        if (w.ev.hits.indexOf(o) < 0) w.ev.hits.push(o);
        if (!cue.hitDone) { cue.hitDone = true; cue.vx += px * ps * cue.sf; cue.vy += py * ps * cue.sf; }
      }
      if (!w.quiet) w.ev.snd.push(['b', rv]);
    }
  }
  for (let i = 0; i < n; i++) {
    const b = bs[i]; if (!b.on) continue;
    if (!w.pool) {
      if (b.x < R) { b.x = R; wallHit(w, b, 1, 0); } else if (b.x > TW - R) { b.x = TW - R; wallHit(w, b, -1, 0); }
      if (b.y < R) { b.y = R; wallHit(w, b, 0, 1); } else if (b.y > TH - R) { b.y = TH - R; wallHit(w, b, 0, -1); }
      continue;
    }
    if (b.x > R + 9 && b.x < TW - R - 9 && b.y > R + 1 && b.y < TH - R - 1 && !(b.y < R + 8 || b.y > TH - R - 8)) continue;
    let gone = false;
    for (const p of w.pockets) { const dx = b.x - p.x, dy = b.y - p.y; if (dx * dx + dy * dy < p.r * p.r) { potBall(w, b, p); gone = true; break; } }
    if (gone) continue;
    if (b.x < -R || b.x > TW + R || b.y < -R || b.y > TH + R) { potBall(w, b, nearPocket(w, b)); continue; }
    const cg = w.cg, sg = w.sg, hx = TW / 2;
    if (b.y >= cg && b.y <= TH - cg) { if (b.x < R) { b.x = R; wallHit(w, b, 1, 0); } else if (b.x > TW - R) { b.x = TW - R; wallHit(w, b, -1, 0); } }
    if ((b.x >= cg && b.x <= hx - sg) || (b.x >= hx + sg && b.x <= TW - cg)) { if (b.y < R) { b.y = R; wallHit(w, b, 0, 1); } else if (b.y > TH - R) { b.y = TH - R; wallHit(w, b, 0, -1); } }
    for (const j of w.jaws) {
      const dx = b.x - j.x, dy = b.y - j.y, d2 = dx * dx + dy * dy;
      if (d2 < R * R && d2 > 0) {
        const d = Math.sqrt(d2), nx = dx / d, ny = dy / d; b.x = j.x + nx * R; b.y = j.y + ny * R;
        const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 1.6 * vn * nx; b.vy -= 1.6 * vn * ny; if (!w.quiet) w.ev.snd.push(['c', -vn]); }
      }
    }
  }
  return true;
}
function nearPocket(w, b) { let best = w.pockets[0], bd = 1e9; for (const p of w.pockets) { const d = (b.x - p.x) ** 2 + (b.y - p.y) ** 2; if (d < bd) { bd = d; best = p; } } return best; }
function settle(w) { // 멈춘 뒤 구멍 입구에 걸친 공은 넣어 줘요
  if (!w.pool) return;
  const R = w.R;
  for (const b of w.balls) if (b.on && (b.x < R * .55 || b.x > TW - R * .55 || b.y < R * .55 || b.y > TH - R * .55)) potBall(w, b, nearPocket(w, b));
}
function fire(w, ang, pw, sx, sy) {
  const c = w.byId[w.cueId], v = VMIN + clamp(pw, 0, 1) * (VMAX - VMIN);
  c.vx = Math.cos(ang) * v; c.vy = Math.sin(ang) * v; c.sf = .1 + (sy || 0) * .5; c.ss = sx || 0; c.hitDone = false; w.ev = newEv();
}
function simulate(w, ang, pw) { fire(w, ang, pw, 0, 0); let i = 0; while (step(w, DT) && ++i < 4200); settle(w); return w.ev; }
function freeSpot(w, x, y, skip) {
  const R = w.R; if (x < R + .5 || x > TW - R - .5 || y < R + .5 || y > TH - R - .5) return false;
  for (const b of w.balls) if (b.on && b !== skip && (b.x - x) ** 2 + (b.y - y) ** 2 < (2 * R + .3) ** 2) return false;
  return true;
}
function findSpot(w, x, y, skip) { for (let r = 0; r < 80; r += 1.5) for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (freeSpot(w, px, py, skip)) return { x: px, y: py }; if (r === 0) break; } return { x, y }; }

/* ---------- 규칙 ---------- */
function remain(w, kind) { return w.balls.filter(b => b.on && b.kind === kind).length; }
function needOf(w, groups, who) { return !groups[who] ? 'any' : remain(w, groups[who]) > 0 ? groups[who] : 'eight'; }
function judgePool(w, ev, need, isBreak, openTable) {
  const pots = ev.potted.filter(id => id !== 0).map(id => w.byId[id]); const r = { foul: false, why: '', win: false, lose: false, cont: false, assign: null, respot8: false, pots };
  if (ev.scratch) { r.foul = true; r.why = '흰 공이 구멍에 빠졌어요'; }
  else if (ev.first === null) { r.foul = true; r.why = '아무 공도 못 맞혔어요'; }
  else { const f = w.byId[ev.first].kind; if (need === 'any') { if (f === 'eight' && !isBreak) { r.foul = true; r.why = '8번 공을 먼저 맞혔어요'; } } else if (f !== need) { r.foul = true; r.why = need === 'eight' ? '8번 공을 먼저 맞혀야 해요' : '내 공이 아닌 공을 먼저 맞혔어요'; } }
  if (pots.some(b => b.kind === 'eight')) { if (isBreak) r.respot8 = true; else if (need === 'eight' && !r.foul) r.win = true; else r.lose = true; }
  const non8 = pots.filter(b => b.kind !== 'eight');
  if (!r.foul && !r.win && !r.lose) {
    if (isBreak) r.cont = non8.length > 0;
    else if (openTable) { if (non8.length) { r.assign = non8[0].kind; r.cont = true; } }
    else r.cont = non8.some(b => b.kind === need);
  }
  return r;
}
function judgeCarom(w, ev, shooter) {
  const opp = shooter === 0 ? 1 : 0, r = { foul: false, point: false, why: '' };
  if (!ev.hits.length) { r.foul = true; r.why = '아무 공도 못 맞혔어요'; }
  else if (ev.hits.indexOf(opp) >= 0) { r.foul = true; r.why = '상대 공을 맞혔어요'; }
  else if (ev.hits.indexOf(2) >= 0 && ev.hits.indexOf(3) >= 0) r.point = true;
  return r;
}

/* ---------- 컴퓨터 ---------- */
function planPool(G) {
  const w = G.w, R = w.R, need = needOf(w, G.groups, 1), cue = w.byId[0];
  const targets = w.balls.filter(b => b.on && b.id !== 0 && (need === 'any' ? b.kind !== 'eight' : b.kind === need));
  const cands = [];
  const add = (cx, cy, place, pws) => {
    for (const t of targets) for (const p of w.pockets) {
      let ux = t.x - p.x, uy = t.y - p.y; const ul = Math.hypot(ux, uy); ux /= ul; uy /= ul;
      const gx = t.x + ux * 2 * R, gy = t.y + uy * 2 * R, ax = gx - cx, ay = gy - cy, d = Math.hypot(ax, ay); if (d < 1) continue;
      const cos = (-ux * ax - uy * ay) / d; if (cos < .3) continue;
      for (const pw of pws) cands.push({ ang: Math.atan2(ay, ax), pw, place, h: cos * 2 - (d + ul) / 300 });
    }
  };
  if (G.inHand) {
    for (const t of targets) for (const p of w.pockets) {
      let ux = t.x - p.x, uy = t.y - p.y; const ul = Math.hypot(ux, uy); ux /= ul; uy /= ul;
      const px = t.x + ux * (2 * R + 30), py = t.y + uy * (2 * R + 30);
      if (freeSpot(w, px, py, cue)) cands.push({ ang: Math.atan2(-uy, -ux), pw: clamp(.3 + ul / 500, .3, .6), place: { x: px, y: py }, h: 3 - ul / 300 });
    }
    if (!cands.length) { const s = findSpot(w, TW * .25, TH / 2, cue); add(s.x, s.y, s, [.45]); }
  } else add(cue.x, cue.y, null, [.32, .5, .72]);
  cands.sort((a, b) => b.h - a.h); cands.length = Math.min(cands.length, 70);
  const direct = targets.map(t => { const cx = G.inHand && cands[0] && cands[0].place ? cands[0].place.x : cue.x, cy = G.inHand && cands[0] && cands[0].place ? cands[0].place.y : cue.y; return { ang: Math.atan2(t.y - cy, t.x - cx), pw: .42, place: G.inHand && cands[0] ? cands[0].place : null, h: -9 }; });
  let best = null, bs = -1e9; const safe = [];
  for (const c of cands.concat(direct)) {
    const s = cloneWorld(w); if (c.place) { s.byId[0].x = c.place.x; s.byId[0].y = c.place.y; }
    const ev = simulate(s, c.ang, c.pw), j = judgePool(s, ev, need, false, !G.groups[1]);
    let sc = j.win ? 1000 : j.lose ? -1000 : j.foul ? -200 : j.cont ? 100 + 20 * j.pots.length : -5;
    sc -= c.pw * 4; if (!j.foul && !j.lose) safe.push(c);
    if (sc > bs) { bs = sc; best = c; }
  }
  if (!best) best = { ang: Math.random() * 6.283, pw: .5, place: null };
  if (G.dif === 0 && bs < 900 && Math.random() < .45 && safe.length) best = safe[Math.floor(Math.random() * safe.length)];
  return best;
}
function planCarom(G) {
  const w = G.w; let best = null, bs = -1e9; const goods = [];
  for (let k = 0; k < 240; k++) for (const pw of [.42, .66, .9]) {
    const ang = k / 240 * 6.283, s = cloneWorld(w), ev = simulate(s, ang, pw), j = judgeCarom(s, ev, 1);
    const sc = j.point ? 100 - pw * 10 : j.foul ? -100 : ev.hits.length ? 5 : 0;
    if (j.point) goods.push({ ang, pw });
    if (sc > bs) { bs = sc; best = { ang, pw }; }
  }
  if (goods.length) { // 조금 틀려도 성공하는 '넓은' 길을 골라요
    let top = goods[0], tw = -1;
    for (const g of goods) { const wd = goods.filter(o => o.pw === g.pw && Math.abs(o.ang - g.ang) < .06).length; if (wd > tw) { tw = wd; top = g; } }
    best = top;
  }
  return best;
}

/* ---------- 그림 도우미 ---------- */
const GLYPH = {};
function glyph(num) {
  if (GLYPH[num]) return GLYPH[num];
  const S = 40, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
  x.fillStyle = '#000'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `900 ${num > 9 ? 23 : 28}px "Arial Black",Arial,sans-serif`; x.fillText(String(num), S / 2, S / 2 + 1.5);
  const d = x.getImageData(0, 0, S, S).data, a = new Uint8Array(S * S); for (let i = 0; i < S * S; i++) a[i] = d[i * 4 + 3];
  return GLYPH[num] = a;
}
const LL = (() => { const l = Math.hypot(.38, .52, .76); return [-.38 / l, -.52 / l, .76 / l]; })();
const HH = (() => { const v = [LL[0], LL[1], LL[2] + 1], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
function paintBall(b, rr, rot) {
  const S = Math.ceil(rr * 2) + 3;
  if (!b.cv) { b.cv = document.createElement('canvas'); }
  if (b.cv.width !== S) { b.cv.width = b.cv.height = S; b.img = null; }
  const x = b.cv.getContext('2d'); if (!b.img) b.img = x.createImageData(S, S);
  const d = b.img.data, c = S / 2;
  const tv = v => rot ? [-v[1], v[0], v[2]] : v;
  const A = tv(b.a), N = tv(b.n), E = [A[1] * N[2] - A[2] * N[1], A[2] * N[0] - A[0] * N[2], A[0] * N[1] - A[1] * N[0]];
  const kind = b.kind, col = b.col, G = b.num ? glyph(b.num) : null;
  let o = 0;
  for (let py = 0; py < S; py++) for (let px = 0; px < S; px++, o += 4) {
    const u = (px + .5 - c) / rr, v = (py + .5 - c) / rr, q = u * u + v * v;
    if (q > 1.25) { d[o + 3] = 0; continue; }
    const al = clamp((1 - Math.sqrt(q)) * rr + .6, 0, 1); if (al <= 0) { d[o + 3] = 0; continue; }
    const z = q < 1 ? Math.sqrt(1 - q) : 0, k = q < 1 ? 1 : 1 / Math.sqrt(q), uu = u * k, vv = v * k;
    const da = uu * A[0] + vv * A[1] + z * A[2], dn = uu * N[0] + vv * N[1] + z * N[2], de = uu * E[0] + vv * E[1] + z * E[2];
    let r = col[0], g = col[1], bl = col[2];
    if (kind === 'cue') { if (da > .972 || da < -.972 || dn > .972 || dn < -.972 || de > .972 || de < -.972) { r = 214; g = 48; bl = 49; } }
    else if (kind === 'red' || kind === 'yel') { if (da > .975 || da < -.975 || dn > .975 || dn < -.975 || de > .975 || de < -.975) { r = (r + 255) >> 1; g = (g + 255) >> 1; bl = (bl + 255) >> 1; } }
    else {
      if (kind === 'stripe' && (da > .6 || da < -.6)) { r = 250; g = 247; bl = 238; }
      if (dn > .885 || dn < -.885) {
        r = 250; g = 247; bl = 238;
        const sg = dn > 0 ? 1 : -1, gx = Math.round(20 + da / .47 * 19), gy = Math.round(20 + de * sg / .47 * 19);
        if (gx >= 0 && gx < 40 && gy >= 0 && gy < 40) { const ga = G[gy * 40 + gx] / 255; r = r * (1 - ga) + 20 * ga; g = g * (1 - ga) + 20 * ga; bl = bl * (1 - ga) + 22 * ga; }
      }
    }
    const diff = Math.max(0, uu * LL[0] + vv * LL[1] + z * LL[2]), I = (.4 + .7 * diff) * (.74 + .26 * z);
    const sp = Math.pow(Math.max(0, uu * HH[0] + vv * HH[1] + z * HH[2]), 46) * 215;
    d[o] = Math.min(255, r * I + sp); d[o + 1] = Math.min(255, g * I + sp); d[o + 2] = Math.min(255, bl * I + sp); d[o + 3] = al * 255;
  }
  x.putImageData(b.img, 0, 0); b.dirty = false; b.cvR = rr; b.cvRot = rot;
}

const CSS = `
.pl{position:absolute;inset:0;overflow:hidden;background:#0d111a;font-family:inherit;color:#fff;touch-action:none;user-select:none;-webkit-user-select:none}
.pl [hidden]{display:none!important}
.pl canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.pl .top{position:absolute;left:0;right:0;top:0;height:60px;display:flex;align-items:center;gap:8px;padding:6px 10px;pointer-events:none}
.pl .who{flex:1;min-width:0;overflow:hidden;display:flex;flex-direction:column;gap:3px;padding:6px 10px;border-radius:14px;background:rgba(255,255,255,.08);border:2px solid transparent;transition:border-color .2s,background .2s}
.pl .who.on{border-color:#FFD447;background:rgba(255,212,71,.16)}
.pl .who b{font-weight:400;font-size:15px;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pl .who.r{align-items:flex-end;text-align:right}
.pl .pips{display:flex;gap:3px;height:12px;align-items:center}
.pl .pips i{width:11px;height:11px;border-radius:50%;box-shadow:inset -1px -2px 2px rgba(0,0,0,.35)}
.pl .pips i.x{opacity:.18}
.pl .pips em{font-style:normal;font-size:12px;opacity:.75;white-space:nowrap}
.pl .mid{width:92px;text-align:center;flex:none}
.pl .mid b{display:block;font-weight:400;font-size:22px;line-height:1;letter-spacing:1px}
.pl .mid small{display:block;font-size:12px;opacity:.8;margin-top:3px;white-space:nowrap}
.pl .mid.low b{color:#ff8a7a}
.pl .xbtn{pointer-events:auto;width:44px;height:44px;flex:none;border:0;border-radius:12px;background:rgba(255,255,255,.12);color:#fff;font:inherit;font-size:20px;cursor:pointer}
.pl .toast{position:absolute;left:50%;top:74px;transform:translateX(-50%);max-width:88%;padding:9px 16px;border-radius:99px;background:rgba(12,16,26,.86);border:1.5px solid rgba(255,255,255,.22);font-size:16px;text-align:center;pointer-events:none;opacity:0;transition:opacity .25s;white-space:nowrap}
.pl .toast.on{opacity:1}.pl .toast.bad{border-color:#ff7b6b;color:#ffd2cc}.pl .toast.good{border-color:#FFD447;color:#fff3c4}
.pl .ctl{position:absolute;left:0;right:0;bottom:0;height:88px;display:flex;align-items:center;gap:8px;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px));background:linear-gradient(180deg,rgba(13,17,26,0),rgba(13,17,26,.92) 30%)}
.pl .ctl.off{opacity:.35;pointer-events:none}
.pl .cb{width:52px;height:52px;flex:none;border:0;border-radius:14px;background:rgba(255,255,255,.13);color:#fff;font:inherit;font-size:22px;cursor:pointer;display:grid;place-items:center}
.pl .cb:active{background:rgba(255,255,255,.26)}
.pl .spin{position:relative;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#d9d5c8);box-shadow:inset -3px -4px 6px rgba(0,0,0,.25)}
.pl .spin i{position:absolute;width:12px;height:12px;margin:-6px;border-radius:50%;background:#d6302f;left:50%;top:50%}
.pl .pw{position:relative;flex:1;height:52px;border-radius:14px;background:rgba(255,255,255,.1);overflow:hidden;cursor:pointer;touch-action:none}
.pl .pw u{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,#3ad29f,#FFD447 60%,#ff5a4d);text-decoration:none}
.pl .pw span{position:absolute;inset:0;display:grid;place-items:center;font-size:15px;pointer-events:none;text-shadow:0 1px 3px rgba(0,0,0,.6)}
.pl .pad{position:absolute;left:10px;bottom:96px;padding:12px;border-radius:18px;background:rgba(18,23,36,.96);border:1.5px solid rgba(255,255,255,.2);text-align:center}
.pl .pad .big{position:relative;width:150px;height:150px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#d6d1c2);box-shadow:inset -8px -10px 16px rgba(0,0,0,.25);touch-action:none;cursor:pointer}
.pl .pad .big i{position:absolute;width:26px;height:26px;margin:-13px;border-radius:50%;background:#d6302f;box-shadow:0 1px 3px rgba(0,0,0,.4);pointer-events:none}
.pl .pad p{font-size:13px;margin:8px 0 6px;opacity:.85;line-height:1.35}
.pl .pad button{min-height:44px;padding:0 16px;border:0;border-radius:12px;background:#FFD447;color:#2a2208;font:inherit;font-size:15px;cursor:pointer}
.pl .menu{position:absolute;inset:0;display:grid;place-items:center;padding:14px;background:rgba(8,11,18,.72);overflow:auto}
.pl .card{width:min(100%,400px);background:#fffaf0;color:#2a1d12;border-radius:22px;padding:18px 16px;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.5)}
.pl .card h3{font-weight:400;font-size:28px;margin:0 0 4px}
.pl .card p{font-size:15px;line-height:1.45;margin:6px 0;color:#5b4632}
.pl .modes{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0 8px}
.pl .mode{border:3px solid #e8dcc6;border-radius:16px;background:#fff;padding:10px 6px;font:inherit;color:inherit;cursor:pointer}
.pl .mode.on{border-color:#1f8a5b;background:#ecfaf2}
.pl .mode[data-m=carom].on{border-color:#2a6fb5;background:#eaf3fc}
.pl .mode svg{width:100%;height:64px;display:block}
.pl .mode b{display:block;font-weight:400;font-size:19px;margin-top:4px}.pl .mode small{font-size:13px;color:#7a654e}
.pl .difs{display:flex;gap:6px;margin:8px 0 12px}
.pl .dif{flex:1;min-height:44px;border:2px solid #e8dcc6;border-radius:12px;background:#fff;font:inherit;font-size:16px;color:inherit;cursor:pointer}
.pl .dif.on{background:#2a1d12;color:#fff;border-color:#2a1d12}
.pl .go{width:100%;min-height:54px;border:0;border-radius:16px;background:#1f8a5b;color:#fff;font:inherit;font-size:21px;cursor:pointer;box-shadow:0 4px 0 #14613f}
.pl .go.sub{background:#efe5d2;color:#2a1d12;box-shadow:0 4px 0 #d8c9ac;font-size:17px;min-height:46px;margin-top:9px}
.pl .rows{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:10px 0}
.pl .rows div{background:#fff;border-radius:12px;padding:8px 4px;font-size:13px;color:#7a654e}.pl .rows b{display:block;font-weight:400;font-size:21px;color:#2a1d12}
.pl .how{text-align:left;background:#fff;border-radius:12px;padding:8px 12px;font-size:14px;line-height:1.5;color:#5b4632;margin:8px 0}
@media (prefers-reduced-motion:reduce){.pl .toast{transition:none}}
`;
const pipCss = b => b.kind === 'stripe' ? `background:linear-gradient(180deg,#f7f4ea 24%,${hex(b.col)} 24% 76%,#f7f4ea 76%)` : `background:${hex(b.col)}`;
const ART = {
  pool: `<svg viewBox="0 0 160 64" aria-hidden="true"><rect x="4" y="4" width="152" height="56" rx="9" fill="#6b3f1f"/><rect x="11" y="11" width="138" height="42" rx="4" fill="#1f8a5b"/><g fill="#0b0b0b"><circle cx="12" cy="12" r="4.5"/><circle cx="148" cy="12" r="4.5"/><circle cx="12" cy="52" r="4.5"/><circle cx="148" cy="52" r="4.5"/><circle cx="80" cy="10" r="4"/><circle cx="80" cy="54" r="4"/></g><circle cx="42" cy="32" r="5" fill="#fff"/><circle cx="100" cy="32" r="5" fill="#f2b705"/><circle cx="110" cy="26" r="5" fill="#d9342b"/><circle cx="110" cy="38" r="5" fill="#1e56c8"/><circle cx="120" cy="32" r="5" fill="#18181b"/></svg>`,
  carom: `<svg viewBox="0 0 160 64" aria-hidden="true"><rect x="4" y="4" width="152" height="56" rx="9" fill="#6b3f1f"/><rect x="11" y="11" width="138" height="42" rx="4" fill="#2a6fb5"/><circle cx="40" cy="40" r="5.5" fill="#fff"/><circle cx="122" cy="32" r="5.5" fill="#f4c430"/><circle cx="62" cy="24" r="5.5" fill="#d6302c"/><circle cx="100" cy="36" r="5.5" fill="#d6302c"/></svg>`
};

function mount(el, api) {
  if (!document.getElementById('pl-css')) { const s = document.createElement('style'); s.id = 'pl-css'; s.textContent = CSS; document.head.appendChild(s); }
  el.innerHTML = `<div class="pl"><canvas></canvas>
    <div class="top" data-k="top" hidden><div class="who" data-k="me"><b data-k="meN"></b><span class="pips" data-k="meP"></span></div><div class="mid" data-k="mid"><b data-k="midB"></b><small data-k="midS"></small></div><div class="who r" data-k="op"><b>컴퓨터</b><span class="pips" data-k="opP"></span></div><button class="xbtn" data-a="quit" aria-label="그만하기">✕</button></div>
    <div class="toast" data-k="toast" role="status"></div>
    <div class="pad" data-k="pad" hidden><div class="big" data-k="padBig"><i data-k="padDot"></i></div><p>빨간 점이 공을 치는 자리예요.<br>위: 밀어치기 · 아래: 끌어치기</p><button data-a="padOk">가운데로</button> <button data-a="padClose">닫기</button></div>
    <div class="ctl off" data-k="ctl" hidden><button class="cb" data-a="l" aria-label="왼쪽으로 조금">◀</button><button class="cb" data-a="r" aria-label="오른쪽으로 조금">▶</button><button class="cb spin" data-a="spin" aria-label="공 치는 자리 고르기"><i data-k="spinDot"></i></button><div class="pw" data-k="pw" role="slider" aria-label="치는 힘" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><u data-k="pwFill"></u><span data-k="pwTxt">오른쪽으로 밀었다 놓으면 쳐요</span></div></div>
    <div class="menu" data-k="menu"><div class="card" data-k="card"></div></div></div>`;
  const root = el.firstElementChild, q = s => root.querySelector(s), K = k => q(`[data-k="${k}"]`);
  const cv = q('canvas'), ctx = cv.getContext('2d'), sfx = api.sfx;
  const data = () => api.data('pool');
  let W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1), tbl = null;
  let rot = false, sc = 1, tx = 0, ty = 0; // 화면 배치 (css px)
  let G = null, state = 'menu', paused = false, raf = 0, last = 0, dead = false;
  let pick = { mode: (data().mode === 'carom' ? 'carom' : 'pool'), dif: Number.isInteger(data().dif) ? data().dif : 0 };
  let aim = 0, power = 0, spinX = 0, spinY = 0, placing = false, toastT = 0, fx = [], botT = [];

  /* ---------- 소리 ---------- */
  let ac = null, master = null, sndN = 0;
  function audio() { if (master) return; try { ac = sfx.ctx(); if (!ac) return; master = ac.createGain(); master.gain.value = sfx.on ? 1 : 0; master.connect(ac.destination); } catch (e) { ac = null; } }
  function blip(type, f0, f1, dur, vol) { if (!master) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02); }
  function hiss(dur, vol, type, freq) { if (!master) return; const n = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = type; f.frequency.value = freq; g.gain.value = vol; s.buffer = b; s.connect(f); f.connect(g); g.connect(master); s.start(); }
  function playSnd(list) {
    for (const [t, s] of list) {
      if (sndN > 4) break; sndN++;
      if (t === 'b') { const v = clamp(s / 260, .04, 1); blip('sine', 2300, 1100, .035, .22 * v); hiss(.03, .5 * v, 'highpass', 2600); }
      else if (t === 'c') { const v = clamp(s / 300, .05, 1); blip('sine', 190, 90, .07, .3 * v); hiss(.06, .25 * v, 'lowpass', 500); }
      else if (t === 'p') { blip('sine', 240, 60, .22, .4); hiss(.16, .3, 'lowpass', 900); setTimeout(() => blip('sine', 150, 70, .1, .2), 110); }
      else if (t === 'q') { blip('triangle', 620, 210, .06, .3 * s + .08); hiss(.035, .3 * s + .1, 'bandpass', 1800); }
    }
  }

  /* ---------- 화면 배치 ---------- */
  const P = (x, y) => rot ? [tx + (TH - y) * sc, ty + x * sc] : [tx + x * sc, ty + y * sc];
  const toWorld = (X, Y) => rot ? [(Y - ty) / sc, TH - (X - tx) / sc] : [(X - tx) / sc, (Y - ty) / sc];
  function size() {
    const r = root.getBoundingClientRect(); W = r.width; H = r.height; if (!W || !H) return;
    cv.width = Math.ceil(W * dpr); cv.height = Math.ceil(H * dpr);
    const topH = 64, botH = 92, aw = W - 12, ah = H - topH - botH - 8;
    rot = ah > aw; const ow = TW + 2 * RW, oh = TH + 2 * RW;
    sc = rot ? Math.min(aw / oh, ah / ow) : Math.min(aw / ow, ah / oh);
    const pw = (rot ? TH : TW) * sc, ph = (rot ? TW : TH) * sc;
    tx = (W - pw) / 2; ty = topH + (ah - ph) / 2 + 4;
    paintTable(); if (G) G.w.balls.forEach(b => b.dirty = true);
  }
  function worldTf(c) { const s = sc * dpr; if (rot) c.setTransform(0, s, -s, 0, (tx + TH * sc) * dpr, ty * dpr); else c.setTransform(s, 0, 0, s, tx * dpr, ty * dpr); }
  function paintTable() {
    tbl = document.createElement('canvas'); tbl.width = cv.width; tbl.height = cv.height; const c = tbl.getContext('2d');
    const carom = (G ? !G.w.pool : pick.mode === 'carom');
    let g = c.createRadialGradient(tbl.width / 2, tbl.height * .45, 20, tbl.width / 2, tbl.height * .45, Math.max(tbl.width, tbl.height) * .75);
    g.addColorStop(0, '#2a3247'); g.addColorStop(1, '#0b0e16'); c.fillStyle = g; c.fillRect(0, 0, tbl.width, tbl.height);
    worldTf(c);
    const rr = (x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
    c.save(); c.shadowColor = 'rgba(0,0,0,.65)'; c.shadowBlur = 26 * dpr; c.shadowOffsetY = 8 * dpr; rr(-RW, -RW, TW + 2 * RW, TH + 2 * RW, 9); c.fillStyle = '#3c2210'; c.fill(); c.restore();
    g = c.createLinearGradient(0, -RW, 0, TH + RW); g.addColorStop(0, '#8a5630'); g.addColorStop(.5, '#6d3f1f'); g.addColorStop(1, '#54300f'); rr(-RW, -RW, TW + 2 * RW, TH + 2 * RW, 9); c.fillStyle = g; c.fill();
    c.save(); rr(-RW, -RW, TW + 2 * RW, TH + 2 * RW, 9); c.clip(); let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    c.lineWidth = .35; for (let i = 0; i < 70; i++) { const y = -RW + rnd() * (TH + 2 * RW); c.strokeStyle = `rgba(${rnd() < .5 ? '40,20,5' : '255,210,150'},${.05 + rnd() * .09})`; c.beginPath(); c.moveTo(-RW, y); c.bezierCurveTo(TW * .3, y + rnd() * 3 - 1.5, TW * .7, y + rnd() * 3 - 1.5, TW + RW, y + rnd() * 2 - 1); c.stroke(); }
    c.restore();
    c.strokeStyle = 'rgba(255,225,180,.28)'; c.lineWidth = .7; rr(-RW + 1, -RW + 1, TW + 2 * RW - 2, TH + 2 * RW - 2, 8); c.stroke();
    const felt = carom ? ['#3b83cc', '#2468ad', '#174a82'] : ['#2aa06c', '#1c8257', '#11573a'];
    c.fillStyle = felt[2]; rr(-CU, -CU, TW + 2 * CU, TH + 2 * CU, 2.2); c.fill();
    g = c.createRadialGradient(TW / 2, TH / 2, 10, TW / 2, TH / 2, TW * .62); g.addColorStop(0, felt[0]); g.addColorStop(1, felt[1]); c.fillStyle = g; c.fillRect(0, 0, TW, TH);
    c.save(); c.beginPath(); c.rect(0, 0, TW, TH); c.clip();
    for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '0,0,0'},${.02 + rnd() * .035})`; c.fillRect(rnd() * TW, rnd() * TH, .5, .5); }
    g = c.createLinearGradient(0, 0, 0, 5); g.addColorStop(0, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, TW, 5);
    g = c.createLinearGradient(0, 0, 4, 0); g.addColorStop(0, 'rgba(0,0,0,.26)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 4, TH);
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = .45; c.strokeRect(0, 0, TW, TH);
    c.fillStyle = 'rgba(255,255,255,.3)'; for (const [x, y] of carom ? [[TW * .25, TH / 2], [TW / 2, TH / 2], [TW * .75, TH / 2]] : [[TW * .25, TH / 2], [TW * .72, TH / 2]]) { c.beginPath(); c.arc(x, y, .9, 0, 7); c.fill(); }
    if (!carom) { c.strokeStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(TW * .25, 0); c.lineTo(TW * .25, TH); c.stroke(); }
    c.fillStyle = '#f6ead2'; const dm = (x, y) => { c.beginPath(); c.moveTo(x, y - 1.5); c.lineTo(x + 1.1, y); c.lineTo(x, y + 1.5); c.lineTo(x - 1.1, y); c.fill(); };
    for (let i = 1; i < 8; i++) { if (!carom && i === 4) continue; dm(TW * i / 8, -RW * .56); dm(TW * i / 8, TH + RW * .56); }
    for (let i = 1; i < 4; i++) { dm(-RW * .56, TH * i / 4); dm(TW + RW * .56, TH * i / 4); }
    if (!carom) for (const p of mkWorld('pool').pockets) {
      const side = p.x > 10 && p.x < TW - 10, r = side ? 6 : 7;
      c.fillStyle = '#2b1a0c'; c.beginPath(); c.arc(p.x + (side ? 0 : Math.sign(p.x - TW / 2) * 1.4), p.y + Math.sign(p.y - TH / 2) * (side ? 2.2 : 1.4), r + 2.6, 0, 7); c.fill();
      g = c.createRadialGradient(p.x, p.y, 1, p.x, p.y, r); g.addColorStop(0, '#000'); g.addColorStop(.8, '#0a0a0a'); g.addColorStop(1, '#262626'); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fill();
    }
  }

  /* ---------- 게임 흐름 ---------- */
  function toast(t, cls, ms) { const e = K('toast'); e.textContent = t; e.className = 'toast on ' + (cls || ''); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms || 1900); }
  function later(fn, ms) { const id = setTimeout(() => { botT = botT.filter(x => x !== id); if (!dead) fn(); }, ms); botT.push(id); }
  function menu() {
    state = 'menu'; G = null; K('top').hidden = true; K('ctl').hidden = true; K('pad').hidden = true; K('menu').hidden = false; paintTable();
    const d = data();
    K('card').innerHTML = `<h3>최씨네 당구장</h3><p>어떤 당구를 칠까요?</p>
      <div class="modes"><button class="mode${pick.mode === 'pool' ? ' on' : ''}" data-m="pool" aria-pressed="${pick.mode === 'pool'}">${ART.pool}<b>포켓볼</b><small>공을 구멍에 쏙!</small></button><button class="mode${pick.mode === 'carom' ? ' on' : ''}" data-m="carom" aria-pressed="${pick.mode === 'carom'}">${ART.carom}<b>4구</b><small>빨간 공 두 개 맞히기 · 5분</small></button></div>
      <div class="how">${pick.mode === 'pool' ? '내 공(색깔 공 또는 줄무늬 공)을 모두 넣고, 마지막에 <b>검은 8번 공</b>을 넣으면 이겨요. 8번 공을 먼저 넣으면 져요.' : '흰 공으로 <b>빨간 공 두 개</b>를 모두 맞히면 1점! 노란 공(상대 공)을 맞히면 1점을 잃어요. 5분 동안 점수가 높은 쪽이 이겨요.'}</div>
      <div class="difs" role="group" aria-label="컴퓨터 실력">${DIFS.map((x, i) => `<button class="dif${pick.dif === i ? ' on' : ''}" data-d="${i}" aria-pressed="${pick.dif === i}">${x.n}</button>`).join('')}</div>
      <button class="go" data-a="start">시작하기</button>
      <div class="rows"><div><b>${d.pw || 0}승 ${d.pl || 0}패</b>포켓볼</div><div><b>${d.cw || 0}승 ${d.cl || 0}패</b>4구 · 최고 ${d.cbest || 0}점</div></div>`;
  }
  function start() {
    if (api.round && !api.round('한 판')) return;
    audio(); api.save('pool', { mode: pick.mode, dif: pick.dif });
    const w = mkWorld(pick.mode);
    G = { mode: pick.mode, dif: pick.dif, w, turn: 0, groups: [null, null], inHand: false, breakShot: pick.mode === 'pool', score: [0, 0], time: CARO_TIME, shots: 0, potted: [0, 0], timeUp: false, need: 'any', run: 0, bestRun: 0 };
    aim = 0; power = 0; spinX = spinY = 0; drawSpin(); fx = [];
    K('menu').hidden = true; K('top').hidden = false; K('ctl').hidden = false; K('meN').textContent = (api.player() && api.player().name) || '나';
    paintTable(); hud(); beginTurn(true);
  }
  function hud() {
    if (!G) return; const w = G.w;
    K('me').classList.toggle('on', G.turn === 0 && state !== 'over'); K('op').classList.toggle('on', G.turn === 1 && state !== 'over');
    if (G.mode === 'pool') {
      const pips = who => { const g = G.groups[who]; if (!g) return '<em>공 미정</em>'; const bs = w.balls.filter(b => b.kind === g).sort((a, b) => a.num - b.num); return bs.map(b => `<i class="${b.on ? '' : 'x'}" style="${pipCss(b)}"></i>`).join('') + (bs.every(b => !b.on) ? '<i style="background:#18181b;outline:1.5px solid #FFD447"></i>' : ''); };
      K('meP').innerHTML = pips(0); K('opP').innerHTML = pips(1);
      K('midB').textContent = G.turn === 0 ? '내 차례' : '컴퓨터'; K('midS').textContent = G.groups[0] ? (G.groups[0] === 'solid' ? '나: 색깔 공' : '나: 줄무늬 공') : '포켓볼'; K('mid').classList.remove('low');
    } else {
      K('meP').innerHTML = `<em>흰 공 · <b style="font-size:16px">${G.score[0]}</b>점</em>`; K('opP').innerHTML = `<em>노란 공 · <b style="font-size:16px">${G.score[1]}</b>점</em>`;
      const t = Math.max(0, Math.ceil(G.time)); K('midB').textContent = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); K('midS').textContent = G.turn === 0 ? '내 차례' : '컴퓨터 차례'; K('mid').classList.toggle('low', t <= 30);
    }
  }
  function beginTurn(first) {
    const w = G.w; w.cueId = G.mode === 'carom' ? G.turn : 0; K('pad').hidden = true;
    if (G.mode === 'pool') G.need = needOf(w, G.groups, G.turn);
    hud();
    if (G.turn === 0) {
      state = 'aim'; K('ctl').classList.remove('off'); power = 0; drawPower();
      const cue = w.byId[w.cueId]; // 가장 가까운 맞힐 공 쪽으로 미리 겨눠 줘요
      const ts = w.balls.filter(b => b.on && b !== cue && (G.mode === 'carom' ? b.kind === 'red' : G.need === 'any' ? b.kind !== 'eight' : b.kind === G.need));
      if (ts.length) { ts.sort((a, b) => Math.hypot(a.x - cue.x, a.y - cue.y) - Math.hypot(b.x - cue.x, b.y - cue.y)); aim = Math.atan2(ts[0].y - cue.y, ts[0].x - cue.x); }
      if (first) toast(G.mode === 'pool' ? '판을 손가락으로 끌어 방향을 정해요' : '빨간 공 두 개를 모두 맞혀요', '', 2600);
      else if (G.inHand) toast('흰 공을 끌어서 원하는 곳에 놓을 수 있어요', 'good', 2800);
    } else {
      state = 'bot'; K('ctl').classList.add('off'); spinX = spinY = 0; drawSpin();
      later(() => {
        if (!G || state !== 'bot') return;
        const plan = G.mode === 'pool' ? planPool(G) : planCarom(G), cue = w.byId[w.cueId];
        if (plan.place) { cue.x = plan.place.x; cue.y = plan.place.y; cue.dirty = true; }
        G.inHand = false;
        const err = gauss() * DIFS[G.dif].sig * Math.PI / 180 * (G.mode === 'carom' ? .55 : 1), target = plan.ang + err, from = aim, t0 = performance.now();
        let d = ((target - from + Math.PI) % 6.283 + 6.283) % 6.283 - Math.PI;
        G.botAnim = { from, d, t0, pw: plan.pw, target };
      }, 650);
    }
  }
  function shoot(ang, pw, sx, sy) {
    if (!G) return; const w = G.w;
    fire(w, ang, pw, sx, sy); G.shots++; G.inHand = false; placing = false; state = 'roll'; K('ctl').classList.add('off'); K('pad').hidden = true;
    G.strike = performance.now(); sndN = 0; playSnd([['q', pw]]);
    const cue = w.byId[w.cueId], p = P(cue.x, cue.y); for (let i = 0; i < 6; i++) fx.push({ x: p[0], y: p[1], vx: (Math.random() - .5) * 60, vy: (Math.random() - .5) * 60, t: 0, life: .35, c: '160,200,255', r: 2 });
  }
  function respot(b, x, y) { const s = findSpot(G.w, x, y, b); b.x = s.x; b.y = s.y; b.vx = b.vy = 0; b.on = true; b.pot = null; b.dirty = true; }
  function afterShot() {
    const w = G.w, ev = w.ev, who = G.turn; settle(w);
    if (G.mode === 'pool') {
      const j = judgePool(w, ev, G.need, G.breakShot, !G.groups[who]);
      if (ev.scratch) respot(w.byId[0], TW * .25, TH / 2);
      if (j.respot8) respot(w.byId[8], TW * .72, TH / 2);
      G.breakShot = false;
      if (j.assign) { G.groups[who] = j.assign; G.groups[1 - who] = j.assign === 'solid' ? 'stripe' : 'solid'; }
      if (j.win || j.lose) { hud(); return finish(j.win ? who : 1 - who, j.lose ? (who === 0 ? '8번 공을 너무 일찍 넣었어요.' : '컴퓨터가 8번 공을 잘못 넣었어요!') : ''); }
      if (j.foul) { G.turn = 1 - who; G.inHand = true; toast('파울! ' + j.why, 'bad', 2400); sfx.tone([300, 220], .12, 'sawtooth', .07); }
      else if (j.cont) { toast(who === 0 ? (j.assign ? `나는 ${j.assign === 'solid' ? '색깔 공' : '줄무늬 공'}! 한 번 더` : '나이스 샷! 한 번 더') : '컴퓨터가 넣었어요', who === 0 ? 'good' : ''); if (who === 0) sfx.tone([659, 784, 988], .08, 'triangle', .1); }
      else G.turn = 1 - who;
    } else {
      const j = judgeCarom(w, ev, who);
      if (j.point) { G.score[who]++; G.run++; if (who === 0) G.bestRun = Math.max(G.bestRun, G.run); toast(who === 0 ? `성공! +1점${G.run > 1 ? ' · ' + G.run + '번 연속' : ''}` : '컴퓨터 +1점', who === 0 ? 'good' : ''); if (who === 0) sfx.tone([659, 784, 988], .08, 'triangle', .1); }
      else { if (j.foul) { G.score[who] = Math.max(0, G.score[who] - 1); toast('파울! ' + j.why + (who === 0 ? ' (-1점)' : ''), 'bad', 2200); sfx.tone([300, 220], .12, 'sawtooth', .07); } G.turn = 1 - who; G.run = 0; }
      if (G.timeUp) { hud(); return finish(G.score[0] === G.score[1] ? -1 : G.score[0] > G.score[1] ? 0 : 1, '5분이 다 됐어요.'); }
    }
    beginTurn(false);
  }
  function finish(winner, note) {
    state = 'over'; K('ctl').classList.add('off'); K('pad').hidden = true; hud();
    const d = data(), win = winner === 0, draw = winner === -1, m = G.dif + 1; let score, rows;
    if (G.mode === 'pool') {
      const mine = G.groups[0] ? 7 - remain(G.w, G.groups[0]) : 0, theirs = G.groups[1] ? remain(G.w, G.groups[1]) : 7;
      score = win ? 1000 * m + theirs * 100 : mine * 50;
      api.save('pool', win ? { pw: (d.pw || 0) + 1 } : { pl: (d.pl || 0) + 1 });
      rows = `<div><b>${mine}개</b>내가 넣은 공</div><div><b>${G.shots}번</b>친 횟수</div>`;
    } else {
      score = G.score[0] * 100 * m + (win ? 500 * m : 0);
      api.save('pool', Object.assign({ cbest: Math.max(d.cbest || 0, G.score[0]) }, win ? { cw: (d.cw || 0) + 1 } : draw ? {} : { cl: (d.cl || 0) + 1 }));
      rows = `<div><b>${G.score[0]} : ${G.score[1]}</b>나 : 컴퓨터</div><div><b>${G.bestRun}번</b>가장 긴 연속 성공</div>`;
    }
    const best = api.result('pool', score);
    if (win) sfx.tone([523, 659, 784, 1047], .12, 'triangle', .12); else sfx.tone([392, 330, 262], .16, 'sine', .1);
    later(() => {
      K('menu').hidden = false;
      K('card').innerHTML = `<h3>${draw ? '비겼어요' : win ? '이겼어요!' : '아쉬워요'}</h3><p>${note || (win ? '멋진 솜씨예요.' : '컴퓨터가 이겼어요. 다시 도전해요.')}</p>
        <div class="rows">${rows}<div><b>${score.toLocaleString('ko-KR')}</b>이번 점수</div><div><b>${best.toLocaleString('ko-KR')}</b>최고 점수</div></div>
        <button class="go" data-a="retry">다시 하기</button><button class="go sub" data-a="menu">다른 당구 고르기</button><button class="go sub" data-a="exit">그만하기</button>`;
    }, win || draw ? 900 : 700);
  }

  /* ---------- 조작 ---------- */
  function drawPower() { K('pwFill').style.width = Math.round(power * 100) + '%'; K('pw').setAttribute('aria-valuenow', Math.round(power * 100)); K('pwTxt').textContent = power > .04 ? `힘 ${Math.round(power * 100)} · 놓으면 쳐요` : '오른쪽으로 밀었다 놓으면 쳐요'; }
  function drawSpin() { const s = `left:${50 + spinX * 32}%;top:${50 - spinY * 32}%`; K('spinDot').style.cssText = s; K('padDot').style.cssText = s; }
  const myTurn = () => G && state === 'aim' && !paused;
  let pwDrag = false;
  const pwSet = e => { const r = K('pw').getBoundingClientRect(); power = clamp((e.clientX - r.left - 10) / (r.width - 20), 0, 1); drawPower(); };
  K('pw').addEventListener('pointerdown', e => { if (!myTurn()) return; e.preventDefault(); audio(); pwDrag = true; K('pw').setPointerCapture(e.pointerId); pwSet(e); });
  K('pw').addEventListener('pointermove', e => { if (pwDrag) pwSet(e); });
  const pwEnd = e => { if (!pwDrag) return; pwDrag = false; if (e.type === 'pointerup' && myTurn() && power > .05) shoot(aim, power, spinX, spinY); power = 0; drawPower(); };
  K('pw').addEventListener('pointerup', pwEnd); K('pw').addEventListener('pointercancel', pwEnd);
  let drag = false;
  const cvPt = e => { const r = cv.getBoundingClientRect(); return toWorld(e.clientX - r.left, e.clientY - r.top); };
  cv.addEventListener('pointerdown', e => {
    if (!myTurn()) return; e.preventDefault(); audio(); K('pad').hidden = true;
    const [x, y] = cvPt(e), cue = G.w.byId[G.w.cueId];
    placing = G.inHand && Math.hypot(x - cue.x, y - cue.y) < Math.max(G.w.R * 2.6, 22 / sc);
    drag = true; cv.setPointerCapture(e.pointerId); moveAim(x, y);
  });
  function moveAim(x, y) {
    const w = G.w, cue = w.byId[w.cueId];
    if (placing) { const nx = clamp(x, w.R + .6, TW - w.R - .6), ny = clamp(y, w.R + .6, TH - w.R - .6); if (freeSpot(w, nx, ny, cue)) { cue.x = nx; cue.y = ny; } return; }
    if (Math.hypot(x - cue.x, y - cue.y) > w.R * .8) aim = Math.atan2(y - cue.y, x - cue.x);
  }
  cv.addEventListener('pointermove', e => { if (drag && myTurn()) { const [x, y] = cvPt(e); moveAim(x, y); } });
  const cvEnd = () => { drag = false; placing = false; };
  cv.addEventListener('pointerup', cvEnd); cv.addEventListener('pointercancel', cvEnd);
  let padDrag = false;
  const padSet = e => { const r = K('padBig').getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = -((e.clientY - r.top) / r.height * 2 - 1); const l = Math.hypot(x, y); if (l > .78) { x *= .78 / l; y *= .78 / l; } spinX = x / .78; spinY = y / .78; drawSpin(); };
  K('padBig').addEventListener('pointerdown', e => { e.preventDefault(); padDrag = true; K('padBig').setPointerCapture(e.pointerId); padSet(e); });
  K('padBig').addEventListener('pointermove', e => { if (padDrag) padSet(e); });
  K('padBig').addEventListener('pointerup', () => padDrag = false); K('padBig').addEventListener('pointercancel', () => padDrag = false);
  let nudgeT = 0;
  const nudge = d => { if (myTurn()) aim += d * .0045; };
  root.addEventListener('pointerdown', e => { const b = e.target.closest('[data-a=l],[data-a=r]'); if (!b) return; const d = b.dataset.a === 'l' ? -1 : 1; nudge(d); clearInterval(nudgeT); let n = 0; nudgeT = setInterval(() => nudge(d * (++n > 8 ? 3 : 1)), 60); });
  const nudgeEnd = () => clearInterval(nudgeT);
  root.addEventListener('pointerup', nudgeEnd); root.addEventListener('pointercancel', nudgeEnd); root.addEventListener('pointerleave', nudgeEnd);
  root.addEventListener('click', e => {
    const m = e.target.closest('.mode'); if (m) { pick.mode = m.dataset.m; menu(); return; }
    const df = e.target.closest('.dif'); if (df) { pick.dif = +df.dataset.d; menu(); return; }
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
    if (a === 'start' || a === 'retry') start();
    else if (a === 'menu') menu();
    else if (a === 'exit') api.exit();
    else if (a === 'spin') { if (myTurn()) K('pad').hidden = !K('pad').hidden; }
    else if (a === 'padOk') { spinX = spinY = 0; drawSpin(); }
    else if (a === 'padClose') K('pad').hidden = true;
    else if (a === 'resume') { paused = false; K('menu').hidden = true; last = 0; }
    else if (a === 'quit') { if (state === 'over' || state === 'menu') return; paused = true; api.modal('그만할까요?', '지금 치던 판은 기록되지 않아요.', [{ label: '계속 칠래요', primary: true, onClick: () => { paused = false; last = 0; } }, { label: '그만하기', onClick: () => { paused = false; botT.forEach(clearTimeout); botT = []; menu(); } }]); }
  });
  let kbCharge = 0;
  function key(e) {
    if (!myTurn() || e.repeat && e.key === ' ') { if (e.key === ' ') e.preventDefault(); return; }
    if (e.key === 'ArrowLeft') { aim -= e.shiftKey ? .03 : .006; e.preventDefault(); }
    else if (e.key === 'ArrowRight') { aim += e.shiftKey ? .03 : .006; e.preventDefault(); }
    else if (e.key === ' ') { e.preventDefault(); audio(); kbCharge = performance.now(); }
  }
  function keyUp(e) { if (e.key === ' ' && kbCharge) { const p = power; kbCharge = 0; power = 0; drawPower(); if (myTurn() && p > .05) shoot(aim, p, spinX, spinY); } }
  window.addEventListener('keydown', key); window.addEventListener('keyup', keyUp);

  /* ---------- 그리기 ---------- */
  function guide() {
    const w = G.w, R = w.R, cue = w.byId[w.cueId], dx = Math.cos(aim), dy = Math.sin(aim);
    let best = 1e9, hit = null;
    for (const b of w.balls) { if (!b.on || b === cue) continue; const ox = b.x - cue.x, oy = b.y - cue.y, pr = ox * dx + oy * dy; if (pr <= 0) continue; const pp = ox * ox + oy * oy - pr * pr; if (pp < 4 * R * R) { const t = pr - Math.sqrt(4 * R * R - pp); if (t < best) { best = t; hit = b; } } }
    let wt = 1e9, wn = null;
    if (dx > 0) { const t = (TW - R - cue.x) / dx; if (t < wt) { wt = t; wn = [-1, 0]; } } else if (dx < 0) { const t = (R - cue.x) / dx; if (t < wt) { wt = t; wn = [1, 0]; } }
    if (dy > 0) { const t = (TH - R - cue.y) / dy; if (t < wt) { wt = t; wn = [0, -1]; } } else if (dy < 0) { const t = (R - cue.y) / dy; if (t < wt) { wt = t; wn = [0, 1]; } }
    const L = DIFS[G.dif].guide, s = dpr, t = Math.min(best, wt), gx = cue.x + dx * t, gy = cue.y + dy * t;
    const a = P(cue.x + dx * (R + 1), cue.y + dy * (R + 1)), g = P(gx, gy);
    ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.6 * s; ctx.setLineDash([5 * s, 6 * s]);
    ctx.beginPath(); ctx.moveTo(a[0] * s, a[1] * s); ctx.lineTo(g[0] * s, g[1] * s); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(g[0] * s, g[1] * s, R * sc * s, 0, 7); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.4 * s; ctx.stroke();
    const seg = (x0, y0, x1, y1, col, lw) => { const p0 = P(x0, y0), p1 = P(x1, y1); ctx.strokeStyle = col; ctx.lineWidth = lw * s; ctx.beginPath(); ctx.moveTo(p0[0] * s, p0[1] * s); ctx.lineTo(p1[0] * s, p1[1] * s); ctx.stroke(); };
    if (hit && best <= wt) {
      let nx = hit.x - gx, ny = hit.y - gy; const nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;
      const bad = G.mode === 'pool' ? (G.need === 'any' ? hit.kind === 'eight' && !G.breakShot : hit.kind !== G.need) : hit.kind === 'yel';
      seg(hit.x + nx * R, hit.y + ny * R, hit.x + nx * (R + L), hit.y + ny * (R + L), bad ? 'rgba(255,110,95,.95)' : 'rgba(255,212,71,.95)', 2.2);
      const dot = dx * nx + dy * ny; let tx2 = dx - nx * dot, ty2 = dy - ny * dot; const tl = Math.hypot(tx2, ty2);
      if (tl > .05) { tx2 /= tl; ty2 /= tl; seg(gx, gy, gx + tx2 * L * .5, gy + ty2 * L * .5, 'rgba(255,255,255,.5)', 1.4); }
      if (bad) { const p = P(hit.x, hit.y); ctx.strokeStyle = 'rgba(255,110,95,.95)'; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.arc(p[0] * s, p[1] * s, (R + 1.6) * sc * s, 0, 7); ctx.stroke(); }
    } else if (wn) { const d2 = dx * wn[0] + dy * wn[1], rx = dx - 2 * d2 * wn[0], ry = dy - 2 * d2 * wn[1]; seg(gx, gy, gx + rx * L * .7, gy + ry * L * .7, 'rgba(255,255,255,.45)', 1.4); }
  }
  function drawCue(pull, alpha) {
    const w = G.w, R = w.R, cue = w.byId[w.cueId], s = sc * dpr, p = P(cue.x, cue.y), ang = rot ? aim + Math.PI / 2 : aim;
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(p[0] * dpr, p[1] * dpr); ctx.rotate(ang + Math.PI);
    const x0 = (R + 1.5 + pull) * s, len = 150 * s, w0 = 1.05 * s, w1 = 2.5 * s;
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.moveTo(x0, 2.2 * s - w0); ctx.lineTo(x0 + len, 2.2 * s - w1); ctx.lineTo(x0 + len, 2.2 * s + w1); ctx.lineTo(x0, 2.2 * s + w0); ctx.fill();
    const g = ctx.createLinearGradient(0, -w1, 0, w1); g.addColorStop(0, '#f3d9a6'); g.addColorStop(.5, '#e2b877'); g.addColorStop(1, '#a87a3f');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, -w0); ctx.lineTo(x0 + len, -w1); ctx.lineTo(x0 + len, w1); ctx.lineTo(x0, w0); ctx.fill();
    const at = f => [x0 + len * f, w0 + (w1 - w0) * f];
    const band = (f0, f1, col) => { const a = at(f0), b = at(f1); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(a[0], -a[1]); ctx.lineTo(b[0], -b[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(a[0], a[1]); ctx.fill(); };
    band(0, .012, '#3f7fd6'); band(.012, .05, '#f7f3e8'); band(.62, 1, '#2b1b12'); band(.6, .62, '#d9b25a'); band(.985, 1, '#111');
    ctx.restore();
  }
  function frame(now) {
    raf = requestAnimationFrame(frame); if (!W || !H) return;
    let dt = last ? Math.min(.034, (now - last) / 1000) : 0; last = now; if (paused) dt = 0;
    sndN = 0;
    if (G) {
      const w = G.w;
      if (G.mode === 'carom' && state !== 'over' && dt && !G.timeUp) { const o = Math.ceil(G.time); G.time -= dt; if (G.time <= 0) { G.time = 0; G.timeUp = true; if (state === 'aim' || state === 'bot') { botT.forEach(clearTimeout); botT = []; G.botAnim = null; hud(); finish(G.score[0] === G.score[1] ? -1 : G.score[0] > G.score[1] ? 0 : 1, '5분이 다 됐어요.'); } } if (Math.ceil(G.time) !== o) hud(); }
      if (state === 'roll' && dt) {
        let acc = dt, mv = true; while (acc > 1e-6 && mv) { mv = step(w, DT); acc -= DT; }
        if (w.ev.snd.length) { playSnd(w.ev.snd); w.ev.snd.length = 0; }
        if (!mv && !w.balls.some(b => b.pot && b.pot.t < 1)) afterShot();
      }
      if (state === 'bot' && G.botAnim && dt) {
        const A = G.botAnim, k = (now - A.t0) / 1000;
        if (k < .7) { const e = k / .7; aim = A.from + A.d * (1 - Math.pow(1 - e, 3)); power = 0; }
        else if (k < 1.15) { aim = A.target; power = A.pw * (k - .7) / .45; }
        else { aim = A.target; power = 0; G.botAnim = null; shoot(A.target, A.pw, 0, 0); }
        drawPower();
      }
      if (kbCharge && state === 'aim') { const k = (now - kbCharge) / 1100 % 2; power = k < 1 ? k : 2 - k; drawPower(); }
      for (const b of w.balls) if (b.pot && b.pot.t < 1) { b.pot.t = Math.min(1, b.pot.t + dt / .28); if (b.pot.t >= 1 && b.kind !== 'cue') { const p = P(b.pot.x, b.pot.y); for (let i = 0; i < 10; i++) { const a = Math.random() * 6.283; fx.push({ x: p[0], y: p[1], vx: Math.cos(a) * 70, vy: Math.sin(a) * 70, t: 0, life: .5, c: b.col.join(','), r: 2.6 }); } } }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0); if (tbl) ctx.drawImage(tbl, 0, 0); else ctx.clearRect(0, 0, cv.width, cv.height);
    if (G) {
      const w = G.w, rr = w.R * sc * dpr;
      if ((state === 'aim' && !placing) || (state === 'bot' && G.botAnim)) guide();
      for (const b of w.balls) {
        let x, y, r = rr;
        if (b.on) { const p = P(b.x, b.y); x = p[0] * dpr; y = p[1] * dpr; }
        else if (b.pot && b.pot.t < 1) { const e = b.pot.t, p = P(b.pot.fx + (b.pot.x - b.pot.fx) * e, b.pot.fy + (b.pot.y - b.pot.fy) * e); x = p[0] * dpr; y = p[1] * dpr; r = rr * (1 - e * .55); } else continue;
        b._x = x; b._y = y; b._r = r;
        const g = ctx.createRadialGradient(x + r * .3, y + r * .38, r * .2, x + r * .3, y + r * .38, r * 1.25); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + r * .3, y + r * .38, r * 1.25, 0, 7); ctx.fill();
      }
      for (const b of w.balls) {
        if (!b.on && !(b.pot && b.pot.t < 1)) continue;
        if (b.dirty || b.cvR !== b._r || b.cvRot !== rot || !b.cv) paintBall(b, b._r, rot);
        if (!b.on) ctx.globalAlpha = 1 - b.pot.t * .6;
        ctx.drawImage(b.cv, Math.round(b._x - b.cv.width / 2), Math.round(b._y - b.cv.height / 2)); ctx.globalAlpha = 1;
      }
      if (state === 'aim' && G.inHand) { const c = w.byId[w.cueId], p = P(c.x, c.y), t = now / 500; ctx.strokeStyle = `rgba(255,212,71,${.55 + .35 * Math.sin(t)})`; ctx.lineWidth = 2 * dpr; ctx.setLineDash([4 * dpr, 4 * dpr]); ctx.beginPath(); ctx.arc(p[0] * dpr, p[1] * dpr, rr + (5 + Math.sin(t) * 1.5) * dpr, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
      if ((state === 'aim' && !placing) || (state === 'bot' && G.botAnim)) drawCue(2 + power * 34, 1);
      else if (state === 'roll' && G.strike) { const k = (now - G.strike) / 1000; if (k < .32) drawCue(Math.max(-2, 8 - k * 220) , 1 - k / .32); }
    }
    for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t += dt; if (f.t >= f.life) { fx.splice(i, 1); continue; } f.x += f.vx * dt; f.y += f.vy * dt; const a = 1 - f.t / f.life; ctx.fillStyle = `rgba(${f.c},${a})`; ctx.beginPath(); ctx.arc(f.x * dpr, f.y * dpr, f.r * dpr * (.5 + a), 0, 7); ctx.fill(); }
  }

  const ro = new ResizeObserver(size); ro.observe(root); size(); menu();
  raf = requestAnimationFrame(frame);
  return {
    pause() { if (state === 'menu' || state === 'over' || paused) return; paused = true; K('menu').hidden = false; K('card').innerHTML = '<h3>잠깐 멈춤</h3><p>준비되면 이어서 쳐요.</p><button class="go" data-a="resume">이어서 치기</button>'; },
    onMute(on) { if (master) master.gain.value = on ? 1 : 0; },
    destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); botT.forEach(clearTimeout); clearTimeout(toastT); clearInterval(nudgeT); window.removeEventListener('keydown', key); window.removeEventListener('keyup', keyUp); if (master) { try { master.disconnect(); } catch (e) {} master = null; } },
    _debug: () => ({ G, state, get aim() { return aim; }, setAim(a) { aim = a; }, shoot: (a, p) => shoot(a, p, 0, 0) })
  };
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.pool = { mount, _t: { mkWorld, cloneWorld, simulate, step, fire, judgePool, judgeCarom, planPool, planCarom, needOf, DT } };
})();

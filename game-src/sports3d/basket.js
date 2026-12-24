/* 최씨네 농구 — 3 대 3 풀코트 아케이드 농구 */
import { THREE, Stage, Snd, loadModels, makeAthlete, poseAthlete, ring, glow, crowdTex, boardTex, canvasTex, clamp, lerp, FONT } from './engine.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
const HL = 14, HW = 7.5, HX = 12.425, RIM = 3.05, BR = .125, G = 16, HALF = 75, CLOCK = 16, THREE_PT = 6.6;
const DIF = [{ n: '쉬움', sp: .82, think: 1.5, acc: .78, steal: .35, block: .15, contest: .7 }, { n: '보통', sp: .92, think: 1.1, acc: .95, steal: .6, block: .3, contest: .85 }, { n: '어려움', sp: 1, think: .8, acc: 1.08, steal: .9, block: .45, contest: 1 }];
const KITS = [{ shirt: '#f8f9fa', shorts: '#f8f9fa', socks: '#f8f9fa', shoe: '#e03131', numc: '#e03131', trim: '#e03131' }, { shirt: '#1e8a4c', shorts: '#1e8a4c', socks: '#212529', shoe: '#f8f9fa', numc: '#ffd43b', trim: '#ffd43b' }];
const SKIN = ['#f1c9a0', '#8d5524', '#e0ac69', '#6b3f1d', '#c68642'], HAIR = ['#1b130c', '#120c08', '#3b2a1a'], HEADS = ['Beach', 'Casual2', 'Casual', 'Punk'], NUMS = [[10, 7, 23], [5, 11, 34]];
const SPOTS = [[-6.6, 0], [-5.4, -4.6], [-5.4, 4.6], [-2.4, -3.2], [-2.4, 3.2], [-7.6, -3], [-7.6, 3]]; // 공격 골대 기준 자리
const rnd = (a, b) => a + Math.random() * (b - a), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export function mountBasket(el, api, base) {
  const st = new Stage(el, api, { accent: '#e8590c', colA: '#f8f9fa', colB: KITS[1].shirt, colBtn: '#ff922b', fov: 30, mmH: 84, exposure: 1.05, onAudio: () => snd.on() });
  const snd = new Snd(api.sfx), K = st.K, sc = st.scene, cam = st.cam, data = () => api.data('basket');
  let dif = clamp(data().dif | 0, 0, 2), D = DIF[dif], built = false, g = null, camX = 0, ballM = null, meRing = null, toRing = null, nets = [];
  sc.background = new THREE.Color('#070b18'); sc.fog = new THREE.Fog('#070b18', 45, 100);
  const hoopX = t => t ? -HX : HX;

  function build() {
    if (built) return; built = true;
    const pm = new THREE.PMREMGenerator(st.R); sc.environment = pm.fromScene(new RoomEnvironment(), .04).texture; sc.environmentIntensity = .16;
    const PX = 56, MW = 36, MH = 22;
    const court = canvasTex(MW * PX, MH * PX, (c, w, h) => { const X = x => (x + MW / 2) * PX, Z = z => (z + MH / 2) * PX; c.fillStyle = '#15204a'; c.fillRect(0, 0, w, h); c.fillStyle = '#d9a565'; c.fillRect(X(-HL), Z(-HW), HL * 2 * PX, HW * 2 * PX); let s = 4; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let j = 0; j < 60; j++) { const z = -HW + j * .25; c.fillStyle = `rgba(${r() < .5 ? '120,70,20' : '255,228,175'},${.05 + r() * .1})`; c.fillRect(X(-HL), Z(z), HL * 2 * PX, .25 * PX); for (let k = 0; k < 9; k++) { c.fillStyle = 'rgba(90,50,15,.28)'; c.fillRect(X(-HL + r() * HL * 2), Z(z), 2, .25 * PX); } }
      c.fillStyle = 'rgba(28,63,170,.92)'; c.fillRect(X(8.2), Z(-2.45), 5.8 * PX, 4.9 * PX); c.fillStyle = 'rgba(224,49,49,.92)'; c.fillRect(X(-HL), Z(-2.45), 5.8 * PX, 4.9 * PX);
      c.fillStyle = '#10152a'; c.beginPath(); c.arc(X(0), Z(0), 1.8 * PX, 0, 7); c.fill(); c.fillStyle = '#ffd43b'; c.font = `900 ${.85 * PX}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('최씨네', X(0), Z(0) + 2);
      c.strokeStyle = '#fff'; c.lineWidth = .07 * PX; c.strokeRect(X(-HL), Z(-HW), HL * 2 * PX, HW * 2 * PX); c.beginPath(); c.moveTo(X(0), Z(-HW)); c.lineTo(X(0), Z(HW)); c.stroke(); c.beginPath(); c.arc(X(0), Z(0), 1.8 * PX, 0, 7); c.stroke();
      for (const d of [1, -1]) { c.strokeRect(X(d > 0 ? 8.2 : -HL), Z(-2.45), 5.8 * PX, 4.9 * PX); c.beginPath(); c.arc(X(d * 8.2), Z(0), 1.8 * PX, 0, 7); c.stroke(); const hx = d * HX, a = Math.asin(6.6 / 6.75);
        c.beginPath(); c.moveTo(X(d * HL), Z(-6.6)); c.lineTo(X(hx - d * 6.75 * Math.cos(a)), Z(-6.6)); if (d > 0) c.arc(X(hx), Z(0), 6.75 * PX, Math.PI + a, Math.PI - a, true); else c.arc(X(hx), Z(0), 6.75 * PX, -a, a, false); c.lineTo(X(d * HL), Z(6.6)); c.stroke(); } }, { aniso: 8 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(MW, MH), new THREE.MeshPhysicalMaterial({ map: court, roughness: .5, clearcoat: .22, clearcoatRoughness: .45 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
    const out = new THREE.Mesh(new THREE.PlaneGeometry(140, 90), new THREE.MeshStandardMaterial({ color: '#0d1430', roughness: .9 })); out.rotation.x = -Math.PI / 2; out.position.y = -.02; sc.add(out);
    const bt = boardTex([['최씨네 게임장', '#0b3d91'], ['CHOI ARCADE', '#c92a2a'], ['최씨네 농구', '#10152a'], ['공부하고 한 판!', '#f08c00', '#1a1206'], ['최씨네 게임장', '#0b3d91'], ['CHOI ARCADE', '#c92a2a']]);
    const dk = new THREE.MeshStandardMaterial({ color: '#10152a' }), tb = new THREE.Mesh(new THREE.BoxGeometry(MW, .95, .5), [dk, dk, dk, dk, new THREE.MeshBasicMaterial({ map: bt, toneMapped: false }), dk]); tb.position.set(0, .475, -HW - 2.2); sc.add(tb);
    const ct = crowdTex(220, 28, ['#e03131', '#f8f9fa', '#1c3faa', '#ffd43b', '#495057', '#f8f9fa', '#2b8a3e']), cm = new THREE.MeshStandardMaterial({ map: ct, roughness: 1, color: '#59627f' });
    const s1 = new THREE.Mesh(new THREE.PlaneGeometry(60, 15), cm); s1.rotation.x = -.8; s1.position.set(0, 5.6, -HW - 8.2); sc.add(s1);
    for (const d of [1, -1]) { const s2 = new THREE.Mesh(new THREE.PlaneGeometry(34, 15), cm); s2.rotation.order = 'YXZ'; s2.rotation.y = -d * Math.PI / 2; s2.rotation.x = -.8; s2.position.set(d * (HL + 9), 5.6, 0); sc.add(s2); }
    for (const x of [-14, 0, 14]) { const gl = glow('#fff6dc', 9); gl.position.set(x, 13.5, -HW - 9); sc.add(gl); }
    const fr = canvasTex(256, 150, c => { c.clearRect(0, 0, 256, 150); c.strokeStyle = '#fff'; c.lineWidth = 7; c.strokeRect(4, 4, 248, 142); c.strokeStyle = '#e03131'; c.lineWidth = 6; c.strokeRect(86, 74, 84, 62); });
    for (const d of [1, -1]) { const hx = d * HX;
      const glass = new THREE.Mesh(new THREE.BoxGeometry(.05, 1.05, 1.8), new THREE.MeshPhysicalMaterial({ color: '#eaf4ff', transparent: true, opacity: .4, roughness: .05 })); glass.position.set(d * 12.8, 3.42, 0); sc.add(glass);
      const frm = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.05), new THREE.MeshBasicMaterial({ map: fr, transparent: true, side: THREE.DoubleSide })); frm.rotation.y = -d * Math.PI / 2; frm.position.set(d * 12.77, 3.42, 0); sc.add(frm);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(.23, .02, 8, 28), new THREE.MeshStandardMaterial({ color: '#ff6b1a', roughness: .4 })); rim.rotation.x = Math.PI / 2; rim.position.set(hx, RIM, 0); rim.castShadow = true; sc.add(rim);
      const net = new THREE.Mesh(new THREE.CylinderGeometry(.23, .15, .42, 14, 4, true), new THREE.MeshBasicMaterial({ color: '#fff', wireframe: true, transparent: true, opacity: .9 })); net.position.set(hx, RIM - .21, 0); sc.add(net); nets.push(net);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(2.6, .16, .16), new THREE.MeshStandardMaterial({ color: d > 0 ? '#2b4fd6' : '#d62b2b', roughness: .4 })); arm.position.set(d * 14.0, 2.75, 0); arm.rotation.z = d * .42; arm.castShadow = true; sc.add(arm);
      const bs = new THREE.Mesh(new THREE.BoxGeometry(.9, 2.3, 1.1), new THREE.MeshStandardMaterial({ color: d > 0 ? '#1c3faa' : '#a61e1e', roughness: .6 })); bs.position.set(d * 15.3, 1.15, 0); bs.castShadow = true; sc.add(bs); }
    sc.add(new THREE.HemisphereLight('#dfe8ff', '#5a3c1e', .75));
    const sun = st.sun = new THREE.DirectionalLight('#fff3dc', 2.4); sc.add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 13, bottom: -13, near: 2, far: 60 }); sun.shadow.bias = -.0005; sun.shadow.radius = 4;
    const rl = new THREE.DirectionalLight('#bcd0ff', 1.1); rl.position.set(6, 10, -18); sc.add(rl);
    const bT = canvasTex(256, 128, c => { c.fillStyle = '#e2671a'; c.fillRect(0, 0, 256, 128); let s = 2; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let k = 0; k < 1500; k++) { c.fillStyle = 'rgba(120,40,0,.25)'; c.fillRect(r() * 256, r() * 128, 1.5, 1.5); } c.strokeStyle = '#2a1204'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 64); c.lineTo(256, 64); c.moveTo(64, 0); c.lineTo(64, 128); c.moveTo(192, 0); c.lineTo(192, 128); c.stroke(); for (const x of [0, 128, 256]) { c.beginPath(); c.ellipse(x, 64, 40, 64, 0, 0, 7); c.stroke(); } });
    ballM = new THREE.Mesh(new THREE.SphereGeometry(BR * 1.2, 20, 14), new THREE.MeshStandardMaterial({ map: bT, roughness: .6 })); ballM.castShadow = true; sc.add(ballM);
    meRing = ring('#ffd43b', .62); sc.add(meRing); toRing = ring('#5fd8ff', .5); toRing.visible = false; sc.add(toRing);
  }
  st.onLayout = () => { cam.fov = st.W / st.H > 1.9 ? 30 : 34; cam.updateProjectionMatrix(); };

  function newGame() {
    if (g) g.P.forEach(p => sc.remove(p.mesh));
    const P = [];
    for (let t = 0; t < 2; t++) for (let i = 0; i < 3; i++) { const mesh = makeAthlete({ ...KITS[t], n: NUMS[t][i], skin: SKIN[(i * 2 + t) % 5], hair: HAIR[(i + t) % 3], head: HEADS[(i + t * 2) % 4], body: 'Beach', legs: 'Beach', feet: 'Casual', h: 1.95 }); mesh.scale.setScalar(1.12); sc.add(mesh);
      P.push({ t, i, x: 0, z: 0, vx: 0, vz: 0, face: 0, mesh, a: { ph: Math.random() * 6, amp: 0, time: Math.random() * 9, dph: 0 }, act: null, actT: 0, actD: 1, stun: 0, cool: 0, spot: i, spotT: rnd(1, 3), think: rnd(.5, 1.2), rel: false }); }
    g = { P, ball: { x: 0, y: 1, z: 0, vx: 0, vy: 0, vz: 0, mode: 'held', owner: null, to: null, t: 0, T: 1, sx: 0, sy: 0, sz: 0, ex: 0, ey: 0, ez: 0, arc: 0, make: false, pts: 2, last: null, team: 0 }, score: [0, 0], half: 0, time: HALF, clock: CLOCK, phase: 'tip', pt: 0, me: P[0], manual: false, stam: 1, made: 0, tries: 0, steals: 0 };
    inbound(0, true);
  }
  function inbound(team, first) { // team이 자기 골대 밑에서 공격 시작
    const b = g.ball, dir = team ? -1 : 1, bx = -dir * (HL - 2.2);
    g.P.forEach(p => { const mine = p.t === team; p.act = null; p.stun = 0; p.cool = 0; p.vx = p.vz = 0; p.rel = false;
      if (mine) { p.x = p.i === 0 ? bx : bx + dir * (4 + p.i * 2.5); p.z = p.i === 0 ? 0 : (p.i === 1 ? -4 : 4); p.face = dir > 0 ? Math.PI / 2 : -Math.PI / 2; }
      else { p.x = dir * (1 + p.i * 2.2); p.z = p.i === 0 ? 0 : (p.i === 1 ? -3.5 : 3.5); p.face = dir > 0 ? -Math.PI / 2 : Math.PI / 2; } });
    const pg = g.P.find(p => p.t === team && p.i === 0); Object.assign(b, { mode: 'held', owner: pg, to: null, team }); g.clock = CLOCK; g.manual = false; setMe();
    g.phase = 'tip'; g.pt = first ? 1.5 : .9; st.clearInput(); if (first) { st.banner('경기 시작!', '오른쪽 골대에 넣어요', 1200); snd.whistle(); }
  }
  const mates = p => g.P.filter(q => q.t === p.t && q !== p), foes = p => g.P.filter(q => q.t !== p.t), guardOf = p => g.P.find(q => q.t !== p.t && q.i === p.i);
  function setMe() { const b = g.ball, o = b.owner || b.to; if (o && o.t === 0) { g.me = o; g.manual = false; } else if (!g.manual) { const h = b.owner || b.to; if (h) g.me = guardOf(h); else { const c = g.P.filter(p => p.t === 0).sort((a, c2) => dist(a, b) - dist(c2, b))[0]; if (!g.me || g.me.t !== 0 || dist(c, b) + 1.5 < dist(g.me, b)) g.me = c; } } }
  function move(p, dx, dz, speed, dt, turn) {
    const l = Math.hypot(dx, dz); let tx = 0, tz = 0; if (l > .01) { tx = dx / l * speed; tz = dz / l * speed; } const k = Math.min(1, dt * 11); p.vx += (tx - p.vx) * k; p.vz += (tz - p.vz) * k; p.x = clamp(p.x + p.vx * dt, -HL + .4, HL - .4); p.z = clamp(p.z + p.vz * dt, -HW + .4, HW - .4);
    const sp = Math.hypot(p.vx, p.vz), want = turn != null ? turn : sp > .5 ? Math.atan2(p.vx, p.vz) : null; if (want != null) { const da = ((want - p.face + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; p.face += da * Math.min(1, dt * 13); }
  }
  function goTo(p, x, z, speed, dt, stopR, turn) { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < (stopR || .35)) move(p, 0, 0, 0, dt, turn); else move(p, dx, dz, Math.min(speed, d * 5 + 1), dt, d < 1.2 ? turn : null); return d; }
  function passTo(p, q) { const b = g.ball, d = dist(p, q), T = clamp(d / 15, .22, .8); Object.assign(b, { mode: 'pass', owner: null, to: q, t: 0, T, sx: b.x, sy: 1.3, sz: b.z, ex: q.x + q.vx * T, ey: 1.25, ez: q.z + q.vz * T, arc: d * .05, last: p, team: p.t }); p.act = 'pass'; p.actT = 0; p.actD = .32; p.face = Math.atan2(q.x - p.x, q.z - p.z); p.cool = .3; snd.hiss(.08, .2, 'highpass', 1500); setMe(); }
  function pickPass(p, dx, dz) { let best = null, bs = -9; const dl = Math.hypot(dx, dz) || 1; for (const q of mates(p)) { const ex = q.x - p.x, ez = q.z - p.z, d = Math.hypot(ex, ez) || 1, cos = (ex * dx + ez * dz) / (d * dl), open = dist(guardOf(q), q); const s = cos * 1.5 + Math.min(open, 4) * .12 - Math.abs(d - 6) * .03; if (s > bs) { bs = s; best = q; } } return best; }
  function shotProb(p, q) { const hx = hoopX(p.t), d = Math.hypot(hx - p.x, p.z); let pr = d < 2.2 ? .82 : d < 4.5 ? .62 : d < THREE_PT ? .5 : d < 8.5 ? .4 : d < 11 ? .2 : .07; pr *= .5 + .62 * q;
    const df = foes(p).map(f => [dist(f, p), f]).sort((a, c) => a[0] - c[0])[0]; if (df && df[0] < 1.7) { const f = df[1], toH = [hx - p.x, -p.z], toF = [f.x - p.x, f.z - p.z], front = (toH[0] * toF[0] + toH[1] * toF[1]) > 0; pr *= 1 - (front ? .38 : .15) * (1 - df[0] / 1.7) * (p.t === 0 ? D.contest : .85) * (f.act === 'block' ? 1.6 : 1); }
    return clamp(pr * (p.t ? D.acc : 1), .03, .96); }
  function release(p, q, layup) {
    const b = g.ball, hx = hoopX(p.t), d = Math.hypot(hx - p.x, p.z), pts = d >= THREE_PT ? 3 : 2; p.rel = true;
    const blk = foes(p).find(f => f.act === 'block' && dist(f, p) < 1.5 && f.actT / f.actD > .2 && f.actT / f.actD < .75);
    if (blk && !layup && Math.random() < (p.t === 0 ? D.block + .15 : .55)) { Object.assign(b, { mode: 'loose', owner: null, to: null, vx: (blk.x - p.x) * 2 + rnd(-2, 2), vy: 3, vz: (blk.z - p.z) * 2 + rnd(-2, 2), last: blk }); snd.kick(.6); snd.ooh(); st.banner('블록!', '', 700); return; }
    const pr = layup ? clamp((layup === 2 ? .97 : .84) - (foes(p).some(f => dist(f, p) < 1.2) ? .14 * (p.t === 0 ? D.contest : .8) : 0), .1, .98) : shotProb(p, q), make = Math.random() < pr, a = Math.random() * 6.28, off = make ? 0 : rnd(.2, .3);
    const T = layup ? .42 : clamp(d * .075 + .62, .65, 1.35);
    Object.assign(b, { mode: 'shot', owner: null, to: null, t: 0, T, sx: b.x, sy: Math.max(b.y, 2.3), sz: b.z, ex: hx + Math.cos(a) * off, ey: RIM + .05, ez: Math.sin(a) * off, arc: layup ? .5 : 1.1 + d * .16, make, pts, last: p, team: p.t, dunk: layup === 2 }); if (p.t === 0) g.tries++;
  }
  function startShot(p) { const hx = hoopX(p.t), d = Math.hypot(hx - p.x, p.z), dir = p.t ? -1 : 1; p.face = Math.atan2(hx - p.x, -p.z); p.rel = false;
    if (d < 2.9 && (hx - p.x) * dir > .3) { const dunk = d < 2.0 && Math.hypot(p.vx, p.vz) > 5.5; p.act = 'layup'; p.actT = 0; p.actD = .62; p.lay = dunk ? 2 : 1; p.lx = hx - dir * .55; p.lz = p.z * .3; } else { p.act = 'shot'; p.actT = 0; p.actD = .9; p.lay = 0; } }
  function loose(p, toward) { const b = g.ball; Object.assign(b, { mode: 'loose', owner: null, to: null, vx: Math.sin(toward) * 4 + rnd(-1, 1), vy: 3, vz: Math.cos(toward) * 4 + rnd(-1, 1), last: p }); }
  function tryPick(dt) { const b = g.ball; if (b.mode !== 'loose' || b.y > 2.7) return; const c = g.P.filter(p => p.stun <= 0 && p.cool <= 0 && dist(p, b) < 1.05).sort((a, d) => dist(a, b) - dist(d, b))[0]; if (!c) return; const was = b.team; Object.assign(b, { mode: 'held', owner: c, to: null, team: c.t }); if (was !== c.t) { g.clock = CLOCK; if (c.t === 0 && b.last && b.last.t === 0 && b.last !== c) g.steals++; } g.manual = false; setMe(); }

  function human(p, dt) {
    const b = g.ball, [sx, sy, mag] = st.stick(), run = st.btn.C && g.stam > .05 && mag > .2; g.stam = clamp(g.stam + (run ? -.28 : .22) * dt, 0, 1); const has = b.owner === p, sp = (run ? 7.4 : 5.6) * (has ? .94 : 1);
    if (p.act === 'shot') { move(p, 0, 0, 0, dt, p.face); const t = p.actT / p.actD; if (!p.rel && t > .3 && (!st.btn.A || t > .66)) { const q = clamp(1 - Math.abs(t - .52) / .2, 0, 1); release(p, q, 0); if (q > .85) st.banner('완벽한 타이밍!', '', 600); } return; }
    if (p.act === 'layup') { layupMove(p, dt); return; }
    if (p.act === 'block' || p.act === 'steal') { move(p, 0, 0, 0, dt, p.face); return; }
    if (p.stun > 0) { move(p, 0, 0, 0, dt); return; }
    if (has) { st.labels('슛<small>꼭대기에서 놓기</small>', '패스', '달리기'); move(p, sx, sy, sp * mag, dt);
      if (st.take('A')) startShot(p); else if (st.take('B')) { const q = pickPass(p, mag > .3 ? sx : Math.sin(p.face), mag > .3 ? sy : Math.cos(p.face)); if (q) passTo(p, q); } st.rel.A = 0;
    } else { const o = b.owner, shooting = o && o.t !== p.t && (o.act === 'shot' || o.act === 'layup'); st.labels(shooting ? '블록' : '스틸', '선수<br>바꾸기', '달리기');
      move(p, sx, sy, sp * mag, dt, mag < .15 && o && o.t !== p.t ? Math.atan2(o.x - p.x, o.z - p.z) : null);
      if (st.take('A') && p.cool <= 0) { if (shooting && dist(p, o) < 2.6) { p.act = 'block'; p.actT = 0; p.actD = .7; p.cool = .9; p.face = Math.atan2(o.x - p.x, o.z - p.z); } else { p.act = 'steal'; p.actT = 0; p.actD = .35; p.cool = .8; if (o && o.t !== p.t && dist(p, o) < 1.45 && o.stun <= 0 && !o.act && Math.random() < .42) { loose(p, p.face); o.stun = .4; snd.kick(.4); st.banner('스틸!', '', 600); } } }
      if (st.take('B')) { const c = g.P.filter(q => q.t === 0 && q !== p).sort((a, d) => dist(a, b) - dist(d, b))[0]; if (c) { g.me = c; g.manual = true; } } st.rel.A = 0; }
  }
  function layupMove(p, dt) { const t = p.actT / p.actD; goTo(p, p.lx, p.lz, 6.5, dt, .1, Math.atan2(hoopX(p.t) - p.x, -p.z)); if (!p.rel && t > .5) { release(p, 1, p.lay); if (p.lay === 2) st.banner('덩크!', '', 800); } }
  function ai(p, dt) {
    const b = g.ball, o = b.owner, sp = 5.6 * (p.t ? D.sp : .95), dir = p.t ? -1 : 1, hx = hoopX(p.t);
    if (p.act === 'shot') { move(p, 0, 0, 0, dt, p.face); if (!p.rel && p.actT / p.actD > .5) release(p, rnd(.55, 1), 0); return; }
    if (p.act === 'layup') { layupMove(p, dt); return; }
    if (p.act === 'block' || p.act === 'steal' || p.stun > 0) { move(p, 0, 0, 0, dt, p.face); return; }
    if (b.mode === 'loose' || (b.mode === 'shot' && !b.make && b.t / b.T > .6)) { const near = g.P.filter(q => q.t === p.t).sort((a, c) => dist(a, b) - dist(c, b)); if (near[0] === p || near[1] === p) { goTo(p, b.mode === 'shot' ? b.ex - Math.sign(b.ex) * 1.2 : b.x + b.vx * .3, b.mode === 'shot' ? b.ez + (p.i - 1) * .8 : b.z + b.vz * .3, sp * 1.1, dt, .2); return; } }
    if (o === p) { // 공 가진 컴퓨터
      const d = Math.hypot(hx - p.x, p.z), gd = guardOf(p), open = gd ? dist(gd, p) : 9; p.think -= dt;
      if (d < 2.7 && (hx - p.x) * dir > .3) { startShot(p); return; }
      if (p.think <= 0 || g.clock < 2.5) { p.think = rnd(.5, 1.1) * D.think; const r = Math.random();
        if (g.clock < 2.5 || (d < 7.6 && open > 1.5 && r < .55) || (d < 5 && r < .3)) { if (d < 11) { startShot(p); return; } }
        if (r > .62 || open < 1.1) { const q = mates(p).map(m => [dist(guardOf(m), m) + (Math.abs(hx - m.x) < Math.abs(hx - p.x) ? 1.2 : 0), m]).sort((a, c) => c[0] - a[0])[0]; if (q && q[0] > 1.4) { passTo(p, q[1]); return; } } }
      let tx = hx - dir * 1.4, tz = p.z * .4, dx = tx - p.x, dz = tz - p.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; if (gd && open < 2.2) { const side = ((gd.z - p.z) * dx - (gd.x - p.x) * dz) > 0 ? -1 : 1; const ox = dx; dx += -dz * side * .85; dz += ox * side * .85; }
      move(p, dx, dz, sp * .95, dt); return; }
    const teamHas = (o && o.t === p.t) || (b.mode === 'pass' && b.to && b.to.t === p.t) || (b.mode === 'shot' && b.team === p.t);
    if (b.mode === 'pass' && b.to === p) { goTo(p, b.ex, b.ez, sp * 1.1, dt, .2); return; }
    if (teamHas) { p.spotT -= dt; if (p.spotT <= 0) { p.spotT = rnd(1.6, 3.4); const taken = mates(p).map(m => m.spot); const free = SPOTS.map((s, i) => i).filter(i => !taken.includes(i)); p.spot = free[Math.floor(Math.random() * free.length)]; } const s = SPOTS[p.spot]; goTo(p, hx + s[0] * dir, s[1], sp * .85, dt, .4, o ? Math.atan2(o.x - p.x, o.z - p.z) : null); return; }
    // 수비: 맡은 선수와 골대 사이
    const m = guardOf(p), ohx = hoopX(1 - p.t); if (!m) return; const hot = (b.owner === m) || (b.mode === 'pass' && b.to === m), gx = ohx - m.x, gz = -m.z, gl = Math.hypot(gx, gz) || 1, gap = hot ? 1.0 : 1.9 + Math.min(2, gl * .12);
    const d = goTo(p, m.x + gx / gl * gap, m.z + gz / gl * gap, sp * (hot ? 1.04 : .95), dt, .25, Math.atan2(m.x - p.x, m.z - p.z));
    if (hot && b.owner === m && p.cool <= 0) { if ((m.act === 'shot' || m.act === 'layup') && dist(p, m) < 2 && !m.rel && Math.random() < dt * 6 * (p.t ? D.block : .3)) { p.act = 'block'; p.actT = 0; p.actD = .7; p.cool = 1.2; }
      else if (!m.act && dist(p, m) < 1.25 && Math.random() < dt * (p.t ? D.steal : .5)) { p.act = 'steal'; p.actT = 0; p.actD = .35; p.cool = 1.3; if (Math.random() < .5) { loose(p, p.face); m.stun = .4; snd.kick(.4); if (p.t) st.banner('빼앗겼어요!', '', 600); } } }
  }
  function ballStep(dt) {
    const b = g.ball, o = b.owner;
    if (b.mode === 'held') { const s = Math.sin(o.face), c = Math.cos(o.face), a = o.a, t = o.act ? o.actT / o.actD : 0;
      if (o.act === 'shot') { const up = clamp((t - .18) / .3, 0, 1); b.x = o.x + s * .28; b.z = o.z + c * .28; b.y = (1.25 + up * 1.25 + o.mesh.userData.ry) * 1.1; }
      else if (o.act === 'layup') { b.x = o.x + s * .35; b.z = o.z + c * .35; b.y = (1.3 + clamp(t / .45, 0, 1) * 1.5 + o.mesh.userData.ry) * 1.1; }
      else { a.dph += dt * (7.5 + Math.hypot(o.vx, o.vz) * .5); const k = Math.abs(Math.sin(a.dph)); if (k < .12 && !b._b) { b._b = true; snd.bounce(.5); } else if (k > .5) b._b = false; b.x = o.x + s * .42 + c * -.32; b.z = o.z + c * .42 - s * -.32; b.y = BR + .08 + k * .95; }
      if (o.stun > 0 && b.mode === 'held') loose(o, o.face + Math.PI); return; }
    if (b.mode === 'pass' || b.mode === 'shot') { b.t += dt; const k = Math.min(1, b.t / b.T), px = b.x, pz = b.z; b.x = lerp(b.sx, b.ex, k); b.z = lerp(b.sz, b.ez, k); b.y = lerp(b.sy, b.ey, k) + 4 * b.arc * k * (1 - k); b.vx = (b.x - px) / Math.max(dt, .001); b.vz = (b.z - pz) / Math.max(dt, .001);
      if (b.mode === 'pass') { for (const f of g.P) { if (f.t === b.team || f.cool > 0 || f.stun > 0) continue; if (dist(f, b) < .8 && k > .15 && k < .9 && Math.random() < dt * 5 * (f.t ? D.steal : (f === g.me ? 1.2 : .6))) { Object.assign(b, { mode: 'held', owner: f, to: null, team: f.t }); g.clock = CLOCK; if (f.t === 0) { g.steals++; st.banner('가로채기!', '', 600); } g.manual = false; setMe(); return; } }
        if (k >= 1) { Object.assign(b, { mode: 'held', owner: b.to, to: null }); setMe(); } }
      else if (k >= 1) { if (b.make) { b.mode = 'drop'; b.vy = -4.5; b.x = b.ex; b.z = b.ez; if (b.dunk) snd.clank(); snd.swish(); score(b.team, b.pts, b.last); } else { snd.clank(); snd.ooh(); const a = Math.atan2(b.ez, b.ex - Math.sign(b.ex) * HX) + rnd(-.6, .6), sp = rnd(2, 4.2); Object.assign(b, { mode: 'loose', vx: -Math.sign(b.ex) * Math.abs(Math.cos(a)) * sp, vy: rnd(3, 5.5), vz: Math.sin(a) * sp + rnd(-1, 1) }); } }
      return; }
    b.vy -= G * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < BR) { b.y = BR; if (b.vy < -1.5) { snd.bounce(clamp(-b.vy / 9, 0, 1)); b.vy = -b.vy * .62; } else b.vy = 0; b.vx *= Math.exp(-1.2 * dt); b.vz *= Math.exp(-1.2 * dt); }
    if (Math.abs(b.x) > HL - .2) { b.x = Math.sign(b.x) * (HL - .2); b.vx = -b.vx * .6; } if (Math.abs(b.z) > HW - .2) { b.z = Math.sign(b.z) * (HW - .2); b.vz = -b.vz * .6; }
  }
  function score(team, pts, who) { g.score[team] += pts; K('score').textContent = g.score[0] + ' - ' + g.score[1]; g.phase = 'score'; g.pt = 1.5; g.scTeam = team; st.clearInput(); if (team === 0) g.made++;
    st.banner(pts === 3 ? '3점 슛!' : g.ball.dunk ? '덩크!' : '골인!', team === 0 ? `+${pts}점` : `컴퓨터 +${pts}점`, 1200); snd.cheer(); if (team === 0) api.sfx.tone([659, 784, 1047], .09, 'triangle', .1);
    g.P.forEach(p => { if (p.t === team && p === who) { p.act = 'cheer'; p.actT = 0; p.actD = 1.4; } }); }
  function finish() {
    const a = g.score[0], b = g.score[1], win = a > b, draw = a === b, m = dif + 1, d = data(); g.phase = 'end'; snd.whistle(true);
    const sc2 = Math.max(0, a * 40 * m + (win ? 1500 * m : draw ? 400 * m : 0) - b * 10); api.save('basket', win ? { w: (d.w || 0) + 1 } : draw ? { d: (d.d || 0) + 1 } : { l: (d.l || 0) + 1 }); const best = api.result('basket', sc2);
    g.P.forEach(p => { p.act = (p.t === 0) === win && !draw ? 'cheer' : draw ? null : 'sad'; p.actT = 0; p.actD = 99; });
    setTimeout(() => { if (st.dead) return; st.showPlay(false); st.card(`<h3>${draw ? '비겼어요' : win ? '이겼어요!' : '아쉬워요'}</h3><p>${win ? '멋진 경기였어요.' : draw ? '한 골만 더 넣으면 이겨요.' : '다시 도전해 봐요.'}</p><div class="rows"><div><b>${a} : ${b}</b>나 : 컴퓨터</div><div><b>${g.made}/${g.tries}</b>슛 성공</div><div><b>${g.steals}</b>공 빼앗기</div></div><div class="rows" style="grid-template-columns:1fr 1fr"><div><b>${sc2.toLocaleString('ko-KR')}</b>이번 점수</div><div><b>${best.toLocaleString('ko-KR')}</b>최고 점수</div></div><button class="go" data-a="retry">다시 하기</button><button class="go sub" data-a="menu">처음으로</button><button class="go sub" data-a="exit">그만하기</button>`); }, 1500);
  }
  let mmN = 0; const v3 = new THREE.Vector3();
  st.tick = dt => {
    if (!g) return; const b = g.ball;
    if (dt > 0) {
      for (const p of g.P) { p.stun = Math.max(0, p.stun - dt); p.cool = Math.max(0, p.cool - dt); if (p.act) { p.actT += dt; if (p.actT >= p.actD) { if ((p.act === 'shot' || p.act === 'layup') && !p.rel && b.owner === p) release(p, .5, p.lay); p.act = null; } } }
      if (g.phase === 'tip') { g.pt -= dt; if (g.pt <= 0) g.phase = 'play'; }
      else if (g.phase === 'score') { g.pt -= dt; if (b.mode === 'drop') { b.vy -= G * dt; b.y = Math.max(BR, b.y + b.vy * dt); } if (g.pt <= 0) { if (g.time <= 0) return half(); inbound(1 - g.scTeam); } }
      else if (g.phase === 'half') { g.pt -= dt; if (g.pt <= 0) { g.half = 1; g.time = HALF; inbound(1); } }
      if (g.phase === 'play') {
        g.time -= dt; if (b.mode === 'held') g.clock -= dt; if (g.time <= 0 && b.mode !== 'shot') { g.time = 0; return half(); }
        if (g.clock <= 0 && b.mode === 'held') { st.banner('시간 초과!', '공격 시간이 끝났어요', 900); snd.whistle(); inbound(1 - b.team); return; }
        for (const p of g.P) { if (p === g.me) human(p, dt); else ai(p, dt); }
        for (let i = 0; i < g.P.length; i++) for (let j = i + 1; j < g.P.length; j++) { const a = g.P[i], c = g.P[j], dx = c.x - a.x, dz = c.z - a.z, d = Math.hypot(dx, dz); if (d < .7 && d > .001) { const k = (.7 - d) / 2 / d; a.x -= dx * k; a.z -= dz * k; c.x += dx * k; c.z += dz * k; } }
        ballStep(dt); tryPick(dt); if (b.mode === 'loose' || b.mode === 'held') setMe();
      } else for (const p of g.P) { p.vx *= .85; p.vz *= .85; }
      for (const p of g.P) { const sp = Math.hypot(p.vx, p.vz), a = p.a, has = b.mode === 'held' && b.owner === p; a.time += dt; a.amp = lerp(a.amp, clamp(sp / 5.8, 0, 1.1), Math.min(1, dt * 10)); a.ph += sp * dt * 1.9; a.act = p.act; a.t = p.act ? p.actT / p.actD : 0; a.dribble = has && !p.act;
        const def = !has && b.team !== p.t && g.phase === 'play' && !p.act && sp < 4.5; a.defend = def; a.crouch = def ? .22 : has && !p.act ? .1 : 0; a.wide = def ? .3 : 0; a.lean = null;
        p.mesh.position.set(p.x, 0, p.z); p.mesh.rotation.y = p.face; poseAthlete(p.mesh, a, dt); }
    }
    ballM.position.set(b.x, b.y, b.z); ballM.rotation.x += (dt || 0) * 6; meRing.position.set(g.me.x, .04, g.me.z); meRing.visible = g.phase !== 'end'; toRing.visible = b.mode === 'pass' && b.to && b.to.t === 0; if (toRing.visible) toRing.position.set(b.to.x, .04, b.to.z);
    nets.forEach((n, i) => { const k = b.mode === 'drop' && Math.sign(b.x) === Math.sign(n.position.x) && b.y > 2.2 ? 1.25 : 1; n.scale.y = lerp(n.scale.y, k, .3); });
    const tx = clamp(b.x * .72, -HL + 8.5, HL - 8.5); camX = lerp(camX, tx, Math.min(1, (dt || .016) * 3.4)); const wide = st.W / st.H < 1.9; cam.position.set(camX, wide ? 8.6 : 7.6, wide ? 21 : 18.2); cam.lookAt(camX, 1.35, -.4); st.sun.position.set(camX - 6, 22, 9); st.sun.target.position.set(camX, 0, 0);
    if (st.playing) { const t = Math.ceil(g.time), tm = K('time'), s = `${g.half ? '후반' : '전반'} ${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; if (tm.textContent !== s) { tm.textContent = s; tm.classList.toggle('low', g.half === 1 && t <= 10); }
      const ex = K('extra'), cs = String(Math.max(0, Math.ceil(g.clock))); ex.hidden = false; if (ex.textContent !== cs) { ex.textContent = cs; ex.classList.toggle('low', g.clock <= 5); }
      st.tagAt(g.phase === 'end' ? null : v3.set(g.me.x, 2.55 + g.me.mesh.userData.ry, g.me.z), (api.player() && api.player().name) || '나');
      const me = g.me, pw = K('pw'); if (me.act === 'shot' && !me.rel) { pw.hidden = false; const t2 = me.actT / me.actD, q = clamp(1 - Math.abs(t2 - .52) / .2, 0, 1); K('pwF').style.width = Math.round(clamp(t2 / .52, 0, 1) * 100) + '%'; K('pwF').style.background = q > .85 ? '#51cf66' : t2 > .52 ? '#ff5c5c' : '#ffd43b'; } else pw.hidden = true;
      st.root.querySelector('[data-b=C]').style.opacity = .45 + .55 * g.stam; if (++mmN % 3 === 0) minimap(); }
  };
  function half() { if (g.half === 0) { g.phase = 'half'; g.pt = 2; st.banner('전반 끝', `${g.score[0]} : ${g.score[1]}`, 1700); snd.whistle(true); st.clearInput(); } else finish(); }
  function minimap() { const cv = K('mm'), c = cv.getContext('2d'), w = cv.width, h = cv.height, X = x => (x + HL) / (HL * 2) * (w - 8) + 4, Z = z => (z + HW) / (HW * 2) * (h - 8) + 4; c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(150,100,45,.78)'; c.beginPath(); c.roundRect(0, 0, w, h, 12); c.fill(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.strokeRect(4, 4, w - 8, h - 8); c.beginPath(); c.moveTo(w / 2, 4); c.lineTo(w / 2, h - 4); c.stroke();
    for (const p of g.P) { c.fillStyle = p === g.me ? '#ffd43b' : p.t ? '#3ddc84' : '#ffffff'; c.beginPath(); c.arc(X(p.x), Z(p.z), p === g.me ? 6.5 : 4.5, 0, 7); c.fill(); } c.fillStyle = '#ff6b1a'; c.beginPath(); c.arc(X(g.ball.x), Z(g.ball.z), 3.6, 0, 7); c.fill(); }
  function menu() { st.showPlay(false); const d = data();
    st.card(`<h3>최씨네 농구</h3><p>3 대 3으로 겨루는 농구! 오른쪽 골대에 공을 넣어요.</p>
      <div class="how"><div><b>움직이기</b>화면 왼쪽을 누른 채 끌어요</div><div><b>슛</b>누르고 있다가 꼭대기에서 떼요</div><div><b>골대 가까이</b>슛을 누르면 레이업·덩크</div><div><b>수비</b>스틸로 뺏고 블록으로 막아요</div></div>
      <div class="difs" role="group" aria-label="컴퓨터 실력">${DIF.map((x, i) => `<button class="dif${dif === i ? ' on' : ''}" data-a="dif" data-d="${i}" aria-pressed="${dif === i}">${x.n}</button>`).join('')}</div>
      <button class="go" data-a="start">경기 시작</button><p>${d.w || 0}승 ${d.d || 0}무 ${d.l || 0}패 · 전후반 ${HALF}초씩</p>`); }
  function start() { if (api.round && !api.round('한 경기')) return; snd.on(); st.card('<h3>최씨네 농구</h3><p>선수들이 코트에 들어오고 있어요…</p><div class="ld"><i></i></div>');
    loadModels(base).then(() => { if (st.dead) return; D = DIF[dif]; api.save('basket', { dif }); build(); newGame(); K('nA').textContent = '최씨네'; K('score').textContent = '0 - 0'; st.card(null); st.showPlay(true); snd.crowdStart(); })
      .catch(() => { if (!st.dead) st.card('<h3>불러오지 못했어요</h3><p>인터넷 연결을 확인하고 다시 눌러 주세요.</p><button class="go" data-a="menu">처음으로</button>'); }); }
  st.onClick = (a, t) => { if (a === 'dif') { dif = +t.dataset.d; menu(); } else if (a === 'start' || a === 'retry') start(); else if (a === 'menu' || a === 'quit') { st.paused = false; snd.crowdStop(); if (g) g.phase = 'end'; menu(); } else if (a === 'exit') api.exit(); else if (a === 'pause') st.pause(); else if (a === 'resume') st.resume(); };
  st.onPause = on => snd.crowd(on ? .05 : .22);
  cam.position.set(0, 8.6, 21); cam.lookAt(0, 1.35, -.4); menu();
  return { pause: () => st.pause(), onMute: on => snd.mute(on), destroy: () => { snd.destroy(); st.destroy(); }, _debug: () => ({ get g() { return g; }, st }) };
}

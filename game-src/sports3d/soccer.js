/* 최씨네 축구 — 5 대 5 아케이드 축구 (옆에서 보는 중계 시점) */
import { THREE, Stage, Snd, loadModels, makeAthlete, poseAthlete, ring, glow, crowdTex, boardTex, canvasTex, clamp, lerp, FONT } from './engine.js';
const HL = 32, HW = 20, GWID = 3.1, GHT = 2.35, BR = .24, G = 15, HALF = 80;
const DIF = [{ n: '쉬움', sp: .8, shoot: 1.2, err: 1.9, save: .5, steal: .45, react: .3 }, { n: '보통', sp: .9, shoot: 1.8, err: 1.15, save: .68, steal: .85, react: .2 }, { n: '어려움', sp: 1, shoot: 2.4, err: .65, save: .82, steal: 1.3, react: .12 }];
const FORM = [['gk', -30, 0], ['df', -17, -8.5], ['df', -17, 8.5], ['mf', -5, 0], ['fw', 7, 0]];
const KITS = [
  { shirt: '#e03131', shorts: '#f8f9fa', socks: '#e03131', shoe: '#ffd43b', numc: '#ffffff', trim: '#ffffff' },
  { shirt: '#1c3faa', shorts: '#1c3faa', socks: '#f8f9fa', shoe: '#f8f9fa', numc: '#ffd43b', trim: '#ffd43b' }];
const GKK = [{ shirt: '#fcc419', shorts: '#212529', socks: '#fcc419', shoe: '#111111', numc: '#212529', trim: '#212529' }, { shirt: '#2f9e44', shorts: '#212529', socks: '#2f9e44', shoe: '#111111', numc: '#ffffff', trim: '#212529' }];
const SKIN = ['#f1c9a0', '#e0ac69', '#c68642', '#8d5524', '#ffdbac'], HAIR = ['#1b130c', '#3b2a1a', '#120c08', '#5a3a1c', '#2a1d14'], HEADS = ['Beach', 'Casual', 'Casual2', 'Punk'];
const NUMS = [[1, 4, 5, 8, 10], [1, 3, 6, 7, 9]];
const rnd = (a, b) => a + Math.random() * (b - a), gauss = () => { let s = 0; for (let i = 0; i < 4; i++) s += Math.random(); return (s - 2) * 1.2; };
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export function mountSoccer(el, api, base) {
  const st = new Stage(el, api, { accent: '#1f8a5b', colA: KITS[0].shirt, colB: KITS[1].shirt, fov: 27, mmH: 104, onAudio: () => snd.on() });
  const snd = new Snd(api.sfx), K = st.K, sc = st.scene, cam = st.cam, data = () => api.data('soccer');
  let dif = clamp(data().dif | 0, 0, 2), D = DIF[dif], built = false, G_ = null, camX = 0;
  sc.background = new THREE.Color('#0a1022'); sc.fog = new THREE.Fog('#0a1022', 80, 190);

  /* ---------- 경기장 ---------- */
  function build() {
    if (built) return; built = true;
    const PX = 24, MW = HL * 2 + 16, MH = HW * 2 + 14;
    const pitch = canvasTex(MW * PX, MH * PX, (c, w, h) => { const X = x => (x + MW / 2) * PX, Z = z => (z + MH / 2) * PX; c.fillStyle = '#2b8a3b'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f9440'; c.fillRect(X(-HL), Z(-HW), HL * 2 * PX, HW * 2 * PX);
      for (let i = 0; i < 16; i++) { if (i % 2) continue; c.fillStyle = 'rgba(140,230,120,.17)'; c.fillRect(X(-HL + i * 4), Z(-HW), 4 * PX, HW * 2 * PX); }
      for (let j = 0; j < 8; j++) { if (j % 2) continue; c.fillStyle = 'rgba(0,45,10,.07)'; c.fillRect(X(-HL), Z(-HW + j * 5), HL * 2 * PX, 5 * PX); }
      let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 60000; i++) { c.fillStyle = r() < .5 ? 'rgba(200,255,170,.07)' : 'rgba(0,50,10,.09)'; c.fillRect(r() * w, r() * h, 2, 5); }
      c.strokeStyle = 'rgba(255,255,255,.93)'; c.lineWidth = .16 * PX; c.strokeRect(X(-HL), Z(-HW), HL * 2 * PX, HW * 2 * PX); c.beginPath(); c.moveTo(X(0), Z(-HW)); c.lineTo(X(0), Z(HW)); c.stroke(); c.beginPath(); c.arc(X(0), Z(0), 6 * PX, 0, 7); c.stroke();
      for (const d of [1, -1]) { c.strokeRect(X(d > 0 ? HL - 10 : -HL), Z(-10), 10 * PX, 20 * PX); c.strokeRect(X(d > 0 ? HL - 4 : -HL), Z(-5.5), 4 * PX, 11 * PX); c.beginPath(); c.arc(X(d * (HL - 7.5)), Z(0), 5 * PX, d > 0 ? Math.PI * .67 : -Math.PI * .33, d > 0 ? Math.PI * 1.33 : Math.PI * .33); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(X(d * (HL - 7.5)), Z(0), .22 * PX, 0, 7); c.fill(); }
      c.fillStyle = '#fff'; c.beginPath(); c.arc(X(0), Z(0), .3 * PX, 0, 7); c.fill(); }, { aniso: 8 });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(MW, MH), new THREE.MeshStandardMaterial({ map: pitch, roughness: .95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; sc.add(ground);
    const apron = new THREE.Mesh(new THREE.PlaneGeometry(300, 220), new THREE.MeshStandardMaterial({ color: '#1d5c2b', roughness: 1 })); apron.rotation.x = -Math.PI / 2; apron.position.y = -.03; sc.add(apron);
    const bt = boardTex([['최씨네 게임장', '#0b3d91'], ['CHOI ARCADE', '#c92a2a'], ['공부하고 한 판!', '#f08c00', '#1a1206'], ['최씨네 컵', '#0b3d91'], ['페어 플레이', '#2b8a3e'], ['CHOI ARCADE', '#10152a'], ['다 같이 즐겁게', '#c92a2a'], ['최씨네 게임장', '#0b3d91']]), bm = new THREE.MeshBasicMaterial({ map: bt, toneMapped: false });
    const b1 = new THREE.Mesh(new THREE.PlaneGeometry(MW, 1.15), bm); b1.position.set(0, .58, -HW - 5); sc.add(b1);
    for (const d of [1, -1]) { const b2 = new THREE.Mesh(new THREE.PlaneGeometry(MH - 6, 1.15), bm); b2.rotation.y = -d * Math.PI / 2; b2.position.set(d * (HL + 6.5), .58, 0); sc.add(b2); }
    const ct = crowdTex(230, 26, ['#e03131', '#f8f9fa', '#1c3faa', '#ffd43b', '#495057', '#e03131', '#f8f9fa']); crowdM = new THREE.MeshStandardMaterial({ map: ct, roughness: 1, color: '#6c7696' });
    const s1 = new THREE.Mesh(new THREE.PlaneGeometry(MW + 70, 30), crowdM); s1.rotation.x = -.92; s1.position.set(0, 9.6, -HW - 17.5); sc.add(s1);
    for (const d of [1, -1]) { const s2 = new THREE.Mesh(new THREE.PlaneGeometry(MH + 30, 30), crowdM); s2.rotation.order = 'YXZ'; s2.rotation.y = -d * Math.PI / 2; s2.rotation.x = -.92; s2.position.set(d * (HL + 19), 9.6, 0); sc.add(s2); }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(260, 2, 26), new THREE.MeshStandardMaterial({ color: '#0b1020' })); roof.position.set(0, 24, -HW - 32); sc.add(roof);
    for (const x of [-60, -20, 20, 60]) { const g = glow('#fff8e0', 22); g.position.set(x, 24, -HW - 24); sc.add(g); for (let i = -2; i <= 2; i++) { const d = glow('#ffffff', 3.2); d.position.set(x + i * 2.2, 23.2, -HW - 23.5); sc.add(d); } }
    // 골대
    const post = new THREE.MeshStandardMaterial({ color: '#fff', roughness: .35 });
    const cyl = (a, b) => { const d = new THREE.Vector3().subVectors(b, a), m = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, d.length(), 10), post); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); m.castShadow = true; sc.add(m); };
    const nt = canvasTex(256, 256, c => { c.clearRect(0, 0, 256, 256); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; for (let i = 0; i <= 256; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } }, { repeat: [3, 1.2] });
    const nm = new THREE.MeshBasicMaterial({ map: nt, transparent: true, side: THREE.DoubleSide, depthWrite: false, opacity: .8 }), gd = 2.1;
    for (const d of [1, -1]) { const gx = d * HL; cyl(new THREE.Vector3(gx, 0, -GWID), new THREE.Vector3(gx, GHT, -GWID)); cyl(new THREE.Vector3(gx, 0, GWID), new THREE.Vector3(gx, GHT, GWID)); cyl(new THREE.Vector3(gx, GHT, -GWID), new THREE.Vector3(gx, GHT, GWID));
      const back = new THREE.Mesh(new THREE.PlaneGeometry(GWID * 2, Math.hypot(GHT, gd)), nm); back.position.set(gx + d * gd / 2, GHT / 2, 0); back.rotation.order = 'YXZ'; back.rotation.y = d * Math.PI / 2; back.rotation.x = -Math.atan2(gd, GHT); sc.add(back);
      for (const s of [1, -1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(d * gd, 0); sh.lineTo(0, GHT); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), nm); m.position.set(gx, 0, s * GWID); sc.add(m); } }
    // 조명
    sc.add(new THREE.HemisphereLight('#cfe0ff', '#1f4a25', 1.15));
    const sun = st.sun = new THREE.DirectionalLight('#fff4dd', 2.6); sc.add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 28, bottom: -28, near: 10, far: 140 }); sun.shadow.bias = -.0005; sun.shadow.radius = 3;
    const fill = new THREE.DirectionalLight('#bcd4ff', .8); fill.position.set(40, 30, -30); sc.add(fill); const rim = new THREE.DirectionalLight('#ffffff', .9); rim.position.set(0, 20, -60); sc.add(rim);
    // 공
    const ballT = canvasTex(256, 128, c => { c.fillStyle = '#fbfbfb'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#1b2030'; for (const [x, y] of [[32, 32], [96, 20], [160, 36], [224, 24], [64, 80], [128, 70], [192, 84], [16, 104], [250, 100], [128, 118]]) { c.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283 - 1.57; c.lineTo(x + Math.cos(a) * 13, y + Math.sin(a) * 13); } c.fill(); } });
    ballM = new THREE.Mesh(new THREE.SphereGeometry(BR * 1.25, 20, 14), new THREE.MeshStandardMaterial({ map: ballT, roughness: .4 })); ballM.castShadow = true; sc.add(ballM);
    meRing = ring('#ffd43b', .85); sc.add(meRing); toRing = ring('#5fd8ff', .7); toRing.visible = false; sc.add(toRing);
  }
  let crowdM = null, ballM = null, meRing = null, toRing = null;
  st.onLayout = () => { cam.fov = st.W / st.H > 1.9 ? 27 : 31; cam.updateProjectionMatrix(); };

  /* ---------- 경기 ---------- */
  function newGame() {
    if (G_) G_.P.forEach(p => sc.remove(p.mesh));
    const P = [];
    for (let t = 0; t < 2; t++) FORM.forEach(([role, hx, hz], i) => { const kit = role === 'gk' ? GKK[t] : KITS[t], sk = (i * 3 + t * 2 + 1) % 5;
      const mesh = makeAthlete({ ...kit, n: NUMS[t][i], skin: SKIN[sk], hair: HAIR[(i + t * 2) % 5], head: HEADS[(i + t) % 4], body: 'Casual2', legs: 'Beach', feet: 'Casual', h: 1.8 }); mesh.scale.setScalar(1.42); sc.add(mesh);
      P.push({ t, i, role, hx: t ? -hx : hx, hz: t ? -hz : hz, x: 0, z: 0, vx: 0, vz: 0, face: t ? -Math.PI / 2 : Math.PI / 2, mesh, a: { ph: Math.random() * 6, amp: 0, time: Math.random() * 9 }, act: null, actT: 0, actD: 1, stun: 0, cool: 0, hold: 0, dive: 0 }); });
    G_ = { P, ball: { x: 0, y: BR, z: 0, vx: 0, vy: 0, vz: 0, owner: null, to: null, last: null, shot: 0, spin: 0 }, score: [0, 0], half: 0, time: HALF, phase: 'kick', pt: 0, me: P[4], kickTeam: 0, charge: 0, stam: 1, shots: 0, saves: 0, swT: 0, lastGoal: null };
    kickoff(0, true);
  }
  function kickoff(team, first) {
    const g = G_; g.kickTeam = team; g.P.forEach(p => { const own = p.t ? 1 : -1; p.x = p.role === 'fw' ? own * 7 : p.role === 'mf' ? own * 11 : p.hx; p.z = p.role === 'mf' ? (p.t === team ? 4 : 0) : p.hz; if (p.role === 'fw' && p.t === team) { p.x = own * .7; p.z = 0; } p.vx = p.vz = 0; p.face = p.t ? -Math.PI / 2 : Math.PI / 2; p.act = null; p.stun = 0; p.cool = 0; p.dive = 0; });
    const b = g.ball; Object.assign(b, { x: 0, y: BR, z: 0, vx: 0, vy: 0, vz: 0, owner: null, to: null, shot: 0 });
    const fw = g.P.find(p => p.t === team && p.role === 'fw'); b.owner = fw; if (team === 0) g.me = fw;
    g.phase = 'kick'; g.pt = first ? 1.5 : 1.2; g.charge = 0; st.clearInput(); st.banner(first ? '킥오프!' : g.half ? '후반전' : '킥오프!', first ? '오른쪽 골대에 넣어요' : '', 1100); snd.whistle();
  }
  const mates = p => G_.P.filter(q => q.t === p.t && q !== p), foes = p => G_.P.filter(q => q.t !== p.t);
  const goalX = t => t ? -HL : HL;
  function kick(p, tx, tz, speed, h, shot) {
    const b = G_.ball, dx = tx - b.x, dz = tz - b.z, d = Math.hypot(dx, dz) || 1, T = d / speed; b.owner = null; b.vx = dx / d * speed; b.vz = dz / d * speed; b.vy = Math.max(0, (h - BR) / T + G / 2 * T); if (!shot) b.vy = Math.min(b.vy, 3.2);
    b.last = p; b.shot = shot ? 1.6 : 0; p.cool = .45; p.act = 'kick'; p.actT = .1; p.actD = .34; p.face = Math.atan2(dx, dz); snd.kick(clamp(speed / 30, .2, 1));
  }
  function pass(p, dx, dz) {
    const g = G_, c = mates(p).filter(q => q.role !== 'gk' || p.role !== 'gk'); let best = null, bs = -9; const dl = Math.hypot(dx, dz) || 1;
    for (const q of c) { const ex = q.x - p.x, ez = q.z - p.z, d = Math.hypot(ex, ez); if (d < 3) continue; const cos = (ex * dx + ez * dz) / (d * dl); let s = cos * 1.6 - Math.abs(d - 13) * .035 + (q.role === 'gk' ? -1.2 : 0); const nf = Math.min(...foes(p).map(f => dist(f, q))); s += Math.min(nf, 6) * .05; if (s > bs) { bs = s; best = q; } }
    if (!best) return false; const d = dist(p, best), sp = clamp(9 + d * .8, 12, 23), T = d / sp; kick(p, best.x + best.vx * T * .8, best.z + best.vz * T * .8, sp, BR + .1, false); g.ball.to = best; if (p.t === 0 && best.role !== 'gk') g.me = best; return true;
  }
  function shoot(p, power, aimZ) {
    const g = G_, gx = goalX(p.t), d = Math.abs(gx - p.x), gk = g.P.find(q => q.t !== p.t && q.role === 'gk'), over = power > .93;
    let tz = aimZ != null ? aimZ : (gk.z > 0 ? -1 : 1) * rnd(1.5, 2.5); const err = (p.t === 0 ? .55 : D.err) * (.35 + d * .045) * (over ? 1.9 : 1); tz += gauss() * err;
    const h = .5 + power * 1.45 + (over ? 1.1 : 0) + Math.abs(gauss()) * err * .35; kick(p, gx + (p.t ? -1 : 1) * .6, tz, 17 + 13 * power, h, true); g.ball.shotD = d; if (p.t === 0) g.shots++; snd.ooh();
  }
  function steal(p, o, hard) { const b = G_.ball; b.owner = null; b.to = null; const a = p.face + rnd(-.5, .5), sp = hard ? 7 : 4; b.vx = Math.sin(a) * sp; b.vz = Math.cos(a) * sp; b.vy = hard ? 2 : .5; b.last = p; b.shot = 0; o.stun = hard ? .9 : .45; o.cool = hard ? 1 : .6; snd.kick(.4); }
  function move(p, dx, dz, speed, dt, turn) {
    const l = Math.hypot(dx, dz); let tx = 0, tz = 0; if (l > .01) { tx = dx / l * speed; tz = dz / l * speed; }
    const k = Math.min(1, dt * (speed > 7 ? 7 : 10)); p.vx += (tx - p.vx) * k; p.vz += (tz - p.vz) * k; p.x += p.vx * dt; p.z += p.vz * dt;
    p.x = clamp(p.x, -HL - 1.5, HL + 1.5); p.z = clamp(p.z, -HW - 1.5, HW + 1.5);
    const sp = Math.hypot(p.vx, p.vz); if (sp > .6 || turn != null) { const want = turn != null ? turn : Math.atan2(p.vx, p.vz); let da = ((want - p.face + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; p.face += da * Math.min(1, dt * 12); }
  }
  function goTo(p, x, z, speed, dt, stopR) { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < (stopR || .4)) { move(p, 0, 0, 0, dt); return d; } move(p, dx, dz, Math.min(speed, d * 4 + 1), dt); return d; }

  function aiKeeper(p, dt) {
    const g = G_, b = g.ball, gx = goalX(1 - p.t), dir = p.t ? -1 : 1, lineX = gx + dir * 1.1, spd = 6.2 * (p.t ? D.sp + .08 : .95);
    if (b.owner === p) { p.hold -= dt; move(p, 0, 0, 0, dt, p.t ? -Math.PI / 2 : Math.PI / 2); if (p.hold <= 0) { const c = mates(p).filter(q => q.role !== 'gk').sort((a, c2) => Math.min(...foes(p).map(f => dist(f, c2))) - Math.min(...foes(p).map(f => dist(f, a))))[0]; const d = dist(p, c), sp = clamp(10 + d * .7, 14, 26); kick(p, c.x, c.z, sp, 1.6 + d * .05, false); b.to = c; if (p.t === 0) g.me = c; } return; }
    // 슛이 오면 막을 자리로
    if (b.shot > 0 && Math.sign(b.vx) === -dir && Math.abs(b.vx) > 5) { const T = (lineX - b.x) / b.vx; if (T > 0 && T < 1.5) { p.dive += dt; const cz = clamp(b.z + b.vz * T, -GWID - .6, GWID + .6); if (p.dive > (p.t ? D.react : .18)) { const dz = cz - p.z; if (Math.abs(dz) > 1.1 && p.act !== 'dive') { p.act = 'dive'; p.actT = 0; p.actD = .7; p.a.dir = Math.sign(dz) * (p.t ? 1 : -1); } const v = clamp(dz * 9, -9.2, 9.2); p.vz = v; p.vx = 0; p.z += v * dt; } return; } }
    p.dive = 0;
    const db = Math.hypot(b.x - gx, b.z); if (!b.owner && db < 8.5 && Math.hypot(b.vx, b.vz) < 9 && Math.abs(b.z) < 9) { goTo(p, b.x, b.z, spd * 1.25, dt, .2); return; }
    const k = clamp(1 - db / 30, .15, 1); goTo(p, lineX + dir * Math.min(2.2, db * .06) * (1 - k), clamp(b.z * .32, -2.5, 2.5), spd, dt, .25);
    if (Math.hypot(p.vx, p.vz) < 1) p.face += (((p.t ? -Math.PI / 2 : Math.PI / 2) - p.face)) * Math.min(1, dt * 8);
  }
  function aiField(p, dt, isMe) {
    const g = G_, b = g.ball, sp = 6.3 * (p.t ? D.sp : .93), own = b.owner, dir = p.t ? -1 : 1, gx = goalX(p.t);
    if (own === p) { // 공을 가진 컴퓨터
      const dg = Math.hypot(gx - p.x, p.z), near = foes(p).filter(f => f.role !== 'gk').map(f => [dist(f, p), f]).sort((a, c) => a[0] - c[0])[0];
      if (dg < 16 && Math.abs(p.z) < 11 && Math.random() < dt * D.shoot * (dg < 10 ? 2 : 1)) { shoot(p, rnd(.5, .88)); return; }
      if (near && near[0] < 2.6 && Math.random() < dt * 2.6) { if (pass(p, dir, (Math.random() - .5) * 1.2)) return; }
      let tx = gx - dir * 6, tz = clamp(p.z * .5, -5, 5); let dx = tx - p.x, dz = tz - p.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      if (near && near[0] < 5) { const f = near[1], ax = f.x - p.x, az = f.z - p.z; if (ax * dir > -1) { const side = (az * dx - ax * dz) > 0 ? -1 : 1; dx += -dz * side * .9; dz += dx * side * .9; } }
      move(p, dx, dz, sp * .93, dt); return;
    }
    const myTeamHas = own ? own.t === p.t : (b.to && b.to.t === p.t);
    if (b.to === p && !own) { goTo(p, b.x + b.vx * .15, b.z + b.vz * .15, sp * 1.15, dt, .1); return; }
    if (myTeamHas) { // 공격 자리 잡기
      const adv = clamp(b.x * dir, -HL, HL), fx = p.role === 'fw' ? clamp(adv + 9, -4, HL - 7) : p.role === 'mf' ? clamp(adv + 1, -12, HL - 13) : clamp(adv - 13, -HL + 9, 8);
      const zz = p.role === 'df' ? p.hz * .9 : p.role === 'fw' ? (b.z > 0 ? -5.5 : 5.5) + Math.sin(p.a.time * .7) * 2 : -b.z * .35 + Math.sin(p.a.time * .5 + 1) * 3;
      goTo(p, fx * dir, zz, sp * .9, dt, .8); return;
    }
    // 수비: 공에 가장 가까운 한 명이 압박, 나머지는 자리 지키기
    const fld = g.P.filter(q => q.t === p.t && q.role !== 'gk'), bx = b.x + b.vx * .25, bz = b.z + b.vz * .25, order = fld.slice().sort((a, c) => Math.hypot(a.x - bx, a.z - bz) - Math.hypot(c.x - bx, c.z - bz));
    if (order[0] === p || (order[1] === p && !own)) {
      if (own) { const ogx = goalX(own.t), tx = own.x + Math.sign(ogx - own.x) * .5, d = goTo(p, tx, own.z, sp * 1.05, dt, .2); if (d < 1.1 && own.stun <= 0 && p.cool <= 0 && Math.random() < dt * (p.t ? D.steal : 1.0) * (isMe ? .9 : 1)) { steal(p, own, false); p.cool = .2; } }
      else goTo(p, bx, bz, sp * 1.12, dt, .1);
      return;
    }
    const ownGx = goalX(1 - p.t), sh = clamp(b.x * .5, -HL * .5, HL * .5), hx = p.hx * .85 + sh + (ownGx - b.x) * .12, hz = p.hz * .75 + b.z * .3;
    goTo(p, clamp(hx, -HL + 3, HL - 3), hz, sp * .85, dt, .7);
  }
  function human(p, dt) {
    const g = G_, b = g.ball, [sx, sy, mag] = st.stick(), run = st.btn.C && g.stam > .05 && mag > .2; g.stam = clamp(g.stam + (run ? -.3 : .22) * dt, 0, 1);
    const sp = (run ? 8.3 : 6.4) * (b.owner === p ? .93 : 1);
    if (p.act === 'slide') { move(p, Math.sin(p.face), Math.cos(p.face), 9.6 * (1 - p.actT / p.actD * .6), dt, p.face); const o = b.owner; if (o && o.t !== p.t && dist(p, o) < 1.35 && o.stun <= 0) steal(p, o, true); else if (!o && dist(p, b) < 1 && b.y < .8) { b.vx = Math.sin(p.face) * 9; b.vz = Math.cos(p.face) * 9; b.last = p; } return; }
    if (p.stun > 0) { move(p, 0, 0, 0, dt); return; }
    move(p, sx, sy, sp * mag, dt);
    if (b.owner === p) {
      st.labels('슛<small>길게: 강슛</small>', '패스', '달리기');
      if (st.btn.A) { g.charge = Math.min(1, g.charge + dt / .85); st.hit.A = 0; }
      else if (g.charge > 0 || st.took('A')) { const pw = Math.max(.32, g.charge); g.charge = 0; st.rel.A = 0; shoot(p, pw, Math.abs(sy) > .35 ? Math.sign(sy) * 2.2 : null); }
      if (st.take('B')) { const fx = mag > .3 ? sx : Math.sin(p.face), fz = mag > .3 ? sy : Math.cos(p.face); pass(p, fx, fz); }
    } else {
      g.charge = 0; st.labels('태클', '선수<br>바꾸기', '달리기');
      if (st.take('A') && p.cool <= 0) { p.act = 'slide'; p.actT = 0; p.actD = .55; p.cool = 1.0; if (mag > .3) p.face = Math.atan2(sx, sy); snd.hiss(.25, .2, 'lowpass', 700); }
      if (st.take('B')) switchMe(true);
      const o = b.owner; if (o && o.t !== p.t && dist(p, o) < 1.0 && o.stun <= 0 && p.cool <= 0 && Math.random() < dt * 1.1) { steal(p, o, false); p.cool = .2; }
      st.rel.A = 0;
    }
  }
  function switchMe(force) { const g = G_, b = g.ball, c = g.P.filter(q => q.t === 0 && q.role !== 'gk' && q !== g.me).sort((a, d) => dist(a, b) - dist(d, b))[0]; if (!c) return; if (force || dist(c, b) + 5 < dist(g.me, b)) { g.me = c; g.swT = 0; } }

  function ballStep(dt) {
    const g = G_, b = g.ball, o = b.owner;
    if (o) { const f = o.role === 'gk' ? .35 : .62 + (Math.hypot(o.vx, o.vz) > 7 ? .12 : 0), tx = o.x + Math.sin(o.face) * f, tz = o.z + Math.cos(o.face) * f; b.vx = (tx - b.x) / Math.max(dt, .001); b.vz = (tz - b.z) / Math.max(dt, .001); b.x = tx; b.z = tz; b.y = o.role === 'gk' ? 1.05 : BR; b.vy = 0; b.shot = 0; b.to = null; if (o.stun > 0) { b.owner = null; b.vx = o.vx; b.vz = o.vz; } return; }
    b.shot = Math.max(0, b.shot - dt); b.vy -= G * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
    if (b.y < BR) { b.y = BR; if (b.vy < -2.5) { snd.bounce(clamp(-b.vy / 12, 0, 1)); b.vy = -b.vy * .52; } else b.vy = 0; const k = Math.exp(-1.15 * dt); b.vx *= k; b.vz *= k; } else { const k = Math.exp(-.12 * dt); b.vx *= k; b.vz *= k; }
    // 골 · 골대 · 벽
    if (Math.abs(b.x) > HL) { const side = Math.sign(b.x), inZ = Math.abs(b.z) < GWID - .12, inY = b.y < GHT - .1;
      if (inZ && inY) { if (Math.abs(b.x) > HL + .35) return goal(side > 0 ? 0 : 1); }
      else if (Math.abs(b.z) < GWID + .28 && b.y < GHT + .3 && Math.abs(b.x) < HL + .5 && b.vx * side > 0) { b.x = side * HL; b.vx = -b.vx * .55; b.vz += gauss() * 2; b.shot = 0; snd.clank(); st.banner('골대!', '', 700); snd.ooh(); }
      else if (b.vx * side > 0) { b.x = side * (HL + .1); b.vx = -b.vx * .5; b.shot = 0; b.to = null; } }
    if (Math.abs(b.z) > HW + .4) { b.z = Math.sign(b.z) * (HW + .4); b.vz = -b.vz * .5; b.to = null; }
    // 공 잡기 · 막기
    for (const p of g.P) { if (p.stun > 0 || p.cool > 0) continue; const d = dist(p, b), gk = p.role === 'gk', sp = Math.hypot(b.vx, b.vz);
      if (gk && b.shot > 0 && b.last && b.last.t !== p.t) { const reach = p.act === 'dive' ? 1.7 : 1.15; if (d < reach && b.y < 2.5) { const pr = Math.min(.97, (p.t ? D.save : .72) + clamp(((b.shotD || 0) - 13) * .04, 0, .6)); /* 먼 거리 슛일수록 잘 막는다 */ b.shot = 0; if (Math.random() < pr) { if (sp < 25 && Math.random() < .6) { b.owner = p; p.hold = .9; } else { b.vx = -b.vx * .4; b.vz = gauss() * 5 + Math.sign(b.z || 1) * 3; b.vy = 3; b.last = p; } snd.kick(.5); snd.cheer(); st.banner(p.t ? '막혔어요!' : '선방!', '', 800); if (p.t === 0) g.saves++; } p.cool = .3; } continue; }
      const r = b.to === p ? 1.35 : gk ? 1.15 : .9; if (d < r && b.y < (gk ? 2.2 : 1.1)) { if (sp < 17 || b.to === p || gk) { b.owner = p; b.to = null; b.last = p; if (gk) p.hold = .8; else if (p.t === 0) g.me = p; } else { b.vx *= -.35; b.vz = b.vz * .4 + gauss() * 2; b.vy = 2; b.shot = 0; b.last = p; p.cool = .3; snd.kick(.3); } break; } }
  }
  function goal(team) {
    const g = G_; g.score[team]++; g.phase = 'goal'; g.pt = 2.7; g.lastGoal = team; K('score').textContent = g.score[0] + ' - ' + g.score[1]; st.clearInput(); g.charge = 0;
    st.banner('골!!!', team === 0 ? '멋진 골이에요!' : '컴퓨터가 넣었어요', 2300); snd.whistle(); snd.cheer(); if (team === 0) api.sfx.tone([523, 659, 784, 1047], .1, 'triangle', .1);
    g.P.forEach(p => { p.act = p.t === team ? 'cheer' : 'sad'; p.actT = 0; p.actD = 9; });
  }
  function finish() {
    const g = G_, a = g.score[0], b = g.score[1], win = a > b, draw = a === b, m = dif + 1, d = data(); g.phase = 'end'; snd.whistle(true); snd.crowd(.3);
    const score = Math.max(0, a * 300 * m + (win ? 1500 * m : draw ? 400 * m : 0) - b * 50);
    api.save('soccer', win ? { w: (d.w || 0) + 1 } : draw ? { d: (d.d || 0) + 1 } : { l: (d.l || 0) + 1 }); const best = api.result('soccer', score);
    g.P.forEach(p => { p.act = (p.t === 0) === win && !draw ? 'cheer' : draw ? null : 'sad'; p.actT = 0; p.actD = 99; });
    setTimeout(() => { if (st.dead) return; st.showPlay(false); st.card(`<h3>${draw ? '비겼어요' : win ? '이겼어요!' : '아쉬워요'}</h3><p>${win ? '멋진 경기였어요.' : draw ? '한 골만 더 넣으면 이겨요.' : '다시 도전해 봐요.'}</p><div class="rows"><div><b>${a} : ${b}</b>나 : 컴퓨터</div><div><b>${g.shots}</b>슛</div><div><b>${g.saves}</b>우리 골키퍼 선방</div></div><div class="rows" style="grid-template-columns:1fr 1fr"><div><b>${score.toLocaleString('ko-KR')}</b>이번 점수</div><div><b>${best.toLocaleString('ko-KR')}</b>최고 점수</div></div><button class="go" data-a="retry">다시 하기</button><button class="go sub" data-a="menu">처음으로</button><button class="go sub" data-a="exit">그만하기</button>`); }, 1500);
  }

  let mmN = 0;
  st.tick = (dt, now) => {
    const g = G_; if (!g) return; const b = g.ball;
    if (dt > 0) {
      if (g.phase === 'kick') { g.pt -= dt; if (g.pt <= 0) g.phase = 'play'; }
      else if (g.phase === 'goal') { g.pt -= dt; if (g.pt <= 0) kickoff(1 - g.lastGoal); }
      else if (g.phase === 'half') { g.pt -= dt; if (g.pt <= 0) { g.half = 1; g.time = HALF; kickoff(1); } }
      if (g.phase === 'play') {
        g.time -= dt; if (g.time <= 0) { g.time = 0; if (g.half === 0) { g.phase = 'half'; g.pt = 2; st.banner('전반 끝', `${g.score[0]} : ${g.score[1]}`, 1700); snd.whistle(true); st.clearInput(); } else return finish(); }
        for (const p of g.P) { p.stun = Math.max(0, p.stun - dt); p.cool = Math.max(0, p.cool - dt); if (p.act) { p.actT += dt; if (p.actT >= p.actD) p.act = null; } }
        g.swT += dt; if (g.swT > .5 && (!b.owner || b.owner.t !== 0) && g.me.act !== 'slide' && !(b.to && b.to.t === 0)) switchMe(false);
        for (const p of g.P) { if (p.role === 'gk') aiKeeper(p, dt); else if (p === g.me) { if (p.act === 'kick' && p.actT < .2) move(p, 0, 0, 0, dt); else human(p, dt); } else if (p.stun > 0 || (p.act === 'kick' && p.actT < .22)) move(p, 0, 0, 0, dt); else aiField(p, dt, false); }
        for (let i = 0; i < g.P.length; i++) for (let j = i + 1; j < g.P.length; j++) { const a = g.P[i], c = g.P[j], dx = c.x - a.x, dz = c.z - a.z, d = Math.hypot(dx, dz); if (d < .75 && d > .001) { const k = (.75 - d) / 2 / d; a.x -= dx * k; a.z -= dz * k; c.x += dx * k; c.z += dz * k; } }
        ballStep(dt);
      } else if (g.phase !== 'end') { for (const p of g.P) { p.vx *= .85; p.vz *= .85; if (p.act) p.actT += dt; } if (g.phase === 'goal') { b.vy -= G * dt; b.x += b.vx * dt; b.y = Math.max(BR, b.y + b.vy * dt); b.z += b.vz * dt; b.vx *= .94; b.vz *= .94; if (Math.abs(b.x) > HL + 1.7) { b.x = Math.sign(b.x) * (HL + 1.7); b.vx = 0; } } else if (b.owner) ballStep(dt); }
      else for (const p of g.P) { p.vx *= .85; p.vz *= .85; }
      // 자세
      for (const p of g.P) { const sp = Math.hypot(p.vx, p.vz), a = p.a; a.time += dt; a.amp = lerp(a.amp, clamp(sp / 6.6, 0, 1.12), Math.min(1, dt * 10)); a.ph += sp * dt * 1.75; a.act = p.act; a.t = p.act ? p.actT / p.actD : 0; a.keeper = p.role === 'gk' && !p.act && sp < 3 && b.owner !== p; a.crouch = a.keeper ? .16 : 0; a.wide = a.keeper ? .25 : 0; a.lean = p.stun > 0 ? .5 : null;
        p.mesh.position.set(p.x, 0, p.z); p.mesh.rotation.y = p.face; poseAthlete(p.mesh, a, dt); }
    }
    ballM.position.set(b.x, b.y + .06, b.z); const bs = Math.hypot(b.vx, b.vz); if (bs > .2) { ballM.rotateOnWorldAxis(new THREE.Vector3(b.vz / bs, 0, -b.vx / bs), bs * (dt || 0) / BR * .8); }
    meRing.position.set(g.me.x, .05, g.me.z); meRing.visible = g.phase !== 'end'; toRing.visible = !!(b.to && b.to.t === 0 && !b.owner); if (toRing.visible) toRing.position.set(b.to.x, .05, b.to.z);
    // 카메라 (높이 고정, 좌우로만)
    const tx = clamp(b.x * .9, -HL + 11, HL - 11); camX = lerp(camX, tx, Math.min(1, (dt || .016) * 3.2)); const wide = st.W / st.H < 1.9; cam.position.set(camX, wide ? 17 : 14.5, wide ? 39 : 33.5); cam.lookAt(camX, .5, -2.2);
    st.sun.position.set(camX - 22, 55, 30); st.sun.target.position.set(camX, 0, 0);
    if (st.playing) { const t = Math.ceil(g.time), tm = K('time'); const tx2 = `${g.half ? '후반' : '전반'} ${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; if (tm.textContent !== tx2) { tm.textContent = tx2; tm.classList.toggle('low', g.half === 1 && t <= 15); }
      st.tagAt(g.phase === 'end' ? null : new THREE.Vector3(g.me.x, 2.95, g.me.z), (api.player() && api.player().name) || '나');
      const pw = K('pw'); pw.hidden = g.charge <= 0; if (g.charge > 0) K('pwF').style.width = Math.round(g.charge * 100) + '%';
      st.root.querySelector('[data-b=C]').style.opacity = .45 + .55 * g.stam;
      if (++mmN % 3 === 0) minimap(); }
  };
  function minimap() { const g = G_, cv = K('mm'), c = cv.getContext('2d'), w = cv.width, h = cv.height, X = x => (x + HL) / (HL * 2) * (w - 8) + 4, Z = z => (z + HW) / (HW * 2) * (h - 8) + 4; c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(20,90,45,.72)'; c.beginPath(); c.roundRect(0, 0, w, h, 12); c.fill(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.strokeRect(4, 4, w - 8, h - 8); c.beginPath(); c.moveTo(w / 2, 4); c.lineTo(w / 2, h - 4); c.stroke(); c.beginPath(); c.arc(w / 2, h / 2, 14, 0, 7); c.stroke();
    for (const p of g.P) { c.fillStyle = p === g.me ? '#ffd43b' : p.t ? '#74a5ff' : '#ff6b6b'; c.beginPath(); c.arc(X(p.x), Z(p.z), p === g.me ? 6.5 : 4.5, 0, 7); c.fill(); } c.fillStyle = '#fff'; c.beginPath(); c.arc(X(g.ball.x), Z(g.ball.z), 3.2, 0, 7); c.fill(); }

  /* ---------- 메뉴 ---------- */
  function menu() {
    st.showPlay(false); const d = data();
    st.card(`<h3>최씨네 축구</h3><p>5 대 5로 겨루는 신나는 축구! 오른쪽 골대에 공을 넣어요.</p>
      <div class="how"><div><b>움직이기</b>화면 왼쪽을 누른 채 끌어요</div><div><b>슛</b>길게 누를수록 세게 차요</div><div><b>패스</b>우리 편에게 보내요</div><div><b>수비</b>태클로 공을 빼앗아요</div></div>
      <div class="difs" role="group" aria-label="컴퓨터 실력">${DIF.map((x, i) => `<button class="dif${dif === i ? ' on' : ''}" data-a="dif" data-d="${i}" aria-pressed="${dif === i}">${x.n}</button>`).join('')}</div>
      <button class="go" data-a="start">경기 시작</button><p>${d.w || 0}승 ${d.d || 0}무 ${d.l || 0}패 · 전후반 ${HALF}초씩</p>`);
  }
  function start() {
    if (api.round && !api.round('한 경기')) return;
    snd.on(); st.card('<h3>최씨네 축구</h3><p>선수들이 경기장에 들어오고 있어요…</p><div class="ld"><i data-k="ld"></i></div>');
    loadModels(base).then(() => { if (st.dead) return; D = DIF[dif]; api.save('soccer', { dif }); build(); newGame(); K('nA').textContent = '최씨네'; K('score').textContent = '0 - 0'; st.card(null); st.showPlay(true); snd.crowdStart(); })
      .catch(() => { if (!st.dead) st.card('<h3>불러오지 못했어요</h3><p>인터넷 연결을 확인하고 다시 눌러 주세요.</p><button class="go" data-a="menu">처음으로</button>'); });
  }
  st.onClick = (a, t) => { if (a === 'dif') { dif = +t.dataset.d; menu(); } else if (a === 'start' || a === 'retry') start(); else if (a === 'menu' || a === 'quit') { st.paused = false; snd.crowdStop(); if (G_) G_.phase = 'end'; menu(); } else if (a === 'exit') api.exit(); else if (a === 'pause') st.pause(); else if (a === 'resume') st.resume(); };
  st.onPause = on => snd.crowd(on ? .05 : .22);
  cam.position.set(0, 18, 42); cam.lookAt(0, .4, -1.5); menu();
  return { pause: () => st.pause(), onMute: on => snd.mute(on), destroy: () => { snd.destroy(); st.destroy(); }, _debug: () => ({ get G() { return G_; }, st }) };
}

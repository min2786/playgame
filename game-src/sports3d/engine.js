/* 최씨네 스포츠 3D 공용 엔진 — 선수 모델, 자세, 입력, 화면, 소리 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export { THREE };
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const FONT = getFont();
function getFont() { try { return getComputedStyle(document.body).fontFamily || 'sans-serif'; } catch (e) { return 'sans-serif'; } }

export function canvasTex(w, h, draw, opts = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = opts.aniso || 4; if (opts.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(opts.repeat[0], opts.repeat[1]); } return t;
}

/* ================= 선수 모델 ================= */
const SRC = {}; let loading = null;
const MODELS = ['Beach', 'Casual', 'Casual2', 'Punk'];
export function loadModels(base) {
  if (loading) return loading;
  const L = new GLTFLoader();
  loading = Promise.all(MODELS.map(n => L.loadAsync(base + n + '.glb'))).then(gs => {
    MODELS.forEach((n, i) => { const sc = gs[i].scene; sc.traverse(o => { if (o.isSkinnedMesh) { let g = o.geometry.clone(); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4); g.computeVertexNormals(); o.geometry = g; } }); sc.updateMatrixWorld(true); SRC[n] = sc; });
  }).catch(e => { loading = null; throw e; });
  return loading;
}
const slotOf = m => ['body', 'legs', 'feet', 'head'].find(k => (m.name + ' ' + (m.parent ? m.parent.name : '')).toLowerCase().includes(k));
const partsOf = (sc, key) => { const r = []; sc.traverse(o => { if (o.isSkinnedMesh && slotOf(o) === key) r.push(o); }); return r; };
const matCache = {};
const mat = (hex, rough) => matCache[hex + rough] || (matCache[hex + rough] = new THREE.MeshStandardMaterial({ color: hex, roughness: rough }));
const BONES = ['Hips', 'Abdomen', 'Torso', 'Chest', 'Neck', 'Head', 'UpperArmL', 'LowerArmL', 'HandL', 'UpperArmR', 'LowerArmR', 'HandR', 'UpperLegL', 'LowerLegL', 'FootL', 'UpperLegR', 'LowerLegR', 'FootR'];
/* o: {head, body, legs, feet, shirt, shorts, shoe, skin, hair, trim, socks, n, numc, h} */
export function makeAthlete(o) {
  const hd = o.head || 'Beach', base = SkeletonUtils.clone(SRC[hd]), bones = {}; base.traverse(b => { if (b.isBone) bones[b.name] = b; });
  base.updateMatrixWorld(true); let arm = null; const own = []; base.traverse(x => { if (x.isSkinnedMesh) { own.push(x); if (!arm) arm = x.parent; } });
  const use = { body: o.body || 'Casual2', legs: o.legs || 'Beach', feet: o.feet || 'Casual', head: hd };
  own.forEach(m => { const k = slotOf(m); if (k && use[k] !== hd) m.parent.remove(m); else m.userData.slot = k; });
  for (const k of ['body', 'legs', 'feet']) { if (use[k] === hd) continue; for (const s of partsOf(SRC[use[k]], k)) { const m = new THREE.SkinnedMesh(s.geometry, s.material); m.name = s.name; m.userData.slot = k; const bl = s.skeleton.bones.map(b => bones[b.name]), inv = s.skeleton.bones.map((sb, i) => new THREE.Matrix4().copy(bones[sb.name].matrixWorld).invert().multiply(sb.matrixWorld).multiply(s.skeleton.boneInverses[i])); arm.add(m); m.bind(new THREE.Skeleton(bl, inv), s.bindMatrix); } }
  const isSkin = n => /skin/i.test(n);
  base.traverse(m => { if (!m.isSkinnedMesh) return; m.castShadow = true; m.frustumCulled = false; const slot = m.userData.slot, n = (m.material && m.material.name) || ''; let c;
    if (isSkin(n)) c = o.skin; else if (/hair|eyebrow/i.test(n)) c = o.hair || '#1b130c'; else if (/^eye/i.test(n)) c = '#16110d'; else if (/earring/i.test(n)) c = o.skin;
    else if (slot === 'body') c = /white|grey/i.test(n) ? (o.trim || o.shirt) : o.shirt; else if (slot === 'legs') c = /white/i.test(n) ? (o.trim || '#ffffff') : o.shorts; else if (slot === 'feet') c = /white/i.test(n) ? '#f1f3f5' : (o.shoe || '#111111'); else c = '#' + m.material.color.getHexString();
    m.material = mat(c, isSkin(n) ? .62 : slot === 'feet' ? .45 : .7); });
  const root = new THREE.Group(); root.add(base); base.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(base), k = (o.h || 1.8) / (box.max.y - box.min.y); base.scale.multiplyScalar(k); base.position.y = -box.min.y * k; base.updateMatrixWorld(true);
  const rig = {}, inv = new THREE.Quaternion(); base.getWorldQuaternion(inv); inv.invert();
  for (const n of BONES) { const b = bones[n]; if (!b) continue; const w = new THREE.Quaternion(); b.getWorldQuaternion(w); rig[n] = { b, rl: b.quaternion.clone(), rw: inv.clone().multiply(w), tq: b.quaternion.clone(), on: false }; }
  const ws = new THREE.Vector3(); (bones.Chest || bones.Hips).getWorldScale(ws); const sc = 1 / ws.x;
  if (o.socks) for (const s of ['L', 'R']) { const bn = bones['LowerLeg' + s], ft = bones['Foot' + s]; if (!bn || !ft) continue; const len = ft.position.length(), g = new THREE.CylinderGeometry(.047 * sc, .04 * sc, len * .78, 10); g.translate(0, len * .58, 0); const m = new THREE.Mesh(g, mat(o.socks, .7)); m.castShadow = true; m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ft.position.clone().normalize()); bn.add(m); }
  if (o.n != null && bones.Chest) { const tex = canvasTex(128, 128, c => { c.clearRect(0, 0, 128, 128); c.fillStyle = o.numc || '#fff'; c.font = '900 96px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(o.n), 64, 70); });
    const q = rig.Chest.rw.clone().invert(), nm = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: .7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6 });
    for (const s of [1, -1]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(.2 * sc, .2 * sc), nm), g = new THREE.Group(); g.quaternion.copy(q); pl.position.set(0, (s > 0 ? .02 : .06) * sc, s * (s > 0 ? .112 : .118) * sc); if (s < 0) pl.rotation.y = Math.PI; g.add(pl); bones.Chest.add(g); } }
  root.userData = { rig, base, baseY: base.position.y, hand: bones.HandR, handL: bones.HandL, foot: bones.FootR, head: bones.Head, ry: 0, rx: 0, rz: 0 };
  return root;
}
const Q = new THREE.Quaternion(), E = new THREE.Euler(), T = new THREE.Quaternion();
function S(rig, name, x, y, z, order) { const r = rig[name]; if (!r) return; E.set(x || 0, y || 0, z || 0, order || 'XYZ'); Q.setFromEuler(E); T.copy(r.rw).invert().multiply(Q).multiply(r.rw); r.tq.copy(r.rl).multiply(T); r.on = true; }
const ARM = (rig, sd, x, z, e, y) => { const sg = sd === 'L' ? 1 : -1; S(rig, 'UpperArm' + sd, x, (y || 0) * sg, -sg * z, 'ZXY'); S(rig, 'LowerArm' + sd, 0, -sg * e, 0); };
/* a: {ph, amp, crouch, lean, wide, act, t, dribble, defend, keeper, time}
   축: x(+) = 몸은 앞으로 숙임·다리는 뒤로 / 팔 z(+) = 내림 */
export function poseAthlete(p, a, dt) {
  const u = p.userData, rig = u.rig, s = Math.sin(a.ph || 0), c = Math.cos(a.ph || 0), amp = a.amp == null ? 0 : a.amp, cr = a.crouch || 0, tm = a.time || 0;
  for (const n in rig) rig[n].on = false;
  let ry = Math.abs(c) * .035 * amp - cr * .13, rx = 0, rz = 0; const br = Math.sin(tm * 2.2) * .02 * (1 - amp);
  S(rig, 'Hips', 0, s * .12 * amp, 0); S(rig, 'Abdomen', (a.lean == null ? .05 + .12 * amp : a.lean) + cr * .22 + br, -s * .1 * amp, 0); S(rig, 'Chest', .06 + br, -s * .14 * amp, 0); S(rig, 'Head', -.1 - cr * .12 - .06 * amp, 0, 0);
  for (const [sd, sg] of [['L', 1], ['R', -1]]) { const q = sg > 0 ? s : -s, cq = sg > 0 ? c : -c;
    S(rig, 'UpperLeg' + sd, -q * .95 * amp - cr * .75, 0, sg * ((a.wide || 0) * .6 + .02)); S(rig, 'LowerLeg' + sd, (Math.max(0, cq) * 1.3 + .1) * amp + cr * 1.35 + .04, 0, 0); S(rig, 'Foot' + sd, -.15 * amp - cr * .5, 0, 0);
    ARM(rig, sd, q * .9 * amp, 1.22 - .04 * amp, .22 + 1.0 * amp); }
  const t = a.t || 0, act = a.act;
  if (a.defend) { ARM(rig, 'L', -.3, .42, .35); ARM(rig, 'R', -.3, .42, .35); }
  if (a.keeper) { ARM(rig, 'L', -.45, .6, .55); ARM(rig, 'R', -.45, .6, .55); }
  if (a.dribble) { const d = Math.sin(a.dph || 0); ARM(rig, 'R', -.62 + .2 * d, 1.0, .25 + .3 * d); }
  if (act === 'kick') { const w = t < .4 ? t / .4 : 1, f = t < .4 ? 0 : Math.min(1, (t - .4) / .25);
    S(rig, 'UpperLegR', lerp(lerp(0, .95, w), -1.25, f), 0, 0); S(rig, 'LowerLegR', lerp(lerp(.1, 1.3, w), .12, f), 0, 0); S(rig, 'FootR', .4, 0, 0); S(rig, 'UpperLegL', .15 + .2 * f, 0, 0); S(rig, 'LowerLegL', .3, 0, 0);
    S(rig, 'Abdomen', .12 - .2 * f, .3 * (1 - f) - .2 * f, 0); ARM(rig, 'L', -.9 * (1 - f) + .5 * f, 1.0, .5); ARM(rig, 'R', .8 * w - .6 * f, .7, .3); }
  else if (act === 'slide') { rx = -1.05; ry = -.62; S(rig, 'UpperLegR', -.6, 0, 0); S(rig, 'LowerLegR', .05, 0, 0); S(rig, 'FootR', .5, 0, 0); S(rig, 'UpperLegL', -1.0, 0, .3); S(rig, 'LowerLegL', 1.5, 0, 0); S(rig, 'Abdomen', .7, 0, 0); ARM(rig, 'L', .9, .9, .4); ARM(rig, 'R', .9, .9, .4); }
  else if (act === 'dive') { const d = a.dir || 1, k = Math.sin(Math.min(1, t) * Math.PI); rz = -d * 1.25 * Math.min(1, t * 2.2); ry = k * .5 - Math.min(1, t * 1.6) * .45; ARM(rig, 'L', -.2, -1.25, .15); ARM(rig, 'R', -.2, -1.25, .15); S(rig, 'UpperLegL', .2, 0, .25); S(rig, 'UpperLegR', -.3, 0, -.25); S(rig, 'LowerLegR', .7, 0, 0); S(rig, 'LowerLegL', .3, 0, 0); }
  else if (act === 'cheer') { const j = Math.abs(Math.sin(tm * 7)); ry = j * .28; ARM(rig, 'L', -.15, -1.15 - .1 * j, .25); ARM(rig, 'R', -.15, -1.15 - .1 * j, .25); S(rig, 'Head', -.3, 0, 0); S(rig, 'UpperLegL', -.15 * j, 0, .06); S(rig, 'UpperLegR', -.15 * j, 0, -.06); S(rig, 'LowerLegL', .5 * j, 0, 0); S(rig, 'LowerLegR', .5 * j, 0, 0); }
  else if (act === 'sad') { S(rig, 'Head', .45, 0, 0); S(rig, 'Abdomen', .25, 0, 0); ARM(rig, 'L', 0, 1.3, .1); ARM(rig, 'R', 0, 1.3, .1); }
  else if (act === 'shot' || act === 'block') { // 점프슛·블록: 모으기 → 뛰기 → 팔 뻗기
    const up = clamp((t - .18) / .3, 0, 1), g = clamp(t / .18, 0, 1), jump = t < .18 ? -(.16 * g) : Math.sin(clamp((t - .18) / .82, 0, 1) * Math.PI) * (act === 'block' ? .85 : .62); ry = jump;
    const rel = clamp((t - .5) / .15, 0, 1), cz = lerp(.25, -1.22, up), ex = lerp(1.9, lerp(.9, .15, rel), up);
    ARM(rig, 'R', -.5 * (1 - up) - .15, cz, ex); if (act === 'block') ARM(rig, 'L', -.15, cz, .15); else ARM(rig, 'L', -.55 * (1 - up) - .2, lerp(.4, -1.0, up), lerp(1.7, .7, up));
    const kn = t < .18 ? g * .7 : (1 - up) * .7 + .12; S(rig, 'UpperLegL', -kn * .6, 0, .03); S(rig, 'UpperLegR', -kn * .6, 0, -.03); S(rig, 'LowerLegL', kn * 1.3, 0, 0); S(rig, 'LowerLegR', kn * 1.3, 0, 0); S(rig, 'FootL', .5 * up, 0, 0); S(rig, 'FootR', .5 * up, 0, 0); S(rig, 'Abdomen', .05 - .12 * up, 0, 0); S(rig, 'Head', -.25 * up, 0, 0); }
  else if (act === 'layup') { const k = Math.sin(clamp(t, 0, 1) * Math.PI); ry = k * .95; ARM(rig, 'R', -.2, lerp(.6, -1.3, clamp(t / .45, 0, 1)), .2); ARM(rig, 'L', .3, 1.0, .5); S(rig, 'UpperLegR', -1.2 * k, 0, 0); S(rig, 'LowerLegR', 1.4 * k, 0, 0); S(rig, 'UpperLegL', .25 * k, 0, 0); S(rig, 'Head', -.25, 0, 0); S(rig, 'Abdomen', -.05, 0, 0); }
  else if (act === 'pass') { const k = Math.sin(clamp(t, 0, 1) * Math.PI); ARM(rig, 'L', -1.35 * k - .3, 1.3 - .25 * k, 1.5 * (1 - k)); ARM(rig, 'R', -1.35 * k - .3, 1.3 - .25 * k, 1.5 * (1 - k)); S(rig, 'Abdomen', .1 + .2 * k, 0, 0); }
  else if (act === 'steal') { const k = Math.sin(clamp(t, 0, 1) * Math.PI); ARM(rig, 'R', -1.3 * k - .2, 1.2, .3 * (1 - k)); S(rig, 'Abdomen', .25 + .25 * k, .3 * k, 0); ry -= .1; }
  const kq = 1 - Math.exp(-(dt || .016) * (a.snap || 20));
  for (const n in rig) { const r = rig[n]; if (!r.on) r.tq.copy(r.rl); r.b.quaternion.slerp(r.tq, dt == null ? 1 : kq); }
  u.ry = dt == null ? ry : lerp(u.ry, ry, kq); u.rx = dt == null ? rx : lerp(u.rx, rx, kq); u.rz = dt == null ? rz : lerp(u.rz, rz, kq);
  u.base.position.y = u.baseY + u.ry; u.base.rotation.x = u.rx; u.base.rotation.z = u.rz;
}
export function ring(color, r = .7) { const m = new THREE.Mesh(new THREE.RingGeometry(r * .8, r, 40), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .95, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .04; m.renderOrder = 2; return m; }
export function glow(color, size) { const t = canvasTex(128, 128, c => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,250,225,.55)'); g.addColorStop(1, 'rgba(255,250,225,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.scale.setScalar(size); return s; }
export function crowdTex(cols, rows, pal) { return canvasTex(2048, 512, (c, w, h) => { c.fillStyle = '#10162c'; c.fillRect(0, 0, w, h); let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const cw = w / cols, rh = h / rows; for (let j = 0; j < rows; j++) { c.fillStyle = j % 2 ? '#161d38' : '#1b2444'; c.fillRect(0, j * rh, w, rh); c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(0, j * rh + rh * .9, w, rh * .1); for (let i = 0; i < cols; i++) { if (r() < .1) continue; const x = i * cw + cw / 2 + (r() - .5) * cw * .3, y = j * rh + rh * .64; c.fillStyle = pal[Math.floor(r() * pal.length)]; c.beginPath(); c.roundRect(x - cw * .34, y - rh * .14, cw * .68, rh * .5, cw * .2); c.fill(); c.fillStyle = ['#f1c9a0', '#c68642', '#8d5524', '#ffdbac'][Math.floor(r() * 4)]; c.beginPath(); c.arc(x, y - rh * .32, cw * .22, 0, 7); c.fill(); c.fillStyle = ['#1b130c', '#3b2a1a', '#6b4a2a', '#111'][Math.floor(r() * 4)]; c.beginPath(); c.arc(x, y - rh * .38, cw * .22, Math.PI, 0); c.fill(); } } }, { aniso: 8 }); }
export function boardTex(items) { return canvasTex(2048, 64, (c, w, h) => { const n = items.length, bw = w / n; items.forEach(([t, bg, fg], i) => { c.fillStyle = bg; c.fillRect(i * bw, 0, bw, h); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(i * bw, 0, bw, h); c.fillStyle = fg || '#fff'; c.font = '900 38px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, i * bw + bw / 2, h / 2 + 2); }); }, { aniso: 8 }); }

/* ================= 화면 · 입력 ================= */
const CSS = `
.sp3{position:absolute;left:0;top:0;overflow:hidden;background:#070b18;color:#fff;font-family:inherit;touch-action:none;user-select:none;-webkit-user-select:none}
.sp3 [hidden]{display:none!important}
.sp3 canvas.gl{position:absolute;inset:0;width:100%;height:100%;display:block}
.sp3 .vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 55%,rgba(0,0,0,.42) 100%)}
.sp3 .top{position:absolute;left:10px;top:8px;right:10px;display:flex;align-items:flex-start;gap:8px;pointer-events:none}
.sp3 .sb{display:flex;align-items:center;gap:8px;height:34px;padding:0 8px;border-radius:10px;background:rgba(10,14,28,.88);font-size:14px;white-space:nowrap}
.sp3 .sb i{width:20px;height:20px;border-radius:6px;flex:none}
.sp3 .sb b{font-weight:400;background:#ffd43b;color:#10152a;border-radius:7px;padding:1px 10px;font-size:18px;min-width:46px;text-align:center}
.sp3 .tm{height:34px;padding:0 10px;border-radius:10px;background:rgba(255,255,255,.94);color:#10152a;font-size:15px;display:grid;place-items:center;white-space:nowrap}
.sp3 .tm.low{background:#ff5c5c;color:#fff}
.sp3 .sp{flex:1}
.sp3 .pz{pointer-events:auto;width:44px;height:38px;border:0;border-radius:10px;background:rgba(10,14,28,.72);color:#fff;font:inherit;font-size:16px;cursor:pointer}
.sp3 .ban{position:absolute;left:50%;top:27%;transform:translate(-50%,-50%) scale(.6);opacity:0;pointer-events:none;text-align:center;transition:opacity .2s,transform .28s cubic-bezier(.2,1.5,.4,1);white-space:nowrap}
.sp3 .ban.on{opacity:1;transform:translate(-50%,-50%) scale(1)}
.sp3 .ban b{display:block;font-weight:400;font-size:min(13vw,74px);line-height:1;color:#ffd43b;-webkit-text-stroke:2px #10152a;text-shadow:0 5px 0 #10152a,0 0 28px rgba(255,212,59,.6)}
.sp3 .ban small{display:inline-block;margin-top:8px;font-size:17px;background:rgba(10,14,28,.85);border-radius:99px;padding:4px 16px}
.sp3 .ptag{position:absolute;left:0;top:0;pointer-events:none;text-align:center;font-size:12px;line-height:1;will-change:transform}
.sp3 .ptag span{display:inline-block;background:rgba(10,14,28,.82);border-radius:99px;padding:3px 8px}
.sp3 .ptag:after{content:'';display:block;margin:2px auto 0;width:0;border:6px solid transparent;border-top:8px solid #ffd43b;border-bottom:0}
.sp3 .joy{position:absolute;width:112px;height:112px;margin:-56px;border-radius:50%;background:rgba(10,14,28,.3);border:2.5px solid rgba(255,255,255,.72);pointer-events:none;left:96px;bottom:40px;top:auto}
.sp3 .joy i{position:absolute;left:50%;top:50%;width:50px;height:50px;margin:-25px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#c8cdd7);box-shadow:0 2px 6px rgba(0,0,0,.4)}
.sp3 .bt{position:absolute;border-radius:50%;border:0;background:rgba(10,14,28,.66);color:#fff;font:inherit;display:grid;place-items:center;text-align:center;line-height:1.05;cursor:pointer;touch-action:none;box-shadow:inset 0 0 0 3.5px var(--c),inset 0 0 0 9px rgba(255,255,255,.07)}
.sp3 .bt small{display:block;font-size:10.5px;opacity:.78;margin-top:2px}
.sp3 .bt.dn{background:var(--c);color:#10152a;transform:scale(.94)}
.sp3 .bA{right:24px;bottom:28px;width:92px;height:92px;font-size:20px}
.sp3 .bB{right:124px;bottom:14px;width:70px;height:70px;font-size:16px}
.sp3 .bC{right:108px;bottom:96px;width:64px;height:64px;font-size:14px}
.sp3 .pw{position:absolute;right:26px;bottom:128px;width:88px;height:10px;border-radius:5px;background:rgba(10,14,28,.75);overflow:hidden;pointer-events:none}
.sp3 .pw i{display:block;height:100%;width:0;background:linear-gradient(90deg,#51cf66,#ffd43b 60%,#ff5c5c)}
.sp3 .mm{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);border-radius:7px;pointer-events:none;opacity:.92}
.sp3 .menu{position:absolute;inset:0;display:grid;place-items:center;padding:6px;background:rgba(6,9,20,.7);overflow:auto}
.sp3 .card{width:min(100%,460px);max-height:100%;overflow:auto;box-sizing:border-box;background:#fffaf0;color:#2a1d12;border-radius:20px;padding:14px 16px;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.5)}
.sp3 .card h3{font-weight:400;font-size:26px;margin:0 0 2px}.sp3 .card p{font-size:14px;line-height:1.45;margin:4px 0;color:#5b4632}
.sp3 .how{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0;text-align:left}.sp3 .how div{background:#fff;border-radius:10px;padding:6px 9px;font-size:12.5px;line-height:1.35;color:#5b4632}.sp3 .how b{font-weight:400;color:#2a1d12;font-size:14px;display:block}
.sp3 .difs{display:flex;gap:6px;margin:8px 0}.sp3 .dif{flex:1;min-height:44px;border:2px solid #e8dcc6;border-radius:12px;background:#fff;font:inherit;font-size:16px;color:inherit;cursor:pointer}.sp3 .dif.on{background:#2a1d12;color:#fff;border-color:#2a1d12}
.sp3 .go{width:100%;min-height:50px;border:0;border-radius:14px;background:var(--go,#1f8a5b);color:#fff;font:inherit;font-size:20px;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.28)}
.sp3 .go.sub{background:#efe5d2;color:#2a1d12;box-shadow:0 4px 0 #d8c9ac;font-size:16px;min-height:44px;margin-top:8px}
.sp3 .rows{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin:8px 0}.sp3 .rows div{background:#fff;border-radius:10px;padding:6px 4px;font-size:12px;color:#7a654e}.sp3 .rows b{display:block;font-weight:400;font-size:19px;color:#2a1d12}
.sp3 .ld{height:10px;border-radius:5px;background:#eadfca;overflow:hidden;margin:10px 0 4px}.sp3 .ld i{display:block;height:100%;width:10%;background:var(--go,#1f8a5b);transition:width .25s}
@media (prefers-reduced-motion:reduce){.sp3 .ban{transition:none}}
`;
export class Stage {
  constructor(el, api, o) {
    this.el = el; this.api = api; this.o = o; this.dead = false; this.paused = false; this.rot = false; this.W = 1; this.H = 1;
    if (!document.getElementById('sp3-css')) { const s = document.createElement('style'); s.id = 'sp3-css'; s.textContent = CSS; document.head.appendChild(s); }
    el.innerHTML = `<div class="sp3" style="--go:${o.accent}"><canvas class="gl"></canvas><div class="vig"></div>
      <div class="top" data-k="top" hidden><div class="sb"><i style="background:${o.colA}"></i><span data-k="nA"></span><b data-k="score">0 - 0</b><span>컴퓨터</span><i style="background:${o.colB}"></i></div><div class="tm" data-k="time"></div><div class="tm" data-k="extra" hidden></div><span class="sp"></span><button class="pz" data-a="pause" aria-label="잠깐 멈춤">Ⅱ</button></div>
      <div class="ban" data-k="ban"><b data-k="banB"></b><small data-k="banS"></small></div>
      <div class="ptag" data-k="tag" hidden></div>
      <div data-k="pad" hidden><div class="joy" data-k="joy"><i data-k="knob"></i></div>
        <div class="pw" data-k="pw" hidden><i data-k="pwF"></i></div>
        <button class="bt bC" data-b="C" style="--c:#51cf66"><span data-k="lC">달리기</span></button><button class="bt bB" data-b="B" style="--c:#4dabf7"><span data-k="lB">패스</span></button><button class="bt bA" data-b="A" style="--c:${o.colBtn || '#ff5c5c'}"><span data-k="lA">슛</span></button></div>
      <canvas class="mm" data-k="mm" width="280" height="${o.mmH || 104}" style="width:140px;height:${(o.mmH || 104) / 2}px" hidden></canvas>
      <div class="menu" data-k="menu"><div class="card" data-k="card"></div></div></div>`;
    const root = this.root = el.firstElementChild; this.K = k => root.querySelector(`[data-k="${k}"]`);
    this.canvas = root.querySelector('canvas.gl');
    const R = this.R = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
    this.pr = Math.min(window.devicePixelRatio || 1, 1.75); R.setPixelRatio(this.pr); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = o.exposure || 1.12; R.outputColorSpace = THREE.SRGBColorSpace;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(o.fov || 26, 2, .5, 500);
    this.joy = { x: 0, y: 0, id: null, bx: 0, by: 0, on: false }; this.btn = { A: false, B: false, C: false }; this.hit = { A: 0, B: 0, C: 0 }; this.rel = { A: 0, B: 0, C: 0 }; this.keys = {};
    this._bind(); this.ro = new ResizeObserver(() => this.layout()); this.ro.observe(el); this.layout();
    this.last = 0; this.fpsT = 0; this.fpsN = 0; this.slow = 0;
    const loop = now => { if (this.dead) return; this.raf = requestAnimationFrame(loop); let dt = this.last ? Math.min(.05, (now - this.last) / 1000) : 0; this.last = now; if (!this.W) return;
      this.fpsT += dt; this.fpsN++; if (this.fpsT > 2) { const fps = this.fpsN / this.fpsT; this.fpsT = 0; this.fpsN = 0; if (fps < 33 && !this.paused) { if (++this.slow >= 2) this.degrade(); } else this.slow = 0; }
      if (this.tick) this.tick(this.paused ? 0 : dt, now); R.render(this.scene, this.cam); };
    this.raf = requestAnimationFrame(loop);
  }
  degrade() { this.slow = 0; if (this.pr > 1) { this.pr = Math.max(1, this.pr - .35); this.R.setPixelRatio(this.pr); this.layout(); } else if (this.R.shadowMap.enabled && this.sun) { this.sun.castShadow = false; this.R.shadowMap.enabled = false; this.scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); }); } }
  layout() {
    const r = this.el.getBoundingClientRect(), sw = r.width, sh = r.height; if (!sw || !sh) return; this.rot = sh > sw * 1.05; this.sw = sw;
    const W = this.rot ? sh : sw, H = this.rot ? sw : sh; this.W = W; this.H = H; const st = this.root.style; st.width = W + 'px'; st.height = H + 'px'; st.transformOrigin = '0 0'; st.transform = this.rot ? `translateX(${sw}px) rotate(90deg)` : 'none';
    this.R.setSize(W, H, false); this.cam.aspect = W / H; this.cam.updateProjectionMatrix(); if (this.onLayout) this.onLayout(W, H);
  }
  local(e) { const r = this.el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return this.rot ? [y, this.sw - x] : [x, y]; }
  _bind() {
    const root = this.root, j = this.joy;
    const knob = () => { const k = this.K('knob'); k.style.transform = `translate(${j.x * 30}px,${j.y * 30}px)`; };
    this._pd = e => { if (this.paused || !this.playing) return; const b = e.target.closest('[data-b]'); if (b) { e.preventDefault(); const n = b.dataset.b; this.btn[n] = true; this.hit[n] = performance.now(); b.classList.add('dn'); try { b.setPointerCapture(e.pointerId); } catch (x) {} if (this.o.onAudio) this.o.onAudio(); return; }
      if (e.target.closest('button')) return; const [x, y] = this.local(e); if (x > this.W * .55 || j.id != null) return; e.preventDefault(); j.id = e.pointerId; j.bx = x; j.by = y; j.on = true; const el = this.K('joy'); el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.bottom = 'auto'; if (this.o.onAudio) this.o.onAudio(); };
    this._pm = e => { if (e.pointerId !== j.id) return; const [x, y] = this.local(e); let dx = (x - j.bx) / 46, dy = (y - j.by) / 46; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } j.x = dx; j.y = dy; knob(); };
    this._pu = e => { const b = e.target.closest && e.target.closest('[data-b]'); if (b && this.btn[b.dataset.b]) { const n = b.dataset.b; this.btn[n] = false; this.rel[n] = performance.now(); b.classList.remove('dn'); }
      if (e.pointerId === j.id) { j.id = null; j.x = j.y = 0; j.on = false; knob(); } };
    root.addEventListener('pointerdown', this._pd); root.addEventListener('pointermove', this._pm); root.addEventListener('pointerup', this._pu); root.addEventListener('pointercancel', this._pu);
    const KM = { ' ': 'A', j: 'A', J: 'A', k: 'B', K: 'B', x: 'B', X: 'B', Shift: 'C', l: 'C', L: 'C' };
    this._kd = e => { if (!this.playing) return; const n = KM[e.key]; if (n) { e.preventDefault(); if (!this.btn[n]) { this.btn[n] = true; this.hit[n] = performance.now(); root.querySelector(`[data-b=${n}]`).classList.add('dn'); } return; } if (/^Arrow|^[wasdWASD]$/.test(e.key)) { e.preventDefault(); this.keys[e.key.toLowerCase()] = true; } else if (e.key === 'Escape') this.pause(); };
    this._ku = e => { const n = KM[e.key]; if (n) { if (this.btn[n]) { this.btn[n] = false; this.rel[n] = performance.now(); root.querySelector(`[data-b=${n}]`).classList.remove('dn'); } return; } this.keys[e.key.toLowerCase()] = false; };
    window.addEventListener('keydown', this._kd); window.addEventListener('keyup', this._ku);
    root.addEventListener('click', e => { const t = e.target.closest('[data-a],[data-d]'); if (!t || !this.onClick) return; this.onClick(t.dataset.a, t); });
  }
  /* 조이스틱 방향 (화면 오른쪽 = +x, 화면 위 = -z) */
  stick() { const k = this.keys; let x = this.joy.x, y = this.joy.y; if (k.arrowleft || k.a) x -= 1; if (k.arrowright || k.d) x += 1; if (k.arrowup || k.w) y -= 1; if (k.arrowdown || k.s) y += 1; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } return [x, y, Math.min(1, l)]; }
  take(n) { if (this.hit[n]) { this.hit[n] = 0; return true; } return false; }   // 방금 누름
  took(n) { if (this.rel[n]) { this.rel[n] = 0; return true; } return false; }   // 방금 뗌
  clearInput() { for (const n of 'ABC') { this.btn[n] = false; this.hit[n] = 0; this.rel[n] = 0; const b = this.root.querySelector(`[data-b=${n}]`); if (b) b.classList.remove('dn'); } this.joy.id = null; this.joy.x = this.joy.y = 0; this.keys = {}; }
  labels(a, b, c) { this.K('lA').innerHTML = a; this.K('lB').innerHTML = b; this.K('lC').innerHTML = c; }
  banner(big, small, ms) { const b = this.K('ban'); this.K('banB').textContent = big; const s = this.K('banS'); s.textContent = small || ''; s.hidden = !small; b.classList.add('on'); clearTimeout(this._bt); this._bt = setTimeout(() => b.classList.remove('on'), ms || 1600); }
  tagAt(v3, name) { const t = this.K('tag'); if (!v3) { t.hidden = true; return; } const p = this._v || (this._v = new THREE.Vector3()); p.copy(v3).project(this.cam); t.hidden = false; if (t.dataset.n !== name) { t.dataset.n = name; t.innerHTML = '<span></span>'; t.firstChild.textContent = name; } t.style.transform = `translate(${(p.x + 1) / 2 * this.W}px,${(1 - p.y) / 2 * this.H}px) translate(-50%,-100%)`; }
  showPlay(on) { this.playing = on; this.K('top').hidden = !on; this.K('pad').hidden = !on; this.K('mm').hidden = !on; if (!on) { this.K('tag').hidden = true; this.clearInput(); } }
  card(html) { const m = this.K('menu'); m.hidden = html == null; if (html != null) this.K('card').innerHTML = html; }
  pause() { if (!this.playing || this.paused) return; this.paused = true; this.clearInput(); if (this.onPause) this.onPause(true); this.card('<h3>잠깐 멈춤</h3><p>준비되면 이어서 해요.</p><button class="go" data-a="resume">이어서 하기</button><button class="go sub" data-a="quit">그만하고 처음으로</button>'); }
  resume() { if (!this.paused) return; this.paused = false; this.last = 0; this.card(null); if (this.onPause) this.onPause(false); }
  destroy() { this.dead = true; cancelAnimationFrame(this.raf); clearTimeout(this._bt); this.ro.disconnect(); window.removeEventListener('keydown', this._kd); window.removeEventListener('keyup', this._ku); try { this.R.dispose(); this.R.forceContextLoss(); } catch (e) {} this.scene.traverse(o => { if (o.geometry && !o.isSkinnedMesh) o.geometry.dispose(); }); this.el.innerHTML = ''; }
}

/* ================= 소리 ================= */
export class Snd {
  constructor(sfx) { this.sfx = sfx; this.ac = null; this.m = null; }
  on() { if (this.m) { if (this.ac.state === 'suspended') this.ac.resume(); return true; } try { this.ac = this.sfx.ctx(); if (!this.ac) return false; this.m = this.ac.createGain(); this.m.gain.value = this.sfx.on ? 1 : 0; this.m.connect(this.ac.destination); } catch (e) { return false; } return true; }
  mute(on) { if (this.m) this.m.gain.value = on ? 1 : 0; }
  blip(type, f0, f1, dur, vol, when) { if (!this.m) return; const ac = this.ac, o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (when || 0); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g); g.connect(this.m); o.start(t); o.stop(t + dur + .02); }
  hiss(dur, vol, type, freq, when, q) { if (!this.m) return; const ac = this.ac, n = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = type; f.frequency.value = freq; f.Q.value = q || .8; g.gain.value = vol; s.buffer = b; s.connect(f); f.connect(g); g.connect(this.m); s.start(ac.currentTime + (when || 0)); }
  kick(p) { this.blip('sine', 150, 55, .1, .3 + .3 * p); this.hiss(.05, .25 + .2 * p, 'lowpass', 900); }
  bounce(v) { this.blip('sine', 190, 80, .09, .12 + .25 * v); this.hiss(.04, .12 * v + .05, 'lowpass', 600); }
  whistle(long) { for (let i = 0; i < (long ? 3 : 1); i++) { this.blip('square', 2100, 2050, long && i === 2 ? .7 : .22, .07, i * .32); this.blip('square', 2350, 2300, long && i === 2 ? .7 : .22, .05, i * .32); } }
  swish() { this.hiss(.28, .35, 'highpass', 2500); }
  clank() { this.blip('triangle', 520, 300, .18, .25); this.hiss(.06, .2, 'bandpass', 1800); }
  crowdStart() { if (!this.m || this.cg) return; const ac = this.ac, n = ac.sampleRate * 3, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l = l * .985 + (Math.random() * 2 - 1) * .12; d[i] = l; } const s = ac.createBufferSource(); s.buffer = b; s.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = .5; const g = this.cg = ac.createGain(); g.gain.value = .0; s.connect(f); f.connect(g); g.connect(this.m); s.start(); this.cs = s; this.crowd(.22); }
  crowd(v, t) { if (this.cg) this.cg.gain.setTargetAtTime(v, this.ac.currentTime, t || .5); }
  cheer() { if (!this.cg) return; this.crowd(.95, .08); this.hiss(1.4, .3, 'bandpass', 1500, 0, .4); setTimeout(() => this.crowd(.25, 1.2), 1700); }
  ooh() { if (!this.cg) return; this.crowd(.55, .06); setTimeout(() => this.crowd(.22, .8), 500); }
  crowdStop() { if (this.cs) { try { this.cs.stop(); } catch (e) {} this.cs = null; this.cg = null; } }
  destroy() { this.crowdStop(); if (this.m) { try { this.m.disconnect(); } catch (e) {} this.m = null; } }
}

/* 꼬마꾸미기 공방 — 세로 화면에 맞춰 새로 만든 꾸미기 놀이 (V3)
   물건을 눌러 놓고, 끌어서 옮기고, 크기를 바꿔요.
   mount(el, api) -> { pause, onMute, destroy } */
(function () {
'use strict';
const SCENES = [['room', '내 방'], ['garden', '비밀 정원'], ['pet', '펫 하우스']];
const ITEMS = {
  room: [['picture', '액자'], ['plant', '화분'], ['sofa', '소파'], ['bear', '곰 인형'], ['window', '창문'], ['lamp', '스탠드'], ['basket', '바구니'], ['bunny', '토끼 인형']],
  garden: [['sunflower', '해바라기'], ['tulip', '튤립'], ['butterfly', '나비'], ['bee', '꿀벌'], ['fountain', '분수'], ['rainbow', '무지개'], ['bench', '벤치'], ['mushroom', '버섯']],
  pet: [['dog', '강아지'], ['cat', '고양이'], ['petbed', '폭신 방석'], ['bone', '뼈다귀'], ['ball', '공'], ['house', '강아지 집'], ['yarn', '털실'], ['bowl', '밥그릇']]
};
const ALL = {}; Object.keys(ITEMS).forEach(k => ITEMS[k].forEach(([id, n]) => { ALL[id] = n; }));
const SPRITE = 'assets/decorate-items.svg', MAXN = 40, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const BG = {
  room: `<defs><linearGradient id="dkw" x2="0" y2="1"><stop stop-color="#ffe9f3"/><stop offset="1" stop-color="#f3ddff"/></linearGradient><linearGradient id="dkf" x2="0" y2="1"><stop stop-color="#e7b983"/><stop offset="1" stop-color="#c98f56"/></linearGradient></defs>
<rect width="400" height="480" fill="url(#dkw)"/><g fill="#fff" opacity=".45">${Array.from({ length: 24 }, (_, i) => `<path d="M${30 + (i % 6) * 68 + (Math.floor(i / 6) % 2) * 34} ${34 + Math.floor(i / 6) * 70}l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z"/>`).join('')}</g>
<rect y="296" width="400" height="184" fill="url(#dkf)"/><g stroke="#b47a45" stroke-width="2" opacity=".5"><path d="M0 340H400M0 388H400M0 436H400M70 296V340M210 296V340M330 296V340M140 340V388M280 340V388M60 388V436M200 388V436M340 388V436M120 436V480M270 436V480"/></g>
<rect y="284" width="400" height="16" fill="#fff8fc"/><rect y="298" width="400" height="4" fill="#d9b3e6" opacity=".6"/>
<ellipse cx="200" cy="408" rx="150" ry="48" fill="#ffb8dc"/><ellipse cx="200" cy="408" rx="126" ry="38" fill="#ffd3ea"/><ellipse cx="200" cy="408" rx="96" ry="27" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="8 10"/>`,
  garden: `<defs><linearGradient id="dks" x2="0" y2="1"><stop stop-color="#8fd3ff"/><stop offset="1" stop-color="#e6f7ff"/></linearGradient><linearGradient id="dkg" x2="0" y2="1"><stop stop-color="#a5e07c"/><stop offset="1" stop-color="#63b95b"/></linearGradient></defs>
<rect width="400" height="480" fill="url(#dks)"/><circle cx="330" cy="70" r="34" fill="#fff4a8"/><g fill="#fff"><ellipse cx="90" cy="80" rx="46" ry="16"/><ellipse cx="68" cy="70" rx="24" ry="16"/><ellipse cx="106" cy="64" rx="28" ry="20"/><ellipse cx="240" cy="128" rx="36" ry="12"/><ellipse cx="226" cy="120" rx="18" ry="12"/><ellipse cx="254" cy="116" rx="20" ry="14"/></g>
<path d="M0 250Q100 190 200 240T400 220V320H0Z" fill="#9ad6a0"/><path d="M0 280Q120 232 240 276T400 262V480H0Z" fill="url(#dkg)"/>
<g fill="#fff" stroke="#e7d9c4" stroke-width="2">${Array.from({ length: 11 }, (_, i) => `<rect x="${6 + i * 36}" y="${246 + Math.sin(i * .5) * 6}" width="16" height="44" rx="6"/>`).join('')}</g><rect x="0" y="262" width="400" height="7" fill="#fff" stroke="#e7d9c4" stroke-width="2"/>
<path d="M170 480Q150 400 196 350T226 300" fill="none" stroke="#f1dfc0" stroke-width="46" stroke-linecap="round"/><g fill="#e2caa2">${[[176, 452], [164, 410], [186, 372], [206, 336], [150, 440], [200, 400]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="13" ry="7"/>`).join('')}</g>
<g fill="#4ea45c" opacity=".6">${Array.from({ length: 16 }, (_, i) => `<path d="M${(i * 61 + 20) % 400} ${320 + (i * 37) % 150}l3-11 3 11z"/>`).join('')}</g>`,
  pet: `<defs><linearGradient id="dkp" x2="0" y2="1"><stop stop-color="#ffe2a8"/><stop offset="1" stop-color="#fff5df"/></linearGradient><linearGradient id="dkd" x2="0" y2="1"><stop stop-color="#f2c58e"/><stop offset="1" stop-color="#d99e62"/></linearGradient></defs>
<rect width="400" height="480" fill="url(#dkp)"/><g fill="#ffcf7a" opacity=".5">${Array.from({ length: 15 }, (_, i) => { const x = 40 + (i % 5) * 80 + (Math.floor(i / 5) % 2) * 40, y = 50 + Math.floor(i / 5) * 80; return `<ellipse cx="${x}" cy="${y + 8}" rx="11" ry="9"/><circle cx="${x - 12}" cy="${y - 6}" r="5"/><circle cx="${x - 4}" cy="${y - 13}" r="5"/><circle cx="${x + 5}" cy="${y - 13}" r="5"/><circle cx="${x + 13}" cy="${y - 6}" r="5"/>`; }).join('')}</g>
<rect y="300" width="400" height="180" fill="url(#dkd)"/><g stroke="#c08850" stroke-width="2" opacity=".55"><path d="M0 346H400M0 394H400M0 442H400M100 300V346M260 300V346M40 346V394M190 346V394M330 346V394M120 394V442M280 394V442M60 442V480M220 442V480"/></g>
<rect y="288" width="400" height="16" fill="#fffaf0"/><rect y="302" width="400" height="4" fill="#e0b070" opacity=".6"/>
<rect x="90" y="366" width="220" height="86" rx="43" fill="#8fd3ff"/><rect x="104" y="378" width="192" height="62" rx="31" fill="#c5ecff"/>`
};
const CSS = `
.dk{position:absolute;inset:0;display:flex;flex-direction:column;background:linear-gradient(180deg,#f3e4ff,#dcc6ff);font-family:inherit;color:#4a2f73;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;overflow:hidden}
.dk *{box-sizing:border-box}.dk button{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}.dk [hidden]{display:none!important}
.dk-top{display:flex;gap:6px;padding:8px 8px 6px;align-items:center}
.dk-tab{flex:1;min-height:44px;border:2px solid #cdb5f5;border-radius:14px;background:#fff;font-size:15px;padding:2px 4px}
.dk-tab[aria-pressed=true]{background:#7a4fd0;border-color:#7a4fd0;color:#fff;box-shadow:0 3px 0 #5632a0}
.dk-mid{flex:1;min-height:0;display:grid;place-items:center;padding:0 8px;position:relative}
.dk-scene{position:relative;border-radius:22px;overflow:hidden;border:4px solid #fff;box-shadow:0 6px 18px rgba(74,47,115,.28);background:#fff;touch-action:none}
.dk-scene>svg.bg{position:absolute;inset:0;width:100%;height:100%;display:block}
.dk-it{position:absolute;left:0;top:0;touch-action:none;cursor:grab;transform-origin:50% 50%}
.dk-it svg{width:100%;height:100%;display:block;pointer-events:none}
.dk-it.sel{outline:3px dashed #7a4fd0;outline-offset:2px;border-radius:14px}
.dk-it.pop{animation:dkpop .28s cubic-bezier(.2,1.6,.4,1)}
@keyframes dkpop{from{scale:.3;opacity:0}}
.dk-empty{position:absolute;left:0;right:0;top:42%;text-align:center;font-size:16px;color:#4a2f73;pointer-events:none}
.dk-empty span{background:rgba(255,255,255,.88);border-radius:99px;padding:7px 16px}
.dk-tools{display:flex;gap:6px;justify-content:center;padding:6px 8px 0;min-height:52px}
.dk-tool{min-width:52px;height:46px;border:2px solid #cdb5f5;border-radius:14px;background:#fff;font-size:13px;padding:0 8px;line-height:1.1}
.dk-tool b{display:block;font-weight:400;font-size:17px}
.dk-tool.del{border-color:#ffb3b3;color:#c92a2a}
.dk-tool:disabled{opacity:.4}
.dk-bar{display:flex;gap:6px;padding:6px 8px 0}
.dk-act{flex:1;min-width:0;min-height:44px;border:2px solid #cdb5f5;border-radius:14px;background:#fff;font-size:13px;white-space:nowrap;padding:0 2px}
.dk-act.go{flex:1.3;background:#e8590c;border-color:#e8590c;color:#fff;box-shadow:0 3px 0 #a63d05;font-size:16px}
.dk-shelf{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:8px calc(8px) calc(8px + env(safe-area-inset-bottom,0px))}
.dk-item{aspect-ratio:1/1.08;max-height:84px;width:100%;border:2px solid #e3d3ff;border-radius:16px;background:#fff;padding:3px 2px 2px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;font-size:11px;box-shadow:0 3px 0 #cdb5f5}
.dk-item svg{flex:1;min-height:0;width:86%}
.dk-item:active{transform:translateY(2px);box-shadow:0 1px 0 #cdb5f5}
.dk-toast{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%) scale(.6);opacity:0;pointer-events:none;background:#fff;border:3px solid #7a4fd0;border-radius:20px;padding:12px 22px;font-size:20px;white-space:nowrap;transition:opacity .2s,transform .3s cubic-bezier(.2,1.5,.4,1);z-index:5}
.dk-toast.on{opacity:1;transform:translate(-50%,-50%) scale(1)}
.dk-conf{position:absolute;width:9px;height:6px;top:-10px;animation:dkfall 1.8s linear forwards;z-index:4;pointer-events:none}
@keyframes dkfall{to{transform:translateY(110vh) rotate(720deg)}}
.dk.wide{display:grid;grid-template-columns:minmax(0,1fr) 360px;grid-template-rows:auto minmax(0,1fr)}.dk.wide .dk-top{grid-column:1/3}.dk.wide .dk-mid{padding-bottom:8px}.dk.wide .dk-side{align-self:center}
@media (prefers-reduced-motion:reduce){.dk-it.pop,.dk-conf{animation:none}.dk-toast{transition:none}}
`;
const use = id => `<svg viewBox="0 0 160 160" aria-hidden="true"><use href="${SPRITE}#${id}"/></svg>`;

function mount(el, api) {
  if (!document.getElementById('dk-css')) { const s = document.createElement('style'); s.id = 'dk-css'; s.textContent = CSS; document.head.appendChild(s); }
  const old = api.data('decorate') || {};
  const norm = list => (Array.isArray(list) ? list : []).map(o => { if (!o) return null; const id = o.id || o.item || o.type; if (!ALL[id]) return null; let x = +o.x, y = +o.y; if (!isFinite(x) || !isFinite(y)) return null; if (x > 1.5 || y > 1.5) { x /= 100; y /= 100; } return { id, x: clamp(x, .04, .96), y: clamp(y, .04, .96), s: clamp(+o.s || +o.scale || 1, .5, 2.2), f: o.f || o.flip ? 1 : 0 }; }).filter(Boolean).slice(0, MAXN);
  const src = old.scenes || old.design || old.worldDesigns || {}, D = { room: norm(src.room), garden: norm(src.garden), pet: norm(src.pet) };
  let scene = SCENES.some(s => s[0] === old.theme) ? old.theme : 'room', sel = -1, undo = [], drag = null, toastT = 0, dead = false;
  el.innerHTML = `<div class="dk"><div class="dk-top">${SCENES.map(([id, n]) => `<button class="dk-tab" data-a="scene" data-v="${id}">${n}</button>`).join('')}</div>
    <div class="dk-mid"><div class="dk-scene" data-k="scene"><svg class="bg" data-k="bg" viewBox="0 0 400 480" preserveAspectRatio="none" aria-hidden="true"></svg><div data-k="layer"></div><div class="dk-empty" data-k="empty"><span>아래 물건을 눌러 꾸며 봐요!</span></div></div><div class="dk-toast" data-k="toast"></div></div>
    <div class="dk-side"><div class="dk-tools"><button class="dk-tool" data-a="small" aria-label="작게"><b>－</b>작게</button><button class="dk-tool" data-a="big" aria-label="크게"><b>＋</b>크게</button><button class="dk-tool" data-a="flip"><b>⇄</b>뒤집기</button><button class="dk-tool" data-a="front"><b>▲</b>앞으로</button><button class="dk-tool del" data-a="del"><b>✕</b>빼기</button></div>
    <div class="dk-bar"><button class="dk-act" data-a="undo">↩ 되돌리기</button><button class="dk-act" data-a="clear">모두 치우기</button>${window.ChoiDressup ? '<button class="dk-act" data-a="dressup">옷 입히기</button>' : ''}<button class="dk-act go" data-a="done">완성!</button></div>
    <div class="dk-shelf" data-k="shelf"></div></div></div>`;
  const root = el.firstElementChild, K = n => root.querySelector(`[data-k="${n}"]`), sc = K('scene'), layer = K('layer');
  const tone = (f, d, v) => { try { if (api.sfx && api.sfx.on !== false) api.sfx.tone(f, d || .08, 'triangle', v || .07); } catch (e) {} };
  function fit() { const rr = root.getBoundingClientRect(); root.classList.toggle('wide', rr.width >= 640 && rr.width > rr.height * 1.15); const m = sc.parentNode.getBoundingClientRect(); if (!m.width || !m.height) return; const w = Math.min(m.width - 16, (m.height - 4) * 400 / 480); sc.style.width = w + 'px'; sc.style.height = w * 480 / 400 + 'px'; draw(); }
  const size = () => sc.clientWidth * .27;
  function draw() { const w = sc.clientWidth, h = sc.clientHeight, list = D[scene]; K('empty').hidden = list.length > 0;
    while (layer.children.length > list.length) layer.lastChild.remove();
    list.forEach((o, i) => { let n = layer.children[i]; if (!n) { n = document.createElement('div'); n.className = 'dk-it'; layer.appendChild(n); } if (n.dataset.id !== o.id) { n.dataset.id = o.id; n.innerHTML = use(o.id); n.setAttribute('aria-label', ALL[o.id]); } const z = size() * o.s; n.dataset.i = i; n.style.width = n.style.height = z + 'px'; n.style.transform = `translate(${o.x * w - z / 2}px,${o.y * h - z / 2}px) scaleX(${o.f ? -1 : 1})`; n.classList.toggle('sel', i === sel); });
    root.querySelectorAll('.dk-tool').forEach(b => { b.disabled = sel < 0; }); root.querySelector('[data-a=undo]').disabled = !undo.length; }
  function shelf() { K('bg').innerHTML = BG[scene]; root.querySelectorAll('.dk-tab').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === scene)); K('shelf').innerHTML = ITEMS[scene].map(([id, n]) => `<button class="dk-item" data-a="add" data-v="${id}">${use(id)}<span>${n}</span></button>`).join(''); }
  const snap = () => { undo.push({ scene, list: JSON.stringify(D[scene]) }); if (undo.length > 30) undo.shift(); };
  const design = () => { const o = {}; SCENES.forEach(([id]) => { if (D[id].length) o[id] = D[id]; }); return o; };
  const save = () => api.save('decorate', { theme: scene, scenes: D, design: design() });
  function toast(t) { const n = K('toast'); n.textContent = t; n.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => n.classList.remove('on'), 1500); }
  function act(a, t) {
    const list = D[scene], o = list[sel];
    if (a === 'scene') { scene = t.dataset.v; sel = -1; shelf(); draw(); save(); tone([523, 659], .07); }
    else if (a === 'add') { if (list.length >= MAXN) return toast('물건이 가득 찼어요'); snap(); const n = list.length; list.push({ id: t.dataset.v, x: clamp(.5 + ((n * 37) % 50 - 25) / 100, .15, .85), y: clamp(.62 + ((n * 53) % 30 - 15) / 100, .2, .88), s: 1, f: 0 }); sel = list.length - 1; draw(); layer.lastChild.classList.add('pop'); save(); tone([660, 880], .07); }
    else if (a === 'undo') { const u = undo.pop(); if (!u) return; scene = u.scene; D[scene] = JSON.parse(u.list); sel = -1; shelf(); draw(); save(); tone([440], .07); }
    else if (a === 'clear') { if (!list.length) return; snap(); D[scene] = []; sel = -1; draw(); save(); tone([392, 330], .09); }
    else if (a === 'dressup') { if (window.ChoiDressup) window.ChoiDressup.open(el, api); }
    else if (a === 'done') { const n = SCENES.reduce((s, [id]) => s + D[id].length, 0); if (!n) return toast('먼저 물건을 놓아 봐요'); const kinds = new Set(); SCENES.forEach(([id]) => D[id].forEach(q => kinds.add(q.id))); sel = -1; draw(); const cur = api.data('decorate') || {}; api.result('decorate', n * 10 + kinds.size * 20, { theme: scene, scenes: D, design: design(), completed: (cur.completed || 0) + 1 }); toast('멋지게 꾸몄어요! ✨'); tone([523, 659, 784, 1047], .12, .08); for (let i = 0; i < 40; i++) { const c = document.createElement('i'); c.className = 'dk-conf'; c.style.left = Math.random() * 100 + '%'; c.style.background = ['#ff8fb1', '#ffd43b', '#74c0fc', '#8ce99a', '#b197fc'][i % 5]; c.style.animationDelay = Math.random() * .5 + 's'; root.appendChild(c); setTimeout(() => c.remove(), 2600); } }
    else if (o) { snap(); if (a === 'small') o.s = clamp(o.s - .2, .5, 2.2); else if (a === 'big') o.s = clamp(o.s + .2, .5, 2.2); else if (a === 'flip') o.f = o.f ? 0 : 1; else if (a === 'front') { list.splice(sel, 1); list.push(o); sel = list.length - 1; } else if (a === 'del') { list.splice(sel, 1); sel = -1; } draw(); save(); tone([a === 'del' ? 330 : 587], .06); }
  }
  const onClick = e => { const t = e.target.closest('[data-a]'); if (t && root.contains(t)) act(t.dataset.a, t); };
  const onDown = e => { const it = e.target.closest('.dk-it'); if (!it) { if (e.target.closest('.dk-scene') && sel >= 0) { sel = -1; draw(); } return; } e.preventDefault(); sel = +it.dataset.i; const o = D[scene][sel], r = sc.getBoundingClientRect(); drag = { id: e.pointerId, dx: o.x - (e.clientX - r.left) / r.width, dy: o.y - (e.clientY - r.top) / r.height, moved: false, before: JSON.stringify(D[scene]) }; try { sc.setPointerCapture(e.pointerId); } catch (x) {} draw(); tone([700], .04, .04); };
  const onMove = e => { if (!drag || e.pointerId !== drag.id) return; const o = D[scene][sel], r = sc.getBoundingClientRect(); if (!o) return; o.x = clamp((e.clientX - r.left) / r.width + drag.dx, .03, .97); o.y = clamp((e.clientY - r.top) / r.height + drag.dy, .03, .97); drag.moved = true; draw(); };
  const onUp = e => { if (!drag || e.pointerId !== drag.id) return; if (drag.moved) { undo.push({ scene, list: drag.before }); if (undo.length > 30) undo.shift(); save(); draw(); } drag = null; };
  root.addEventListener('click', onClick); sc.addEventListener('pointerdown', onDown); sc.addEventListener('pointermove', onMove); sc.addEventListener('pointerup', onUp); sc.addEventListener('pointercancel', onUp);
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null; if (ro) ro.observe(root); window.addEventListener('resize', fit);
  shelf(); fit(); requestAnimationFrame(() => { if (!dead) fit(); });
  return { pause() {}, resume() { fit(); }, onMute() {}, destroy() { dead = true; clearTimeout(toastT); if (ro) ro.disconnect(); window.removeEventListener('resize', fit); root.removeEventListener('click', onClick); } };
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.decorate = { mount };
})();

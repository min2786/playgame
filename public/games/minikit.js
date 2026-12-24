/* 최씨네 작은 게임 공통 도구 (볼링 · 알까기/오목 · 미니골프 · 달리기)
   ChoiMini.make(el, api, opt) -> k
   - 세로 기준 좌표(opt.W x opt.H)로 그리면 화면 크기에 맞춰 늘려 줍니다.
   - 차림표 카드, 잠깐 멈춤, 큰 글자 알림, 효과음, 타이머 정리를 맡습니다. */
(function () {
'use strict';
const CSS = `
.mk{position:absolute;inset:0;overflow:hidden;color:#fff;font-family:inherit;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
.mk [hidden]{display:none!important}
.mk canvas{position:absolute;display:block;touch-action:none}
.mk-frame{position:absolute;top:0;bottom:0;pointer-events:none}
.mk-frame>*{pointer-events:auto}
.mk-top{position:absolute;left:0;right:0;top:0;display:flex;align-items:flex-start;gap:6px;padding:6px 8px;pointer-events:none}
.mk-top>*{pointer-events:auto}
.mk-top .sp{flex:1;pointer-events:none}
.mk-pill{background:rgba(8,18,38,.82);border:2px solid rgba(255,255,255,.28);border-radius:14px;padding:3px 11px;font-size:13px;line-height:1.25;text-align:center;pointer-events:none;white-space:nowrap}
.mk-pill b{display:block;font-weight:400;font-size:19px;color:#ffd43b}
.mk-pz{width:44px;height:44px;border:2px solid rgba(255,255,255,.28);border-radius:14px;background:rgba(8,18,38,.82);color:#fff;font:inherit;font-size:16px;cursor:pointer}
.mk-msg{position:absolute;left:50%;top:36%;transform:translate(-50%,-50%) scale(.5);opacity:0;pointer-events:none!important;text-align:center;white-space:nowrap;transition:opacity .18s,transform .28s cubic-bezier(.2,1.5,.4,1)}
.mk-msg.on{opacity:1;transform:translate(-50%,-50%) scale(1)}
.mk-msg b{display:block;font-weight:400;font-size:min(13vw,54px);color:#ffd43b;-webkit-text-stroke:2px #0a1830;paint-order:stroke fill;text-shadow:0 4px 0 #0a1830}
.mk-msg small{display:inline-block;margin-top:6px;font-size:17px;background:rgba(8,18,38,.88);border-radius:99px;padding:4px 16px}
.mk-msg small:empty{display:none}
.mk-ctl{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:center;gap:8px;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px));box-sizing:border-box}
.mk-btn{min-width:52px;height:52px;border:2px solid rgba(255,255,255,.3);border-radius:16px;background:rgba(8,18,38,.82);color:#fff;font:inherit;font-size:18px;cursor:pointer;touch-action:none;padding:0 12px}
.mk-btn:active,.mk-btn.dn,.mk-btn.on{background:#ffd43b;color:#0a1830;border-color:#ffd43b}
.mk-btn:disabled{opacity:.4}
.mk-menu{position:absolute;inset:0;display:grid;place-items:center;padding:12px;background:rgba(6,12,28,.72);overflow:auto;pointer-events:auto}
.mk-card{width:min(100%,390px);max-height:100%;overflow:auto;box-sizing:border-box;background:#fffaf0;color:#2a1d12;border-radius:22px;padding:16px;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.5)}
.mk-card h3{font-weight:400;font-size:28px;margin:0 0 4px}
.mk-card p{font-size:15px;line-height:1.45;margin:6px 0;color:#5b4632}
.mk-card .how{text-align:left;background:#fff;border-radius:12px;padding:8px 12px;font-size:14px;line-height:1.55;color:#5b4632;margin:8px 0}
.mk-card .lab{font-size:13px;color:#7a654e;margin:10px 0 4px;text-align:left}
.mk-card .opts{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px}
.mk-card .opt{min-height:46px;border:2px solid #e3d6bd;border-radius:14px;background:#fff;color:#2a1d12;font:inherit;font-size:16px;cursor:pointer;padding:4px}
.mk-card .opt small{display:block;font-size:12px;color:#7a654e}
.mk-card .opt[aria-pressed=true]{border-color:#e8590c;background:#fff1e6;box-shadow:inset 0 0 0 1px #e8590c}
.mk-card .go{width:100%;min-height:52px;border:0;border-radius:16px;background:#e8590c;color:#fff;font:inherit;font-size:20px;cursor:pointer;box-shadow:0 4px 0 #a63d05;margin-top:12px}
.mk-card .go.sub{background:#efe5d2;color:#2a1d12;box-shadow:0 4px 0 #d8c9ac;font-size:17px;min-height:46px;margin-top:9px}
.mk-card .rows{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:10px 0}
.mk-card .rows div{background:#fff;border-radius:12px;padding:8px 4px;font-size:13px;color:#7a654e}
.mk-card .rows b{display:block;font-weight:400;font-size:21px;color:#2a1d12}
@media (prefers-reduced-motion:reduce){.mk-msg{transition:none}}
`;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

function make(el, api, o) {
  if (!document.getElementById('mk-css')) { const s = document.createElement('style'); s.id = 'mk-css'; s.textContent = CSS; document.head.appendChild(s); }
  el.innerHTML = `<div class="mk ${o.cls || ''}" style="background:${o.bg || '#10203c'}"><canvas></canvas><div class="mk-frame">
    <div class="mk-top" data-k="top" hidden>${o.top || ''}<span class="sp"></span><button class="mk-pz" data-a="pause" aria-label="잠깐 멈춤">Ⅱ</button></div>
    <div class="mk-msg" data-k="msg"><b data-k="msgB"></b><small data-k="msgS"></small></div>
    <div class="mk-ctl" data-k="ctl" hidden>${o.ctl || ''}</div></div>
    <div class="mk-menu" data-k="menu"><div class="mk-card" data-k="card"></div></div></div>`;
  const root = el.firstElementChild, cv = root.querySelector('canvas'), c = cv.getContext('2d'), frame = root.querySelector('.mk-frame');
  const K = n => root.querySelector(`[data-k="${n}"]`), sfx = api.sfx, timers = new Set();
  const k = { root, cv, c, K, api, W: o.W, H: o.H, s: 1, ox: 0, oy: 0, paused: false, dead: false, playing: false, font: getComputedStyle(root).fontFamily || 'sans-serif', clamp };
  let raf = 0, last = 0, msgT = 0, fn = null, ac = null, master = null;

  function size() {
    const r = root.getBoundingClientRect(); if (!r.width || !r.height) return;
    const ch = k.playing ? (o.ctlH || 0) : 0, ah = Math.max(120, r.height - ch);
    k.W = o.flexW ? clamp(Math.round(r.width / ah * o.H), o.W, o.flexW) : o.W;
    const s = Math.min(r.width / k.W, ah / o.H), dpr = Math.min(2, window.devicePixelRatio || 1);
    k.s = s; k.ox = (r.width - k.W * s) / 2; k.oy = Math.max(0, (ah - o.H * s) / 2);
    cv.width = Math.round(k.W * s * dpr); cv.height = Math.round(o.H * s * dpr);
    cv.style.cssText = `left:${k.ox}px;top:${k.oy}px;width:${k.W * s}px;height:${o.H * s}px`;
    frame.style.left = k.ox + 'px'; frame.style.width = k.W * s + 'px'; k.dpr = dpr;
    if (o.onSize) o.onSize(k);
  }
  k.pt = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / k.s, y: (e.clientY - r.top) / k.s }; };

  /* 소리 */
  k.audio = () => { if (master) return; try { ac = sfx.ctx(); if (!ac) return; master = ac.createGain(); master.gain.value = sfx.on ? 1 : 0; master.connect(ac.destination); } catch (e) { ac = null; } };
  k.blip = (type, f0, f1, dur, vol, when) => { if (!master) return; const os = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (when || 0); os.type = type; os.frequency.setValueAtTime(f0, t); os.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); os.connect(g); g.connect(master); os.start(t); os.stop(t + dur + .02); };
  let nbuf = null;
  k.noise = (dur, vol, freq, when, q) => { if (!master) return; if (!nbuf) { nbuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + (when || 0); src.buffer = nbuf; src.loop = true; f.type = 'bandpass'; f.frequency.value = freq || 800; f.Q.value = q || .8; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); src.connect(f); f.connect(g); g.connect(master); src.start(t, Math.random() * .5); src.stop(t + dur + .02); };
  k.tune = (notes, step, type, vol) => notes.forEach((f, i) => k.blip(type || 'triangle', f, f, (step || .1) * 1.6, vol || .09, i * (step || .1)));

  /* 화면 조각 */
  k.card = html => { K('menu').hidden = html == null; if (html != null) { K('card').innerHTML = html; K('card').scrollTop = 0; } };
  k.msg = (big, small, ms) => { K('msgB').textContent = big; K('msgS').textContent = small || ''; const m = K('msg'); m.classList.add('on'); clearTimeout(msgT); msgT = setTimeout(() => m.classList.remove('on'), ms || 1400); };
  k.play = on => { k.playing = on; K('top').hidden = !on; K('ctl').hidden = !on || !o.ctl; size(); };
  k.later = (f, ms) => { const id = setTimeout(() => { timers.delete(id); if (!k.dead) f(); }, ms); timers.add(id); return id; };
  k.fmt = n => Math.round(n).toLocaleString('ko-KR');
  k.result = (title, text, rows, buttons) => k.card(`<h3>${title}</h3><p>${text}</p><div class="rows">${rows.map(r => `<div><b>${r[0]}</b>${r[1]}</div>`).join('')}</div>${buttons || '<button class="go" data-a="retry">다시 하기</button><button class="go sub" data-a="menu">처음으로</button><button class="go sub" data-a="exit">그만하기</button>'}`);
  k.opts = (name, list, cur) => `<div class="opts">${list.map(([v, t, s]) => `<button class="opt" data-a="opt" data-n="${name}" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${t}${s ? `<small>${s}</small>` : ''}</button>`).join('')}</div>`;
  k.pause = () => { if (!k.playing || k.paused || !K('menu').hidden) return; k.paused = true; k.card('<h3>잠깐 멈춤</h3><p>준비되면 이어서 해요.</p><button class="go" data-a="resume">이어서 하기</button><button class="go sub" data-a="menu">그만하고 처음으로</button>'); if (o.onPause) o.onPause(true); };
  root.addEventListener('click', e => {
    const t = e.target.closest('[data-a]'); if (!t || !root.contains(t)) return; const a = t.dataset.a; k.audio();
    if (a === 'pause') return k.pause();
    if (a === 'resume') { k.paused = false; last = 0; k.card(null); if (o.onPause) o.onPause(false); return; }
    if (a === 'exit') return api.exit();
    if (a === 'menu') k.paused = false;
    if (a === 'opt') { t.parentNode.querySelectorAll('.opt').forEach(b => b.setAttribute('aria-pressed', b === t)); }
    if (o.on) o.on(a, t);
  });
  const kd = e => { if (e.key === 'Escape') return k.pause(); if (o.key && k.playing && !k.paused) o.key(e, true); }, ku = e => { if (o.key) o.key(e, false); };
  window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
  k.loop = f => { fn = f; };
  function tick(now) { raf = requestAnimationFrame(tick); if (!cv.width || !fn) return; let dt = last ? Math.min(.034, (now - last) / 1000) : 0; last = now; if (k.paused) dt = 0; c.setTransform(k.s * k.dpr, 0, 0, k.s * k.dpr, 0, 0); fn(dt, now / 1000); }
  const ro = new ResizeObserver(size); ro.observe(root); size(); raf = requestAnimationFrame(tick);
  k.handle = { pause: k.pause, onMute(on) { if (master) master.gain.value = on ? 1 : 0; }, destroy() { k.dead = true; cancelAnimationFrame(raf); ro.disconnect(); clearTimeout(msgT); timers.forEach(clearTimeout); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); if (o.onDestroy) o.onDestroy(); if (master) { try { master.disconnect(); } catch (e) {} master = null; } } };
  return k;
}

/* 둥근 네모, 글자 등 자주 쓰는 그리기 */
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function text(c, k, str, x, y, size, color, align, stroke) { c.font = `${size}px ${k.font}`; c.textAlign = align || 'center'; c.textBaseline = 'middle'; if (stroke) { c.lineWidth = Math.max(2, size * .22); c.strokeStyle = stroke; c.lineJoin = 'round'; c.strokeText(str, x, y); } c.fillStyle = color; c.fillText(str, x, y); }
window.ChoiMini = { make, rr, text, clamp };
})();

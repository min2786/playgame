/* 최씨네 게임장 · 새 게임 5종 공통 도구 (화면 틀, 버튼, 결과창, 그림 불러오기) */
(() => {
'use strict';
const CSS = `
.kk{position:absolute;inset:0;overflow:hidden;font-family:Jua,'Malgun Gothic',sans-serif;color:#28324e;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;-webkit-text-size-adjust:100%;text-size-adjust:100%;container-type:size;background:var(--kk-bg,#bfe6ff)}
.kk *{box-sizing:border-box}.kk [hidden]{display:none!important}
:where(.kk) button{font:inherit;color:inherit;cursor:pointer;-webkit-appearance:none;appearance:none;touch-action:manipulation;-webkit-touch-callout:none}
.kk canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.kk-hud{position:absolute;left:0;right:0;top:0;z-index:3;display:flex;align-items:center;gap:8px;padding:8px 10px;pointer-events:none}
.kk-hud>*{pointer-events:auto}.kk-hud .sp{flex:1}
.kk-chip{display:inline-flex;align-items:center;gap:5px;height:38px;padding:0 14px;border-radius:99px;background:rgba(255,255,255,.92);border:3px solid #fff;box-shadow:0 3px 0 rgba(30,50,90,.25);font-size:18px;white-space:nowrap}
.kk-ib{width:44px;height:44px;border-radius:50%;border:3px solid #fff;background:linear-gradient(180deg,#6cc3ff,#2f86e0);color:#fff;font-size:20px;display:grid;place-items:center;box-shadow:0 3px 0 #1d5aa3;padding:0;font-family:system-ui,sans-serif}
.kk-ib:active{transform:translateY(2px);box-shadow:0 1px 0 #1d5aa3}
.kk-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:54px;padding:0 24px;border:4px solid #fff;border-radius:99px;font-size:22px;color:#fff;background:linear-gradient(180deg,var(--a,#ffd84a),var(--b,#ffab1f));box-shadow:0 5px 0 var(--s,#c97700),0 8px 18px rgba(30,40,80,.25);text-shadow:0 2px 0 rgba(0,0,0,.18);white-space:nowrap}
.kk-btn:active{transform:translateY(3px);box-shadow:0 2px 0 var(--s,#c97700)}
.kk-btn.blue{--a:#6cc8ff;--b:#2f86e0;--s:#1d5aa3}.kk-btn.green{--a:#7be07a;--b:#35b04a;--s:#1f7a31}.kk-btn.pink{--a:#ff9ccf;--b:#ef5aa3;--s:#b23478}.kk-btn.purple{--a:#c7a2ff;--b:#8b5cf0;--s:#5b34b8}.kk-btn.gray{--a:#c9d2e3;--b:#8f9bb5;--s:#626d88}
.kk-btn small{font-size:.62em;opacity:.95}
.kk-layer{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2.4cqh;padding:3cqh 3cqw;overflow:auto}
.kk-menu{background:var(--kk-menu,linear-gradient(180deg,#8fd8ff,#d9f4ff))}
.kk-logo{margin:0;font-weight:400;font-size:min(13cqh,11cqw);line-height:1;color:#ffe14f;-webkit-text-stroke:min(1.3cqh,1.1cqw) #23407e;paint-order:stroke fill;text-shadow:0 min(1cqh,.9cqw) 0 #183067;text-align:center}
.kk-sub{margin:0;font-size:min(3.6cqh,4.2cqw);color:#23407e;background:rgba(255,255,255,.8);padding:.6cqh 2.4cqh;border-radius:99px;text-align:center}
.kk-row{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}
.kk-cards{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;max-width:900px}
.kk-card{width:min(200px,28cqw);min-height:min(160px,30cqh);border:4px solid #fff;border-radius:22px;padding:10px 8px;background:linear-gradient(160deg,var(--a,#fff),var(--b,#e9f2ff));box-shadow:0 5px 0 rgba(30,50,90,.25);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-size:19px;color:#23407e}
.kk-card b{font-weight:400;font-size:min(9cqh,52px);line-height:1;font-family:system-ui,sans-serif}.kk-card small{font-size:13px;color:#5a6a90}
.kk-card:disabled{filter:grayscale(1);opacity:.6}
.kk-card.on{outline:5px solid #ffcf3a}
.kk-shade{background:rgba(20,35,80,.45);backdrop-filter:blur(3px)}
.kk-panel{width:min(520px,94%);max-height:94%;overflow:auto;padding:18px 18px 20px;border:4px solid #fff;border-radius:28px;background:linear-gradient(180deg,#ffffff,#eaf4ff);box-shadow:0 8px 0 rgba(30,50,90,.3),0 20px 40px rgba(10,20,60,.3);text-align:center}
.kk-panel h2{margin:0 0 6px;font-weight:400;font-size:32px;color:#ffcf2e;-webkit-text-stroke:5px #23407e;paint-order:stroke fill}
.kk-panel p{margin:6px 0;font-size:17px}.kk-big{font-size:40px;color:#e8871a}
.kk-acts{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:12px}
.kk-toast{position:absolute;left:50%;top:14%;z-index:6;transform:translate(-50%,-10px);padding:8px 18px;border-radius:99px;background:#fff;border:3px solid #ffcf3a;font-size:19px;opacity:0;transition:.25s;pointer-events:none;white-space:nowrap;box-shadow:0 4px 0 rgba(30,50,90,.2)}
.kk-toast.on{opacity:1;transform:translate(-50%,0)}
.kk-ph{position:absolute;right:6px;bottom:4px;z-index:2;font-size:11px;color:rgba(30,50,90,.45);pointer-events:none}
`;
function css() { if (document.getElementById('kk-css')) return; const s = document.createElement('style'); s.id = 'kk-css'; s.textContent = CSS; document.head.appendChild(s); }
/* 그림 불러오기: ready=false 인 게임은 요청을 보내지 않고 대체 그림을 그려요 */
function images(game, names, ready, ver) {
  const out = {};
  if (!ready) return { get: () => null, ok: () => false };
  names.forEach(n => { const i = new Image(); i.decoding = 'async'; i.src = 'games/assets/' + game + '/' + n + '.webp?v=' + (ver || 1); out[n] = i; });
  return { get: n => { const i = out[n]; return i && i.complete && i.naturalWidth ? i : null; }, ok: n => !!(out[n] && out[n].complete && out[n].naturalWidth) };
}
function tone(api, f, d, w, v) { try { api.sfx.tone(f, d, w, v); } catch (e) {} }
function shell(el, opt) {
  css();
  el.innerHTML = '<div class="kk"' + (opt.bg ? ' style="--kk-bg:' + opt.bg + (opt.menuBg ? ';--kk-menu:' + opt.menuBg : '') + '"' : '') + '></div>';
  const root = el.firstElementChild;
  const toastEl = document.createElement('div'); toastEl.className = 'kk-toast'; root.appendChild(toastEl);
  let tt = 0;
  return {
    root,
    toast(m) { toastEl.textContent = m; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 1500); },
    layer(cls, html) { const d = document.createElement('div'); d.className = 'kk-layer ' + (cls || ''); d.innerHTML = html || ''; root.appendChild(d); return d; },
    panel(html) { const d = this.layer('kk-shade', '<section class="kk-panel">' + html + '</section>'); return d; },
    clear(sel) { root.querySelectorAll(sel || '.kk-layer').forEach(n => n.remove()); }
  };
}
/* 캔버스를 논리 크기(W×H)에 맞춰 화면에 꽉 차게(cover) 맞추는 도우미 */
function fitCanvas(canvas, W, H, onResize) {
  const ctx = canvas.getContext('2d');
  const st = { W, H, s: 1, ox: 0, oy: 0, cw: 1, ch: 1 };
  let first = true;
  function size() {
    const r = canvas.getBoundingClientRect(); if (!r.width || !r.height) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    st.cw = r.width; st.ch = r.height;
    st.s = Math.min(r.width / W, r.height / H); st.ox = (r.width - W * st.s) / 2; st.oy = (r.height - H * st.s) / 2;
    ctx.setTransform(dpr * st.s, 0, 0, dpr * st.s, dpr * st.ox, dpr * st.oy);
    if (onResize && !first) onResize();
  }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(size) : null;
  if (ro) ro.observe(canvas); else window.addEventListener('resize', size);
  size(); first = false;
  st.toWorld = (cx, cy) => { const r = canvas.getBoundingClientRect(); return { x: (cx - r.left - st.ox) / st.s, y: (cy - r.top - st.oy) / st.s }; };
  st.stop = () => { if (ro) ro.disconnect(); else window.removeEventListener('resize', size); };
  st.ctx = ctx;
  return st;
}
function rr(ctx, x, y, w, h, r) { if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; } r = Math.max(0, Math.min(r, w / 2, h / 2)); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
/* 격자판(시트) 한 칸 그리기: 시트는 cols×rows 같은 크기 칸, 각 칸 가운데에 그림 하나 */
function cell(ctx, img, cols, rows, i, cx, cy, w, flip) {
  const cw = img.naturalWidth / cols, ch = img.naturalHeight / rows, sx = (i % cols) * cw, sy = Math.floor(i / cols) * ch, h = w * ch / cw;
  ctx.save(); ctx.translate(cx, cy); if (flip) ctx.scale(-1, 1); ctx.drawImage(img, sx, sy, cw, ch, -w / 2, -h / 2, w, h); ctx.restore();
}
/* DOM용: 칸 하나를 배경으로 보여 주는 style 문자열 */
function cellStyle(url, cols, rows, i) { return 'background:url(' + url + ') ' + ((i % cols) / Math.max(1, cols - 1) * 100) + '% ' + (Math.floor(i / cols) / Math.max(1, rows - 1) * 100) + '%/' + (cols * 100) + '% ' + (rows * 100) + '% no-repeat'; }
window.KidKit = { css, images, tone, shell, fitCanvas, rr, cell, cellStyle };
})();

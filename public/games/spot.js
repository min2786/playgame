/* SID · 틀린그림찾기 리뉴얼 (17 스테이지 × 3그림) */
(() => {
let CSS = `
.sp{position:absolute;inset:0;overflow-y:auto;background:linear-gradient(145deg,#f4efff 0%,#fff3fa 55%,#edf7ff 100%);color:#44365f;font:18px/1.4 Jua,sans-serif;-webkit-overflow-scrolling:touch}
.sp *{box-sizing:border-box;min-width:0}
.sp .screen{max-width:1180px;margin:0 auto;padding:16px max(4vw,12px) 32px}
.sp .screen[hidden]{display:none}
.sp h1{margin:0;font-size:clamp(28px,6vw,42px);line-height:1.05;font-weight:400}
.sp .top{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:10px}
.sp .total{background:#fff;border:1px solid #e5dcfa;border-radius:999px;padding:6px 16px;font-size:20px;white-space:nowrap;box-shadow:0 3px 12px #7460a51a}
.sp .total b{color:#e39b00;font-weight:400}
.sp .lead{margin:8px 0 16px;font-size:17px;color:#817493;word-break:keep-all}
.sp .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
@media(max-width:520px){.sp .grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.sp .card .info{padding:7px 9px 10px}.sp .nm{font-size:18px}.sp .num{font-size:13px}}
.sp .card{font:inherit;color:inherit;text-align:left;border:1px solid #e8def8;padding:0;background:#fff;border-radius:22px;overflow:hidden;cursor:pointer;box-shadow:0 5px 18px #64518c18;display:flex;flex-direction:column}
.sp .card svg{display:block;width:100%;height:auto;aspect-ratio:3/2}
.sp .card .info{padding:8px 12px 12px;display:grid;gap:2px}
.sp .row{display:flex;justify-content:space-between;align-items:center;gap:6px}
.sp .num{font-size:15px;color:#8a6a4a}
.sp .nm{font-size:21px}
.sp .age{font-size:14px;background:#eee8ff;color:#7154a8;border-radius:999px;padding:2px 10px;white-space:nowrap;justify-self:start}.sp .difficulty{font-size:14px;color:#e3a52e;white-space:nowrap}.sp .difficulty b{color:#8c70c2;font-weight:400}
.sp .mini{display:flex;gap:2px}.sp .mini svg{width:20px;height:20px;aspect-ratio:auto}
.sp .card{position:relative}.sp .card.lock{cursor:not-allowed;background:#f7f4fc}.sp .card.lock svg.th{filter:grayscale(.85) brightness(1.02) blur(1.2px);opacity:.55}.sp .card.lock .nm{color:#a89bbd}
.sp .lk{position:relative}.sp .lockbadge{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:#6c5a8c;font-size:13px;text-align:center;padding:0 8px;word-break:keep-all}.sp .lockbadge i{width:40px;height:40px;border-radius:50%;background:#fff;display:grid;place-items:center;box-shadow:0 3px 10px #5a468033}.sp .lockbadge svg{width:22px!important;height:22px!important;aspect-ratio:auto!important}
.sp .lvl{font-size:13px;border-radius:999px;padding:2px 9px;white-space:nowrap}.sp .lvl.l1{background:#dff7e8;color:#23874f}.sp .lvl.l2{background:#fff1d1;color:#a8670a}.sp .lvl.l3{background:#ffe0e6;color:#c2334f}
.sp .earned{display:flex;align-items:center;gap:2px}.sp .earned svg{width:24px;height:24px;aspect-ratio:auto;color:#cbbfe0}.sp .earned small{margin-left:4px;font-size:13px;color:#9a8cb3}
.sp .ribbon{position:absolute;top:10px;left:-4px;background:#ff7a59;color:#fff;font-size:14px;padding:3px 12px 3px 10px;border-radius:0 999px 999px 0;box-shadow:0 3px 8px #ff7a5955;z-index:1}
.sp .card.cur{outline:4px solid #ff9c7d;outline-offset:-4px;box-shadow:0 8px 22px #ff7a5933}
.sp .btn{font:inherit;font-size:18px;border:1px solid #e5dcfa;border-radius:999px;min-height:44px;padding:0 18px;cursor:pointer;background:#fff;color:#554471;box-shadow:0 3px 10px #64518c18;white-space:nowrap}
.sp .btn:disabled{opacity:.45;cursor:default}
.sp .gtop{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;margin-bottom:8px}
.sp .ttl{flex:1;display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;font-size:21px}
.sp .timer{min-width:120px;background:#fff8e6;border-radius:999px;padding:4px 14px;font-size:18px;white-space:nowrap;position:relative;overflow:hidden}
.sp .timer[hidden]{display:none}
.sp .timer i{position:absolute;left:0;right:0;bottom:0;height:4px;background:#2f8fdc;transform-origin:left;transition:transform 1s linear}
.sp .timer.low{color:#e53935}.sp .timer.low i{background:#e53935}
.sp .say{font-size:19px;margin:0 0 10px;min-height:1.4em}
.sp .pics{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}
.sp .pic{position:relative;background:#fff;border:1px solid #e7def8;border-radius:20px;padding:6px;box-shadow:0 5px 18px #64518c18}
.sp .pic svg{display:block;width:100%;height:auto;border-radius:13px;cursor:crosshair;touch-action:manipulation}
.sp .tag{position:absolute;top:-10px;left:14px;background:#a98be2;color:#fff;border-radius:999px;padding:2px 12px;font-size:15px;z-index:1}
.sp .bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-top:14px;background:#fff;border:1px solid #e7def8;border-radius:20px;padding:10px 14px;box-shadow:0 4px 14px #64518c12}
.sp .stars{display:flex;flex-wrap:wrap;gap:4px}.sp .stars svg{width:32px;height:32px}
.sp .btn.hint{background:linear-gradient(135deg,#b99df0,#9271d8);border:0;color:#fff;box-shadow:0 3px 10px #9271d833}
.sp .over{position:absolute;inset:0;display:none;place-items:center;background:rgba(30,15,50,.6);padding:20px;z-index:5}
.sp .over.on{display:grid;position:fixed}
.sp .win{background:#fff;border:1px solid #e7def8;border-radius:28px;padding:26px 22px;text-align:center;max-width:380px;width:100%;box-shadow:0 12px 40px #30234b33}
.sp .win h2{font-weight:400;font-size:clamp(30px,8vw,40px);line-height:1.1;margin:6px 0}
.sp .win p{margin:0 0 16px}
.sp .win .big{display:flex;justify-content:center;gap:6px;margin:4px 0 8px}.sp .win .big svg{width:56px;height:56px}
.sp .win .acts{display:grid;gap:10px}
.sp .win .go{background:linear-gradient(135deg,#b99df0,#9271d8);border:0;color:#fff;font-size:21px;min-height:52px}
.sp .found.opp{stroke:#2f8fdc}
.sp .vsscore{display:flex;gap:8px;align-items:center;font-size:20px}
.sp .vsscore b{font-weight:400;background:#ff3d7f;color:#fff;border-radius:999px;padding:2px 12px}
.sp .vsscore b.o{background:#2f8fdc}
.sp .found{fill:none;stroke:#ff3d7f;stroke-width:5;stroke-dasharray:420;stroke-dashoffset:420;animation:spdraw .5s ease-out forwards}
.sp .hintc{fill:rgba(255,210,63,.3);stroke:#ffb300;stroke-width:5;stroke-dasharray:10 7;animation:sppulse .45s ease-in-out 4 alternate}
.sp .miss{stroke:#e53935;stroke-width:6;stroke-linecap:round;animation:spfade .7s forwards}
.sp-conf{position:fixed;top:-20px;width:12px;height:16px;border-radius:3px;z-index:60;animation:spfall 2.2s linear forwards;pointer-events:none}
.sp .stars .on,.sp .big .on{animation:sppop .4s}
@keyframes spdraw{to{stroke-dashoffset:0}}
@keyframes sppulse{to{opacity:.25}}
@keyframes spfade{to{opacity:0}}
@keyframes spfall{to{transform:translateY(110vh) rotate(540deg)}}
@keyframes sppop{0%{transform:scale(.3)}70%{transform:scale(1.15)}100%{transform:scale(1)}}
@media(max-width:720px){.sp .pics{grid-template-columns:minmax(0,1fr);gap:16px}.sp .ttl{font-size:18px;flex-basis:100%;order:3}.sp .say{font-size:17px}.sp .stars svg{width:26px;height:26px}}
@media(max-width:400px){.sp .grid{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}.sp .nm{font-size:18px}}
`;
CSS += "\n/* 2026 pastel fantasy UI */\n.sp{background:radial-gradient(ellipse at 50% -10%,#fff 0,#fff8ff 42%,#f2eaff 100%);color:#513b70;font-family:system-ui,-apple-system,\"Apple SD Gothic Neo\",sans-serif}\n.sp .screen{max-width:1240px;padding:18px clamp(12px,3vw,34px) 30px}\n.sp .top{align-items:center;background:linear-gradient(105deg,#fff,#fff8fd 58%,#f4edff);border:1px solid #e8d7ff;border-radius:26px;padding:14px 18px;box-shadow:0 8px 26px #9270c51a}\n.sp h1{font-weight:900;letter-spacing:-1.4px;color:#593d83}\n.sp .lead{color:#806b9c;font-weight:650;margin:12px 4px 18px}\n.sp .total{background:#fff;border-color:#eadcfb;color:#7655a7}\n.sp .grid{grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:16px}\n.sp .card{border:2px solid #fff;border-radius:24px;box-shadow:0 5px 18px #8063a51c;transition:transform .18s}\n.sp .card:active{transform:scale(.985)}.sp .card.cur{outline:3px solid #b88be9;outline-offset:1px}\n.sp .card .info{padding:10px 13px 14px}.sp .nm{font-weight:850;color:#563a7c}\n.sp .age{background:#f1e8ff;color:#7a55a8;font-weight:750}.sp .difficulty{color:#f2b52c}\n.sp .gtop{background:linear-gradient(100deg,#fff,#fff7fd 60%,#f4efff);border:1px solid #eadcf9;border-radius:24px;padding:10px 14px;margin-bottom:12px;box-shadow:0 5px 18px #8063a51a}\n.sp .ttl{font-weight:850;color:#563b7c}.sp .btn{border:1px solid #e5d5f7;background:#fff;color:#634784;font-weight:750;box-shadow:0 3px 10px #7352a51a}\n.sp .btn.hint,.sp .win .go{background:linear-gradient(135deg,#bd91f1,#9362d4);color:#fff;border:0;box-shadow:0 5px 14px #9362d44a}\n.sp .pic{border:5px solid #fff;border-radius:25px;padding:5px;box-shadow:0 7px 22px #7654a51c}.sp .pic svg{border-radius:17px}\n.sp .tag{top:-12px;left:16px;background:#ad83df;font-weight:800;padding:3px 14px;box-shadow:0 3px 8px #7550a533}\n.sp .say{font-weight:750;color:#674c89;margin:2px 4px 12px}\n.sp .bar{border:1px solid #eadcf9;border-radius:24px;padding:12px 16px;box-shadow:0 5px 18px #7654a51a}\n.sp .stars svg{width:36px;height:36px}.sp .over{backdrop-filter:blur(7px);background:#38234d88}\n.sp .win{border:2px solid #eadbff;box-shadow:0 18px 50px #39234b55}.sp .win h2{color:#68458d;font-weight:900}\n.sp .game-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}\n.sp .brandmark{display:flex;align-items:center;gap:10px;min-width:0}\n.sp .mascot{width:64px;height:64px;flex:none;filter:drop-shadow(0 4px 4px #7750a52b)}\n.sp .brandcopy{font-size:clamp(19px,3vw,30px);font-weight:950;letter-spacing:-1px;color:#69438f}\n.sp .stagepill{border:1px solid #e2d1f6;background:#fff;border-radius:999px;padding:7px 15px;font-size:15px;font-weight:850;color:#7957a0;white-space:nowrap}\n.sp .hudright{display:flex;align-items:center;gap:8px}.sp .heart{font-size:clamp(22px,3vw,32px);color:#f06b9d;text-shadow:0 2px #fff}\n.sp .pausebtn{width:48px;height:48px;border-radius:50%;padding:0;font-size:21px;background:linear-gradient(145deg,#c49af3,#9569d8);color:#fff;border:3px solid #fff}\n.sp .bar .hint{min-width:116px;min-height:48px;font-size:20px}.sp .hint-icon{width:25px;height:25px;object-fit:contain;vertical-align:middle;margin-right:7px}.sp .sp-hitfx{pointer-events:none;animation:spHit .7s ease-out forwards}@keyframes spHit{0%{opacity:0;transform:scale(.45)}35%{opacity:1}100%{opacity:0;transform:scale(1.35)}}\n@media(max-width:720px){.sp .screen{padding:10px 10px 24px}.sp .game-head{gap:6px;margin-bottom:9px}.sp .mascot{width:48px;height:48px}.sp .brandcopy{font-size:19px}.sp .stagepill{font-size:12px;padding:6px 9px}.sp .hudright{gap:3px}.sp .heart{font-size:22px}.sp .pausebtn{width:40px;height:40px}.sp .gtop{padding:8px 10px;border-radius:18px}.sp .pics{grid-template-columns:minmax(0,1fr);gap:16px}.sp .pic{border-width:4px;border-radius:20px}.sp .pic svg{border-radius:14px}.sp .bar{position:sticky;bottom:8px;z-index:3;padding:8px 12px}.sp .stars svg{width:29px;height:29px}.sp .bar .hint{min-width:96px;min-height:44px;font-size:18px}}\n";
CSS += "\n/* Reference-matched storybook game screen */\n.sp{background:radial-gradient(ellipse at 50% 0%,#fff8ff 0%,#f4d9ff 42%,#ead1fb 100%);color:#57347f;font-family:\"Jua\",\"Apple SD Gothic Neo\",sans-serif}\n.sp:before{content:\"\";position:fixed;inset:0;pointer-events:none;z-index:0;opacity:.5;background-image:radial-gradient(circle at 8% 18%,#fff 0 2px,transparent 3px),radial-gradient(circle at 91% 27%,#fff 0 2px,transparent 3px),radial-gradient(circle at 20% 88%,#fff 0 2px,transparent 3px),radial-gradient(circle at 78% 82%,#fff 0 2px,transparent 3px)}\n.sp .screen{position:relative;z-index:1;max-width:none;width:100%;min-height:100%;padding:10px clamp(10px,1.6vw,28px) 18px}\n.sp .game-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 12px;padding:0 4px}\n.sp .brandmark{display:flex;align-items:center;gap:12px;min-width:0}\n.sp .mascot{width:clamp(54px,6vw,90px);height:clamp(54px,6vw,90px);padding:4px;border-radius:50%;background:radial-gradient(circle,#fff 0 42%,#f7c6ff 65%,#c987ef 100%);border:3px solid #fff;box-shadow:0 3px 12px #8b4dbb55}\n.sp .brandcopy{font-size:clamp(24px,3.1vw,48px);font-weight:950;letter-spacing:-1.5px;color:#68349a;text-shadow:0 2px #fff,0 4px 0 #d8a5f4}\n.sp .stagepill{font-size:clamp(13px,1.3vw,20px);padding:7px 18px;border:2px solid #e7c8fa;background:linear-gradient(#fff,#f8eaff);box-shadow:0 3px 0 #d5b2ee;color:#70419b}\n.sp .hudright{gap:12px}\n.sp .heart{font-size:clamp(26px,3vw,42px);letter-spacing:2px;color:#f05a91;text-shadow:0 2px #fff,0 3px 0 #c94d8c}\n.sp .pausebtn{width:clamp(44px,4.5vw,62px);height:clamp(44px,4.5vw,62px);border:4px solid #fff;background:linear-gradient(145deg,#df9cff,#9b51d2);box-shadow:0 4px 0 #8042b2,0 5px 12px #70418e55;font-size:clamp(19px,2vw,27px)}\n.sp .gtop{display:flex;align-items:center;gap:12px;margin:0 0 10px;padding:9px 14px;border-radius:24px;border:2px solid #fff;background:linear-gradient(100deg,#fff9ff,#f4e5ff);box-shadow:0 4px 0 #dfc0f3,0 7px 18px #9c68bd25}\n.sp .gtop .btn{border:2px solid #ead4fa;background:linear-gradient(#fff,#f9edff);box-shadow:0 3px 0 #ddc0f1;color:#68428d}\n.sp .ttl{font-size:clamp(18px,2vw,28px);font-weight:900;color:#633b8d}\n.sp .age{border:1px solid #ead6fa;background:#f2e5ff;color:#8a5ab0;border-radius:999px;padding:3px 12px}\n.sp .say{font-size:clamp(16px,1.5vw,23px);font-weight:850;color:#714795;margin:2px 4px 12px}\n.sp .pics{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(10px,1.2vw,20px)}\n.sp .pic{border:6px solid #fff;border-radius:clamp(20px,2vw,34px);padding:5px;background:linear-gradient(145deg,#fff,#f8dcff);box-shadow:0 6px 0 #d6a5ed,0 10px 22px #75449a33}\n.sp .pic svg{border-radius:clamp(14px,1.5vw,24px);overflow:hidden}\n.sp .tag{top:-12px;left:18px;padding:4px 16px;border:2px solid #fff;background:linear-gradient(145deg,#d69af4,#9860d1);box-shadow:0 3px 0 #8751b7;font-size:clamp(14px,1.2vw,19px)}\n.sp .bar{display:flex;align-items:center;justify-content:space-between;margin-top:14px;padding:10px 20px;min-height:68px;border:3px solid #fff;border-radius:28px;background:linear-gradient(100deg,#fff,#fff5ff 55%,#f2e4ff);box-shadow:0 5px 0 #d9b2ee,0 8px 18px #8252a52b}\n.sp .stars{gap:5px}.sp .stars svg{width:clamp(30px,3vw,48px);height:clamp(30px,3vw,48px)}\n.sp .bar .hint{display:flex;align-items:center;justify-content:center;gap:8px;min-width:clamp(116px,14vw,190px);min-height:clamp(48px,5vw,68px);padding:0 22px;border:3px solid #fff;border-radius:999px;background:linear-gradient(145deg,#d69bff,#9147d0);box-shadow:0 4px 0 #7437ad,0 7px 12px #8547b744;color:#fff;font-size:clamp(19px,2vw,28px);text-shadow:0 2px #7437ad}\n.sp .hint-icon{width:clamp(24px,2.4vw,36px);height:clamp(24px,2.4vw,36px);margin:0;filter:drop-shadow(0 2px 1px #7542a8)}\n.sp .timer{display:none!important}\n.sp .screen[data-v=game]{padding-top:8px}\n@media(min-width:1000px){.sp .pics{grid-template-columns:repeat(2,minmax(0,1fr))}.sp .screen[data-v=game]{display:flex;flex-direction:column}.sp .screen[data-v=game] .pics{flex:1;min-height:0}.sp .screen[data-v=game] .pic{min-height:0}.sp .screen[data-v=game] .pic svg{height:100%;max-height:calc(100vh - 300px);aspect-ratio:auto}}\n@media(max-width:720px){.sp .screen{padding:8px 9px 14px}.sp .game-head{gap:6px;margin-bottom:8px}.sp .brandmark{gap:6px}.sp .mascot{width:43px;height:43px}.sp .brandcopy{font-size:clamp(17px,4.8vw,23px);letter-spacing:-.8px}.sp .stagepill{font-size:11px;padding:5px 8px}.sp .hudright{gap:5px}.sp .heart{font-size:21px;letter-spacing:0}.sp .pausebtn{width:38px;height:38px;border-width:3px}.sp .gtop{padding:7px 9px;gap:7px;border-radius:17px}.sp .ttl{font-size:15px;gap:5px}.sp .gtop .btn{font-size:14px;min-height:38px;padding:0 10px}.sp .say{font-size:15px;margin-bottom:9px}.sp .pics{grid-template-columns:minmax(0,1fr);gap:13px}.sp .pic{border-width:4px;border-radius:18px;padding:4px}.sp .pic svg{border-radius:12px}.sp .tag{font-size:13px;top:-10px}.sp .bar{margin-top:10px;min-height:54px;padding:6px 10px;border-radius:20px}.sp .stars svg{width:26px;height:26px}.sp .bar .hint{min-width:94px;min-height:42px;padding:0 14px;font-size:17px;border-width:2px}}\n@media(max-width:720px) and (orientation:landscape){.sp .pics{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.sp .screen[data-v=game]{display:flex;flex-direction:column}.sp .screen[data-v=game] .pics{flex:1;min-height:0}.sp .screen[data-v=game] .pic svg{height:100%;max-height:calc(100vh - 170px);aspect-ratio:auto}.sp .say{margin:0 4px 6px}.sp .gtop{margin-bottom:6px}.sp .bar{margin-top:7px}}\n";

/* ---------- 도구 ---------- */
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const C=(h,s,l)=>`hsl(${Math.round(((h%360)+360)%360)} ${s}% ${Math.max(0,Math.min(100,l))}%)`;
const RG=(id,h,s,l,d=18)=>`<radialGradient id="${id}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="${C(h,s,l+d)}"/><stop offset=".55" stop-color="${C(h,s,l)}"/><stop offset="1" stop-color="${C(h,s,l-d)}"/></radialGradient>`;
const LG=(id,a,b,hz)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${hz?1:0}" y2="${hz?0:1}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const LG3=(id,a,b,c)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".6" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
const U=id=>`url(#${id})`;
const starPts=(cx,cy,R,r,n=5)=>{let p=[];for(let i=0;i<n*2;i++){const a=Math.PI/n*i-Math.PI/2,d=i%2?r:R;p.push((cx+Math.cos(a)*d).toFixed(1)+','+(cy+Math.sin(a)*d).toFixed(1))}return p.join(' ')};
const hsh=n=>(Math.imul(n^0x5bd1e995,2654435761)>>>0)%10;

/* ---------- 그림 재료 (r: 폭 반지름, hh: 높이, g: 위치층, col: 색 바꾸기 가능, flip: 좌우 반전이 보임) ---------- */
const K={
tree:{r:46,hh:120,g:'ground',col:1,h:[88,130],d:(o,i)=>`<defs>${RG(i+'a',o.h,48,34)}${LG(i+'b','#7a5434','#3b2716',1)}${RG(i+'c',2,80,46)}</defs><path d="M-9 0 Q-5 -30 -6 -58 L6 -58 Q5 -30 9 0Z" fill="${U(i+'b')}"/><circle cx="-26" cy="-64" r="27" fill="${U(i+'a')}"/><circle cx="26" cy="-64" r="27" fill="${U(i+'a')}"/><circle cx="0" cy="-86" r="34" fill="${U(i+'a')}"/>${o.v?[[-16,-72],[14,-94],[22,-60],[-6,-56],[-22,-90]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5.5" fill="${U(i+'c')}"/>`).join(''):''}`},
pine:{r:36,hh:118,g:'ground',col:1,h:[120,160],d:(o,i)=>{const T=[[-118,-70,24],[-92,-42,32],[-66,-14,40]];return `<defs>${LG(i+'a',C(o.h,40,34),C(o.h,48,15),1)}</defs><rect x="-5" y="-16" width="10" height="16" fill="#4a3220"/>`+T.map(([t,b,w])=>`<polygon points="0,${t} ${-w},${b} ${w},${b}" fill="${U(i+'a')}"/>`).join('')+(o.v?T.map(([t,b,w])=>`<polygon points="0,${t} ${-w*.4},${t+(b-t)*.4} ${w*.4},${t+(b-t)*.4}" fill="#f4f8ff"/>`).join(''):'')}},
bush:{r:38,hh:46,g:'ground',col:1,h:[85,125],d:(o,i)=>`<defs>${RG(i+'a',o.h,45,36)}</defs><circle cx="-18" cy="-16" r="18" fill="${U(i+'a')}"/><circle cx="18" cy="-16" r="18" fill="${U(i+'a')}"/><circle cx="0" cy="-26" r="22" fill="${U(i+'a')}"/>${o.v?[[-14,-22],[8,-36],[22,-14],[-2,-14],[-24,-12]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.5" fill="#d7263d"/>`).join(''):''}`},
flower:{r:16,hh:52,g:'ground',col:1,h:[0,360],d:(o,i)=>`<defs>${RG(i+'a',o.h,80,62)}</defs><path d="M0 0 Q-3 -20 0 -40" stroke="#3f8f3a" stroke-width="3" fill="none"/><ellipse cx="-7" cy="-16" rx="7" ry="3" fill="#4caf50" transform="rotate(-30 -7 -16)"/>${[0,1,2,3,4,5].map(k=>`<ellipse cx="0" cy="-49" rx="5" ry="9" fill="${U(i+'a')}" transform="rotate(${k*60} 0 -40)"/>`).join('')}<circle cx="0" cy="-40" r="4.5" fill="#f2b705"/>${o.v?`<path d="M0 -22 Q8 -26 10 -32" stroke="#3f8f3a" stroke-width="2" fill="none"/><circle cx="11" cy="-34" r="4.5" fill="${U(i+'a')}"/>`:''}`},
mushroom:{r:22,hh:38,g:'ground',col:1,h:[0,25],d:(o,i)=>`<defs>${RG(i+'a',o.h,75,45)}${LG(i+'b','#fff7e6','#d9c9a8',1)}</defs><path d="M-6 0 Q-7 -10 -5 -18 H5 Q7 -10 6 0Z" fill="${U(i+'b')}"/><path d="M-22 -16 Q-20 -38 0 -38 Q20 -38 22 -16 Q0 -20 -22 -16Z" fill="${U(i+'a')}"/>${o.v?'<circle cx="-10" cy="-27" r="3" fill="#fff"/><circle cx="4" cy="-32" r="3.5" fill="#fff"/><circle cx="13" cy="-23" r="2.5" fill="#fff"/>':''}`},
rock:{r:26,hh:30,g:'ground',col:0,h:[20,220],d:(o,i)=>`<defs>${RG(i+'a',o.h,8,58,20)}</defs><path d="M-26 0 Q-28 -14 -13 -24 Q3 -32 18 -20 Q29 -10 25 0Z" fill="${U(i+'a')}"/>${o.v?'<path d="M-14 -22 Q2 -33 17 -20 Q2 -25 -14 -22Z" fill="#5d8a3a"/>':''}`},
butterfly:{r:18,hh:24,g:'air',col:1,h:[0,360],d:(o,i)=>`<defs>${RG(i+'a',o.h,80,58)}</defs><g fill="${U(i+'a')}"><ellipse cx="-9" cy="-14" rx="9" ry="12" transform="rotate(-25 -9 -14)"/><ellipse cx="9" cy="-14" rx="9" ry="12" transform="rotate(25 9 -14)"/><ellipse cx="-7" cy="-4" rx="6" ry="7"/><ellipse cx="7" cy="-4" rx="6" ry="7"/></g><rect x="-1.5" y="-21" width="3" height="20" rx="1.5" fill="#2b1d10"/>${o.v?'<circle cx="-10" cy="-16" r="2.6" fill="#fff"/><circle cx="10" cy="-16" r="2.6" fill="#fff"/>':''}`},
bird:{r:20,hh:24,g:'air',col:1,flip:1,h:[0,360],d:(o,i)=>`<defs>${RG(i+'a',o.h,65,50)}</defs><polygon points="-12,-10 -26,-16 -24,-4" fill="${C(o.h,60,35)}"/><ellipse cx="0" cy="-10" rx="15" ry="10" fill="${U(i+'a')}"/><circle cx="13" cy="-17" r="7.5" fill="${U(i+'a')}"/><polygon points="19,-18 28,-16 19,-14" fill="#f2a20c"/><circle cx="15" cy="-18.5" r="1.8" fill="#111"/><path d="M-6 -12 Q2 -20 8 -10 Q0 -8 -6 -12Z" fill="${C(o.h,60,32)}"/>${o.v?`<path d="M10 -24 L11 -31 L14 -25 L17 -30 L17 -23Z" fill="${C(o.h,60,35)}"/>`:''}`},
house:{r:50,hh:96,g:'ground',col:1,h:[0,360],d:(o,i)=>`<defs>${LG(i+'a','#fbf1dc','#d3c09b',1)}${LG(i+'b',C(o.h,55,48),C(o.h,55,28))}${LG(i+'c','#d7eeff','#7fb3d9')}</defs><rect x="-40" y="-56" width="80" height="56" fill="${U(i+'a')}"/>${o.v?'<rect x="18" y="-90" width="10" height="26" fill="#8b4a3a"/><circle cx="24" cy="-98" r="5" fill="#ccc" opacity=".7"/><circle cx="31" cy="-108" r="7" fill="#ddd" opacity=".55"/>':''}<polygon points="-48,-54 0,-94 48,-54" fill="${U(i+'b')}"/><rect x="-9" y="-30" width="18" height="30" fill="#6b4226"/><circle cx="5" cy="-15" r="1.6" fill="#e6c36a"/><rect x="-32" y="-46" width="16" height="14" fill="${U(i+'c')}" stroke="#8a6f4e" stroke-width="2"/><rect x="16" y="-46" width="16" height="14" fill="${U(i+'c')}" stroke="#8a6f4e" stroke-width="2"/>`},
fish:{r:30,hh:34,g:'air',col:1,flip:1,h:[0,360],d:(o,i)=>`<defs>${LG(i+'a',C(o.h,85,64),C(o.h,80,36))}</defs><polygon points="-24,-16 -42,-30 -42,-2" fill="${C(o.h,80,45)}"/><ellipse cx="0" cy="-16" rx="28" ry="16" fill="${U(i+'a')}"/><path d="M-4 -30 Q4 -41 11 -30Z" fill="${C(o.h,80,45)}"/><circle cx="16" cy="-20" r="4.5" fill="#fff"/><circle cx="17" cy="-20" r="2.3" fill="#111"/>${o.v?'<path d="M-6 -31 Q-11 -16 -6 -1 M6 -31 Q1 -16 6 -1" stroke="#fff" stroke-width="4" fill="none" opacity=".85"/>':''}`},
starfish:{r:18,hh:30,g:'ground',col:1,h:[5,45],d:(o,i)=>`<defs>${RG(i+'a',o.h,85,52)}</defs><polygon points="${starPts(0,-14,17,7)}" fill="${U(i+'a')}" stroke="${C(o.h,80,35)}" stroke-width="1.5" stroke-linejoin="round"/>${o.v?'<circle cx="0" cy="-23" r="1.8" fill="#fff"/><circle cx="-8" cy="-12" r="1.8" fill="#fff"/><circle cx="8" cy="-12" r="1.8" fill="#fff"/>':''}`},
shell:{r:18,hh:26,g:'ground',col:1,flip:0,h:[0,50],d:(o,i)=>`<defs>${RG(i+'a',o.h,60,80,12)}</defs><path d="M0 0 L-17 -16 Q0 -33 17 -16Z" fill="${U(i+'a')}" stroke="${C(o.h,40,58)}" stroke-width="1.2"/>${[[-12,-22],[-5,-27],[5,-27],[12,-22]].map(([x,y])=>`<line x1="0" y1="0" x2="${x}" y2="${y}" stroke="${C(o.h,40,62)}" stroke-width="1.2"/>`).join('')}${o.v?'<circle cx="0" cy="-12" r="3.8" fill="#fff" stroke="#ddd"/>':''}`},
coral:{r:28,hh:58,g:'ground',col:1,h:[0,360],d:(o,i)=>{const p='M0 0 V-34 M0 -20 L-14 -36 V-50 M0 -28 L13 -44 M-14 -40 L-22 -50'+(o.v?' M13 -44 L20 -56 M0 -34 L3 -52':'');return `<path d="${p}" stroke="${C(o.h,70,50)}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="${p}" stroke="${C(o.h,80,72)}" stroke-width="2" stroke-linecap="round" fill="none" opacity=".7" transform="translate(-1.5 -1)"/>`}},
jelly:{r:22,hh:50,g:'air',col:1,h:[260,340],d:(o,i)=>`<defs>${RG(i+'a',o.h,70,72)}</defs><g opacity=".86"><path d="M-12 -28 q-3 10 0 18 q3 8 0 16 M-4 -28 q-3 10 0 18 q3 8 0 18 M4 -28 q3 10 0 18 q-3 8 0 18 M12 -28 q3 10 0 18 q-3 8 0 16" stroke="${C(o.h,60,78)}" stroke-width="2.5" fill="none"/><path d="M-20 -26 Q-20 -50 0 -50 Q20 -50 20 -26 Q0 -30 -20 -26Z" fill="${U(i+'a')}"/></g>${o.v?'<circle cx="-7" cy="-40" r="2.5" fill="#fff" opacity=".85"/><circle cx="6" cy="-43" r="3" fill="#fff" opacity=".85"/>':''}`},
crab:{r:26,hh:30,g:'ground',col:1,h:[0,25],d:(o,i)=>{const c=C(o.h,75,42),L=o.v?[-22,-34]:[-22,-22];return `<defs>${RG(i+'a',o.h,75,50)}</defs><path d="M-12 -6 L-24 0 M-12 -9 L-26 -6 M12 -6 L24 0 M12 -9 L26 -6 M-10 -14 L${L[0]} ${L[1]+4} M10 -14 L22 -18" stroke="${c}" stroke-width="3" stroke-linecap="round"/><ellipse cx="0" cy="-10" rx="16" ry="10" fill="${U(i+'a')}"/><circle cx="${L[0]}" cy="${L[1]}" r="6" fill="${U(i+'a')}"/><circle cx="22" cy="-22" r="6" fill="${U(i+'a')}"/><path d="M-4 -18 V-24 M4 -18 V-24" stroke="${c}" stroke-width="2"/><circle cx="-4" cy="-25" r="2.2" fill="#111"/><circle cx="4" cy="-25" r="2.2" fill="#111"/>`}},
snowman:{r:22,hh:84,g:'ground',col:1,h:[0,360],d:(o,i)=>`<defs>${RG(i+'a',210,25,93,10)}</defs><circle cx="0" cy="-17" r="18" fill="${U(i+'a')}"/><circle cx="0" cy="-44" r="13" fill="${U(i+'a')}"/><circle cx="0" cy="-64" r="10" fill="${U(i+'a')}"/><rect x="-11" y="-56" width="22" height="5" rx="2" fill="${C(o.h,70,48)}"/><rect x="3" y="-55" width="5" height="13" fill="${C(o.h,70,40)}"/><circle cx="-3.5" cy="-66" r="1.5" fill="#222"/><circle cx="3.5" cy="-66" r="1.5" fill="#222"/><polygon points="0,-63 9,-61.5 0,-60" fill="#f08a24"/><circle cx="0" cy="-44" r="1.6" fill="#222"/><circle cx="0" cy="-36" r="1.6" fill="#222"/>${o.v?'<rect x="-12" y="-74" width="24" height="3" fill="#222"/><rect x="-7" y="-86" width="14" height="13" fill="#222"/>':''}`},
gift:{r:18,hh:36,g:'ground',col:1,h:[0,360],d:(o,i)=>`<defs>${LG(i+'a',C(o.h,70,58),C(o.h,70,36),1)}</defs><rect x="-15" y="-28" width="30" height="28" fill="${U(i+'a')}"/><rect x="-3" y="-28" width="6" height="28" fill="#ffe066"/><rect x="-15" y="-17" width="30" height="5" fill="#ffe066"/>${o.v?'<ellipse cx="-6" cy="-31" rx="6" ry="4" fill="none" stroke="#ffe066" stroke-width="3"/><ellipse cx="6" cy="-31" rx="6" ry="4" fill="none" stroke="#ffe066" stroke-width="3"/>':''}`},
lamp:{r:16,hh:98,g:'ground',col:0,h:[0,1],d:(o,i)=>`<rect x="-2.5" y="-88" width="5" height="88" fill="#2f3438"/><rect x="-7" y="-4" width="14" height="4" fill="#2f3438"/><path d="M-10 -86 H10 L6 -96 H-6Z" fill="#2f3438"/>${o.v?`<defs><radialGradient id="${i}g"><stop offset="0" stop-color="#fff2b0" stop-opacity=".95"/><stop offset="1" stop-color="#ffd25a" stop-opacity="0"/></radialGradient></defs><circle cx="0" cy="-82" r="30" fill="${U(i+'g')}"/><circle cx="0" cy="-83" r="5" fill="#fff6cc"/>`:'<circle cx="0" cy="-83" r="5" fill="#6b6f73"/>'}`},
building:{r:34,hh:150,g:'ground',back:1,col:1,h:[200,260],d:(o,i)=>{let w='';for(let n=0;n<40;n++){const c=n%4,r=Math.floor(n/4);let on=hsh(o.seed*31+n)<4;if(n===o.wi&&o.v)on=!on;w+=`<rect x="${-24+c*13}" y="${-142+r*14}" width="8" height="9" fill="${on?'#ffd76a':C(o.h,20,13)}"/>`}return `<defs>${LG(i+'a',C(o.h,18,36),C(o.h,22,19),1)}</defs><rect x="-30" y="-150" width="60" height="150" fill="${U(i+'a')}"/>${w}`}},
car:{r:36,hh:36,g:'ground',col:1,flip:1,h:[0,360],d:(o,i)=>`<defs>${LG(i+'a',C(o.h,75,56),C(o.h,75,30))}</defs><path d="M-36 -8 V-16 Q-34 -22 -24 -24 L-14 -34 H12 L24 -24 Q35 -22 37 -16 V-8Z" fill="${U(i+'a')}"/><path d="M-11 -31 H-1 V-24 H-19Z M2 -31 H10 L19 -24 H2Z" fill="#bfe0f5"/><circle cx="-20" cy="-8" r="7.5" fill="#1d1d1d"/><circle cx="20" cy="-8" r="7.5" fill="#1d1d1d"/><circle cx="-20" cy="-8" r="3" fill="#aaa"/><circle cx="20" cy="-8" r="3" fill="#aaa"/>${o.v?'<circle cx="41" cy="-17" r="10" fill="#fff3a0" opacity=".45"/><circle cx="35" cy="-17" r="3" fill="#fff6c0"/>':'<circle cx="35" cy="-17" r="2.5" fill="#d0d0d0"/>'}`},
cat:{r:20,hh:48,g:'ground',col:1,flip:1,h:[15,45],d:(o,i)=>`<defs>${RG(i+'a',o.h,40,48)}</defs><path d="${o.v?'M8 -4 Q26 -8 20 -32':'M8 -3 Q24 0 32 -6'}" stroke="${C(o.h,40,40)}" stroke-width="4" stroke-linecap="round" fill="none"/><ellipse cx="0" cy="-13" rx="12" ry="14" fill="${U(i+'a')}"/><circle cx="0" cy="-32" r="9.5" fill="${U(i+'a')}"/><polygon points="-8,-37 -6,-47 -1,-40" fill="${C(o.h,40,44)}"/><polygon points="8,-37 6,-47 1,-40" fill="${C(o.h,40,44)}"/><circle cx="-3.5" cy="-33" r="1.6" fill="#1a1a1a"/><circle cx="3.5" cy="-33" r="1.6" fill="#1a1a1a"/>`},
cup:{r:18,hh:38,g:'ground',col:1,flip:1,h:[0,360],d:(o,i)=>`<defs>${LG(i+'a',C(o.h,60,72),C(o.h,60,44),1)}</defs><path d="M12 -20 q10 0 10 7 q0 7 -10 7" stroke="${C(o.h,60,50)}" stroke-width="3.5" fill="none"/><path d="M-13 -26 H13 L11 0 H-11Z" fill="${U(i+'a')}"/><ellipse cx="0" cy="-26" rx="13" ry="3" fill="#5a3a22"/>${o.v?'<path d="M-4 -30 q-4 -6 0 -12 q4 -6 0 -12 M5 -30 q-4 -6 0 -12" stroke="#aaa" stroke-width="2" fill="none" opacity=".75"/>':''}`},
apple:{r:14,hh:30,g:'ground',col:1,h:[0,60],d:(o,i)=>`<defs>${RG(i+'a',o.h,80,48)}</defs><circle cx="0" cy="-12" r="12" fill="${U(i+'a')}"/><path d="M0 -23 q1 -5 3 -7" stroke="#5a3a22" stroke-width="2" fill="none"/>${o.v?'<ellipse cx="7" cy="-27" rx="5" ry="2.5" fill="#4caf50" transform="rotate(-25 7 -27)"/>':''}`},
vase:{r:22,hh:72,g:'ground',col:1,h:[0,360],d:(o,i)=>{const F=[[-10,-62,'#ff8fab'],[0,-70,'#ffd23f'],[10,-60,'#ffffff']].concat(o.v?[[17,-48,'#e63946']]:[]);return `<defs>${RG(i+'a',o.h,55,50)}</defs>${F.map(([x,y])=>`<line x1="0" y1="-34" x2="${x}" y2="${y}" stroke="#3f8f3a" stroke-width="2"/>`).join('')}${F.map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="6" fill="${c}" stroke="rgba(0,0,0,.15)"/>`).join('')}<path d="M-10 0 Q-18 -12 -12 -26 Q-8 -32 -7 -38 H7 Q8 -32 12 -26 Q18 -12 10 0Z" fill="${U(i+'a')}"/>`}},
book:{r:22,hh:22,g:'ground',col:1,h:[0,360],d:(o,i)=>`<defs>${LG(i+'a',C(o.h,55,46),C(o.h,55,28))}</defs><rect x="-22" y="-10" width="44" height="10" rx="1.5" fill="${U(i+'a')}"/><rect x="-20" y="-8.5" width="40" height="2" fill="#f3ead6" opacity=".8"/><rect x="-18" y="-20" width="38" height="10" rx="1.5" fill="${C(o.h+60,45,42)}"/><rect x="-16" y="-18.5" width="34" height="2" fill="#f3ead6" opacity=".8"/>${o.v?'<path d="M8 -10 V3 L10 0 L12 3 V-10Z" fill="#d62828"/>':''}`},
candle:{r:12,hh:48,g:'ground',col:1,h:[0,360],d:(o,i)=>`<defs>${LG(i+'a','#fffaf0','#e2d5b8',1)}</defs><rect x="-6" y="-32" width="12" height="32" rx="2" fill="${U(i+'a')}"/><ellipse cx="0" cy="0" rx="10" ry="3" fill="${C(o.h,50,52)}"/><line x1="0" y1="-32" x2="0" y2="-36" stroke="#333" stroke-width="1.5"/>${o.v?'<circle cx="0" cy="-42" r="12" fill="#ffd56b" opacity=".3"/><path d="M0 -47 Q4 -40 0 -36 Q-4 -40 0 -47Z" fill="#ffb020"/>':''}`},
umbrella:{r:44,hh:92,g:'ground',col:1,h:[0,360],d:(o,i)=>`<defs>${RG(i+'a',o.h,80,55)}</defs><line x1="0" y1="0" x2="0" y2="-80" stroke="#6b5a45" stroke-width="3"/><path d="M-44 -72 Q0 -106 44 -72 Q22 -78 0 -72 Q-22 -78 -44 -72Z" fill="${U(i+'a')}"/>${o.v?'<path d="M0 -89 L-12 -74 L12 -74Z" fill="#fff" opacity=".9"/>':''}`},
palm:{r:42,hh:122,g:'ground',col:0,h:[0,1],d:o=>`<path d="M0 0 Q-6 -50 8 -100" stroke="#8a6a44" stroke-width="9" fill="none" stroke-linecap="round"/>${['M8 -100 Q-20 -114 -44 -92','M8 -100 Q-14 -124 -30 -122','M8 -100 Q30 -124 46 -116','M8 -100 Q36 -104 52 -84','M8 -100 Q4 -126 10 -132'].map(p=>`<path d="${p}" stroke="#2f7d32" stroke-width="7" fill="none" stroke-linecap="round"/><path d="${p}" stroke="#66bb6a" stroke-width="2" fill="none" opacity=".7"/>`).join('')}${o.v?'<circle cx="3" cy="-95" r="5" fill="#5b3a1a"/><circle cx="13" cy="-94" r="5" fill="#5b3a1a"/>':''}`},
ball:{r:14,hh:26,g:'ground',col:1,h:[0,360],d:(o,i)=>`<defs>${RG(i+'a',o.h,80,55)}</defs><circle cx="0" cy="-12" r="12" fill="${U(i+'a')}"/><path d="M-12 -12 Q0 -6 12 -12" stroke="#fff" stroke-width="3.5" fill="none"/><path d="M-3 -23.5 Q4 -12 -3 -.5" stroke="#fff" stroke-width="3" fill="none"/>${o.v?'<circle cx="0" cy="-12" r="3" fill="#ffd23f"/>':''}`},
cloud:{r:40,hh:42,g:'sky',col:0,h:[0,1],d:(o,i)=>`<defs>${RG(i+'a',210,30,97,7)}</defs><g fill="${U(i+'a')}"><circle cx="-22" cy="-14" r="14"/><circle cx="0" cy="-22" r="20"/><circle cx="22" cy="-14" r="14"/><rect x="-22" y="-14" width="44" height="14" rx="7"/>${o.v?'<circle cx="36" cy="-10" r="10"/>':''}</g>`},
sun:{r:30,hh:60,g:'sky',one:1,col:1,h:[38,52],d:(o,i)=>`<defs><radialGradient id="${i}a"><stop offset="0" stop-color="${C(o.h,100,88)}"/><stop offset=".42" stop-color="${C(o.h,100,62)}"/><stop offset=".5" stop-color="${C(o.h,100,70)}" stop-opacity=".35"/><stop offset="1" stop-color="${C(o.h,100,70)}" stop-opacity="0"/></radialGradient></defs><circle cx="0" cy="-30" r="${o.v?66:50}" fill="${U(i+'a')}"/>`},
moon:{r:24,hh:46,g:'sky',one:1,col:0,h:[0,1],d:(o,i)=>`<defs>${RG(i+'a',50,30,88,10)}</defs><circle cx="0" cy="-23" r="32" fill="#fff8d6" opacity=".12"/><circle cx="0" cy="-23" r="18" fill="${U(i+'a')}"/><circle cx="-5" cy="-27" r="3" fill="#d1c89e" opacity=".75"/>${o.v?'<circle cx="6" cy="-17" r="4" fill="#d1c89e" opacity=".75"/>':''}`},
spark:{r:11,hh:22,g:'sky',col:1,h:[40,60],d:o=>`<polygon points="0,-22 3,-14 11,-11 3,-8 0,0 -3,-8 -11,-11 -3,-14" fill="${C(o.h,90,80)}"/>${o.v?`<circle cx="0" cy="-11" r="9" fill="${C(o.h,90,80)}" opacity=".3"/>`:''}`},
fairy:{r:27,hh:88,g:'ground',col:1,flip:1,h:[300,350],d:o=>'<ellipse cx="-20" cy="-42" rx="12" ry="18" fill="#d9f4ff"/><ellipse cx="20" cy="-42" rx="12" ry="18" fill="#d9f4ff"/><path d="M-14 -30 L14 -30 L17 -4 L-17 -4Z" fill="'+C(o.h,65,68)+'"/><circle cx="0" cy="-55" r="23" fill="'+C(o.h,55,84)+'"/><path d="M-20 -62 Q0 -85 20 -62Z" fill="#f8d9ec"/><circle cx="-8" cy="-55" r="3" fill="#49334f"/><circle cx="8" cy="-55" r="3" fill="#49334f"/><circle cx="-14" cy="-45" r="4" fill="#ff9eb8"/><circle cx="14" cy="-45" r="4" fill="#ff9eb8"/>'+(o.v?'<path d="M-8 -80 L0 -94 L8 -80Z" fill="#ffd76b"/>':'')},
astronaut:{r:29,hh:90,g:'ground',col:1,h:[185,225],d:o=>'<path d="M-18 -32 L18 -32 L16 0 L-16 0Z" fill="#f1f4fa" stroke="#9eb6d0" stroke-width="2"/><circle cx="0" cy="-57" r="28" fill="#fff" stroke="#9eb6d0" stroke-width="3"/><ellipse cx="0" cy="-57" rx="18" ry="17" fill="'+C(o.h,55,48)+'" stroke="#fff" stroke-width="3"/><circle cx="-7" cy="-59" r="3" fill="#24304c"/><circle cx="7" cy="-59" r="3" fill="#24304c"/><rect x="-10" y="-24" width="20" height="12" rx="4" fill="#f6c95d"/>'+(o.v?'<circle cx="0" cy="-57" r="22" fill="none" stroke="#f9dc82" stroke-width="3"/>':'')},
bunny:{r:27,hh:94,g:'ground',col:1,flip:1,h:[340,20],d:o=>'<ellipse cx="-11" cy="-87" rx="8" ry="23" fill="#fff" stroke="#e6c9d8" stroke-width="2"/><ellipse cx="11" cy="-87" rx="8" ry="23" fill="#fff" stroke="#e6c9d8" stroke-width="2"/><path d="M-16 -35 L16 -35 L18 -5 L-18 -5Z" fill="#f4b6cf"/><circle cx="0" cy="-57" r="24" fill="'+C(o.h,48,84)+'" stroke="#fff" stroke-width="2"/><circle cx="-8" cy="-58" r="3" fill="#49334f"/><circle cx="8" cy="-58" r="3" fill="#49334f"/><circle cx="-15" cy="-48" r="4" fill="#ff9eb8"/><circle cx="15" cy="-48" r="4" fill="#ff9eb8"/>'+(o.v?'<circle cx="0" cy="-33" r="7" fill="#fff4c9"/>':'')},
dino:{r:32,hh:88,g:'ground',col:1,flip:1,h:[95,150],d:o=>'<path d="M-20 -32 L-12 -47 L-4 -35 L5 -49 L13 -33 L22 -37 L18 -4 L-20 -4Z" fill="'+C(o.h,54,56)+'" stroke="#4d8c54" stroke-width="2"/><circle cx="0" cy="-57" r="24" fill="'+C(o.h,54,62)+'" stroke="#4d8c54" stroke-width="2"/><circle cx="-8" cy="-59" r="3" fill="#263c2a"/><circle cx="8" cy="-59" r="3" fill="#263c2a"/><ellipse cx="0" cy="-48" rx="8" ry="5" fill="#d8f0b2"/>'+(o.v?'<circle cx="-17" cy="-68" r="4" fill="#f8d56c"/>':'')},
robot:{r:29,hh:86,g:'ground',col:1,flip:1,h:[185,215],d:o=>'<path d="M0 -80 V-91" stroke="#8ab5bd" stroke-width="3"/><circle cx="0" cy="-95" r="5" fill="#ff9fbd"/><rect x="-24" y="-78" width="48" height="43" rx="11" fill="#b8dce0" stroke="#6e9da5" stroke-width="2"/><rect x="-17" y="-69" width="34" height="19" rx="7" fill="#344d62"/><circle cx="-8" cy="-60" r="4" fill="#a5f2ef"/><circle cx="8" cy="-60" r="4" fill="#a5f2ef"/><rect x="-15" y="-32" width="30" height="29" rx="7" fill="#b8dce0" stroke="#6e9da5" stroke-width="2"/>'+(o.v?'<rect x="-7" y="-24" width="14" height="7" rx="3" fill="#f7c96a"/>':'')},
unicorn:{r:30,hh:98,g:'ground',col:1,flip:1,h:[275,330],d:o=>'<path d="M-16 -36 L16 -36 L19 -4 L-20 -4Z" fill="'+C(o.h,55,87)+'" stroke="#fff" stroke-width="2"/><path d="M-11 -73 L0 -99 L10 -73Z" fill="#ffd66e" stroke="#fff" stroke-width="2"/><path d="M-22 -72 Q-34 -89 -17 -93 M8 -78 Q24 -96 29 -81" stroke="#f29bc4" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="0" cy="-59" r="23" fill="'+C(o.h,55,87)+'" stroke="#fff" stroke-width="2"/><circle cx="-8" cy="-60" r="3" fill="#49334f"/><circle cx="8" cy="-60" r="3" fill="#49334f"/><circle cx="-15" cy="-50" r="4" fill="#ff9eb8"/><circle cx="15" cy="-50" r="4" fill="#ff9eb8"/>'+(o.v?'<path d="M-8 -85 L0 -94 L8 -85Z" fill="#f8d76a"/>':'')},
snowfox:{r:30,hh:92,g:'ground',col:1,flip:1,h:[195,220],d:o=>'<path d="M-18 -32 L18 -32 L16 0 L-16 0Z" fill="#fff" stroke="#d3e7f2" stroke-width="2"/><path d="M-22 -68 L-25 -94 L-5 -79 M22 -68 L25 -94 L5 -79Z" fill="#fff" stroke="#d3e7f2" stroke-width="2"/><path d="M-14 -75 Q0 -90 14 -75 L21 -53 Q17 -32 0 -31 Q-17 -32 -21 -53Z" fill="#e8f6ff" stroke="#d3e7f2" stroke-width="2"/><circle cx="-8" cy="-58" r="3" fill="#34465b"/><circle cx="8" cy="-58" r="3" fill="#34465b"/><ellipse cx="0" cy="-47" rx="6" ry="4" fill="#f5a4b7"/>'+(o.v?'<circle cx="-17" cy="-69" r="4" fill="#f7d66d"/>':'')}
};

/* ---------- 10개 장소 ---------- */
const flakes=(n,seed,col,big)=>{const r=rng(seed);let s='';for(let i=0;i<n;i++)s+=`<circle cx="${(r()*600).toFixed(0)}" cy="${(r()*400).toFixed(0)}" r="${(r()*(big||1.8)+.6).toFixed(1)}" fill="${col}" opacity="${(r()*.5+.4).toFixed(2)}"/>`;return s};
const skyline=(seed,H,col,win)=>{const r=rng(seed);let s='',x=0;while(x<600){const w=20+r()*40,h=30+r()*90;s+=`<rect x="${x.toFixed(0)}" y="${(H-h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="${col}"/>`;if(win)for(let k=0;k<4;k++)s+=`<rect x="${(x+4+r()*(w-8)).toFixed(0)}" y="${(H-h+6+r()*(h-12)).toFixed(0)}" width="3" height="3" fill="#ffd76a" opacity=".7"/>`;x+=w+2}return s};
const tufts=(seed,H,col)=>{const r=rng(seed);let p='';for(let i=0;i<70;i++){const y=H+8+r()*(392-H-8),x=r()*600,k=.4+.9*(y-H)/(400-H),h=6*k;p+=`M${(x-3*k).toFixed(1)} ${y.toFixed(1)} l${(1*k).toFixed(1)} ${(-h).toFixed(1)} M${x.toFixed(1)} ${y.toFixed(1)} l0 ${(-h*1.3).toFixed(1)} M${(x+3*k).toFixed(1)} ${y.toFixed(1)} l${(-1*k).toFixed(1)} ${(-h).toFixed(1)} `}return `<path d="${p}" stroke="${col}" stroke-width="1.4" stroke-linecap="round" opacity=".55"/>`};
const glow=(P,x,y,r,c,o)=>`<radialGradient id="${P}gl"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${P}gl)"/>`;
const rays=(o)=>[60,190,330,470].map(x=>`<polygon points="${x},0 ${x+50},0 ${x-40},400 ${x-90},400" fill="#fff" opacity="${o}"/>`).join('');
const TH=[
 {n:'꽃밭',col:'#7cc35a',H:230,sc:1,ground:['tree','bush','flower','flower','flower','mushroom','rock','house'],air:['butterfly','butterfly','bird'],sky:['cloud','cloud','sun'],airY:[90,250],
  bg:P=>`<defs>${LG(P+'s','#4f9fe8','#d3ecff')}${LG(P+'g','#8bc95e','#4a8a2e')}</defs><rect width="600" height="400" fill="${U(P+'s')}"/>${glow(P,470,60,220,'#fff6c8',.55)}<path d="M0 222 Q90 175 190 206 T400 196 T600 206 V260 H0Z" fill="#9fc3ac"/><path d="M0 240 Q150 205 300 232 T600 228 V400 H0Z" fill="${U(P+'g')}"/>${tufts(11,236,'#2f6b1f')}`,fx:''},
 {n:'바닷속',col:'#2f9fd6',H:250,sc:1,ground:['coral','coral','starfish','shell','rock','crab'],air:['fish','fish','fish','jelly'],sky:[],airY:[70,270],
  bg:P=>`<defs>${LG(P+'s','#41b0e6','#0c4878')}${LG(P+'g','#ead096','#c4a262')}</defs><rect width="600" height="400" fill="${U(P+'s')}"/>${rays(.06)}<path d="M0 255 Q80 225 160 250 L220 252 Q300 232 380 252 Q470 230 600 248 V280 H0Z" fill="#1f6b93" opacity=".6"/><path d="M0 262 Q150 242 300 258 T600 252 V400 H0Z" fill="${U(P+'g')}"/>`,fx:P=>flakes(18,9,'#fff',2.5)},
 {n:'황금빛 숲',col:'#c8a33a',H:235,sc:1,ground:['tree','tree','pine','bush','mushroom','mushroom','rock','flower'],air:['bird','butterfly'],sky:['cloud'],airY:[80,240],
  bg:P=>`<defs>${LG(P+'s','#f7cf7e','#cfe6b5')}${LG(P+'g','#729c3c','#33521c')}</defs><rect width="600" height="400" fill="${U(P+'s')}"/>${Array.from({length:22},(_,k)=>`<polygon points="${k*28},${238-((k*37)%40)-40} ${k*28-18},240 ${k*28+18},240" fill="#6f9a78" opacity=".55"/>`).join('')}<path d="M0 238 Q200 225 400 236 T600 234 V400 H0Z" fill="${U(P+'g')}"/>${tufts(12,240,'#24400f')}`,fx:P=>`<polygon points="380,0 470,0 260,400 120,400" fill="#fff3c4" opacity=".1"/>`},
 {n:'눈 내린 마을',col:'#8fb6dc',H:235,sc:1,ground:['pine','pine','snowman','house','gift','rock','lamp'],air:['bird'],sky:['cloud','cloud'],airY:[90,240],
  bg:P=>`<defs>${LG(P+'s','#93afd2','#e8f0f8')}${LG(P+'g','#ffffff','#cfdcea')}</defs><rect width="600" height="400" fill="${U(P+'s')}"/><polygon points="0,232 90,150 170,220 260,130 370,225 470,160 600,230" fill="#eef3fa"/><polygon points="260,130 300,180 280,225 370,225" fill="#c9d6e6"/><polygon points="90,150 120,190 110,232 170,220" fill="#c9d6e6"/><path d="M0 238 Q200 222 400 236 T600 232 V400 H0Z" fill="${U(P+'g')}"/>`,fx:P=>flakes(60,4,'#fff')},
 {n:'부엌 식탁',col:'#c98a52',H:215,sc:1.75,ground:['cup','apple','apple','vase','book','candle','gift'],air:[],sky:[],airY:[0,0],
  bg:P=>`<defs>${LG(P+'s','#f4e5cb','#e0caa6')}${LG(P+'g','#b47c4a','#6f4524')}${LG(P+'w','#9fd2f7','#e3f3ff')}<pattern id="${P}t" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0 H0 V40" fill="none" stroke="#000" stroke-opacity=".06"/></pattern></defs><rect width="600" height="400" fill="${U(P+'s')}"/><rect width="600" height="215" fill="${U(P+'t')}"/><rect x="380" y="34" width="170" height="120" fill="${U(P+'w')}" stroke="#fff" stroke-width="8"/><line x1="465" y1="34" x2="465" y2="154" stroke="#fff" stroke-width="5"/><rect y="205" width="600" height="195" fill="${U(P+'g')}"/><rect y="205" width="600" height="6" fill="#d39c66"/>${[250,290,340,380].map(y=>`<path d="M0 ${y} Q300 ${y-14} 600 ${y+6}" stroke="#4a2c12" stroke-opacity=".14" fill="none" stroke-width="2"/>`).join('')}`,fx:''},
 {n:'여름 바닷가',col:'#f2c46b',H:235,sc:1,ground:['umbrella','palm','ball','shell','starfish','crab','rock'],air:['bird'],sky:['cloud','cloud','sun'],airY:[80,220],
  bg:P=>`<defs>${LG(P+'s','#6dbcf2','#e6f5ff')}${LG(P+'w','#2a8cc2','#68c6e0')}${LG(P+'g','#f5dea4','#d6b36e')}</defs><rect width="600" height="400" fill="${U(P+'s')}"/>${glow(P,520,60,200,'#fffbe0',.5)}<rect y="175" width="600" height="70" fill="${U(P+'w')}"/>${[192,210,226].map((y,k)=>`<path d="M${k*40} ${y} q20 -5 40 0 t40 0 t40 0 M${300+k*30} ${y+4} q20 -5 40 0 t40 0" stroke="#fff" stroke-opacity=".45" fill="none" stroke-width="2"/>`).join('')}<path d="M0 238 Q150 228 300 236 T600 234 V400 H0Z" fill="${U(P+'g')}"/>`,fx:''},
 {n:'노을 시골마을',col:'#f08a4b',H:235,sc:1,ground:['house','house','tree','pine','bush','cat','car','lamp'],air:['bird'],sky:['cloud','sun'],airY:[80,220],
  bg:P=>`<defs>${LG3(P+'s','#6d58a6','#f58a52','#ffd89c')}${LG(P+'g','#7b8c47','#3a4a22')}</defs><rect width="600" height="400" fill="${U(P+'s')}"/><path d="M0 226 Q100 180 210 214 T420 200 T600 214 V260 H0Z" fill="#8a6478" opacity=".75"/><path d="M0 240 Q200 226 400 238 T600 236 V400 H0Z" fill="${U(P+'g')}"/>${tufts(14,242,'#2a3814')}`,fx:P=>`<rect width="600" height="400" fill="#ff7a30" opacity=".09"/>`},
 {n:'도시의 밤',col:'#5a4fa8',H:250,sc:1,ground:['building','building','building','lamp','lamp','car','tree','cat'],air:[],sky:['moon','spark','spark'],airY:[0,0],
  bg:P=>`<defs>${LG(P+'s','#0a0f2e','#40305f')}${LG(P+'g','#2c2e38','#141519')}</defs><rect width="600" height="400" fill="${U(P+'s')}"/>${flakes(40,21,'#fff',1.2).replace(/cy="(\d+)"/g,(m,y)=>`cy="${Math.round(y*.5)}"`)}${skyline(5,252,'#1f2242',1)}<rect y="250" width="600" height="150" fill="${U(P+'g')}"/>${[0,1,2,3,4,5].map(k=>`<rect x="${k*110+20}" y="330" width="50" height="5" fill="#e6c34a" opacity=".55"/>`).join('')}`,fx:P=>`<rect width="600" height="400" fill="#1a2266" opacity=".12"/>`},
 {n:'깊은 바다',col:'#1d5a8a',H:255,sc:1,ground:['coral','coral','coral','shell','starfish','rock','crab'],air:['fish','fish','jelly','jelly'],sky:[],airY:[60,270],
  bg:P=>`<defs>${LG(P+'s','#0f5788','#03182b')}${LG(P+'g','#66706f','#2b3537')}</defs><rect width="600" height="400" fill="${U(P+'s')}"/>${rays(.035)}<path d="M0 258 Q120 238 240 255 T480 250 T600 254 V400 H0Z" fill="${U(P+'g')}"/>`,fx:P=>flakes(50,13,'#bfe6ff',1.4)},
 {n:'겨울밤 축제',col:'#3b4580',H:240,sc:1,ground:['house','house','pine','pine','snowman','lamp','lamp','gift','cat'],air:[],sky:['moon','spark','spark','cloud'],airY:[0,0],
  bg:P=>`<defs>${LG(P+'s','#0e1738','#3d4378')}${LG(P+'g','#dce5f3','#93a4c2')}</defs><rect width="600" height="400" fill="${U(P+'s')}"/>${flakes(30,33,'#fff',1.1).replace(/cy="(\d+)"/g,(m,y)=>`cy="${Math.round(y*.5)}"`)}<polygon points="0,236 110,160 200,226 300,150 420,228 520,172 600,232" fill="#2b3462"/><path d="M0 242 Q200 228 400 240 T600 238 V400 H0Z" fill="${U(P+'g')}"/>`,fx:P=>flakes(70,8,'#fff')+`<rect width="600" height="400" fill="#16205c" opacity=".14"/>`},
  {n:'달콤 캔디마을',level:1,col:'#f3a4c9',H:230,sc:1.08,ground:['house','gift','cup','apple','flower','mushroom','fairy'],air:['butterfly','bird'],sky:['cloud','sun'],airY:[80,220],bg:P=>`<defs>${LG(P+'s','#ffd9ed','#fff4cb')}${LG(P+'g','#f6b7d5','#f5d78c')}</defs><rect width="600" height="400" fill="${U(P+'s')}"/><path d="M0 245 Q140 210 280 242 T600 230 V400 H0Z" fill="${U(P+'g')}"/><g fill="#fff" opacity=".8"><circle cx="90" cy="100" r="35"/><circle cx="125" cy="92" r="25"/><circle cx="480" cy="120" r="32"/></g>`,fx:''},
  {n:'반짝 우주여행',level:1,col:'#7773c9',H:245,sc:1.02,ground:['building','rock','gift','lamp','starfish','astronaut'],air:['bird','butterfly'],sky:['moon','spark','spark'],airY:[70,240],bg:P=>`<defs>${LG(P+'s','#171b54','#6953a3')}${LG(P+'g','#33336f','#171a45')}</defs><rect width="600" height="400" fill="${U(P+'s')}"/>${flakes(70,42,'#fff',1.8)}<circle cx="470" cy="85" r="48" fill="#f6e6a8" opacity=".9"/><path d="M0 270 Q140 220 280 265 T600 250 V400 H0Z" fill="${U(P+'g')}"/>`,fx:P=>flakes(24,71,'#fff',1.5)},
  {n:'꼬마 농장',level:1,col:'#8ebc63',H:230,sc:1.08,ground:['house','tree','bush','cat','apple','flower','pine','bunny'],air:['bird','butterfly'],sky:['cloud','sun'],airY:[80,220],bg:P=>`<defs>${LG(P+'s','#9bd7f4','#e8f7ff')}${LG(P+'g','#a8d875','#5eaa4d')}</defs><rect width="600" height="400" fill="${U(P+'s')}"/><path d="M0 225 Q120 190 250 220 T600 210 V400 H0Z" fill="#9fcf7c"/><path d="M0 300 Q180 270 360 305 T600 285 V400 H0Z" fill="${U(P+'g')}"/>`,fx:''},
  {n:'공룡 정글',level:1,col:'#65a96c',H:235,sc:1,ground:['tree','pine','bush','mushroom','rock','flower','dino'],air:['butterfly','bird'],sky:['cloud'],airY:[90,235],bg:P=>`<defs>${LG(P+'s','#9bd8ce','#e8f5c9')}${LG(P+'g','#5f9d59','#285d42')}</defs><rect width="600" height="400" fill="${U(P+'s')}"/><path d="M0 215 Q120 180 260 220 T600 205 V400 H0Z" fill="#8ab66b"/><path d="M0 265 Q150 240 300 270 T600 250 V400 H0Z" fill="${U(P+'g')}"/><g fill="#4d8b58" opacity=".6"><circle cx="40" cy="100" r="70"/><circle cx="560" cy="100" r="80"/></g>`,fx:P=>flakes(12,83,'#f4ffe0',2)},
  {n:'장난감 방',level:2,col:'#e6a5a6',H:215,sc:1.55,ground:['gift','ball','cup','book','candle','cat','vase','robot'],air:['butterfly'],sky:[],airY:[70,160],bg:P=>`<defs>${LG(P+'s','#fbe7d8','#f6d6e8')}${LG(P+'g','#d8a9a0','#b97e85')}</defs><rect width="600" height="400" fill="${U(P+'s')}"/><rect y="235" width="600" height="165" fill="${U(P+'g')}"/><rect x="55" y="42" width="160" height="125" rx="12" fill="#bde4f5" stroke="#fff" stroke-width="12"/><path d="M0 235 H600" stroke="#fff" stroke-width="8"/>`,fx:''},
  {n:'무지개 정원',level:2,col:'#8d9ed8',H:230,sc:1.03,ground:['flower','flower','mushroom','bush','tree','house','rock','unicorn'],air:['butterfly','bird','butterfly'],sky:['cloud','sun'],airY:[70,220],bg:P=>`<defs>${LG(P+'s','#8bd6f3','#f9e5fa')}${LG(P+'g','#b4df8b','#6aaf6a')}</defs><rect width="600" height="400" fill="${U(P+'s')}"/><path d="M150 215 A150 150 0 0 1 450 215" fill="none" stroke="#ff9db8" stroke-width="18"/><path d="M170 215 A130 130 0 0 1 430 215" fill="none" stroke="#ffd66e" stroke-width="16"/><path d="M0 235 Q150 210 300 238 T600 225 V400 H0Z" fill="${U(P+'g')}"/>`,fx:''},
  {n:'얼음 궁전',level:2,col:'#8ccce8',H:235,sc:1.02,ground:['pine','snowman','house','gift','lamp','rock','snowfox'],air:['bird'],sky:['moon','spark','cloud'],airY:[75,220],bg:P=>`<defs>${LG(P+'s','#b8e5f7','#e9f7ff')}${LG(P+'g','#eaf8ff','#9bcde5')}</defs><rect width="600" height="400" fill="${U(P+'s')}"/><polygon points="170,245 300,55 430,245" fill="#fff" opacity=".72"/><polygon points="235,245 300,115 365,245" fill="#c5e8f7"/><path d="M0 250 Q160 220 300 250 T600 238 V400 H0Z" fill="${U(P+'g')}"/>`,fx:P=>flakes(55,91,'#fff',2)}

];
/* Stage-specific original mascot cast: one hero per world */
const HEROES=['fairy','bunny','dino','snowfox','unicorn','astronaut','robot','fairy','bunny','snowfox','unicorn','astronaut','dino','robot','snowfox','unicorn','fairy'];
TH.forEach((T,i)=>{T.level=i<10?1:i<15?2:3;T.hero=HEROES[i];});

/* ---------- 오리지널 동화풍 월드 일러스트 레이어 ---------- */
function worldArt(P,T){
 const i=TH.indexOf(T), dots=(n,seed,color,top=0,bottom=400)=>{const r=rng(seed);let z='';for(let k=0;k<n;k++){const x=r()*600,y=top+r()*(bottom-top),q=1+r()*3;z+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${q.toFixed(1)}" fill="${color}" opacity="${(.22+r()*.42).toFixed(2)}"/>`;}return z;};
 const puff=(x,y,sc=1,c='#fff')=>`<g transform="translate(${x} ${y}) scale(${sc})" fill="${c}" opacity=".92"><circle cx="-22" cy="0" r="15"/><circle cx="-7" cy="-10" r="20"/><circle cx="12" cy="-7" r="17"/><circle cx="27" cy="2" r="12"/><rect x="-25" y="-2" width="55" height="14" rx="7"/></g>`;
 const flower=(x,y,c='#ff91bd',sc=1)=>`<g transform="translate(${x} ${y}) scale(${sc})">${[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-9" rx="5" ry="10" transform="rotate(${a})" fill="${c}"/>`).join('')}<circle r="5" fill="#ffd85a"/></g>`;
 const pine=(x,y,sc=1,c='#3f986b')=>`<g transform="translate(${x} ${y}) scale(${sc})"><path d="M0 0V-66" stroke="#805b43" stroke-width="8"/><path d="M0 -104L-30 -58H-14L-38 -28H38L14 -58H30Z" fill="${c}" stroke="#fff" stroke-opacity=".28" stroke-width="2"/></g>`;
 const star=(x,y,r=9,c='#ffe16a')=>`<path d="M${x} ${y-r} Q${x+3} ${y-3} ${x+r} ${y} Q${x+3} ${y+3} ${x} ${y+r} Q${x-3} ${y+3} ${x-r} ${y} Q${x-3} ${y-3} ${x} ${y-r}" fill="${c}" stroke="#fff" stroke-width="1.5"/>`;
 let z='';
 if(i===0||i===15){z=puff(105,70,.9)+puff(500,95,.65)+dots(55,101,'#fff',0,390)+[35,560].map((x,k)=>`<g><path d="M${x} 400 Q${x-10} 330 ${x+8} 270" stroke="#8a633d" stroke-width="13" fill="none"/><circle cx="${x+8}" cy="275" r="47" fill="#79bd76" opacity=".65"/>${flower(x+35,360,k?'#ffdf70':'#ff92c0',1.1)}</g>`).join('')+Array.from({length:12},(_,k)=>flower(35+k*48,390-(k%3)*14,k%2?'#fff':'#ffb2d0',.55)).join('');}
 else if(i===1||i===8){z=dots(80,212,'#c8f4ff',0,390)+Array.from({length:12},(_,k)=>`<g><circle cx="${(k*53+25)%600}" cy="${(k*79+25)%300}" r="${8+k%4*3}" fill="none" stroke="#d7f8ff" stroke-width="2" opacity=".5"/><circle cx="${(k*53+25)%600-3}" cy="${(k*79+25)%300-3}" r="2" fill="#fff" opacity=".8"/></g>`).join('')+`<path d="M0 370Q150 340 300 370T600 360" stroke="#fff" stroke-width="4" opacity=".24" fill="none"/>`;}
 else if(i===2||i===13){z=[0,1,2,3,4].map(k=>pine(k*145-15,400,.8+(k%2)*.3,k%2?'#5caa63':'#367e55')).join('')+dots(32,303,'#ffe6a0',30,300)+Array.from({length:10},(_,k)=>star(30+k*59,80+(k%3)*35,5,'#ffe9a1')).join('');}
 else if(i===3||i===9||i===16){z=[0,1,2,3,4,5].map(k=>pine(k*125-5,400,.75+(k%2)*.15,'#7198b6')).join('')+puff(120,75,.8)+puff(470,90,.7)+dots(70,404,'#fff',0,390);}
 else if(i===4||i===14){z=`<path d="M0 32H600 M0 45H600" stroke="#c78b64" stroke-width="5" opacity=".4"/><path d="M30 0V80 M570 0V80" stroke="#a77b55" stroke-width="5"/>`+Array.from({length:8},(_,k)=>`<path d="M${45+k*74} 0v${35+k%3*10}" stroke="#a77b55" stroke-width="2"/><circle cx="${45+k*74}" cy="${40+k%3*10}" r="9" fill="${['#ffb5ce','#ffe08a','#b5a2ed'][k%3]}" stroke="#fff" stroke-width="2"/>`).join('')+dots(22,414,'#fff4d5',70,190);}
 else if(i===5){z=puff(100,65,.9)+puff(420,90,.7)+`<path d="M0 230Q140 210 280 230T600 225" stroke="#fff" stroke-width="4" opacity=".45" fill="none"/>`+Array.from({length:7},(_,k)=>star(35+k*88,60+(k%2)*40,6,'#fff3bc')).join('');}
 else if(i===6){z=`<circle cx="500" cy="70" r="42" fill="#ffe2a0" opacity=".85"/><circle cx="516" cy="58" r="38" fill="#f5a06f"/>`+puff(90,90,.7,'#f8d3c5')+dots(45,616,'#fff2c8',0,390);}
 else if(i===7){z=`<path d="M0 230L0 130 80 170 140 100 210 170 280 90 350 170 430 110 510 175 600 120V260Z" fill="#333c7b" opacity=".35"/>`+dots(100,717,'#fff',0,245)+Array.from({length:7},(_,k)=>`<rect x="${k*90+15}" y="${170+k%3*18}" width="46" height="90" rx="8" fill="#5262a0" opacity=".65"/>`).join('');}
 else if(i===10){z=Array.from({length:8},(_,k)=>`<path d="M${k*85-30} 0q35 30 0 60t0 60" stroke="${['#ff9ac7','#ffd66e','#a9e5a4'][k%3]}" stroke-width="5" opacity=".28" fill="none"/>`).join('')+dots(35,1010,'#fff',0,390);}
 else if(i===11){z=`<ellipse cx="300" cy="205" rx="240" ry="150" fill="none" stroke="#c4a7ff" stroke-width="2" opacity=".18"/><ellipse cx="300" cy="205" rx="190" ry="118" fill="none" stroke="#fff" stroke-width="2" opacity=".2"/>`+dots(100,1111,'#fff',0,390)+Array.from({length:8},(_,k)=>star(35+k*76,45+(k%3)*45,7,k%2?'#ffe57d':'#d6c1ff')).join('');}
 else if(i===12){z=`<path d="M0 180Q150 145 300 180T600 175" stroke="#fff4c9" stroke-width="5" fill="none" opacity=".6"/>`+puff(110,70,.65)+puff(480,80,.75)+Array.from({length:9},(_,k)=>`<path d="M${30+k*68} 380v-30" stroke="#438b42" stroke-width="3"/><ellipse cx="${30+k*68}" cy="345" rx="13" ry="8" fill="#e6bf65"/>`).join('');}
 return z;
}

const AGE=Array(17).fill('6~9세');
const LEVELS=[...Array(10).fill(1),...Array(5).fill(2),3,3];
const DIF={n:LEVELS.map(v=>v===1?5:v===2?7:9),objs:LEVELS.map(v=>v===1?10:v===2?15:20),sc:LEVELS.map(v=>v===1?1.3:v===2?1.04:.88),hit:LEVELS.map(v=>v===1?1.35:v===2?1.1:.94),time:Array(17).fill(0),hints:Array(17).fill(9999),pen:Array(17).fill(0),hue:LEVELS.map(v=>v===1?145:v===2?82:38),rs:LEVELS.map(v=>v===1?.42:v===2?.28:.16),mv:LEVELS.map(v=>v===1?38:v===2?24:14),rot:LEVELS.map(v=>v===1?0:v===2?8:13),sep:LEVELS.map(v=>v===1?1.1:v===2?.92:.78),types:LEVELS.map(v=>v===1?['remove','color','swap']:v===2?['remove','color','swap','detail','resize']:['remove','color','detail','resize','move','flip','rotate'])};

/* ---------- 퍼즐 만들기 ---------- */
function geo(o){const k=K[o.k];o.cx=o.x;o.cy=o.y-k.hh*o.s/2;o.rad=Math.max(k.r,k.hh/2)*o.s*.85}
function build(s,g){
  const R=rng(s*1009+g*131+7),rr=(a,b)=>a+R()*(b-a),pick=a=>a[Math.floor(R()*a.length)],T=TH[s],d=k=>DIF[k][s];
  let id=0;const objs=[];
  const mk=(k,x,y,sc)=>{const o={id:id++,k,x,y,s:sc,h:rr(K[k].h[0],K[k].h[1]),v:false,tint:false,f:1,r:0,seed:Math.floor(R()*1e6),wi:Math.floor(R()*40)};geo(o);return o};
  const fits=o=>o.x-K[o.k].r*o.s>4&&o.x+K[o.k].r*o.s<596&&objs.every(q=>Math.hypot(q.cx-o.cx,q.cy-o.cy)>(q.rad+o.rad)*.55*d('sep'));
  const place=layer=>{
    const pool=layer==='ground'?T.ground:layer==='air'?T.air:T.sky;
    for(let t=0;t<90;t++){
      const k=pick(pool);if(K[k].one&&objs.some(q=>q.k===k))continue;
      let y,sc;
      if(layer==='ground'){y=K[k].back?rr(T.H+6,T.H+46):rr(T.H+14,392);sc=d('sc')*T.sc*(.5+.72*(y-T.H)/(400-T.H))*rr(.9,1.1)}
      else if(layer==='air'){y=rr(T.airY[0],T.airY[1]);sc=d('sc')*rr(.7,1)*.92}
      else{sc=d('sc')*rr(.8,1.05);y=rr(K[k].hh*sc+12,T.H-70)}
      const o=mk(k,rr(30,570),y,sc);o.L=layer;if(fits(o)){objs.push(o);return}id--;
    }
  };
  const n=d('objs'),nSky=T.sky.length?Math.min(T.sky.length,1+(s>4)+(R()<.5)):0,nAir=T.air.length?Math.round(n*.2):0;
  for(let i=0;i<nSky;i++)place('sky');
  for(let i=0;i<n-nSky-nAir;i++)place('ground');
  for(let i=0;i<nAir;i++)place('air');
  const lay={sky:0,ground:1,air:2};
  objs.sort((a,b)=>lay[a.L]-lay[b.L]||a.y-b.y).forEach((o,i)=>o.ord=i);
  const A=objs.map(o=>({...o})),B=objs.map(o=>({...o})),find=(L,o)=>L.find(q=>q.id===o.id);
  const hr=r=>Math.min(80,Math.max(22,r))*d('hit');
  const diffs=[],ok=(x,y,r)=>x>8&&x<592&&diffs.every(q=>Math.hypot(q.x-x,q.y-y)>q.r+r+6);
  const hidden=(x,y,ord)=>objs.some(q=>q.ord>ord&&Math.hypot(q.cx-x,q.cy-y)<q.rad*.8);
  const N=d('n');let guard=0;
  while(diffs.length<N&&guard++<1500){
    const t=pick(d('types')),o=pick(objs),k=K[o.k];
    if(o.used)continue;
    let x=o.cx,y=o.cy,r=hr(o.rad),apply;
    const sgn=R()<.5?-1:1;
    if(t==='remove')apply=c=>{c.hide=true};
    else if(t==='color'){if(!k.col)continue;apply=c=>{c.h=o.h+sgn*d('hue');c.tint=true}}
    else if(t==='flip'){if(!k.flip)continue;apply=c=>{c.f=-1}}
    else if(t==='rotate'){if(o.L==='sky')continue;apply=c=>{c.r=sgn*d('rot')}}
    else if(t==='resize'){const f=sgn<0?1-d('rs')*.8:1+d('rs');r=hr(o.rad*Math.max(1,f));apply=c=>{c.s=o.s*f}}
    else if(t==='move'){const dx=sgn*d('mv');if(o.x+dx<30||o.x+dx>570)continue;x=o.cx+dx/2;r=hr(o.rad)+Math.abs(dx)/2;apply=c=>{c.x=o.x+dx}}
    else if(t==='swap'){const opts=[...new Set((o.L==='ground'?T.ground:o.L==='air'?T.air:T.sky))].filter(q=>q!==o.k&&!K[q].one&&!K[q].back);if(!opts.length||k.back)continue;const nk=pick(opts),f=Math.max(k.r,k.hh/2)/Math.max(K[nk].r,K[nk].hh/2);const nh=rr(K[nk].h[0],K[nk].h[1]);apply=c=>{c.k=nk;c.s=o.s*Math.min(1.6,Math.max(.6,f));c.h=nh}}
    else if(t==='detail'){
      if(o.k==='building'){const c0=o.wi%4,r0=Math.floor(o.wi/4);x=o.x+(-20+c0*13)*o.s;y=o.y+(-137.5+r0*14)*o.s;r=24*d('hit')}
      apply=c=>{c.v=!o.v}
    }
    if(hidden(x,y,o.ord)||!ok(x,y,r))continue;
    const c=find(R()<.5?A:B,o);apply(c);if(t!=='remove')geo(c);
    o.used=1;diffs.push({x,y,r,t,found:false});
  }
  return{A,B,diffs};
}

/* ---------- 그리기 ---------- */
const HERO_SPRITES={fairy:'fairy',bunny:'bunny',dino:'baby-dino',snowfox:'snow-fox',unicorn:'unicorn',astronaut:'astronaut',robot:'robot',elf:'forest-elf'};

const drawHero=(o,P,T)=>{
  const name=HERO_SPRITES[T.hero]||'fairy';
  const x=o.x-92,y=o.y-224,w=184,h=224;
  const art='<image href="/assets/spot-sprites/'+name+'.png" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="xMidYMax meet"/>';
  return '<ellipse cx="'+o.x+'" cy="'+(o.y-2)+'" rx="58" ry="12" fill="#000" opacity=".2" filter="url(#'+P+'sh)"/>'+art;
};
const SPRITE_OBJECTS={
  bush:{file:'objects/objects-35.png',w:72,h:58},
  flower:{file:'objects/objects-11.png',w:48,h:72},
  mushroom:{file:'objects/objects-36.png',w:48,h:52},
  rock:{file:'objects/objects-32.png',w:68,h:48},
  house:{file:'decor/decor-16.png',w:106,h:104},
  snowman:{file:'decor/decor-03.png',w:62,h:92},
  gift:{file:'objects/objects-15.png',w:60,h:52},
  lamp:{file:'decor/decor-09.png',w:42,h:92},
  car:{file:'objects/objects-23.png',w:82,h:62},
  cup:{file:'objects/objects-10.png',w:46,h:64},
  apple:{file:'objects/objects-17.png',w:70,h:62},
  vase:{file:'objects/objects-19.png',w:56,h:70},
  book:{file:'objects/objects-13.png',w:68,h:50},
  candle:{file:'objects/objects-06.png',w:46,h:72},
  ball:{file:'objects/objects-21.png',w:54,h:54},
  umbrella:{file:'decor/decor-01.png',w:92,h:106},
  building:{file:'decor/decor-17.png',w:96,h:116},
  moon:{file:'extras/extras-09.png',w:62,h:62},
  spark:{file:'extras/extras-06.png',w:58,h:58}
};

const drawBuddy=(o,P,T)=>{
  const buddies={fairy:'unicorn',bunny:'fairy',dino:'bunny',snowfox:'unicorn',unicorn:'bunny',astronaut:'robot',robot:'snowfox',elf:'bunny'};
  const name=HERO_SPRITES[buddies[T.hero]]||'bunny',x=480,y=390,w=104,h=116;
  return '<ellipse cx="'+x+'" cy="'+(y-1)+'" rx="34" ry="8" fill="#000" opacity=".16" filter="url(#'+P+'sh)"/><image href="/assets/spot-sprites/'+name+'.png" x="'+(x-w/2)+'" y="'+(y-h)+'" width="'+w+'" height="'+h+'" preserveAspectRatio="xMidYMax meet"/>';
};
const draw=(o,P)=>{
  if(o.hide)return '';
  const k=K[o.k],sp=SPRITE_OBJECTS[o.k];
  const sh=o.L==='ground'?'<ellipse cx="'+o.x.toFixed(1)+'" cy="'+o.y.toFixed(1)+'" rx="'+(k.r*o.s*.95).toFixed(1)+'" ry="'+(k.r*o.s*.2).toFixed(1)+'" fill="#000" opacity=".22" filter="url(#'+P+'sh)"/>':'';
  const transform='translate('+o.x.toFixed(1)+' '+o.y.toFixed(1)+') rotate('+o.r+') scale('+(o.f*o.s).toFixed(3)+' '+o.s.toFixed(3)+')';
  if(!sp)return sh+'<g transform="'+transform+'">'+k.d(o,P+'o'+o.id)+'</g>';
  const tint=o.tint?' filter="hue-rotate('+o.h+'deg) saturate(1.12)"':'';
  const img='<image href="/assets/spot-extra/'+sp.file+'" x="'+(-sp.w/2)+'" y="'+(-sp.h)+'" width="'+sp.w+'" height="'+sp.h+'" preserveAspectRatio="xMidYMax meet"'+tint+'/>';
  const detail=o.v?'<path d="M0 -'+(sp.h+3)+' l5 9 10 2 -10 2 -5 9 -2 -9 -9 -2 9 -2Z" fill="#ffe16a" stroke="#fff" stroke-width="1.5"/>':'';
  return sh+'<g transform="'+transform+'">'+img+detail+'</g>';
};

function scene(list,P,T,lite){
  const defs=`<defs><filter id="${P}sh" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>${lite?'':`<filter id="${P}gn" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>`}<radialGradient id="${P}vg" cx="50%" cy="48%" r="72%"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".36"/></radialGradient></defs>`;
  const hero={id:'hero'+P,k:T.hero||'fairy',x:78,y:390,s:1.08,f:1,r:0,h:([330,275,125,205,300,205,190][TH.indexOf(T)]||320),v:false,L:'ground'};
  const WORLD_BACKGROUNDS=["01-flower-garden","02-undersea","03-golden-forest","04-snowy-village","05-kitchen-table","06-summer-beach","07-sunset-village","08-night-city","09-deep-sea","10-winter-festival","11-candy-village","12-space-journey","13-little-farm","14-dinosaur-jungle","15-toy-room","16-rainbow-garden","17-ice-palace"];
  const bgFile=WORLD_BACKGROUNDS[TH.indexOf(T)]||WORLD_BACKGROUNDS[0];
  const deco=['decor-01','decor-05','decor-10','decor-14','decor-17'][TH.indexOf(T)%5];
  const decorLayer=`<image href="/assets/spot-extra/decor/${deco}.png" x="10" y="318" width="62" height="62" preserveAspectRatio="xMidYMid meet" opacity=".94"/><image href="/assets/spot-extra/decor/${['decor-03','decor-08','decor-12','decor-16','decor-19'][TH.indexOf(T)%5]}.png" x="528" y="318" width="62" height="62" preserveAspectRatio="xMidYMid meet" opacity=".94"/><image href="/assets/spot-extra/background-overlays/${['background-overlays-08','background-overlays-11','background-overlays-15','background-overlays-19','background-overlays-23'][TH.indexOf(T)%5]}.png" x="268" y="12" width="64" height="54" preserveAspectRatio="xMidYMid meet" opacity=".8"/>`;
  return defs+`<image href="/assets/spot-worlds/${bgFile}.webp" x="0" y="0" width="600" height="400" preserveAspectRatio="xMidYMid slice"/>`+worldArt(P,T)+decorLayer+[...list].sort((a,b)=>a.ord-b.ord).map(o=>draw(o,P)).join('')+drawBuddy(hero,P,T)+drawHero(hero,P,T)+(T.fx?T.fx(P):'')+(lite?'':`<rect width="600" height="400" filter="url(#${P}gn)" opacity=".018"/>`)+`<rect width="600" height="400" fill="url(#${P}vg)"/><g class="marks"></g>`;
}


/* ---------- 게임장 연결 ---------- */


CSS += "\n/* 스테이지 지도: 좁은 화면 2열 (앞선 규칙보다 우선) */\n@media(max-width:560px){.sp .grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.sp .card .info{padding:7px 9px 10px}.sp .nm{font-size:17px}.sp .lockbadge{font-size:11px}.sp .earned svg{width:20px;height:20px}}";
function mount(el, api, vs) {
  if (!document.getElementById('sp-css')) { const s = document.createElement('style'); s.id = 'sp-css'; s.textContent = CSS; document.head.appendChild(s); }
  el.innerHTML = `<div class="sp">
  <div class="screen" data-v="map">
    <div class="top"><div class="brandmark"><svg class="mascot" viewBox="0 0 100 100" aria-label="별구름 마스코트" role="img"><defs><linearGradient id="spM" x2="0" y2="1"><stop stop-color="#ffd8f0"/><stop offset="1" stop-color="#f28dc9"/></linearGradient></defs><path d="M50 5l8 14 16-2-5 15 12 10-15 5-2 16-14-8-14 8-2-16-15-5 12-10-5-15 16 2z" fill="#ffd85e" stroke="#e7a92f" stroke-width="3"/><path d="M18 48Q8 32 22 28Q29 13 43 23Q57 9 68 25Q91 20 88 42Q98 57 79 66Q72 88 52 80Q29 91 22 72Q5 65 18 48Z" fill="url(#spM)" stroke="#df75b5" stroke-width="3"/><ellipse cx="38" cy="53" rx="7" ry="10" fill="#61345f"/><ellipse cx="65" cy="53" rx="7" ry="10" fill="#61345f"/><circle cx="40" cy="50" r="2.5" fill="#fff"/><circle cx="67" cy="50" r="2.5" fill="#fff"/><path d="M47 64Q52 70 58 64" fill="none" stroke="#b94e89" stroke-width="3" stroke-linecap="round"/><circle cx="25" cy="61" r="5" fill="#ff9bbd"/><circle cx="78" cy="61" r="5" fill="#ff9bbd"/></svg><h1>별구름의 틀린그림 대모험</h1></div><div class="total" data-k="total"></div></div>
    <p class="lead">17개 스테이지 · 스테이지마다 그림 3장 · 시간 제한 없이 천천히 찾아요!</p>
    <div class="grid" data-k="grid"></div>
  </div>
  <div class="screen" data-v="game" hidden>
    <div class="game-head"><div class="brandmark"><svg class="mascot" viewBox="0 0 100 100" aria-label="별구름 마스코트" role="img"><defs><linearGradient id="spM" x2="0" y2="1"><stop stop-color="#ffd8f0"/><stop offset="1" stop-color="#f28dc9"/></linearGradient></defs><path d="M50 5l8 14 16-2-5 15 12 10-15 5-2 16-14-8-14 8-2-16-15-5 12-10-5-15 16 2z" fill="#ffd85e" stroke="#e7a92f" stroke-width="3"/><path d="M18 48Q8 32 22 28Q29 13 43 23Q57 9 68 25Q91 20 88 42Q98 57 79 66Q72 88 52 80Q29 91 22 72Q5 65 18 48Z" fill="url(#spM)" stroke="#df75b5" stroke-width="3"/><ellipse cx="38" cy="53" rx="7" ry="10" fill="#61345f"/><ellipse cx="65" cy="53" rx="7" ry="10" fill="#61345f"/><circle cx="40" cy="50" r="2.5" fill="#fff"/><circle cx="67" cy="50" r="2.5" fill="#fff"/><path d="M47 64Q52 70 58 64" fill="none" stroke="#b94e89" stroke-width="3" stroke-linecap="round"/><circle cx="25" cy="61" r="5" fill="#ff9bbd"/><circle cx="78" cy="61" r="5" fill="#ff9bbd"/></svg><div class="brandcopy">틀린그림찾기</div><span class="stagepill" data-k="stagepill">Stage 1 / 17</span></div><div class="hudright"><span class="heart">♥♥♥</span><button class="btn pausebtn" data-a="pause" aria-label="일시정지">Ⅱ</button></div></div>
    <div class="gtop">
      <button class="btn" data-a="map">← 스테이지</button>
      <div class="ttl"><b data-k="gt"></b><span class="age" data-k="gage"></span></div>
      <div class="timer" data-k="timer" hidden><span data-k="tt"></span><i data-k="tb"></i></div>
    </div>
    <p class="say" data-k="say" aria-live="polite"></p>
    <div class="pics">
      <div class="pic"><span class="tag">그림 1</span><svg data-s="A" viewBox="0 0 600 400" role="img" aria-label="첫 번째 그림"></svg></div>
      <div class="pic"><span class="tag">그림 2</span><svg data-s="B" viewBox="0 0 600 400" role="img" aria-label="두 번째 그림"></svg></div>
    </div>
    <div class="bar"><div class="stars" data-k="stars"></div><button class="btn hint" data-a="hint">힌트</button></div>
  </div>
  <div class="over" data-k="over"><div class="win" data-k="win"></div></div></div>`;
  const root = el.firstElementChild;
  const q = s => root.querySelector(s), K = k => q(`[data-k="${k}"]`);
  const SA = q('[data-s=A]'), SB = q('[data-s=B]');
  const sfx = api.sfx;
  const tone = (f, d, t) => sfx.tone(f, d, t);

  const d0 = api.data('spot');
  const save = { u: Math.min(16, d0.unl || 0), st: Array.from({ length: 17 }, (_, i) => Array.isArray(d0.st?.[i]) ? d0.st[i].slice(0,3).concat([0,0,0]).slice(0,3) : [0,0,0]) };
  const totalStars = () => save.st.flat().reduce((a, b) => a + b, 0);
  const store = () => api.save('spot', { unl: save.u, st: save.st.map(r => r.slice()), best: Math.max(api.data('spot').best || 0, totalStars()) });
  const open = s => s <= save.u;

  const starI = (on) => `<svg viewBox="0 0 40 40" class="${on ? 'on' : ''}" aria-hidden="true"><polygon points="${starPts(20, 21, 18, 8)}" fill="${on ? '#ffd23f' : 'none'}" stroke="${on ? '#f59e0b' : 'currentColor'}" stroke-width="2.5" stroke-linejoin="round" opacity="${on ? 1 : .35}"/></svg>`;
  let thumbs = null;
  function renderMap() {
    if (!thumbs) thumbs = TH.map((T, i) => scene(build(i, 0).A, 'T' + i, T, true));
    K('total').innerHTML = `<b>★</b> ${totalStars()} / 153`;
    K('grid').innerHTML = TH.map((T, i) => {
      const lk = !open(i), st = save.st[i], sum = st.reduce((a, b) => a + b, 0);
      const LV = ['', '쉬움', '보통', '어려움'][T.level] || '보통';
      const lockSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="#7a62a8" stroke-width="2.4" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2.5" fill="#efe8fb"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
      return `<button class="card${lk ? ' lock' : ''}${i === save.u ? ' cur' : ''}" data-s="${i}" ${lk ? 'disabled aria-disabled="true"' : ''} aria-label="스테이지 ${i + 1} ${T.n} 난이도 ${LV} 별 ${sum}개${lk ? ' 잠김' : ''}">${i === save.u && !lk ? '<span class="ribbon">이어하기</span>' : ''}<div class="lk"><svg class="th" viewBox="0 0 600 400" aria-hidden="true">${thumbs[i]}</svg>${lk ? `<span class="lockbadge"><i>${lockSvg}</i>스테이지 ${i}${[2,4,5,9].includes(i % 10) ? '를' : '을'} 깨면 열려요</span>` : ''}</div><div class="info"><div class="row"><span class="num">스테이지 ${i + 1}</span><span class="lvl l${T.level}">${LV}</span></div><span class="nm">${T.n}</span><div class="row"><span class="earned">${st.map(v => starI(v > 0)).join('')}<small>그림 ${st.filter(v => v > 0).length}/3</small></span></div></div></button>`;
    }).join('');
  }
  const show = v => { root.querySelectorAll('.screen').forEach(x => x.hidden = x.dataset.v !== v); root.scrollTop = 0; };
  K('grid').addEventListener('click', e => { const b = e.target.closest('.card'); if (!b || b.disabled) return; const s = +b.dataset.s; if (api.round && !api.round('스테이지 ' + (s + 1))) return; const g = save.st[s].findIndex(v => !v); start(s, g < 0 ? 0 : g); });

  let G = null, tick = null;
  function start(s, g) {
    const p = build(s, g), T = TH[s];
    G = { s, g, diffs: p.diffs, hints: DIF.hints[s], used: 0, wrong: 0, time: 0, max: 0, done: false };
    SA.innerHTML = scene(p.A, 'L', T); SB.innerHTML = scene(p.B, 'R', T);
    K('gt').textContent = `스테이지 ${s + 1} · ${T.n} · 그림 ${g + 1}/3`; K('stagepill').textContent = `Stage ${s + 1} / 17`; K('gage').textContent = `난이도 ${'★'.repeat(T.level)}`;
    say(`다른 곳 ${G.diffs.length}군데를 찾아보세요! 천천히 찾아도 괜찮아요.`);
    show('game'); drawStars(); hintBtn(); clearInterval(tick);
    K('timer').hidden = true; clearInterval(tick);
  }
  const say = t => { K('say').textContent = t; };
  function showTime() { const t = Math.max(0, G.time); K('tt').textContent = `남은 시간 ${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; K('tb').style.transform = `scaleX(${t / G.max})`; K('timer').classList.toggle('low', t <= 20); }
  function drawStars() { const f = G.diffs.filter(d => d.found).length; K('stars').innerHTML = G.diffs.map((d, i) => starI(i < f)).join(''); K('stars').setAttribute('aria-label', `${G.diffs.length}개 중 ${f}개 찾음`); }
  function hintBtn() { const h = q('[data-a=hint]'); h.innerHTML = '<img class="hint-icon" src="/assets/spot-extra/ui-icons/ui-icons-11.png" alt=""><span>' + (G.hints >= 99 ? '힌트' : '힌트 (' + G.hints + ')') + '</span>'; h.disabled = G.hints <= 0; }
  const mark = (svg, html) => svg.querySelector('.marks').insertAdjacentHTML('beforeend', html);
  function pt(svg, e) { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
  function tap(e) {
    if (!G || G.done) return;
    const svg = e.currentTarget, p = pt(svg, e);
    if (G.vs) return vsTap(svg, p);
    const d = G.diffs.find(x => !x.found && Math.hypot(x.x - p.x, x.y - p.y) <= x.r);
    if (d) {
      d.found = true;
      [SA, SB].forEach(v => { v.querySelectorAll('.hintc').forEach(n => n.remove()); mark(v, `<circle class="found" cx="${d.x}" cy="${d.y}" r="${d.r * .85}"/>`); });
      [SA, SB].forEach(v => mark(v, '<image href="/assets/spot-extra/touch-effects/touch-effects-02.png" x="' + (d.x-27) + '" y="' + (d.y-27) + '" width="54" height="54" class="sp-hitfx"/>'));
      tone([660, 880]); drawStars();
      const left = G.diffs.filter(x => !x.found).length;
      say(left ? ['딩동댕!', '잘 찾았어요!', '눈썰미 최고!', '멋져요!'][left % 4] + ` 이제 ${left}개 남았어요.` : '와, 다 찾았어요!');
      if (!left) { G.done = true; setTimeout(clear, 650); }
    } else if (!G.diffs.some(x => x.found && Math.hypot(x.x - p.x, x.y - p.y) <= x.r)) {
      G.wrong++;
      mark(svg, `<g class="miss"><line x1="${p.x - 11}" y1="${p.y - 11}" x2="${p.x + 11}" y2="${p.y + 11}"/><line x1="${p.x + 11}" y1="${p.y - 11}" x2="${p.x - 11}" y2="${p.y + 11}"/></g>`);
      mark(svg, '<image href="/assets/spot-extra/touch-effects/touch-effects-09.png" x="' + (p.x-19) + '" y="' + (p.y-19) + '" width="38" height="38" class="sp-hitfx"/>');
      tone([220], .12, 'triangle');
      say('음… 거기는 똑같아요. 다시 찾아볼까요?');
      setTimeout(() => svg.querySelector('.miss')?.remove(), 750);
    }
  }
  SA.addEventListener('click', tap); SB.addEventListener('click', tap);
  q('[data-a=hint]').addEventListener('click', () => {
    if (!G || G.done || G.hints <= 0) return; const d = G.diffs.find(x => !x.found); if (!d) return;
    if (G.hints < 169) G.hints--; G.used++; hintBtn();
    [SA, SB].forEach(v => { v.querySelectorAll('.hintc').forEach(n => n.remove()); mark(v, `<circle class="hintc" cx="${d.x}" cy="${d.y}" r="${d.r}"/>`); });
    tone([520], .1); say('반짝이는 곳을 잘 보세요!');
    setTimeout(() => [SA, SB].forEach(v => v.querySelectorAll('.hintc').forEach(n => n.remove())), 1900);
  });
  q('[data-a=map]').addEventListener('click', toMap);
  q('[data-a=pause]').addEventListener('click', () => { if (!G || G.done) return; overlay('<h2>잠깐 쉬어갈까요?</h2><p>찾은 곳은 그대로 남아 있어요.</p><div class="acts"><button class="btn go" data-a2="resume">계속하기</button><button class="btn" data-a2="map">스테이지 나가기</button></div>'); });
  function toMap() { clearInterval(tick); G = null; K('over').classList.remove('on'); renderMap(); show('map'); }
  function overlay(h) { K('win').innerHTML = h; K('over').classList.add('on'); K('win').querySelector('.go')?.focus(); }
  function confetti(n) { const cols = ['#ff3d7f', '#ffd23f', '#2f8fdc', '#4cc38a', '#b388ff']; for (let k = 0; k < n; k++) { const c = document.createElement('i'); c.className = 'sp-conf'; c.style.left = Math.random() * 100 + 'vw'; c.style.background = cols[k % 5]; c.style.animationDelay = Math.random() * .8 + 's'; document.body.appendChild(c); setTimeout(() => c.remove(), 3300); } }
  function clear() {
    clearInterval(tick);
    const { s, g } = G, st = G.used === 0 && G.wrong <= 2 ? 3 : G.used <= 1 && G.wrong <= 5 ? 2 : 1;
    save.st[s][g] = Math.max(save.st[s][g], st);
    const stageDone = save.st[s].every(v => v > 0);
    if (stageDone && save.u <= s && s < 16) save.u = s + 1;
    store();
    api.result('spot', totalStars(), { unl: save.u, st: save.st.map(r => r.slice()) });
    const big = `<div class="big">${[1, 2, 3].map(k => starI(k <= st)).join('')}</div>`;
    if (g < 2) {
      tone([523, 659, 784], .13); confetti(25);
      overlay(`${big}<h2>그림 ${g + 1}/3 성공!</h2><p>${st === 3 ? '힌트 없이 척척 찾았어요!' : st === 2 ? '아주 잘했어요!' : '끝까지 해냈어요!'}</p><div class="acts"><button class="btn go" data-a2="next">다음 그림</button><button class="btn" data-a2="retry">다시 해서 별 더 받기</button><button class="btn" data-a2="map">스테이지 지도</button></div>`);
    } else if (s < 16) {
      tone([523, 659, 784, 1046], .14); confetti(50);
      overlay(`${big}<h2>스테이지 ${s + 1} 클리어!</h2><p>다음은 「${TH[s + 1].n}」 스테이지예요!</p><div class="acts"><button class="btn go" data-a2="stage">다음 스테이지</button><button class="btn" data-a2="map">스테이지 지도</button></div>`);
    } else {
      tone([523, 659, 784, 1046, 1318], .15); confetti(90);
      overlay(`${big}<h2>대모험 완주!</h2><p>17개 스테이지를 모두 완주했어요.<br>정말 대단해요!</p><div class="acts"><button class="btn go" data-a2="map">스테이지 지도</button></div>`);
    }
  }
  function timeUp() {
    if (G.done) return; G.done = true; clearInterval(tick); tone([330, 262, 196], .18, 'triangle');
    overlay(`<h2>시간이 다 됐어요</h2><p>${G.diffs.filter(d => d.found).length}개를 찾았어요. 다시 도전해 볼까요?</p><div class="acts"><button class="btn go" data-a2="retry">다시 하기</button><button class="btn" data-a2="map">스테이지 지도</button></div>`);
  }
  K('win').addEventListener('click', e => {
    const a = e.target.closest('button')?.dataset.a2; if (!a || !G) return; if ((a === 'retry' || a === 'stage') && api.round && !api.round(a === 'stage' ? '스테이지 ' + (G.s + 2) : '다시 하기')) return; K('over').classList.remove('on'); const { s, g } = G;
    if (a === 'resume') { K('over').classList.remove('on'); return; } if (a === 'next') start(s, g + 1); else if (a === 'retry') start(s, g); else if (a === 'stage') start(s + 1, 0); else toMap();
  });
  /* ---------- 1:1 대전 ---------- */
  let V = null;
  function vsStart() {
    const s = vs.multi ? Math.min(10, [1, 3, 5, 8][vs.dif ?? 1] + (vs.seed % 2)) : 1 + (vs.seed % 4);
    V = { s, round: 0, me: 0, opp: 0, lock: 0, oppLast: 0, over: false, botT: 0, rt: 0 };
    q('[data-a=map]').hidden = true; q('[data-a=hint]').hidden = true;
    vs.on(m => {
      if (!V || V.over) return;
      if (m.e === 'left') { vsOver(true, '상대가 나갔어요.'); return; }
      if (m.e === 'f' && m.r === V.round && G) oppFind(m.i, m.who);
    });
    vsRound();
  }
  function vsRound() {
    const p = build(V.s, V.round), T = TH[V.s];
    G = { s: V.s, g: V.round, diffs: p.diffs, hints: 0, used: 0, wrong: 0, time: 60, max: 60, done: false, vs: true };
    SA.innerHTML = scene(p.A, 'L', T); SB.innerHTML = scene(p.B, 'R', T);
    K('gt').textContent = `대전 ${V.round + 1}/3판 · ${T.n}`; K('gage').textContent = `다른 곳 ${G.diffs.length}개`;
    show('game'); clearInterval(tick); K('timer').hidden = false; showTime(); vsScore();
    say('먼저 찾는 사람이 점수를 가져가요!');
    tick = setInterval(() => { if (!G || G.done || V.over) return; G.time--; showTime(); if (G.time <= 0) vsRoundEnd(); }, 1000);
    if (vs.bot) botLoop();
  }
  function botLoop() {
    clearTimeout(V.botT);
    V.botT = setTimeout(() => {
      if (!V || V.over || !G || G.done) return;
      const free = G.diffs.map((d, i) => [d, i]).filter(([d]) => !d.found);
      if (free.length) oppFind(free[Math.floor(Math.random() * free.length)][1]);
      botLoop();
    }, 5500 + Math.random() * 5000);
  }
  function vsScore() { K('stars').innerHTML = `<span class="vsscore"><b>나 ${V.me}</b>:<b class="o">${vs.multi ? '다른 친구' : '상대'} ${V.opp}</b></span>`; }
  function vsTap(svg, p) {
    if (performance.now() < V.lock) { say('잠깐! 1초 쉬었다가 찾아요.'); return; }
    const i = G.diffs.findIndex(x => !x.found && Math.hypot(x.x - p.x, x.y - p.y) <= x.r);
    if (i >= 0) {
      const d = G.diffs[i]; d.found = true; d.who = 'me'; V.me++;
      [SA, SB].forEach(v => mark(v, `<circle class="found" cx="${d.x}" cy="${d.y}" r="${d.r * .85}"/>`));
      vs.send({ e: 'f', r: V.round, i }); if (vs.multi) vs.send({ e: 's', v: V.me }); tone([660, 880]); vsScore(); say('내가 찾았어요!');
      vsCheck();
    } else if (!G.diffs.some(x => x.found && Math.hypot(x.x - p.x, x.y - p.y) <= x.r)) {
      V.lock = performance.now() + 1000; tone([220], .12, 'triangle');
      mark(svg, `<g class="miss"><line x1="${p.x - 11}" y1="${p.y - 11}" x2="${p.x + 11}" y2="${p.y + 11}"/><line x1="${p.x + 11}" y1="${p.y - 11}" x2="${p.x - 11}" y2="${p.y + 11}"/></g>`);
      setTimeout(() => svg.querySelector('.miss')?.remove(), 750); say('거기는 똑같아요. 1초 쉬어요.');
    }
  }
  function oppFind(i, who) {
    const d = G.diffs[i]; if (!d || d.found) return;
    d.found = true; d.who = 'opp'; V.opp++;
    [SA, SB].forEach(v => mark(v, `<circle class="found opp" cx="${d.x}" cy="${d.y}" r="${d.r * .85}"/>`));
    tone([392], .08, 'sine'); vsScore(); say(`${who || vs.opp.name}이(가) 하나 찾았어요!`);
    vsCheck();
  }
  function vsCheck() { if (G.diffs.every(d => d.found)) vsRoundEnd(); }
  function vsRoundEnd() {
    if (G.done) return; G.done = true; clearInterval(tick); clearTimeout(V.botT);
    if (V.round < 2) { say(`${V.round + 1}판 끝! 나 ${V.me} : 상대 ${V.opp}`); V.round++; setTimeout(() => { if (V && !V.over) vsRound(); }, 1800); }
    else vsOver(false);
  }
  function vsOver(left, why) {
    if (V.over) return; V.over = true; clearInterval(tick); clearTimeout(V.botT);
    if (vs.multi) { vs.send({ e: 'end', v: V.me }); say(`끝! 나는 ${V.me}개를 찾았어요. 순위를 모으는 중이에요…`); return; }
    const r = left ? 'win' : V.me > V.opp ? 'win' : V.me < V.opp ? 'lose' : 'draw';
    setTimeout(() => vs.end(r, `${why ? why + ' ' : ''}나 ${V.me}개 : 상대 ${V.opp}개`), left ? 200 : 900);
  }

  if (vs) { vsStart(); return { destroy() { clearInterval(tick); if (V) { V.over = true; clearTimeout(V.botT); } } }; }
  renderMap(); show('map');
  return {
    destroy() { clearInterval(tick); document.querySelectorAll('.sp-conf').forEach(c => c.remove()); }
  };
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.spot = { mount };
})();

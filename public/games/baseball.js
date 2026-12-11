/* 최씨네 게임장 · 4번타자인우 (야구: 타이틀 → 로비 → 공격/수비 경기) */
(() => {
const CSS = `
html[data-game=baseball] #play .pbar{display:none}
html[data-game=baseball] #play{background:#0d1b3d}
.bb{-webkit-text-size-adjust:100%;text-size-adjust:100%;color-scheme:only light;-webkit-tap-highlight-color:transparent;position:absolute;left:0;top:0;overflow:hidden;background:#0d1b3d;font-family:Jua,sans-serif;color:#fff;user-select:none;-webkit-user-select:none;--u:3.6px}
.bb canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}
.bb [hidden]{display:none!important}
.bb button{font:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.bb .panel{background:linear-gradient(#1d3a86,#0f2257);border:2px solid rgba(143,180,255,.7);border-radius:calc(var(--u)*3);box-shadow:0 4px 14px rgba(0,0,0,.35)}
/* 타이틀 */
.bb .ttl{position:absolute;inset:0;z-index:5;display:grid;place-items:center;background:#0d1b3d;cursor:pointer}
.bb .ttl .bg{position:absolute;inset:-20px;background-size:cover;background-position:center;filter:blur(14px) brightness(.55)}
.bb .ttl img{position:relative;max-width:94%;max-height:78%;border-radius:calc(var(--u)*4);box-shadow:0 calc(var(--u)*2) calc(var(--u)*8) rgba(0,0,0,.5)}
.bb .ttl .sub{position:absolute;bottom:calc(var(--u)*4);left:0;right:0;text-align:center;font-size:calc(var(--u)*5);text-shadow:0 2px 0 #0b1d55;animation:bbblink 1.2s ease-in-out infinite}
.bb .ttl .nm{position:absolute;top:calc(var(--u)*3);left:0;right:0;text-align:center;font:400 calc(var(--u)*6)/1 "Black Han Sans",Jua,sans-serif;color:#ffd23f;text-shadow:0 3px 0 #0b1d55}
@keyframes bbblink{50%{opacity:.35}}
/* 로비 */
.bb .lob{position:absolute;inset:0;z-index:4;background:radial-gradient(ellipse at 30% 40%,#3a63c9,#14275e 60%,#0b1638);overflow:hidden}
.bb .lob .top{position:absolute;left:calc(var(--u)*2.5);right:calc(var(--u)*2.5);top:calc(var(--u)*2.5);display:flex;gap:calc(var(--u)*2);align-items:center}
.bb .prof{display:flex;align-items:center;gap:calc(var(--u)*1.6);padding:calc(var(--u)*1) calc(var(--u)*2.4) calc(var(--u)*1) calc(var(--u)*1)}
.bb .prof .av{width:calc(var(--u)*10);height:calc(var(--u)*10);border-radius:50%;background:#fff center/cover;border:2px solid #ffd23f}
.bb .prof b{display:block;font-weight:400;font-size:calc(var(--u)*4.2);line-height:1}
.bb .prof .xp{width:calc(var(--u)*30);height:calc(var(--u)*2.2);border-radius:99px;background:rgba(0,0,0,.35);overflow:hidden;margin-top:calc(var(--u)*.8)}
.bb .prof .xp i{display:block;height:100%;background:linear-gradient(90deg,#4fc3ff,#7bf0ff)}
.bb .cur{display:flex;align-items:center;gap:calc(var(--u)*1);padding:calc(var(--u)*1.2) calc(var(--u)*2.4);font-size:calc(var(--u)*4);white-space:nowrap}
.bb .cur svg{width:calc(var(--u)*5);height:calc(var(--u)*5)}
.bb .sp{flex:1}
.bb .home{width:calc(var(--u)*11);height:calc(var(--u)*11);border-radius:50%;display:grid;place-items:center;cursor:pointer}
.bb .home svg{width:50%;height:50%}
.bb .lob .hero{position:absolute;left:calc(var(--u)*3);bottom:0;height:calc(var(--u)*84);filter:drop-shadow(0 calc(var(--u)*1.5) calc(var(--u)*3) rgba(0,0,0,.5))}
.bb .modes{position:absolute;right:calc(var(--u)*3);top:calc(var(--u)*17);bottom:calc(var(--u)*4);width:min(60%,calc(var(--u)*118));display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:calc(var(--u)*2.4)}
.bb .mode{border:3px solid rgba(255,255,255,.55);border-radius:calc(var(--u)*4);cursor:pointer;display:grid;place-items:center;align-content:center;gap:calc(var(--u)*1);font-size:calc(var(--u)*6.2);text-shadow:0 3px 0 rgba(0,0,0,.35);box-shadow:0 calc(var(--u)*1.2) 0 rgba(0,0,0,.35),inset 0 calc(var(--u)*1) 0 rgba(255,255,255,.25);position:relative;overflow:hidden}
.bb .mode small{font-size:calc(var(--u)*3.2);opacity:.9;text-shadow:none}
.bb .mode svg{width:calc(var(--u)*14);height:calc(var(--u)*14);filter:drop-shadow(0 3px 0 rgba(0,0,0,.25))}
.bb .mode.lg{background:linear-gradient(#ff8a3a,#d8431c);grid-row:span 2}
.bb .mode.lg svg{width:calc(var(--u)*22);height:calc(var(--u)*22)}
.bb .mode.fr{background:linear-gradient(#a46bff,#6a32d6)}
.bb .mode.tr{background:linear-gradient(#2fd0b4,#0f8c86)}
.bb .mode:active{transform:translateY(3px)}
.bb .rec{position:absolute;left:calc(var(--u)*3);top:calc(var(--u)*17);padding:calc(var(--u)*1.6) calc(var(--u)*2.4);font-size:calc(var(--u)*3.4);line-height:1.6;color:#dbe6ff}
.bb .rec b{font-weight:400;color:#ffd23f}
/* 메뉴 카드 */
.bb .menu{position:absolute;inset:0;z-index:6;display:grid;place-items:center;padding:calc(var(--u)*3);overflow-y:auto;background:rgba(6,14,40,.72)}
.bb .card{background:linear-gradient(#22408f,#132760);border:3px solid #8fb4ff;border-radius:calc(var(--u)*5);padding:calc(var(--u)*4) calc(var(--u)*5);max-width:calc(var(--u)*150);width:100%;text-align:center;box-shadow:0 calc(var(--u)*2) 0 #0b173d}
.bb .card h3{margin:0 0 calc(var(--u)*2);font:400 calc(var(--u)*9)/1 "Black Han Sans",Jua,sans-serif;color:#ffd23f;text-shadow:0 calc(var(--u)*.8) 0 #0b1d55}
.bb .card h3 small{display:block;font:400 calc(var(--u)*4)/1.3 Jua,sans-serif;color:#cfe0ff;margin-top:calc(var(--u)*1.2);text-shadow:none}
.bb .lv{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:calc(var(--u)*1.6);margin:0 0 calc(var(--u)*3)}
.bb .lv button{border:2px solid #9cc0ff;border-radius:calc(var(--u)*2.6);min-height:calc(var(--u)*14);font-size:calc(var(--u)*3.6);line-height:1.1;background:linear-gradient(#4f7ee6,#2a4fb8);box-shadow:0 calc(var(--u)*.9) 0 #142a6e;cursor:pointer;display:grid;place-items:center;gap:1px;padding:calc(var(--u)*1) 0}
.bb .lv button b{font-weight:400;font-size:calc(var(--u)*5)}
.bb .lv button small{font-size:calc(var(--u)*2.6);color:#ffe27a;min-height:1em}
.bb .lv button:disabled{background:#3a4566;border-color:#56628a;box-shadow:0 calc(var(--u)*.9) 0 #222b47;color:#8d97b8;cursor:default}
.bb .lv button.on{outline:calc(var(--u)*.9) solid #ffd23f;outline-offset:2px}
.bb .stars{display:flex;justify-content:center;gap:6px;margin:0 0 calc(var(--u)*2)}
.bb .stars svg{width:calc(var(--u)*11);height:calc(var(--u)*11)}
.bb .acts{display:grid;gap:calc(var(--u)*2)}
.bb .acts.two{grid-template-columns:1fr 1fr}
.bb .go{border:0;border-radius:calc(var(--u)*3.4);min-height:calc(var(--u)*13);font-size:calc(var(--u)*5.2);background:linear-gradient(#ffd84a,#f2a91a);color:#5a2a00;box-shadow:0 calc(var(--u)*1.2) 0 #b0700c;cursor:pointer}
.bb .ghost{border:2px solid #8fb4ff;border-radius:calc(var(--u)*3.4);min-height:calc(var(--u)*11);font-size:calc(var(--u)*4.2);background:rgba(255,255,255,.08);cursor:pointer}
.bb .go:active,.bb .ghost:active,.bb .lv button:active{transform:translateY(3px)}
/* 경기 화면 */
.bb .hud{position:absolute;inset:0;pointer-events:none;z-index:2}
.bb .sbd{position:absolute;left:calc(var(--u)*2.4);top:calc(var(--u)*2.4);display:flex;gap:calc(var(--u)*1.2);padding:calc(var(--u)*1.1) calc(var(--u)*1.6)}
.bb .inn{display:grid;align-content:center;font-size:calc(var(--u)*3.8);padding-right:calc(var(--u)*1.2);border-right:1px solid rgba(255,255,255,.2);white-space:nowrap}
.bb .tms{display:grid;gap:calc(var(--u)*.6)}
.bb .tms div{display:flex;align-items:center;gap:calc(var(--u)*1.4);font-size:calc(var(--u)*4.6);line-height:1;font-variant-numeric:tabular-nums;white-space:nowrap}
.bb .tms b{display:inline-grid;place-items:center;min-width:calc(var(--u)*6);height:calc(var(--u)*5.2);border-radius:calc(var(--u)*1.2);font:400 calc(var(--u)*3.8)/1 "Black Han Sans",Jua,sans-serif;font-style:italic}
.bb .tms .r b{background:linear-gradient(#ff5a4e,#c8231a)}.bb .tms .bl b{background:linear-gradient(#5b8cff,#2a4fc4)}
.bb .tms .nm{font-size:calc(var(--u)*2.8);color:#c8d6ff;min-width:calc(var(--u)*10)}
.bb .bso{display:grid;grid-template-columns:auto auto;gap:calc(var(--u)*.4) calc(var(--u)*1);align-content:center;font-size:calc(var(--u)*3);padding-left:calc(var(--u)*1.2);border-left:1px solid rgba(255,255,255,.2)}
.bb .bso i{display:inline-block;width:calc(var(--u)*2.5);height:calc(var(--u)*2.5);border-radius:50%;background:rgba(255,255,255,.2);margin-right:calc(var(--u)*.5);vertical-align:middle}
.bb .bso .b i.on{background:#43e06b;box-shadow:0 0 6px #43e06b}.bb .bso .s i.on{background:#ffd23f;box-shadow:0 0 6px #ffd23f}.bb .bso .o i.on{background:#ff4a4a;box-shadow:0 0 6px #ff4a4a}
.bb .dia{width:calc(var(--u)*11);height:calc(var(--u)*11);align-self:center}
.bb .rt{position:absolute;right:calc(var(--u)*2.4);top:calc(var(--u)*2.4);display:flex;gap:calc(var(--u)*1.6);pointer-events:auto}
.bb .rt button{border:2px solid rgba(143,180,255,.7);border-radius:50%;background:linear-gradient(#1d3a86,#0f2257);width:calc(var(--u)*11);height:calc(var(--u)*11);display:grid;place-items:center;cursor:pointer}
.bb .rt svg{width:44%;height:44%}
.bb .msg{position:absolute;left:50%;top:calc(var(--u)*3);transform:translateX(-50%);font-size:calc(var(--u)*4.2);padding:calc(var(--u)*.8) calc(var(--u)*3.6);border-radius:999px;background:rgba(10,24,60,.8);border:2px solid rgba(255,255,255,.35);opacity:0;transition:opacity .2s;white-space:nowrap}
.bb .msg.on{opacity:1}
.bb .rb{-webkit-appearance:none;appearance:none;box-sizing:border-box;aspect-ratio:1/1;min-width:0;min-height:0;max-width:none;margin:0;border:0;padding:0;border-radius:50%;cursor:pointer;display:grid;place-items:center;align-content:center;touch-action:none;position:absolute;pointer-events:auto;overflow:hidden;color:#fff;font-family:inherit;line-height:1;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;user-select:none;-webkit-user-select:none}.rb span{white-space:nowrap}
.bb .rb svg{width:50%;height:50%;display:block}
.bb .rb span{font-size:calc(var(--u)*3.6);line-height:1;margin-top:calc(var(--u)*.3);text-shadow:0 2px 0 rgba(0,0,0,.35)}
.bb .rb:active{transform:scale(.93)}
.bb .rb.big{width:calc(var(--u)*25);height:calc(var(--u)*25);right:calc(var(--u)*13);bottom:calc(var(--u)*3);background:radial-gradient(circle at 50% 35%,#3e64c8,#1a2f73 70%);border:calc(var(--u)*.9) solid #8fb4ff;box-shadow:0 0 calc(var(--u)*4) rgba(110,160,255,.7),inset 0 calc(var(--u)*-1.6) 0 rgba(0,0,0,.3)}
.bb .rb.big span{font-size:calc(var(--u)*5.2)}
.bb .rb.pw{width:calc(var(--u)*15);height:calc(var(--u)*15);right:calc(var(--u)*2);bottom:calc(var(--u)*3);background:radial-gradient(circle at 50% 35%,#ff6a3a,#b11f17 70%);border:calc(var(--u)*.7) solid #ffb38a;box-shadow:0 0 calc(var(--u)*3) rgba(255,110,60,.7)}
.bb .rb.bt{width:calc(var(--u)*14);height:calc(var(--u)*14);right:calc(var(--u)*3);bottom:calc(var(--u)*30);background:radial-gradient(circle at 50% 35%,#33478a,#16224d 70%);border:calc(var(--u)*.6) solid #8fa6dc}
.bb .rb.pw span,.bb .rb.bt span{font-size:calc(var(--u)*3)}
.bb .joy{position:absolute;left:calc(var(--u)*5);bottom:calc(var(--u)*5);width:calc(var(--u)*30);height:calc(var(--u)*30);border-radius:50%;background:radial-gradient(circle,rgba(20,40,100,.35),rgba(20,40,100,.65));border:2px solid rgba(160,190,255,.55);pointer-events:auto;touch-action:none}
.bb .joy i{position:absolute;left:50%;top:50%;width:42%;height:42%;margin:-21% 0 0 -21%;border-radius:50%;background:radial-gradient(circle at 40% 35%,#6f8fe0,#243c86);border:2px solid #9cb6ff;box-shadow:0 3px 8px rgba(0,0,0,.4)}
.bb .joy::before,.bb .joy::after{content:"";position:absolute;left:50%;top:6%;border:calc(var(--u)*1) solid transparent;border-bottom-color:rgba(200,220,255,.7);transform:translateX(-50%)}
.bb .joy::after{top:auto;bottom:6%;border-bottom-color:transparent;border-top-color:rgba(200,220,255,.7)}
.bb .pl{position:absolute;right:calc(var(--u)*2.4);top:calc(var(--u)*16);display:grid;gap:calc(var(--u)*1.4);pointer-events:auto}
.bb .pl button{display:flex;align-items:center;gap:calc(var(--u)*1.4);min-width:calc(var(--u)*30);height:calc(var(--u)*9);padding:0 calc(var(--u)*2.4) 0 calc(var(--u)*1);border-radius:999px;border:2px solid rgba(143,180,255,.7);background:linear-gradient(#1d3a86,#0f2257);font-size:calc(var(--u)*4);cursor:pointer}
.bb .pl button i{width:calc(var(--u)*6.4);height:calc(var(--u)*6.4);border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff,#dde3ee);box-shadow:inset 0 0 0 2px #c8323a33;position:relative}
.bb .pl button i::after{content:"";position:absolute;inset:22%;border-radius:50%;border:2px dashed #d33;border-top-color:transparent;border-bottom-color:transparent}
.bb .pl button.on{background:linear-gradient(#ffd84a,#f2a91a);color:#5a2a00;border-color:#fff3b0}
.bb .tip{position:absolute;left:calc(var(--u)*38);right:calc(var(--u)*42);bottom:calc(var(--u)*4);text-align:center;font-size:calc(var(--u)*3.6);text-shadow:0 2px 0 rgba(0,0,0,.5)}
`;
const META = {"fx":{"burst":[0,0,274,140],"fw_r":[276,0,198,140],"fw_p":[476,0,154,140],"hit_y":[632,0,198,134],"sparks":[832,0,188,134],"ring2":[0,142,168,134],"homerun":[170,142,368,130],"reticle":[540,142,138,128],"fw_b":[680,142,86,124],"tr_fork":[0,278,270,120],"arc_b":[272,278,260,120],"arc_o":[534,278,250,120],"arc_p":[0,400,310,120],"ring":[312,400,170,120],"tr_fast":[484,400,250,104],"tr_curve":[736,400,250,104],"tr_slider":[0,522,260,104],"tr_change":[262,522,270,104]},"ch":{"p01":[620,0,118,220,65,219],"p02":[740,0,117,220,62,219],"p03":[1095,0,117,207,60,206],"p04":[977,0,116,208,63,207],"p05":[859,0,116,218,61,217],"p06":[1214,0,118,206,67,205],"p07":[0,316,133,199,46,198],"p08":[299,316,164,198,119,197],"p09":[1812,0,178,200,142,199],"p10":[1633,0,177,202,139,201],"p11":[1334,0,168,206,123,205],"p12":[135,316,162,199,93,198],"p13":[673,316,180,197,82,196],"p14":[465,316,206,198,98,197],"p15":[1504,0,127,205,29,204],"b01":[1836,316,138,180,71,178],"b02":[0,517,136,180,83,178],"b03":[1389,316,148,184,94,182],"b04":[1539,316,134,184,89,182],"b05":[855,316,118,190,66,188],"b06":[975,316,140,190,79,188],"b07":[1117,316,122,190,78,188],"b08":[1241,316,146,188,98,186],"b09":[308,517,160,178,114,176],"b10":[138,517,168,180,87,178],"b11":[636,517,148,176,76,174],"b12":[786,517,164,176,107,174],"b13":[470,517,164,178,137,176],"b14":[952,517,166,176,125,174],"b15":[1120,517,162,176,85,174],"k_body":[0,0,181,314,33,314,86.0,143.0],"k_bat":[1284,517,108,152,85,152,94.0,142.0],"k_pit":[183,0,218,307,76,307],"k_lobby":[403,0,215,301,103,301],"k_catcher":[1675,316,159,182,74,182],"k_batang":[56.715559534507825]}};
const GH = 360;
const TEAMS = [
  { n: '토끼팀', s: '토끼' }, { n: '펭귄팀', s: '펭귄' }, { n: '곰돌이팀', s: '곰돌' }, { n: '여우팀', s: '여우' }, { n: '판다팀', s: '판다' },
  { n: '부엉이팀', s: '부엉' }, { n: '고래팀', s: '고래' }, { n: '상어팀', s: '상어' }, { n: '늑대팀', s: '늑대' }, { n: '드래곤팀', s: '드래곤' }
];
const PITCH = {
  fast: { n: '직구', fx: 'tr_fast', sp: 1, drop: -6, hit: 1 },
  curve: { n: '커브', fx: 'tr_curve', sp: 1.16, drop: 30, hit: .82 },
  slider: { n: '슬라이더', fx: 'tr_slider', sp: 1.05, drop: 14, side: 22, hit: .84 },
  change: { n: '체인지업', fx: 'tr_change', sp: 1.38, drop: 10, hit: .8 },
  fork: { n: '포크', fx: 'tr_fork', sp: 1.08, drop: 36, late: 1, hit: .75 }
};
const PKEYS = ['fast', 'curve', 'slider', 'change', 'fork'];
const PTS = { 1: 100, 2: 200, 3: 300, 4: 500 };
const starSvg = on => `<svg viewBox="0 0 40 40" aria-hidden="true"><polygon points="20,3 25,15 38,15 27.5,23 31.5,36 20,28 8.5,36 12.5,23 2,15 15,15" fill="${on ? '#ffd23f' : 'none'}" stroke="${on ? '#f59e0b' : '#7d8ab3'}" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
const ICON = {
  bat: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="16" y="2" width="9" height="34" rx="4.5" transform="rotate(38 20 20)" fill="#f2c27a" stroke="#8a5528" stroke-width="2"/></svg>',
  fire: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3c3 7 11 11 11 21a11 11 0 0 1-22 0c0-6 4-9 5-14 2 3 3 5 3 8 2-5 3-9 3-15z" fill="#ffd23f"/><path d="M20 17c2 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 2 3 2 4 1-3 1-5 1-8z" fill="#fff3b0"/></svg>',
  bunt: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="4" y="16" width="32" height="8" rx="4" fill="#f2c27a" stroke="#8a5528" stroke-width="2"/></svg>',
  ball: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="#fff" stroke="#cfd6e4" stroke-width="2"/><path d="M11 9q6 11 0 22M29 9q-6 11 0 22" fill="none" stroke="#e33" stroke-width="2.4" stroke-dasharray="3 2.4"/></svg>',
  home: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 9.5 10 3l7 6.5V17h-4.5v-4.5h-5V17H3z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="3" width="4" height="14" rx="1.5" fill="currentColor"/><rect x="12" y="3" width="4" height="14" rx="1.5" fill="currentColor"/></svg>',
  coin: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="#ffc83d" stroke="#d58a00" stroke-width="1.6"/><text x="10" y="13.6" text-anchor="middle" font-size="9" fill="#8a5200" font-family="sans-serif">★</text></svg>',
  hr: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="#fff" stroke="#d33" stroke-width="1.4"/><path d="M6 5q3 5 0 10M14 5q-3 5 0 10" fill="none" stroke="#d33" stroke-width="1.2"/></svg>',
  cup: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M11 5h18v9a9 9 0 0 1-18 0z" fill="#ffd23f" stroke="#b57900" stroke-width="2"/><path d="M11 8H5a6 6 0 0 0 6 7M29 8h6a6 6 0 0 1-6 7" fill="none" stroke="#b57900" stroke-width="2.2"/><rect x="17" y="22" width="6" height="7" fill="#ffd23f"/><rect x="12" y="29" width="16" height="6" rx="2" fill="#b57900"/></svg>',
  hand: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="14" cy="20" r="11" fill="#fff" stroke="#cfd6e4" stroke-width="2"/><path d="M8 12q5 8 0 16M20 12q-5 8 0 16" fill="none" stroke="#e33" stroke-width="2" stroke-dasharray="3 2"/><rect x="20" y="6" width="7" height="30" rx="3.5" transform="rotate(30 24 20)" fill="#f2c27a" stroke="#8a5528" stroke-width="2"/></svg>',
  dumb: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="12" y="17" width="16" height="6" rx="2" fill="#e8eefc"/><rect x="5" y="10" width="7" height="20" rx="2.5" fill="#5a6788"/><rect x="28" y="10" width="7" height="20" rx="2.5" fill="#5a6788"/><rect x="1" y="14" width="5" height="12" rx="2" fill="#8090b8"/><rect x="34" y="14" width="5" height="12" rx="2" fill="#8090b8"/></svg>'
};

function cfg(L) {
  const kinds = ['fast']; if (L >= 3) kinds.push('curve'); if (L >= 4) kinds.push('change'); if (L >= 6) kinds.push('slider'); if (L >= 8) kinds.push('fork');
  return {
    T: Math.max(.6, 1.1 - (L - 1) * .055), win: Math.max(.08, .145 - (L - 1) * .007), aim: Math.max(17, 34 - L * 1.7),
    ball: Math.min(.3, .1 + L * .02), kinds, help: L <= 3, glove: Math.min(.4, .05 + L * .035),
    // 상대 타자의 실력
    ai: { swingS: .72 + L * .015, chase: .18 + L * .015, contact: .52 + L * .03, power: .04 + L * .008 },
    inn: L <= 4 ? 2 : 3
  };
}

function mount(el, api) {
  if (!document.getElementById('bb-css')) { const s = document.createElement('style'); s.id = 'bb-css'; s.textContent = CSS; document.head.appendChild(s); }
  el.innerHTML = `<div class="bb"><canvas></canvas>
    <div class="hud" data-k="hud" hidden>
      <div class="sbd panel"><div class="inn" data-k="inn">1회 ▲</div><div class="tms"><div class="r"><b>R</b><span class="nm">인우팀</span><span data-k="my">0</span></div><div class="bl"><b>B</b><span class="nm" data-k="tn">토끼</span><span data-k="op">0</span></div></div>
        <div class="bso"><span>B</span><span class="b" data-k="cb"></span><span>S</span><span class="s" data-k="cs"></span><span>O</span><span class="o" data-k="co"></span></div><svg class="dia" viewBox="0 0 40 40" aria-hidden="true" data-k="dia"></svg></div>
      <div class="rt"><button data-a="pause" aria-label="잠깐 멈춤">${ICON.pause}</button></div>
      <div class="msg" data-k="msg"></div>
      <div data-k="atk"><div class="joy" data-k="joy" aria-label="조준 조이스틱"><i data-k="knob"></i></div>
        <button class="rb bt" data-s="bunt" aria-label="번트">${ICON.bunt}<span>번트</span></button><button class="rb big" data-s="swing" aria-label="스윙">${ICON.bat}<span>스윙</span></button><button class="rb pw" data-s="power" aria-label="파워스윙">${ICON.fire}<span>파워스윙</span></button>
        <div class="tip" data-k="tip">조이스틱으로 동그라미를 공 쪽에 맞추고 스윙!</div></div>
      <div data-k="def" hidden><div class="pl" data-k="pl">${PKEYS.map(k => `<button data-p="${k}"><i></i>${PITCH[k].n}</button>`).join('')}</div>
        <button class="rb big" data-a="throw" aria-label="투구" style="right:calc(var(--u)*3)">${ICON.ball}<span>투구</span></button>
        <div class="tip" style="left:calc(var(--u)*30);right:calc(var(--u)*36)">화면을 끌어 조준하고, 구종을 골라 투구!</div></div>
    </div>
    <div class="lob" data-k="lob" hidden></div>
    <div class="ttl" data-k="ttl"><div class="bg" style="background-image:url(assets/bb-title.webp?v=1)"></div><img src="assets/bb-title.webp?v=1" alt="캡틴인우 야구"><div class="nm">4번타자 인우</div><div class="sub">화면을 터치해서 시작!</div></div>
    <div class="menu" data-k="menu" hidden><div class="card" data-k="card"></div></div></div>`;
  const root = el.firstElementChild, q = s => root.querySelector(s), K = k => q(`[data-k="${k}"]`);
  const cv = q('canvas'), ctx = cv.getContext('2d'), sfx = api.sfx;
  let sw = 0, sh = 0, iw = 0, ih = 0, rot = false, sc = 1, GW = 640, dpr = Math.min(matchMedia('(pointer:coarse)').matches ? 1.6 : 2, window.devicePixelRatio || 1);
  const chImg = new Image(), fxImg = new Image(); let loaded = 0;
  chImg.onload = fxImg.onload = () => { loaded++; if (loaded === 2) { paintBg(); if (scene === 'lobby') lobby(); } };
  chImg.src = 'assets/bb-chars.webp?v=2'; const swImg = new Image(); swImg.src = 'assets/bb-swing.webp?v=1'; fxImg.src = 'assets/bb-fx.webp?v=1';
  const pics = {};
  function pic(k) { if (pics[k]) return pics[k]; const a = META.ch[k]; if (!a || loaded < 2) return ''; const c = document.createElement('canvas'); c.width = a[2]; c.height = a[3]; c.getContext('2d').drawImage(chImg, a[0], a[1], a[2], a[3], 0, 0, a[2], a[3]); return pics[k] = c.toDataURL(); }
  const data = () => api.data('baseball');

  /* ---------- 가로 고정 ---------- */
  let G = {};
  function layout() {
    const r = el.getBoundingClientRect(); sw = r.width; sh = r.height; if (!sw || !sh) return;
    rot = sh > sw * 1.05; iw = rot ? sh : sw; ih = rot ? sw : sh;
    root.style.width = iw + 'px'; root.style.height = ih + 'px';
    root.style.transformOrigin = '0 0'; root.style.transform = rot ? `translateX(${sw}px) rotate(90deg)` : 'none';
    root.style.setProperty('--u', (ih / 100) + 'px');
    sc = ih / GH; GW = iw / sc;
    const nw = Math.round(iw * dpr), nh = Math.round(ih * dpr); if (cv.width !== nw || cv.height !== nh) { cv.width = nw; cv.height = nh; }
    // 공격(타자 뒤에서): 존은 가운데 조금 오른쪽, 인우는 왼쪽 앞
    const zx = GW * .57;
    G.A = { zx, z: { x0: zx - 33, x1: zx + 33, y0: 222, y1: 298 }, pit: { x: zx + GW * .03, y: 206 }, rel: { x: zx + GW * .03 + 6, y: 176 }, bat: { x: GW * .31, y: 372 } };
    // 수비(투수 뒤에서): 홈은 가운데, 투수는 왼쪽 앞
    const hx = GW * .52;
    G.D = { hx, z: { x0: hx - 27, x1: hx + 27, y0: 184, y1: 244 }, plate: { x: hx, y: 266 }, bat: { x: hx + 50, y: 272 }, cat: { x: hx - 4, y: 262 }, pit: { x: GW * .2, y: 392 }, rel: { x: GW * .3, y: 160 } };
    paintBg();
  }
  function tryLandscape() {
    if (!rot || !matchMedia('(pointer:coarse)').matches) return;
    const de = document.documentElement;
    try { (de.requestFullscreen ? de.requestFullscreen({ navigationUI: 'hide' }) : Promise.reject()).then(() => screen.orientation && screen.orientation.lock ? screen.orientation.lock('landscape') : null).catch(() => {}); } catch (e) {}
  }

  /* ---------- 경기장 그림 두 장 (미리 그려 두기) ---------- */
  let bgA = null, bgD = null;
  function crowd(c, x0, x1, y0, rows, step, r, seed) {
    let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const cols = ['#ff6b6b', '#ffd23f', '#5ee07a', '#5ab0ff', '#ff9ad5', '#ffffff', '#ffa94d', '#c084fc', '#7dd3fc'];
    for (let row = 0; row < rows; row++) for (let x = x0; x < x1; x += step) { c.fillStyle = cols[Math.floor(rnd() * cols.length)]; c.globalAlpha = .7 + rnd() * .3; c.beginPath(); c.arc(x + (row % 2) * step / 2, y0 + row * step * 1.1, r, 0, 7); c.fill(); }
    c.globalAlpha = 1;
  }
  function lights(c, x, y, s) {
    c.fillStyle = '#5a6788'; c.fillRect(x - 1.5 * s, y, 3 * s, 70 * s);
    c.fillStyle = '#eef3ff'; c.fillRect(x - 20 * s, y - 14 * s, 40 * s, 16 * s);
    const g = c.createRadialGradient(x, y - 6 * s, 2, x, y - 6 * s, 70 * s); g.addColorStop(0, 'rgba(255,250,215,.75)'); g.addColorStop(1, 'rgba(255,250,215,0)'); c.fillStyle = g; c.fillRect(x - 70 * s, y - 76 * s, 140 * s, 140 * s);
  }
  function sky(c) {
    const g = c.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, '#0b1a4a'); g.addColorStop(.6, '#2b4fa8'); g.addColorStop(1, '#6f8fe0'); c.fillStyle = g; c.fillRect(0, 0, GW, 170);
    let s = 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 40; i++) c.fillRect(rnd() * GW, rnd() * 70, 1.2, 1.2);
  }
  let bgKey = '';
  function paintBg() {
    if (!iw) return;
    const key = cv.width + 'x' + cv.height + ':' + (loaded === 2 ? 1 : 0); if (key === bgKey && bgA) return; bgKey = key;
    const k = sc * dpr, A = G.A, D = G.D;
    // 공격: 외야 쪽을 바라봄
    bgA = bgA || document.createElement('canvas'); bgA.width = cv.width; bgA.height = cv.height;
    let c = bgA.getContext('2d'); c.scale(k, k); sky(c);
    c.fillStyle = '#1e2f66'; c.beginPath(); c.moveTo(0, 168); c.lineTo(0, 92); c.quadraticCurveTo(GW / 2, 60, GW, 92); c.lineTo(GW, 168); c.fill();
    crowd(c, 0, GW, 98, 8, 7, 2.6, 7);
    c.fillStyle = 'rgba(10,20,50,.35)'; for (let y = 110; y < 165; y += 16) c.fillRect(0, y, GW, 1.5);
    // 전광판
    const bx = GW * .5 - 70; c.fillStyle = '#0d1b3d'; c.fillRect(bx, 58, 140, 46); c.strokeStyle = '#8fb4ff'; c.lineWidth = 2; c.strokeRect(bx, 58, 140, 46);
    c.font = '20px "Black Han Sans", Jua, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ffd23f'; c.fillText('4번타자 인우', GW * .5, 84); c.font = '10px Jua, sans-serif'; c.fillStyle = '#8fdcff'; c.fillText('최씨네 구장', GW * .5, 98);
    c.fillStyle = '#0d1b3d'; c.fillRect(GW * .16, 70, 70, 30); c.fillRect(GW * .78, 70, 70, 30);
    lights(c, GW * .08, 40, 1); lights(c, GW * .92, 40, 1); lights(c, GW * .32, 30, .7); lights(c, GW * .7, 30, .7);
    // 담장과 잔디
    c.fillStyle = '#1b4f8f'; c.fillRect(0, 166, GW, 14); c.fillStyle = '#ffd23f'; c.fillRect(0, 166, GW, 2);
    let g = c.createLinearGradient(0, 180, 0, GH); g.addColorStop(0, '#3a9a52'); g.addColorStop(1, '#2a8040'); c.fillStyle = g; c.fillRect(0, 180, GW, GH - 180);
    c.save(); c.globalAlpha = .07; c.fillStyle = '#fff'; for (let i = -8; i < 9; i += 2) { c.beginPath(); c.moveTo(A.zx + i * 140, GH); c.lineTo(A.zx + i * 46, 180); c.lineTo(A.zx + (i + 1) * 46, 180); c.lineTo(A.zx + (i + 1) * 140, GH); c.fill(); } c.restore();
    // 내야 흙과 마운드
    c.fillStyle = '#c98b52'; c.beginPath(); c.moveTo(A.zx - 300, GH); c.quadraticCurveTo(A.zx, 150, A.zx + 300, GH); c.fill();
    c.fillStyle = '#3a9a52'; c.beginPath(); c.moveTo(A.zx, 322); c.lineTo(A.zx + 120, 240); c.lineTo(A.zx, 196); c.lineTo(A.zx - 120, 240); c.closePath(); c.fill();
    c.fillStyle = '#c98b52'; c.beginPath(); c.ellipse(A.pit.x, A.pit.y + 2, 26, 7, 0, 0, 7); c.fill();
    c.fillStyle = '#fff'; [[A.zx + 120, 240], [A.zx, 196], [A.zx - 120, 240]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y - 3); c.lineTo(x + 6, y); c.lineTo(x, y + 3); c.lineTo(x - 6, y); c.fill(); });
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(A.zx, 360); c.lineTo(A.zx + 330, 186); c.moveTo(A.zx, 360); c.lineTo(A.zx - 330, 186); c.stroke();
    // 타석 선과 홈플레이트
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2.5; c.strokeRect(A.zx - 150, 318, 110, 60); c.strokeRect(A.zx + 40, 318, 110, 60);
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(A.zx - 30, 346); c.lineTo(A.zx + 30, 346); c.lineTo(A.zx + 26, 356); c.lineTo(A.zx, 364); c.lineTo(A.zx - 26, 356); c.closePath(); c.fill();
    // 수비: 홈 쪽을 바라봄
    bgD = bgD || document.createElement('canvas'); bgD.width = cv.width; bgD.height = cv.height;
    c = bgD.getContext('2d'); c.scale(k, k); sky(c);
    c.fillStyle = '#1e2f66'; c.fillRect(0, 60, GW, 150);
    crowd(c, 0, GW, 70, 13, 7.4, 2.8, 19);
    c.fillStyle = 'rgba(10,20,50,.3)'; for (let y = 84; y < 200; y += 18) c.fillRect(0, y, GW, 1.5);
    lights(c, GW * .1, 30, .9); lights(c, GW * .9, 30, .9);
    // 백스톱 벽과 그물
    c.fillStyle = '#16346e'; c.fillRect(0, 196, GW, 34); c.fillStyle = '#ffd23f'; c.fillRect(0, 196, GW, 2);
    c.fillStyle = '#fff'; c.font = '13px "Black Han Sans", Jua, sans-serif'; c.textAlign = 'center';
    for (let x = 60; x < GW; x += 180) { c.fillStyle = ['#e8433b', '#2fa8e0', '#f2a91a'][(x / 180 | 0) % 3]; c.fillRect(x - 55, 202, 110, 22); c.fillStyle = '#fff'; c.fillText(['인우 화이팅!', '최씨네 구장', '홈런 기대해요'][(x / 180 | 0) % 3], x, 218); }
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; for (let x = 0; x < GW; x += 8) { c.beginPath(); c.moveTo(x, 60); c.lineTo(x + 30, 196); c.stroke(); }
    g = c.createLinearGradient(0, 230, 0, GH); g.addColorStop(0, '#3a9a52'); g.addColorStop(1, '#2b8443'); c.fillStyle = g; c.fillRect(0, 230, GW, GH - 230);
    c.fillStyle = '#c98b52'; c.beginPath(); c.ellipse(D.hx, 272, 150, 34, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(D.hx - 40, 272); c.lineTo(D.hx + 40, 272); c.lineTo(D.hx + 150, GH); c.lineTo(D.hx - 150, GH); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.6; c.strokeRect(D.hx - 64, 258, 40, 20); c.strokeRect(D.hx + 24, 258, 40, 20);
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(D.hx - 12, 266); c.lineTo(D.hx + 12, 266); c.lineTo(D.hx + 10, 270); c.lineTo(D.hx, 273); c.lineTo(D.hx - 10, 270); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; c.beginPath(); c.moveTo(D.hx - 14, 272); c.lineTo(0, 300); c.moveTo(D.hx + 14, 272); c.lineTo(GW, 300); c.stroke();
    c.fillStyle = '#c98b52'; c.beginPath(); c.ellipse(GW * .2, GH + 10, 140, 40, 0, 0, 7); c.fill();
  }

  /* ---------- 상태 ---------- */
  let scene = 'title', state = 'idle', mode = 'league', L = 1, C = cfg(1), t = 0, last = 0, raf = 0;
  let M = null; // 경기 정보
  let ph = 'idle', phT = 0, waitNext = 0, pitch = null, swing = null, fly = null, fx = [], badge = null, shake = 0;
  let aim = { x: 0, y: 0 }, joy = { id: null, dx: 0, dy: 0 }, pick = 'fast', lastPick = '';
  const team = () => TEAMS[(M ? M.team : L) - 1];
  const half = () => M.half; // 'atk' 공격(인우 타격), 'def' 수비(인우 팀 투구)

  /* ---------- 타이틀·로비 ---------- */
  K('ttl').addEventListener('click', () => { sfx.tone([523, 784], .06, 'triangle', .08); tryLandscape(); K('ttl').hidden = true; lobby(); });
  function prof() {
    const d = data(), xp = d.xp || 0, lv = 1 + Math.floor(xp / 3000);
    return { lv, frac: (xp % 3000) / 3000, coin: Math.floor(xp / 10), hr: d.hr || 0, wins: d.wins || 0, unl: Math.min(10, Math.max(1, d.lvl || 1)), best: d.best || 0 };
  }
  function lobby() {
    scene = 'lobby'; state = 'idle'; K('hud').hidden = true; K('menu').hidden = true;
    const p = prof(); let pl = {}; try { pl = (typeof api.player === 'function' ? api.player() : api.player) || {}; } catch (e) {}
    K('lob').innerHTML = `<div class="top"><div class="prof panel"><div class="av" style="background-image:url(${loaded === 2 ? pic('k_lobby') : ''});background-size:220%;background-position:50% 12%"></div><div><b>Lv.${p.lv} ${pl.name ? pl.name : '인우'}</b><div class="xp"><i style="width:${Math.round(p.frac * 100)}%"></i></div></div></div>
        <div class="cur panel">${ICON.coin}${p.coin.toLocaleString('ko-KR')}</div><div class="cur panel">${ICON.hr}홈런 ${p.hr}</div><div class="cur panel">${ICON.cup.replace('viewBox','width="20" viewBox')}승리 ${p.wins}</div><span class="sp"></span><button class="home panel" data-a="quit" aria-label="게임장으로">${ICON.home}</button></div>
      ${loaded === 2 ? `<img class="hero" src="${pic('k_lobby')}" alt="">` : ''}
      <div class="modes"><button class="mode lg" data-m="league">${ICON.cup}리그모드<small>10개 팀과 차례로 경기</small></button>
        <button class="mode fr" data-m="friendly">${ICON.hand}친선경기<small>1회 짧은 경기</small></button>
        <button class="mode tr" data-m="practice">${ICON.dumb}타격 훈련<small>공 20개 마음껏 치기</small></button></div>`;
    K('lob').hidden = false;
  }
  K('lob').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; sfx.tone([880], .03, 'square', .04);
    if (b.dataset.a === 'quit') return api.exit();
    const m = b.dataset.m; if (!m) return;
    if (m === 'league') return leaguePick();
    if (m === 'friendly') { const p = prof(); return startMatch('friendly', 1 + Math.floor(Math.random() * p.unl)); }
    if (m === 'practice') return startMatch('practice', Math.max(1, prof().unl));
  });
  function leaguePick() {
    const p = prof(), st = data().st || [];
    showCard(`<h3>리그모드<small>상대 팀을 골라요. 이기면 다음 팀이 열려요</small></h3>
      <div class="lv">${TEAMS.map((tm, i) => `<button data-l="${i + 1}" ${i + 1 > p.unl ? 'disabled' : ''} class="${i + 1 === p.unl ? 'on' : ''}"><b>${i + 1}</b>${tm.s}<small>${'★'.repeat(st[i] || 0)}</small></button>`).join('')}</div>
      <div class="acts two"><button class="go" data-l="${p.unl}">${TEAMS[p.unl - 1].n}와 경기!</button><button class="ghost" data-a="lobby">로비로</button></div>`);
  }
  function showCard(html) { K('card').innerHTML = html; K('menu').hidden = false; }
  K('card').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; sfx.tone([880], .03, 'square', .04);
    if (b.dataset.l) return startMatch('league', +b.dataset.l);
    const a = b.dataset.a;
    if (a === 'lobby') { K('menu').hidden = true; lobby(); }
    else if (a === 'retry') startMatch(mode, L);
    else if (a === 'next') startMatch('league', L + 1);
    else if (a === 'resume') { K('menu').hidden = true; state = 'play'; last = 0; }
    else if (a === 'quit') api.exit();
  });

  /* ---------- 경기 시작 ---------- */
  function startMatch(m, l) {
    if (api.round && !api.round('경기')) return; 
    mode = m; L = l; C = cfg(L);
    M = { team: L, inn: 1, maxInn: m === 'friendly' ? 1 : C.inn, half: 'atk', my: 0, op: 0, outs: 0, balls: 0, strikes: 0, bases: [0, 0, 0], score: 0, hits: 0, homers: 0, ks: 0, pitches: 0 };
    scene = 'game'; state = 'play'; t = 0; last = 0; fx = []; fly = null; pitch = null; swing = null; badge = null;
    K('lob').hidden = true; K('menu').hidden = true; K('hud').hidden = false;
    tryLandscape(); setHalf('atk');
    say(m === 'practice' ? '타격 훈련!' : 'PLAY BALL!', '#ffd23f');
    msg(m === 'practice' ? '공 20개! 홈런을 노려 봐요' : `${team().n}와 ${M.maxInn}회 경기`);
    sfx.tone([523, 659, 784], .09, 'triangle', .1);
  }
  function setHalf(h) {
    M.half = h; M.outs = 0; M.balls = 0; M.strikes = 0; M.bases = [0, 0, 0];
    K('atk').hidden = h !== 'atk'; K('def').hidden = h !== 'def'; K('tip').hidden = !C.help;
    aim = h === 'atk' ? { x: G.A.zx, y: (G.A.z.y0 + G.A.z.y1) / 2 } : { x: G.D.hx, y: (G.D.z.y0 + G.D.z.y1) / 2 };
    pickPitch(pick); hud(); pitch = null; fly = null; swing = null;
    setPhase(h === 'atk' ? 'wait' : 'ready', 2);
  }
  function setPhase(p, w = 0) { ph = p; phT = t; waitNext = w; }
  const dots = (n, max) => Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
  function hud() {
    K('inn').textContent = mode === 'practice' ? `${Math.min(20, M.pitches)}/20` : `${M.inn}회 ${M.half === 'atk' ? '▲' : '▼'}`;
    K('my').textContent = M.my; K('op').textContent = M.op; K('tn').textContent = team().s;
    K('cb').innerHTML = dots(M.balls, 3); K('cs').innerHTML = dots(M.strikes, 2); K('co').innerHTML = dots(M.outs, 2);
    const b = (x, y, on) => `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" transform="rotate(45 ${x} ${y})" fill="${on ? '#ffd23f' : 'rgba(255,255,255,.25)'}"/>`;
    K('dia').innerHTML = b(31, 20, M.bases[0]) + b(20, 9, M.bases[1]) + b(9, 20, M.bases[2]) + '<rect x="16" y="27" width="8" height="8" transform="rotate(45 20 31)" fill="#fff"/>';
  }
  function say(txt, col, big) { badge = { txt, col, t0: t, big }; }
  function msg(txt) { const e = K('msg'); e.textContent = txt; e.classList.add('on'); clearTimeout(msg.t); msg.t = setTimeout(() => e.classList.remove('on'), 1500); }
  function pause() {
    if (scene !== 'game' || state !== 'play') return; state = 'pause';
    showCard(`<h3>잠깐 멈춤<small>${mode === 'practice' ? '타격 훈련' : `${M.inn}회 · 인우팀 ${M.my} : ${M.op} ${team().n}`}</small></h3><div class="acts"><button class="go" data-a="resume">계속하기</button><button class="ghost" data-a="lobby">로비로</button></div>`);
  }
  q('[data-a=pause]').addEventListener('click', pause);
  const onVis = () => { if (document.hidden) pause(); };
  document.addEventListener('visibilitychange', onVis);

  /* ---------- 조작: 조이스틱·조준·버튼 ---------- */
  const toLocal = e => { const r = el.getBoundingClientRect(), X = e.clientX - r.left, Y = e.clientY - r.top; const p = rot ? { x: Y, y: sw - X } : { x: X, y: Y }; return { x: p.x / sc, y: p.y / sc }; };
  const J = K('joy');
  function joyMove(e) {
    const r = J.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = e.clientX - cx, dy = e.clientY - cy; if (rot) [dx, dy] = [dy, -dx];
    const R = (rot ? r.height : r.width) / 2, m = Math.hypot(dx, dy); if (m > R) { dx *= R / m; dy *= R / m; }
    joy.dx = dx / R; joy.dy = dy / R; K('knob').style.transform = `translate(${joy.dx * 60}%,${joy.dy * 60}%)`;
  }
  J.addEventListener('pointerdown', e => { e.preventDefault(); joy.id = e.pointerId; J.setPointerCapture(e.pointerId); joyMove(e); });
  J.addEventListener('pointermove', e => { if (e.pointerId === joy.id) joyMove(e); });
  const joyEnd = e => { if (e.pointerId !== joy.id) return; joy.id = null; joy.dx = joy.dy = 0; K('knob').style.transform = ''; };
  J.addEventListener('pointerup', joyEnd); J.addEventListener('pointercancel', joyEnd);
  let drag = null;
  cv.addEventListener('pointerdown', e => {
    if (scene !== 'game' || state !== 'play') return; e.preventDefault();
    const p = toLocal(e);
    if (M.half === 'def') { drag = e.pointerId; cv.setPointerCapture(e.pointerId); setAim(p.x, p.y - 20); }
    else { const z = G.A.z; if (p.x > z.x0 - 60 && p.x < z.x1 + 60 && p.y > z.y0 - 60 && p.y < z.y1 + 50) setAim(p.x, p.y); else doSwing('swing'); }
  });
  cv.addEventListener('pointermove', e => { if (e.pointerId === drag) { const p = toLocal(e); setAim(p.x, p.y - 20); } });
  cv.addEventListener('pointerup', e => { if (e.pointerId === drag) drag = null; });
  function setAim(x, y) {
    const z = M.half === 'atk' ? G.A.z : G.D.z, m = M.half === 'atk' ? 16 : 26;
    aim.x = Math.max(z.x0 - m, Math.min(z.x1 + m, x)); aim.y = Math.max(z.y0 - m, Math.min(z.y1 + m, y));
  }
  q('[data-k=atk]').addEventListener('pointerdown', e => { const b = e.target.closest('[data-s]'); if (!b) return; e.preventDefault(); doSwing(b.dataset.s); });
  function pickPitch(k) { pick = k; K('pl').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.p === k)); }
  K('pl').addEventListener('pointerdown', e => { const b = e.target.closest('[data-p]'); if (!b) return; e.preventDefault(); pickPitch(b.dataset.p); sfx.tone([660], .03, 'square', .04); });
  q('[data-a=throw]').addEventListener('pointerdown', e => { e.preventDefault(); throwPitch(); });
  const keys = {};
  const key = e => {
    if (scene !== 'game') return;
    if (e.type === 'keyup') { keys[e.key] = false; return; }
    keys[e.key] = true;
    if (state !== 'play') return;
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) M.half === 'atk' ? doSwing('swing') : throwPitch(); }
    else if (e.key === 'k' && !e.repeat) doSwing('power'); else if (e.key === 'b' && !e.repeat) doSwing('bunt');
    else if (/^[1-5]$/.test(e.key)) pickPitch(PKEYS[+e.key - 1]);
    else if (e.key === 'Escape' || e.key === 'p') pause();
    if (e.key.startsWith('Arrow')) e.preventDefault();
  };
  window.addEventListener('keydown', key); window.addEventListener('keyup', key);

  /* ---------- 공격: 상대 투수가 던짐 ---------- */
  function newPitch() {
    const kind = C.kinds[Math.floor(Math.random() * C.kinds.length)], P = PITCH[kind], z = G.A.z;
    const isBall = Math.random() < C.ball;
    let tx = z.x0 + 8 + Math.random() * (z.x1 - z.x0 - 16), ty = z.y0 + 8 + Math.random() * (z.y1 - z.y0 - 16);
    if (isBall) { const r = Math.random(); if (r < .3) tx = z.x0 - 18 - Math.random() * 14; else if (r < .6) tx = z.x1 + 18 + Math.random() * 14; else if (r < .8) ty = z.y0 - 18 - Math.random() * 10; else ty = z.y1 + 18 + Math.random() * 8; }
    pitch = { who: 'opp', kind, P, isBall, tx, ty, T: C.T * P.sp * (.95 + Math.random() * .1), rel: 0, done: false, swung: false };
  }
  function ballA(p) {
    const r = G.A.rel, P = pitch.P, e = Math.pow(p, 1.7);
    const dropT = P.late ? Math.pow(p, 4) : p * p;
    const x = r.x + (pitch.tx - r.x) * e + (P.side || 0) * (dropT - e) * .6;
    const y = r.y + (pitch.ty - r.y) * e + P.drop * (dropT - e) * .8 - Math.sin(Math.PI * p) * 10;
    return { x, y, r: 1.6 + 7.5 * e };
  }
  function doSwing(type) {
    if (scene !== 'game' || state !== 'play' || M.half !== 'atk' || (swing && t - swing.t0 < .5)) return;
    swing = { t0: t, type };
    sfx.noise(.12, type === 'bunt' ? .05 : .13, type === 'power' ? 1200 : 1800);
    if (ph !== 'pitch' || !pitch || pitch.swung || pitch.done) return;
    pitch.swung = true; pitch.type = type;
    const hitT = t + (type === 'bunt' ? .03 : .08), diff = hitT - (pitch.rel + pitch.T);
    const w = C.win * (type === 'power' ? .7 : type === 'bunt' ? 1.6 : 1), ad = Math.abs(diff);
    const reach = C.aim * (type === 'power' ? .75 : type === 'bunt' ? 1.4 : 1), dist = Math.hypot(aim.x - pitch.tx, aim.y - pitch.ty);
    if (ad > w * 1.5 || dist > reach * 1.25) return; // 헛스윙
    pitch.contact = { diff, ad, w, aq: 1 - Math.min(1, dist / reach) };
  }
  function resolveA() {
    const { diff, ad, w, aq } = pitch.contact, tq = 1 - Math.min(1, ad / w), qual = tq * .6 + aq * .4, type = pitch.type;
    pitch.done = true; shake = t; sfx.noise(.08, .35, 3200); sfx.tone([1568], .03, 'square', .05);
    const b = { x: pitch.tx, y: pitch.ty };
    fx.push({ k: 'burst', x: b.x, y: b.y, s: type === 'power' ? .8 : .6, life: .35, t0: t }); fx.push({ k: type === 'power' ? 'arc_o' : 'arc_b', x: b.x - 20, y: b.y + 8, s: .7, life: .25, t0: t });
    if (type === 'bunt') {
      if (ad > w) return foul(diff);
      return startFly({ res: 'bunt', safe: qual > .75 && Math.random() < .35, from: b, to: { x: b.x - 60 + Math.random() * 120, y: 300 }, h: 10, dur: .9 });
    }
    if (ad > w || qual < .12) return foul(diff);
    const luck = Math.random(), pw = type === 'power';
    let n = 0;
    if (qual > (pw ? .62 : .8)) n = luck < (pw ? .85 : .55) + L * .01 ? 4 : 3;
    else if (qual > .58) n = luck < .45 ? 2 : luck < .55 ? 3 : luck < .92 ? 1 : 0;
    else if (qual > .3) n = luck < .55 - C.glove * .5 ? 1 : 0;
    else n = luck < .18 ? 1 : 0;
    if (pitch.isBall && n > 1) n = 1;
    if (pw && n > 0 && n < 4 && Math.random() < .3) n++;
    const side = Math.max(-1, Math.min(1, diff / (w * 1.2)));
    const dx = -side * GW * .32;
    if (n === 0) { const hi = Math.random() < .55; return startFly({ res: 'out', how: hi ? '뜬공' : '땅볼', from: b, to: { x: b.x + dx * .6, y: hi ? 190 : 230 }, h: hi ? 130 : 0, dur: hi ? 1.5 : .9 }); }
    startFly({ res: 'hit', n, from: b, to: { x: b.x + dx, y: n === 4 ? 90 : n === 3 ? 172 : n === 2 ? 180 : 200 }, h: n === 4 ? 170 : n === 1 ? 50 : 110, dur: n === 4 ? 2 : 1.4 });
  }
  function foul(diff) {
    if (M.strikes < 2) M.strikes++;
    const b = { x: pitch.tx, y: pitch.ty };
    startFly({ res: 'foul', from: b, to: { x: b.x + (diff < 0 ? -1 : 1) * GW * .55, y: 150 }, h: 60, dur: .9 });
  }
  function startFly(f) { f.t0 = t; fly = f; setPhase('fly'); }
  function flyPos(f, k) {
    const e = 1 - Math.pow(1 - k, 1.5);
    let x = f.from.x + (f.to.x - f.from.x) * e, y = f.from.y + (f.to.y - f.from.y) * e - Math.sin(Math.PI * Math.min(1, k)) * f.h;
    if (!f.h) y -= Math.abs(Math.sin(k * 10)) * 8 * (1 - k);
    return { x, y, r: Math.max(1.6, 7 * (1 - e * .8)) };
  }

  /* ---------- 수비: 인우팀 투수가 던짐 ---------- */
  function throwPitch() {
    if (scene !== 'game' || state !== 'play' || M.half !== 'def' || ph !== 'ready') return;
    const P = PITCH[pick], z = G.D.z, scat = 5 + (pick === 'fast' ? 0 : 2);
    const tx = aim.x + (Math.random() - .5) * 2 * scat, ty = aim.y + (Math.random() - .5) * 2 * scat;
    const inZone = tx > z.x0 - 2 && tx < z.x1 + 2 && ty > z.y0 - 2 && ty < z.y1 + 2;
    pitch = { who: 'me', kind: pick, P, tx, ty, inZone, T: .95 * P.sp, rel: 0, done: false };
    // 상대 타자의 판단: 스트라이크면 잘 휘두르고, 볼이면 가끔 속아요
    const ai = C.ai, cx = (z.x0 + z.x1) / 2, cy = (z.y0 + z.y1) / 2;
    const edge = Math.min(1, Math.hypot((tx - cx) / ((z.x1 - z.x0) / 2), (ty - cy) / ((z.y1 - z.y0) / 2)));
    const change = lastPick && lastPick !== pick ? .88 : 1; lastPick = pick;
    pitch.aiSwing = Math.random() < (inZone ? ai.swingS : ai.chase * (P.hit < .85 ? 1.6 : 1));
    pitch.aiHit = pitch.aiSwing && Math.random() < ai.contact * P.hit * change * (inZone ? 1 - edge * .35 : .45);
    sfx.noise(.15, .06, 700);
    setPhase('windup');
  }
  function ballD(p) {
    const r = G.D.rel, P = pitch.P, e = Math.pow(p, .75);
    const dropT = P.late ? Math.pow(p, 4) : p * p;
    const x = r.x + (pitch.tx - r.x) * e + (P.side || 0) * (dropT - p) * .5;
    const y = r.y + (pitch.ty - r.y) * e + P.drop * (dropT - p) * .6 - Math.sin(Math.PI * p) * 18;
    return { x, y, r: 9 - 5.5 * e };
  }
  function resolveD() {
    pitch.done = true;
    if (pitch.aiSwing && pitch.aiHit) {
      shake = t; sfx.noise(.08, .3, 3000);
      const ai = C.ai, r = Math.random();
      let n = 0; if (r < ai.power) n = 4; else if (r < ai.power + .05) n = 3; else if (r < ai.power + .16) n = 2; else if (r < ai.power + .42) n = 1;
      const foulR = Math.random() < .22;
      const b = { x: pitch.tx, y: pitch.ty };
      fx.push({ k: 'burst', x: b.x, y: b.y, s: .4, life: .3, t0: t });
      if (foulR) { if (M.strikes < 2) M.strikes++; return startFly({ res: 'foul', from: b, to: { x: b.x + (Math.random() < .5 ? -1 : 1) * GW * .5, y: 60 }, h: 40, dur: .9 }); }
      if (n === 0) { const hi = Math.random() < .5; return startFly({ res: 'out', how: hi ? '뜬공' : '땅볼', from: b, to: { x: b.x + (Math.random() - .5) * 200, y: hi ? 220 : 330 }, h: hi ? 140 : 0, dur: hi ? 1.4 : .8 }); }
      return startFly({ res: 'hit', n, from: b, to: { x: b.x + (Math.random() - .5) * 300, y: n === 4 ? -40 : 380 }, h: n === 4 ? 200 : 120, dur: n === 4 ? 1.6 : 1.1 });
    }
    sfx.noise(.06, .25, 500);
    if (!pitch.inZone && !pitch.aiSwing) {
      M.balls++;
      if (M.balls >= 4) { M.balls = 0; M.strikes = 0; walk(); say('볼넷', '#5ab0ff'); hud(); return after(); }
      say('BALL!', '#5ab0ff'); hud(); return next(1);
    }
    M.strikes++;
    if (M.strikes >= 3) { M.strikes = 0; M.balls = 0; M.ks++; M.score += 100; hud(); return out(pitch.aiSwing ? '헛스윙 삼진!' : '루킹 삼진!', true); }
    say('STRIKE!', '#ffd23f'); hud(); next(1);
  }

  /* ---------- 공통 결과 ---------- */
  function runs(n) { if (M.half === 'atk') { M.my += n; M.score += n * 200; } else M.op += n; }
  function advance(n) {
    let s = 0; const B = M.bases;
    for (let b = 2; b >= 0; b--) if (B[b]) { B[b] = 0; const to = b + n; if (to >= 3) s++; else B[to] = 1; }
    if (n >= 4) s++; else B[n - 1] = 1;
    if (s) runs(s); return s;
  }
  function walk() { const B = M.bases; let s = 0; if (B[0]) { if (B[1]) { if (B[2]) s++; B[2] = 1; } B[1] = 1; } B[0] = 1; if (s) runs(s); return s; }
  function endFly() {
    const f = fly; fly = null;
    if (f.res === 'foul') { say('파울', '#ffe27a'); hud(); return next(1); }
    if (f.res === 'bunt') {
      M.strikes = 0; M.balls = 0;
      if (f.safe) { advance(1); say('SAFE!', '#43e06b'); hud(); return after(); }
      const B = M.bases; let s = 0; if (B[2]) { s++; B[2] = 0; } if (B[1]) { B[2] = 1; B[1] = 0; } if (B[0]) { B[1] = 1; B[0] = 0; } if (s) runs(s);
      return out('번트 아웃');
    }
    if (f.res === 'out') { M.strikes = 0; M.balls = 0; return out(`${f.how} 아웃`, M.half === 'def'); }
    const n = f.n; M.strikes = 0; M.balls = 0;
    if (M.half === 'atk') { M.hits++; M.score += PTS[n]; if (n === 4) M.homers++; }
    const s = advance(n);
    if (n === 4) { if (M.half === 'atk') homerShow(); else { say('HOME RUN', '#ff5a4e'); msg('앗, 홈런을 맞았어요!'); } }
    else say(n === 1 ? 'HIT!' : n === 2 ? '2루타!' : '3루타!', M.half === 'atk' ? '#5ab0ff' : '#ff8a7a');
    if (s && n !== 4) msg(M.half === 'atk' ? `${s}점 들어왔어요!` : `${s}점 줬어요`);
    sfx.tone(M.half === 'atk' ? [659, 880] : [440, 349], .07, 'triangle', .1);
    hud(); after();
  }
  function out(how, good) {
    M.outs++; sfx.tone(good ? [784, 988] : [392, 330], .08, 'triangle', .08);
    say(how.includes('삼진') ? how : 'OUT!', M.half === 'atk' ? '#ff5a4e' : '#43e06b'); if (!how.includes('삼진')) msg(how);
    hud();
    if (mode === 'practice') M.outs = 0;
    if (M.outs >= 3) return setPhase('change', 1.6);
    after();
  }
  function after() {
    // 마지막 회 말에 상대가 앞서면 바로 끝 (끝내기)
    if (mode !== 'practice' && M.half === 'def' && M.inn >= M.maxInn && M.op > M.my) return setPhase('over', 1.6);
    next(1.5);
  }
  function next(w) {
    pitch = null;
    if (mode === 'practice' && M.pitches >= 20) return setPhase('over', 1.2);
    setPhase(M.half === 'atk' ? 'wait' : 'ready', w);
  }
  function changeSides() {
    if (M.half === 'atk') {
      if (M.inn >= M.maxInn && M.my < M.op) return finish(); // 마지막 회: 이미 졌으면 끝
      say('공수 교대', '#fff'); msg('이번엔 인우팀이 수비! 상대 타자를 잡아요'); setHalf('def');
    } else {
      if (M.inn >= M.maxInn) return finish();
      M.inn++; say(`${M.inn}회 시작`, '#fff'); msg('인우팀 공격!'); setHalf('atk');
    }
  }
  function homerShow() {
    say('HOME RUN!', '#ffd23f', 1); sfx.tone([523, 659, 784, 1046, 1318], .09, 'triangle', .13); sfx.noise(1.2, .08, 600);
    for (let i = 0; i < 6; i++) setTimeout(() => { if (scene === 'game') { fx.push({ k: ['fw_r', 'fw_p', 'fw_b'][i % 3], x: 80 + Math.random() * (GW - 160), y: 50 + Math.random() * 70, s: .8 + Math.random() * .5, life: 1.1, t0: t }); sfx.noise(.25, .1, 2400); } }, i * 260);
  }
  function finish() {
    state = 'over'; ph = 'idle';
    const d = data(), win = M.my > M.op, prac = mode === 'practice';
    let stars = 0;
    if (!prac && win) stars = M.my - M.op >= 5 ? 3 : M.my - M.op >= 3 ? 2 : 1;
    if (win) M.score += 1000;
    const st = (d.st || []).slice(); let lvl = Math.max(1, d.lvl || 1);
    if (mode === 'league') { st[L - 1] = Math.max(st[L - 1] || 0, stars); if (win && L >= lvl && L < 10) lvl = L + 1; }
    const patch = { lvl, st, hr: (d.hr || 0) + M.homers, xp: (d.xp || 0) + M.score, wins: (d.wins || 0) + (win && !prac ? 1 : 0) };
    if (M.score > 0) api.result('baseball', M.score, patch); else api.save('baseball', patch);
    sfx.tone(win || prac ? [523, 659, 784, 1046] : [392, 330, 262], .12, 'triangle', .1);
    K('hud').hidden = true;
    const head = prac ? '훈련 끝!' : win ? (mode === 'league' && L >= 10 ? '리그 우승!' : '이겼어요!') : M.my === M.op ? '비겼어요' : '아깝게 졌어요';
    const line = prac ? `안타 ${M.hits}개 · 홈런 ${M.homers}개` : `인우팀 ${M.my} : ${M.op} ${team().n} · 안타 ${M.hits} · 삼진 ${M.ks}`;
    showCard(`<div style="height:calc(var(--u)*24);display:flex;justify-content:center">${loaded === 2 ? `<img src="${pic(win || prac ? 'b15' : 'b05')}" alt="" style="height:100%">` : ''}</div>
      <h3>${head}<small>${line}<br>점수 ${M.score.toLocaleString('ko-KR')}</small></h3>${prac ? '' : `<div class="stars">${[1, 2, 3].map(i => starSvg(i <= stars)).join('')}</div>`}
      <div class="acts two">${mode === 'league' && win && L < 10 ? `<button class="go" data-a="next">${TEAMS[L].n}와 경기</button>` : `<button class="go" data-a="retry">다시 하기</button>`}<button class="ghost" data-a="lobby">로비로</button></div>`);
  }

  /* ---------- 진행 ---------- */
  function update(dt) {
    t += dt;
    if (M.half === 'atk') {
      if (joy.dx || joy.dy) setAim(aim.x + joy.dx * dt * 160, aim.y + joy.dy * dt * 160);
      if (keys.ArrowLeft || keys.ArrowRight || keys.ArrowUp || keys.ArrowDown) setAim(aim.x + ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * dt * 150, aim.y + ((keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0)) * dt * 150);
      if (ph === 'wait' && t - phT > waitNext) { newPitch(); setPhase('windup'); }
      else if (ph === 'windup' && t - phT > .86) { pitch.rel = t; M.pitches++; setPhase('pitch'); sfx.noise(.18, .08, 900); msg(pitch.P.n); hud(); }
      else if (ph === 'pitch') {
        // 도움: 1~3단계는 조준이 공 쪽으로 살짝 따라가요
        if (C.help && !pitch.swung) { aim.x += (pitch.tx - aim.x) * Math.min(1, dt * 1.6); aim.y += (pitch.ty - aim.y) * Math.min(1, dt * 1.6); }
        if (pitch.contact && t >= pitch.rel + pitch.T + pitch.contact.diff - .005) resolveA();
        else if ((t - pitch.rel) / pitch.T >= 1.1 && !pitch.done) {
          pitch.done = true; sfx.noise(.06, .25, 500);
          if (pitch.isBall && !pitch.swung) {
            M.balls++;
            if (M.balls >= 4) { M.balls = 0; M.strikes = 0; walk(); say('볼넷', '#43e06b'); hud(); after(); }
            else { say('BALL!', '#5ab0ff'); hud(); next(1); }
          } else {
            M.strikes++;
            if (M.strikes >= 3) { M.strikes = 0; M.balls = 0; hud(); out(pitch.swung ? '헛스윙 삼진' : '삼진'); }
            else { say('STRIKE!', '#ffd23f'); hud(); next(1); }
          }
        }
      }
    } else {
      if (keys.ArrowLeft || keys.ArrowRight || keys.ArrowUp || keys.ArrowDown) setAim(aim.x + ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * dt * 120, aim.y + ((keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0)) * dt * 120);
      if (ph === 'windup' && t - phT > .7) { pitch.rel = t; setPhase('pitch'); sfx.noise(.2, .1, 900); }
      else if (ph === 'pitch') {
        const p = (t - pitch.rel) / pitch.T;
        if (pitch.aiSwing && !pitch.swT && p > .82) pitch.swT = t;
        if (p >= (pitch.aiSwing && pitch.aiHit ? 1 : 1.08) && !pitch.done) resolveD();
      }
    }
    if (ph === 'fly' && fly && t - fly.t0 > fly.dur) endFly();
    else if (ph === 'change' && t - phT > waitNext) changeSides();
    else if (ph === 'over' && t - phT > waitNext) finish();
    fx = fx.filter(f => t - f.t0 < f.life);
  }

  /* ---------- 그리기 ---------- */
  function spr(c, key, x, y, H, a = 1, flip = false) {
    const m = META.ch[key]; if (!m || loaded < 2) return;
    const base = key[0] === 'p' ? 220 : key[0] === 'b' ? 180 : m[3], s = H / base, w = m[2] * s, h = m[3] * s;
    c.globalAlpha = a;
    if (flip) { c.save(); c.translate(x, 0); c.scale(-1, 1); c.drawImage(chImg, m[0], m[1], m[2], m[3], -m[4] * s, y - m[5] * s, w, h); c.restore(); }
    else c.drawImage(chImg, m[0], m[1], m[2], m[3], x - m[4] * s, y - m[5] * s, w, h);
    c.globalAlpha = 1;
  }
  function fxd(c, k, x, y, s, a = 1, r = 0) {
    const m = META.fx[k]; if (!m || loaded < 2) return;
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.max(0, a); c.translate(x, y); if (r) c.rotate(r);
    c.drawImage(fxImg, m[0], m[1], m[2], m[3], -m[2] * s / 2, -m[3] * s / 2, m[2] * s, m[3] * s); c.restore();
  }
  function ballDraw(c, x, y, r) {
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    if (r > 3) { c.strokeStyle = '#e8433b'; c.lineWidth = Math.max(.8, r * .14); c.beginPath(); c.arc(x - r * .55, y, r * .62, -.9, .9); c.arc(x + r * .55, y, r * .62, Math.PI - .9, Math.PI + .9); c.stroke(); }
  }
  function reticle(c, x, y, r, col) {
    c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(x - r - 5, y); c.lineTo(x - r + 5, y); c.moveTo(x + r - 5, y); c.lineTo(x + r + 5, y); c.moveTo(x, y - r - 5); c.lineTo(x, y - r + 5); c.moveTo(x, y + r - 5); c.lineTo(x, y + r + 5); c.stroke();
    c.fillStyle = col; c.beginPath(); c.arc(x, y, 2.2, 0, 7); c.fill();
  }
  function zoneBox(c, z) {
    c.fillStyle = 'rgba(140,180,255,.1)'; c.strokeStyle = 'rgba(200,225,255,.8)'; c.lineWidth = 1.5; c.fillRect(z.x0, z.y0, z.x1 - z.x0, z.y1 - z.y0); c.strokeRect(z.x0, z.y0, z.x1 - z.x0, z.y1 - z.y0);
    c.strokeStyle = 'rgba(200,225,255,.3)'; c.beginPath();
    for (let i = 1; i < 3; i++) { const x = z.x0 + (z.x1 - z.x0) * i / 3, y = z.y0 + (z.y1 - z.y0) * i / 3; c.moveTo(x, z.y0); c.lineTo(x, z.y1); c.moveTo(z.x0, y); c.lineTo(z.x1, y); } c.stroke();
    const L_ = 7; c.strokeStyle = '#cfe2ff'; c.lineWidth = 2.5; c.beginPath();
    [[z.x0, z.y0, 1, 1], [z.x1, z.y0, -1, 1], [z.x0, z.y1, 1, -1], [z.x1, z.y1, -1, -1]].forEach(([x, y, sx, sy]) => { c.moveTo(x, y + sy * L_); c.lineTo(x, y); c.lineTo(x + sx * L_, y); }); c.stroke();
  }
  /* 인우 뒷모습: 몸은 그대로, 방망이는 손잡이를 축으로 돌려요 */
  /* 인우 뒷모습: 12프레임 스윙 (한 칸 400px, 발 위치가 모두 같음) */
  function batterBackFrame() {
    if (swing) {
      const a = t - swing.t0;
      if (swing.type === 'bunt') { if (a < .7) return a < .06 ? 3 : 5; }
      else if (a < .55) return Math.min(12, 3 + Math.floor(a / .028));
    }
    if (ph === 'windup' || ph === 'pitch') return 2;
    return Math.floor(t * 1.4) % 2 ? 1 : 2;
  }
  function drawBatterBack(c) {
    const A = G.A, D = 318, bx = A.bat.x, by = A.bat.y, f = batterBackFrame() - 1;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(bx + 10, by - 8, 92, 16, 0, 0, 7); c.fill();
    if (swImg.complete && swImg.naturalWidth) c.drawImage(swImg, (f % 6) * 400, Math.floor(f / 6) * 400, 400, 400, bx - D * .5, by - D * .985, D, D);
    const a = swing ? t - swing.t0 : 9;
    if (swing && swing.type !== 'bunt' && a > .07 && a < .22) fxd(c, swing.type === 'power' ? 'arc_o' : 'arc_b', A.zx - 30, A.z.y0 + 40, .95, 1 - (a - .07) / .15, -.15);
  }
  function pitcherFrameA() {
    if (ph === 'windup') return 1 + Math.min(10, Math.floor((t - phT) / .86 * 11));
    if (ph === 'pitch' && pitch) return Math.min(15, 12 + Math.floor((t - pitch.rel) / .09));
    return 1 + (Math.floor(t * 1.6) % 2);
  }
  function drawAtk(c) {
    const A = G.A;
    spr(c, 'p' + String(pitcherFrameA()).padStart(2, '0'), A.pit.x, A.pit.y, 52);
    zoneBox(c, A.z);
    if (ph === 'pitch' && pitch && !pitch.done) {
      const p = Math.min(1.1, (t - pitch.rel) / pitch.T), b = ballA(p), b0 = ballA(Math.max(0, p - .05));
      if (C.help && p < 1) { c.strokeStyle = `rgba(255,226,122,${.35 + p * .5})`; c.lineWidth = 2; c.beginPath(); c.arc(pitch.tx, pitch.ty, 6 + (1 - p) * 34, 0, 7); c.stroke(); }
      fxd(c, pitch.P.fx, b.x - (b.x - b0.x) * 2.2, b.y - (b.y - b0.y) * 2.2, .1 + b.r * .03, .9, Math.atan2(b.y - b0.y, b.x - b0.x));
      ballDraw(c, b.x, b.y, b.r);
    }
    reticle(c, aim.x, aim.y, C.aim * .55, pitch && pitch.contact ? '#ffd23f' : '#9fd0ff');
    if (fly) { const k = Math.min(1, (t - fly.t0) / fly.dur), b = flyPos(fly, k); ballDraw(c, b.x, b.y, b.r); if (fly.res === 'hit' && k < .6) fxd(c, fly.n === 4 ? 'hit_y' : 'sparks', b.x, b.y, .25, .8 - k); }
    drawBatterBack(c);
  }
  function drawDef(c) {
    const D = G.D;
    // 포수와 상대 타자
    spr(c, 'k_catcher', D.cat.x, D.cat.y, 54);
    let bf = [1, 2, 3, 2][Math.floor(t * 2.2) % 4];
    if (ph === 'windup' || ph === 'ready') bf = 4;
    if (pitch && pitch.swT) { const a = t - pitch.swT, seq = [10, 11, 12, 13, 14, 15], i = Math.floor(a / .05); bf = i < seq.length ? seq[i] : a < .9 ? 15 : 1; }
    spr(c, 'b' + String(bf).padStart(2, '0'), D.bat.x, D.bat.y, 112);
    zoneBox(c, D.z);
    if (ph === 'ready' || ph === 'windup') reticle(c, aim.x, aim.y, 11, '#ffd23f');
    if (ph === 'pitch' && pitch && !pitch.done) {
      const p = Math.min(1.08, (t - pitch.rel) / pitch.T), b = ballD(p), b0 = ballD(Math.max(0, p - .05));
      fxd(c, pitch.P.fx, b.x - (b.x - b0.x) * 1.8, b.y - (b.y - b0.y) * 1.8, .08 + b.r * .035, .9, Math.atan2(b.y - b0.y, b.x - b0.x));
      ballDraw(c, b.x, b.y, b.r);
    }
    if (fly) { const k = Math.min(1, (t - fly.t0) / fly.dur), e = 1 - Math.pow(1 - k, 1.4), b = { x: fly.from.x + (fly.to.x - fly.from.x) * e, y: fly.from.y + (fly.to.y - fly.from.y) * e - Math.sin(Math.PI * k) * fly.h }; ballDraw(c, b.x, b.y, 3 + e * 6); }
    // 투수 뒷모습: 던질 때 몸을 앞으로
    const m = META.ch.k_pit, H = 300, s = H / m[3];
    let lean = 0, dy = 0, dx = 0;
    if (ph === 'windup') { const k = (t - phT) / .7; lean = -Math.sin(k * Math.PI) * .08; dy = -Math.sin(k * Math.PI) * 10; }
    if (ph === 'pitch' && pitch) { const a = t - pitch.rel; const k = Math.min(1, a / .18); lean = k * .16 * (1 - Math.max(0, a - .4) / .5); dx = k * 26 * (1 - Math.max(0, a - .4)); dy = k * 18 * (1 - Math.max(0, a - .4)); }
    c.save(); c.translate(D.pit.x + dx, D.pit.y + dy); c.rotate(lean);
    c.drawImage(chImg, m[0], m[1], m[2], m[3], -m[4] * s, -m[5] * s, m[2] * s, m[3] * s); c.restore();
    if (ph === 'pitch' && pitch && t - pitch.rel < .2) fxd(c, 'arc_b', D.pit.x + 70, 170, .9, 1 - (t - pitch.rel) / .2, .5);
  }
  function draw() {
    const c = ctx, k = sc * dpr;
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (scene !== 'game') { c.fillStyle = '#0d1b3d'; c.fillRect(0, 0, cv.width, cv.height); return; }
    let sx = 0; if (shake && t - shake < .18) sx = Math.sin((t - shake) * 80) * 3 * (1 - (t - shake) / .18);
    c.fillStyle = '#0d1b3d'; c.fillRect(0, 0, cv.width, cv.height);
    const bg = M.half === 'atk' ? bgA : bgD; if (bg && bg.width) c.drawImage(bg, 0, 0, bg.width, bg.height, sx * k, 0, cv.width, cv.height);
    c.setTransform(k, 0, 0, k, sx * k, 0);
    if (M.half === 'atk') drawAtk(c); else drawDef(c);
    fx.forEach(f => { const a = (t - f.t0) / f.life; fxd(c, f.k, f.x, f.y, f.s * (.7 + a * .5), 1 - a * a); });
    if (badge && t - badge.t0 < 1.3) {
      const a = t - badge.t0, pop = a < .15 ? .6 + a / .15 * .5 : a < .25 ? 1.1 - (a - .15) : 1, fade = a > 1 ? 1 - (a - 1) / .3 : 1;
      c.save(); c.globalAlpha = Math.max(0, fade); c.translate(GW / 2, 140); c.scale(pop, pop); c.rotate(-.06);
      if (badge.big) fxd(c, 'homerun', 0, 0, 1.25, 1);
      else {
        c.font = `${badge.txt.length > 6 ? 44 : 56}px "Black Han Sans", Jua, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
        c.lineWidth = 12; c.strokeStyle = '#0b1d55'; c.strokeText(badge.txt, 0, 0);
        const g = c.createLinearGradient(0, -24, 0, 24); g.addColorStop(0, '#fff'); g.addColorStop(.45, badge.col); g.addColorStop(1, badge.col); c.fillStyle = g; c.fillText(badge.txt, 0, 0);
      }
      c.restore();
    }
  }
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(.05, (ts - last) / 1000) : 0; last = ts;
    if (scene === 'game' && state === 'play') update(dt);
    if (iw) draw();
  }

  const ro = new ResizeObserver(layout); ro.observe(el); layout();
  raf = requestAnimationFrame(frame);
  return { pause, destroy() { [bgA, bgD, cv].forEach(x => { if (x) { x.width = 0; x.height = 0; } }); clearTimeout(msg.t); cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('keydown', key); window.removeEventListener('keyup', key); document.removeEventListener('visibilitychange', onVis); try { if (document.fullscreenElement) document.exitFullscreen(); if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {} } };
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.baseball = { mount };
})();

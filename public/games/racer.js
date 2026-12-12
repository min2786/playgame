/* 최씨네 게임장 · 꼬마 레이서 V2 (레퍼런스 에셋 UI) */
(() => {
'use strict';
const AV="2";
const A=n=>"games/assets/racer/"+n+".webp?v="+AV;
const CSS=[
".kr{position:absolute;inset:0;display:flex;flex-direction:column;overflow:hidden;background:#3d8be0;color:#fff;font-family:Jua,sans-serif;user-select:none;-webkit-user-select:none}",
".kr [hidden]{display:none!important}.kr img{-webkit-user-drag:none;user-select:none;pointer-events:none}",
".kr-txt{color:#fff;-webkit-text-stroke:3px rgba(30,40,90,.55);paint-order:stroke fill;text-shadow:0 2px 0 rgba(20,30,80,.35)}",
/* 플레이 HUD */
".kr-hud{position:absolute;left:0;right:0;top:0;z-index:2;display:flex;align-items:center;gap:8px;padding:8px 10px;pointer-events:none}",
".kr-hud>*{pointer-events:auto}.kr-ibtn{width:46px;height:46px;border:0;padding:0;background:none;cursor:pointer;flex:none;touch-action:manipulation}.kr-ibtn img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 3px 3px rgba(0,0,0,.25))}.kr-ibtn:active{transform:scale(.92)}",
".kr-prog{position:relative;flex:1;height:22px;border-radius:99px;background:rgba(18,40,110,.55);border:3px solid #fff;box-shadow:0 3px 0 rgba(20,40,100,.35)}.kr-prog i{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:99px;background:linear-gradient(180deg,#ffe56b,#ffb21f)}",
".kr-prog img{position:absolute;top:50%;width:44px;transform:translate(-50%,-56%);filter:drop-shadow(0 2px 2px rgba(0,0,0,.3))}.kr-prog .fl{right:-14px;left:auto;width:34px;transform:translate(0,-60%)}",
".kr-chip{display:flex;align-items:center;gap:3px;height:38px;padding:0 10px 0 4px;border-radius:99px;background:rgba(18,40,110,.55);border:3px solid #fff;font-size:20px;box-shadow:0 3px 0 rgba(20,40,100,.35);flex:none}.kr-chip img{height:30px}.kr-hearts{display:flex;gap:1px;flex:none}.kr-hearts img{width:30px;filter:drop-shadow(0 2px 2px rgba(0,0,0,.25))}.kr-hearts img.off{filter:grayscale(1) brightness(1.4);opacity:.45}",
".kr-canvas-wrap{position:relative;flex:1;min-height:0;overflow:hidden;background:#8edbff}.kr canvas{width:100%;height:100%;display:block;touch-action:none}",
".kr-controls{display:grid;grid-template-columns:1fr 1.25fr 1fr;align-items:center;gap:8px;padding:6px 12px max(8px,env(safe-area-inset-bottom));background:linear-gradient(180deg,#2c6fd0,#1d4ea8);border-top:3px solid #fff}",
".kr-ctl{height:66px;border:0;background:none;padding:0;cursor:pointer;touch-action:manipulation;display:grid;place-items:center;font:inherit;color:#fff}.kr-ctl img{height:60px;width:auto;object-fit:contain;filter:drop-shadow(0 4px 2px rgba(0,0,0,.25))}.kr-ctl:active{transform:scale(.93)}",
".kr-ctl.boost{position:relative;height:60px;border-radius:99px;background:url("+A("pill_gold")+") center/100% 100% no-repeat;display:flex;gap:6px;justify-content:center;font-size:20px}.kr-ctl.boost img{height:44px}.kr-ctl.boost b{font-weight:400}.kr-ctl.boost[data-n='0']{filter:grayscale(.85);opacity:.7}",
".kr-count{position:absolute;inset:0;z-index:3;display:grid;place-items:center;pointer-events:none}.kr-count div{display:flex;align-items:center;gap:10px}.kr-count img{height:min(34vh,190px)}.kr-count b{font-weight:400;font-size:min(22vh,120px);color:#ffe14f;-webkit-text-stroke:8px #1d4fa8;paint-order:stroke fill;text-shadow:0 8px 0 #123a85;animation:krPop .5s ease-out}",
"@keyframes krPop{from{transform:scale(1.8);opacity:0}to{transform:scale(1);opacity:1}}",
/* 메인 메뉴 */
".kr-menu{position:absolute;inset:0;z-index:5;container-type:size;background:#7cc8f5 url("+A("bg")+") center/cover no-repeat;overflow:hidden}",
".kr-logo{position:absolute;left:2.4cqw;top:3cqh;display:flex;align-items:center;gap:.6cqw}.kr-logo>img{height:15cqh;filter:drop-shadow(0 .6cqh .6cqh rgba(0,0,0,.25));transform:rotate(-8deg)}",
".kr-logo h1{margin:0;line-height:.95;font-weight:400;font-size:9.6cqh;color:#ffd84a;background:linear-gradient(180deg,#fff27a 10%,#ffc21a 60%,#ff9a1a);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;-webkit-text-stroke:0;filter:drop-shadow(0 0 0 #1d4fa8) drop-shadow(.35cqh .35cqh 0 #1d4fa8) drop-shadow(-.35cqh -.35cqh 0 #1d4fa8) drop-shadow(.35cqh -.35cqh 0 #1d4fa8) drop-shadow(-.35cqh .35cqh 0 #1d4fa8) drop-shadow(0 .8cqh 0 #143a86)}",
".kr-logo small{display:inline-block;margin-top:.8cqh;padding:.4cqh 1.4cqh;border-radius:99px;background:linear-gradient(180deg,#45a6ff,#1d63d8);border:.4cqh solid #fff;font-size:3.1cqh;letter-spacing:.3cqh;box-shadow:0 .5cqh 0 #143a86}",
".kr-chips{position:absolute;right:2.4cqw;top:3cqh;display:flex;gap:1cqw}.kr-mchip{display:flex;align-items:center;gap:.6cqw;height:7.6cqh;padding:0 1.6cqh 0 .6cqh;border-radius:99px;border:.45cqh solid #fff;background:rgba(20,52,140,.62);font:inherit;color:#fff;font-size:3.6cqh;box-shadow:0 .55cqh 0 rgba(15,35,95,.5);cursor:pointer}.kr-mchip img{height:6cqh}.kr-mchip:active{transform:translateY(.3cqh)}",
".kr-hero{position:absolute;left:21cqw;right:31cqw;bottom:27cqh;height:58cqh}.kr-hero img{position:absolute;bottom:0;filter:drop-shadow(0 1.4cqh 1cqh rgba(20,40,80,.35))}",
".kr-hero .kart{left:50%;width:min(40cqw,92cqh);transform:translateX(-46%);bottom:-2cqh;animation:krBob 1.6s ease-in-out infinite}.kr-hero .drv{left:2%;height:56cqh;animation:krBob 1.9s ease-in-out infinite .3s}.kr-hero .m1{right:-3%;height:22cqh;bottom:3cqh;animation:krBob 2.2s ease-in-out infinite .6s}.kr-hero .m2{left:-26%;height:19cqh;bottom:-4cqh;animation:krBob 2s ease-in-out infinite 1s}",
"@keyframes krBob{0%,100%{translate:0 0}50%{translate:0 -1.2cqh}}",
".kr-side{position:absolute;right:2.4cqw;top:15cqh;width:27cqw;display:flex;flex-direction:column;gap:1.8cqh}",
".kr-pill{position:relative;height:13.6cqh;border:0;padding:0 2cqw 0 1.4cqw;background:center/100% 100% no-repeat;font:inherit;color:#fff;font-size:5cqh;display:flex;align-items:center;gap:1cqw;cursor:pointer;-webkit-text-stroke:.55cqh rgba(25,35,90,.45);paint-order:stroke fill;text-shadow:0 .4cqh 0 rgba(20,30,80,.3);touch-action:manipulation;transition:transform .12s}",
".kr-pill:hover{transform:scale(1.03)}.kr-pill:active{transform:scale(.97) translateY(.4cqh)}.kr-pill .ic{width:10cqh;height:10cqh;flex:none;display:grid;place-items:center}.kr-pill .ic img{max-width:100%;max-height:100%;object-fit:contain;filter:drop-shadow(0 .4cqh .3cqh rgba(0,0,0,.25))}.kr-pill .ic.face{border-radius:50%;overflow:hidden;background:rgba(255,255,255,.35);border:.4cqh solid #fff}.kr-pill .ic.face img{width:130%;max-width:none;max-height:none;object-fit:cover;object-position:50% 0;margin-top:22%}",
".kr-pill span{flex:1;text-align:center;white-space:nowrap}.kr-pill.gold{background-image:url("+A("pill_gold")+");height:17cqh;font-size:6.2cqh}.kr-pill.gold .ic{width:12.6cqh;height:12.6cqh}.kr-pill.blue{background-image:url("+A("pill_blue")+")}.kr-pill.purple{background-image:url("+A("pill_purple")+")}.kr-pill.pink{background-image:url("+A("pill_pink")+")}",
".kr-pill.gold::after{content:'';position:absolute;inset:8% 4%;border-radius:99px;box-shadow:0 0 3cqh 1cqh rgba(255,235,120,.6);animation:krGlow 1.4s ease-in-out infinite;pointer-events:none}@keyframes krGlow{0%,100%{opacity:.25}50%{opacity:.9}}",
".kr-courses{position:absolute;left:2.4cqw;right:31cqw;bottom:2.6cqh;height:22cqh;display:flex;align-items:center;gap:1cqw}",
".kr-arrow{width:9cqh;height:9cqh;flex:none;border:0;padding:0;background:none;cursor:pointer}.kr-arrow img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 .5cqh .4cqh rgba(0,0,0,.25))}.kr-arrow:active{transform:scale(.9)}",
".kr-cards{flex:1;display:flex;gap:1cqw;height:100%;min-width:0}.kr-card{position:relative;flex:1;min-width:0;border:.5cqh solid #fff;border-radius:2.6cqh;padding:0;overflow:hidden;cursor:pointer;font:inherit;color:#fff;box-shadow:0 .7cqh 0 rgba(20,40,100,.4);transition:transform .15s}",
".kr-card .em{position:absolute;left:0;right:0;top:6%;font-family:system-ui,sans-serif;font-size:8.4cqh;line-height:1;filter:drop-shadow(0 .5cqh .3cqh rgba(0,0,0,.2))}.kr-card .nm{position:absolute;left:0;right:0;bottom:0;padding:.8cqh .4cqw;background:linear-gradient(180deg,transparent,rgba(16,36,100,.75));font-size:3.3cqh;white-space:nowrap;-webkit-text-stroke:.35cqh rgba(20,30,80,.4);paint-order:stroke fill}",
".kr-card.on{border-color:#ffd84a;transform:translateY(-1.2cqh) scale(1.04);box-shadow:0 0 0 .5cqh #ff9d1a,0 1.2cqh 2cqh rgba(255,170,30,.45)}.kr-card.on::after{content:'✓';position:absolute;top:.6cqh;right:.6cqh;width:4.6cqh;height:4.6cqh;border-radius:50%;background:#3fc35a;border:.35cqh solid #fff;font-family:system-ui;font-size:2.8cqh;display:grid;place-items:center}",
/* 세로 화면 */
"@container (max-aspect-ratio:1/1){",
".kr-logo{left:50%;top:2.2cqh;transform:translateX(-50%);gap:1.6cqw;width:max-content;white-space:nowrap}.kr-logo>img{height:11cqw}.kr-logo h1{font-size:10.4cqw;filter:drop-shadow(.35cqw .35cqw 0 #1d4fa8) drop-shadow(-.35cqw -.35cqw 0 #1d4fa8) drop-shadow(.35cqw -.35cqw 0 #1d4fa8) drop-shadow(-.35cqw .35cqw 0 #1d4fa8) drop-shadow(0 .8cqw 0 #143a86)}.kr-logo small{font-size:3.2cqw;padding:.3cqw 1.6cqw;border-width:.45cqw}",
".kr-chips{right:auto;left:50%;top:calc(2.2cqh + 21cqw);transform:translateX(-50%);gap:2cqw}.kr-mchip{height:9cqw;font-size:4.2cqw;border-width:.6cqw;padding:0 2.2cqw 0 .8cqw}.kr-mchip img{height:7cqw}",
".kr-hero{left:6cqw;right:6cqw;top:calc(4cqh + 31cqw);bottom:auto;height:min(36cqh,74cqw)}.kr-hero .kart{width:62cqw;bottom:-1cqh}.kr-hero .drv{height:78%;left:0}.kr-hero .m1{height:26%;right:0}.kr-hero .m2{display:none}",
".kr-side{left:5cqw;right:5cqw;width:auto;top:auto;bottom:calc(19cqh + 4cqw);display:grid;grid-template-columns:1fr 1fr;gap:2.4cqw}.kr-pill{height:15cqw;font-size:5.2cqw;padding:0 3cqw 0 2cqw;-webkit-text-stroke:.6cqw rgba(25,35,90,.45)}.kr-pill .ic{width:10cqw;height:10cqw}.kr-pill.gold{height:15cqw;font-size:5.2cqw}.kr-pill.gold .ic{width:11cqw;height:11cqw}",
".kr-courses{left:2cqw;right:2cqw;bottom:2cqh;height:min(14cqh,27cqw)}.kr-card{border-radius:3.4cqw;border-width:.8cqw}.kr-card.on::after{width:6cqw;height:6cqw;font-size:3.6cqw;border-width:.5cqw;top:1cqw;right:1cqw}.kr-card.on{transform:translateY(-1cqh) scale(1.03)}.kr-arrow{width:10cqw;height:10cqw}.kr-card .em{font-size:min(7.5cqh,11cqw)}.kr-card .nm{font-size:min(2.6cqh,3.4cqw);white-space:normal;word-break:keep-all;line-height:1.1;padding:.6cqh .3cqw}}",
/* 선택 시트 / 패널 */
".kr-sheet{position:absolute;inset:0;z-index:7;display:grid;place-items:center;padding:12px;background:rgba(13,30,90,.45);backdrop-filter:blur(4px)}",
".kr-box{position:relative;width:min(720px,100%);max-height:100%;overflow:auto;border:4px solid #fff;border-radius:28px;padding:16px 16px 18px;background:linear-gradient(180deg,#5fb2ff,#2f74df);box-shadow:0 10px 0 #1a4aa4,0 18px 40px rgba(10,25,70,.4);text-align:center}.kr-box.pink{background:linear-gradient(180deg,#ff8fc9,#e9549e);box-shadow:0 10px 0 #b23578,0 18px 40px rgba(70,10,40,.35)}.kr-box.purple{background:linear-gradient(180deg,#b98cff,#7a46e0);box-shadow:0 10px 0 #5328a8,0 18px 40px rgba(40,10,70,.35)}",
".kr-box h3{margin:0 0 10px;font-weight:400;font-size:28px;color:#fff;-webkit-text-stroke:4px rgba(20,30,90,.4);paint-order:stroke fill}.kr-box .x{position:absolute;right:8px;top:8px;width:40px;height:40px}",
".kr-opts{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}.kr-opt{position:relative;border:4px solid rgba(255,255,255,.75);border-radius:20px;background:linear-gradient(180deg,#fff,#e6f0ff);padding:8px 6px 6px;cursor:pointer;font:inherit;color:#3550a0;font-size:17px;display:flex;flex-direction:column;align-items:center;gap:4px}.kr-opt img{height:96px;max-width:100%;object-fit:contain}.kr-opt.on{border-color:#ffd84a;box-shadow:0 0 0 4px #ff9d1a}.kr-opt.on::after{content:'✓';position:absolute;top:4px;right:6px;width:26px;height:26px;border-radius:50%;background:#3fc35a;color:#fff;border:3px solid #fff;font-family:system-ui;font-size:15px;display:grid;place-items:center}.kr-opt small{font-size:12px;color:#7a88b0}",
".kr-recs{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.kr-rec{border-radius:18px;background:rgba(255,255,255,.95);color:#3550a0;padding:10px;display:flex;flex-direction:column;align-items:center;gap:2px}.kr-rec img{height:56px}.kr-rec b{font-weight:400;font-size:26px;color:#e8871a}.kr-rec small{font-size:13px;color:#7a88b0}",
".kr-overlay{position:absolute;inset:0;z-index:6;display:grid;place-items:center;padding:12px;background:rgba(13,28,82,.42);backdrop-filter:blur(4px);overflow:auto}",
".kr-panel{width:min(480px,100%);max-height:100%;overflow:auto;text-align:center;padding:16px 18px 18px;border:4px solid #fff;border-radius:28px;background:linear-gradient(180deg,#5fb2ff,#2f74df);box-shadow:0 10px 0 #1a4aa4,0 18px 40px rgba(10,25,70,.4)}",
".kr-panel .art{height:min(150px,24vh);display:block;margin:0 auto 4px;filter:drop-shadow(0 6px 4px rgba(0,0,0,.25))}.kr-panel h2{margin:0;font-weight:400;font-size:clamp(28px,6vw,38px);color:#ffe14f;-webkit-text-stroke:5px #1d4fa8;paint-order:stroke fill;text-shadow:0 4px 0 #143a86}.kr-panel p{margin:6px 0 10px;font-size:16px;color:#fff}",
".kr-stars{display:flex;justify-content:center;gap:8px;margin:4px 0}.kr-stars span{display:flex;align-items:center;gap:4px;padding:4px 12px 4px 6px;border-radius:99px;background:rgba(255,255,255,.95);color:#3550a0;font-size:19px}.kr-stars img{height:28px}",
".kr-result-score{display:inline-block;padding:6px 22px;margin:6px;border-radius:99px;background:#fff6d1;color:#d07a12;font-size:30px;border:3px solid #ffd84a;box-shadow:0 4px 0 #e0a23a}",
".kr-acts{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.kr-acts.one{grid-template-columns:1fr}.kr-pb{height:62px;border:0;background:center/100% 100% no-repeat;font:inherit;color:#fff;font-size:21px;cursor:pointer;-webkit-text-stroke:4px rgba(25,35,90,.45);paint-order:stroke fill;touch-action:manipulation}.kr-pb:active{transform:scale(.96)}.kr-pb.gold{background-image:url("+A("pill_gold")+")}.kr-pb.blue{background-image:url("+A("pill_blue")+")}.kr-pb.pink{background-image:url("+A("pill_pink")+")}.kr-pb.purple{background-image:url("+A("pill_purple")+")}",
".kr-champ{display:flex;justify-content:center;gap:6px;margin:6px 0}.kr-champ i{font-style:normal;font-family:system-ui;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.3);border:3px solid rgba(255,255,255,.6);font-size:19px}.kr-champ i.ok{background:#ffd84a;border-color:#fff}.kr-champ i.now{background:#fff;border-color:#ffd84a;box-shadow:0 0 0 3px #ff9d1a}",
"@media(max-height:560px){.kr-controls{padding-top:3px;padding-bottom:4px}.kr-ctl{height:50px}.kr-ctl img{height:46px}.kr-ctl.boost{height:48px}.kr-ctl.boost img{height:34px}.kr-ibtn{width:40px;height:40px}.kr-chip{height:32px;font-size:17px}.kr-chip img{height:24px}.kr-hearts img{width:25px}.kr-panel .art{height:90px}.kr-opt img{height:70px}}",
"@media(max-width:420px){.kr-hud{gap:5px;padding:6px}.kr-ibtn{width:40px;height:40px}.kr-chip{font-size:17px;height:34px;padding-right:7px}.kr-chip img{height:24px}.kr-hearts img{width:24px}.kr-prog img{width:34px}.kr-ctl.boost{font-size:16px}.kr-opts{grid-template-columns:repeat(2,1fr)}}"
].join("\n");
const COURSES=[
 {id:"flower",name:"동화마을 서킷",emoji:"🏰",sub:"꽃길과 성을 지나요",sky:["#57bdff","#d8f4ff"],land:"#7dcf83",hill:"#8dcc77",road:"#545d78",edge:"#f5a2a9",accent:"#ffda73",card:["#ffb5d8","#6fcf7b"]},
 {id:"beach",name:"해변 코스",emoji:"🏖️",sub:"시원한 파도와 함께",sky:["#3dbdf2","#d2f8ff"],land:"#f3dc9b",hill:"#43b9a5",road:"#586d83",edge:"#ffffff",accent:"#ffe07a",card:["#7fe0ff","#ffd98a"]},
 {id:"snow",name:"빙설로드",emoji:"⛄",sub:"미끌미끌 눈길 질주",sky:["#8fc8ff","#f2f9ff"],land:"#eef7ff",hill:"#cfe4fa",road:"#5d6f92",edge:"#9fd3ff",accent:"#ffffff",card:["#c9ecff","#7fb6f0"]},
 {id:"space",name:"우주 서킷",emoji:"🪐",sub:"별 사이를 질주해요",sky:["#141b55","#5549a9"],land:"#3d3d86",hill:"#6660ba",road:"#424a75",edge:"#79cfff",accent:"#ffcf72",card:["#5b3fc4","#1b1f66"]}
];
const KARTS=[
 {name:"스타 블루",img:"kart_blue_star",color:"#348be9",dark:"#2056b0",emoji:"⭐"},
 {name:"핑크 하트",img:"kart_pink_heart",color:"#f179b4",dark:"#b94383",emoji:"💗"},
 {name:"그린 스타",img:"kart_green_star",color:"#67c75d",dark:"#328846",emoji:"⭐"},
 {name:"옐로 스타",img:"kart_yellow_star",color:"#f5c33b",dark:"#c08a1c",emoji:"⭐"},
 {name:"레드 터보",img:"kart_red_racing",color:"#f36c5e",dark:"#b83d42",emoji:"🔥"},
 {name:"퍼플 로켓",img:"kart_purple_racing",color:"#9b6cf0",dark:"#6438b8",emoji:"💜"}
];
const DRIVERS=[
 {name:"꼬마 드라이버",img:"racer_boy_blue",emoji:"👦",helmet:"🧢"},
 {name:"핑크 레이서",img:"racer_girl_pink",emoji:"👧",helmet:"🎀"},
 {name:"판다 파일럿",img:"racer_panda_hood",emoji:"🐼",helmet:"🪖"},
 {name:"여우 레이서",img:"racer_fox_hood",emoji:"🦊",helmet:"⭐"}
];
const IMGS={};
function im(n){let i=IMGS[n];if(!i){i=new Image();i.decoding="async";i.src=A(n);IMGS[n]=i;}return i;}
function ready(i){return i.complete&&i.naturalWidth>0;}
function mount(el,api){
 if(!document.getElementById("kr-css2")){const o=document.getElementById("kr-css");if(o)o.remove();const s=document.createElement("style");s.id="kr-css2";s.textContent=CSS;document.head.appendChild(s)}
 el.innerHTML='<div class="kr"><div class="kr-canvas-wrap"><canvas data-k="canvas"></canvas>'+
  '<div class="kr-hud" data-k="hud" hidden><button class="kr-ibtn" data-a="pause" aria-label="일시정지"><img src="'+A("control_pause")+'" alt=""></button><div class="kr-prog"><i data-k="meter"></i><img data-k="pkart" src="" alt=""><img class="fl" src="'+A("flag_checkered")+'" alt=""></div><span class="kr-chip kr-txt"><img src="'+A("star_gold")+'" alt=""><b data-k="stars">0</b></span><span class="kr-hearts" data-k="life"></span><span hidden data-k="dist"></span></div>'+
  '<div class="kr-count" data-k="count" hidden></div><div class="kr-overlay" data-k="overlay" hidden></div></div>'+
  '<div class="kr-controls" data-k="controls" hidden><button class="kr-ctl" data-a="left" aria-label="왼쪽"><img src="'+A("control_arrow_left")+'" alt=""></button><button class="kr-ctl boost kr-txt" data-a="boost" data-k="boostBtn" aria-label="부스터"><img src="'+A("rocket_boost")+'" alt=""><b data-k="boostN">부스터 1</b></button><button class="kr-ctl" data-a="right" aria-label="오른쪽"><img src="'+A("control_arrow_right")+'" alt=""></button></div>'+
  '<div class="kr-menu" data-k="menu" hidden></div><div class="kr-sheet" data-k="sheet" hidden></div></div>';
 const root=el.firstElementChild,q=s=>root.querySelector(s),K=k=>q('[data-k="'+k+'"]'),canvas=K("canvas"),ctx=canvas.getContext("2d",{alpha:false});
 let W=360,H=560,dpr=1,raf=0,last=0,state="menu",lane=1,entities=[],effects=[],spawn=0,distance=0,stars=0,lives=3,boost=0,boosts=1,roadOffset=0,elapsed=0,score=0,courseIndex=0,kartIndex=0,driverIndex=0,countT=0,countShown=-1,hitFlash=0,champ=null;
 const TARGET=1500;
 const saved=api.data("racer")||{};
 if(saved.sel){courseIndex=Math.min(COURSES.length-1,saved.sel.c|0);kartIndex=Math.min(KARTS.length-1,saved.sel.k|0);driverIndex=Math.min(DRIVERS.length-1,saved.sel.d|0);}
 function roundedRect(x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.arcTo(x+w,y,x+w,y+r,r);ctx.lineTo(x+w,y+h-r);ctx.arcTo(x+w,y+h,x+w-r,y+h,r);ctx.lineTo(x+r,y+h);ctx.arcTo(x,y+h,x,y+h-r,r);ctx.lineTo(x,y+r);ctx.arcTo(x,y,x+r,y,r);ctx.closePath();}
 function poly(points,fill){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
 function grad(x,y,w,h,a,b){const g=ctx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g;}
 function pic(n,x,y,w,anchorBottom){const i=im(n);if(!ready(i))return false;const h=w*i.naturalHeight/i.naturalWidth;ctx.drawImage(i,x-w/2,anchorBottom?y-h:y-h/2,w,h);return true;}
 const best=()=>(api.data("racer")||{}).best||0,course=()=>COURSES[courseIndex],kart=()=>KARTS[kartIndex],driver=()=>DRIVERS[driverIndex];
 function sfx(f,d,w,v){try{api.sfx.tone(f,d,w,v)}catch(e){}}
 function saveSel(){try{api.save("racer",{sel:{c:courseIndex,k:kartIndex,d:driverIndex}});}catch(e){}}
 function size(){const r=canvas.getBoundingClientRect();W=Math.max(280,r.width);H=Math.max(300,r.height);dpr=Math.min(1.5,window.devicePixelRatio||1);canvas.width=Math.floor(W*dpr);canvas.height=Math.floor(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw();}
 const ro=typeof ResizeObserver!=="undefined"?new ResizeObserver(size):null;if(ro)ro.observe(canvas);else window.addEventListener("resize",size);
 // 이미지 미리 불러오기 (로딩되면 정지 화면 다시 그리기)
 ["star_gold","banana_item","bomb_dark","rocket_boost","heart_pink","castle_tree_island","hot_air_balloon","cloud_puff_white","sparkle_burst_gold","energy_trail_blue","finish_gate_red_white","traffic_light"].concat(KARTS.map(k=>k.img),DRIVERS.map(d=>d.img)).forEach(n=>{const i=im(n);if(!ready(i))i.addEventListener("load",()=>{if(state!=="play"&&state!=="count")draw();},{once:true});});
 function overlay(art,title,copy,buttons){
  K("overlay").hidden=false;K("overlay").innerHTML='<section class="kr-panel">'+(art?'<img class="art" src="'+A(art)+'" alt="">':'')+'<h2>'+title+'</h2><p>'+copy+'</p>'+buttons+'</section>';
 }
 function menu(){
  state="menu";champ=null;if(raf)cancelAnimationFrame(raf);raf=0;
  K("hud").hidden=true;K("controls").hidden=true;K("overlay").hidden=true;K("count").hidden=true;K("sheet").hidden=true;
  const d=driver(),k=kart(),g=api.data("racer")||{};
  const cards=COURSES.map((c,i)=>"<button class='kr-card"+(i===courseIndex?" on":"")+"' data-a='pick-course' data-i='"+i+"' style='background:linear-gradient(160deg,"+c.card[0]+","+c.card[1]+")' aria-label='"+c.name+"'><span class='em'>"+c.emoji+"</span><span class='nm'>"+c.name+"</span></button>").join("");
  K("menu").innerHTML=
   "<div class='kr-logo'><img src='"+A("trophy_gold")+"' alt=''><div><h1>꼬마레이서</h1><small class='kr-txt'>KKOMA RACER</small></div></div>"+
   "<div class='kr-chips'><button class='kr-mchip kr-txt' data-a='records' aria-label='최고 점수'><img src='"+A("star_gold")+"' alt=''>"+Number(g.best||0).toLocaleString("ko-KR")+"</button><button class='kr-mchip kr-txt' data-a='records' aria-label='기록'><img src='"+A("crown_gold")+"' alt=''>기록</button></div>"+
   "<div class='kr-hero'><img class='m2' src='"+A("mascot_penguin")+"' alt=''><img class='drv' src='"+A(d.img)+"' alt='"+d.name+"'><img class='kart' src='"+A(k.img)+"' alt='"+k.name+"'><img class='m1' src='"+A("mascot_robot_blue")+"' alt=''></div>"+
   "<div class='kr-side'>"+
    "<button class='kr-pill gold' data-a='start'><span class='ic'><img src='"+A("flag_checkered")+"' alt=''></span><span>레이스 시작</span></button>"+
    "<button class='kr-pill blue' data-a='champ'><span class='ic'><img src='"+A("trophy_gold")+"' alt=''></span><span>챔피언십</span></button>"+
    "<button class='kr-pill purple' data-a='garage'><span class='ic'><img src='"+A(k.img)+"' alt=''></span><span>차고</span></button>"+
    "<button class='kr-pill pink' data-a='chars'><span class='ic face'><img src='"+A(d.img)+"' alt=''></span><span>캐릭터</span></button>"+
   "</div>"+
   "<div class='kr-courses'><button class='kr-arrow' data-a='course' data-d='-1' aria-label='이전 코스'><img src='"+A("control_arrow_left")+"' alt=''></button><div class='kr-cards'>"+cards+"</div><button class='kr-arrow' data-a='course' data-d='1' aria-label='다음 코스'><img src='"+A("control_arrow_right")+"' alt=''></button></div>";
  K("menu").hidden=false;draw();
 }
 function sheet(kind){
  const S=K("sheet");let h="";
  if(kind==="garage"){h="<div class='kr-box purple'><button class='kr-ibtn x' data-a='close' aria-label='닫기'><img src='"+A("control_home")+"' alt=''></button><h3>차고 · 카트 고르기</h3><div class='kr-opts'>"+KARTS.map((k,i)=>"<button class='kr-opt"+(i===kartIndex?" on":"")+"' data-a='pick-kart' data-i='"+i+"'><img src='"+A(k.img)+"' alt=''>"+k.name+"</button>").join("")+"</div></div>";}
  else if(kind==="chars"){h="<div class='kr-box pink'><button class='kr-ibtn x' data-a='close' aria-label='닫기'><img src='"+A("control_home")+"' alt=''></button><h3>캐릭터 고르기</h3><div class='kr-opts'>"+DRIVERS.map((d,i)=>"<button class='kr-opt"+(i===driverIndex?" on":"")+"' data-a='pick-driver' data-i='"+i+"'><img src='"+A(d.img)+"' alt=''>"+d.name+"</button>").join("")+"</div></div>";}
  else{const g=api.data("racer")||{};h="<div class='kr-box'><button class='kr-ibtn x' data-a='close' aria-label='닫기'><img src='"+A("control_home")+"' alt=''></button><h3>나의 기록</h3><div class='kr-recs'>"+
   "<div class='kr-rec'><img src='"+A("star_gold")+"' alt=''><b>"+Number(g.best||0).toLocaleString("ko-KR")+"</b><small>최고 점수</small></div>"+
   "<div class='kr-rec'><img src='"+A("flag_checkered")+"' alt=''><b>"+(g.completed||0)+"회</b><small>달린 레이스</small></div>"+
   "<div class='kr-rec'><img src='"+A("trophy_gold")+"' alt=''><b>"+(g.champWins||0)+"회</b><small>챔피언십 우승</small></div>"+
   "<div class='kr-rec'><img src='"+A("crown_gold")+"' alt=''><b>"+Number(g.champBest||0).toLocaleString("ko-KR")+"</b><small>챔피언십 최고 점수</small></div></div></div>";}
  S.innerHTML=h;S.hidden=false;
 }
 function hud(){
  K("dist").textContent=Math.min(TARGET,Math.floor(distance))+"m";K("stars").textContent=stars;
  const pct=Math.min(100,distance/TARGET*100);K("meter").style.width=pct+"%";K("pkart").style.left=pct+"%";
  const L=K("life");if(L.dataset.n!==String(lives)){L.dataset.n=lives;let s="";for(let i=0;i<3;i++)s+="<img src='"+A("heart_pink")+"' class='"+(i<lives?"":"off")+"' alt=''>";L.innerHTML=s;}
  const bb=K("boostBtn");if(bb.dataset.n!==String(boosts)){bb.dataset.n=boosts;K("boostN").textContent="부스터 "+boosts;}
 }
 function laneX(l,y){const topW=W*.24,botW=W*.84,topY=H*.12,p=Math.max(0,Math.min(1,(y-topY)/(H-topY)));return W*.5+(l-1)*(topW+(botW-topW)*p)/3;}
 function star(x,y,r,rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot||0);ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.46:r;const px=Math.cos(a)*rr,py=Math.sin(a)*rr;i?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.closePath();ctx.fillStyle="#ffd84a";ctx.fill();ctx.restore();}
 function cloud(x,y,s){if(pic("cloud_puff_white",x,y,90*s))return;ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle="rgba(255,255,255,.83)";ctx.beginPath();ctx.arc(-18,2,13,0,Math.PI*2);ctx.arc(-4,-5,17,0,Math.PI*2);ctx.arc(14,2,12,0,Math.PI*2);ctx.fill();ctx.restore();}
 function drawTree(x,y,s,leaf){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle="#8d5f49";ctx.fillRect(-4,0,8,25);ctx.fillStyle=leaf;ctx.beginPath();ctx.arc(0,-6,17,0,Math.PI*2);ctx.arc(-12,4,12,0,Math.PI*2);ctx.arc(12,4,12,0,Math.PI*2);ctx.fill();ctx.restore();}
 function pine(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle="#7b5a48";ctx.fillRect(-3,8,6,14);poly([[-17,12],[0,-26],[17,12]],"#3f9b8c");poly([[-13,-2],[0,-34],[13,-2]],"#4fb3a0");ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(0,-30,5,0,Math.PI*2);ctx.arc(-8,-4,4,0,Math.PI*2);ctx.arc(9,8,4,0,Math.PI*2);ctx.fill();ctx.restore();}
 function background(){
  const c=course(),sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,c.sky[0]);sky.addColorStop(.56,c.sky[1]);sky.addColorStop(.57,c.land);sky.addColorStop(1,c.hill);ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  const U=Math.min(W,H);
  if(c.id==="space"){
   for(let i=0;i<35;i++){const x=(i*79+11)%W,y=(i*53+Math.sin(i)*20+roadOffset*.08)%(H*.52);star(x,y,1.2+(i%3),i*.1)}
   ctx.fillStyle="#f5c7fa";ctx.beginPath();ctx.arc(W*.82,H*.22,U*.085,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#a3d8ff";ctx.lineWidth=7;ctx.beginPath();ctx.ellipse(W*.82,H*.22,U*.14,U*.045,-.3,0,Math.PI*2);ctx.stroke();
   pic("energy_swirl_purple",W*.16,H*.2,U*.2);
  }else{
   cloud((W*.16+roadOffset*.025)%(W+120)-60,H*.11,U/420);cloud((W*.66-roadOffset*.018+W*3)%(W+120)-60,H*.2,U/560);
   if(c.id!=="snow"){ctx.fillStyle="#ffe889";ctx.beginPath();ctx.arc(W*.86,H*.1,U*.05,0,Math.PI*2);ctx.fill();}
   poly([[0,H*.49],[W*.15,H*.32],[W*.31,H*.48],[W*.49,H*.29],[W*.71,H*.48],[W*.86,H*.34],[W,H*.47],[W,H*.64],[0,H*.64]],c.hill);
   if(c.id==="snow"){ctx.fillStyle="#fff";[[.15,.32],[.49,.29],[.86,.34]].forEach(p=>{ctx.beginPath();ctx.moveTo(W*p[0]-W*.05,H*(p[1]+.05));ctx.lineTo(W*p[0],H*p[1]);ctx.lineTo(W*p[0]+W*.05,H*(p[1]+.05));ctx.closePath();ctx.fill();});}
   if(c.id==="flower"){pic("castle_tree_island",W*.17,H*.47,U*.34,true);pic("hot_air_balloon",W*.74,H*.19+Math.sin(elapsed*.8)*6,U*.11);}
   if(c.id==="beach"){pic("hot_air_balloon",W*.22,H*.16+Math.sin(elapsed*.8)*6,U*.1);ctx.fillStyle="#2fa7d8";ctx.fillRect(0,H*.47,W,H*.1);ctx.fillStyle="rgba(255,255,255,.6)";for(let i=0;i<8;i++){const x=(i*W/7+roadOffset*.05)%(W+30)-15;ctx.fillRect(x,H*.5+(i%2)*H*.03,22,3);}}
   for(let i=0;i<6;i++){const x=((i*131+roadOffset*.08)%(W+70))-35,y=H*(.4+(i%2)*.08);if(c.id==="flower"){if(x>W*.32)drawTree(x,y,.55+(i%3)*.12,i%2?"#ff9fc5":"#65bb67");}else if(c.id==="snow")pine(x,y,.6+(i%3)*.12);else{ctx.fillStyle="#169c9b";ctx.beginPath();ctx.arc(x,y,14,0,Math.PI*2);ctx.fill();ctx.fillStyle="#8a6040";ctx.fillRect(x-2,y,4,22)}}
  }
  const groundY=H*.57;
  ctx.fillStyle=c.land;ctx.fillRect(0,groundY,W,H-groundY);
  for(let i=0;i<18;i++){const x=(i*53+roadOffset*.35)%(W+22)-11,y=groundY+((i%4)*H*.075)+12;ctx.fillStyle=c.id==="snow"?"rgba(170,205,240,.7)":i%2?"rgba(255,255,255,.4)":"rgba(255,222,126,.75)";ctx.beginPath();ctx.arc(x,y,2.1+(i%3),0,Math.PI*2);ctx.fill();}
  if(c.id==="snow"){ctx.fillStyle="rgba(255,255,255,.85)";for(let i=0;i<26;i++){const x=(i*97+Math.sin(elapsed+i)*14)%W,y=(i*61+elapsed*40+roadOffset*.05)%H;ctx.beginPath();ctx.arc(x,y,1.5+(i%3),0,Math.PI*2);ctx.fill();}}
 }
 function road(){
  const c=course(),topY=H*.12,bottomY=H+8,topW=W*.23,bottomW=W*.9;
  poly([[W/2-topW/2,topY],[W/2+topW/2,topY],[W/2+bottomW/2,bottomY],[W/2-bottomW/2,bottomY]],grad(0,topY,W,bottomY,c.road,"#262f51"));
  const edgeTop=topW*.16,edgeBottom=bottomW*.11;
  // 빨강·흰색 연석
  for(let side=-1;side<=1;side+=2){const xa=W/2+side*topW/2,xb=W/2+side*bottomW/2,ea=side*edgeTop,eb=side*edgeBottom;poly([[xa,topY],[xa-ea,topY],[xb-eb,bottomY],[xb,bottomY]],"#fff");
   const seg=10;for(let i=0;i<seg;i++){const p0=((i/seg+roadOffset/340)%1),p1=Math.min(1,p0+1/seg/2);const y0=topY+(bottomY-topY)*p0,y1=topY+(bottomY-topY)*p1;const xo0=(topW/2+(bottomW-topW)/2*p0)*side,xo1=(topW/2+(bottomW-topW)/2*p1)*side,e0=(edgeTop+(edgeBottom-edgeTop)*p0)*side,e1=(edgeTop+(edgeBottom-edgeTop)*p1)*side;poly([[W/2+xo0,y0],[W/2+xo0-e0,y0],[W/2+xo1-e1,y1],[W/2+xo1,y1]],c.id==="space"?c.edge:"#ef4f5f");}}
  const marks=9;
  for(let l=1;l<=2;l++){const xt=W/2-topW/2+topW*l/3,xb=W/2-bottomW/2+bottomW*l/3;for(let i=0;i<marks;i++){const p=((i/marks+roadOffset/170)%1),p2=Math.min(1,p+.018+p*.012),x=xt+(xb-xt)*p,y=topY+(bottomY-topY)*p,xx=xt+(xb-xt)*p2,yy=topY+(bottomY-topY)*p2;ctx.strokeStyle="rgba(255,255,255,"+(.38+p*.4)+")";ctx.lineWidth=1+p*2.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke();}}
  // 결승선 게이트
  const left=TARGET-distance;if(state!=="menu"&&left<260&&left>-20){const p=Math.max(0,Math.min(1,1-left/260)),y=topY+(H-72-topY)*p*p;const w=(topW+(bottomW-topW)*(y-topY)/(H-topY))*1.25;pic("finish_gate_red_white",W/2,y+w*.05,w,true);}
 }
 function drawKart(x,y,s,model,face,player){
  const i=im(model.img||""),dr=player?im(driver().img):null;
  if(ready(i)){
   const w=(player?150:110)*s,h=w*i.naturalHeight/i.naturalWidth;
   ctx.fillStyle="rgba(14,25,57,.28)";ctx.beginPath();ctx.ellipse(x,y+h*.36,w*.42,h*.14,0,0,Math.PI*2);ctx.fill();
   if(dr&&ready(dr)){const sw=dr.naturalWidth,sh=dr.naturalHeight*.42,dw=w*.46,dh=dw*sh/sw;ctx.drawImage(dr,0,0,sw,sh,x-dw/2,y-h*.42-dh*.62,dw,dh);}
   ctx.drawImage(i,x-w/2,y-h/2,w,h);
   return;
  }
  const kw=45*s,kh=58*s;
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  const color=model.color||"#348be9",dark=model.dark||"#2056b0";
  ctx.fillStyle="#17223c";roundedRect(-kw*.88,-kh*.05,kw*.33,kh*.58,kw*.12);ctx.fill();roundedRect(kw*.55,-kh*.05,kw*.33,kh*.58,kw*.12);ctx.fill();
  ctx.fillStyle=grad(-kw,-kh,kw*2,kh*1.4,color,dark);roundedRect(-kw*.78,-kh*.15,kw*1.56,kh*.9,kw*.42);ctx.fill();
  ctx.font=(player?25:20)*s+"px system-ui";ctx.textAlign="center";ctx.fillText(face||"😊",0,-kh*.08);
  ctx.restore();
 }
 const ITEM={star:"star_gold",banana:"banana_item",bomb:"bomb_dark",rocket:"rocket_boost",heart:"heart_pink"};
 function drawEntity(ob){
  const p=Math.max(0,Math.min(1,(ob.y-H*.12)/(H*.88))),x=laneX(ob.lane,ob.y),s=(.45+p*.95)*Math.min(1.25,Math.max(.8,W/520));
  if(ob.kind==="rival"){drawKart(x,ob.y,s*.62,KARTS[ob.k],"",false);return;}
  const bob=(ob.kind==="star"||ob.kind==="rocket"||ob.kind==="heart")?Math.sin(elapsed*5+ob.y*.05)*4*s:0;
  ctx.fillStyle="rgba(10,20,50,.2)";ctx.beginPath();ctx.ellipse(x,ob.y+14*s,15*s,5*s,0,0,Math.PI*2);ctx.fill();
  if(!pic(ITEM[ob.kind],x,ob.y+bob,(ob.kind==="star"?30:34)*s)){if(ob.kind==="star")star(x,ob.y,11*s,0);else{ctx.fillStyle="#f05a42";ctx.beginPath();ctx.arc(x,ob.y,12*s,0,Math.PI*2);ctx.fill();}}
 }
 function draw(){
  if(!ctx)return;ctx.setTransform(dpr,0,0,dpr,0,0);background();road();
  entities.slice().sort((a,b)=>a.y-b.y).forEach(drawEntity);
  const py=H-72,px=laneX(lane,py),ks=Math.min(1.12,W/410)*(H<420?.75:1);
  if((state==="play"||state==="pause")&&boost>0){ctx.save();ctx.globalAlpha=.85;ctx.translate(px,py+40*ks);ctx.rotate(Math.PI/2);pic("energy_trail_blue",0,0,150*ks);ctx.restore();ctx.globalAlpha=1;}
  drawKart(px,py,ks,kart(),driver().emoji,true);
  for(const f of effects){ctx.globalAlpha=Math.max(0,f.life/f.max);const sc=1+(1-f.life/f.max)*.8;pic(f.n,f.x,f.y-(1-f.life/f.max)*30,f.w*sc);}ctx.globalAlpha=1;
  if(hitFlash>0){ctx.fillStyle="rgba(255,70,90,"+(hitFlash*.5)+")";ctx.fillRect(0,0,W,H);}
  if(state==="menu"){ctx.fillStyle="rgba(8,21,66,.13)";ctx.fillRect(0,0,W,H);}
 }
 function start(keepChamp){
   if (api.round && !api.round('코스')) return; 
  if(!keepChamp)champ=null;
  K("menu").hidden=true;K("sheet").hidden=true;
  state="count";countT=3.2;countShown=-1;lane=1;entities=[];effects=[];spawn=.75;distance=0;stars=0;lives=3;boost=0;boosts=1;roadOffset=0;elapsed=0;score=0;hitFlash=0;last=performance.now();
  K("pkart").src=A(kart().img);K("overlay").hidden=true;K("hud").hidden=false;K("controls").hidden=false;hud();saveSel();
  if(raf)cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);
 }
 function changeLane(d){if(state==="play"){const n=Math.max(0,Math.min(2,lane+d));if(n!==lane){lane=n;sfx([520,600],.04,"sine",.03);}}}
 function useBoost(){if(state!=="play"||boosts<=0||boost>0)return;boosts--;boost=2.4;sfx([380,760,980],.16,"square",.05);hud();}
 function countdown(dt){
  countT-=dt;const n=Math.ceil(countT-.2),C=K("count");
  if(n!==countShown){countShown=n;C.hidden=false;
   if(n>0){C.innerHTML="<div><img src='"+A("traffic_light")+"' alt=''><b>"+n+"</b></div>";sfx([440],.12,"sine",.06);}
   else{C.innerHTML="<div><b>출발!</b></div>";sfx([880,1100],.2,"square",.06);}}
  if(countT<=-.4){C.hidden=true;state="play";}
 }
 function frame(now){
  raf=0;if(state!=="play"&&state!=="count")return;const dt=Math.min(.04,Math.max(0,(now-last)/1000));last=now;elapsed+=dt;
  for(let i=effects.length-1;i>=0;i--){effects[i].life-=dt;if(effects[i].life<=0)effects.splice(i,1);}
  hitFlash=Math.max(0,hitFlash-dt*2.5);
  if(state==="count"){countdown(dt);draw();raf=requestAnimationFrame(frame);return;}
  const speed=boost>0?1.6:1;boost=Math.max(0,boost-dt);distance+=dt*47*speed;roadOffset+=dt*280*speed;spawn-=dt;
  if(spawn<=0&&distance<TARGET-140){
   const r=Math.random();let kind=r<.5?"star":r<.64?"banana":r<.76?"bomb":r<.88?"rival":r<.95?"rocket":"heart";
   if(kind==="heart"&&lives>=3)kind="star";
   let l=Math.floor(Math.random()*3);if(entities.some(x=>x.lane===l&&x.y<110))l=(l+1+Math.floor(Math.random()*2))%3;
   const ob={lane:l,y:H*.12-15,kind};if(kind==="rival"){let k=Math.floor(Math.random()*KARTS.length);if(k===kartIndex)k=(k+1)%KARTS.length;ob.k=k;}
   entities.push(ob);spawn=(1.05+Math.random()*.6)*(courseIndex===3?.92:1);
  }
  const py=H-72;
  for(let i=entities.length-1;i>=0;i--){const ob=entities[i];ob.y+=dt*H*(ob.kind==="rival"?.42:.59)*speed;
   if(Math.abs(ob.y-py)<26&&ob.lane===lane){const x=laneX(lane,py);
    if(ob.kind==="star"){stars++;score+=100;sfx([720,930],.08,"triangle",.06);effects.push({n:"sparkle_burst_gold",x,y:py-30,w:70,life:.45,max:.45});}
    else if(ob.kind==="rocket"){boosts=Math.min(3,boosts+1);score+=50;sfx([600,900,1200],.12,"triangle",.06);effects.push({n:"sparkle_burst_gold",x,y:py-30,w:80,life:.5,max:.5});}
    else if(ob.kind==="heart"){lives=Math.min(3,lives+1);score+=50;sfx([660,880,990],.12,"sine",.06);effects.push({n:"sparkle_burst_gold",x,y:py-30,w:80,life:.5,max:.5});}
    else if(boost>0){score+=50;sfx([300,520],.08,"square",.05);effects.push({n:"cloud_puff_white",x,y:py-50,w:90,life:.5,max:.5});}
    else{lives--;hitFlash=1;sfx([240,170],.1,"sawtooth",.06);effects.push({n:"cloud_puff_white",x,y:py-40,w:100,life:.6,max:.6});try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}}
    entities.splice(i,1);continue;}
   if(ob.y>H+60)entities.splice(i,1);}
  hud();draw();if(lives<=0||distance>=TARGET){finish();return;}raf=requestAnimationFrame(frame);
 }
 function champDots(){return "<div class='kr-champ'>"+COURSES.map((c,i)=>"<i class='"+(i<champ.i?"ok":i===champ.i?"now":"")+"'>"+c.emoji+"</i>").join("")+"</div>";}
 function finish(){
  state="done";if(raf)cancelAnimationFrame(raf);raf=0;const won=lives>0;const finalScore=score+lives*100+Math.max(0,Math.floor(distance/10));
  const g=api.data("racer")||{};
  K("hud").hidden=true;K("controls").hidden=true;
  const starsRow="<div class='kr-stars'><span><img src='"+A("star_gold")+"' alt=''>"+stars+"</span><span><img src='"+A("heart_pink")+"' alt=''>"+lives+"</span></div>";
  if(champ){
   champ.total+=finalScore;
   if(won&&champ.i<COURSES.length-1){
    api.result("racer",finalScore,{distance:Math.floor(distance),stars:(g.stars||0)+stars,lives:lives,course:course().id,kart:kart().name,driver:driver().name,completed:(g.completed||0)+1});
    sfx([660,880,1100],.25,"triangle",.07);
    overlay("flag_checkered",(champ.i+1)+"번째 코스 통과!","지금까지 "+champ.total.toLocaleString("ko-KR")+"점 · 다음은 "+COURSES[champ.i+1].name+"!",champDots()+starsRow+"<div class='kr-acts'><button class='kr-pb blue' data-a='menu'>그만하기</button><button class='kr-pb gold' data-a='champ-next'>다음 코스</button></div>");
    draw();return;
   }
   const all=won&&champ.i===COURSES.length-1,total=champ.total;
   const extra={distance:Math.floor(distance),stars:(g.stars||0)+stars,lives:lives,course:course().id,kart:kart().name,driver:driver().name,completed:(g.completed||0)+1,champBest:Math.max(g.champBest||0,total)};
   if(all)extra.champWins=(g.champWins||0)+1;
   api.result("racer",finalScore,extra);
   sfx(all?[660,880,1100,1320]:[400,300],.3,"triangle",.07);
   overlay(all?"podium_trophy":"cloud_puff_white",all?"챔피언 등극!":"챔피언십 끝!",all?"네 코스를 모두 달렸어요! 총 "+total.toLocaleString("ko-KR")+"점":"총 "+total.toLocaleString("ko-KR")+"점 · 다음엔 끝까지 달려봐요!",champDots()+"<div class='kr-result-score'>"+total.toLocaleString("ko-KR")+"점</div><div class='kr-acts'><button class='kr-pb blue' data-a='menu'>메인으로</button><button class='kr-pb gold' data-a='champ'>다시 도전</button></div>");
   champ=null;draw();return;
  }
  api.result("racer",finalScore,{distance:Math.floor(distance),stars:(g.stars||0)+stars,lives:lives,course:course().id,kart:kart().name,driver:driver().name,completed:(g.completed||0)+1});
  sfx(won?[660,880,1100]:[400,300],.25,"triangle",.07);
  overlay(won?"podium_trophy":"cloud_puff_white",won?"결승선 통과!":"레이스 끝!",course().name+" · "+Math.floor(distance)+"m 주행",starsRow+"<div class='kr-result-score'>"+finalScore.toLocaleString("ko-KR")+"점</div><div class='kr-acts'><button class='kr-pb blue' data-a='menu'>메인으로</button><button class='kr-pb gold' data-a='retry'>다시 달리기</button></div>");
  draw();
 }
 function pause(){
  if(state!=="play"&&state!=="count")return;state="pause";if(raf)cancelAnimationFrame(raf);raf=0;K("count").hidden=true;
  overlay("","잠깐 쉬어요","준비되면 다시 달려요.","<div class='kr-acts'><button class='kr-pb blue' data-a='menu'>메인으로</button><button class='kr-pb gold' data-a='resume'>계속 달리기</button></div>");
 }
 function resume(){if(state!=="pause")return;state="play";last=performance.now();K("overlay").hidden=true;raf=requestAnimationFrame(frame);}
 function click(e){
  const b=e.target.closest("button[data-a]");if(!b||b.disabled)return;const a=b.dataset.a;
  if(a==="start"||a==="retry"){sfx([660,880],.08,"sine",.05);start();return;}
  if(a==="champ"){champ={i:0,total:0};courseIndex=0;start(true);return;}
  if(a==="champ-next"){if(champ){champ.i++;courseIndex=champ.i;start(true);}return;}
  if(a==="driver"){driverIndex=(driverIndex+Number(b.dataset.d)+DRIVERS.length)%DRIVERS.length;menu();return;}
  if(a==="kart"){kartIndex=(kartIndex+Number(b.dataset.d)+KARTS.length)%KARTS.length;menu();return;}
  if(a==="course"){courseIndex=(courseIndex+Number(b.dataset.d)+COURSES.length)%COURSES.length;sfx([520],.05,"sine",.04);saveSel();menu();return;}
  if(a==="pick-course"){courseIndex=Number(b.dataset.i)||0;sfx([520],.05,"sine",.04);saveSel();menu();return;}
  if(a==="garage"||a==="chars"||a==="records"){sfx([600],.05,"sine",.04);sheet(a);return;}
  if(a==="pick-kart"){kartIndex=Number(b.dataset.i)||0;sfx([700,900],.08,"triangle",.05);saveSel();menu();return;}
  if(a==="pick-driver"){driverIndex=Number(b.dataset.i)||0;sfx([700,900],.08,"triangle",.05);saveSel();menu();return;}
  if(a==="close"){K("sheet").hidden=true;return;}
  if(a==="left"){changeLane(-1);return;}if(a==="right"){changeLane(1);return;}
  if(a==="boost"){useBoost();return;}if(a==="pause"){pause();return;}if(a==="resume"){resume();return;}if(a==="menu"){menu();return;}
 }
 function key(e){if(e.key==="ArrowLeft"||e.key==="a"){e.preventDefault();changeLane(-1);}if(e.key==="ArrowRight"||e.key==="d"){e.preventDefault();changeLane(1);}if(e.key===" "&&state==="play"){e.preventDefault();useBoost();}}
 let swipeStart=null;
 function pointerDown(e){swipeStart={x:e.clientX,y:e.clientY};}
 function pointerUp(e){if(!swipeStart)return;const dx=e.clientX-swipeStart.x,dy=e.clientY-swipeStart.y;swipeStart=null;if(state==="play"&&Math.abs(dx)>24&&Math.abs(dx)>Math.abs(dy)){changeLane(dx<0?-1:1);}else if(state==="play"&&dy<-40&&Math.abs(dy)>Math.abs(dx)){useBoost();}}
 canvas.addEventListener("pointerdown",pointerDown);canvas.addEventListener("pointerup",pointerUp);
 root.addEventListener("click",click);window.addEventListener("keydown",key);size();menu();
 return {pause(){pause();},destroy(){if(raf)cancelAnimationFrame(raf);raf=0;if(ro)ro.disconnect();else window.removeEventListener("resize",size);root.removeEventListener("click",click);window.removeEventListener("keydown",key);canvas.removeEventListener("pointerdown",pointerDown);canvas.removeEventListener("pointerup",pointerUp);}};
}
window.ChoiGames=window.ChoiGames||{};window.ChoiGames.racer={mount};
})();

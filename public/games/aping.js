/* 최씨네 게임장 · 캐치 아인핑 (가로 횡스크롤) */
(() => {
const CSS = `
html[data-game=aping] #play .pbar{display:none}
html[data-game=aping] #play{background:#2a1850}
.apg{position:absolute;left:0;top:0;overflow:hidden;font-family:Jua,sans-serif;color:#fff;user-select:none;-webkit-user-select:none;touch-action:none;background:#bfe3ff;--u:3.6px}
.apg canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.apg img{display:block;-webkit-user-drag:none;pointer-events:none}
.apg .hud{position:absolute;left:0;right:0;top:0;display:flex;align-items:flex-start;gap:calc(var(--u)*2);padding:calc(var(--u)*2.2) calc(var(--u)*3);pointer-events:none;z-index:2}
.apg .me{display:flex;align-items:center;gap:calc(var(--u)*1.6)}
.apg .me .av{width:calc(var(--u)*15);height:calc(var(--u)*15);filter:drop-shadow(0 calc(var(--u)*.6) 0 rgba(90,40,140,.35))}
.apg .hearts{display:flex;gap:calc(var(--u)*.6);margin-bottom:calc(var(--u)*1.2)}
.apg .hearts img{width:calc(var(--u)*6);height:calc(var(--u)*5.6)}
.apg .hearts img.off{filter:grayscale(1) brightness(1.35);opacity:.55}
.apg .gauge{position:relative;width:calc(var(--u)*46);height:calc(var(--u)*4.6);border-radius:999px;background:linear-gradient(#f4f1ff,#d9d2f6);box-shadow:inset 0 0 0 calc(var(--u)*.6) #fff,0 calc(var(--u)*.5) 0 rgba(90,40,140,.3);padding:calc(var(--u)*.9);overflow:hidden}
.apg .gauge i{display:block;height:100%;border-radius:999px;background:linear-gradient(#9ff7f0,#35d0e6 60%,#2fb1d9);box-shadow:inset 0 calc(var(--u)*.5) 0 rgba(255,255,255,.65);transition:width .25s}
.apg .gauge.full i{background:linear-gradient(#ffe8fb,#ff7ad1 60%,#e34fb8);animation:apglow .6s ease-in-out infinite alternate}
@keyframes apglow{to{filter:brightness(1.25)}}
.apg .sp{flex:1}
.apg .sc{display:flex;align-items:center;gap:calc(var(--u)*1.2);background:rgba(255,255,255,.55);border-radius:999px;padding:calc(var(--u)*.6) calc(var(--u)*3) calc(var(--u)*.6) calc(var(--u)*.8)}
.apg .sc img{width:calc(var(--u)*8);height:calc(var(--u)*8)}
.apg .sc b{font:400 calc(var(--u)*6.4)/1 "Black Han Sans",Jua,sans-serif;color:#fff;-webkit-text-stroke:calc(var(--u)*.9) #8b5bd6;paint-order:stroke fill;letter-spacing:.02em;font-variant-numeric:tabular-nums}
.apg .pz{pointer-events:auto;border:0;background:none;padding:0;width:calc(var(--u)*13);height:calc(var(--u)*13);cursor:pointer}
.apg .pz img{width:100%;height:100%}
.apg .stg{position:absolute;left:0;right:0;top:20%;text-align:center;pointer-events:none;z-index:2;font:400 calc(var(--u)*14)/1 "Black Han Sans",Jua,sans-serif;color:#ffe45c;-webkit-text-stroke:calc(var(--u)*2) #7a3fc8;paint-order:stroke fill;text-shadow:0 calc(var(--u)*1.4) 0 #4b2290;opacity:0;transition:opacity .3s,transform .3s;transform:scale(.8)}
.apg .stg.on{opacity:1;transform:none}
.apg .stg small{display:block;margin-top:calc(var(--u)*2);font:400 calc(var(--u)*6)/1.2 Jua,sans-serif;color:#fff;-webkit-text-stroke:calc(var(--u)*1.2) #7a3fc8}
.apg .quest{position:absolute;left:50%;top:calc(var(--u)*22);transform:translateX(-50%);z-index:2;pointer-events:none;width:calc(var(--u)*62);opacity:0;transition:opacity .3s}
.apg .quest.on{opacity:1}
.apg .boss{position:absolute;left:50%;top:calc(var(--u)*3);transform:translateX(-50%);display:flex;align-items:center;gap:calc(var(--u)*1);z-index:2;pointer-events:none}
.apg .boss[hidden]{display:none}
.apg .boss img{width:calc(var(--u)*11);height:calc(var(--u)*9)}
.apg .boss .bar{width:calc(var(--u)*62);height:calc(var(--u)*5);border-radius:999px;background:#3a2266;box-shadow:inset 0 0 0 calc(var(--u)*.7) #ffd85c;padding:calc(var(--u)*.9)}
.apg .boss .bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(#ffb3d9,#ff4f9a 60%,#d62a7c);transition:width .2s}
.apg .talk{position:absolute;left:calc(var(--u)*4);top:calc(var(--u)*24);display:flex;align-items:center;gap:calc(var(--u)*1.6);background:#fff;border-radius:calc(var(--u)*5);box-shadow:inset 0 0 0 calc(var(--u)*.8) #ffb7dc,0 calc(var(--u)*1) 0 rgba(120,60,160,.3);padding:calc(var(--u)*1.2) calc(var(--u)*4) calc(var(--u)*1.2) calc(var(--u)*1.2);color:#5a3470;font-size:calc(var(--u)*5);z-index:2;pointer-events:none;transition:opacity .3s,transform .3s;opacity:0;transform:translateY(calc(var(--u)*-3))}
.apg .talk.on{opacity:1;transform:none}
.apg .talk img{width:calc(var(--u)*12);height:calc(var(--u)*12)}
.apg .ctl{position:absolute;inset:auto 0 0 0;height:calc(var(--u)*40);z-index:2;pointer-events:none}
.apg .joy{position:absolute;left:calc(var(--u)*3);bottom:calc(var(--u)*3);width:calc(var(--u)*34);height:calc(var(--u)*34);pointer-events:auto;opacity:.92}
.apg .joy .base{width:100%;height:100%}
.apg .joy .cover{position:absolute;left:31%;top:31%;width:38%;height:38%;border-radius:50%;background:radial-gradient(#ece8fb,#ddd6f6)}
.apg .joy .knob{position:absolute;left:30%;top:30%;width:40%;height:40%;filter:drop-shadow(0 calc(var(--u)*.6) calc(var(--u)*.6) rgba(80,40,140,.35))}
.apg .btn{position:absolute;pointer-events:auto;border:0;background:none;padding:0;border-radius:50%;cursor:pointer;-webkit-tap-highlight-color:transparent}
.apg .btn img{width:100%;height:100%}
.apg .btn.dn{transform:scale(.9)}
.apg .b-atk{right:calc(var(--u)*4);bottom:calc(var(--u)*4);width:calc(var(--u)*25);height:calc(var(--u)*25)}
.apg .b-jump{right:calc(var(--u)*31);bottom:calc(var(--u)*3);width:calc(var(--u)*19);height:calc(var(--u)*19)}
.apg .b-sk{right:calc(var(--u)*7);bottom:calc(var(--u)*31);width:calc(var(--u)*17);height:calc(var(--u)*17)}
.apg .b-sk.off img{filter:grayscale(.85) brightness(1.1);opacity:.55}
.apg .b-sk.full{animation:apbob .7s ease-in-out infinite alternate}
@keyframes apbob{to{transform:translateY(calc(var(--u)*-1.4)) scale(1.06)}}
.apg .menu{position:absolute;inset:0;z-index:4;display:grid;place-items:center;padding:calc(var(--u)*3);overflow:auto;background:linear-gradient(rgba(70,30,120,.12),rgba(70,30,120,.45))}
.apg .menu[hidden]{display:none}
.apg .menu.dim{background:rgba(50,20,90,.55)}
.apg .ttl{display:grid;justify-items:center;gap:calc(var(--u)*2.2);width:100%}
.apg .logo{display:grid;justify-items:center;font:400 calc(var(--u)*15)/1 "Black Han Sans",Jua,sans-serif}
.apg .logo span{grid-area:1/1;white-space:nowrap}
.apg .logo .o{color:#7a3fc8;-webkit-text-stroke:calc(var(--u)*3.2) #7a3fc8;text-shadow:0 calc(var(--u)*1.6) 0 #4b2290}
.apg .logo .w{color:#fff;-webkit-text-stroke:calc(var(--u)*1.6) #fff}
.apg .logo .f{background:linear-gradient(#fff2fb 10%,#ff9fd8 45%,#ff4fae 80%);-webkit-background-clip:text;background-clip:text;color:transparent}
.apg .tag{margin:0;font-size:calc(var(--u)*5.2);text-shadow:0 calc(var(--u)*.5) 0 #7a3fc8,calc(var(--u)*.5) 0 0 #7a3fc8,calc(var(--u)*-.5) 0 0 #7a3fc8,0 calc(var(--u)*-.5) 0 #7a3fc8}
.apg .heroes{display:grid;grid-template-columns:repeat(4,calc(var(--u)*30));gap:calc(var(--u)*2.4)}
.apg .heroes button{border:0;border-radius:calc(var(--u)*5);background:rgba(255,255,255,.82);box-shadow:0 calc(var(--u)*1) 0 rgba(120,60,170,.35);padding:calc(var(--u)*1.4) calc(var(--u)*1) calc(var(--u)*2);display:grid;justify-items:center;gap:calc(var(--u)*.4);cursor:pointer;font:inherit;color:#5a3470;transition:transform .15s}
.apg .heroes button img{height:calc(var(--u)*25);width:auto;max-width:100%;object-fit:contain}
.apg .heroes button b{font-weight:400;font-size:calc(var(--u)*5.4)}
.apg .heroes button small{font-size:calc(var(--u)*3.6);color:#8b6aa8}
.apg .heroes button[aria-pressed=true]{background:#fff;box-shadow:0 0 0 calc(var(--u)*1.2) #ff7ac8,0 calc(var(--u)*1.4) 0 rgba(120,60,170,.4);transform:translateY(calc(var(--u)*-1.4))}
.apg .row{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:calc(var(--u)*2)}
.apg .go{border:0;border-radius:999px;min-height:calc(var(--u)*13);padding:0 calc(var(--u)*9);font:400 calc(var(--u)*7)/1 "Black Han Sans",Jua,sans-serif;color:#fff;background:linear-gradient(#ffa6dd,#ff5fb6 55%,#e83f9c);box-shadow:inset 0 calc(var(--u)*.8) 0 rgba(255,255,255,.55),0 calc(var(--u)*1.4) 0 #a8237a;cursor:pointer;-webkit-text-stroke:calc(var(--u)*.4) #b02c80;paint-order:stroke fill}
.apg .go:active,.apg .sub:active{transform:translateY(calc(var(--u)*1))}
.apg .sub{border:0;border-radius:999px;min-height:calc(var(--u)*11);padding:0 calc(var(--u)*6);font:inherit;font-size:calc(var(--u)*5);color:#6a3fa8;background:#fff;box-shadow:0 calc(var(--u)*1.2) 0 rgba(120,60,170,.35);cursor:pointer}
.apg .stages{display:flex;gap:calc(var(--u)*1.4)}
.apg .stages button{border:0;border-radius:calc(var(--u)*3);min-width:calc(var(--u)*15);min-height:calc(var(--u)*11);font:400 calc(var(--u)*4.4)/1 "Black Han Sans",Jua,sans-serif;color:#7a3fc8;background:rgba(255,255,255,.85);box-shadow:0 calc(var(--u)*.9) 0 rgba(120,60,170,.3);cursor:pointer}
.apg .stages button[aria-pressed=true]{background:#ffe45c;color:#6a2fb8}
.apg .stages.wt button{min-width:calc(var(--u)*17);color:#c23c8c}
.apg .stages.wt button[aria-pressed=true]{background:#ff7ac8;color:#fff}
.apg .stages button:disabled{opacity:.45;cursor:default}
.apg .pan{background:rgba(255,255,255,.94);color:#5a3470;border-radius:calc(var(--u)*7);box-shadow:inset 0 0 0 calc(var(--u)*1) #ffc6e6,0 calc(var(--u)*2) 0 rgba(90,40,140,.35);padding:calc(var(--u)*5) calc(var(--u)*7);text-align:center;display:grid;gap:calc(var(--u)*2.6);justify-items:center;max-width:calc(var(--u)*130)}
.apg .pan h3{margin:0;word-break:keep-all;text-wrap:balance;font:400 calc(var(--u)*10)/1.1 "Black Han Sans",Jua,sans-serif;color:#ff4fae;-webkit-text-stroke:calc(var(--u)*.4) #fff}
.apg .pan p{margin:0;font-size:calc(var(--u)*5);line-height:1.45}
.apg .pan .squad{display:flex;align-items:flex-end;gap:calc(var(--u)*1)}
.apg .pan .squad img{height:calc(var(--u)*22)}
.apg :focus-visible{outline:calc(var(--u)*.8) solid #ffe45c;outline-offset:calc(var(--u)*.6)}
@media (prefers-reduced-motion:reduce){.apg .b-sk.full,.apg .gauge.full i{animation:none}}
`;
const ATLAS = {"boss":[0,0,211,230],"h_pink":[213,0,180,164],"h_purple":[395,0,142,159],"h_yellow":[539,0,142,153],"ui_joy":[683,0,126,128],"h_blue":[811,0,117,125],"o_lamp":[930,0,31,125],"f_hstar":[963,0,136,115],"f_circle":[1101,0,126,101],"o_banner":[1229,0,68,100],"e_jester":[1299,0,89,96],"o_sign":[1390,0,66,95],"e_ghost":[1458,0,74,94],"e_flower":[1534,0,78,93],"f_burst":[1614,0,106,93],"e_devil":[1722,0,87,91],"o_tree":[1811,0,102,90],"o_bush":[0,232,173,89],"b_atk":[175,232,82,81],"o_ball2":[259,232,51,81],"f_bigheart":[312,232,106,81],"f_rainbow":[420,232,183,79],"e_mush":[605,232,92,77],"e_slime":[699,232,71,75],"e_robot":[772,232,83,75],"e_spiky":[857,232,87,75],"o_ball1":[946,232,52,71],"e_blob":[1000,232,76,70],"e_bat":[1078,232,102,69],"ui_av":[1182,232,67,67],"b_jump":[1251,232,63,63],"p_door":[1316,232,45,62],"b_skill":[1363,232,56,59],"ui_talk":[1421,232,161,55],"av_pink":[1584,232,53,53],"av_blue":[1639,232,53,53],"av_yellow":[1694,232,53,53],"av_purple":[1749,232,53,53],"ui_knob":[1804,232,53,53],"ui_pause":[1859,232,55,51],"i_potion":[1916,232,41,50],"i_bag":[1959,232,45,49],"i_watch":[0,323,42,48],"i_magnet":[44,323,50,48],"f_heart":[96,323,88,48],"i_wing":[186,323,54,47],"p_block":[242,323,61,47],"i_star":[305,323,47,46],"i_chest":[354,323,55,46],"f_star":[411,323,126,46],"i_crown":[539,323,54,45],"i_gem":[595,323,51,45],"o_flowers":[648,323,83,44],"i_heart":[733,323,46,43],"p_isle":[781,323,83,43],"p_isle2":[866,323,59,42],"ui_gear":[927,323,40,39],"i_badge":[969,323,67,38],"ui_star":[1038,323,38,37],"ui_quest":[1078,323,184,37],"i_shield":[1264,323,33,37],"ui_home":[1299,323,35,34],"p_spring":[1336,323,68,34],"ui_heart":[1406,323,25,21]};
const ANIM = {"pink":{"idle":[[1978,146,58,106,29.5,105],[1261,146,58,108,28.4,105],[888,146,58,111,28.5,108],[1321,146,58,108,27.8,105],[1077,146,58,110,28.3,106]],"run":[[406,262,58,105,28.6,100],[1150,262,58,104,28.1,98],[0,262,58,106,28.3,104],[466,262,58,105,28.5,100],[1381,146,58,108,27.8,105],[1441,146,57,108,27.4,105],[1500,146,60,108,29.8,104]],"jump":[[359,146,63,112,30.9,104],[918,370,74,92,37.5,90],[994,370,66,92,36.7,90],[0,370,68,102,36.4,100]],"atk":[[70,370,74,102,35.8,100],[294,370,69,98,33.8,94],[1053,0,74,120,39.6,110],[1750,0,74,116,37.1,108],[1890,0,76,114,39.7,105],[1203,0,84,118,45.2,116]],"hit":[[1129,0,72,120,32.5,117],[1289,0,75,118,35.1,114],[820,0,76,124,37.1,122],[251,0,87,128,45.6,123]],"death":[[1062,370,60,90,29.6,84],[1378,370,62,76,31.4,75],[1442,370,62,75,32.5,72],[1816,370,60,64,30.2,63],[62,474,69,60,33.5,58]],"ih":104},"blue":{"idle":[[1210,262,60,104,29.8,102],[1272,262,60,104,28.8,100],[526,262,60,105,28.9,102],[588,262,60,105,28.6,102],[650,262,60,105,28.2,102]],"run":[[712,262,60,105,28.0,100],[1334,262,60,104,27.4,100],[1396,262,60,104,28.1,100],[1458,262,60,104,28.4,100],[1520,262,60,104,27.8,100],[1582,262,60,104,28.0,100],[774,262,62,105,28.5,100]],"jump":[[1968,0,63,114,30.7,110],[642,370,70,96,36.9,94],[714,370,70,96,39.6,94],[60,262,72,106,40.1,105]],"atk":[[1562,146,69,108,33.4,105],[365,370,69,98,34.8,94],[1443,0,69,117,35.3,114],[1633,146,69,108,33.8,100],[838,262,70,105,35.4,100],[1514,0,82,117,47.3,114]],"hit":[[664,0,74,126,33.4,123],[898,0,75,123,33.4,120],[740,0,78,126,37.0,123],[340,0,82,128,40.6,124]],"death":[[1314,370,62,80,30.8,76],[1624,370,63,74,31.4,72],[1754,370,60,70,30.3,69],[274,474,58,57,29.4,56],[133,474,69,60,32.4,58]],"ih":100},"yellow":{"idle":[[424,146,60,112,28.1,111],[486,146,58,112,26.7,111],[0,146,60,114,28.3,112],[546,146,58,112,26.7,111],[1826,0,62,116,29.0,112]],"run":[[1137,146,62,110,29.6,106],[1704,146,62,108,29.5,105],[606,146,62,112,29.2,110],[670,146,62,112,29.1,108],[734,146,62,112,29.2,110],[948,146,63,111,29.8,108],[1013,146,62,111,28.8,108]],"jump":[[1201,146,58,110,28.4,106],[222,370,70,99,39.1,96],[436,370,72,98,40.9,96],[510,370,66,98,33.1,98]],"atk":[[1598,0,72,117,34.6,108],[134,262,74,106,36.8,102],[1366,0,75,118,40.7,116],[62,146,72,114,35.5,108],[1672,0,76,117,39.3,111],[424,0,86,128,44.9,124]],"hit":[[512,0,74,128,34.7,124],[588,0,74,128,33.8,126],[171,0,78,129,38.3,126],[88,0,81,134,40.1,130]],"death":[[1124,370,62,88,30.1,87],[1246,370,66,81,31.7,78],[1506,370,56,75,29.2,72],[1878,370,62,64,31.2,63],[1942,370,66,64,31.5,63]],"ih":110},"purple":{"idle":[[210,262,58,106,29.7,104],[270,262,58,106,29.4,105],[910,262,58,105,28.8,102],[970,262,58,105,28.9,102],[1030,262,58,105,28.8,102]],"run":[[1644,262,58,104,27.8,100],[1704,262,58,104,27.6,100],[1090,262,58,105,28.2,100],[1764,262,58,104,28.4,99],[1824,262,60,104,28.8,100],[1886,262,60,104,29.5,100],[1948,262,60,104,28.8,102]],"jump":[[1768,146,64,108,31.3,102],[786,370,68,94,34.6,93],[856,370,60,94,30.6,93],[578,370,62,98,31.6,96]],"atk":[[1834,146,70,108,32.9,105],[146,370,74,102,36.8,99],[136,146,66,114,31.7,111],[1906,146,70,108,34.3,100],[330,262,74,106,36.4,102],[798,146,88,112,49.8,110]],"hit":[[204,146,75,114,34.0,110],[281,146,76,114,35.3,110],[975,0,76,123,36.2,118],[0,0,86,144,41.8,140]],"death":[[1188,370,56,82,26.3,80],[1564,370,58,75,30.0,74],[1689,370,63,72,33.2,69],[0,474,60,63,30.4,60],[204,474,68,58,34.0,57]],"ih":100}};
const EANIM = {"bat":{"idle":[[1280,270,58,68,30.5,66],[390,270,63,69,33.6,68],[455,270,60,69,32.5,68],[1340,270,62,68,33.4,66]],"run":[[1404,270,64,68,34.3,64],[1470,270,64,68,33.2,64],[1657,342,57,64,29.1,63],[967,412,57,62,29.1,60],[402,342,68,66,33.4,64]],"jump":[[472,342,70,66,37.0,66],[544,342,69,66,32.7,64],[1536,270,76,68,34.5,66],[1716,342,72,64,38.2,63]],"atk":[[65,192,72,75,34.5,72],[1211,0,75,82,36.2,80],[1461,110,72,76,35.2,74],[1026,412,64,62,32.6,60],[615,342,63,66,28.9,64]],"hit":[[684,478,51,58,25.2,58],[1092,412,56,62,27.4,60],[1860,412,60,60,28.9,58]],"death":[[763,540,58,46,29.5,46],[887,540,56,45,28.4,44],[1155,540,51,38,25.7,38],[1363,540,40,27,20.0,26]],"ih":66},"jelly":{"idle":[[1241,478,66,57,33.7,56],[737,478,66,58,33.8,58],[1922,412,66,60,33.6,58],[0,478,68,60,34.7,58]],"run":[[70,478,66,60,34.6,58],[805,478,66,58,34.3,57],[1309,478,63,57,32.6,56],[1374,478,66,57,34.6,56],[1150,412,62,62,30.8,60]],"jump":[[517,270,57,69,26.7,68],[192,412,63,63,31.2,62],[1214,412,62,62,30.7,60],[138,478,62,60,31.1,60]],"atk":[[1442,478,48,57,22.6,56],[500,540,51,50,24.5,48],[680,342,56,66,27.3,64],[738,342,52,66,24.8,64],[613,540,69,48,32.0,46]],"hit":[[202,478,56,60,27.2,58],[260,478,56,60,27.9,58],[1492,478,54,57,26.2,56]],"death":[[1548,478,70,57,33.1,56],[169,540,62,51,29.4,50],[1249,540,58,34,29.3,33],[1542,540,26,14,11.1,12]],"ih":57},"mush":{"idle":[[1876,192,64,70,30.8,68],[576,270,64,69,31.5,68],[1942,192,66,70,32.0,68],[642,270,66,69,32.1,68]],"run":[[792,342,66,66,31.3,63],[860,342,64,66,30.8,63],[257,412,63,63,30.1,62],[322,412,63,63,30.2,62],[926,342,64,66,31.0,63]],"jump":[[1790,342,63,64,30.7,63],[1614,270,63,68,30.8,66],[318,478,63,60,30.7,58],[387,412,64,63,32.1,62]],"atk":[[450,110,374,78,162.3,76]],"hit":[[1278,412,63,62,30.8,60],[1620,478,63,57,30.9,57],[1685,478,63,57,31.0,56]],"death":[[553,540,58,50,28.3,48],[1099,540,54,39,26.2,38],[1309,540,52,34,25.0,33],[1472,540,48,18,21.6,18]],"ih":66},"ghost":{"idle":[[735,0,69,84,35.2,82],[465,0,66,86,34.2,84],[533,0,66,86,34.5,84],[806,0,66,84,34.1,82]],"run":[[0,110,66,80,34.9,78],[1288,0,66,82,33.2,81],[874,0,132,84,66.4,82],[826,110,63,78,32.0,76]],"jump":[[1535,110,72,76,37.6,76],[601,0,68,86,34.0,84],[1609,110,62,76,32.5,75],[891,110,64,78,32.7,78]],"atk":[[68,110,70,80,35.6,78],[1673,110,63,76,32.6,75],[538,192,60,74,31.5,72],[1208,192,58,72,30.0,70],[1898,478,54,54,28.2,52]],"hit":[[671,0,62,86,30.4,84],[600,192,54,74,26.7,74],[957,110,60,78,29.5,76]],"death":[[1679,270,51,68,23.0,68],[1732,270,52,68,26.7,66],[233,540,51,51,23.3,50],[1001,540,44,42,22.4,40]],"ih":82},"slime":{"idle":[[656,192,69,74,34.5,74],[1019,110,68,78,33.6,76],[1089,110,68,78,33.1,78],[1008,0,72,84,35.3,82]],"run":[[710,270,66,69,33.1,69],[1268,192,66,72,33.3,70],[1786,270,66,68,34.2,68],[992,342,66,66,33.4,66],[778,270,64,69,31.5,69]],"jump":[[0,270,66,70,33.1,69],[727,192,66,74,33.4,72],[383,478,62,60,30.2,60],[235,0,105,94,41.5,93]],"atk":[[1854,270,64,68,31.0,66],[1855,342,60,64,29.8,64],[453,412,60,63,29.6,62],[515,412,60,63,30.2,63],[286,540,56,51,26.3,50]],"hit":[[1336,192,64,72,32.3,70],[139,192,68,75,33.4,74],[795,192,68,74,33.4,74]],"death":[[1047,540,50,40,24.6,40],[945,540,54,44,25.2,44],[823,540,62,46,30.5,45],[1437,540,33,21,15.7,21]],"ih":76},"devil":{"idle":[[865,192,70,74,36.7,72],[937,192,66,74,35.2,72],[844,270,57,69,30.2,66],[1920,270,52,68,27.5,64]],"run":[[903,270,66,69,31.7,66],[68,270,60,70,29.3,69],[130,270,60,70,30.4,69],[192,270,60,70,30.7,69],[971,270,58,69,28.7,64]],"jump":[[1614,0,54,81,28.5,78],[1005,192,69,74,31.2,72],[1402,192,68,72,32.0,70],[1917,342,64,64,31.8,63]],"atk":[[140,110,110,80,52.8,78],[1159,110,112,78,57.4,76],[209,192,72,75,33.9,74],[873,478,64,58,34.5,56]],"hit":[[1076,192,56,74,27.4,72],[283,192,54,75,26.6,72],[1472,192,58,72,27.4,70]],"death":[[1954,478,58,54,27.2,51],[110,540,57,52,28.7,51],[0,540,58,54,30.0,52],[1208,540,39,38,17.1,36]],"ih":70},"robot":{"idle":[[1670,0,64,81,32.3,80],[1356,0,60,82,30.7,80],[1736,0,58,81,29.6,78],[1796,0,58,81,29.6,78]],"run":[[1082,0,63,84,31.9,82],[1418,0,62,82,30.4,81],[1856,0,60,81,29.2,80],[1738,110,56,76,28.0,75],[339,192,57,75,29.4,72]],"jump":[[53,0,58,99,27.1,98],[113,0,60,96,29.3,94],[175,0,58,96,29.7,92],[342,0,57,90,28.6,87]],"atk":[[401,0,62,88,28.9,87],[1532,192,52,72,26.1,70],[1974,270,51,68,25.8,68],[1060,342,51,66,25.4,66],[1750,478,87,57,43.3,56]],"hit":[[1031,270,62,69,29.9,69],[0,342,58,68,28.5,66],[1113,342,63,66,32.3,64]],"death":[[60,540,48,54,24.0,54],[1095,270,54,69,26.0,68],[1343,412,86,62,40.0,60]],"ih":78},"flower":{"idle":[[1482,0,62,82,29.2,82],[1273,110,62,78,30.0,78],[398,192,58,75,27.7,74],[1337,110,60,78,28.3,76]],"run":[[1586,192,60,72,28.7,70],[1648,192,63,72,31.2,70],[1151,270,63,69,30.1,68],[1431,412,57,62,27.6,60],[447,478,57,60,27.1,57]],"jump":[[1918,0,64,81,32.1,80],[1546,0,66,82,32.1,80],[252,110,64,80,30.0,78],[60,342,75,68,36.4,66]],"atk":[[254,270,64,70,30.1,70],[137,342,62,68,32.9,68],[1490,412,64,62,34.9,60],[1216,270,62,69,31.4,68]],"hit":[[1178,342,64,66,30.3,64],[201,342,63,68,32.5,66],[577,412,63,63,32.3,62]],"death":[[1522,540,18,16,8.5,16],[1244,342,57,66,27.4,64],[1556,412,58,62,29.6,60],[1839,478,57,56,27.2,56],[684,540,33,48,17.1,48]],"ih":78},"skull":{"idle":[[1796,110,68,76,32.2,74],[318,110,64,80,30.0,76],[1866,110,69,76,34.1,74],[384,110,64,80,33.1,78]],"run":[[1937,110,74,76,38.0,74],[1147,0,62,84,30.9,82],[1399,110,60,78,30.5,74],[0,192,63,76,31.8,74],[1713,192,62,72,30.7,70]],"jump":[[266,342,69,68,36.7,64],[1303,342,52,66,24.9,64],[1357,342,66,66,35.9,64],[1425,342,58,66,32.1,64]],"atk":[[1134,192,72,74,38.3,70],[320,270,68,70,32.3,69],[1616,412,63,62,29.1,58],[506,478,57,60,24.9,58],[1485,342,48,66,22.5,64]],"hit":[[642,412,62,63,30.2,62],[706,412,60,63,31.4,62],[939,478,54,58,26.0,57]],"death":[[344,540,48,51,22.6,51],[394,540,52,51,25.3,51],[719,540,42,48,19.5,46],[1405,540,30,26,14.7,24]],"ih":75},"spiky":{"idle":[[1777,192,69,72,33.3,72],[768,412,68,63,33.3,63],[1535,342,60,66,30.2,64],[0,412,64,64,30.4,63]],"run":[[1597,342,58,66,28.6,64],[66,412,58,64,29.2,63],[1681,412,57,62,28.7,58],[1740,412,56,62,27.5,60],[995,478,58,58,27.1,58]],"jump":[[1798,412,60,62,29.0,60],[565,478,58,60,29.3,58],[838,412,63,63,30.8,62],[448,540,50,51,23.7,50]],"atk":[[458,192,78,75,36.8,74],[126,412,64,64,32.7,63],[1055,478,62,58,29.1,57],[625,478,57,60,29.8,58]],"hit":[[337,342,63,68,31.0,66],[1119,478,60,58,29.1,57],[903,412,62,63,30.0,60]],"death":[[1181,478,58,58,23.3,56],[1848,192,26,72,13.2,70],[0,0,51,108,22.1,108]],"ih":63}};
const GH = 360, GROUND = 318, BGK = GH / 207;
const HEROES = [
  { k: 'h_pink', a: 'pink', av: 'ui_av', n: '하트핑', d: '뭐든 골고루 잘해요', spd: 1, jump: 1, pow: 1 },
  { k: 'h_blue', a: 'blue', av: 'av_blue', n: '방울핑', d: '점프가 더 높아요', spd: 1, jump: 1.14, pow: 1 },
  { k: 'h_yellow', a: 'yellow', av: 'av_yellow', n: '반짝핑', d: '더 빨리 달려요', spd: 1.22, jump: 1, pow: 1 },
  { k: 'h_purple', a: 'purple', av: 'av_purple', n: '보라핑', d: '공격이 더 세요', spd: 1, jump: 1, pow: 1.6 }
];
const EN = {
  slime: { a: 'slime', k: 'e_slime', h: 46, hp: 2, ai: 'hop', spd: 70, pts: 100 },
  mush: { a: 'mush', k: 'e_mush', h: 52, hp: 2, ai: 'walk', spd: 42, pts: 100 },
  ghost: { a: 'ghost', k: 'e_ghost', h: 54, hp: 2, ai: 'float', spd: 50, pts: 120, fly: 1 },
  bat: { a: 'bat', k: 'e_bat', h: 44, hp: 1, ai: 'swoop', spd: 95, pts: 120, fly: 1 },
  flower: { a: 'flower', k: 'e_flower', h: 60, hp: 3, ai: 'turret', pts: 150 },
  devil: { a: 'devil', k: 'e_devil', h: 58, hp: 3, ai: 'walk', spd: 88, pts: 150 },
  robot: { a: 'robot', k: 'e_robot', h: 54, hp: 5, ai: 'walk', spd: 34, pts: 200 },
  jester: { a: 'skull', k: 'e_jester', h: 58, hp: 3, ai: 'jump', spd: 75, pts: 170 },
  spiky: { a: 'spiky', k: 'e_spiky', h: 46, hp: 4, ai: 'roll', spd: 125, pts: 200, spike: 1 },
  blob: { a: 'jelly', k: 'e_blob', h: 50, hp: 3, ai: 'shooter', spd: 40, pts: 180 }
};
const BOSS_NAME = { slime: '왕 슬라임킹', mush: '왕 버섯몬', ghost: '왕 유령둥이', bat: '왕 다크냥', flower: '왕 꽃몬', devil: '왕 악마병사', robot: '왕 로봇몬', jester: '왕 스컬몬', spiky: '왕 가시몬', blob: '왕 젤리징', queen: '마녀 여왕' };
/* 3개 월드 × 5 스테이지. 스테이지마다 끝에 보스, 5번째는 마녀 여왕 */
const STG = [
  { pool: ['slime', 'mush'], boss: 'slime' }, { pool: ['slime', 'mush', 'ghost'], boss: 'mush' }, { pool: ['mush', 'ghost', 'bat'], boss: 'ghost' }, { pool: ['slime', 'ghost', 'bat', 'flower'], boss: 'bat' }, { pool: ['bat', 'ghost', 'flower', 'slime'], boss: 'queen' },
  { pool: ['blob', 'slime', 'bat', 'flower'], boss: 'blob' }, { pool: ['flower', 'devil', 'mush', 'bat'], boss: 'flower' }, { pool: ['robot', 'devil', 'ghost', 'blob'], boss: 'robot' }, { pool: ['devil', 'robot', 'bat', 'flower'], boss: 'devil' }, { pool: ['devil', 'robot', 'blob', 'bat', 'ghost'], boss: 'queen' },
  { pool: ['jester', 'spiky', 'bat', 'ghost'], boss: 'jester' }, { pool: ['spiky', 'jester', 'blob', 'devil'], boss: 'spiky' }, { pool: ['jester', 'spiky', 'robot', 'flower', 'blob'], boss: 'slime' }, { pool: ['devil', 'jester', 'spiky', 'robot', 'bat'], boss: 'robot' }, { pool: ['jester', 'spiky', 'blob', 'devil', 'robot', 'bat'], boss: 'queen' }
];
const LAST = STG.length;
const lab = s => `${Math.ceil(s / 5)}-${(s - 1) % 5 + 1}`;
const WTINT = [null, ['rgba(255,150,90,.16)', 'rgba(170,60,120,.22)'], ['rgba(50,25,120,.38)', 'rgba(20,10,70,.46)']];
const POOLS = [['slime', 'mush', 'ghost'], ['slime', 'mush', 'bat', 'flower', 'ghost'], ['devil', 'robot', 'bat', 'flower', 'slime', 'ghost'], ['jester', 'spiky', 'blob', 'devil', 'robot', 'bat'], ['bat', 'blob', 'ghost']];
const ITEMS = { i_star: '별', i_heart: '하트', i_crown: '왕관', i_wing: '날개', i_potion: '물약', i_bag: '주머니', i_chest: '보물상자', i_gem: '보석', i_shield: '방패', i_watch: '시계', i_magnet: '자석', i_badge: '날개 배지' };
const DECO = ['o_tree', 'o_lamp', 'o_banner', 'o_sign', 'o_bush', 'o_ball1', 'o_ball2', 'o_flowers'];
const DECO_H = { o_tree: 118, o_lamp: 120, o_banner: 104, o_sign: 92, o_bush: 74, o_ball1: 92, o_ball2: 92, o_flowers: 40 };
let atlasImg = null, bgImg = null, animImg = null, enemyImg = null;
const loadP = Promise.all([['assets/ap-atlas.webp', i => atlasImg = i], ['assets/ap-bg.webp', i => bgImg = i], ['assets/ap-anim.webp', i => animImg = i], ['assets/ap-enemy.webp', i => enemyImg = i]].map(([src, set]) => new Promise(res => { const im = new Image(); im.onload = () => { set(im); res(true); }; im.onerror = () => res(false); im.src = src; })));

function mount(el, api) {
  if (!document.getElementById('ap-css')) { const s = document.createElement('style'); s.id = 'ap-css'; s.textContent = CSS; document.head.appendChild(s); }
  el.innerHTML = `<div class="apg"><canvas></canvas>
    <div class="hud"><div class="me"><img class="av" data-ui="ui_av" alt=""><div><div class="hearts" data-k="hearts" role="img" aria-label="하트"></div><div class="gauge" data-k="gauge" role="img" aria-label="친구 부르기 게이지"><i data-k="gfill" style="width:0"></i></div></div></div>
      <span class="sp"></span><div class="sc"><img data-ui="ui_star" alt=""><b data-k="score">0</b></div><button class="pz" data-a="pause" aria-label="잠깐 멈춤"><img data-ui="ui_pause" alt=""></button></div>
    <div class="boss" data-k="boss" hidden><img data-ui="i_crown" alt=""><div class="bar"><i data-k="bfill" style="width:100%"></i></div></div>
    <img class="quest" data-k="quest" data-ui="ui_quest" alt="보스 몬스터를 처치하세요!">
    <div class="talk" data-k="talk"><img data-k="talkav" alt=""><span>함께라면 언제나 괜찮아!</span></div>
    <div class="stg" data-k="stg"></div>
    <div class="ctl" data-k="ctl"><div class="joy" data-k="joy" aria-label="움직이기"><img class="base" data-ui="ui_joy" alt=""><span class="cover"></span><img class="knob" data-k="knob" data-ui="ui_knob" alt=""></div>
      <button class="btn b-sk off" data-b="skill" aria-label="친구 부르기"><img data-ui="b_skill" alt=""></button>
      <button class="btn b-jump" data-b="jump" aria-label="점프"><img data-ui="b_jump" alt=""></button>
      <button class="btn b-atk" data-b="atk" aria-label="공격"><img data-ui="b_atk" alt=""></button></div>
    <div class="menu" data-k="menu"><div data-k="card"></div></div></div>`;
  const root = el.firstElementChild, q = s => root.querySelector(s), K = k => q(`[data-k="${k}"]`);
  const cv = q('canvas'), ctx = cv.getContext('2d'), sfx = api.sfx;
  let sw = 0, sh = 0, iw = 0, ih = 0, rot = false, sc = 1, GW = 640, dpr = Math.min(2, window.devicePixelRatio || 1);
  let bgA = null, bgB = null, TW = 1;
  const pics = {};
  function pic(k) { if (pics[k]) return pics[k]; const a = ATLAS[k]; if (!a || !atlasImg) return ''; const c = document.createElement('canvas'); c.width = a[2]; c.height = a[3]; c.getContext('2d').drawImage(atlasImg, a[0], a[1], a[2], a[3], 0, 0, a[2], a[3]); return pics[k] = c.toDataURL(); }

  /* ---------- 가로 고정: 세로로 든 폰이면 화면을 돌려서 보여 줘요 ---------- */
  function layout() {
    const r = el.getBoundingClientRect(); sw = r.width; sh = r.height; if (!sw || !sh) return;
    rot = sh > sw * 1.05;
    iw = rot ? sh : sw; ih = rot ? sw : sh;
    root.style.width = iw + 'px'; root.style.height = ih + 'px';
    root.style.transformOrigin = '0 0'; root.style.transform = rot ? `translateX(${sw}px) rotate(90deg)` : 'none';
    root.style.setProperty('--u', (ih / 100) + 'px');
    sc = ih / GH; GW = iw / sc;
    cv.width = Math.round(iw * dpr); cv.height = Math.round(ih * dpr);
    if (bgImg) {
      const th = Math.round(GH * sc * dpr), tw = Math.round(bgImg.width * BGK * sc * dpr); TW = bgImg.width * BGK;
      bgA = document.createElement('canvas'); bgA.width = tw; bgA.height = th; const a = bgA.getContext('2d'); a.imageSmoothingQuality = 'high'; a.drawImage(bgImg, 0, 0, tw, th);
      bgB = document.createElement('canvas'); bgB.width = tw; bgB.height = th; const b = bgB.getContext('2d'); b.translate(tw, 0); b.scale(-1, 1); b.drawImage(bgA, 0, 0);
    }
  }
  const toLocal = e => { const r = el.getBoundingClientRect(), X = e.clientX - r.left, Y = e.clientY - r.top; return rot ? { x: Y, y: sw - X } : { x: X, y: Y }; };
  function tryLandscape() {
    if (!rot || !matchMedia('(pointer:coarse)').matches) return;
    const de = document.documentElement;
    try { (de.requestFullscreen ? de.requestFullscreen({ navigationUI: 'hide' }) : Promise.reject()).then(() => screen.orientation && screen.orientation.lock ? screen.orientation.lock('landscape') : null).catch(() => {}); } catch (e) {}
  }

  /* ---------- 상태 ---------- */
  const data = () => api.data('aping');
  let hero = Math.max(0, Math.min(3, data().hero | 0)), unlocked = Math.max(1, Math.min(LAST, data().lvl || 1)), pickStage = unlocked;
  let state = 'menu', t = 0, last = 0, raf = 0, stage = 1, score = 0, stageScore0 = 0, stars = 0;
  let P, enemies, ebul, bul, items, plats, deco, fx, pops, spawns, friends, boss, door, camX = 0, lenX = 2400, arena = 0, gauge = 0;
  let buffs = {}, shootCd = 0, keys = {}, joyX = 0, atkHeld = false, jumpQ = false, bannerT = 0, talkT = 0, seed = 1;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const H = () => HEROES[hero];

  function buildStage(s) {
    seed = 1000 + s * 7919;
    enemies = []; ebul = []; bul = []; items = []; plats = []; deco = []; fx = []; pops = []; spawns = []; friends = []; boss = null; buffs = {}; gauge = Math.min(gauge, 60);
    const bossSt = true, w = Math.ceil(s / 5), si = (s - 1) % 5 + 1;
    lenX = 1300 + si * 170 + w * 220; arena = lenX;
    // 장식 (뒤쪽)
    for (let x = 140; x < lenX + 400; x += 240 + rnd() * 260) deco.push({ k: DECO[Math.floor(rnd() * DECO.length)], x });
    // 발판과 별
    for (let x = 520; x < (bossSt ? arena - 200 : lenX - 300); x += 420 + rnd() * 380) {
      const big = rnd() < .6, y = 205 + rnd() * 50, w = big ? 112 : 78;
      plats.push({ k: big ? 'p_isle' : 'p_isle2', x, y, w });
      for (let i = 0; i < (big ? 3 : 2); i++) items.push({ k: 'i_star', x: x - w / 2 + 22 + i * 34, y: y - 28 });
      if (rnd() < .55) { const pool = ['i_heart', 'i_crown', 'i_wing', 'i_potion', 'i_bag', 'i_chest', 'i_gem', 'i_shield', 'i_watch', 'i_magnet', 'i_badge']; items.push({ k: pool[Math.floor(rnd() * pool.length)], x, y: y - 64 }); }
    }
    // 땅 위 별 무지개길
    for (let x = 360; x < (bossSt ? arena - 100 : lenX - 200); x += 520 + rnd() * 300) for (let i = 0; i < 5; i++) items.push({ k: 'i_star', x: x + i * 30, y: GROUND - 30 - Math.sin(i / 4 * Math.PI) * 46 });
    // 적 배치
    const pool = STG[s - 1].pool;
    for (let x = 620; x < arena - 150; x += 240 + rnd() * 230 - Math.min(s, 10) * 9) {
      const n = 1 + (rnd() < .14 + s * .03 ? 1 : 0);
      for (let i = 0; i < n; i++) { const type = pool[Math.floor(rnd() * pool.length)]; spawns.push({ type, x: x + i * 70 }); }
    }
    door = null;
    P = { x: 200, y: GROUND, vx: 0, vy: 0, on: true, face: 1, inv: 0, hp: 5, jumps: 0, hurtT: -9, shootT: -9, max: 5, runPh: 0, airT: 0, landT: -9, deathT: -9, anim: 'idle' };
    camX = 0;
  }
  function addEnemy(type, x, y) {
    const d = EN[type], e = { type, d, x, y: y ?? (d.fly ? 150 + rnd() * 70 : GROUND), by: 0, vx: 0, vy: 0, hp: Math.ceil(d.hp * (1 + (stage - 1) * .07)), t0: t, face: -1, flash: -9, cd: 1 + rnd() * 1.5 };
    e.by = e.y; enemies.push(e); return e;
  }

  /* ---------- HUD ---------- */
  function hud() {
    K('hearts').innerHTML = Array.from({ length: P.max }, (_, i) => `<img src="${pic('ui_heart')}" class="${i < P.hp ? '' : 'off'}" alt="">`).join('');
    K('hearts').setAttribute('aria-label', `하트 ${P.hp}개`);
    K('gfill').style.width = gauge + '%'; K('gauge').classList.toggle('full', gauge >= 100);
    const sk = q('[data-b=skill]'); sk.classList.toggle('off', gauge < 100); sk.classList.toggle('full', gauge >= 100);
    K('score').textContent = score.toLocaleString('ko-KR');
    if (boss) K('bfill').style.width = Math.max(0, boss.hp / boss.max * 100) + '%';
  }
  function stageBanner(a, b, ms = 1800) { const e = K('stg'); e.innerHTML = `${a}${b ? `<small>${b}</small>` : ''}`; e.classList.add('on'); clearTimeout(bannerT); bannerT = setTimeout(() => e.classList.remove('on'), ms); }
  function talk() { K('talkav').src = pic(H().av); const e = K('talk'); e.classList.add('on'); clearTimeout(talkT); talkT = setTimeout(() => e.classList.remove('on'), 2600); }
  function pop(x, y, txt, col = '#fff') { pops.push({ x, y, txt, col, t0: t }); }
  const addScore = n => { score += n; };
  const addGauge = n => { gauge = Math.min(100, gauge + n); };

  /* ---------- 메뉴 ---------- */
  function showMenu(html, dim) { const m = K('menu'); m.className = 'menu' + (dim ? ' dim' : ''); K('card').innerHTML = html; m.hidden = false; K('ctl').style.visibility = 'hidden'; q('.hud').style.visibility = 'hidden'; (K('card').querySelector('[data-focus]') || K('card').querySelector('button'))?.focus({ preventScroll: true }); }
  function hideMenu() { K('menu').hidden = true; K('ctl').style.visibility = ''; q('.hud').style.visibility = ''; }
  function menu() {
    state = 'menu'; unlocked = Math.max(1, Math.min(LAST, data().lvl || 1)); pickStage = Math.max(1, Math.min(pickStage, unlocked)); const pw = Math.ceil(pickStage / 5);
    K('boss').hidden = true; K('quest').classList.remove('on');
    showMenu(`<div class="ttl">
      <div class="logo" aria-label="캐치 아인핑"><span class="o" aria-hidden="true">캐치 아인핑</span><span class="w" aria-hidden="true">캐치 아인핑</span><span class="f" aria-hidden="true">캐치 아인핑</span></div>
      <p class="tag">아인핑을 골라 사랑왕국의 평화를 지켜 주세요!</p>
      <div class="heroes" role="group" aria-label="아인핑 고르기">${HEROES.map((h, i) => `<button type="button" data-h="${i}" aria-pressed="${i === hero}"><img src="${pic(h.k)}" alt=""><b>${h.n}</b><small>${h.d}</small></button>`).join('')}</div>
      <div class="row"><div class="stages wt" role="group" aria-label="월드 고르기">${[1, 2, 3].map(w => `<button type="button" data-w="${w}" aria-pressed="${w === pw}" ${(w - 1) * 5 + 1 > unlocked ? 'disabled' : ''}>월드 ${w}</button>`).join('')}</div><div class="stages" role="group" aria-label="스테이지 고르기">${[1, 2, 3, 4, 5].map(i => { const s = (pw - 1) * 5 + i; return `<button type="button" data-s="${s}" aria-pressed="${s === pickStage}" ${s > unlocked ? 'disabled' : ''} aria-label="스테이지 ${lab(s)}${i === 5 ? ' 마녀 여왕' : ''}${s > unlocked ? ' 잠김' : ''}">${lab(s)}${i === 5 ? '★' : ''}</button>`; }).join('')}</div>
      <button class="go" type="button" data-a="start" data-focus>모험 시작!</button></div></div>`);
  }
  K('card').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    sfx.tone([880], .03, 'square', .04);
    if (b.dataset.h) { hero = +b.dataset.h; api.save('aping', { hero }); K('card').querySelectorAll('[data-h]').forEach(x => x.setAttribute('aria-pressed', x === b)); return; }
    if (b.dataset.w) { pickStage = Math.min(unlocked, (+b.dataset.w - 1) * 5 + 5); menu(); return; }
    if (b.dataset.s) { pickStage = +b.dataset.s; K('card').querySelectorAll('[data-s]').forEach(x => x.setAttribute('aria-pressed', x === b)); return; }
    const a = b.dataset.a;
    if (a === 'start') { tryLandscape(); score = 0; P = null; startStage(pickStage); }
    else if (a === 'next') startStage(stage + 1);
    else if (a === 'retry') { score = stageScore0; P = null; startStage(stage); }
    else if (a === 'resume') { hideMenu(); state = 'play'; last = 0; }
    else if (a === 'mute') { sfx.on = !sfx.on; try { localStorage.setItem('choi-mute', sfx.on ? '0' : '1'); } catch (_) {} b.textContent = sfx.on ? '소리 끄기' : '소리 켜기'; }
    else if (a === 'menu') { record(); menu(); }
    else if (a === 'quit') { record(); api.exit(); }
  });
  function record() { if (score > 0 && !recorded) { recorded = true; api.result('aping', score, { lvl: unlocked, hero }); } }
  let recorded = false;
  function startStage(s) {
    stage = s; stageScore0 = score; recorded = false; buildStage(s);
    hideMenu(); state = 'play'; last = 0; t = 0;
    K('boss').hidden = true; K('quest').classList.remove('on');
    q('.av').src = pic(H().av);
    hud(); stageBanner(`STAGE ${lab(s)}`, STG[s - 1].boss === 'queen' ? '끝에서 마녀 여왕이 기다리고 있어요' : `끝까지 가면 ${BOSS_NAME[STG[s - 1].boss]}이 나타나요!`);
    sfx.tone([523, 659, 784], .09, 'triangle', .1);
  }
  function pause() {
    if (state !== 'play') return; state = 'pause';
    showMenu(`<div class="pan"><h3>잠깐 멈춤</h3><p>STAGE ${lab(stage)} · 별 점수 ${score.toLocaleString('ko-KR')}</p><div class="row"><button class="go" data-a="resume" data-focus>계속하기</button></div><div class="row"><button class="sub" data-a="mute">${sfx.on ? '소리 끄기' : '소리 켜기'}</button><button class="sub" data-a="menu">처음 화면</button><button class="sub" data-a="quit">그만하기</button></div></div>`, true);
  }
  q('[data-a=pause]').addEventListener('click', pause);
  const onVis = () => { if (document.hidden) pause(); };
  document.addEventListener('visibilitychange', onVis);

  /* ---------- 조작 ---------- */
  const joy = K('joy'), knob = K('knob'); let joyId = null, joyC = null;
  joy.addEventListener('pointerdown', e => { e.preventDefault(); joyId = e.pointerId; const r = joy.getBoundingClientRect(); const c = toLocal({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }); joyC = c; try { joy.setPointerCapture(e.pointerId); } catch (_) {} joyMove(e); });
  function joyMove(e) {
    if (e.pointerId !== joyId) return;
    const p = toLocal(e), R = joy.offsetWidth * .34; let dx = p.x - joyC.x, dy = p.y - joyC.y; const d = Math.hypot(dx, dy); if (d > R) { dx *= R / d; dy *= R / d; }
    knob.style.transform = `translate(${dx}px,${dy}px)`; joyX = Math.abs(dx) < R * .18 ? 0 : dx / R;
    if (dy < -R * .7 && !joyUp) { joyUp = true; jumpQ = true; } if (dy > -R * .4) joyUp = false;
  }
  let joyUp = false;
  joy.addEventListener('pointermove', joyMove);
  const joyEnd = e => { if (e.pointerId !== joyId) return; joyId = null; joyX = 0; joyUp = false; knob.style.transform = ''; };
  joy.addEventListener('pointerup', joyEnd); joy.addEventListener('pointercancel', joyEnd);
  root.querySelectorAll('[data-b]').forEach(b => {
    const k = b.dataset.b;
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('dn'); try { b.setPointerCapture(e.pointerId); } catch (_) {} if (k === 'jump') jumpQ = true; if (k === 'atk') { atkHeld = true; shootCd = 0; } if (k === 'skill') skill(); });
    const up = () => { b.classList.remove('dn'); if (k === 'atk') atkHeld = false; };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
  });
  const kd = e => {
    const k = e.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'a', 'd'].includes(k)) { keys[k] = true; e.preventDefault(); }
    if ([' ', 'arrowup', 'w'].includes(k) && !e.repeat) { jumpQ = true; e.preventDefault(); }
    if (['j', 'z', 'enter'].includes(k) && state === 'play') { atkHeld = true; e.preventDefault(); }
    if (['k', 'x'].includes(k) && !e.repeat) skill();
    if (k === 'escape' || k === 'p') pause();
  };
  const ku = e => { const k = e.key.toLowerCase(); keys[k] = false; if (['j', 'z', 'enter'].includes(k)) atkHeld = false; };
  window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);

  /* ---------- 친구 부르기 (스킬) ---------- */
  function skill() {
    if (state !== 'play' || gauge < 100) return;
    gauge = 0; buffs.friends = t + 9; talk();
    friends = HEROES.map((h, i) => i).filter(i => i !== hero).map((i, n) => ({ k: HEROES[i].k, x: P.x - 40, y: P.y - 80, n, cd: n * .15 }));
    fx.push({ k: 'f_rainbow', x: camX + GW / 2, y: 150, t0: t, life: 1.2, s: 2.6, rb: 1 });
    ebul = []; enemies.forEach(e => { if (e.x < camX + GW + 20) hurtEnemy(e, 3, true); });
    if (boss && boss.in) hurtBoss(6);
    sfx.tone([523, 659, 784, 1046, 1318], .07, 'triangle', .12); hud();
  }

  /* ---------- 진행 ---------- */
  function shoot() {
    const pw = H().pow, tri = t < (buffs.badge || 0);
    const mk = (vy) => bul.push({ k: 'f_heart', x: P.x + P.face * 26, y: P.y - 54, vx: P.face * 560, vy, dmg: pw, t0: t, face: P.face });
    mk(0); if (tri) { mk(-150); mk(150); }
    P.shootT = t; sfx.tone([1046, 1568], .035, 'triangle', .05);
  }
  function hurtEnemy(e, dmg, fromSkill) {
    e.hp -= dmg; e.flash = t;
    if (e.hp <= 0 && !e.dead) {
      e.dead = true; e.dyingT = t; addScore(e.d.pts); addGauge(fromSkill ? 0 : 10);
      fx.push({ k: 'f_burst', x: e.x, y: e.y - e.d.h / 2, t0: t, life: .45, s: .7 });
      for (let i = 0; i < 8; i++) { const a = Math.random() * 6.28, v = 80 + Math.random() * 120; fx.push({ star: 1, x: e.x, y: e.y - e.d.h / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t0: t, life: .6, col: ['#ffe45c', '#ff8fd0', '#fff', '#9fe3ff'][i % 4] }); }
      pop(e.x, e.y - e.d.h - 8, '+' + e.d.pts, '#ffe45c');
      if (Math.random() < .22) items.push({ k: Math.random() < .3 ? 'i_heart' : Math.random() < .5 ? 'i_gem' : 'i_star', x: e.x, y: Math.min(GROUND - 20, e.y - 20), vy: -200, fall: 1 });
      sfx.noise(.1, .14, 2400); sfx.tone([784, 1175], .05, 'square', .06); hud();
    } else if (!e.dead) sfx.tone([660], .03, 'square', .04);
  }
  function hurtBoss(d) {
    if (!boss || boss.dead || !boss.in) return;
    boss.hp -= d; boss.flash = t; addScore(10);
    if (boss.hp <= 0) {
      boss.dead = true; boss.deadT = t; ebul = []; enemies.forEach(e => hurtEnemy(e, 99, true));
      for (let i = 0; i < 8; i++) setTimeout(() => { if (!boss) return; fx.push({ k: i % 2 ? 'f_burst' : 'f_bigheart', x: boss.x + (Math.random() - .5) * boss.W, y: boss.y - 30 - Math.random() * boss.H * .7, t0: t, life: .6, s: 1.1 }); sfx.noise(.3, .3, 600); }, i * 180);
      addScore(boss.kind === 'queen' ? 3000 : 1200); sfx.tone([523, 659, 784, 1046, 1318, 1568], .1, 'triangle', .14);
      setTimeout(() => { if (state !== 'play') return; if (stage >= LAST) ending(); else clearStage(); }, 2200);
    }
    hud();
  }
  function hurtPlayer(src) {
    if (t < P.inv || t < (buffs.shield || 0) || state !== 'play') return;
    P.hp--; P.inv = t + 1.6; P.hurtT = t; P.vy = -280; P.vx = (src != null ? Math.sign(P.x - src) || -1 : -P.face) * 220; P.on = false;
    sfx.tone([330, 220], .1, 'sawtooth', .07); hud();
    if (P.hp <= 0) { P.deathT = t; state = 'over'; sfx.tone([523, 415, 330, 262], .16, 'triangle', .1); setTimeout(fail, 1500); }
  }
  function fail() {
    record();
    showMenu(`<div class="pan"><div class="squad"><img src="${pic(H().k)}" alt="" style="filter:grayscale(.5)"></div><h3>앗, 쓰러졌어요</h3><p>괜찮아요! 다시 힘을 내서 도전해요.<br>STAGE ${lab(stage)}</p><div class="row"><button class="go" data-a="retry" data-focus>다시 도전</button><button class="sub" data-a="menu">처음 화면</button><button class="sub" data-a="quit">그만하기</button></div></div>`, true);
  }
  function clearStage() {
    if (state !== 'play') return;
    state = 'clear'; if (stage >= unlocked && stage < LAST) unlocked = stage + 1; api.save('aping', { lvl: Math.max(data().lvl || 1, unlocked), hero });
    sfx.tone([523, 659, 784, 1046], .12, 'triangle', .12);
    setTimeout(() => showMenu(`<div class="pan"><div class="squad"><img src="${pic(H().k)}" alt=""></div><h3>STAGE ${lab(stage)} 클리어!</h3><p>별 점수 ${score.toLocaleString('ko-KR')}<br>${stage % 5 === 0 ? `마녀 여왕이 도망쳤어요! 월드 ${Math.ceil(stage / 5) + 1}로 쫓아가요!` : STG[stage].boss === 'queen' ? '다음은 마녀 여왕이 기다리는 곳이에요!' : '다음 길도 같이 가 봐요!'}</p><div class="row"><button class="go" data-a="next" data-focus>다음 스테이지</button><button class="sub" data-a="menu">처음 화면</button></div></div>`, true), 500);
  }
  function ending() {
    state = 'end'; unlocked = LAST; api.save('aping', { lvl: LAST, hero }); record();
    const order = [hero, ...[0, 1, 2, 3].filter(i => i !== hero)];
    showMenu(`<div class="pan"><div class="squad">${order.map((i, n) => `<img src="${pic(HEROES[i].k)}" alt="" style="height:calc(var(--u)*${n ? 17 : 24})">`).join('')}</div><h3 style="font-size:calc(var(--u)*8.4)">사랑왕국에 평화가 찾아왔어요!</h3><p>${H().n}와 친구들이 마녀 여왕을 물리쳤어요.<br>별 점수 ${score.toLocaleString('ko-KR')}</p><div class="row"><button class="go" data-a="menu" data-focus>처음 화면</button><button class="sub" data-a="quit">그만하기</button></div></div>`, true);
  }

  function solid(px, py, oy, vy) { // 발판 위에 서기
    if (vy < 0) return null;
    for (const p of plats) if (Math.abs(px - p.x) < p.w / 2 - 4 && oy <= p.y + 2 && py >= p.y) return p.y;
    return py >= GROUND ? GROUND : null;
  }
  function update(dt) {
    const h = H(), slow = t < (buffs.watch || 0) ? .45 : 1;
    // 이동
    const ax = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0) || joyX;
    const target = ax * 190 * h.spd;
    if (t - P.hurtT > .35) P.vx += (target - P.vx) * Math.min(1, dt * (P.on ? 14 : 6));
    if (ax) P.face = Math.sign(ax);
    if (jumpQ) {
      jumpQ = false;
      const fly = t < (buffs.wing || 0);
      if (P.on || P.jumps < (fly ? 4 : 2)) { P.vy = -560 * h.jump * (P.on ? 1 : .88); P.jumps = P.on ? 1 : P.jumps + 1; P.on = false; sfx.tone([523, 784], .05, 'triangle', .06); for (let i = 0; i < 5; i++) fx.push({ star: 1, x: P.x + (Math.random() - .5) * 30, y: P.y, vx: (Math.random() - .5) * 80, vy: 20, t0: t, life: .4, col: '#fff' }); }
    }
    const oy = P.y;
    P.vy += 1500 * dt * (t < (buffs.wing || 0) && P.vy > 0 ? .35 : 1); P.vy = Math.min(P.vy, 900);
    P.x += P.vx * dt; P.y += P.vy * dt;
    const minX = arena && P.x > arena ? arena + 30 : camX + 26;
    P.x = Math.max(minX, Math.min(P.x, (arena ? arena + GW - 30 : lenX + 120)));
    const g = solid(P.x, P.y, oy, P.vy); if (g != null) { P.y = g; P.vy = 0; if (!P.on) { P.on = true; P.jumps = 0; if (t - P.airT > .18) P.landT = t; } } else { if (P.on) P.airT = t; P.on = false; }
    P.runPh += dt * (7 + Math.abs(P.vx) / 15);
    if (P.y > GH + 80) { P.y = GROUND; P.vy = 0; hurtPlayer(); }
    // 카메라
    if (arena && P.x > arena - 40) camX += (Math.min(arena, Math.max(0, P.x - GW * .36)) - camX) * Math.min(1, dt * 4);
    else camX = Math.max(camX, Math.min(P.x - GW * .36, (arena || lenX + 160) - GW * (arena ? 0 : .7)));
    if (arena && (camX > arena - 2 || boss)) camX = arena;
    // 공격
    shootCd -= dt; if (atkHeld && shootCd <= 0) { shoot(); shootCd = .26; }
    // 적 등장
    for (const s of spawns) if (!s.on && s.x < camX + GW + 80) { s.on = true; addEnemy(s.type, s.x); }
    // 보스 등장
    if (arena && !boss && camX >= arena - 1) {
      boss = makeBoss();
      K('boss').hidden = false; K('quest').classList.add('on'); setTimeout(() => K('quest').classList.remove('on'), 2600);
      stageBanner('보스 등장!', boss.kind === 'queen' ? '마녀 여왕을 물리치고 사랑왕국을 지켜요' : `${boss.name}을 물리쳐요!`, 2000); sfx.tone([220, 196, 220, 196], .2, 'square', .07); hud();
    }
    // 내 총알
    for (const b of bul) {
      b.x += b.vx * dt; b.y += b.vy * dt;
      for (const e of enemies) if (!e.dead && Math.abs(b.x - e.x) < e.d.h * .45 && Math.abs(b.y - (e.y - e.d.h / 2)) < e.d.h * .5) { b.dead = true; hurtEnemy(e, b.dmg); break; }
      if (!b.dead && boss && boss.in && !boss.dead && Math.abs(b.x - boss.x) < boss.W * .5 && b.y > boss.y - boss.H && b.y < boss.y - 5) { b.dead = true; hurtBoss(b.dmg); fx.push({ k: 'f_burst', x: b.x, y: b.y, t0: t, life: .25, s: .35 }); }
    }
    bul = bul.filter(b => !b.dead && Math.abs(b.x - P.x) < GW && t - b.t0 < 1.4);
    // 친구들
    if (t < (buffs.friends || 0)) {
      friends.forEach(f => {
        const tx = P.x - 50 - f.n * 26, ty = P.y - 110 - f.n * 42 + Math.sin(t * 3 + f.n) * 8;
        f.x += (tx - f.x) * Math.min(1, dt * 5); f.y += (ty - f.y) * Math.min(1, dt * 5);
        f.cd -= dt;
        if (f.cd <= 0) { f.cd = .42; f.shootT = t; let tgt = null, bd = 1e9; enemies.forEach(e => { if (!e.dead && e.x > camX && e.x < camX + GW) { const d = Math.hypot(e.x - f.x, e.y - f.y); if (d < bd) { bd = d; tgt = e; } } }); const ty2 = tgt ? tgt.y - tgt.d.h / 2 : boss && boss.in ? boss.y - 110 : f.y; const tx2 = tgt ? tgt.x : boss && boss.in ? boss.x : f.x + 400; const a = Math.atan2(ty2 - f.y, tx2 - f.x); bul.push({ k: 'f_star', x: f.x, y: f.y, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, dmg: 1, t0: t, face: 1 }); }
      });
    } else friends = [];
    // 적
    for (const e of enemies) {
      if (e.dead) continue;
      const d = e.d, a = t - e.t0, toP = Math.sign(P.x - e.x) || -1; e.face = toP;
      if (d.ai === 'walk') e.x += toP * d.spd * dt * slow;
      if (d.ai === 'hop') { e.cd -= dt * slow; if (e.y >= GROUND && e.cd <= 0) { e.vy = -380; e.vx = toP * d.spd * 1.4; e.cd = 1.1; } e.vy += 1300 * dt; e.y += e.vy * dt * slow; e.x += e.vx * dt * slow; if (e.y >= GROUND) { e.y = GROUND; e.vy = 0; e.vx = 0; } }
      if (d.ai === 'float') { e.x += toP * d.spd * dt * slow; e.y = e.by + Math.sin(a * 2.2) * 26; }
      if (d.ai === 'swoop') { const dx = Math.abs(P.x - e.x); e.x += toP * d.spd * dt * slow; e.y += ((dx < 200 ? P.y - 40 : e.by) - e.y) * Math.min(1, dt * (dx < 200 ? 2.4 : 1.2)) * slow; }
      if (d.ai === 'jump') { e.cd -= dt * slow; if (e.y >= GROUND && e.cd <= 0) { e.vy = -520; e.cd = 1.4; } e.vy += 1300 * dt; e.y += e.vy * dt * slow; e.x += toP * d.spd * dt * slow * (e.y < GROUND ? 1 : .3); if (e.y >= GROUND) { e.y = GROUND; e.vy = 0; } }
      if (d.ai === 'roll') { e.x -= d.spd * dt * slow; e.rotA = (e.rotA || 0) - dt * 6 * slow; }
      if (d.ai === 'turret' || d.ai === 'shooter') {
        if (d.ai === 'shooter') { e.x += toP * d.spd * dt * slow * (Math.abs(P.x - e.x) > 160 ? 1 : -.4); if (d.fly) e.y = e.by + Math.sin(a * 1.6) * 20; }
        e.cd -= dt * slow;
        if (e.cd <= 0 && Math.abs(P.x - e.x) < GW * .8) { e.atkT = t; e.cd = d.ai === 'turret' ? 2.4 : 2.8; const ang = Math.atan2(P.y - 50 - (e.y - d.h / 2), P.x - e.x); ebul.push({ x: e.x, y: e.y - d.h / 2, vx: Math.cos(ang) * 170, vy: Math.sin(ang) * 170, r: 9, col: d.ai === 'turret' ? '#ff6fb5' : '#7a3fc8' }); }
      }
      if (e.x < camX - 120) e.dead = true;
      // 밟기 / 부딪히기
      const ex = Math.abs(P.x - e.x), top = e.y - d.h;
      if (ex < d.h * .55 && P.y > top && P.y - 80 < e.y) {
        if (P.vy > 60 && oy <= top + 14 && !d.spike) { hurtEnemy(e, 3); P.vy = -430; P.jumps = 1; addGauge(4); fx.push({ k: 'f_burst', x: e.x, y: top + 6, t0: t, life: .3, s: .45 }); }
        else if (!(ex > d.h * .45)) hurtPlayer(e.x);
      }
    }
    enemies = enemies.filter(e => !e.dead || (e.dyingT && t - e.dyingT < .6));
    // 보스
    if (boss && !boss.dead && boss.kind === 'giant') giantAct(dt, slow, oy);
    else if (boss && !boss.dead) {
      const a = t - boss.t0, bx = arena + GW * .68;
      if (a < 2.2) { boss.x = bx + (1 - a / 2.2) * 260; boss.y = 290; }
      else { boss.in = true; boss.x = bx + Math.sin(a * .7) * 60; boss.y = 290 - Math.abs(Math.sin(a * .9)) * 30; }
      if (boss.in) {
        boss.cd -= dt * slow;
        if (boss.cd <= 0) {
          const pat = boss.pat++ % 3, hard = boss.hp < boss.max / 2;
          if (pat === 0) { const n = hard ? 7 : 5; for (let i = 0; i < n; i++) { const ang = Math.atan2(P.y - 60 - (boss.y - 150), P.x - boss.x) + (i - (n - 1) / 2) * .16; ebul.push({ x: boss.x - 40, y: boss.y - 150, vx: Math.cos(ang) * 190, vy: Math.sin(ang) * 190, r: 11, col: '#8a3fe0' }); } }
          if (pat === 1) { for (let i = 0; i < Math.min(hard ? 3 : 2, 4 - enemies.length); i++) { const e = addEnemy(i % 2 ? 'blob' : 'bat', boss.x - 60 - i * 40, i % 2 ? undefined : 120 + i * 50); e.by = e.y; } }
          if (pat === 2) { for (let i = 0; i < (hard ? 2 : 1); i++) fx.push({ k: 'f_circle', warn: 1, x: P.x + i * 120 * (Math.random() < .5 ? -1 : 1), y: GROUND - 6, t0: t, life: 1.4, s: .9 }); }
          boss.cd = hard ? 1.7 : 2.3; sfx.tone([294, 247], .1, 'sawtooth', .05);
        }
        if (Math.abs(P.x - boss.x) < 70 && P.y > boss.y - 200) hurtPlayer(boss.x);
      }
    }
    // 적 총알
    for (const b of ebul) { b.x += b.vx * dt * slow; b.y += b.vy * dt * slow; if (Math.hypot(b.x - P.x, b.y - (P.y - 46)) < b.r + 20) { b.dead = true; hurtPlayer(b.x); } }
    ebul = ebul.filter(b => !b.dead && b.x > camX - 60 && b.x < camX + GW + 60 && b.y < GH + 30 && b.y > -40);
    // 바닥 마법진
    for (const f of fx) if (f.warn && !f.hit && t - f.t0 > 1) { f.hit = true; if (Math.abs(P.x - f.x) < 52 && P.y > GROUND - 120) hurtPlayer(f.x); sfx.noise(.25, .25, 900); }
    // 아이템
    const mag = t < (buffs.magnet || 0);
    for (const it of items) {
      if (it.fall) { it.vy += 900 * dt; it.y += it.vy * dt; if (it.y >= GROUND - 20) { it.y = GROUND - 20; it.vy = 0; it.fall = 0; } }
      const dx = P.x - it.x, dy = (P.y - 46) - it.y, d = Math.hypot(dx, dy);
      if (mag && it.k === 'i_star' && d < 230) { it.x += dx * dt * 6; it.y += dy * dt * 6; }
      if (d < 38) { it.got = true; pickup(it); }
    }
    items = items.filter(i => !i.got);
    // 문
    if (door && Math.abs(P.x - door.x) < 40 && state === 'play') clearStage();
    fx = fx.filter(f => t - f.t0 < f.life);
    pops = pops.filter(p => t - p.t0 < .9);
  }
  function makeBoss() {
    const def = STG[stage - 1], w = Math.ceil(stage / 5);
    if (def.boss === 'queen') { const hp = [60, 85, 110][w - 1]; return { kind: 'queen', name: BOSS_NAME.queen, x: arena + GW - 150, y: 280, hp, max: hp, t0: t, cd: 2.2, pat: 0, flash: -9, in: false, W: 140, H: 210 }; }
    const d = EN[def.boss], fly = !!d.fly, H = fly ? 118 : d.ai === 'roll' ? 110 : 140, hp = Math.round(20 + stage * 4.5);
    return { kind: 'giant', type: def.boss, d, name: BOSS_NAME[def.boss], x: arena + GW + 120, y: fly ? 200 : GROUND, by: 190, vy: 0, vx: 0, dir: -1, hp, max: hp, t0: t, cd: 2, pat: 0, flash: -9, in: false, W: H * .8, H, face: -1, hopCd: 1.2, atkT: -9 };
  }
  function giantAct(dt, slow, oy) {
    const a = t - boss.t0, home = arena + GW * .68, ai = boss.d.ai, fly = !!boss.d.fly, hard = boss.hp < boss.max / 2;
    if (!boss.in) { boss.x += (home - boss.x) * Math.min(1, dt * 2.2); if (a > 1.6) boss.in = true; return; }
    boss.face = Math.sign(P.x - boss.x) || -1;
    if (fly) { boss.x = home + Math.sin(a * .8) * GW * .18; boss.y = boss.by + Math.sin(a * 1.7) * 34; }
    else if (ai === 'hop' || ai === 'jump') {
      boss.hopCd -= dt * slow;
      if (boss.y >= GROUND && boss.hopCd <= 0) { boss.vy = ai === 'jump' ? -640 : -500; boss.vx = Math.sign(P.x - boss.x) * 130; boss.hopCd = hard ? 1.2 : 1.7; }
      boss.vy += 1300 * dt; boss.y += boss.vy * dt * slow; boss.x += boss.vx * dt * slow;
      if (boss.y >= GROUND) { if (boss.vy > 350) { sfx.noise(.25, .3, 300); for (const dx of [-1, 1]) ebul.push({ x: boss.x + dx * 40, y: GROUND - 12, vx: dx * 190, vy: 0, r: 10, col: '#7ab8ff' }); } boss.y = GROUND; boss.vy = 0; boss.vx = 0; }
    }
    else if (ai === 'roll') { boss.x += boss.dir * (hard ? 210 : 160) * dt * slow; if (boss.x < arena + 70) boss.dir = 1; if (boss.x > arena + GW - 70) boss.dir = -1; boss.face = boss.dir; }
    else if (ai !== 'turret') boss.x += Math.sign(P.x - boss.x) * Math.max(30, (boss.d.spd || 50) * .55) * dt * slow;
    boss.x = Math.max(arena + 60, Math.min(arena + GW - 60, boss.x));
    boss.cd -= dt * slow;
    if (boss.cd <= 0) {
      const pat = boss.pat++ % 3, cy = boss.y - boss.H * .55; boss.atkT = t;
      if (pat === 0) { const n = hard ? 5 : 3; for (let i = 0; i < n; i++) { const ang = Math.atan2(P.y - 50 - cy, P.x - boss.x) + (i - (n - 1) / 2) * .2; ebul.push({ x: boss.x, y: cy, vx: Math.cos(ang) * 180, vy: Math.sin(ang) * 180, r: 10, col: '#c050ff' }); } }
      if (pat === 1) { const pool = STG[stage - 1].pool; for (let i = 0; i < Math.min(hard ? 2 : 1, 3 - enemies.length); i++) addEnemy(pool[Math.floor(Math.random() * pool.length)], boss.x - 70 - i * 50); }
      if (pat === 2) fx.push({ k: 'f_circle', warn: 1, x: P.x, y: GROUND - 6, t0: t, life: 1.4, s: .9 });
      boss.cd = hard ? 1.9 : 2.6; sfx.tone([294, 247], .1, 'sawtooth', .05);
    }
    // 밟으면 아파요 (가시몬은 빼고), 그냥 부딪히면 내가 아파요
    const near = Math.abs(P.x - boss.x) < boss.W * .42, top = boss.y - boss.H;
    if (near && P.y > top && P.y - 90 < boss.y) {
      if (P.vy > 60 && oy <= top + 18 && !boss.d.spike) { hurtBoss(4); P.vy = -520; P.jumps = 1; fx.push({ k: 'f_burst', x: boss.x, y: top + 10, t0: t, life: .3, s: .6 }); }
      else hurtPlayer(boss.x);
    }
  }
  function bossPose() {
    const A = EANIM[boss.d.a], n = k => (A[k] || A.idle).length, ai = boss.d.ai, ph = t - boss.t0;
    if (boss.dead) return ['death', Math.min(n('death') - 1, Math.floor((t - boss.deadT) * 6))];
    if (A.hit && t - boss.flash < .2) return ['hit', Math.min(n('hit') - 1, Math.floor((t - boss.flash) * 12))];
    if (A.atk && boss.type !== 'mush' && t - boss.atkT < .45) return ['atk', Math.min(n('atk') - 1, Math.floor((t - boss.atkT) * 11))];
    if ((ai === 'hop' || ai === 'jump') && boss.y < GROUND - 1) return ['jump', boss.vy < -160 ? 1 : boss.vy < 160 ? 2 : 3];
    if (ai === 'turret' || ((ai === 'hop' || ai === 'jump') && boss.y >= GROUND)) return ['idle', Math.floor(ph * 5) % n('idle')];
    return ['run', Math.floor(ph * (ai === 'roll' ? 12 : 7)) % n('run')];
  }
  function pickup(it) {
    const k = it.k;
    if (k === 'i_star') { addScore(10); stars++; addGauge(2); sfx.tone([1318, 1760], .03, 'square', .04); hud(); return; }
    const say = (txt, col) => pop(it.x, it.y - 20, txt, col);
    if (k === 'i_heart') { if (P.hp < P.max) P.hp++; else addScore(200); say('하트 +1', '#ff5fa8'); }
    if (k === 'i_crown') { addScore(500); say('+500', '#ffe45c'); }
    if (k === 'i_bag') { addScore(150); say('+150', '#ffe45c'); }
    if (k === 'i_gem') { addScore(250); say('+250', '#9fe3ff'); }
    if (k === 'i_chest') { addScore(300); for (let i = 0; i < 6; i++) items.push({ k: 'i_star', x: it.x + (i - 2.5) * 22, y: it.y - 30, vy: -260 - i * 20, fall: 1 }); say('보물이다!', '#ffe45c'); }
    if (k === 'i_wing') { buffs.wing = t + 8; say('훨훨 날개! 8초', '#fff'); }
    if (k === 'i_potion') { gauge = 100; say('친구 부르기 준비 완료!', '#ff8fd0'); }
    if (k === 'i_shield') { buffs.shield = t + 6; say('방패 6초', '#9fe3ff'); }
    if (k === 'i_watch') { buffs.watch = t + 6; say('적이 느려져요', '#fff'); }
    if (k === 'i_magnet') { buffs.magnet = t + 10; say('별 자석!', '#ffe45c'); }
    if (k === 'i_badge') { buffs.badge = t + 10; say('하트 세 갈래!', '#ff8fd0'); }
    sfx.tone([660, 880, 1175], .06, 'triangle', .1); hud();
  }

  /* ---------- 그리기 ---------- */
  function spr(c, k, x, y, h, flip, alpha = 1, rotA = 0, sq = 1) {
    const a = ATLAS[k]; if (!a || !atlasImg) return;
    const w = h * a[2] / a[3];
    c.save(); c.translate(x, y); if (rotA) c.rotate(rotA); if (flip) c.scale(-1, 1); c.scale(1 / sq, sq); if (alpha !== 1) c.globalAlpha = alpha;
    c.drawImage(atlasImg, a[0], a[1], a[2], a[3], -w / 2, -h, w, h); c.restore();
  }
  /* 주인공 움직임: 상황에 맞는 동작을 고르고, 동작이 바뀌면 첫 장면부터 이어서 */
  function heroPose() {
    let an, fi = 0;
    if (P.hp <= 0) { an = 'death'; fi = Math.min(4, Math.floor((t - P.deathT) * 9)); }
    else if (t - P.hurtT < .42) { an = 'hit'; fi = Math.min(3, Math.floor((t - P.hurtT) * 11)); }
    else if (!P.on) { an = 'jump'; fi = t - P.airT < .07 ? 0 : P.vy < -160 ? 1 : P.vy < 160 ? 2 : 3; }
    else if (t - P.landT < .08) { an = 'jump'; fi = 0; }
    else if (Math.abs(P.vx) > 30) { an = 'run'; fi = Math.floor(P.runPh) % 7; }
    else if (t - P.shootT < .3) { an = 'atk'; fi = Math.min(5, Math.floor((t - P.shootT) * 20)); }
    else { an = 'idle'; const seq = [0, 1, 2, 3, 4, 3, 2, 1]; if (P.anim !== 'idle') P.idleT = t; fi = seq[Math.floor((t - (P.idleT || 0)) * 7) % seq.length]; }
    if (an !== P.anim) { P.anim = an; if (an === 'run') P.runPh = 0; }
    return [an, fi];
  }
  /* 적 움직임: 쓰러짐 > 맞음 > 공격 > (공중이면 점프) > 걷기·날기 > 대기 */
  function enemyPose(e) {
    const A = EANIM[e.d.a], n = k => (A[k] || A.idle).length, ai = e.d.ai, ph = t - e.t0;
    if (e.dyingT) return ['death', Math.min(n('death') - 1, Math.floor((t - e.dyingT) * 9))];
    if (A.hit && t - e.flash < .25) return ['hit', Math.min(n('hit') - 1, Math.floor((t - e.flash) * 12))];
    if ((ai === 'turret' || ai === 'shooter') && A.atk && t - (e.atkT || -9) < .42) return ['atk', Math.min(n('atk') - 1, Math.floor((t - e.atkT) * 12))];
    if (ai === 'hop' || ai === 'jump') { if (e.y < GROUND - 1) return ['jump', e.vy < -160 ? 1 : e.vy < 160 ? 2 : 3]; return ['idle', Math.floor(ph * 6) % n('idle')]; }
    if (ai === 'turret') return ['idle', Math.floor(ph * 6) % n('idle')];
    const fps = ai === 'roll' ? 13 : ai === 'swoop' ? 11 : ai === 'float' ? 6 : ai === 'shooter' ? 7 : 8 + (e.d.spd || 40) / 20;
    return ['run', Math.floor(ph * fps) % n('run')];
  }
  function drawE(c, k, an, i, x, y, H, flip, alpha = 1) {
    const A = EANIM[k], L = A[an] || A.idle, f = L[Math.max(0, Math.min(L.length - 1, i))], s = H / A.ih;
    c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); if (alpha !== 1) c.globalAlpha = Math.max(0, alpha);
    c.drawImage(enemyImg, f[0], f[1], f[2], f[3], -f[4] * s, -f[5] * s, f[2] * s, f[3] * s); c.restore();
  }
  function drawFrame(c, hk, an, i, x, y, H, flip, alpha = 1) {
    const A = ANIM[hk], L = A[an], f = L[Math.max(0, Math.min(L.length - 1, i))], s = H / A.ih;
    c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); if (alpha !== 1) c.globalAlpha = alpha;
    c.drawImage(animImg, f[0], f[1], f[2], f[3], -f[4] * s, -f[5] * s, f[2] * s, f[3] * s); c.restore();
  }
  function star5(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); }
  function draw() {
    const c = ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    // 배경 통맵 (좌우를 뒤집어 이어 붙여 끝없이)
    if (bgA) {
      const pw = bgA.width, px = camX * sc * dpr; let i = Math.floor(px / pw);
      for (let x = -(px - i * pw); x < cv.width; x += pw, i++) c.drawImage(i % 2 ? bgB : bgA, Math.floor(x), 0);
    } else { c.fillStyle = '#bfe3ff'; c.fillRect(0, 0, cv.width, cv.height); }
    const wt = state === 'menu' ? null : WTINT[Math.ceil(stage / 5) - 1]; if (wt) { const g = c.createLinearGradient(0, 0, 0, cv.height); g.addColorStop(0, wt[0]); g.addColorStop(1, wt[1]); c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height); }
    c.setTransform(sc * dpr, 0, 0, sc * dpr, -camX * sc * dpr, 0);
    if (state === 'menu') { drawFx(c); return; }
    // 장식
    for (const d of deco) if (d.x > camX - 120 && d.x < camX + GW + 120) spr(c, d.k, d.x, GROUND + 6 + (d.k === 'o_ball1' || d.k === 'o_ball2' ? -40 - Math.sin(t * 1.5 + d.x) * 6 : 0), DECO_H[d.k]);
    if (door) spr(c, 'p_door', door.x, GROUND + 4, 120);
    for (const p of plats) if (p.x > camX - 100 && p.x < camX + GW + 100) spr(c, p.k, p.x, p.y + (p.k === 'p_isle' ? 50 : 40), p.k === 'p_isle' ? 58 : 46);
    for (const it of items) if (it.x > camX - 40 && it.x < camX + GW + 40) { const s = it.k === 'i_star' ? 26 : 34; spr(c, it.k, it.x, it.y + s / 2 + Math.sin(t * 4 + it.x) * 3, s); }
    // 적
    for (const e of enemies) {
      const fl = e.flash && t - e.flash < .08, sq = e.d.ai === 'hop' && e.y >= GROUND ? .9 : 1;
      c.fillStyle = 'rgba(60,30,90,.18)'; if (!e.d.fly) { c.beginPath(); c.ellipse(e.x, GROUND + 2, e.d.h * .38, 6, 0, 0, 7); c.fill(); }
      if (enemyImg && EANIM[e.d.a]) {
        const [an, fi] = enemyPose(e), al = e.dyingT ? 1 - Math.max(0, (t - e.dyingT - .4) / .2) : 1;
        drawE(c, e.d.a, an, fi, e.x, e.y, e.d.h, e.face > 0, al);
        if (fl && !e.dyingT) { c.globalCompositeOperation = 'lighter'; drawE(c, e.d.a, an, fi, e.x, e.y, e.d.h, e.face > 0, .5); c.globalCompositeOperation = 'source-over'; }
      } else {
        if (e.dead) continue;
        if (e.d.ai === 'roll') { c.save(); c.translate(e.x, e.y - e.d.h / 2); c.rotate(e.rotA || 0); spr(c, e.d.k, 0, e.d.h / 2, e.d.h); c.restore(); }
        else spr(c, e.d.k, e.x, e.y, e.d.h, e.face > 0, 1, 0, sq);
        if (fl) { c.globalCompositeOperation = 'lighter'; spr(c, e.d.k, e.x, e.y, e.d.h, e.face > 0, .6); c.globalCompositeOperation = 'source-over'; }
      }
    }
    // 보스
    if (boss && boss.kind === 'giant') {
      const dying = boss.dead ? Math.min(1, (t - boss.deadT) / 1.8) : 0, [an, fi] = bossPose();
      c.fillStyle = 'rgba(80,20,140,.22)'; c.beginPath(); c.ellipse(boss.x, GROUND + 2, boss.W * .45, 9, 0, 0, 7); c.fill();
      const aura = c.createRadialGradient(boss.x, boss.y - boss.H * .5, 10, boss.x, boss.y - boss.H * .5, boss.H * .8); aura.addColorStop(0, 'rgba(255,200,90,.28)'); aura.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = aura; c.globalAlpha = 1 - dying; c.beginPath(); c.arc(boss.x, boss.y - boss.H * .5, boss.H * .8, 0, 7); c.fill(); c.globalAlpha = 1;
      drawE(c, boss.d.a, an, fi, boss.x, boss.y, boss.H, boss.face > 0, 1 - Math.max(0, dying - .5) * 2);
      if (boss.flash && t - boss.flash < .07 && !boss.dead) { c.globalCompositeOperation = 'lighter'; drawE(c, boss.d.a, an, fi, boss.x, boss.y, boss.H, boss.face > 0, .45); c.globalCompositeOperation = 'source-over'; }
      if (!boss.dead) spr(c, 'i_crown', boss.x, boss.y - boss.H - 2 + Math.sin(t * 3) * 3, 30);
    } else if (boss) {
      const dying = boss.dead ? Math.min(1, (t - boss.deadT) / 1.6) : 0;
      c.save(); c.globalAlpha = 1 - dying;
      c.fillStyle = 'rgba(80,20,140,.25)'; c.beginPath(); c.ellipse(boss.x, GROUND + 2, 80, 10, 0, 0, 7); c.fill();
      const aura = c.createRadialGradient(boss.x, boss.y - 120, 20, boss.x, boss.y - 120, 170); aura.addColorStop(0, 'rgba(160,80,255,.35)'); aura.addColorStop(1, 'rgba(160,80,255,0)'); c.fillStyle = aura; c.beginPath(); c.arc(boss.x, boss.y - 120, 170, 0, 7); c.fill();
      spr(c, 'boss', boss.x, boss.y + 30, 236, false, 1 - dying, 0, 1 + dying * .3);
      if (boss.flash && t - boss.flash < .07) { c.globalCompositeOperation = 'lighter'; spr(c, 'boss', boss.x, boss.y + 30, 236, false, .45); c.globalCompositeOperation = 'source-over'; }
      c.restore();
    }
    // 친구와 나
    for (const f of friends) { const hk = HEROES.find(h => h.k === f.k).a; if (t - (f.shootT || -9) < .3) drawFrame(c, hk, 'atk', Math.min(5, Math.floor((t - f.shootT) * 20)), f.x, f.y + 34, 66, false, .95); else drawFrame(c, hk, 'jump', 2, f.x, f.y + 34 + Math.sin(t * 4 + f.n) * 3, 66, false, .95); }
    {
      const h = H(), run = P.on && Math.abs(P.vx) > 20, bob = run ? Math.abs(Math.sin(t * 13)) * 5 : Math.sin(t * 3) * 1.5;
      const blink = t < P.inv && t - P.hurtT > .42 && Math.floor(t * 14) % 2 === 0;
      c.fillStyle = 'rgba(60,30,90,.2)'; c.beginPath(); c.ellipse(P.x, (P.on ? P.y : GROUND) + 2, 28, 6, 0, 0, 7); c.fill();
      if (!blink) { const [an, fi] = heroPose(); if (animImg) drawFrame(c, h.a, an, fi, P.x, P.y, 96, P.face < 0); else spr(c, h.k, P.x, P.y - bob, 98, P.face < 0); }
      if (t < (buffs.shield || 0)) { c.strokeStyle = `rgba(150,220,255,${.6 + Math.sin(t * 9) * .2})`; c.lineWidth = 4; c.beginPath(); c.arc(P.x, P.y - 50, 62, 0, 7); c.stroke(); }
      if (t < (buffs.wing || 0)) { spr(c, 'i_wing', P.x - P.face * 34, P.y - 46, 34, P.face > 0, .9); }
      if (run && Math.random() < .5) fx.push({ star: 1, x: P.x - P.face * 20, y: P.y - 10 - Math.random() * 30, vx: -P.face * 40, vy: -20, t0: t, life: .4, col: ['#ffd0ec', '#fff3a0', '#c9f2ff'][Math.floor(Math.random() * 3)], r: 3 });
    }
    // 총알
    for (const b of bul) { const a = ATLAS[b.k]; spr(c, b.k, b.x, b.y + 14, b.k === 'f_heart' ? 26 : 22, b.face < 0, 1); }
    for (const b of ebul) { const g = c.createRadialGradient(b.x, b.y, 1, b.x, b.y, b.r * 1.8); g.addColorStop(0, '#fff'); g.addColorStop(.35, b.col); g.addColorStop(1, 'rgba(120,40,200,0)'); c.fillStyle = g; c.beginPath(); c.arc(b.x, b.y, b.r * 1.8, 0, 7); c.fill(); }
    drawFx(c);
    for (const p of pops) { const k = (t - p.t0) / .9; c.globalAlpha = 1 - k; c.font = '20px Jua, sans-serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = 'rgba(110,50,170,.85)'; c.strokeText(p.txt, p.x, p.y - k * 30); c.fillStyle = p.col; c.fillText(p.txt, p.x, p.y - k * 30); }
    c.globalAlpha = 1;
  }
  function drawFx(c) {
    for (const f of fx) {
      const k = (t - f.t0) / f.life; if (k < 0 || k > 1) continue;
      if (f.star) { const a = t - f.t0; c.globalAlpha = 1 - k; star5(c, f.x + f.vx * a, f.y + f.vy * a + 120 * a * a, f.r || 5, f.col); continue; }
      if (f.warn) {
        if (k < .7) { c.globalAlpha = .35 + Math.sin(t * 20) * .2; c.strokeStyle = '#b05cff'; c.lineWidth = 3; c.beginPath(); c.ellipse(f.x, f.y, 54, 14, 0, 0, 7); c.stroke(); }
        else { c.globalAlpha = 1 - (k - .7) / .3; spr(c, 'f_circle', f.x, f.y + 60, 120); c.fillStyle = 'rgba(200,140,255,.45)'; c.fillRect(f.x - 40, f.y - 220, 80, 220); }
        continue;
      }
      if (f.rb) { c.globalAlpha = 1 - k; spr(c, f.k, f.x - 200 + k * 400, f.y + 80, 160); continue; }
      c.globalAlpha = 1 - k * k; const s = f.s * (0.6 + k * .8), a = ATLAS[f.k]; if (a) spr(c, f.k, f.x, f.y + a[3] * s / 2, a[3] * s);
    }
    c.globalAlpha = 1;
  }
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(.05, (ts - last) / 1000) : 0; last = ts;
    if (state === 'play') { t += dt; update(dt); }
    else if (state === 'menu') { t += dt; camX += dt * 40; if (Math.random() < .2) fx.push({ star: 1, x: camX + Math.random() * GW, y: Math.random() * 200, vx: 0, vy: 20, t0: t, life: 1.2, col: '#fff', r: 3 }); fx = fx.filter(f => t - f.t0 < f.life); }
    else if (state === 'over' || state === 'clear') { t += dt; fx = fx.filter(f => t - f.t0 < f.life); pops = pops.filter(p => t - p.t0 < .9); }
    else if (state === 'end' && boss) { t += dt; }
    if (iw) draw();
  }

  const ro = new ResizeObserver(layout); ro.observe(el);
  fx = []; pops = []; layout();
  loadP.then(() => {
    layout();
    root.querySelectorAll('[data-ui]').forEach(im => { im.src = pic(im.dataset.ui); });
    q('.av').src = pic(H().av); menu();
  });
  raf = requestAnimationFrame(frame);
  return {
    pause,
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); clearTimeout(bannerT); clearTimeout(talkT);
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); document.removeEventListener('visibilitychange', onVis);
      if (state === 'play' || state === 'pause') record();
      try { if (document.fullscreenElement) document.exitFullscreen(); if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {}
    }
  };
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.aping = { mount };
})();

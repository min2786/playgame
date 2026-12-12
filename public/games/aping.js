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
const ATLAS = {"boss":[0,0,211,230],"b_jump":[213,0,222,220],"h_pink":[437,0,180,164],"h_purple":[619,0,142,159],"o_fountain":[763,0,206,156],"o_tree":[971,0,172,154],"o_tree2":[1145,0,156,154],"h_yellow":[1303,0,142,153],"o_portal":[1447,0,154,152],"o_banner":[1603,0,82,152],"o_banner2":[1687,0,86,150],"o_arch":[1775,0,182,150],"o_lamp":[1959,0,74,150],"b_atk":[0,232,152,150],"b_skill":[154,232,154,150],"o_pillar":[310,232,78,146],"ui_pause":[390,232,134,134],"o_sign":[526,232,96,130],"ui_joy":[624,232,126,128],"h_blue":[752,232,117,125],"o_ball1":[871,232,106,124],"o_ctree":[979,232,114,120],"o_ball2":[1095,232,80,116],"o_crys1":[1177,232,88,116],"o_crys2":[1267,232,92,116],"f_burst":[1361,232,128,106],"t1":[1491,232,228,106],"t14":[1721,232,226,106],"f_circle":[0,384,200,104],"t0":[202,384,216,104],"t2":[420,384,214,104],"t3":[636,384,212,104],"t5":[850,384,214,104],"t7":[1066,384,208,104],"t8":[1276,384,212,104],"t12":[1490,384,214,104],"f_star":[1706,384,120,102],"f_pburst":[1828,384,118,102],"t11":[0,490,216,102],"t13":[218,490,202,102],"t4":[422,490,218,100],"t9":[642,490,202,100],"t10":[846,490,208,100],"i_heart":[1056,490,106,98],"i_chest":[1164,490,120,98],"t6":[1286,490,206,98],"ui_heart":[1056,490,106,98],"f_bigheart":[1056,490,106,98],"e_jester":[1494,490,89,96],"i_star":[1585,490,90,96],"ui_star":[1585,490,90,96],"e_ghost":[1677,490,74,94],"i_potion":[1753,490,58,94],"e_flower":[1813,490,78,93],"e_devil":[1893,490,87,91],"o_fence":[0,594,156,90],"f_heart":[158,594,106,90],"o_bush":[266,594,138,88],"i_gem":[406,594,92,86],"i_bag":[500,594,80,86],"e_mush":[582,594,92,77],"e_slime":[676,594,71,75],"e_robot":[749,594,83,75],"e_spiky":[834,594,87,75],"f_rainbow":[923,594,128,72],"e_blob":[1053,594,76,70],"e_bat":[1131,594,102,69],"ui_av":[1235,594,67,67],"p_door":[1304,594,45,62],"o_bench":[1351,594,98,58],"av_blue":[1451,594,53,53],"av_yellow":[1506,594,53,53],"av_purple":[1561,594,53,53],"ui_knob":[1616,594,53,53],"i_watch":[1671,594,42,48],"i_magnet":[1715,594,50,48],"i_wing":[1767,594,54,47],"i_crown":[1823,594,54,45],"o_flowers":[1879,594,83,44],"i_badge":[1964,594,67,38],"ui_quest":[0,686,184,37],"i_shield":[186,686,33,37]};
const ANIM = {"pink":{"idle":[[1978,146,58,106,29.5,105],[1261,146,58,108,28.4,105],[888,146,58,111,28.5,108],[1321,146,58,108,27.8,105],[1077,146,58,110,28.3,106]],"run":[[406,262,58,105,28.6,100],[1150,262,58,104,28.1,98],[0,262,58,106,28.3,104],[466,262,58,105,28.5,100],[1381,146,58,108,27.8,105],[1441,146,57,108,27.4,105],[1500,146,60,108,29.8,104]],"jump":[[359,146,63,112,30.9,104],[918,370,74,92,37.5,90],[994,370,66,92,36.7,90],[0,370,68,102,36.4,100]],"atk":[[70,370,74,102,35.8,100],[294,370,69,98,33.8,94],[1053,0,74,120,39.6,110],[1750,0,74,116,37.1,108],[1890,0,76,114,39.7,105],[1203,0,84,118,45.2,116]],"hit":[[1129,0,72,120,32.5,117],[1289,0,75,118,35.1,114],[820,0,76,124,37.1,122],[251,0,87,128,45.6,123]],"death":[[1062,370,60,90,29.6,84],[1378,370,62,76,31.4,75],[1442,370,62,75,32.5,72],[1816,370,60,64,30.2,63],[62,474,69,60,33.5,58]],"ih":104},"blue":{"idle":[[1210,262,60,104,29.8,102],[1272,262,60,104,28.8,100],[526,262,60,105,28.9,102],[588,262,60,105,28.6,102],[650,262,60,105,28.2,102]],"run":[[712,262,60,105,28.0,100],[1334,262,60,104,27.4,100],[1396,262,60,104,28.1,100],[1458,262,60,104,28.4,100],[1520,262,60,104,27.8,100],[1582,262,60,104,28.0,100],[774,262,62,105,28.5,100]],"jump":[[1968,0,63,114,30.7,110],[642,370,70,96,36.9,94],[714,370,70,96,39.6,94],[60,262,72,106,40.1,105]],"atk":[[1562,146,69,108,33.4,105],[365,370,69,98,34.8,94],[1443,0,69,117,35.3,114],[1633,146,69,108,33.8,100],[838,262,70,105,35.4,100],[1514,0,82,117,47.3,114]],"hit":[[664,0,74,126,33.4,123],[898,0,75,123,33.4,120],[740,0,78,126,37.0,123],[340,0,82,128,40.6,124]],"death":[[1314,370,62,80,30.8,76],[1624,370,63,74,31.4,72],[1754,370,60,70,30.3,69],[274,474,58,57,29.4,56],[133,474,69,60,32.4,58]],"ih":100},"yellow":{"idle":[[424,146,60,112,28.1,111],[486,146,58,112,26.7,111],[0,146,60,114,28.3,112],[546,146,58,112,26.7,111],[1826,0,62,116,29.0,112]],"run":[[1137,146,62,110,29.6,106],[1704,146,62,108,29.5,105],[606,146,62,112,29.2,110],[670,146,62,112,29.1,108],[734,146,62,112,29.2,110],[948,146,63,111,29.8,108],[1013,146,62,111,28.8,108]],"jump":[[1201,146,58,110,28.4,106],[222,370,70,99,39.1,96],[436,370,72,98,40.9,96],[510,370,66,98,33.1,98]],"atk":[[1598,0,72,117,34.6,108],[134,262,74,106,36.8,102],[1366,0,75,118,40.7,116],[62,146,72,114,35.5,108],[1672,0,76,117,39.3,111],[424,0,86,128,44.9,124]],"hit":[[512,0,74,128,34.7,124],[588,0,74,128,33.8,126],[171,0,78,129,38.3,126],[88,0,81,134,40.1,130]],"death":[[1124,370,62,88,30.1,87],[1246,370,66,81,31.7,78],[1506,370,56,75,29.2,72],[1878,370,62,64,31.2,63],[1942,370,66,64,31.5,63]],"ih":110},"purple":{"idle":[[210,262,58,106,29.7,104],[270,262,58,106,29.4,105],[910,262,58,105,28.8,102],[970,262,58,105,28.9,102],[1030,262,58,105,28.8,102]],"run":[[1644,262,58,104,27.8,100],[1704,262,58,104,27.6,100],[1090,262,58,105,28.2,100],[1764,262,58,104,28.4,99],[1824,262,60,104,28.8,100],[1886,262,60,104,29.5,100],[1948,262,60,104,28.8,102]],"jump":[[1768,146,64,108,31.3,102],[786,370,68,94,34.6,93],[856,370,60,94,30.6,93],[578,370,62,98,31.6,96]],"atk":[[1834,146,70,108,32.9,105],[146,370,74,102,36.8,99],[136,146,66,114,31.7,111],[1906,146,70,108,34.3,100],[330,262,74,106,36.4,102],[798,146,88,112,49.8,110]],"hit":[[204,146,75,114,34.0,110],[281,146,76,114,35.3,110],[975,0,76,123,36.2,118],[0,0,86,144,41.8,140]],"death":[[1188,370,56,82,26.3,80],[1564,370,58,75,30.0,74],[1689,370,63,72,33.2,69],[0,474,60,63,30.4,60],[204,474,68,58,34.0,57]],"ih":100}};
const EANIM = {"slime":{"idle":[[1468,1179,130,112,62.5,108],[1461,1295,128,110,61.2,107],[1268,1409,127,109,60.9,107],[1397,1409,131,109,63.2,107]],"run":[[1530,1409,154,109,75.9,103],[261,939,141,118,68.0,114],[404,939,131,118,63.3,109],[1398,1521,127,107,60.8,101],[1062,1632,127,105,61.4,101],[1686,1409,128,109,61.7,104],[1591,1295,133,110,65.1,105]],"jump":[[1256,1740,153,102,71.4,96],[1076,1846,149,97,69.4,96],[1787,1949,130,89,62.8,87],[534,1846,136,98,65.9,91]],"atk":[[711,1521,157,108,76.7,100],[492,1949,154,94,69.9,85],[0,2046,158,89,68.3,86],[636,2046,163,83,77.2,80],[1006,2046,145,79,61.2,74]],"hit":[[1816,1409,161,109,86.7,102],[672,1846,133,98,69.3,92],[503,1060,137,116,65.0,110],[870,1521,134,108,69.6,101]],"death":[[160,2046,210,88,107.9,88],[801,2046,203,81,88.1,81],[552,2137,177,76,87.6,76],[1153,2046,193,79,92.6,79],[1760,2216,165,62,77.3,62],[731,2137,147,75,73.9,75]],"ih":105},"flower":{"idle":[[1726,1295,130,110,64.8,107],[1600,1179,132,112,67.2,107],[919,1179,136,113,72.0,107],[1057,1179,136,113,70.0,107]],"run":[[1421,566,157,123,76.6,118],[601,158,162,136,74.7,126],[1268,158,145,135,71.8,135],[149,158,146,137,70.8,137],[279,298,151,134,70.8,118],[433,1295,151,111,70.3,105],[1858,1295,146,110,66.4,104]],"jump":[[1907,435,137,125,63.7,117],[1580,566,142,123,69.3,119],[468,566,140,124,68.5,119],[165,0,133,150,67.5,136]],"atk":[[610,566,161,124,75.9,118],[761,693,155,121,68.7,110],[0,817,144,120,69.6,109],[146,817,135,120,65.0,111],[1191,1632,129,105,63.7,96]],"hit":[[297,158,178,137,91.8,137],[537,939,152,118,76.5,118],[642,1060,138,116,67.8,110],[477,158,122,137,57.3,116]],"death":[[1349,1846,231,95,111.8,95],[1582,1846,204,95,94.2,95],[1788,1846,206,95,94.3,95],[1530,2046,213,77,102.1,77],[205,2216,222,70,106.2,66]],"ih":107},"mage":{"idle":[[1734,1179,118,112,56.6,107],[0,1409,114,110,55.3,108],[116,1409,113,110,54.3,107],[231,1409,121,110,57.3,107]],"run":[[1908,566,121,122,56.1,119],[0,566,129,125,61.0,119],[918,693,122,121,56.4,111],[1677,1060,121,114,54.8,105],[354,1409,125,110,56.6,102],[1854,1179,129,112,57.6,106],[0,1521,127,109,57.8,102]],"jump":[[691,939,133,118,61.0,114],[950,1949,119,91,56.5,84],[1669,1949,116,90,56.7,81],[0,693,125,122,59.5,110]],"atk":[[1130,435,148,127,72.5,120],[1786,1521,165,106,90.5,99],[0,1632,159,106,87.8,99],[1440,1632,164,104,91.5,95],[1606,1632,145,104,79.5,96]],"hit":[[1724,566,182,123,90.3,123],[991,1740,133,103,64.3,95],[1042,693,157,121,77.5,108],[1201,693,133,121,65.8,116]],"death":[[1071,1949,204,91,96.3,91],[1277,1949,180,91,89.5,91],[1459,1949,208,91,111.8,91],[0,2293,221,61,104.3,61],[1357,2216,239,68,115.5,68]],"ih":107},"golem":{"idle":[[826,939,156,118,76.5,118],[984,939,145,118,73.5,118],[1131,939,146,118,73.9,108],[1279,939,150,118,77.1,111]],"run":[[0,435,154,129,79.7,123],[1739,435,166,126,81.9,117],[765,158,172,136,81.1,120],[939,158,171,136,83.7,129],[156,435,155,129,72.5,123],[1756,817,147,119,74.2,114]],"jump":[[432,298,173,134,80.8,128],[1800,1060,147,114,70.6,110],[161,1632,139,106,67.4,104],[1092,298,152,133,74.9,121]],"atk":[[773,566,180,124,97.4,114],[1280,435,159,127,74.6,127],[0,1295,127,112,63.1,104],[1336,693,140,121,72.3,111],[1102,0,176,143,98.0,134]],"hit":[[313,435,236,129,106.0,129],[0,1060,168,117,85.4,106],[300,0,183,149,105.9,136],[485,0,189,149,103.6,135]],"death":[[1753,1632,218,104,102.6,104],[0,1740,189,104,89.4,104],[191,1740,185,104,94.3,104],[378,1740,187,104,93.3,104],[880,2137,276,75,144.7,75]],"ih":118},"spiky":{"idle":[[283,817,153,120,73.5,120],[438,817,169,120,85.5,120],[609,817,162,120,80.4,113],[773,817,149,120,70.0,111]],"run":[[1246,298,168,133,81.6,126],[131,566,160,125,73.4,118],[1746,0,160,138,79.2,138],[0,158,147,138,70.9,122],[924,817,146,120,69.3,106],[0,1179,151,114,71.1,109]],"jump":[[849,435,160,128,81.0,120],[170,1060,160,117,78.4,113],[0,0,163,156,79.4,130],[1466,0,144,141,67.4,135]],"atk":[[1415,158,183,135,98.5,135],[1600,158,184,135,83.2,135],[1478,693,163,121,86.1,108],[293,566,173,125,83.9,116],[481,1409,157,110,75.9,101]],"hit":[[955,566,218,124,110.0,124],[127,693,151,122,73.6,114],[676,0,209,148,103.8,138],[887,0,213,148,140.5,137]],"death":[[129,1521,198,109,94.6,109],[329,1521,201,109,116.9,109],[532,1521,177,109,97.4,109],[1348,2046,180,79,89.0,79],[429,2216,219,70,108.2,70]],"ih":120},"bee":{"idle":[[782,1060,128,116,60.4,109],[1195,1179,117,113,56.1,100],[912,1060,118,116,57.0,99],[1032,1060,121,116,58.7,104]],"run":[[1416,298,128,131,65.3,122],[1175,566,128,124,66.7,117],[1643,693,122,121,60.2,113],[551,435,123,129,58.5,122],[1011,435,117,128,57.4,122],[302,1632,116,106,57.9,102],[1006,1521,121,108,57.6,105]],"jump":[[1296,1060,116,115,59.9,109],[1305,566,114,124,55.4,105],[1322,1632,116,105,55.4,97],[1431,939,115,118,57.3,107]],"atk":[[1905,817,128,119,60.0,112],[1414,1060,128,115,60.9,109],[1227,1846,120,97,59.8,92],[586,1295,126,111,59.8,98],[1548,939,124,118,61.1,105]],"hit":[[1786,158,200,135,86.2,125],[1527,1521,125,107,61.0,97],[0,298,138,135,64.8,126],[140,298,137,135,68.9,125]],"death":[[0,1949,184,95,97.3,95],[186,1949,151,95,74.3,95],[339,1949,151,95,80.1,95],[1158,2137,147,75,77.8,75],[1598,2216,160,67,86.0,67]],"ih":104},"cloud":{"idle":[[1314,1179,152,113,74.3,107],[567,1740,135,104,66.8,97],[140,1846,133,100,64.1,94],[807,1846,137,98,66.8,93]],"run":[[640,1409,138,110,68.7,107],[1112,158,154,136,75.9,129],[1671,298,145,130,71.2,117],[714,1295,134,111,65.8,106],[1411,1740,129,102,64.6,98],[1126,1740,128,103,64.7,99],[946,1846,128,98,64.4,94]],"jump":[[1072,817,139,120,67.0,112],[1612,0,132,141,64.5,111],[1792,1740,123,101,59.9,94],[850,1295,130,111,62.8,91]],"atk":[[704,1740,139,104,68.1,97],[129,1295,168,112,71.3,103],[1129,1521,146,108,69.2,92],[420,1632,126,106,64.7,89],[490,2046,144,87,63.8,82]],"hit":[[153,1179,187,114,98.9,108],[342,1179,150,114,79.3,111],[494,1179,147,114,77.3,108],[643,1179,135,114,71.3,99]],"death":[[1745,2046,201,77,95.5,77],[0,2137,181,77,85.7,77],[183,2137,180,77,93.8,77],[365,2137,185,77,91.1,77],[353,2293,124,55,53.1,55],[223,2293,128,59,67.0,59]],"ih":96},"knight":{"idle":[[1213,817,134,120,74.0,120],[1349,817,132,120,74.6,120],[1483,817,133,120,73.4,120],[1618,817,136,120,73.8,112]],"run":[[1155,1060,139,116,78.4,112],[280,693,158,122,79.9,115],[1441,435,152,127,83.6,127],[1595,435,142,127,75.5,127],[440,693,145,122,74.1,116],[548,1632,133,106,70.0,103]],"jump":[[1818,298,131,130,66.0,130],[1674,939,131,118,68.9,116],[0,939,128,119,65.0,116],[1546,298,123,131,63.2,123]],"atk":[[587,693,172,122,101.1,122],[1280,0,184,142,105.7,142],[676,435,171,129,96.9,112],[982,1295,171,111,96.0,95],[780,1409,195,110,111.3,99]],"hit":[[1807,939,185,118,65.4,118],[607,298,203,134,75.9,134],[812,298,147,134,75.7,134],[961,298,129,134,61.7,134]],"death":[[1307,2137,183,75,90.9,75],[1492,2137,208,75,102.4,75],[1702,2137,213,75,114.6,75],[0,2216,203,75,104.0,75],[479,2293,216,52,115.7,52]],"ih":120},"cat":{"idle":[[1654,1521,130,107,58.6,101],[683,1632,126,106,54.1,100],[811,1632,121,106,54.7,100],[934,1632,126,106,56.4,98]],"run":[[1767,693,138,121,66.4,115],[780,1179,137,114,59.8,109],[130,939,129,119,59.0,110],[1277,1521,119,108,55.2,99],[1542,1740,121,102,55.9,97],[1665,1740,125,102,58.2,96],[275,1846,124,99,57.2,96]],"jump":[[1544,1060,131,115,60.9,109],[401,1846,131,99,54.9,96],[372,2046,116,88,50.5,86],[977,1409,123,110,56.9,105]],"atk":[[299,1295,132,112,62.9,105],[332,1060,169,117,75.4,96],[800,1949,148,93,67.0,84],[648,1949,150,94,75.3,85],[1102,1409,164,110,72.3,88]],"hit":[[1155,1295,172,111,89.0,97],[845,1740,144,104,62.8,96],[0,1846,138,101,66.1,88],[1329,1295,130,111,71.4,105]],"death":[[650,2216,180,70,81.7,70],[832,2216,160,70,75.6,70],[994,2216,180,70,88.7,70],[1176,2216,179,70,92.4,70],[697,2293,170,48,89.3,48]],"ih":100}};
const GH = 360, GROUND = 318;
const HEROES = [
  { k: 'h_pink', a: 'pink', av: 'ui_av', n: '하트핑', d: '뭐든 골고루 잘해요', spd: 1, jump: 1, pow: 1 },
  { k: 'h_blue', a: 'blue', av: 'av_blue', n: '방울핑', d: '점프가 더 높아요', spd: 1, jump: 1.14, pow: 1 },
  { k: 'h_yellow', a: 'yellow', av: 'av_yellow', n: '반짝핑', d: '더 빨리 달려요', spd: 1.22, jump: 1, pow: 1 },
  { k: 'h_purple', a: 'purple', av: 'av_purple', n: '보라핑', d: '공격이 더 세요', spd: 1, jump: 1, pow: 1.6 }
];
const EN = {
  slime: { a: 'slime', k: 'e_slime', h: 46, hp: 2, ai: 'hop', spd: 70, pts: 100 },
  bee: { a: 'bee', k: 'e_bat', h: 44, hp: 1, ai: 'swoop', spd: 95, pts: 120, fly: 1 },
  flower: { a: 'flower', k: 'e_flower', h: 58, hp: 3, ai: 'turret', pts: 150 },
  cloud: { a: 'cloud', k: 'e_ghost', h: 50, hp: 2, ai: 'float', spd: 50, pts: 120, fly: 1 },
  cat: { a: 'cat', k: 'e_jester', h: 52, hp: 3, ai: 'jump', spd: 80, pts: 170 },
  mage: { a: 'mage', k: 'e_blob', h: 54, hp: 3, ai: 'shooter', spd: 40, pts: 180 },
  knight: { a: 'knight', k: 'e_devil', h: 58, hp: 4, ai: 'walk', spd: 78, pts: 180 },
  golem: { a: 'golem', k: 'e_robot', h: 60, hp: 5, ai: 'walk', spd: 34, pts: 200 },
  spiky: { a: 'spiky', k: 'e_spiky', h: 48, hp: 4, ai: 'roll', spd: 125, pts: 200, spike: 1 }
};
const BOSS_NAME = { slime: '왕 슬라임킹', bee: '왕 벌침대장', flower: '왕 식충꽃', cloud: '왕 먹구름', cat: '왕 그림자냥', mage: '왕 마법사', knight: '왕 기사단장', golem: '왕 수정골렘', spiky: '왕 가시몬', queen: '마녀 여왕' };
/* 3개 월드 × 5 스테이지. 스테이지마다 끝에 보스, 5번째는 마녀 여왕 */
const STG = [
  { pool: ['slime', 'bee'], boss: 'slime' }, { pool: ['slime', 'bee', 'flower'], boss: 'flower' }, { pool: ['bee', 'flower', 'cloud'], boss: 'bee' }, { pool: ['slime', 'cloud', 'flower', 'cat'], boss: 'cat' }, { pool: ['cat', 'bee', 'cloud', 'flower', 'slime'], boss: 'queen' },
  { pool: ['mage', 'slime', 'bee', 'flower'], boss: 'mage' }, { pool: ['knight', 'mage', 'cloud', 'bee'], boss: 'knight' }, { pool: ['golem', 'knight', 'cat', 'mage'], boss: 'golem' }, { pool: ['knight', 'golem', 'bee', 'flower', 'cloud'], boss: 'cloud' }, { pool: ['knight', 'golem', 'mage', 'cat', 'bee'], boss: 'queen' },
  { pool: ['spiky', 'cat', 'bee', 'cloud'], boss: 'spiky' }, { pool: ['spiky', 'knight', 'mage', 'flower'], boss: 'cat' }, { pool: ['golem', 'spiky', 'mage', 'cloud', 'knight'], boss: 'golem' }, { pool: ['knight', 'spiky', 'cat', 'mage', 'bee'], boss: 'knight' }, { pool: ['spiky', 'golem', 'knight', 'mage', 'cat', 'bee'], boss: 'queen' }
];
const LAST = STG.length;
const lab = s => `${Math.ceil(s / 5)}-${(s - 1) % 5 + 1}`;
const BGS = [[0, 0, 688, 432], [0, 432, 650, 432], [0, 864, 634, 432], [0, 1296, 668, 432], [0, 1728, 662, 432]], BG_GR = .865;
/* 테마: 0 꽃숲 1 사탕마을 2 수정동굴 3 하늘왕국 4 어둠의 성 */
const THEME = [0, 0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4];
const TILES = [['t0', 't3'], ['t4', 't5'], ['t6', 't7'], ['t11', 't9'], ['t12', 't13']];
const DECOS = [['o_tree', 'o_tree2', 'o_bush', 'o_ball1', 'o_ball2', 'o_sign', 'o_bench', 'o_lamp'], ['o_lamp', 'o_banner', 'o_banner2', 'o_fence', 'o_fountain', 'o_ball2', 'o_bench', 'o_tree'], ['o_crys1', 'o_crys2', 'o_ctree', 'o_pillar', 'o_crys1'], ['o_pillar', 'o_fountain', 'o_arch', 'o_lamp', 'o_ball1', 'o_banner'], ['o_crys1', 'o_crys2', 'o_banner2', 'o_pillar', 'o_lamp', 'o_portal']];
const ITEMS = { i_star: '별', i_heart: '하트', i_crown: '왕관', i_wing: '날개', i_potion: '물약', i_bag: '금화', i_chest: '보물상자', i_gem: '보석', i_shield: '방패', i_watch: '시계', i_magnet: '자석', i_badge: '날개 배지' };
const DECO_H = { o_tree: 128, o_tree2: 122, o_lamp: 112, o_banner: 96, o_banner2: 96, o_sign: 74, o_bush: 56, o_ball1: 76, o_ball2: 70, o_bench: 34, o_fence: 50, o_fountain: 88, o_pillar: 96, o_arch: 118, o_ctree: 80, o_crys1: 62, o_crys2: 58, o_portal: 100, o_flowers: 40 };
let atlasImg = null, bgImg = null, animImg = null, enemyImg = null;
/* 스프라이트 가장자리의 반투명 픽셀에 주변 불투명 픽셀의 색을 확장해
   투명 배경에서 생기는 검정/흰색 헤일로를 줄입니다. 알파값은 보존합니다. */
function bleedAlphaEdges(img) {
  try {
    const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
    const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
    const cx = canvas.getContext('2d', { willReadFrequently: true });
    cx.drawImage(img, 0, 0);
    const frame = cx.getImageData(0, 0, w, h), src = frame.data, out = new Uint8ClampedArray(src);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = (y * w + x) * 4, alpha = src[i + 3];
      if (alpha === 255) continue;
      let near = -1, best = 99;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const j = ((y + dy) * w + x + dx) * 4, a = src[j + 3];
        if (a > 220) { const d = dx * dx + dy * dy; if (d < best) { best = d; near = j; } }
      }
      if (near >= 0) { out[i] = src[near]; out[i + 1] = src[near + 1]; out[i + 2] = src[near + 2]; }
    }
    frame.data.set(out); cx.putImageData(frame, 0, 0);
    return canvas;
  } catch (e) { return img; }
}
const loadP = Promise.all([['assets/ap-atlas.webp?v=21', i => atlasImg = i], ['assets/ap-bg.webp?v=21', i => bgImg = i], ['assets/ap-anim.webp?v=21', i => animImg = i], ['assets/ap-enemy.webp?v=21', i => enemyImg = i]].map(([src, set]) => new Promise(res => { const im = new Image(); im.onload = () => { set(src.includes('ap-bg') ? im : bleedAlphaEdges(im)); res(true); }; im.onerror = () => res(false); im.src = src; })));

/* 친구 위치: 받은 위치를 0.12초 늦게 이어 그려서 끊김 없이 */
function snapPush(m, x, y) { const b = m.buf || (m.buf = []), now = performance.now(); b.push({ at: now, x, y }); if (b.length > 8) b.shift(); }
function snapAt(m) {
  const b = m.buf; if (!b || !b.length) return;
  const rt = performance.now() - 120;
  if (rt <= b[0].at) { m.x = b[0].x; m.y = b[0].y; return; }
  for (let i = b.length - 1; i > 0; i--) { const p = b[i - 1], q = b[i]; if (rt >= p.at && rt <= q.at) { const k = (rt - p.at) / Math.max(1, q.at - p.at); m.x = p.x + (q.x - p.x) * k; m.y = p.y + (q.y - p.y) * k; return; } }
  const q = b[b.length - 1], p = b[b.length - 2] || q, over = Math.min(100, rt - q.at), dt = Math.max(1, q.at - p.at);
  m.x = q.x + (q.x - p.x) / dt * over; m.y = q.y + (q.y - p.y) / dt * over;
}
function mount(el, api, vs) {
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
  function pic(k) { if (pics[k]) return pics[k]; const a = ATLAS[k]; if (!a || !atlasImg) return ''; const c = document.createElement('canvas'); c.width = a[2]; c.height = a[3]; const cx = c.getContext('2d'); cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'high'; cx.drawImage(atlasImg, a[0], a[1], a[2], a[3], 0, 0, a[2], a[3]); return pics[k] = c.toDataURL(); }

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
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    buildBg();
  }
  let bgTheme = -1;
  function buildBg(th0 = Math.max(0, bgTheme)) {
    if (!bgImg || (th0 === bgTheme && bgA && bgA._sc === sc)) return;
    if (bgA) { bgA.width = 0; bgB.width = 0; }
    bgTheme = th0; const r = BGS[th0], Hb = GROUND / BG_GR, Wb = r[2] * Hb / r[3];
    const th = Math.round(GH * sc * dpr), tw = Math.round(Wb * sc * dpr), hb = Math.round(Hb * sc * dpr); TW = Wb;
    bgA = document.createElement('canvas'); bgA.width = tw; bgA.height = th; bgA._sc = sc; const a = bgA.getContext('2d'); a.imageSmoothingQuality = 'high'; a.drawImage(bgImg, r[0], r[1] + 1, r[2], r[3] - 2, 0, 0, tw, hb);
    bgB = document.createElement('canvas'); bgB.width = tw; bgB.height = th; const b = bgB.getContext('2d'); b.translate(tw, 0); b.scale(-1, 1); b.drawImage(bgA, 0, 0);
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
  /* ---------- 협동: 같은 세상을 각자 돌리고, 피해·처치·위치만 주고받아요 ---------- */
  const CO = vs && vs.multi ? { mates: {}, n: 1, out: {}, pend: {}, sendT: 0, sT: 0, dead: false, over: false, first: 1, last: 5, dif: Math.max(0, Math.min(3, vs.dif ?? 1)) } : null;
  if (CO) { (vs.players || []).forEach(p => { if (p.id !== vs.me && !p.bot) CO.mates[p.id] = { id: p.id, name: p.name || '친구', hero: 0, x: 200, y: GROUND, tx: 200, ty: GROUND, face: 1, an: 'idle', fi: 0, alive: true, inv: 0 }; }); CO.n = 1 + Object.keys(CO.mates).length; CO.first = [1, 1, 6, 11][CO.dif]; CO.last = CO.first + 4; }
  let gbul = [], eid = 0;
  const coHit = (id, d) => { if (CO && id) CO.out[id] = (CO.out[id] || 0) + d; };
  /* 적이 노릴 사람: 살아 있는 사람 중 가장 가까운 사람 */
  function TG(x) {
    if (!CO) return P;
    let best = CO.dead ? null : P, bd = best ? Math.abs(P.x - x) : 1e9;
    for (const m of Object.values(CO.mates)) if (m.alive && Math.abs(m.x - x) < bd) { bd = Math.abs(m.x - x); best = m; }
    return best || P;
  }
  let buffs = {}, shootCd = 0, keys = {}, joyX = 0, atkHeld = false, jumpQ = false, bannerT = 0, talkT = 0, seed = 1;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const H = () => HEROES[hero];

  function buildStage(s) {
    seed = 1000 + s * 7919;
    enemies = []; ebul = []; bul = []; items = []; plats = []; deco = []; fx = []; pops = []; spawns = []; friends = []; boss = null; buffs = {}; gauge = Math.min(gauge, 60);
    const bossSt = true, w = Math.ceil(s / 5), si = (s - 1) % 5 + 1;
    lenX = 1300 + si * 170 + w * 220; arena = lenX;
    // 장식 (뒤쪽)
    for (let x = 140; x < lenX + 400; x += 240 + rnd() * 260) { const D = DECOS[THEME[s - 1]]; deco.push({ k: D[Math.floor(rnd() * D.length)], x }); }
    // 발판과 별
    for (let x = 520; x < (bossSt ? arena - 200 : lenX - 300); x += 420 + rnd() * 380) {
      const big = rnd() < .6, y = 205 + rnd() * 50, w = big ? 112 : 78;
      plats.push({ k: TILES[THEME[s - 1]][big ? 0 : 1], big, x, y, w });
      for (let i = 0; i < (big ? 3 : 2); i++) items.push({ k: 'i_star', x: x - w / 2 + 22 + i * 34, y: y - 28 });
      if (rnd() < .55) { const pool = ['i_heart', 'i_crown', 'i_wing', 'i_potion', 'i_bag', 'i_chest', 'i_gem', 'i_shield', 'i_watch', 'i_magnet', 'i_badge']; items.push({ k: pool[Math.floor(rnd() * pool.length)], x, y: y - 64 }); }
    }
    // 땅 위 별 무지개길
    for (let x = 360; x < (bossSt ? arena - 100 : lenX - 200); x += 520 + rnd() * 300) for (let i = 0; i < 5; i++) items.push({ k: 'i_star', x: x + i * 30, y: GROUND - 30 - Math.sin(i / 4 * Math.PI) * 46 });
    // 적 배치
    const pool = STG[s - 1].pool;
    for (let x = 620; x < arena - 150; x += 240 + rnd() * 230 - Math.min(s, 10) * 9) {
      const n = 1 + (rnd() < .14 + s * .03 ? 1 : 0);
      for (let i = 0; i < n; i++) { const type = pool[Math.floor(rnd() * pool.length)]; spawns.push({ type, x: x + i * 70, i: spawns.length }); }
    }
    door = null;
    P = { x: 200, y: GROUND, vx: 0, vy: 0, on: true, face: 1, inv: 0, hp: 5, jumps: 0, hurtT: -9, shootT: -9, max: 5, runPh: 0, airT: 0, landT: -9, deathT: -9, anim: 'idle' };
    camX = 0;
  }
  function addEnemy(type, x, y) {
    const d = EN[type], e = { type, d, x, y: y ?? (d.fly ? 150 + rnd() * 70 : GROUND), by: 0, vx: 0, vy: 0, hp: Math.ceil(d.hp * (1 + (stage - 1) * .07) * (CO ? 1 + .3 * (CO.n - 1) : 1)), t0: t, face: -1, flash: -9, cd: 1 + rnd() * 1.5 };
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
    state = 'menu'; buildBg(0); unlocked = Math.max(1, Math.min(LAST, data().lvl || 1)); pickStage = Math.max(1, Math.min(pickStage, unlocked)); const pw = Math.ceil(pickStage / 5);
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
    if (api.round && !api.round('스테이지 ' + s)) return; 
    stage = s; stageScore0 = score; recorded = false; buildStage(s); buildBg(THEME[s - 1]); gbul = [];
    if (CO) { CO.dead = false; CO.pend = {}; P.max = P.hp = [7, 5, 5, 4][CO.dif]; P.inv = 2; Object.values(CO.mates).forEach(m => { m.alive = true; m.x = m.tx = 200; m.buf = []; }); }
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
  const onVis = () => { if (document.hidden && !CO) pause(); };
  document.addEventListener('visibilitychange', onVis);

  /* ---------- 조작 ---------- */
  const joy = K('joy'), knob = K('knob'); let joyId = null, joyC = null;
  joy.addEventListener('pointerdown', e => { e.preventDefault(); joyId = e.pointerId; const r = joy.getBoundingClientRect(); const c = toLocal({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }); joyC = c; try { joy.setPointerCapture(e.pointerId); } catch (_) {} joyMove(e); });
  function joyMove(e) {
    if (e.pointerId !== joyId) return;
    const p = toLocal(e), R = joy.offsetWidth * .34; let dx = p.x - joyC.x, dy = p.y - joyC.y; const d = Math.hypot(dx, dy); if (d > R) { dx *= R / d; dy *= R / d; }
    knob.style.transform = `translate(${dx}px,${dy}px)`; joyX = Math.abs(dx) < R * .18 ? 0 : dx / R;
    // 위로 밀면 점프가 아니라 위쪽 조준: 0 앞, 1 대각선 위, 2 바로 위
    joyAim = dy > -R * .38 ? 0 : Math.abs(dx) < R * .38 ? 2 : 1;
  }
  let joyAim = 0;
  joy.addEventListener('pointermove', joyMove);
  const joyEnd = e => { if (e.pointerId !== joyId) return; joyId = null; joyX = 0; joyAim = 0; knob.style.transform = ''; };
  joy.addEventListener('pointerup', joyEnd); joy.addEventListener('pointercancel', joyEnd);
  root.querySelectorAll('[data-b]').forEach(b => {
    const k = b.dataset.b;
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('dn'); try { b.setPointerCapture(e.pointerId); } catch (_) {} if (k === 'jump') jumpQ = true; if (k === 'atk') { atkHeld = true; shootCd = 0; } if (k === 'skill') skill(); });
    const up = () => { b.classList.remove('dn'); if (k === 'atk') atkHeld = false; };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
  });
  const kd = e => {
    const k = e.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'arrowup', 'a', 'd', 'w'].includes(k)) { keys[k] = true; e.preventDefault(); }
    if (k === ' ' && !e.repeat) { jumpQ = true; e.preventDefault(); }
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
  function aimNow() { if (keys.arrowup || keys.w) return keys.arrowleft || keys.arrowright || keys.a || keys.d ? 1 : 2; return joyAim; }
  function shoot() {
    const pw = H().pow, tri = t < (buffs.badge || 0);
    const aim = aimNow(), ang = [0, -Math.PI / 4, -Math.PI / 2][aim];
    const mk = (da) => { const a = ang + da, vx = Math.cos(a) * 560 * P.face, vy = Math.sin(a) * 560; bul.push({ k: 'f_heart', x: P.x + P.face * (aim === 2 ? 4 : 26), y: P.y - (aim === 2 ? 62 : aim === 1 ? 50 : 32), vx, vy, dmg: pw, t0: t, face: P.face }); };
    mk(0); if (tri) { mk(-.26); mk(.26); }
    if (CO) vs.send({ e: 'b', x: Math.round(P.x + P.face * 26), y: Math.round(P.y - (aim === 2 ? 62 : aim === 1 ? 50 : 32)), a: aim, f: P.face, n: tri ? 3 : 1 });
    P.shootT = t; sfx.tone([1046, 1568], .035, 'triangle', .05);
  }
  function hurtEnemy(e, dmg, fromSkill, remote) {
    e.hp -= dmg; e.flash = t; if (!remote && dmg > 0) coHit(e.id, dmg);
    if (e.hp <= 0 && !e.dead && remote) { e.dead = true; e.dyingT = t; fx.push({ k: 'f_burst', x: e.x, y: e.y - e.d.h / 2, t0: t, life: .45, s: .7 }); return; }
    if (e.hp <= 0 && !e.dead) {
      e.dead = true; e.dyingT = t; addScore(e.d.pts); addGauge(fromSkill ? 0 : 10);
      fx.push({ k: 'f_burst', x: e.x, y: e.y - e.d.h / 2, t0: t, life: .45, s: .7 });
      for (let i = 0; i < 8; i++) { const a = Math.random() * 6.28, v = 80 + Math.random() * 120; fx.push({ star: 1, x: e.x, y: e.y - e.d.h / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t0: t, life: .6, col: ['#ffe45c', '#ff8fd0', '#fff', '#9fe3ff'][i % 4] }); }
      pop(e.x, e.y - e.d.h - 8, '+' + e.d.pts, '#ffe45c');
      if (Math.random() < .22) items.push({ k: Math.random() < .3 ? 'i_heart' : Math.random() < .5 ? 'i_gem' : 'i_star', x: e.x, y: Math.min(GROUND - 20, e.y - 20), vy: -200, fall: 1 });
      sfx.noise(.1, .14, 2400); sfx.tone([784, 1175], .05, 'square', .06); hud();
    } else if (!e.dead) sfx.tone([660], .03, 'square', .04);
  }
  function hurtBoss(d, remote) {
    if (!boss || boss.dead || (!boss.in && !remote)) return;
    boss.hp -= d; boss.flash = t; if (!remote) { addScore(10); coHit('B' + stage, d); }
    if (boss.hp <= 0) {
      boss.dead = true; boss.deadT = t; ebul = []; enemies.forEach(e => hurtEnemy(e, 99, true));
      for (let i = 0; i < 8; i++) setTimeout(() => { if (!boss) return; fx.push({ k: i % 2 ? 'f_burst' : 'f_bigheart', x: boss.x + (Math.random() - .5) * boss.W, y: boss.y - 30 - Math.random() * boss.H * .7, t0: t, life: .6, s: 1.1 }); sfx.noise(.3, .3, 600); }, i * 180);
      addScore(boss.kind === 'queen' ? 3000 : 1200); sfx.tone([523, 659, 784, 1046, 1318, 1568], .1, 'triangle', .14);
      if (CO && !remote) vs.send({ e: 'bk', s: stage });
      setTimeout(() => { if (state !== 'play') return; if (CO) coClear(); else if (stage >= LAST) ending(); else clearStage(); }, 2200);
    }
    hud();
  }
  function hurtPlayer(src) {
    if (t < P.inv || t < (buffs.shield || 0) || state !== 'play' || (CO && CO.dead)) return;
    P.hp--; P.inv = t + 1.6; P.hurtT = t; P.vy = -280; P.vx = (src != null ? Math.sign(P.x - src) || -1 : -P.face) * 220; P.on = false;
    sfx.tone([330, 220], .1, 'sawtooth', .07); hud();
    if (P.hp <= 0 && CO) { P.deathT = t; coopDown(); return; }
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
    const minX = arena && P.x > arena ? arena + 64 : camX + 64;
    P.x = Math.max(minX, Math.min(P.x, (arena ? arena + GW - 64 : lenX + 120)));
    const g = solid(P.x, P.y, oy, P.vy); if (g != null) { P.y = g; P.vy = 0; if (!P.on) { P.on = true; P.jumps = 0; if (t - P.airT > .18) P.landT = t; } } else { if (P.on) P.airT = t; P.on = false; }
    P.runPh += dt * (7 + Math.abs(P.vx) / 15);
    if (P.y > GH + 80) { P.y = GROUND; P.vy = 0; hurtPlayer(); }
    // 카메라 (협동에서 쓰러지면 친구를 따라가요)
    if (CO && CO.dead) { const m = Object.values(CO.mates).find(x => x.alive); if (m) { P.x = m.x; P.y = GROUND; P.vy = 0; } }
    if (arena && P.x > arena - 40) camX += (Math.min(arena, Math.max(0, P.x - GW * .36)) - camX) * Math.min(1, dt * 4);
    else camX = Math.max(camX, Math.min(P.x - GW * .36, (arena || lenX + 160) - GW * (arena ? 0 : .7)));
    if (arena && (camX > arena - 2 || boss)) camX = arena;
    // 공격
    shootCd -= dt; if (atkHeld && shootCd <= 0 && !(CO && CO.dead)) { shoot(); shootCd = .26; }
    // 적 등장
    const lead = CO ? Math.max(camX, ...Object.values(CO.mates).filter(m => m.alive).map(m => m.x - GW * .36)) : camX;
    for (const s of spawns) if (!s.on && s.x < lead + GW + 80) { s.on = true; const e = addEnemy(s.type, s.x); e.id = 'S' + s.i; if (CO && CO.pend[e.id]) { e.hp -= CO.pend[e.id]; delete CO.pend[e.id]; if (e.hp <= 0) hurtEnemy(e, 0, false, true); } }
    // 보스 등장
    if (arena && !boss && camX >= arena - 1) {
      boss = makeBoss();
      K('boss').hidden = false; K('quest').classList.add('on'); setTimeout(() => K('quest').classList.remove('on'), 2600);
      stageBanner('보스 등장!', boss.kind === 'queen' ? '마녀 여왕을 물리치고 사랑왕국을 지켜요' : `${boss.name}을 물리쳐요!`, 2000); sfx.tone([220, 196, 220, 196], .2, 'square', .07); hud();
    }
    // 내 총알
    for (const b of bul) {
      b.x += b.vx * dt; b.y += b.vy * dt;
      for (const e of enemies) if (!e.dead && Math.abs(b.x - e.x) < e.d.h * .5 && b.y > e.y - e.d.h - 10 && b.y < e.y + 8) { b.dead = true; hurtEnemy(e, b.dmg); break; }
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
      const d = e.d, a = t - e.t0, T = TG(e.x), toP = Math.sign(T.x - e.x) || -1; e.face = toP;
      if (d.ai === 'walk') e.x += toP * d.spd * dt * slow;
      if (d.ai === 'hop') { e.cd -= dt * slow; if (e.y >= GROUND && e.cd <= 0) { e.vy = -380; e.vx = toP * d.spd * 1.4; e.cd = 1.1; } e.vy += 1300 * dt; e.y += e.vy * dt * slow; e.x += e.vx * dt * slow; if (e.y >= GROUND) { e.y = GROUND; e.vy = 0; e.vx = 0; } }
      if (d.ai === 'float') { e.x += toP * d.spd * dt * slow; e.y = e.by + Math.sin(a * 2.2) * 26; }
      if (d.ai === 'swoop') { const dx = Math.abs(T.x - e.x); e.x += toP * d.spd * dt * slow; e.y += ((dx < 200 ? T.y - 40 : e.by) - e.y) * Math.min(1, dt * (dx < 200 ? 2.4 : 1.2)) * slow; }
      if (d.ai === 'jump') { e.cd -= dt * slow; if (e.y >= GROUND && e.cd <= 0) { e.vy = -520; e.cd = 1.4; } e.vy += 1300 * dt; e.y += e.vy * dt * slow; e.x += toP * d.spd * dt * slow * (e.y < GROUND ? 1 : .3); if (e.y >= GROUND) { e.y = GROUND; e.vy = 0; } }
      if (d.ai === 'roll') { e.x -= d.spd * dt * slow; e.rotA = (e.rotA || 0) - dt * 6 * slow; }
      if (d.ai === 'turret' || d.ai === 'shooter') {
        if (d.ai === 'shooter') { e.x += toP * d.spd * dt * slow * (Math.abs(T.x - e.x) > 160 ? 1 : -.4); if (d.fly) e.y = e.by + Math.sin(a * 1.6) * 20; }
        e.cd -= dt * slow;
        if (e.cd <= 0 && Math.abs(T.x - e.x) < GW * .8) { e.atkT = t; e.cd = d.ai === 'turret' ? 2.4 : 2.8; const ang = Math.atan2(T.y - 50 - (e.y - d.h / 2), T.x - e.x); ebul.push({ x: e.x, y: e.y - d.h / 2, vx: Math.cos(ang) * 170, vy: Math.sin(ang) * 170, r: 9, col: d.ai === 'turret' ? '#ff6fb5' : '#7a3fc8' }); }
      }
      if (e.x < camX - 120 && (!CO || Object.values(CO.mates).every(m => !m.alive || e.x < m.x - GW))) e.dead = true;
      // 밟기 / 부딪히기
      const ex = Math.abs(P.x - e.x), top = e.y - d.h;
      if (!(CO && CO.dead) && ex < d.h * .55 && P.y > top && P.y - 80 < e.y) {
        if (P.vy > 60 && oy <= top + 14 && !d.spike) { hurtEnemy(e, 3); P.vy = -430; P.jumps = 1; addGauge(4); fx.push({ k: 'f_burst', x: e.x, y: top + 6, t0: t, life: .3, s: .45 }); }
        else if (!(ex > d.h * .45)) hurtPlayer(e.x);
      }
    }
    enemies = enemies.filter(e => !e.dead || (e.dyingT && t - e.dyingT < .6));
    // 보스
    if (boss && !boss.dead && boss.kind === 'giant') giantAct(dt, slow, oy);
    else if (boss && !boss.dead) {
      const T = TG(boss.x), a = t - boss.t0, bx = arena + GW * .68;
      if (a < 2.2) { boss.x = bx + (1 - a / 2.2) * 260; boss.y = 290; }
      else { boss.in = true; boss.x = bx + Math.sin(a * .7) * 60; boss.y = 290 - Math.abs(Math.sin(a * .9)) * 30; }
      if (boss.in) {
        boss.cd -= dt * slow;
        if (boss.cd <= 0) {
          const pat = boss.pat++ % 3, hard = boss.hp < boss.max / 2;
          if (pat === 0) { const n = hard ? 7 : 5; for (let i = 0; i < n; i++) { const ang = Math.atan2(T.y - 60 - (boss.y - 150), T.x - boss.x) + (i - (n - 1) / 2) * .16; ebul.push({ x: boss.x - 40, y: boss.y - 150, vx: Math.cos(ang) * 190, vy: Math.sin(ang) * 190, r: 11, col: '#8a3fe0' }); } }
          if (pat === 1) { for (let i = 0; i < Math.min(hard ? 3 : 2, 4 - enemies.length); i++) { const e = addEnemy(i % 2 ? 'mage' : 'bee', boss.x - 60 - i * 40, i % 2 ? undefined : 120 + i * 50); e.by = e.y; } }
          if (pat === 2) { for (let i = 0; i < (hard ? 2 : 1); i++) fx.push({ k: 'f_circle', warn: 1, x: T.x + i * 120 * (Math.random() < .5 ? -1 : 1), y: GROUND - 6, t0: t, life: 1.4, s: .9 }); }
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
      if (d < 38 && !(CO && CO.dead)) { it.got = true; pickup(it); }
    }
    items = items.filter(i => !i.got);
    if (CO) coopTick(dt);
    // 문
    if (door && Math.abs(P.x - door.x) < 40 && state === 'play') clearStage();
    fx = fx.filter(f => t - f.t0 < f.life);
    pops = pops.filter(p => t - p.t0 < .9);
  }
  function makeBoss() {
    const b = makeBoss0(); if (CO) { b.hp = b.max = Math.round(b.max * (1 + .6 * (CO.n - 1))); const k = 'B' + stage; if (CO.pend[k]) { b.hp = Math.max(1, b.hp - CO.pend[k]); delete CO.pend[k]; } } return b;
  }
  function makeBoss0() {
    const def = STG[stage - 1], w = Math.ceil(stage / 5);
    if (def.boss === 'queen') { const hp = [60, 85, 110][w - 1]; return { kind: 'queen', name: BOSS_NAME.queen, x: arena + GW - 150, y: 280, hp, max: hp, t0: t, cd: 2.2, pat: 0, flash: -9, in: false, W: 140, H: 210 }; }
    const d = EN[def.boss], fly = !!d.fly, H = fly ? 118 : d.ai === 'roll' ? 110 : 140, hp = Math.round(20 + stage * 4.5);
    return { kind: 'giant', type: def.boss, d, name: BOSS_NAME[def.boss], x: arena + GW + 120, y: fly ? 200 : GROUND, by: 190, vy: 0, vx: 0, dir: -1, hp, max: hp, t0: t, cd: 2, pat: 0, flash: -9, in: false, W: H * .8, H, face: -1, hopCd: 1.2, atkT: -9 };
  }
  function giantAct(dt, slow, oy) {
    const T = TG(boss.x), a = t - boss.t0, home = arena + GW * .68, ai = boss.d.ai, fly = !!boss.d.fly, hard = boss.hp < boss.max / 2;
    if (!boss.in) { boss.x += (home - boss.x) * Math.min(1, dt * 2.2); if (a > 1.6) boss.in = true; return; }
    boss.face = Math.sign(T.x - boss.x) || -1;
    if (fly) { boss.x = home + Math.sin(a * .8) * GW * .18; boss.y = boss.by + Math.sin(a * 1.7) * 34; }
    else if (ai === 'hop' || ai === 'jump') {
      boss.hopCd -= dt * slow;
      if (boss.y >= GROUND && boss.hopCd <= 0) { boss.vy = ai === 'jump' ? -640 : -500; boss.vx = Math.sign(T.x - boss.x) * 130; boss.hopCd = hard ? 1.2 : 1.7; }
      boss.vy += 1300 * dt; boss.y += boss.vy * dt * slow; boss.x += boss.vx * dt * slow;
      if (boss.y >= GROUND) { if (boss.vy > 350) { sfx.noise(.25, .3, 300); for (const dx of [-1, 1]) ebul.push({ x: boss.x + dx * 40, y: GROUND - 12, vx: dx * 190, vy: 0, r: 10, col: '#7ab8ff' }); } boss.y = GROUND; boss.vy = 0; boss.vx = 0; }
    }
    else if (ai === 'roll') { boss.x += boss.dir * (hard ? 210 : 160) * dt * slow; if (boss.x < arena + 70) boss.dir = 1; if (boss.x > arena + GW - 70) boss.dir = -1; boss.face = boss.dir; }
    else if (ai !== 'turret') boss.x += Math.sign(T.x - boss.x) * Math.max(30, (boss.d.spd || 50) * .55) * dt * slow;
    boss.x = Math.max(arena + 60, Math.min(arena + GW - 60, boss.x));
    boss.cd -= dt * slow;
    if (boss.cd <= 0) {
      const pat = boss.pat++ % 3, cy = boss.y - boss.H * .55; boss.atkT = t;
      if (pat === 0) { const n = hard ? 5 : 3; for (let i = 0; i < n; i++) { const ang = Math.atan2(T.y - 50 - cy, T.x - boss.x) + (i - (n - 1) / 2) * .2; ebul.push({ x: boss.x, y: cy, vx: Math.cos(ang) * 180, vy: Math.sin(ang) * 180, r: 10, col: '#c050ff' }); } }
      if (pat === 1) { const pool = STG[stage - 1].pool; for (let i = 0; i < Math.min(hard ? 2 : 1, 3 - enemies.length); i++) addEnemy(pool[Math.floor(Math.random() * pool.length)], boss.x - 70 - i * 50); }
      if (pat === 2) fx.push({ k: 'f_circle', warn: 1, x: T.x, y: GROUND - 6, t0: t, life: 1.4, s: .9 });
      boss.cd = hard ? 1.9 : 2.6; sfx.tone([294, 247], .1, 'sawtooth', .05);
    }
    // 밟으면 아파요 (가시몬은 빼고), 그냥 부딪히면 내가 아파요
    const near = Math.abs(P.x - boss.x) < boss.W * .42, top = boss.y - boss.H;
    if (!(CO && CO.dead) && near && P.y > top && P.y - 90 < boss.y) {
      if (P.vy > 60 && oy <= top + 18 && !boss.d.spike) { hurtBoss(4); P.vy = -520; P.jumps = 1; fx.push({ k: 'f_burst', x: boss.x, y: top + 10, t0: t, life: .3, s: .6 }); }
      else hurtPlayer(boss.x);
    }
  }
  function bossPose() {
    const A = EANIM[boss.d.a], n = k => (A[k] || A.idle).length, ai = boss.d.ai, ph = t - boss.t0;
    if (boss.dead) return ['death', Math.min(n('death') - 1, Math.floor((t - boss.deadT) * 6))];
    if (A.hit && t - boss.flash < .2) return ['hit', Math.min(n('hit') - 1, Math.floor((t - boss.flash) * 12))];
    if (A.atk && t - boss.atkT < .45) return ['atk', Math.min(n('atk') - 1, Math.floor((t - boss.atkT) * 11))];
    if ((ai === 'hop' || ai === 'jump') && boss.y < GROUND - 1) return ['jump', boss.vy < -160 ? 1 : boss.vy < 160 ? 2 : 3];
    if (ai === 'turret' || ((ai === 'hop' || ai === 'jump') && boss.y >= GROUND)) return ['idle', Math.floor(ph * 5) % n('idle')];
    return ['run', Math.floor(ph * (ai === 'roll' ? 12 : 7)) % n('run')];
  }
  function pickup(it) {
    const k = it.k;
    if (k === 'i_star') { addScore(10); stars++; addGauge(2); sfx.tone([1318, 1760], .03, 'square', .04); hud(); return; }
    const say = (txt, col) => pop(it.x, it.y - 20, txt, col);
    if (k === 'i_heart' && CO && Object.values(CO.mates).some(m => !m.alive)) { vs.send({ e: 'rv' }); say('친구를 살렸어요!', '#ff5fa8'); }
    else if (k === 'i_heart') { if (P.hp < P.max) P.hp++; else addScore(200); say('하트 +1', '#ff5fa8'); }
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
  function platDraw(c, p) {
    const a = ATLAS[p.k]; if (!a || !atlasImg) return; const w = p.w + 14, h = w * a[3] / a[2];
    c.drawImage(atlasImg, a[0], a[1], a[2], a[3], p.x - w / 2, p.y - 10, w, h);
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
    c.setTransform(sc * dpr, 0, 0, sc * dpr, -camX * sc * dpr, 0);
    if (state === 'menu') { drawFx(c); return; }
    // 장식
    for (const d of deco) if (d.x > camX - 120 && d.x < camX + GW + 120) spr(c, d.k, d.x, GROUND + 4, DECO_H[d.k] || 80);
    if (door) spr(c, 'p_door', door.x, GROUND + 4, 120);
    for (const p of plats) if (p.x > camX - 100 && p.x < camX + GW + 100) platDraw(c, p);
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
    // 같이 하는 친구들
    if (CO) {
      for (const b of gbul) spr(c, 'f_heart', b.x, b.y + 14, 22, b.vx < 0, .8);
      for (const m of Object.values(CO.mates)) {
        if (!m.alive || (m.inv && Math.floor(t * 12) % 2 === 0)) continue;
        const hk = HEROES[m.hero] || HEROES[0];
        c.fillStyle = 'rgba(60,30,90,.16)'; c.beginPath(); c.ellipse(m.x, GROUND + 2, 24, 5, 0, 0, 7); c.fill();
        if (animImg && ANIM[hk.a]) drawFrame(c, hk.a, ANIM[hk.a][m.an] ? m.an : 'idle', m.fi, m.x, m.y, 90, m.face < 0, .92);
        c.font = '15px Jua, sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = 'rgba(80,20,90,.8)'; c.strokeText(m.name, m.x, m.y - 100); c.fillStyle = '#fff'; c.fillText(m.name, m.x, m.y - 100);
      }
    }
    // 친구와 나
    for (const f of friends) { const hk = HEROES.find(h => h.k === f.k).a; if (t - (f.shootT || -9) < .3) drawFrame(c, hk, 'atk', Math.min(5, Math.floor((t - f.shootT) * 20)), f.x, f.y + 34, 66, false, .95); else drawFrame(c, hk, 'jump', 2, f.x, f.y + 34 + Math.sin(t * 4 + f.n) * 3, 66, false, .95); }
    {
      const h = H(), run = P.on && Math.abs(P.vx) > 20, bob = run ? Math.abs(Math.sin(t * 13)) * 5 : Math.sin(t * 3) * 1.5;
      const blink = (CO && CO.dead) || (t < P.inv && t - P.hurtT > .42 && Math.floor(t * 14) % 2 === 0);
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
  function coopTick(dt) {
    for (const m of Object.values(CO.mates)) snapAt(m);
    for (const b of gbul) { b.x += b.vx * dt; b.y += b.vy * dt; for (const e of enemies) if (!e.dead && Math.abs(b.x - e.x) < e.d.h * .5 && b.y > e.y - e.d.h - 10 && b.y < e.y + 8) { b.dead = true; break; } if (!b.dead && boss && !boss.dead && Math.abs(b.x - boss.x) < boss.W * .5 && b.y > boss.y - boss.H && b.y < boss.y - 5) b.dead = true; }
    gbul = gbul.filter(b => !b.dead && t - b.t0 < 1.4);
    if (t - CO.sendT > .08) {
      CO.sendT = t;
      const l = Object.entries(CO.out); if (l.length) { vs.send({ e: 'h', l }); CO.out = {}; }
      const [an, fi] = CO.dead ? ['idle', 0] : heroPose();
      vs.send({ e: 'p', x: Math.round(P.x), y: Math.round(P.y), f: P.face, a: an, i: fi, h: hero, l: CO.dead ? 0 : 1, v: t < P.inv ? 1 : 0 });
    }
    if (t - CO.sT > .8) { CO.sT = t; vs.send({ e: 's', v: score }); }
    if (CO.dead && !Object.values(CO.mates).some(m => m.alive)) coopEnd(false);
  }
  function coopDown() {
    CO.dead = true; P.hp = 0; hud(); sfx.tone([523, 415, 330, 262], .16, 'triangle', .1);
    if (Object.values(CO.mates).some(m => m.alive)) stageBanner('앗, 쓰러졌어요', '친구가 하트를 먹으면 다시 일어나요', 2600);
  }
  function coopRevive() {
    if (!CO.dead || CO.over || state !== 'play') return;
    CO.dead = false; P.hp = Math.min(3, P.max); P.inv = t + 2.5; P.vy = 0; hud();
    stageBanner('다시 출발!', '친구가 살려 줬어요', 1400); sfx.tone([523, 784, 1046], .08, 'triangle', .1);
  }
  function coClear() {
    if (state !== 'play' || CO.over) return;
    if (stage >= CO.last) { coopEnd(true); return; }
    state = 'clear'; sfx.tone([523, 659, 784, 1046], .12, 'triangle', .12);
    stageBanner(`STAGE ${lab(stage)} 클리어!`, '다 같이 다음 곳으로 가요', 2600);
    setTimeout(() => { if (!CO.over) startStage(stage + 1); }, 3200);
  }
  function coopEnd(ok) {
    if (CO.over) return; CO.over = true; state = ok ? 'end' : 'over';
    const l = Object.entries(CO.out); if (l.length) vs.send({ e: 'h', l });
    vs.send({ e: 'end', v: score, ok });
    sfx.tone(ok ? [523, 659, 784, 1046] : [392, 330, 262, 196], .14, 'triangle', .12);
    setTimeout(() => showMenu(`<div class="pan"><div class="squad"><img src="${pic(H().k)}" alt=""${ok ? '' : ' style="filter:grayscale(.5)"'}></div><h3>${ok ? '다 같이 해냈어요!' : '모두 쓰러졌어요'}</h3><p>${ok ? '친구들과 마녀 여왕을 물리쳤어요!' : `STAGE ${lab(stage)}까지 갔어요.`}<br>내 별 점수 ${score.toLocaleString('ko-KR')}<br>순위를 모으는 중이에요…</p></div>`), 900);
  }
  function coopMsg(m) {
    if (!CO || CO.over) return;
    const mate = CO.mates[m.from];
    if (m.e === 'gone') { delete CO.mates[m.from]; CO.n = Math.max(1, CO.n - 1); return; }
    if (!mate) return;
    if (m.e === 'p') { mate.tx = +m.x || 0; mate.ty = Math.min(GROUND, +m.y || GROUND); mate.face = m.f < 0 ? -1 : 1; mate.an = String(m.a || 'idle').slice(0, 6); mate.fi = Math.max(0, Math.min(8, m.i | 0)); mate.hero = Math.max(0, Math.min(3, m.h | 0)); if (!mate.alive && m.l) mate.buf = []; snapPush(mate, mate.tx, mate.ty); mate.alive = !!m.l; mate.inv = m.v | 0; return; }
    if (m.e === 'b' && state === 'play') { const ang = [0, -Math.PI / 4, -Math.PI / 2][Math.max(0, Math.min(2, m.a | 0))], f = m.f < 0 ? -1 : 1; for (let i = 0; i < (m.n === 3 ? 3 : 1); i++) { const a = ang + (i - (m.n === 3 ? 1 : 0)) * .26; gbul.push({ x: +m.x || 0, y: +m.y || 0, vx: Math.cos(a) * 560 * f, vy: Math.sin(a) * 560, t0: t }); } return; }
    if (m.e === 'h' && Array.isArray(m.l) && state === 'play') {
      for (const [id, d0] of m.l.slice(0, 60)) {
        const d = Math.max(0, Math.min(99, +d0 || 0)), k = String(id);
        if (k === 'B' + stage) { if (boss && !boss.dead) hurtBoss(d, true); else if (!boss) CO.pend[k] = (CO.pend[k] || 0) + d; continue; }
        const e = enemies.find(x => x.id === k);
        if (e) { if (!e.dead) hurtEnemy(e, d, false, true); } else if (/^S\d+$/.test(k)) CO.pend[k] = (CO.pend[k] || 0) + d;
      }
      return;
    }
    if (m.e === 'bk' && (m.s | 0) === stage && state === 'play') { if (boss && !boss.dead) hurtBoss(boss.hp + 1, true); else if (!boss) setTimeout(() => coClear(), 600); return; }
    if (m.e === 'rv') { coopRevive(); return; }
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
    q('.av').src = pic(H().av);
    if (CO) { vs.on(coopMsg); q('[data-a=pause]').hidden = true; score = 0; tryLandscape(); startStage(CO.first); stageBanner('다 같이 출발!', `${CO.n}명 협동 · ${['쉬움', '보통', '어려움', '초고수'][CO.dif]}`, 2200); }
    else menu();
  });
  raf = requestAnimationFrame(frame);
  return {
    pause,
    destroy() { [bgA, bgB, cv].forEach(x => { if (x) { x.width = 0; x.height = 0; } });
      cancelAnimationFrame(raf); ro.disconnect(); clearTimeout(bannerT); clearTimeout(talkT);
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); document.removeEventListener('visibilitychange', onVis);
      if (!CO && (state === 'play' || state === 'pause')) record();
      try { if (document.fullscreenElement) document.exitFullscreen(); if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {}
    }
  };
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.aping = { mount };
})();

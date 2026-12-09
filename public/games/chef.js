/* 최씨네 게임장 · 꼬마 셰프 키친 (6~9세 터치 요리 게임) */
(() => {
'use strict';
const CSS = [
".ck{position:absolute;inset:0;overflow:auto;display:flex;flex-direction:column;background:linear-gradient(180deg,#fff2d7 0%,#ffe3c6 100%);color:#573a2c;font-family:Jua,sans-serif;user-select:none;-webkit-user-select:none}",
".ck [hidden]{display:none!important}.ck-top{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#fff9ee;box-shadow:0 3px 10px rgba(110,70,40,.08)}",
".ck-logo{width:42px;height:42px;border-radius:14px;display:grid;place-items:center;background:#ff9f52;color:#fff;font-size:25px;box-shadow:0 4px 0 #d77531}",
".ck-brand{flex:1;min-width:0}.ck-brand b{display:block;font-size:21px}.ck-brand small{font-size:12px;color:#a47b63}",
".ck-badge{padding:6px 10px;background:#fff0d7;border-radius:99px;color:#a76532;font-size:14px;white-space:nowrap}",
".ck-main{width:min(760px,100%);margin:auto;padding:14px;display:grid;gap:12px;align-content:start}",
".ck-card{background:#fffaf1;border:3px solid #fff;border-radius:22px;padding:15px;box-shadow:0 5px 0 rgba(194,123,69,.18)}",
".ck-title{font-size:24px;color:#a65d32;margin:0 0 5px}.ck-copy{font-size:15px;color:#98735e;line-height:1.45;margin:0 0 12px}",
".ck-hero{display:flex;justify-content:center;gap:12px;font-family:system-ui,sans-serif;font-size:clamp(44px,10vw,74px);padding:10px 0 4px}",
".ck-dishes,.ck-ingredients{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}",
".ck-pick{min-height:102px;border:2px solid #f1d9bd;border-radius:16px;background:#fff;color:#684a38;font:inherit;cursor:pointer;padding:8px 4px;display:grid;place-items:center;align-content:center;gap:4px}",
".ck-pick .emoji{font-family:system-ui,sans-serif;font-size:36px;line-height:1.1}.ck-pick b{font-size:15px;font-weight:400}.ck-pick small{font-size:11px;color:#a98770}",
".ck-pick.on{border-color:#ff9c54;background:#fff1e2;box-shadow:0 3px 0 #f4c49e}.ck-pick:disabled{opacity:.55}",
".ck-progress{display:flex;gap:6px;align-items:center}.ck-progress i{height:8px;flex:1;border-radius:20px;background:#f1dfca}.ck-progress i.on{background:#ff9d55}",
".ck-customer{display:flex;align-items:center;gap:12px}.ck-face{width:62px;height:62px;display:grid;place-items:center;border-radius:20px;background:#ffe8c7;font-family:system-ui,sans-serif;font-size:38px;flex:none}",
".ck-order{flex:1;background:#fff1dc;border-radius:16px;padding:10px 12px}.ck-order b{display:block;font-size:19px;color:#9a5730}.ck-order small{color:#a47b63;font-size:13px}",
".ck-selected{min-height:43px;background:#fff1dc;border-radius:13px;padding:9px 12px;color:#926b52;font-size:14px;line-height:1.4}",
".ck-primary{width:100%;min-height:54px;border:0;border-radius:16px;background:linear-gradient(135deg,#ffae5f,#f58248);color:#fff;font:inherit;font-size:21px;box-shadow:0 5px 0 #d86d38;cursor:pointer}.ck-primary:active{transform:translateY(2px);box-shadow:0 2px 0 #d86d38}",
".ck-secondary{min-height:48px;border:0;border-radius:14px;background:#ffefd9;color:#9a603c;font:inherit;font-size:17px;padding:8px 13px;cursor:pointer}",
".ck-actions{display:grid;grid-template-columns:1fr 1fr;gap:9px}.ck-step{font-size:16px;color:#a46a47;margin:0 0 8px}.ck-count{font-size:36px;color:#e98548;text-align:center;margin:10px 0}",
".ck-mix{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ck-mix div{border-radius:15px;background:#fff0dc;padding:14px;text-align:center;font-size:16px}.ck-mix b{display:block;font-family:system-ui,sans-serif;font-size:38px}",
".ck-note{text-align:center;font-size:15px;color:#9a7259;min-height:24px}",
"@media(max-width:420px){.ck-main{padding:9px}.ck-card{padding:12px}.ck-pick{min-height:88px}.ck-pick .emoji{font-size:31px}.ck-brand b{font-size:19px}}"
].join("\n");
const RECIPES = [
 {id:"pizza",name:"꼬마 피자",emoji:"🍕",face:"🐻",items:["치즈","토마토","밀가루"],desc:"고소하고 맛있는 피자를 만들어요!",steps:["반죽을 동그랗게 펴요","토마토 소스를 발라요","치즈를 솔솔 뿌려요"]},
 {id:"pancake",name:"폭신 팬케이크",emoji:"🥞",face:"🐰",items:["밀가루","달걀","우유"],desc:"폭신폭신 달콤한 팬케이크!",steps:["밀가루를 넣어요","달걀과 우유를 섞어요","노릇노릇 구워요"]},
 {id:"sandwich",name:"알록달록 샌드위치",emoji:"🥪",face:"🦊",items:["빵","치즈","상추"],desc:"신선한 재료로 샌드위치를 만들어요!",steps:["빵을 준비해요","치즈를 올려요","상추를 얹어요"]}
];
const PANTRY = [{n:"치즈",e:"🧀"},{n:"토마토",e:"🍅"},{n:"밀가루",e:"🌾"},{n:"달걀",e:"🥚"},{n:"우유",e:"🥛"},{n:"빵",e:"🍞"},{n:"상추",e:"🥬"},{n:"딸기",e:"🍓"},{n:"당근",e:"🥕"}];
function mount(el,api){
 if(!document.getElementById("ck-css")){const s=document.createElement("style");s.id="ck-css";s.textContent=CSS;document.head.appendChild(s)}
 el.innerHTML='<div class="ck"><header class="ck-top"><span class="ck-logo">♨</span><span class="ck-brand"><b>꼬마 셰프 키친</b><small>맛있는 요리를 만들어 봐요!</small></span><span class="ck-badge" data-k="round">오늘의 주문</span></header><main class="ck-main" data-k="main"></main></div>';
 const root=el.firstElementChild,main=root.querySelector('[data-k="main"]'),q=s=>root.querySelector(s);
 let state="menu",round=0,score=0,selected=[],prep=0,cook=0,note="",dish=RECIPES[0],startIndex=0;
 const old=()=>api.data("chef");
 const title=(a,b)=>'<section class="ck-card"><h2 class="ck-title">'+a+'</h2><p class="ck-copy">'+b+'</p>';
 function renderMenu(){
  state="menu";q('[data-k="round"]').textContent="요리 주문";
  const best=old().best||0;
  main.innerHTML=title("오늘은 어떤 요리를 만들까요?","주문을 고르고 재료를 준비해 손님에게 맛있게 서빙해요!")+
   '<div class="ck-hero"><span>👩‍🍳</span><span>🍓</span><span>🥕</span></div><div class="ck-dishes">'+RECIPES.map(r=>'<button class="ck-pick '+(RECIPES[startIndex].id===r.id?'on':'')+'" data-a="dish" data-id="'+r.id+'" aria-pressed="'+(RECIPES[startIndex].id===r.id)+'"><span class="emoji">'+r.emoji+'</span><b>'+r.name+'</b></button>').join('')+'</div><div class="ck-selected">🏆 최고 점수 '+best+'점 · 한 번에 세 명의 손님을 만나 봐요.</div><button class="ck-primary" data-a="start">주방 열기!</button></section>';
 }
 function progress(){
  return '<div class="ck-progress">'+[0,1,2,3].map(i=>'<i class="'+(i<=({order:0,prep:1,cook:2,serve:3}[state]??0)?'on':'')+'"></i>').join('')+'</div>';
 }
 function customer(){
  return '<div class="ck-customer"><span class="ck-face">'+dish.face+'</span><span class="ck-order"><b>'+dish.name+' 주세요!</b><small>'+dish.desc+'</small></span></div>';
 }
 function renderOrder(){
  state="order";q('[data-k="round"]').textContent=(round+1)+"/3 손님";
  main.innerHTML=progress()+title("주문을 확인해요", "손님이 원하는 재료를 모두 골라 주세요.")+customer()+
   '<div class="ck-ingredients">'+PANTRY.map(p=>'<button class="ck-pick '+(selected.includes(p.n)?'on':'')+'" data-a="ingredient" data-name="'+p.n+'" '+(selected.length>=dish.items.length&&!selected.includes(p.n)?'disabled':'')+'><span class="emoji">'+p.e+'</span><b>'+p.n+'</b></button>').join('')+'</div><div class="ck-selected">고른 재료: '+(selected.join(" · ")||"아직 없어요")+' ('+selected.length+"/"+dish.items.length+')</div><button class="ck-primary" data-a="next" '+(!dish.items.every(x=>selected.includes(x))?'disabled':'')+'>재료 준비하기</button></section>';
 }
 function renderPrep(){
  state="prep";q('[data-k="round"]').textContent=(round+1)+"/3 손님";
  main.innerHTML=progress()+title("재료를 손질해요","손질 버튼을 눌러 재료를 준비해 주세요.")+customer()+
   '<div class="ck-mix"><div><b>'+dish.emoji+'</b>오늘의 요리</div><div><b>🔪</b>재료 손질</div></div><div class="ck-count">'+prep+' / 3</div><div class="ck-note">'+(prep===3?"손질 완료! 아주 잘했어요.": "톡톡! 세 번 손질해 주세요.")+'</div><button class="ck-primary" data-a="prep">'+(prep===3?"다음 단계로!":"🔪 손질하기")+'</button></section>';
 }
 function renderCook(){
  state="cook";q('[data-k="round"]').textContent=(round+1)+"/3 손님";
  main.innerHTML=progress()+title("맛있게 요리해요","불 조절 버튼을 눌러 알맞게 익혀 주세요.")+customer()+
   '<div class="ck-hero"><span>🍳</span><span>🔥</span><span>'+dish.emoji+'</span></div><div class="ck-count">'+cook+' / 3</div><div class="ck-note">'+(cook===3?"맛있는 냄새가 솔솔! 완성했어요.":"불을 살짝 조절해 주세요.")+'</div><button class="ck-primary" data-a="cook">'+(cook===3?"완성 접시 보기!":"🔥 불 조절하기")+'</button></section>';
 }
 function renderServe(){
  state="serve";q('[data-k="round"]').textContent=(round+1)+"/3 손님";
  main.innerHTML=progress()+title("짜잔! 요리 완성","정성껏 만든 음식을 손님에게 전해 주세요.")+customer()+
   '<div class="ck-hero"><span>✨</span><span>'+dish.emoji+'</span><span>✨</span></div><div class="ck-selected">재료도 잘 골랐고 손질과 요리도 끝났어요. 맛있게 드세요!</div><button class="ck-primary" data-a="serve">🍽️ 서빙하기</button></section>';
 }
 function finish(){
  state="done";
  const bestScore=score;
  api.result("chef",bestScore,{rounds:3,completed:(old().completed||0)+1,lastScore:bestScore});
  main.innerHTML='<section class="ck-card" style="text-align:center"><div class="ck-hero">🏆🍰🎉</div><h2 class="ck-title">오늘의 요리 대성공!</h2><p class="ck-copy">세 명의 손님에게 맛있는 요리를 대접했어요.</p><div class="ck-count">'+bestScore+'점</div><div class="ck-selected">셰프 인증 완료! 다음에는 다른 메뉴에도 도전해 봐요.</div><div class="ck-actions"><button class="ck-secondary" data-a="menu">메뉴 선택</button><button class="ck-primary" data-a="retry">다시 요리!</button></div></section>';
  q('[data-k="round"]').textContent="주방장!";
  try{api.sfx.tone([523,659,784,1046],.12,"triangle",.08)}catch(e){}
 }
 function start(){round=0;score=0;chooseOrder()}
 function chooseOrder(){
  selected=[];prep=0;cook=0;
  dish=RECIPES[(startIndex+round)%RECIPES.length];
  renderOrder();
 }
 function click(e){
  const b=e.target.closest("button[data-a]");if(!b||b.disabled)return;
  const a=b.dataset.a;
  if(a==="dish"){const idx=RECIPES.findIndex(r=>r.id===b.dataset.id);if(idx>=0){startIndex=idx;renderMenu()}return}
  if(a==="start"||a==="retry"){start();return}
  if(a==="menu"){renderMenu();return}
  if(a==="ingredient"){const n=b.dataset.name;if(selected.includes(n))selected=selected.filter(x=>x!==n);else if(selected.length<dish.items.length)selected.push(n);renderOrder();return}
  if(a==="next"){if(dish.items.every(x=>selected.includes(x))){renderPrep()}else{q(".ck-note")&&(q(".ck-note").textContent="주문에 맞는 재료를 골라 주세요.")}return}
  if(a==="prep"){if(prep<3){prep++;try{api.sfx.tone([360+prep*90],.06,"triangle",.06)}catch(e){}renderPrep()}else renderCook();return}
  if(a==="cook"){if(cook<3){cook++;try{api.sfx.tone([430+cook*120],.07,"sine",.06)}catch(e){}renderCook()}else renderServe();return}
  if(a==="serve"){score+=100;round++;if(round>=3)finish();else chooseOrder();return}
 }
 root.addEventListener("click",click);renderMenu();
 return {pause(){},destroy(){root.removeEventListener("click",click)}};
}
window.ChoiGames=window.ChoiGames||{};window.ChoiGames.chef={mount};
})();
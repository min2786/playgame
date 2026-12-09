/* 최씨네 게임장 · 꼬마 꾸미기 공방 (탭으로 만드는 나만의 공간) */
(() => {
'use strict';
const CSS=[
".dc{position:absolute;inset:0;overflow:auto;display:flex;flex-direction:column;background:linear-gradient(160deg,#e7f5ff,#f5edff 55%,#fff1e4);color:#36456e;font-family:Jua,sans-serif;user-select:none;-webkit-user-select:none}",
".dc [hidden]{display:none!important}.dc-top{display:flex;align-items:center;gap:10px;padding:11px 14px;background:rgba(255,255,255,.78);border-bottom:1px solid #e4e9fa}",
".dc-mark{width:42px;height:42px;display:grid;place-items:center;border-radius:14px;background:#8c83ed;color:#fff;font-size:25px;box-shadow:0 4px 0 #5f5ab9}",
".dc-brand{flex:1}.dc-brand b{display:block;font-size:21px}.dc-brand small{font-size:12px;color:#8790b4}",
".dc-main{width:min(820px,100%);margin:auto;padding:13px;display:grid;gap:12px;align-content:start}",
".dc-card{background:#fff;border-radius:22px;padding:14px;box-shadow:0 5px 0 rgba(97,111,165,.12);border:2px solid #fff}",
".dc-title{margin:0 0 5px;font-size:24px;color:#5f5bad}.dc-copy{margin:0 0 11px;color:#8390b2;font-size:14px;line-height:1.45}",
".dc-themes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}.dc-theme{min-height:102px;border:2px solid #e2e6f7;border-radius:16px;background:#fff;color:#52628d;font:inherit;padding:9px;cursor:pointer}.dc-theme span{display:block;font-family:system-ui,sans-serif;font-size:36px}.dc-theme[aria-pressed=true]{border-color:#8c83ed;background:#f0efff;box-shadow:0 3px 0 #d8d5ff}",
".dc-scene{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(2,minmax(112px,1fr));gap:9px;min-height:250px;padding:12px;border-radius:20px;overflow:hidden;background:linear-gradient(180deg,#c9e8ff 0%,#f3e8d7 65%,#c8e6c1 100%);border:4px solid #fff;box-shadow:inset 0 -15px 0 rgba(108,159,108,.12)}",
".dc-scene[data-theme=garden]{background:linear-gradient(180deg,#a9dcff 0%,#dff7c8 65%,#8bd29a 100%)}.dc-scene[data-theme=pet]{background:linear-gradient(180deg,#f8dced,#fdf1df 70%,#e6cbf4)}",
".dc-slot{position:relative;min-width:0;min-height:104px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border:2px dashed rgba(108,123,176,.38);border-radius:16px;background:rgba(255,255,255,.45);color:#66769f;font:inherit;cursor:pointer;touch-action:manipulation}",
".dc-slot.active{border:3px solid #8c83ed;background:rgba(255,255,255,.82);box-shadow:0 0 0 3px rgba(140,131,237,.15)}.dc-slot .item{font-family:system-ui,sans-serif;font-size:clamp(34px,7vw,52px);line-height:1.05}.dc-slot small{font-size:12px;color:#65759b}.dc-slot.empty .item{font-size:22px;color:#9da9c8}",
".dc-palette{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.dc-item{min-height:74px;border:2px solid #e3e8f8;border-radius:14px;background:#fff;color:#52618b;font:inherit;cursor:pointer;padding:6px 3px}.dc-item span{display:block;font-family:system-ui,sans-serif;font-size:29px}.dc-item small{font-size:12px}.dc-item:active,.dc-slot:active{transform:translateY(1px)}",
".dc-hint{background:#f1f3ff;border-radius:13px;padding:9px 12px;color:#6877a0;font-size:14px;line-height:1.4}.dc-actions{display:grid;grid-template-columns:1fr 1fr;gap:9px}",
".dc-primary,.dc-secondary{min-height:52px;border:0;border-radius:15px;font:inherit;font-size:18px;cursor:pointer}.dc-primary{background:linear-gradient(135deg,#9b8bf1,#687fdf);color:#fff;box-shadow:0 5px 0 #5968b9}.dc-secondary{background:#edf0ff;color:#5b67a4;box-shadow:0 4px 0 #d3daf5}",
".dc-primary:active,.dc-secondary:active{transform:translateY(2px);box-shadow:none}.dc-result{text-align:center;padding:22px}.dc-big{font-size:clamp(32px,8vw,48px);color:#655fb1;margin:8px}",
"@media(max-width:410px){.dc-main{padding:8px}.dc-scene{gap:6px;padding:8px;grid-template-rows:repeat(2,minmax(92px,1fr))}.dc-slot{min-height:88px}.dc-item{min-height:66px}.dc-item span{font-size:25px}}"
].join("\n");
const THEMES=[
 {id:"room",name:"내 방",emoji:"🛏️",slots:["벽 장식","바닥","창가","가운데","오른쪽","소품"],items:[["🖼️","그림"],["🪴","화분"],["🛋️","소파"],["🧸","곰 인형"],["🪟","창문"],["💡","조명"],["🧺","바구니"],["🧸","토끼 인형"]]},
 {id:"garden",name:"비밀 정원",emoji:"🌳",slots:["하늘","왼쪽","가운데","오른쪽","길","쉼터"],items:[["🌻","해바라기"],["🌷","튤립"],["🦋","나비"],["🐝","꿀벌"],["⛲","분수"],["🌈","무지개"],["🪵","벤치"],["🍄","버섯"]]},
 {id:"pet",name:"펫 하우스",emoji:"🐶",slots:["벽 장식","침대","왼쪽","가운데","오른쪽","장난감"],items:[["🐶","강아지"],["🐱","고양이"],["🛏️","포근 침대"],["🦴","간식"],["🎾","공"],["🏠","집"],["🧶","실타래"],["🥣","밥그릇"]]}
];
function mount(el,api){
 if(!document.getElementById("dc-css")){const s=document.createElement("style");s.id="dc-css";s.textContent=CSS;document.head.appendChild(s)}
 el.innerHTML='<div class="dc"><header class="dc-top"><span class="dc-mark">✿</span><span class="dc-brand"><b>꼬마 꾸미기 공방</b><small>내가 좋아하는 공간 만들기</small></span></header><main class="dc-main" data-k="main"></main></div>';
 const root=el.firstElementChild,main=root.querySelector('[data-k="main"]');
 let theme=THEMES[0],active=0,design=Object.assign({},api.data("decorate").design||{}),screen="menu";
 const safeDesign=()=>{design[theme.id]=Array.isArray(design[theme.id])?design[theme.id]:Array(6).fill(null);};
 const score=()=>Object.values(design).reduce((sum,list)=>sum+(Array.isArray(list)?list.filter(Boolean).length:0),0);
 function menu(){
  screen="menu";
  main.innerHTML='<section class="dc-card"><h2 class="dc-title">어떤 곳을 꾸며 볼까요?</h2><p class="dc-copy">내가 좋아하는 물건을 골라 톡! 눌러 놓아 보세요. 정답은 없어요.</p><div class="dc-themes">'+THEMES.map(t=>'<button class="dc-theme" data-a="theme" data-id="'+t.id+'" aria-pressed="'+(theme.id===t.id)+'"><span>'+t.emoji+'</span>'+t.name+'</button>').join('')+'</div><div class="dc-hint" style="margin-top:12px">🌟 지금까지 만든 공간 '+score()+'곳의 꾸미기 기록이 이 회원증에 저장돼요.</div><button class="dc-primary" style="width:100%;margin-top:14px" data-a="start">꾸미기 시작!</button></section>';
 }
 function edit(){
  screen="edit";safeDesign();
  const items=theme.items;
  main.innerHTML='<section class="dc-card"><h2 class="dc-title">'+theme.emoji+' '+theme.name+' 꾸미기</h2><p class="dc-copy">먼저 꾸밀 자리를 고르고, 아래에서 놓고 싶은 물건을 선택해요.</p><div class="dc-scene" data-theme="'+theme.id+'">'+theme.slots.map((n,i)=>{const x=design[theme.id][i];return '<button class="dc-slot '+(active===i?'active ':'')+(x?'':'empty')+'" data-a="slot" data-index="'+i+'"><span class="item">'+(x?x.e:'＋')+'</span><small>'+(x?x.n:n)+'</small></button>'}).join('')+'</div><div class="dc-hint">선택한 자리: <b>'+theme.slots[active]+'</b> · 물건을 누르면 바로 배치돼요.</div><div class="dc-palette">'+items.map((x,i)=>'<button class="dc-item" data-a="item" data-index="'+i+'"><span>'+x[0]+'</span><small>'+x[1]+'</small></button>').join('')+'</div><div class="dc-actions"><button class="dc-secondary" data-a="menu">다른 공간</button><button class="dc-primary" data-a="finish">작품 저장</button></div></section>';
 }
 function done(){
  const count=design[theme.id].filter(Boolean).length,points=count*20;
  api.save("decorate",{design:design,theme:theme.id});
  api.result("decorate",points,{design:design,theme:theme.id,completed:(api.data("decorate").completed||0)+1});
  screen="done";
  main.innerHTML='<section class="dc-card dc-result"><div class="dc-big">🎨✨🏡</div><h2 class="dc-title">나만의 공간 완성!</h2><p class="dc-copy">'+theme.name+'에 '+count+'개의 물건을 놓았어요.</p><div class="dc-big">'+points+'점</div><div class="dc-actions"><button class="dc-secondary" data-a="menu">다른 곳 꾸미기</button><button class="dc-primary" data-a="edit">더 꾸미기</button></div></section>';
 }
 function click(e){
  const b=e.target.closest("button[data-a]");if(!b||b.disabled)return;
  const a=b.dataset.a;
  if(a==="theme"){theme=THEMES.find(t=>t.id===b.dataset.id)||THEMES[0];menu();return}
  if(a==="start"){safeDesign();active=0;edit();return}
  if(a==="slot"){active=Math.max(0,Math.min(5,Number(b.dataset.index)||0));edit();return}
  if(a==="item"){const x=theme.items[Number(b.dataset.index)];if(!x)return;safeDesign();design[theme.id][active]={e:x[0],n:x[1]};api.save("decorate",{design:design,theme:theme.id});edit();return}
  if(a==="finish"){safeDesign();done();return}
  if(a==="menu"){menu();return}
  if(a==="edit"){safeDesign();edit();return}
 }
 root.addEventListener("click",click);menu();
 return {pause(){},destroy(){root.removeEventListener("click",click)}};
}
window.ChoiGames=window.ChoiGames||{};window.ChoiGames.decorate={mount};
})();
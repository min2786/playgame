/* 최씨네 게임장 · 꼬마꾸미기 공방 FINAL VISUAL REBUILD */
(() => {
'use strict';
const CSS=[
".dc{position:absolute;inset:0;overflow:auto;background:radial-gradient(circle at 8% 0%,#fff7fd 0,#f2edff 42%,#e5edff 100%);color:#4a426f;font-family:Jua,'Malgun Gothic',sans-serif;user-select:none;-webkit-user-select:none}",
".dc *{box-sizing:border-box}.dc [hidden]{display:none!important}.dc button{font:inherit}.dc-top{height:70px;display:flex;align-items:center;gap:12px;padding:9px clamp(12px,3vw,30px);background:rgba(255,255,255,.86);border-bottom:1px solid #e5dcfb;box-shadow:0 5px 20px rgba(100,75,155,.08);position:relative;z-index:2}",
".dc-mark{width:48px;height:48px;display:grid;place-items:center;border-radius:17px;background:linear-gradient(145deg,#bd9aff,#8065df);color:#fff;font-size:29px;box-shadow:0 5px 0 #624ba9,0 8px 18px #9e8bdc66}",
".dc-brand{flex:1;min-width:0}.dc-brand b{display:block;font-size:clamp(19px,2.7vw,25px);letter-spacing:-.5px;color:#5d4d9a}.dc-brand small{font:600 11px system-ui,sans-serif;color:#9a8db9;letter-spacing:.4px}.dc-stat{background:#fff4ce;border:1px solid #ffe3a0;color:#906329;border-radius:999px;padding:9px 14px;font-size:14px;white-space:nowrap}",
".dc-main{width:min(1240px,100%);margin:0 auto;padding:clamp(10px,2vw,22px);display:grid;gap:15px;align-content:start}.dc-card{background:rgba(255,255,255,.9);border:1px solid #fff;border-radius:24px;padding:clamp(13px,2vw,22px);box-shadow:0 8px 24px rgba(89,70,147,.1)}",
".dc-title{margin:0 0 5px;font-size:clamp(22px,3vw,29px);color:#6553a2;letter-spacing:-.6px}.dc-copy{margin:0;color:#9489b4;font:500 13px/1.5 system-ui,sans-serif}",
".dc-menu-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px;margin-top:18px}.dc-theme{position:relative;min-width:0;text-align:left;border:2px solid #e8e0f8;border-radius:20px;background:linear-gradient(155deg,#fff,#f8f5ff);padding:10px;color:#5b4c8c;cursor:pointer;overflow:hidden;transition:transform .16s,border-color .16s,box-shadow .16s}.dc-theme:hover{transform:translateY(-3px);border-color:#b59be9;box-shadow:0 9px 22px #9077cb25}.dc-theme[aria-pressed=true]{border-color:#9377e5;box-shadow:0 0 0 3px #d9cdfb;background:#f6f0ff}.dc-theme-art{height:130px;border-radius:13px;overflow:hidden;background:#eee7ff;margin-bottom:9px}.dc-theme-art svg{width:100%;height:100%;display:block}.dc-theme b{font-size:17px;display:block}.dc-theme small{font:500 11px system-ui,sans-serif;color:#9b91b7}.dc-check{position:absolute;right:17px;top:16px;width:27px;height:27px;border-radius:50%;background:#8d71df;color:#fff;display:grid;place-items:center;font:700 15px system-ui;box-shadow:0 3px 7px #6d55b766}",
".dc-menu-foot{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:16px;padding:12px 15px;background:#f4f0ff;border-radius:15px;color:#8276a8;font:500 12px system-ui,sans-serif}.dc-primary,.dc-secondary,.dc-ghost{border:0;border-radius:15px;min-height:48px;padding:0 20px;cursor:pointer;font-size:17px;transition:transform .12s,filter .12s}.dc-primary{background:linear-gradient(135deg,#a98af4,#8068df);color:#fff;box-shadow:0 5px 0 #6350b1,0 8px 16px #8c74df45;text-shadow:0 1px 1px #6850a6}.dc-primary:active,.dc-secondary:active{transform:translateY(3px);box-shadow:none}.dc-secondary{background:linear-gradient(135deg,#fff,#eee9ff);color:#7462ad;box-shadow:0 4px 0 #d8cff1}.dc-ghost{background:#fff0f5;color:#c46e93;min-height:39px;font-size:14px;padding:0 13px;box-shadow:0 3px 0 #f4d5e2}",
".dc-work{display:grid;grid-template-columns:190px minmax(0,1fr);gap:15px;align-items:start}.dc-side{display:grid;gap:9px}.dc-side-label{font-size:13px;color:#998bb8;padding:5px 8px}.dc-side-theme{display:flex;align-items:center;gap:10px;padding:10px;border:2px solid #e8e0f8;border-radius:16px;background:#fff;text-align:left;color:#6c5c99;cursor:pointer}.dc-side-theme[aria-pressed=true]{border-color:#9e82e9;background:#f3edff;box-shadow:0 3px 0 #ded2f8}.dc-side-theme span{font-size:27px}.dc-side-theme b{font-size:14px}.dc-tip{padding:13px;border-radius:16px;background:linear-gradient(135deg,#fff7df,#fff1f6);font:500 12px/1.5 system-ui,sans-serif;color:#987c79}.dc-stage-card{padding:12px;min-width:0}.dc-stage-head{display:flex;align-items:center;gap:10px;margin:0 0 10px}.dc-stage-head h2{font-size:21px;margin:0;color:#6553a2}.dc-stage-head small{margin-left:auto;color:#a59abf;font:600 11px system-ui,sans-serif}.dc-stage{position:relative;width:100%;aspect-ratio:16/9;min-height:310px;max-height:610px;border-radius:20px;overflow:hidden;border:4px solid #fff;box-shadow:inset 0 0 0 1px #ffffffaa,0 9px 25px #58448622;background:#bce9fa;isolation:isolate}.dc-world{position:absolute;inset:0;width:100%;height:100%;display:block}.dc-world use{width:100%;height:100%}.dc-stage:after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,#ffffff08 45%,#4f31531a 100%);z-index:0}.dc-drop{position:absolute;z-index:1;width:15%;height:26%;min-width:65px;min-height:68px;transform:translate(-50%,-50%);border:2px dashed #ffffffc7;border-radius:19px;background:#fff4;border-color:#fff9;color:#fff;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:2px;cursor:pointer;text-shadow:0 1px 3px #573f66;transition:background .15s,border-color .15s,transform .15s}.dc-drop:before{content:'';position:absolute;inset:0;border-radius:17px;background:#fff2;z-index:-1}.dc-drop.active{border:3px solid #ffe16d;background:#fff5;box-shadow:0 0 0 4px #ffdf6b55,0 0 25px #fff5;transform:translate(-50%,-50%) scale(1.04)}.dc-drop .dc-placed{width:85%;height:79%;display:block;filter:drop-shadow(0 5px 3px #533b473d);animation:dc-pop .3s cubic-bezier(.2,1.4,.4,1)}.dc-drop .dc-placed svg{width:100%;height:100%}.dc-drop small{position:absolute;bottom:-17px;font:700 10px system-ui,sans-serif;white-space:nowrap;color:#fff;text-shadow:0 1px 4px #4c355b,0 0 5px #4c355b}.dc-plus{font:500 27px system-ui;color:#fff;text-shadow:0 2px 5px #6c529a}.dc-drop.filled{border-style:solid;border-color:#fff9;background:#fff1}.dc-drop.filled.active{border-color:#ffe16d}.dc-stage-hint{display:flex;justify-content:space-between;gap:8px;margin:9px 2px 0;color:#988db4;font:500 11px system-ui,sans-serif}.dc-palette-card{padding:12px 14px}.dc-palette-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}.dc-palette-head b{font-size:16px;color:#68579f}.dc-palette-head small{font:500 11px system-ui,sans-serif;color:#a49aba}.dc-palette{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:8px}.dc-item{min-width:0;border:2px solid #eee8fa;border-radius:15px;background:linear-gradient(155deg,#fff,#f8f4ff);min-height:94px;padding:6px 3px 5px;color:#72629c;cursor:pointer;transition:transform .12s,border-color .12s,box-shadow .12s}.dc-item:hover{transform:translateY(-2px)}.dc-item[aria-pressed=true]{border-color:#f3bf56;background:#fff8df;box-shadow:0 0 0 2px #ffeab5}.dc-item svg{display:block;width:58px;height:58px;margin:0 auto 2px;filter:drop-shadow(0 3px 2px #55334a22)}.dc-item small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px}.dc-actions{display:flex;gap:9px;justify-content:space-between;align-items:center;margin-top:13px}.dc-actions-left{display:flex;gap:8px}.dc-actions-right{display:flex;gap:9px}.dc-toast{position:fixed;left:50%;bottom:20px;transform:translate(-50%,16px);padding:10px 18px;border-radius:999px;background:#58458a;color:white;box-shadow:0 7px 20px #47366c55;opacity:0;pointer-events:none;transition:.2s;z-index:20;font-size:14px}.dc-toast.show{opacity:1;transform:translate(-50%,0)}.dc-complete{text-align:center;padding:20px}.dc-complete-stage{width:min(760px,100%);margin:14px auto;border-radius:20px;overflow:hidden;border:5px solid #fff;box-shadow:0 10px 28px #57417e22}.dc-complete-stage .dc-stage{min-height:0;border:0;border-radius:0;box-shadow:none}.dc-score{font-size:clamp(35px,7vw,54px);color:#8a6be0;text-shadow:0 3px 0 #e8dcff;margin:7px}.dc-complete-actions{display:flex;justify-content:center;gap:10px;margin-top:17px}",
"@keyframes dc-pop{0%{transform:scale(.3) rotate(-12deg);opacity:0}80%{transform:scale(1.1) rotate(3deg)}100%{transform:scale(1);opacity:1}}@keyframes dc-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}@media(max-width:820px){.dc-work{grid-template-columns:1fr}.dc-side{grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}.dc-side-label,.dc-tip{display:none}.dc-side-theme{justify-content:center;padding:8px 5px;flex-direction:column;gap:2px}.dc-side-theme span{font-size:23px}.dc-side-theme b{font-size:12px}.dc-stage{min-height:250px}.dc-palette{grid-template-columns:repeat(4,minmax(0,1fr))}.dc-item{min-height:78px}.dc-item svg{width:48px;height:48px}}@media(max-width:480px){.dc-top{height:60px}.dc-stat{font-size:11px;padding:7px 9px}.dc-main{padding:9px;gap:10px}.dc-menu-grid{gap:7px}.dc-theme{padding:6px;border-radius:14px}.dc-theme-art{height:86px}.dc-theme b{font-size:13px}.dc-theme small{font-size:9px}.dc-menu-foot{padding:10px;align-items:flex-start;flex-direction:column}.dc-menu-foot .dc-primary{width:100%}.dc-stage-card{padding:8px}.dc-stage{min-height:205px;border-radius:14px}.dc-drop{min-width:43px;min-height:48px;border-radius:12px}.dc-drop small{font-size:8px;bottom:-13px}.dc-drop .dc-placed{width:90%;height:78%}.dc-plus{font-size:20px}.dc-stage-head h2{font-size:17px}.dc-stage-hint{font-size:9px}.dc-palette{gap:5px}.dc-item{min-height:70px;border-radius:12px}.dc-item svg{width:40px;height:40px}.dc-item small{font-size:10px}.dc-actions{align-items:stretch}.dc-actions-left,.dc-actions-right{gap:6px}.dc-actions .dc-primary,.dc-actions .dc-secondary,.dc-actions .dc-ghost{font-size:13px;padding:0 10px;min-height:42px}.dc-complete-actions{flex-direction:column}.dc-complete-actions button{width:100%}}"
].join("\n");
const THEMES=[
 {id:"room",name:"내 방",icon:"🛏️",desc:"아늑하고 포근한 나만의 방",slots:["창가","벽 장식","침대 옆","가운데","왼쪽","오른쪽"],positions:[[17,37],[43,29],[70,43],[52,72],[28,72],[85,72]],items:[["picture","그림"],["plant","화분"],["sofa","소파"],["bear","곰 인형"],["window","창문"],["lamp","조명"],["basket","바구니"],["bunny","토끼 인형"]]},
 {id:"garden",name:"비밀 정원",icon:"🌳",desc:"꽃과 나비가 가득한 작은 정원",slots:["왼쪽 꽃밭","정원 입구","가운데","오른쪽","앞쪽","쉼터"],positions:[[17,64],[43,37],[57,68],[83,58],[35,81],[76,82]],items:[["sunflower","해바라기"],["tulip","튤립"],["butterfly","나비"],["bee","꿀벌"],["fountain","분수"],["rainbow","무지개"],["bench","벤치"],["mushroom","버섯"]]},
 {id:"pet",name:"펫 하우스",icon:"🐶",desc:"귀여운 친구들이 사는 포근한 집",slots:["창가","장난감 자리","펫 하우스","가운데","침대 옆","오른쪽"],positions:[[17,34],[38,71],[78,33],[58,67],[24,75],[86,76]],items:[["dog","강아지"],["cat","고양이"],["petbed","포근 침대"],["bone","간식"],["ball","공"],["house","집"],["yarn","실타래"],["bowl","밥그릇"]]}
];
const getTheme=id=>THEMES.find(t=>t.id===id)||THEMES[0];
const sprite=id=>'<svg viewBox="0 0 160 160" aria-hidden="true"><use href="assets/decorate-items.svg#'+id+'"></use></svg>';
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function mount(el,api){
 if(!document.getElementById("dc-css")){const s=document.createElement("style");s.id="dc-css";s.textContent=CSS;document.head.appendChild(s)}
 el.innerHTML='<div class="dc"><header class="dc-top"><span class="dc-mark">✿</span><span class="dc-brand"><b>꼬마꾸미기 공방</b><small>MY LITTLE DECOR STUDIO · 나만의 공간 만들기</small></span><span class="dc-stat" data-k="stat">✨ 0개 꾸미기</span></header><main class="dc-main" data-k="main"></main><div class="dc-toast" data-k="toast"></div></div>';
 const root=el.firstElementChild,main=root.querySelector('[data-k="main"]'),stat=root.querySelector('[data-k="stat"]'),toast=root.querySelector('[data-k="toast"]');
 const previous=api.data("decorate")||{};
 let theme=getTheme(previous.theme),active=0,screen="menu",design=JSON.parse(JSON.stringify(previous.design||{})),history=[],toastTimer=0;
 const normalize=()=>{
  THEMES.forEach(t=>{
   const source=Array.isArray(design[t.id])?design[t.id]:[];
   design[t.id]=Array.from({length:6},(_,i)=>{
    const raw=source[i];if(!raw)return null;
    const item=t.items.find(x=>x[0]===raw.id||x[1]===raw.n||x[0]===raw.e||x[1]===raw.name);
    return item?{id:item[0],n:item[1]}:null;
   });
  });
 };
 normalize();
 const countAll=()=>Object.values(design).reduce((sum,list)=>sum+(Array.isArray(list)?list.filter(Boolean).length:0),0);
 const countTheme=t=>(design[t.id]||[]).filter(Boolean).length;
 const persist=()=>{api.save("decorate",{design:design,theme:theme.id});stat.textContent="✨ "+countAll()+"개 꾸미기"};
 const notify=message=>{toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),1250)};
 const selectedItem=slot=>{const p=(design[theme.id]||[])[slot];return p&&theme.items.find(x=>x[0]===p.id)||null};
 function sceneMarkup(){
  const positions=theme.positions;
  const zones=theme.slots.map((label,i)=>{
   const item=selectedItem(i),xy=positions[i];
   return '<button class="dc-drop '+(item?'filled ':'')+(active===i?'active':'')+'" style="left:'+xy[0]+'%;top:'+xy[1]+'%" data-a="slot" data-index="'+i+'" aria-label="'+esc(label)+' 선택"><span class="dc-placed">'+(item?sprite(item[0]):'<span class="dc-plus">＋</span>')+'</span><small>'+(item?esc(item[1]):esc(label))+'</small></button>';
  }).join("");
  const guide=theme.id==="room"?"오늘은 포근한 내 방을 만들자!":theme.id==="garden"?"꽃 친구들이 기다리고 있어!":"우리 친구들이 좋아할 집을 꾸며 보자!";
  return '<div class="dc-stage" data-theme="'+theme.id+'"><svg class="dc-world" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="assets/decorate-worlds.svg#world-'+theme.id+'"></use></svg>'+zones+'<div class="dc-guide" aria-hidden="true"><svg class="dc-guide-girl" viewBox="0 0 160 160"><use href="assets/decorate-items.svg#guide-girl"></use></svg><svg class="dc-guide-cat" viewBox="0 0 160 160"><use href="assets/decorate-items.svg#guide-cat"></use></svg><span class="dc-guide-bubble">'+guide+'</span></div></div>';
 }
 function menu(){
  screen="menu";
  main.innerHTML='<section class="dc-card"><h2 class="dc-title">어떤 곳을 꾸며 볼까요?</h2><p class="dc-copy">마음에 드는 공간을 골라 나만의 작품을 만들어 보세요. 마음껏 바꿔도 괜찮아요!</p><div class="dc-menu-grid">'+THEMES.map(t=>'<button class="dc-theme" data-a="theme" data-id="'+t.id+'" aria-pressed="'+(theme.id===t.id)+'"><div class="dc-theme-art"><svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice"><use href="assets/decorate-worlds.svg#world-'+t.id+'"></use></svg></div>'+(theme.id===t.id?'<span class="dc-check">✓</span>':'')+'<b>'+t.icon+' '+t.name+'</b><small>'+t.desc+' · '+countTheme(t)+'개 배치</small></button>').join("")+'</div><div class="dc-menu-foot"><span>🌟 지금까지 '+countAll()+'개의 소품을 배치했어요. 작품은 자동으로 저장돼요.</span><button class="dc-primary" data-a="start">이 공간 꾸미기 시작 ✨</button></div></section>';
 }
 function edit(){
  screen="edit";active=Math.max(0,Math.min(5,active));
  main.innerHTML='<div class="dc-work"><aside class="dc-side"><div class="dc-side-label">꾸밀 공간 선택</div>'+THEMES.map(t=>'<button class="dc-side-theme" data-a="theme" data-id="'+t.id+'" aria-pressed="'+(theme.id===t.id)+'"><span>'+t.icon+'</span><b>'+t.name+'</b></button>').join("")+'<div class="dc-tip">💡 자리를 먼저 누르고 아래 소품을 선택해 보세요. 소품은 언제든 바꿀 수 있어요!</div></aside><section class="dc-card dc-stage-card"><div class="dc-stage-head"><h2>'+theme.icon+' '+theme.name+' 꾸미기</h2><small>MY LITTLE WORLD · '+countTheme(theme)+'/6</small></div>'+sceneMarkup()+'<div class="dc-stage-hint"><span>✨ 반짝이는 자리를 누르면 소품을 놓을 수 있어요.</span><span>선택: '+esc(theme.slots[active])+'</span></div></section></div><section class="dc-card dc-palette-card"><div class="dc-palette-head"><b>🎀 꾸미기 소품</b><small>마음에 드는 소품을 톡! 눌러 보세요.</small></div><div class="dc-palette">'+theme.items.map((x,i)=>'<button class="dc-item" data-a="item" data-index="'+i+'" aria-pressed="'+(selectedItem(active)?.[0]===x[0])+'">'+sprite(x[0])+'<small>'+x[1]+'</small></button>').join("")+'</div><div class="dc-actions"><div class="dc-actions-left"><button class="dc-ghost" data-a="clear">선택 소품 치우기</button><button class="dc-secondary" data-a="undo" '+(history.length?'':'disabled')+'>↶ 되돌리기</button></div><div class="dc-actions-right"><button class="dc-secondary" data-a="menu">공간 선택</button><button class="dc-primary" data-a="finish">작품 저장 ✨</button></div></div></section>';
 }
 function finish(){
  const n=countTheme(theme),points=n*20,old=api.data("decorate")||{};
  persist();
  api.result("decorate",points,{design:design,theme:theme.id,completed:(old.completed||0)+1});
  screen="done";
  main.innerHTML='<section class="dc-card dc-complete"><div style="font-size:42px">🎨 ✨ 🏡</div><h2 class="dc-title">나만의 '+theme.name+' 완성!</h2><p class="dc-copy">멋져요! '+n+'개의 소품으로 특별한 공간을 만들었어요.</p><div class="dc-complete-stage">'+sceneMarkup()+'</div><div class="dc-score">+'+points+' P</div><p class="dc-copy">작품이 저장되었어요. 다른 공간도 꾸며 볼까요?</p><div class="dc-complete-actions"><button class="dc-secondary" data-a="menu">다른 공간 꾸미기</button><button class="dc-primary" data-a="edit">계속 꾸미기</button></div></section>';
 }
 function click(e){
  const b=e.target.closest("button[data-a]");if(!b||b.disabled)return;
  const a=b.dataset.a;
  if(a==="theme"){theme=getTheme(b.dataset.id);active=0;if(screen==="menu")menu();else edit();return}
  if(a==="start"){active=0;edit();return}
  if(a==="slot"){active=Math.max(0,Math.min(5,Number(b.dataset.index)||0));edit();return}
  if(a==="item"){
   const item=theme.items[Number(b.dataset.index)];if(!item)return;
   history.push(JSON.stringify(design[theme.id]));if(history.length>20)history.shift();
   design[theme.id][active]={id:item[0],n:item[1]};
   const next=design[theme.id].findIndex((x,i)=>!x&&i!==active);if(next>=0)active=next;
   persist();edit();notify(item[1]+"을(를) 놓았어요!");return;
  }
  if(a==="clear"){
   if(!design[theme.id][active]){notify("치울 소품이 없어요.");return}
   history.push(JSON.stringify(design[theme.id]));design[theme.id][active]=null;persist();edit();notify("소품을 치웠어요.");return;
  }
  if(a==="undo"){
   const prev=history.pop();if(prev){design[theme.id]=JSON.parse(prev);persist();edit();notify("한 단계 되돌렸어요.")}return;
  }
  if(a==="finish"){finish();return}
  if(a==="menu"){menu();return}
  if(a==="edit"){edit();return}
 }
 root.addEventListener("click",click);menu();
 return {pause(){},destroy(){root.removeEventListener("click",click);clearTimeout(toastTimer)}};
}
window.ChoiGames=window.ChoiGames||{};window.ChoiGames.decorate={mount};
})();
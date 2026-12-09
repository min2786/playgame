/* 최씨네 게임장 · 꼬마 레이서 (Canvas 2D low-power racer) */
(() => {
'use strict';
const CSS=[
".kr{position:absolute;inset:0;display:flex;flex-direction:column;overflow:hidden;background:linear-gradient(#9be0ff,#e5f5ff 55%,#91d17d 56%,#5eaf67);color:#fff;font-family:Jua,sans-serif;user-select:none;-webkit-user-select:none}",
".kr [hidden]{display:none!important}.kr-hud{display:flex;align-items:center;gap:7px;padding:8px 10px;background:rgba(29,50,100,.78);z-index:2}",
".kr-stat{min-width:54px;text-align:center;border-radius:11px;padding:5px 7px;background:rgba(255,255,255,.15);line-height:1.05}.kr-stat small{display:block;font-size:11px;color:#dbe9ff;margin-bottom:3px}.kr-stat b{font-size:17px;font-weight:400;font-variant-numeric:tabular-nums}",
".kr-meter{height:10px;flex:1;max-width:160px;border-radius:99px;background:rgba(255,255,255,.25);overflow:hidden}.kr-meter i{display:block;height:100%;width:0;background:#ffdf59;border-radius:99px}",
".kr-canvas-wrap{position:relative;flex:1;min-height:0;overflow:hidden}.kr canvas{width:100%;height:100%;display:block;touch-action:none}",
".kr-controls{display:grid;grid-template-columns:1fr 1.2fr 1fr;gap:10px;padding:9px 14px max(10px,env(safe-area-inset-bottom));background:rgba(26,55,86,.88)}",
".kr-ctl{min-height:58px;border:0;border-radius:16px;background:linear-gradient(145deg,#fff,#d9e6ff);color:#354d91;font:inherit;font-size:21px;box-shadow:0 5px 0 #9bb0d9;cursor:pointer;touch-action:manipulation}",
".kr-ctl.boost{background:linear-gradient(145deg,#ffdf6b,#ff9e4b);color:#7b4b26;box-shadow:0 5px 0 #d77a35;font-size:18px}",
".kr-ctl:active{transform:translateY(3px);box-shadow:0 2px 0 #7892c5}",
".kr-overlay{position:absolute;inset:0;z-index:4;display:grid;place-items:center;padding:14px;background:rgba(26,43,94,.28);backdrop-filter:blur(5px);overflow:auto}",
".kr-panel{width:min(430px,100%);max-height:100%;overflow:auto;text-align:center;padding:21px 18px;border:3px solid #fff;border-radius:25px;background:linear-gradient(160deg,#fff,#eef5ff);color:#364a83;box-shadow:0 16px 40px rgba(24,45,100,.22)}",
".kr-hero{font-family:system-ui,sans-serif;font-size:clamp(48px,12vw,74px);margin:0 0 7px}.kr-panel h2{font-size:clamp(29px,7vw,38px);margin:0 0 7px;color:#415aab}.kr-panel p{font-size:15px;line-height:1.5;color:#7483ab;margin:0 0 14px}",
".kr-best{display:inline-block;padding:6px 13px;border-radius:99px;background:#fff3d1;color:#9a6d24;font-size:13px;margin-bottom:12px}",
".kr-primary{width:100%;min-height:56px;border:0;border-radius:16px;background:linear-gradient(130deg,#ffbd54,#ff8754);color:#fff;font:inherit;font-size:22px;box-shadow:0 5px 0 #d66c43;cursor:pointer}",
".kr-actions{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:12px}.kr-secondary{min-height:48px;border:0;border-radius:14px;background:#e9efff;color:#5269a9;font:inherit;font-size:17px;cursor:pointer}",
".kr-note{background:#f0f4ff;border-radius:13px;padding:10px;color:#6a7ba4;font-size:14px;line-height:1.45;margin:10px 0}",
"@media(max-height:560px){.kr-hud{padding:4px 8px}.kr-controls{padding-top:5px;padding-bottom:6px}.kr-ctl{min-height:46px}.kr-panel{padding:13px}.kr-hero{font-size:42px}.kr-panel p{margin-bottom:8px}}"
].join("\n");
function mount(el,api){
 if(!document.getElementById("kr-css")){const s=document.createElement("style");s.id="kr-css";s.textContent=CSS;document.head.appendChild(s)}
 el.innerHTML='<div class="kr"><div class="kr-hud" data-k="hud" hidden><span class="kr-stat"><small>거리</small><b data-k="dist">0m</b></span><span class="kr-meter"><i data-k="meter"></i></span><span class="kr-stat"><small>별</small><b data-k="stars">0</b></span><span class="kr-stat"><small>생명</small><b data-k="life">♥♥♥</b></span><button class="kr-secondary" data-a="pause" aria-label="일시정지">Ⅱ</button></div><div class="kr-canvas-wrap"><canvas data-k="canvas"></canvas><div class="kr-overlay" data-k="overlay"></div></div><div class="kr-controls" data-k="controls" hidden><button class="kr-ctl" data-a="left">◀ 왼쪽</button><button class="kr-ctl boost" data-a="boost">⭐ 부스터</button><button class="kr-ctl" data-a="right">오른쪽 ▶</button></div></div>';
 const root=el.firstElementChild,q=s=>root.querySelector(s),K=k=>q('[data-k="'+k+'"]'),canvas=K("canvas"),ctx=canvas.getContext("2d",{alpha:false});
 let W=360,H=560,dpr=1,raf=0,last=0,state="menu",lane=1,entities=[],spawn=0,distance=0,stars=0,lives=3,boost=0,roadOffset=0,elapsed=0,score=0;
 const TARGET=1500;
 function roundedRect(x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.arcTo(x+w,y,x+w,y+r,r);ctx.lineTo(x+w,y+h-r);ctx.arcTo(x+w,y+h,x+w-r,y+h,r);ctx.lineTo(x+r,y+h);ctx.arcTo(x,y+h,x,y+h-r,r);ctx.lineTo(x,y+r);ctx.arcTo(x,y,x+r,y,r);ctx.closePath();}
 const best=()=>api.data("racer").best||0;
 function size(){
  const r=canvas.getBoundingClientRect();W=Math.max(280,r.width);H=Math.max(300,r.height);dpr=Math.min(1.5,window.devicePixelRatio||1);
  canvas.width=Math.floor(W*dpr);canvas.height=Math.floor(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw();
 }
 const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(size):null;if(ro)ro.observe(canvas);else window.addEventListener('resize',size);
 function overlay(mark,title,copy,buttons){
  K("overlay").hidden=false;
  K("overlay").innerHTML='<section class="kr-panel"><div class="kr-hero">'+mark+'</div><h2>'+title+'</h2><p>'+copy+'</p>'+buttons+'</section>';
 }
 function menu(){
  state="menu";K("hud").hidden=true;K("controls").hidden=true;
  overlay("🏎️💨🏁","꼬마 레이서","세 개의 차선을 달리며 별을 모으고 장애물을 피해 결승선까지 가요!","<div class='kr-best'>🏆 최고 점수 "+best()+"점</div><div class='kr-note'>◀ ▶ 버튼으로 방향을 바꾸고, 부스터로 빠르게 달려요.</div><button class='kr-primary' data-a='start'>출발!</button>");
  draw();
 }
 function hud(){
  K("dist").textContent=Math.min(TARGET,Math.floor(distance))+"m";K("stars").textContent=stars;K("life").textContent="♥".repeat(lives)+"♡".repeat(3-lives);K("meter").style.width=Math.min(100,distance/TARGET*100)+"%";
 }
 function roadX(l){return W*.5+(l-1)*W*.28}\n function laneX(l,y){const topW=W*.24,botW=W*.84,topY=H*.12,p=Math.max(0,Math.min(1,(y-topY)/(H-topY)));return W*.5+(l-1)*(topW+(botW-topW)*p)/3}
 function draw(){
  if(!ctx)return;
  const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,"#87d7ff");sky.addColorStop(.52,"#d9f2ff");sky.addColorStop(.53,"#8bd17b");sky.addColorStop(1,"#4eaa65");
  ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  ctx.fillStyle="#5caa62";ctx.fillRect(0,H*.56,W,H*.44);
  for(let i=0;i<7;i++){const x=((i*97+roadOffset*.25)% (W+80))-40;ctx.fillStyle=i%2?"#75bd6b":"#a0d77a";ctx.beginPath();ctx.arc(x,H*.35+(i%3)*H*.08,18+(i%2)*10,0,Math.PI*2);ctx.fill()}
  const topW=W*.24,botW=W*.84,topY=H*.12,bottomY=H;
  ctx.fillStyle="#647184";ctx.beginPath();ctx.moveTo(W/2-topW/2,topY);ctx.lineTo(W/2+topW/2,topY);ctx.lineTo(W/2+botW/2,bottomY);ctx.lineTo(W/2-botW/2,bottomY);ctx.closePath();ctx.fill();
  ctx.fillStyle="#f5f0df";ctx.beginPath();ctx.moveTo(W/2-topW/2,topY);ctx.lineTo(W/2-topW/2+7,topY);ctx.lineTo(W/2-botW/2+12,bottomY);ctx.lineTo(W/2-botW/2,bottomY);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(W/2+topW/2-7,topY);ctx.lineTo(W/2+topW/2,topY);ctx.lineTo(W/2+botW/2,bottomY);ctx.lineTo(W/2+botW/2-12,bottomY);ctx.closePath();ctx.fill();
  const perspective=(y)=>((y-topY)/(bottomY-topY));
  for(let laneLine=1;laneLine<=2;laneLine++){
   const xTop=W/2-topW/2+topW*laneLine/3,xBot=W/2-botW/2+botW*laneLine/3;
   ctx.strokeStyle="rgba(255,255,255,.65)";ctx.lineWidth=3;
   for(let j=0;j<6;j++){
    const p=((j/6+roadOffset/130)%1);const y=topY+p*(bottomY-topY),x=xTop+(xBot-xTop)*p,half=2+p*2;
    ctx.beginPath();ctx.moveTo(x-half,y);ctx.lineTo(x+half,y+8+p*9);ctx.stroke();
   }
  }
  for(const ob of entities){
   const p=Math.max(0,Math.min(1,(ob.y-topY)/(bottomY-topY))),x=laneX(ob.lane,ob.y),sz=14+p*22;
   if(ob.kind==="star"){ctx.font=(sz*1.8)+"px system-ui";ctx.textAlign="center";ctx.fillText("⭐",x,ob.y+sz*.45)}
   else{ctx.fillStyle=ob.kind==="cone"?"#ff914c":"#8b8fa4";roundedRect(x-sz*.6,ob.y-sz*.65,sz*1.2,sz*1.3,sz*.22);ctx.fill();ctx.fillStyle="rgba(255,255,255,.55)";ctx.fillRect(x-sz*.42,ob.y-sz*.18,sz*.84,sz*.19)}
  }
  const py=H-75,px=laneX(lane,py),carW=Math.min(60,W*.16),carH=carW*1.34;
  ctx.fillStyle="rgba(20,38,72,.22)";ctx.beginPath();ctx.ellipse(px,py+carH*.42,carW*.62,carH*.22,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#263e67";ctx.fillRect(px-carW*.54,py-carH*.22,carW*.19,carH*.48);ctx.fillRect(px+carW*.35,py-carH*.22,carW*.19,carH*.48);
  ctx.fillStyle=boost>0?"#ff9a52":"#4c8ee8";roundedRect(px-carW*.43,py-carH*.52,carW*.86,carH,carW*.23);ctx.fill();
  ctx.fillStyle="#b8eaff";roundedRect(px-carW*.27,py-carH*.39,carW*.54,carH*.28,7);ctx.fill();
  ctx.fillStyle="#ffe47b";ctx.fillRect(px-carW*.33,py+carH*.29,carW*.18,5);ctx.fillRect(px+carW*.15,py+carH*.29,carW*.18,5);
  ctx.font="24px system-ui";ctx.textAlign="center";ctx.fillText("😊",px,py+carH*.12);
  if(state==="menu"){ctx.fillStyle="rgba(255,255,255,.35)";ctx.fillRect(0,0,W,H)}
 }
 function start(){
  state="play";lane=1;entities=[];spawn=.8;distance=0;stars=0;lives=3;boost=0;roadOffset=0;elapsed=0;score=0;last=performance.now();
  K("overlay").hidden=true;K("hud").hidden=false;K("controls").hidden=false;hud();if(!raf)raf=requestAnimationFrame(frame);
 }
 function changeLane(d){if(state==="play")lane=Math.max(0,Math.min(2,lane+d))}
 function frame(now){
  raf=0;if(state!=="play")return;
  const dt=Math.min(.04,Math.max(0,(now-last)/1000));last=now;elapsed+=dt;
  const speed=boost>0?1.5:1;boost=Math.max(0,boost-dt);
  distance+=dt*47*speed;roadOffset+=dt*280*speed;spawn-=dt;
  if(spawn<=0){const kind=Math.random()<.57?"star":(Math.random()<.55?"cone":"rock");let l=Math.floor(Math.random()*3);if(entities.some(x=>x.lane===l&&x.y<110))l=(l+1+Math.floor(Math.random()*2))%3;entities.push({lane:l,y:H*.12-20,kind});spawn=1.05+Math.random()*.65}
  const py=H-75;
  for(let i=entities.length-1;i>=0;i--){
   const ob=entities[i];ob.y+=dt*H*.59*speed;
   if(!ob.hit&&Math.abs(ob.y-py)<25&&ob.lane===lane){
    ob.hit=true;
    if(ob.kind==="star"){stars++;score+=100;try{api.sfx.tone([720,930],.08,"triangle",.06)}catch(e){}}
    else{lives--;try{api.sfx.tone([220,160],.1,"sawtooth",.055)}catch(e){}}
    entities.splice(i,1);continue;
   }
   if(ob.y>H+50)entities.splice(i,1);
  }
  hud();draw();
  if(lives<=0||distance>=TARGET){finish();return}
  raf=requestAnimationFrame(frame);
 }
 function finish(){
  state="done";if(raf)cancelAnimationFrame(raf);raf=0;
  const finalScore=score+lives*100+Math.max(0,Math.floor(distance/10));
  api.result("racer",finalScore,{distance:Math.floor(distance),stars:stars,lives:lives,completed:(api.data("racer").completed||0)+1});
  overlay(lives>0?"🏁🏆":"🚗💨",lives>0?"결승선 통과!":"레이스 끝!", "별 "+stars+"개 · 남은 생명 "+lives+"개 · "+Math.floor(distance)+"m 주행<br><b>"+finalScore+"점</b>",
   "<div class='kr-actions'><button class='kr-secondary' data-a='menu'>차고로</button><button class='kr-primary' data-a='retry'>다시 달리기</button></div>");
  draw();
 }
 function pause(){
  if(state!=="play")return;state="pause";if(raf)cancelAnimationFrame(raf);raf=0;
  overlay("⏸️","잠깐 쉬어요","준비되면 다시 달려요.","<button class='kr-primary' data-a='resume'>계속 달리기</button><div class='kr-actions'><button class='kr-secondary' data-a='menu'>차고로</button><button class='kr-secondary' data-a='resume'>계속하기</button></div>");
 }
 function resume(){if(state!=="pause")return;state="play";last=performance.now();K("overlay").hidden=true;raf=requestAnimationFrame(frame)}
 function click(e){
  const b=e.target.closest("button[data-a]");if(!b||b.disabled)return;
  switch(b.dataset.a){case"start":case"retry":start();break;case"left":changeLane(-1);break;case"right":changeLane(1);break;case"boost":if(state==="play")boost=2.2;break;case"pause":pause();break;case"resume":resume();break;case"menu":menu();break}
 }
 function key(e){if(e.key==="ArrowLeft"||e.key==="a"){e.preventDefault();changeLane(-1)}if(e.key==="ArrowRight"||e.key==="d"){e.preventDefault();changeLane(1)}if(e.key===" "&&state==="play")boost=2.2}
 root.addEventListener("click",click);window.addEventListener("keydown",key);size();menu();
 return {pause(){pause()},destroy(){if(raf)cancelAnimationFrame(raf);raf=0;if(ro)ro.disconnect();else window.removeEventListener('resize',size);root.removeEventListener("click",click);window.removeEventListener("keydown",key)}};
}
window.ChoiGames=window.ChoiGames||{};window.ChoiGames.racer={mount};
})();
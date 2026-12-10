/* 최씨네 게임장 · 꼬마 레이서 3D 카툰 그래픽 고도화 */
(() => {
'use strict';
const CSS=[
".kr{position:absolute;inset:0;display:flex;flex-direction:column;overflow:hidden;background:#111d46;color:#fff;font-family:Jua,sans-serif;user-select:none;-webkit-user-select:none}",
".kr [hidden]{display:none!important}.kr-hud{display:flex;align-items:center;gap:7px;padding:8px 10px;background:linear-gradient(110deg,#15275e,#273e81);border-bottom:2px solid rgba(255,255,255,.2);z-index:2}",
".kr-stat{min-width:55px;text-align:center;border:1px solid rgba(255,255,255,.2);border-radius:13px;padding:6px 7px;background:rgba(255,255,255,.13);line-height:1.05;box-shadow:inset 0 1px 0 rgba(255,255,255,.2)}.kr-stat small{display:block;font-size:11px;color:#e0e9ff;margin-bottom:4px}.kr-stat b{font-size:17px;font-weight:400;font-variant-numeric:tabular-nums}",
".kr-meter{height:11px;flex:1;max-width:180px;border-radius:99px;background:rgba(255,255,255,.2);overflow:hidden;border:1px solid rgba(255,255,255,.18)}.kr-meter i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffdc53,#ff9b43);border-radius:99px;box-shadow:0 0 12px #ffcf48}",
".kr-canvas-wrap{position:relative;flex:1;min-height:0;overflow:hidden;background:#8edbff}.kr canvas{width:100%;height:100%;display:block;touch-action:none}",
".kr-controls{display:grid;grid-template-columns:1fr 1.1fr 1fr;gap:9px;padding:9px 12px max(10px,env(safe-area-inset-bottom));background:linear-gradient(110deg,#142658,#273c7b);border-top:2px solid rgba(255,255,255,.2)}",
".kr-ctl{min-height:58px;border:2px solid rgba(255,255,255,.88);border-radius:17px;background:linear-gradient(145deg,#fff,#dceaff 65%,#b7cdfb);color:#344d91;font:inherit;font-size:20px;box-shadow:0 5px 0 #829bc9,0 8px 12px rgba(0,0,0,.15);cursor:pointer;touch-action:manipulation}",
".kr-ctl.boost{background:linear-gradient(145deg,#fff39a,#ffc247 60%,#ff973e);color:#83451e;box-shadow:0 5px 0 #c77932,0 0 16px rgba(255,185,63,.25);font-size:18px}.kr-ctl:active{transform:translateY(3px);box-shadow:0 2px 0 #7892c5}",
".kr-overlay{position:absolute;inset:0;z-index:4;display:grid;place-items:center;padding:12px;background:rgba(13,28,82,.38);backdrop-filter:blur(5px);overflow:auto}",
".kr-panel{width:min(520px,100%);max-height:100%;overflow:auto;text-align:center;padding:clamp(13px,3vw,22px);border:3px solid #fff;border-radius:27px;background:linear-gradient(160deg,#fff 0%,#eef4ff 55%,#dceaff 100%);color:#344b86;box-shadow:0 15px 40px rgba(15,29,77,.35),inset 0 1px 0 #fff}",
".kr-brand{display:flex;justify-content:center;align-items:center;gap:10px;margin-bottom:3px}.kr-brand-icon{font-family:system-ui,sans-serif;font-size:clamp(34px,8vw,54px);filter:drop-shadow(0 4px 0 rgba(54,75,150,.18))}.kr-panel h2{font-size:clamp(29px,7vw,39px);margin:0;color:#3d58ad;text-shadow:0 2px 0 #d8e2ff}.kr-panel p{font-size:14px;line-height:1.45;color:#6e7fa9;margin:4px 0 12px}",
".kr-topline{display:inline-flex;align-items:center;gap:7px;padding:5px 13px;border-radius:99px;background:#fff3c9;color:#91631e;font-size:13px;margin:6px 0 9px;box-shadow:0 3px 0 #e9d59c}",
".kr-select-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}.kr-select-card{border:2px solid #d6e1fa;border-radius:16px;background:linear-gradient(145deg,#fff,#f0f4ff);padding:7px 8px;display:flex;align-items:center;justify-content:space-between;gap:5px;color:#51658f}.kr-select-card small{display:block;color:#8493b5;font-size:11px}.kr-select-card b{display:block;font-size:15px;font-weight:400}.kr-select-card strong{font-family:system-ui,sans-serif;font-size:31px;line-height:1.1}.kr-switch{display:flex;gap:5px}.kr-switch button{width:32px;height:32px;border:0;border-radius:10px;background:#dfe8ff;color:#485fa9;font-size:19px;cursor:pointer}.kr-course{grid-column:1/-1;justify-content:flex-start;text-align:left}.kr-course strong{font-size:26px}.kr-course-copy{flex:1;min-width:0}.kr-course b{white-space:nowrap}",
".kr-primary{width:100%;min-height:54px;border:2px solid #fff;border-radius:16px;background:linear-gradient(130deg,#ffcb4e,#ff9850 65%,#f4774d);color:#fff;font:inherit;font-size:22px;text-shadow:0 2px 0 rgba(140,65,28,.25);box-shadow:0 5px 0 #d26942,0 8px 14px rgba(190,87,48,.18);cursor:pointer}.kr-primary:active{transform:translateY(3px);box-shadow:0 2px 0 #d26942}",
".kr-actions{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:12px}.kr-secondary{min-height:48px;border:2px solid #fff;border-radius:14px;background:linear-gradient(145deg,#f7f9ff,#dce7ff);color:#5269a9;font:inherit;font-size:17px;box-shadow:0 4px 0 #c1d0ef;cursor:pointer}",
".kr-note{background:#eff3ff;border-radius:13px;padding:9px 11px;color:#6a7ba4;font-size:13px;line-height:1.45;margin:8px 0}",
".kr-result-score{display:inline-block;padding:8px 20px;margin:5px;border-radius:99px;background:#fff3d1;color:#94621b;font-size:22px;box-shadow:0 3px 0 #e8d39d}",
"@media(max-height:620px){.kr-hud{padding:4px 7px}.kr-controls{padding-top:5px;padding-bottom:6px}.kr-ctl{min-height:46px}.kr-panel{padding:11px}.kr-panel p{margin-bottom:6px}.kr-select-grid{gap:5px;margin:5px 0}.kr-select-card{padding:5px}.kr-brand-icon{font-size:34px}.kr-select-card strong{font-size:25px}}",
"@media(max-width:380px){.kr-stat{min-width:46px;padding:5px}.kr-stat small{font-size:10px}.kr-stat b{font-size:15px}.kr-ctl{font-size:17px}.kr-select-card b{font-size:13px}.kr-switch button{width:28px;height:30px}}"
].join("\n");
const COURSES=[
 {id:"flower",name:"벚꽃 마을",emoji:"🌸",sub:"꽃길을 달려요",sky:["#64c7ff","#ddf7ff"],land:"#7dcf83",hill:"#8dcc77",road:"#545d78",edge:"#f5a2a9",accent:"#ffda73"},
 {id:"beach",name:"바다 해안도로",emoji:"🌴",sub:"시원한 파도와 함께",sky:["#3dbdf2","#d2f8ff"],land:"#43b9a5",hill:"#76d7aa",road:"#586d83",edge:"#f7d9a4",accent:"#ffe07a"},
 {id:"space",name:"별빛 우주로",emoji:"🪐",sub:"별 사이를 질주해요",sky:["#141b55","#5549a9"],land:"#3d3d86",hill:"#6660ba",road:"#424a75",edge:"#79cfff",accent:"#ffcf72"}
];
const KARTS=[
 {name:"스타 블루",color:"#348be9",dark:"#2056b0",emoji:"⭐"},
 {name:"핑크 하트",color:"#f179b4",dark:"#b94383",emoji:"💗"},
 {name:"그린 파우",color:"#67c75d",dark:"#328846",emoji:"🐾"},
 {name:"레드 터보",color:"#f36c5e",dark:"#b83d42",emoji:"🔥"}
];
const DRIVERS=[
 {name:"꼬마 드라이버",emoji:"👦",helmet:"🧢"},
 {name:"핑크 레이서",emoji:"👧",helmet:"🎀"},
 {name:"판다 파일럿",emoji:"🐼",helmet:"🪖"},
 {name:"토끼 레이서",emoji:"🐰",helmet:"⭐"}
];
function mount(el,api){
 if(!document.getElementById("kr-css")){const s=document.createElement("style");s.id="kr-css";s.textContent=CSS;document.head.appendChild(s)}
 el.innerHTML='<div class="kr"><div class="kr-hud" data-k="hud" hidden><span class="kr-stat"><small>거리</small><b data-k="dist">0m</b></span><span class="kr-meter"><i data-k="meter"></i></span><span class="kr-stat"><small>별</small><b data-k="stars">0</b></span><span class="kr-stat"><small>생명</small><b data-k="life">♥♥♥</b></span><button class="kr-secondary" data-a="pause" aria-label="일시정지">Ⅱ</button></div><div class="kr-canvas-wrap"><canvas data-k="canvas"></canvas><div class="kr-overlay" data-k="overlay"></div></div><div class="kr-controls" data-k="controls" hidden><button class="kr-ctl" data-a="left">◀ 왼쪽</button><button class="kr-ctl boost" data-a="boost">🚀 부스터</button><button class="kr-ctl" data-a="right">오른쪽 ▶</button></div></div>';
 const root=el.firstElementChild,q=s=>root.querySelector(s),K=k=>q('[data-k="'+k+'"]'),canvas=K("canvas"),ctx=canvas.getContext("2d",{alpha:false});
 let W=360,H=560,dpr=1,raf=0,last=0,state="menu",lane=1,entities=[],effects=[],spawn=0,distance=0,stars=0,lives=3,boost=0,roadOffset=0,elapsed=0,score=0,courseIndex=0,kartIndex=0,driverIndex=0,pointerX=0;
 const TARGET=1500;
 function roundedRect(x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.arcTo(x+w,y,x+w,y+r,r);ctx.lineTo(x+w,y+h-r);ctx.arcTo(x+w,y+h,x+w-r,y+h,r);ctx.lineTo(x+r,y+h);ctx.arcTo(x,y+h,x,y+h-r,r);ctx.lineTo(x,y+r);ctx.arcTo(x,y,x+r,y,r);ctx.closePath();}
 function poly(points,fill){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
 function grad(x,y,w,h,a,b){const g=ctx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g;}
 const best=()=>api.data("racer").best||0,course=()=>COURSES[courseIndex],kart=()=>KARTS[kartIndex],driver=()=>DRIVERS[driverIndex];
 function size(){const r=canvas.getBoundingClientRect();W=Math.max(280,r.width);H=Math.max(300,r.height);dpr=Math.min(1.5,window.devicePixelRatio||1);canvas.width=Math.floor(W*dpr);canvas.height=Math.floor(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw();}
 const ro=typeof ResizeObserver!=="undefined"?new ResizeObserver(size):null;if(ro)ro.observe(canvas);else window.addEventListener("resize",size);
 function overlay(mark,title,copy,buttons){
  K("overlay").hidden=false;K("overlay").innerHTML='<section class="kr-panel"><div class="kr-brand"><span class="kr-brand-icon">'+mark+'</span><h2>'+title+'</h2></div><p>'+copy+'</p>'+buttons+'</section>';
 }
 function menu(){
  state="menu";K("hud").hidden=true;K("controls").hidden=true;
  const d=driver(),k=kart(),c=course();
  const bestLabel=Number(best()).toLocaleString("ko-KR");
  const buttons="<div class='kr-topline'>🏆 최고 점수 "+bestLabel+"점 · 1,500m 결승 도전</div>"+
   "<div class='kr-select-grid'>"+
   "<div class='kr-select-card'><div><small>캐릭터 선택</small><b>"+d.name+"</b><strong>"+d.emoji+" "+d.helmet+"</strong></div><span class='kr-switch'><button data-a='driver' data-d='-1' aria-label='이전 캐릭터'>‹</button><button data-a='driver' data-d='1' aria-label='다음 캐릭터'>›</button></span></div>"+
   "<div class='kr-select-card'><div><small>카트 선택</small><b>"+k.name+"</b><strong style='color:"+k.color+"'>🏎️ "+k.emoji+"</strong></div><span class='kr-switch'><button data-a='kart' data-d='-1' aria-label='이전 카트'>‹</button><button data-a='kart' data-d='1' aria-label='다음 카트'>›</button></span></div>"+
   "<div class='kr-select-card kr-course'><strong>"+c.emoji+"</strong><div class='kr-course-copy'><small>코스 선택</small><b>"+c.name+"</b><small>"+c.sub+"</small></div><span class='kr-switch'><button data-a='course' data-d='-1' aria-label='이전 코스'>‹</button><button data-a='course' data-d='1' aria-label='다음 코스'>›</button></span></div></div>"+
   "<div class='kr-note'>좌우 버튼으로 3개 차선을 이동해요 · ⭐ 별을 모으고 🚧 장애물을 피해요 · 🚀 부스터로 빠르게!</div>"+
   "<button class='kr-primary' data-a='start'>🏁 레이스 출발!</button>";
  overlay("🏎️","꼬마 레이서", "귀여운 드라이버와 카트를 고르고 신나는 코스를 달려요!",buttons);draw();
 }
 function hud(){K("dist").textContent=Math.min(TARGET,Math.floor(distance))+"m";K("stars").textContent=stars;K("life").textContent="♥".repeat(lives)+"♡".repeat(3-lives);K("meter").style.width=Math.min(100,distance/TARGET*100)+"%";}
 function laneX(l,y){const topW=W*.24,botW=W*.84,topY=H*.12,p=Math.max(0,Math.min(1,(y-topY)/(H-topY)));return W*.5+(l-1)*(topW+(botW-topW)*p)/3;}
 function star(x,y,r,rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot||0);ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.46:r;const px=Math.cos(a)*rr,py=Math.sin(a)*rr;i?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.closePath();ctx.fillStyle=grad(-r,-r,r*2,r*2,"#fff8af","#ffad27");ctx.shadowColor="#ffe277";ctx.shadowBlur=12;ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle="#fff";ctx.lineWidth=Math.max(1,r*.08);ctx.stroke();ctx.restore();}
 function cloud(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle="rgba(255,255,255,.83)";ctx.beginPath();ctx.arc(-18,2,13,0,Math.PI*2);ctx.arc(-4,-5,17,0,Math.PI*2);ctx.arc(14,1,13,0,Math.PI*2);ctx.fill();ctx.restore();}
 function drawCastle(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle="#f6b7a0";ctx.fillRect(-25,-10,50,34);ctx.fillStyle="#9b6c8e";poly([[-31,-10],[-20,-28],[-9,-10],[0,-35],[11,-10],[23,-28],[33,-10]],"#9a72bd");ctx.fillStyle="#fbe5ad";ctx.fillRect(-7,7,14,17);ctx.fillStyle="#8fd5f6";ctx.fillRect(-22,-3,9,10);ctx.fillRect(13,-3,9,10);ctx.restore();}
 function drawTree(x,y,s,flower){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle="#8d5f49";ctx.fillRect(-4,0,8,25);ctx.fillStyle=flower?"#ff9fc5":"#65bb67";for(const a of [[-12,-10,14],[0,-19,16],[12,-8,13]]){ctx.beginPath();ctx.arc(a[0],a[1],a[2],0,Math.PI*2);ctx.fill()}if(flower){ctx.fillStyle="#fff0fa";for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(Math.cos(i*Math.PI*2/5)*7,-18+Math.sin(i*Math.PI*2/5)*7,4,0,Math.PI*2);ctx.fill()}}ctx.restore();}
 function background(){
  const c=course(),sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,c.sky[0]);sky.addColorStop(.56,c.sky[1]);sky.addColorStop(.57,c.land);sky.addColorStop(1,c.hill);ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  if(c.id==="space"){
   for(let i=0;i<35;i++){const x=(i*79+11)%W,y=(i*53+Math.sin(i)*20+roadOffset*.08)%(H*.52);star(x,y,1.2+(i%3),i*.1)}
   ctx.fillStyle="#f5c7fa";ctx.beginPath();ctx.arc(W*.82,H*.22,Math.min(W,H)*.085,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#a3d8ff";ctx.lineWidth=7;ctx.beginPath();ctx.ellipse(W*.82,H*.22,Math.min(W,H)*.14,Math.min(W,H)*.045,-.3,0,Math.PI*2);ctx.stroke();
  }else{
   cloud((W*.16+roadOffset*.025)%(W+80)-40,H*.13,.9);cloud((W*.66-roadOffset*.018+W)%(W+90)-35,H*.22,.72);
   ctx.fillStyle="#ffe889";ctx.beginPath();ctx.arc(W*.82,H*.13,Math.min(W,H)*.055,0,Math.PI*2);ctx.fill();
   poly([[0,H*.49],[W*.15,H*.32],[W*.31,H*.48],[W*.49,H*.29],[W*.71,H*.48],[W*.86,H*.34],[W,H*.47],[W,H*.64],[0,H*.64]],c.hill);
   for(let i=0;i<6;i++){const x=((i*131+roadOffset*.08)%(W+70))-35,y=H*(.36+(i%2)*.09);if(c.id==="flower")drawTree(x,y,.55+(i%3)*.12,true);else{ctx.fillStyle="#169c9b";ctx.beginPath();ctx.arc(x,y,14,0,Math.PI*2);ctx.fill();ctx.fillRect(x-2,y,4,22)}}
   if(c.id==="flower")drawCastle(W*.18,H*.43,.68);
   else{ctx.fillStyle="#fff2d3";ctx.fillRect(W*.76,H*.32,5,H*.14);poly([[W*.70,H*.32],[W*.845,H*.32],[W*.772,H*.23]],"#ef8068");ctx.fillStyle="#e34f53";ctx.fillRect(W*.745,H*.39,18,7);}
  }
  const groundY=H*.57;
  ctx.fillStyle=c.land;ctx.fillRect(0,groundY,W,H-groundY);
  for(let i=0;i<18;i++){const x=(i*53+roadOffset*.35)%(W+22)-11,y=groundY+((i%4)*H*.075)+12;ctx.fillStyle=i%2?"rgba(255,255,255,.4)":"rgba(255,222,126,.75)";ctx.beginPath();ctx.arc(x,y,2.1+(i%3),0,Math.PI*2);ctx.fill();}
 }
 function road(){
  const c=course(),topY=H*.12,bottomY=H+8,topW=W*.23,bottomW=W*.9;
  poly([[W/2-topW/2,topY],[W/2+topW/2,topY],[W/2+bottomW/2,bottomY],[W/2-bottomW/2,bottomY]],grad(0,topY,W,bottomY,c.road,"#262f51"));
  const edgeTop=topW*.16,edgeBottom=bottomW*.11;
  poly([[W/2-topW/2,topY],[W/2-topW/2+edgeTop,topY],[W/2-bottomW/2+edgeBottom,bottomY],[W/2-bottomW/2,bottomY]],c.edge);
  poly([[W/2+topW/2-edgeTop,topY],[W/2+topW/2,topY],[W/2+bottomW/2,bottomY],[W/2+bottomW/2-edgeBottom,bottomY]],c.edge);
  const marks=9;
  for(let l=1;l<=2;l++){const xt=W/2-topW/2+topW*l/3,xb=W/2-bottomW/2+bottomW*l/3;for(let i=0;i<marks;i++){const p=((i/marks+roadOffset/170)%1),p2=Math.min(1,p+.018+p*.012),x=xt+(xb-xt)*p,y=topY+(bottomY-topY)*p,xx=xt+(xb-xt)*p2,yy=topY+(bottomY-topY)*p2;ctx.strokeStyle="rgba(255,255,255,"+(.38+p*.4)+")";ctx.lineWidth=1+p*2.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke();}}
  ctx.strokeStyle="rgba(255,255,255,.2)";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(W/2-topW/2+edgeTop,topY);ctx.lineTo(W/2-bottomW/2+edgeBottom,bottomY);ctx.moveTo(W/2+topW/2-edgeTop,topY);ctx.lineTo(W/2+bottomW/2-edgeBottom,bottomY);ctx.stroke();
 }
 function drawKart(x,y,s,model,face,player){
  const kw=45*s,kh=58*s,shadowY=y+kh*.34;
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  ctx.fillStyle="rgba(14,25,57,.28)";ctx.beginPath();ctx.ellipse(0,shadowY,kw*.82,kh*.25,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#17223c";roundedRect(-kw*.88,-kh*.05,kw*.33,kh*.58,kw*.12);ctx.fill();roundedRect(kw*.55,-kh*.05,kw*.33,kh*.58,kw*.12);ctx.fill();
  ctx.fillStyle="#52617b";roundedRect(-kw*.9,kh*.1,kw*.36,kh*.24,kw*.1);ctx.fill();roundedRect(kw*.54,kh*.1,kw*.36,kh*.24,kw*.1);ctx.fill();
  const color=model.color||"#348be9",dark=model.dark||"#2056b0";
  ctx.fillStyle=grad(-kw,-kh,kw*2,kh*1.4,color,dark);ctx.shadowColor="rgba(18,36,90,.25)";ctx.shadowBlur=8*s;roundedRect(-kw*.78,-kh*.15,kw*1.56,kh*.9,kw*.42);ctx.fill();ctx.shadowBlur=0;
  poly([[-kw*.53,-kh*.11],[0,-kh*.37],[kw*.53,-kh*.11],[kw*.42,kh*.1],[-kw*.42,kh*.1]],color);
  ctx.fillStyle="rgba(255,255,255,.78)";roundedRect(-kw*.4,-kh*.34,kw*.8,kh*.27,kw*.25);ctx.fill();
  ctx.fillStyle="#d8f5ff";roundedRect(-kw*.27,-kh*.3,kw*.54,kh*.17,kw*.16);ctx.fill();
  ctx.font=(player?25:20)*s+"px system-ui";ctx.textAlign="center";ctx.fillText(face||"😊",0,-kh*.08);
  ctx.fillStyle="#fff3ae";ctx.shadowColor="#fff0a0";ctx.shadowBlur=8*s;ctx.beginPath();ctx.arc(-kw*.42,kh*.47,3.2*s,0,Math.PI*2);ctx.arc(kw*.42,kh*.47,3.2*s,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  ctx.fillStyle="#fff";ctx.font=(player?14:11)*s+"px system-ui";ctx.fillText(model.emoji||"⭐",0,kh*.39);
  if(player){ctx.font=(25*s)+"px system-ui";ctx.fillText("🧢",0,-kh*.56);}
  ctx.restore();
 }
 function drawEntity(ob){
  const p=Math.max(0,Math.min(1,(ob.y-H*.12)/(H*.88))),x=laneX(ob.lane,ob.y),s=.45+p*.95;
  if(ob.kind==="star"){star(x,ob.y,11*s,Math.sin(elapsed*5+ob.y)*.18);ctx.fillStyle="rgba(255,255,255,.65)";ctx.beginPath();ctx.arc(x-3*s,ob.y-5*s,2*s,0,Math.PI*2);ctx.fill();return;}
  const w=17*s,h=23*s;
  ctx.save();ctx.translate(x,ob.y);ctx.fillStyle="rgba(10,20,50,.22)";ctx.beginPath();ctx.ellipse(0,h*.52,w*.9,h*.22,0,0,Math.PI*2);ctx.fill();
  if(ob.kind==="cone"){poly([[-w*.55,h*.42],[0,-h*.55],[w*.55,h*.42]],grad(-w,-h,w,h,"#ffd47a","#f05a42"));ctx.fillStyle="#fff3da";ctx.fillRect(-w*.32,h*.05,w*.64,h*.09);}
  else{ctx.fillStyle=grad(-w,-h,w,h,"#cf8755","#774c39");roundedRect(-w*.65,-h*.46,w*1.3,h*.9,4*s);ctx.fill();ctx.strokeStyle="#f5c28b";ctx.lineWidth=2*s;ctx.stroke();ctx.strokeStyle="rgba(255,255,255,.45)";ctx.beginPath();ctx.moveTo(-w*.48,-h*.35);ctx.lineTo(w*.48,h*.35);ctx.moveTo(w*.48,-h*.35);ctx.lineTo(-w*.48,h*.35);ctx.stroke();}
  ctx.restore();
 }
 function draw(){
  if(!ctx)return;ctx.setTransform(dpr,0,0,dpr,0,0);background();road();
  entities.slice().sort((a,b)=>a.y-b.y).forEach(drawEntity);
  if(state==="play"&&boost>0){for(let i=0;i<3;i++){ctx.globalAlpha=.45;ctx.fillStyle=i%2?"#fff":"#5de8ff";ctx.beginPath();ctx.ellipse(W*.5+(i-1)*17,H-46+Math.sin(elapsed*18+i)*5,4,16+Math.random()*8,0,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;}
  const py=H-72,px=laneX(lane,py);drawKart(px,py,Math.min(1.12,W/410)*(H<420?.75:1),kart(),driver().emoji,true);
  if(state==="menu"){ctx.fillStyle="rgba(8,21,66,.13)";ctx.fillRect(0,0,W,H);}
 }
 function start(){
  state="play";lane=1;entities=[];effects=[];spawn=.75;distance=0;stars=0;lives=3;boost=0;roadOffset=0;elapsed=0;score=0;last=performance.now();
  K("overlay").hidden=true;K("hud").hidden=false;K("controls").hidden=false;hud();if(!raf)raf=requestAnimationFrame(frame);
 }
 function changeLane(d){if(state==="play")lane=Math.max(0,Math.min(2,lane+d));}
 function frame(now){
  raf=0;if(state!=="play")return;const dt=Math.min(.04,Math.max(0,(now-last)/1000));last=now;elapsed+=dt;
  const speed=boost>0?1.5:1;boost=Math.max(0,boost-dt);distance+=dt*47*speed;roadOffset+=dt*280*speed;spawn-=dt;
  if(spawn<=0){const kind=Math.random()<.58?"star":(Math.random()<.52?"cone":"crate");let l=Math.floor(Math.random()*3);if(entities.some(x=>x.lane===l&&x.y<110))l=(l+1+Math.floor(Math.random()*2))%3;entities.push({lane:l,y:H*.12-15,kind});spawn=1.05+Math.random()*.6;}
  const py=H-72;
  for(let i=entities.length-1;i>=0;i--){const ob=entities[i];ob.y+=dt*H*.59*speed;if(Math.abs(ob.y-py)<25&&ob.lane===lane){if(ob.kind==="star"){stars++;score+=100;try{api.sfx.tone([720,930],.08,"triangle",.06)}catch(e){}}else{lives--;try{api.sfx.tone([240,170],.1,"sawtooth",.06)}catch(e){}}entities.splice(i,1);continue;}if(ob.y>H+50)entities.splice(i,1);}
  for(let i=effects.length-1;i>=0;i--){effects[i].life-=dt;if(effects[i].life<=0)effects.splice(i,1);}
  hud();draw();if(lives<=0||distance>=TARGET){finish();return;}raf=requestAnimationFrame(frame);
 }
 function finish(){
  state="done";if(raf)cancelAnimationFrame(raf);raf=0;const finalScore=score+lives*100+Math.max(0,Math.floor(distance/10));
  api.result("racer",finalScore,{distance:Math.floor(distance),stars:stars,lives:lives,course:course().id,kart:kart().name,driver:driver().name,completed:(api.data("racer").completed||0)+1});
  overlay(lives>0?"🏁🏆":"🚗💨",lives>0?"결승선 통과!":"레이스 끝!","별 "+stars+"개 · 남은 생명 "+lives+"개 · "+Math.floor(distance)+"m 주행","<div class='kr-result-score'>"+finalScore.toLocaleString("ko-KR")+"점</div><div class='kr-actions'><button class='kr-secondary' data-a='menu'>차고로</button><button class='kr-primary' data-a='retry'>다시 달리기</button></div>");
  draw();
 }
 function pause(){
  if(state!=="play")return;state="pause";if(raf)cancelAnimationFrame(raf);raf=0;
  overlay("⏸️","잠깐 쉬어요","준비되면 다시 달려요.","<button class='kr-primary' data-a='resume'>계속 달리기</button><div class='kr-actions'><button class='kr-secondary' data-a='menu'>차고로</button><button class='kr-secondary' data-a='resume'>계속하기</button></div>");
 }
 function resume(){if(state!=="pause")return;state="play";last=performance.now();K("overlay").hidden=true;raf=requestAnimationFrame(frame);}
 function click(e){
  const b=e.target.closest("button[data-a]");if(!b||b.disabled)return;const a=b.dataset.a;
  if(a==="start"||a==="retry"){start();return;}
  if(a==="driver"){driverIndex=(driverIndex+Number(b.dataset.d)+DRIVERS.length)%DRIVERS.length;menu();return;}
  if(a==="kart"){kartIndex=(kartIndex+Number(b.dataset.d)+KARTS.length)%KARTS.length;menu();return;}
  if(a==="course"){courseIndex=(courseIndex+Number(b.dataset.d)+COURSES.length)%COURSES.length;menu();return;}
  if(a==="left"){changeLane(-1);return;}if(a==="right"){changeLane(1);return;}
  if(a==="boost"){if(state==="play")boost=2.2;return;}if(a==="pause"){pause();return;}if(a==="resume"){resume();return;}if(a==="menu"){menu();return;}
 }
 function key(e){if(e.key==="ArrowLeft"||e.key==="a"){e.preventDefault();changeLane(-1);}if(e.key==="ArrowRight"||e.key==="d"){e.preventDefault();changeLane(1);}if(e.key===" "&&state==="play"){boost=2.2;}}
 let swipeStart=null;
 function pointerDown(e){swipeStart={x:e.clientX,y:e.clientY};}
 function pointerUp(e){if(!swipeStart)return;const dx=e.clientX-swipeStart.x,dy=e.clientY-swipeStart.y;swipeStart=null;if(state==="play"&&Math.abs(dx)>24&&Math.abs(dx)>Math.abs(dy)){changeLane(dx<0?-1:1);}}
 canvas.addEventListener("pointerdown",pointerDown);canvas.addEventListener("pointerup",pointerUp);
 root.addEventListener("click",click);window.addEventListener("keydown",key);size();menu();
 return {pause(){pause();},destroy(){if(raf)cancelAnimationFrame(raf);raf=0;if(ro)ro.disconnect();else window.removeEventListener("resize",size);root.removeEventListener("click",click);window.removeEventListener("keydown",key);canvas.removeEventListener("pointerdown",pointerDown);canvas.removeEventListener("pointerup",pointerUp);}};
}
window.ChoiGames=window.ChoiGames||{};window.ChoiGames.racer={mount};
})();
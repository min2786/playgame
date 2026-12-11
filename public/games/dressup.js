/* 최씨네 게임장 · 꼬마꾸미기 공방 - 옷 입히기 모드 */
(() => {
'use strict';
const AV="1";
const A=n=>"games/assets/dressup/"+n+".webp?v="+AV;
const ITEMS=[{"id":"d_blue","n":"하늘 공주 드레스","s":"dress","x":0.5,"y":0.44,"w":0.8},{"id":"d_sailor","n":"세일러 원피스","s":"dress","x":0.5,"y":0.44,"w":0.8},{"id":"d_pink","n":"핑크 공주 드레스","s":"dress","x":0.5,"y":0.44,"w":0.8},{"id":"d_star","n":"별빛 보라 드레스","s":"dress","x":0.5,"y":0.44,"w":0.8},{"id":"d_dot","n":"빨간 땡땡이 원피스","s":"dress","x":0.5,"y":0.44,"w":0.8},{"id":"d_yellow","n":"노란 공주 드레스","s":"dress","x":0.5,"y":0.44,"w":0.8},{"id":"s_bee","n":"꿀벌 옷","s":"dress","x":0.5,"y":0.43,"w":0.82},{"id":"s_galaxy","n":"은하수 드레스","s":"dress","x":0.5,"y":0.44,"w":0.8},{"id":"s_coat","n":"빨간 겨울 코트","s":"dress","x":0.5,"y":0.44,"w":0.8},{"id":"s_hanbok","n":"핑크 한복","s":"dress","x":0.5,"y":0.44,"w":0.74},{"id":"s_overall","n":"곰돌이 멜빵","s":"dress","x":0.5,"y":0.46,"w":0.66},{"id":"s_alice","n":"앨리스 드레스","s":"dress","x":0.5,"y":0.44,"w":0.8},{"id":"t_sailor","n":"세일러 블라우스","s":"top","x":0.5,"y":0.44,"w":0.78},{"id":"t_bear","n":"곰돌이 스웨터","s":"top","x":0.5,"y":0.44,"w":0.78},{"id":"t_lav","n":"라벤더 가디건","s":"top","x":0.5,"y":0.44,"w":0.78},{"id":"t_heart","n":"하트 가디건","s":"top","x":0.5,"y":0.44,"w":0.78},{"id":"t_bunny","n":"토끼 후드티","s":"top","x":0.5,"y":0.44,"w":0.78},{"id":"t_puff","n":"보라 퍼프 블라우스","s":"top","x":0.5,"y":0.44,"w":0.78},{"id":"b_yellow","n":"노란 플레어 스커트","s":"bottom","x":0.5,"y":0.64,"w":0.62},{"id":"b_check","n":"핑크 체크 스커트","s":"bottom","x":0.5,"y":0.64,"w":0.62},{"id":"b_jean","n":"하트 청치마","s":"bottom","x":0.5,"y":0.64,"w":0.62},{"id":"b_lav","n":"라벤더 스커트","s":"bottom","x":0.5,"y":0.64,"w":0.62},{"id":"b_shorts","n":"청반바지","s":"bottom","x":0.5,"y":0.64,"w":0.56},{"id":"b_frill","n":"꽃무늬 프릴 스커트","s":"bottom","x":0.5,"y":0.64,"w":0.62},{"id":"sh_boots","n":"핑크 부츠","s":"shoes","x":0.56,"y":-0.99,"w":0.4},{"id":"sh_ribbon","n":"보라 리본 구두","s":"shoes","x":0.56,"y":-0.99,"w":0.4},{"id":"sh_black","n":"까만 메리제인","s":"shoes","x":0.56,"y":-0.99,"w":0.4},{"id":"sh_heart","n":"핑크 하트 구두","s":"shoes","x":0.56,"y":-0.99,"w":0.4},{"id":"sh_lav","n":"라벤더 구두","s":"shoes","x":0.56,"y":-0.99,"w":0.4},{"id":"sh_yellow","n":"노란 구두","s":"shoes","x":0.56,"y":-0.99,"w":0.4},{"id":"a_crown","n":"하트 왕관","s":"head","x":0.5,"y":-0.02,"w":0.34},{"id":"a_bow","n":"핑크 리본","s":"head","x":0.66,"y":0.02,"w":0.26},{"id":"a_star","n":"별 머리핀","s":"head","x":0.7,"y":0.06,"w":0.16},{"id":"a_beret","n":"빨간 베레모","s":"head","x":0.5,"y":-0.02,"w":0.62},{"id":"a_check","n":"핑크 체크 베레모","s":"head","x":0.5,"y":-0.02,"w":0.62},{"id":"n_neck","n":"하트 목걸이","s":"neck","x":0.5,"y":0.415,"w":0.26},{"id":"e_heart","n":"하트 귀걸이","s":"ears","x":0.5,"y":0.4,"w":0.065},{"id":"e_star","n":"별 귀걸이","s":"ears","x":0.5,"y":0.4,"w":0.065},{"id":"w_brace","n":"진주 팔찌","s":"wrist","x":0.86,"y":0.555,"w":0.14},{"id":"p_wand","n":"요술봉","s":"hand","x":0.94,"y":0.4,"w":0.15},{"id":"p_starbag","n":"별 가방","s":"bag","x":0.1,"y":0.56,"w":0.24},{"id":"p_bunny","n":"토끼 가방","s":"bag","x":0.13,"y":0.53,"w":0.25}];
const CATS=[["dress","👗","원피스",["dress"]],["top","👚","상의",["top"]],["bottom","🩳","하의",["bottom"]],["shoes","👟","신발",["shoes"]],["head","👑","머리장식",["head"]],["prop","🎀","소품",["neck","ears","wrist","hand","bag"]]];
const ORDER=["shoes","bottom","top","dress","neck","ears","head","wrist","hand","bag"];
const byId=id=>ITEMS.find(i=>i.id===id);
const CSS=[
".dsu{position:absolute;inset:0;z-index:60;overflow:hidden;container-type:size;background:#d9c2f5 url("+A("bg")+") center/cover no-repeat;font-family:Jua,'Malgun Gothic',sans-serif;color:#6a3f9e;user-select:none;-webkit-user-select:none;touch-action:manipulation}",
".dsu [hidden]{display:none!important}.dsu *{box-sizing:border-box}.dsu button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}.dsu img{-webkit-user-drag:none;pointer-events:none}",
".dsu-top{position:absolute;left:1.6cqw;top:2.4cqh;display:flex;align-items:center;gap:1.2cqw;z-index:3}",
".dsu-ib{width:11cqh;height:11cqh;border:0;padding:0;background:none;flex:none}.dsu-ib img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 .5cqh .5cqh rgba(80,30,120,.3))}.dsu-ib:active{transform:scale(.92)}",
".dsu-title{padding:1.2cqh 3cqh;border-radius:99px;border:.5cqh solid #fff;background:linear-gradient(180deg,#ff9bd2,#c46ef0);color:#fff;font-size:5cqh;white-space:nowrap;-webkit-text-stroke:.5cqh #8a3cc2;paint-order:stroke fill;box-shadow:0 .7cqh 0 #8a3cc2,0 1.2cqh 2cqh rgba(100,40,150,.3)}.dsu-title small{font-size:3cqh;margin-left:.6cqw;-webkit-text-stroke:.35cqh #8a3cc2}",
".dsu-stage{position:absolute;left:4cqw;width:48cqw;top:12cqh;bottom:2cqh;display:flex;align-items:flex-end;justify-content:center}",
".dsu-doll{position:relative;height:100%;aspect-ratio:544/820;max-width:100%;filter:drop-shadow(0 1.4cqh 1.2cqh rgba(110,50,140,.35))}.dsu-doll img{position:absolute;display:block;height:auto}.dsu-doll .base{left:0;top:0;width:100%}",
".dsu-doll.pop{animation:dsuPop .35s ease-out}@keyframes dsuPop{0%{transform:scale(1)}40%{transform:scale(1.035) translateY(-1%)}100%{transform:scale(1)}}",
".dsu-spark{position:absolute;inset:0;pointer-events:none}.dsu-spark i{position:absolute;font-style:normal;font-size:5cqh;animation:dsuSp .8s ease-out forwards}@keyframes dsuSp{0%{opacity:0;transform:scale(.3)}30%{opacity:1;transform:scale(1.2)}100%{opacity:0;transform:scale(.8) translateY(-5cqh)}}",
".dsu-panel{position:absolute;right:2cqw;top:3cqh;bottom:3cqh;width:44cqw;display:flex;flex-direction:column;gap:1.4cqh;padding:1.8cqh;border-radius:4cqh;border:.6cqh solid #fff;background:rgba(255,246,255,.88);backdrop-filter:blur(6px);box-shadow:0 1.2cqh 0 #d7a6f0,0 2cqh 4cqh rgba(110,50,150,.3)}",
".dsu-tabs{display:grid;grid-template-columns:repeat(6,1fr);gap:.8cqh}.dsu-tab{border:.4cqh solid #fff;border-radius:2.2cqh;padding:.8cqh .2cqw;background:linear-gradient(180deg,#c9a2ff,#9b62f0);color:#fff;box-shadow:0 .6cqh 0 #7140c4;display:flex;flex-direction:column;align-items:center;line-height:1.05;font-size:2.7cqh;white-space:nowrap}.dsu-tab b{font-family:system-ui,sans-serif;font-size:4.4cqh;font-weight:400}",
".dsu-tab.on{background:linear-gradient(180deg,#ffe36b,#ffb52e);color:#8a4b00;box-shadow:0 .6cqh 0 #d98a12,0 0 0 .4cqh #ffcf4a;transform:translateY(-.3cqh)}",
".dsu-grid{flex:1;min-height:0;overflow:auto;display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:min-content;gap:1.4cqh;padding:.6cqh .4cqh 1cqh;scrollbar-width:thin}",
".dsu-item{position:relative;aspect-ratio:1/1.05;border:.45cqh solid #f1d9ff;border-radius:2.6cqh;background:linear-gradient(180deg,#fff,#fbefff);box-shadow:0 .6cqh 0 #e6c6fb;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:1cqh .5cqh .6cqh;gap:.4cqh}.dsu-item img{flex:1;min-height:0;max-width:92%;object-fit:contain}.dsu-item span{font-size:2.4cqh;color:#7b52a8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}",
".dsu-item:active{transform:scale(.95)}.dsu-item.on{border-color:#ffc93c;background:linear-gradient(180deg,#fffbe6,#ffeec2);box-shadow:0 .6cqh 0 #f0b43c,0 0 0 .4cqh #ffe17a}.dsu-item.on::after{content:'✓';position:absolute;right:.8cqh;top:.8cqh;width:4.4cqh;height:4.4cqh;border-radius:50%;background:#ff6fb5;color:#fff;border:.35cqh solid #fff;display:grid;place-items:center;font-family:system-ui;font-size:2.6cqh}",
".dsu-acts{display:grid;grid-template-columns:auto auto auto 1fr;gap:1.2cqh;align-items:center}.dsu-act{border:0;background:none;padding:0;display:flex;flex-direction:column;align-items:center;font-size:2.4cqh;color:#7b52a8}.dsu-act img{width:9.6cqh;height:9.6cqh;object-fit:contain;filter:drop-shadow(0 .4cqh .4cqh rgba(80,30,120,.25))}.dsu-act:active{transform:scale(.92)}",
".dsu-save{height:9.6cqh;border:.5cqh solid #fff;border-radius:99px;padding:0 2.4cqh;background:linear-gradient(180deg,#ffe86e,#ffb52e);display:flex;align-items:center;justify-content:center;gap:1cqh;font-size:5cqh;color:#fff;-webkit-text-stroke:.5cqh #c46a00;paint-order:stroke fill;white-space:nowrap;box-shadow:0 .7cqh 0 #d98a12,0 1cqh 2cqh rgba(200,120,20,.3)}.dsu-save img{height:7.4cqh;filter:drop-shadow(0 .3cqh .3cqh rgba(0,0,0,.2))}.dsu-save:active{transform:translateY(.4cqh);box-shadow:0 .3cqh 0 #d98a12}",

".dsu-chip{position:absolute;left:4cqw;bottom:3cqh;z-index:3;display:flex;align-items:center;gap:.6cqw;padding:1cqh 2cqh;border-radius:99px;border:.45cqh solid #fff;background:linear-gradient(180deg,#ffb6dc,#f07ab8);color:#fff;font-size:3.2cqh;-webkit-text-stroke:.35cqh #b5427e;paint-order:stroke fill;box-shadow:0 .6cqh 0 #b5427e}",
".dsu-toast{position:absolute;left:28cqw;top:14cqh;transform:translateX(-50%) scale(.8);z-index:5;padding:1.2cqh 3cqh;border-radius:99px;background:#fff;border:.5cqh solid #ff9bd2;color:#c2408a;font-size:3.4cqh;opacity:0;transition:.25s;pointer-events:none;white-space:nowrap}.dsu-toast.show{opacity:1;transform:translateX(-50%) scale(1)}",
".dsu-modal{position:absolute;inset:0;z-index:8;display:grid;place-items:center;padding:3cqh;background:rgba(80,40,120,.4);backdrop-filter:blur(4px)}.dsu-box{position:relative;width:min(92cqw,760px);max-height:94cqh;overflow:auto;padding:3cqh;border-radius:4cqh;border:.6cqh solid #fff;background:linear-gradient(180deg,#fff4fd,#f3e2ff);box-shadow:0 1.2cqh 0 #c98ff0;text-align:center}.dsu-box h3{margin:0 0 2cqh;font-weight:400;font-size:5cqh;color:#fff;-webkit-text-stroke:.6cqh #b34cc9;paint-order:stroke fill}.dsu-box .x{position:absolute;right:1.6cqh;top:1.6cqh;width:8cqh;height:8cqh}",
".dsu-looks{display:grid;grid-template-columns:repeat(auto-fill,minmax(19cqh,1fr));gap:1.6cqh}.dsu-look{border:.45cqh solid #f1d9ff;border-radius:2.6cqh;background:#fff;padding:1cqh;display:flex;flex-direction:column;align-items:center;gap:.6cqh;font-size:2.4cqh;color:#7b52a8}.dsu-look .dsu-doll{height:26cqh;filter:none}.dsu-empty{padding:4cqh;color:#9b7cc0;font-size:3.4cqh}",
/* 세로 화면 */
"@container (max-aspect-ratio:1/1){",
".dsu-top{left:2.4cqw;top:1.6cqh}.dsu-ib{width:12cqw;height:12cqw}.dsu-title{font-size:5.4cqw;padding:1cqw 3.4cqw;border-width:.7cqw;-webkit-text-stroke:.6cqw #8a3cc2}.dsu-title small{font-size:3.4cqw;-webkit-text-stroke:.4cqw #8a3cc2}",
".dsu-stage{left:0;right:0;width:auto;top:calc(3cqh + 12cqw);bottom:50cqh}",
".dsu-panel{left:2cqw;right:2cqw;width:auto;top:auto;bottom:1.5cqh;height:47cqh;padding:2cqw;gap:1.6cqw;border-radius:5cqw;border-width:.8cqw}",
".dsu-tabs{gap:1.2cqw}.dsu-tab{font-size:3cqw;border-radius:3cqw;padding:1cqw .2cqw;border-width:.5cqw}.dsu-tab b{font-size:5.6cqw}",
".dsu-grid{grid-template-columns:repeat(4,1fr);gap:2cqw}.dsu-item{border-radius:3.4cqw;border-width:.6cqw}.dsu-item span{font-size:2.8cqw}.dsu-item.on::after{width:5.6cqw;height:5.6cqw;font-size:3.2cqw}",
".dsu-acts{gap:2cqw}.dsu-act{font-size:3cqw}.dsu-act img{width:12cqw;height:12cqw}.dsu-save{height:12cqw;font-size:5cqw;padding:0 3cqw;border-width:.7cqw;-webkit-text-stroke:.6cqw #c46a00}.dsu-save img{height:9cqw}",
".dsu-chip{left:auto;right:2.4cqw;bottom:auto;top:2.6cqh;font-size:3.8cqw;padding:1.4cqw 3cqw;-webkit-text-stroke:.45cqw #b5427e}.dsu-toast{left:50%;top:calc(4cqh + 12cqw);font-size:4cqw}",
".dsu-box h3{font-size:6.4cqw}.dsu-box .x{width:10cqw;height:10cqw}.dsu-looks{grid-template-columns:repeat(3,1fr)}.dsu-look{font-size:3cqw}.dsu-look .dsu-doll{height:auto;width:80%}}"
].join("\n");
function layer(it,cls){
 const left=(it.x-it.w/2)*100,w=it.w*100,pos=it.y>=0?"top:"+(it.y*100)+"%":"bottom:"+((1+it.y)*100)+"%";
 if(it.s==="ears")return '<img class="'+(cls||"")+'" src="'+A(it.id)+'" style="left:'+((.285-it.w/2)*100)+'%;top:'+(it.y*100)+'%;width:'+w+'%" alt=""><img src="'+A(it.id)+'" style="left:'+((.775-it.w/2)*100)+'%;top:'+(it.y*100)+'%;width:'+w+'%" alt="">';
 return '<img class="'+(cls||"")+'" src="'+A(it.id)+'" style="left:'+left+'%;'+pos+';width:'+w+'%" alt="">';
}
function dollHTML(look){
 const worn=ORDER.map(s=>look[s]&&byId(look[s])).filter(Boolean);
 const body=(look.top||look.bottom)&&!look.dress;
 return '<img class="base" src="'+A(body?"base_body":"base_full")+'" alt="">'+worn.map(it=>layer(it)).join("");
}
function open(host,api,onClose){
 if(!document.getElementById("dsu-css")){const s=document.createElement("style");s.id="dsu-css";document.head.appendChild(s);s.textContent=CSS;}
 if(getComputedStyle(host).position==="static")host.style.position="relative";
 const data=(api.data("decorate")||{});
 let look=Object.assign({},data.dressLook||{}),looks=Array.isArray(data.looks)?data.looks.slice(0,12):[],cat="dress",toastT=0;
 const wrap=document.createElement("div");wrap.className="dsu";host.appendChild(wrap);
 wrap.innerHTML='<div class="dsu-top"><button class="dsu-ib" data-d="back" aria-label="공방으로 돌아가기"><img src="'+A("btn_back")+'" alt=""></button><div class="dsu-title">옷 입히기<small>꼬마꾸미기 공방</small></div></div>'+
  '<div class="dsu-stage"><div class="dsu-doll" data-k="doll"></div><div class="dsu-spark" data-k="spark"></div></div>'+
  '<button class="dsu-chip" data-d="book">📒 내 코디북 <b data-k="cnt"></b></button>'+
  '<section class="dsu-panel"><nav class="dsu-tabs" data-k="tabs"></nav><div class="dsu-grid" data-k="grid"></div>'+
  '<div class="dsu-acts"><button class="dsu-act" data-d="random"><img src="'+A("btn_dice")+'" alt="">랜덤</button><button class="dsu-act" data-d="off"><img src="'+A("btn_off")+'" alt="">벗기</button><button class="dsu-act" data-d="reset"><img src="'+A("btn_reset")+'" alt="">처음</button><button class="dsu-save" data-d="save"><img src="'+A("btn_ok_pink")+'" alt="">코디 저장</button></div></section>'+
  '<div class="dsu-toast" data-k="toast"></div><div class="dsu-modal" data-k="modal" hidden></div>';
 const K=k=>wrap.querySelector('[data-k="'+k+'"]');
 const sfx=(f,d,w,v)=>{try{api.sfx.tone(f,d,w,v)}catch(e){}};
 const persist=()=>{try{api.save("decorate",{dressLook:look,looks:looks})}catch(e){}};
 const toast=m=>{const t=K("toast");t.textContent=m;t.classList.add("show");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove("show"),1400)};
 function renderDoll(pop){const d=K("doll");d.innerHTML=dollHTML(look);if(pop){d.classList.remove("pop");void d.offsetWidth;d.classList.add("pop");spark();}}
 function spark(){const s=K("spark");s.innerHTML=["✨","💖","⭐","✨","🌸"].map((e,i)=>'<i style="left:'+(30+Math.random()*40)+'%;top:'+(15+Math.random()*60)+'%;animation-delay:'+(i*.06)+'s">'+e+'</i>').join("");setTimeout(()=>{if(s.isConnected)s.innerHTML=""},950);}
 function renderTabs(){K("tabs").innerHTML=CATS.map(c=>'<button class="dsu-tab'+(c[0]===cat?" on":"")+'" data-d="cat" data-id="'+c[0]+'"><b>'+c[1]+'</b>'+c[2]+'</button>').join("");}
 function renderGrid(){const c=CATS.find(x=>x[0]===cat);const list=ITEMS.filter(i=>c[3].includes(i.s));
  K("grid").innerHTML=list.map(i=>'<button class="dsu-item'+(look[i.s]===i.id?" on":"")+'" data-d="item" data-id="'+i.id+'" aria-label="'+i.n+'"><img src="'+A(i.id)+'" alt="" loading="lazy"><span>'+i.n+'</span></button>').join("");K("grid").scrollTop=0;}
 function count(){K("cnt").textContent=looks.length?looks.length+"벌":"";}
 function wear(it){
  if(look[it.s]===it.id){delete look[it.s];if(it.s==="top"||it.s==="bottom"){delete look.top;delete look.bottom;}sfx([520,400],.07,"sine",.04);}
  else{look[it.s]=it.id;
   if(it.s==="dress"){delete look.top;delete look.bottom;}
   if(it.s==="top"||it.s==="bottom"){delete look.dress;if(!look.top)look.top="t_puff";if(!look.bottom)look.bottom="b_frill";}
   sfx([660,880,1100],.09,"triangle",.05);}
  persist();renderDoll(true);renderGrid();
 }
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 function random(){
  const of=s=>ITEMS.filter(i=>i.s===s).map(i=>i.id);look={};
  if(Math.random()<.55)look.dress=pick(of("dress"));else{look.top=pick(of("top"));look.bottom=pick(of("bottom"));}
  look.shoes=pick(of("shoes"));if(Math.random()<.6)look.head=pick(of("head"));
  ["neck","ears","hand","bag","wrist"].forEach(s=>{if(Math.random()<.3)look[s]=pick(of(s))});
  sfx([520,660,780,990],.12,"square",.04);persist();renderDoll(true);renderGrid();toast("짜잔! 새로운 코디예요");
 }
 function book(){
  const M=K("modal");
  M.innerHTML='<div class="dsu-box"><button class="dsu-ib x" data-d="close" aria-label="닫기"><img src="'+A("btn_back")+'" alt=""></button><h3>📒 내 코디북</h3>'+
   (looks.length?'<div class="dsu-looks">'+looks.map((l,i)=>'<button class="dsu-look" data-d="load" data-i="'+i+'"><div class="dsu-doll">'+dollHTML(l.look)+'</div>'+(i+1)+'번째 코디</button>').join("")+'</div>':'<div class="dsu-empty">아직 저장한 코디가 없어요.<br>마음에 드는 옷을 입히고 [코디 저장]을 눌러 보세요!</div>')+'</div>';
  M.hidden=false;
 }
 function onClick(e){
  const b=e.target.closest("button[data-d]");if(!b)return;e.stopPropagation();const d=b.dataset.d;
  if(d==="back"){close();return;}
  if(d==="cat"){cat=b.dataset.id;sfx([600],.05,"sine",.04);renderTabs();renderGrid();return;}
  if(d==="item"){const it=byId(b.dataset.id);if(it)wear(it);return;}
  if(d==="random"){random();return;}
  if(d==="off"){const c=CATS.find(x=>x[0]===cat);let n=0;c[3].forEach(s=>{if(look[s]){delete look[s];n++}});if(cat==="top"||cat==="bottom"){delete look.top;delete look.bottom;}
   if(n){sfx([520,400],.07,"sine",.04);persist();renderDoll(true);renderGrid();toast(c[2]+"을(를) 벗었어요");}else toast("벗을 "+c[2]+"이(가) 없어요");return;}
  if(d==="reset"){look={};sfx([500,400,300],.08,"sine",.04);persist();renderDoll(true);renderGrid();toast("처음 모습으로 돌아왔어요");return;}
  if(d==="save"){if(!Object.keys(look).length){toast("먼저 옷을 골라 입혀 보세요!");return;}
   looks.unshift({look:Object.assign({},look),at:Date.now()});looks=looks.slice(0,12);persist();count();sfx([660,880,1100,1320],.14,"triangle",.06);spark();toast("코디북에 저장했어요! 💖");return;}
  if(d==="book"){book();return;}
  if(d==="close"){K("modal").hidden=true;return;}
  if(d==="load"){const l=looks[Number(b.dataset.i)];if(l){look=Object.assign({},l.look);persist();renderDoll(true);renderGrid();}K("modal").hidden=true;return;}
 }
 function stop(e){e.stopPropagation();}
 wrap.addEventListener("click",onClick);["pointerdown","pointermove","pointerup","touchstart"].forEach(t=>wrap.addEventListener(t,stop));
 function close(){wrap.removeEventListener("click",onClick);wrap.remove();if(onClose)onClose();}
 renderTabs();renderGrid();renderDoll(false);count();
 // 이미지 미리 불러오기
 ["base_body"].concat(ITEMS.map(i=>i.id)).forEach(n=>{const im=new Image();im.src=A(n);});
 return {close};
}
window.ChoiDressup={open,ITEMS};
})();

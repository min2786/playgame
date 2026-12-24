/* 꼬마꾸미기 공방 · full-screen decorating game rebuild */
(() => {
'use strict';
const CSS=[
".dcg{position:relative;width:100%;height:100%;overflow:hidden;background:linear-gradient(135deg,#f7d9ff,#c7adff 55%,#9c83e8);font-family:Jua,'Malgun Gothic',sans-serif;color:#563b88;user-select:none;-webkit-user-select:none;touch-action:manipulation}",
".dcg *{box-sizing:border-box}.dcg button{font:inherit;color:inherit}.dcg button:focus-visible{outline:3px solid #ffe56b;outline-offset:2px}.dcg-canvas{position:relative;width:min(100vw,177.7778dvh);height:min(100dvh,56.25vw);aspect-ratio:16/9;margin:auto;overflow:hidden;background:linear-gradient(180deg,#fff4ff 0%,#e8d8ff 100%);container-type:size}",
".dcg-header{position:absolute;inset:0 0 auto;height:11.5%;display:flex;align-items:center;z-index:10;background:linear-gradient(180deg,#fffaff 0%,#fff7ff 72%,#f3e5ff 100%);border-bottom:3px solid #e8d0ff;box-shadow:0 4px 13px #7350a433}",
".dcg-logo{position:absolute;left:2.1%;top:8%;height:78%;display:flex;align-items:center;gap:8px;padding:0 1.5%;border:3px solid #fff;border-radius:22px;background:linear-gradient(135deg,#ffe5fb,#ac79ed 48%,#7d55d5);box-shadow:0 4px 0 #6743ad,0 7px 14px #7546b955;color:#fff;font-size:clamp(16px,2.05vw,30px);font-weight:900;text-shadow:0 2px 0 #633ca8,0 4px 0 #633ca8;white-space:nowrap}",
".dcg-logo .bow{font-size:1.12em;color:#ffe27b;text-shadow:0 2px #ad6c32}.dcg-title{position:absolute;left:37%;top:8%;width:27%;height:78%;display:grid;place-items:center;border:3px solid #fff;border-radius:24px;background:linear-gradient(145deg,#b991ff,#8754df 55%,#7043c7);box-shadow:0 4px 0 #5733a5,0 7px 15px #6b48b655;color:#fff;font-size:clamp(17px,2.3vw,32px);font-weight:900;text-shadow:0 2px 0 #5733a5;white-space:nowrap}",
".dcg-header-actions{position:absolute;right:1.7%;top:10%;height:74%;display:flex;gap:8px}.dcg-head-btn{width:clamp(42px,5.1vw,78px);height:100%;border:2px solid #d9c8ff;border-radius:18px;background:linear-gradient(145deg,#fff,#dcd0ff 70%,#bfa8f7);box-shadow:0 4px 0 #7860bd,0 7px 12px #64479e44;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer}.dcg-head-btn b{font-size:clamp(16px,2vw,27px);line-height:1.05}.dcg-head-btn small{font-size:clamp(8px,.8vw,12px);font-weight:900}",
".dcg-rooms{position:absolute;left:.45%;top:14%;width:13.8%;height:67%;display:flex;flex-direction:column;gap:1.8%;z-index:8}.dcg-room{position:relative;flex:1;min-height:0;overflow:hidden;border:3px solid #fff;border-radius:20px;background:linear-gradient(145deg,#fff,#e9ddff);box-shadow:0 5px 0 #aa91e7,0 8px 14px #6945a444;display:flex;flex-direction:column;align-items:stretch;padding:5px;cursor:pointer}.dcg-room[aria-pressed=true]{border-color:#ffe46a;background:linear-gradient(145deg,#fff8d3,#ffc94d);box-shadow:0 0 0 3px #fff1a2,0 5px 0 #d59b28,0 8px 14px #9c6a2644}.dcg-room-thumb{flex:1;min-height:0;overflow:hidden;border-radius:13px;background:#c5e8ff;border:2px solid #fff}.dcg-room-thumb svg,.dcg-room-thumb img{display:block;width:100%;height:100%;object-fit:cover}.dcg-room-label{padding:4px 1px 1px;text-align:center;font-size:clamp(12px,1.45vw,21px);font-weight:900;color:#6338aa;text-shadow:0 1px #fff;white-space:nowrap}.dcg-check{position:absolute;right:5px;top:5px;width:25px;height:25px;border-radius:50%;background:linear-gradient(145deg,#bd8aff,#7847d5);border:2px solid #fff;color:#fff;display:grid;place-items:center;font-size:15px;box-shadow:0 2px 5px #51329b}",
".dcg-scene{position:absolute;left:14.55%;top:11.8%;width:85.1%;height:54.1%;overflow:hidden;border:3px solid #fff;border-radius:18px;background:#8ad77b;box-shadow:0 5px 0 #9a76d1,0 8px 17px #5d3a9444;isolation:isolate;touch-action:none}.dcg-scene-bg{position:absolute;inset:0;z-index:0}.dcg-scene-bg img,.dcg-scene-bg svg{display:block;width:100%;height:100%;object-fit:cover}.dcg-scene:after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,#ffffff0a 45%,#51407812 100%);z-index:1}",
".dcg-guide{position:absolute;left:1%;bottom:1%;width:15%;height:39%;z-index:2;pointer-events:none;filter:drop-shadow(0 5px 4px #4e346b55)}.dcg-guide svg:first-child{width:100%;height:100%;display:block;animation:dcg-float 2.8s ease-in-out infinite}.dcg-guide svg:last-child{position:absolute;right:-20%;bottom:0;width:43%;height:48%;display:block;filter:drop-shadow(0 4px 3px #4e346b55);animation:dcg-float 2.3s ease-in-out infinite reverse}",
".dcg-slots{position:absolute;inset:0;z-index:3;pointer-events:none}.dcg-slot{position:absolute;width:12%;height:22%;transform:translate(-50%,-50%);border:3px dashed #fff;border-radius:18px;background:#fff3;box-shadow:inset 0 0 0 1px #b9a1df,0 3px 12px #52754122;color:#fff;display:grid;place-items:center;pointer-events:auto;cursor:pointer;text-shadow:0 2px 4px #6b588d}.dcg-slot span{width:28%;aspect-ratio:1;border-radius:50%;display:grid;place-items:center;background:#fff9;color:#8567b3;font:900 clamp(15px,2vw,27px) system-ui;box-shadow:0 2px 8px #39215d22}.dcg-slot:active{transform:translate(-50%,-50%) scale(.95)}.dcg-slot.used{border-color:#fff8;background:transparent;box-shadow:none;pointer-events:none}.dcg-slots:has(.dcg-slot.used){pointer-events:none}",
".dcg-objects{position:absolute;inset:0;z-index:5;pointer-events:none}.dcg-object{position:absolute;width:10.6%;aspect-ratio:1;transform:translate(-50%,-50%);border:3px solid #fff;border-radius:19px;background:linear-gradient(145deg,#fff,#f3eaff);box-shadow:0 5px 0 #b29ad9,0 8px 13px #40296355;pointer-events:auto;touch-action:none;cursor:grab;display:grid;place-items:center;padding:5px;transition:box-shadow .12s}.dcg-object:active{cursor:grabbing}.dcg-object.selected{border-color:#ffe35c;box-shadow:0 0 0 4px #ffe57777,0 0 20px #fff,0 6px 0 #d6a34c}.dcg-sprite{width:100%;height:100%;display:block;background-repeat:no-repeat;background-size:1000% 100%;border-radius:12px;filter:drop-shadow(0 3px 2px #4d315522)}.dcg-object-tool{position:absolute;right:-22%;top:-20%;display:flex;gap:3px;transform:translate(15%,-20%);z-index:10}.dcg-object-tool button{width:24px;height:24px;border:2px solid #fff;border-radius:50%;background:linear-gradient(145deg,#bb8cff,#7844d1);color:#fff;font:900 13px system-ui;box-shadow:0 2px 0 #59349c;cursor:pointer;padding:0}",
".dcg-categories{position:absolute;left:22%;top:65.4%;width:62%;height:5.6%;display:flex;justify-content:center;gap:.5%;z-index:9}.dcg-category{flex:1;min-width:0;border:2px solid #e7d8ff;border-radius:18px 18px 13px 13px;background:linear-gradient(180deg,#bd9df6,#8964dc 80%);box-shadow:0 3px 0 #6445ad;color:#fff;font-size:clamp(10px,1.3vw,19px);font-weight:900;text-shadow:0 1px 0 #6243a3;white-space:nowrap;cursor:pointer;padding:0 3px}.dcg-category[aria-pressed=true]{background:linear-gradient(180deg,#fff5a4,#ffc844 85%);border-color:#fff;box-shadow:0 3px 0 #d79b2a;color:#82511a;text-shadow:none}",
".dcg-carousel{position:absolute;left:14.6%;top:70.5%;width:83.3%;height:15.7%;padding:5px 1.2%;border:3px solid #fff;border-radius:23px;background:linear-gradient(180deg,#d8c3ff,#9b7ce9);box-shadow:0 5px 0 #6d4bb5,0 9px 17px #55358b44;display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:.7%;z-index:9}.dcg-item{min-width:0;min-height:0;border:3px solid #fff;border-radius:15px;background:linear-gradient(145deg,#fff,#f6f0ff);box-shadow:0 3px 0 #b69edc;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:3px 2px;cursor:pointer;overflow:hidden}.dcg-item[aria-pressed=true]{border-color:#ffe15a;background:linear-gradient(145deg,#fff9db,#ffe9a6);box-shadow:0 0 0 2px #fff,0 3px 0 #d5a347}.dcg-item-icon{width:100%;height:78%;min-height:0;display:grid;place-items:center}.dcg-item-icon svg{width:100%;height:100%;filter:drop-shadow(0 3px 3px #49345c33)}.dcg-item-label{width:100%;font-size:clamp(7px,.72vw,11px);line-height:1.05;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#6c4a9e;font-weight:900}",
".dcg-arrow{position:absolute;top:73.7%;width:3.3%;height:9%;z-index:10;border:2px solid #fff;border-radius:15px;background:linear-gradient(145deg,#d9bfff,#925ce8);box-shadow:0 3px 0 #613aab;color:#fff;font-size:clamp(16px,2.2vw,30px);cursor:pointer}.dcg-arrow.left{left:14.9%}.dcg-arrow.right{right:1.2%}",
".dcg-footer{position:absolute;left:0;right:0;top:86.7%;height:11.8%;z-index:9;display:flex;align-items:center;justify-content:center;gap:2.4%}.dcg-footer-btn{height:75%;border:3px solid #fff;border-radius:999px;background:linear-gradient(180deg,#c699ff,#824de2 80%);box-shadow:0 5px 0 #59349e,0 8px 15px #6541a844;color:#fff;font-size:clamp(13px,1.9vw,27px);font-weight:900;text-shadow:0 2px 0 #6842ac;cursor:pointer;padding:0 2.8%;white-space:nowrap}.dcg-footer-btn.save{background:linear-gradient(180deg,#fff477,#ffb900 80%);box-shadow:0 5px 0 #c17b11,0 8px 15px #9a681a55;color:#925015;text-shadow:0 1px #fff1b7}.dcg-footer-btn.gallery{position:absolute;left:7.5%;height:64%;font-size:clamp(10px,1.25vw,17px);padding:0 1.2%;background:linear-gradient(180deg,#e6c6ff,#9369e7)}.dcg-score{position:absolute;right:2%;height:55%;display:flex;align-items:center;gap:7px;padding:0 1.3%;border:2px solid #fff;border-radius:999px;background:linear-gradient(145deg,#fff0a0,#ffc632);box-shadow:0 3px 0 #bd8a19;color:#805116;font-size:clamp(10px,1.25vw,18px);font-weight:900;white-space:nowrap}.dcg-score b{font-size:1.15em}.dcg-toast{position:absolute;left:50%;bottom:15%;transform:translate(-50%,15px);opacity:0;pointer-events:none;z-index:30;border:2px solid #fff;border-radius:999px;background:#5d428e;color:#fff;padding:8px 18px;font-size:clamp(12px,1.2vw,17px);box-shadow:0 6px 18px #39205c66;transition:opacity .18s,transform .18s;white-space:nowrap}.dcg-toast.show{opacity:1;transform:translate(-50%,0)}",
".dcg-overlay{position:absolute;inset:0;z-index:25;display:grid;place-items:center;background:#26163c99;padding:8%}.dcg-overlay[hidden]{display:none}.dcg-dialog{width:min(56%,560px);max-height:80%;overflow:auto;border:4px solid #fff;border-radius:25px;background:linear-gradient(145deg,#fff,#f0e6ff);box-shadow:0 7px 0 #7552b7,0 18px 30px #2f1a4c77;color:#65468f;padding:22px;text-align:center}.dcg-dialog h3{font-size:clamp(18px,2.2vw,28px);margin:0 0 9px}.dcg-dialog p{font-size:clamp(12px,1.2vw,16px);margin:0 0 15px;color:#8d79a8}.dcg-dialog .choices{display:grid;gap:8px}.dcg-dialog .choice{border:2px solid #e2d3f8;border-radius:14px;background:#fff;padding:10px;text-align:left;font-size:14px;cursor:pointer}.dcg-dialog .dialog-actions{display:flex;justify-content:center;gap:10px;margin-top:16px}.dcg-dialog .dialog-actions button{border:0;border-radius:999px;padding:9px 20px;background:linear-gradient(180deg,#bf96ff,#8453dd);color:#fff;box-shadow:0 4px 0 #6141aa;cursor:pointer}",
"@keyframes dcg-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}",
"@media(max-width:800px){.dcg-logo{font-size:16px}.dcg-title{font-size:17px}.dcg-head-btn{width:43px;border-radius:12px}.dcg-head-btn b{font-size:17px}.dcg-head-btn small{font-size:8px}.dcg-room{padding:3px;border-radius:12px}.dcg-room-label{font-size:12px}.dcg-category{font-size:11px;border-radius:12px}.dcg-item{border-radius:9px;border-width:2px}.dcg-item-label{font-size:8px}.dcg-object{border-radius:12px;border-width:2px}.dcg-footer-btn{font-size:15px}.dcg-footer-btn.gallery{font-size:10px}}",
"@media(orientation:portrait) and (max-width:700px){.dcg-canvas{position:absolute;left:50%;top:50%;width:100dvh;height:100vw;max-width:none;max-height:none;transform:translate(-50%,-50%) rotate(90deg)}.dcg-logo{font-size:15px}.dcg-title{font-size:17px}.dcg-header-actions{gap:4px}.dcg-head-btn{width:44px}.dcg-room-label{font-size:11px}.dcg-category{font-size:10px}.dcg-footer-btn{font-size:14px}.dcg-dialog{width:60%}}"
].join("\n");
const REFERENCE_SKIN_CSS="\n.dcg{display:grid;place-items:center;width:100%;height:100%;overflow:hidden;background:#b68ce9}\n.dcg-canvas{width:min(100%,177.7778dvh);height:min(100%,56.25vw);max-width:100%;max-height:100%;margin:auto;aspect-ratio:16/9;position:relative;overflow:hidden;flex:none}\n.dcg-reference{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:center center;image-rendering:auto;z-index:0;pointer-events:none}\n.dcg-header,.dcg-rooms,.dcg-categories,.dcg-carousel,.dcg-arrow,.dcg-footer{display:none!important}\n.dcg-scene{position:absolute;inset:0;left:0;top:0;width:100%;height:100%;border:0;border-radius:0;box-shadow:none;background:transparent;z-index:3;overflow:visible}\n.dcg-scene-bg,.dcg-guide{display:none!important}.dcg-scene:after{display:none}\n.dcg-slots{pointer-events:none}.dcg-slot{width:9.2%;height:9.2%;min-width:0;min-height:0;border:0;outline:0;border-radius:12px;background:transparent;box-shadow:none;transform:translate(-50%,-50%);text-shadow:none}\n.dcg-slot span{width:100%;height:100%;border:0;border-radius:12px;background:transparent;color:transparent;box-shadow:none;font-size:0}\n.dcg-slot:focus-visible{outline:3px solid #fff56c;outline-offset:2px}\n.dcg-slots:has(.dcg-slot.used){pointer-events:none}\n.dcg-objects{pointer-events:none;z-index:5}.dcg-object{width:8.3%;aspect-ratio:1;background:transparent;border:2px solid transparent;box-shadow:0 4px 12px #39204b55;pointer-events:auto;border-radius:18px;padding:2px}\n.dcg-object.selected{background:#fff3;border:2px solid #ffeb68}\n.dcg-object .dcg-sprite{filter:drop-shadow(0 5px 4px #30204455)}\n.dcg-object-tool{right:-16%;top:-16%}\n.dcg-hotspots{position:absolute;inset:0;z-index:12;pointer-events:none}.dcg-hotspots button{pointer-events:auto;touch-action:manipulation}.dcg-hotspots button{pointer-events:auto;touch-action:manipulation}\n.dcg-hot{position:absolute;border:0;border-radius:12px;background:transparent;padding:0;margin:0;pointer-events:auto;cursor:pointer;color:transparent}\n.dcg-hot:focus-visible{outline:3px solid #fff36a;outline-offset:1px;background:#fff2}\n.dcg-hot.room{left:.2%;width:13.7%;height:20.8%}\n.dcg-hot.room.r1{top:15.8%}.dcg-hot.room.r2{top:37.2%}.dcg-hot.room.r3{top:59.7%}\n.dcg-hot.top{top:.7%;height:9.2%;width:5.2%}\n.dcg-hot.undo{left:76.8%}.dcg-hot.clear{left:82.7%}.dcg-hot.help{left:88.7%}.dcg-hot.settings{left:94.4%}\n.dcg-hot.category{top:64.2%;height:6.7%;width:9.2%;pointer-events:auto}\n.dcg-hot.category.c0{left:22.2%}.dcg-hot.category.c1{left:32.0%}.dcg-hot.category.c2{left:41.4%}.dcg-hot.category.c3{left:50.8%}.dcg-hot.category.c4{left:60.2%}.dcg-hot.category.c5{left:69.4%}.dcg-hot.category.c6{left:78.8%}\n.dcg-hot.item{top:71.0%;height:14.8%;width:7.45%;pointer-events:auto}\n.dcg-hot.item.i0{left:19.6%}.dcg-hot.item.i1{left:27.2%}.dcg-hot.item.i2{left:34.8%}.dcg-hot.item.i3{left:42.4%}.dcg-hot.item.i4{left:50.0%}.dcg-hot.item.i5{left:57.6%}.dcg-hot.item.i6{left:65.2%}.dcg-hot.item.i7{left:72.8%}.dcg-hot.item.i8{left:80.4%}.dcg-hot.item.i9{left:88.0%;width:7.45%}\n.dcg-hot.arrow{top:72.8%;height:10.5%;width:3.5%}.dcg-hot.arrow.left{left:15.2%}.dcg-hot.arrow.right{right:.6%;width:3.5%}\n.dcg-hot.gallery{left:7.5%;top:86.2%;width:15%;height:12%}\n.dcg-hot.rooms{left:26%;top:86.2%;width:24%;height:12%}\n.dcg-hot.save{left:49%;top:86.2%;width:24%;height:12%}\n.dcg-hot.score{right:3%;top:86.2%;width:17%;height:12%}\n";
const REFERENCE_CSS="\n.dcg{display:grid;place-items:center;width:100%;height:100%;background:radial-gradient(ellipse at 50% 20%,#fff6ff,#b99bed)}\n.dcg-canvas{width:100%;height:100%;margin:0;aspect-ratio:16/9}\n.dcg-header-actions{gap:clamp(3px,.45vw,8px)}\n.dcg-head-btn{width:clamp(37px,4.4vw,70px);border-radius:clamp(10px,1.1vw,18px)}\n.dcg-head-btn small{white-space:nowrap}\n.dcg-logo{font-size:clamp(14px,1.9vw,29px);border-radius:18px}\n.dcg-title{font-size:clamp(14px,2vw,30px)}\n.dcg-rooms{gap:1.6%}\n.dcg-room{border-radius:clamp(9px,1.1vw,19px);padding:3px}\n.dcg-room-label{font-size:clamp(10px,1.2vw,19px)}\n.dcg-scene{border-radius:clamp(10px,1vw,18px)}\n.dcg-categories{left:21.3%;width:64.8%;gap:.42%}\n.dcg-category{font-size:clamp(8px,1.05vw,16px);border-radius:14px 14px 10px 10px}\n.dcg-carousel{grid-template-columns:repeat(10,minmax(0,1fr));gap:.45%;padding:4px .9%}\n.dcg-item{border-radius:clamp(8px,.9vw,15px);padding:2px;border-width:2px}\n.dcg-item-icon svg{width:95%;height:95%}\n.dcg-item-label{font-size:clamp(7px,.68vw,10px)}\n.dcg-arrow{border-radius:10px}\n.dcg-footer-btn{font-size:clamp(11px,1.55vw,24px)}\n.dcg-footer-btn.gallery{left:7.3%}\n.dcg-score{font-size:clamp(9px,1vw,16px)}\n.dcg-object{background:transparent;border:2px solid #fff9;box-shadow:0 4px 9px #3b235633}\n.dcg-object.selected{background:#fff3}\n.dcg-object .dcg-sprite{filter:drop-shadow(0 5px 5px #2e1a3d55)}\n@media(max-width:800px){.dcg-title{font-size:16px}.dcg-logo{font-size:14px}.dcg-categories{gap:2px}.dcg-category{font-size:9px}.dcg-carousel{gap:3px}.dcg-item-label{font-size:7px}.dcg-score{font-size:8px}.dcg-footer-btn{font-size:13px}}\n";
const ROOMS=[
 {id:"room",name:"내 방",icon:"🛏️"},
 {id:"garden",name:"비밀 정원",icon:"🌸"},
 {id:"pet",name:"펫 하우스",icon:"🐾"}
];
const ITEMS=[
 {id:"arch",name:"꽃 아치",icon:"picture",cat:"decor",points:30},
 {id:"fountain",name:"분수",icon:"fountain",cat:"decor",points:40},
 {id:"bench",name:"하트 벤치",icon:"bench",cat:"furniture",points:30},
 {id:"swing",name:"꽃 그네",icon:"petbed",cat:"furniture",points:35},
 {id:"lamp",name:"정원 조명",icon:"lamp",cat:"lights",points:25},
 {id:"flower",name:"꽃 화단",icon:"plant",cat:"plants",points:20},
 {id:"bunny",name:"토끼 친구",icon:"bunny",cat:"animals",points:35},
 {id:"tree",name:"하트 나무",icon:"plant",cat:"plants",points:30},
 {id:"cottage",name:"요정 집",icon:"house",cat:"furniture",points:40},
 {id:"rainbow",name:"무지개 장식",icon:"rainbow",cat:"special",points:25},
 {id:"cat",name:"고양이 친구",icon:"cat",cat:"animals",points:35},
 {id:"dog",name:"강아지 친구",icon:"dog",cat:"animals",points:35},
 {id:"tulip",name:"튤립 화분",icon:"tulip",cat:"plants",points:18},
 {id:"butterfly",name:"반짝 나비",icon:"butterfly",cat:"special",points:22},
 {id:"bee",name:"꿀벌 친구",icon:"bee",cat:"special",points:18},
 {id:"mushroom",name:"꽃 버섯",icon:"mushroom",cat:"special",points:24},
 {id:"basket",name:"꽃 바구니",icon:"basket",cat:"decor",points:20},
 {id:"sunflower",name:"해바라기",icon:"sunflower",cat:"plants",points:22},
 {id:"yarn",name:"알록 실타래",icon:"yarn",cat:"special",points:15},
 {id:"bowl",name:"간식 그릇",icon:"bowl",cat:"furniture",points:16}
];
const CATS=[["all","▦ 전체"],["furniture","▣ 가구"],["decor","✦ 장식"],["plants","❀ 식물"],["animals","♧ 동물"],["lights","♜ 조명"],["special","◇ 특수"]];
const SLOTS=[{x:38,y:41},{x:73,y:41},{x:38,y:54},{x:77,y:54},{x:54,y:56}];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const svgIcon=id=>'<svg viewBox="0 0 160 160" aria-hidden="true"><use href="assets/decorate-items.svg#'+id+'"></use></svg>';
function mount(el,api){
 let st=document.getElementById("dcg-css");if(!st){st=document.createElement("style");st.id="dcg-css";document.head.appendChild(st)}st.textContent=CSS+"\n"+REFERENCE_SKIN_CSS+"\n"+REFERENCE_CSS+"\n.dcg-hot[aria-pressed=true]{background:#ffe36b33;box-shadow:inset 0 0 0 3px #ffe45c}.dcg-dress-btn{position:absolute;z-index:30;left:24.6%;top:3.4%;width:11.2%;height:8.4%;display:flex;align-items:center;justify-content:center;gap:4%;padding:0;border:3px solid #fff;border-radius:999px;background:linear-gradient(180deg,#ff9bd2,#e05aa8);color:#fff;font-family:Jua,sans-serif;font-size:2.4cqh;cursor:pointer;box-shadow:0 4px 0 #a8357a,0 6px 14px rgba(150,40,110,.35);animation:dcgDressPulse 1.8s ease-in-out infinite}.dcg-dress-btn b{font-family:system-ui,sans-serif;font-size:3.6cqh;font-weight:400}.dcg-dress-btn span{-webkit-text-stroke:3px #a8357a;paint-order:stroke fill;white-space:nowrap;font-size:3.1cqh}.dcg-dress-btn i{position:absolute;right:-6%;top:-28%;font-style:normal;font-size:1.7cqh;padding:1px 6px;border-radius:99px;background:#ffe14f;color:#a14a00;border:2px solid #fff}.dcg-dress-btn:active{transform:translateY(2px)}@keyframes dcgDressPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}";
 const old=api.data("decorate")||{};
 let room=ROOMS.some(x=>x.id===old.theme)?old.theme:"garden";
 let designs=JSON.parse(JSON.stringify(old.worldDesigns||old.design||{}));
 if(Array.isArray(old.placements))designs[room]=old.placements;
 if(!Array.isArray(designs[room]))designs[room]=[];
 const normalizeDesign=list=>list.map((o,i)=>{
  if(o&&o.item&&Number.isFinite(o.x)&&Number.isFinite(o.y))return o;
  const found=ITEMS.find(it=>it.id===(o?.id||o?.item)||it.icon===(o?.id||o?.item))||ITEMS[i%ITEMS.length];
  const slot=SLOTS[i%SLOTS.length];
  return {id:o?.id||("legacy"+i),item:found.id,x:Number.isFinite(o?.x)?o.x:slot.x,y:Number.isFinite(o?.y)?o.y:slot.y,rot:Number(o?.rot)||0};
 });
 Object.keys(designs).forEach(k=>{if(Array.isArray(designs[k]))designs[k]=normalizeDesign(designs[k])});
 let placements=designs[room];
 let score=Number(old.score)||0, saved=Array.isArray(old.savedDesigns)?old.savedDesigns.slice():[];
 let category="all",carouselPage=0,selectedItem=null,selectedId=null,undo=[],toastTimer=0,drag=null,modalState=null;
 const canvasHTML='<div class="dcg"><div class="dcg-canvas">'+
  '<img class="dcg-reference" src="assets/decor-reference-ui.webp" alt="">'+
  '<div class="dcg-hotspots" data-k="hotspots"></div>'+
  '<button class="dcg-dress-btn" data-a="dressup" aria-label="옷 입히기"><b>👗</b><span>옷 입히기</span><i>NEW</i></button>'+
  '<header class="dcg-header"><div class="dcg-logo"><span class="bow">✿</span> 꼬마꾸미기 공방</div><div class="dcg-title" data-k="title">비밀 정원 꾸미기</div><div class="dcg-header-actions"><button class="dcg-head-btn" data-a="undo"><b>↶</b><small>되돌리기</small></button><button class="dcg-head-btn" data-a="clear"><b>▤</b><small>치우기</small></button><button class="dcg-head-btn" data-a="help"><b>?</b><small>도움말</small></button><button class="dcg-head-btn" data-a="settings"><b>⚙</b><small>설정</small></button></div></header>'+
  '<aside class="dcg-rooms" data-k="rooms"></aside>'+
  '<section class="dcg-scene" data-k="scene"><div class="dcg-scene-bg" data-k="bg"></div><div class="dcg-slots" data-k="slots"></div><div class="dcg-objects" data-k="objects"></div><div class="dcg-guide" data-k="guide"></div></section>'+
  '<nav class="dcg-categories" data-k="categories"></nav><div class="dcg-carousel" data-k="carousel"></div><button class="dcg-arrow left" data-a="prev" aria-label="이전 소품">‹</button><button class="dcg-arrow right" data-a="next" aria-label="다음 소품">›</button>'+
  '<footer class="dcg-footer"><button class="dcg-footer-btn gallery" data-a="gallery">▧ 내 작품함 <span data-k="gallery-count"></span></button><button class="dcg-footer-btn" data-a="rooms">⌂ 다른 공간</button><button class="dcg-footer-btn save" data-a="save">▣ 작품 저장</button><div class="dcg-score">⭐ 꾸미기 점수 <b data-k="score">'+score.toLocaleString("ko-KR")+'</b></div></footer>'+
  '<div class="dcg-toast" data-k="toast"></div><div class="dcg-overlay" data-k="overlay" hidden><div class="dcg-dialog" data-k="dialog"></div></div>'+
  '</div></div>';
 el.innerHTML=canvasHTML;
 const root=el.firstElementChild,canvas=root.querySelector(".dcg-canvas"),scene=root.querySelector('[data-k="scene"]'),bg=root.querySelector('[data-k="bg"]'),slotsEl=root.querySelector('[data-k="slots"]'),objectsEl=root.querySelector('[data-k="objects"]'),guideEl=root.querySelector('[data-k="guide"]'),roomsEl=root.querySelector('[data-k="rooms"]'),categoriesEl=root.querySelector('[data-k="categories"]'),carouselEl=root.querySelector('[data-k="carousel"]'),toastEl=root.querySelector('[data-k="toast"]'),overlay=root.querySelector('[data-k="overlay"]'),dialog=root.querySelector('[data-k="dialog"]'),hotspotsEl=root.querySelector('[data-k="hotspots"]');
 const item=id=>ITEMS.find(x=>x.id===id);
 const clone=v=>JSON.parse(JSON.stringify(v));
 const count=()=>placements.length;
 const displayScore=()=>{root.querySelector('[data-k="score"]').textContent=score.toLocaleString("ko-KR");root.querySelector('[data-k="gallery-count"]').textContent=saved.length?'('+saved.length+')':''};
 const notify=msg=>{toastEl.textContent=msg;toastEl.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.classList.remove("show"),1450)};
 const persist=()=>{designs[room]=clone(placements);api.save("decorate",{theme:room,design:designs,worldDesigns:designs,placements:clone(placements),score:score,savedDesigns:saved})};
 const pushUndo=()=>{undo.push({room:room,design:clone(designs)});if(undo.length>30)undo.shift()};
 const useTheme=id=>{room=id;if(!Array.isArray(designs[room]))designs[room]=[];placements=designs[room];selectedId=null;selectedItem=null;category="all";root.querySelector('[data-k="title"]').textContent=ROOMS.find(x=>x.id===room).name+" 꾸미기";renderAll();persist()};
 const roomPreview=t=>t.id==="garden"?'<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice"><use href="assets/decorate-worlds.svg#world-garden"></use></svg>':'<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice"><use href="assets/decorate-worlds.svg#world-'+(t.id==="room"?"room":"pet")+'"></use></svg>';
 function renderRooms(){roomsEl.innerHTML=ROOMS.map(t=>'<button class="dcg-room" data-a="room" data-id="'+t.id+'" aria-pressed="'+(room===t.id)+'"><div class="dcg-room-thumb">'+roomPreview(t)+'</div><div class="dcg-room-label">'+t.icon+' '+t.name+'</div>'+(room===t.id?'<span class="dcg-check">✓</span>':'')+'</button>').join("")}
 function renderBg(){
  if(room==="garden")bg.innerHTML='<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice"><use href="assets/decorate-worlds.svg#world-garden"></use></svg>';
  else bg.innerHTML='<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice"><use href="assets/decorate-worlds.svg#world-'+room+'"></use></svg>';
  guideEl.innerHTML='<svg viewBox="0 0 160 160"><use href="assets/decorate-items.svg#guide-girl"></use></svg><svg viewBox="0 0 160 160"><use href="assets/decorate-items.svg#guide-cat"></use></svg>';
 }
 function renderSlots(){
  const visible=SLOTS.map((p,i)=>{const busy=placements.some(o=>Math.abs(o.x-p.x)<7&&Math.abs(o.y-p.y)<9);return busy?'':'<button class="dcg-slot" data-a="slot" data-x="'+p.x+'" data-y="'+p.y+'" style="left:'+p.x+'%;top:'+p.y+'%" aria-label="꾸미기 자리 '+(i+1)+'"><span>＋</span></button>'}).join("");
  slotsEl.innerHTML=visible;
 }
 function sprite(itemId){
  const it=item(itemId);return it?svgIcon(it.icon):"";
 }
 function renderObjects(){
  objectsEl.innerHTML=placements.map(o=>{
   const it=item(o.item),active=o.id===selectedId;
   return '<div class="dcg-object '+(active?'selected':'')+'" data-object="'+esc(o.id)+'" style="left:'+o.x+'%;top:'+o.y+'%;transform:translate(-50%,-50%) rotate('+(o.rot||0)+'deg)">'+sprite(o.item)+(active?'<div class="dcg-object-tool"><button data-a="rotate" data-id="'+esc(o.id)+'" aria-label="회전">↻</button><button data-a="remove" data-id="'+esc(o.id)+'" aria-label="치우기">×</button></div>':'')+'</div>';
  }).join("");
 }
 function renderCategories(){
  categoriesEl.innerHTML=CATS.map(c=>'<button class="dcg-category" data-a="category" data-id="'+c[0]+'" aria-pressed="'+(category===c[0])+'">'+c[1]+'</button>').join("");
 }
 function renderCarousel(){
  const list=ITEMS.filter(x=>category==="all"||x.cat===category);
  const pages=Math.max(1,Math.ceil(list.length/10));carouselPage=Math.min(carouselPage,pages-1);
  const visible=list.slice(carouselPage*10,carouselPage*10+10);
  carouselEl.innerHTML=visible.map(it=>'<button class="dcg-item" data-a="item" data-id="'+it.id+'" aria-pressed="'+(selectedItem===it.id)+'"><span class="dcg-item-icon">'+sprite(it.icon)+'</span><small class="dcg-item-label">'+it.name+'</small></button>').join("");
 }
 function renderHotspots(){
  const cat=CATS.map((c,i)=>'<button class="dcg-hot category c'+i+'" data-a="category" data-id="'+c[0]+'" aria-pressed="'+(category===c[0])+'" aria-label="'+c[1]+'"></button>').join("");
  const first=ITEMS.filter(x=>category==="all"||x.cat===category);
  const pageItems=first.slice(carouselPage*10,carouselPage*10+10);
  const items=Array.from({length:10},(_,i)=>{const it=pageItems[i];return it?'<button class="dcg-hot item i'+i+'" data-a="item" data-id="'+it.id+'" aria-pressed="'+(selectedItem===it.id)+'" aria-label="'+esc(it.name)+'"></button>':''}).join("");
  hotspotsEl.innerHTML=
   '<button class="dcg-hot top undo" data-a="undo" aria-label="되돌리기"></button>'+
   '<button class="dcg-hot top clear" data-a="clear" aria-label="치우기"></button>'+
   '<button class="dcg-hot top help" data-a="help" aria-label="도움말"></button>'+
   '<button class="dcg-hot top settings" data-a="settings" aria-label="설정"></button>'+
   '<button class="dcg-hot room r1" data-a="room" data-id="room" aria-pressed="'+(room==="room")+'" aria-label="내 방"></button>'+
   '<button class="dcg-hot room r2" data-a="room" data-id="garden" aria-pressed="'+(room==="garden")+'" aria-label="비밀 정원"></button>'+
   '<button class="dcg-hot room r3" data-a="room" data-id="pet" aria-pressed="'+(room==="pet")+'" aria-label="펫 하우스"></button>'+
   cat+items+
   '<button class="dcg-hot arrow left" data-a="prev" aria-label="이전 소품"></button>'+
   '<button class="dcg-hot arrow right" data-a="next" aria-label="다음 소품"></button>'+
   '<button class="dcg-hot gallery" data-a="gallery" aria-label="내 작품함"></button>'+
   '<button class="dcg-hot rooms" data-a="rooms" aria-label="다른 공간"></button>'+
   '<button class="dcg-hot save" data-a="save" aria-label="작품 저장"></button>'+
   '<button class="dcg-hot score" data-a="score-info" aria-label="꾸미기 점수"></button>';
 }
 function renderAll(){renderRooms();renderBg();renderSlots();renderObjects();renderCategories();renderCarousel();renderHotspots();displayScore()}
 function point(e){
  const r=scene.getBoundingClientRect();
  const portrait=window.matchMedia&&window.matchMedia("(orientation:portrait) and (max-width:700px)").matches;
  let x,y;
  if(portrait){x=(e.clientY-r.top)/r.height*100;y=(r.right-e.clientX)/r.width*100}
  else{x=(e.clientX-r.left)/r.width*100;y=(e.clientY-r.top)/r.height*100}
  return {x:Math.max(5,Math.min(95,x)),y:Math.max(7,Math.min(93,y))};
 }
 function place(itemId,x,y){
  if(!item(itemId))return;
  pushUndo();
  const p={id:"d"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),item:itemId,x:x,y:y,rot:0};
  placements.push(p);selectedId=p.id;selectedItem=null;score+=item(itemId).points;
  persist();renderObjects();renderSlots();renderCarousel();displayScore();api.sfx?.tone?.([523,659,784],.09,"triangle",.13);notify(item(itemId).name+"을(를) 놓았어요!");
 }
 function removeObject(id){
  const i=placements.findIndex(o=>o.id===id);if(i<0)return;
  pushUndo();placements.splice(i,1);selectedId=null;persist();renderObjects();renderSlots();displayScore();notify("소품을 치웠어요.");
 }
 function openDialog(title,body,buttons){
  dialog.innerHTML='<h3>'+esc(title)+'</h3><p>'+esc(body)+'</p><div class="dialog-actions">'+buttons.map(b=>'<button data-a="'+b.a+'">'+b.label+'</button>').join("")+'</div>';
  overlay.hidden=false;modalState=title;
 }
 function closeDialog(){overlay.hidden=true;modalState=null}
 function showGallery(){
  const rows=saved.length?saved.slice().reverse().map((s,i)=>'<button class="choice" data-a="load-gallery" data-index="'+(saved.length-1-i)+'"><b>'+esc(ROOMS.find(t=>t.id===s.theme)?.name||s.theme)+'</b> · '+s.placements.length+'개 소품 · '+new Date(s.time).toLocaleString("ko-KR")+'</button>').join(""):'<p>아직 저장된 작품이 없어요. 멋진 공간을 만든 뒤 작품을 저장해 보세요!</p>';
  dialog.innerHTML='<h3>내 작품함</h3><p>저장한 꾸미기 작품을 다시 불러올 수 있어요.</p><div class="choices">'+rows+'</div><div class="dialog-actions"><button data-a="close-dialog">닫기</button></div>';
  overlay.hidden=false;modalState="gallery";
 }
 function saveDesign(){
  if(!placements.length){notify("소품을 하나 이상 배치해 주세요.");return}
  const old=api.data("decorate")||{};
  const snap={theme:room,placements:clone(placements),time:Date.now(),score:score};
  saved.push(snap);if(saved.length>12)saved=saved.slice(-12);
  persist();
  api.result("decorate",score,{theme:room,design:designs,worldDesigns:designs,placements:clone(placements),savedDesigns:saved,completed:(old.completed||0)+1});
  displayScore();notify("작품을 내 작품함에 저장했어요! ✨");
 }
 function undoAction(){
  const prev=undo.pop();if(!prev){notify("되돌릴 작업이 없어요.");return}
  room=prev.room;designs=prev.design;placements=designs[room]||[];selectedId=null;selectedItem=null;persist();renderAll();notify("한 단계 되돌렸어요.");
 }
 function onClick(e){
  const b=e.target.closest("button[data-a]");
  if(b){
   const a=b.dataset.a;
   if(a==="dressup"){if(window.ChoiDressup)window.ChoiDressup.open(el,api);else notify("옷 입히기를 불러오는 중이에요.");return}
   if(a==="room"){useTheme(b.dataset.id);return}
   if(a==="category"){category=b.dataset.id;carouselPage=0;selectedItem=null;renderCategories();renderCarousel();renderHotspots();return}
   if(a==="item"){selectedItem=selectedItem===b.dataset.id?null:b.dataset.id;selectedId=null;renderCarousel();renderObjects();renderHotspots();notify(selectedItem?"꾸밀 자리를 눌러 소품을 놓아 보세요.":"소품 선택을 취소했어요.");return}
   if(a==="slot"){if(!selectedItem){notify("먼저 아래에서 소품을 골라 주세요.");return}place(selectedItem,Number(b.dataset.x),Number(b.dataset.y));return}
   if(a==="undo"){undoAction();return}
   if(a==="clear"){if(selectedId){removeObject(selectedId)}else if(placements.length){openDialog("모든 소품을 치울까요?","현재 공간에 배치한 소품을 모두 치웁니다.",[{a:"clear-all-yes",label:"모두 치우기"},{a:"close-dialog",label:"취소"}])}else notify("치울 소품이 없어요.");return}
   if(a==="help"){openDialog("꾸미기 방법","아래에서 소품을 고른 뒤 정원 안을 눌러 배치해 보세요. 놓인 소품을 끌면 이동하고, 선택 후 회전·삭제할 수 있어요. 작품 저장을 누르면 내 작품함에 보관됩니다.",[{a:"close-dialog",label:"알겠어요"}]);return}
   if(a==="settings"){openDialog("꾸미기 설정","내 작품은 자동 저장됩니다. 화면 비율은 기기에 맞춰 자동 조정됩니다.",[{a:"close-dialog",label:"닫기"}]);return}
   if(a==="rotate"){const o=placements.find(x=>x.id===b.dataset.id);if(o){pushUndo();o.rot=(o.rot+15)%360;persist();renderObjects()}return}
   if(a==="remove"){removeObject(b.dataset.id);return}
   if(a==="save"){saveDesign();return}
   if(a==="gallery"){showGallery();return}
   if(a==="close-dialog"){closeDialog();return}
   if(a==="clear-all-yes"){pushUndo();placements.splice(0,placements.length);selectedId=null;persist();renderAll();closeDialog();notify("현재 공간을 비웠어요.");return}
   if(a==="load-gallery"){const s=saved[Number(b.dataset.index)];if(s){pushUndo();room=s.theme;designs[room]=clone(s.placements);placements=designs[room];selectedId=null;selectedItem=null;category="all";persist();renderAll();closeDialog();notify("저장한 작품을 불러왔어요.")}return}
   if(a==="rooms"){openDialog("공간을 선택해 주세요","꾸미고 싶은 공간을 왼쪽에서 골라 보세요.",[{a:"close-dialog",label:"확인"}]);return}
   if(a==="score-info"){notify("꾸미기 활동으로 점수를 모아 보세요!");return}
   if(a==="prev"||a==="next"){const list=ITEMS.filter(x=>category==="all"||x.cat===category),pages=Math.max(1,Math.ceil(list.length/10));carouselPage=(carouselPage+(a==="next"?1:-1)+pages)%pages;renderCarousel();renderHotspots();return}
  }
  const obj=e.target.closest(".dcg-object");
  if(obj){selectedId=obj.dataset.object;selectedItem=null;renderObjects();renderCarousel();return}
  const sceneClick=e.target.closest(".dcg-scene");
  if(sceneClick&&selectedItem){
   const p=point(e);place(selectedItem,p.x,p.y);
  }
 }
 function onPointerDown(e){
  const o=e.target.closest(".dcg-object");if(!o)return;
  const id=o.dataset.object;selectedId=id;const target=placements.find(x=>x.id===id);if(!target)return;
  drag={id:id,pointerId:e.pointerId,moved:false,lastX:e.clientX,lastY:e.clientY};
  try{o.setPointerCapture(e.pointerId)}catch(_){}
  e.preventDefault();
 }
 function onPointerMove(e){
  if(!drag||drag.pointerId!==e.pointerId)return;
  const dx=Math.abs(e.clientX-drag.lastX),dy=Math.abs(e.clientY-drag.lastY);if(dx+dy<2)return;
  drag.moved=true;drag.lastX=e.clientX;drag.lastY=e.clientY;
  const p=point(e),o=placements.find(x=>x.id===drag.id);if(!o)return;
  o.x=p.x;o.y=p.y;
  const node=objectsEl.querySelector('[data-object="'+drag.id+'"]');if(node){node.style.left=o.x+"%";node.style.top=o.y+"%"}
 }
 function onPointerUp(e){
  if(!drag||drag.pointerId!==e.pointerId)return;
  if(drag.moved){persist();renderObjects();renderSlots()}
  drag=null;
 }
 root.addEventListener("click",onClick);
 root.addEventListener("pointerdown",onPointerDown);
 root.addEventListener("pointermove",onPointerMove);
 root.addEventListener("pointerup",onPointerUp);
 root.addEventListener("pointercancel",onPointerUp);
 renderAll();
 const fitCanvas=()=>{
  const w=el.clientWidth||el.parentElement?.clientWidth||window.innerWidth;
  const h=el.clientHeight||el.parentElement?.clientHeight||window.innerHeight;
  const portrait=window.matchMedia&&window.matchMedia("(orientation:portrait) and (max-width:700px)").matches;
  if(portrait){canvas.style.position="absolute";canvas.style.left="50%";canvas.style.top="50%";canvas.style.width=h+"px";canvas.style.height=w+"px";canvas.style.maxWidth="none";canvas.style.maxHeight="none";canvas.style.aspectRatio="auto";canvas.style.transform="translate(-50%,-50%) rotate(90deg)"}
  else{const ratio=16/9,fw=Math.min(w,h*ratio),fh=fw/ratio;canvas.style.position="relative";canvas.style.left="auto";canvas.style.top="auto";canvas.style.width=fw+"px";canvas.style.height=fh+"px";canvas.style.maxWidth="";canvas.style.maxHeight="";canvas.style.aspectRatio="";canvas.style.transform="none"}
 };
 fitCanvas();window.addEventListener("resize",fitCanvas);
 return {pause(){},resume(){fitCanvas()},destroy(){window.removeEventListener("resize",fitCanvas);root.removeEventListener("click",onClick);root.removeEventListener("pointerdown",onPointerDown);root.removeEventListener("pointermove",onPointerMove);root.removeEventListener("pointerup",onPointerUp);root.removeEventListener("pointercancel",onPointerUp);clearTimeout(toastTimer);}};
}
window.ChoiGames=window.ChoiGames||{};
window.ChoiGames.decorate={mount};
})();
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = process.cwd();
const html = readFileSync(join(root, 'public/playgames/seastars/index.html'), 'utf8');
const sw = readFileSync(join(root, 'public/sw.js'), 'utf8');
const memory = readFileSync(join(root, 'public/games/memory.js'), 'utf8');
const racer = readFileSync(join(root, 'public/games/racer.js'), 'utf8');
const decorate = readFileSync(join(root, 'public/games/decorate.js'), 'utf8');
const dressup = readFileSync(join(root, 'public/games/dressup.js'), 'utf8');
const items = readFileSync(join(root, 'public/assets/decorate-items.svg'), 'utf8');
const worlds = readFileSync(join(root, 'public/assets/decorate-worlds.svg'), 'utf8');
const chef = readFileSync(join(root, 'public/games/chef.js'), 'utf8');

const study = readFileSync(join(root, 'public/study.js'), 'utf8');
const studyCss = readFileSync(join(root, 'public/study.css'), 'utf8');
const bank = readFileSync(join(root, 'public/study-bank.js'), 'utf8');
const worker = readFileSync(join(root, 'src/worker.js'), 'utf8');
const indexHtml = readFileSync(join(root, 'public/index.html'), 'utf8');
const mainScriptOpen = indexHtml.lastIndexOf('<script>');
const mainScriptClose = indexHtml.indexOf('</script>', mainScriptOpen);
assert.ok(mainScriptOpen >= 0 && mainScriptClose > mainScriptOpen, 'Main game hall script must exist');
const mainInlineSource = indexHtml.slice(mainScriptOpen + '<script>'.length, mainScriptClose);
const indexTempDir = mkdtempSync(join(tmpdir(), 'game-hall-syntax-'));
try {
  const indexFile = join(indexTempDir, 'game-hall.mjs');
  writeFileSync(indexFile, mainInlineSource, 'utf8');
  const syntax = spawnSync(process.execPath, ['--check', indexFile], { encoding: 'utf8' });
  if (syntax.status !== 0) {
    process.stderr.write(syntax.stdout || '');
    process.stderr.write(syntax.stderr || '');
    throw new Error('Main game hall script syntax check failed');
  }
} finally {
  rmSync(indexTempDir, { recursive: true, force: true });
}
const touchChecks = [
  ['Fast consecutive taps on game controls are not cancelled by double-tap zoom protection', indexHtml.includes("interactive=target?.closest('button,a,input,textarea,select") && indexHtml.includes('[role="button"],[data-a],[data-card]') && indexHtml.includes('if(now-lastTouchEnd<320&&!interactive)e.preventDefault()')],
];
for (const [name, passed] of touchChecks) { assert.ok(passed,name); process.stdout.write('PASS  '+name+'\\n'); }

const timeGuardChecks = [
  ['Game timer counts active play time and triggers one 15-minute parent warning', indexHtml.includes('activePlayMs>=15*60*1000') && indexHtml.includes('function showPlayTimeWarning()') && indexHtml.includes('게임 시간이 15분을 넘었어요.') && indexHtml.includes('부모님께 허락을 받으세요.') && indexHtml.includes("게임 시간이 15분을 넘었어요.\\n부모님께 허락을 받으세요.") && indexHtml.includes('timeWarningShown=true') && indexHtml.includes('window.setInterval(flushTime,250)') && !indexHtml.includes('activePlayMs=0;timeWarningShown=false') && indexHtml.includes("sessionStorage.getItem('choi-arcade-play-ms')") && indexHtml.includes("sessionStorage.setItem('choi-arcade-play-ms',String(activePlayMs))")],
  ['15-minute warning has a high-contrast alert style and an acknowledgment button', indexHtml.includes('.modal.time-warning') && indexHtml.includes('@keyframes timeFlash') && indexHtml.includes("{label:'확인',primary:true}")],
];
for (const [name, passed] of timeGuardChecks) { assert.ok(passed,name); process.stdout.write('PASS  '+name+'\\n'); }

const accessChecks = [
  ['Only admins and members assigned Inwoo or AIN mode pass game access', indexHtml.includes("if(p.admin)return !Adm.need(Store.cur)") && indexHtml.includes("return ['inwoo','ain'].includes(p.study?.mode)")],
  ['Game hub, play view, versus and multiplayer lobby are guarded', indexHtml.includes("['hub','play','vsv','lobby'].includes(v)&&!gameAccessAllowed()")],
  ['Game button is disabled for members without an assigned mode', indexHtml.includes("playable?'':'disabled title=") && indexHtml.includes('관리자에게 모드 설정을 요청해 주세요.')],
  ['Single-player game start checks membership before charging points', indexHtml.includes("if(!gameAccessAllowed()){try{vs&&vs.close&&vs.close()}catch(e){}denyGameAccess();return}")],
  ['Versus and multiplayer sockets and start handlers check membership', indexHtml.includes("if(!gameAccessAllowed()){this.cancel();denyGameAccess();return}") && indexHtml.includes("if(!gameAccessAllowed()){this.disconnect();denyGameAccess();return}")],
  ['Direct SeaStars URL rejects members without an assigned mode', html.includes("if(!adminAllowed&&!['inwoo','ain'].includes(study.mode))throw new Error") && html.includes('auth[profileId]===profile.apin')],
  ['Direct SeaStars page is hidden until server-backed member access is verified', html.includes('const verifyMemberAccess=async()=>') && html.includes("document.body.style.visibility='hidden'") && html.includes('verifyMemberAccess().then(allowed=>')],
];
for (const [name, passed] of accessChecks) {
  assert.ok(passed, name);
  process.stdout.write('PASS  ' + name + ' \\n');
}

const bankTempDir = mkdtempSync(join(tmpdir(), 'study-bank-syntax-'));
try {
  const bankFile = join(bankTempDir, 'study-bank.mjs');
  writeFileSync(bankFile, bank, 'utf8');
  const syntax = spawnSync(process.execPath, ['--check', bankFile], { encoding: 'utf8' });
  if (syntax.status !== 0) {
    process.stderr.write(syntax.stdout || '');
    process.stderr.write(syntax.stderr || '');
    throw new Error('Study bank syntax check failed');
  }
} finally {
  rmSync(bankTempDir, { recursive: true, force: true });
}
const studyTempDir = mkdtempSync(join(tmpdir(), 'study-syntax-'));
try {
  const studyFile = join(studyTempDir, 'study.mjs');
  writeFileSync(studyFile, study, 'utf8');
  const syntax = spawnSync(process.execPath, ['--check', studyFile], { encoding: 'utf8' });
  if (syntax.status !== 0) {
    process.stderr.write(syntax.stdout || '');
    process.stderr.write(syntax.stderr || '');
    throw new Error('Study module syntax check failed');
  }
} finally {
  rmSync(studyTempDir, { recursive: true, force: true });
}
const studyChecks = [
  ['Linked members spend from the shared WooAh point ledger and are sent to the WooAh study room', indexHtml.includes("Cloud.req('POST','/points/spend'") && indexHtml.includes("const WOOAH='https://wooahmj.min-d85.workers.dev'")],
  ['V210: linked members are given or charged points only in the WooAh teacher room', !indexHtml.includes("Cloud.req('POST','/points/adjust'") && indexHtml.includes("WOOAH+'/teacher?tab=points'") && worker.includes('"use_teacher", 403')],
  ['V210: games spend one round when a new round starts', indexHtml.includes('round(why){') && ['mole','bomb','fly','aping','racer','chef','memory','tetris','baseball','rhythm','spot'].every(g => readFileSync(join(root, 'public/games/' + g + '.js'), 'utf8').includes('api.round && !api.round('))],
  ['V210: decorate asks every free_min minutes', indexHtml.includes('function askDec()') && indexHtml.includes('Pts.srv.rules.free_min') && worker.includes('free_min: r.free_min ?? 10')],
  ['Study button opens the new wooahmj study site (admin goes to its home)', indexHtml.includes("location.assign(WOOAH+(Store.me()?.admin?'/':'/study'))") && indexHtml.includes('id="admin-study"')],
  ['Admin report hub separates Inwoo and AIN reports by mode', study.includes("['inwoo', 'ain'].map(modeKey") && study.includes('modeSections') && study.includes('x.modeKey === modeKey')],
  ['Per-member report details open from the independent mode report page', study.includes("if (t.dataset.k) { V.rk = t.dataset.k; V.s = 'report'; draw(); return; }")],
  ['Report shortcuts have been moved out of the home and admin member rows', !indexHtml.includes('id="hRep"') && !indexHtml.includes('data-t="rep"')],
  ['AIN mode uses ten questions while Inwoo remains at fifteen', study.includes("const questionCount = (aud = audOf()) => aud && aud.key === 'a' ? 10 : NQ")],
  ['Workbook completion awards exactly one point regardless of repeat mistakes', study.includes("pts = 1; line = '한 권을 끝까지 풀어 1포인트를 받았어요!'") && !study.includes("pts = c.rep.length ? 1 : 2")],
  ['Workbook builder uses the current mode question count', study.includes("count = questionCount();") && study.includes("return shuf(out).slice(0, count)")],
  ['Challenge and review counts follow the current mode', study.includes("count = questionCount(a)") && study.includes("slice(0, questionCount())")],
  ['AIN review unlock threshold is ten questions', study.includes("${count}개 이상 풀면 열려요 (${nrev}/${count})") && study.includes("${questionCount()}개 이상 풀면 복습왕")],
  ['Question score, stars, and level thresholds scale to the question count', study.includes("scoreStars(d.s, dTotal)") && study.includes("Math.ceil(c.qs.length * 13 / 15)") && study.includes("Math.floor(c.qs.length * 7 / 15)")],
  ['Completed book records retain their original question total', study.includes("total: c.qs.length, p: pts") && study.includes("d.total || NQ")],
  ['Existing unfinished AIN sheets are trimmed to ten questions on resume', study.includes("c.qs = c.qs.slice(0, count)") && study.includes("if (+k >= count) delete c.a[k]")],
  ['AIN challenge label reflects ten questions without the Inwoo extra five', study.includes("a.key === 'a' ? '새로운 유형 10개'")],
  ['Challenge perfect score reward is capped at two points', study.includes('pts = wrong ? 0 : 2') && study.includes('만점 시 +2P') && !study.includes('pts = wrong ? 0 : 4')],
  ['Review reward cannot exceed two or drop below zero', study.includes('Math.max(0, Math.min(2, 3 - wrong))') && study.includes('복습왕 보상 2포인트') && study.includes('최대 2P · 틀릴 때마다 −1P')],
  ['Inwoo English generator is lowered by one level', study.includes("const levelFor = (g, lv) => audOf()?.key === 'i' && g.subj === 'eng' ? Math.max(1, lv - 1) : lv;") && study.includes("B.make(g, level)") && study.includes("levelFor(g, base(g))")],
  ['Inwoo easiest alphabet questions are simplified', bank.includes("const t = lv === 1 ? 0 : lv === 2 ? R(0, 1) : lv === 3 ? R(1, 2) : R(2, 3)")],
  ['Inwoo easiest spelling questions show an extra letter', bank.includes("visible = lv === 1 ? 2 : 1")],
  ['Inwoo study home shows a disabled multiplication corner', study.includes("a.key === 'i' ?") && study.includes('disabled aria-disabled="true"') && study.includes('<b>구구단</b>') && study.includes('현재 비활성화')],
  ['Completed workbooks save questions, choices, answers and correctness', study.includes("review: c.qs.map((q, i) => ({ q: q.q, ans: String(q.ans), given: c.res?.[i]?.given ?? c.a?.[i] ?? '', ok: !!c.res?.[i]?.ok")],
  ['Completed workbooks open a read-only archive view', study.includes("s === 'archive' ? vArchive()") && study.includes("V.s = 'archive'; draw();") && study.includes('function vArchive()')],
  ['Legacy completed records without snapshots are identified honestly', study.includes('이전 문제의 원본은 보관되어 있지 않아요.')],
  ['AIN question cards show an individual read-aloud button', study.includes("const tts = audOf()?.key === 'a'") && study.includes('data-tts=') && study.includes('🔊 듣기')],
  ['Question text is bold while choices and TTS button keep existing font styles', studyCss.includes('#study .qq{font-weight:700;') && !studyCss.includes('#study .ch{font-weight:700') && studyCss.includes('#study .stts{font-family:Jua,"Black Han Sans",sans-serif;')],
  ['Study room uses ClearType-friendly Malgun Gothic while preserving the home font', studyCss.includes('#study{font-family:"맑은 고딕","Malgun Gothic",sans-serif}') && studyCss.includes('#home{font-family:Jua,"Black Han Sans",sans-serif}')],
  ['TTS control keeps its previous Jua display font', studyCss.includes('#study .stts{font-family:Jua,"Black Han Sans",sans-serif;')],

  ['Question reading speaks only the question text with browser speech fallback', study.includes("const text = String(q.q || '').replace(/\\s+/g, ' ').trim();") && !study.includes("const parts = ['문제 '") && !study.includes("parts.push('보기.')") && study.includes('speakWithBrowser') && study.includes("utterance.lang = 'ko-KR'")],
  ['Generated Azure audio is cached locally to avoid repeated free-quota use', study.includes('choi-arcade-tts-v1') && study.includes('getTtsCache(cacheKey)') && study.includes('putTtsCache(cacheKey, blob)')],
  ['Question playback is cancelled on screen changes and another button action', study.includes('stopTts();') && study.includes("if (t.dataset.tts != null)")],


];
for (const [name, passed] of studyChecks) {
  assert.ok(passed, name);
  process.stdout.write('PASS  ' + name + '\\n');
}
process.stdout.write('Study source checks: ' + studyChecks.length + ' passed.\\n');


const workerTempDir = mkdtempSync(join(tmpdir(), 'worker-syntax-'));
try {
  const workerFile = join(workerTempDir, 'worker.mjs');
  writeFileSync(workerFile, worker, 'utf8');
  const syntax = spawnSync(process.execPath, ['--check', workerFile], { encoding: 'utf8' });
  if (syntax.status !== 0) {
    process.stderr.write(syntax.stdout || '');
    process.stderr.write(syntax.stderr || '');
    throw new Error('Worker module syntax check failed');
  }
} finally {
  rmSync(workerTempDir, { recursive: true, force: true });
}
const ttsChecks = [
  ['TTS endpoint is authenticated and checks that the member is in AIN mode', worker.includes('url.pathname === "/api/tts"') && worker.includes('const me = await auth(req, env)') && worker.includes('profile?.study?.mode !== "ain"')],
  ['Azure credentials are read only from Worker environment secrets', worker.includes('env.AZURE_SPEECH_KEY') && worker.includes('env.AZURE_SPEECH_REGION') && worker.includes('ko-KR-SunHiNeural')],
  ['Azure Speech SSML escapes text and returns MP3 audio', worker.includes('xmlEscape(text)') && worker.includes('audio/mpeg') && worker.includes('audio-24khz-48kbitrate-mono-mp3')],
];
for (const [name, passed] of ttsChecks) {
  assert.ok(passed, name);
  process.stdout.write('PASS  ' + name + '\\n');
}


const memoryTempDir = mkdtempSync(join(tmpdir(), 'memory-pop-syntax-'));
try {
  const memoryFile = join(memoryTempDir, 'memory.mjs');
  writeFileSync(memoryFile, memory, 'utf8');
  const syntax = spawnSync(process.execPath, ['--check', memoryFile], { encoding: 'utf8' });
  if (syntax.status !== 0) {
    process.stderr.write(syntax.stdout || '');
    process.stderr.write(syntax.stderr || '');
    throw new Error('Memory Pop module syntax check failed');
  }
} finally {
  rmSync(memoryTempDir, { recursive: true, force: true });
}
const memoryChecks = [
  ['Memory Pop is registered and loaded in the game hall', memory.includes('window.ChoiGames.memory = { mount: mount }') && indexHtml.includes('games/memory.js?v=20261212-r210') && indexHtml.includes("{id:'memory',name:'메모리팡'")],
  ['Memory Pop V2 offers asset difficulties 4x3, 4x4, 5x4 and 6x4', memory.includes("cols:4, rows:3") && memory.includes("cols:4, rows:4") && memory.includes("cols:5, rows:4") && memory.includes("cols:6, rows:4")],
  ['Memory Pop supports solo and alternating two-player turns', memory.includes('번갈아 뒤집기') && memory.includes('if (players === 2) turn = 1 - turn')],
  ['Memory Pop can pause and resume and has an optional timed challenge mode', memory.includes('function pauseGame()') && memory.includes('function resumeGame()') && memory.includes('elapsedMs') && memory.includes('startGame("challenge")')],
  ['Memory Pop saves completion score and progress to player records', memory.includes('api.result("memory", score') && memory.includes('bestMoves') && memory.includes('challengeBest') && indexHtml.includes("if(id==='memory'&&g.completed)return")],
  ['Memory Pop V2 uses the illustrated asset kit, 3D flip cards and a responsive board', ['bg','logo','boy','girl','btn_start','btn_stage','btn_challenge','btn_records','card_back'].every(n => memory.includes('IMG("' + n + '")') && existsSync(join(root, 'public/games/assets/memory/' + n + '.webp'))) && ['diff_easy','diff_normal','diff_hard','diff_challenge'].every(n => memory.includes('img:"' + n + '"') && existsSync(join(root, 'public/games/assets/memory/' + n + '.webp'))) && memory.includes('perspective:700px') && memory.includes('container-type:size') && memory.includes('function layoutBoard()')],
  ['Memory Pop stylesheet joins into real CSS lines', memory.includes('].join("\\n");')],
  ['Memory Pop is precached by the latest service worker', sw.includes('choi-arcade-v210') && sw.includes('games/memory.js?v=20261212-r210')],
];
for (const [name, passed] of memoryChecks) {
  assert.ok(passed, name);
  process.stdout.write('PASS  ' + name + '\\n');
}


for (const [name, source] of [['Chef', chef], ['Decorate', decorate], ['Racer', racer]]) {
  const dir = mkdtempSync(join(tmpdir(), name.toLowerCase() + '-syntax-'));
  try {
    const file = join(dir, name.toLowerCase() + '.mjs');
    writeFileSync(file, source, 'utf8');
    const syntax = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
    if (syntax.status !== 0) {
      process.stderr.write(syntax.stdout || '');
      process.stderr.write(syntax.stderr || '');
      throw new Error(name + ' module syntax check failed');
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
const newGameChecks = [
  ['Chef kitchen is registered and has three recipes and three customers', chef.includes('window.ChoiGames.chef={mount}') && chef.includes('꼬마 피자') && chef.includes('폭신 팬케이크') && chef.includes('알록달록 샌드위치') && chef.includes('startIndex+round') && chef.includes('aria-pressed=') && chef.includes('round>=3')],
  ['Chef kitchen requires ingredients, prep and cooking steps before serving', chef.includes('dish.items.every(x=>selected.includes(x))') && chef.includes('renderPrep()') && chef.includes('renderCook()') && chef.includes('renderServe()')],
  ['Chef kitchen saves score and completion stats', chef.includes('api.result("chef",bestScore') && chef.includes('completed:(old().completed||0)+1')],
  ['Chef kitchen visual pass uses dimensional ingredient tiles, customer panel and warm kitchen colors', chef.includes('ck-float') && chef.includes('0 15px 30px rgba(90,70,90,.13)') && chef.includes('linear-gradient(155deg,#fff 0%,#fff9f0') && chef.includes('ck-face{width:70px')],
  ['Decorating workshop supports room, garden and pet house with separate illustrated worlds', decorate.includes('내 방') && decorate.includes('비밀 정원') && decorate.includes('펫 하우스') && decorate.includes('decorate-worlds.svg#world-') && decorate.includes('window.ChoiGames.decorate={mount}')],
  ['Decorating workshop renders high-quality vector items and keeps old records compatible', decorate.includes('decorate-items.svg#') && decorate.includes('normalizeDesign') && decorate.includes('api.save("decorate"')],
  ['Decorating workshop supports remove and undo with mobile responsive stage', decorate.includes('data-a="clear"') && decorate.includes('data-a="undo"') && decorate.includes('orientation:portrait')],
  ['Reference editor has space selector, full scene, category tabs, item shelf and save controls', decorate.includes('dcg-rooms') && decorate.includes('dcg-scene') && decorate.includes('dcg-categories') && decorate.includes('dcg-carousel') && decorate.includes('data-a="save"') && decorate.includes('data-a="rooms"')],
  ['Reference header includes undo, clear and help controls', decorate.includes('data-a="help"') && decorate.includes('되돌리기') && decorate.includes('도움말')],
  ['Decorating workshop is rebuilt as a full-screen 16:9 canvas game', decorate.includes('dcg-canvas') && decorate.includes('dcg-scene') && decorate.includes('dcg-rooms')],
  ['Decorating game includes categorized item carousel and direct scene placement', decorate.includes('dcg-categories') && decorate.includes('dcg-carousel') && decorate.includes('data-a="slot"') && decorate.includes('function place(')],
  ['Decorations can be dragged, rotated and removed', decorate.includes('pointerdown',decorate.indexOf('function onPointerDown')) && decorate.includes('function onPointerMove') && decorate.includes('data-a="rotate"') && decorate.includes('data-a="remove"')],
  ['Decorating game saves designs and restores the gallery', decorate.includes('savedDesigns') && decorate.includes('function showGallery') && decorate.includes('api.result("decorate"')],
  ['Decorating game supports portrait landscape rotation for mobile devices', decorate.includes('orientation:portrait') && decorate.includes('rotate(90deg)')],
  ['Decorating game keeps the global arcade bar visible above the 16:9 game canvas', indexHtml.includes('html[data-game="decorate"] #play .pbar{display:flex!important}') && indexHtml.includes('.pbar .back') && decorate.includes('const fitCanvas=')],
  ['Decorating workshop uses the supplied full-screen reference image as the game skin with transparent real controls', decorate.includes('assets/decor-reference-ui.webp') && decorate.includes('dcg-reference') && decorate.includes('dcg-hotspots') && sw.includes('assets/decor-reference-ui.webp')],
  ['Reference skin keeps its 16:9 artwork undistorted inside wide desktop and mobile containers', decorate.includes('width:min(100%,177.7778dvh)') && decorate.includes('height:min(100%,56.25vw)') && decorate.includes('aspect-ratio:16/9')],
  ['Reference item shelf exposes the tenth item as a full selectable tile without covering it with the paging arrow', decorate.includes('.dcg-hot.item.i9{left:88.0%;width:7.45%}') && decorate.includes('.dcg-hot.arrow.right{right:.6%;width:3.5%}')],
  ['Decorating reference artwork preserves its intrinsic 16:9 ratio and is not stretched', decorate.includes('object-fit:contain') && decorate.includes('object-position:center center') && decorate.includes('image-rendering:auto')],
  ['Reference image category hit targets align with all seven visible tabs', decorate.includes('.dcg-hot.category.c0{left:22.2%}.dcg-hot.category.c1{left:32.0%}.dcg-hot.category.c2{left:41.4%}.dcg-hot.category.c3{left:50.8%}.dcg-hot.category.c4{left:60.2%}.dcg-hot.category.c5{left:69.4%}.dcg-hot.category.c6{left:78.8%}')],
  ['Reference image item hit targets align with all ten visible item cards', decorate.includes('.dcg-hot.item.i0{left:19.6%}.dcg-hot.item.i1{left:27.2%}.dcg-hot.item.i2{left:34.8%}.dcg-hot.item.i3{left:42.4%}.dcg-hot.item.i4{left:50.0%}.dcg-hot.item.i5{left:57.6%}.dcg-hot.item.i6{left:65.2%}.dcg-hot.item.i7{left:72.8%}.dcg-hot.item.i8{left:80.4%}.dcg-hot.item.i9{left:88.0%;width:7.45%}') && decorate.includes('renderHotspots();notify(selectedItem?')],
  ['Reference image skin CSS is reapplied on every mount instead of leaving the earlier SVG layout active', decorate.includes('REFERENCE_SKIN_CSS') && decorate.includes('st.textContent=CSS+"\\n"+REFERENCE_SKIN_CSS') && decorate.includes('aria-pressed="\'+(category===c[0])')],
  ['Decorating game adds settings and seven decoration categories with multi-page item shelf', decorate.includes('data-a="settings"') && decorate.includes('"special"') && decorate.includes('carouselPage') && decorate.includes('Math.ceil(list.length/10)')],
  ['Garden background has the tree, flower gazebo, fountain, lawn and stone path', worlds.includes('world-garden') && worlds.includes('gardenWater2') && worlds.includes('gardenPath2') && worlds.includes('gardenWater2')],
  ['Decorating workshop includes animated guide girl and pet companion with room-specific tips', decorate.includes('dcg-guide') && decorate.includes('guide-girl') && decorate.includes('decorate-items.svg#guide-cat') && items.includes('id="guide-girl"') && items.includes('id="guide-cat"')],
  ['Decorating workshop uses tap-to-place controls and autosaves designs', decorate.includes('data-a="slot"') && decorate.includes('data-a="item"') && decorate.includes('api.save("decorate"') && decorate.includes('api.result("decorate"')],
  ['Racer is a lightweight Canvas 2D game with touch and keyboard controls', racer.includes('getContext("2d"') && racer.includes('data-a="left"') && racer.includes('data-a="right"') && racer.includes('ArrowLeft') && !racer.includes('getContext("webgl")')],
  ['Racer has a finish distance, collectibles, obstacles, pause and resume', racer.includes('const TARGET=1500') && racer.includes('function laneX(l,y)') && racer.includes('x=laneX(ob.lane,ob.y)') && racer.includes('px=laneX(lane,py)') && racer.includes('ob.kind==="star"') && racer.includes('lives<=0||distance>=TARGET') && racer.includes('function pause()') && racer.includes('function resume()')],
  ['Racer offers selectable drivers, karts and three scenic courses with refreshed cartoon rendering', racer.includes('const COURSES=') && racer.includes('const KARTS=') && racer.includes('const DRIVERS=') && racer.includes('function drawKart(') && racer.includes('function background()') && racer.includes('pointerUp(e)')],
  ['Racer avoids newer Canvas roundRect dependency and falls back without ResizeObserver', !racer.includes('ctx.roundRect') && racer.includes('function roundedRect(') && racer.includes('typeof ResizeObserver') && racer.includes('window.addEventListener("resize",size)')],
  ['Decorating workshop opens the dress-up mode with layered outfit assets', decorate.includes('data-a="dressup"') && decorate.includes('window.ChoiDressup.open(el,api)') && dressup.includes('window.ChoiDressup={open') && dressup.includes('base_body') && indexHtml.includes('games/dressup.js?v=20261211-1') && sw.includes('games/dressup.js?v=20261211-1')],
  ['All three games are registered, loaded and precached', indexHtml.includes("{id:'chef'") && indexHtml.includes("{id:'decorate'") && indexHtml.includes("{id:'racer'") && indexHtml.includes('games/chef.js?v=20261212-r210') && indexHtml.includes('games/decorate.js?v=20261211-dress1') && indexHtml.includes('games/racer.js?v=20261212-r210') && sw.includes('games/chef.js?v=20261212-r210') && sw.includes('games/decorate.js?v=20261211-dress1') && sw.includes('games/racer.js?v=20261212-r210')],
];
for (const [name, passed] of newGameChecks) {
  assert.ok(passed, name);
  process.stdout.write('PASS  ' + name + '\\n');
}


const playTimeChecks = [
  ['15-minute warning tracks active play time and fires while a game remains open', indexHtml.includes('activePlayMs>=15*60*1000') && indexHtml.includes('playTimer=window.setInterval(flushTime,250)') && indexHtml.includes('function showPlayTimeWarning()')],
  ['15-minute warning displays the exact parental-permission message with high-alert styling', indexHtml.includes('게임 시간이 15분을 넘었어요.') && indexHtml.includes('부모님께 허락을 받으세요.') && indexHtml.includes('#modal.time-warning .dlg') && indexHtml.includes('time-warning-pulse')],
  ['15-minute warning is shown only once per tab session and dismissed cleanly', indexHtml.includes('timeWarningShown=true') && indexHtml.includes("sessionStorage.setItem('choi-arcade-play-ms'") && indexHtml.includes("classList.remove('time-warning')")],
];
for (const [name, passed] of playTimeChecks) {
  assert.ok(passed, name);
  process.stdout.write('PASS  ' + name + '\n');
}

const moduleTag = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .find((match) => /\btype=["']module["']/.test(match[1] || ''));
assert.ok(moduleTag, 'Seastars module script must exist');

const tempDir = mkdtempSync(join(tmpdir(), 'seastars-syntax-'));
try {
  const moduleFile = join(tempDir, 'seastars.mjs');
  writeFileSync(moduleFile, moduleTag[2], 'utf8');
  const syntax = spawnSync(process.execPath, ['--check', moduleFile], { encoding: 'utf8' });
  if (syntax.status !== 0) {
    process.stderr.write(syntax.stdout || '');
    process.stderr.write(syntax.stderr || '');
    throw new Error('Seastars module syntax check failed');
  }
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}

const arenaSvg = readFileSync(join(root, 'public/playgames/seastars/assets/art/seastars-arena-master.svg'), 'utf8');
assert.ok(arenaSvg.includes('<svg') && arenaSvg.includes('viewBox="0 0 1500 1100"'), 'Premium arena SVG viewBox must be valid');
assert.ok(arenaSvg.includes('id="medallion"') && arenaSvg.includes('id="cobble"') && arenaSvg.includes('id="star"'), 'Arena SVG must include medallion, cobblestones and star emblem');

const professionalHero = html.match(/function createProfessionalHero\([\s\S]*?\n}\nfunction hero\(/)?.[0] || '';
const heroAccessories = html.slice(html.indexOf('function buildHeroAccessories('), html.indexOf('function createGLBHero('));
const checks = [
  ['V155 game version', html.includes("const GAME_VERSION='V155';")],
  ['V155 point charging syncs the latest server profile before deduction', html.includes("fetch('/api/profiles',{headers:{authorization:'Bearer '+family.token}})") && html.includes("why:'씨스타즈 플레이'") && html.includes("pts:balance-1") && html.includes("!['inwoo','ain'].includes(study.mode)")],
  ['Rigged GLB heroes are not skipped on low-power devices', !html.includes("if(veryLowPower){proHeroLoadState='skipped';return false}") && html.includes("fetchGLTF('./assets/pro/seastars-hero-armed.glb?v=101')")],
  ['Worn arena material map excludes hero meshes', html.includes('function createWornArenaSurfaceMap()') && html.includes('function isHeroVisualMesh(object)') && html.includes('if(!object.isMesh||isHeroVisualMesh(object)||isThemeDrivenMesh(object))return')],
  ['Layered role-specific projectile visuals', html.includes('new THREE.TorusGeometry(r*(role===') && html.includes('const glint=new THREE.Mesh')],
  ['Rigged GLB characters restored with matte texture grading', html.includes('proHeroSources.scout=armed.scene') && html.includes("if(proHeroSources[role]&&proHeroClone)return createProfessionalHero(team,idx,me,role,cfg)") && html.includes('function applyHeroSurfaceStyle(root)') && html.includes('material.flatShading=false') && html.includes('material.roughness=Math.max(material.roughness??.58,.48)') && html.includes('material.color.setHSL(hsl.h,Math.min(1,hsl.s*1.06),hsl.l)')],
  ['V166 service worker cache includes memory and all three new games', sw.includes('choi-arcade-v210') && ['games/memory.js?v=20261212-r210','games/chef.js?v=20261212-r210','games/decorate.js?v=20261211-dress1','games/racer.js?v=20261212-r210'].every(path => sw.includes(path)) && sw.includes('study.js?v=20261210-adminreports2')],
  ['Moonlit Harbor menu entry', html.includes('data-map="harbor"')],
  ['Moonlit Harbor theme', /harbor:\{floor:/.test(html)],
  ['Moonlit Harbor collision layout', /mapLayoutColliders=\{[^;]*harbor:\[\]/.test(html)],
  ['A* obstacle navigation', html.includes('function findActorPath(') && html.includes('function getAINavigationTarget(')],
  ['Actor overlap recovery', html.includes('function resolveActorPosition(')],
  ['Run-and-shoot animation', html.includes("moveShoot:'CharacterArmature|Run_Shoot'")],
  ['Animation cross-fade starts next action', html.includes('next.play();previous.crossFadeTo(next,.14,false)')],
  ['Professional hero forward axis is not flipped', professionalHero.length > 0 && !/model\.rotation\.y\s*=\s*Math\.PI/.test(professionalHero)],
  ['Mobile joystick dead zone', html.includes('if(l<5){x=0;y=0}')],
  ['Dead player inputs reset', html.includes('fireHeld=false;releaseStick();Object.keys(keys).forEach')],
  ['Pastel limestone arena floor and master texture loader', /const ARENA_ART_URL='\.\/assets\/art\/seastars-arena-master\.svg\?v=\d+'/.test(html) && html.includes('floorTop.map=mapTextures[selectedMap]') && !html.includes('ARENA_ART_PARTS') && arenaSvg.includes('#edf1df') && arenaSvg.includes('#8fb9a8')],
  ['Master arena SVG precached', /seastars-arena-master\.svg\?v=\d+/.test(sw)],
  ['Split team / clock scoreboard', html.includes('class="team-score blue-score"') && html.includes('class="clock-pill"') && html.includes('class="team-score red-score"')],
  ['3D hero nameplates', html.split('addActorPresentation(g,role,team').length - 1 === 3],
  ['Reference coral arena floor palette', html.includes("floorCtx.fillStyle='#bd9290'") && html.includes("base:'#bd9290'")],
  ['Reference turquoise foliage palette', html.includes("0x087f79,0x27b7a5")],
  ['Reference vivid warm cartoon material pass', html.includes("hsl.s*1.08") && html.includes("material.roughness??.7,.72")],
  ['AI gem collection uses pickup-range approach', html.includes("a.aiTargetKind==='gem'?(a.aiNavigating?.48:.32)") && html.includes("a.aiTargetKind='gem';target=gem.mesh.position")],
  ['AI combat maintains spacing and strafes', html.includes("const idealRange=a.role==='tank'?3.7:5.1") && html.includes("const strafe=enemyDist<8?1.15*side:0")],
  ['AI attack activity increased', html.includes("Math.random()<dt*3.2")],
  ['Gem spawns are balanced across 12 arena sectors', html.includes('const GEM_SPAWN_GRID_COLS=4,GEM_SPAWN_GRID_ROWS=3') && html.includes('function findDistributedGemPosition()') && html.includes('gemSpawnRecent.length=0') && html.includes('dropX===null&&dropZ===null?findDistributedGemPosition()')],
  ['Pastel garden props and modeled foliage', html.includes('function buildPremiumArenaProps()') && html.includes('function addBushCluster(') && html.includes('mat(0x668f78,.9)')],
  ['Mobile combat control visual pass', html.includes('.blue-score{justify-self:start') && html.includes('.act.skill{width:68px')],
  ['Hero accessory white material declared locally', heroAccessories.includes('const whiteMat=new THREE.MeshStandardMaterial')],
  ['Fox tail has a curved 3D mesh', heroAccessories.includes('new THREE.CatmullRomCurve3') && heroAccessories.includes('new THREE.TubeGeometry(tailCurve')],
  ['Panda muzzle and cheek accents', heroAccessories.includes('pinkMat,[side*.34,1.29,.455]') && heroAccessories.includes('whiteMat,[0,1.29,.49]')],
  ['Rabbit ears have pink inner detail', heroAccessories.includes('pinkMat,[side*.22,2.18,.018]')],
  ['GLB accessories animate during combat', html.includes('a.proMixer.update(dt);animateAccessoryRig(a,dt,a.phase)')],
  ['Combat effects use additive glow', html.includes('blending:THREE.AdditiveBlending,toneMapped:false')],
  ['Role-specific special ability symbol', html.includes('skillBtn.dataset.role=selectedHero') && html.includes('#skill[data-role="scout"]')],
  ['Victory reward showcase', html.includes('result-reward-showcase') && html.includes('reward-chest') ],
  ['Spark has 3D goggles and blue lenses', html.includes('new THREE.TorusGeometry(.18,.045,10,32)') && html.includes('lensMat')],
  ['Bolt has a bevelled 3D shield', html.includes('new THREE.ExtrudeGeometry(shieldShape')],
  ['Gem spawner has a raised 3D star', html.includes('const medallionStar=new THREE.Mesh') ],
  ['3D sky dome is generated from map palettes', html.includes('function createSkyTexture(colors)') && html.includes('const skyDome=new THREE.Mesh')],
  ['Map selection swaps sky atmosphere', html.includes('skyDome.material.map=skyTextures[mapId]')],
  ['Adaptive render scale and capped shadows protect frame rate', html.includes('sun.shadow.mapSize.set(lowPowerDevice?512:1024,lowPowerDevice?512:1024)') && html.includes('renderer.shadowMap.enabled=!lowPowerDevice') && html.includes('adaptiveRenderScale') && html.includes('lowPowerDevice?.92:1.15')],
  ['Brighter ACES presentation exposure', html.includes('toneMappingExposure=1.18')],
  ['Unused emote feature fully removed', !/emote-dock|data-emote|showEmote|emoteAtlasImage|type==='emote'|seastars-emote-atlas/.test(html) && !sw.includes('seastars-emote-atlas')],
  ['Particle materials reused by color', html.includes('const particleMaterials=new Map()') && html.includes('particleMaterials.set(key,new THREE.MeshBasicMaterial')],
  ['Shared particle materials are not disposed per particle', !/if\(e\.type==='particle'\)e\.mesh\.material\.dispose\(\)/.test(html)],
  ['Ring geometry reused across combat effects', html.includes('ringEffectGeometry=new THREE.RingGeometry') && html.includes('new THREE.Mesh(ringEffectGeometry')],
  ['Impact textures cached by color', html.includes('impactTextureCache=new Map()') && html.includes('function getImpactTexture(color)')],
  ['Floating combat text cache is bounded', html.includes('const cached=floatTextTextureCache.size<64')],
  ['Only selected map props animate', html.includes('mapGroup:group') && html.includes('if(p.mapGroup&&!p.mapGroup.visible)continue')],
  ['Lobby showcase animation pauses during matches', html.includes('if(!game){animateLobbyShowcase(dt);animateLobbyStage(dt)}')],
  ['Hero glow has subtle pulse animation', html.includes('rig.glowMat.emissiveIntensity=.66+Math.sin')],
  ['WebGL context handle is reused', html.includes('const webglContext=renderer.getContext()') && html.includes('if(webglContext&&!webglContext.isContextLost())renderer.render(scene,camera)')],
  ['Hero accessory builder accepts skeleton rig', html.includes('function buildHeroAccessories(modelHolder,role,team,me,rigModel=null)')],
  ['Role accessories attach to animated head bone', html.includes("obj.isBone&&obj.name==='Head'") && html.includes('headBone.attach(headGroup)')],
  ['GLB hero creation passes rig to accessory builder', (html.match(/buildHeroAccessories\(modelHolder,role,team,me,model\)/g)||[]).length===2],
  ['Fox ears and goggles are head-mounted', html.includes('addHead(new THREE.ConeGeometry(.155,.46,8)') && html.includes('addHead(new THREE.TorusGeometry(.18,.045,10,32)')],
  ['Panda facial details are head-mounted', html.includes('addHead(new THREE.SphereGeometry(.095,12,10),trimMat') && html.includes('addHead(new THREE.SphereGeometry(.13,16,12),whiteMat')],
  ['Rabbit ears are head-mounted', html.includes('addHead(new THREE.CapsuleGeometry(.095,.58,6,12)') && html.includes('addHead(new THREE.CapsuleGeometry(.045,.43,5,10)')],
  ['Tower models gain metallic trim and rivets', html.includes('const footRing=new THREE.Mesh(new THREE.TorusGeometry(.64,.045') && html.includes('const capRing=new THREE.Mesh')],
  ['Crystal clusters gain layered rings and accent beads', html.includes('const halo=new THREE.Mesh(new THREE.TorusGeometry(.43*scale') && html.includes('bead=new THREE.Mesh(new THREE.SphereGeometry(.075*scale')],
  ['Map-specific 3D landmark builder exists', html.includes('function addArenaLandmark(group,x,z,kind)')],
  ['All four arena themes receive dedicated landmarks', ['coral','starlight','crystal','harbor'].every(kind=>html.includes("addArenaLandmark("+(kind==='coral'?'coral':kind==='starlight'?'star':kind)+",-.35,-10.25,'"+kind+"')"))],
  ['Eight edge landmarks are generated', (html.match(/addArenaLandmark\((?:coral|star|crystal|harbor),/g)||[]).length===8],
  ['Landmark animation is culled by active map', html.includes('mapPropMotion.push({mesh:satellite,mapGroup:group') && html.includes('mapPropMotion.push({mesh:beacon,mapGroup:group')],
  ['Landmarks do not alter collision layout', !html.slice(html.indexOf('function addArenaLandmark'),html.indexOf('addArenaLandmark(coral')).includes('mapLayoutColliders')],
  ['Landmark decorative lights are disabled on low-power devices', html.includes('if(!lowPowerDevice){const light=new THREE.PointLight(p.glow,.22,3.2)')],
  ['Role-specific 3D armor builder exists', html.includes('function buildHeroIdentityArmor(') && html.includes('new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true') ],
  ['Both rigged hero loaders use identity armor', (html.match(/identityRig=buildHeroIdentityArmor/g)||[]).length===2],
  ['Fox, panda and medic receive distinct chest silhouettes', html.includes("if(role==='scout'){") && html.includes("}else if(role==='tank'){") && html.includes("}else{") && html.includes('glowMat,[0,1.02,.62]')],
  ['Role-specific facial details attach to the animated head', html.includes('expressive, role-specific faces') && html.includes("obj.isBone&&obj.name==='Head'") && html.includes('headBone.attach(headGroup)')],
  ['Continuous 3D arena perimeter builder exists', html.includes('function addThemedArenaBorder(') && html.includes('beam(29.8,.25,.42')],
  ['All four themes receive modeled perimeter environments', [['coral','coral'],['star','starlight'],['crystal','crystal'],['harbor','harbor']].every(([group,id])=>html.includes("addThemedArenaBorder("+group+",'"+id+"')"))],
  ['Low-power devices use reduced scenic detail density', html.includes('const markerCount=lowPowerDevice?3:7') && html.includes('lowPowerDevice?2:4')],
  ['Hero identity crest has a subtle animation', html.includes('rig.identityRig?.crest') && html.includes('rig.identityRig.glowMat.emissiveIntensity')],
  ['Impact effects add a ground shock ring', html.includes('ground shock ring reinforces a hit') && html.includes('ringFx(pos,color,Math.max(1.05,size*1.3))')],
  ['V140 premium UI polish is present', html.includes('id="seastars-v140-polish"') && html.includes('backdrop-filter:blur(8px)')],
  ['V200 static arena props are batched into vertex-colored meshes', html.includes('function bakeStaticBatches(roots)') && html.includes("buildBatchedMesh(items,container,'vc')") && html.includes('const staticBatchStats=bakeStaticBatches(staticArenaRoots)')],
  ['V200 hero accessories merge per animated anchor without touching referenced parts', html.includes('function mergeActorStaticParts(actor)') && html.includes('mergeActorStaticParts(actor);') && html.includes('collectReferenced(actor)')],
  ['V200 lighting budget removes per-actor and arena point lights', !html.includes('new THREE.PointLight(color,.16,2.6)') && html.includes('fillLight.visible=false;topLight.visible=false')],
  ['Theme-driven floor and gem spawner keep their live materials', html.includes('function isThemeDrivenMesh(object)')],
  ['V200 battle camera is frontal, closer, clamped to the arena and widened on portrait screens', html.includes('const BATTLE_CAM={x:0,y:20,z:15,clampX:6.5,clampZ:4.5}') && html.includes('.62/camera.aspect') && html.includes('.PerspectiveCamera(48,innerWidth/innerHeight,.1,240)')],
  ['V200 toon shading and skinned hero outlines are applied', html.includes('new THREE.MeshToonMaterial(') && html.includes('function toonifyActor(actor)') && html.includes('line.bind(mesh.skeleton,mesh.bindMatrix)')],
  ['V200 arena is surrounded by an animated cartoon sea', html.includes('function animateSea(dt)') && html.includes('const SEA_COLORS=')],
  ['V200 KayKit nature props dress walls and bushes without changing colliders', html.includes("const NATURE_URL='assets/nature/seastars-nature.glb?v=200'") && html.includes('for(const c of mapLayoutColliders[id])') && html.includes('void loadNatureKit();') && existsSync(new URL('../public/playgames/seastars/assets/nature/seastars-nature.glb', import.meta.url))],
  ['V202 restart flag resets after each start so replay and lobby restarts work', html.includes('try{await startGame(selected)}finally{chargedThisStart=false}')],
  ['V203 gem grab: carried gems, drop on K.O., 15s countdown', html.includes('function dropCarriedGems(a)') && html.includes('const GEM_TARGET=10,GEM_COUNTDOWN=15') && html.includes('updateGemCountdown(dt)')],
  ['V203 ammo, super charge, regen and respawn display', html.includes('const AMMO={scout:') && html.includes('function addSuper(v)') && html.includes("a.maxHp*.13*dt") && html.includes('id="respawnCount"')],
  ['V203 drag-to-aim and tap auto-aim on the fire button', html.includes('function fireRelease()') && html.includes('function autoAimTarget()')],
  ['V203 skill effects and bot telegraph', html.includes('function startSlam(') && html.includes('function warnCircle(') && html.includes('function healFx(') && html.includes('function spawnGhost(')],
  ['ACES exposure is tuned for the upgraded character and arena materials', html.includes('toneMappingExposure=1.18')],
];
for (const [name, passed] of checks) {
  assert.ok(passed, name);
  process.stdout.write('PASS  ' + name + '\n');
}
process.stdout.write('Seastars source checks: ' + checks.length + ' passed; master arena SVG ' + arenaSvg.length + ' characters verified.\\n');

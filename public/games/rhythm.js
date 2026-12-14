/* 최씨네 게임장 · 리듬앤브루스 (클래식 명곡) */
(() => {
const CSS = `
.rb{position:absolute;inset:0;overflow:hidden;background:#1a1036;color:#fff;font-family:Jua,sans-serif;user-select:none;-webkit-user-select:none}
.rb canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}
.rb .hud{position:absolute;left:0;right:0;top:0;display:flex;gap:8px;align-items:center;padding:10px 12px;pointer-events:none}
.rb .pill{background:rgba(255,255,255,.12);border-radius:999px;padding:4px 14px;font-size:18px;white-space:nowrap;font-variant-numeric:tabular-nums}
.rb .sp{flex:1}
.rb .pbtn{pointer-events:auto;border:0;border-radius:12px;background:rgba(255,255,255,.16);color:#fff;width:44px;height:40px;display:grid;place-items:center;cursor:pointer}
.rb .pbtn svg{width:20px;height:20px}
.rb .menu{position:absolute;inset:0;display:grid;place-items:center;padding:16px;overflow-y:auto;background:radial-gradient(120% 80% at 50% 0%,#4a2a8a,#1a1036 70%)}
.rb .menu[hidden]{display:none}
.rb .box{width:100%;max-width:520px}
.rb h3{margin:0 0 4px;font-weight:400;font-size:clamp(30px,8vw,44px);line-height:1.05;text-align:center}
.rb .lead{margin:0 0 16px;text-align:center;color:#d8c8ff;font-size:16px}
.rb .songs{display:grid;gap:12px}
.rb .song{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:14px;border:0;border-radius:20px;padding:14px 16px;background:#fff;color:#2a1c10;text-align:left;cursor:pointer;font:inherit;box-shadow:0 5px 0 rgba(0,0,0,.3)}
.rb .song:active{transform:translateY(3px);box-shadow:0 2px 0 rgba(0,0,0,.3)}
.rb .song .dot{width:52px;height:52px;border-radius:16px;display:grid;place-items:center;color:#fff;font-size:15px}
.rb .song b{display:block;font-weight:400;font-size:22px;line-height:1.1}
.rb .song small{display:block;color:#7a6a8a;font-size:14px}
.rb .song .best{text-align:right;font-size:14px;color:#7a6a8a;white-space:nowrap}
.rb .song .best b{font-size:18px;color:#2a1c10}
.rb .card{background:#fff;color:#2a1c10;border-radius:24px;padding:20px;text-align:center}
.rb .card h3{font-size:clamp(28px,7vw,38px)}
.rb .stars{display:flex;justify-content:center;gap:6px;margin:6px 0}
.rb .stars svg{width:50px;height:50px}
.rb table{width:100%;border-collapse:collapse;margin:10px 0 16px;font-size:17px}
.rb td{padding:5px 8px;border-bottom:2px dashed #eee}
.rb td:last-child{text-align:right;font-variant-numeric:tabular-nums}
.rb .acts{display:grid;gap:10px}
.rb .go{border:0;border-radius:16px;min-height:54px;font:inherit;font-size:21px;background:#FF4F9A;color:#fff;box-shadow:0 5px 0 #C21F69;cursor:pointer}
.rb .ghost{border:0;border-radius:16px;min-height:48px;font:inherit;font-size:18px;background:#EEF1FF;color:#1d2a7a;box-shadow:0 4px 0 #c3cbf2;cursor:pointer}
.rb .help{margin:14px 0 0;color:#d8c8ff;font-size:14px;text-align:center}
`;
const LANES = ['#ff6fa5', '#ffd23f', '#4cd4a0', '#5bb3ff'];
const JUDGE = [
  { t: '훌륭해요!', w: .045, pts: 300, c: '#ffd447' },
  { t: '좋아요!', w: .085, pts: 200, c: '#4cd4a0' },
  { t: '그저그래요!', w: .125, pts: 100, c: '#5bb3ff' },
  { t: '힘내요!', w: .17, pts: 50, c: '#ff9f43' }
];
const BAD = { t: '나빠요!', pts: 0, c: '#ff5a5a' };
/* 저작권이 끝난 클래식 명곡의 가장 유명한 부분을 직접 편곡해 소리를 만들어 연주해요.
   mel: 음이름+옥타브[:박자] (r은 쉼표, |는 읽기 편하라고 넣은 마디 줄)
   chords: 화음[:박자] (-는 반주 쉼) */
const SONGS = [
  { id: 'joy', name: '환희의 송가', by: '베토벤', lv: '쉬움', col: '#4cd4a0', bpm: 108, bar: 4, fall: 1.9, wf: 1.3, acc: 'block',
    mel: (() => { const A = 'E5 E5 F5 G5 | G5 F5 E5 D5 | C5 C5 D5 E5 |', A1 = A + ' E5:1.5 D5:.5 D5:2 |', A2 = A + ' D5:1.5 C5:.5 C5:2 |',
      B = 'D5 D5 E5 C5 | D5 E5:.5 F5:.5 E5 C5 | D5 E5:.5 F5:.5 E5 D5 | C5 D5 G4:2 |'; return [A1, A2, B, A2, B, A2].join(' '); })(),
    chords: (() => { const A1 = 'C:4 G:4 C:4 G:4', A2 = 'C:4 G:4 C:4 G:2 C:2', B = 'G:4 G:2 C:2 G:2 C:2 C:2 G:2'; return [A1, A2, B, A2, B, A2].join(' '); })() },
  { id: 'canon', name: '캐논', by: '파헬벨', lv: '보통', col: '#5bb3ff', bpm: 100, bar: 4, fall: 1.7, wf: 1.2, acc: 'arp',
    mel: 'F#5:2 E5:2 D5:2 C#5:2 | B4:2 A4:2 B4:2 C#5:2 | D5:2 C#5:2 B4:2 A4:2 | G4:2 F#4:2 G4:2 E4:2 | D4 F#4 A4 G4 | F#4 D4 F#4 E4 | D4 B3 D4 A4 | G4 B4 A4 G4 | D5 F#5 A5 G5 | F#5 D5 F#5 E5 | D5 B4 D5 A5 | G5 B5 A5 G5 | F#5:.5 D5:.5 E5:.5 F#5:.5 G5:.5 A5:.5 B5:.5 A5:.5 | G5:.5 B5:.5 A5:.5 G5:.5 F#5:.5 E5:.5 D5:.5 C#5:.5 | B4:.5 D5:.5 C#5:.5 B4:.5 A4:.5 G4:.5 F#4:.5 E4:.5 | G4:.5 F#4:.5 E4:.5 G4:.5 F#4:.5 E4:.5 D4:.5 C#4:.5 | D4:4',
    chords: 'D:2 A:2 Bm:2 F#m:2 G:2 D:2 G:2 A:2 D:2 A:2 Bm:2 F#m:2 G:2 D:2 G:2 A:2 D:2 A:2 Bm:2 F#m:2 G:2 D:2 G:2 A:2 D:2 A:2 Bm:2 F#m:2 G:2 D:2 G:2 A:2 D:2 A:2 Bm:2 F#m:2 G:2 D:2 G:2 A:2 D:4' },
  { id: 'elise', name: '엘리제를 위하여', by: '베토벤', lv: '보통', col: '#ffb020', bpm: 138, bar: 3, fall: 1.6, wf: 1.12, acc: 'elise', pick: 1,
    mel: (() => { const H = 'E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 | A4 r:.5 C4:.5 E4:.5 A4:.5 | B4 r:.5 E4:.5 G#4:.5 B4:.5 |',
      A1 = H + ' C5 r:.5 E4:.5 E5:.5 D#5:.5 | ' + H + ' A4 r E5:.5 D#5:.5 |', A2 = H + ' C5 r:.5 E4:.5 E5:.5 D#5:.5 | ' + H + ' A4 r:.5 B4:.5 C5:.5 D5:.5 |',
      B = 'E5:1.5 G4:.5 F5:.5 E5:.5 | D5:1.5 F4:.5 E5:.5 D5:.5 | C5:1.5 E4:.5 D5:.5 C5:.5 | B4 r:.5 E4:.5 E5:.5 r:.5 | r:.5 E5:.5 E6:.5 r:.5 r:.5 D#5:.5 | E5:.5 r:.5 r:.5 D#5:.5 E5:.5 D#5:.5 |',
      END = H + ' C5 r:.5 E4:.5 E5:.5 D#5:.5 | ' + H + ' A4:3'; return 'E5:.5 D#5:.5 | ' + A1 + ' ' + A2 + ' ' + B + ' ' + END; })(),
    chords: (() => { const A = '-:3 Am:3 E:3 Am:3 -:3 Am:3 E:3 Am:3'; return ['-:1', A, A, 'C:3 G:3 Am:3 E:3 -:3 -:3', A].join(' '); })() },
  { id: 'king', name: '산속 마왕의 궁전에서', by: '그리그', lv: '어려움', col: '#ff4f7a', bpm: 108, bar: 4, fall: 1.35, wf: 1, acc: 'king', speedUp: 12,
    mel: (() => { const P = o => `B${o}:.5 C#${o + 1}:.5 D${o + 1}:.5 E${o + 1}:.5 F#${o + 1}:.5 D${o + 1}:.5 F#${o + 1} | F${o + 1}:.5 C#${o + 1}:.5 F${o + 1} E${o + 1}:.5 C${o + 1}:.5 E${o + 1} | B${o}:.5 C#${o + 1}:.5 D${o + 1}:.5 E${o + 1}:.5 F#${o + 1}:.5 D${o + 1}:.5 F#${o + 1}:.5 B${o + 1}:.5 | A${o + 1}:.5 F#${o + 1}:.5 D${o + 1}:.5 F#${o + 1}:.5 A${o + 1}:2 |`;
      return [P(3), P(3), P(3), P(4), P(4), P(4), 'B4 r B4 r | B3:2 B4:2'].join(' '); })(),
    chords: 'Bm:96 Bm:4 Bm:4' }
];
const BUILTIN = SONGS.slice(); // 1:1·협동 대전은 모두 같은 곡이 나오도록 내장 4곡만 써요
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = n => { const m = /^([A-G])(#|b)?(-?\d)$/.exec(n); return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
const toks = str => str.split(/\s+/).filter(x => x && x !== '|').map(x => { const [n, d] = x.split(':'); return { n, d: d ? +d : 1 }; });
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const COUNT = 4; // 시작 전 하나 둘 셋 시작!
function chordNotes(name) {
  const m = /^([A-G])(#|b)?(m)?$/.exec(name); if (!m) return null;
  const r = NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return { root: r, tones: m[3] ? [0, 3, 7] : [0, 4, 7] };
}
/* 곡 한 개를 박자 시간표, 음표(누를 것), 반주로 바꿔요 */
function compile(song) {
  const bpmAt = beat => song.bpm + (song.speedUp ? Math.min(5, Math.floor(Math.max(0, beat - COUNT) / 16)) * song.speedUp : 0);
  const times = [0]; // 각 박이 시작하는 시각(초)
  const tAt = beat => { while (times.length <= Math.ceil(beat) + 1) { const i = times.length - 1; times.push(times[i] + 60 / bpmAt(i)); } const i = Math.floor(beat); return times[i] + (times[i + 1] - times[i]) * (beat - i); };
  const notes = []; let b = COUNT - (song.pick || 0);
  toks(song.mel).forEach(({ n, d }) => { if (n !== 'r') notes.push({ beat: b, pitch: midi(n), d }); b += d; });
  const endBeat = b;
  // 줄 정하기: 주변 음들 사이에서 높낮이 순서대로 왼쪽→오른쪽
  notes.forEach((n, i) => {
    const w = notes.slice(Math.max(0, i - 6), i + 7).map(x => x.pitch), lo = Math.min(...w), hi = Math.max(...w);
    n.lane = hi === lo ? 1 : Math.min(3, Math.floor((n.pitch - lo) / (hi - lo + 1) * 4));
    const p = notes[i - 1];
    if (p && p.lane === n.lane && p.pitch !== n.pitch && tAt(n.beat) - tAt(p.beat) < .3) n.lane = Math.max(0, Math.min(3, n.lane + (n.pitch > p.pitch ? 1 : -1)));
    if (p && p.lane === n.lane && p.pitch !== n.pitch) n.lane = n.lane === 3 ? 2 : n.lane === 0 ? 1 : n.lane + (n.pitch > p.pitch ? 1 : -1);
  });
  notes.forEach(n => { n.ts = tAt(n.beat); n.dur = tAt(n.beat + n.d) - n.ts; });
  const chords = []; b = 0;
  toks(song.chords).forEach(({ n, d }) => { chords.push({ beat: b + COUNT, c: chordNotes(n), d }); b += d; });
  return { notes, chords, tAt, endBeat, len: tAt(endBeat) };
}
const starSvg = on => `<svg viewBox="0 0 40 40" aria-hidden="true"><polygon points="20,3 25,15 38,15 27.5,23 31.5,36 20,28 8.5,36 12.5,23 2,15 15,15" fill="${on ? '#ffd23f' : 'none'}" stroke="${on ? '#f59e0b' : '#c9c3d8'}" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
const SONG_DATA = {};
const songData = s => SONG_DATA[s.id] || (SONG_DATA[s.id] = compile(s));
let assetAudio = {}, keyAudio = {}, assetLoadPromise = null, assetLoadError = null;
const composerKo = {
  'Ludwig van Beethoven':'베토벤','Johann Pachelbel':'파헬벨',
  'Wolfgang Amadeus Mozart':'모차르트','Antonio Vivaldi':'비발디',
  'George Frideric Handel':'헨델','Gioachino Rossini':'로시니',
  'Pyotr Ilyich Tchaikovsky':'차이콥스키'
};
const LEAD_KO = { piano: '피아노', violin: '바이올린', brass: '금관', flute: '플루트', strings: '현악', choir: '합창' };
const levelForBpm = bpm => bpm < 105 ? '쉬움' : bpm < 130 ? '보통' : '어려움';
async function loadRhythmAssets(audioContext) {
  if (assetLoadPromise) return assetLoadPromise;
  assetLoadPromise = (async () => {
    const base = '/assets/rhythm/';
    const manifest = await fetch(base + 'manifest.json').then(r => { if (!r.ok) throw new Error('manifest'); return r.json(); });
    const loaded = await Promise.all(manifest.songs.map(async (meta, index) => {
      const chart = await fetch(base + meta.chart).then(r => { if (!r.ok) throw new Error('chart '+meta.id); return r.json(); });
      const audioBytes = await fetch(base + meta.audio).then(r => { if (!r.ok) throw new Error('audio '+meta.id); return r.arrayBuffer(); });
      const audioBuffer = await audioContext.decodeAudioData(audioBytes);
      assetAudio[meta.id] = audioBuffer;
      const orderedNotes = chart.notes.slice().sort((a, b) => a.t - b.t);
      const placeholderLaneCycle = orderedNotes.length > 16 && orderedNotes.every((n, i) => Number(n.lane) === i % 4);
      const pitches = orderedNotes.map(n => Number(n.note)).filter(Number.isFinite).sort((a, b) => a - b);
      const pitchCuts = pitches.length ? [0.25, 0.5, 0.75].map(q => pitches[Math.floor((pitches.length - 1) * q)]) : [64, 68, 72];
      const notes = orderedNotes.map(n => {
        const pitch = Number.isFinite(Number(n.note)) ? Number(n.note) : pitchCuts[1];
        const lane = placeholderLaneCycle ? (pitch >= pitchCuts[2] ? 3 : pitch >= pitchCuts[1] ? 2 : pitch >= pitchCuts[0] ? 1 : 0) : Math.max(0, Math.min(3, Number(n.lane) | 0));
        return { beat: n.t * meta.bpm / 60, pitch, lane, d: n.duration, ts: n.t, dur: n.duration };
      });
      const duration = audioBuffer.duration;
      const countIn = COUNT * 60 / meta.bpm;
      SONG_DATA[meta.id] = {
        notes, chords: [], endBeat: duration * meta.bpm / 60,
        len: countIn + duration,
        tAt: beat => beat * 60 / meta.bpm
      };
      return {
        id: meta.id, name: chart.title || meta.title, by: composerKo[meta.composer] || meta.composer,
        lv: levelForBpm(meta.bpm), col: ['#9b5cff','#5bb3ff','#ff70bd','#4cd4a0'][index % 4],
        bpm: meta.bpm, bar: 4, fall: 1.65, wf: 1, acc: 'asset',
        lead: meta.lead, leadKo: LEAD_KO[meta.lead] || meta.lead, style: meta.style, cover: meta.cover || ('covers/' + meta.id + '.jpg'), audio: meta.audio, asset: true
      };
    }));
    SONGS.splice(0, SONGS.length, ...loaded);
    // 레인 입력음도 곡의 주악기에 맞춰 실제 샘플을 사용합니다.
    const leads = [...new Set(manifest.songs.map(meta => meta.lead).filter(Boolean))];
    await Promise.all(leads.map(async lead => {
      try {
        keyAudio[lead] = await Promise.all([1, 2, 3, 4].map(async lane => {
          const response = await fetch(base + 'sfx/' + lead + '/key_' + lane + '.wav');
          if (!response.ok) throw new Error('key sample ' + lead + '/' + lane);
          return audioContext.decodeAudioData(await response.arrayBuffer());
        }));
      } catch (error) {
        console.warn('[Rhythm & Blues] key sample fallback:', lead, error);
      }
    }));
    return loaded.length;
  })().catch(err => { assetLoadError = err; console.error('[Rhythm & Blues] asset loading failed', err); throw err; });
  return assetLoadPromise;
}
function playKeySample(song, lane, audioContext, output) {
  const buffers = keyAudio[song.lead];
  if (!buffers || !buffers[lane] || !output || !audioContext) return;
  try {
    const source = audioContext.createBufferSource(), gain = audioContext.createGain();
    source.buffer = buffers[lane]; gain.gain.value = .72;
    source.connect(gain).connect(output); source.start();
  } catch (e) {}
}

function mount(el, api, vs) {
  if (!document.getElementById('rb-css')) { const s = document.createElement('style'); s.id = 'rb-css'; s.textContent = CSS; document.head.appendChild(s); }
  el.innerHTML = `<div class="rb"><canvas></canvas>
    <div class="hud" hidden><span class="pill" data-k="song"></span><span class="sp"></span><span class="pill" data-k="opp" hidden></span><span class="pill" data-k="score">0</span><button class="pbtn" data-a="pause" aria-label="잠깐 멈춤"><svg viewBox="0 0 24 24" fill="#fff"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg></button></div>
    <div class="menu" data-k="menu"><div class="box" data-k="box"></div></div></div>`;
  const root = el.firstElementChild, q = s => root.querySelector(s), K = k => q(`[data-k="${k}"]`);
  const cv = q('canvas'), ctx = cv.getContext('2d'), hudEl = q('.hud');
  const sfx = api.sfx;
  let W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1);
  const size = () => { const r = root.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; };
  const ro = new ResizeObserver(size); ro.observe(root); size();

  const ac = sfx.ctx();
  let master = null, noiseBuf = null;
  function audioInit() {
    if (!ac) return;
    if (master) { try { master.disconnect(); } catch (e) {} }
    master = ac.createGain(); master.gain.value = sfx.on ? .9 : 0; master.connect(ac.destination);
    if (!noiseBuf) { const n = ac.sampleRate; noiseBuf = ac.createBuffer(1, n, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
  }
  const env = (g, t, v, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(0.0001, t + d); };
  function osc(type, f, t, d, v, f2) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d * .6); env(g, t, v, d); o.connect(g).connect(master); o.start(t); o.stop(t + d + .05); }
  function noise(t, d, v, type, f) { const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; fl.type = type; fl.frequency.value = f; env(g, t, v, d); s.connect(fl).connect(g).connect(master); s.start(t, Math.random() * .5); s.stop(t + d + .05); }
  const kick = t => osc('sine', 150, t, .28, .9, 45);
  const snare = t => { noise(t, .16, .35, 'bandpass', 1900); osc('triangle', 190, t, .08, .2); };
  const hat = (t, v = .1) => noise(t, .05, v, 'highpass', 7000);
  function scheduleSong(song, t0, sd) {
    const at = beat => t0 + sd.tAt(beat);
    // 하나 둘 셋 시작!
    for (let k = 0; k < COUNT; k++) { hat(at(k), .18); osc('square', k === COUNT - 1 ? 1320 : 880, at(k), .07, .045); }
    // 반주
    sd.chords.forEach(ch => {
      if (!ch.c) return;
      const r = 36 + ch.c.root + (ch.c.root > 6 ? -12 : 0) + 12, tn = ch.c.tones;
      for (let k = 0; k < ch.d; k++) {
        const beat = ch.beat + k, t = at(beat), bt = at(beat + 1) - t;
        if (song.acc === 'block') { if (k % 4 === 0 || k === 0) osc('triangle', mtof(r - 12), t, bt * 1.8, .22); else tn.forEach(x => osc('sine', mtof(r + 12 + x), t, bt * .7, .045)); hat(t, .05); }
        if (song.acc === 'arp') { [0, 7, 12, 16].forEach((x, j) => osc('triangle', mtof(r - 12 + (j === 3 ? (tn[1] === 3 ? 15 : 16) : x)), t + j * bt / 4, bt * .6, j ? .07 : .16)); if (k % 2 === 0) hat(t, .04); }
        if (song.acc === 'elise') { if (k === 0) [0, 7, 12].forEach((x, j) => osc('triangle', mtof(r - 12 + x), t + j * bt / 2, bt * .9, .1)); }
        if (song.acc === 'king') { kick(t); if (k % 2 === 1) noise(t, .08, .08, 'highpass', 6000); }
      }
    });
    // 멜로디: 피아노처럼 톡 치고 사라지는 소리
    sd.notes.forEach(n => {
      const t = t0 + n.ts, d = Math.min(1.4, Math.max(.18, n.dur * 1.1));
      osc('triangle', mtof(n.pitch), t, d, .16); osc('sine', mtof(n.pitch + 12), t, d * .5, .035);
      if (song.acc === 'king') osc('triangle', mtof(n.pitch - 24), t, Math.min(.2, n.dur * .7), .18);
    });
    const tend = at(sd.endBeat); osc('triangle', mtof(45), tend, 1.4, .25);
  }

  /* ---------- 곡 고르기 ---------- */
  const data = () => api.data('rhythm');
  function menu() {
    state = 'menu'; hudEl.hidden = true;
    const songs = data().songs || {};
    K('box').innerHTML = `<h3>리듬앤브루스</h3><p class="lead">클래식 명곡 10곡 · 오케스트라 사운드<br>메인 악기 소리와 함께 리듬을 연주해요.</p>
      <div class="songs">${SONGS.map(s => { const r = songs[s.id]; return `<button class="song" data-s="${s.id}"><span class="dot" style="background:${s.col};${s.cover ? "background-image:url('/assets/rhythm/"+s.cover+"');background-size:cover;background-position:center" : ""}">${s.cover ? "" : s.lv}</span><span><b>${s.name}</b><small>${s.by} · ${s.lv}${s.bpm ? ' · ' + s.bpm + ' BPM' : ''}${s.leadKo ? ' · ' + s.leadKo : ''}</small></span><span class="best">${r ? `<b>${r.best.toLocaleString('ko-KR')}</b>${'★'.repeat(r.stars)}${'☆'.repeat(3 - r.stars)}` : '처음'}</span></button>`; }).join('')}</div>
      <p class="help">컴퓨터에서는 D F J K 키 또는 방향키로 연주할 수 있어요.</p>`;
    K('menu').hidden = false;
  }
  K('box').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.s) return start(SONGS.find(s => s.id === b.dataset.s));
    const a = b.dataset.a;
    if (a === 'retry') start(cur.song);
    else if (a === 'songs') { if (assetLoadPromise && !assetLoadError) menu(); else { assetLoadPromise = null; loadRhythmAssets(ac).then(menu).catch(() => {}); } }
    else if (a === 'quit') api.exit();
    else if (a === 'resume') resume();
    else if (a === 'stop') { stopAudio(); menu(); }
  });

  /* ---------- 연주 ---------- */
  let state = 'menu', cur = null, raf = 0;
  function start(song) {
    if (!ac) { api.modal('소리를 낼 수 없어요', '이 브라우저에서는 소리를 쓸 수 없어서 리듬 게임을 할 수 없어요.', [{ label: '알겠어요', primary: true }]); return; }
    if (song.asset && !assetAudio[song.id]) { api.modal('음원을 불러오는 중이에요', '잠시 후 다시 곡을 선택해 주세요.', [{ label: '확인', primary: true }]); return; }
    if (api.round && !api.round('곡')) return;
    if (ac.state === 'suspended') ac.resume();
    audioInit();
    const sd = songData(song);
    const notes = sd.notes.map(n => ({ ...n, hit: false, judged: false }));
    const t0 = ac.currentTime + .8, b = 60 / song.bpm;
    const countIn = song.asset ? COUNT * b : 0;
    notes.forEach(n => n.t = t0 + countIn + n.ts);
    if (song.asset) {
      const buffer = assetAudio[song.id];
      if (!buffer) { api.modal('음원을 불러오는 중이에요', '잠시 후 다시 곡을 선택해 주세요.', [{ label: '확인', primary: true }]); return; }
      const source = ac.createBufferSource(); source.buffer = buffer; source.connect(master); source.start(t0 + countIn);
      cur = { song, sd, notes, t0, b, end: t0 + countIn + buffer.duration + 1.4, audioSource: source, score: 0, combo: 0, maxCombo: 0, counts: [0, 0, 0, 0, 0], fx: [], judge: null, press: [0, 0, 0, 0] };
    } else {
      scheduleSong(song, t0, sd);
      cur = { song, sd, notes, t0, b, end: t0 + sd.len + 1.4, score: 0, combo: 0, maxCombo: 0, counts: [0, 0, 0, 0, 0], fx: [], judge: null, press: [0, 0, 0, 0] };
    }
    K('song').textContent = song.name; K('score').textContent = '0';
    K('menu').hidden = true; hudEl.hidden = false; state = 'play';
  }
  const lat = () => (ac && (ac.outputLatency || ac.baseLatency)) || 0;
  const now = () => ac.currentTime - lat();
  function stopAudio() { if (master) { try { master.disconnect(); } catch (e) {} master = null; } }

  function beatPhase(x) { const sd = cur.sd; let lo = 0, hi = sd.endBeat + 4; if (x <= 0) return 0; while (hi - lo > .02) { const m = (lo + hi) / 2; if (sd.tAt(m) <= x) lo = m; else hi = m; } return lo % 1; }
  function geom() {
    const lw = Math.min(W - 24, 520), left = (W - lw) / 2, laneW = lw / 4;
    const btnH = Math.min(110, H * .16), hitY = H - btnH - 26, topY = 64;
    return { lw, left, laneW, btnH, hitY, topY };
  }
  function press(lane) {
    if (state !== 'play' || !cur) return;
    cur.press[lane] = performance.now();
    if (cur.song.asset) playKeySample(cur.song, lane, ac, master);
    const t = now(), f = cur.song.wf;
    let best = null;
    for (const n of cur.notes) { if (n.judged || n.lane !== lane) continue; const d = Math.abs(n.t - t); if (d <= JUDGE[3].w * f && (!best || d < Math.abs(best.t - t))) best = n; if (n.t - t > .3) break; }
    if (!best) return;
    const d = Math.abs(best.t - t);
    const ji = JUDGE.findIndex(j => d <= j.w * f);
    best.judged = true; best.hit = true;
    const J = JUDGE[ji];
    cur.combo++; cur.maxCombo = Math.max(cur.maxCombo, cur.combo); cur.counts[ji]++;
    cur.score += Math.round(J.pts * (1 + Math.min(cur.combo, 40) * .025));
    cur.judge = { j: J, at: performance.now(), early: best.t > t };
    const g = geom();
    for (let i = 0; i < 10; i++) { const a = -Math.PI * Math.random(); cur.fx.push({ x: g.left + g.laneW * (lane + .5), y: g.hitY, vx: Math.cos(a) * 160, vy: Math.sin(a) * 220, at: performance.now(), c: LANES[lane] }); }
    K('score').textContent = cur.score.toLocaleString('ko-KR');
    if (vs && !vs.bot && performance.now() - (cur.sent || 0) > 300) { cur.sent = performance.now(); vs.send({ e: 's', v: cur.score }); }
    if (ji === 0) sfx.tone([mtof(best.pitch + 12)], .05, 'sine', .05);
  }
  cv.addEventListener('pointerdown', e => {
    if (state !== 'play') return; e.preventDefault();
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, g = geom();
    const lane = Math.floor((x - g.left) / g.laneW);
    if (lane >= 0 && lane < 4) press(lane);
  });
  const KEYS = { d: 0, f: 1, j: 2, k: 3, ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3 };
  const key = e => { if (state === 'play' && e.key in KEYS && !e.repeat) { e.preventDefault(); press(KEYS[e.key]); } else if (e.key === 'Escape' && state === 'play') pause(); };
  window.addEventListener('keydown', key);

  function pause() {
    if (state !== 'play' || vs) return; state = 'pause';
    try { ac.suspend(); } catch (e) {}
    K('box').innerHTML = `<div class="card"><h3>잠깐 멈춤</h3><p>${cur.song.name}</p><div class="acts"><button class="go" data-a="resume">계속하기</button><button class="ghost" data-a="stop">곡 고르기</button><button class="ghost" data-a="quit">그만하기</button></div></div>`;
    K('menu').hidden = false;
  }
  function resume() { K('menu').hidden = true; state = 'play'; try { ac.resume(); } catch (e) {} }
  q('[data-a=pause]').addEventListener('click', pause);

  function finish() {
    if (vs) { state = 'result'; vsFinish(); return; }
    state = 'result'; hudEl.hidden = true;
    const c = cur, n = c.notes.length;
    const acc = c.counts.reduce((a, v, i) => a + v * [300, 200, 100, 50, 0][i], 0) / (n * 300);
    const stars = acc >= .85 ? 3 : acc >= .65 ? 2 : 1;
    const songs = { ...(data().songs || {}) }; const prev = songs[c.song.id] || { best: 0, stars: 0 };
    songs[c.song.id] = { best: Math.max(prev.best, c.score), stars: Math.max(prev.stars, stars) };
    const oldBest = data().best || 0;
    const best = api.result('rhythm', c.score, { songs });
    sfx.tone(stars === 3 ? [523, 659, 784, 1046] : [523, 659, 784], .12, 'triangle', .1);
    K('box').innerHTML = `<div class="card"><h3>${c.score > oldBest && c.score > 0 ? '새 최고점!' : stars === 3 ? '완벽한 연주!' : stars === 2 ? '멋진 연주!' : '끝까지 연주했어요!'}</h3>
      <div class="stars">${[1, 2, 3].map(k => starSvg(k <= stars)).join('')}</div>
      <table>${[...JUDGE, BAD].map((j, i) => `<tr><td style="color:${j.c === '#ffd447' ? '#c99b12' : j.c}">${j.t}</td><td>${c.counts[i]}</td></tr>`).join('')}<tr><td>최대 연속</td><td>${c.maxCombo}</td></tr><tr><td><b>점수</b></td><td><b>${c.score.toLocaleString('ko-KR')}</b></td></tr><tr><td>이 곡 최고점</td><td>${songs[c.song.id].best.toLocaleString('ko-KR')}</td></tr></table>
      <div class="acts"><button class="go" data-a="retry">다시 하기</button><button class="ghost" data-a="songs">다른 곡</button><button class="ghost" data-a="quit">그만하기</button></div></div>`;
    K('menu').hidden = false;
  }

  /* ---------- 그리기 ---------- */
  function frame() {
    raf = requestAnimationFrame(frame);
    if (!W) return;
    const c = ctx; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const playing = (state === 'play' || state === 'pause') && cur;
    const t = playing ? now() : performance.now() / 1000;
    const beatPh = playing ? beatPhase(t - cur.t0) : (t * 1.5) % 1;
    const pulse = playing && t > cur.t0 ? Math.max(0, 1 - beatPh * 3) : 0;
    const g0 = c.createLinearGradient(0, 0, 0, H); g0.addColorStop(0, '#2a1458'); g0.addColorStop(1, '#130a2a');
    c.fillStyle = g0; c.fillRect(0, 0, W, H);
    // 조명
    [[.15, '#ff4f9a'], [.85, '#5bb3ff']].forEach(([x, col], i) => {
      const sw = Math.sin(performance.now() / 1400 + i * 2) * W * .12;
      const gr = c.createLinearGradient(W * x, 0, W * x + sw, H);
      gr.addColorStop(0, col + '55'); gr.addColorStop(1, col + '00');
      c.fillStyle = gr; c.beginPath(); c.moveTo(W * x - 10, 0); c.lineTo(W * x + 10, 0); c.lineTo(W * x + sw + W * .18, H); c.lineTo(W * x + sw - W * .18, H); c.closePath(); c.fill();
    });
    const g = geom();
    // 레인
    for (let i = 0; i < 4; i++) {
      const x = g.left + g.laneW * i;
      c.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.08)'; c.fillRect(x, g.topY - 30, g.laneW, g.hitY - g.topY + 30 + g.btnH + 16);
      const pr = playing ? Math.max(0, 1 - (performance.now() - cur.press[i]) / 180) : 0;
      if (pr) { const gl = c.createLinearGradient(0, g.hitY - 160, 0, g.hitY); gl.addColorStop(0, LANES[i] + '00'); gl.addColorStop(1, LANES[i] + 'aa'); c.globalAlpha = pr; c.fillStyle = gl; c.fillRect(x, g.hitY - 160, g.laneW, 160); c.globalAlpha = 1; }
    }
    // 판정 줄
    c.fillStyle = '#ffd447'; c.globalAlpha = .75 + pulse * .25; c.fillRect(g.left, g.hitY - 3 - pulse * 2, g.lw, 6 + pulse * 4); c.globalAlpha = 1;
    // 버튼
    for (let i = 0; i < 4; i++) {
      const x = g.left + g.laneW * i + 6, y = g.hitY + 16, w = g.laneW - 12, h = g.btnH - 6;
      const pr = playing ? Math.max(0, 1 - (performance.now() - cur.press[i]) / 140) : 0;
      c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, x, y + 6, w, h, 18); c.fill();
      c.fillStyle = LANES[i]; rr(c, x, y + pr * 5, w, h - 2, 18); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; rr(c, x + 8, y + 6 + pr * 5, w - 16, h * .22, 10); c.fill();
    }
    if (playing) {
      const span = g.hitY - g.topY, fall = cur.song.fall;
      // 시작 전 카운트
      if (t < cur.t0 + cur.sd.tAt(COUNT)) {
        const k = Math.floor((t - cur.t0) / cur.b);
        const label = k < 0 ? '준비!' : ['하나', '둘', '셋', '시작!'][k] || '';
        c.font = `${Math.round(Math.min(W, H) * .1)}px Jua, sans-serif`; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(label, W / 2, H * .4);
      }
      for (const n of cur.notes) {
        if (n.judged && n.hit) continue;
        const dt = n.t - t;
        if (dt > fall + .1) break;
        if (!n.judged && dt < -JUDGE[3].w * cur.song.wf) { n.judged = true; cur.combo = 0; cur.counts[4]++; cur.judge = { j: BAD, at: performance.now() }; }
        if (dt < -.4) continue;
        const y = g.hitY - (dt / fall) * span;
        const x = g.left + g.laneW * n.lane + 8, w = g.laneW - 16, h = Math.max(18, g.laneW * .28);
        c.globalAlpha = n.judged ? .3 : 1;
        c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, x, y - h / 2 + 4, w, h, h / 2); c.fill();
        c.fillStyle = LANES[n.lane]; rr(c, x, y - h / 2, w, h, h / 2); c.fill();
        c.fillStyle = 'rgba(255,255,255,.45)'; rr(c, x + 8, y - h / 2 + 3, w - 16, h * .3, h * .15); c.fill();
        c.globalAlpha = 1;
      }
      // 판정 글자
      if (cur.judge) {
        const k = (performance.now() - cur.judge.at) / 600;
        if (k < 1) {
          const s = k < .15 ? .7 + k * 2.6 : 1.09 - (k - .15) * .1;
          c.save(); c.translate(W / 2, g.hitY - span * .38); c.scale(s, s); c.globalAlpha = 1 - Math.max(0, k - .6) * 2.5;
          c.font = `${Math.round(Math.min(W, 520) * .11)}px Jua, sans-serif`; c.textAlign = 'center'; c.lineWidth = 8; c.strokeStyle = 'rgba(20,10,40,.85)';
          c.strokeText(cur.judge.j.t, 0, 0); c.fillStyle = cur.judge.j.c; c.fillText(cur.judge.j.t, 0, 0);
          if (cur.combo >= 3) { c.font = `${Math.round(Math.min(W, 520) * .055)}px Jua, sans-serif`; c.lineWidth = 6; c.strokeText(`${cur.combo} 연속!`, 0, 44); c.fillStyle = '#fff'; c.fillText(`${cur.combo} 연속!`, 0, 44); }
          c.restore();
        }
      }
      cur.fx = cur.fx.filter(p => performance.now() - p.at < 500);
      cur.fx.forEach(p => { const k = (performance.now() - p.at) / 1000; c.globalAlpha = 1 - k * 2; c.fillStyle = p.c; c.fillRect(p.x + p.vx * k, p.y + p.vy * k + 400 * k * k, 6, 6); });
      c.globalAlpha = 1;
      if (vs && vs.bot && state === 'play') { for (const n of cur.notes) { if (n.t > t) break; if (n.bot) continue; n.bot = true; const r = Math.random(); const ji = r < .45 ? 0 : r < .7 ? 1 : r < .82 ? 2 : r < .9 ? 3 : 4; if (ji < 4) { V.botCombo++; V.opp += Math.round([300, 200, 100, 50][ji] * (1 + Math.min(V.botCombo, 40) * .025)); } else V.botCombo = 0; } oppUi(); }
      if (state === 'play' && t > cur.end) finish();
    }
  }
  function rr(c, x, y, w, h, r) { r = Math.min(r, h / 2, w / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  /* ---------- 1:1 대전 ---------- */
  const V = { opp: 0, oppEnd: null, botCombo: 0, over: false, waitT: 0 };
  function oppUi() { if (vs.multi) return; const o = K('opp'); o.hidden = false; o.textContent = `상대 ${V.opp.toLocaleString('ko-KR')}`; }
  function vsFinish() {
    const mine = cur.score;
    vs.send({ e: 'end', v: mine });
    K('box').innerHTML = `<div class="card"><h3>연주 끝!</h3><p>내 점수 ${mine.toLocaleString('ko-KR')}<br>${vs.multi ? '다른 친구들이 끝나기를 기다리고 있어요…' : '상대 점수를 기다리고 있어요…'}</p></div>`; K('menu').hidden = false; hudEl.hidden = true;
    if (vs.multi) return;
    const decide = () => { if (V.over) return; V.over = true; clearTimeout(V.waitT); const o = V.oppEnd ?? V.opp; const r = mine > o ? 'win' : mine < o ? 'lose' : 'draw'; stopAudio(); vs.end(r, `나 ${mine.toLocaleString('ko-KR')}점 : 상대 ${o.toLocaleString('ko-KR')}점`); };
    if (vs.bot || V.oppEnd != null) setTimeout(decide, 600); else { V.decide = decide; V.waitT = setTimeout(decide, 8000); }
  }
  if (vs) {
    q('[data-a=pause]').hidden = true;
    vs.on(m => {
      if (V.over) return;
      if (m.e === 'left') { V.over = true; stopAudio(); vs.end('win', '상대가 나갔어요.'); return; }
      if (m.e === 's') { V.opp = Math.max(0, m.v | 0); oppUi(); }
      if (m.e === 'end') { V.oppEnd = Math.max(0, m.v | 0); V.opp = V.oppEnd; oppUi(); if (V.decide) V.decide(); }
    });
    oppUi();
    if (vs.multi) { const d = vs.dif ?? 1, pick = d === 0 ? BUILTIN[0] : d === 1 ? BUILTIN[1 + vs.seed % 2] : BUILTIN[3]; start(d === 3 ? Object.assign({}, pick, { fall: pick.fall * .8, wf: .85 }) : pick); }
    else start(BUILTIN[vs.seed % BUILTIN.length]);
  } else {
    K('box').innerHTML = '<h3>리듬앤브루스</h3><p class="lead">10곡의 클래식 사운드를 준비하고 있어요…</p>';
    K('menu').hidden = false;
    loadRhythmAssets(ac).then(() => { if (!vs && state === 'menu') menu(); }).catch(() => {
      K('box').innerHTML = '<div class="card"><h3>에셋을 불러오지 못했어요</h3><p>네트워크 연결을 확인하고 다시 시도해 주세요.</p><button class="go" data-a="songs">다시 시도</button></div>';
    });
  }
  raf = requestAnimationFrame(frame);
  return {
    pause,
    onMute(on) { if (master) master.gain.value = on ? .9 : 0; },
    destroy() { V.over = true; clearTimeout(V.waitT); cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('keydown', key); stopAudio(); try { if (ac && ac.state === 'suspended') ac.resume(); } catch (e) {} }
  };
}
window.ChoiGames = window.ChoiGames || {};
window.ChoiGames.rhythm = { mount };
})();

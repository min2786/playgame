/* 최씨네 게임장 오프라인 캐시: 페이지는 새 버전 먼저, 나머지 파일은 저장본 먼저 */
const CACHE = 'choi-arcade-v39';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'games/tetris.js', 'games/tblock.js', 'games/spot.js', 'games/bomb.js', 'assets/sound/bomb-bgm.mp3', 'assets/sound/bomb-throw.mp3', 'assets/sound/bomb-boom.mp3', 'games/rhythm.js', 'games/fly.js', 'games/mole.js', 'games/baseball.js', 'study.js', 'study-bank.js', 'study.css', 'assets/bb-chars.webp?v=2', 'assets/bb-fx.webp?v=1', 'assets/bb-title.webp?v=1', 'assets/bb-swing.webp?v=1', 'games/aping.js', 'assets/ap-atlas.webp?v=21', 'assets/ap-bg.webp?v=21', 'assets/ap-anim.webp?v=21', 'assets/ap-enemy.webp?v=21', 'assets/aping-card.webp', 'assets/fly-atlas2.webp', 'assets/fly-card.webp', 'assets/bg/01-clouds.webp', 'assets/spot-worlds/01-flower-garden.webp', 'assets/spot-worlds/02-undersea.webp', 'assets/spot-worlds/03-golden-forest.webp', 'assets/spot-worlds/04-snowy-village.webp', 'assets/spot-worlds/05-kitchen-table.webp', 'assets/spot-worlds/06-summer-beach.webp', 'assets/spot-worlds/07-sunset-village.webp', 'assets/spot-worlds/08-night-city.webp', 'assets/spot-worlds/09-deep-sea.webp', 'assets/spot-worlds/10-winter-festival.webp', 'assets/spot-worlds/11-candy-village.webp', 'assets/spot-worlds/12-space-journey.webp', 'assets/spot-worlds/13-little-farm.webp', 'assets/spot-worlds/14-dinosaur-jungle.webp', 'assets/spot-worlds/15-toy-room.webp', 'assets/spot-worlds/16-rainbow-garden.webp', 'assets/spot-worlds/17-ice-palace.webp', 'assets/spot-sprites/fairy.png', 'assets/spot-sprites/astronaut.png', 'assets/spot-sprites/bunny.png', 'assets/spot-sprites/baby-dino.png', 'assets/spot-sprites/robot.png', 'assets/spot-sprites/unicorn.png', 'assets/spot-sprites/snow-fox.png', 'assets/spot-sprites/forest-elf.png', 'assets/spot-extra/objects/objects-06.png', 'assets/spot-extra/objects/objects-10.png', 'assets/spot-extra/objects/objects-11.png', 'assets/spot-extra/objects/objects-13.png', 'assets/spot-extra/objects/objects-15.png', 'assets/spot-extra/objects/objects-17.png', 'assets/spot-extra/objects/objects-19.png', 'assets/spot-extra/objects/objects-21.png', 'assets/spot-extra/objects/objects-23.png', 'assets/spot-extra/objects/objects-32.png', 'assets/spot-extra/objects/objects-35.png', 'assets/spot-extra/objects/objects-36.png', 'assets/spot-extra/decor/decor-03.png', 'assets/spot-extra/decor/decor-09.png', 'assets/spot-extra/decor/decor-16.png', 'assets/spot-sprites/characters-source-atlas.png', 'assets/spot-sprites/unicorn.png', 'assets/spot-sprites/bunny.png', 'assets/spot-sprites/robot.png', 'assets/spot-sprites/snow-fox.png', 'assets/spot-extra/ui-icons/ui-icons-11.png', 'assets/spot-extra/decor/decor-01.png', 'assets/spot-extra/decor/decor-03.png', 'assets/spot-extra/decor/decor-05.png', 'assets/spot-extra/decor/decor-08.png', 'assets/spot-extra/decor/decor-10.png', 'assets/spot-extra/decor/decor-12.png', 'assets/spot-extra/decor/decor-14.png', 'assets/spot-extra/decor/decor-16.png', 'assets/spot-extra/decor/decor-17.png', 'assets/spot-extra/decor/decor-19.png', 'assets/spot-extra/background-overlays/background-overlays-08.png', 'assets/spot-extra/background-overlays/background-overlays-11.png', 'assets/spot-extra/background-overlays/background-overlays-15.png', 'assets/spot-extra/background-overlays/background-overlays-19.png', 'assets/spot-extra/background-overlays/background-overlays-23.png', 'assets/spot-extra/touch-effects/touch-effects-02.png', 'assets/spot-extra/touch-effects/touch-effects-09.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isPage = req.mode === 'navigate';
  const sameOrigin = url.origin === location.origin;
  const isFont = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!sameOrigin && !isFont) return;
  if (sameOrigin && url.pathname.startsWith('/api/')) return;
  if (isPage || (sameOrigin && /\.js$/.test(url.pathname))) {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); return r; }).catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); } return r; })));
});

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = process.cwd();
const html = readFileSync(join(root, 'public/playgames/seastars/index.html'), 'utf8');
const sw = readFileSync(join(root, 'public/sw.js'), 'utf8');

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

const artParts = ['01', '02', '03', '04', '05'].map((part) =>
  readFileSync(join(root, 'public/playgames/seastars/assets/art/floor-coral-' + part + '.b64'), 'utf8').trim()
);
const artBase64 = artParts.join('');
const artBuffer = Buffer.from(artBase64, 'base64');
assert.equal(artBase64.length, 26536, 'Arena WebP base64 chunks must be complete');
assert.equal(artBuffer.toString('ascii', 0, 4), 'RIFF', 'Arena artwork must be a RIFF file');
assert.equal(artBuffer.toString('ascii', 8, 12), 'WEBP', 'Arena artwork must be WebP');

const professionalHero = html.match(/function createProfessionalHero\([\s\S]*?\n}\nfunction hero\(/)?.[0] || '';
const heroAccessories = html.slice(html.indexOf('function buildHeroAccessories('), html.indexOf('function createGLBHero('));
const checks = [
  ['V110 game version', html.includes("const GAME_VERSION='V110';")],
  ['V110 service worker cache', sw.includes("choi-arcade-v110")],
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
  ['Premium arena floor loader', html.includes('async function loadPremiumArenaFloor()') && html.includes('floorTop.map=mapTextures[selectedMap]')],
  ['All five floor artwork parts precached', ['01','02','03','04','05'].every(part => sw.includes('floor-coral-'+part+'.b64?v=110'))],
  ['Split team / clock scoreboard', html.includes('class="team-score blue-score"') && html.includes('class="clock-pill"') && html.includes('class="team-score red-score"')],
  ['3D hero nameplates', html.split('addActorPresentation(g,role,team').length - 1 === 3],
  ['Premium environment foliage props', html.includes('function buildPremiumArenaProps()') && html.includes('function addBushCluster(')],
  ['Mobile combat control visual pass', html.includes('.blue-score{justify-self:start') && html.includes('.act.skill{width:68px')],
  ['Hero accessory white material declared locally', heroAccessories.includes('const whiteMat=new THREE.MeshStandardMaterial')]
];
for (const [name, passed] of checks) {
  assert.ok(passed, name);
  process.stdout.write('PASS  ' + name + '\n');
}
process.stdout.write('Seastars source checks: ' + checks.length + ' passed; arena WebP ' + artBuffer.length + ' bytes verified.\n');

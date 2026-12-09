import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = process.cwd();
const gamePath = join(root, 'public/playgames/seastars/index.html');
const html = readFileSync(gamePath, 'utf8');
const sw = readFileSync(join(root, 'public/sw.js'), 'utf8');

const moduleTag = [...html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/gi)]
  .find((match) => /\\btype=["']module["']/.test(match[1] || ''));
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

const professionalHero = html.match(/function createProfessionalHero\\([\\s\\S]*?\\n}\\nfunction hero\\(/)?.[0] || '';
const checks = [
  ['V107 game version', html.includes("const GAME_VERSION='V107';")],
  ['V107 service worker cache', sw.includes("choi-arcade-v107")],
  ['Moonlit Harbor menu entry', html.includes('data-map="harbor"')],
  ['Moonlit Harbor theme', /harbor:\\{floor:/.test(html)],
  ['Moonlit Harbor collision layout', /mapLayoutColliders=\\{[^;]*harbor:\\[\\]/.test(html)],
  ['A* obstacle navigation', html.includes('function findActorPath(') && html.includes('function getAINavigationTarget(')],
  ['Actor overlap recovery', html.includes('function resolveActorPosition(')],
  ['Run-and-shoot animation', html.includes("moveShoot:'CharacterArmature|Run_Shoot'")],
  ['Animation cross-fade starts next action', html.includes('next.play();previous.crossFadeTo(next,.14,false)')],
  ['Professional hero forward axis is not flipped', professionalHero.length > 0 && !/model\\.rotation\\.y\\s*=\\s*Math\\.PI/.test(professionalHero)],
  ['Mobile joystick dead zone', html.includes('if(l<5){x=0;y=0}')],
  ['Dead player inputs reset', html.includes('fireHeld=false;releaseStick();Object.keys(keys).forEach')]
];
for (const [name, passed] of checks) {
  assert.ok(passed, name);
  process.stdout.write('PASS  ' + name + '\\n');
}
process.stdout.write('Seastars source checks: ' + checks.length + ' passed.\\n');

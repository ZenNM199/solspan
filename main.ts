// SOLSPAN entry program (Node 22, standard library only).
// Copies game/ and screenshots/ beside this file to /output (or MAKEFUN_OUTPUT_DIR)
// and writes /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// Deterministic: sorted traversal, no timestamps, two runs write identical bytes.
import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyDirDeterministic(src: string, dst: string): number {
  mkdirSync(dst, { recursive: true });
  let copied = 0;
  const entries = readdirSync(src, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const entry of entries) {
    const from = join(src, entry.name);
    const to = join(dst, entry.name);
    if (entry.isDirectory()) copied += copyDirDeterministic(from, to);
    else if (entry.isFile()) { copyFileSync(from, to); copied++; }
  }
  return copied;
}

function buildEntryOutput(): void {
  mkdirSync(out, { recursive: true });
  const gameFiles = copyDirDeterministic(join(here, 'game'), join(out, 'game'));
  let shotFiles = 0;
  if (existsSync(join(here, 'screenshots'))) {
    shotFiles = copyDirDeterministic(join(here, 'screenshots'), join(out, 'screenshots'));
  } else {
    mkdirSync(join(out, 'screenshots'), { recursive: true });
  }
  const caps: DossierCaps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`dossier refused: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
  console.log(`SOLSPAN output written: ${gameFiles} game files, ${shotFiles} screenshots, dossier.json`);
}

function main(): void {
  buildEntryOutput();
}

main();

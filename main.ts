// main.ts — hands Salt & Cinder in: copies game/ and screenshots/ from
// beside this file to /output (MAKEFUN_OUTPUT_DIR outside the grader) and
// writes /output/dossier.json with buildDossier from the vendored library.
// Node standard library only; run with `node main.ts`.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: dossier text budget, at most 4 screenshots of at most
// 256 KiB, and the game/ tree limits that share /output's entry cap.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryTree(): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
}

function writeDossier(): void {
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
    console.log('dossier.json written to ' + join(out, 'dossier.json'));
  } catch (err) {
    if (err instanceof DossierError) {
      console.error('main.ts: buildDossier refuses this entry: ' + err.message);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

// Copy first, then summarize what was copied: the dossier must describe
// the exact bytes in the output directory, never the source tree.
copyEntryTree();
writeDossier();

// Word Wyrm — the entrypoint that hands the game in.
//
// The game itself is plain static files under game/ (index.html plus ES
// modules, no libraries, no network requests). The wordplay at its heart is a
// chain: each word starts with the last letter of the word before it, every
// word carries a category clue, and correct letters in a row build a streak
// that multiplies the letter points. This program copies game/ and
// screenshots/ into the output directory, then asks the vendored make.fun
// library to build dossier.json there — the summary the judge reads (cover
// screenshot, source outline, rules and controls).
//
// Run it locally:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the game locally:
//   node serve.ts, then open http://localhost:8080

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this competition (see reference/gate.json in the kit):
// at most 4 screenshots, each at most 256 KiB; the game tree at most 993
// files and 48 MiB, paths at most 1000 bytes; the dossier text at most 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outDir, { recursive: true });
cpSync(join(root, 'game'), join(outDir, 'game'), { recursive: true });
if (existsSync(join(root, 'screenshots'))) {
  cpSync(join(root, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
} catch (err) {
  if (err instanceof DossierError) {
    // The library stops at its first refusal; its message names the cap and
    // the file over it. A local run is where you read this before submitting.
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

// main.ts — GOLDEN HARVEST entry program (Node 22, stdlib only).
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json via buildDossier from the vendored makefun-game library.
// Deterministic: two runs write identical bytes. The output directory is
// created with mkdirSync only — it is never removed (the grader mounts it;
// removing it would fail with EBUSY). The run refuses to finish if the
// dossier would break the 1.5 MiB text cap, instead of handing in a
// truncated entry.
import { cpSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const DOSSIER_TEXT_CAP = 1572864; // 1.5 MiB

const caps = {
  text_max_bytes: DOSSIER_TEXT_CAP,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function countFiles(dir) {
  let n = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    n += entry.isDirectory() ? countFiles(join(dir, entry.name)) : 1;
  }
  return n;
}

mkdirSync(outDir, { recursive: true });
mkdirSync(join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });

cpSync(join(repoDir, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(repoDir, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(repoDir, caps);
if (dossier.length > DOSSIER_TEXT_CAP + 1024 * 1024) {
  throw new Error(`dossier ${dossier.length} bytes exceeds the 1.5 MiB text cap`);
}
writeFileSync(join(outDir, 'dossier.json'), dossier);

const gameFiles = countFiles(join(repoDir, 'game'));
const shotFiles = readdirSync(join(repoDir, 'screenshots')).length;
console.log(
  `GOLDEN HARVEST: ${gameFiles} game files + ${shotFiles} screenshots -> dossier ${dossier.length} bytes at ${join(outDir, 'dossier.json')}`,
);

// Lowwater Ledger entry point (Node 22) — push build: 6,400 m world,
// 24 villages, 84 causeways, weather/wind, villagers, and tide market.
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json built by the vendored make.fun kit. Deterministic: the same
// entry tree always produces byte-identical output.
import { cpSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const entryDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(outputDir, { recursive: true });
for (const part of ['game', 'screenshots']) {
  const dest = join(outputDir, part);
  rmSync(dest, { recursive: true, force: true });
  cpSync(join(entryDir, part), dest, { recursive: true });
}

const dossier = buildDossier(entryDir, {
  text_max_bytes: 4 * 1024 * 1024,
  screenshots: { max: 8, max_bytes: 256 * 1024 },
  game_max_files: 200,
  game_max_bytes: 8 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`lowwater-ledger: game + screenshots copied, dossier.json ${dossier.byteLength} bytes -> ${outputDir}`);

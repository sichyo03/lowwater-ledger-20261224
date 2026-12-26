// Lowwater Ledger — submission builder.
// Copies the playable game and its four proof screenshots into the output
// directory and writes dossier.json describing the entry.
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(outDir, { recursive: true });
cpSync(join(here, "game"), join(outDir, "game"), { recursive: true });
cpSync(join(here, "screenshots"), join(outDir, "screenshots"), { recursive: true });

const dossier = buildDossier(here, {
  text_max_bytes: 200_000,
  screenshots: { max: 4, max_bytes: 256_000 },
  game_max_files: 64,
  game_max_bytes: 2_000_000,
  game_path_max_bytes: 200,
});

writeFileSync(join(outDir, "dossier.json"), dossier);
console.log(`Lowwater Ledger dossier written to ${join(outDir, "dossier.json")}`);

// main.ts — hand NORTHLIGHT RESCUE in: copy game/ and screenshots/ from
// this repository to the output directory and write dossier.json with
// the kit's buildDossier. Deterministic: sorted walks, no timestamps,
// so the two grader runs write identical bytes.

import { cpSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = import.meta.dirname;
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function copyTree(from: string, to: string): number {
  mkdirSync(to, { recursive: true });
  let files = 0;
  for (const name of readdirSync(from).sort()) {
    const src = join(from, name);
    const dst = join(to, name);
    if (statSync(src).isDirectory()) {
      files += copyTree(src, dst);
    } else {
      cpSync(src, dst);
      files += 1;
    }
  }
  return files;
}

mkdirSync(outDir, { recursive: true });
const gameFiles = copyTree(join(root, "game"), join(outDir, "game"));
const shotFiles = copyTree(join(root, "screenshots"), join(outDir, "screenshots"));

const dossier = buildDossier(outDir, {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, "dossier.json"), dossier);

console.log(
  `northlight-rescue: ${gameFiles} game files, ${shotFiles} screenshots, ` +
  `dossier ${dossier.byteLength} bytes -> ${outDir}`,
);

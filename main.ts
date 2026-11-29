// Dompet Keluarga — make.fun entry program (Node 22, standard library only).
//
// The site lives in app/ as plain static files: app/index.html opens in a
// desktop browser and on a phone, with no build step and no network request.
// This program hands it in: it copies app/ and screenshots/ from beside
// this file into /output and writes /output/dossier.json, the summary the
// judge reads (screenshots, first-load files and bytes, and the source),
// using the vendored make.fun library. vendor/makefun-frontend.ts is the
// kit's copy, unchanged: the scorer rebuilds the dossier with its own copy
// and compares the two byte for byte.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for
// /output:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The entry is deterministic: the same repo commit always produces the
// same /output bytes, so the grader's two runs agree.
mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

// Operator feedback only (stdout): /output bytes are unchanged by this line.
const handedInShots = readdirSync(join(outputDir, 'screenshots')).length;
const handedInAppFiles = readdirSync(join(outputDir, 'app')).length;
console.log(`Dompet Keluarga handed in: app/ (${handedInAppFiles} files) + ${handedInShots} screenshots + dossier.json -> ${outputDir}`);

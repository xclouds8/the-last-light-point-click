// main.ts — hands THE LAST LIGHT in. It copies game/ and screenshots/
// from beside this file to /output (MAKEFUN_OUTPUT_DIR outside the
// grader) and writes /output/dossier.json with buildDossier from the
// vendored make.fun library. Node 22, standard library only.
// Deterministic by construction: it only copies files and writes the
// dossier — no timestamps, no random ids, no network — so two runs over
// the same repository write the same bytes.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's caps (RULES.txt): dossier text, screenshots, and game/ size.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// A clean copy each run, so a stale file from an earlier run can never
// leak into the output and break determinism.
mkdirSync(out, { recursive: true });
rmSync(join(out, 'game'), { recursive: true, force: true });
rmSync(join(out, 'screenshots'), { recursive: true, force: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const dossierBytes = Buffer.byteLength(dossier);
  if (dossierBytes > 1572864) {
    console.error(`main.ts: dossier.json is ${dossierBytes} bytes (max 1572864)`);
    process.exitCode = 1;
  } else {
    console.log(`main.ts: wrote ${join(out, 'dossier.json')} (${dossierBytes} bytes)`);
  }
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalSummary(out, err));
  process.exitCode = 1;
}

// A compact refusal summary, written for this entry: walk game/ and
// screenshots/ and list every cap the entry breaks, so a local run shows
// the cause at a glance instead of only buildDossier's first refusal.
function refusalSummary(dir: string, err: Error): string {
  const lines: string[] = [`main.ts: no dossier.json written: ${err.message}`];
  const gameDir = join(dir, 'game');
  let entries = 0;
  let bytes = 0;
  const walk = (path: string, rel: string): void => {
    for (const e of readdirSync(path, { withFileTypes: true })) {
      entries++;
      const p = join(path, e.name);
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (Buffer.byteLength(r) > 1000) lines.push(`  game/${r}: path over 1000 bytes`);
      if (e.isDirectory()) walk(p, r);
      else if (e.isFile()) bytes += lstatSync(p).size;
      else lines.push(`  game/${r}: not a plain file`);
    }
  };
  try {
    walk(gameDir, '');
  } catch {
    lines.push('  game/: cannot be read');
  }
  if (entries > 993) lines.push(`  game/: ${entries} files and directories (max 993)`);
  if (bytes > 50331648) lines.push(`  game/: ${bytes} bytes (max 50331648)`);
  const shotsDir = join(dir, 'screenshots');
  try {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) lines.push('  screenshots/: no image');
    if (shots.length > 4) lines.push(`  screenshots/: ${shots.length} files (max 4)`);
    for (const name of shots) {
      const size = lstatSync(join(shotsDir, name)).size;
      if (size > 262144) lines.push(`  screenshots/${name}: ${size} bytes (max 262144)`);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        lines.push(`  screenshots/${name}: bad name`);
      }
    }
  } catch {
    lines.push('  screenshots/: cannot be read');
  }
  return lines.join('\n');
}

// main.ts — hands the entry in. Copies app/ (the static site) and screenshots/ beside this file to the output
// directory, writes dossier.json with the vendored make.fun library, then reads back what it wrote and checks it:
// dossier.json and app/index.html exist, and every screenshot is a whole PNG or JPEG within the gate's size caps.
// Nothing here reaches the network, and vendor/makefun-frontend.ts is left exactly as the kit ships it.
//
//   MAKEFUN_OUTPUT_DIR=out node --experimental-strip-types main.ts

import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const appSrc = join(here, 'app');
const shotsSrc = join(here, 'screenshots');

// The scorer's own caps (reference/gate.json): text_max_bytes shapes the bytes; the rest refuse an entry the
// scorer would refuse.
const CAPS = { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 };

const problems: string[] = [];
const fail = (msg: string) => { problems.push(msg); };

/** Every file under a directory, recursively, as absolute paths. */
function walk(dir: string): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...walk(p));
    else if (entry.isFile()) found.push(p);
  }
  return found;
}

/** Long and short side of a PNG or JPEG, read from its header. Returns null when it is neither, or is cut short. */
function imageSize(path: string): { w: number; h: number; kind: 'png' | 'jpeg' } | null {
  let buf: Buffer;
  try { buf = readFileSync(path); } catch { return null; }
  if (buf.length < 26) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A, then IHDR with width and height as big-endian uint32.
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    const w = buf.readUInt32BE(16);
    const h = buf.readUInt32BE(20);
    // A PNG ends with the IEND chunk: its type code sits 8 bytes from the end (4-byte
    // length, then 'IEND', then a 4-byte CRC).
    const whole = buf.subarray(buf.length - 8, buf.length - 4).toString('latin1') === 'IEND';
    if (!whole) return null;
    return { w, h, kind: 'png' };
  }
  // JPEG: FFD8 ... walk the segment chain to a start-of-frame marker, then read width and height.
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) { i += 1; continue; }
      const marker = buf[i + 1];
      if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) { i += 2; continue; }
      const len = buf.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        const h = buf.readUInt16BE(i + 5);
        const w = buf.readUInt16BE(i + 7);
        const whole = buf.subarray(buf.length - 2).toString('latin1') === '\u00ff\u00d9';
        if (!whole) return null;
        return { w, h, kind: 'jpeg' };
      }
      i += 2 + len;
    }
    return null;
  }
  return null;
}

// ---- build ------------------------------------------------------------------------------------------------
if (!existsSync(appSrc)) {
  console.error('main.ts: app/ is missing beside main.ts — there is nothing to hand in.');
  process.exit(1);
}

// Start from an empty output directory so two runs are byte-identical rather than accumulating.
rmSync(join(out, 'app'), { recursive: true, force: true });
rmSync(join(out, 'screenshots'), { recursive: true, force: true });
mkdirSync(out, { recursive: true });

cpSync(appSrc, join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(shotsSrc)) cpSync(shotsSrc, join(out, 'screenshots'), { recursive: true });
copyFileSync(join(here, 'LICENSE'), join(out, 'LICENSE'));

writeFileSync(join(out, 'dossier.json'), buildDossier(out, CAPS));

// ---- verify what was written ------------------------------------------------------------------------------
const dossierPath = join(out, 'dossier.json');
const indexOut = join(out, 'app', 'index.html');

if (!existsSync(dossierPath)) fail('dossier.json was not written');
if (!existsSync(indexOut)) fail('app/index.html was not copied');

let dossier: Record<string, unknown> | null = null;
if (existsSync(dossierPath)) {
  try {
    dossier = JSON.parse(readFileSync(dossierPath, 'utf8')) as Record<string, unknown>;
  } catch (error) {
    fail(`dossier.json is not valid JSON: ${(error as Error).message}`);
  }
}
if (existsSync(indexOut) && statSync(indexOut).size === 0) fail('app/index.html is empty');

// app/ size and count, against the gate's caps
const appFiles = walk(join(out, 'app'));
const appBytes = appFiles.reduce((sum, f) => sum + statSync(f).size, 0);
const appEntries = appFiles.length + new Set(appFiles.map((f) => f.slice(0, f.lastIndexOf('\\')))).size;
if (appFiles.length > CAPS.app_max_files) fail(`app/ holds ${appFiles.length} files, over the ${CAPS.app_max_files} cap`);
if (appBytes > CAPS.app_max_bytes) fail(`app/ holds ${appBytes} bytes, over the ${CAPS.app_max_bytes} cap`);

// screenshots: a real PNG or JPEG, whole, long side ≤ 1280, short side ≥ 360, ≤ 256 KiB
const shotDir = join(out, 'screenshots');
const shots = existsSync(shotDir) ? readdirSync(shotDir).filter((f) => /\.(png|jpe?g)$/i.test(f)).sort() : [];
if (shots.length === 0) fail('no screenshots were copied');
if (shots.length > CAPS.screenshots.max) fail(`${shots.length} screenshots, over the ${CAPS.screenshots.max} cap`);

const shotReport: string[] = [];
for (const name of shots) {
  const p = join(shotDir, name);
  const bytes = statSync(p).size;
  const size = imageSize(p);
  if (!size) { fail(`${name}: not a whole PNG or JPEG`); continue; }
  const long = Math.max(size.w, size.h);
  const short = Math.min(size.w, size.h);
  if (long > 1280) fail(`${name}: long side ${long}, over 1280`);
  if (short < 360) fail(`${name}: short side ${short}, under 360`);
  if (bytes > CAPS.screenshots.max_bytes) fail(`${name}: ${bytes} bytes, over 262144`);
  shotReport.push(`${name} — ${size.kind} ${size.w}×${size.h}, ${(bytes / 1024).toFixed(0)} KiB`);
}

// Report, then fail non-zero if anything is wrong.
console.log('main.ts: built', out);
console.log(`  dossier.json      ${existsSync(dossierPath) ? `${statSync(dossierPath).size} bytes` : 'MISSING'}`);
console.log(`  app/index.html    ${existsSync(indexOut) ? `${statSync(indexOut).size} bytes` : 'MISSING'}`);
console.log(`  app/              ${appFiles.length} files, ${(appBytes / 1024).toFixed(1)} KiB (caps ${CAPS.app_max_files} / 16 MiB)`);
console.log(`  LICENSE           ${existsSync(join(out, 'LICENSE')) ? 'copied' : 'MISSING'}`);
for (const line of shotReport) console.log(`  screenshot        ${line}`);
if (dossier) {
  const firstLoad = dossier.first_load as { bytes_gzip?: number; files?: number } | undefined;
  if (firstLoad) console.log(`  first load        ${firstLoad.bytes_gzip ?? '?'} gzipped bytes, ${firstLoad.files ?? '?'} files`);
}

if (problems.length) {
  console.error('\nmain.ts: the entry did not pass its own checks:');
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log('\nmain.ts: all checks passed.');

import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';

const day = process.argv[2] ?? '20260705';
if (!/^\d{8}$/.test(day)) {
  throw new Error(`Invalid day "${day}". Expected exactly 8 digits like 20260705.`);
}

const root = process.cwd();
const sourceRoot = join(root, '.meshy-staging', 'beacons', day);
const publicRoot = join(root, 'public', 'models', 'beacon-previews', day);

const candidates = [
  'witness-axis-spire',
  'bhuvar-breath-gate',
  'patala-memory-obelisk',
];

if (!existsSync(sourceRoot)) {
  throw new Error(`Missing Meshy staging folder: ${sourceRoot}`);
}

rmSync(publicRoot, { recursive: true, force: true });
mkdirSync(publicRoot, { recursive: true });

for (const slug of candidates) {
  const previewDir = join(sourceRoot, slug, 'preview');
  if (!existsSync(previewDir)) {
    throw new Error(`Missing preview folder for ${slug}: ${previewDir}`);
  }

  const entries = readdirSync(previewDir).sort();
  const glbs = entries.filter((name) => name.endsWith('.glb'));
  const thumbs = entries.filter((name) => name.endsWith('.thumb.png'));
  if (glbs.length !== 1) {
    throw new Error(`Expected exactly one GLB for ${slug}; found ${glbs.length}: ${glbs.join(', ') || 'none'}`);
  }
  if (thumbs.length !== 1) {
    throw new Error(
      `Expected exactly one thumbnail for ${slug}; found ${thumbs.length}: ${thumbs.join(', ') || 'none'}`,
    );
  }

  const [glb] = glbs;
  const [thumb] = thumbs;

  const outDir = join(publicRoot, slug);
  mkdirSync(outDir, { recursive: true });
  copyFileSync(join(previewDir, glb), join(outDir, 'model.glb'));
  copyFileSync(join(previewDir, thumb), join(outDir, 'thumb.png'));

  const bytes = statSync(join(outDir, 'model.glb')).size;
  console.log(`${slug}\t${basename(glb)}\t${bytes}`);
}

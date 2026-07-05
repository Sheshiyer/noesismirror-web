# Meshy Beacon Preview Integration Implementation Plan

> **For Codex:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Wire the three staged Meshy beacon previews into the FalseEarth scene behind a local preview switch so Shesh can run the app and visually test them without promoting them into canonical beacon assets.

**Architecture:** Keep `world-config.json` / generated `WorldConfig` as the source of truth for beacon locations and content. Copy ignored Meshy staging outputs into a separate ignored Vite-served preview lane under `public/models/beacon-previews/20260705/`, then let `BeaconArtifact` load those preview GLBs only when `?beaconPreview=meshy` is present. Canonical `/models/beacons/*.glb`, section ids, and normal beacon resolution remain unchanged.

**Tech Stack:** React 19, TypeScript, Vite 7, Three.js/WebGPU, React Three Fiber, Drei `useGLTF`, Vitest, Node copy script, local Vite dev server.

---

## Non-Destructive Contract

- Do not change beacon coordinates.
- Do not change `world-config.json` schema or generated `WorldConfig`.
- Do not modify `public/models/beacons/`.
- Do not put generated preview slugs into `SECTION_IDS`.
- Do not promote any preview GLB into the canonical primary sequence.
- Keep preview binaries ignored by git.
- Use manual visual feedback as the visual acceptance gate; do not add Playwright or screenshot automation for this pass.

## Current Preview Inputs

Staged source folder:

```bash
.meshy-staging/beacons/20260705/
```

Preview candidates:

- `witness-axis-spire`: promising silhouette; 6.2 MB; 73,752 glTF primitives.
- `bhuvar-breath-gate`: too large and too ornate; 40.8 MB; 487,952 glTF primitives.
- `patala-memory-obelisk`: promising silhouette; 21.6 MB; 257,406 glTF primitives.

These are for local ecosystem inspection only. They are not approved production assets.

## Task 0: Baseline Safety And Preview Source Check

**Files:**
- Read: `.meshy-staging/beacons/20260705/manifest.json`
- Read: `.meshy-staging/beacons/20260705/inspection-summary.md`
- Read: `.gitignore`
- Read: `public/models/beacons/*.glb`

**Step 1: Confirm worktree state**

Run:

```bash
git status --short --branch
```

Expected: existing dirty worktree changes are visible and preserved.

**Step 2: Confirm canonical public beacons are clean**

Run:

```bash
git diff --name-only -- public/models/beacons
```

Expected: no output.

**Step 3: Create tracked binary baseline**

Run:

```bash
git ls-files -z | perl -0ne 'chomp; print $_, "\0" if /\.(?:png|jpe?g|webp|gif|glb|gltf|hdr|ktx2|exr|mp3|m4a|wav|mp4|mov|ttf|woff2?)$/i' | xargs -0 -n 1 shasum -a 256 | LC_ALL=C sort > /tmp/noesis-meshy-preview.before
shasum -a 256 /tmp/noesis-meshy-preview.before
```

Expected: checksum file exists.

**Step 4: Confirm three staged GLBs exist**

Run:

```bash
find .meshy-staging/beacons/20260705 -path '*/preview/*.glb' -maxdepth 5 -type f | sort
```

Expected: exactly three GLBs.

**Step 5: Commit**

No commit for Task 0.

## Task 1: Add Ignored Public Preview Lane

**Files:**
- Create: `public/models/beacon-previews/.gitignore`
- Create: `public/models/beacon-previews/README.md`
- Create: `scripts/stage-meshy-beacon-previews.mjs`

**Step 1: Create the public preview ignore file**

Create `public/models/beacon-previews/.gitignore`:

```gitignore
*
!.gitignore
!README.md
```

**Step 2: Create the preview README**

Create `public/models/beacon-previews/README.md`:

```markdown
# Beacon Preview Models

This directory is for local visual QA only.

Generated GLBs copied here are served by Vite but ignored by git. Do not promote
anything from this folder into `public/models/beacons/` without explicit approval.
```

**Step 3: Create the staging copy script**

Create `scripts/stage-meshy-beacon-previews.mjs`:

```js
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';

const day = process.argv[2] ?? '20260705';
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

  const glb = readdirSync(previewDir).find((name) => name.endsWith('.glb'));
  const thumb = readdirSync(previewDir).find((name) => name.endsWith('.thumb.png'));
  if (!glb) throw new Error(`Missing GLB for ${slug}`);
  if (!thumb) throw new Error(`Missing thumbnail for ${slug}`);

  const outDir = join(publicRoot, slug);
  mkdirSync(outDir, { recursive: true });
  copyFileSync(join(previewDir, glb), join(outDir, 'model.glb'));
  copyFileSync(join(previewDir, thumb), join(outDir, 'thumb.png'));

  const bytes = statSync(join(outDir, 'model.glb')).size;
  console.log(`${slug}\t${basename(glb)}\t${bytes}`);
}
```

**Step 4: Run the script**

Run:

```bash
node scripts/stage-meshy-beacon-previews.mjs 20260705
```

Expected output includes three lines:

```text
witness-axis-spire    019f308f-940c-7233-9922-906f2bf10218.glb    6191084
bhuvar-breath-gate    019f3090-827c-7214-be01-b09b8118baf2.glb    40782480
patala-memory-obelisk 019f3092-40bf-732e-bfb2-670e37d9de15.glb    21607944
```

Spacing may differ; slugs and byte counts should match.

**Step 5: Verify copied preview files are ignored**

Run:

```bash
git status --short --ignored=matching -- public/models/beacon-previews
```

Expected:

```text
?? public/models/beacon-previews/.gitignore
?? public/models/beacon-previews/README.md
!! public/models/beacon-previews/20260705/
```

**Step 6: Commit code-only preview lane**

```bash
git add public/models/beacon-previews/.gitignore public/models/beacon-previews/README.md scripts/stage-meshy-beacon-previews.mjs
git commit -m "chore: add local beacon preview staging lane"
```

## Task 2: Add Preview Asset Resolver

**Files:**
- Create: `src/worldSkin/beaconPreviewAssets.ts`
- Create: `src/worldSkin/beaconPreviewAssets.test.ts`

**Step 1: Write the failing resolver test**

Create `src/worldSkin/beaconPreviewAssets.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import {
  MESHY_BEACON_PREVIEW_ASSIGNMENTS,
  isMeshyBeaconPreviewEnabled,
  resolveMeshyBeaconPreviewAsset,
} from './beaconPreviewAssets';

describe('beaconPreviewAssets', () => {
  it('declares exactly the three local Meshy preview assignments', () => {
    expect(MESHY_BEACON_PREVIEW_ASSIGNMENTS.map((entry) => entry.slug)).toEqual([
      'witness-axis-spire',
      'bhuvar-breath-gate',
      'patala-memory-obelisk',
    ]);
  });

  it('enables previews only through the explicit query flag', () => {
    expect(isMeshyBeaconPreviewEnabled('?beaconPreview=meshy')).toBe(true);
    expect(isMeshyBeaconPreviewEnabled('?foo=bar&beaconPreview=meshy')).toBe(true);
    expect(isMeshyBeaconPreviewEnabled('?beaconPreview=off')).toBe(false);
    expect(isMeshyBeaconPreviewEnabled('')).toBe(false);
  });

  it('maps the first three generated beacon orders to preview GLBs only when enabled', () => {
    expect(resolveMeshyBeaconPreviewAsset('beacon-0', 1, '?beaconPreview=meshy')).toEqual({
      slug: 'witness-axis-spire',
      path: '/models/beacon-previews/20260705/witness-axis-spire/model.glb',
      label: 'Witness Axis Spire',
    });

    expect(resolveMeshyBeaconPreviewAsset('beacon-1', 2, '?beaconPreview=meshy')?.slug).toBe(
      'bhuvar-breath-gate',
    );
    expect(resolveMeshyBeaconPreviewAsset('beacon-2', 3, '?beaconPreview=meshy')?.slug).toBe(
      'patala-memory-obelisk',
    );
    expect(resolveMeshyBeaconPreviewAsset('beacon-3', 4, '?beaconPreview=meshy')).toBeNull();
    expect(resolveMeshyBeaconPreviewAsset('beacon-0', 1, '')).toBeNull();
  });
});
```

**Step 2: Run test to verify it fails**

Run:

```bash
npm run test -- src/worldSkin/beaconPreviewAssets.test.ts
```

Expected: FAIL with module not found.

**Step 3: Implement the preview resolver**

Create `src/worldSkin/beaconPreviewAssets.ts`:

```ts
export type MeshyBeaconPreviewSlug =
  | 'witness-axis-spire'
  | 'bhuvar-breath-gate'
  | 'patala-memory-obelisk';

export type MeshyBeaconPreviewAsset = {
  slug: MeshyBeaconPreviewSlug;
  label: string;
  path: string;
};

export const MESHY_BEACON_PREVIEW_DAY = '20260705';

export const MESHY_BEACON_PREVIEW_ASSIGNMENTS = [
  {
    order: 1,
    slug: 'witness-axis-spire',
    label: 'Witness Axis Spire',
  },
  {
    order: 2,
    slug: 'bhuvar-breath-gate',
    label: 'Bhuvar Breath Gate',
  },
  {
    order: 3,
    slug: 'patala-memory-obelisk',
    label: 'Patala Memory Obelisk',
  },
] as const;

function currentSearch(): string {
  if (typeof window === 'undefined') return '';
  return window.location.search;
}

export function isMeshyBeaconPreviewEnabled(search = currentSearch()): boolean {
  return new URLSearchParams(search).get('beaconPreview') === 'meshy';
}

export function resolveMeshyBeaconPreviewAsset(
  _beaconId: string,
  order?: number,
  search = currentSearch(),
): MeshyBeaconPreviewAsset | null {
  if (!isMeshyBeaconPreviewEnabled(search)) return null;
  if (!Number.isFinite(order)) return null;

  const assignment = MESHY_BEACON_PREVIEW_ASSIGNMENTS.find((entry) => entry.order === order);
  if (!assignment) return null;

  return {
    slug: assignment.slug,
    label: assignment.label,
    path: `/models/beacon-previews/${MESHY_BEACON_PREVIEW_DAY}/${assignment.slug}/model.glb`,
  };
}
```

**Step 4: Run test to verify it passes**

Run:

```bash
npm run test -- src/worldSkin/beaconPreviewAssets.test.ts
```

Expected: PASS.

**Step 5: Commit**

```bash
git add src/worldSkin/beaconPreviewAssets.ts src/worldSkin/beaconPreviewAssets.test.ts
git commit -m "feat: add meshy beacon preview resolver"
```

## Task 3: Wire Preview Assets Into BeaconArtifact

**Files:**
- Modify: `src/components/beacon/BeaconArtifact.tsx`
- Modify: `src/components/beacon/BeaconArtifact.test.tsx`
- Read: `src/worldSkin/beaconPreviewAssets.ts`

**Step 1: Extend BeaconArtifact tests**

Add this test to `src/components/beacon/BeaconArtifact.test.tsx`:

```tsx
it('loads local Meshy preview GLBs when the explicit preview query flag is present', () => {
  mocks.useGLTF.mockClear();
  window.history.replaceState(null, '', '/p/harshita?beaconPreview=meshy');

  render(<BeaconArtifact beaconId="beacon-0" order={1} state="dormant" />);

  expect(mocks.useGLTF).toHaveBeenCalledWith(
    '/models/beacon-previews/20260705/witness-axis-spire/model.glb',
  );
});

it('falls back to canonical section GLBs when the preview query flag is absent', () => {
  mocks.useGLTF.mockClear();
  window.history.replaceState(null, '', '/p/harshita');

  render(<BeaconArtifact beaconId="beacon-0" order={1} state="dormant" />);

  expect(mocks.useGLTF).toHaveBeenCalledWith('/models/beacons/part-10.glb');
});
```

**Step 2: Run tests to verify failure**

Run:

```bash
npm run test -- src/components/beacon/BeaconArtifact.test.tsx
```

Expected: FAIL because `BeaconArtifact` does not read preview assets yet.

**Step 3: Update BeaconArtifact imports**

In `src/components/beacon/BeaconArtifact.tsx`, add:

```ts
import { resolveMeshyBeaconPreviewAsset } from '../../worldSkin/beaconPreviewAssets';
```

**Step 4: Update exported component logic**

Replace the top-level `BeaconArtifact` body with:

```tsx
export function BeaconArtifact({ beaconId, order, state }: BeaconArtifactProps) {
  const sectionId = useMemo(() => resolveSectionId(beaconId, order), [beaconId, order]);
  const previewAsset = useMemo(
    () => resolveMeshyBeaconPreviewAsset(beaconId, order),
    [beaconId, order],
  );
  const profile = resolveBeaconAssetProfile(sectionId);

  if (previewAsset) {
    return (
      <BeaconLandmarkArtifact
        assetPath={previewAsset.path}
        sectionId={sectionId}
        state={state}
      />
    );
  }

  if (profile.renderLayer !== 'primaryArtifact') return null;

  return (
    <BeaconLandmarkArtifact
      assetPath={`/models/beacons/${sectionId}.glb`}
      sectionId={sectionId}
      state={state}
    />
  );
}
```

**Step 5: Update BeaconLandmarkArtifact props**

Change the child props:

```ts
interface BeaconLandmarkArtifactProps {
  assetPath: string;
  sectionId: SectionId;
  state: BeaconState;
}
```

Then update the function signature and `useGLTF` line:

```tsx
function BeaconLandmarkArtifact({ assetPath, sectionId, state }: BeaconLandmarkArtifactProps) {
  const gltf = useGLTF(assetPath);
  // existing clone/material/useFrame implementation remains unchanged
}
```

Remove the old local `gltfPath` constant.

**Step 6: Run focused tests**

Run:

```bash
npm run test -- src/worldSkin/beaconPreviewAssets.test.ts src/components/beacon/BeaconArtifact.test.tsx
```

Expected: PASS.

**Step 7: Commit**

```bash
git add src/worldSkin/beaconPreviewAssets.ts src/worldSkin/beaconPreviewAssets.test.ts src/components/beacon/BeaconArtifact.tsx src/components/beacon/BeaconArtifact.test.tsx
git commit -m "feat: render meshy beacon previews behind query flag"
```

## Task 4: Add Local Visual QA Notes

**Files:**
- Create: `docs/assets/meshy-beacon-preview-qa.md`
- Read: `.meshy-staging/beacons/20260705/inspection-summary.md`

**Step 1: Create visual QA checklist**

Create `docs/assets/meshy-beacon-preview-qa.md`:

```markdown
# Meshy Beacon Preview QA

## Local URL

Run the app, then open:

```text
http://127.0.0.1:5174/p/harshita?beaconPreview=meshy
```

## What The Preview Flag Does

`?beaconPreview=meshy` swaps only the first three beacon artifacts:

- Beacon order 1 -> `witness-axis-spire`
- Beacon order 2 -> `bhuvar-breath-gate`
- Beacon order 3 -> `patala-memory-obelisk`

Beacon locations, labels, content, proximity state, HUD behavior, and asset viewer behavior still come from `WorldConfig`.

## Review Questions

- Does the silhouette read clearly from walking distance?
- Does it feel like Noesis rather than generic fantasy decor?
- Does it sit in the field as a grounded loka landmark?
- Does the existing BeaconMaterial repaint help enough, or does the model need texture/material work?
- Is the file size and mesh density acceptable after optimization, or should it be rerun?

## Current Known Blockers

- `bhuvar-breath-gate` is far above the size budget and reads too ornate.
- `patala-memory-obelisk` is above the size budget.
- All three previews are materially gray before app material override.
```

**Step 2: Verify doc diff**

Run:

```bash
git diff -- docs/assets/meshy-beacon-preview-qa.md
```

Expected: text-only documentation.

**Step 3: Commit**

```bash
git add docs/assets/meshy-beacon-preview-qa.md
git commit -m "docs: add meshy beacon preview qa guide"
```

## Task 5: Full Verification Before Local Run

**Files:**
- Test: `src/worldSkin/beaconPreviewAssets.test.ts`
- Test: `src/components/beacon/BeaconArtifact.test.tsx`
- Verify: `public/models/beacons/`

**Step 1: Run focused tests**

Run:

```bash
npm run test -- src/worldSkin/beaconPreviewAssets.test.ts src/components/beacon/BeaconArtifact.test.tsx src/worldSkin/beaconAssetProfiles.test.ts src/worldSkin/lokaSkin.test.ts
```

Expected: PASS.

**Step 2: Run typecheck**

Run:

```bash
npm run typecheck
```

Expected: PASS.

**Step 3: Run lint**

Run:

```bash
npm run lint
```

Expected: PASS.

**Step 4: Run build**

Run:

```bash
npm run build
```

Expected: PASS.

**Step 5: Verify canonical public beacons are untouched**

Run:

```bash
git diff --name-only -- public/models/beacons
git ls-files -z | perl -0ne 'chomp; print $_, "\0" if /\.(?:png|jpe?g|webp|gif|glb|gltf|hdr|ktx2|exr|mp3|m4a|wav|mp4|mov|ttf|woff2?)$/i' | xargs -0 -n 1 shasum -a 256 | LC_ALL=C sort > /tmp/noesis-meshy-preview.after
cmp -s /tmp/noesis-meshy-preview.before /tmp/noesis-meshy-preview.after && echo "tracked binary baseline unchanged"
```

Expected:

```text
tracked binary baseline unchanged
```

**Step 6: Run whitespace check**

Run:

```bash
git diff --check
```

Expected: no output.

**Step 7: Commit any verification-only docs if needed**

No commit unless a doc was updated.

## Task 6: Run Local Visual Review Server

**Files:**
- Read/serve: `public/models/beacon-previews/20260705/*/model.glb`
- Read/serve: app route `/p/harshita?beaconPreview=meshy`

**Step 1: Ensure preview binaries are copied**

Run:

```bash
node scripts/stage-meshy-beacon-previews.mjs 20260705
```

Expected: three copied model lines.

**Step 2: Verify Vite can serve each preview model**

Start server:

```bash
npm run dev -- --host 127.0.0.1 --port 5174
```

Keep this process running.

In another terminal, run:

```bash
curl -I http://127.0.0.1:5174/models/beacon-previews/20260705/witness-axis-spire/model.glb
curl -I http://127.0.0.1:5174/models/beacon-previews/20260705/bhuvar-breath-gate/model.glb
curl -I http://127.0.0.1:5174/models/beacon-previews/20260705/patala-memory-obelisk/model.glb
```

Expected: each returns `HTTP/1.1 200 OK`.

**Step 3: Open the visual QA route**

Open:

```text
http://127.0.0.1:5174/p/harshita?beaconPreview=meshy
```

Expected:

- The app loads normally.
- First three beacon positions remain unchanged.
- First three beacon artifacts load from `/models/beacon-previews/20260705/.../model.glb`.
- Remaining beacons still load from `/models/beacons/*.glb`.
- Beacon proximity, labels, clicks, HUD, and viewer still work.

**Step 4: Ask for manual feedback**

Ask Shesh to visually test:

- Keep/reject each candidate.
- Which candidate needs remesh/optimization.
- Which candidate needs a stricter Meshy rerun.
- Whether the query-flag preview mode should remain for future asset trials.

**Step 5: Commit**

No commit. Server runtime and ignored preview binaries are local-only.

## Task 7: Feedback Routing After Visual Test

**Files:**
- Potential modify: `docs/assets/meshy-beacon-preview-qa.md`
- Potential modify: `.meshy-staging/beacons/20260705/inspection-summary.md` (ignored)
- Potential future modify: `src/worldSkin/beaconAssetProfiles.ts`

**Step 1: Record feedback**

If feedback is about the local previews only, append it to ignored staging:

```bash
$EDITOR .meshy-staging/beacons/20260705/inspection-summary.md
```

If feedback becomes a durable asset decision, update:

```bash
docs/assets/meshy-beacon-preview-qa.md
```

**Step 2: Route decisions**

Use this table:

| Feedback | Next action |
| --- | --- |
| Candidate rejected visually | Keep staged record; do not promote. |
| Candidate silhouette accepted but too heavy | Run remesh/post-process plan before promotion. |
| Candidate material identity weak | Keep app material override; consider refine/retexture only if geometry is accepted. |
| Candidate accepted for production | Create a new binary-promotion plan; do not copy into `public/models/beacons` in this pass. |

**Step 3: Commit durable feedback docs only**

```bash
git add docs/assets/meshy-beacon-preview-qa.md
git commit -m "docs: record meshy beacon preview feedback"
```

Do not commit `.meshy-staging/` or preview GLBs.

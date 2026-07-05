# Beacon Asset Profile And Meshy Pilot Implementation Plan

> **For Codex:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Separate beacon location, asset role, and Meshy generation so FalseEarth beacons read as grounded loka-field landmarks instead of primitive UI geometry or flat decorative pickups.

**Architecture:** Keep `world-config.json` and generated `WorldConfig` as the source of truth for beacon placement. Add a source-level beacon asset profile gate that decides which existing GLBs can render as primary landmarks, which existing GLBs become seals/registers, and which semantic gaps should be generated through Meshy into staging only. Meshy output is never written directly to `public/models/beacons`; accepted assets are promoted only after inspection and manual approval.

**Tech Stack:** React 19, TypeScript, Vite 7, Three.js/WebGPU, React Three Fiber, Three TSL, Zustand, Vitest, ESLint, Meshy CLI at `~/.claude/skills/Meshy/Tools/meshy.ts`, Bun.

---

## Required Skills

- @dispatching-parallel-agents: already used for read-only asset-role, code-integration, and Meshy-pipeline audits.
- @writing-plans: this document is the implementation handoff.
- @Meshy: use `~/.claude/skills/Meshy/Workflows/Generate3D.md` only when the plan reaches the approved pilot generation task.
- @superpowers:executing-plans: required when executing this plan.

## Non-Destructive Contract

- Source of truth for beacon locations remains `world-config.json` / generated `WorldConfig`.
- Do not change beacon coordinates.
- Do not edit `public/models/beacons` during Tasks 0-5.
- Do not overwrite any existing GLB.
- Meshy output goes into `.meshy-staging/beacons/YYYYMMDD/<slug>/`.
- Every generated Meshy URL must be downloaded immediately because URLs expire.
- Only promote generated GLBs after Shesh approves the staged candidate.
- Manual visual feedback is the visual acceptance gate; do not add screenshot or visual E2E automation unless requested later.

## Current Findings

Existing GLBs:

- `public/models/beacons` contains 18 GLBs.
- `SECTION_IDS` currently covers 16 canonical section ids.
- `cover-alt-1` and `cover-alt-2` exist but are unused.
- Current generated sequence is `part-10, part-8, part-9, part-4, part-11, part-3, closing, cover, part-1, part-7`.

Asset-role audit:

| Asset | Role | Decision |
|---|---|---|
| `part-10` | Faceted hand | Keep as lead landmark |
| `part-8` | World-tree / branching axis | Keep as lead landmark |
| `part-9` | DNA helix | Keep as lead landmark |
| `part-4` | Compass / axis relic | Keep as lead landmark |
| `part-11` | Geode / crystal basin | Keep as lead landmark |
| `part-3` | Teal crystal polyhedron | Keep as lead landmark |
| `part-7` | Emerald-gold staff | Keep as lead landmark |
| `cover` | Brand sigil / sky mandala | Demote from anonymous lead |
| `closing` | Rose/vortex closure seal | Demote from anonymous lead |
| `part-1` | Flat vortex seal | Demote from anonymous lead |
| `part-2` | Sri-yantra ground seal | Keep demoted |
| `part-5` | Heavy mandala disc | Keep demoted |
| `part-6` | Organic seed/blob | Mark weak / replace |
| `witness-layer` | Aperture / sky seal | Keep demoted |
| `compendium` | Tablet / hidden register | Keep demoted |
| `quine` | Recursive ring / hidden register | Keep demoted |
| `cover-alt-1` | Unused cover variant | Do not lead |
| `cover-alt-2` | Unused cover variant | Do not lead |

Meshy generation candidates:

- `witness-axis-spire`
- `bhuvar-breath-gate`
- `svar-attention-threshold`
- `patala-memory-obelisk`
- `quine-return-engine`
- Optional: `compendium-reliquary`

Do not generate more flat mandala discs, cover/logo variants, generic lotus motifs, generic third-eye motifs, or replacements for the seven current strong silhouettes.

## Task 0: Baseline Safety

**Files:**
- Read: `git status`
- Read: `public/models/beacons/*.glb`
- Read: `~/.claude/skills/Meshy/SKILL.md`
- Read: `~/.claude/skills/Meshy/Workflows/Generate3D.md`
- Read: `~/.claude/skills/Meshy/Gotchas.md`

**Step 1: Confirm worktree state**

Run:

```bash
git status --short --branch
```

Expected: existing unrelated working-tree changes are visible and preserved.

**Step 2: Create binary baseline**

Run:

```bash
git ls-files -z | perl -0ne 'chomp; print $_, "\0" if /\.(?:png|jpe?g|webp|gif|glb|gltf|hdr|ktx2|exr|mp3|m4a|wav|mp4|mov|ttf|woff2?)$/i' | xargs -0 -n 1 shasum -a 256 | LC_ALL=C sort > /tmp/noesis-beacon-assets.before
shasum -a 256 /tmp/noesis-beacon-assets.before
git diff --name-only -- public
```

Expected: baseline file exists; `git diff --name-only -- public` prints nothing.

**Step 3: Confirm Meshy access without generating**

Run:

```bash
bun ~/.claude/skills/Meshy/Tools/meshy.ts balance --json
```

Expected: command returns a numeric balance. Do not log API keys.

**Step 4: Commit**

No commit for Task 0.

## Task 1: Add Beacon Asset Profile Contract

**Files:**
- Create: `src/worldSkin/beaconAssetProfiles.ts`
- Create: `src/worldSkin/beaconAssetProfiles.test.ts`
- Read: `src/worldSkin/lokaSkin.ts`

**Step 1: Write the failing test**

Create `src/worldSkin/beaconAssetProfiles.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { SECTION_IDS } from './lokaSkin';
import {
  BEACON_ASSET_PROFILES,
  PRIMARY_LANDMARK_SECTION_SEQUENCE,
  PLANNED_MESHY_BEACON_SLUGS,
  resolvePrimaryBeaconSectionId,
} from './beaconAssetProfiles';

describe('beaconAssetProfiles', () => {
  it('profiles every canonical section id', () => {
    expect(Object.keys(BEACON_ASSET_PROFILES).sort()).toEqual([...SECTION_IDS].sort());
  });

  it('keeps only spatial landmarks in the generated lead sequence', () => {
    expect(PRIMARY_LANDMARK_SECTION_SEQUENCE).toEqual([
      'part-10',
      'part-8',
      'part-9',
      'part-4',
      'part-11',
      'part-3',
      'part-7',
    ]);

    for (const sectionId of PRIMARY_LANDMARK_SECTION_SEQUENCE) {
      expect(BEACON_ASSET_PROFILES[sectionId].role).toBe('landmark');
      expect(BEACON_ASSET_PROFILES[sectionId].leadEligible).toBe(true);
    }
  });

  it('keeps flat seals and weak assets out of anonymous generated leads', () => {
    expect(PRIMARY_LANDMARK_SECTION_SEQUENCE).not.toContain('cover');
    expect(PRIMARY_LANDMARK_SECTION_SEQUENCE).not.toContain('closing');
    expect(PRIMARY_LANDMARK_SECTION_SEQUENCE).not.toContain('part-1');
    expect(PRIMARY_LANDMARK_SECTION_SEQUENCE).not.toContain('part-5');
    expect(PRIMARY_LANDMARK_SECTION_SEQUENCE).not.toContain('part-6');
    expect(PRIMARY_LANDMARK_SECTION_SEQUENCE).not.toContain('witness-layer');
    expect(PRIMARY_LANDMARK_SECTION_SEQUENCE).not.toContain('compendium');
    expect(PRIMARY_LANDMARK_SECTION_SEQUENCE).not.toContain('quine');
  });

  it('resolves generated beacon order through the primary landmark sequence', () => {
    expect(resolvePrimaryBeaconSectionId('beacon-0', 1)).toBe('part-10');
    expect(resolvePrimaryBeaconSectionId('beacon-1', 2)).toBe('part-8');
    expect(resolvePrimaryBeaconSectionId('beacon-2', 3)).toBe('part-9');
    expect(resolvePrimaryBeaconSectionId('beacon-6', 7)).toBe('part-7');
    expect(resolvePrimaryBeaconSectionId('beacon-7', 8)).toBe('part-10');
  });

  it('declares Meshy candidates without adding them to public yet', () => {
    expect(PLANNED_MESHY_BEACON_SLUGS).toEqual([
      'witness-axis-spire',
      'bhuvar-breath-gate',
      'svar-attention-threshold',
      'patala-memory-obelisk',
      'quine-return-engine',
      'compendium-reliquary',
    ]);
  });
});
```

**Step 2: Run the test and verify it fails**

Run:

```bash
npm run test -- src/worldSkin/beaconAssetProfiles.test.ts
```

Expected: FAIL with module not found.

**Step 3: Implement the profile contract**

Create `src/worldSkin/beaconAssetProfiles.ts`:

```ts
import { SECTION_IDS, type SectionId } from './lokaSkin';

export type BeaconAssetRole =
  | 'landmark'
  | 'groundSeal'
  | 'skySeal'
  | 'hiddenRegister'
  | 'generatedCandidate'
  | 'weakReplace';

export type BeaconRenderLayer = 'primaryArtifact' | 'groundSeal' | 'skySeal' | 'hidden';

export type BeaconAssetProfile = {
  sectionId: SectionId;
  label: string;
  role: BeaconAssetRole;
  renderLayer: BeaconRenderLayer;
  leadEligible: boolean;
  lokaBandHint: 'subsurface' | 'embodied' | 'breath' | 'attention' | 'witness';
  note: string;
};

export const BEACON_ASSET_PROFILES: Record<SectionId, BeaconAssetProfile> = {
  cover: {
    sectionId: 'cover',
    label: 'Brand sigil seal',
    role: 'skySeal',
    renderLayer: 'skySeal',
    leadEligible: false,
    lokaBandHint: 'witness',
    note: 'Keep for authored cover moments; do not use as anonymous field landmark.',
  },
  'witness-layer': {
    sectionId: 'witness-layer',
    label: 'Witness aperture',
    role: 'skySeal',
    renderLayer: 'skySeal',
    leadEligible: false,
    lokaBandHint: 'witness',
    note: 'Flat aperture reads as diagram, not primary POI.',
  },
  compendium: {
    sectionId: 'compendium',
    label: 'Compendium tablet',
    role: 'hiddenRegister',
    renderLayer: 'hidden',
    leadEligible: false,
    lokaBandHint: 'breath',
    note: 'Use as register/tablet only after authored reveal.',
  },
  'part-1': {
    sectionId: 'part-1',
    label: 'Vortex seal',
    role: 'groundSeal',
    renderLayer: 'groundSeal',
    leadEligible: false,
    lokaBandHint: 'subsurface',
    note: 'Flat disc should sit as seal, not float as object.',
  },
  'part-2': {
    sectionId: 'part-2',
    label: 'Sri-yantra ground seal',
    role: 'groundSeal',
    renderLayer: 'groundSeal',
    leadEligible: false,
    lokaBandHint: 'attention',
    note: 'Decorative geometric seal; keep grounded.',
  },
  'part-3': {
    sectionId: 'part-3',
    label: 'Crystal polyhedron',
    role: 'landmark',
    renderLayer: 'primaryArtifact',
    leadEligible: true,
    lokaBandHint: 'subsurface',
    note: 'Good volumetric landmark.',
  },
  'part-4': {
    sectionId: 'part-4',
    label: 'Compass axis relic',
    role: 'landmark',
    renderLayer: 'primaryArtifact',
    leadEligible: true,
    lokaBandHint: 'attention',
    note: 'Strong orientation silhouette.',
  },
  'part-5': {
    sectionId: 'part-5',
    label: 'Mandala disc',
    role: 'groundSeal',
    renderLayer: 'groundSeal',
    leadEligible: false,
    lokaBandHint: 'attention',
    note: 'Too disc-like for anonymous lead.',
  },
  'part-6': {
    sectionId: 'part-6',
    label: 'Organic seed blob',
    role: 'weakReplace',
    renderLayer: 'hidden',
    leadEligible: false,
    lokaBandHint: 'breath',
    note: 'Weak silhouette; replace through Meshy if semantic slot needs it.',
  },
  'part-7': {
    sectionId: 'part-7',
    label: 'Emerald staff',
    role: 'landmark',
    renderLayer: 'primaryArtifact',
    leadEligible: true,
    lokaBandHint: 'embodied',
    note: 'Vertical landmark, keep in lead sequence.',
  },
  'part-8': {
    sectionId: 'part-8',
    label: 'World tree',
    role: 'landmark',
    renderLayer: 'primaryArtifact',
    leadEligible: true,
    lokaBandHint: 'subsurface',
    note: 'Excellent branching landmark.',
  },
  'part-9': {
    sectionId: 'part-9',
    label: 'DNA helix',
    role: 'landmark',
    renderLayer: 'primaryArtifact',
    leadEligible: true,
    lokaBandHint: 'embodied',
    note: 'Readable pattern/rhythm landmark.',
  },
  'part-10': {
    sectionId: 'part-10',
    label: 'Faceted hand',
    role: 'landmark',
    renderLayer: 'primaryArtifact',
    leadEligible: true,
    lokaBandHint: 'attention',
    note: 'Strongest interaction landmark.',
  },
  'part-11': {
    sectionId: 'part-11',
    label: 'Crystal basin',
    role: 'landmark',
    renderLayer: 'primaryArtifact',
    leadEligible: true,
    lokaBandHint: 'breath',
    note: 'Volumetric basin/geode landmark.',
  },
  closing: {
    sectionId: 'closing',
    label: 'Rose vortex closure',
    role: 'skySeal',
    renderLayer: 'skySeal',
    leadEligible: false,
    lokaBandHint: 'witness',
    note: 'Closure seal; use as authored finale, not anonymous lead.',
  },
  quine: {
    sectionId: 'quine',
    label: 'Recursive ring',
    role: 'hiddenRegister',
    renderLayer: 'hidden',
    leadEligible: false,
    lokaBandHint: 'embodied',
    note: 'Recursive register; needs replacement for primary quine landmark.',
  },
};

export const PRIMARY_LANDMARK_SECTION_SEQUENCE = [
  'part-10',
  'part-8',
  'part-9',
  'part-4',
  'part-11',
  'part-3',
  'part-7',
] as const satisfies readonly SectionId[];

export const PLANNED_MESHY_BEACON_SLUGS = [
  'witness-axis-spire',
  'bhuvar-breath-gate',
  'svar-attention-threshold',
  'patala-memory-obelisk',
  'quine-return-engine',
  'compendium-reliquary',
] as const;

function hashString(value: string): number {
  let hash = 5381;
  for (let i = 0; i < value.length; i += 1) {
    hash = ((hash << 5) + hash + value.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function seedFromBeaconId(beaconId: string): number | null {
  const match = /^beacon-(\d+)$/.exec(beaconId);
  if (!match) return null;
  return Number.parseInt(match[1], 10);
}

export function resolveBeaconAssetProfile(sectionId: SectionId): BeaconAssetProfile {
  return BEACON_ASSET_PROFILES[sectionId];
}

export function resolvePrimaryBeaconSectionId(beaconId: string, order?: number): SectionId {
  if ((SECTION_IDS as readonly string[]).includes(beaconId)) return beaconId as SectionId;
  const seed = Number.isFinite(order)
    ? Math.max(1, Math.floor(order as number)) - 1
    : seedFromBeaconId(beaconId) ?? hashString(beaconId);
  const index =
    ((seed % PRIMARY_LANDMARK_SECTION_SEQUENCE.length) + PRIMARY_LANDMARK_SECTION_SEQUENCE.length) %
    PRIMARY_LANDMARK_SECTION_SEQUENCE.length;
  return PRIMARY_LANDMARK_SECTION_SEQUENCE[index];
}
```

**Step 4: Run tests**

Run:

```bash
npm run test -- src/worldSkin/beaconAssetProfiles.test.ts
```

Expected: PASS.

**Step 5: Commit**

```bash
git add src/worldSkin/beaconAssetProfiles.ts src/worldSkin/beaconAssetProfiles.test.ts
git commit -m "feat: add beacon asset profile contract"
```

## Task 2: Route Existing Section Resolution Through Profiles

**Files:**
- Modify: `src/worldSkin/lokaSkin.ts`
- Modify: `src/worldSkin/lokaSkin.test.ts`
- Modify: `src/components/beacon/sectionColors.ts`
- Test: `src/components/beacon/sectionColors.test.ts`

**Step 1: Update tests for seven-lead sequence**

In `src/worldSkin/lokaSkin.test.ts`, update generated resolution expectations:

```ts
expect(resolveSectionId('beacon-0', 1)).toBe('part-10');
expect(resolveSectionId('beacon-1', 2)).toBe('part-8');
expect(resolveSectionId('beacon-2', 3)).toBe('part-9');
expect(resolveSectionId('beacon-6', 7)).toBe('part-7');
expect(resolveSectionId('beacon-7', 8)).toBe('part-10');
```

Add an assertion that `cover`, `closing`, and `part-1` are not anonymous generated leads.

**Step 2: Run tests and verify failure**

Run:

```bash
npm run test -- src/worldSkin/lokaSkin.test.ts src/components/beacon/sectionColors.test.ts
```

Expected: FAIL until resolver delegates to `resolvePrimaryBeaconSectionId`.

**Step 3: Update implementation**

In `src/worldSkin/lokaSkin.ts`:

1. Remove local `GENERATED_BEACON_MODEL_SEQUENCE`.
2. Remove local `hashString` / `orderSeedFromBeaconId` if unused.
3. Import the profile resolver:

```ts
import { resolvePrimaryBeaconSectionId } from './beaconAssetProfiles';
```

4. Keep `SECTION_IDS`, colors, and loka bands in `lokaSkin.ts`.
5. Replace `resolveSectionId` body with:

```ts
export function resolveSectionId(beaconId: string, order?: number): SectionId {
  return resolvePrimaryBeaconSectionId(beaconId, order);
}
```

**Step 4: Run tests**

Run:

```bash
npm run test -- src/worldSkin/beaconAssetProfiles.test.ts src/worldSkin/lokaSkin.test.ts src/components/beacon/sectionColors.test.ts
```

Expected: PASS.

**Step 5: Commit**

```bash
git add src/worldSkin/lokaSkin.ts src/worldSkin/lokaSkin.test.ts src/components/beacon/sectionColors.ts src/components/beacon/sectionColors.test.ts
git commit -m "refactor: route beacon resolution through asset profiles"
```

## Task 3: Prevent Non-Landmark Assets From Rendering As Primary Artifacts

**Files:**
- Modify: `src/components/beacon/BeaconArtifact.tsx`
- Create: `src/components/beacon/BeaconArtifact.test.tsx`
- Modify: `src/components/Beacon.tsx`
- Test: `src/components/Beacon.test.ts`

**Step 1: Write profile-aware artifact tests**

Create `src/components/beacon/BeaconArtifact.test.tsx`:

```tsx
import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';

const useGLTF = vi.fn(() => ({ scene: { traverse: vi.fn() } }));

vi.mock('@react-three/drei', () => ({ useGLTF }));
vi.mock('@react-three/fiber', () => ({ useFrame: vi.fn() }));
vi.mock('three/addons/utils/SkeletonUtils.js', () => ({ clone: (scene: unknown) => scene }));
vi.mock('three/tsl', () => ({ uniform: (value: unknown) => ({ value }) }));
vi.mock('three/webgpu', () => ({ Mesh: class Mesh {} }));
vi.mock('./BeaconMaterial', () => ({
  BEACON_STATE_INTENSITY: { dormant: 0.2, approachable: 0.5, active: 0.9 },
  WITNESS_VIOLET: {},
  FLOW_INDIGO: {},
  SACRED_GOLD: {},
  COHERENCE_EMERALD: {},
  makeBeaconMaterial: vi.fn(() => ({})),
}));

import { BeaconArtifact } from './BeaconArtifact';

describe('BeaconArtifact', () => {
  it('loads landmark GLBs as primary artifacts', () => {
    render(<BeaconArtifact beaconId="beacon-0" order={1} state="dormant" />);
    expect(useGLTF).toHaveBeenCalledWith('/models/beacons/part-10.glb');
  });

  it('does not load demoted explicit seals as primary artifacts', () => {
    useGLTF.mockClear();
    render(<BeaconArtifact beaconId="compendium" state="dormant" />);
    expect(useGLTF).not.toHaveBeenCalled();
  });
});
```

**Step 2: Run test and verify failure**

Run:

```bash
npm run test -- src/components/beacon/BeaconArtifact.test.tsx
```

Expected: FAIL until `BeaconArtifact` checks profile role before loading.

**Step 3: Split rendering to avoid conditional `useGLTF` pitfalls**

Update `BeaconArtifact.tsx` so the exported component resolves profile first and returns separate children:

```tsx
export function BeaconArtifact({ beaconId, order, state }: BeaconArtifactProps) {
  const sectionId = useMemo(() => resolveSectionId(beaconId, order), [beaconId, order]);
  const profile = resolveBeaconAssetProfile(sectionId);

  if (profile.renderLayer !== 'primaryArtifact') {
    return null;
  }

  return <BeaconLandmarkArtifact sectionId={sectionId} state={state} />;
}
```

Then move the existing `useGLTF` code into:

```tsx
function BeaconLandmarkArtifact({ sectionId, state }: { sectionId: SectionId; state: BeaconState }) {
  const gltfPath = `/models/beacons/${sectionId}.glb`;
  const gltf = useGLTF(gltfPath);
  // existing clone/material/useFrame implementation
}
```

This keeps hooks stable because `useGLTF` lives only in the child that is actually mounted.

**Step 4: Demote visible helper primitives**

In `src/components/Beacon.tsx`:

1. Keep the shader AOE plane.
2. Lower circle/ring helper opacities so they never dominate the GLB.
3. Replace visited `torusGeometry` with the same low-opacity ground ring style, or hide it outside interaction range.
4. Keep location from `beacon.position`; do not move coordinates.

Add or update tests in `src/components/Beacon.test.ts` so helper opacity remains bounded:

```ts
expect(source).toContain('poiHelperStrength');
expect(source).not.toContain('opacity={0.85}');
```

**Step 5: Run tests**

Run:

```bash
npm run test -- src/components/beacon/BeaconArtifact.test.tsx src/components/Beacon.test.ts
```

Expected: PASS.

**Step 6: Commit**

```bash
git add src/components/beacon/BeaconArtifact.tsx src/components/beacon/BeaconArtifact.test.tsx src/components/Beacon.tsx src/components/Beacon.test.ts
git commit -m "fix: gate beacon artifacts by asset role"
```

## Task 4: Document Beacon Asset Contract V2

**Files:**
- Create: `docs/assets/beacon-asset-contract-v2.md`
- Read: `src/worldSkin/beaconAssetProfiles.ts`
- Read: `~/.claude/skills/Meshy/Workflows/Generate3D.md`

**Step 1: Create the document**

Create `docs/assets/beacon-asset-contract-v2.md`:

```markdown
# Beacon Asset Contract V2

## Purpose

Beacon locations come from `world-config.json` / generated `WorldConfig`.
Beacon visual identity comes from `src/worldSkin/beaconAssetProfiles.ts`.
Generated assets must stage before promotion.

## Roles

- `landmark`: volumetric primary POI object.
- `groundSeal`: flat diagram or mandala embedded in the terrain layer.
- `skySeal`: diagrammatic object used as witness/cartography layer.
- `hiddenRegister`: authored reveal or non-primary register.
- `weakReplace`: existing asset is not strong enough for primary use.
- `generatedCandidate`: staged Meshy output, not yet promoted.

## Current lead landmarks

- `part-10`: faceted hand
- `part-8`: world tree
- `part-9`: DNA helix
- `part-4`: compass axis relic
- `part-11`: crystal basin
- `part-3`: crystal polyhedron
- `part-7`: emerald staff

## Meshy candidates

- `witness-axis-spire`
- `bhuvar-breath-gate`
- `svar-attention-threshold`
- `patala-memory-obelisk`
- `quine-return-engine`
- `compendium-reliquary`

## Promotion Rules

Do not copy anything into `public/models/beacons` until all gates pass:

- Local GLB downloaded.
- Task JSON saved.
- Thumbnail saved when available.
- File opens in a glTF viewer.
- Target polygon count is near 12k.
- Hard polygon cap is 20k unless explicitly approved.
- Target file size is under 8 MB.
- Hard file size cap is 12 MB unless explicitly approved.
- Silhouette reads at distance.
- No generic lotus, third-eye, or decorative stock mysticism.
- Manual approval from Shesh.
```

**Step 2: Verify doc**

Run:

```bash
git diff -- docs/assets/beacon-asset-contract-v2.md
```

Expected: text-only documentation.

**Step 3: Commit**

```bash
git add docs/assets/beacon-asset-contract-v2.md
git commit -m "docs: define beacon asset contract v2"
```

## Task 5: Prepare Meshy Staging Manifest Without Generating

**Files:**
- Create: `.meshy-staging/beacons/20260705/README.md`
- Create: `.meshy-staging/beacons/20260705/manifest.json`
- Modify: `.gitignore`

**Step 1: Ensure staging is not committed accidentally**

Add to `.gitignore`:

```gitignore
.meshy-staging/
```

**Step 2: Create staging README**

Create `.meshy-staging/beacons/20260705/README.md`:

```markdown
# Meshy Beacon Pilot Staging

This folder is ignored by git.

Nothing here is production.
Generated outputs must be inspected and approved before promotion into `public/models/beacons`.
```

**Step 3: Create manifest**

Create `.meshy-staging/beacons/20260705/manifest.json`:

```json
{
  "date": "2026-07-05",
  "repo": "noesismirror-web-falseearth",
  "skill": "~/.claude/skills/Meshy/",
  "status": "planned",
  "pilot": [
    {
      "slug": "witness-axis-spire",
      "lokaBand": "witness",
      "purpose": "vertical observation landmark replacing flat witness aperture",
      "status": "not_started"
    },
    {
      "slug": "bhuvar-breath-gate",
      "lokaBand": "breath",
      "purpose": "atmospheric passage landmark with open silhouette",
      "status": "not_started"
    },
    {
      "slug": "patala-memory-obelisk",
      "lokaBand": "subsurface",
      "purpose": "deep memory pressure marker with grounded silhouette",
      "status": "not_started"
    }
  ]
}
```

**Step 4: Commit only `.gitignore`**

Do not commit `.meshy-staging`.

```bash
git add .gitignore
git commit -m "chore: ignore meshy staging outputs"
```

## Task 6: Meshy Preview Pilot Only After Approval

**Files:**
- Staging output only: `.meshy-staging/beacons/20260705/<slug>/`
- Do not modify: `public/models/beacons/`

**Step 1: Send Meshy workflow notification**

Run before using Meshy:

```bash
curl -s -X POST http://localhost:31337/notify \
  -H "Content-Type: application/json" \
  -d '{"message": "Running the Generate3D workflow in the Meshy skill to create staged beacon pilot assets"}' \
  > /dev/null 2>&1 &
```

Output:

```text
Running the **Generate3D** workflow in the **Meshy** skill to create staged beacon pilot assets...
```

**Step 2: Set variables**

Run:

```bash
ROOT="/Volumes/madara/2026/twc-vault/01-Projects/tryambakam-noesis/noesismirror-web-falseearth"
MESHY="/Users/sheshnarayaniyer/.claude/skills/Meshy/Tools/meshy.ts"
DAY="20260705"
```

**Step 3: Generate preview-only candidate**

Run one candidate at a time. Example for `witness-axis-spire`:

```bash
SLUG="witness-axis-spire"
OUT="$ROOT/.meshy-staging/beacons/$DAY/$SLUG"
mkdir -p "$OUT/preview" "$OUT/inspect"

PROMPT="Tryambakam Noesis witness axis spire, static sacred geometry field landmark, slender vertical dark brass and void black structure with subtle emerald inner light, not a temple, not a statue, not a lotus, clean strong silhouette, grounded base, game-ready prop, isolated object"

bun "$MESHY" text-to-3d \
  --prompt "$PROMPT" \
  --model meshy-6 \
  --preview-only \
  --polycount 12000 \
  --topology triangle \
  --auto-size \
  --format glb \
  --json | tee "$OUT/preview/task.json"

PREVIEW_ID="$(jq -r '.id // .result' "$OUT/preview/task.json")"

bun "$MESHY" download "$PREVIEW_ID" \
  --type text-to-3d \
  --out "$OUT/preview" \
  --json | tee "$OUT/preview/download.json"
```

Expected: GLB and task JSON exist under `.meshy-staging`, not under `public`.

**Step 4: Repeat for two more pilot candidates**

Use these prompts:

`bhuvar-breath-gate`:

```text
Tryambakam Noesis bhuvar breath gate, static open air passage landmark, wind-carved dark brass frame with void black negative space and subtle emerald/gold internal field lines, clean arch-like silhouette without religious temple details, game-ready prop, isolated object
```

`patala-memory-obelisk`:

```text
Tryambakam Noesis patala memory obelisk, grounded subterranean pressure marker, dark stone and brass vertical relic with layered strata cuts, quiet sacred gold seams and emerald internal glints, no skulls, no idols, no generic fantasy runes, clean game-ready prop, isolated object
```

**Step 5: Stop after three preview candidates**

Do not refine. Do not run a 10-asset batch.

**Step 6: Inspect local outputs**

Run for each generated GLB:

```bash
npx --yes @gltf-transform/cli inspect "$OUT/preview/"*.glb | tee "$OUT/inspect/gltf-transform-inspect.txt"
ls -lh "$OUT/preview" | tee "$OUT/inspect/files.txt"
```

Expected:

- File size target under 8 MB.
- Hard cap 12 MB unless explicitly accepted.
- Target polygon count near 12k.
- Hard cap 20k unless explicitly accepted.
- No required texture payload if using geometry-first app material.

**Step 7: Manual review checkpoint**

Open the GLB in a viewer or Blender. Ask Shesh:

- Does the silhouette read at field distance?
- Does it feel like Noesis, not generic mystical decor?
- Does it belong to a loka stratum?
- Should any candidate be refined?

**Step 8: Commit**

No commit. Staging output remains ignored.

## Task 7: Refine Only Approved Pilot Candidates

**Files:**
- Staging output only: `.meshy-staging/beacons/20260705/<slug>/refined/`

**Step 1: Use CLI refine path**

Current Meshy CLI does not expose "refine this exact preview task id". If exact preview preservation matters, add a later CLI option before spending the full batch. Otherwise rerun full text-to-3D for only approved candidates:

```bash
bun "$MESHY" text-to-3d \
  --prompt "$PROMPT" \
  --model meshy-6 \
  --polycount 12000 \
  --topology triangle \
  --auto-size \
  --format glb \
  --out "$OUT/refined" \
  --json | tee "$OUT/refined/task.json"
```

**Step 2: Inspect refined GLB**

Run:

```bash
npx --yes @gltf-transform/cli inspect "$OUT/refined/"*.glb | tee "$OUT/inspect/refined-inspect.txt"
ls -lh "$OUT/refined" | tee "$OUT/inspect/refined-files.txt"
```

Expected: same size and silhouette gates pass.

**Step 3: Update staging manifest**

Manually update `.meshy-staging/beacons/20260705/manifest.json` statuses for local tracking. This file remains ignored.

**Step 4: Commit**

No commit.

## Task 8: Promote Accepted Asset Metadata Before Binary Promotion

**Files:**
- Modify: `src/worldSkin/beaconAssetProfiles.ts`
- Modify: `src/worldSkin/beaconAssetProfiles.test.ts`
- Do not modify: `public/models/beacons/`

**Step 1: Write candidate metadata test**

Extend `beaconAssetProfiles.test.ts`:

```ts
it('keeps generated candidates out of primary sequence until promoted', () => {
  expect(PLANNED_MESHY_BEACON_SLUGS).toContain('witness-axis-spire');
  expect(PRIMARY_LANDMARK_SECTION_SEQUENCE).not.toContain('witness-axis-spire' as never);
});
```

**Step 2: Run tests**

Run:

```bash
npm run test -- src/worldSkin/beaconAssetProfiles.test.ts
```

Expected: PASS.

**Step 3: Commit metadata only**

```bash
git add src/worldSkin/beaconAssetProfiles.ts src/worldSkin/beaconAssetProfiles.test.ts
git commit -m "docs: track planned meshy beacon candidates"
```

## Task 9: Binary Promotion Gate

**Files:**
- Potential future create: `public/models/beacons/<approved-slug>.glb`
- Potential future modify: `src/worldSkin/beaconAssetProfiles.ts`
- Potential future modify: `src/worldSkin/beaconAssetProfiles.test.ts`

**Step 1: Require explicit approval**

Do not run this task until Shesh explicitly approves a specific staged GLB by slug.

**Step 2: Copy one accepted GLB**

Example only:

```bash
cp ".meshy-staging/beacons/20260705/witness-axis-spire/refined/<actual-file>.glb" \
  "public/models/beacons/witness-axis-spire.glb"
```

**Step 3: Extend types intentionally**

Only after binary promotion, extend the section/model type system. Preferred approach: add a separate generated asset id type instead of forcing staged assets into `SECTION_IDS` immediately.

**Step 4: Add tests**

Tests must prove:

- promoted asset path exists;
- generated candidate is eligible only after explicit profile promotion;
- existing authored section IDs still resolve;
- world-config positions remain unchanged.

**Step 5: Run full gates**

Run:

```bash
npm run test -- --run
npm run typecheck
npm run lint
npm run build
git diff --check
git diff --name-only -- public
git ls-files -z | perl -0ne 'chomp; print $_, "\0" if /\.(?:png|jpe?g|webp|gif|glb|gltf|hdr|ktx2|exr|mp3|m4a|wav|mp4|mov|ttf|woff2?)$/i' | xargs -0 -n 1 shasum -a 256 | LC_ALL=C sort > /tmp/noesis-beacon-assets.after
diff -u /tmp/noesis-beacon-assets.before /tmp/noesis-beacon-assets.after || true
```

Expected:

- tests/typecheck/lint/build pass;
- public diff shows only the explicitly approved new GLB;
- binary checksum diff matches the approved new file only.

**Step 6: Commit**

```bash
git add public/models/beacons/<approved-slug>.glb src/worldSkin/beaconAssetProfiles.ts src/worldSkin/beaconAssetProfiles.test.ts
git commit -m "feat: add approved <approved-slug> beacon asset"
```

## Task 10: Final Verification Before Full Batch

**Files:**
- Read: `docs/assets/beacon-asset-contract-v2.md`
- Read: `src/worldSkin/beaconAssetProfiles.ts`
- Read: `.meshy-staging/beacons/20260705/manifest.json`

**Step 1: Verify source gates**

Run:

```bash
npm run test -- src/worldSkin/beaconAssetProfiles.test.ts src/worldSkin/lokaSkin.test.ts src/components/beacon/sectionColors.test.ts src/components/beacon/BeaconArtifact.test.tsx src/components/Beacon.test.ts
npm run typecheck
npm run lint
git diff --check
```

Expected: PASS.

**Step 2: Verify no accidental public churn**

Run:

```bash
git diff --name-only -- public
```

Expected before promotion: no output.

Expected after approved promotion: only explicitly approved GLB paths.

**Step 3: Manual decision**

Ask Shesh:

- Are the role gates correct?
- Which staged Meshy pilot, if any, should be refined?
- Should the next batch be 3 more previews or one approved promotion?

**Step 4: Commit**

No commit unless files changed in this task.

## Execution Handoff

Plan complete. Two execution options:

1. **Subagent-Driven (this session)** - dispatch fresh subagents per disjoint task and review between tasks.
2. **Parallel Session (separate)** - open a new session with `superpowers:executing-plans` and execute the plan task-by-task.

Recommended: Subagent-Driven for Tasks 1-4, then stop for manual approval before Task 6 Meshy preview generation.

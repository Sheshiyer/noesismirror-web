# Vedic Loka World Skin Implementation Plan

> **For Codex:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Re-skin the False Earth world as a Tryambakam Noesis interpretation of loka cosmology using procedural shaders, scene tokens, and runtime uniforms while preserving existing binary assets by default.

**Architecture:** Add one central `lokaSkin` source of truth for brand palette, loka bands, section registers, material defaults, lighting, sky, effects, grass, terrain, rose, beacon, and cosmic-wave values. Existing GLB, VAT, HDR, KTX2, audio, and texture assets stay in place; the effect is delivered through code-level color registers, shader ramps, fog, bloom, and procedural cartography. Asset replacement is a separate exception path that only opens if code and shader changes cannot deliver the required visual effect.

**Tech Stack:** React 19, TypeScript, Vite 7, Three.js/WebGPU, React Three Fiber, Three TSL, Zustand, Vitest, ESLint.

---

## Required Skills

- @writing-plans: this document is the implementation handoff.
- @dispatching-parallel-agents: implementation should be split across independent code surfaces, then integrated.
- @superpowers:executing-plans: required when executing this plan.

## Current Understanding

The goal is not to decorate the scene with generic Vedic motifs. The goal is to emulate a Vedic/Puranic loka view through the existing Noesis branding language: bioluminescent but not fluorescent, architectural not ornamental, and data as sacred form.

Use the loka model as perceptual strata:

- Lower lokas: subsurface recursion, stored pattern, pressure, jewel-lit memory, not hell imagery.
- Bhu: the embodied walking plane, grass, terrain, footfall, beacon approach.
- Bhuvar: the breath atmosphere, wind, fog, drift, wavefronts, signal movement.
- Svar: attention weather, beacon activation, Sacred Gold field response.
- Mahar/Jana/Tapa/Satya: a compressed witness axis, expressed as north-star alignment, slow sky rotation, vertical coherence, and less noisy light.

Use the 14-loka vocabulary as a design compression, not a doctrinal claim. The exact lists vary by source and tradition.

## What Is Baked vs Replaceable

Do not replace these in the default implementation:

- `public/models/beacons/*.glb`: baked geometry and embedded beacon textures.
- `public/vat/Rose*.glb`, `public/vat/*_pos.exr`, `public/vat/*_nrm.png`: baked rose geometry and animation textures.
- `public/textures/starmap_2020_4k.ktx2`: baked sky map texture.
- `public/textures/potsdamer_platz_1k_nb.hdr`: baked environment map.
- `public/models/avatar/**`: avatar model and textures.
- `public/audio/**`: sound assets.

Prefer changing these code surfaces:

- `src/components/grass/core/grassControls.ts`: grass height, wind, blade color, emissive, roughness.
- `src/components/grass/core/grassMaterial.ts`: grass distance fade, glow ramp, emissive boost.
- `src/components/Terrain.tsx`: terrain base, speckle, strata color, spawn ring.
- `src/components/background/Background.tsx`: starmap intensity, rotation, north star, aura color.
- `src/components/background/Stars.tsx`: star color and density feel.
- `src/components/background/StarrySky.tsx`: add procedural field cartography.
- `src/components/Effects/useEffectsControls.ts`: bloom, tone, depth of field.
- `src/app/App.tsx`: clear color, fog, environment intensity, ambient light, tone exposure.
- `src/components/beacon/sectionColors.ts`: section color and hue-shift compatibility.
- `src/components/beacon/BeaconMaterial.ts`, `Beacon.tsx`, `BeaconArtifact.tsx`: beacon brass/emissive/AOE values.
- `src/components/Rose/hooks/useRoseUniforms.ts`, `src/components/Rose/Rose.tsx`: rose color register.
- `src/components/cosmic/*`: beam and wave weather.
- `src/core/store/gameStore.ts`: transient current world color register.

## Non-Destructive Contract

- No binary assets are edited in this plan.
- No files under `public/` are modified unless the Asset Exception Gate is explicitly approved later.
- New files are source/test/docs only.
- Existing asset URLs remain valid.
- The implementation must pass an empty binary diff check before it can be considered done.

Binary baseline before implementation:

```bash
git ls-files -z | perl -0ne 'chomp; print $_, "\0" if /\.(?:png|jpe?g|webp|gif|glb|gltf|hdr|ktx2|exr|mp3|m4a|wav|mp4|mov|ttf|woff2?)$/i' | xargs -0 -n 1 shasum -a 256 | LC_ALL=C sort > /tmp/noesis-binary.before
```

Binary verification after implementation:

```bash
git ls-files -z | perl -0ne 'chomp; print $_, "\0" if /\.(?:png|jpe?g|webp|gif|glb|gltf|hdr|ktx2|exr|mp3|m4a|wav|mp4|mov|ttf|woff2?)$/i' | xargs -0 -n 1 shasum -a 256 | LC_ALL=C sort > /tmp/noesis-binary.after
diff -u /tmp/noesis-binary.before /tmp/noesis-binary.after
git diff --name-only -- public
git diff --numstat -- '*.png' '*.jpg' '*.jpeg' '*.webp' '*.gif' '*.glb' '*.gltf' '*.hdr' '*.ktx2' '*.exr' '*.mp3' '*.m4a' '*.wav' '*.mp4' '*.mov' '*.ttf' '*.woff' '*.woff2'
```

Expected: all three commands produce no asset-change output.

## Parallel Agent Map

Use separate implementation agents only after Task 1 is merged, because every lane depends on the central token file.

- Agent A, world skin core: `src/worldSkin/lokaSkin.ts`, `src/worldSkin/lokaSkin.test.ts`.
- Agent B, ground plane: grass and terrain files only.
- Agent C, sky and atmosphere: background, stars, fog, lighting, effects only.
- Agent D, beacon/rose/cosmic register: section colors, store register, beacon, rose, cosmic only.
- Integrator: run full tests, asset diff, visual WebGPU smoke, and resolve any token-shape drift.

Avoid parallel edits to `src/worldSkin/lokaSkin.ts` after Task 1. Later agents should request token additions rather than editing their own local constants.

## Task 0: Establish Baseline Safety

**Files:**
- No source changes.
- Creates temporary files only: `/tmp/noesis-binary.before`

**Step 1: Confirm branch and worktree**

Run:

```bash
git status --short --branch
```

Expected: know the starting state before edits. If unrelated changes exist, do not revert them.

**Step 2: Record binary asset baseline**

Run:

```bash
git ls-files -z | perl -0ne 'chomp; print $_, "\0" if /\.(?:png|jpe?g|webp|gif|glb|gltf|hdr|ktx2|exr|mp3|m4a|wav|mp4|mov|ttf|woff2?)$/i' | xargs -0 -n 1 shasum -a 256 | LC_ALL=C sort > /tmp/noesis-binary.before
wc -l /tmp/noesis-binary.before
shasum -a 256 /tmp/noesis-binary.before
```

Expected: checksum file exists. The latest read-only QA baseline saw 77 tracked binary files and aggregate checksum `b7a4e4e71b6860aa980fb4456b9f86f5bbdfc058d1e1067d0a7c68459c509a3d`; if it differs, continue with the new baseline and note it.

**Step 3: Confirm no public asset diff**

Run:

```bash
git diff --name-only -- public
```

Expected: no output.

**Step 4: No commit**

Do not commit Task 0. It creates temporary verification state only.

---

## Task 1: Create Central Loka World Skin Tokens

**Files:**
- Create: `src/worldSkin/lokaSkin.ts`
- Create: `src/worldSkin/lokaSkin.test.ts`

**Step 1: Write the failing test**

Create `src/worldSkin/lokaSkin.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import {
  BRAND_PALETTE,
  LOKA_BANDS,
  LOKA_WORLD_SKIN,
  SECTION_IDS,
  SECTION_TO_HEX,
  getSectionRegister,
  hexToRgbUnit,
} from './lokaSkin';

const HEX_RE = /^#[0-9A-F]{6}$/;

describe('lokaSkin', () => {
  it('keeps the brand palette as valid hex colors', () => {
    expect(BRAND_PALETTE).toMatchObject({
      witnessViolet: '#2D0050',
      flowIndigo: '#0B50FB',
      sacredGold: '#C5A017',
      coherenceEmerald: '#10B5A7',
      voidBlack: '#070B1D',
      parchment: '#F0EDE3',
      mutedSilver: '#8A9BA8',
      deepSurface: '#0E1428',
    });

    for (const value of Object.values(BRAND_PALETTE)) {
      expect(value).toMatch(HEX_RE);
    }
  });

  it('compresses loka cosmology into five renderable bands', () => {
    expect(LOKA_BANDS.map((band) => band.id)).toEqual([
      'subsurface',
      'embodied',
      'breath',
      'attention',
      'witness',
    ]);
    expect(LOKA_BANDS.flatMap((band) => band.lokas)).toHaveLength(14);
  });

  it('maps every existing section id to a deterministic register', () => {
    expect(SECTION_IDS).toHaveLength(16);

    for (const sectionId of SECTION_IDS) {
      const register = getSectionRegister(sectionId);
      expect(register.sectionId).toBe(sectionId);
      expect(register.colorHex).toBe(SECTION_TO_HEX[sectionId]);
      expect(register.colorHex).toMatch(HEX_RE);
      expect(Number.isFinite(register.hueShift)).toBe(true);
      expect(register.bandId).toMatch(/^(subsurface|embodied|breath|attention|witness)$/);
    }
  });

  it('does not introduce binary asset paths into the skin contract', () => {
    const serialized = JSON.stringify(LOKA_WORLD_SKIN);
    expect(serialized).not.toMatch(/\.(png|jpe?g|webp|gif|glb|gltf|hdr|ktx2|exr|mp3|m4a|wav|mp4|mov|ttf|woff2?)/i);
  });

  it('converts hex colors to unit rgb tuples', () => {
    expect(hexToRgbUnit('#000000')).toEqual([0, 0, 0]);
    expect(hexToRgbUnit('#FFFFFF')).toEqual([1, 1, 1]);
    expect(hexToRgbUnit(BRAND_PALETTE.coherenceEmerald)).toEqual([
      16 / 255,
      181 / 255,
      167 / 255,
    ]);
  });
});
```

**Step 2: Run test to verify it fails**

Run:

```bash
npm run test -- src/worldSkin/lokaSkin.test.ts
```

Expected: FAIL with module not found for `src/worldSkin/lokaSkin.ts`.

**Step 3: Create the token file**

Create `src/worldSkin/lokaSkin.ts`:

```ts
export const BRAND_PALETTE = {
  witnessViolet: '#2D0050',
  flowIndigo: '#0B50FB',
  sacredGold: '#C5A017',
  coherenceEmerald: '#10B5A7',
  voidBlack: '#070B1D',
  parchment: '#F0EDE3',
  mutedSilver: '#8A9BA8',
  deepSurface: '#0E1428',
  terrainParchment: '#A89E88',
} as const;

export const SECTION_IDS = [
  'cover',
  'witness-layer',
  'compendium',
  'part-1',
  'part-2',
  'part-3',
  'part-4',
  'part-5',
  'part-6',
  'part-7',
  'part-8',
  'part-9',
  'part-10',
  'part-11',
  'closing',
  'quine',
] as const;

export type SectionId = typeof SECTION_IDS[number];

export const LOKA_BANDS = [
  {
    id: 'subsurface',
    label: 'Patala substrate',
    lokas: ['Atala', 'Vitala', 'Sutala', 'Talatala', 'Mahatala', 'Rasatala', 'Patala'],
    meaning: 'stored pattern, friction, pressure, hidden architecture',
    palette: {
      base: BRAND_PALETTE.voidBlack,
      accent: BRAND_PALETTE.witnessViolet,
      glint: BRAND_PALETTE.sacredGold,
    },
  },
  {
    id: 'embodied',
    label: 'Bhu field',
    lokas: ['Bhu'],
    meaning: 'terrain, grass, footfall, proximity, material embodiment',
    palette: {
      base: BRAND_PALETTE.terrainParchment,
      accent: BRAND_PALETTE.coherenceEmerald,
      glint: BRAND_PALETTE.sacredGold,
    },
  },
  {
    id: 'breath',
    label: 'Bhuvar atmosphere',
    lokas: ['Bhuvar'],
    meaning: 'wind, drift, fog, wavefront, breath between matter and sky',
    palette: {
      base: BRAND_PALETTE.deepSurface,
      accent: BRAND_PALETTE.flowIndigo,
      glint: BRAND_PALETTE.coherenceEmerald,
    },
  },
  {
    id: 'attention',
    label: 'Svar weather',
    lokas: ['Svar'],
    meaning: 'beacon activation, gold attention, luminous state change',
    palette: {
      base: BRAND_PALETTE.deepSurface,
      accent: BRAND_PALETTE.sacredGold,
      glint: BRAND_PALETTE.parchment,
    },
  },
  {
    id: 'witness',
    label: 'Mahar-Satya witness axis',
    lokas: ['Mahar', 'Jana', 'Tapa', 'Satya'],
    meaning: 'north star, observation, vertical coherence, quiet upper field',
    palette: {
      base: BRAND_PALETTE.voidBlack,
      accent: BRAND_PALETTE.witnessViolet,
      glint: BRAND_PALETTE.mutedSilver,
    },
  },
] as const;

export type LokaBandId = typeof LOKA_BANDS[number]['id'];

export const SECTION_TO_HEX: Record<SectionId, string> = {
  'cover': BRAND_PALETTE.sacredGold,
  'witness-layer': BRAND_PALETTE.witnessViolet,
  'compendium': BRAND_PALETTE.flowIndigo,
  'part-1': BRAND_PALETTE.coherenceEmerald,
  'part-2': BRAND_PALETTE.sacredGold,
  'part-3': BRAND_PALETTE.witnessViolet,
  'part-4': BRAND_PALETTE.sacredGold,
  'part-5': BRAND_PALETTE.sacredGold,
  'part-6': BRAND_PALETTE.flowIndigo,
  'part-7': BRAND_PALETTE.coherenceEmerald,
  'part-8': BRAND_PALETTE.witnessViolet,
  'part-9': BRAND_PALETTE.coherenceEmerald,
  'part-10': BRAND_PALETTE.sacredGold,
  'part-11': BRAND_PALETTE.flowIndigo,
  'closing': BRAND_PALETTE.witnessViolet,
  'quine': BRAND_PALETTE.coherenceEmerald,
};

export const SECTION_TO_BAND: Record<SectionId, LokaBandId> = {
  'cover': 'attention',
  'witness-layer': 'witness',
  'compendium': 'breath',
  'part-1': 'embodied',
  'part-2': 'attention',
  'part-3': 'subsurface',
  'part-4': 'attention',
  'part-5': 'attention',
  'part-6': 'breath',
  'part-7': 'embodied',
  'part-8': 'subsurface',
  'part-9': 'embodied',
  'part-10': 'attention',
  'part-11': 'breath',
  'closing': 'witness',
  'quine': 'embodied',
};

export type WorldColorRegister = {
  sectionId: SectionId;
  bandId: LokaBandId;
  colorHex: string;
  hueShift: number;
};

export const LOKA_WORLD_SKIN = {
  grass: {
    bladeHeightMin: 0.42,
    bladeHeightMax: 0.82,
    baseColor: BRAND_PALETTE.voidBlack,
    tipColor: BRAND_PALETTE.coherenceEmerald,
    emissive: BRAND_PALETTE.coherenceEmerald,
    roughness: 0.42,
    metalness: 0.32,
    windSpeed: 0.29,
    windStrength: 4.1,
    windScale: 0.12,
    distanceDesaturateStart: 42,
    distanceDesaturateEnd: 110,
  },
  terrain: {
    base: BRAND_PALETTE.terrainParchment,
    moss: BRAND_PALETTE.coherenceEmerald,
    substrate: BRAND_PALETTE.witnessViolet,
    substrateGlint: BRAND_PALETTE.sacredGold,
    spawnRing: BRAND_PALETTE.sacredGold,
    speckleStart: 0.945,
    speckleEnd: 0.986,
    speckleMix: 0.42,
  },
  sky: {
    clear: BRAND_PALETTE.voidBlack,
    star: '#BBD0F5',
    northStar: BRAND_PALETTE.sacredGold,
    cartography: BRAND_PALETTE.sacredGold,
    cartographyOpacity: 0.22,
    starmapIntensity: 0.86,
    starmapRotationSpeed: 0.006,
    witnessAxisOpacity: 0.34,
  },
  lighting: {
    fogColor: BRAND_PALETTE.voidBlack,
    fogNear: 18,
    fogFar: 92,
    ambientIntensity: 0.52,
    directionalIntensity: 1.25,
    hdrIntensity: 0.42,
    toneExposure: 1.04,
  },
  effects: {
    bloomThreshold: 0.38,
    bloomStrength: 0.36,
    bloomRadius: 0.52,
    dofFocusDistance: 0.018,
    dofFocalLength: 0.024,
    dofBokehScale: 2.0,
  },
  beacon: {
    brassBase: BRAND_PALETTE.sacredGold,
    inactive: BRAND_PALETTE.mutedSilver,
    visited: BRAND_PALETTE.coherenceEmerald,
    aoeInner: BRAND_PALETTE.coherenceEmerald,
    aoeOuter: BRAND_PALETTE.sacredGold,
    breathSeconds: 7.6,
    emissiveBase: 0.32,
    emissiveActive: 1.05,
  },
  rose: {
    stemBase: '#22341F',
    stemTip: '#6F8F5D',
    emissive: BRAND_PALETTE.parchment,
    fresnel: 0.58,
    transitionSeconds: 0.9,
  },
  cosmic: {
    defaultGlow: BRAND_PALETTE.coherenceEmerald,
    defaultCore: BRAND_PALETTE.sacredGold,
    lerpTau: 0.12,
    witnessWaveSpeed: 0.18,
  },
} as const;

const NATURAL_ROSE_HUE = 0.95;

export function hexToRgbUnit(hex: string): [number, number, number] {
  const normalized = hex.replace('#', '');
  if (!/^[0-9A-Fa-f]{6}$/.test(normalized)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  return [
    Number.parseInt(normalized.slice(0, 2), 16) / 255,
    Number.parseInt(normalized.slice(2, 4), 16) / 255,
    Number.parseInt(normalized.slice(4, 6), 16) / 255,
  ];
}

function hueFromHex(hex: string): number {
  const [r, g, b] = hexToRgbUnit(hex);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  if (delta === 0) return 0;

  let hue = 0;
  if (max === r) hue = ((g - b) / delta) % 6;
  else if (max === g) hue = (b - r) / delta + 2;
  else hue = (r - g) / delta + 4;

  return ((hue / 6) + 1) % 1;
}

export function getHueShiftForHex(hex: string): number {
  let delta = hueFromHex(hex) - NATURAL_ROSE_HUE;
  if (delta > 0.5) delta -= 1;
  if (delta < -0.5) delta += 1;
  return delta;
}

function hashString(value: string): number {
  let hash = 5381;
  for (let i = 0; i < value.length; i += 1) {
    hash = ((hash << 5) + hash + value.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

export function resolveSectionId(beaconId: string, order?: number): SectionId {
  if ((SECTION_IDS as readonly string[]).includes(beaconId)) return beaconId as SectionId;
  const seed = order ?? hashString(beaconId);
  const index = ((seed % SECTION_IDS.length) + SECTION_IDS.length) % SECTION_IDS.length;
  return SECTION_IDS[index];
}

export function getSectionRegister(beaconId: string, order?: number): WorldColorRegister {
  const sectionId = resolveSectionId(beaconId, order);
  const colorHex = SECTION_TO_HEX[sectionId];
  return {
    sectionId,
    bandId: SECTION_TO_BAND[sectionId],
    colorHex,
    hueShift: getHueShiftForHex(colorHex),
  };
}
```

**Step 4: Run the test**

Run:

```bash
npm run test -- src/worldSkin/lokaSkin.test.ts
```

Expected: PASS.

**Step 5: Run typecheck**

Run:

```bash
npm run typecheck
```

Expected: PASS.

**Step 6: Commit**

Run:

```bash
git add src/worldSkin/lokaSkin.ts src/worldSkin/lokaSkin.test.ts
git commit -m "feat: add loka world skin tokens"
```

---

## Task 2: Keep Beacon Section APIs Compatible

**Files:**
- Modify: `src/components/beacon/sectionColors.ts`
- Create: `src/components/beacon/sectionColors.test.ts`

**Step 1: Write the compatibility test**

Create `src/components/beacon/sectionColors.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import {
  COHERENCE_EMERALD_HEX,
  FLOW_INDIGO_HEX,
  SACRED_GOLD_HEX,
  SECTION_IDS,
  SECTION_TO_HEX,
  WITNESS_VIOLET_HEX,
  getBeaconColorHex,
  getBeaconHueShift,
  resolveSectionId,
} from './sectionColors';

describe('sectionColors compatibility', () => {
  it('preserves the existing brand spectrum exports', () => {
    expect(WITNESS_VIOLET_HEX).toBe('#2D0050');
    expect(FLOW_INDIGO_HEX).toBe('#0B50FB');
    expect(SACRED_GOLD_HEX).toBe('#C5A017');
    expect(COHERENCE_EMERALD_HEX).toBe('#10B5A7');
  });

  it('keeps all section ids mapped', () => {
    expect(SECTION_IDS).toHaveLength(16);
    for (const sectionId of SECTION_IDS) {
      expect(SECTION_TO_HEX[sectionId]).toMatch(/^#[0-9A-F]{6}$/);
      expect(Number.isFinite(getBeaconHueShift(sectionId))).toBe(true);
      expect(getBeaconColorHex(sectionId)).toBe(SECTION_TO_HEX[sectionId]);
    }
  });

  it('keeps fallback section resolution deterministic', () => {
    expect(resolveSectionId('unknown-beacon', 3)).toBe(resolveSectionId('another-beacon', 3));
    expect(resolveSectionId('unknown-beacon')).toBe(resolveSectionId('unknown-beacon'));
  });
});
```

**Step 2: Run test to verify it currently passes or exposes drift**

Run:

```bash
npm run test -- src/components/beacon/sectionColors.test.ts
```

Expected before modification: likely PASS, because the current API already exists. If it fails, fix only the test expectation if it conflicts with current intentional behavior.

**Step 3: Rewire section colors through `lokaSkin`**

Replace the top-level constants in `src/components/beacon/sectionColors.ts` with imports/re-exports while preserving public function names:

```ts
import * as THREE from 'three';
import {
  BRAND_PALETTE,
  SECTION_IDS,
  SECTION_TO_HEX,
  getHueShiftForHex,
  resolveSectionId,
} from '../../worldSkin/lokaSkin';

export { SECTION_IDS, SECTION_TO_HEX, resolveSectionId };
export type { SectionId } from '../../worldSkin/lokaSkin';

export const WITNESS_VIOLET_HEX = BRAND_PALETTE.witnessViolet;
export const FLOW_INDIGO_HEX = BRAND_PALETTE.flowIndigo;
export const SACRED_GOLD_HEX = BRAND_PALETTE.sacredGold;
export const COHERENCE_EMERALD_HEX = BRAND_PALETTE.coherenceEmerald;

export const SECTION_TO_HUE_SHIFT: Record<string, number> = Object.fromEntries(
  Object.entries(SECTION_TO_HEX).map(([id, hex]) => [id, getHueShiftForHex(hex)]),
);

export function getBeaconColor(beaconId: string, order?: number): THREE.Color {
  const sectionId = resolveSectionId(beaconId, order);
  return new THREE.Color(SECTION_TO_HEX[sectionId]);
}

export function getBeaconColorHex(beaconId: string, order?: number): string {
  return SECTION_TO_HEX[resolveSectionId(beaconId, order)];
}

export function getBeaconHueShift(beaconId: string, order?: number): number {
  return SECTION_TO_HUE_SHIFT[resolveSectionId(beaconId, order)];
}
```

**Step 4: Run targeted tests**

Run:

```bash
npm run test -- src/worldSkin/lokaSkin.test.ts src/components/beacon/sectionColors.test.ts
```

Expected: PASS.

**Step 5: Commit**

Run:

```bash
git add src/components/beacon/sectionColors.ts src/components/beacon/sectionColors.test.ts
git commit -m "refactor: route beacon colors through loka skin"
```

---

## Task 3: Add a Transient World Color Register

**Files:**
- Modify: `src/core/store/gameStore.ts`
- Modify: `src/components/BeaconGarden.tsx`
- Modify: `src/components/Rose/Rose.tsx`
- Modify: `src/components/cosmic/CosmicBeams.tsx`
- Test: existing store/component tests if present

**Step 1: Search current uses**

Run:

```bash
rg -n "currentBeaconColorHex|currentBeaconHueShift|setCurrentBeaconColor" src
```

Expected: uses in store, BeaconGarden, Rose, and CosmicBeams.

**Step 2: Extend the store type without persisting it**

In `src/core/store/gameStore.ts`, import the register type:

```ts
import type { WorldColorRegister } from '../../worldSkin/lokaSkin';
```

Add to `GameState` near current beacon tint fields:

```ts
currentWorldColorRegister: WorldColorRegister | null;
setCurrentWorldColorRegister: (register: WorldColorRegister | null) => void;
```

Keep legacy fields for compatibility during this task:

```ts
currentBeaconColorHex: string | null;
currentBeaconHueShift: number;
setCurrentBeaconColor: (hex: string | null, hueShift: number) => void;
```

Add to the store initializer:

```ts
currentWorldColorRegister: null,
setCurrentWorldColorRegister: (register) => set({
  currentWorldColorRegister: register,
  currentBeaconColorHex: register?.colorHex ?? null,
  currentBeaconHueShift: register?.hueShift ?? 0,
}),
currentBeaconColorHex: null,
currentBeaconHueShift: 0,
setCurrentBeaconColor: (hex, hueShift) => set({
  currentWorldColorRegister: null,
  currentBeaconColorHex: hex,
  currentBeaconHueShift: hueShift,
}),
```

If `partialize` exists in the persist configuration, ensure these transient fields are not persisted.

**Step 3: Emit the full register from BeaconGarden**

In `src/components/BeaconGarden.tsx`, import:

```ts
import { getSectionRegister } from '../worldSkin/lokaSkin';
```

Where `setCurrentBeaconColor(hex, hueShift)` is currently called, replace with:

```ts
setCurrentWorldColorRegister(getSectionRegister(beacon.id, beacon.order));
```

Where the player leaves proximity, call:

```ts
setCurrentWorldColorRegister(null);
```

**Step 4: Read the register in Rose and CosmicBeams**

In `src/components/Rose/Rose.tsx`, prefer:

```ts
const currentWorldColorRegister = useGameStore((state) => state.currentWorldColorRegister);
const targetHueShift = currentWorldColorRegister?.hueShift ?? useGameStore.getState().currentBeaconHueShift;
```

In `src/components/cosmic/CosmicBeams.tsx`, prefer:

```ts
const currentWorldColorRegister = useGameStore((state) => state.currentWorldColorRegister);
const targetHex = currentWorldColorRegister?.colorHex ?? currentBeaconColorHex;
```

Do not remove the legacy fields until all downstream surfaces are migrated.

**Step 5: Run typecheck and targeted tests**

Run:

```bash
npm run typecheck
npm run test -- src/components/WorldController.test.tsx src/app/App.test.tsx
```

Expected: PASS. If either test file does not exist, run `npm run test -- src`.

**Step 6: Commit**

Run:

```bash
git add src/core/store/gameStore.ts src/components/BeaconGarden.tsx src/components/Rose/Rose.tsx src/components/cosmic/CosmicBeams.tsx
git commit -m "feat: track loka world color register"
```

---

## Task 4: Tokenize Grass and Terrain as the Embodied/Subsurface Bands

**Files:**
- Modify: `src/components/grass/core/grassControls.ts`
- Modify: `src/components/grass/hooks/useGrassUniforms.ts`
- Modify: `src/components/grass/core/grassMaterial.ts`
- Modify: `src/components/Terrain.tsx`
- Create: `src/components/grass/core/grassControls.test.ts`

**Step 1: Write grass defaults test**

Create `src/components/grass/core/grassControls.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { LOKA_WORLD_SKIN } from '../../../worldSkin/lokaSkin';
import { createGrassControls } from './grassControls';

describe('grass controls', () => {
  it('uses loka skin defaults for grass color and wind', () => {
    const controls = createGrassControls();
    expect(controls.baseColor).toBe(LOKA_WORLD_SKIN.grass.baseColor);
    expect(controls.tipColor).toBe(LOKA_WORLD_SKIN.grass.tipColor);
    expect(controls.emissive).toBe(LOKA_WORLD_SKIN.grass.emissive);
    expect(controls.windSpeed).toBe(LOKA_WORLD_SKIN.grass.windSpeed);
    expect(controls.windStrength).toBe(LOKA_WORLD_SKIN.grass.windStrength);
  });
});
```

**Step 2: Run test to verify it fails**

Run:

```bash
npm run test -- src/components/grass/core/grassControls.test.ts
```

Expected: FAIL because grass still uses local hard-coded values.

**Step 3: Replace grass defaults**

In `src/components/grass/core/grassControls.ts`, remove `TIP_COLOR_PRESETS` if no longer needed and import:

```ts
import { LOKA_WORLD_SKIN } from '../../../worldSkin/lokaSkin';
```

Replace these default fields:

```ts
bladeHeightMin: LOKA_WORLD_SKIN.grass.bladeHeightMin,
bladeHeightMax: LOKA_WORLD_SKIN.grass.bladeHeightMax,
tipColor: LOKA_WORLD_SKIN.grass.tipColor,
baseColor: LOKA_WORLD_SKIN.grass.baseColor,
windSpeed: LOKA_WORLD_SKIN.grass.windSpeed,
windStrength: LOKA_WORLD_SKIN.grass.windStrength,
windScale: LOKA_WORLD_SKIN.grass.windScale,
roughness: LOKA_WORLD_SKIN.grass.roughness,
metalness: LOKA_WORLD_SKIN.grass.metalness,
emissive: LOKA_WORLD_SKIN.grass.emissive,
```

Keep blade width, clump, yaw, push, culling, and LOD values unchanged unless visual QA proves they need adjustment.

**Step 4: Add shader support for distance desaturation only if existing uniforms allow it**

In `src/components/grass/hooks/useGrassUniforms.ts`, inspect existing uniform creation. If `windDistanceStart` and `windDistanceEnd` already flow through, do not add new uniforms. If material needs a distinct desaturation ramp, add only these numeric uniforms:

```ts
uDistanceDesaturateStart: { value: LOKA_WORLD_SKIN.grass.distanceDesaturateStart },
uDistanceDesaturateEnd: { value: LOKA_WORLD_SKIN.grass.distanceDesaturateEnd },
```

In `src/components/grass/core/grassMaterial.ts`, use them to reduce far-field saturation, not opacity. The goal is a dark embodied field with bioluminescent tips, not a new texture.

**Step 5: Tokenize terrain colors**

In `src/components/Terrain.tsx`, import:

```ts
import { LOKA_WORLD_SKIN, hexToRgbUnit } from '../worldSkin/lokaSkin';
```

Replace local terrain color constants with:

```ts
const [terrainR, terrainG, terrainB] = hexToRgbUnit(LOKA_WORLD_SKIN.terrain.base);
const [mossR, mossG, mossB] = hexToRgbUnit(LOKA_WORLD_SKIN.terrain.moss);
const PARCHMENT = vec3(terrainR, terrainG, terrainB);
const EMERALD = vec3(mossR, mossG, mossB);
```

Replace spawn ring color:

```tsx
<meshBasicMaterial
  color={LOKA_WORLD_SKIN.terrain.spawnRing}
  transparent
  opacity={0.5}
  side={THREE.DoubleSide}
/>
```

Do not introduce image textures for terrain strata. If a lower-loka hint is needed, extend the existing hash/smoothstep shader with low-frequency bands using TSL math only.

**Step 6: Run tests and typecheck**

Run:

```bash
npm run test -- src/components/grass/core/grassControls.test.ts src/worldSkin/lokaSkin.test.ts
npm run typecheck
```

Expected: PASS.

**Step 7: Commit**

Run:

```bash
git add src/components/grass/core/grassControls.ts src/components/grass/core/grassControls.test.ts src/components/grass/hooks/useGrassUniforms.ts src/components/grass/core/grassMaterial.ts src/components/Terrain.tsx
git commit -m "feat: apply loka skin to grass and terrain"
```

---

## Task 5: Tokenize Sky, Field Cartography, and Witness Axis

**Files:**
- Modify: `src/components/background/Stars.tsx`
- Modify: `src/components/background/Background.tsx`
- Modify: `src/components/background/StarrySky.tsx`
- Create: `src/components/background/FieldCartography.tsx`
- Create: `src/components/background/StarrySky.test.tsx`

**Step 1: Write a lightweight composition test**

Create `src/components/background/StarrySky.test.tsx`:

```tsx
import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { StarrySky } from './StarrySky';

vi.mock('./Background', () => ({ Background: () => <group data-testid="background" /> }));
vi.mock('./Stars', () => ({ Stars: () => <group data-testid="stars" /> }));
vi.mock('./FieldCartography', () => ({ FieldCartography: () => <group data-testid="field-cartography" /> }));

describe('StarrySky', () => {
  it('includes the procedural field cartography layer', () => {
    const { getByTestId } = render(<StarrySky />);
    expect(getByTestId('background')).toBeTruthy();
    expect(getByTestId('stars')).toBeTruthy();
    expect(getByTestId('field-cartography')).toBeTruthy();
  });
});
```

**Step 2: Run test to verify it fails**

Run:

```bash
npm run test -- src/components/background/StarrySky.test.tsx
```

Expected: FAIL because `FieldCartography` is not rendered yet.

**Step 3: Create procedural cartography**

Create `src/components/background/FieldCartography.tsx`:

```tsx
import { useMemo } from 'react';
import * as THREE from 'three';
import { LOKA_WORLD_SKIN } from '../../worldSkin/lokaSkin';

type Segment = {
  start: THREE.Vector3;
  end: THREE.Vector3;
};

function makeSegments(radius: number): Segment[] {
  const count = 18;
  const segments: Segment[] = [];

  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2;
    const b = ((i + 5) / count) * Math.PI * 2;
    const y = 18 + Math.sin(i * 1.7) * 5;
    segments.push({
      start: new THREE.Vector3(Math.cos(a) * radius, y, Math.sin(a) * radius),
      end: new THREE.Vector3(Math.cos(b) * radius * 0.92, y + Math.cos(i) * 2, Math.sin(b) * radius * 0.92),
    });
  }

  return segments;
}

export function FieldCartography({ radius = 84 }: { radius?: number }) {
  const material = useMemo(() => new THREE.LineBasicMaterial({
    color: LOKA_WORLD_SKIN.sky.cartography,
    transparent: true,
    opacity: LOKA_WORLD_SKIN.sky.cartographyOpacity,
    depthWrite: false,
  }), []);

  const segments = useMemo(() => makeSegments(radius), [radius]);

  return (
    <group renderOrder={-5}>
      {segments.map((segment, index) => {
        const geometry = new THREE.BufferGeometry().setFromPoints([segment.start, segment.end]);
        return <line key={index} geometry={geometry} material={material} />;
      })}
    </group>
  );
}
```

If this component leaks geometries during hot reload, replace inline geometry creation with a `useMemo` that creates all geometries once and disposes them in an effect.

**Step 4: Render cartography in `StarrySky`**

In `src/components/background/StarrySky.tsx`, import and render:

```tsx
import { FieldCartography } from './FieldCartography';
```

```tsx
<>
  <Background />
  <Stars />
  <FieldCartography />
</>
```

**Step 5: Tokenize star and background colors**

In `src/components/background/Stars.tsx`, replace the default color with:

```ts
import { LOKA_WORLD_SKIN } from '../../worldSkin/lokaSkin';

const DEFAULT_STAR_COLOR = LOKA_WORLD_SKIN.sky.star;
```

In `src/components/background/Background.tsx`, use `LOKA_WORLD_SKIN.sky.northStar`, `LOKA_WORLD_SKIN.sky.starmapIntensity`, and `LOKA_WORLD_SKIN.sky.starmapRotationSpeed` for existing sky material/uniform constants. Keep `/textures/starmap_2020_4k.ktx2` unchanged.

**Step 6: Run targeted tests**

Run:

```bash
npm run test -- src/components/background/StarrySky.test.tsx src/worldSkin/lokaSkin.test.ts
npm run typecheck
```

Expected: PASS.

**Step 7: Visual sanity check**

Run:

```bash
npm run dev
```

Open a valid world route in Chrome or Edge with WebGPU enabled. Expected: existing starmap remains visible, a faint Sacred Gold cartographic field appears behind the embodied plane, and no new texture request appears in Network.

**Step 8: Commit**

Run:

```bash
git add src/components/background/Stars.tsx src/components/background/Background.tsx src/components/background/StarrySky.tsx src/components/background/FieldCartography.tsx src/components/background/StarrySky.test.tsx
git commit -m "feat: add procedural loka sky cartography"
```

---

## Task 6: Align Lighting, Fog, and Effects

**Files:**
- Modify: `src/app/App.tsx`
- Modify: `src/components/DirectionalLight.tsx`
- Modify: `src/components/Effects/useEffectsControls.ts`
- Modify: `src/components/Effects/Effects.tsx`
- Test: `src/app/App.test.tsx` if present

**Step 1: Check current tone-mapping ownership**

Run:

```bash
rg -n "toneMapping|toneMappingExposure|Reinhard|ACES|bloom|fog|environmentIntensity|ambient" src/app src/components
```

Expected: identify renderer tone mapping in `App.tsx` and post-processing tone settings in `Effects`.

**Step 2: Tokenize app-level atmosphere**

In `src/app/App.tsx`, import:

```ts
import { LOKA_WORLD_SKIN } from '../worldSkin/lokaSkin';
```

Use these tokens for scene setup:

```ts
scene.background = new THREE.Color(LOKA_WORLD_SKIN.sky.clear);
scene.fog = new THREE.Fog(
  LOKA_WORLD_SKIN.lighting.fogColor,
  LOKA_WORLD_SKIN.lighting.fogNear,
  LOKA_WORLD_SKIN.lighting.fogFar,
);
gl.toneMappingExposure = LOKA_WORLD_SKIN.lighting.toneExposure;
```

Use `LOKA_WORLD_SKIN.lighting.hdrIntensity` where `HDREnvironment` is mounted.

**Step 3: Tokenize lights**

In `src/components/DirectionalLight.tsx`, source intensity and color from `LOKA_WORLD_SKIN.lighting`. Keep positions/shadow camera values unchanged unless visual QA requires it.

**Step 4: Tokenize effects**

In `src/components/Effects/useEffectsControls.ts`, replace hard-coded bloom and DOF defaults with:

```ts
bloomThreshold: LOKA_WORLD_SKIN.effects.bloomThreshold,
bloomStrength: LOKA_WORLD_SKIN.effects.bloomStrength,
bloomRadius: LOKA_WORLD_SKIN.effects.bloomRadius,
dofFocusDistance: LOKA_WORLD_SKIN.effects.dofFocusDistance,
dofFocalLength: LOKA_WORLD_SKIN.effects.dofFocalLength,
dofBokehScale: LOKA_WORLD_SKIN.effects.dofBokehScale,
```

**Step 5: Resolve tone-mapping conflict conservatively**

If `src/components/Effects/Effects.tsx` still overrides renderer tone mapping to Reinhard while `App.tsx` uses ACES, choose one source of truth:

- Preferred: `App.tsx` owns renderer tone mapping.
- `Effects.tsx` owns only post-processing passes.
- Do not change visual tone mapping twice in the same task.

**Step 6: Run typecheck and tests**

Run:

```bash
npm run typecheck
npm run test -- src/app/App.test.tsx src/worldSkin/lokaSkin.test.ts
```

Expected: PASS. If `src/app/App.test.tsx` does not exist, run `npm run test -- src`.

**Step 7: Commit**

Run:

```bash
git add src/app/App.tsx src/components/DirectionalLight.tsx src/components/Effects/useEffectsControls.ts src/components/Effects/Effects.tsx
git commit -m "feat: align atmosphere with loka skin"
```

---

## Task 7: Tokenize Beacons, Roses, and Cosmic Weather

**Files:**
- Modify: `src/components/beacon/BeaconMaterial.ts`
- Modify: `src/components/beacon/BeaconArtifact.tsx`
- Modify: `src/components/Beacon.tsx`
- Modify: `src/components/Rose/hooks/useRoseUniforms.ts`
- Modify: `src/components/Rose/Rose.tsx`
- Modify: `src/components/cosmic/config.ts`
- Modify: `src/components/cosmic/CosmicSystem.tsx`
- Modify: `src/components/cosmic/CosmicBeams.tsx`

**Step 1: Search hard-coded visual constants**

Run:

```bash
rg -n "#[0-9A-Fa-f]{3,8}|new THREE\\.Color|vec3\\(|bloom|emissive|roughness|metalness|hueShift|glow" src/components/beacon src/components/Rose src/components/cosmic
```

Expected: list all remaining local colors and material constants.

**Step 2: Tokenize beacon material without touching GLBs**

In `src/components/beacon/BeaconMaterial.ts`, import `LOKA_WORLD_SKIN` and replace brass/emissive/breath values with `LOKA_WORLD_SKIN.beacon`. The GLB material override remains runtime-only.

Expected behavior: `public/models/beacons/*.glb` files are unchanged.

**Step 3: Tokenize AOE and rings**

In `src/components/Beacon.tsx`, use:

```ts
LOKA_WORLD_SKIN.beacon.aoeInner
LOKA_WORLD_SKIN.beacon.aoeOuter
LOKA_WORLD_SKIN.beacon.visited
LOKA_WORLD_SKIN.beacon.inactive
```

Do not change beacon placement, proximity radius, discovery logic, or route behavior in this task.

**Step 4: Tokenize rose uniforms**

In `src/components/Rose/hooks/useRoseUniforms.ts`, replace stem, emissive, fresnel, lifecycle, and transition values with `LOKA_WORLD_SKIN.rose`. The VAT textures and GLB stay untouched.

**Step 5: Tokenize cosmic weather**

In `src/components/cosmic/config.ts`, move beam and wave visual defaults to `LOKA_WORLD_SKIN.cosmic` where practical. Keep simulation counts and geometry budgets unchanged unless performance profiling requires it.

In `src/components/cosmic/CosmicBeams.tsx`, use `currentWorldColorRegister?.colorHex` first, then fall back to `LOKA_WORLD_SKIN.cosmic.defaultGlow`.

**Step 6: Run targeted tests and typecheck**

Run:

```bash
npm run typecheck
npm run test -- src/worldSkin/lokaSkin.test.ts src/components/beacon/sectionColors.test.ts
```

Expected: PASS.

**Step 7: Commit**

Run:

```bash
git add src/components/beacon/BeaconMaterial.ts src/components/beacon/BeaconArtifact.tsx src/components/Beacon.tsx src/components/Rose/hooks/useRoseUniforms.ts src/components/Rose/Rose.tsx src/components/cosmic/config.ts src/components/cosmic/CosmicSystem.tsx src/components/cosmic/CosmicBeams.tsx
git commit -m "feat: route beacon rose and cosmic colors through loka skin"
```

---

## Task 8: Static Verification and Build

**Files:**
- No code changes unless a verification failure requires a fix.

**Step 1: Run source checks**

Run:

```bash
npm run lint
npm run typecheck
npm run test
```

Expected: PASS. Known read-only baseline from QA lane: lint, typecheck, and tests passed with 14 test files and 60 tests; warnings about parent Astro tsconfig and Node localStorage may remain.

**Step 2: Search remaining visual constants**

Run:

```bash
rg -n "#[0-9A-Fa-f]{3,8}|new THREE\\.Color|vec3\\(" src/components src/app src/core/store src/worldSkin
```

Expected: remaining visual constants are either in `src/worldSkin/lokaSkin.ts`, generated from it, or deliberately documented in component-local geometry/math. Any new brand color outside `lokaSkin.ts` should be moved back.

**Step 3: Run build**

Run:

```bash
npm run build
```

Expected: PASS. This writes `dist/`; do not commit `dist/` unless the repo already tracks it and the user explicitly asks.

**Step 4: Verify asset safety**

Run:

```bash
git ls-files -z | perl -0ne 'chomp; print $_, "\0" if /\.(?:png|jpe?g|webp|gif|glb|gltf|hdr|ktx2|exr|mp3|m4a|wav|mp4|mov|ttf|woff2?)$/i' | xargs -0 -n 1 shasum -a 256 | LC_ALL=C sort > /tmp/noesis-binary.after
diff -u /tmp/noesis-binary.before /tmp/noesis-binary.after
git diff --name-only -- public
git diff --numstat -- '*.png' '*.jpg' '*.jpeg' '*.webp' '*.gif' '*.glb' '*.gltf' '*.hdr' '*.ktx2' '*.exr' '*.mp3' '*.m4a' '*.wav' '*.mp4' '*.mov' '*.ttf' '*.woff' '*.woff2'
```

Expected: no output from the diff commands.

**Step 5: Commit verification fixes only if needed**

If verification required source fixes:

```bash
git add <changed-source-files>
git commit -m "fix: stabilize loka skin verification"
```

If no source fixes were needed, do not create an empty commit.

---

## Task 9: Visual WebGPU QA

**Files:**
- No source changes unless QA finds a defect.

**Step 1: Start dev server**

Run:

```bash
npm run dev
```

Expected: Vite starts, commonly at `http://localhost:5174` if another server occupies the default port.

**Step 2: Open the world**

Open a valid world route, for example:

```text
http://localhost:5174/p/harshita?debug=true&grassDebug=false
```

Use a valid granted token if the route requires access.

**Step 3: Verify visual outcomes**

Expected:

- No blank canvas.
- No WebGPU initialization errors.
- Existing starmap renders from `/textures/starmap_2020_4k.ktx2`.
- Existing HDR renders from `/textures/potsdamer_platz_1k_nb.hdr`.
- Grass reads as dark embodied field with emerald/gold bioluminescent tips.
- Terrain reads as parchment/earth with subtle emerald and lower-band strata hints.
- Sky reads as witness field, not decorative mandala wallpaper.
- North star and cartography layer are subtle and architectural.
- Beacons keep their existing GLB forms but now feel like loka gates.
- Roses and cosmic beams follow nearest beacon color without asset changes.
- Bloom adds inner light without fluorescent washout.
- Mobile viewport has no incoherent overlap or text issues in HUD overlays.

**Step 4: Verify network assets**

In browser DevTools Network tab, filter for `textures`, `models`, `vat`, and `audio`.

Expected:

- No new binary asset 404s.
- No new unapproved binary asset paths.
- Existing asset paths still load.

**Step 5: Capture before/after evidence**

If this task is run in a branch with screenshots available, capture:

- Desktop world view.
- Mobile world view.
- Close beacon proximity.
- Sky/witness-axis view.

Save screenshots outside tracked source unless the user asks to commit them.

---

## Task 10: Asset Exception Gate

Do not run this task during the default implementation. This is only for a later explicit approval if shader, token, and procedural code cannot deliver the desired effect.

**Gate Criteria:**

- Static implementation passed.
- Visual QA explains the specific missing effect.
- The missing effect cannot be achieved by uniforms, procedural geometry, color tokens, or shader math.
- The proposed asset is named, scoped, and smaller than the existing sky/HDR assets unless there is a concrete reason.
- The user explicitly approves the asset change.

**Allowed exception examples after approval:**

- Add a small procedural cartography sprite atlas.
- Replace the starmap KTX2 with a brand-authored KTX2 only if sky texture content itself is the blocker.
- Add a low-resolution noise LUT only if shader-generated noise is too costly or unstable.

**Still forbidden without separate approval:**

- Re-exporting all beacon GLBs for color changes.
- Editing rose VAT animation assets.
- Replacing avatar models.
- Adding stock spiritual, temple, chakra, lotus, or generic mystical textures.

If this gate opens, create a separate plan before changing assets.

## Final Verification Checklist

Run:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
git diff --name-only -- public
git diff --numstat -- '*.png' '*.jpg' '*.jpeg' '*.webp' '*.gif' '*.glb' '*.gltf' '*.hdr' '*.ktx2' '*.exr' '*.mp3' '*.m4a' '*.wav' '*.mp4' '*.mov' '*.ttf' '*.woff' '*.woff2'
```

Expected:

- Lint passes.
- Typecheck passes.
- Tests pass.
- Build passes.
- Public asset diff is empty.
- Binary numstat is empty.
- Visual QA confirms a loka-inspired Noesis field rather than generic mystical theming.

## References

- Local brand guide: `/Volumes/madara/2026/twc-vault/01-Projects/tryambakam-noesis/brand-docs-final/tryambakam-noesis-aleph/06-visual-identity.md`
- Local brand context: `/Volumes/madara/2026/twc-vault/01-Projects/tryambakam-noesis/brand-docs-final/tryambakam-noesis-aleph/14v2-brand-context.md`
- Loka overview: https://www.wisdomlib.org/definition/loka
- Srimad Bhagavatam 2.5.40-41, three worlds framing: https://vedabase.io/en/library/sb/2/5/40-41/
- Srimad Bhagavatam 5.24, lower planetary systems framing: https://vedabase.io/en/library/sb/5/24/
- Vishnu Purana Book II Chapter VII, upper spheres framing: https://sacred-texts.com/hin/vp/vp065.htm

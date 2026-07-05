# Loka AAA Manual Feedback Implementation Plan

> **For Codex:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Raise the current False Earth loka/POI pass from a strong source-level skin into a coherent Noesis exploration language, using manual visual feedback from Shesh as the visual acceptance gate instead of screenshot or visual E2E automation.

**Architecture:** Keep the existing WebGPU/R3F renderer and binary assets intact. Promote `PoiRevealState` into the shared world orchestration layer, make tone/exposure single-owner, add proximity-driven field influence to terrain/grass/beacons/HUD, and reshape discovery UI so beacons feel like explored landmarks rather than content pickups. Visual acceptance is manual: implement small batches, run local code gates, leave the dev server running, and wait for Shesh's browser feedback before the next visual batch.

**Tech Stack:** React 19, TypeScript, Vite 7, Three.js/WebGPU, React Three Fiber, Three TSL, Zustand, Vitest, ESLint, Cloudflare Worker API.

---

## Required Skills

- @writing-plans: this document is the implementation handoff.
- @dispatching-parallel-agents: use only for disjoint read-only audits or non-overlapping write scopes.
- @superpowers:executing-plans: required when executing this plan.

## Manual Feedback Contract

- Do not add Playwright, visual E2E, screenshot automation, or canvas-pixel checks in this plan.
- Execution note: the owner explicitly chose to skip screenshot and visual E2E proof for this pass; manual browser feedback from Shesh replaces those gates.
- Shesh is the visual judge. After each manual feedback checkpoint, stop and ask for field notes before continuing.
- Local URL for manual review is `http://localhost:5174/`, not `127.0.0.1`, because auth/CORS behavior differs.
- The implementation agent may run `npm run test -- --run`, `npm run typecheck`, `npm run lint`, `npm run build`, `git diff --check`, and binary/public asset diff checks.
- The implementation agent must not claim visual completion without Shesh's manual approval for that batch.

## Non-Destructive Asset Contract

- Source of truth for beacon locations remains `world-config.json`.
- Do not change beacon coordinates in source code, UI code, or a new derived config.
- Do not edit files under `public/` unless a later Asset Exception Gate is explicitly approved.
- Do not edit GLB, KTX2, HDR, EXR, PNG, JPG, MP3, WAV, MP4, font, or other binary assets.
- Existing public asset URLs remain valid.
- New work should be source, tests, and docs only.

## Definition Of Done

- All 40 points are implemented or explicitly deferred with reason.
- Automated gates pass: tests, typecheck, lint, build, whitespace diff.
- `git diff --name-only -- public` produces no output.
- Binary asset checksum before/after is unchanged.
- Shesh manually approves the final local field pass.

## Baseline Commands

Run before starting source work:

```bash
git status --short --branch
git ls-files -z | perl -0ne 'chomp; print $_, "\0" if /\.(?:png|jpe?g|webp|gif|glb|gltf|hdr|ktx2|exr|mp3|m4a|wav|mp4|mov|ttf|woff2?)$/i' | xargs -0 -n 1 shasum -a 256 | LC_ALL=C sort > /tmp/noesis-loka-aaa.before
shasum -a 256 /tmp/noesis-loka-aaa.before
git diff --name-only -- public
```

Expected:

- Worktree state is known.
- Public diff is empty.
- Binary baseline exists.

## 40-Point Implementation Plan

### Point 1: Record Current Scope Baseline

**Files:**
- Read: `docs/plans/2026-07-01-loka-world-skin.md`
- Read: `docs/plans/2026-07-02-aaa-poi-exploration-pass.md`
- Read: `ISA.md`

**Steps:**
1. Read the three files.
2. Create a short execution note in the implementation session summarizing the current goal: loka-field cosmology, grounded POIs, manual feedback.
3. Do not edit files in this point.
4. Run `git status --short --branch`.
5. Expected: only known working-tree changes are present.

### Point 2: Add A Manual Feedback Log

**Files:**
- Create: `docs/feedback/2026-07-04-loka-aaa-feedback.md`

**Steps:**
1. Create the folder if needed.
2. Add this starter content:

```markdown
# Loka AAA Manual Feedback Log

## Protocol

- Browser URL: http://localhost:5174/
- Reviewer: Shesh
- Screenshots/E2E: skipped by request
- Acceptance: manual field notes plus automated code gates

## Checkpoints

| Batch | Date | Local URL | Shesh Feedback | Decision |
|---|---|---|---|---|
| 1 | TBD | http://localhost:5174/ | TBD | TBD |
```

3. Run `git diff -- docs/feedback/2026-07-04-loka-aaa-feedback.md`.
4. Expected: feedback log exists and is text-only.
5. Commit with `git commit -m "docs: add loka aaa feedback log"` after the first batch is approved.

### Point 3: Make Visual Ratings Executable

**Files:**
- Create: `src/worldSkin/lokaVisualRubric.ts`
- Create: `src/worldSkin/lokaVisualRubric.test.ts`

**Step 1: Write the failing test**

```ts
import { describe, expect, it } from 'vitest';
import { LOKA_VISUAL_RUBRIC } from './lokaVisualRubric';

describe('lokaVisualRubric', () => {
  it('defines exactly ten manual scoring categories', () => {
    expect(LOKA_VISUAL_RUBRIC).toHaveLength(10);
    expect(LOKA_VISUAL_RUBRIC.map((item) => item.id)).toEqual([
      'terrain-calm',
      'grass-substrate',
      'sky-witness-axis',
      'tone-cohesion',
      'poi-grounding',
      'poi-discovery',
      'ui-restraint',
      'rose-cosmic-response',
      'audio-breath',
      'brand-native-feel',
    ]);
  });
});
```

**Step 2:** Run `npm run test -- src/worldSkin/lokaVisualRubric.test.ts`.

Expected: FAIL with module not found.

**Step 3: Implement**

```ts
export type LokaVisualRubricItem = {
  id: string;
  label: string;
  target: string;
  failLooksLike: string;
};

export const LOKA_VISUAL_RUBRIC: LokaVisualRubricItem[] = [
  { id: 'terrain-calm', label: 'Terrain calm', target: 'Dark structural substrate with quiet glints', failLooksLike: 'Blinding parchment or cyan floor' },
  { id: 'grass-substrate', label: 'Grass substrate', target: 'Dark body-medium grass with internal emerald hints', failLooksLike: 'Bright decorative meadow' },
  { id: 'sky-witness-axis', label: 'Sky witness axis', target: 'Starmap subordinated to gold cartography and witness alignment', failLooksLike: 'Generic star wallpaper' },
  { id: 'tone-cohesion', label: 'Tone cohesion', target: 'Internal glow without fluorescent clipping', failLooksLike: 'White/cyan bloom washout' },
  { id: 'poi-grounding', label: 'POI grounding', target: 'Landmarks embedded in terrain and grass', failLooksLike: 'Floating pickups' },
  { id: 'poi-discovery', label: 'POI discovery', target: 'Player senses, identifies, then interacts', failLooksLike: 'Immediate labels everywhere' },
  { id: 'ui-restraint', label: 'UI restraint', target: 'HUD supports exploration without dominating', failLooksLike: 'Modal-first content UI' },
  { id: 'rose-cosmic-response', label: 'Rose/cosmic response', target: 'World responds to proximity as one system', failLooksLike: 'Separate unrelated effects' },
  { id: 'audio-breath', label: 'Audio breath', target: 'Subtle proximity and field-state sound', failLooksLike: 'Disconnected bleeps' },
  { id: 'brand-native-feel', label: 'Brand-native feel', target: 'Noesis language, not generic Vedic decoration', failLooksLike: 'Stock mystic motifs' },
];
```

**Step 4:** Run `npm run test -- src/worldSkin/lokaVisualRubric.test.ts`.

Expected: PASS.

### Point 4: Document The Manual Rating Sheet

**Files:**
- Modify: `docs/feedback/2026-07-04-loka-aaa-feedback.md`
- Read: `src/worldSkin/lokaVisualRubric.ts`

**Steps:**
1. Add a `## Rating Sheet` section.
2. Add one row per rubric item.
3. Columns: `Area`, `Before`, `After`, `Notes`, `Approved`.
4. Run `git diff -- docs/feedback/2026-07-04-loka-aaa-feedback.md`.
5. Expected: the doc gives Shesh a clear 1-10 feedback surface.

### Point 5: Freeze The Visual E2E Decision

**Files:**
- Modify: `docs/plans/2026-07-04-loka-aaa-manual-feedback.md`

**Steps:**
1. Add a note during execution that screenshot/E2E gates were intentionally skipped by owner request.
2. Do not add new dependencies.
3. Do not create Playwright/Cypress/Puppeteer config.
4. Run `git diff -- package.json package-lock.json`.
5. Expected: no browser-test dependency churn.

### Point 6: Create A Single Tone Mapping Contract

**Files:**
- Modify: `src/worldSkin/lokaSkin.ts`
- Create: `src/worldSkin/toneMappingContract.test.ts`
- Modify: `src/app/App.tsx`
- Modify: `src/components/Effects/Effects.tsx`

**Step 1: Write the failing test**

```ts
import { describe, expect, it } from 'vitest';
import { LOKA_WORLD_SKIN } from './lokaSkin';

describe('tone mapping contract', () => {
  it('declares one renderer tone mapping owner', () => {
    expect(LOKA_WORLD_SKIN.lighting.toneMapping).toBe('ACESFilmic');
    expect(LOKA_WORLD_SKIN.lighting.toneExposure).toBeGreaterThan(0.7);
    expect(LOKA_WORLD_SKIN.lighting.toneExposure).toBeLessThan(1.25);
  });
});
```

**Step 2:** Run `npm run test -- src/worldSkin/toneMappingContract.test.ts`.

Expected: FAIL until `toneMapping` exists.

**Step 3:** Add `toneMapping: 'ACESFilmic'` to `LOKA_WORLD_SKIN.lighting`.

**Step 4:** Update `Effects.tsx` so it does not overwrite `renderer.toneMapping` to Reinhard.

**Step 5:** Run `npm run test -- src/worldSkin/toneMappingContract.test.ts`.

Expected: PASS.

### Point 7: Remove Exponential Exposure Drift

**Files:**
- Modify: `src/components/Effects/Effects.tsx`
- Test: `src/components/Effects/useEffectsControls.test.ts`

**Steps:**
1. Find `renderer.toneMappingExposure = Math.pow(tmCfg.exposure, 4.0)`.
2. Replace it with `renderer.toneMappingExposure = tmCfg.exposure`.
3. Add a test assertion in `useEffectsControls.test.ts` that exposure equals `LOKA_WORLD_SKIN.lighting.toneExposure`.
4. Run `npm run test -- src/components/Effects/useEffectsControls.test.ts`.
5. Expected: PASS.

### Point 8: Add Tone Batch Manual Checkpoint

**Files:**
- Modify: `docs/feedback/2026-07-04-loka-aaa-feedback.md`

**Steps:**
1. Add `## Checkpoint 1: Tone Cohesion`.
2. Add prompts for Shesh:
   - Is the terrain still blinding?
   - Is emerald glow internal rather than fluorescent?
   - Does gold clip to white?
3. Run `npm run test -- src/worldSkin/toneMappingContract.test.ts src/components/Effects/useEffectsControls.test.ts`.
4. Start or confirm `npm run dev -- --host 127.0.0.1 --port 5174`.
5. Stop execution and request manual feedback.

### Point 9: Promote POI Reveal Into Proximity Hook

**Files:**
- Modify: `src/hooks/useBeaconProximity.ts`
- Modify: `src/poi/poiState.ts`
- Modify: `src/poi/poiState.test.ts`

**Step 1: Write the failing test**

Add:

```ts
it('derives reveal state separately from proximity state', () => {
  expect(getPoiRevealState({ distance: 12, beaconState: 'dormant' })).toBe('sensed');
  expect(getPoiRevealState({ distance: 5, beaconState: 'approachable' })).toBe('identified');
  expect(getPoiRevealState({ distance: 2, beaconState: 'active' })).toBe('interaction');
});
```

**Step 2:** Run `npm run test -- src/poi/poiState.test.ts`.

Expected: PASS today; this guards later wiring.

**Step 3:** Extend `UseBeaconProximityResult`:

```ts
revealStates: Record<string, PoiRevealState>;
```

**Step 4:** Populate reveal states in the animation tick using `getPoiRevealState`.

**Step 5:** Run `npm run typecheck`.

Expected: FAIL until consumers are updated.

### Point 10: Thread Reveal State Through WorldPage

**Files:**
- Modify: `src/components/WorldPage.tsx`
- Modify: `src/components/WorldPage.test.tsx`

**Steps:**
1. Read `WorldPage.test.tsx`.
2. Update the mocked `useBeaconProximity` return to include `revealStates`.
3. Pass `revealState={revealStates[displayBeacon.id] ?? 'hidden'}` to `DiscoveryPanel`.
4. Pass `revealStates={revealStates}` to `HUD`.
5. Run `npm run test -- src/components/WorldPage.test.tsx`.
6. Expected: PASS.

### Point 11: Thread Reveal State Through BeaconGarden

**Files:**
- Modify: `src/components/BeaconGarden.tsx`
- Modify: `src/components/BeaconGarden.test.tsx`
- Modify: `src/components/Beacon.tsx`

**Steps:**
1. Extend `BeaconProps` with `revealState?: PoiRevealState`.
2. Make `Beacon` prefer the prop and fallback to local derivation.
3. Update `BeaconGarden` to pass `revealStates[beacon.id]`.
4. Update `BeaconGarden.test.tsx` mock return.
5. Run `npm run test -- src/components/BeaconGarden.test.tsx src/components/Beacon.test.ts`.
6. Expected: PASS.

### Point 12: Make HUD Reveal-Aware

**Files:**
- Modify: `src/components/HUD.tsx`
- Modify: `src/components/HUD.test.tsx`

**Steps:**
1. Add optional prop `revealStates?: Record<string, PoiRevealState>`.
2. Import `getPoiRevealStrength`.
3. In `mapDots`, derive `strength` from reveal state, but keep visited markers strongest.
4. Unobserved hidden markers should be nearly invisible; sensed markers should be faint traces.
5. Update HUD tests to assert hidden, sensed, and observed marker differences.
6. Run `npm run test -- src/components/HUD.test.tsx`.
7. Expected: PASS.

### Point 13: Give DiscoveryPanel Reveal Grammar

**Files:**
- Modify: `src/components/DiscoveryPanel.tsx`
- Modify: `src/components/DiscoveryPanel.test.tsx`

**Steps:**
1. Add prop `revealState?: PoiRevealState`.
2. For `sensed`, render nothing.
3. For `identified`, render a restrained side panel without the big `G` glyph.
4. For `interaction`, render the full interaction affordance.
5. For `visited`, render a compact memory state.
6. Update tests for `sensed`, `identified`, `interaction`, and `visited`.
7. Run `npm run test -- src/components/DiscoveryPanel.test.tsx`.
8. Expected: PASS.

### Point 14: Replace Centered Modal With Field-Side Discovery Surface

**Files:**
- Modify: `src/components/DiscoveryPanel.tsx`
- Modify: `src/components/DiscoveryPanel.test.tsx`

**Steps:**
1. Move the panel container from `fixed inset-0 grid place-items-center` to a lower-left or lower-right field-side location.
2. Keep `pointer-events-auto` only on the panel.
3. Keep close button for active state.
4. Keep accessibility role and live region.
5. Test that active panel remains a dialog and close button works.
6. Run `npm run test -- src/components/DiscoveryPanel.test.tsx`.
7. Expected: PASS.

### Point 15: Add Discovery Batch Manual Checkpoint

**Files:**
- Modify: `docs/feedback/2026-07-04-loka-aaa-feedback.md`

**Steps:**
1. Add `## Checkpoint 2: Discovery Flow`.
2. Ask Shesh:
   - Do POIs feel discovered rather than labeled?
   - Does the panel stay out of the way?
   - Does the minimap feel like memory, not GPS?
3. Run `npm run test -- src/poi/poiState.test.ts src/components/HUD.test.tsx src/components/DiscoveryPanel.test.tsx`.
4. Leave dev server running.
5. Stop execution and request manual feedback.

### Point 16: Create Beacon Influence Model

**Files:**
- Create: `src/poi/beaconInfluence.ts`
- Create: `src/poi/beaconInfluence.test.ts`

**Step 1: Write the failing test**

```ts
import { describe, expect, it } from 'vitest';
import { getBeaconInfluence } from './beaconInfluence';

describe('beaconInfluence', () => {
  it('falls off smoothly from active center to sensed edge', () => {
    expect(getBeaconInfluence(0)).toBe(1);
    expect(getBeaconInfluence(3)).toBeGreaterThan(0.5);
    expect(getBeaconInfluence(18)).toBe(0);
  });
});
```

**Step 2:** Run `npm run test -- src/poi/beaconInfluence.test.ts`.

Expected: FAIL.

**Step 3: Implement**

```ts
export function getBeaconInfluence(distance: number, maxDistance = 18): number {
  if (!Number.isFinite(distance) || distance >= maxDistance) return 0;
  if (distance <= 0) return 1;
  const t = Math.max(0, Math.min(1, distance / maxDistance));
  return 1 - t * t * (3 - 2 * t);
}
```

**Step 4:** Run test again.

Expected: PASS.

### Point 17: Publish Active Beacon Influence In Store

**Files:**
- Modify: `src/core/store/gameStore.ts`
- Modify: `src/core/store/gameStore.test.ts`
- Modify: `src/components/BeaconGarden.tsx`

**Steps:**
1. Add store state:

```ts
currentBeaconInfluence: { beaconId: string; x: number; z: number; radius: number; strength: number } | null;
```

2. Add setter `setCurrentBeaconInfluence`.
3. Write test that setter stores and clears influence.
4. In `BeaconGarden`, compute closest reveal/in-range beacon influence using `getBeaconInfluence`.
5. Do not change beacon coordinates; use `beacon.position` from config.
6. Run `npm run test -- src/core/store/gameStore.test.ts src/components/BeaconGarden.test.tsx`.
7. Expected: PASS.

### Point 18: Add Terrain Influence Uniforms

**Files:**
- Modify: `src/core/shaders/uniforms.ts`
- Modify: `src/components/Terrain.tsx`

**Steps:**
1. Add uniforms for influence center, radius, and strength.
2. In `Terrain.tsx`, read `currentBeaconInfluence` from `useGameStore`.
3. Update uniforms in a `useFrame` or effect.
4. In the terrain shader, darken and subtly gold-edge the terrain near influence.
5. Run `npm run typecheck`.
6. Expected: PASS.

### Point 19: Add Terrain Influence Tests

**Files:**
- Create: `src/components/Terrain.test.ts`

**Steps:**
1. Use raw-source test pattern:

```ts
import { describe, expect, it } from 'vitest';
import terrainSource from './Terrain.tsx?raw';

describe('Terrain beacon influence', () => {
  it('consumes beacon influence uniforms', () => {
    expect(terrainSource).toContain('currentBeaconInfluence');
    expect(terrainSource).toContain('uBeaconInfluenceStrength');
  });
});
```

2. Run `npm run test -- src/components/Terrain.test.ts`.
3. Expected: PASS.

### Point 20: Add Grass Influence Uniforms

**Files:**
- Modify: `src/components/grass/core/grassMaterial.ts`
- Modify: `src/components/grass/hooks/useGrassUniforms.ts`
- Modify: `src/components/grass/GrassWebGPU.tsx`

**Steps:**
1. Read current grass uniform flow.
2. Add influence center/radius/strength to the uniform map.
3. Make grass near sensed POI subtly part, darken, or shimmer.
4. Keep effect low; no bright cyan rings.
5. Run `npm run typecheck`.
6. Expected: PASS.

### Point 21: Add Grass Influence Tests

**Files:**
- Modify: `src/components/grass/core/grassControls.test.ts`
- Create: `src/components/grass/core/grassMaterialInfluence.test.ts`

**Steps:**
1. Add raw-source assertions that grass material includes influence uniforms.
2. Assert no hardcoded cyan `#00ffff` or equivalent raw color was introduced.
3. Run `npm run test -- src/components/grass/core/grassControls.test.ts src/components/grass/core/grassMaterialInfluence.test.ts`.
4. Expected: PASS.

### Point 22: Add Field Influence Manual Checkpoint

**Files:**
- Modify: `docs/feedback/2026-07-04-loka-aaa-feedback.md`

**Steps:**
1. Add `## Checkpoint 3: Field Influence`.
2. Ask Shesh:
   - Can you sense a POI before the label?
   - Does grass/terrain guide without feeling gamey?
   - Is glow restrained enough?
3. Run focused influence tests.
4. Leave dev server running.
5. Stop and request feedback.

### Point 23: Tokenize Remaining Sky Intensity

**Files:**
- Modify: `src/worldSkin/lokaSkin.ts`
- Modify: `src/components/background/Background.tsx`
- Modify: `src/components/background/FieldCartography.tsx`
- Modify: `src/components/background/StarrySky.test.tsx`

**Steps:**
1. Add sky tokens for `starOpacity`, `cartographyLineCount`, `cartographyRadius`, and `witnessAxisHeight`.
2. Replace hardcoded counts/radius/height in `FieldCartography.tsx`.
3. Test raw source no longer contains `const count = 18`.
4. Run `npm run test -- src/components/background/StarrySky.test.tsx`.
5. Expected: PASS.

### Point 24: Subordinate Baked Starmap

**Files:**
- Modify: `src/worldSkin/lokaSkin.ts`
- Modify: `src/components/background/Background.tsx`
- Modify: `src/components/background/StarrySky.tsx`

**Steps:**
1. Lower `LOKA_WORLD_SKIN.sky.starmapIntensity` if Shesh still reads generic starfield.
2. Increase cartography only within subtle bounds.
3. Keep `/textures/starmap_2020_4k.ktx2` path unchanged.
4. Run `npm run typecheck`.
5. Expected: PASS.

### Point 25: Add Witness Axis Navigation Cues

**Files:**
- Modify: `src/components/background/FieldCartography.tsx`
- Modify: `src/components/HUD.tsx`

**Steps:**
1. Make the witness axis more legible as a fixed north/vertical reference.
2. Add optional compass label treatment in HUD if needed.
3. Do not add explanatory text about features in-app.
4. Run `npm run test -- src/components/HUD.test.tsx`.
5. Expected: PASS.

### Point 26: Add Sky Manual Checkpoint

**Files:**
- Modify: `docs/feedback/2026-07-04-loka-aaa-feedback.md`

**Steps:**
1. Add `## Checkpoint 4: Sky And Witness Axis`.
2. Ask Shesh:
   - Does the sky read as field cartography rather than wallpaper?
   - Is north/witness orientation felt?
   - Is it too noisy?
3. Run `npm run typecheck`.
4. Stop and request feedback.

### Point 27: Rebalance Character Aura

**Files:**
- Modify: `src/components/background/Background.tsx`
- Modify: `src/worldSkin/lokaSkin.ts`

**Steps:**
1. Move hardcoded aura color/intensity into `LOKA_WORLD_SKIN.lighting` or `LOKA_WORLD_SKIN.effects`.
2. Keep aura lower than beacon influence.
3. Avoid cyan floor-disc read.
4. Run `npm run typecheck`.
5. Expected: PASS.

### Point 28: Rebalance Beacon Audio Cues

**Files:**
- Modify: `src/components/cosmic/BeaconDrone.tsx`
- Modify: `src/components/DiscoveryPanel.tsx`
- Modify: `src/worldSkin/lokaSkin.ts`

**Steps:**
1. Add audio tokens for approach and active cue gain.
2. Reduce hardcoded gain in DiscoveryPanel if it feels beep-like.
3. Keep persistent drone tied to distance.
4. Run `npm run typecheck`.
5. Expected: PASS.

### Point 29: Add Audio Cue Tests

**Files:**
- Create: `src/components/cosmic/BeaconDrone.test.ts`
- Modify: `src/components/DiscoveryPanel.test.tsx`

**Steps:**
1. Use raw-source tests for token usage in `BeaconDrone`.
2. Assert DiscoveryPanel uses token gain values instead of raw `0.06` and `0.07`.
3. Run `npm run test -- src/components/cosmic/BeaconDrone.test.ts src/components/DiscoveryPanel.test.tsx`.
4. Expected: PASS.

### Point 30: Add Audio Manual Checkpoint

**Files:**
- Modify: `docs/feedback/2026-07-04-loka-aaa-feedback.md`

**Steps:**
1. Add `## Checkpoint 5: Audio Breath`.
2. Ask Shesh:
   - Does sound support proximity?
   - Is anything annoying or toy-like?
   - Should audio be quieter by default?
3. Run focused audio tests.
4. Stop and request feedback.

### Point 31: Reduce Modal-Like UI Copy And Density

**Files:**
- Modify: `src/components/DiscoveryPanel.tsx`
- Modify: `src/components/HUD.tsx`
- Modify: `src/components/hud/FieldHudChrome.tsx`

**Steps:**
1. Remove or reduce content that explains mechanics too directly.
2. Keep commands discoverable through existing HUD/help surfaces.
3. Make discovery UI more spatial and less centered.
4. Run `npm run test -- src/components/DiscoveryPanel.test.tsx src/components/HUD.test.tsx`.
5. Expected: PASS.

### Point 32: Replace Hardcoded Beacon Total Count

**Files:**
- Modify: `src/components/DiscoveryPanel.tsx`
- Modify: `src/components/WorldPage.tsx`
- Modify: `src/components/DiscoveryPanel.test.tsx`

**Steps:**
1. Add optional prop `totalBeacons?: number`.
2. Pass `config.beacons.length` from WorldPage.
3. Replace hardcoded `const totalCount = 10`.
4. Test that order indicator uses provided total.
5. Run `npm run test -- src/components/DiscoveryPanel.test.tsx src/components/WorldPage.test.tsx`.
6. Expected: PASS.

### Point 33: Consolidate Proximity Loops

**Files:**
- Modify: `src/hooks/useBeaconProximity.ts`
- Modify: `src/components/BeaconGarden.tsx`
- Modify: `src/components/WorldPage.tsx`

**Steps:**
1. Identify duplicate `useBeaconProximity` calls in WorldPage and BeaconGarden.
2. Choose one owner for proximity state, preferably WorldPage.
3. Pass proximity/reveal maps down to App/WorldController/BeaconGarden.
4. Keep beacon locations sourced from `world-config.json`.
5. Run `npm run test -- src/components/WorldPage.test.tsx src/components/BeaconGarden.test.tsx`.
6. Expected: PASS.

### Point 34: Consolidate World Color Register Ownership

**Files:**
- Modify: `src/components/BeaconGarden.tsx`
- Modify: `src/core/store/gameStore.ts`
- Modify: `src/core/store/gameStore.test.ts`

**Steps:**
1. Ensure closest beacon register is computed once per frame/state owner.
2. Keep `getSectionRegister` as the section-color source.
3. Update tests for closest in-range beacon.
4. Run `npm run test -- src/components/BeaconGarden.test.tsx src/core/store/gameStore.test.ts`.
5. Expected: PASS.

### Point 35: Clean Shader Type Suppression Where Low Risk

**Files:**
- Modify: `src/components/background/Background.tsx`
- Modify only if safe: `src/components/Terrain.tsx`

**Steps:**
1. Inspect `@ts-nocheck` usage.
2. Remove only where TypeScript can pass without large shader refactor.
3. Do not spend more than one focused pass here.
4. Run `npm run typecheck`.
5. Expected: PASS or defer with note.

### Point 36: Update Plan Docs With Current Truth

**Files:**
- Modify: `docs/plans/2026-07-01-loka-world-skin.md`
- Modify: `docs/plans/2026-07-02-aaa-poi-exploration-pass.md`
- Modify: `docs/plans/2026-07-04-loka-aaa-manual-feedback.md`

**Steps:**
1. Mark completed source passes as completed.
2. Clarify visual E2E skipped by owner request for July 4 plan.
3. Clarify manual feedback gates.
4. Do not rewrite history or remove useful old context.
5. Run `git diff -- docs/plans`.
6. Expected: docs are consistent.

### Point 37: Final Manual Review Checklist

**Files:**
- Modify: `docs/feedback/2026-07-04-loka-aaa-feedback.md`

**Steps:**
1. Add `## Final Review`.
2. Include 10 rubric rows from `LOKA_VISUAL_RUBRIC`.
3. Include final yes/no questions:
   - Does this now feel like a loka-field, not a reskinned meadow?
   - Do POIs feel grounded and discoverable?
   - Is the terrain soothing?
   - Is the UI restrained enough?
4. Stop and request Shesh approval.

### Point 38: Full Automated Gate

**Files:**
- No source edits.

**Commands:**

```bash
npm run test -- --run
npm run typecheck
npm run lint
npm run build
git diff --check
```

Expected:

- Tests pass.
- Typecheck passes.
- Lint passes.
- Build passes with only known warnings.
- Whitespace diff passes.

### Point 39: Asset Immutability Gate

**Files:**
- No source edits.

**Commands:**

```bash
git ls-files -z | perl -0ne 'chomp; print $_, "\0" if /\.(?:png|jpe?g|webp|gif|glb|gltf|hdr|ktx2|exr|mp3|m4a|wav|mp4|mov|ttf|woff2?)$/i' | xargs -0 -n 1 shasum -a 256 | LC_ALL=C sort > /tmp/noesis-loka-aaa.after
diff -u /tmp/noesis-loka-aaa.before /tmp/noesis-loka-aaa.after
git diff --name-only -- public
git diff --numstat -- '*.png' '*.jpg' '*.jpeg' '*.webp' '*.gif' '*.glb' '*.gltf' '*.hdr' '*.ktx2' '*.exr' '*.mp3' '*.m4a' '*.wav' '*.mp4' '*.mov' '*.ttf' '*.woff' '*.woff2'
```

Expected:

- All commands produce no asset-change output.

### Point 40: Final Commit And Handoff

**Files:**
- Stage all approved source, tests, and docs.

**Steps:**
1. Run `git status --short`.
2. Stage only intentional files:

```bash
git add docs/feedback docs/plans src
```

3. Commit:

```bash
git commit -m "feat: refine loka exploration field"
```

4. Do not push unless explicitly requested.
5. Final response must include:
   - Summary of completed batches.
   - Automated gate results.
   - Manual approval status from Shesh.
   - Asset immutability result.

## Suggested Batch Order

1. Points 1-8: tone and feedback rubric.
2. Points 9-15: shared POI reveal/discovery UI.
3. Points 16-22: beacon influence in terrain/grass.
4. Points 23-30: sky/audio/atmosphere.
5. Points 31-37: UI polish, architecture cleanup, final manual review.
6. Points 38-40: final gates and commit.

## Explicit Deferrals

- No screenshot automation.
- No visual E2E automation.
- No Playwright/Cypress/Puppeteer dependency.
- No binary asset edits.
- No beacon coordinate migration away from `world-config.json`.

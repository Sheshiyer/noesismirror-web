# AAA POI Exploration Pass

> **For Codex:** REQUIRED SUB-SKILL: Use `executing-plans` to implement this plan task-by-task. Use `dispatching-parallel-agents` only for disjoint read or write scopes.

**Goal:** Convert beacons from floating content pickups into grounded points of interest that support exploration. The world should read as the same loka-field environment, but the player should discover local markers through terrain, grass, glow discipline, and proximity response before UI labels appear.

**Current diagnosis:**

- Terrain is too bright under dense grass because the base is parchment-forward and glints mix emerald/gold too readily.
- Beacon artifacts are intentionally levitating at `1.6m`, so they read as pickups rather than landmarks.
- The current AOE disc is useful but still reads as a circular UI selector when it is bright.
- The HTML world label appears as a floating nameplate; this should be an interaction-only affordance.
- DiscoveryPanel already owns the active content prompt and close button, so avoid duplicating that job in-world.

## Non-Destructive Contract

- Do not edit binary assets.
- Do not change files under `public/` unless a later Asset Exception Gate is approved.
- Use source, shader constants, tests, and docs only.
- Keep the existing GLB beacon assets as shape carriers.

## Task 0: Baseline Safety

Run:

```bash
git status --short --branch
git ls-files -z | perl -0ne 'chomp; print $_, "\0" if /\.(?:png|jpe?g|webp|gif|glb|gltf|hdr|ktx2|exr|mp3|m4a|wav|mp4|mov|ttf|woff2?)$/i' | xargs -0 -n 1 shasum -a 256 | LC_ALL=C sort > /tmp/noesis-poi-binary.before
wc -l /tmp/noesis-poi-binary.before
shasum -a 256 /tmp/noesis-poi-binary.before
git diff --name-only -- public
```

Expected: know exact starting state, and no public asset diff.

## Task 1: Soften Terrain And Skin Tokens

**Files:**

- `src/worldSkin/lokaSkin.ts`
- `src/worldSkin/lokaSkin.test.ts`
- `src/components/Terrain.tsx`

**Steps:**

1. Add terrain contract values for a darker base, lower coherence mix, lower glint mix, and a dimmer spawn marker.
2. Update the terrain shader to use tokenized glint strength rather than an inline bright constant.
3. Keep the terrain visually structural: dark body-medium substrate with small quiet glints, not a glowing floor.
4. Add tests asserting terrain brightness controls stay bounded.

## Task 2: Ground Beacon As Landmark

**Files:**

- `src/components/Beacon.tsx`
- Optional new source file only if needed under `src/components/poi/`

**Steps:**

1. Lower the beacon anchor from hover height to an embedded landmark height near the grass canopy.
2. Reduce bobbing to breath-scale movement, not levitation.
3. Add a grounded plinth/footprint treatment: dark base, subtle gold/emerald rings, low opacity.
4. Reduce AOE alpha and light intensity so the local marker feels environmental rather than UI.
5. Hide the floating HTML label until active interaction range.

## Task 3: POI State Contract

**Files:**

- Create `src/poi/poiState.ts`
- Create `src/poi/poiState.test.ts`

**Steps:**

1. Define reveal states: `hidden`, `sensed`, `identified`, `interaction`, `visited`.
2. Derive reveal state from distance, beacon proximity state, and visited flag.
3. Use the state contract in `Beacon.tsx` for label, footprint, and opacity decisions.

## Task 4: Exploration UI Integration

**Files:**

- `src/components/HUD.tsx`
- `src/components/DiscoveryPanel.tsx`
- tests for touched files

**Steps:**

1. Keep the active prompt in `DiscoveryPanel`.
2. Treat the mini-map as memory/field chart rather than primary discovery: visited markers should be strongest, unknown markers weaker.
3. Avoid world-space labels for non-active points.
4. Preserve keyboard and modal close behavior.

## Task 5: Verification

Run:

```bash
npm run test -- --run
npm run typecheck
npm run lint
npm run build
git diff --check
git ls-files -z | perl -0ne 'chomp; print $_, "\0" if /\.(?:png|jpe?g|webp|gif|glb|gltf|hdr|ktx2|exr|mp3|m4a|wav|mp4|mov|ttf|woff2?)$/i' | xargs -0 -n 1 shasum -a 256 | LC_ALL=C sort > /tmp/noesis-poi-binary.after
diff -u /tmp/noesis-poi-binary.before /tmp/noesis-poi-binary.after
git diff --name-only -- public
```

Expected: tests/build pass, no whitespace errors, no binary asset change, no public asset diff.

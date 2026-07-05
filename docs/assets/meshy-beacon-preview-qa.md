# Meshy Beacon Preview QA

## Local URL

Run the app, then open:

```text
http://127.0.0.1:5174/p/harshita?beaconPreview=meshy
```

Atmosphere-cycle review URL:

```text
http://127.0.0.1:5174/p/harshita?beaconPreview=meshy&atmosphereCycle=loka
```

## What The Preview Flag Does

`?beaconPreview=meshy` swaps only these preview targets:

- Beacon order 1 -> `witness-axis-spire`
- Beacon order 2 -> `bhuvar-breath-gate`
- `Study Guide` (`study`, `reports/study-guide.md`) -> `patala-memory-obelisk`

Beacon locations, labels, content, proximity state, HUD behavior, and asset
viewer behavior still come from `WorldConfig`.

Unassigned beacon artifacts intentionally render without their canonical GLB in
preview mode. Their grounded shell/ring/helper treatment remains, but old
`public/models/beacons/*.glb` landmarks are suppressed so they cannot be
mistaken for Meshy candidates during review.

`?atmosphereCycle=loka` adds a slow ritual atmosphere cycle over the same field:
void witness-night -> emerald breath lift -> sacred-gold attention -> return to
void. It modulates fog, starmap intensity, stars, terrain tint, global hue,
ambient/directional light, bloom, and tone exposure without changing beacon
positions or content.

## Review Questions

- Does the silhouette read clearly from walking distance?
- Does it feel like Noesis rather than generic fantasy decor?
- Does it sit in the field as a grounded loka landmark?
- Does the existing BeaconMaterial repaint help enough, or does the model need
  texture/material work?
- Is the file size and mesh density acceptable after optimization, or should it
  be rerun?
- Should any candidate be rejected outright before more optimization work?

## Current Known Blockers

- `witness-axis-spire` is promising, but it has gray/untextured material identity
  and should not be promoted before manual review and optimization.
- `bhuvar-breath-gate` is far above the size budget at 40,782,480 bytes and
  487,952 glTF primitives, and it reads as an ornate portal/temple rather than a
  quiet breath-field gate.
- `bhuvar-breath-gate` should be rejected or rerun with a stricter prompt and
  lower-poly path.
- `patala-memory-obelisk` has a strong silhouette, but it is above the size
  budget at 21,607,944 bytes and 257,406 glTF primitives.
- `patala-memory-obelisk` still has generic gray material identity and should
  not be promoted before manual review and optimization.
- Preview-only Meshy-6 did not honor the 12k-ish geometry budget tightly enough
  for direct promotion.
- The next generation pass should use a stricter low-poly/geometry-first prompt
  or a post-process/remesh step before any promotion discussion.

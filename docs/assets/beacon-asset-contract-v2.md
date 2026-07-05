# Beacon Asset Contract V2

## Purpose

Beacon locations come from `world-config.json` and the generated `WorldConfig`. Beacon visual identity comes from the beacon asset profile contract. Meshy output is staged for inspection first and is never production just because it exists on disk.

This contract separates three concerns:

- Location: `world-config.json` remains the source of truth for beacon coordinates.
- Role: each asset is classified by how it may appear in the field.
- Promotion: generated candidates move into `public/models/beacons` only after inspection and explicit approval.

## Roles

- `landmark`: volumetric primary POI object with a readable silhouette at field distance.
- `groundSeal`: flat diagram, mandala, or seal embedded into the terrain layer.
- `skySeal`: diagrammatic witness or cartography layer used above or around the field.
- `hiddenRegister`: authored reveal, tablet, recursive register, or non-primary information artifact.
- `weakReplace`: existing asset is not strong enough for primary landmark use and should be replaced when its semantic slot matters.
- `generatedCandidate`: staged Meshy output that has not been approved or promoted.

## Current Lead Landmarks

These existing GLBs are the current primary lead candidates:

- `part-10`: faceted hand.
- `part-8`: world-tree / branching axis.
- `part-9`: DNA helix.
- `part-4`: compass / axis relic.
- `part-11`: geode / crystal basin.
- `part-3`: teal crystal polyhedron.
- `part-7`: emerald-gold staff.

Demoted assets such as `cover`, `closing`, `part-1`, `part-2`, `part-5`, `witness-layer`, `compendium`, and `quine` may still be useful as seals or registers, but they should not become anonymous generated lead landmarks. `part-6` is weak and should be treated as replaceable.

## Meshy Candidates

Planned Meshy candidates are semantic gaps, not production assets:

- `witness-axis-spire`
- `bhuvar-breath-gate`
- `svar-attention-threshold`
- `patala-memory-obelisk`
- `quine-return-engine`
- `compendium-reliquary`

Do not generate more flat mandala discs, cover/logo variants, generic lotus motifs, generic third-eye motifs, or replacements for the seven current strong silhouettes.

## Promotion Rules

Do not copy anything into `public/models/beacons` until all gates pass:

- The Meshy task JSON is saved beside the candidate.
- Every generated URL is downloaded immediately because Meshy URLs expire.
- The local GLB opens in a glTF viewer.
- Thumbnail or preview media is saved when Meshy provides it.
- Target polygon count is near 12k.
- Hard polygon cap is 20k unless explicitly approved.
- Target file size is under 8 MB.
- Hard file size cap is 12 MB unless explicitly approved.
- The silhouette reads clearly at field distance.
- The object feels specific to Noesis and its loka stratum, not generic mystical decor.
- Manual approval from Shesh is recorded before promotion.

## Non-Destructive Contract

- Do not change beacon coordinates for asset work.
- Do not overwrite existing GLBs.
- Do not write Meshy output directly into `public/models/beacons`.
- Stage Meshy output under `.meshy-staging/beacons/YYYYMMDD/<slug>/`.
- Promote only the exact approved candidate, not a batch.
- Keep generated candidates out of the primary landmark sequence until the profile contract explicitly promotes them.
- Manual visual feedback is the visual acceptance gate; do not add screenshot or visual E2E automation unless requested later.

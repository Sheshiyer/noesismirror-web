# noesismirror-web Swarm Architect Delivery Plan

## 1. Discovery Summary

**Project:** noesismirror-web — immersive 3D memory palace viewer for witness premium packs.

**Planning depth:** deeply detailed  
**Delivery mode:** prototype  
**CI/CD expectations:** basic  
**Release model:** phased rollout  
**Quality bar:** unit tests for adapter and store; E2E smoke for beacon navigation; 60 FPS on M1 MacBook Air at 1080p; console error boundaries only for prototype; local-only regeneration bypass.

**Team topology:** small squad  
**Coding agents available:**
- Planner / orchestrator: Claude
- UI / app implementation: Codex
- Cloud / backend: Copilot
- Validation: Gemini

**External constraints:**
- Reuse patterns from `false-earth`.
- Static deployment default; dynamic backend deferred.
- Target repo: `Sheshiyer/noesismirror-web`.

## 2. Assumptions and Constraints

- The witness-agents pipeline already produces premium packs in `.premium-assets/{personId}/`.
- The viewer is static-first; no backend is required for v1 viewing.
- WebGL is the baseline renderer; WebGPU upgrade is v1.1 or later.
- One world per person at `/p/:personId`.
- Regeneration is behind auth in production; local dev bypass acceptable for prototype.

## 3. Agent Ownership Model

| Role | Owner | Responsibilities |
|------|-------|------------------|
| Planner / orchestrator | Claude | Plan, issue graph, review gates, integration |
| UI / app implementation | Codex | React components, R3F scenes, Tailwind UI |
| Cloud / backend | Copilot | Build scripts, static deploy, future API stubs |
| Validation | Gemini | Tests, regressions, adversarial validation |

**Collision rules:**
- One issue → one owner → one branch/worktree.
- Shared files (types, stores) are owned by the planner; changes require integration swarm.
- Contract changes (types, manifest shape) force re-planning.
- Merges happen at wave boundaries.

## 4. Phase Map

| Phase | Goal | Waves | Exit Gate |
|-------|------|-------|-----------|
| **Phase 1: World Foundation** | Render a navigable 3D world with terrain, avatar, and beacon placeholders. | 3 | Avatar can walk; beacons render; 60 FPS smoke passes. |
| **Phase 2: Asset Discovery UI** | Add beacon interaction, discovery panel, and asset modals. | 3 | All beacon types open correct asset viewers; keyboard + reduced-motion accessible. |
| **Phase 3: Integration & Hardening** | Wire manifest adapter, static deploy, regeneration stub, and final verification. | 2 | `npm test`, `npm run build`, and E2E smoke pass; README + docs fresh. |

## 5. Detailed Phase 1 Wave/Swarm Layout

### Phase 1: World Foundation

#### Wave 1: Scene Baseline

**Swarm 1.1 — Port false-earth terrain and grass baseline**
- Owner: Codex
- Tasks:
  - Create `src/world/Terrain.tsx` with procedural rolling mesh.
  - Create `src/world/GrassField.tsx` with distance LOD.
  - Add FBM height and normals utilities in `src/world/terrainMath.ts`.
  - Render terrain + grass in `src/App.tsx` behind the UI shell.
  - Add unit test for terrain height sampling.
- Verification: Storybook or test scene renders terrain at 60 FPS on M1.

**Swarm 1.2 — Scaffold character controller and camera rig**
- Owner: Codex
- Tasks:
  - Create `src/world/Avatar.tsx` minimal abstract humanoid.
  - Port keyboard + touch input hook to `src/hooks/useCharacterInput.ts`.
  - Create `src/world/CameraRig.tsx` third-person follow camera.
  - Wire avatar movement to camera rig.
  - Add test that avatar position updates on keydown.
- Verification: Avatar walks with WASD/arrows; camera follows smoothly.

**Swarm 1.3 — World lighting and atmosphere**
- Owner: Codex
- Tasks:
  - Add ambient + directional lights.
  - Add fog matching chart palette.
  - Add soft cosmic beam placeholder component.
  - Add reduced-motion detection helper.
- Verification: Scene renders without lighting artifacts.

#### Wave 2: Beacon Placement

**Swarm 2.1 — Implement beacon placement and flower variants**
- Owner: Codex
- Tasks:
  - Create `src/components/Beacon.tsx` with flower morphology variants.
  - Create `src/world/BeaconGarden.tsx` that consumes `world-config.json`.
  - Position synthesis at origin and others on a circle/spiral.
  - Add unit test for beacon placement given a manifest.
- Verification: All sample beacons render in correct relative positions.

**Swarm 2.2 — Beacon state machine (dormant, approachable, active)**
- Owner: Codex
- Tasks:
  - Add distance-based beacon state in `src/hooks/useBeaconProximity.ts`.
  - Add faint glow intensification and beam toggle.
  - Add label appearance on approach.
  - Add unit tests for state transitions.
- Verification: Approaching a beacon triggers approachable state.

#### Wave 3: World Integration

**Swarm 3.1 — Wire world-config loader and person route**
- Owner: Copilot
- Tasks:
  - Add `/p/:personId` route.
  - Create `src/hooks/useWorldConfig.ts` to fetch `world-config.json`.
  - Add loading and error states.
  - Add test for config parsing and palette application.
- Verification: Navigating to `/p/harshita` loads the sample world.

**Swarm 3.2 — Performance budget and smoke tests**
- Owner: Gemini
- Tasks:
  - Add adaptive DPR helper.
  - Add frame-time monitoring in dev.
  - Add performance smoke test target.
  - Document performance budget in `docs/performance.md`.
- Verification: 60 FPS on M1 MacBook Air at 1080p.

## 6. Full Task List

### Phase 1 Tasks

| ID | Task | Owner | Depends On | Evidence |
|----|------|-------|------------|----------|
| P1-W1-S1-T1 | Create `src/world/Terrain.tsx` | Codex | — | Unit test renders mesh |
| P1-W1-S1-T2 | Add FBM height utilities | Codex | P1-W1-S1-T1 | Height sampling test |
| P1-W1-S1-T3 | Create `src/world/GrassField.tsx` | Codex | P1-W1-S1-T1 | Visual smoke |
| P1-W1-S2-T1 | Create `src/world/Avatar.tsx` | Codex | — | Test renders |
| P1-W1-S2-T2 | Port `useCharacterInput` hook | Codex | P1-W1-S2-T1 | Position update test |
| P1-W1-S2-T3 | Create `src/world/CameraRig.tsx` | Codex | P1-W1-S2-T2 | Camera follows avatar |
| P1-W1-S3-T1 | Add scene lighting and fog | Codex | — | Visual smoke |
| P1-W1-S3-T2 | Add cosmic beam placeholder | Codex | P1-W1-S3-T1 | Beam renders |
| P1-W2-S1-T1 | Create `src/components/Beacon.tsx` | Codex | P1-W1-S1-T1 | Flower variant renders |
| P1-W2-S1-T2 | Create `src/world/BeaconGarden.tsx` | Codex | P1-W2-S1-T1 | Beacons placed correctly |
| P1-W2-S2-T1 | Add `useBeaconProximity` hook | Codex | P1-W2-S1-T2 | State transition tests |
| P1-W2-S2-T2 | Add beacon labels and glow | Codex | P1-W2-S2-T1 | Visual smoke |
| P1-W3-S1-T1 | Add `/p/:personId` route | Copilot | — | Route test |
| P1-W3-S1-T2 | Create `useWorldConfig` hook | Copilot | P1-W3-S1-T1 | Config parse test |
| P1-W3-S2-T1 | Add adaptive DPR | Gemini | — | Frame time test |
| P1-W3-S2-T2 | Add performance smoke | Gemini | P1-W3-S2-T1 | 60 FPS on M1 |

### Phase 2 Tasks

| ID | Task | Owner | Depends On | Evidence |
|----|------|-------|------------|----------|
| P2-W1-S1-T1 | Create discovery panel component | Codex | P1-W2-S2-T1 | Panel renders on approach |
| P2-W1-S1-T2 | Add glassmorphism Tailwind styles | Codex | P2-W1-S1-T1 | Visual smoke |
| P2-W1-S2-T1 | Add reading asset modal | Codex | P2-W1-S1-T1 | HTML renders |
| P2-W1-S2-T2 | Add audio asset modal | Codex | P2-W1-S2-T1 | Native player renders |
| P2-W2-S1-T1 | Add video asset modal | Codex | P2-W1-S2-T2 | Video player renders |
| P2-W2-S1-T2 | Add slides/PDF asset modal | Codex | P2-W2-S1-T1 | PDF iframe renders |
| P2-W2-S2-T1 | Add study guide markdown modal | Codex | P2-W2-S1-T2 | Markdown renders |
| P2-W3-S1-T1 | Add keyboard navigation for beacons | Codex | P2-W1-S1-T1 | Tab/Enter test |
| P2-W3-S1-T2 | Add reduced-motion mode | Codex | P2-W3-S1-T1 | Motion disabled test |
| P2-W3-S2-T1 | Add ARIA labels and contrast checks | Codex | P2-W3-S1-T2 | Axe smoke |

### Phase 3 Tasks

| ID | Task | Owner | Depends On | Evidence |
|----|------|-------|------------|----------|
| P3-W1-S1-T1 | Expand `buildWorldConfig` to full sections | Copilot | P1-W3-S1-T2 | Adapter test passes |
| P3-W1-S1-T2 | Add build script for `world-config.json` | Copilot | P3-W1-S1-T1 | Script generates config |
| P3-W1-S2-T1 | Add static deploy config | Copilot | P3-W1-S1-T2 | Build output deploys |
| P3-W1-S2-T2 | Add regeneration API stub | Copilot | P3-W1-S2-T1 | POST endpoint test |
| P3-W2-S1-T1 | E2E smoke test for beacon navigation | Gemini | P2-W3-S2-T1 | E2E passes |
| P3-W2-S1-T2 | Final README update | Claude | — | README refreshed |
| P3-W2-S1-T3 | Final typecheck, build, lint | Gemini | — | All green |
| P3-W2-S2-T1 | Push and tag v0.1.0 | Claude | P3-W2-S1-T3 | GitHub release |

## 7. Dependency Rationale

- **World Foundation before UI:** Discovery panel needs beacons; beacons need terrain.
- **Asset modals after beacon interaction:** Modal triggers come from proximity state.
- **Adapter after route:** `world-config.json` loading must exist before full manifest mapping.
- **Performance tests last:** Budget can only be measured after scene complexity is in place.

## 8. Verification Strategy

- **Unit tests:** Vitest for adapter, store, hooks, utilities.
- **Visual smoke:** Manual screenshot comparison for terrain, beacons, and modals.
- **Performance smoke:** 60 FPS on M1 MacBook Air at 1080p in WebGL mode.
- **E2E smoke:** Navigate to `/p/harshita`, open each beacon type, verify asset loads.
- **Accessibility smoke:** Keyboard navigation and reduced-motion mode.

## 9. GitHub Sync and Dispatch Strategy

- Map each swarm to one GitHub issue.
- Issue title format: `[P{phase}-W{wave}-S{swarm}] {concise title}`.
- Include phase/wave/swarm labels.
- Use checklists in issue bodies for tasks.
- Post wave summaries as comments when waves close.

## 10. Worker Bootstrap Packet Strategy

When launching external CLI workers (Codex, Copilot, Gemini):
- Provide repo URL, worktree path, and branch name.
- Include the relevant design doc excerpt and this swarm plan slice.
- Freeze API contracts (types, manifest shape, world-config schema) before dispatch.
- Share the verification command set: `npm test`, `npm run typecheck`, `npm run build`.

## 11. Risks and Fallback Plan

| Risk | Impact | Mitigation |
|------|--------|------------|
| Tailwind v3 vs v4 drift | Build breaks | Pin Tailwind to v3; migrate to v4 later if desired. |
| R3F/Three version incompatibilities | Runtime errors | Lock tested versions; use `peerDependencies` if needed. |
| Performance below 60 FPS | UX degraded | Add LOD, reduce grass density, fallback to simpler terrain. |
| Manifest shape changes | Adapter breaks | Version manifest schema; add validation tests. |
| Auth model unclear for regeneration | Blocked feature | Local bypass for prototype; design auth in Phase 3. |

## GitHub Tracking

Issues will be created from the Phase 1 swarms first, then Phase 2 and Phase 3 as Phase 1 nears completion.

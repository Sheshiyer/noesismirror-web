---
task: "[P1-W2-S2] Implement beacon state machine"
slug: 20260627-120000_beacon-proximity-state-machine
project: noesismirror-web
effort: advanced
effort_source: auto
phase: complete
progress: 16/16
mode: interactive
started: 2026-06-27T12:00:00Z
updated: 2026-06-27T12:08:00Z
---

## Problem

The noesismirror-web world currently renders a placeholder page and has no proximity-based interaction layer. Issue #4 requires a beacon state machine that knows when the avatar/camera is dormant, approachable, or active relative to each beacon, and reflects that state in the shared Zustand store. Without this hook, later waves cannot trigger labels, glow, modals, or asset discovery.

## Vision

A tiny, testable hook that turns distance into state. As the avatar walks through the memory palace, beacons wake up at medium distance and become fully active up close, with the store reliably tracking the single nearest active beacon. Developers can see state transitions in a throwaway debug panel and trust the thresholds through unit tests.

## Out of Scope

- No 3D beacon visual components. Another agent owns `Beacon.tsx`.
- No asset discovery panels, modals, or keyboard navigation.
- No performance smoke, E2E, or accessibility work.
- No changes to package scripts, manifest schema, or world-config loader.
- No new runtime dependencies.

## Principles

- State logic should be deterministic, pure, and unit-testable without a browser canvas.
- Shared mutable state flows through the existing Zustand store; hooks read and write only what they own.
- Throwaway debug UI must not pollute production surfaces or final component APIs.

## Constraints

- Work in the isolated worktree `/Volumes/madara/2026/twc-vault/01-Projects/tryambakam-noesis/noesismirror-web-worktree`.
- Reuse existing types from `src/types/world.ts` and store from `src/stores/worldStore.ts`.
- Distance thresholds are fixed: dormant > 10, approachable 3–10, active < 3.
- The hook must support React Three Fiber's frame loop expectations without per-frame re-render storms.
- Keep changes minimal and focused on proximity state logic.

## Goal

Ship `src/hooks/useBeaconProximity.ts` plus a debug component and unit tests so that every beacon gets a computed state (`dormant`, `approachable`, `active`) based on avatar distance, the store's `activeBeaconId` updates to the closest active beacon or `null`, and `npm test`, `npm run typecheck`, and `npm run build` all pass.

## Criteria

- [ ] ISC-1: `src/hooks/useBeaconProximity.ts` exists and exports a typed hook.
- [ ] ISC-2: Hook accepts `beacons: Beacon[]` and `position: Position2D` (avatar/camera).
- [ ] ISC-3: Hook returns a `BeaconState` of `'dormant' | 'approachable' | 'active'` for each beacon keyed by `id`.
- [ ] ISC-4: Distance thresholds are dormant > 10, approachable 3–10 inclusive, active < 3.
- [ ] ISC-5: Store `activeBeaconId` is set to the nearest active beacon when any beacon is active.
- [ ] ISC-6: Store `activeBeaconId` is cleared to `null` when no beacon is active.
- [ ] ISC-7: `src/components/BeaconStateDebug.tsx` exists and renders each beacon id and state.
- [ ] ISC-8: Debug component is wired or importable without breaking `App.tsx`.
- [ ] ISC-9: `src/hooks/__tests__/useBeaconProximity.test.ts` exists and all beacons dormant when far away.
- [ ] ISC-10: Test covers approachable state at medium distance.
- [ ] ISC-11: Test covers active state and store id set when close.
- [ ] ISC-12: Test covers store id cleared when moving away.
- [ ] ISC-13: Anti: no 3D beacon mesh components or new runtime deps are added.
- [ ] ISC-14: `npm test` passes.
- [ ] ISC-15: `npm run typecheck` passes.
- [ ] ISC-16: `npm run build` passes.

## Test Strategy

| ISC | type | check | threshold | tool |
|-----|------|-------|-----------|------|
| ISC-1 | file-existence | useBeaconProximity.ts exists and exports hook | present | Read |
| ISC-2–3 | code | hook API and return shape | matches spec | Read, unit test |
| ISC-4 | unit | thresholds match spec | exact boundary values | vitest |
| ISC-5–6 | unit | store activeBeaconId transitions | nearest active or null | vitest with useWorldStore |
| ISC-7–8 | code | debug component renders and is importable | renders without error | Read, unit test |
| ISC-9–12 | unit | all threshold and store cases pass | 100% pass | vitest |
| ISC-13 | anti-regression | no forbidden changes | not present | Grep, Read |
| ISC-14 | command | all tests pass | zero failures | npm test |
| ISC-15 | command | no TypeScript errors | zero errors | npm run typecheck |
| ISC-16 | command | production build succeeds | dist/ emitted | npm run build |

## Features

| name | description | satisfies | depends_on | parallelizable |
|------|-------------|-----------|------------|----------------|
| ProximityHook | Compute per-beacon state from distance and sync Zustand store | ISC-1–6 | — | false |
| DebugPanel | Throwaway text overlay listing beacon ids and states | ISC-7–8 | ProximityHook | false |
| UnitTests | Vitest coverage of threshold and store transitions | ISC-9–12 | ProximityHook | false |

## Decisions

## Changelog

## Verification
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  MESHY_BEACON_PREVIEW_ASSIGNMENTS,
  isMeshyBeaconPreviewEnabled,
  resolveMeshyBeaconPreviewAsset,
} from './beaconPreviewAssets';

describe('beaconPreviewAssets', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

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

  it('maps the first two generated beacon orders and Study Guide to preview GLBs only when enabled', () => {
    expect(resolveMeshyBeaconPreviewAsset('beacon-0', 1, '?beaconPreview=meshy')).toEqual({
      slug: 'witness-axis-spire',
      path: '/models/beacon-previews/20260705/witness-axis-spire/model.glb',
      label: 'Witness Axis Spire',
    });

    expect(resolveMeshyBeaconPreviewAsset('beacon-1', 2, '?beaconPreview=meshy')).toEqual({
      slug: 'bhuvar-breath-gate',
      path: '/models/beacon-previews/20260705/bhuvar-breath-gate/model.glb',
      label: 'Bhuvar Breath Gate',
    });
    expect(resolveMeshyBeaconPreviewAsset({
      beaconId: 'beacon-4',
      order: 5,
      label: 'Study Guide',
      type: 'study',
      assetUrl: '/api/assets/harshita/reports/study-guide.md',
    }, undefined, '?beaconPreview=meshy')).toEqual({
      slug: 'patala-memory-obelisk',
      path: '/models/beacon-previews/20260705/patala-memory-obelisk/model.glb',
      label: 'Patala Memory Obelisk',
    });
    expect(resolveMeshyBeaconPreviewAsset('beacon-2', 3, '?beaconPreview=meshy')).toBeNull();
    expect(resolveMeshyBeaconPreviewAsset('beacon-3', 4, '?beaconPreview=meshy')).toBeNull();
    expect(resolveMeshyBeaconPreviewAsset('beacon-0', 1, '')).toBeNull();
  });

  it('defaults to no preview asset when window is unavailable', () => {
    vi.stubGlobal('window', undefined);

    expect(resolveMeshyBeaconPreviewAsset('beacon-0', 1)).toBeNull();
  });
});

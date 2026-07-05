import { describe, expect, it } from 'vitest';
import beaconSource from './Beacon.tsx?raw';
import { LOKA_WORLD_SKIN } from '../worldSkin/lokaSkin';

describe('Beacon grounded POI treatment', () => {
  it('anchors beacons near the grass canopy instead of levitating them', () => {
    expect(LOKA_WORLD_SKIN.beacon.anchorY).toBeLessThan(0.8);
    expect(LOKA_WORLD_SKIN.beacon.breathAmplitude).toBeLessThanOrEqual(0.03);
    expect(beaconSource).toContain('BEACON_ANCHOR_Y');
    expect(beaconSource).not.toContain('const BASE_Y = 1.6');
    expect(beaconSource).not.toContain('* 0.15');
  });

  it('uses POI reveal state for local marker strength', () => {
    expect(beaconSource).toContain('getPoiRevealState');
    expect(beaconSource).toContain('getPoiRevealStrength');
    expect(beaconSource).toContain('uRevealStrength');
    expect(beaconSource).toContain('poiHelperStrength');
    expect(beaconSource).toContain('poiRevealStrength - 0.08');
    expect(beaconSource).not.toContain('opacity={0.85}');
  });

  it('keeps world labels interaction-only', () => {
    expect(beaconSource).toContain("if (state !== 'active') return null");
    expect(beaconSource).not.toContain('APPROACH_DISTANCE + 2 - distance');
  });
});

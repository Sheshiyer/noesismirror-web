import { describe, expect, it } from 'vitest';
import {
  POI_REVEAL_DISTANCE,
  getPoiRevealState,
  getPoiRevealStrength,
} from './poiState';

describe('poiState', () => {
  it('keeps visited as a memory state without relying on distance', () => {
    expect(
      getPoiRevealState({
        distance: Infinity,
        beaconState: 'dormant',
        visited: true,
      }),
    ).toBe('visited');
  });

  it('maps proximity into exploration reveal states', () => {
    expect(getPoiRevealState({ distance: 24, beaconState: 'dormant' })).toBe('hidden');
    expect(getPoiRevealState({ distance: 12, beaconState: 'dormant' })).toBe('sensed');
    expect(getPoiRevealState({ distance: 5.5, beaconState: 'dormant' })).toBe('identified');
    expect(getPoiRevealState({ distance: 2.5, beaconState: 'dormant' })).toBe('interaction');
  });

  it('trusts explicit beacon proximity state when present', () => {
    expect(getPoiRevealState({ distance: 9, beaconState: 'approachable' })).toBe('identified');
    expect(getPoiRevealState({ distance: 5, beaconState: 'active' })).toBe('interaction');
  });

  it('keeps reveal thresholds ordered from far to near', () => {
    expect(POI_REVEAL_DISTANCE.sensed).toBeGreaterThan(POI_REVEAL_DISTANCE.identified);
    expect(POI_REVEAL_DISTANCE.identified).toBeGreaterThan(POI_REVEAL_DISTANCE.interaction);
  });

  it('increases reveal strength as the POI becomes more knowable', () => {
    expect(getPoiRevealStrength('hidden')).toBeLessThan(getPoiRevealStrength('sensed'));
    expect(getPoiRevealStrength('sensed')).toBeLessThan(getPoiRevealStrength('identified'));
    expect(getPoiRevealStrength('identified')).toBeLessThan(getPoiRevealStrength('interaction'));
    expect(getPoiRevealStrength('interaction')).toBeLessThan(getPoiRevealStrength('visited'));
  });
});

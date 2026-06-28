import { describe, it, expect } from 'vitest';
import { computeBeaconProximity } from '../useBeaconProximity';
import type { Beacon } from '../../types/world';

function makeBeacon(id: string, x: number, z: number): Beacon {
  return {
    id,
    label: id,
    type: 'study',
    assetUrl: '/packs/test.md',
    position: { x, z },
    flower: 'lotus',
    summary: id,
  };
}

describe('computeBeaconProximity', () => {
  const beacons = [
    makeBeacon('origin', 0, 0),
    makeBeacon('far', 0, 20),
  ];

  it('marks nearby beacon active', () => {
    const result = computeBeaconProximity(beacons, { x: 0, z: 1 });
    expect(result.states['origin']).toBe('active');
    expect(result.activeBeaconId).toBe('origin');
  });

  it('marks medium-distance beacon approachable', () => {
    const result = computeBeaconProximity(beacons, { x: 0, z: 5 });
    expect(result.states['origin']).toBe('approachable');
    expect(result.activeBeaconId).toBeNull();
  });

  it('marks distant beacon dormant', () => {
    const result = computeBeaconProximity(beacons, { x: 0, z: 50 });
    expect(result.states['far']).toBe('dormant');
    expect(result.activeBeaconId).toBeNull();
  });

  it('picks nearest active beacon', () => {
    const close = makeBeacon('close', 0, 2);
    const closer = makeBeacon('closer', 0, 1);
    const result = computeBeaconProximity([close, closer], { x: 0, z: 0 });
    expect(result.activeBeaconId).toBe('closer');
  });
});

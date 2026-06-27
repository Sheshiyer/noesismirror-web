import { describe, it, expect } from 'vitest';
import { useWorldStore } from '../worldStore';

describe('worldStore', () => {
  it('starts with no active beacon', () => {
    expect(useWorldStore.getState().activeBeaconId).toBeNull();
  });

  it('sets and clears active beacon', () => {
    useWorldStore.getState().setActiveBeacon('synthesis');
    expect(useWorldStore.getState().activeBeaconId).toBe('synthesis');
    useWorldStore.getState().clearActiveBeacon();
    expect(useWorldStore.getState().activeBeaconId).toBeNull();
  });
});

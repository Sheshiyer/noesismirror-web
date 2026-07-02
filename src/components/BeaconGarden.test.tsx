import { render, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getSectionRegister } from '../worldSkin/lokaSkin';
import { useGameStore } from '../core/store/gameStore';
import type { BeaconState, WorldConfig } from '../types/world';
import { BeaconGarden } from './BeaconGarden';

const proximityState = vi.hoisted(() => ({
  states: {} as Record<string, BeaconState>,
  distances: {} as Record<string, number>,
}));

vi.mock('../hooks/useBeaconProximity', () => ({
  APPROACH_DISTANCE: 6,
  useBeaconProximity: () => proximityState,
}));

vi.mock('./Beacon', () => ({
  Beacon: () => null,
}));

vi.mock('./cosmic/BeaconDrone', () => ({
  BeaconDrone: () => null,
}));

vi.mock('../core/events', () => ({
  gameEvents: {
    emit: vi.fn(),
  },
}));

const worldConfig: WorldConfig = {
  personId: 'harshita',
  personName: 'Harshita',
  beacons: [
    {
      id: 'part-1',
      label: 'Part 1',
      summary: 'Embodied field',
      type: 'reading',
      position: { x: 0, z: 0 },
      assetUrl: '/api/assets/harshita/part-1.md',
      order: 3,
    },
  ],
};

describe('BeaconGarden world color register', () => {
  beforeEach(() => {
    proximityState.states = {};
    proximityState.distances = {};
    useGameStore.setState({
      currentWorldColorRegister: null,
      currentBeaconColorHex: null,
      currentBeaconHueShift: 0,
    });
  });

  it('emits the closest approachable beacon as a full loka register', async () => {
    proximityState.states = { 'part-1': 'approachable' };
    proximityState.distances = { 'part-1': 2 };

    render(<BeaconGarden config={worldConfig} />);

    const register = getSectionRegister('part-1', 3);
    await waitFor(() => {
      expect(useGameStore.getState().currentWorldColorRegister).toEqual(register);
    });
    expect(useGameStore.getState().currentBeaconColorHex).toBe(register.colorHex);
    expect(useGameStore.getState().currentBeaconHueShift).toBe(register.hueShift);
  });

  it('clears the register when no beacon is in range', async () => {
    useGameStore.getState().setCurrentWorldColorRegister(getSectionRegister('part-1'));
    proximityState.states = { 'part-1': 'dormant' };
    proximityState.distances = { 'part-1': 12 };

    render(<BeaconGarden config={worldConfig} />);

    await waitFor(() => {
      expect(useGameStore.getState().currentWorldColorRegister).toBeNull();
    });
    expect(useGameStore.getState().currentBeaconColorHex).toBeNull();
    expect(useGameStore.getState().currentBeaconHueShift).toBe(0);
  });
});

import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import WorldScene from '../WorldScene';
import type { WorldConfig } from '../../types/world';

const config: WorldConfig = {
  personId: 'harshita',
  personName: 'Harshita',
  palette: { primary: '#2A9D8F', secondary: '#E9C46A', accent: '#264653', terrain: ['#1a2f2b', '#2A9D8F', '#E9C46A'] },
  terrainSeed: 'harshita-19871015',
  beacons: [],
  regeneration: { endpoint: '/api/regenerate/harshita', allowed: true },
};

describe('WorldScene', () => {
  it('renders a canvas for the world config', () => {
    const { container } = render(<WorldScene config={config} beaconStates={{}} activeBeaconId={null} />);
    expect(container.querySelector('canvas')).toBeTruthy();
  });
});

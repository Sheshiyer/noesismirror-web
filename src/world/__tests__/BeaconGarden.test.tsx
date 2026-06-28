import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Canvas } from '@react-three/fiber';
import BeaconGarden from '../BeaconGarden';
import type { Beacon } from '../../types/world';

const beacons: Beacon[] = [
  {
    id: 'synthesis',
    label: 'Synthesis',
    type: 'study',
    assetUrl: '/synthesis.md',
    position: { x: 0, z: 0 },
    flower: 'composite-bloom',
    summary: 'Weekly practices.',
  },
];

describe('BeaconGarden', () => {
  it('renders beacons from props', () => {
    const { container } = render(
      <Canvas>
        <BeaconGarden beacons={beacons} states={{ synthesis: 'active' }} activeBeaconId="synthesis" />
      </Canvas>,
    );
    expect(container.querySelector('canvas')).toBeTruthy();
  });
});

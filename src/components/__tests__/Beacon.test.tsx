import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Canvas } from '@react-three/fiber';
import Beacon from '../Beacon';
import type { Beacon as BeaconType } from '../../types/world';

const beacon: BeaconType = {
  id: 'synthesis',
  label: 'Synthesis',
  type: 'study',
  assetUrl: '/synthesis.md',
  position: { x: 0, z: 0 },
  flower: 'composite-bloom',
  summary: 'Weekly practices.',
};

describe('Beacon', () => {
  it('renders without crashing', () => {
    const { container } = render(
      <Canvas>
        <Beacon beacon={beacon} state="dormant" />
      </Canvas>,
    );
    expect(container.querySelector('canvas')).toBeTruthy();
  });
});

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { WorldConfig } from '../types/world';
import { WorldController } from './WorldController';

vi.mock('@react-three/fiber', () => ({
  useFrame: vi.fn(),
}));

vi.mock('three/webgpu', () => ({
  Color: class {
    set() {}
  },
  Vector3: class {
    constructor(
      public x = 0,
      public y = 0,
      public z = 0,
    ) {}
  },
}));

vi.mock('@core', () => ({
  AsyncCompile: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('../core/shaders/uniforms', () => ({
  uTime: { value: 0 },
  uDeltaTime: { value: 0 },
  uGlobalHueShift: { value: 0 },
  uWindDir: { value: { set: vi.fn() } },
  uWindScale: { value: 1 },
  uWindSpeed: { value: 1 },
  uWindStrength: { value: 1 },
  uWindFacing: { value: 1 },
  uTerrainAmp: { value: 1 },
  uTerrainFreq: { value: 1 },
  uTerrainSeed: { value: 1 },
  uTerrainColor: { value: { set: vi.fn() } },
}));

vi.mock('../core/store/gameStore', () => ({
  useGameStore: (selector: (state: Record<string, unknown>) => unknown) =>
    selector({
      setActiveTargets: vi.fn(),
      setComponentReady: vi.fn(),
      characterRef: { current: null },
    }),
}));

vi.mock('./cosmic/CosmicSystem', () => ({
  CosmicSystem: () => null,
}));

vi.mock('./Terrain', () => ({
  Terrain: () => null,
}));

vi.mock('./background/StarrySky', () => ({
  StarrySky: () => null,
}));

vi.mock('./Rose/Rose', () => ({
  default: () => null,
}));

vi.mock('./grass/GrassWebGPU', () => ({
  default: () => null,
}));

vi.mock('./character', () => ({
  Character: () => null,
}));

vi.mock('../debug/GrassCullingDebug', () => ({
  GrassCullingDebug: () => null,
}));

vi.mock('./BeaconGarden', () => ({
  BeaconGarden: ({ onBeaconClick }: { onBeaconClick?: (beaconId: string) => void }) => (
    <button type="button" onClick={() => onBeaconClick?.('quiz')}>
      garden quiz beacon
    </button>
  ),
}));

const worldConfig: WorldConfig = {
  personId: 'harshita',
  personName: 'Harshita',
  beacons: [
    {
      id: 'quiz',
      label: 'Quiz',
      summary: 'Knowledge check',
      type: 'study',
      position: { x: 4, z: 0 },
      assetUrl: '/api/assets/harshita/quiz/quiz.md',
    },
  ],
};

describe('WorldController beacon triggers', () => {
  it('forwards 3D beacon clicks from BeaconGarden', () => {
    const onBeaconClick = vi.fn();

    render(<WorldController config={worldConfig} onBeaconClick={onBeaconClick} />);
    fireEvent.click(screen.getByRole('button', { name: /garden quiz beacon/i }));

    expect(onBeaconClick).toHaveBeenCalledWith('quiz');
  });
});

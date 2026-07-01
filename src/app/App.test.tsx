import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { WorldConfig } from '../types/world';
import App from './App';

vi.mock('@react-three/fiber', () => {
  const useLoader = Object.assign(vi.fn(), { preload: vi.fn() });
  return {
    Canvas: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    useLoader,
  };
});

vi.mock('@react-three/drei', () => {
  const useGLTF = Object.assign(vi.fn(), { preload: vi.fn() });
  return {
    PerformanceMonitor: () => null,
    useGLTF,
  };
});

vi.mock('three/webgpu', () => ({
  Scene: class {},
  WebGPURenderer: class {
    autoClear = false;
    sortObjects = false;
    toneMapping = null;
    toneMappingExposure = 1;
    init() {
      return Promise.resolve(this);
    }
    setClearColor() {}
  },
  ACESFilmicToneMapping: 'ACESFilmicToneMapping',
}));

vi.mock('three', () => ({
  AudioLoader: class {},
}));

vi.mock('@core', () => ({
  AudioManager: () => null,
  KTX2Preloader: () => null,
  KeyboardMapper: () => null,
}));

vi.mock('@core/hooks/useShortcut', () => ({
  useShortcut: vi.fn(),
}));

vi.mock('../components/DirectionalLight', () => ({
  DirectionalLight: () => null,
}));

vi.mock('../components/Effects/Effects', () => ({
  default: () => null,
}));

vi.mock('../components/camera/CameraViewControl', () => ({
  CameraViewControl: () => null,
}));

vi.mock('../components/background/Background', () => ({
  NorthStar: () => null,
  CharacterShadow: () => null,
}));

vi.mock('../components/HDREnvironment', () => ({
  HDREnvironment: () => null,
}));

vi.mock('../components/WorldController', () => ({
  WorldController: ({ onBeaconClick }: { onBeaconClick?: (beaconId: string) => void }) => (
    <button type="button" onClick={() => onBeaconClick?.('quiz')}>
      controller quiz beacon
    </button>
  ),
}));

vi.mock('../core/store/gameStore', () => ({
  useGameStore: (selector: (state: Record<string, unknown>) => unknown) =>
    selector({
      toggleCameraMode: vi.fn(),
      setGpuError: vi.fn(),
      setAudioListener: vi.fn(),
      gpuError: null,
    }),
}));

vi.mock('../core/utils/DeviceDetector', () => ({
  DeviceDetector: () => null,
}));

vi.mock('../ui/UI', () => ({
  UI: () => null,
}));

vi.mock('../components/Rose/core', () => ({
  preloadVATAssets: vi.fn(),
}));

vi.mock('../components/Rose/core/config', () => ({
  ROSE_TEXTURES: [],
}));

vi.mock('../components/character/config', () => ({
  BODY_TEXTURE_PATHS: [],
  DETAIL_TEXTURE_PATHS: [],
  MODEL_PATHS: [],
}));

vi.mock('../core/input/controls', () => ({
  input: {},
  keyBindings: {},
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

describe('App beacon triggers', () => {
  it('forwards beacon clicks to WorldController', () => {
    const onBeaconClick = vi.fn();

    render(<App config={worldConfig} onBeaconClick={onBeaconClick} />);
    fireEvent.click(screen.getByRole('button', { name: /controller quiz beacon/i }));

    expect(onBeaconClick).toHaveBeenCalledWith('quiz');
  });
});

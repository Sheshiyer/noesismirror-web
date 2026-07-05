import * as React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LOKA_WORLD_SKIN } from '../worldSkin/lokaSkin';
import type { WorldConfig } from '../types/world';
import App from './App';

const appMocks = vi.hoisted(() => ({
  canvasChildren: [] as React.ReactNode[],
  hdrEnvironment: vi.fn(),
  ambientLight: vi.fn(),
  rendererSetClearColor: vi.fn(),
  rendererInstances: [] as Array<{ toneMappingExposure: number; toneMapping: unknown }>,
}));

function findIntrinsicElement(node: React.ReactNode, type: string): React.ReactElement | undefined {
  let found: React.ReactElement | undefined;

  React.Children.forEach(node, (child) => {
    if (found || !React.isValidElement(child)) return;

    if (child.type === type) {
      found = child;
      return;
    }

    found = findIntrinsicElement(
      (child.props as { children?: React.ReactNode }).children,
      type,
    );
  });

  return found;
}

vi.mock('@react-three/fiber', () => {
  const useLoader = Object.assign(vi.fn(), { preload: vi.fn() });
  return {
    Canvas: ({
      children,
      gl,
    }: {
      children: React.ReactNode;
      gl?: (canvas: HTMLCanvasElement) => Promise<unknown>;
    }) => {
      appMocks.canvasChildren.push(children);
      void gl?.({} as HTMLCanvasElement);
      return <div>{children}</div>;
    },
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
    constructor() {
      appMocks.rendererInstances.push(this);
    }
    init() {
      return Promise.resolve(this);
    }
    setClearColor(color: string) {
      appMocks.rendererSetClearColor(color);
    }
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

vi.mock('../components/AtmosphereCycle', () => ({
  LokaAtmosphereRuntime: () => null,
  LokaAmbientLight: (props: { enabled: boolean }) => {
    appMocks.ambientLight({
      ...props,
      intensity: LOKA_WORLD_SKIN.lighting.ambientIntensity,
      color: LOKA_WORLD_SKIN.lighting.fogColor,
    });
    return null;
  },
}));

vi.mock('../components/camera/CameraViewControl', () => ({
  CameraViewControl: () => null,
}));

vi.mock('../components/background/Background', () => ({
  NorthStar: () => null,
  CharacterShadow: () => null,
}));

vi.mock('../components/HDREnvironment', () => ({
  HDREnvironment: (props: { files: string; intensity: number }) => {
    appMocks.hdrEnvironment(props);
    return null;
  },
}));

vi.mock('../components/WorldController', () => ({
  WorldController: ({ onBeaconClick }: { onBeaconClick?: (beaconId: string) => void }) => (
    <button type="button" onClick={() => onBeaconClick?.('quiz')}>
      controller quiz beacon
    </button>
  ),
}));

vi.mock('../core/store/gameStore', () => ({
  useGameStore: Object.assign((selector: (state: Record<string, unknown>) => unknown) =>
    selector({
      toggleCameraMode: vi.fn(),
      setGpuError: vi.fn(),
      setAudioListener: vi.fn(),
      gpuError: null,
    }), {
    getState: () => ({ quality: 'high' }),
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
  beforeEach(() => {
    appMocks.canvasChildren.length = 0;
    appMocks.hdrEnvironment.mockClear();
    appMocks.ambientLight.mockClear();
    appMocks.rendererSetClearColor.mockClear();
    appMocks.rendererInstances.length = 0;
  });

  it('forwards beacon clicks to WorldController', () => {
    const onBeaconClick = vi.fn();

    render(<App config={worldConfig} onBeaconClick={onBeaconClick} />);
    fireEvent.click(screen.getByRole('button', { name: /controller quiz beacon/i }));

    expect(onBeaconClick).toHaveBeenCalledWith('quiz');
  });

  it('uses the loka world skin for renderer, fog, HDR, and ambient atmosphere', () => {
    render(<App config={worldConfig} />);

    expect(appMocks.rendererSetClearColor).toHaveBeenCalledWith(LOKA_WORLD_SKIN.sky.clear);
    expect(appMocks.rendererInstances[0]?.toneMappingExposure).toBe(
      LOKA_WORLD_SKIN.lighting.toneExposure,
    );

    expect(appMocks.hdrEnvironment).toHaveBeenCalledWith(
      expect.objectContaining({
        files: '/textures/potsdamer_platz_1k_nb.hdr',
        intensity: LOKA_WORLD_SKIN.lighting.hdrIntensity,
      }),
    );

    const fog = findIntrinsicElement(appMocks.canvasChildren[0], 'fog');
    expect(fog?.props).toMatchObject({
      args: [
        LOKA_WORLD_SKIN.lighting.fogColor,
        LOKA_WORLD_SKIN.lighting.fogNear,
        LOKA_WORLD_SKIN.lighting.fogFar,
      ],
    });

    expect(appMocks.ambientLight).toHaveBeenCalledWith(expect.objectContaining({
      enabled: false,
      intensity: LOKA_WORLD_SKIN.lighting.ambientIntensity,
      color: LOKA_WORLD_SKIN.lighting.fogColor,
    }));
  });
});

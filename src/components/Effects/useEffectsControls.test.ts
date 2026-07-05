import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LOKA_WORLD_SKIN } from '../../worldSkin/lokaSkin';
import { CameraMode } from '../../core/store/gameStore';
import { useEffectsControls } from './useEffectsControls';

const storeState = vi.hoisted(() => ({
  cameraMode: 0,
  quality: 'high' as 'low' | 'medium' | 'high',
}));

vi.mock('../../core/store/gameStore', () => ({
  CameraMode: {
    Follow: 0,
    FPV: 1,
    Detached: 2,
  },
  useGameStore: (selector: (state: typeof storeState) => unknown) => selector(storeState),
}));

describe('useEffectsControls', () => {
  it('derives bloom and tone values from the loka world skin', () => {
    const { result } = renderHook(() => useEffectsControls());

    expect(result.current.bloom).toMatchObject({
      threshold: LOKA_WORLD_SKIN.effects.bloomThreshold,
      strength: LOKA_WORLD_SKIN.effects.bloomStrength,
      radius: LOKA_WORLD_SKIN.effects.bloomRadius,
    });
    expect(result.current.toneMapping).toMatchObject({
      enabled: true,
      exposure: LOKA_WORLD_SKIN.lighting.toneExposure,
    });
  });

  it('uses loka depth-of-field values for the embodied follow camera', () => {
    storeState.cameraMode = CameraMode.Follow;

    const { result } = renderHook(() => useEffectsControls());

    expect(result.current.dof).toMatchObject({
      focusDistance: LOKA_WORLD_SKIN.effects.dofFocusDistance,
      focalLength: LOKA_WORLD_SKIN.effects.dofFocalLength,
      bokehScale: LOKA_WORLD_SKIN.effects.dofBokehScale,
    });
  });
});

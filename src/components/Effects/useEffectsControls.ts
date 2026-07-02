import { useMemo } from 'react';
import { useGameStore, CameraMode } from '../../core/store/gameStore';
import { LOKA_WORLD_SKIN } from '../../worldSkin/lokaSkin';

const EFFECTS_CONFIG = {
  smaa: {
    enabled: false,
  },
  bloom: {
    enabled: true,
    threshold: LOKA_WORLD_SKIN.effects.bloomThreshold,
    strength: LOKA_WORLD_SKIN.effects.bloomStrength,
    radius: LOKA_WORLD_SKIN.effects.bloomRadius,
  },
  toneMapping: {
    enabled: true,
    exposure: LOKA_WORLD_SKIN.lighting.toneExposure,
  },
  dof: {
    [CameraMode.Follow]: {
      enabled: true,
      autofocus: true,
      focusDistance: LOKA_WORLD_SKIN.effects.dofFocusDistance,
      focalLength: LOKA_WORLD_SKIN.effects.dofFocalLength,
      bokehScale: LOKA_WORLD_SKIN.effects.dofBokehScale,
    },
    [CameraMode.Detached]: {
      enabled: true,
      autofocus: false,
      focusDistance: 5,
      focalLength: 10.0,
      bokehScale: 5,
    },
    [CameraMode.FPV]: {
      enabled: false,
      autofocus: false,
      focusDistance: 10,
      focalLength: 50.0,
      bokehScale: 3,
    },
  },
};

export function useEffectsControls() {
  const cameraMode = useGameStore((state) => state.cameraMode);
  const quality = useGameStore((state) => state.quality);
  const isHighQuality = quality === 'high';

  const dof = useMemo(() => {
    switch (cameraMode) {
      case CameraMode.FPV:
        return EFFECTS_CONFIG.dof[CameraMode.FPV];
      case CameraMode.Detached:
        return EFFECTS_CONFIG.dof[CameraMode.Detached];
      case CameraMode.Follow:
      default:
        return EFFECTS_CONFIG.dof[CameraMode.Follow];
    }
  }, [cameraMode]);

  return {
    isHighQuality,
    cameraMode,
    smaa: EFFECTS_CONFIG.smaa.enabled,
    bloom: EFFECTS_CONFIG.bloom,
    toneMapping: EFFECTS_CONFIG.toneMapping,
    dof,
  };
}

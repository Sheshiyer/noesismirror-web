// @ts-nocheck
import { useRef, Suspense, useEffect } from 'react';
import { MathUtils } from 'three';
import { useCosmicBeamSpawner } from './hooks/useCosmicBeamSpawner';
import { useCosmicWaves } from './hooks/useCosmicWaves';
import { CosmicBeams, CosmicBeamsRef } from './CosmicBeams';
import { BeamAudio } from './BeamAudio';
import { gameEvents } from '../../core/events';
import { useShortcut } from '@core/hooks/useShortcut';
import { DEFAULT_WAVE_PARAMS } from './config';

export function CosmicSystem() {
  const beamsRef = useRef<CosmicBeamsRef>(null);
  const waveParams = DEFAULT_WAVE_PARAMS;

  useCosmicWaves({ waveParams });

  const { spawnBeam } = useCosmicBeamSpawner({
    beamsRef,
    waveParams,
    onBeamSpawn: (position) => {
      beamsRef.current?.triggerBeam(position, (hitPos) => {
        const radius = MathUtils.lerp(waveParams.radiusMin, waveParams.radiusMax, Math.random());
        gameEvents.emit('beam:hit', { position: hitPos, radius });
      });
    },
  });

  useShortcut('z', () => {
    spawnBeam();
  });

  return (
    <>
      <CosmicBeams ref={beamsRef} />
      <Suspense fallback={null}>
        <BeamAudio />
      </Suspense>
    </>
  );
}

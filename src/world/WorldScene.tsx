import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import Terrain from './Terrain';
import GrassField from './GrassField';
import Avatar from './Avatar';
import CameraRig from './CameraRig';
import BeaconGarden from './BeaconGarden';
import type { WorldConfig, BeaconState } from '../types/world';

export interface WorldSceneProps {
  config: WorldConfig;
  beaconStates: Record<string, BeaconState>;
  activeBeaconId: string | null;
}

export default function WorldScene({ config, beaconStates, activeBeaconId }: WorldSceneProps) {
  const seed = config.terrainSeed
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  return (
    <Canvas
      className="absolute inset-0"
      shadows
      camera={{ position: [0, 5, 7], fov: 55 }}
      dpr={[1, 1.5]}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={0.5} />
        <directionalLight
          position={[10, 20, 10]}
          intensity={1.2}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <Terrain size={160} segments={80} seed={seed} palette={config.palette} />
        <GrassField size={120} count={3000} seed={seed} tint="#4a7c59" />
        <BeaconGarden beacons={config.beacons} states={beaconStates} activeBeaconId={activeBeaconId} />
        <Avatar speed={6} />
        <CameraRig />
      </Suspense>
    </Canvas>
  );
}

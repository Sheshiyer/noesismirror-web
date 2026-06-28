import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import Beacon from '../components/Beacon';
import type { Beacon as BeaconType, BeaconState } from '../types/world';

export interface BeaconGardenProps {
  beacons: BeaconType[];
  states: Record<string, BeaconState>;
  activeBeaconId: string | null;
}

export default function BeaconGarden({ beacons, states, activeBeaconId }: BeaconGardenProps) {
  const pulseRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!pulseRef.current || !activeBeaconId) return;
    const time = state.clock.elapsedTime;
    const scale = 1 + Math.sin(time * 3) * 0.15;
    pulseRef.current.scale.setScalar(scale);
  });

  return (
    <group name="beacon-garden">
      {beacons.map((beacon) => (
        <group key={beacon.id}>
          <Beacon beacon={beacon} state={states[beacon.id] ?? 'dormant'} />
          {activeBeaconId === beacon.id && (
            <group ref={pulseRef} position={[beacon.position.x, 1.5, beacon.position.z]}>
              <ringGeometry args={[0.6, 0.7, 32]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.3} side={THREE.DoubleSide} />
            </group>
          )}
        </group>
      ))}
    </group>
  );
}

import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { Beacon, BeaconState } from '../types/world';

export interface BeaconProps {
  beacon: Beacon;
  state: BeaconState;
}

function buildGeometry(variant: Beacon['flower'], _color: THREE.Color): THREE.BufferGeometry {
  switch (variant) {
    case 'lotus': {
      const geo = new THREE.CylinderGeometry(0, 0.25, 0.5, 6);
      geo.rotateX(Math.PI / 2);
      return geo;
    }
    case 'spiral-reed': {
      const geo = new THREE.ConeGeometry(0.08, 1.2, 8);
      return geo;
    }
    case 'crystal-cluster': {
      return new THREE.IcosahedronGeometry(0.2, 0);
    }
    case 'flame-ring': {
      return new THREE.TorusGeometry(0.2, 0.06, 8, 16);
    }
    case 'composite-bloom':
    default: {
      const petals = new THREE.Group();
      const geo = new THREE.SphereGeometry(0.15, 8, 8);
      for (let i = 0; i < 5; i += 1) {
        const petal = new THREE.Mesh(geo, new THREE.MeshStandardMaterial());
        const angle = (i / 5) * Math.PI * 2;
        petal.position.set(Math.cos(angle) * 0.2, 0, Math.sin(angle) * 0.2);
        petals.add(petal);
      }
      // Return a simple icosahedron for the core; we will compose in JSX.
      return new THREE.IcosahedronGeometry(0.12, 0);
    }
  }
}

export default function Beacon({ beacon, state }: BeaconProps) {
  const groupRef = useRef<THREE.Group>(null);
  const color = new THREE.Color(beacon.type === 'study' ? '#E9C46A' : '#2A9D8F');

  useFrame((stateClock) => {
    if (!groupRef.current) return;
    const time = stateClock.clock.elapsedTime;
    groupRef.current.position.y = 1.5 + Math.sin(time * 1.5) * 0.08;

    if (state === 'active') {
      const scale = 1 + Math.sin(time * 4) * 0.1;
      groupRef.current.scale.setScalar(scale);
    } else if (state === 'approachable') {
      groupRef.current.scale.setScalar(1);
    } else {
      groupRef.current.scale.setScalar(0.85);
    }
  });

  const coreGeometry = buildGeometry(beacon.flower, color);

  return (
    <group ref={groupRef} position={[beacon.position.x, 1.5, beacon.position.z]} name={`beacon-${beacon.id}`}>
      <pointLight
        color={color}
        intensity={state === 'active' ? 2 : state === 'approachable' ? 1 : 0.4}
        distance={state === 'active' ? 8 : 4}
      />

      {beacon.flower === 'composite-bloom' ? (
        <group>
          {[0, 1, 2, 3, 4].map((i) => {
            const angle = (i / 5) * Math.PI * 2;
            return (
              <mesh
                key={i}
                position={[Math.cos(angle) * 0.2, 0, Math.sin(angle) * 0.2]}
                geometry={new THREE.SphereGeometry(0.15, 8, 8)}
              >
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} />
              </mesh>
            );
          })}
          <mesh geometry={new THREE.IcosahedronGeometry(0.12, 0)}>
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.5} />
          </mesh>
        </group>
      ) : (
        <mesh geometry={coreGeometry}>
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={state === 'active' ? 0.6 : 0.2}
            transparent
            opacity={state === 'dormant' ? 0.6 : 0.95}
          />
        </mesh>
      )}
    </group>
  );
}

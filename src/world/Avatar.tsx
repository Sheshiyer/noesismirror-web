import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useCharacterInput } from '../hooks/useCharacterInput';

export interface AvatarProps {
  /** Movement speed in world units per second. */
  speed?: number;
  /** Starting position. */
  position?: THREE.Vector3;
}

const DEFAULT_SPEED = 6;

export default function Avatar({
  speed = DEFAULT_SPEED,
  position = new THREE.Vector3(0, 0.9, 0),
}: AvatarProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { vector } = useCharacterInput();

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    // Delta-cap to avoid teleporting on lag spikes.
    const dt = Math.min(delta, 0.1);
    group.position.x += vector.x * speed * dt;
    group.position.z += vector.z * speed * dt;

    // Face movement direction.
    if (vector.lengthSq() > 0.001) {
      const targetRotation = Math.atan2(vector.x, vector.z);
      group.rotation.y = targetRotation;
    }
  });

  return (
    <group ref={groupRef} name="avatar-group" position={position}>
      {/* Head */}
      <mesh position={[0, 1.5, 0]} castShadow>
        <sphereGeometry args={[0.25, 16, 16]} />
        <meshStandardMaterial color="#E9C46A" roughness={0.6} />
      </mesh>

      {/* Torso */}
      <mesh position={[0, 0.9, 0]} castShadow>
        <capsuleGeometry args={[0.22, 0.7, 4, 8]} />
        <meshStandardMaterial color="#264653" roughness={0.7} />
      </mesh>

      {/* Shoulders / arms */}
      <mesh position={[-0.35, 1.1, 0]} castShadow>
        <capsuleGeometry args={[0.08, 0.55, 4, 8]} />
        <meshStandardMaterial color="#2A9D8F" roughness={0.7} />
      </mesh>
      <mesh position={[0.35, 1.1, 0]} castShadow>
        <capsuleGeometry args={[0.08, 0.55, 4, 8]} />
        <meshStandardMaterial color="#2A9D8F" roughness={0.7} />
      </mesh>

      {/* Legs */}
      <mesh position={[-0.14, 0.35, 0]} castShadow>
        <capsuleGeometry args={[0.09, 0.6, 4, 8]} />
        <meshStandardMaterial color="#E76F51" roughness={0.7} />
      </mesh>
      <mesh position={[0.14, 0.35, 0]} castShadow>
        <capsuleGeometry args={[0.09, 0.6, 4, 8]} />
        <meshStandardMaterial color="#E76F51" roughness={0.7} />
      </mesh>
    </group>
  );
}

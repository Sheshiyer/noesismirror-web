import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getTerrainHeight } from './terrainMath';

export interface GrassFieldProps {
  size?: number;
  count?: number;
  seed?: number;
  tint?: string;
}

export default function GrassField({
  size = 120,
  count = 4000,
  seed = 0,
  tint = '#4a7c59',
}: GrassFieldProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const color = useMemo(() => new THREE.Color(tint), [tint]);

  const { dummy, instances } = useMemo(() => {
    const d = new THREE.Object3D();
    const positions: THREE.Vector3[] = [];
    const scales: number[] = [];

    for (let i = 0; i < count; i += 1) {
      const x = (Math.random() - 0.5) * size;
      const z = (Math.random() - 0.5) * size;
      const y = getTerrainHeight(x, z, seed);
      positions.push(new THREE.Vector3(x, y, z));
      const dist = Math.sqrt(x * x + z * z);
      const lodScale = dist > size * 0.35 ? 0.5 : 1;
      scales.push((0.6 + Math.random() * 0.8) * lodScale);
    }

    return { dummy: d, instances: { positions, scales } };
  }, [size, count, seed]);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.elapsedTime;
    for (let i = 0; i < count; i += 1) {
      const pos = instances.positions[i];
      const scale = instances.scales[i];
      dummy.position.copy(pos);
      dummy.scale.set(0.05 * scale, 0.6 * scale, 0.05 * scale);
      dummy.rotation.z = Math.sin(time * 1.5 + pos.x * 0.5 + pos.z * 0.3) * 0.08;
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} receiveShadow>
      <planeGeometry args={[1, 1]} />
      <meshStandardMaterial color={color} side={THREE.DoubleSide} transparent opacity={0.9} />
    </instancedMesh>
  );
}

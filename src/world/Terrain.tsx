import { useMemo } from 'react';
import * as THREE from 'three';
import { getTerrainHeight, type TerrainPalette } from './terrainMath';

export interface TerrainProps {
  size?: number;
  segments?: number;
  seed?: number;
  palette: TerrainPalette;
}

export default function Terrain({
  size = 160,
  segments = 80,
  seed = 0,
  palette,
}: TerrainProps) {
    const { geometry } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    geo.rotateX(-Math.PI / 2);

    const position = geo.attributes.position;
    const count = position.count;
    const colorArray = new Float32Array(count * 3);
    const cLow = new THREE.Color(palette.terrain[0] ?? '#1a2f2b');
    const cMid = new THREE.Color(palette.terrain[1] ?? '#2A9D8F');
    const cHigh = new THREE.Color(palette.terrain[2] ?? '#E9C46A');

    for (let i = 0; i < count; i += 1) {
      const x = position.getX(i);
      const z = position.getZ(i);
      const y = getTerrainHeight(x, z, seed);
      position.setY(i, y);

      const t = THREE.MathUtils.smoothstep((y + 4) / 8, 0, 1);
      const c = new THREE.Color().lerpColors(
        t < 0.5 ? cLow : cMid,
        t < 0.5 ? cMid : cHigh,
        t < 0.5 ? t * 2 : (t - 0.5) * 2,
      );
      colorArray[i * 3] = c.r;
      colorArray[i * 3 + 1] = c.g;
      colorArray[i * 3 + 2] = c.b;
    }

    geo.computeVertexNormals();
    geo.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));

    return { geometry: geo, colors: palette.terrain };
  }, [size, segments, seed, palette]);

  return (
    <mesh geometry={geometry} receiveShadow rotation={[0, 0, 0]}>
      <meshStandardMaterial vertexColors attach="material" roughness={0.9} />
    </mesh>
  );
}

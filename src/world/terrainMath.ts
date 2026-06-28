import * as THREE from 'three';

export interface TerrainPalette {
  terrain: string[];
}

function pseudoNoise(x: number, z: number): number {
  const n = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

function smoothNoise(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;

  const a = pseudoNoise(ix, iz);
  const b = pseudoNoise(ix + 1, iz);
  const c = pseudoNoise(ix, iz + 1);
  const d = pseudoNoise(ix + 1, iz + 1);

  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);

  return THREE.MathUtils.lerp(
    THREE.MathUtils.lerp(a, b, ux),
    THREE.MathUtils.lerp(c, d, ux),
    uz,
  );
}

export function fbmHeight(x: number, z: number, seed = 0): number {
  let value = 0;
  let amplitude = 1;
  let frequency = 0.03;
  let maxValue = 0;

  for (let i = 0; i < 4; i += 1) {
    value += smoothNoise((x + seed) * frequency, (z + seed) * frequency) * amplitude;
    maxValue += amplitude;
    amplitude *= 0.5;
    frequency *= 2.1;
  }

  return (value / maxValue) * 8 - 4;
}

export function getTerrainHeight(x: number, z: number, seed = 0): number {
  return fbmHeight(x, z, seed);
}

export function getTerrainNormal(x: number, z: number, seed = 0): THREE.Vector3 {
  const delta = 0.5;
  const hL = getTerrainHeight(x - delta, z, seed);
  const hR = getTerrainHeight(x + delta, z, seed);
  const hD = getTerrainHeight(x, z - delta, seed);
  const hU = getTerrainHeight(x, z + delta, seed);

  const normal = new THREE.Vector3(hL - hR, 2 * delta, hD - hU).normalize();
  return normal;
}

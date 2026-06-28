import { describe, it, expect } from 'vitest';
import { getTerrainHeight, getTerrainNormal, fbmHeight } from '../terrainMath';

describe('terrainMath', () => {
  it('returns deterministic heights for the same input', () => {
    const a = getTerrainHeight(1, 2, 42);
    const b = getTerrainHeight(1, 2, 42);
    expect(a).toBe(b);
  });

  it('returns different heights for different positions', () => {
    const a = getTerrainHeight(0, 0, 42);
    const b = getTerrainHeight(10, 10, 42);
    expect(a).not.toBe(b);
  });

  it('returns a normalized normal vector', () => {
    const normal = getTerrainNormal(0, 0, 42);
    expect(Math.abs(normal.length() - 1)).toBeLessThan(0.001);
  });

  it('has bounded height range', () => {
    for (let x = -20; x <= 20; x += 5) {
      for (let z = -20; z <= 20; z += 5) {
        const h = fbmHeight(x, z, 0);
        expect(h).toBeGreaterThanOrEqual(-4);
        expect(h).toBeLessThanOrEqual(4);
      }
    }
  });
});

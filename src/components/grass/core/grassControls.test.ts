import { describe, expect, it } from 'vitest';
import { LOKA_WORLD_SKIN } from '../../../worldSkin/lokaSkin';
import { createGrassControls } from './grassControls';

describe('grass controls', () => {
  it('uses loka skin defaults for grass color and wind', () => {
    const controls = createGrassControls();

    expect(controls.baseColor).toBe(LOKA_WORLD_SKIN.grass.baseColor);
    expect(controls.tipColor).toBe(LOKA_WORLD_SKIN.grass.tipColor);
    expect(controls.emissive).toBe(LOKA_WORLD_SKIN.grass.emissive);
    expect(controls.windSpeed).toBe(LOKA_WORLD_SKIN.grass.windSpeed);
    expect(controls.windStrength).toBe(LOKA_WORLD_SKIN.grass.windStrength);
    expect(controls.bladeHeightMax).toBeLessThan(0.5);
    expect(controls.bladeWidthMin).toBeGreaterThanOrEqual(0.016);
    expect(controls.bladeWidthMax).toBeGreaterThanOrEqual(0.064);
    expect(controls.bendAmountMax).toBeLessThanOrEqual(0.38);
    expect(controls.clumpYaw).toBeLessThan(1.3);
    expect(controls.aoPower).toBeLessThanOrEqual(2.1);
    expect(controls.envMapIntensity).toBeLessThanOrEqual(0.25);
    expect(controls.windDistanceStart).toBe(LOKA_WORLD_SKIN.grass.distanceDesaturateStart);
    expect(controls.windDistanceEnd).toBe(LOKA_WORLD_SKIN.grass.distanceDesaturateEnd);
  });
});

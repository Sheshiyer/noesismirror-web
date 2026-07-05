import { describe, expect, it, vi, afterEach } from 'vitest';
import {
  LOKA_ATMOSPHERE_CYCLE_SECONDS,
  getLokaAtmosphereCycleSample,
  isLokaAtmosphereCycleEnabled,
} from './atmosphereCycle';
import { LOKA_WORLD_SKIN } from './lokaSkin';

describe('atmosphereCycle', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('is enabled only through the explicit loka atmosphere query flag', () => {
    expect(isLokaAtmosphereCycleEnabled('?atmosphereCycle=loka')).toBe(true);
    expect(isLokaAtmosphereCycleEnabled('?beaconPreview=meshy&atmosphereCycle=loka')).toBe(true);
    expect(isLokaAtmosphereCycleEnabled('?atmosphereCycle=day')).toBe(false);
    expect(isLokaAtmosphereCycleEnabled('')).toBe(false);
  });

  it('returns the static loka skin values when disabled', () => {
    const sample = getLokaAtmosphereCycleSample(LOKA_ATMOSPHERE_CYCLE_SECONDS * 0.34, false);

    expect(sample.enabled).toBe(false);
    expect(sample.skyClear).toBe(LOKA_WORLD_SKIN.sky.clear);
    expect(sample.fogColor).toBe(LOKA_WORLD_SKIN.lighting.fogColor);
    expect(sample.ambientIntensity).toBe(LOKA_WORLD_SKIN.lighting.ambientIntensity);
    expect(sample.starmapIntensity).toBe(LOKA_WORLD_SKIN.sky.starmapIntensity);
    expect(sample.terrainTint).toEqual([0, 0, 0]);
  });

  it('keeps the enabled cycle dark while modulating atmosphere values', () => {
    const sample = getLokaAtmosphereCycleSample(LOKA_ATMOSPHERE_CYCLE_SECONDS * 0.34, true);

    expect(sample.enabled).toBe(true);
    expect(sample.phase).toBe('breathDawn');
    expect(sample.skyClear).not.toBe(LOKA_WORLD_SKIN.sky.clear);
    expect(sample.ambientIntensity).toBeGreaterThan(LOKA_WORLD_SKIN.lighting.ambientIntensity);
    expect(sample.ambientIntensity).toBeLessThan(0.8);
    expect(sample.starmapIntensity).toBeLessThan(LOKA_WORLD_SKIN.sky.starmapIntensity);
    expect(sample.terrainTint[1]).toBeGreaterThan(0);
  });
});

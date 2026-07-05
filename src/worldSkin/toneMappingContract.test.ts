import { describe, expect, it } from 'vitest';
import { LOKA_WORLD_SKIN } from './lokaSkin';

describe('tone mapping contract', () => {
  it('declares one renderer tone mapping owner', () => {
    expect(LOKA_WORLD_SKIN.lighting.toneMapping).toBe('ACESFilmic');
    expect(LOKA_WORLD_SKIN.lighting.toneExposure).toBeGreaterThan(0.7);
    expect(LOKA_WORLD_SKIN.lighting.toneExposure).toBeLessThan(1.25);
  });
});

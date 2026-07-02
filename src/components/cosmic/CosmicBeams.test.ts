import { describe, expect, it } from 'vitest';
import { LOKA_WORLD_SKIN } from '../../worldSkin/lokaSkin';
import cosmicBeamsSource from './CosmicBeams.tsx?raw';

describe('CosmicBeams loka register wiring', () => {
  it('prefers the world color register and falls back to loka cosmic tokens', () => {
    expect(cosmicBeamsSource).toContain('currentWorldColorRegister?.colorHex');
    expect(cosmicBeamsSource).toContain('LOKA_WORLD_SKIN.cosmic.defaultGlow');
    expect(cosmicBeamsSource).toContain('LOKA_WORLD_SKIN.cosmic.defaultCore');
    expect(cosmicBeamsSource).toContain('LOKA_WORLD_SKIN.cosmic.lerpTau');
  });

  it('keeps the expected token values in the central skin contract', () => {
    expect(LOKA_WORLD_SKIN.cosmic.defaultGlow).toBe('#10B5A7');
    expect(LOKA_WORLD_SKIN.cosmic.defaultCore).toBe('#C5A017');
    expect(LOKA_WORLD_SKIN.cosmic.lerpTau).toBeGreaterThan(0);
  });
});

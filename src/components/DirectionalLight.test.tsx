import { describe, expect, it } from 'vitest';
import { LOKA_WORLD_SKIN } from '../worldSkin/lokaSkin';
import { DIRECTIONAL_LIGHT_CONFIG } from './DirectionalLight.config';

describe('DIRECTIONAL_LIGHT_CONFIG', () => {
  it('uses loka lighting and witness-axis color values', () => {
    expect(DIRECTIONAL_LIGHT_CONFIG).toMatchObject({
      color: LOKA_WORLD_SKIN.sky.star,
      intensity: LOKA_WORLD_SKIN.lighting.directionalIntensity,
    });
  });
});

import { describe, expect, it } from 'vitest';
import { LOKA_WORLD_SKIN } from '../../../worldSkin/lokaSkin';
import roseUniformsSource from './useRoseUniforms.ts?raw';

describe('useRoseUniforms', () => {
  it('uses loka rose tokens for stem, emissive, and fresnel values', () => {
    expect(roseUniformsSource).toContain('LOKA_WORLD_SKIN.rose.stemBase');
    expect(roseUniformsSource).toContain('LOKA_WORLD_SKIN.rose.stemTip');
    expect(roseUniformsSource).toContain('LOKA_WORLD_SKIN.rose.emissive');
    expect(roseUniformsSource).toContain('LOKA_WORLD_SKIN.rose.fresnel');
    expect(LOKA_WORLD_SKIN.rose.transitionSeconds).toBeGreaterThan(0);
  });
});

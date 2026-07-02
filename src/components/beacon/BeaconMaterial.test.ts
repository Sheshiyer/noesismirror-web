import { describe, expect, it } from 'vitest';
import beaconMaterialSource from './BeaconMaterial.ts?raw';

describe('BeaconMaterial loka token wiring', () => {
  it('derives brass, emissive colors, and breath timing from loka skin tokens', () => {
    expect(beaconMaterialSource).toContain('LOKA_WORLD_SKIN.beacon.brassBase');
    expect(beaconMaterialSource).toContain('LOKA_WORLD_SKIN.beacon.breathSeconds');
    expect(beaconMaterialSource).toContain('LOKA_WORLD_SKIN.beacon.emissiveBase');
    expect(beaconMaterialSource).toContain('LOKA_WORLD_SKIN.beacon.emissiveActive');
    expect(beaconMaterialSource).toContain('hexToRgbUnit');
  });
});

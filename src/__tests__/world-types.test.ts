import { describe, it, expect } from 'vitest';
import type { WorldConfig, Beacon } from '../types/world';

describe('world types', () => {
  it('can type a minimal world config', () => {
    const beacon: Beacon = {
      id: 'synthesis',
      label: 'Synthesis',
      type: 'study',
      assetUrl: '/packs/harshita/reports/study-guide.md',
      position: { x: 0, z: 0 },
      flower: 'composite-bloom',
      summary: 'Integration themes',
    };
    const config: WorldConfig = {
      personId: 'harshita',
      personName: 'Harshita',
      palette: { primary: '#2A9D8F', secondary: '#E9C46A', accent: '#264653', terrain: ['#1a2f2b'] },
      terrainSeed: 'harshita-19871015',
      beacons: [beacon],
      regeneration: { endpoint: '/api/regenerate/harshita', allowed: true },
    };
    expect(config.beacons).toHaveLength(1);
  });
});

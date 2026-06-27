import { describe, it, expect } from 'vitest';
import { buildWorldConfig } from '../buildWorldConfig';
import type { WorldConfig } from '../../types/world';

const sampleManifest = {
  personId: 'harshita',
  personName: 'Harshita',
  palette: { primary: '#2A9D8F', secondary: '#E9C46A', accent: '#264653', terrain: ['#1a2f2b'] },
  sections: [
    { id: 'synthesis', label: 'Synthesis & Practices', type: 'study' as const, assetUrl: 'reports/study-guide.md', summary: 'Integration themes' },
  ],
};

describe('buildWorldConfig', () => {
  it('places synthesis at origin and assigns a flower', () => {
    const config: WorldConfig = buildWorldConfig(sampleManifest);
    expect(config.personId).toBe('harshita');
    expect(config.beacons[0].id).toBe('synthesis');
    expect(config.beacons[0].position).toEqual({ x: 0, z: 0 });
    expect(config.beacons[0].flower).toBe('composite-bloom');
  });
});

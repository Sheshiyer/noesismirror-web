import { describe, expect, it } from 'vitest';
import { buildWorldConfig } from './buildWorldConfig';

describe('buildWorldConfig', () => {
  it('preserves beacon order for deterministic section asset selection', () => {
    const config = buildWorldConfig({
      personId: 'traveler',
      personName: 'Traveler',
      beacons: [
        {
          id: 'beacon-0',
          label: 'Video Brief',
          summary: 'Visual introduction',
          type: 'video',
          position: { x: 1, z: 2 },
          assetUrl: '/api/assets/traveler/video/video-brief.mp4',
          order: 1,
        },
      ],
    });

    expect(config.beacons[0].order).toBe(1);
  });
});

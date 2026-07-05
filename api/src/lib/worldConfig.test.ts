import { describe, expect, it } from 'vitest';
import { transformManifestToWorldConfig, type Manifest } from './worldConfig';

const manifest: Manifest = {
  personId: 'traveler',
  personName: 'Traveler',
  generatedAt: '2026-07-04T00:00:00.000Z',
  inputs: {},
  outputs: {},
  quality: [],
};

describe('transformManifestToWorldConfig', () => {
  it('emits stable beacon order for section GLB selection', () => {
    const config = transformManifestToWorldConfig(manifest, [
      'audio/deep-dive-long.mp3',
      'video/video-brief.mp4',
    ]);

    expect(config.beacons.map((beacon) => beacon.order)).toEqual([1, 2]);
  });
});

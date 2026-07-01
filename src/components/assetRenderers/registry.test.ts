import { describe, expect, it } from 'vitest';
import type { BeaconType } from '../../types/world';
import { renderers } from './registry';

const beaconTypes: BeaconType[] = ['reading', 'audio', 'video', 'slides', 'study'];

describe('asset renderer registry', () => {
  it.each(beaconTypes)('has a viewer for %s beacons', (type) => {
    expect(renderers[type]).toBeTypeOf('function');
  });
});

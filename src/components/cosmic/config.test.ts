import { describe, expect, it } from 'vitest';
import { LOKA_WORLD_SKIN } from '../../worldSkin/lokaSkin';
import { DEFAULT_WAVE_PARAMS } from './config';

describe('cosmic config', () => {
  it('uses the loka witness wave speed while preserving simulation budgets', () => {
    expect(DEFAULT_WAVE_PARAMS.speedThreshold).toBe(LOKA_WORLD_SKIN.cosmic.witnessWaveSpeed);
    expect(DEFAULT_WAVE_PARAMS.radiusMin).toBe(5.0);
    expect(DEFAULT_WAVE_PARAMS.radiusMax).toBe(10.0);
    expect(DEFAULT_WAVE_PARAMS.autoSpawn).toBe(true);
  });
});

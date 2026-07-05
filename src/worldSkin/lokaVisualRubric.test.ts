import { describe, expect, it } from 'vitest';
import { LOKA_VISUAL_RUBRIC } from './lokaVisualRubric';

describe('lokaVisualRubric', () => {
  it('defines exactly ten manual scoring categories', () => {
    expect(LOKA_VISUAL_RUBRIC).toHaveLength(10);
    expect(LOKA_VISUAL_RUBRIC.map((item) => item.id)).toEqual([
      'terrain-calm',
      'grass-substrate',
      'sky-witness-axis',
      'tone-cohesion',
      'poi-grounding',
      'poi-discovery',
      'ui-restraint',
      'rose-cosmic-response',
      'audio-breath',
      'brand-native-feel',
    ]);
  });
});

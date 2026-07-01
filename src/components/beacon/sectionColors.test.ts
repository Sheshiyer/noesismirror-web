import { describe, expect, it } from 'vitest';
import {
  COHERENCE_EMERALD_HEX,
  FLOW_INDIGO_HEX,
  SACRED_GOLD_HEX,
  SECTION_IDS,
  SECTION_TO_HEX,
  WITNESS_VIOLET_HEX,
  getBeaconColorHex,
  getBeaconHueShift,
  resolveSectionId,
} from './sectionColors';

describe('sectionColors compatibility', () => {
  it('preserves the existing brand spectrum exports', () => {
    expect(WITNESS_VIOLET_HEX).toBe('#2D0050');
    expect(FLOW_INDIGO_HEX).toBe('#0B50FB');
    expect(SACRED_GOLD_HEX).toBe('#C5A017');
    expect(COHERENCE_EMERALD_HEX).toBe('#10B5A7');
  });

  it('keeps all section ids mapped', () => {
    expect(SECTION_IDS).toHaveLength(16);

    for (const sectionId of SECTION_IDS) {
      expect(SECTION_TO_HEX[sectionId]).toMatch(/^#[0-9A-F]{6}$/);
      expect(Number.isFinite(getBeaconHueShift(sectionId))).toBe(true);
      expect(getBeaconColorHex(sectionId)).toBe(SECTION_TO_HEX[sectionId]);
    }
  });

  it('keeps fallback section resolution deterministic', () => {
    expect(resolveSectionId('unknown-beacon', 3)).toBe(resolveSectionId('another-beacon', 3));
    expect(resolveSectionId('unknown-beacon')).toBe(resolveSectionId('unknown-beacon'));
  });
});

import { describe, expect, it } from 'vitest';
import { SECTION_IDS } from './lokaSkin';
import {
  BEACON_ASSET_PROFILES,
  PLANNED_MESHY_BEACON_SLUGS,
  PRIMARY_LANDMARK_SECTION_SEQUENCE,
  resolvePrimaryBeaconSectionId,
} from './beaconAssetProfiles';

describe('beaconAssetProfiles', () => {
  it('profiles every canonical section id', () => {
    expect(Object.keys(BEACON_ASSET_PROFILES).sort()).toEqual([...SECTION_IDS].sort());
  });

  it('keeps only spatial landmarks in the generated lead sequence', () => {
    expect(PRIMARY_LANDMARK_SECTION_SEQUENCE).toEqual([
      'part-10',
      'part-8',
      'part-9',
      'part-4',
      'part-11',
      'part-3',
      'part-7',
    ]);

    for (const sectionId of PRIMARY_LANDMARK_SECTION_SEQUENCE) {
      expect(BEACON_ASSET_PROFILES[sectionId].role).toBe('landmark');
      expect(BEACON_ASSET_PROFILES[sectionId].leadEligible).toBe(true);
    }
  });

  it('keeps flat seals and weak assets out of anonymous generated leads', () => {
    expect(PRIMARY_LANDMARK_SECTION_SEQUENCE).not.toContain('cover');
    expect(PRIMARY_LANDMARK_SECTION_SEQUENCE).not.toContain('closing');
    expect(PRIMARY_LANDMARK_SECTION_SEQUENCE).not.toContain('part-1');
    expect(PRIMARY_LANDMARK_SECTION_SEQUENCE).not.toContain('part-5');
    expect(PRIMARY_LANDMARK_SECTION_SEQUENCE).not.toContain('part-6');
    expect(PRIMARY_LANDMARK_SECTION_SEQUENCE).not.toContain('witness-layer');
    expect(PRIMARY_LANDMARK_SECTION_SEQUENCE).not.toContain('compendium');
    expect(PRIMARY_LANDMARK_SECTION_SEQUENCE).not.toContain('quine');
  });

  it('resolves generated beacon order through the primary landmark sequence', () => {
    expect(resolvePrimaryBeaconSectionId('beacon-0', 1)).toBe('part-10');
    expect(resolvePrimaryBeaconSectionId('beacon-1', 2)).toBe('part-8');
    expect(resolvePrimaryBeaconSectionId('beacon-2', 3)).toBe('part-9');
    expect(resolvePrimaryBeaconSectionId('beacon-6', 7)).toBe('part-7');
    expect(resolvePrimaryBeaconSectionId('beacon-7', 8)).toBe('part-10');
  });

  it('declares Meshy candidates without adding them to public yet', () => {
    expect(PLANNED_MESHY_BEACON_SLUGS).toEqual([
      'witness-axis-spire',
      'bhuvar-breath-gate',
      'svar-attention-threshold',
      'patala-memory-obelisk',
      'quine-return-engine',
      'compendium-reliquary',
    ]);
  });
});

import { describe, expect, it } from 'vitest';
import {
  BRAND_PALETTE,
  LOKA_BANDS,
  LOKA_WORLD_SKIN,
  SECTION_IDS,
  SECTION_TO_HEX,
  getSectionRegister,
  hexToRgbUnit,
} from './lokaSkin';

const HEX_RE = /^#[0-9A-F]{6}$/;

describe('lokaSkin', () => {
  it('keeps the brand palette as valid hex colors', () => {
    expect(BRAND_PALETTE).toMatchObject({
      witnessViolet: '#2D0050',
      flowIndigo: '#0B50FB',
      sacredGold: '#C5A017',
      coherenceEmerald: '#10B5A7',
      voidBlack: '#070B1D',
      parchment: '#F0EDE3',
      mutedSilver: '#8A9BA8',
      deepSurface: '#0E1428',
    });

    for (const value of Object.values(BRAND_PALETTE)) {
      expect(value).toMatch(HEX_RE);
    }
  });

  it('compresses loka cosmology into five renderable bands', () => {
    expect(LOKA_BANDS.map((band) => band.id)).toEqual([
      'subsurface',
      'embodied',
      'breath',
      'attention',
      'witness',
    ]);
    expect(LOKA_BANDS.flatMap((band) => band.lokas)).toHaveLength(14);
  });

  it('maps every existing section id to a deterministic register', () => {
    expect(SECTION_IDS).toHaveLength(16);

    for (const sectionId of SECTION_IDS) {
      const register = getSectionRegister(sectionId);
      expect(register.sectionId).toBe(sectionId);
      expect(register.colorHex).toBe(SECTION_TO_HEX[sectionId]);
      expect(register.colorHex).toMatch(HEX_RE);
      expect(Number.isFinite(register.hueShift)).toBe(true);
      expect(register.bandId).toMatch(/^(subsurface|embodied|breath|attention|witness)$/);
    }
  });

  it('does not introduce binary asset paths into the skin contract', () => {
    const serialized = JSON.stringify(LOKA_WORLD_SKIN);
    expect(serialized).not.toMatch(/\.(png|jpe?g|webp|gif|glb|gltf|hdr|ktx2|exr|mp3|m4a|wav|mp4|mov|ttf|woff2?)/i);
  });

  it('converts hex colors to unit rgb tuples', () => {
    expect(hexToRgbUnit('#000000')).toEqual([0, 0, 0]);
    expect(hexToRgbUnit('#FFFFFF')).toEqual([1, 1, 1]);
    expect(hexToRgbUnit(BRAND_PALETTE.coherenceEmerald)).toEqual([
      16 / 255,
      181 / 255,
      167 / 255,
    ]);
  });
});

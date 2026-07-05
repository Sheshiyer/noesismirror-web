import { describe, expect, it } from 'vitest';
import {
  BRAND_PALETTE,
  LOKA_BANDS,
  LOKA_WORLD_SKIN,
  SECTION_IDS,
  SECTION_TO_HEX,
  getSectionRegister,
  hexToRgbUnit,
  resolveSectionId,
} from './lokaSkin';

const HEX_RE = /^#[0-9A-F]{6}$/;

describe('lokaSkin', () => {
  const luminance = (hex: string) => {
    const [r, g, b] = hexToRgbUnit(hex);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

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

  it('resolves generated display order to high-silhouette landmark assets', () => {
    expect(resolveSectionId('beacon-0', 1)).toBe('part-10');
    expect(resolveSectionId('beacon-1', 2)).toBe('part-8');
    expect(resolveSectionId('beacon-2', 3)).toBe('part-9');
    expect(resolveSectionId('beacon-6', 7)).toBe('part-7');
    expect(resolveSectionId('beacon-7', 8)).toBe('part-10');
  });

  it('infers high-silhouette landmark assets from generated beacon ids when order is absent', () => {
    expect(resolveSectionId('beacon-0')).toBe('part-10');
    expect(resolveSectionId('beacon-1')).toBe('part-8');
    expect(resolveSectionId('beacon-2')).toBe('part-9');
    expect(resolveSectionId('beacon-6')).toBe('part-7');
    expect(resolveSectionId('beacon-7')).toBe('part-10');
  });

  it('keeps flat panels and ring-like assets out of the generated POI lead sequence', () => {
    const generatedLeadSet = new Set(
      Array.from({ length: 14 }, (_, index) => resolveSectionId(`beacon-${index}`, index + 1)),
    );
    expect(generatedLeadSet).not.toContain('cover');
    expect(generatedLeadSet).not.toContain('closing');
    expect(generatedLeadSet).not.toContain('part-1');
    expect(generatedLeadSet).not.toContain('part-5');
    expect(generatedLeadSet).not.toContain('part-6');
    expect(generatedLeadSet).not.toContain('compendium');
    expect(generatedLeadSet).not.toContain('quine');
    expect(generatedLeadSet).not.toContain('witness-layer');
  });

  it('does not introduce binary asset paths into the skin contract', () => {
    const serialized = JSON.stringify(LOKA_WORLD_SKIN);
    expect(serialized).not.toMatch(/\.(png|jpe?g|webp|gif|glb|gltf|hdr|ktx2|exr|mp3|m4a|wav|mp4|mov|ttf|woff2?)/i);
  });

  it('keeps terrain substrate soothing instead of fluorescent', () => {
    expect(luminance(LOKA_WORLD_SKIN.terrain.base)).toBeLessThan(0.08);
    expect(luminance(LOKA_WORLD_SKIN.terrain.moss)).toBeLessThan(0.16);
    expect(LOKA_WORLD_SKIN.terrain.speckleMix).toBeLessThanOrEqual(0.1);
    expect(LOKA_WORLD_SKIN.terrain.glintMix).toBeLessThanOrEqual(0.08);
    expect(LOKA_WORLD_SKIN.terrain.spawnRingOpacity).toBeLessThanOrEqual(0.2);
  });

  it('keeps grass matte and forest-like instead of hair-like', () => {
    expect(LOKA_WORLD_SKIN.grass.roughness).toBeGreaterThanOrEqual(0.75);
    expect(LOKA_WORLD_SKIN.grass.metalness).toBeLessThanOrEqual(0.05);
    expect(LOKA_WORLD_SKIN.grass.bladeHeightMax).toBeLessThanOrEqual(0.44);
    expect(luminance(LOKA_WORLD_SKIN.grass.tipColor)).toBeLessThan(0.35);
    expect(luminance(LOKA_WORLD_SKIN.grass.emissive)).toBeLessThan(0.12);
  });

  it('uses a dark grounding shadow instead of a cyan player aura', () => {
    expect(LOKA_WORLD_SKIN.character.groundingShadow).toBe(BRAND_PALETTE.voidBlack);
    expect(LOKA_WORLD_SKIN.character.groundingShadowOpacity).toBeLessThanOrEqual(0.2);
    expect(LOKA_WORLD_SKIN.character.groundingShadowSize).toBeLessThan(2);
  });

  it('keeps beacon helper rings subordinate to the artifact', () => {
    expect(LOKA_WORLD_SKIN.beacon.footprintOpacity).toBeLessThanOrEqual(0.08);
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

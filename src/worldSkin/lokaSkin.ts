export const BRAND_PALETTE = {
  witnessViolet: '#2D0050',
  flowIndigo: '#0B50FB',
  sacredGold: '#C5A017',
  coherenceEmerald: '#10B5A7',
  voidBlack: '#070B1D',
  parchment: '#F0EDE3',
  mutedSilver: '#8A9BA8',
  deepSurface: '#0E1428',
  terrainParchment: '#A89E88',
} as const;

export const SECTION_IDS = [
  'cover',
  'witness-layer',
  'compendium',
  'part-1',
  'part-2',
  'part-3',
  'part-4',
  'part-5',
  'part-6',
  'part-7',
  'part-8',
  'part-9',
  'part-10',
  'part-11',
  'closing',
  'quine',
] as const;

export type SectionId = typeof SECTION_IDS[number];

export const LOKA_BANDS = [
  {
    id: 'subsurface',
    label: 'Patala substrate',
    lokas: ['Atala', 'Vitala', 'Sutala', 'Talatala', 'Mahatala', 'Rasatala', 'Patala'],
    meaning: 'stored pattern, friction, pressure, hidden architecture',
    palette: {
      base: BRAND_PALETTE.voidBlack,
      accent: BRAND_PALETTE.witnessViolet,
      glint: BRAND_PALETTE.sacredGold,
    },
  },
  {
    id: 'embodied',
    label: 'Bhu field',
    lokas: ['Bhu'],
    meaning: 'terrain, grass, footfall, proximity, material embodiment',
    palette: {
      base: BRAND_PALETTE.terrainParchment,
      accent: BRAND_PALETTE.coherenceEmerald,
      glint: BRAND_PALETTE.sacredGold,
    },
  },
  {
    id: 'breath',
    label: 'Bhuvar atmosphere',
    lokas: ['Bhuvar'],
    meaning: 'wind, drift, fog, wavefront, breath between matter and sky',
    palette: {
      base: BRAND_PALETTE.deepSurface,
      accent: BRAND_PALETTE.flowIndigo,
      glint: BRAND_PALETTE.coherenceEmerald,
    },
  },
  {
    id: 'attention',
    label: 'Svar weather',
    lokas: ['Svar'],
    meaning: 'beacon activation, gold attention, luminous state change',
    palette: {
      base: BRAND_PALETTE.deepSurface,
      accent: BRAND_PALETTE.sacredGold,
      glint: BRAND_PALETTE.parchment,
    },
  },
  {
    id: 'witness',
    label: 'Mahar-Satya witness axis',
    lokas: ['Mahar', 'Jana', 'Tapa', 'Satya'],
    meaning: 'north star, observation, vertical coherence, quiet upper field',
    palette: {
      base: BRAND_PALETTE.voidBlack,
      accent: BRAND_PALETTE.witnessViolet,
      glint: BRAND_PALETTE.mutedSilver,
    },
  },
] as const;

export type LokaBandId = typeof LOKA_BANDS[number]['id'];

export const SECTION_TO_HEX: Record<SectionId, string> = {
  cover: BRAND_PALETTE.sacredGold,
  'witness-layer': BRAND_PALETTE.witnessViolet,
  compendium: BRAND_PALETTE.flowIndigo,
  'part-1': BRAND_PALETTE.coherenceEmerald,
  'part-2': BRAND_PALETTE.sacredGold,
  'part-3': BRAND_PALETTE.witnessViolet,
  'part-4': BRAND_PALETTE.sacredGold,
  'part-5': BRAND_PALETTE.sacredGold,
  'part-6': BRAND_PALETTE.flowIndigo,
  'part-7': BRAND_PALETTE.coherenceEmerald,
  'part-8': BRAND_PALETTE.witnessViolet,
  'part-9': BRAND_PALETTE.coherenceEmerald,
  'part-10': BRAND_PALETTE.sacredGold,
  'part-11': BRAND_PALETTE.flowIndigo,
  closing: BRAND_PALETTE.witnessViolet,
  quine: BRAND_PALETTE.coherenceEmerald,
};

export const SECTION_TO_BAND: Record<SectionId, LokaBandId> = {
  cover: 'attention',
  'witness-layer': 'witness',
  compendium: 'breath',
  'part-1': 'embodied',
  'part-2': 'attention',
  'part-3': 'subsurface',
  'part-4': 'attention',
  'part-5': 'attention',
  'part-6': 'breath',
  'part-7': 'embodied',
  'part-8': 'subsurface',
  'part-9': 'embodied',
  'part-10': 'attention',
  'part-11': 'breath',
  closing: 'witness',
  quine: 'embodied',
};

export type WorldColorRegister = {
  sectionId: SectionId;
  bandId: LokaBandId;
  colorHex: string;
  hueShift: number;
};

export const LOKA_WORLD_SKIN = {
  grass: {
    bladeHeightMin: 0.42,
    bladeHeightMax: 0.82,
    baseColor: BRAND_PALETTE.voidBlack,
    tipColor: BRAND_PALETTE.coherenceEmerald,
    emissive: BRAND_PALETTE.coherenceEmerald,
    roughness: 0.42,
    metalness: 0.32,
    windSpeed: 0.29,
    windStrength: 4.1,
    windScale: 0.12,
    distanceDesaturateStart: 42,
    distanceDesaturateEnd: 110,
  },
  terrain: {
    base: BRAND_PALETTE.terrainParchment,
    moss: BRAND_PALETTE.coherenceEmerald,
    substrate: BRAND_PALETTE.witnessViolet,
    substrateGlint: BRAND_PALETTE.sacredGold,
    spawnRing: BRAND_PALETTE.sacredGold,
    speckleStart: 0.945,
    speckleEnd: 0.986,
    speckleMix: 0.42,
  },
  sky: {
    clear: BRAND_PALETTE.voidBlack,
    star: '#BBD0F5',
    northStar: BRAND_PALETTE.sacredGold,
    cartography: BRAND_PALETTE.sacredGold,
    cartographyOpacity: 0.22,
    starmapIntensity: 0.86,
    starmapRotationSpeed: 0.006,
    witnessAxisOpacity: 0.34,
  },
  lighting: {
    fogColor: BRAND_PALETTE.voidBlack,
    fogNear: 18,
    fogFar: 92,
    ambientIntensity: 0.52,
    directionalIntensity: 1.25,
    hdrIntensity: 0.42,
    toneExposure: 1.04,
  },
  effects: {
    bloomThreshold: 0.38,
    bloomStrength: 0.36,
    bloomRadius: 0.52,
    dofFocusDistance: 0.018,
    dofFocalLength: 0.024,
    dofBokehScale: 2.0,
  },
  beacon: {
    brassBase: BRAND_PALETTE.sacredGold,
    inactive: BRAND_PALETTE.mutedSilver,
    visited: BRAND_PALETTE.coherenceEmerald,
    aoeInner: BRAND_PALETTE.coherenceEmerald,
    aoeOuter: BRAND_PALETTE.sacredGold,
    breathSeconds: 7.6,
    emissiveBase: 0.32,
    emissiveActive: 1.05,
  },
  rose: {
    stemBase: '#22341F',
    stemTip: '#6F8F5D',
    emissive: BRAND_PALETTE.parchment,
    fresnel: 0.58,
    transitionSeconds: 0.9,
  },
  cosmic: {
    defaultGlow: BRAND_PALETTE.coherenceEmerald,
    defaultCore: BRAND_PALETTE.sacredGold,
    lerpTau: 0.12,
    witnessWaveSpeed: 0.18,
  },
} as const;

const NATURAL_ROSE_HUE = 0.95;

export function hexToRgbUnit(hex: string): [number, number, number] {
  const normalized = hex.replace('#', '');
  if (!/^[0-9A-Fa-f]{6}$/.test(normalized)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  return [
    Number.parseInt(normalized.slice(0, 2), 16) / 255,
    Number.parseInt(normalized.slice(2, 4), 16) / 255,
    Number.parseInt(normalized.slice(4, 6), 16) / 255,
  ];
}

function hueFromHex(hex: string): number {
  const [r, g, b] = hexToRgbUnit(hex);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  if (delta === 0) return 0;

  let hue = 0;
  if (max === r) hue = ((g - b) / delta) % 6;
  else if (max === g) hue = (b - r) / delta + 2;
  else hue = (r - g) / delta + 4;

  return ((hue / 6) + 1) % 1;
}

export function getHueShiftForHex(hex: string): number {
  let delta = hueFromHex(hex) - NATURAL_ROSE_HUE;
  if (delta > 0.5) delta -= 1;
  if (delta < -0.5) delta += 1;
  return delta;
}

function hashString(value: string): number {
  let hash = 5381;
  for (let i = 0; i < value.length; i += 1) {
    hash = ((hash << 5) + hash + value.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

export function resolveSectionId(beaconId: string, order?: number): SectionId {
  if ((SECTION_IDS as readonly string[]).includes(beaconId)) return beaconId as SectionId;
  const seed = order ?? hashString(beaconId);
  const index = ((seed % SECTION_IDS.length) + SECTION_IDS.length) % SECTION_IDS.length;
  return SECTION_IDS[index];
}

export function getSectionRegister(beaconId: string, order?: number): WorldColorRegister {
  const sectionId = resolveSectionId(beaconId, order);
  const colorHex = SECTION_TO_HEX[sectionId];
  return {
    sectionId,
    bandId: SECTION_TO_BAND[sectionId],
    colorHex,
    hueShift: getHueShiftForHex(colorHex),
  };
}

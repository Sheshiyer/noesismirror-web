import type { LokaBandId, SectionId } from './lokaSkin';

export type BeaconAssetRole =
  | 'landmark'
  | 'groundSeal'
  | 'skySeal'
  | 'hiddenRegister'
  | 'generatedCandidate'
  | 'weakReplace';

export type BeaconRenderLayer = 'primaryArtifact' | 'groundSeal' | 'skySeal' | 'hidden';

export type BeaconAssetProfile = {
  sectionId: SectionId;
  label: string;
  role: BeaconAssetRole;
  renderLayer: BeaconRenderLayer;
  leadEligible: boolean;
  lokaBandHint: LokaBandId;
  note: string;
};

export const BEACON_ASSET_PROFILES = {
  cover: {
    sectionId: 'cover',
    label: 'Brand sigil seal',
    role: 'skySeal',
    renderLayer: 'skySeal',
    leadEligible: false,
    lokaBandHint: 'witness',
    note: 'Keep for authored cover moments; do not use as anonymous field landmark.',
  },
  'witness-layer': {
    sectionId: 'witness-layer',
    label: 'Witness aperture',
    role: 'skySeal',
    renderLayer: 'skySeal',
    leadEligible: false,
    lokaBandHint: 'witness',
    note: 'Flat aperture reads as diagram, not primary POI.',
  },
  compendium: {
    sectionId: 'compendium',
    label: 'Compendium tablet',
    role: 'hiddenRegister',
    renderLayer: 'hidden',
    leadEligible: false,
    lokaBandHint: 'breath',
    note: 'Use as register/tablet only after authored reveal.',
  },
  'part-1': {
    sectionId: 'part-1',
    label: 'Vortex seal',
    role: 'groundSeal',
    renderLayer: 'groundSeal',
    leadEligible: false,
    lokaBandHint: 'subsurface',
    note: 'Flat disc should sit as seal, not float as object.',
  },
  'part-2': {
    sectionId: 'part-2',
    label: 'Sri-yantra ground seal',
    role: 'groundSeal',
    renderLayer: 'groundSeal',
    leadEligible: false,
    lokaBandHint: 'attention',
    note: 'Decorative geometric seal; keep grounded.',
  },
  'part-3': {
    sectionId: 'part-3',
    label: 'Crystal polyhedron',
    role: 'landmark',
    renderLayer: 'primaryArtifact',
    leadEligible: true,
    lokaBandHint: 'subsurface',
    note: 'Good volumetric landmark.',
  },
  'part-4': {
    sectionId: 'part-4',
    label: 'Compass axis relic',
    role: 'landmark',
    renderLayer: 'primaryArtifact',
    leadEligible: true,
    lokaBandHint: 'attention',
    note: 'Strong orientation silhouette.',
  },
  'part-5': {
    sectionId: 'part-5',
    label: 'Mandala disc',
    role: 'groundSeal',
    renderLayer: 'groundSeal',
    leadEligible: false,
    lokaBandHint: 'attention',
    note: 'Too disc-like for anonymous lead.',
  },
  'part-6': {
    sectionId: 'part-6',
    label: 'Organic seed blob',
    role: 'weakReplace',
    renderLayer: 'hidden',
    leadEligible: false,
    lokaBandHint: 'breath',
    note: 'Weak silhouette; replace through Meshy if semantic slot needs it.',
  },
  'part-7': {
    sectionId: 'part-7',
    label: 'Emerald staff',
    role: 'landmark',
    renderLayer: 'primaryArtifact',
    leadEligible: true,
    lokaBandHint: 'embodied',
    note: 'Vertical landmark; keep in lead sequence.',
  },
  'part-8': {
    sectionId: 'part-8',
    label: 'World tree',
    role: 'landmark',
    renderLayer: 'primaryArtifact',
    leadEligible: true,
    lokaBandHint: 'subsurface',
    note: 'Excellent branching landmark.',
  },
  'part-9': {
    sectionId: 'part-9',
    label: 'DNA helix',
    role: 'landmark',
    renderLayer: 'primaryArtifact',
    leadEligible: true,
    lokaBandHint: 'embodied',
    note: 'Readable pattern/rhythm landmark.',
  },
  'part-10': {
    sectionId: 'part-10',
    label: 'Faceted hand',
    role: 'landmark',
    renderLayer: 'primaryArtifact',
    leadEligible: true,
    lokaBandHint: 'attention',
    note: 'Strongest interaction landmark.',
  },
  'part-11': {
    sectionId: 'part-11',
    label: 'Crystal basin',
    role: 'landmark',
    renderLayer: 'primaryArtifact',
    leadEligible: true,
    lokaBandHint: 'breath',
    note: 'Volumetric basin/geode landmark.',
  },
  closing: {
    sectionId: 'closing',
    label: 'Rose vortex closure',
    role: 'skySeal',
    renderLayer: 'skySeal',
    leadEligible: false,
    lokaBandHint: 'witness',
    note: 'Closure seal; use as authored finale, not anonymous lead.',
  },
  quine: {
    sectionId: 'quine',
    label: 'Recursive ring',
    role: 'hiddenRegister',
    renderLayer: 'hidden',
    leadEligible: false,
    lokaBandHint: 'embodied',
    note: 'Recursive register; needs replacement for primary quine landmark.',
  },
} as const satisfies Record<SectionId, BeaconAssetProfile>;

export const PRIMARY_LANDMARK_SECTION_SEQUENCE = [
  'part-10',
  'part-8',
  'part-9',
  'part-4',
  'part-11',
  'part-3',
  'part-7',
] as const satisfies readonly SectionId[];

export const PLANNED_MESHY_BEACON_SLUGS = [
  'witness-axis-spire',
  'bhuvar-breath-gate',
  'svar-attention-threshold',
  'patala-memory-obelisk',
  'quine-return-engine',
  'compendium-reliquary',
] as const;

function hashString(value: string): number {
  let hash = 5381;
  for (let i = 0; i < value.length; i += 1) {
    hash = ((hash << 5) + hash + value.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function seedFromBeaconId(beaconId: string): number | null {
  const match = /^beacon-(\d+)$/.exec(beaconId);
  if (!match) return null;
  return Number.parseInt(match[1], 10);
}

export function isSectionId(value: string): value is SectionId {
  return value in BEACON_ASSET_PROFILES;
}

export function resolveBeaconAssetProfile(sectionId: SectionId): BeaconAssetProfile {
  return BEACON_ASSET_PROFILES[sectionId];
}

export function resolvePrimaryBeaconSectionId(beaconId: string, order?: number): SectionId {
  if (isSectionId(beaconId)) return beaconId;
  const seed = Number.isFinite(order)
    ? Math.max(1, Math.floor(order as number)) - 1
    : seedFromBeaconId(beaconId) ?? hashString(beaconId);
  const index =
    ((seed % PRIMARY_LANDMARK_SECTION_SEQUENCE.length) + PRIMARY_LANDMARK_SECTION_SEQUENCE.length) %
    PRIMARY_LANDMARK_SECTION_SEQUENCE.length;
  return PRIMARY_LANDMARK_SECTION_SEQUENCE[index];
}

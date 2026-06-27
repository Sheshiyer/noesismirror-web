import type { WorldConfig, Beacon, BeaconType, FlowerVariant, Position2D } from '../types/world';

const FLOWER_MAP: Record<string, FlowerVariant> = {
  'natal-panchanga': 'lotus',
  'vimshottari': 'spiral-reed',
  'human-design': 'crystal-cluster',
  'numerology': 'flame-ring',
  'synthesis': 'composite-bloom',
  'audio': 'lotus',
  'video': 'lotus',
};

const DEFAULT_FLOWER: FlowerVariant = 'lotus';

function placeBeacons(sections: Array<{ id: string; label: string; type: BeaconType; assetUrl: string; summary: string }>): Beacon[] {
  const radius = 12;
  const count = sections.length;
  let placed = 0;
  return sections.map((section, index) => {
    let position: Position2D;
    if (section.id === 'synthesis') {
      position = { x: 0, z: 0 };
    } else {
      const angle = (placed / Math.max(1, count - 1)) * 2 * Math.PI;
      position = {
        x: Math.round(radius * Math.cos(angle) * 10) / 10,
        z: Math.round(radius * Math.sin(angle) * 10) / 10,
      };
      placed += 1;
    }
    return {
      id: section.id,
      label: section.label,
      type: section.type,
      assetUrl: `/packs/${section.assetUrl}`,
      position,
      flower: FLOWER_MAP[section.id] ?? DEFAULT_FLOWER,
      summary: section.summary,
    };
  });
}

export function buildWorldConfig(manifest: {
  personId: string;
  personName: string;
  palette: { primary: string; secondary: string; accent: string; terrain: string[] };
  sections: Array<{ id: string; label: string; type: BeaconType; assetUrl: string; summary: string }>;
}): WorldConfig {
  return {
    personId: manifest.personId,
    personName: manifest.personName,
    palette: manifest.palette,
    terrainSeed: `${manifest.personId}-seed`,
    beacons: placeBeacons(manifest.sections),
    regeneration: {
      endpoint: `/api/regenerate/${manifest.personId}`,
      allowed: true,
    },
  };
}

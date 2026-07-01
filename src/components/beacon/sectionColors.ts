// Shared section→color mapping. Used by:
//   - BeaconArtifact      (per-beacon emissive)
//   - BeaconGarden        (emits color on proximity, drives gameStore)
//   - Rose vatMaterial    (global hue shift toward closest beacon)
//   - CosmicBeams         (uGlowColor uniform toward closest beacon)
//
// Single source of truth so the four surfaces never drift out of sync.

import * as THREE from 'three';
import {
  BRAND_PALETTE,
  SECTION_IDS,
  SECTION_TO_HEX,
  getHueShiftForHex,
  resolveSectionId,
} from '../../worldSkin/lokaSkin';

export { SECTION_IDS, SECTION_TO_HEX, resolveSectionId };
export type { SectionId } from '../../worldSkin/lokaSkin';

// Brand spectrum (visible-emissive set — Void Black is omitted, too dark)
export const WITNESS_VIOLET_HEX = BRAND_PALETTE.witnessViolet; // Kha / observer
export const FLOW_INDIGO_HEX = BRAND_PALETTE.flowIndigo; // Kha→Ba / flow
export const SACRED_GOLD_HEX = BRAND_PALETTE.sacredGold; // Ba / activation
export const COHERENCE_EMERALD_HEX = BRAND_PALETTE.coherenceEmerald; // Ba↔La / resolution

// Pre-computed hue-shift delta per section. Plug into Rose material's existing
// `uHueShift` uniform; it composes with the shiftHSV utility already in place.
export const SECTION_TO_HUE_SHIFT: Record<string, number> = Object.fromEntries(
  Object.entries(SECTION_TO_HEX).map(([id, hex]) => [id, getHueShiftForHex(hex)]),
);

export function getBeaconColor(beaconId: string, order?: number): THREE.Color {
  const sectionId = resolveSectionId(beaconId, order);
  return new THREE.Color(SECTION_TO_HEX[sectionId]);
}

export function getBeaconColorHex(beaconId: string, order?: number): string {
  return SECTION_TO_HEX[resolveSectionId(beaconId, order)];
}

export function getBeaconHueShift(beaconId: string, order?: number): number {
  return SECTION_TO_HUE_SHIFT[resolveSectionId(beaconId, order)];
}

import type { BeaconState } from '../types/world';

export type PoiRevealState = 'hidden' | 'sensed' | 'identified' | 'interaction' | 'visited';

export const POI_REVEAL_DISTANCE = {
  sensed: 18,
  identified: 6,
  interaction: 3,
} as const;

export interface PoiRevealInput {
  distance: number;
  beaconState: BeaconState;
  visited?: boolean;
}

export function getPoiRevealState({
  distance,
  beaconState,
  visited = false,
}: PoiRevealInput): PoiRevealState {
  if (visited) return 'visited';
  if (beaconState === 'active' || distance <= POI_REVEAL_DISTANCE.interaction) {
    return 'interaction';
  }
  if (beaconState === 'approachable' || distance <= POI_REVEAL_DISTANCE.identified) {
    return 'identified';
  }
  if (distance <= POI_REVEAL_DISTANCE.sensed) return 'sensed';
  return 'hidden';
}

export function getPoiRevealStrength(state: PoiRevealState): number {
  switch (state) {
    case 'visited':
      return 1;
    case 'interaction':
      return 0.9;
    case 'identified':
      return 0.58;
    case 'sensed':
      return 0.28;
    case 'hidden':
    default:
      return 0.08;
  }
}

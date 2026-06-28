import { useEffect, useMemo } from 'react';
import { useWorldStore } from '../stores/worldStore';
import type { Beacon, Position2D } from '../types/world';

export type BeaconState = 'dormant' | 'approachable' | 'active';

export interface BeaconProximityResult {
  states: Record<string, BeaconState>;
  activeBeaconId: string | null;
}

export interface UseBeaconProximityOptions {
  beacons: Beacon[];
  position: Position2D;
}

function getStateFromDistance(distance: number): BeaconState {
  if (distance < 3) return 'active';
  if (distance <= 10) return 'approachable';
  return 'dormant';
}

export function computeBeaconProximity(
  beacons: Beacon[],
  position: Position2D,
): BeaconProximityResult {
  const states: Record<string, BeaconState> = {};
  let activeBeaconId: string | null = null;
  let nearestActiveDistance = Infinity;

  for (const beacon of beacons) {
    const dx = beacon.position.x - position.x;
    const dz = beacon.position.z - position.z;
    const distance = Math.hypot(dx, dz);
    const state = getStateFromDistance(distance);
    states[beacon.id] = state;

    if (state === 'active' && distance < nearestActiveDistance) {
      activeBeaconId = beacon.id;
      nearestActiveDistance = distance;
    }
  }

  return { states, activeBeaconId };
}

export function useBeaconProximity({
  beacons,
  position,
}: UseBeaconProximityOptions): BeaconProximityResult {
  const result = useMemo(
    () => computeBeaconProximity(beacons, position),
    [beacons, position],
  );

  const setActiveBeacon = useWorldStore((state) => state.setActiveBeacon);
  const clearActiveBeacon = useWorldStore((state) => state.clearActiveBeacon);

  useEffect(() => {
    if (result.activeBeaconId !== null) {
      setActiveBeacon(result.activeBeaconId);
    } else {
      clearActiveBeacon();
    }
  }, [result.activeBeaconId, setActiveBeacon, clearActiveBeacon]);

  return result;
}

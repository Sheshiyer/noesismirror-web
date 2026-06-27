import { create } from 'zustand';

interface WorldState {
  activeBeaconId: string | null;
  setActiveBeacon: (id: string) => void;
  clearActiveBeacon: () => void;
}

export const useWorldStore = create<WorldState>((set) => ({
  activeBeaconId: null,
  setActiveBeacon: (id) => set({ activeBeaconId: id }),
  clearActiveBeacon: () => set({ activeBeaconId: null }),
}));

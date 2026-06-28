export type BeaconType = 'reading' | 'audio' | 'video' | 'slides' | 'study';
export type FlowerVariant = 'lotus' | 'spiral-reed' | 'crystal-cluster' | 'flame-ring' | 'composite-bloom';
export type BeaconState = 'dormant' | 'approachable' | 'active';

export interface Position2D {
  x: number;
  z: number;
}

export interface Palette {
  primary: string;
  secondary: string;
  accent: string;
  terrain: string[];
}

export interface Beacon {
  id: string;
  label: string;
  type: BeaconType;
  assetUrl: string;
  position: Position2D;
  flower: FlowerVariant;
  summary: string;
}

export interface Regeneration {
  endpoint: string;
  allowed: boolean;
}

export interface WorldConfig {
  personId: string;
  personName: string;
  palette: Palette;
  terrainSeed: string;
  beacons: Beacon[];
  regeneration: Regeneration;
}

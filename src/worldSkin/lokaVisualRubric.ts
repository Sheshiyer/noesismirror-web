export type LokaVisualRubricId =
  | 'terrain-calm'
  | 'grass-substrate'
  | 'sky-witness-axis'
  | 'tone-cohesion'
  | 'poi-grounding'
  | 'poi-discovery'
  | 'ui-restraint'
  | 'rose-cosmic-response'
  | 'audio-breath'
  | 'brand-native-feel';

export type LokaVisualRubricItem = {
  id: LokaVisualRubricId;
  label: string;
  target: string;
  failLooksLike: string;
};

export const LOKA_VISUAL_RUBRIC: LokaVisualRubricItem[] = [
  {
    id: 'terrain-calm',
    label: 'Terrain calm',
    target: 'Dark structural substrate with quiet glints',
    failLooksLike: 'Blinding parchment or cyan floor',
  },
  {
    id: 'grass-substrate',
    label: 'Grass substrate',
    target: 'Dark body-medium grass with internal emerald hints',
    failLooksLike: 'Bright decorative meadow',
  },
  {
    id: 'sky-witness-axis',
    label: 'Sky witness axis',
    target: 'Starmap subordinated to gold cartography and witness alignment',
    failLooksLike: 'Generic star wallpaper',
  },
  {
    id: 'tone-cohesion',
    label: 'Tone cohesion',
    target: 'Internal glow without fluorescent clipping',
    failLooksLike: 'White/cyan bloom washout',
  },
  {
    id: 'poi-grounding',
    label: 'POI grounding',
    target: 'Landmarks embedded in terrain and grass',
    failLooksLike: 'Floating pickups',
  },
  {
    id: 'poi-discovery',
    label: 'POI discovery',
    target: 'Player senses, identifies, then interacts',
    failLooksLike: 'Immediate labels everywhere',
  },
  {
    id: 'ui-restraint',
    label: 'UI restraint',
    target: 'HUD supports exploration without dominating',
    failLooksLike: 'Modal-first content UI',
  },
  {
    id: 'rose-cosmic-response',
    label: 'Rose/cosmic response',
    target: 'World responds to proximity as one system',
    failLooksLike: 'Separate unrelated effects',
  },
  {
    id: 'audio-breath',
    label: 'Audio breath',
    target: 'Subtle proximity and field-state sound',
    failLooksLike: 'Disconnected bleeps',
  },
  {
    id: 'brand-native-feel',
    label: 'Brand-native feel',
    target: 'Noesis language, not generic Vedic decoration',
    failLooksLike: 'Stock mystic motifs',
  },
];

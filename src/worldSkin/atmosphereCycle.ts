import { BRAND_PALETTE, LOKA_WORLD_SKIN, hexToRgbUnit } from './lokaSkin';

export type LokaAtmospherePhase = 'void' | 'breathDawn' | 'goldAttention' | 'returnVoid';

export type LokaAtmosphereSample = {
  enabled: boolean;
  phase: LokaAtmospherePhase;
  progress: number;
  skyClear: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  ambientColor: string;
  ambientIntensity: number;
  directionalColor: string;
  directionalIntensity: number;
  hdrIntensity: number;
  toneExposure: number;
  bloomThreshold: number;
  bloomStrength: number;
  bloomRadius: number;
  starmapIntensity: number;
  starColor: string;
  starPointIntensity: number;
  terrainTint: [number, number, number];
  globalHueShift: number;
};

export const LOKA_ATMOSPHERE_CYCLE_SECONDS = 180;

const BASE_SAMPLE: Omit<LokaAtmosphereSample, 'enabled' | 'phase' | 'progress'> = {
  skyClear: LOKA_WORLD_SKIN.sky.clear,
  fogColor: LOKA_WORLD_SKIN.lighting.fogColor,
  fogNear: LOKA_WORLD_SKIN.lighting.fogNear,
  fogFar: LOKA_WORLD_SKIN.lighting.fogFar,
  ambientColor: LOKA_WORLD_SKIN.lighting.fogColor,
  ambientIntensity: LOKA_WORLD_SKIN.lighting.ambientIntensity,
  directionalColor: LOKA_WORLD_SKIN.sky.star,
  directionalIntensity: LOKA_WORLD_SKIN.lighting.directionalIntensity,
  hdrIntensity: LOKA_WORLD_SKIN.lighting.hdrIntensity,
  toneExposure: LOKA_WORLD_SKIN.lighting.toneExposure,
  bloomThreshold: LOKA_WORLD_SKIN.effects.bloomThreshold,
  bloomStrength: LOKA_WORLD_SKIN.effects.bloomStrength,
  bloomRadius: LOKA_WORLD_SKIN.effects.bloomRadius,
  starmapIntensity: LOKA_WORLD_SKIN.sky.starmapIntensity,
  starColor: LOKA_WORLD_SKIN.sky.star,
  starPointIntensity: 1,
  terrainTint: [0, 0, 0],
  globalHueShift: 0,
};

function currentSearch(): string {
  if (typeof window === 'undefined') return '';
  return window.location.search;
}

export function isLokaAtmosphereCycleEnabled(search = currentSearch()): boolean {
  return new URLSearchParams(search).get('atmosphereCycle') === 'loka';
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function smoothstep01(value: number): number {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
}

function pulse(progress: number, center: number, width: number): number {
  const distance = Math.abs(progress - center);
  const wrappedDistance = Math.min(distance, 1 - distance);
  return 1 - smoothstep01(wrappedDistance / width);
}

function mixNumber(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

function mixHex(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgbUnit(a);
  const [br, bg, bb] = hexToRgbUnit(b);
  const toHex = (value: number) =>
    Math.round(clamp01(value) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(mixNumber(ar, br, t))}${toHex(mixNumber(ag, bg, t))}${toHex(mixNumber(ab, bb, t))}`;
}

function resolvePhase(progress: number): LokaAtmospherePhase {
  if (progress < 0.24) return 'void';
  if (progress < 0.48) return 'breathDawn';
  if (progress < 0.68) return 'goldAttention';
  return 'returnVoid';
}

export function getLokaAtmosphereCycleSample(
  elapsedSeconds: number,
  enabled = isLokaAtmosphereCycleEnabled(),
): LokaAtmosphereSample {
  const progress = ((elapsedSeconds / LOKA_ATMOSPHERE_CYCLE_SECONDS) % 1 + 1) % 1;

  if (!enabled) {
    return {
      enabled: false,
      phase: 'void',
      progress,
      ...BASE_SAMPLE,
    };
  }

  const breath = pulse(progress, 0.34, 0.24);
  const gold = pulse(progress, 0.56, 0.18);
  const returnGlow = pulse(progress, 0.76, 0.2);
  const lift = Math.max(breath * 0.72, gold * 0.48, returnGlow * 0.2);

  const breathSky = mixHex(BRAND_PALETTE.voidBlack, BRAND_PALETTE.deepSurface, breath * 0.72);
  const goldSky = mixHex(breathSky, '#181409', gold * 0.5);
  const fogBreath = mixHex(LOKA_WORLD_SKIN.lighting.fogColor, '#102721', breath * 0.78);
  const fogGold = mixHex(fogBreath, '#231C0D', gold * 0.62);
  const starColor = mixHex(LOKA_WORLD_SKIN.sky.star, BRAND_PALETTE.parchment, lift * 0.28);

  return {
    enabled: true,
    phase: resolvePhase(progress),
    progress,
    skyClear: goldSky,
    fogColor: fogGold,
    fogNear: mixNumber(LOKA_WORLD_SKIN.lighting.fogNear, 14, lift),
    fogFar: mixNumber(LOKA_WORLD_SKIN.lighting.fogFar, 108, breath * 0.7),
    ambientColor: mixHex(LOKA_WORLD_SKIN.lighting.fogColor, '#12302A', breath * 0.6),
    ambientIntensity: mixNumber(
      LOKA_WORLD_SKIN.lighting.ambientIntensity,
      LOKA_WORLD_SKIN.lighting.ambientIntensity + 0.18,
      lift,
    ),
    directionalColor: mixHex('#ffffff', BRAND_PALETTE.sacredGold, gold * 0.42),
    directionalIntensity: mixNumber(
      LOKA_WORLD_SKIN.lighting.directionalIntensity,
      LOKA_WORLD_SKIN.lighting.directionalIntensity + 0.34,
      Math.max(breath * 0.45, gold),
    ),
    hdrIntensity: mixNumber(LOKA_WORLD_SKIN.lighting.hdrIntensity, LOKA_WORLD_SKIN.lighting.hdrIntensity + 0.1, lift),
    toneExposure: mixNumber(LOKA_WORLD_SKIN.lighting.toneExposure, LOKA_WORLD_SKIN.lighting.toneExposure + 0.08, lift),
    bloomThreshold: mixNumber(LOKA_WORLD_SKIN.effects.bloomThreshold, LOKA_WORLD_SKIN.effects.bloomThreshold + 0.04, breath),
    bloomStrength: mixNumber(LOKA_WORLD_SKIN.effects.bloomStrength, LOKA_WORLD_SKIN.effects.bloomStrength + 0.1, Math.max(gold, breath * 0.45)),
    bloomRadius: mixNumber(LOKA_WORLD_SKIN.effects.bloomRadius, LOKA_WORLD_SKIN.effects.bloomRadius + 0.08, lift),
    starmapIntensity: mixNumber(LOKA_WORLD_SKIN.sky.starmapIntensity, LOKA_WORLD_SKIN.sky.starmapIntensity * 0.58, lift),
    starColor,
    starPointIntensity: mixNumber(1, 0.72, lift),
    terrainTint: [
      gold * 0.018,
      breath * 0.018 + gold * 0.008,
      breath * 0.014,
    ],
    globalHueShift: gold * 0.012 - breath * 0.006,
  };
}

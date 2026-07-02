import { LOKA_WORLD_SKIN } from '../worldSkin/lokaSkin'

export const DIRECTIONAL_LIGHT_CONFIG = {
    rotationSpeed: 0.5,
    color: LOKA_WORLD_SKIN.sky.star,
    intensity: LOKA_WORLD_SKIN.lighting.directionalIntensity,
    debug: false,
} as const

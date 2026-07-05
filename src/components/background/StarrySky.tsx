import { Background } from './Background'
import { FieldCartography } from './FieldCartography'
import { Stars } from './Stars'
import { LOKA_WORLD_SKIN } from '../../worldSkin/lokaSkin'

const STARRY_SKY_CONFIG = {
    intensity: LOKA_WORLD_SKIN.sky.starmapIntensity,
    axis: [0.2, 1, 0] as [number, number, number],
    speed: LOKA_WORLD_SKIN.sky.starmapRotationSpeed,
    starColor: LOKA_WORLD_SKIN.sky.star,
};

type StarrySkyProps = {
    atmosphereCycleEnabled?: boolean
}

export function StarrySky({ atmosphereCycleEnabled = false }: StarrySkyProps) {
    return (
        <group>
            <Stars
                speed={STARRY_SKY_CONFIG.speed}
                axis={STARRY_SKY_CONFIG.axis}
                color={STARRY_SKY_CONFIG.starColor}
                atmosphereCycleEnabled={atmosphereCycleEnabled}
            />
            <Background
                intensity={STARRY_SKY_CONFIG.intensity}
                axis={STARRY_SKY_CONFIG.axis}
                speed={STARRY_SKY_CONFIG.speed}
                atmosphereCycleEnabled={atmosphereCycleEnabled}
            />
            <FieldCartography />
        </group>
    )
}

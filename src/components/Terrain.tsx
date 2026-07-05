import * as THREE from 'three/webgpu'
import { useMemo, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import {
    Fn,
    vec2,
    vec3,
    vec4,
    float,
    positionLocal,
    modelWorldMatrix,
    step,
    length,
    mix,
    fract,
    sin,
    dot,
    smoothstep,
} from 'three/tsl'
import { DEFAULT_GRASS_AREA_SIZE } from './grass/core/config'
import { getTerrainHeight } from '../core/shaders/terrainHelpers'
import { uTerrainAmp, uTerrainFreq, uTerrainSeed, uTerrainColor } from '../core/shaders/uniforms'
import { useGridSnapping } from '../core/utils/gridSnapping'
import { LOKA_WORLD_SKIN, hexToRgbUnit } from '../worldSkin/lokaSkin'

const [terrainR, terrainG, terrainB] = hexToRgbUnit(LOKA_WORLD_SKIN.terrain.base)
const [mossR, mossG, mossB] = hexToRgbUnit(LOKA_WORLD_SKIN.terrain.moss)
const [substrateR, substrateG, substrateB] = hexToRgbUnit(LOKA_WORLD_SKIN.terrain.substrate)
const [glintR, glintG, glintB] = hexToRgbUnit(LOKA_WORLD_SKIN.terrain.substrateGlint)
const PARCHMENT = vec3(terrainR, terrainG, terrainB)
const EMERALD = vec3(mossR, mossG, mossB)
const SUBSTRATE = vec3(substrateR, substrateG, substrateB)
const GOLD_GLINT = vec3(glintR, glintG, glintB)


export function Terrain({
    grassAreaSize = DEFAULT_GRASS_AREA_SIZE,
    cullCamera
}: {
    grassAreaSize?: number
    cullCamera?: THREE.PerspectiveCamera
}) {
    const { camera: defaultCamera } = useThree()
    const cameraToUse = cullCamera || defaultCamera
    
    const meshRef = useRef<THREE.Mesh>(null)
    
    // Use grid snapping hook
    useGridSnapping({
        camera: cameraToUse,
        grassAreaSize,
        onSnap: ({ snappedX, snappedZ }) => {
            if (meshRef.current) {
                meshRef.current.position.set(snappedX, 0, snappedZ)
                meshRef.current.updateMatrixWorld(true)
            }
        },
    })

    // Create material with terrain functions (uses global uniforms from core/shaders/uniforms)
    const material = useMemo(() => {
        const terrainHeight = getTerrainHeight(uTerrainAmp, uTerrainFreq, uTerrainSeed)

        const mat = new THREE.MeshBasicNodeMaterial()
        mat.side = THREE.DoubleSide

        // Dark body-medium terrain with sparse emerald coherence and quiet
        // gold glints. This keeps lower-loka depth present without turning the
        // ground under the grass into a glowing floor.
        //   - Hash on world XZ gives a stable per-fragment pseudo-random.
        //   - smoothstep gates sparse fragments to receive emerald/gold tint.
        //   - uTerrainColor defaults to black and is mixed in additively, so
        //     a non-black value in the debug panel still shifts the look.
        mat.colorNode = Fn(() => {
            const worldXZ = modelWorldMatrix.mul(vec4(positionLocal, float(1.0))).xz
            // Classic 2D hash (Brian Sharpe / GPU Gems style).
            const hash = fract(sin(dot(worldXZ, vec2(12.9898, 78.233))).mul(43758.5453))
            const glintHash = fract(sin(dot(worldXZ, vec2(39.346, 11.135))).mul(17231.1324))
            const stratumWave = sin(dot(worldXZ, vec2(0.18, 0.11))).mul(0.5).add(0.5)
            const stratum = smoothstep(float(0.68), float(0.74), stratumWave).mul(float(LOKA_WORLD_SKIN.terrain.stratumMix))
            const speckle = smoothstep(float(LOKA_WORLD_SKIN.terrain.speckleStart), float(LOKA_WORLD_SKIN.terrain.speckleEnd), hash)
            const glint = speckle.mul(smoothstep(float(LOKA_WORLD_SKIN.terrain.glintStart), float(LOKA_WORLD_SKIN.terrain.glintEnd), glintHash))
            const base = mix(PARCHMENT, SUBSTRATE, stratum)
            const coherent = mix(base, EMERALD, speckle.mul(float(LOKA_WORLD_SKIN.terrain.speckleMix)))
            const lit = mix(coherent, GOLD_GLINT, glint.mul(float(LOKA_WORLD_SKIN.terrain.glintMix)))
            // uTerrainColor defaults to (0,0,0).
            const tinted = lit.add(uTerrainColor)
            return vec4(tinted, float(1.0))
        })()
        mat.alphaTest = 0.5

        mat.positionNode = Fn(() => {
            const localPos = positionLocal
            const worldPos = modelWorldMatrix.mul(vec4(localPos, float(1.0))).xyz
            const h = terrainHeight(worldPos.xz)
            const displacedPos = vec3(localPos.x as any, localPos.y as any, localPos.z.add(h) as any)
            return vec4(displacedPos, float(1.0))
        })()

        mat.opacityNode = Fn(() => {
            const dist = length(positionLocal.xy)
            const radius = float(grassAreaSize * 0.5)
            return float(1.0).sub(step(radius, dist))
        })()

        return mat
    }, [grassAreaSize])

    return (
        <group>
            {/* High segment count is needed for smooth FBM terrain to match grass density */}
            <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[grassAreaSize, grassAreaSize, 128, 128]} />
                <primitive object={material} />
            </mesh>
            {/* TP2-006: Sacred-Gold spawn marker ring at origin */}
            <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[1.4, 1.5, 64]} />
                <meshBasicMaterial color={LOKA_WORLD_SKIN.terrain.spawnRing} transparent opacity={LOKA_WORLD_SKIN.terrain.spawnRingOpacity} side={THREE.DoubleSide} />
            </mesh>
        </group>
    )
}

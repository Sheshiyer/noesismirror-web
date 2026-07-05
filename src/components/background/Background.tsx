// @ts-nocheck
import * as THREE from 'three'
import { MeshBasicNodeMaterial } from 'three/webgpu'
import { useMemo, useEffect, useRef, memo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import {
  texture, equirectUV, uniform, mx_rotate3d, vec3, positionWorld,
  Fn, vec2, vec4, float, uv, length, smoothstep, oneMinus
} from 'three/tsl'
import { useKTX2Texture } from '@core'
import { useGameStore } from '../../core/store/gameStore'
import { uTime } from '../../core/shaders/uniforms';
import { LOKA_WORLD_SKIN, hexToRgbUnit } from '../../worldSkin/lokaSkin';
import { getLokaAtmosphereCycleSample } from '../../worldSkin/atmosphereCycle';

const [groundShadowR, groundShadowG, groundShadowB] = hexToRgbUnit(LOKA_WORLD_SKIN.character.groundingShadow)

// TP2-005: North star - Sacred-Gold sprite directly above spawn
export function NorthStar() {
  const material = useMemo(() => {
    return new THREE.SpriteMaterial({
      color: new THREE.Color(LOKA_WORLD_SKIN.sky.northStar),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      opacity: 1,
    })
  }, [])

  return (
    <sprite position={[0, 60, 0]} scale={[0.8, 0.8, 0.8]}>
      <primitive object={material} attach="material" />
    </sprite>
  )
}

/**
 * TP2-007: Character grounding shadow.
 *
 * Kept as a plain contact shadow rather than a player-selection aura. The
 * previous Coherence-Emerald additive torus read as a cyan gameplay ring and
 * fought the calmer loka-field skin.
 */
export function CharacterShadow() {
  const meshRef = useRef<THREE.Mesh>(null)
  const characterRef = useGameStore((state) => state.characterRef)
  const tmpVec = useMemo(() => new THREE.Vector3(), [])

  const material = useMemo(() => {
    const mat = new MeshBasicNodeMaterial({
      transparent: true,
      blending: THREE.NormalBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    })

    mat.colorNode = vec3(groundShadowR, groundShadowG, groundShadowB)

    mat.opacityNode = Fn(() => {
      const d = length(uv().sub(vec2(0.5, 0.5)))
      const body = oneMinus(smoothstep(float(0.02), float(0.42), d))
      const feather = oneMinus(smoothstep(float(0.28), float(0.5), d))
      return body.mul(feather).mul(float(LOKA_WORLD_SKIN.character.groundingShadowOpacity))
    })()

    return mat
  }, [])

  useFrame(() => {
    if (!meshRef.current || !characterRef?.current) return
    characterRef.current.getWorldPosition(tmpVec)
    // Sit just above ground; terrain displaces upward, so a small offset
    // keeps the aura from clipping into hills.
    meshRef.current.position.set(tmpVec.x, tmpVec.y + 0.03, tmpVec.z)
  })

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
      <planeGeometry args={[LOKA_WORLD_SKIN.character.groundingShadowSize, LOKA_WORLD_SKIN.character.groundingShadowSize, 1, 1]} />
      <primitive object={material} attach="material" />
    </mesh>
  )
}

type BackgroundProps = {
  intensity?: number
  axis?: [number, number, number]
  speed?: number
  atmosphereCycleEnabled?: boolean
}

export const Background = memo(function Background({
  intensity = LOKA_WORLD_SKIN.sky.starmapIntensity,
  axis = [0, 1, 0],
  speed = LOKA_WORLD_SKIN.sky.starmapRotationSpeed,
  atmosphereCycleEnabled = false,
}: BackgroundProps) {
  const { scene } = useThree()

  const uniforms = useMemo(() => ({
    uIntensity: uniform(LOKA_WORLD_SKIN.sky.starmapIntensity),
    uSpeed: uniform(LOKA_WORLD_SKIN.sky.starmapRotationSpeed),
    uAxis: uniform(vec3(0, 1, 0)),
  }), [])

  const map = useKTX2Texture({ map: '/textures/starmap_2020_4k.ktx2' }).map
  map.mapping = THREE.EquirectangularReflectionMapping
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = THREE.RepeatWrapping
  map.wrapT = THREE.RepeatWrapping

  useEffect(() => {
    uniforms.uIntensity.value = intensity
    uniforms.uAxis.value.set(axis[0], axis[1], axis[2]).normalize()
    uniforms.uSpeed.value = speed
  }, [intensity, axis, speed])

  useFrame(({ clock }) => {
    const atmosphere = getLokaAtmosphereCycleSample(clock.elapsedTime, atmosphereCycleEnabled)
    uniforms.uIntensity.value = atmosphere.starmapIntensity
  })

  useEffect(() => {
    if (map) {
      const dir = positionWorld.normalize()
      const angle = uTime.mul(uniforms.uSpeed)
      const rotatedDir = mx_rotate3d(dir, angle, uniforms.uAxis)
      const finalUVs = equirectUV(rotatedDir)

      const bgNode = texture(map, finalUVs).mul(uniforms.uIntensity)
      scene.backgroundNode = bgNode
    }
    return () => {
      scene.backgroundNode = null
    }
  }, [scene, map, uniforms])


  return null
})

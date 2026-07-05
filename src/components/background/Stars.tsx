// @ts-nocheck
import { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three/webgpu';
import { uniform, instancedBufferAttribute, Fn, uv, vec3, float, length, smoothstep, mx_hsvtorgb, mx_rgbtohsv, fract, sin, PI2, vec4 } from 'three/tsl';
import { CameraMode, useGameStore } from '../../core/store/gameStore';
import { uTime } from '../../core/shaders/uniforms';
import { LOKA_WORLD_SKIN } from '../../worldSkin/lokaSkin';
import { getLokaAtmosphereCycleSample } from '../../worldSkin/atmosphereCycle';

interface StarsProps {
  count?: number;
  radius?: number;
  speed?: number;
  axis?: [number, number, number];
  color?: string;
  atmosphereCycleEnabled?: boolean;
}

const DEFAULT_STAR_COLOR = LOKA_WORLD_SKIN.sky.star;

const STAR_CONFIG = {
  scale: 0.5,
  baseColor: DEFAULT_STAR_COLOR,
  hueVariation: 0.1,
  rim: 0.95,
  speed: 4,
};

export function Stars({
  count = 500,
  radius = 190,
  speed = 2,
  axis = [0.2, 1, 0],
  color = DEFAULT_STAR_COLOR,
  atmosphereCycleEnabled = false,
}: StarsProps) {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const cameraMode = useGameStore((state) => state.cameraMode);

  const uniforms = useMemo(() => ({
    uScale: uniform(STAR_CONFIG.scale),
    uColor: uniform(new THREE.Color(STAR_CONFIG.baseColor)),
    uHueVar: uniform(STAR_CONFIG.hueVariation),
    uRim: uniform(STAR_CONFIG.rim),
    uSpeed: uniform(STAR_CONFIG.speed),
    uIntensity: uniform(1),
  }), []);

  const { positionAttribute, seedAttribute } = useMemo(() => {
    const pos = [];
    const seedArray = [];

    const rimMin = radius * STAR_CONFIG.rim;
    const rimMax = radius;
    const rimThickness = rimMax - rimMin;

    for (let i = 0; i < count; i++) {
      const seed = Math.random();
      seedArray.push(seed);

      let x, y, z, len;
      do {
        x = Math.random() * 2 - 1;
        y = Math.random() * 2 - 1;
        z = Math.random() * 2 - 1;
        len = Math.sqrt(x * x + y * y + z * z);
      } while (len > 1 || len === 0);

      const r = rimMin + Math.random() * rimThickness;
      pos.push((x / len) * r, (Math.abs(y / len)) * r, (z / len) * r);
    }

    return {
      positionAttribute: new THREE.InstancedBufferAttribute(new Float32Array(pos), 3),
      seedAttribute: new THREE.InstancedBufferAttribute(new Float32Array(seedArray), 1),
    };
  }, [count, radius]);

  const material = useMemo(() => {
    const mat = new THREE.SpriteNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    const seed = instancedBufferAttribute(seedAttribute);
    mat.positionNode = instancedBufferAttribute(positionAttribute);


    const sizeVar = seed.mul(0.5).add(1);
    mat.scaleNode = uniforms.uScale.mul(sizeVar);


    const baseRGB = uniforms.uColor
    const baseHSV = mx_rgbtohsv(baseRGB);
    const hueShifted = fract(baseHSV.x.add(seed.mul(float(uniforms.uHueVar))));

    // Blink
    const timePhase = uTime.add(seed.mul(PI2)).mul(uniforms.uSpeed);
    const brightAnim = sin(timePhase).mul(float(0.3)).add(float(0.7));

    const finalHsv = vec3(hueShifted, baseHSV.y, baseHSV.z.mul(brightAnim));
    const finalColor = mx_hsvtorgb(finalHsv).mul(uniforms.uIntensity);

    const shape = Fn(() => {
      const d = length(uv().sub(0.5));
      return smoothstep(float(0.5), float(0.3), d);
    })();

    mat.colorNode = vec4(finalColor, shape);

    return mat;
  }, []);

  const sprite = useMemo(() => {
    const s = new THREE.Sprite(material);
    s.count = count;
    s.frustumCulled = false;

    // Set seed attribute on the sprite's geometry
    if (s.geometry) {
      s.geometry.setAttribute('seed', seedAttribute);
    }

    return s;
  }, [material, count, seedAttribute, positionAttribute]);

  // Reuse rotation axis vector to avoid GC
  const rotationAxis = useMemo(() => new THREE.Vector3(axis[0], axis[1], axis[2]), [axis]);

  useEffect(() => {
    uniforms.uIntensity.value =  cameraMode === CameraMode.FPV ? 10 : 1
  }, [cameraMode])

  useEffect(() => {
    uniforms.uColor.value.set(color)
  }, [color, uniforms])

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.position.copy(camera.position);
      const angle = clock.elapsedTime * -speed;
      groupRef.current.setRotationFromAxisAngle(rotationAxis, THREE.MathUtils.DEG2RAD * angle);
    }
    const atmosphere = getLokaAtmosphereCycleSample(clock.elapsedTime, atmosphereCycleEnabled);
    const baseIntensity = cameraMode === CameraMode.FPV ? 10 : 1;
    uniforms.uIntensity.value = baseIntensity * atmosphere.starPointIntensity;
    uniforms.uColor.value.set(atmosphere.starColor);
  });

  return (
    <group ref={groupRef}>
      <primitive object={sprite} />
    </group>
  );
}

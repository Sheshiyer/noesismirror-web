import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  getLokaAtmosphereCycleSample,
} from '../worldSkin/atmosphereCycle';
import { LOKA_WORLD_SKIN } from '../worldSkin/lokaSkin';

type AtmosphereCycleProps = {
  enabled: boolean;
};

export function LokaAtmosphereRuntime({ enabled }: AtmosphereCycleProps) {
  const { gl, scene } = useThree();
  const clearColor = useMemo(() => new THREE.Color(LOKA_WORLD_SKIN.sky.clear), []);

  useFrame(({ clock }) => {
    const sample = getLokaAtmosphereCycleSample(clock.elapsedTime, enabled);
    clearColor.set(sample.skyClear);

    gl.setClearColor(clearColor);
    gl.toneMappingExposure = sample.toneExposure;

    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.set(sample.fogColor);
      scene.fog.near = sample.fogNear;
      scene.fog.far = sample.fogFar;
    }
  }, -20);

  return null;
}

export function LokaAmbientLight({ enabled }: AtmosphereCycleProps) {
  const lightRef = useRef<THREE.AmbientLight>(null);

  useFrame(({ clock }) => {
    if (!lightRef.current) return;
    const sample = getLokaAtmosphereCycleSample(clock.elapsedTime, enabled);
    lightRef.current.color.set(sample.ambientColor);
    lightRef.current.intensity = sample.ambientIntensity;
  }, -19);

  return (
    <ambientLight
      ref={lightRef}
      intensity={LOKA_WORLD_SKIN.lighting.ambientIntensity}
      color={LOKA_WORLD_SKIN.lighting.fogColor}
    />
  );
}

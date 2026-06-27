import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export interface CameraRigProps {
  /** Target object or group to follow. Falls back to the first object named "avatar-group" if omitted. */
  target?: React.RefObject<THREE.Object3D | null>;
  /** Horizontal distance behind the target. */
  distance?: number;
  /** Height above the target. */
  height?: number;
  /** Smoothing factor (0 = no follow, 1 = instant). */
  damping?: number;
}

const DEFAULT_DISTANCE = 7;
const DEFAULT_HEIGHT = 5;
const DEFAULT_DAMPING = 0.06;

export default function CameraRig({
  target,
  distance = DEFAULT_DISTANCE,
  height = DEFAULT_HEIGHT,
  damping = DEFAULT_DAMPING,
}: CameraRigProps) {
  const { camera, scene } = useThree();
  const targetPosition = useRef(new THREE.Vector3(0, 0, 0));
  const fallbackTarget = useRef<THREE.Object3D | null>(null);

  // Resolve a fallback target by name if no ref is provided.
  useEffect(() => {
    if (target) return;
    const named = scene.getObjectByName('avatar-group');
    if (named) {
      fallbackTarget.current = named;
    }
  }, [scene, target]);

  useFrame(() => {
    const resolved = target?.current ?? fallbackTarget.current;
    if (!resolved) return;

    resolved.getWorldPosition(targetPosition.current);

    const desiredPosition = new THREE.Vector3(
      targetPosition.current.x,
      targetPosition.current.y + height,
      targetPosition.current.z + distance,
    );

    camera.position.lerp(desiredPosition, damping);
    camera.lookAt(targetPosition.current);
  });

  return null;
}

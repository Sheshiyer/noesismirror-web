import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export interface CharacterInput {
  /** Normalized movement vector in the XZ plane. x = strafe right, z = move backward (Three.js convention). */
  vector: THREE.Vector3;
  /** True while any movement key or touch drag is active. */
  isMoving: boolean;
}

interface KeyMap {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
}

const FORWARD_KEYS = new Set(['w', 'arrowup']);
const BACKWARD_KEYS = new Set(['s', 'arrowdown']);
const LEFT_KEYS = new Set(['a', 'arrowleft']);
const RIGHT_KEYS = new Set(['d', 'arrowright']);

function classifyKey(key: string): keyof KeyMap | null {
  const normalized = key.toLowerCase();
  if (FORWARD_KEYS.has(normalized)) return 'forward';
  if (BACKWARD_KEYS.has(normalized)) return 'backward';
  if (LEFT_KEYS.has(normalized)) return 'left';
  if (RIGHT_KEYS.has(normalized)) return 'right';
  return null;
}

function buildVector(keys: KeyMap): THREE.Vector3 {
  let x = 0;
  let z = 0;

  if (keys.left) x -= 1;
  if (keys.right) x += 1;
  if (keys.forward) z -= 1;
  if (keys.backward) z += 1;

  const vector = new THREE.Vector3(x, 0, z);
  if (vector.lengthSq() > 0) {
    vector.normalize();
  }
  return vector;
}

export interface UseCharacterInputOptions {
  /** Movement speed in world units per second. */
  speed?: number;
}

export function useCharacterInput(
  _options: UseCharacterInputOptions = {},
): CharacterInput {
  const [keys, setKeys] = useState<KeyMap>({
    forward: false,
    backward: false,
    left: false,
    right: false,
  });

  // Track touch drag across the screen as an alternative input source.
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const touchVectorRef = useRef<THREE.Vector3>(new THREE.Vector3());

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const kind = classifyKey(event.key);
      if (!kind) return;
      event.preventDefault();
      setKeys((prev) => ({ ...prev, [kind]: true }));
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      const kind = classifyKey(event.key);
      if (!kind) return;
      event.preventDefault();
      setKeys((prev) => ({ ...prev, [kind]: false }));
    };

    const handleBlur = () => {
      setKeys({ forward: false, backward: false, left: false, right: false });
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  useEffect(() => {
    const handleTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;
      touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (!touchStartRef.current) return;
      const touch = event.touches[0];
      if (!touch) return;

      const dx = touch.clientX - touchStartRef.current.x;
      const dy = touch.clientY - touchStartRef.current.y;

      // Treat downward drag as forward (negative Z), upward as backward.
      const vector = new THREE.Vector3(dx, 0, dy);
      if (vector.lengthSq() > 0) {
        vector.normalize();
      }
      touchVectorRef.current = vector;
    };

    const handleTouchEnd = () => {
      touchStartRef.current = null;
      touchVectorRef.current = new THREE.Vector3();
    };

    window.addEventListener('touchstart', handleTouchStart);
    window.addEventListener('touchmove', handleTouchMove);
    window.addEventListener('touchend', handleTouchEnd);

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, []);

  const keyboardVector = buildVector(keys);
  const activeVector =
    touchVectorRef.current.lengthSq() > 0
      ? touchVectorRef.current
      : keyboardVector;

  return {
    vector: activeVector.clone(),
    isMoving: activeVector.lengthSq() > 0,
  };
}

export default useCharacterInput;

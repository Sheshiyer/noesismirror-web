import { describe, it, expect } from 'vitest';
import * as THREE from 'three';

describe('dependency smoke test', () => {
  it('imports three', () => {
    expect(THREE.Scene).toBeDefined();
  });
});

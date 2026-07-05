import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BeaconArtifact } from './BeaconArtifact';

const mocks = vi.hoisted(() => ({
  useGLTF: vi.fn(() => ({
    scene: {
      traverse: vi.fn(),
    },
  })),
}));

vi.mock('@react-three/drei', () => ({
  useGLTF: mocks.useGLTF,
}));

vi.mock('@react-three/fiber', () => ({
  useFrame: vi.fn(),
}));

vi.mock('three/addons/utils/SkeletonUtils.js', () => ({
  clone: (scene: unknown) => scene,
}));

vi.mock('three/tsl', () => ({
  uniform: (value: unknown) => ({ value }),
}));

vi.mock('three/webgpu', () => ({
  Mesh: class Mesh {},
}));

vi.mock('./BeaconMaterial', () => ({
  BEACON_STATE_INTENSITY: { dormant: 0.32, approachable: 0.55, active: 0.78 },
  COHERENCE_EMERALD: {},
  FLOW_INDIGO: {},
  SACRED_GOLD: {},
  WITNESS_VIOLET: {},
  makeBeaconMaterial: vi.fn(() => ({})),
}));

describe('BeaconArtifact', () => {
  beforeEach(() => {
    mocks.useGLTF.mockClear();
    window.history.replaceState(null, '', '/p/harshita');
  });

  it('loads landmark GLBs as primary artifacts', () => {
    render(<BeaconArtifact beaconId="beacon-0" order={1} state="dormant" />);

    expect(mocks.useGLTF).toHaveBeenCalledWith('/models/beacons/part-10.glb');
  });

  it('loads local Meshy preview GLBs when the explicit preview query flag is present', () => {
    window.history.replaceState(null, '', '/p/harshita?beaconPreview=meshy');

    render(<BeaconArtifact beaconId="beacon-0" order={1} state="dormant" />);

    expect(mocks.useGLTF).toHaveBeenCalledWith(
      '/models/beacon-previews/20260705/witness-axis-spire/model.glb',
    );
  });

  it('loads the local Meshy memory-obelisk preview for Study Guide even when it is later in the list', () => {
    window.history.replaceState(null, '', '/p/harshita?beaconPreview=meshy');

    render(
      <BeaconArtifact
        beaconId="beacon-4"
        order={5}
        beaconLabel="Study Guide"
        beaconType="study"
        assetUrl="/api/assets/harshita/reports/study-guide.md"
        state="dormant"
      />,
    );

    expect(mocks.useGLTF).toHaveBeenCalledWith(
      '/models/beacon-previews/20260705/patala-memory-obelisk/model.glb',
    );
  });

  it('falls back to canonical section GLBs when the preview query flag is absent', () => {
    render(<BeaconArtifact beaconId="beacon-0" order={1} state="dormant" />);

    expect(mocks.useGLTF).toHaveBeenCalledWith('/models/beacons/part-10.glb');
  });

  it('does not fall back to canonical GLBs for unassigned beacons while preview mode is enabled', () => {
    window.history.replaceState(null, '', '/p/harshita?beaconPreview=meshy');

    render(<BeaconArtifact beaconId="beacon-2" order={3} state="dormant" />);

    expect(mocks.useGLTF).not.toHaveBeenCalled();
  });

  it('switches from preview to canonical GLB when URL search changes on rerender', () => {
    window.history.replaceState(null, '', '/p/harshita?beaconPreview=meshy');
    const { rerender } = render(<BeaconArtifact beaconId="beacon-0" order={1} state="dormant" />);

    expect(mocks.useGLTF).toHaveBeenLastCalledWith(
      '/models/beacon-previews/20260705/witness-axis-spire/model.glb',
    );

    window.history.replaceState(null, '', '/p/harshita');
    rerender(<BeaconArtifact beaconId="beacon-0" order={1} state="dormant" />);

    expect(mocks.useGLTF).toHaveBeenLastCalledWith('/models/beacons/part-10.glb');
  });

  it('does not load demoted explicit assets as primary artifacts or previews', () => {
    window.history.replaceState(null, '', '/p/harshita?beaconPreview=meshy');

    render(<BeaconArtifact beaconId="compendium" order={1} state="dormant" />);

    expect(mocks.useGLTF).not.toHaveBeenCalled();
  });
});

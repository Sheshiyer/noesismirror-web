import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useBeaconKeyboard } from '../useBeaconKeyboard';
import type { Beacon } from '../../types/world';

function makeBeacon(id: string): Beacon {
  return {
    id,
    label: id,
    type: 'study',
    assetUrl: '/packs/test.md',
    position: { x: 0, z: 0 },
    flower: 'lotus',
    summary: id,
  };
}

function pressKey(key: string) {
  window.dispatchEvent(new KeyboardEvent('keydown', { key }));
}

describe('useBeaconKeyboard', () => {
  const beacons = [makeBeacon('a'), makeBeacon('b'), makeBeacon('c')];

  it('moves to next beacon with ArrowDown and wraps last to first', () => {
    const onSelect = vi.fn();
    renderHook(() =>
      useBeaconKeyboard({
        beacons,
        activeBeaconId: 'a',
        onSelect,
        onOpen: vi.fn(),
        viewerOpen: false,
        onCloseViewer: vi.fn(),
      }),
    );

    pressKey('ArrowDown');
    expect(onSelect).toHaveBeenLastCalledWith('b');

    onSelect.mockClear();
    renderHook(() =>
      useBeaconKeyboard({
        beacons,
        activeBeaconId: 'c',
        onSelect,
        onOpen: vi.fn(),
        viewerOpen: false,
        onCloseViewer: vi.fn(),
      }),
    );

    pressKey('ArrowDown');
    expect(onSelect).toHaveBeenLastCalledWith('a');
  });

  it('moves to previous beacon with ArrowUp and wraps first to last', () => {
    const onSelect = vi.fn();
    renderHook(() =>
      useBeaconKeyboard({
        beacons,
        activeBeaconId: 'c',
        onSelect,
        onOpen: vi.fn(),
        viewerOpen: false,
        onCloseViewer: vi.fn(),
      }),
    );

    pressKey('ArrowUp');
    expect(onSelect).toHaveBeenLastCalledWith('b');

    onSelect.mockClear();
    renderHook(() =>
      useBeaconKeyboard({
        beacons,
        activeBeaconId: 'a',
        onSelect,
        onOpen: vi.fn(),
        viewerOpen: false,
        onCloseViewer: vi.fn(),
      }),
    );

    pressKey('ArrowUp');
    expect(onSelect).toHaveBeenLastCalledWith('c');
  });

  it('moves to next and previous beacon with ArrowRight and ArrowLeft', () => {
    const onSelect = vi.fn();
    renderHook(() =>
      useBeaconKeyboard({
        beacons,
        activeBeaconId: 'a',
        onSelect,
        onOpen: vi.fn(),
        viewerOpen: false,
        onCloseViewer: vi.fn(),
      }),
    );

    pressKey('ArrowRight');
    expect(onSelect).toHaveBeenLastCalledWith('b');

    onSelect.mockClear();
    renderHook(() =>
      useBeaconKeyboard({
        beacons,
        activeBeaconId: 'b',
        onSelect,
        onOpen: vi.fn(),
        viewerOpen: false,
        onCloseViewer: vi.fn(),
      }),
    );

    pressKey('ArrowLeft');
    expect(onSelect).toHaveBeenLastCalledWith('a');
  });

  it('calls onOpen with activeBeaconId when Enter is pressed', () => {
    const onOpen = vi.fn();
    renderHook(() =>
      useBeaconKeyboard({
        beacons,
        activeBeaconId: 'b',
        onSelect: vi.fn(),
        onOpen,
        viewerOpen: false,
        onCloseViewer: vi.fn(),
      }),
    );

    pressKey('Enter');
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onOpen).toHaveBeenCalledWith('b');
  });

  it('closes viewer on Escape when viewer is open', () => {
    const onCloseViewer = vi.fn();
    renderHook(() =>
      useBeaconKeyboard({
        beacons,
        activeBeaconId: 'a',
        onSelect: vi.fn(),
        onOpen: vi.fn(),
        viewerOpen: true,
        onCloseViewer,
      }),
    );

    pressKey('Escape');
    expect(onCloseViewer).toHaveBeenCalledTimes(1);
  });

  it('ignores arrow keys when viewer is open', () => {
    const onSelect = vi.fn();
    renderHook(() =>
      useBeaconKeyboard({
        beacons,
        activeBeaconId: 'a',
        onSelect,
        onOpen: vi.fn(),
        viewerOpen: true,
        onCloseViewer: vi.fn(),
      }),
    );

    pressKey('ArrowDown');
    expect(onSelect).not.toHaveBeenCalled();
  });
});

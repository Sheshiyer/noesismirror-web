import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useBeaconKeyboard } from '../hooks/useBeaconKeyboard';
import type { Beacon } from '../types/world';

const beacons: Beacon[] = [
  { id: 'a', label: 'A', summary: '', type: 'reading', position: { x: 0, z: 0 }, assetUrl: '' },
  { id: 'b', label: 'B', summary: '', type: 'audio', position: { x: 1, z: 0 }, assetUrl: '' },
  { id: 'c', label: 'C', summary: '', type: 'video', position: { x: 2, z: 0 }, assetUrl: '' },
  { id: 'd', label: 'D', summary: '', type: 'slides', position: { x: 3, z: 0 }, assetUrl: '' },
  { id: 'e', label: 'E', summary: '', type: 'study', position: { x: 4, z: 0 }, assetUrl: '' },
];

function dispatchKey(key: string, init: KeyboardEventInit = {}) {
  window.dispatchEvent(new KeyboardEvent('keydown', { key, ...init }));
}

describe('useBeaconKeyboard', () => {
  it('cycles forward with ArrowDown', () => {
    const onSelect = vi.fn();
    renderHook(() =>
      useBeaconKeyboard({
        beacons,
        activeBeaconId: 'a',
        onSelect,
        onOpen: vi.fn(),
        viewerOpen: false,
        onCloseViewer: vi.fn(),
      })
    );
    dispatchKey('ArrowDown');
    expect(onSelect).toHaveBeenCalledWith('b');
  });

  it('cycles backward with ArrowLeft', () => {
    const onSelect = vi.fn();
    renderHook(() =>
      useBeaconKeyboard({
        beacons,
        activeBeaconId: 'a',
        onSelect,
        onOpen: vi.fn(),
        viewerOpen: false,
        onCloseViewer: vi.fn(),
      })
    );
    dispatchKey('ArrowLeft');
    expect(onSelect).toHaveBeenCalledWith('e');
  });

  it('opens viewer with Enter', () => {
    const onOpen = vi.fn();
    renderHook(() =>
      useBeaconKeyboard({
        beacons,
        activeBeaconId: 'b',
        onSelect: vi.fn(),
        onOpen,
        viewerOpen: false,
        onCloseViewer: vi.fn(),
      })
    );
    dispatchKey('Enter');
    expect(onOpen).toHaveBeenCalledWith('b');
  });

  for (const beacon of beacons) {
    it(`opens ${beacon.type} beacons with the G trigger`, () => {
      const onOpen = vi.fn();
      renderHook(() =>
        useBeaconKeyboard({
          beacons,
          activeBeaconId: beacon.id,
          onSelect: vi.fn(),
          onOpen,
          viewerOpen: false,
          onCloseViewer: vi.fn(),
        })
      );

      dispatchKey('g');

      expect(onOpen).toHaveBeenCalledWith(beacon.id);
    });
  }

  it('closes viewer with Escape when open', () => {
    const onCloseViewer = vi.fn();
    renderHook(() =>
      useBeaconKeyboard({
        beacons,
        activeBeaconId: 'b',
        onSelect: vi.fn(),
        onOpen: vi.fn(),
        viewerOpen: true,
        onCloseViewer,
      })
    );
    dispatchKey('Escape');
    expect(onCloseViewer).toHaveBeenCalledTimes(1);
  });

  it('closes viewer with a fresh G press when open', () => {
    const onCloseViewer = vi.fn();
    renderHook(() =>
      useBeaconKeyboard({
        beacons,
        activeBeaconId: 'b',
        onSelect: vi.fn(),
        onOpen: vi.fn(),
        viewerOpen: true,
        onCloseViewer,
      })
    );
    dispatchKey('g');
    expect(onCloseViewer).toHaveBeenCalledTimes(1);
  });

  it('does not close the viewer on repeated G keydown after opening', () => {
    const onOpen = vi.fn();
    const onCloseViewer = vi.fn();
    const { rerender } = renderHook(
      ({ viewerOpen }) =>
        useBeaconKeyboard({
          beacons,
          activeBeaconId: 'b',
          onSelect: vi.fn(),
          onOpen,
          viewerOpen,
          onCloseViewer,
        }),
      { initialProps: { viewerOpen: false } },
    );

    dispatchKey('g');
    rerender({ viewerOpen: true });
    dispatchKey('g', { repeat: true });

    expect(onOpen).toHaveBeenCalledWith('b');
    expect(onCloseViewer).not.toHaveBeenCalled();
  });
});

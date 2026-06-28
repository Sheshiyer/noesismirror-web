import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useReducedMotion } from '../useReducedMotion';

describe('useReducedMotion', () => {
  let listeners: Set<(event: MediaQueryListEvent) => void>;
  let mediaQueryList: {
    matches: boolean;
    media: string;
    addEventListener: ReturnType<typeof vi.fn>;
    removeEventListener: ReturnType<typeof vi.fn>;
    dispatchEvent: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    vi.restoreAllMocks();
    listeners = new Set();

    mediaQueryList = {
      matches: false,
      media: '(prefers-reduced-motion: reduce)',
      addEventListener: vi.fn((event: string, listener: (e: MediaQueryListEvent) => void) => {
        if (event === 'change') listeners.add(listener);
      }),
      removeEventListener: vi.fn((event: string, listener: (e: MediaQueryListEvent) => void) => {
        if (event === 'change') listeners.delete(listener);
      }),
      dispatchEvent: vi.fn(),
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function stubMatchMedia(initialMatches: boolean) {
    mediaQueryList.matches = initialMatches;
    window.matchMedia = vi.fn(() => mediaQueryList as unknown as MediaQueryList);
  }

  function triggerChange(matches: boolean) {
    listeners.forEach((listener) => listener({ matches } as MediaQueryListEvent));
  }

  it('returns true when the media query matches', () => {
    stubMatchMedia(true);
    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(true);
  });

  it('returns false when the media query does not match', () => {
    stubMatchMedia(false);
    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(false);
  });

  it('updates the returned value when the media query changes', () => {
    stubMatchMedia(false);
    const { result } = renderHook(() => useReducedMotion());

    expect(result.current).toBe(false);

    act(() => triggerChange(true));
    expect(result.current).toBe(true);

    act(() => triggerChange(false));
    expect(result.current).toBe(false);
  });

  it('removes the listener on unmount', () => {
    stubMatchMedia(false);
    const { result, unmount } = renderHook(() => useReducedMotion());

    expect(result.current).toBe(false);
    unmount();

    act(() => triggerChange(true));
    expect(result.current).toBe(false);
    expect(mediaQueryList.removeEventListener).toHaveBeenCalled();
  });
});

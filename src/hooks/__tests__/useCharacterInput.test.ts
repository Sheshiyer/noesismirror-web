import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCharacterInput } from '../useCharacterInput';

function keyDown(key: string) {
  act(() => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key }));
  });
}

function keyUp(key: string) {
  act(() => {
    window.dispatchEvent(new KeyboardEvent('keyup', { key }));
  });
}

function resetKeys() {
  act(() => {
    window.dispatchEvent(new KeyboardEvent('blur'));
  });
}

describe('useCharacterInput', () => {
  beforeEach(() => {
    resetKeys();
  });

  afterEach(() => {
    resetKeys();
  });

  it('returns zero vector when no keys are pressed', () => {
    const { result } = renderHook(() => useCharacterInput());
    expect(result.current.vector.length()).toBe(0);
    expect(result.current.isMoving).toBe(false);
  });

  it('returns a normalized forward vector for W', () => {
    const { result } = renderHook(() => useCharacterInput());
    keyDown('w');
    expect(result.current.vector.x).toBe(0);
    expect(result.current.vector.z).toBe(-1);
    expect(result.current.vector.length()).toBe(1);
    expect(result.current.isMoving).toBe(true);
  });

  it('returns a normalized backward vector for S', () => {
    const { result } = renderHook(() => useCharacterInput());
    keyDown('s');
    expect(result.current.vector.x).toBe(0);
    expect(result.current.vector.z).toBe(1);
    expect(result.current.isMoving).toBe(true);
  });

  it('returns a normalized left vector for A', () => {
    const { result } = renderHook(() => useCharacterInput());
    keyDown('a');
    expect(result.current.vector.x).toBe(-1);
    expect(result.current.vector.z).toBe(0);
    expect(result.current.isMoving).toBe(true);
  });

  it('returns a normalized right vector for D', () => {
    const { result } = renderHook(() => useCharacterInput());
    keyDown('d');
    expect(result.current.vector.x).toBe(1);
    expect(result.current.vector.z).toBe(0);
    expect(result.current.isMoving).toBe(true);
  });

  it('supports arrow keys', () => {
    const { result } = renderHook(() => useCharacterInput());
    keyDown('ArrowUp');
    expect(result.current.vector.z).toBe(-1);
    keyUp('ArrowUp');
    keyDown('ArrowLeft');
    expect(result.current.vector.x).toBe(-1);
    keyUp('ArrowLeft');
    expect(result.current.vector.length()).toBe(0);
  });

  it('diagonal input is normalized', () => {
    const { result } = renderHook(() => useCharacterInput());
    keyDown('w');
    keyDown('d');
    expect(result.current.vector.length()).toBeCloseTo(1, 10);
    expect(result.current.vector.x).toBeCloseTo(0.7071, 4);
    expect(result.current.vector.z).toBeCloseTo(-0.7071, 4);
  });

  it('clears all keys on window blur', () => {
    const { result } = renderHook(() => useCharacterInput());
    keyDown('w');
    keyDown('a');
    expect(result.current.isMoving).toBe(true);
    resetKeys();
    expect(result.current.vector.length()).toBe(0);
    expect(result.current.isMoving).toBe(false);
  });

  it('ignores unrelated keys', () => {
    const { result } = renderHook(() => useCharacterInput());
    keyDown('Escape');
    keyDown(' ');
    expect(result.current.vector.length()).toBe(0);
    expect(result.current.isMoving).toBe(false);
  });

  it('is case-insensitive', () => {
    const { result } = renderHook(() => useCharacterInput());
    keyDown('W');
    expect(result.current.vector.z).toBe(-1);
    keyUp('W');
    expect(result.current.vector.length()).toBe(0);
  });
});

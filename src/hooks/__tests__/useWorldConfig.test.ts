import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useWorldConfig } from '../useWorldConfig';

const sampleConfig = {
  personId: 'harshita',
  personName: 'Harshita',
  palette: { primary: '#2A9D8F', secondary: '#E9C46A', accent: '#264653', terrain: ['#1a2f2b'] },
  terrainSeed: 'harshita-19871015',
  beacons: [],
  regeneration: { endpoint: '/api/regenerate/harshita', allowed: true },
};

describe('useWorldConfig', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(sampleConfig),
    } as Response));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('loads config for a person', async () => {
    const { result } = renderHook(() => useWorldConfig('harshita'));
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.config?.personId).toBe('harshita');
    expect(result.current.error).toBeNull();
  });
});

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Onboarding from './Onboarding';
import { useGameStore } from '../core/store/gameStore';
import { useAudioStore } from '../core/store/audioStore';
import { useVisitedStore } from '../core/store/visitedStore';

function installLocalStorage() {
  const data = new Map<string, string>();
  const storage: Storage = {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => Array.from(data.keys())[index] ?? null,
    removeItem: (key) => data.delete(key),
    setItem: (key, value) => data.set(key, value),
  };

  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: storage,
  });
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: storage,
  });
}

function renderOnboarding() {
  return render(
    <MemoryRouter initialEntries={['/p/harshita']}>
      <Routes>
        <Route path="/p/:personId" element={<Onboarding />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('Onboarding', () => {
  beforeEach(() => {
    vi.useRealTimers();
    installLocalStorage();
    localStorage.clear();
    localStorage.setItem('noesis_onboarded', 'true');
    localStorage.setItem('noesis_last_visit_harshita', String(Date.now() - 60_000));

    useGameStore.setState({
      onboardingPhase: 'completion',
      modalOpen: false,
      reducedMotionPref: null,
    });
    useAudioStore.setState({
      muted: false,
      masterVolume: 0.7,
    });
    useVisitedStore.setState({
      visited: { harshita: [] },
    });
  });

  it('keeps the returning welcome chip below the compass and out of session controls', async () => {
    renderOnboarding();

    const chip = await screen.findByRole('status');

    expect(chip).toHaveClass('top-40');
    expect(chip).toHaveClass('left-1/2');
    expect(chip).toHaveClass('-translate-x-1/2');
    expect(chip).not.toHaveClass('right-6');
    expect(chip).not.toHaveClass('top-20');
  });
});

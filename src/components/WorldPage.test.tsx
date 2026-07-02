import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Beacon, WorldConfig } from '../types/world';
import WorldPage from './WorldPage';
import { useWorldConfig } from '../hooks/useWorldConfig';

vi.mock('../hooks/useWorldConfig', () => {
  class AuthError extends Error {
    constructor(
      message: string,
      public readonly status: 401 | 403,
    ) {
      super(message);
      this.name = 'AuthError';
    }
  }

  return {
    AuthError,
    useWorldConfig: vi.fn(),
  };
});

vi.mock('../hooks/useBeaconProximity', () => ({
  useBeaconProximity: () => ({
    states: {},
    activeBeaconId: null,
    distances: {},
  }),
}));

vi.mock('../hooks/useBeaconKeyboard', () => ({
  useBeaconKeyboard: vi.fn(),
}));

vi.mock('../hooks/useReducedMotion', () => ({
  useReducedMotion: () => true,
}));

vi.mock('../app/App', () => ({
  default: ({
    config,
    onBeaconClick,
  }: {
    config?: WorldConfig;
    onBeaconClick?: (beaconId: string) => void;
  }) => (
    <div>
      {config?.beacons.map((beacon) => (
        <button
          key={beacon.id}
          type="button"
          onClick={() => onBeaconClick?.(beacon.id)}
        >
          click {beacon.label}
        </button>
      ))}
    </div>
  ),
}));

vi.mock('./AssetViewer', () => ({
  default: ({ beacon }: { beacon: Beacon }) => (
    <div role="dialog" aria-label={beacon.label}>
      viewer: {beacon.label}
    </div>
  ),
}));

vi.mock('./DiscoveryPanel', () => ({
  default: () => null,
}));

vi.mock('./BeaconAnnouncer', () => ({
  default: () => null,
}));

vi.mock('./HUD', () => ({
  default: () => null,
}));

vi.mock('./Onboarding', () => ({
  default: () => null,
}));

vi.mock('./AmbientAudio', () => ({
  default: () => null,
}));

const worldConfig: WorldConfig = {
  personId: 'harshita',
  personName: 'Harshita',
  beacons: [
    {
      id: 'beacon-0',
      label: 'Deep Dive Audio',
      summary: 'Comprehensive audio exploration',
      type: 'audio',
      position: { x: 0, z: 0 },
      assetUrl: '/api/assets/harshita/audio/deep-dive-long.mp3',
    },
    {
      id: 'beacon-1',
      label: 'Video Brief',
      summary: 'Visual introduction',
      type: 'video',
      position: { x: 4, z: 0 },
      assetUrl: '/api/assets/harshita/video/video-brief.mp4',
    },
    {
      id: 'beacon-2',
      label: 'Mind Map',
      summary: 'Interactive knowledge map',
      type: 'study',
      position: { x: 8, z: 0 },
      assetUrl: "/api/assets/harshita/mind-map/Harshita's%20Personal%20Companion%20Dossier.json",
    },
    {
      id: 'beacon-3',
      label: 'Briefing Report',
      summary: 'Executive summary',
      type: 'reading',
      position: { x: 12, z: 0 },
      assetUrl: '/api/assets/harshita/reports/briefing.md',
    },
    {
      id: 'beacon-4',
      label: 'Study Guide',
      summary: 'Detailed learning material',
      type: 'study',
      position: { x: 16, z: 0 },
      assetUrl: '/api/assets/harshita/reports/study-guide.md',
    },
    {
      id: 'beacon-5',
      label: 'Quiz',
      summary: 'Knowledge check',
      type: 'study',
      position: { x: 20, z: 0 },
      assetUrl: '/api/assets/harshita/quiz/quiz.md',
    },
    {
      id: 'beacon-6',
      label: 'Flashcards',
      summary: 'Quick review cards',
      type: 'study',
      position: { x: 24, z: 0 },
      assetUrl: '/api/assets/harshita/flashcards/flashcards.md',
    },
    {
      id: 'beacon-7',
      label: 'Detailed Slides',
      summary: 'Full presentation',
      type: 'slides',
      position: { x: 28, z: 0 },
      assetUrl: '/api/assets/harshita/slide-decks/detailed.pdf',
    },
    {
      id: 'beacon-8',
      label: 'Preview Slides',
      summary: 'Quick overview presentation',
      type: 'slides',
      position: { x: 32, z: 0 },
      assetUrl: '/api/assets/harshita/slide-decks/preview.pdf',
    },
    {
      id: 'beacon-9',
      label: 'Vimshottari Timeline',
      summary: 'Temporal analysis',
      type: 'slides',
      position: { x: 36, z: 0 },
      assetUrl: '/api/assets/harshita/slide-decks/vimshottari-timeline.pdf',
    },
  ],
};

function renderWorldPage() {
  return render(
    <MemoryRouter initialEntries={['/p/harshita']}>
      <Routes>
        <Route path="/p/:personId" element={<WorldPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('WorldPage beacon triggers', () => {
  beforeEach(() => {
    vi.mocked(useWorldConfig).mockReturnValue({
      config: worldConfig,
      loading: false,
      error: null,
    });
  });

  it.each(worldConfig.beacons.map((beacon) => [beacon.label, beacon] as const))(
    'opens the matching asset viewer when the 3D world reports %s clicks',
    (_label, beacon) => {
      renderWorldPage();

      fireEvent.click(screen.getByRole('button', { name: `click ${beacon.label}` }));

      expect(screen.getByRole('dialog', { name: beacon.label })).toHaveTextContent(
        `viewer: ${beacon.label}`,
      );
    },
  );
});

describe('WorldPage field status screens', () => {
  it('renders loading through the current field status surface', () => {
    vi.mocked(useWorldConfig).mockReturnValue({
      config: null,
      loading: true,
      error: null,
    });

    const { container } = renderWorldPage();

    const status = screen.getByRole('status', { name: /entering field/i });
    expect(status).toHaveTextContent('ENTERING FIELD');
    expect(status).toHaveClass('bg-noesis-void');
    expect(status).not.toHaveClass('home-container');
    expect(container.querySelector('.home-container')).not.toBeInTheDocument();
  });

  it('renders field errors through the current field status surface', () => {
    vi.mocked(useWorldConfig).mockReturnValue({
      config: null,
      loading: false,
      error: new Error('World config unavailable'),
    });

    const { container } = renderWorldPage();

    const alert = screen.getByRole('alert', { name: /field unavailable/i });
    expect(alert).toHaveTextContent('FIELD UNAVAILABLE');
    expect(alert).toHaveTextContent('World config unavailable');
    expect(alert).toHaveClass('bg-noesis-void');
    expect(container.querySelector('.home-container')).not.toBeInTheDocument();
  });
});

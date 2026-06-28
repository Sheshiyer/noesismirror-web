import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import BeaconAnnouncer from '../BeaconAnnouncer';
import type { Beacon } from '../../types/world';

const beaconOne: Beacon = {
  id: 'b1',
  label: 'Beacon One',
  type: 'reading',
  assetUrl: '/one.md',
  position: { x: 0, z: 0 },
  flower: 'lotus',
  summary: 'First beacon.',
};

const beaconTwo: Beacon = {
  id: 'b2',
  label: 'Beacon Two',
  type: 'audio',
  assetUrl: '/two.mp3',
  position: { x: 1, z: 1 },
  flower: 'spiral-reed',
  summary: 'Second beacon.',
};

describe('BeaconAnnouncer', () => {
  it('renders a polite ARIA live region', () => {
    render(<BeaconAnnouncer activeBeacon={null} />);
    const region = screen.getByRole('status');
    expect(region).toHaveAttribute('aria-live', 'polite');
    expect(region).toHaveAttribute('aria-atomic', 'true');
  });

  it('announces the active beacon label when it changes from null', () => {
    const { rerender } = render(<BeaconAnnouncer activeBeacon={null} />);
    rerender(<BeaconAnnouncer activeBeacon={beaconOne} />);
    expect(screen.getByRole('status')).toHaveTextContent('Beacon One');
  });

  it('does not re-announce when the same beacon remains active', () => {
    const { rerender } = render(<BeaconAnnouncer activeBeacon={beaconOne} />);
    rerender(<BeaconAnnouncer activeBeacon={beaconOne} />);
    expect(screen.getByRole('status')).toHaveTextContent('Beacon One');
  });

  it('announces the new label when the active beacon changes', () => {
    const { rerender } = render(<BeaconAnnouncer activeBeacon={beaconOne} />);
    rerender(<BeaconAnnouncer activeBeacon={beaconTwo} />);
    expect(screen.getByRole('status')).toHaveTextContent('Beacon Two');
  });

  it('clears the announcement when the active beacon becomes null', () => {
    const { rerender } = render(<BeaconAnnouncer activeBeacon={beaconOne} />);
    rerender(<BeaconAnnouncer activeBeacon={null} />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });
});

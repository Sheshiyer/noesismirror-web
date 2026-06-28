import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import AssetViewer from '../AssetViewer';
import type { Beacon } from '../../types/world';

const beacon: Beacon = {
  id: 'synthesis',
  label: 'Synthesis',
  type: 'study',
  assetUrl: '/synthesis.md',
  position: { x: 0, z: 0 },
  flower: 'composite-bloom',
  summary: 'Weekly practices.',
};

describe('AssetViewer', () => {
  it('focuses the close button when open', () => {
    render(<AssetViewer beacon={beacon} onClose={() => {}} reducedMotion={false} />);
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
  });

  it('calls onClose when Escape is pressed', () => {
    const onClose = vi.fn();
    render(<AssetViewer beacon={beacon} onClose={onClose} reducedMotion={false} />);
    fireEvent.keyDown(screen.getByRole('button', { name: 'Close' }), { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('keeps Tab focus inside the modal', () => {
    render(<AssetViewer beacon={beacon} onClose={() => {}} reducedMotion={false} />);
    const closeButton = screen.getByRole('button', { name: 'Close' });
    expect(closeButton).toHaveFocus();
    fireEvent.keyDown(closeButton, { key: 'Tab' });
    expect(closeButton).toHaveFocus();
  });

  it('keeps Shift+Tab focus inside the modal', () => {
    render(<AssetViewer beacon={beacon} onClose={() => {}} reducedMotion={false} />);
    const closeButton = screen.getByRole('button', { name: 'Close' });
    fireEvent.keyDown(closeButton, { key: 'Tab', shiftKey: true });
    expect(closeButton).toHaveFocus();
  });

  it('disables transition classes when reducedMotion is true', () => {
    const { rerender, container } = render(
      <AssetViewer beacon={beacon} onClose={() => {}} reducedMotion={false} />,
    );
    const panel = container.querySelector('[role="dialog"]');
    expect(panel).toHaveClass('transition-all');

    rerender(<AssetViewer beacon={beacon} onClose={() => {}} reducedMotion={true} />);
    expect(panel).not.toHaveClass('transition-all');
  });

  it('renders the renderer for the beacon type', () => {
    render(<AssetViewer beacon={beacon} onClose={() => {}} reducedMotion={false} />);
    expect(screen.getByText(/Study guide content will load from/)).toBeInTheDocument();
  });
});

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import DiscoveryPanel from '../DiscoveryPanel';
import type { Beacon, BeaconState } from '../../types/world';

const beacon: Beacon = {
  id: 'synthesis',
  label: 'Synthesis',
  type: 'study',
  assetUrl: '/synthesis.md',
  position: { x: 0, z: 0 },
  flower: 'composite-bloom',
  summary: 'Weekly synthesis practices and reflections.',
};

function renderPanel(state: BeaconState, reducedMotion = false) {
  const onOpen = vi.fn();
  return {
    onOpen,
    ...render(
      <DiscoveryPanel
        beacon={beacon}
        state={state}
        onOpen={onOpen}
        reducedMotion={reducedMotion}
      />,
    ),
  };
}

describe('DiscoveryPanel', () => {
  it('renders label, summary, type hint, and Open button when active', () => {
    renderPanel('active');

    expect(screen.getByRole('dialog')).toHaveAttribute(
      'aria-label',
      'Synthesis discovery panel',
    );
    expect(screen.getByText('Synthesis')).toBeInTheDocument();
    expect(screen.getByText('Weekly synthesis practices and reflections.')).toBeInTheDocument();
    expect(screen.getByText('study')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /open/i })).toBeInTheDocument();
  });

  it('renders when approachable', () => {
    renderPanel('approachable');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('is hidden when dormant', () => {
    const { container } = renderPanel('dormant');
    expect(container.firstChild).toBeNull();
  });

  it('calls onOpen when the Open button is clicked', () => {
    const { onOpen } = renderPanel('active');
    fireEvent.click(screen.getByRole('button', { name: /open/i }));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('has a focusable native Open button for keyboard activation', () => {
    renderPanel('active');
    const button = screen.getByRole('button', { name: /open/i });
    button.focus();
    expect(button).toHaveFocus();
    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveAttribute('type', 'button');
  });

  it('omits motion transition classes when reducedMotion is true', () => {
    const { container } = renderPanel('active', true);
    const panel = container.firstChild as HTMLElement;
    expect(panel.className).not.toContain('transition-transform');
    expect(panel.className).not.toContain('transition-opacity');
    expect(panel.className).not.toMatch(/\bduration-/);
  });

  it('includes motion transition classes when reducedMotion is false', () => {
    const { container } = renderPanel('active', false);
    const panel = container.firstChild as HTMLElement;
    expect(panel.className).toContain('transition-opacity');
    expect(panel.className).toContain('transition-transform');
    expect(panel.className).toMatch(/\bduration-/);
  });
});

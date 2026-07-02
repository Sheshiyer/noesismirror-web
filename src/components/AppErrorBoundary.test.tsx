import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AppErrorBoundary } from './AppErrorBoundary';

vi.mock('../observability/clientDiagnostics', () => ({
  recordClientDiagnostic: vi.fn(),
}));

function BrokenChild() {
  throw new Error('Render failure');
  return null;
}

describe('AppErrorBoundary', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders runtime faults through the current field status surface', () => {
    const { container } = render(
      <AppErrorBoundary>
        <BrokenChild />
      </AppErrorBoundary>,
    );

    const alert = screen.getByRole('alert', { name: /field interrupted/i });
    expect(alert).toHaveTextContent('FIELD INTERRUPTED');
    expect(alert).toHaveClass('bg-noesis-void');
    expect(container.querySelector('.home-container')).not.toBeInTheDocument();
  });
});

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import type { Node } from '@xyflow/react';
import { StudyViewer } from './renderers';
import type { Beacon } from '../../types/world';

vi.mock('@xyflow/react', () => ({
  Background: () => null,
  Controls: () => null,
  Handle: () => null,
  MiniMap: () => null,
  Position: { Left: 'left', Right: 'right' },
  ReactFlow: ({ nodes, children }: { nodes: Node[]; children: ReactNode }) => (
    <div data-testid="mind-map-flow">
      {nodes.map((node) => (
        <span key={node.id}>{String(node.data.label)}</span>
      ))}
      {children}
    </div>
  ),
}));

const mindMapBeacon: Beacon = {
  id: 'mind-map',
  label: 'Mind Map',
  summary: 'Interactive mind map',
  type: 'study',
  position: { x: 0, z: 0 },
  assetUrl: '/assets/mind-map.json',
};

describe('StudyViewer', () => {
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', class {
      observe = vi.fn();
      disconnect = vi.fn();
    });
  });

  it('renders JSON study assets as an interactive mind map', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          name: "Harshita's Personal Companion Dossier",
          children: [
            {
              name: 'Core Themes',
              children: [{ name: 'Completion and Transformation' }],
            },
          ],
        }),
      }),
    );

    render(<StudyViewer beacon={mindMapBeacon} />);
    await vi.dynamicImportSettled();

    expect(await screen.findByText('Interactive mind map')).toBeInTheDocument();
    expect(screen.getByTestId('mind-map-flow')).toHaveTextContent(
      "Harshita's Personal Companion Dossier",
    );
    expect(screen.getByText('3 nodes · drag / zoom / click')).toBeInTheDocument();
    expect(screen.queryByText(/Interactive view coming soon/i)).not.toBeInTheDocument();

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('/assets/mind-map.json');
    });
  });
});

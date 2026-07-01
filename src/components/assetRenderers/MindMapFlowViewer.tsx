import type { CSSProperties, FC } from 'react';
import { useMemo } from 'react';
import type { Edge, Node, NodeProps } from '@xyflow/react';
import {
  Background,
  Controls,
  Handle,
  MiniMap,
  Position,
  ReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { FieldSurface } from '../hud/FieldHudChrome';

interface MindMapTreeNode {
  name: string;
  attributes?: Record<string, string | number | boolean>;
  children?: MindMapTreeNode[];
}

interface MindMapFlowData extends Record<string, unknown> {
  label: string;
  childCount: number;
  depth: number;
  attributes?: Record<string, string | number | boolean>;
}

type MindMapFlowNode = Node<MindMapFlowData, 'mindMapNode'>;
type MindMapFlow = {
  nodes: MindMapFlowNode[];
  edges: Edge[];
};

const MIND_MAP_NODE_X = 300;
const MIND_MAP_NODE_Y = 92;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function scalarAttribute(value: unknown): string | number | boolean | null {
  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    return value;
  }
  return null;
}

function normalizeMindMapNode(
  value: unknown,
  fallbackName = 'Mind Map',
): MindMapTreeNode | null {
  if (!isRecord(value)) return null;

  const nameValue = value.name ?? value.label ?? value.title;
  const name =
    typeof nameValue === 'string' && nameValue.trim()
      ? nameValue.trim()
      : fallbackName;

  const attributes = Object.entries(value).reduce<Record<string, string | number | boolean>>(
    (acc, [key, attrValue]) => {
      if (key === 'name' || key === 'label' || key === 'title' || key === 'children') {
        return acc;
      }
      const scalar = scalarAttribute(attrValue);
      if (scalar !== null) acc[key] = scalar;
      return acc;
    },
    {},
  );

  const childValues = Array.isArray(value.children) ? value.children : [];
  const children = childValues
    .map((child, index) => normalizeMindMapNode(child, `Node ${index + 1}`))
    .filter((child): child is MindMapTreeNode => child !== null);

  return {
    name,
    ...(Object.keys(attributes).length > 0 ? { attributes } : {}),
    ...(children.length > 0 ? { children } : {}),
  };
}

function countMindMapNodes(node: MindMapTreeNode): number {
  return 1 + (node.children ?? []).reduce((sum, child) => sum + countMindMapNodes(child), 0);
}

function buildMindMapFlow(root: MindMapTreeNode): MindMapFlow {
  const nodes: MindMapFlowNode[] = [];
  const edges: Edge[] = [];
  let leafIndex = 0;

  const walk = (
    node: MindMapTreeNode,
    id: string,
    depth: number,
    parentId?: string,
  ): number => {
    const children = node.children ?? [];
    const childYs = children.map((child, index) =>
      walk(child, `${id}-${index}`, depth + 1, id),
    );
    const y =
      childYs.length > 0
        ? childYs.reduce((sum, childY) => sum + childY, 0) / childYs.length
        : leafIndex++ * MIND_MAP_NODE_Y;

    nodes.push({
      id,
      type: 'mindMapNode',
      position: { x: depth * MIND_MAP_NODE_X, y },
      data: {
        label: node.name,
        childCount: children.length,
        depth,
        ...(node.attributes ? { attributes: node.attributes } : {}),
      },
      draggable: false,
    });

    if (parentId) {
      edges.push({
        id: `${parentId}-${id}`,
        source: parentId,
        target: id,
        type: 'smoothstep',
        style: { stroke: 'rgba(197, 160, 23, 0.48)', strokeWidth: 1.4 },
      });
    }

    return y;
  };

  walk(root, 'root', 0);
  return { nodes, edges };
}

const HANDLE_STYLE: CSSProperties = {
  width: 6,
  height: 6,
  border: 'none',
  background: 'rgba(197, 160, 23, 0.75)',
};

const MindMapFlowNodeComponent: FC<NodeProps<MindMapFlowNode>> = ({ data }) => {
  const isRoot = data.depth === 0;
  return (
    <div
      className={`w-56 border bg-noesis-void/90 px-4 py-3 shadow-[0_0_24px_rgba(7,11,29,0.55)] ${
        isRoot ? 'border-noesis-gold text-noesis-gold' : 'border-noesis-gold/35 text-noesis-parchment'
      }`}
    >
      <Handle type="target" position={Position.Left} style={HANDLE_STYLE} />
      <div className="font-mono text-[11px] uppercase leading-snug tracking-[0.16em]">
        {data.label}
      </div>
      {data.childCount > 0 && (
        <div className="mt-2 font-mono text-[8px] uppercase tracking-[0.24em] text-noesis-emerald">
          {data.childCount} branch{data.childCount === 1 ? '' : 'es'}
        </div>
      )}
      <Handle type="source" position={Position.Right} style={HANDLE_STYLE} />
    </div>
  );
};

const mindMapNodeTypes = {
  mindMapNode: MindMapFlowNodeComponent,
};

const MindMapFlowViewer: FC<{ data: unknown; title: string }> = ({ data, title }) => {
  const treeData = useMemo(() => normalizeMindMapNode(data, title), [data, title]);
  const flow = useMemo(() => (treeData ? buildMindMapFlow(treeData) : null), [treeData]);
  const nodeCount = treeData ? countMindMapNodes(treeData) : 0;

  if (!treeData) {
    return (
      <FieldSurface className="p-6">
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.24em] text-noesis-terracotta">
          Mind map data is not in a supported tree shape
        </p>
        <pre className="max-h-[52vh] overflow-auto border border-noesis-gold/20 bg-noesis-void p-4 font-mono text-xs text-noesis-parchment/80">
          {JSON.stringify(data, null, 2)}
        </pre>
      </FieldSurface>
    );
  }

  return (
    <FieldSurface className="p-6">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-noesis-parchment/50">
            Interactive mind map
          </p>
          <h3 className="mt-1 font-display text-xl tracking-[0.16em] text-noesis-gold">
            {treeData.name}
          </h3>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-noesis-parchment/45">
          {nodeCount} nodes · drag / zoom / click
        </span>
      </div>

      <div
        role="application"
        aria-label={`Interactive mind map for ${treeData.name}`}
        className="h-[min(52vh,560px)] min-h-[360px] overflow-hidden border border-noesis-gold/25 bg-noesis-void/80"
      >
        {flow && (
          <ReactFlow
            nodes={flow.nodes}
            edges={flow.edges}
            nodeTypes={mindMapNodeTypes}
            fitView
            fitViewOptions={{ padding: 0.24 }}
            nodesDraggable={false}
            nodesConnectable={false}
            elementsSelectable={false}
            minZoom={0.2}
            maxZoom={1.6}
            panOnScroll
            zoomOnScroll
            zoomOnPinch
            proOptions={{ hideAttribution: true }}
            className="font-sans"
          >
            <Background color="rgba(197, 160, 23, 0.18)" gap={28} size={0.8} />
            <MiniMap
              pannable
              zoomable
              nodeColor={(node) =>
                node.data.depth === 0 ? 'var(--noesis-gold)' : 'var(--noesis-emerald)'
              }
              maskColor="rgba(7, 11, 29, 0.68)"
              className="!border !border-noesis-gold/25 !bg-noesis-void/90"
            />
            <Controls
              showInteractive={false}
              className="!border !border-noesis-gold/25 !bg-noesis-void/90 [&_button]:!border-noesis-gold/20 [&_button]:!bg-noesis-void [&_button]:!text-noesis-gold"
            />
          </ReactFlow>
        )}
      </div>

      <details className="mt-4 border border-noesis-gold/20 bg-noesis-void/45 p-4">
        <summary className="cursor-pointer font-mono text-xs uppercase tracking-[0.22em] text-noesis-gold">
          Raw JSON
        </summary>
        <pre className="mt-3 max-h-64 overflow-auto font-mono text-xs text-noesis-parchment/75">
          {JSON.stringify(data, null, 2)}
        </pre>
      </details>
    </FieldSurface>
  );
};

export default MindMapFlowViewer;

export type MeshyBeaconPreviewSlug =
  | 'witness-axis-spire'
  | 'bhuvar-breath-gate'
  | 'patala-memory-obelisk';

export type MeshyBeaconPreviewAsset = {
  slug: MeshyBeaconPreviewSlug;
  label: string;
  path: string;
};

export type MeshyBeaconPreviewTarget = {
  beaconId: string;
  order?: number;
  label?: string;
  type?: string;
  assetUrl?: string;
};

export const MESHY_BEACON_PREVIEW_DAY = '20260705';

export const MESHY_BEACON_PREVIEW_ASSIGNMENTS = [
  {
    order: 1,
    slug: 'witness-axis-spire',
    label: 'Witness Axis Spire',
  },
  {
    order: 2,
    slug: 'bhuvar-breath-gate',
    label: 'Bhuvar Breath Gate',
  },
  {
    beaconLabel: 'Study Guide',
    beaconType: 'study',
    assetPathIncludes: '/reports/study-guide.md',
    slug: 'patala-memory-obelisk',
    label: 'Patala Memory Obelisk',
  },
] as const;

function currentSearch(): string {
  if (typeof window === 'undefined') return '';
  return window.location.search;
}

export function isMeshyBeaconPreviewEnabled(search = currentSearch()): boolean {
  return new URLSearchParams(search).get('beaconPreview') === 'meshy';
}

function normalizeTarget(beaconIdOrTarget: string | MeshyBeaconPreviewTarget, order?: number) {
  if (typeof beaconIdOrTarget === 'string') {
    return { beaconId: beaconIdOrTarget, order };
  }
  return beaconIdOrTarget;
}

function matchesAssignment(
  assignment: (typeof MESHY_BEACON_PREVIEW_ASSIGNMENTS)[number],
  target: MeshyBeaconPreviewTarget,
): boolean {
  if ('beaconLabel' in assignment) {
    return (
      target.label === assignment.beaconLabel &&
      target.type === assignment.beaconType &&
      (target.assetUrl?.includes(assignment.assetPathIncludes) ?? false)
    );
  }

  return Number.isFinite(target.order) && assignment.order === target.order;
}

export function resolveMeshyBeaconPreviewAsset(
  beaconIdOrTarget: string | MeshyBeaconPreviewTarget,
  order?: number,
  search = currentSearch(),
): MeshyBeaconPreviewAsset | null {
  if (!isMeshyBeaconPreviewEnabled(search)) return null;
  const target = normalizeTarget(beaconIdOrTarget, order);

  const assignment = MESHY_BEACON_PREVIEW_ASSIGNMENTS.find((entry) =>
    matchesAssignment(entry, target),
  );
  if (!assignment) return null;

  return {
    slug: assignment.slug,
    label: assignment.label,
    path: `/models/beacon-previews/${MESHY_BEACON_PREVIEW_DAY}/${assignment.slug}/model.glb`,
  };
}

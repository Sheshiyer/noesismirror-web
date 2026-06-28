import { useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useWorldConfig } from '../hooks/useWorldConfig';
import { useBeaconProximity } from '../hooks/useBeaconProximity';
import { useBeaconKeyboard } from '../hooks/useBeaconKeyboard';
import { useReducedMotion } from '../hooks/useReducedMotion';
import WorldScene from '../world/WorldScene';
import DiscoveryPanel from '../components/DiscoveryPanel';
import AssetViewer from '../components/AssetViewer';
import BeaconAnnouncer from '../components/BeaconAnnouncer';

export default function WorldPage() {
  const { personId } = useParams();
  const { config, loading, error } = useWorldConfig(personId);
  const { states, activeBeaconId } = useBeaconProximity({
    beacons: config?.beacons ?? [],
    position: { x: 0, z: 0 },
  });
  const reducedMotion = useReducedMotion();
  const [selectedBeaconId, setSelectedBeaconId] = useState<string | null>(null);
  const [viewerOpen, setViewerOpen] = useState(false);

  const displayBeaconId = selectedBeaconId ?? activeBeaconId;
  const displayBeacon = useMemo(
    () => config?.beacons.find((beacon) => beacon.id === displayBeaconId) ?? null,
    [config, displayBeaconId],
  );

  useBeaconKeyboard({
    beacons: config?.beacons ?? [],
    activeBeaconId: displayBeaconId,
    onSelect: setSelectedBeaconId,
    onOpen: (id) => {
      setSelectedBeaconId(id);
      setViewerOpen(true);
    },
    viewerOpen,
    onCloseViewer: () => setViewerOpen(false),
  });

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-lg">Loading world…</p>
      </div>
    );
  }

  if (error || !config) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-lg text-red-400">Failed to load world for {personId}.</p>
      </div>
    );
  }

  const stateBadge = {
    dormant: 'bg-neutral-700',
    approachable: 'bg-yellow-600',
    active: 'bg-emerald-600',
  };

  return (
    <div className="relative h-full w-full">
      <WorldScene config={config} beaconStates={states} activeBeaconId={activeBeaconId} />
      <BeaconAnnouncer activeBeacon={displayBeacon} />
      {displayBeacon && (
        <DiscoveryPanel
          beacon={displayBeacon}
          state={states[displayBeacon.id] ?? 'dormant'}
          onOpen={() => setViewerOpen(true)}
          reducedMotion={reducedMotion}
        />
      )}
      {viewerOpen && displayBeacon && (
        <AssetViewer
          beacon={displayBeacon}
          onClose={() => setViewerOpen(false)}
          reducedMotion={reducedMotion}
        />
      )}
      <div className="pointer-events-none absolute left-4 top-4 z-10 max-w-xs rounded-lg border border-white/10 bg-black/40 p-4 backdrop-blur-sm">
        <h1 className="mb-2 text-xl font-light tracking-wide">{config.personName}'s World</h1>
        <div className="space-y-2">
          {config.beacons.map((beacon) => (
            <div
              key={beacon.id}
              className="rounded border border-white/10 bg-white/5 p-2"
            >
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{beacon.label}</span>
                <span className={`rounded px-1.5 py-0 text-[10px] uppercase ${stateBadge[states[beacon.id] ?? 'dormant']}`}>
                  {states[beacon.id] ?? 'dormant'}
                </span>
              </div>
              <p className="text-xs text-neutral-400">{beacon.summary}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

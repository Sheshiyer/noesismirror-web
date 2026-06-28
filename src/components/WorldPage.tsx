import { useParams } from 'react-router-dom';
import { useWorldConfig } from '../hooks/useWorldConfig';
import { useBeaconProximity } from '../hooks/useBeaconProximity';

export default function WorldPage() {
  const { personId } = useParams();
  const { config, loading, error } = useWorldConfig(personId);
  const { states } = useBeaconProximity({
    beacons: config?.beacons ?? [],
    position: { x: 0, z: 0 },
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
    <div className="flex h-full flex-col items-center justify-center gap-6 p-8">
      <h1 className="text-3xl font-light tracking-wide">{config.personName}'s World</h1>
      <div className="grid gap-4">
        {config.beacons.map((beacon) => (
          <div
            key={beacon.id}
            className="rounded-lg border border-white/10 bg-white/5 p-4"
          >
            <div className="flex items-center gap-2">
              <h2 className="font-medium">{beacon.label}</h2>
              <span className={`rounded px-2 py-0.5 text-xs ${stateBadge[states[beacon.id] ?? 'dormant']}`}>
                {states[beacon.id] ?? 'dormant'}
              </span>
            </div>
            <p className="text-sm text-neutral-400">{beacon.summary}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

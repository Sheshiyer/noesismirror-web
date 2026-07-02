import { useState, useMemo, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useWorldConfig, AuthError } from '../hooks/useWorldConfig';
import { useBeaconProximity } from '../hooks/useBeaconProximity';
import { useBeaconKeyboard } from '../hooks/useBeaconKeyboard';
import { useReducedMotion } from '../hooks/useReducedMotion';
import App from '../app/App';
import DiscoveryPanel from './DiscoveryPanel';
import AssetViewer from './AssetViewer';
import BeaconAnnouncer from './BeaconAnnouncer';
import HUD from './HUD';
import Onboarding from './Onboarding';
import AmbientAudio from './AmbientAudio';
import FieldStatusScreen from './FieldStatusScreen';

export default function WorldPage() {
  const { personId } = useParams<{ personId: string }>();
  const navigate = useNavigate();
  const { config, loading, error } = useWorldConfig(personId);
  const reducedMotion = useReducedMotion();
  const [selectedBeaconId, setSelectedBeaconId] = useState<string | null>(null);
  const [dismissedBeaconId, setDismissedBeaconId] = useState<string | null>(null);
  const [viewerOpen, setViewerOpen] = useState(false);

  // Re-auth on AuthError: clear stale token (401) and bounce to / with flash state.
  useEffect(() => {
    if (!(error instanceof AuthError)) return;
    if (error.status === 401) {
      localStorage.removeItem('noesis_token');
      navigate('/', { replace: true, state: { reason: 'session_expired' } });
    } else if (error.status === 403) {
      navigate('/', { replace: true, state: { reason: 'no_access', personId } });
    }
  }, [error, navigate, personId]);

  const { states, activeBeaconId, distances } = useBeaconProximity(config?.beacons ?? []);

  useEffect(() => {
    setDismissedBeaconId((dismissedId) =>
      dismissedId && dismissedId !== activeBeaconId ? null : dismissedId,
    );
  }, [activeBeaconId]);

  const displayBeaconId = selectedBeaconId ?? (
    activeBeaconId === dismissedBeaconId ? null : activeBeaconId
  );
  const displayBeacon = useMemo(
    () => config?.beacons.find((beacon) => beacon.id === displayBeaconId) ?? null,
    [config, displayBeaconId]
  );

  const selectBeacon = useCallback((beaconId: string) => {
    setDismissedBeaconId(null);
    setSelectedBeaconId(beaconId);
  }, []);

  const openBeaconViewer = useCallback((beaconId: string) => {
    setDismissedBeaconId(null);
    setSelectedBeaconId(beaconId);
    setViewerOpen(true);
  }, []);

  const dismissDiscoveryPanel = useCallback((beaconId: string) => {
    setDismissedBeaconId(beaconId);
    setSelectedBeaconId(null);
  }, []);

  useBeaconKeyboard({
    beacons: config?.beacons ?? [],
    activeBeaconId: displayBeaconId,
    onSelect: selectBeacon,
    onOpen: openBeaconViewer,
    viewerOpen,
    onCloseViewer: () => setViewerOpen(false),
  });

  if (loading) {
    return (
      <FieldStatusScreen
        title="ENTERING FIELD"
        message="Resolving witness terrain"
      />
    );
  }

  if (error || !config) {
    return (
      <FieldStatusScreen
        title="FIELD UNAVAILABLE"
        message={error?.message ?? 'Unknown error'}
        tone="error"
      />
    );
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden">
      <App config={config} onBeaconClick={openBeaconViewer} />
      <BeaconAnnouncer activeBeacon={displayBeacon} />
      {displayBeacon && (
        <DiscoveryPanel
          beacon={displayBeacon}
          state={states[displayBeacon.id] ?? 'dormant'}
          distance={distances[displayBeacon.id] ?? Infinity}
          reducedMotion={reducedMotion}
          personId={personId!}
          onOpen={() => openBeaconViewer(displayBeacon.id)}
          onDismiss={() => dismissDiscoveryPanel(displayBeacon.id)}
        />
      )}
      {viewerOpen && displayBeacon && (
        <AssetViewer
          beacon={displayBeacon}
          onClose={() => setViewerOpen(false)}
          reducedMotion={reducedMotion}
        />
      )}
      <HUD
        personId={personId!}
        personName={config.personName}
        beacons={config.beacons}
      />
      <Onboarding />
      <AmbientAudio />
    </div>
  );
}

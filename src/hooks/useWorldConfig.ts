import { useEffect, useState } from 'react';
import type { WorldConfig } from '../types/world';

export interface UseWorldConfigResult {
  config: WorldConfig | null;
  loading: boolean;
  error: Error | null;
}

export function useWorldConfig(personId: string | undefined): UseWorldConfigResult {
  const [config, setConfig] = useState<WorldConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!personId) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    fetch(`/packs/${personId}/world-config.json`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to load world config: ${res.status}`);
        }
        return res.json();
      })
      .then((data: WorldConfig) => {
        if (!cancelled) {
          setConfig(data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err : new Error(String(err)));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [personId]);

  return { config, loading, error };
}

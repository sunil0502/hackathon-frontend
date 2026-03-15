import { useState, useEffect, useCallback } from 'react';
import { fetchHackathons, fetchStats } from '../api/api';

export function useHackathons() {
  const [hackathons, setHackathons] = useState([]);
  const [stats,      setStats]      = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [data, statsData] = await Promise.all([
        fetchHackathons(),
        fetchStats(),
      ]);
      setHackathons(data);
      setStats(statsData);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    // Auto-refresh every 5 minutes
    const interval = setInterval(load, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [load]);

  return { hackathons, stats, loading, error, refetch: load };
}
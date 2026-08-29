import { useCallback, useEffect, useRef, useState } from 'react';

import { fetchStats, recordResult } from '../api/statsApi';
import { RESULT } from '../game/rules';

const ZERO = { humanWins: 0, robotWins: 0, draws: 0 };

const FIELD_BY_RESULT = {
  [RESULT.HUMAN]: 'humanWins',
  [RESULT.ROBOT]: 'robotWins',
  [RESULT.DRAW]: 'draws',
};

/**
 * The global scoreboard.
 *
 * The game must stay playable with no server running, so every failure here is
 * soft: we bump the numbers locally, flag `offline`, and let the UI say so.
 */
export function useStats() {
  const [stats, setStats] = useState(ZERO);
  const [offline, setOffline] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    fetchStats()
      .then((totals) => {
        if (!mounted.current) return;
        setStats(totals);
        setOffline(false);
      })
      .catch(() => {
        if (mounted.current) setOffline(true);
      });
  }, []);

  const record = useCallback(async (result) => {
    const field = FIELD_BY_RESULT[result];
    if (!field) return;

    // Optimistic: the scoreboard updates the instant the game ends, and the
    // server's authoritative totals overwrite it a moment later.
    setStats((current) => ({ ...current, [field]: current[field] + 1 }));

    try {
      const totals = await recordResult(result);
      if (!mounted.current) return;
      setStats(totals);
      setOffline(false);
    } catch {
      if (mounted.current) setOffline(true);
    }
  }, []);

  return { stats, offline, record };
}

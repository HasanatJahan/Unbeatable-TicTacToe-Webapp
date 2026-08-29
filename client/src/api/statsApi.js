/**
 * The only place that knows the scoreboard API's shape.
 */

import { API_BASE } from '../config';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`${options.method || 'GET'} ${path} failed (${response.status})`);
  }

  return response.json();
}

/** @returns {Promise<{humanWins: number, robotWins: number, draws: number}>} */
export const fetchStats = () => request('/stats');

/**
 * Add one finished game to the global tally.
 * @param {'human'|'robot'|'draw'} result
 * @returns {Promise<{humanWins: number, robotWins: number, draws: number}>} the updated totals
 */
export const recordResult = (result) =>
  request('/games', { method: 'POST', body: JSON.stringify({ result }) });

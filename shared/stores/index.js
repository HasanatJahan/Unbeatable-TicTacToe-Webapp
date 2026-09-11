const path = require('path');

const { createFileStatsStore } = require('./fileStatsStore');

/**
 * Builds the StatsStore the environment asks for.
 *
 * This is the only place that decides where totals live. Every backend
 * satisfies the same contract, so nothing downstream changes when the answer
 * changes.
 *
 * @param {NodeJS.ProcessEnv} [env]
 * @param {{statsFile?: string}} [options] where the JSON fallback should write
 */
function createStatsStore(env = process.env, { statsFile } = {}) {
  const url = env.UPSTASH_REDIS_REST_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN;

  if (url && token) {
    // Required lazily so a local run never loads code it will not use.
    const { createUpstashStatsStore } = require('./upstashStatsStore');
    return createUpstashStatsStore(url, token);
  }

  // Half-configured is a deployment mistake. Failing loudly beats silently
  // writing to a local file that the next redeploy erases.
  if (url || token) {
    throw new Error(
      'Set both UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN, or neither.'
    );
  }

  return createFileStatsStore(
    env.STATS_FILE || statsFile || path.join(process.cwd(), 'data', 'stats.json')
  );
}

module.exports = { createStatsStore };

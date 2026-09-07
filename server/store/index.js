const path = require('path');

const { createFileStatsStore } = require('./fileStatsStore');

/**
 * Builds the StatsStore the environment asks for.
 *
 * This is the only place that decides where totals live. Both backends satisfy
 * the same contract, so nothing downstream changes when the answer changes.
 *
 * @param {NodeJS.ProcessEnv} [env]
 */
function createStatsStore(env = process.env) {
  if (env.MONGODB_URI) {
    // Required lazily so a deployment using the JSON file never needs the
    // mongodb driver resolved at startup.
    const { createMongoStatsStore } = require('./mongoStatsStore');
    return createMongoStatsStore(env.MONGODB_URI, { dbName: env.MONGODB_DB });
  }

  return createFileStatsStore(
    env.STATS_FILE || path.join(__dirname, '..', 'data', 'stats.json')
  );
}

module.exports = { createStatsStore };

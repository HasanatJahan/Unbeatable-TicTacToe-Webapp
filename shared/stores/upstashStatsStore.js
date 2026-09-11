/**
 * A StatsStore backed by Upstash Redis over its REST API.
 *
 * Implements the same two-method contract as the other stores:
 *
 *     read()           -> Promise<Stats>
 *     increment(field) -> Promise<Stats>
 *
 * Two deliberate choices:
 *
 * 1. HTTP rather than a Redis client. A TCP connection pool is a liability in a
 *    serverless function, where instances start and stop constantly. Using
 *    fetch means this file has no dependencies and runs in any runtime.
 *
 * 2. HINCRBY rather than read-modify-write. The increment happens inside Redis,
 *    so concurrent games cannot overwrite each other and no write queue is
 *    needed, unlike the file store.
 *
 * HMGET is used rather than HGETALL because it returns values positionally, in
 * the order asked for. HGETALL's reply shape varies between clients and
 * versions, and this store cannot be exercised against a real database without
 * credentials, so the unambiguous call is the safer one.
 */

const ZERO = Object.freeze({ humanWins: 0, robotWins: 0, draws: 0 });

/** One hash holds the whole scoreboard. */
const KEY = 'tictactoe:stats';

const FIELDS = ['humanWins', 'robotWins', 'draws'];

/** Redis returns strings, and unset fields come back null. */
function toStats(values) {
  const stats = { ...ZERO };
  FIELDS.forEach((field, index) => {
    const parsed = Number(values?.[index]);
    stats[field] = Number.isFinite(parsed) ? parsed : 0;
  });
  return stats;
}

/**
 * @param {string} url   UPSTASH_REDIS_REST_URL
 * @param {string} token UPSTASH_REDIS_REST_TOKEN
 * @param {{fetchImpl?: Function}} [options] injection point for tests
 */
function createUpstashStatsStore(url, token, { fetchImpl = fetch } = {}) {
  const endpoint = `${url.replace(/\/$/, '')}/pipeline`;

  /** Sends an array of commands and returns their results in order. */
  async function pipeline(commands) {
    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(commands),
    });

    if (!response.ok) {
      throw new Error(`Upstash request failed (${response.status})`);
    }

    const replies = await response.json();

    return replies.map((reply, index) => {
      if (reply && reply.error) {
        throw new Error(`Upstash command ${index} failed: ${reply.error}`);
      }
      return reply ? reply.result : null;
    });
  }

  return {
    name: 'upstash redis',

    async read() {
      const [values] = await pipeline([['HMGET', KEY, ...FIELDS]]);
      return toStats(values);
    },

    async increment(field) {
      // One round trip: bump the field, then read all three back.
      const [, values] = await pipeline([
        ['HINCRBY', KEY, field, 1],
        ['HMGET', KEY, ...FIELDS],
      ]);
      return toStats(values);
    },
  };
}

module.exports = { createUpstashStatsStore, ZERO, KEY, FIELDS };

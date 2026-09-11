/**
 * The scoreboard's decisions, with no web framework in them.
 *
 * Returns plain `{ status, body }` rather than touching a response object, so
 * the same logic drives the Express route locally and the serverless function
 * in production. Each deployment target only needs a short adapter.
 *
 * Store failures are thrown, not caught: an adapter knows how its platform
 * wants to report a 500, and this layer does not.
 */

/** The vocabulary the client posts, mapped to the fields we keep. */
const FIELD_BY_RESULT = {
  human: 'humanWins',
  robot: 'robotWins',
  draw: 'draws',
};

const VALID_RESULTS = Object.keys(FIELD_BY_RESULT);

/** @param {{read: Function, increment: Function}} store a StatsStore */
function createStatsService(store) {
  return {
    async getStats() {
      return { status: 200, body: await store.read() };
    },

    /** @param {string} result one of 'human', 'robot', 'draw' */
    async recordGame(result) {
      // Own-property check, not a plain lookup: `FIELD_BY_RESULT['constructor']`
      // resolves through the prototype chain to a truthy value and would sail
      // past validation into store.increment().
      const field = Object.hasOwn(FIELD_BY_RESULT, result)
        ? FIELD_BY_RESULT[result]
        : undefined;

      if (!field) {
        return {
          status: 400,
          body: { error: `result must be one of: ${VALID_RESULTS.join(', ')}` },
        };
      }

      return { status: 201, body: await store.increment(field) };
    },
  };
}

module.exports = { createStatsService, FIELD_BY_RESULT, VALID_RESULTS };

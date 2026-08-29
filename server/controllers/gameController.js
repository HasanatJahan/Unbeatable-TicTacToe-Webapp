/**
 * Request handling for the scoreboard. Knows nothing about how stats are
 * stored — it is handed a StatsStore and calls it.
 */

/** The vocabulary the client posts, mapped to the fields we keep. */
const FIELD_BY_RESULT = {
  human: 'humanWins',
  robot: 'robotWins',
  draw: 'draws',
};

function createGameController(store) {
  return {
    /** GET /api/stats */
    async getStats(req, res, next) {
      try {
        res.json(await store.read());
      } catch (error) {
        next(error);
      }
    },

    /** POST /api/games  body: { result: 'human' | 'robot' | 'draw' } */
    async recordGame(req, res, next) {
      const field = FIELD_BY_RESULT[req.body?.result];

      if (!field) {
        return res.status(400).json({
          error: `result must be one of: ${Object.keys(FIELD_BY_RESULT).join(', ')}`,
        });
      }

      try {
        return res.status(201).json(await store.increment(field));
      } catch (error) {
        return next(error);
      }
    },
  };
}

module.exports = { createGameController, FIELD_BY_RESULT };

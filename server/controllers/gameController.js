const { createStatsService } = require('../../shared/statsService');

/**
 * Express adapter over the shared stats service. All the decisions live in
 * shared/statsService.js; this only translates them into Express calls, which
 * is why the serverless functions in api/ can stay just as thin.
 */
function createGameController(store) {
  const service = createStatsService(store);

  const send = (res, { status, body }) => res.status(status).json(body);

  return {
    /** GET /api/stats */
    async getStats(req, res, next) {
      try {
        return send(res, await service.getStats());
      } catch (error) {
        return next(error);
      }
    },

    /** POST /api/games  body: { result: 'human' | 'robot' | 'draw' } */
    async recordGame(req, res, next) {
      try {
        return send(res, await service.recordGame(req.body?.result));
      } catch (error) {
        return next(error);
      }
    },
  };
}

module.exports = { createGameController };

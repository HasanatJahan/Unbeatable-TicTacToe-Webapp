const express = require('express');

const { createGameController } = require('../controllers/gameController');

/**
 * The scoreboard API, mounted under /api.
 *
 *   GET  /api/stats  -> { humanWins, robotWins, draws }
 *   POST /api/games  -> the updated totals
 *
 * @param {{read: Function, increment: Function}} store a StatsStore
 */
function createGameRoutes(store) {
  const router = express.Router();
  const controller = createGameController(store);

  router.get('/stats', controller.getStats);
  router.post('/games', controller.recordGame);

  return router;
}

module.exports = { createGameRoutes };

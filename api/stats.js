const { createStatsService } = require('../shared/statsService');
const { createStatsStore } = require('../shared/stores');

// Built once per function instance, not once per request, so a warm instance
// reuses it.
const service = createStatsService(createStatsStore());

/** GET /api/stats */
module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { status, body } = await service.getStats();
    return res.status(status).json(body);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Something went wrong.' });
  }
};

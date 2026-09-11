const { createStatsService } = require('../shared/statsService');
const { createStatsStore } = require('../shared/stores');

const service = createStatsService(createStatsStore());

/** Vercel usually parses JSON for us, but not for every content type. */
function readBody(req) {
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  return req.body;
}

/** POST /api/games  body: { result: 'human' | 'robot' | 'draw' } */
module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { status, body } = await service.recordGame(readBody(req)?.result);
    return res.status(status).json(body);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Something went wrong.' });
  }
};

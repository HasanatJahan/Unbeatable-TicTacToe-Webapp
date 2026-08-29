require('dotenv').config();

const path = require('path');
const express = require('express');

const { createGameRoutes } = require('./routes/gameRoutes');
const { createFileStatsStore } = require('./store/fileStatsStore');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');

// Not 5000: on macOS the AirPlay Receiver holds that port and answers every
// request with a 403, which looks exactly like a broken API.
const PORT = process.env.PORT || 5050;
const STATS_FILE =
  process.env.STATS_FILE || path.join(__dirname, 'data', 'stats.json');

// The one line to change when you swap JSON for a database.
const store = createFileStatsStore(STATS_FILE);

const app = express();

app.use(express.json());
app.use('/api', createGameRoutes(store));
app.use(notFound);
app.use(errorHandler);

app
  .listen(PORT, () => {
    console.log(`Scoreboard API listening on http://localhost:${PORT}`);
    console.log(`Totals stored in ${STATS_FILE}`);
  })
  .on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(
        `Port ${PORT} is already in use. Stop whatever is using it, or set PORT in server/.env (and update "proxy" in client/package.json to match).`
      );
      process.exit(1);
    }
    throw error;
  });

module.exports = app;

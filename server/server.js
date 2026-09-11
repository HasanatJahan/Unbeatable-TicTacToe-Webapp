require('dotenv').config();

const fs = require('fs');
const path = require('path');
const express = require('express');

const { createGameRoutes } = require('./routes/gameRoutes');
const { createStatsStore } = require('../shared/stores');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');

// Not 5000: on macOS the AirPlay Receiver holds that port and answers every
// request with a 403, which looks exactly like a broken API.
const PORT = process.env.PORT || 5050;

// Chooses Upstash Redis when its two env vars are set, the JSON file
// otherwise. Local development needs no configuration at all.
const store = createStatsStore(process.env, {
  statsFile: path.join(__dirname, 'data', 'stats.json'),
});

const app = express();

app.use(express.json());
app.use('/api', createGameRoutes(store));

/*
 * In production the built client is served by this same process, which makes
 * the API same-origin: no CORS, and REACT_APP_API_BASE stays empty. In
 * development the folder does not exist and the CRA dev server proxies instead.
 */
const CLIENT_BUILD = path.join(__dirname, '..', 'client', 'build');
const servingClient = fs.existsSync(CLIENT_BUILD);

if (servingClient) {
  app.use(express.static(CLIENT_BUILD));
  // Single-page app fallback. API paths are excluded so a bad /api route still
  // gets a JSON 404 rather than the app's HTML.
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    return res.sendFile(path.join(CLIENT_BUILD, 'index.html'));
  });
}

app.use(notFound);
app.use(errorHandler);

const server = app
  .listen(PORT, () => {
    console.log(`Scoreboard API listening on http://localhost:${PORT}`);
    console.log(`Totals stored in ${store.name}`);
    console.log(
      servingClient
        ? 'Serving the built client from client/build'
        : 'No client build found, API only'
    );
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

// Hosts stop a container by sending SIGTERM. Closing the store lets an open
// database connection shut down cleanly instead of being severed.
const shutdown = async () => {
  server.close();
  if (typeof store.close === 'function') await store.close();
  process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

module.exports = app;

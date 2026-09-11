# Unbeatable Tic-Tac-Toe

A web version of [Unbeatable_TicTacToe](https://github.com/HasanatJahan/Unbeatable_TicTacToe).
You play X, and you choose who opens. The robot plays minimax, so the best you
can do is a draw either way, and a global scoreboard keeps count of everyone's
attempts.

> Despair not! The robots have not won, math did.
> [Learn how here.](https://www.youtube.com/watch?v=l-hh51ncgDI)

## Running it

Two processes: the React client and the scoreboard API. Open two terminals.

**Terminal 1: the API**

```bash
cd server
npm install
npm run dev      # or: npm start
```

It listens on <http://localhost:5050> and writes totals to `server/data/stats.json`,
which it creates on the first finished game.

**Terminal 2: the client**

```bash
cd client
npm install
npm start
```

Opens <http://localhost:3000>. The dev server forwards `/api` to the API for you
(the `proxy` field in `client/package.json`), so there's no CORS setup.

You can skip the server entirely. The game still plays, and the scoreboard just
says it's offline and counts your session only.

### Tests

```bash
cd client && npm test     # the game: minimax, rules
cd server && npm test     # the scoreboard: service, stores
```

`client/src/game/minimax.test.js` plays out *every* line the human could choose,
from both starting positions, and asserts none of them ends in a human win.

The scoreboard tests use Node's built-in runner, so they need no test framework.
They cover result validation, backend selection, and the exact Redis commands the
Upstash store sends.

## How it's put together

```
client/src/
  game/
    rules.js       Pure tic-tac-toe: board, winner, legal moves. No React.
    minimax.js     The opponent. Depends on rules.js and nothing else.
  hooks/
    useGame.js     One game's state machine (who opens, whose turn, reset).
    useStats.js    The global scoreboard, with offline fallback.
  api/statsApi.js  The only file that knows the API's shape.
  components/      Presentational only: props in, clicks out.
  config.js        Video URL, message text, API base, thinking delay.

shared/                      Used by both deployment targets.
  statsService.js            The scoreboard's decisions. No web framework.
  stores/index.js            Picks the backend. The only place that decides.
  stores/fileStatsStore.js   JSON file, the local default.
  stores/upstashStatsStore.js  Redis over HTTP, used in production.

server/                      Local development only.
  server.js                  Wiring: build a store, mount the routes.
  routes/gameRoutes.js       GET /api/stats, POST /api/games
  controllers/gameController.js   Thin Express adapter over statsService.
  middleware/errorMiddleware.js

api/                         Production. Vercel serverless functions.
  stats.js, games.js         Thin adapters over the same statsService.
```

The layers only ever point downward: components -> hooks -> game rules, and
handler -> service -> store. Nothing reaches back up.

`server/` and `api/` are two adapters over one service. That is why the same
validation and the same storage code run locally and in production, and why
neither deployment target can quietly drift from the other.

### The API

| Method | Path | Body | Returns |
| --- | --- | --- | --- |
| `GET` | `/api/stats` | none | `{ humanWins, robotWins, draws }` |
| `POST` | `/api/games` | `{ "result": "human" \| "robot" \| "draw" }` | the updated totals |

### Where the totals live

Both backends implement the same two-method contract:

```js
read()           // -> Promise<{ humanWins, robotWins, draws }>
increment(field) // -> Promise<updated totals>
```

`shared/stores/index.js` picks between them, and it is the only file that knows
the difference:

| environment | backend | notes |
| --- | --- | --- |
| nothing set | `fileStatsStore` | writes `server/data/stats.json` |
| `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` | `upstashStatsStore` | `STATS_FILE` is ignored |

Setting only one of the two Upstash variables throws at startup rather than
falling back to the file. A silent fallback would look healthy in a deploy log
and then reset the scoreboard on every redeploy.

The two handle concurrency differently, which is the reason both exist. The file
store serialises writes through a promise chain, because a read-modify-write on
a file loses updates when two games finish at once. Redis needs no such queue:
`HINCRBY` happens inside the database, so concurrent updates cannot overwrite
each other. Adding a third backend means one more file with those two methods.

## Deploying

This app is a static bundle plus one counter, so it deploys as a static site
with two serverless functions. Nothing sleeps, nothing cold-starts, and the
client needs no change: the site and its functions share an origin, so
`REACT_APP_API_BASE` stays empty and there is no CORS to configure.

1. **Create a free Upstash Redis database.** No card required. Copy the two
   values it shows you: the REST URL and the REST token.
2. **Import the repo into Vercel.** `vercel.json` already sets the build command
   and output directory, and `api/*.js` become functions automatically.
3. **Add the environment variables** `UPSTASH_REDIS_REST_URL` and
   `UPSTASH_REDIS_REST_TOKEN` in the Vercel project settings, then deploy.

Free tiers as of this writing: Upstash gives 500,000 commands per month, and one
game costs 2. Vercel's Hobby plan is free for personal, non-commercial projects.
Check the current figures at signup rather than trusting this paragraph.

### Running a production build locally

`server/server.js` serves `client/build` when that folder exists, with a
single-page fallback that leaves `/api` paths alone. So `cd client && npm run
build`, then start the server, and you get the production shape on one origin
without deploying. Delete `client/build` afterwards, or the server will keep
serving that snapshot instead of whatever you have changed since.

Until this is deployed somewhere public, "global" means "everyone using your
machine".

## Known limits

Deliberate, for now:

- **The scoreboard trusts the client.** Anyone can POST a result directly. Fine
  for a fun counter; it would need real game verification to be meaningful.
- **The JSON file assumes one server process.** Writes are serialised within a
  process, but two processes sharing one file would still race. Use `MONGODB_URI`
  once more than one process is involved.

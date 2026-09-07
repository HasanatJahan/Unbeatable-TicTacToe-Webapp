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
cd client
npm test
```

`src/game/minimax.test.js` plays out *every* line the human could choose, from
both starting positions, and asserts none of them ends in a human win.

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

server/
  server.js                  Wiring: build a store, mount the routes.
  routes/gameRoutes.js       GET /api/stats, POST /api/games
  controllers/gameController.js
  store/index.js             Picks the backend. The only place that decides.
  store/fileStatsStore.js    JSON file, the local default.
  store/mongoStatsStore.js   MongoDB, used when MONGODB_URI is set.
  middleware/errorMiddleware.js
```

The layers only ever point downward: components → hooks → game rules, and routes
→ controller → store. Nothing reaches back up.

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

`store/index.js` picks between them, and it is the only file that knows the
difference:

| `MONGODB_URI` | backend | notes |
| --- | --- | --- |
| unset | `fileStatsStore` | writes `server/data/stats.json` |
| set | `mongoStatsStore` | `STATS_FILE` is ignored |

The two handle concurrency differently, which is the reason both exist. The file
store serialises writes through a promise chain, because a read-modify-write on
a file loses updates when two games finish at once. Mongo needs no such queue:
`$inc` is applied by the database, so concurrent updates cannot overwrite each
other. Adding a third backend means one more file with those two methods.

## Deploying

The server can host the client, which makes the API same-origin: no CORS, and
`REACT_APP_API_BASE` stays empty. On any host that runs Node:

1. Build the client: `cd client && npm run build`. If `client/build` exists,
   the server serves it automatically and falls back to `index.html` for
   client-side routes.
2. Set `MONGODB_URI` (a free Atlas cluster is enough). Without it the server
   writes a JSON file, which most hosts erase on every redeploy, so the
   scoreboard would silently reset.
3. Start with `npm start` in `server/`. The host's `PORT` is picked up
   automatically, and `SIGTERM` closes the database connection cleanly.

Until this is deployed somewhere public, "global" means "everyone using your
machine".

## Known limits

Deliberate, for now:

- **The scoreboard trusts the client.** Anyone can POST a result directly. Fine
  for a fun counter; it would need real game verification to be meaningful.
- **The JSON file assumes one server process.** Writes are serialised within a
  process, but two processes sharing one file would still race. Use `MONGODB_URI`
  once more than one process is involved.

# Unbeatable Tic-Tac-Toe

A web version of [Unbeatable_TicTacToe](https://github.com/HasanatJahan/Unbeatable_TicTacToe).
You play X, and you choose who opens. The robot plays minimax, so the best you
can do is a draw either way — and a global scoreboard keeps count of everyone's
attempts.

> Despair not! The robots have not won, math did.
> [Learn how here.](https://www.youtube.com/watch?v=l-hh51ncgDI)

## Running it

Two processes: the React client and the scoreboard API. Open two terminals.

**Terminal 1 — the API**

```bash
cd server
npm install
npm run dev      # or: npm start
```

It listens on <http://localhost:5050> and writes totals to `server/data/stats.json`,
which it creates on the first finished game.

**Terminal 2 — the client**

```bash
cd client
npm install
npm start
```

Opens <http://localhost:3000>. The dev server forwards `/api` to the API for you
(the `proxy` field in `client/package.json`), so there's no CORS setup.

You can skip the server entirely — the game still plays, and the scoreboard just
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
  components/      Presentational only — props in, clicks out.
  config.js        Video URL, message text, API base, thinking delay.

server/
  server.js                  Wiring: build a store, mount the routes.
  routes/gameRoutes.js       GET /api/stats, POST /api/games
  controllers/gameController.js
  store/fileStatsStore.js    Persistence.
  middleware/errorMiddleware.js
```

The layers only ever point downward: components → hooks → game rules, and routes
→ controller → store. Nothing reaches back up.

### The API

| Method | Path | Body | Returns |
| --- | --- | --- | --- |
| `GET` | `/api/stats` | — | `{ humanWins, robotWins, draws }` |
| `POST` | `/api/games` | `{ "result": "human" \| "robot" \| "draw" }` | the updated totals |

### Swapping the storage

`server/store/fileStatsStore.js` implements a two-method contract:

```js
read()           // -> Promise<{ humanWins, robotWins, draws }>
increment(field) // -> Promise<updated totals>
```

To move to MongoDB, write `store/mongoStatsStore.js` with those two methods and
change the one line in `server.js` that builds the store. Nothing else changes.

## Known limits

Deliberate, for now:

- **The scoreboard trusts the client.** Anyone can POST a result directly. Fine
  for a fun counter; it would need real game verification to be meaningful.
- **The JSON file assumes one server process.** Writes are serialised within a
  process, but two processes sharing one file would still race. That's the point
  at which you want a real database.

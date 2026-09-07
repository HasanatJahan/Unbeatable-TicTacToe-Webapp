const { MongoClient } = require('mongodb');

/**
 * A StatsStore backed by MongoDB.
 *
 * Implements the same two-method contract as fileStatsStore:
 *
 *     read()           -> Promise<Stats>
 *     increment(field) -> Promise<Stats>
 *
 * The whole scoreboard is one document. That is not a shortcut: totals are the
 * only state, and keeping them in a single document makes every update a single
 * atomic operation.
 *
 * Uses the native driver rather than an ODM. There is one document with three
 * integer fields and no schema to enforce, so a modelling layer would only add
 * a dependency and indirection.
 */

const ZERO = Object.freeze({ humanWins: 0, robotWins: 0, draws: 0 });

/** One fixed id, because there is exactly one global scoreboard. */
const DOC_ID = 'global';

const withoutId = (doc) => {
  if (!doc) return {};
  const { _id, ...rest } = doc;
  return rest;
};

/**
 * @param {string} uri MongoDB connection string
 * @param {{dbName?: string, collectionName?: string}} [options]
 */
function createMongoStatsStore(uri, { dbName = 'tictactoe', collectionName = 'stats' } = {}) {
  const client = new MongoClient(uri);
  let connecting = null;

  /**
   * Connect once and reuse. Memoising the promise (rather than the collection)
   * means several requests arriving before the first connect resolves all wait
   * on that one attempt instead of opening a client each.
   */
  function collection() {
    if (!connecting) {
      connecting = client
        .connect()
        .then((connected) => connected.db(dbName).collection(collectionName));
      // A failed connect must not be cached, or the process is stuck retrying
      // a promise that will never resolve.
      connecting.catch(() => {
        connecting = null;
      });
    }
    return connecting;
  }

  return {
    name: `mongodb (db: ${dbName})`,

    async read() {
      const stats = await collection();
      const doc = await stats.findOne({ _id: DOC_ID });
      // Spread over ZERO so a missing document, or one written before a field
      // existed, still yields complete numeric totals.
      return { ...ZERO, ...withoutId(doc) };
    },

    async increment(field) {
      const stats = await collection();
      // $inc is applied by the server, so concurrent games cannot read-then-write
      // over each other. This is why there is no write queue here, unlike the
      // file store. upsert creates the document on the very first game; the
      // remaining fields are filled in by the spread below.
      const doc = await stats.findOneAndUpdate(
        { _id: DOC_ID },
        { $inc: { [field]: 1 } },
        { upsert: true, returnDocument: 'after' }
      );
      return { ...ZERO, ...withoutId(doc) };
    },

    close: () => client.close(),
  };
}

module.exports = { createMongoStatsStore, ZERO };
